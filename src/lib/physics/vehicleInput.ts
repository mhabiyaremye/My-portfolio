import type { VehicleControls } from "./vehicleController";

export const NEUTRAL_VEHICLE_CONTROLS: Readonly<VehicleControls> = Object.freeze({
  throttle: 0,
  brake: 0,
  steering: 0,
});

const clamp = (value: number, minimum: number, maximum: number) =>
  Math.min(maximum, Math.max(minimum, value));

/** Rejects NaN and infinities and constrains every control to its safe range. */
export function normalizeVehicleControls(
  controls: Partial<VehicleControls> = {},
): VehicleControls {
  const finiteOrZero = (value: number | undefined) =>
    typeof value === "number" && Number.isFinite(value) ? value : 0;

  const throttle = clamp(finiteOrZero(controls.throttle), 0, 1);
  const brake = clamp(finiteOrZero(controls.brake), 0, 1);

  return {
    throttle: brake > 0 ? 0 : throttle,
    brake,
    steering: clamp(finiteOrZero(controls.steering), -1, 1),
  };
}

const KEY_BINDINGS: Readonly<Record<string, keyof VehicleControls>> = {
  w: "throttle",
  arrowup: "throttle",
  s: "brake",
  arrowdown: "brake",
  a: "steering",
  arrowleft: "steering",
  d: "steering",
  arrowright: "steering",
};

/**
 * Maps the currently-held keys to controls. Recomputing from the full set
 * means releasing one key cannot accidentally cancel another held key.
 */
export function getKeyboardVehicleControls(
  pressedKeys: ReadonlySet<string>,
): VehicleControls {
  const keys = new Set([...pressedKeys].map((key) => key.toLowerCase()));
  const left = keys.has("a") || keys.has("arrowleft");
  const right = keys.has("d") || keys.has("arrowright");

  return normalizeVehicleControls({
    throttle: [...keys].some((key) => KEY_BINDINGS[key] === "throttle") ? 1 : 0,
    brake: [...keys].some((key) => KEY_BINDINGS[key] === "brake") ? 1 : 0,
    steering: Number(right) - Number(left),
  });
}

/** True only for keys owned by the driving demo. */
export function isVehicleControlKey(key: string): boolean {
  return Object.hasOwn(KEY_BINDINGS, key.toLowerCase());
}
