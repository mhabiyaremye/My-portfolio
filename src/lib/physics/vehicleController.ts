import { createPhysicsRuntime } from "./createPhysicsWorld";

export type VehicleControls = {
  throttle: number;
  brake: number;
  steering: number;
};

const clamp = (value: number, minimum: number, maximum: number) =>
  Math.min(maximum, Math.max(minimum, value));

/** Creates a four-wheel Rapier raycast vehicle attached to the supplied runtime. */
export async function createVehicleController(
  runtime: Awaited<ReturnType<typeof createPhysicsRuntime>>,
) {
  const { RAPIER, world } = runtime;
  const halfWidth = 0.3;
  const halfHeight = 0.15;
  const chassis = world.createRigidBody(
    RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(0, 0.32, 0)
      .setLinearDamping(0.15)
      .setAngularDamping(1),
  );
  world.createCollider(
    RAPIER.ColliderDesc.cuboid(halfWidth * 2, halfHeight, halfWidth).setDensity(100),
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
    vehicle.addWheel(position, { x: 0, y: -1, z: 0 }, { x: 0, y: 0, z: -1 }, halfHeight, halfHeight / 4);
  }
  for (let wheel = 0; wheel < vehicle.numWheels(); wheel += 1) {
    vehicle.setWheelSuspensionStiffness(wheel, 100);
    vehicle.setWheelSuspensionCompression(wheel, 10);
    vehicle.setWheelSuspensionRelaxation(wheel, 10);
    vehicle.setWheelFrictionSlip(wheel, 4);
  }

  let controls: VehicleControls = { throttle: 0, brake: 0, steering: 0 };
  let disposed = false;

  return {
    chassis,
    controller: vehicle,
    get controls() {
      return controls;
    },
    setControls(next: VehicleControls) {
      if (disposed) throw new Error("Cannot control a disposed vehicle.");
      controls = {
        throttle: clamp(next.throttle, 0, 1),
        brake: clamp(next.brake, 0, 1),
        steering: clamp(next.steering, -1, 1),
      };
    },
    beforePhysicsStep() {
      if (disposed) return;
      for (let wheel = 0; wheel < vehicle.numWheels(); wheel += 1) {
        vehicle.setWheelEngineForce(wheel, controls.throttle * 45);
        vehicle.setWheelBrake(wheel, controls.brake * 5);
        vehicle.setWheelSteering(wheel, wheel < 2 ? controls.steering * 0.12 : 0);
      }
      vehicle.updateVehicle(runtime.fixedTimeStep, RAPIER.QueryFilterFlags.EXCLUDE_DYNAMIC);
    },
    getState() {
      const position = chassis.translation();
      const rotation = chassis.rotation();
      const velocity = chassis.linvel();
      return {
        position: { x: position.x, y: position.y, z: position.z },
        rotation: { x: rotation.x, y: rotation.y, z: rotation.z, w: rotation.w },
        velocity: { x: velocity.x, y: velocity.y, z: velocity.z },
        speed: vehicle.currentVehicleSpeed(),
        groundedWheels: Array.from({ length: vehicle.numWheels() }, (_, index) =>
          vehicle.wheelIsInContact(index),
        ).filter(Boolean).length,
      };
    },
    reset() {
      if (disposed) throw new Error("Cannot reset a disposed vehicle.");
      controls = { throttle: 0, brake: 0, steering: 0 };
      chassis.setTranslation({ x: 0, y: 0.32, z: 0 }, true);
      chassis.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
      chassis.setLinvel({ x: 0, y: 0, z: 0 }, true);
      chassis.setAngvel({ x: 0, y: 0, z: 0 }, true);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      world.removeVehicleController(vehicle);
      world.removeRigidBody(chassis);
    },
  };
}

/** Browser integration probe: verifies four wheels, driven movement, and braking. */
export async function runBrowserVehicleControllerProbe() {
  const runtime = await createPhysicsRuntime();
  const { RAPIER, world } = runtime;
  const ground = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
  world.createCollider(RAPIER.ColliderDesc.cuboid(500, 0.1, 500), ground);
  const vehicle = await createVehicleController(runtime);

  try {
    if (vehicle.controller.numWheels() !== 4) {
      throw new Error("Vehicle controller did not configure four wheels.");
    }
    vehicle.setControls({ throttle: 1, brake: 0, steering: 0.12 });
    for (let frame = 0; frame < 240; frame += 1) {
      runtime.step(1 / 60, vehicle.beforePhysicsStep);
    }
    const driven = vehicle.getState();
    if (Math.hypot(driven.position.x, driven.position.z) < 0.5 || Math.abs(driven.speed) < 1 || driven.groundedWheels < 2) {
      throw new Error(`Vehicle failed to drive: displacement=${Math.hypot(driven.position.x, driven.position.z).toFixed(2)}, x=${driven.position.x.toFixed(2)}, z=${driven.position.z.toFixed(2)}, speed=${driven.speed.toFixed(2)}, grounded=${driven.groundedWheels}.`);
    }

    vehicle.setControls({ throttle: 0, brake: 1, steering: 0 });
    for (let frame = 0; frame < 60; frame += 1) {
      runtime.step(1 / 60, vehicle.beforePhysicsStep);
    }
    const braking = vehicle.getState();
    if (braking.groundedWheels < 2) {
      throw new Error(`Vehicle lost ground contact while braking: grounded=${braking.groundedWheels}.`);
    }
    if (Math.abs(braking.speed) >= Math.abs(driven.speed) * 0.75) {
      throw new Error(`Vehicle braking did not reduce speed sufficiently: ${driven.speed.toFixed(2)} -> ${braking.speed.toFixed(2)}.`);
    }
    return { driven, braking, wheelCount: vehicle.controller.numWheels() };
  } finally {
    vehicle.dispose();
    runtime.dispose();
  }
}
