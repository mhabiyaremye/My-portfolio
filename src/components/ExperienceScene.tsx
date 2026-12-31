import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import type { Group } from "three";
import * as THREE from "three";

type SceneMood = "hero" | "about" | "capabilities" | "work" | "experience" | "contact";

type PointerPosition = {
  x: number;
  y: number;
};

const sceneTargets: Record<SceneMood, { scale: number; y: number; tilt: number; speed: number }> = {
  hero: { scale: 1, y: 0, tilt: 0.12, speed: 0.18 },
  about: { scale: 0.86, y: 0.22, tilt: -0.2, speed: 0.12 },
  capabilities: { scale: 1.08, y: -0.12, tilt: 0.3, speed: 0.22 },
  work: { scale: 0.92, y: 0.08, tilt: -0.32, speed: 0.15 },
  experience: { scale: 1.04, y: -0.08, tilt: 0.18, speed: 0.2 },
  contact: { scale: 0.78, y: 0.16, tilt: -0.12, speed: 0.1 },
};

const orbitPositions = Array.from({ length: 18 }, (_, index) => {
  const angle = (index / 18) * Math.PI * 2;
  const radius = index % 3 === 0 ? 1.82 : 1.58;
  return [
    Math.cos(angle) * radius,
    Math.sin(angle * 2) * 0.34,
    Math.sin(angle) * radius,
  ] as [number, number, number];
});

