import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { createDrivingSession } from "../lib/physics/drivingSession";
import { getCombinedVehicleControls, isVehicleControlKey, NEUTRAL_VEHICLE_CONTROLS, type VehicleButtonControl } from "../lib/physics/vehicleInput";

const WORLD_SCALE = 16;

export default function DrivingExperience() {
  const sectionRef = useRef<HTMLElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const vehicleRef = useRef<HTMLDivElement>(null);
  const speedRef = useRef<HTMLOutputElement>(null);
  const sessionRef = useRef<Awaited<ReturnType<typeof createDrivingSession>> | null>(null);
  const keysRef = useRef(new Set<string>());
  const buttonsRef = useRef(new Set<VehicleButtonControl>());
  const pointersRef = useRef(new Map<number, VehicleButtonControl>());
  const frameRef = useRef(0);
  const runningRef = useRef(false);
  const [status, setStatus] = useState("Preparing the driving session…");

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let cancelled = false;
    let visible = false;
    let session: Awaited<ReturnType<typeof createDrivingSession>> | null = null;
    let previousTime = 0;
    let observer: IntersectionObserver | undefined;

    const applyControls = () => {
      if (session && runningRef.current) {
        session.setControls(getCombinedVehicleControls(keysRef.current, buttonsRef.current));
      }
    };
    const releaseInputs = () => {
      keysRef.current.clear();
      buttonsRef.current.clear();
      pointersRef.current.clear();
      if (session && runningRef.current) session.setControls(NEUTRAL_VEHICLE_CONTROLS);
      section.dataset.inputState = "neutral";
    };
    const stop = (announce = true) => {
      runningRef.current = false;
      cancelAnimationFrame(frameRef.current);
      releaseInputs();
      session?.pause();
      if (session) {
        section.dataset.sessionState = "paused";
        if (announce) setStatus("Paused — controls are neutral while the demo is out of view.");
      }
    };
    const frame = (time: number) => {
      if (!runningRef.current || cancelled || !session) return;
      frameRef.current = requestAnimationFrame(frame);
      const delta = previousTime === 0 ? 0 : Math.min((time - previousTime) / 1000, 0.05);
      previousTime = time;
      session.step(delta);
      const state = session.getState();
      if (worldRef.current) {
        worldRef.current.style.transform = `translate3d(calc(-50% - ${state.position.x * WORLD_SCALE}px), calc(-50% + ${state.position.z * WORLD_SCALE}px), 0)`;
      }
      if (vehicleRef.current) {
        const { x, y, z, w } = state.rotation;
        const yaw = Math.atan2(2 * (w * y + x * z), 1 - 2 * (y * y + z * z));
        vehicleRef.current.style.transform = `translate(-50%, -50%) rotate(${-yaw + Math.PI}rad)`;
      }
      if (speedRef.current) speedRef.current.value = `${Math.abs(state.speed).toFixed(1)} m/s`;
      section.dataset.speed = Math.abs(state.speed).toFixed(2);
      section.dataset.position = `${state.position.x.toFixed(2)},${state.position.z.toFixed(2)}`;
    };
    const start = () => {
      if (!session || runningRef.current || cancelled || document.hidden || !visible) return;
      session.resume();
      runningRef.current = true;
      previousTime = 0;
      applyControls();
      section.dataset.sessionState = "running";
      setStatus("Ready. Hold a control to move; release it to return to neutral.");
      frameRef.current = requestAnimationFrame(frame);
    };
    const updateVisibility = () => {
      if (document.hidden || !visible) stop();
      else start();
    };
    const handleWindowBlur = () => releaseInputs();
    const handleVisibility = () => document.hidden ? stop() : updateVisibility();
    const handleGlobalPointerEnd = (event: PointerEvent) => {
      const control = pointersRef.current.get(event.pointerId);
      if (!control) return;
      pointersRef.current.delete(event.pointerId);
      if (![...pointersRef.current.values()].includes(control)) buttonsRef.current.delete(control);
      applyControls();
      section.dataset.inputState =
        keysRef.current.size || buttonsRef.current.size ? "active" : "neutral";
    };

    section.dataset.sessionState = "initializing";
    section.dataset.inputState = "neutral";
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        visible = entry.isIntersecting && entry.intersectionRatio > 0;
        updateVisibility();
      }
    }, { threshold: 0.01 });
    observer.observe(section);
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("pointerup", handleGlobalPointerEnd);
    window.addEventListener("pointercancel", handleGlobalPointerEnd);
    document.addEventListener("visibilitychange", handleVisibility);

    void createDrivingSession().then((created) => {
      if (cancelled) { created.dispose(); return; }
      session = created;
      sessionRef.current = created;
      section.dataset.sessionState = "ready";
      section.dataset.wheelCount = String(created.wheelCount);
      section.dataset.boundaryCount = String(created.boundaryCount);
      setStatus("Ready. Focus the driving area, then use W/A/S/D or the arrow keys.");
      updateVisibility();
    }).catch((error: unknown) => {
      if (cancelled) return;
      section.dataset.sessionState = "error";
      setStatus(error instanceof Error ? `Driving session unavailable: ${error.message}` : "Driving session unavailable. The rest of the portfolio remains usable.");
    });

    return () => {
      cancelled = true;
      stop(false);
      observer?.disconnect();
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("pointerup", handleGlobalPointerEnd);
      window.removeEventListener("pointercancel", handleGlobalPointerEnd);
      document.removeEventListener("visibilitychange", handleVisibility);
      session?.dispose();
      if (sessionRef.current === session) sessionRef.current = null;
      section.dataset.sessionState = "disposed";
    };
  }, []);

  const syncInput = () => {
    const session = sessionRef.current;
    if (session && runningRef.current) session.setControls(getCombinedVehicleControls(keysRef.current, buttonsRef.current));
    const section = sectionRef.current;
    if (section) section.dataset.inputState = keysRef.current.size || buttonsRef.current.size ? "active" : "neutral";
  };
  const keyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!isVehicleControlKey(event.key)) return;
    event.preventDefault();
    keysRef.current.add(event.key.toLowerCase());
    syncInput();
  };
  const keyUp = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!isVehicleControlKey(event.key)) return;
    event.preventDefault();
    keysRef.current.delete(event.key.toLowerCase());
    syncInput();
  };
  const stageBlur = () => { keysRef.current.clear(); syncInput(); };
  const updateButton = (control: VehicleButtonControl, pressed: boolean) => {
    if (pressed) buttonsRef.current.add(control);
    else buttonsRef.current.delete(control);
    syncInput();
  };
  const pointerDown = (event: ReactPointerEvent<HTMLButtonElement>, control: VehicleButtonControl) => {
    event.preventDefault();
    pointersRef.current.set(event.pointerId, control);
    updateButton(control, true);
    // A window-level pointerup/pointercancel listener releases the press even
    // if the pointer leaves the button; this avoids capture edge cases on touch.
  };
  const pointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const control = pointersRef.current.get(event.pointerId);
    if (!control) return;
    pointersRef.current.delete(event.pointerId);
    updateButton(control, [...pointersRef.current.values()].includes(control));
  };
  const controlKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, control: VehicleButtonControl) => {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    updateButton(control, true);
  };
  const controlKeyUp = (event: ReactKeyboardEvent<HTMLButtonElement>, control: VehicleButtonControl) => {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    updateButton(control, false);
  };
  const controlBlur = (control: VehicleButtonControl) => {
    updateButton(control, [...pointersRef.current.values()].includes(control));
  };
  const resetVehicle = () => {
    const session = sessionRef.current;
    if (!session) return;
    keysRef.current.clear();
    buttonsRef.current.clear();
    pointersRef.current.clear();
    session.reset();
    session.setControls(NEUTRAL_VEHICLE_CONTROLS);
    syncInput();
    if (speedRef.current) speedRef.current.value = "0.0 m/s";
    setStatus("Vehicle reset to the centre of the arena.");
  };

  return (
    <section ref={sectionRef} className="content-section section-shell driving-section" id="driving-experience" aria-labelledby="driving-title" data-driving-experience data-session-state="loading">
      <div className="section-kicker">Interactive experience</div>
      <div className="section-main driving-main">
        <p className="section-overline">A small physics experiment</p>
        <h2 id="driving-title">Take the wheel. <em>Explore the physics.</em></h2>
        <p className="driving-intro">A real-time vehicle simulation powered by Rapier physics. The rendered car follows the physics body; controls only affect the simulation while this section is visible.</p>
        <div className="driving-dashboard">
          <div className="driving-stage-shell">
            <div className="driving-stage" tabIndex={0} aria-label="Driving area. Use W or Arrow Up to accelerate, S or Arrow Down to brake, and A or D or the left and right arrow keys to steer." aria-describedby="driving-instructions" onKeyDown={keyDown} onKeyUp={keyUp} onBlur={stageBlur} data-testid="driving-stage">
              <div className="driving-world" ref={worldRef} aria-hidden="true">
                <div className="driving-world-grid" />
                <div className="driving-arena" />
                <div className="driving-world-axis driving-world-axis--x" />
                <div className="driving-world-axis driving-world-axis--z" />
                <div className="driving-vehicle" ref={vehicleRef}>
                  <svg viewBox="0 0 120 68" role="presentation">
                    <path className="vehicle-shadow" d="M18 10h77q12 0 15 13v22q-3 13-15 13H18Q6 58 5 45V23Q6 10 18 10Z" />
                    <path className="vehicle-body" d="M18 8h77q12 0 15 13v26q-3 13-15 13H18Q6 60 5 47V21Q6 8 18 8Z" />
                    <path className="vehicle-window" d="M43 13h38q8 0 10 8v26H43Z" />
                    <path className="vehicle-windscreen" d="M91 17q10 2 12 11v12q-2 9-12 10Z" />
                    <path className="vehicle-front-light" d="M106 19h4v8h-4m0 14h4v8h-4" />
                    <path className="vehicle-wheel" d="M22 4h18v8H22m0 44h18v8H22m45-60h18v8H67m0 44h18v8H67" />
                  </svg>
                </div>
              </div>
              <span className="driving-stage-label">LIVE PHYSICS · RAPIER</span>
            </div>
            <p id="driving-instructions" className="driving-instructions">Click the driving area to focus it. Keyboard: W/A/S/D or arrow keys. Touch: press and hold the controls below. Releasing a control stops that input.</p>
          </div>
          <aside className="driving-telemetry" aria-label="Vehicle telemetry">
            <div className="telemetry-reading"><span className="fact-label">Speed</span><output ref={speedRef} aria-label="Vehicle speed">0.0 m/s</output></div>
            <div className="telemetry-reading"><span className="fact-label">Physics</span><strong>Rapier 3D</strong></div>
            <div className="telemetry-reading"><span className="fact-label">Wheels</span><strong>4</strong></div>
            <p className="driving-status" role="status" aria-live="polite">{status}</p>
          </aside>
        </div>
        <div className="driving-controls" aria-label="Touch driving controls">
          {([
            ["left", "Steer left", "←"],
            ["brake", "Brake", "Brake"],
            ["accelerate", "Accelerate", "Accelerate"],
            ["right", "Steer right", "→"],
          ] as const).map(([control, label, glyph]) => (
            <button key={control} className={`driving-control driving-control--${control}`} type="button" aria-label={label}
              onPointerDown={(event) => pointerDown(event, control)} onPointerUp={pointerUp}
              onPointerCancel={pointerUp}
              onKeyDown={(event) => controlKeyDown(event, control)} onKeyUp={(event) => controlKeyUp(event, control)}
              onBlur={() => controlBlur(control)}>
              <span aria-hidden="true">{glyph}</span>
            </button>
          ))}
        </div>
        <button className="driving-reset" type="button" onClick={resetVehicle}>Reset vehicle <span aria-hidden="true">↺</span></button>
      </div>
    </section>
  );
}
