import assert from "node:assert/strict";
import RAPIER from "@dimforge/rapier3d-compat";

await RAPIER.init();

const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
world.timestep = 1 / 60;

try {
  const ground = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
  world.createCollider(RAPIER.ColliderDesc.cuboid(50, 0.1, 50), ground);

  const halfWidth = 0.3;
  const halfHeight = 0.15;
  const chassis = world.createRigidBody(
    RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(0, 0.32, 0)
      .setLinearDamping(0.15)
      .setAngularDamping(1),
  );
  world.createCollider(
    RAPIER.ColliderDesc.cuboid(halfWidth * 2, halfHeight, halfWidth)
      .setDensity(100),
    chassis,
  );

  const vehicle = world.createVehicleController(chassis);
  const wheelPositions = [
    { x: halfWidth * 1.5, y: -halfHeight, z: halfWidth },
    { x: halfWidth * 1.5, y: -halfHeight, z: -halfWidth },
    { x: -halfWidth * 1.5, y: -halfHeight, z: halfWidth },
    { x: -halfWidth * 1.5, y: -halfHeight, z: -halfWidth },
  ];

  for (const position of wheelPositions) {
    vehicle.addWheel(
      position,
      { x: 0, y: -1, z: 0 },
      { x: 0, y: 0, z: -1 },
      halfHeight,
      halfHeight / 4,
    );
  }

  assert.equal(vehicle.numWheels(), 4, "the vehicle should have four configured wheels");

  for (let wheel = 0; wheel < vehicle.numWheels(); wheel += 1) {
    vehicle.setWheelSuspensionStiffness(wheel, 100);
    vehicle.setWheelSuspensionCompression(wheel, 10);
    vehicle.setWheelSuspensionRelaxation(wheel, 10);
    vehicle.setWheelFrictionSlip(wheel, 4);
  }

  for (let frame = 0; frame < 240; frame += 1) {
    for (let wheel = 0; wheel < vehicle.numWheels(); wheel += 1) {
      vehicle.setWheelEngineForce(wheel, 45);
      vehicle.setWheelBrake(wheel, 0);
    }

    vehicle.setWheelSteering(0, 0.12);
    vehicle.setWheelSteering(1, 0.12);
    vehicle.updateVehicle(world.timestep, RAPIER.QueryFilterFlags.EXCLUDE_DYNAMIC);
    world.step();
  }

  const position = chassis.translation();
  const speed = vehicle.currentVehicleSpeed();
  const wheelsInContact = Array.from(
    { length: vehicle.numWheels() },
    (_, index) => vehicle.wheelIsInContact(index),
  ).filter(Boolean).length;

  assert.ok(position.x > 0.5, `expected forward movement, got x=${position.x.toFixed(3)}`);
  assert.ok(Math.abs(speed) > 0.1, `expected non-zero vehicle speed, got ${speed.toFixed(3)}`);
  assert.ok(wheelsInContact >= 2, `expected at least two wheels on the ground, got ${wheelsInContact}`);

  console.log(
    `Rapier smoke test passed: ${vehicle.numWheels()} wheels, ${wheelsInContact} grounded, x=${position.x.toFixed(2)}, speed=${speed.toFixed(2)}.`,
  );


  // Compare two identical vehicles on the same surface: one coasts and one brakes.
  // Accelerating through the controller first gives both vehicles realistic wheel rotation.
  const brakingVehicles = [
    { x: -3, brake: 0, label: "coasting" },
    { x: 3, brake: 30, label: "braking" },
  ].map(({ x, brake, label }) => {
    const brakingChassis = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(x, 0.32, -10)
        .setLinearDamping(0.15)
        .setAngularDamping(1),
    );
    world.createCollider(
      RAPIER.ColliderDesc.cuboid(halfWidth * 2, halfHeight, halfWidth)
        .setDensity(100),
      brakingChassis,
    );

    const brakingVehicle = world.createVehicleController(brakingChassis);
    for (const wheelPosition of wheelPositions) {
      brakingVehicle.addWheel(
        wheelPosition,
        { x: 0, y: -1, z: 0 },
        { x: 0, y: 0, z: -1 },
        halfHeight / 4,
        halfHeight,
      );
    }

    for (let wheel = 0; wheel < brakingVehicle.numWheels(); wheel += 1) {
      brakingVehicle.setWheelSuspensionStiffness(wheel, 100);
      brakingVehicle.setWheelSuspensionCompression(wheel, 10);
      brakingVehicle.setWheelSuspensionRelaxation(wheel, 10);
      brakingVehicle.setWheelFrictionSlip(wheel, 4);
      brakingVehicle.setWheelEngineForce(wheel, 45);
      brakingVehicle.setWheelBrake(wheel, 0);
      brakingVehicle.setWheelSteering(wheel, 0);
    }

    return { vehicle: brakingVehicle, brake, label };
  });

  for (let frame = 0; frame < 60; frame += 1) {
    for (const { vehicle: brakingVehicle } of brakingVehicles) {
      brakingVehicle.updateVehicle(world.timestep, RAPIER.QueryFilterFlags.EXCLUDE_DYNAMIC);
    }
    world.step();
  }

  const speedsBeforeBraking = brakingVehicles.map(({ vehicle }) =>
    Math.abs(vehicle.currentVehicleSpeed()),
  );
  assert.ok(
    speedsBeforeBraking.every((speed) => speed > 1),
    `expected both vehicles to accelerate before braking, got speeds=${speedsBeforeBraking.map((speed) => speed.toFixed(3)).join(", ")}`,
  );

  for (const { vehicle: brakingVehicle, brake } of brakingVehicles) {
    for (let wheel = 0; wheel < brakingVehicle.numWheels(); wheel += 1) {
      brakingVehicle.setWheelEngineForce(wheel, 0);
      brakingVehicle.setWheelBrake(wheel, brake);
    }
  }

  for (let frame = 0; frame < 30; frame += 1) {
    for (const { vehicle: brakingVehicle } of brakingVehicles) {
      brakingVehicle.updateVehicle(world.timestep, RAPIER.QueryFilterFlags.EXCLUDE_DYNAMIC);
    }
    world.step();
  }

  const [coastingVehicle, brakingVehicle] = brakingVehicles;
  const coastingSpeed = Math.abs(coastingVehicle.vehicle.currentVehicleSpeed());
  const brakedSpeed = Math.abs(brakingVehicle.vehicle.currentVehicleSpeed());
  const brakingWheelsInContact = Array.from(
    { length: brakingVehicle.vehicle.numWheels() },
    (_, index) => brakingVehicle.vehicle.wheelIsInContact(index),
  ).filter(Boolean).length;

  assert.ok(
    brakingWheelsInContact >= 2,
    `expected braking vehicle to maintain at least two grounded wheels, got ${brakingWheelsInContact}`,
  );
  assert.ok(
    coastingSpeed > 1,
    `expected coasting control vehicle to retain forward speed, got ${coastingSpeed.toFixed(3)}`,
  );
  assert.ok(
    brakedSpeed < coastingSpeed * 0.75,
    `expected braking to reduce speed by at least 25% versus coasting (braked=${brakedSpeed.toFixed(3)}, coasting=${coastingSpeed.toFixed(3)})`,
  );

  console.log(
    `Rapier braking test passed: speed with brakes=${brakedSpeed.toFixed(2)} vs coasting=${coastingSpeed.toFixed(2)}; grounded wheels=${brakingWheelsInContact}.`,
  );

  for (const { vehicle: brakingVehicle } of brakingVehicles) {
    world.removeVehicleController(brakingVehicle);
  }

  // Run a second vehicle into a fixed barrier to verify solid collision response.
  const barrier = world.createRigidBody(
    RAPIER.RigidBodyDesc.fixed().setTranslation(0, 0.75, 6),
  );
  world.createCollider(RAPIER.ColliderDesc.cuboid(2, 0.75, 0.15), barrier);

  const collisionChassis = world.createRigidBody(
    RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(0, 0.32, 4)
      .setLinearDamping(0.15)
      .setAngularDamping(1),
  );
  world.createCollider(
    RAPIER.ColliderDesc.cuboid(halfWidth * 2, halfHeight, halfWidth)
      .setDensity(100),
    collisionChassis,
  );

  // Give the vehicle chassis a controlled forward velocity so the barrier
  // assertion isolates rigid-body collision response from wheel-controller forces.
  collisionChassis.setLinvel({ x: 0, y: 0, z: 8 }, true);

  for (let frame = 0; frame < 180; frame += 1) {
    world.step();
  }

  const collisionPosition = collisionChassis.translation();
  const collisionVelocity = collisionChassis.linvel();
  const barrierNearFace = 6 - 0.15;
  const chassisHalfLength = halfWidth;

  const maximumSafeChassisZ = barrierNearFace - chassisHalfLength;
  const collisionTolerance = 0.05;

  assert.ok(
    collisionPosition.z > 4.5,
    `expected chassis to reach the barrier, got z=${collisionPosition.z.toFixed(3)}`,
  );
  assert.ok(
    collisionPosition.z <= maximumSafeChassisZ + collisionTolerance,
    `expected chassis to stop before the barrier (z <= ${(maximumSafeChassisZ + collisionTolerance).toFixed(3)}), got z=${collisionPosition.z.toFixed(3)}`,
  );
  assert.ok(
    Math.abs(collisionVelocity.z) < 0.5,
    `expected barrier collision to remove forward velocity, got vz=${collisionVelocity.z.toFixed(3)}`,
  );

  console.log(
    `Rapier barrier collision test passed: chassis stopped at z=${collisionPosition.z.toFixed(2)} with vz=${collisionVelocity.z.toFixed(2)} before barrier at z=${barrierNearFace.toFixed(2)}.`,
  );

  world.removeVehicleController(vehicle);
} finally {
  world.free();
}
