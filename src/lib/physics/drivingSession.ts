import { createPhysicsRuntime } from "./createPhysicsWorld";
import { createVehicleController, type VehicleControls } from "./vehicleController";

/**
 * Owns the long-lived physics world, ground plane, and vehicle for one
 * browser driving session. Rendering visibility pauses simulation without
 * destroying the world or resetting the vehicle.
 */
export async function createDrivingSession() {
  const runtime = await createPhysicsRuntime();
  try {
    const ground = runtime.world.createRigidBody(
      runtime.RAPIER.RigidBodyDesc.fixed().setTranslation(0, -0.1, 0),
    );
    runtime.world.createCollider(
      runtime.RAPIER.ColliderDesc.cuboid(500, 0.1, 500),
      ground,
    );

    const vehicle = await createVehicleController(runtime);
    let paused = true;
    let disposed = false;

    return {
      wheelCount: vehicle.controller.numWheels(),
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
      pause() {
        if (disposed || paused) return;
        paused = true;
        vehicle.setControls({ throttle: 0, brake: 0, steering: 0 });
      },
      resume() {
        if (disposed) throw new Error("Cannot resume a disposed driving session.");
        paused = false;
      },
      get isPaused() {
        return paused;
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        paused = true;
        vehicle.dispose();
        runtime.dispose();
      },
    };
  } catch (error) {
    runtime.dispose();
    throw error;
  }
}
