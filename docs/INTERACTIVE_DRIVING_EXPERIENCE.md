# Interactive driving experience

## Purpose

Turn the existing vehicle physics prototype into a deliberate, accessible portfolio interaction without making the fixed decorative HM scene interactive or allowing controls to interfere with normal page navigation.

## Architecture decision

- Keep `ExperienceScene` decorative, pointer-transparent, and hidden from assistive technology. It remains responsible for the portfolio lettermark and its lightweight visual treatment.
- Build the vehicle experience as a separate, explicitly labelled section with its own React island, renderer, camera, and `createDrivingSession()` lifecycle.
- Keep Rapier authoritative. The Three.js vehicle is a render-only representation of the chassis transform; it must never implement its own movement.
- Expose one typed control contract shared by keyboard, pointer/touch controls, the driving session, and tests.
- Scope keyboard handling to a focusable driving surface. Never capture arrow keys or WASD globally while a visitor is navigating or typing elsewhere on the portfolio.
- Use press-and-hold touch/pointer controls with pointer capture and guaranteed neutralisation on pointer-up, pointer-cancel, lost capture, window blur, visibility loss, and component teardown.
- Pause the physics session when the demo is outside the viewport or the document is hidden. Resume the same session without resetting the vehicle.
- Keep controls usable without WebGL where practical; announce status and instructions through semantic HTML rather than relying on canvas content.

## Delivery sequence

1. **Input and session contract:** typed throttle, brake, and steering state; safe neutral defaults; deterministic reset on all interruption paths.
2. **Accessible controls:** focus-scoped keyboard controls plus large touch-friendly press-and-hold buttons; visible instructions and speed/status text.
3. **Camera and vehicle presentation:** follow the chassis with a stable camera, keep the vehicle in frame, and avoid coupling camera movement to the decorative monogram.
4. **Small test environment:** bounded drivable ground, visible barriers, and collision response with no possibility of silently driving out of the demo.
5. **Verification:** unit-level input mapping tests, Rapier acceleration/steering/braking/collision probes, Playwright keyboard and touch interaction tests, pause/resume and teardown tests, and desktop/mobile visual review.

## Acceptance criteria

- Acceleration, steering, and braking change the Rapier chassis state in the expected direction.
- Releasing controls always returns the corresponding input to zero.
- Losing focus, cancelling a touch, hiding the tab, leaving the demo viewport, or disposing the component cannot leave throttle or steering stuck.
- The camera follows the vehicle smoothly and the vehicle remains visible during normal driving.
- Barriers constrain the vehicle through physics colliders, not visual-only geometry.
- The demo has keyboard instructions, labelled controls, visible status, and a non-WebGL fallback.
- The existing portfolio navigation, reduced-motion fallback, decorative scene, and responsive layout continue to pass their current regression suite.

## Scope boundary

This work does not authorise a merge or deployment. Keep all implementation on `rebuild/astro-typescript-foundation`, make small reviewable commits, and retain the existing draft PR as the only review path.
