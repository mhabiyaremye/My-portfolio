import { useEffect, useRef, useState } from "react";
import { createDrivingSession } from "../lib/physics/drivingSession";

type SceneMood = "hero" | "about" | "capabilities" | "work" | "experience" | "contact";
type PointerPosition = { x: number; y: number };

const sceneTargets: Record<SceneMood, { scale: number; tilt: number; speed: number }> = {
  hero: { scale: 1, tilt: 0.08, speed: 0.12 },
  about: { scale: 0.92, tilt: -0.08, speed: 0.08 },
  capabilities: { scale: 1.04, tilt: 0.12, speed: 0.14 },
  work: { scale: 0.96, tilt: -0.12, speed: 0.1 },
  experience: { scale: 0.9, tilt: 0.06, speed: 0.08 },
  contact: { scale: 0.82, tilt: -0.04, speed: 0.06 },
};

function BrandMark({ standalone = false }: { standalone?: boolean }) {
  return (
    <div
      className={standalone ? "scene-fallback scene-fallback--standalone" : "scene-fallback"}
      aria-hidden="true"
    >
      <svg className="fallback-mark" viewBox="0 0 160 100">
        <path d="M12 88V12M12 50H52M52 12V88M76 88V12L108 52L140 12V88" />
      </svg>
    </div>
  );
}

