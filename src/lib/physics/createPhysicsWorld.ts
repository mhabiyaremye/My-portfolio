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

/**
 * Exercises the browser-loaded WASM module and a real collision step without
 * coupling the current decorative Three.js scene to the future driving world.
 */
export async function runBrowserPhysicsProbe(): Promise<number> {
  const physics = await createPhysicsWorld();
  const { RAPIER, world } = physics;

  try {
    const ground = world.createRigidBody(
      RAPIER.RigidBodyDesc.fixed().setTranslation(0, -0.5, 0),
    );
    world.createCollider(RAPIER.ColliderDesc.cuboid(5, 0.5, 5), ground);

    const testBody = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 2, 0),
    );
    world.createCollider(RAPIER.ColliderDesc.ball(0.25).setRestitution(0), testBody);

    for (let frame = 0; frame < 120; frame += 1) {
      world.step();
    }

    const bodyHeight = testBody.translation().y;
    if (!Number.isFinite(bodyHeight) || bodyHeight < 0.15 || bodyHeight > 0.5) {
      throw new Error(`Browser physics probe did not settle on the ground (y=${bodyHeight}).`);
    }

    return bodyHeight;
  } finally {
    physics.dispose();
  }
}
