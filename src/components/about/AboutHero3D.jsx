import { useEffect, useRef, useState } from "react";

function createFacetGeometry(THREE, w, h, d) {
  const skew = w * 0.28;
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2 + skew, -h / 2);
  shape.lineTo(w / 2 + skew, -h / 2);
  shape.lineTo(w / 2 - skew, h / 2);
  shape.lineTo(-w / 2 - skew, h / 2);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.08,
    bevelThickness: 0.08,
  });

  geometry.center();
  return geometry;
}

function AboutHero3D() {
  const mountRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let disposed = false;
    let rafId = null;
    let renderer = null;
    let resizeObserver = null;
    let intersectionObserver = null;
    let cleanupFns = [];

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const init = async () => {
      try {
        const [THREE, { RoomEnvironment }] = await Promise.all([
          import("three"),
          import("three/examples/jsm/environments/RoomEnvironment.js"),
        ]);

        if (disposed || !mountRef.current) return;

        const scene = new THREE.Scene();

        const getPixelRatio = () =>
          Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);

        const width = Math.max(container.clientWidth, 1);
        const height = Math.max(container.clientHeight, 1);

        const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);

        const fitRadius = 2.08;
        const updateCameraFraming = (w, h) => {
          const aspect = w / h;
          camera.aspect = aspect;
          const vFovRad = THREE.MathUtils.degToRad(camera.fov);
          const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * aspect);
          const distV = fitRadius / Math.sin(vFovRad / 2);
          const distH = fitRadius / Math.sin(hFovRad / 2);
          camera.position.set(0, 0, Math.max(distV, distH) * 1.08);
          camera.updateProjectionMatrix();
        };

        updateCameraFraming(width, height);

        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(getPixelRatio());
        renderer.setSize(width, height, false);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.2;

        const canvas = renderer.domElement;
        canvas.className = "about-hero-3d__canvas";
        canvas.setAttribute("aria-hidden", "true");
        container.appendChild(canvas);

        // Studio environment reflections
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envScene = new RoomEnvironment();
        const envTarget = pmrem.fromScene(envScene, 0.04);
        scene.environment = envTarget.texture;
        envScene.dispose();

        // Eneblur lighting
        scene.add(new THREE.AmbientLight(0xd4e2ff, 0.6));

        const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
        keyLight.position.set(4.5, 5.2, 6);
        scene.add(keyLight);

        const cyanLight = new THREE.PointLight(0x35c9dc, 26, 20, 1.5);
        cyanLight.position.set(-3.8, 2.4, 3.6);
        scene.add(cyanLight);

        const blueLight = new THREE.PointLight(0x3868f5, 24, 20, 1.5);
        blueLight.position.set(3.6, -1.6, 4.0);
        scene.add(blueLight);

        const violetLight = new THREE.PointLight(0x9138e8, 26, 20, 1.5);
        violetLight.position.set(-1.2, -3.2, -2.4);
        scene.add(violetLight);

        // Materials echoing the Eneblur geometric logo mark & site palette
        const matBlueGlass = new THREE.MeshPhysicalMaterial({
          color: 0x3868f5,
          metalness: 0.72,
          roughness: 0.14,
          clearcoat: 1,
          clearcoatRoughness: 0.05,
          transmission: 0.18,
          transparent: true,
          opacity: 0.94,
          envMapIntensity: 1.45,
        });

        const matCyanTeal = new THREE.MeshPhysicalMaterial({
          color: 0x26a6a0,
          metalness: 0.82,
          roughness: 0.12,
          clearcoat: 1,
          clearcoatRoughness: 0.04,
          envMapIntensity: 1.45,
        });

        const matVioletNavy = new THREE.MeshPhysicalMaterial({
          color: 0x6b3fe4,
          metalness: 0.84,
          roughness: 0.13,
          clearcoat: 1,
          clearcoatRoughness: 0.05,
          envMapIntensity: 1.38,
        });

        const matCorePearl = new THREE.MeshPhysicalMaterial({
          color: 0xb8eeff,
          metalness: 0.9,
          roughness: 0.08,
          clearcoat: 1,
          emissive: 0x1a5678,
          emissiveIntensity: 0.42,
          envMapIntensity: 1.55,
        });

        const matRing = new THREE.MeshStandardMaterial({
          color: 0x6b9bff,
          metalness: 0.85,
          roughness: 0.25,
          transparent: true,
          opacity: 0.42,
        });

        const matWire = new THREE.MeshStandardMaterial({
          color: 0x9b72ff,
          metalness: 0.85,
          roughness: 0.25,
          transparent: true,
          opacity: 0.34,
        });

        const materials = [
          matBlueGlass,
          matCyanTeal,
          matVioletNavy,
          matCorePearl,
          matRing,
          matWire,
        ];

        const facetGeo = createFacetGeometry(THREE, 1.35, 0.92, 0.26);
        const coreGeo = new THREE.IcosahedronGeometry(0.42, 2);
        const nodeGeo = new THREE.SphereGeometry(0.11, 24, 20);
        const ringGeoA = new THREE.TorusGeometry(1.78, 0.012, 12, 96);
        const ringGeoB = new THREE.TorusGeometry(1.52, 0.01, 12, 84);
        const geometries = [facetGeo, coreGeo, nodeGeo, ringGeoA, ringGeoB];

        const group = new THREE.Group();
        scene.add(group);

        // Three interconnected Eneblur-inspired facets
        const facetA = new THREE.Mesh(facetGeo, matBlueGlass);
        facetA.position.set(-0.62, 0.14, 0.24);
        facetA.rotation.set(0.18, 0.34, 0.92);
        group.add(facetA);

        const facetB = new THREE.Mesh(facetGeo, matCyanTeal);
        facetB.position.set(0.36, 0.72, -0.18);
        facetB.rotation.set(-0.24, -0.28, -0.12);
        group.add(facetB);

        const facetC = new THREE.Mesh(facetGeo, matVioletNavy);
        facetC.position.set(0.42, -0.66, 0.12);
        facetC.rotation.set(0.28, -0.22, 0.18);
        group.add(facetC);

        // Luminous central geometric core
        const core = new THREE.Mesh(coreGeo, matCorePearl);
        core.position.set(0.06, 0.04, 0.08);
        group.add(core);

        // Delicate orbital rings & small accent nodes
        const ringA = new THREE.Mesh(ringGeoA, matRing);
        ringA.rotation.set(1.12, 0.32, 0.2);
        group.add(ringA);

        const ringB = new THREE.Mesh(ringGeoB, matWire);
        ringB.rotation.set(-0.78, 0.62, -0.35);
        group.add(ringB);

        const nodeConfigs = [
          { base: [-1.45, 0.72, 0.32], speed: 0.55, phase: 0.4 },
          { base: [1.46, 0.42, -0.22], speed: 0.48, phase: 2.1 },
          { base: [0.18, -1.42, 0.46], speed: 0.62, phase: 4.0 },
        ];
        const nodes = nodeConfigs.map((cfg) => {
          const mesh = new THREE.Mesh(nodeGeo, matCorePearl);
          mesh.position.set(cfg.base[0], cfg.base[1], cfg.base[2]);
          group.add(mesh);
          return { mesh, cfg };
        });

        let pointerX = 0;
        let pointerY = 0;
        let smoothX = 0;
        let smoothY = 0;
        let isInView = true;
        let isTabVisible = !document.hidden;
        let elapsed = 0.5;
        let lastTime = performance.now();

        const handlePointerMove = (event) => {
          if (event.pointerType !== "mouse" || motionQuery.matches) return;
          const rect = container.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          pointerX = THREE.MathUtils.clamp(
            ((event.clientX - rect.left) / rect.width - 0.5) * 2,
            -1,
            1,
          );
          pointerY = THREE.MathUtils.clamp(
            ((event.clientY - rect.top) / rect.height - 0.5) * 2,
            -1,
            1,
          );
        };

        const handlePointerLeave = () => {
          pointerX = 0;
          pointerY = 0;
        };

        const handleResize = () => {
          if (!renderer || !container) return;
          const w = Math.max(container.clientWidth, 1);
          const h = Math.max(container.clientHeight, 1);
          renderer.setPixelRatio(getPixelRatio());
          updateCameraFraming(w, h);
          renderer.setSize(w, h, false);
          if (motionQuery.matches) renderer.render(scene, camera);
        };

        const renderFrame = (t, dt) => {
          const damp = 1 - Math.exp(-7 * dt);
          smoothX += (pointerX - smoothX) * damp;
          smoothY += (pointerY - smoothY) * damp;

          group.rotation.y = t * 0.16 + smoothX * 0.28;
          group.rotation.x = Math.sin(t * 0.22) * 0.1 + smoothY * 0.18;
          group.position.y = Math.sin(t * 0.36) * 0.08;

          facetA.position.y = 0.14 + Math.sin(t * 0.55) * 0.07;
          facetB.position.y = 0.72 + Math.cos(t * 0.48 + 1.1) * 0.08;
          facetC.position.y = -0.66 + Math.sin(t * 0.52 + 2.4) * 0.08;

          core.rotation.x = t * 0.32;
          core.rotation.y = t * 0.44;

          ringA.rotation.z = t * 0.18;
          ringB.rotation.z = -t * 0.22;

          nodes.forEach(({ mesh, cfg }) => {
            mesh.position.y =
              cfg.base[1] + Math.sin(t * cfg.speed + cfg.phase) * 0.14;
            mesh.position.x =
              cfg.base[0] + Math.cos(t * cfg.speed * 0.7 + cfg.phase) * 0.08;
          });

          renderer.render(scene, camera);
        };

        const stopLoop = () => {
          if (rafId !== null) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
          }
        };

        const tick = (now) => {
          if (disposed || !isInView || !isTabVisible || motionQuery.matches) {
            rafId = null;
            return;
          }
          const dt = Math.min(Math.max((now - lastTime) * 0.001, 0), 0.05);
          lastTime = now;
          elapsed += dt;
          renderFrame(elapsed, dt);
          rafId = window.requestAnimationFrame(tick);
        };

        const startLoop = () => {
          if (rafId !== null || disposed || motionQuery.matches) return;
          if (!isInView || !isTabVisible) return;
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(tick);
        };

        const handleVisibilityChange = () => {
          isTabVisible = !document.hidden;
          if (isTabVisible) startLoop();
          else stopLoop();
        };

        const handleMotionChange = (event) => {
          if (event.matches) {
            stopLoop();
            renderFrame(0.5, 0.016);
          } else {
            startLoop();
          }
        };

        renderFrame(elapsed, 0.016);

        if (typeof IntersectionObserver !== "undefined") {
          intersectionObserver = new IntersectionObserver(
            ([entry]) => {
              isInView = entry.isIntersecting;
              if (isInView) startLoop();
              else stopLoop();
            },
            { threshold: 0.05 },
          );
          intersectionObserver.observe(container);
        }

        if (typeof ResizeObserver !== "undefined") {
          resizeObserver = new ResizeObserver(handleResize);
          resizeObserver.observe(container);
        }

        const handleContextLost = (event) => {
          event.preventDefault();
          stopLoop();
        };

        const handleContextRestored = () => {
          startLoop();
        };

        canvas.addEventListener("webglcontextlost", handleContextLost, false);
        canvas.addEventListener("webglcontextrestored", handleContextRestored, false);
        container.addEventListener("pointermove", handlePointerMove);
        container.addEventListener("pointerleave", handlePointerLeave);
        document.addEventListener("visibilitychange", handleVisibilityChange);
        motionQuery.addEventListener("change", handleMotionChange);

        startLoop();

        cleanupFns.push(() => {
          stopLoop();
          canvas.removeEventListener("webglcontextlost", handleContextLost, false);
          canvas.removeEventListener("webglcontextrestored", handleContextRestored, false);
          container.removeEventListener("pointermove", handlePointerMove);
          container.removeEventListener("pointerleave", handlePointerLeave);
          document.removeEventListener("visibilitychange", handleVisibilityChange);
          motionQuery.removeEventListener("change", handleMotionChange);
          geometries.forEach((g) => g.dispose());
          materials.forEach((m) => m.dispose());
          envTarget.dispose();
          pmrem.dispose();
          renderer?.dispose();
          if (canvas.parentNode === container) {
            container.removeChild(canvas);
          }
        });
      } catch {
        if (!disposed) {
          setFallback(true);
        }
      }
    };

    init();

    return () => {
      disposed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      cleanupFns.forEach((fn) => fn());
      cleanupFns = [];
    };
  }, []);

  if (fallback) {
    return (
      <div className="about-hero-3d about-hero-3d--fallback" aria-hidden="true">
        <span className="about-hero-3d__fallback-facet about-hero-3d__fallback-facet--blue" />
        <span className="about-hero-3d__fallback-facet about-hero-3d__fallback-facet--teal" />
        <span className="about-hero-3d__fallback-facet about-hero-3d__fallback-facet--violet" />
      </div>
    );
  }

  return <div ref={mountRef} className="about-hero-3d" aria-hidden="true" />;
}

export default AboutHero3D;