export default function ExperienceScene() {
  const container = useRef<HTMLDivElement>(null);
  const moodRef = useRef<SceneMood>("hero");
  const pointer = useRef<PointerPosition>({ x: 0, y: 0 });
  const drivingSessionRef = useRef<Awaited<ReturnType<typeof createDrivingSession>> | null>(null);
  const [mood, setMood] = useState<SceneMood>("hero");
  const [motionAllowed, setMotionAllowed] = useState(true);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setMotionAllowed(!mediaQuery.matches);
    updateMotionPreference();
    mediaQuery.addEventListener("change", updateMotionPreference);
    return () => mediaQuery.removeEventListener("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    const element = container.current;
    if (!element || !motionAllowed) return;

    let cancelled = false;
    let visible = false;
    let running = false;
    let animationFrame = 0;
    let previousTime = 0;
    let renderedFrames = 0;
    let session: Awaited<ReturnType<typeof createDrivingSession>> | undefined;
    let observer: IntersectionObserver | undefined;
    const frameInterval = 1000 / 60;

    const stopSessionLoop = () => {
      running = false;
      cancelAnimationFrame(animationFrame);
      session?.pause();
      if (session) element.dataset.drivingSessionState = "paused";
    };

    const startSessionLoop = () => {
      if (running || cancelled || document.hidden || !visible || !session) return;
      session.resume();
      running = true;
      previousTime = 0;
      element.dataset.drivingSessionState = "running";

      const tick = (time: number) => {
        if (!running || cancelled || !session) return;
        animationFrame = requestAnimationFrame(tick);
        if (time - previousTime < frameInterval) return;

        const delta = previousTime === 0 ? 0 : Math.min((time - previousTime) / 1000, 0.05);
        previousTime = time;
        session.step(delta);
        renderedFrames += 1;
        element.dataset.drivingSessionSteps = String(renderedFrames);

        const state = session.getState();
        element.dataset.drivingSessionSpeed = Math.abs(state.speed).toFixed(2);
      };

      animationFrame = requestAnimationFrame(tick);
    };

    const updateVisibility = () => {
      if (document.hidden || !visible) stopSessionLoop();
      else startSessionLoop();
    };

    element.dataset.drivingSession = "loading";
    element.dataset.drivingSessionState = "initializing";

    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        visible = entry.isIntersecting;
        updateVisibility();
      }
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", updateVisibility);

    const initialize = async () => {
      try {
        const createdSession = await createDrivingSession();
        if (cancelled) {
          createdSession.dispose();
          return;
        }

        session = createdSession;
        drivingSessionRef.current = createdSession;
        element.dataset.drivingSession = "ready";
        element.dataset.drivingSessionWheels = String(session.wheelCount);
        element.dataset.drivingSessionGeneration = "1";
        updateVisibility();
      } catch (error) {
        if (cancelled) return;
        element.dataset.drivingSession = "error";
        element.dataset.drivingSessionError =
          error instanceof Error ? error.message.slice(0, 240) : String(error).slice(0, 240);
      }
    };

    void initialize();

    return () => {
      cancelled = true;
      stopSessionLoop();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
      session?.dispose();
      if (drivingSessionRef.current === session) drivingSessionRef.current = null;
      element.dataset.drivingSessionState = "disposed";
    };
  }, [motionAllowed]);

  useEffect(() => {
    const element = container.current;
    if (!element || !motionAllowed) return;

    let cancelled = false;
    let running = false;
    let contextLost = false;
    let frameInterval = 1000 / 60;
    let animationFrame = 0;
    let resizeObserver: ResizeObserver | undefined;
    let observer: IntersectionObserver | undefined;
    let renderer: import("three").WebGLRenderer | undefined;
    let scene: import("three").Scene | undefined;
    let camera: import("three").PerspectiveCamera | undefined;
    let disposeContextEvents: (() => void) | undefined;

    const updatePointer = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    const stopRendering = () => {
      running = false;
      cancelAnimationFrame(animationFrame);
    };

    type ThreeRuntime = Pick<
      typeof import("three"),
      | "AmbientLight"
      | "BoxGeometry"
      | "CylinderGeometry"
      | "DirectionalLight"
      | "Group"
      | "MathUtils"
      | "Mesh"
      | "MeshStandardMaterial"
      | "PerspectiveCamera"
      | "Scene"
      | "WebGLRenderer"
    >;
    let threeModule: ThreeRuntime | undefined;
    let vehicleModel: import("three").Group | undefined;

    const startRendering = () => {
      if (running || cancelled || contextLost || document.hidden || !renderer || !scene || !camera) return;
      running = true;
      const mark = scene.getObjectByName("portfolio-monogram");
      let previousTime = 0;

      const render = (time: number) => {
        if (!running || cancelled || !renderer || !scene || !camera || !threeModule) return;
        animationFrame = requestAnimationFrame(render);
        if (time - previousTime < frameInterval) return;

        const delta = previousTime === 0 ? 0 : Math.min((time - previousTime) / 1000, 0.05);
        previousTime = time;
        const target = sceneTargets[moodRef.current];
        const elapsed = time / 1000;

        const drivingSession = drivingSessionRef.current;
        if (vehicleModel && drivingSession) {
          const vehicleState = drivingSession.getState();
          vehicleModel.position.set(
            vehicleState.position.x,
            vehicleState.position.y,
            vehicleState.position.z,
          );
          vehicleModel.quaternion.set(
            vehicleState.rotation.x,
            vehicleState.rotation.y,
            vehicleState.rotation.z,
            vehicleState.rotation.w,
          );
          element.dataset.drivingModel = "ready";
          element.dataset.drivingModelPosition = [
            vehicleState.position.x,
            vehicleState.position.y,
            vehicleState.position.z,
          ].map((value) => value.toFixed(3)).join(",");
          element.dataset.drivingModelRotation = [
            vehicleState.rotation.x,
            vehicleState.rotation.y,
            vehicleState.rotation.z,
            vehicleState.rotation.w,
          ].map((value) => value.toFixed(3)).join(",");
        }

        if (mark) {
          mark.rotation.x = threeModule.MathUtils.damp(
            mark.rotation.x,
            target.tilt + pointer.current.y * 0.08,
            2,
            delta,
          );
          mark.rotation.y += delta * target.speed;
          mark.rotation.z = threeModule.MathUtils.damp(
            mark.rotation.z,
            pointer.current.x * 0.08,
            2,
            delta,
          );
          mark.position.y = 1.15 + Math.sin(elapsed * 0.45) * 0.045;
          const scale = threeModule.MathUtils.damp(mark.scale.x, target.scale, 2, delta);
          mark.scale.setScalar(scale);
        }
        renderer.render(scene, camera);
      };

      render(performance.now());
    };

    const initialize = async () => {
      try {
        const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
        const lowPowerDevice =
          navigator.hardwareConcurrency <= 4 || (deviceMemory !== undefined && deviceMemory <= 4);
        frameInterval = lowPowerDevice ? 1000 / 30 : 1000 / 60;

        const [
          ambientLightModule,
          boxGeometryModule,
          cylinderGeometryModule,
          directionalLightModule,
          groupModule,
          mathUtilsModule,
          meshModule,
          meshStandardMaterialModule,
          perspectiveCameraModule,
          sceneModule,
          webGLRendererModule,
        ] = await Promise.all([
          import("three/src/lights/AmbientLight.js"),
          import("three/src/geometries/BoxGeometry.js"),
          import("three/src/geometries/CylinderGeometry.js"),
          import("three/src/lights/DirectionalLight.js"),
          import("three/src/objects/Group.js"),
          import("three/src/math/MathUtils.js"),
          import("three/src/objects/Mesh.js"),
          import("three/src/materials/MeshStandardMaterial.js"),
          import("three/src/cameras/PerspectiveCamera.js"),
          import("three/src/scenes/Scene.js"),
          import("three/src/renderers/WebGLRenderer.js"),
        ]);

        const THREE: ThreeRuntime = {
          AmbientLight: ambientLightModule.AmbientLight,
          BoxGeometry: boxGeometryModule.BoxGeometry,
          CylinderGeometry: cylinderGeometryModule.CylinderGeometry,
          DirectionalLight: directionalLightModule.DirectionalLight,
          Group: groupModule.Group,
          MathUtils: mathUtilsModule.MathUtils,
          Mesh: meshModule.Mesh,
          MeshStandardMaterial: meshStandardMaterialModule.MeshStandardMaterial,
          PerspectiveCamera: perspectiveCameraModule.PerspectiveCamera,
          Scene: sceneModule.Scene,
          WebGLRenderer: webGLRendererModule.WebGLRenderer,
        };
        if (cancelled) return;
        threeModule = THREE;

        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
        camera.position.set(0, 0, 6.2);

        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: !lowPowerDevice,
          powerPreference: "low-power",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPowerDevice ? 1 : 1.35));
        element.dataset.renderProfile = lowPowerDevice ? "low-power" : "standard";
        renderer.setSize(element.clientWidth, element.clientHeight, false);
        renderer.domElement.setAttribute("aria-hidden", "true");
        element.appendChild(renderer.domElement);
        element.dataset.webglState = "ready";

        const handleContextLost = (event: Event) => {
          event.preventDefault();
          contextLost = true;
          element.dataset.webglState = "lost";
          stopRendering();
        };
        const handleContextRestored = () => {
          contextLost = false;
          element.dataset.webglState = "ready";
          startRendering();
        };
        renderer.domElement.addEventListener("webglcontextlost", handleContextLost);
        renderer.domElement.addEventListener("webglcontextrestored", handleContextRestored);
        disposeContextEvents = () => {
          renderer?.domElement.removeEventListener("webglcontextlost", handleContextLost);
          renderer?.domElement.removeEventListener("webglcontextrestored", handleContextRestored);
        };

        scene.add(new THREE.AmbientLight(0xffffff, 1.2));
        const keyLight = new THREE.DirectionalLight("#fff5df", 2.1);
        keyLight.position.set(3, 4, 5);
        scene.add(keyLight);
        const fillLight = new THREE.DirectionalLight("#a8a77c", 0.8);
        fillLight.position.set(-3, -2, 2);
        scene.add(fillLight);

        const monogram = new THREE.Group();
        monogram.name = "portfolio-monogram";
        const barGeometry = new THREE.BoxGeometry(1, 1, 1);
        const olive = new THREE.MeshStandardMaterial({
          color: "#747b52",
          metalness: 0.48,
          roughness: 0.34,
        });
        const bronze = new THREE.MeshStandardMaterial({
          color: "#a9674b",
          metalness: 0.42,
          roughness: 0.38,
        });
        const addBar = (
          x: number,
          y: number,
          width: number,
          height: number,
          rotation: number,
          material: InstanceType<typeof THREE.MeshStandardMaterial>,
        ) => {
          const bar = new THREE.Mesh(barGeometry, material);
          bar.position.set(x, y, 0);
          bar.scale.set(width, height, 0.28);
          bar.rotation.z = rotation;
          monogram.add(bar);
        };

        // An architectural H/M letterform: clear strokes, depth, and no spherical ornament.
        addBar(-1.3, 0, 0.16, 1.72, 0, olive);
        addBar(-0.66, 0, 0.16, 1.72, 0, olive);
        addBar(-0.98, 0, 0.68, 0.16, 0, bronze);
        addBar(0.08, 0, 0.16, 1.72, 0, bronze);
        addBar(1.38, 0, 0.16, 1.72, 0, bronze);
        addBar(0.73, 0.12, 0.16, 1.48, -0.72, olive);
        addBar(0.73, 0.12, 0.16, 1.48, 0.72, olive);
        monogram.position.y = 1.15;
        scene.add(monogram);

        // The render model mirrors the Rapier chassis transform every frame.
        // Its proportions follow the controller's X-longitudinal, Z-width layout.
        vehicleModel = new THREE.Group();
        vehicleModel.name = "physics-vehicle-model";
        const vehicleBodyMaterial = new THREE.MeshStandardMaterial({
          color: "#747b52",
          metalness: 0.42,
          roughness: 0.38,
        });
        const vehicleCabinMaterial = new THREE.MeshStandardMaterial({
          color: "#a9674b",
          metalness: 0.3,
          roughness: 0.42,
        });
        const vehicleTyreMaterial = new THREE.MeshStandardMaterial({
          color: "#252522",
          roughness: 0.82,
        });
        const vehicleGlassMaterial = new THREE.MeshStandardMaterial({
          color: "#c9d1c5",
          metalness: 0.18,
          roughness: 0.2,
        });
        const vehicleBody = new THREE.Mesh(
          new THREE.BoxGeometry(1.12, 0.22, 0.56),
          vehicleBodyMaterial,
        );
        vehicleModel.add(vehicleBody);

        const vehicleCabin = new THREE.Mesh(
          new THREE.BoxGeometry(0.56, 0.28, 0.46),
          vehicleCabinMaterial,
        );
        vehicleCabin.position.set(-0.08, 0.23, 0);
        vehicleModel.add(vehicleCabin);

        const vehicleWheels = [
          [0.36, -0.08, 0.31],
          [0.36, -0.08, -0.31],
          [-0.36, -0.08, 0.31],
          [-0.36, -0.08, -0.31],
        ];
        for (const [x, y, z] of vehicleWheels) {
          const tyre = new THREE.Mesh(
            new THREE.CylinderGeometry(0.13, 0.13, 0.12, 16),
            vehicleTyreMaterial,
          );
          tyre.rotation.x = Math.PI / 2;
          tyre.position.set(x, y, z);
          vehicleModel.add(tyre);
        }

        const headlampGeometry = new THREE.BoxGeometry(0.06, 0.07, 0.16);
        const headlampMaterial = new THREE.MeshStandardMaterial({
          color: "#f4dfad",
          emissive: "#8b7042",
          emissiveIntensity: 0.35,
        });
        for (const z of [-0.16, 0.16]) {
          const headlamp = new THREE.Mesh(headlampGeometry, headlampMaterial);
          headlamp.position.set(0.57, -0.015, z);
          vehicleModel.add(headlamp);
        }
        scene.add(vehicleModel);

        const resize = () => {
          if (!renderer || !camera) return;
          const width = Math.max(element.clientWidth, 1);
          const height = Math.max(element.clientHeight, 1);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
          renderer.setSize(width, height, false);
        };
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(element);
        resize();

        observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const nextMood = (entry.target as HTMLElement).dataset.sceneState as SceneMood;
              if (nextMood in sceneTargets) {
                moodRef.current = nextMood;
                setMood(nextMood);
              }
            }
          },
          { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
        );
        document.querySelectorAll<HTMLElement>("[data-scene-state]").forEach((section) => {
          observer?.observe(section);
        });

        const updateVisibility = () => {
          if (document.hidden) stopRendering();
          else startRendering();
        };
        document.addEventListener("visibilitychange", updateVisibility);
        window.addEventListener("pointermove", updatePointer, { passive: true });
        startRendering();

        const disposeVisibility = () => {
          document.removeEventListener("visibilitychange", updateVisibility);
          window.removeEventListener("pointermove", updatePointer);
        };
        const disposeEvents = disposeContextEvents;
        disposeContextEvents = () => {
          disposeVisibility();
          disposeEvents?.();
        };
      } catch {
        element.dataset.webglState = "fallback";
      }
    };

    void initialize();

    return () => {
      cancelled = true;
      stopRendering();
      observer?.disconnect();
      resizeObserver?.disconnect();
      disposeContextEvents?.();
      window.removeEventListener("pointermove", updatePointer);

      if (scene && threeModule) {
        const geometries = new Set<import("three").BufferGeometry>();
        const materials = new Set<import("three").Material>();
        scene.traverse((object) => {
          if (
            "geometry" in object &&
            (object.geometry instanceof threeModule!.BoxGeometry ||
              object.geometry instanceof threeModule!.CylinderGeometry)
          ) {
            geometries.add(object.geometry);
          }
          if ("material" in object) {
            const assigned = Array.isArray(object.material) ? object.material : [object.material];
            for (const material of assigned) {
              if (material instanceof threeModule!.MeshStandardMaterial) materials.add(material);
            }
          }
        });
        geometries.forEach((geometry) => geometry.dispose());
        materials.forEach((material) => material.dispose());
      }
      renderer?.dispose();
      renderer?.domElement.remove();
    };
  }, [motionAllowed]);

  if (!motionAllowed) return <BrandMark standalone />;

  return (
    <div
      ref={container}
      className="experience-scene"
      data-active-scene={mood}
      data-webgl-state="loading"
      data-physics-state="loading"
      aria-hidden="true"
    >
      <BrandMark />
    </div>
  );
}