function Sculpture({ mood, pointer }: { mood: SceneMood; pointer: RefObject<PointerPosition> }) {
  const sculpture = useRef<Group>(null);
  const rings = useRef<Group>(null);
  const target = sceneTargets[mood];

  useFrame((state, delta) => {
    if (!sculpture.current || !rings.current) return;

    const elapsed = state.clock.elapsedTime;
    const damping = Math.min(delta * 2.2, 1);
    const pointerPosition = pointer.current;

    sculpture.current.rotation.x = THREE.MathUtils.damp(
      sculpture.current.rotation.x,
      target.tilt + pointerPosition.y * 0.12,
      2.2,
      delta,
    );
    sculpture.current.rotation.y += delta * target.speed;
    sculpture.current.rotation.z = THREE.MathUtils.damp(
      sculpture.current.rotation.z,
      pointerPosition.x * 0.14,
      2,
      delta,
    );
    sculpture.current.position.y = THREE.MathUtils.damp(
      sculpture.current.position.y,
      target.y + Math.sin(elapsed * 0.45) * 0.045,
      2,
      delta,
    );
    sculpture.current.scale.setScalar(
      THREE.MathUtils.damp(sculpture.current.scale.x, target.scale, 2, delta),
    );

    rings.current.rotation.x = THREE.MathUtils.damp(
      rings.current.rotation.x,
      0.45 + target.tilt * 0.7,
      1.8,
      delta,
    );
    rings.current.rotation.y += delta * -target.speed * 0.6;
    rings.current.rotation.z = THREE.MathUtils.damp(
      rings.current.rotation.z,
      -pointerPosition.x * 0.08,
      2,
      delta,
    );
    rings.current.position.x = THREE.MathUtils.damp(
      rings.current.position.x,
      pointerPosition.x * 0.12,
      2,
      delta,
    );
    rings.current.position.z = Math.sin(elapsed * 0.3) * 0.04;

    // Keep interpolation stable when the browser resumes from a suspended tab.
    if (delta > 0.1) sculpture.current.rotation.y += damping * 0.001;
  });

  return (
    <group>
      <group ref={sculpture}>
        <mesh>
          <torusKnotGeometry args={[0.86, 0.19, 180, 18, 2, 3]} />
          <meshStandardMaterial
            color="#858b63"
            metalness={0.58}
            roughness={0.28}
            envMapIntensity={0.7}
          />
        </mesh>
        <mesh scale={0.67}>
          <icosahedronGeometry args={[0.8, 2]} />
          <meshStandardMaterial
            color="#c17a5b"
            metalness={0.42}
            roughness={0.34}
            wireframe
            transparent
            opacity={0.5}
          />
        </mesh>
      </group>

      <group ref={rings}>
        <mesh rotation={[Math.PI / 2.3, 0.2, 0.3]}>
          <torusGeometry args={[1.45, 0.012, 8, 160]} />
          <meshStandardMaterial color="#b9795b" metalness={0.6} roughness={0.32} />
        </mesh>
        <mesh rotation={[0.4, Math.PI / 2.1, -0.4]}>
          <torusGeometry args={[1.68, 0.009, 8, 160]} />
          <meshStandardMaterial color="#7e8660" metalness={0.45} roughness={0.38} />
        </mesh>
        {orbitPositions.map((position, index) => (
          <mesh key={index} position={position} scale={index % 4 === 0 ? 0.055 : 0.027}>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial
              color={index % 3 === 0 ? "#b9795b" : "#858b63"}
              metalness={0.35}
              roughness={0.3}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function StaticFallback({ standalone = false }: { standalone?: boolean }) {
  return (
    <div className={standalone ? "scene-fallback scene-fallback--standalone" : "scene-fallback"} aria-hidden="true">
      <span className="fallback-ring fallback-ring-one" />
      <span className="fallback-ring fallback-ring-two" />
      <span className="fallback-core">HM</span>
    </div>
  );
}

export default function ExperienceScene() {
  const pointer = useRef<PointerPosition>({ x: 0, y: 0 });
  const [mood, setMood] = useState<SceneMood>("hero");
  const [motionAllowed, setMotionAllowed] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setMotionAllowed(!mediaQuery.matches);
    const updateVisibility = () => setPageVisible(!document.hidden);
    const updatePointer = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    updateMotionPreference();
    updateVisibility();
    mediaQuery.addEventListener("change", updateMotionPreference);
    document.addEventListener("visibilitychange", updateVisibility);
    window.addEventListener("pointermove", updatePointer, { passive: true });

    let cancelled = false;
    let destroyTriggers: (() => void) | undefined;

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([gsapModule, scrollTriggerModule]) => {
        if (cancelled) return;

        const gsap = gsapModule.gsap;
        const ScrollTrigger = scrollTriggerModule.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);

        const sections = Array.from(
          document.querySelectorAll<HTMLElement>("[data-scene-state]"),
        );

        const triggers = sections.map((section) =>
          ScrollTrigger.create({
            trigger: section,
            start: "top center",
            end: "bottom center",
            onEnter: () => {
              const nextMood = section.dataset.sceneState as SceneMood | undefined;
              if (nextMood && nextMood in sceneTargets) setMood(nextMood);
            },
            onEnterBack: () => {
              const nextMood = section.dataset.sceneState as SceneMood | undefined;
              if (nextMood && nextMood in sceneTargets) setMood(nextMood);
            },
          }),
        );

        destroyTriggers = () => {
          triggers.forEach((trigger) => trigger.kill());
        };
        ScrollTrigger.refresh();
      },
    );

    return () => {
      cancelled = true;
      destroyTriggers?.();
      mediaQuery.removeEventListener("change", updateMotionPreference);
      document.removeEventListener("visibilitychange", updateVisibility);
      window.removeEventListener("pointermove", updatePointer);
    };
  }, []);

  if (!motionAllowed) return <StaticFallback standalone />;

  return (
    <div className="experience-scene" data-active-scene={mood} aria-hidden="true">
      <StaticFallback />
      <Canvas
        frameloop={pageVisible ? "always" : "never"}
        dpr={[1, 1.35]}
        camera={{ position: [0, 0, 5.8], fov: 38 }}
        gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
        fallback={<StaticFallback standalone />}
      >
        <ambientLight intensity={1.15} />
        <directionalLight position={[3, 4, 5]} intensity={2.2} color="#fff4df" />
        <pointLight position={[-3, -2, 1]} intensity={1.2} color="#bd8061" />
        <Sculpture mood={mood} pointer={pointer} />
      </Canvas>
    </div>
  );
}
