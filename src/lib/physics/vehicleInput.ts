import type { VehicleControls } from "./vehicleController";
export type VehicleButtonControl = "accelerate" | "brake" | "left" | "right";
export const NEUTRAL_VEHICLE_CONTROLS: Readonly<VehicleControls> = Object.freeze({ throttle: 0, brake: 0, steering: 0 });
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Rejects non-finite values and constrains controls to safe ranges. */
export function normalizeVehicleControls(controls: Partial<VehicleControls> = {}): VehicleControls {
  const finite = (value: number | undefined) => typeof value === "number" && Number.isFinite(value) ? value : 0;
  const throttle = clamp(finite(controls.throttle), 0, 1);
  const brake = clamp(finite(controls.brake), 0, 1);
  return { throttle: brake > 0 ? 0 : throttle, brake, steering: clamp(finite(controls.steering), -1, 1) };
}
const KEY_BINDINGS: Readonly<Record<string, keyof VehicleControls>> = {
  w: "throttle", arrowup: "throttle", s: "brake", arrowdown: "brake",
  a: "steering", arrowleft: "steering", d: "steering", arrowright: "steering",
};

/** Recomputes controls from all currently held keys, avoiding sticky input. */
export function getKeyboardVehicleControls(pressedKeys: ReadonlySet<string>): VehicleControls {
  const keys = new Set([...pressedKeys].map((key) => key.toLowerCase()));
  const left = keys.has("a") || keys.has("arrowleft");
  const right = keys.has("d") || keys.has("arrowright");
  return normalizeVehicleControls({
    throttle: [...keys].some((key) => KEY_BINDINGS[key] === "throttle") ? 1 : 0,
    brake: [...keys].some((key) => KEY_BINDINGS[key] === "brake") ? 1 : 0,
    steering: Number(right) - Number(left),
  });
}

/** Combines keyboard and press-and-hold pointer controls. */
export function getCombinedVehicleControls(
  pressedKeys: ReadonlySet<string>,
  pressedButtons: ReadonlySet<VehicleButtonControl>,
): VehicleControls {
  const keys = new Set([...pressedKeys].map((key) => key.toLowerCase()));
  const keyboard = getKeyboardVehicleControls(keys);
  const left = keys.has("a") || keys.has("arrowleft") || pressedButtons.has("left");
  const right = keys.has("d") || keys.has("arrowright") || pressedButtons.has("right");
  return normalizeVehicleControls({
    throttle: keyboard.throttle || Number(pressedButtons.has("accelerate")),
    brake: keyboard.brake || Number(pressedButtons.has("brake")),
    steering: Number(right) - Number(left),
  });
}
export function isVehicleControlKey(key: string): boolean {
  return Object.hasOwn(KEY_BINDINGS, key.toLowerCase());
}
