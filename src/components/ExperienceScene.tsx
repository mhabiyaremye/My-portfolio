import { useEffect, useRef, useState } from "react";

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

function StaticFallback({ standalone = false }: { standalone?: boolean }) {
  return (
    <div
      className={standalone ? "scene-fallback scene-fallback--standalone" : "scene-fallback"}
      aria-hidden="true"
    >
      <span className="fallback-ring fallback-ring-one" />
      <span className="fallback-ring fallback-ring-two" />
      <span className="fallback-core">HM</span>
    </div>
  );
}

export default function ExperienceScene() {
  const container = useRef<HTMLDivElement>(null);
  const moodRef = useRef<SceneMood>("hero");
  const pointer = useRef<PointerPosition>({ x: 0, y: 0 });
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
    let running = false;
    let contextLost = false;
    let frameInterval = 1000 / 60;
    let handleContextLost: ((event: Event) => void) | undefined;
    let handleContextRestored: (() => void) | undefined;
    let animationFrame = 0;
    let resizeObserver: ResizeObserver | undefined;
    let renderer: import("three").WebGLRenderer | undefined;
    let scene: import("three").Scene | undefined;
    let observer: IntersectionObserver | undefined;
    let disposeScene: (() => void) | undefined;

    const updatePointer = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    const stopRendering = () => {
      running = false;
      cancelAnimationFrame(animationFrame);
    };

    const startRendering = () => {
      if (running || cancelled || contextLost || document.hidden || !renderer || !scene) return;
      running = true;

      const sculpture = scene.getObjectByName("portfolio-sculpture");
      const rings = scene.getObjectByName("portfolio-orbits");
      let previousTime = 0;

      const render = (time: number) => {
        if (!running || cancelled || !renderer || !scene || !threeModule) return;
        animationFrame = requestAnimationFrame(render);

        if (time - previousTime < frameInterval) return;
        const delta = previousTime === 0 ? 0 : Math.min((time - previousTime) / 1000, 0.05);
        previousTime = time;
        const target = sceneTargets[moodRef.current];
        const elapsed = time / 1000;
        const THREE = threeModule;

        if (sculpture && rings) {
          sculpture.rotation.x = THREE.MathUtils.damp(
            sculpture.rotation.x,
            target.tilt + pointer.current.y * 0.12,
            2.2,
            delta,
          );
          sculpture.rotation.y += delta * target.speed;
          sculpture.rotation.z = THREE.MathUtils.damp(
            sculpture.rotation.z,
            pointer.current.x * 0.14,
            2,
            delta,
          );
          sculpture.position.y = THREE.MathUtils.damp(
            sculpture.position.y,
            target.y + Math.sin(elapsed * 0.45) * 0.045,
            2,
            delta,
          );
          const scale = THREE.MathUtils.damp(sculpture.scale.x, target.scale, 2, delta);
          sculpture.scale.setScalar(scale);

          rings.rotation.x = THREE.MathUtils.damp(
            rings.rotation.x,
            0.45 + target.tilt * 0.7,
            1.8,
            delta,
          );
          rings.rotation.y += delta * -target.speed * 0.6;
          rings.rotation.z = THREE.MathUtils.damp(
            rings.rotation.z,
            -pointer.current.x * 0.08,
            2,
            delta,
          );
          rings.position.x = THREE.MathUtils.damp(
            rings.position.x,
            pointer.current.x * 0.12,
            2,
            delta,
          );
          rings.position.z = Math.sin(elapsed * 0.3) * 0.04;
        }

        renderer.render(scene, camera);
      };

      render(performance.now());
    };

    type ThreeRuntime = Pick<
      typeof import("three"),
      | "AmbientLight"
      | "BufferGeometry"
      | "DirectionalLight"
      | "Group"
      | "IcosahedronGeometry"
      | "MathUtils"
      | "Material"
      | "Mesh"
      | "MeshStandardMaterial"
      | "PerspectiveCamera"
      | "PointLight"
      | "Scene"
      | "TorusGeometry"
      | "TorusKnotGeometry"
      | "WebGLRenderer"
    >;
    let threeModule: ThreeRuntime | undefined;
    let camera: import("three").PerspectiveCamera;

    const initialize = async () => {
      try {
        const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
        const lowPowerDevice =
          navigator.hardwareConcurrency <= 4 || (deviceMemory !== undefined && deviceMemory <= 4);
        frameInterval = lowPowerDevice ? 1000 / 30 : 1000 / 60;

        // Keep Three.js out of the initial page bundle; load it only after idle hydration.
        const [
          ambientLightModule,
          bufferGeometryModule,
          directionalLightModule,
          groupModule,
          icosahedronGeometryModule,
          mathUtilsModule,
          materialModule,
          meshModule,
          meshStandardMaterialModule,
          perspectiveCameraModule,
          pointLightModule,
          sceneModule,
          torusGeometryModule,
          torusKnotGeometryModule,
          webGLRendererModule,
        ] = await Promise.all([
          import("three/src/lights/AmbientLight.js"),
          import("three/src/core/BufferGeometry.js"),
          import("three/src/lights/DirectionalLight.js"),
          import("three/src/objects/Group.js"),
          import("three/src/geometries/IcosahedronGeometry.js"),
          import("three/src/math/MathUtils.js"),
          import("three/src/materials/Material.js"),
          import("three/src/objects/Mesh.js"),
          import("three/src/materials/MeshStandardMaterial.js"),
          import("three/src/cameras/PerspectiveCamera.js"),
          import("three/src/lights/PointLight.js"),
          import("three/src/scenes/Scene.js"),
          import("three/src/geometries/TorusGeometry.js"),
          import("three/src/geometries/TorusKnotGeometry.js"),
          import("three/src/renderers/WebGLRenderer.js"),
        ]);
        const THREE: ThreeRuntime = {
          AmbientLight: ambientLightModule.AmbientLight,
          BufferGeometry: bufferGeometryModule.BufferGeometry,
          DirectionalLight: directionalLightModule.DirectionalLight,
          Group: groupModule.Group,
          IcosahedronGeometry: icosahedronGeometryModule.IcosahedronGeometry,
          MathUtils: mathUtilsModule.MathUtils,
          Material: materialModule.Material,
          Mesh: meshModule.Mesh,
          MeshStandardMaterial: meshStandardMaterialModule.MeshStandardMaterial,
          PerspectiveCamera: perspectiveCameraModule.PerspectiveCamera,
          PointLight: pointLightModule.PointLight,
          Scene: sceneModule.Scene,
          TorusGeometry: torusGeometryModule.TorusGeometry,
          TorusKnotGeometry: torusKnotGeometryModule.TorusKnotGeometry,
          WebGLRenderer: webGLRendererModule.WebGLRenderer,
        };
        if (cancelled) return;
        threeModule = THREE;

        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
        camera.position.set(0, 0, 5.8);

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

        handleContextLost = (event: Event) => {
          event.preventDefault();
          contextLost = true;
          element.dataset.webglState = "lost";
          stopRendering();
        };
        handleContextRestored = () => {
          contextLost = false;
          element.dataset.webglState = "ready";
          startRendering();
        };
        renderer.domElement.addEventListener("webglcontextlost", handleContextLost);
        renderer.domElement.addEventListener("webglcontextrestored", handleContextRestored);
        disposeScene = () => {
          if (handleContextLost) renderer?.domElement.removeEventListener("webglcontextlost", handleContextLost);
          if (handleContextRestored) renderer?.domElement.removeEventListener("webglcontextrestored", handleContextRestored);
        };

        scene.add(new THREE.AmbientLight(0xffffff, 1.15));
        const keyLight = new THREE.DirectionalLight("#fff4df", 2.2);
        keyLight.position.set(3, 4, 5);
        scene.add(keyLight);
        const accentLight = new THREE.PointLight("#bd8061", 1.2);
        accentLight.position.set(-3, -2, 1);
        scene.add(accentLight);

        const sculpture = new THREE.Group();
        sculpture.name = "portfolio-sculpture";
        const knot = new THREE.Mesh(
          new THREE.TorusKnotGeometry(0.86, 0.19, 180, 18, 2, 3),
          new THREE.MeshStandardMaterial({
            color: "#858b63",
            metalness: 0.58,
            roughness: 0.28,
            envMapIntensity: 0.7,
          }),
        );
        sculpture.add(knot);

        const core = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.8, 2),
          new THREE.MeshStandardMaterial({
            color: "#c17a5b",
            metalness: 0.42,
            roughness: 0.34,
            wireframe: true,
            transparent: true,
            opacity: 0.5,
          }),
        );
        core.scale.setScalar(0.67);
        sculpture.add(core);
        scene.add(sculpture);

        const rings = new THREE.Group();
        rings.name = "portfolio-orbits";
        const ringOne = new THREE.Mesh(
          new THREE.TorusGeometry(1.45, 0.012, 8, 160),
          new THREE.MeshStandardMaterial({ color: "#b9795b", metalness: 0.6, roughness: 0.32 }),
        );
        ringOne.rotation.set(Math.PI / 2.3, 0.2, 0.3);
        rings.add(ringOne);

        const ringTwo = new THREE.Mesh(
          new THREE.TorusGeometry(1.68, 0.009, 8, 160),
          new THREE.MeshStandardMaterial({ color: "#7e8660", metalness: 0.45, roughness: 0.38 }),
        );
        ringTwo.rotation.set(0.4, Math.PI / 2.1, -0.4);
        rings.add(ringTwo);

        const orbitGeometry = new THREE.IcosahedronGeometry(1, 1);
        const orbitMaterials = [
          new THREE.MeshStandardMaterial({ color: "#b9795b", metalness: 0.35, roughness: 0.3 }),
          new THREE.MeshStandardMaterial({ color: "#858b63", metalness: 0.35, roughness: 0.3 }),
        ];
        orbitPositions.forEach((position, index) => {
          const orbit = new THREE.Mesh(orbitGeometry, orbitMaterials[index % 3 === 0 ? 0 : 1]);
          orbit.position.set(...position);
          orbit.scale.setScalar(index % 4 === 0 ? 0.055 : 0.027);
          rings.add(orbit);
        });
        scene.add(rings);

        const resize = () => {
          if (!renderer) return;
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
        const disposeContextEvents = disposeScene;
        disposeScene = () => {
          document.removeEventListener("visibilitychange", updateVisibility);
          disposeContextEvents?.();
        };

        window.addEventListener("pointermove", updatePointer, { passive: true });
        startRendering();
      } catch {
        // The CSS sculpture remains visible if WebGL or the Three.js chunk is unavailable.
        element.dataset.webglState = "fallback";
      }
    };

    void initialize();

    return () => {
      cancelled = true;
      stopRendering();
      observer?.disconnect();
      resizeObserver?.disconnect();
      disposeScene?.();
      window.removeEventListener("pointermove", updatePointer);

      if (scene && threeModule) {
        const THREE = threeModule;
        const disposedGeometries = new Set<import("three").BufferGeometry>();
        const disposedMaterials = new Set<import("three").Material>();
        scene.traverse((object) => {
          if ("geometry" in object && object.geometry instanceof THREE.BufferGeometry) {
            if (!disposedGeometries.has(object.geometry)) {
              disposedGeometries.add(object.geometry);
              object.geometry.dispose();
            }
          }
          if ("material" in object) {
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            for (const material of materials) {
              if (material instanceof THREE.Material && !disposedMaterials.has(material)) {
                disposedMaterials.add(material);
                material.dispose();
              }
            }
          }
        });
      }
      renderer?.dispose();
      renderer?.domElement.remove();
    };
  }, [motionAllowed]);

  if (!motionAllowed) return <StaticFallback standalone />;

  return (
    <div ref={container} className="experience-scene" data-active-scene={mood} data-webgl-state="loading" aria-hidden="true">
      <StaticFallback />
    </div>
  );
}
