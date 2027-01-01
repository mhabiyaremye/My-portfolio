import assert from "node:assert/strict";
import test from "node:test";
import {
  getKeyboardVehicleControls,
  isVehicleControlKey,
  normalizeVehicleControls,
} from "../src/lib/physics/vehicleInput.ts";

test("normalizes invalid and out-of-range values safely", () => {
  assert.deepEqual(normalizeVehicleControls({
    throttle: Number.NaN,
    brake: Number.POSITIVE_INFINITY,
    steering: -4,
  }), { throttle: 0, brake: 0, steering: -1 });
  assert.deepEqual(normalizeVehicleControls({
    throttle: 2,
    brake: 0,
    steering: 4,
  }), { throttle: 1, brake: 0, steering: 1 });
});

test("braking takes priority over throttle", () => {
  assert.deepEqual(normalizeVehicleControls({
    throttle: 1,
    brake: 1,
    steering: 0.5,
  }), { throttle: 0, brake: 1, steering: 0.5 });
});

test("maps WASD and arrow keys to the same controls", () => {
  assert.deepEqual(
    getKeyboardVehicleControls(new Set(["w", "a"])),
    { throttle: 1, brake: 0, steering: -1 },
  );
  assert.deepEqual(
    getKeyboardVehicleControls(new Set(["ArrowUp", "ArrowRight"])),
    { throttle: 1, brake: 0, steering: 1 },
  );
});

test("opposing steering keys cancel without cancelling throttle", () => {
  assert.deepEqual(
    getKeyboardVehicleControls(new Set(["w", "a", "d"])),
    { throttle: 1, brake: 0, steering: 0 },
  );
});

test("recomputing after key release returns to neutral", () => {
  assert.deepEqual(getKeyboardVehicleControls(new Set()), {
    throttle: 0,
    brake: 0,
    steering: 0,
  });
  assert.equal(isVehicleControlKey("ArrowDown"), true);
  assert.equal(isVehicleControlKey("Escape"), false);
});


test("combines keyboard and press-and-hold controls safely", async () => {
  const { getCombinedVehicleControls } = await import("../src/lib/physics/vehicleInput.ts");
  assert.deepEqual(getCombinedVehicleControls(new Set(["w", "a"]), new Set(["right", "brake"])),
    { throttle: 0, brake: 1, steering: 0 });
  assert.deepEqual(getCombinedVehicleControls(new Set(), new Set(["accelerate", "left"])),
    { throttle: 1, brake: 0, steering: -1 });
  assert.deepEqual(getCombinedVehicleControls(new Set(), new Set()),
    { throttle: 0, brake: 0, steering: 0 });
});
