import { createPhysicsRuntime } from "./createPhysicsWorld";
import { createVehicleController, type VehicleControls } from "./vehicleController";

/** Owns the physics world, bounded ground, solid perimeter, and vehicle for one session. */
export async function createDrivingSession() {
  const runtime = await createPhysicsRuntime();
  try {
    const ground = runtime.world.createRigidBody(
      runtime.RAPIER.RigidBodyDesc.fixed().setTranslation(0, -0.1, 0),
    );
    runtime.world.createCollider(runtime.RAPIER.ColliderDesc.cuboid(500, 0.1, 500), ground);

    // A 28 m × 16 m arena; these are real fixed Rapier colliders.
    const wallDefinitions = [
      { position: { x: 14, y: 1, z: 0 }, halfExtents: { x: 0.35, y: 1, z: 8.35 } },
      { position: { x: -14, y: 1, z: 0 }, halfExtents: { x: 0.35, y: 1, z: 8.35 } },
      { position: { x: 0, y: 1, z: 8 }, halfExtents: { x: 14.35, y: 1, z: 0.35 } },
      { position: { x: 0, y: 1, z: -8 }, halfExtents: { x: 14.35, y: 1, z: 0.35 } },
    ] as const;
    const boundaryBodies = wallDefinitions.map(({ position, halfExtents }) => {
      const body = runtime.world.createRigidBody(
        runtime.RAPIER.RigidBodyDesc.fixed().setTranslation(position.x, position.y, position.z),
      );
      runtime.world.createCollider(
        runtime.RAPIER.ColliderDesc.cuboid(halfExtents.x, halfExtents.y, halfExtents.z),
        body,
      );
      return body;
    });

    const vehicle = await createVehicleController(runtime);
    let paused = true;
    let disposed = false;

    return {
      wheelCount: vehicle.controller.numWheels(),
      boundaryCount: boundaryBodies.length,
      setControls(controls: VehicleControls) {
        if (disposed) throw new Error("Cannot control a disposed driving session.");
        vehicle.setControls(controls);
      },
      step(frameDeltaSeconds: number) {
        if (disposed) throw new Error("Cannot step a disposed driving session.");
        if (paused) return 0;
        return runtime.step(frameDeltaSeconds, vehicle.beforePhysicsStep);
      },
      getState() {
        if (disposed) throw new Error("Cannot read a disposed driving session.");
        return vehicle.getState();
      },
      reset() {
        if (disposed) throw new Error("Cannot reset a disposed driving session.");
        vehicle.reset();
      },
      pause() {
        if (disposed || paused) return;
        paused = true;
        vehicle.setControls({ throttle: 0, brake: 0, steering: 0 });
      },
      resume() {
        if (disposed) throw new Error("Cannot resume a disposed driving session.");
        paused = false;
      },
      get isPaused() { return paused; },
      dispose() {
        if (disposed) return;
        disposed = true;
        paused = true;
        vehicle.dispose();
        boundaryBodies.forEach((body) => runtime.world.removeRigidBody(body));
        runtime.dispose();
      },
    };
  } catch (error) {
    runtime.dispose();
    throw error;
  }
}
