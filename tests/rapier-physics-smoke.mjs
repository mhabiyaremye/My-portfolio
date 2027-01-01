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


  // Run a second vehicle into a fixed barrier to verify solid collision response.
  const barrier = world.createRigidBody(
    RAPIER.RigidBodyDesc.fixed().setTranslation(0, 0.75, 2),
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

  const collisionVehicle = world.createVehicleController(collisionChassis);
  for (const wheelPosition of wheelPositions) {
    collisionVehicle.addWheel(
      { ...wheelPosition, z: wheelPosition.z + 4 },
      { x: 0, y: -1, z: 0 },
      { x: 0, y: 0, z: -1 },
      halfHeight,
      halfHeight / 4,
    );
  }

  for (let wheel = 0; wheel < collisionVehicle.numWheels(); wheel += 1) {
    collisionVehicle.setWheelSuspensionStiffness(wheel, 100);
    collisionVehicle.setWheelSuspensionCompression(wheel, 10);
    collisionVehicle.setWheelSuspensionRelaxation(wheel, 10);
    collisionVehicle.setWheelFrictionSlip(wheel, 4);
  }

  for (let frame = 0; frame < 360; frame += 1) {
    for (let wheel = 0; wheel < collisionVehicle.numWheels(); wheel += 1) {
      collisionVehicle.setWheelEngineForce(wheel, 45);
      collisionVehicle.setWheelBrake(wheel, 0);
    }

    collisionVehicle.updateVehicle(world.timestep, RAPIER.QueryFilterFlags.EXCLUDE_DYNAMIC);
    world.step();
  }

  const collisionPosition = collisionChassis.translation();
  const barrierFront = 2 + 0.15;
  const chassisHalfLength = halfWidth;

  assert.ok(
    collisionPosition.z < 3.5,
    `expected collision vehicle to approach barrier along -Z, got z=${collisionPosition.z.toFixed(3)}`,
  );
  assert.ok(
    collisionPosition.z > barrierFront - chassisHalfLength,
    `vehicle passed through barrier: chassis z=${collisionPosition.z.toFixed(3)}, barrier near face=${barrierFront.toFixed(3)}`,
  );

  console.log(
    `Rapier barrier test passed: chassis stopped at z=${collisionPosition.z.toFixed(2)} before barrier at z=${barrierFront.toFixed(2)}.`,
  );

  world.removeVehicleController(collisionVehicle);
  world.removeVehicleController(vehicle);
} finally {
  world.free();
}
