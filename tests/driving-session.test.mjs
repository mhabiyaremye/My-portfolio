import assert from "node:assert/strict";
import test from "node:test";
import { createDrivingSession } from "../src/lib/physics/drivingSession.ts";

test("driving session has four solid boundaries and keeps the vehicle inside", async () => {
  const session = await createDrivingSession();
  try {
    assert.equal(session.wheelCount, 4);
    assert.equal(session.boundaryCount, 4);
    assert.equal(session.isPaused, true);
    session.resume();
    session.setControls({ throttle: 1, brake: 0, steering: 0 });
    for (let frame = 0; frame < 600; frame += 1) session.step(1 / 60);
    const state = session.getState();
    assert.ok(state.position.x > 5, `vehicle should travel toward boundary, got x=${state.position.x.toFixed(2)}`);
    assert.ok(state.position.x < 13.5, `vehicle should be stopped by boundary, got x=${state.position.x.toFixed(2)}`);
  } finally {
    session.dispose();
  }
});
