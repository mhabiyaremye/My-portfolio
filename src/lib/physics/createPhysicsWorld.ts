type RapierApi = (typeof import("@dimforge/rapier3d-compat"))["default"];
type Gravity = { x: number; y: number; z: number };

let rapierInitialization: Promise<RapierApi> | undefined;

async function loadRapier(): Promise<RapierApi> {
  if (!rapierInitialization) {
    rapierInitialization = (async () => {
      const { default: RAPIER } = await import("@dimforge/rapier3d-compat");
      await RAPIER.init();
      return RAPIER;
    })().catch((error: unknown) => {
      rapierInitialization = undefined;
      throw error;
    });
  }

  return rapierInitialization;
}

export async function createPhysicsWorld(
  gravity: Gravity = { x: 0, y: -9.81, z: 0 },
) {
  const RAPIER = await loadRapier();
  const world = new RAPIER.World(gravity);
  world.timestep = 1 / 60;
  let disposed = false;

  return {
    RAPIER,
    world,
    dispose() {
      if (disposed) return;
      disposed = true;
      world.free();
    },
  };
}

export type PhysicsRuntimeOptions = {
  fixedTimeStep?: number;
  maxFrameDelta?: number;
  maxSubSteps?: number;
};

/** Owns one persistent Rapier world and advances it at a stable fixed timestep. */
export async function createPhysicsRuntime(
  gravity: Gravity = { x: 0, y: -9.81, z: 0 },
  options: PhysicsRuntimeOptions = {},
) {
  const fixedTimeStep = options.fixedTimeStep ?? 1 / 60;
  const maxFrameDelta = options.maxFrameDelta ?? 0.1;
  const maxSubSteps = options.maxSubSteps ?? 5;

  if (!Number.isFinite(fixedTimeStep) || fixedTimeStep <= 0) {
    throw new RangeError("fixedTimeStep must be a positive finite number.");
  }
  if (!Number.isFinite(maxFrameDelta) || maxFrameDelta <= 0) {
    throw new RangeError("maxFrameDelta must be a positive finite number.");
  }
  if (!Number.isInteger(maxSubSteps) || maxSubSteps < 1) {
    throw new RangeError("maxSubSteps must be a positive integer.");
  }

  const physics = await createPhysicsWorld(gravity);
  const { world } = physics;
  world.timestep = fixedTimeStep;
  let accumulator = 0;
  let disposed = false;

  return {
    ...physics,
    fixedTimeStep,
    step(frameDeltaSeconds: number, beforeEachStep?: () => void): number {
      if (disposed) throw new Error("Cannot step a disposed physics runtime.");
      if (!Number.isFinite(frameDeltaSeconds) || frameDeltaSeconds < 0) {
        throw new RangeError("frameDeltaSeconds must be a non-negative finite number.");
      }

      accumulator += Math.min(frameDeltaSeconds, maxFrameDelta);
      let subSteps = 0;
      while (accumulator >= fixedTimeStep && subSteps < maxSubSteps) {
        beforeEachStep?.();
        world.step();
        accumulator -= fixedTimeStep;
        subSteps += 1;
      }

      // Drop excessive backlog after a stalled tab rather than entering a spiral of death.
      if (subSteps === maxSubSteps && accumulator >= fixedTimeStep) {
        accumulator %= fixedTimeStep;
      }
      return accumulator / fixedTimeStep;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      accumulator = 0;
      physics.dispose();
    },
  };
}

/**
 * Exercises the browser-loaded WASM module and fixed-step runtime with a real
 * collision. This is a lifecycle probe, not the portfolio driving experience.
 */
export async function runBrowserPhysicsRuntimeProbe(): Promise<number> {
  const runtime = await createPhysicsRuntime();
  const { RAPIER, world } = runtime;

  try {
    const ground = world.createRigidBody(
      RAPIER.RigidBodyDesc.fixed().setTranslation(0, -0.5, 0),
    );
    world.createCollider(RAPIER.ColliderDesc.cuboid(5, 0.5, 5), ground);

    const testBody = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 2, 0),
    );
    world.createCollider(RAPIER.ColliderDesc.ball(0.25).setRestitution(0), testBody);

    // Sixty 30 Hz render frames must produce 120 deterministic 60 Hz physics steps.
    for (let frame = 0; frame < 60; frame += 1) {
      runtime.step(1 / 30);
    }

    const bodyHeight = testBody.translation().y;
    if (!Number.isFinite(bodyHeight) || bodyHeight < 0.15 || bodyHeight > 0.5) {
      throw new Error(`Browser physics probe did not settle on the ground (y=${bodyHeight}).`);
    }

    runtime.dispose();
    runtime.dispose();
    let rejectedAfterDispose = false;
    try {
      runtime.step(1 / 60);
    } catch {
      rejectedAfterDispose = true;
    }
    if (!rejectedAfterDispose) {
      throw new Error("Disposed physics runtime accepted another simulation step.");
    }

    return bodyHeight;
  } finally {
    runtime.dispose();
  }
}
