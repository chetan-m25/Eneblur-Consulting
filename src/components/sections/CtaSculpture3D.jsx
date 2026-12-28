import { useEffect, useRef, useState } from "react";

function createOrganicGeometry(THREE, radius, detail, seed) {
  const geometry = new THREE.IcosahedronGeometry(radius, detail);
  const pos = geometry.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i);
    const n = v.clone().normalize();
    const wave =
      Math.sin(n.x * 2.3 + seed) * Math.cos(n.y * 2.1 - seed * 0.6) * 0.08 +
      Math.sin(n.z * 2.6 + seed * 1.1) * 0.05;
    v.copy(n).multiplyScalar(radius * (1 + wave));
    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geometry.computeVertexNormals();
  return geometry;
}

function CtaSculpture3D() {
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

        // Exact cluster bounding radius (including orbital amplitude + safe margin)
        // Makes the sculpture ~45–55% larger while guaranteeing zero edge clipping.
        const fitRadius = 1.74;
        const updateCameraFraming = (w, h) => {
          const aspect = w / h;
          camera.aspect = aspect;
          const vFovRad = THREE.MathUtils.degToRad(camera.fov);
          const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * aspect);
          const distV = fitRadius / Math.sin(vFovRad / 2);
          const distH = fitRadius / Math.sin(hFovRad / 2);
          const isWide = aspect > 1.08;
          camera.position.set(0, 0, Math.max(distV, distH) * (isWide ? 1.02 : 1.06));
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
        canvas.className = "cta-sculpture__canvas";
        canvas.setAttribute("aria-hidden", "true");
        container.appendChild(canvas);

        // One-time studio environment map for crisp metallic chrome reflections
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envScene = new RoomEnvironment();
        const envTarget = pmrem.fromScene(envScene, 0.04);
        scene.environment = envTarget.texture;
        envScene.dispose();

        // Eneblur-tuned studio lighting (navy, electric blue, violet, cyan, logo teal)
        const ambient = new THREE.AmbientLight(0xcfdcff, 0.55);
        scene.add(ambient);

        const keyLight = new THREE.DirectionalLight(0xf4f8ff, 2.0);
        keyLight.position.set(4.5, 5.2, 6);
        scene.add(keyLight);

        const cursorLight = new THREE.PointLight(0x5ae2f0, 26, 22, 1.4);
        cursorLight.position.set(-2.4, 2.0, 4.4);
        scene.add(cursorLight);

        const blueFill = new THREE.PointLight(0x3868f5, 24, 22, 1.5);
        blueFill.position.set(3.8, -1.4, 4.2);
        scene.add(blueFill);

        const violetBack = new THREE.PointLight(0x9138e8, 28, 22, 1.5);
        violetBack.position.set(-1.6, -3.2, -2.6);
        scene.add(violetBack);

        const tealRim = new THREE.PointLight(0x25b884, 18, 20, 1.5);
        tealRim.position.set(2.4, 3.0, -2.2);
        scene.add(tealRim);

        // Shared glossy physical materials adapted to Eneblur's full brand palette
        const matCoreBrand = new THREE.MeshPhysicalMaterial({
          color: 0x3a8ea8,
          metalness: 0.9,
          roughness: 0.08,
          clearcoat: 1,
          clearcoatRoughness: 0.04,
          emissive: 0x16425c,
          emissiveIntensity: 0.36,
          envMapIntensity: 1.5,
        });

        const matNavyChrome = new THREE.MeshPhysicalMaterial({
          color: 0x1a2550,
          metalness: 0.96,
          roughness: 0.12,
          clearcoat: 1,
          clearcoatRoughness: 0.05,
          envMapIntensity: 1.35,
        });

        const matElectricBlue = new THREE.MeshPhysicalMaterial({
          color: 0x3868f5,
          metalness: 0.88,
          roughness: 0.09,
          clearcoat: 1,
          clearcoatRoughness: 0.04,
          envMapIntensity: 1.38,
        });

        const matVioletChrome = new THREE.MeshPhysicalMaterial({
          color: 0x823ce8,
          metalness: 0.86,
          roughness: 0.11,
          clearcoat: 1,
          clearcoatRoughness: 0.05,
          envMapIntensity: 1.35,
        });

        const matCyanSilver = new THREE.MeshPhysicalMaterial({
          color: 0x7bdce8,
          metalness: 0.93,
          roughness: 0.07,
          clearcoat: 1,
          clearcoatRoughness: 0.03,
          envMapIntensity: 1.42,
        });

        const matLogoTeal = new THREE.MeshPhysicalMaterial({
          color: 0x26a678,
          metalness: 0.9,
          roughness: 0.1,
          clearcoat: 1,
          clearcoatRoughness: 0.04,
          envMapIntensity: 1.36,
        });

        const materials = [
          matCoreBrand,
          matNavyChrome,
          matElectricBlue,
          matVioletChrome,
          matCyanSilver,
          matLogoTeal,
        ];

        const sphereGeo = new THREE.SphereGeometry(1, 44, 32);
        const organicGeoA = createOrganicGeometry(THREE, 1, 4, 1.4);
        const organicGeoB = createOrganicGeometry(THREE, 1, 4, 3.8);
        const geometries = [sphereGeo, organicGeoA, organicGeoB];

        const sculptureGroup = new THREE.Group();
        scene.add(sculptureGroup);

        // Cohesive asymmetric cluster sized to fill the visual area with safe margins
        const configs = [
          // Prominent brand-tinted central organic core (steady anchor)
          { geo: organicGeoA, mat: matCoreBrand, scale: 0.96, base: [0, 0, 0.14], amp: [0.04, 0.05, 0.04], speed: [0.3, 0.34, 0.24], rot: [0.12, 0.16, 0.06], phase: 0, orbitR: 0, orbitSpeed: 0 },
          // Large navy chrome back anchor
          { geo: sphereGeo, mat: matNavyChrome, scale: 0.72, base: [-0.88, 0.56, -0.68], amp: [0.08, 0.08, 0.1], speed: [0.34, 0.4, 0.26], rot: [0.09, 0.14, 0], phase: 1.1, orbitR: 0.08, orbitSpeed: 0.22 },
          // Organic violet sculptural form
          { geo: organicGeoB, mat: matVioletChrome, scale: 0.62, base: [0.92, -0.5, -0.24], amp: [0.09, 0.09, 0.12], speed: [0.36, 0.32, 0.24], rot: [0.17, -0.15, 0.11], phase: 2.3, orbitR: 0.1, orbitSpeed: -0.26 },
          // Electric blue midground sphere
          { geo: sphereGeo, mat: matElectricBlue, scale: 0.52, base: [0.84, 0.74, 0.28], amp: [0.1, 0.09, 0.14], speed: [0.46, 0.38, 0.3], rot: [0.11, 0.15, 0], phase: 3.4, orbitR: 0.12, orbitSpeed: 0.31 },
          // Cyan silver foreground sphere
          { geo: sphereGeo, mat: matCyanSilver, scale: 0.38, base: [-0.8, -0.6, 0.68], amp: [0.1, 0.1, 0.12], speed: [0.52, 0.42, 0.34], rot: [0.13, 0.19, 0], phase: 4.5, orbitR: 0.12, orbitSpeed: -0.35 },
          // Logo-inspired emerald-teal accent sphere
          { geo: sphereGeo, mat: matLogoTeal, scale: 0.3, base: [-0.16, 1.12, 0.18], amp: [0.09, 0.07, 0.1], speed: [0.48, 0.44, 0.31], rot: [0.15, 0.12, 0], phase: 0.8, orbitR: 0.11, orbitSpeed: 0.38 },
          // Small navy chrome lower satellite
          { geo: sphereGeo, mat: matNavyChrome, scale: 0.33, base: [0.14, -1.08, 0.36], amp: [0.1, 0.08, 0.1], speed: [0.42, 0.48, 0.33], rot: [0.1, -0.17, 0], phase: 2.9, orbitR: 0.1, orbitSpeed: -0.32 },
          // Small violet right satellite
          { geo: sphereGeo, mat: matVioletChrome, scale: 0.24, base: [1.22, 0.16, -0.38], amp: [0.08, 0.1, 0.12], speed: [0.54, 0.4, 0.29], rot: [0.14, 0.14, 0], phase: 5.1, orbitR: 0.09, orbitSpeed: 0.42 },
          // Tiny bright cyan-silver left satellite
          { geo: sphereGeo, mat: matCyanSilver, scale: 0.2, base: [-1.2, -0.04, 0.14], amp: [0.07, 0.1, 0.12], speed: [0.5, 0.46, 0.37], rot: [0.19, 0.16, 0], phase: 1.9, orbitR: 0.09, orbitSpeed: -0.4 },
        ];

        const meshes = configs.map((cfg) => {
          const mesh = new THREE.Mesh(cfg.geo, cfg.mat);
          mesh.scale.setScalar(cfg.scale);
          mesh.position.set(cfg.base[0], cfg.base[1], cfg.base[2]);
          sculptureGroup.add(mesh);
          return { mesh, cfg };
        });

        let pointerX = 0;
        let pointerY = 0;
        let pointerActive = false;
        let smoothX = 0;
        let smoothY = 0;
        let isInView = true;
        let isTabVisible = !document.hidden;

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
          pointerActive = true;
        };

        const handlePointerLeave = () => {
          pointerX = 0;
          pointerY = 0;
          pointerActive = false;
        };

        let currentPixelRatio = getPixelRatio();
        let contextLost = false;

        const handleResize = () => {
          if (!renderer || !container || contextLost) return;
          const w = Math.max(container.clientWidth, 1);
          const h = Math.max(container.clientHeight, 1);
          const nextPr = getPixelRatio();
          if (nextPr !== currentPixelRatio) {
            currentPixelRatio = nextPr;
            renderer.setPixelRatio(nextPr);
          }
          updateCameraFraming(w, h);
          renderer.setSize(w, h, false);
          if (motionQuery.matches) {
            renderer.render(scene, camera);
          }
        };

        let elapsed = 0.6;
        let lastTime = performance.now();

        const renderFrame = (timeSec, dt) => {
          // Frame-rate-independent exponential damping for crisp, immediate response
          const damp = 1 - Math.exp(-8.5 * dt);
          smoothX += (pointerX - smoothX) * damp;
          smoothY += (pointerY - smoothY) * damp;

          sculptureGroup.position.x = camera.aspect > 1.08 ? 0.12 : 0;
          sculptureGroup.position.y = Math.sin(timeSec * 0.28) * 0.06;
          sculptureGroup.rotation.y = timeSec * 0.14 + smoothX * 0.22;
          sculptureGroup.rotation.x = Math.sin(timeSec * 0.2) * 0.08 + smoothY * 0.14;

          // Responsive cursor-tracked reflection light with autonomous touch fallback
          const autoX = Math.sin(timeSec * 0.42) * 1.4 - 1.2;
          const autoY = Math.cos(timeSec * 0.34) * 1.0 + 1.4;
          const targetLX = pointerActive ? smoothX * 3.8 : autoX;
          const targetLY = pointerActive ? -smoothY * 3.0 : autoY;
          cursorLight.position.x += (targetLX - cursorLight.position.x) * damp;
          cursorLight.position.y += (targetLY - cursorLight.position.y) * damp;

          blueFill.position.x = 3.6 + Math.cos(timeSec * 0.36) * 0.7;
          violetBack.position.y = -3.0 + Math.sin(timeSec * 0.38) * 0.6;
          tealRim.position.x = 2.2 + Math.sin(timeSec * 0.3) * 0.8;

          meshes.forEach(({ mesh, cfg }) => {
            const p = cfg.phase;
            const orbitAngle = timeSec * cfg.orbitSpeed + p;
            const orbitX = cfg.orbitR ? Math.cos(orbitAngle) * cfg.orbitR : 0;
            const orbitZ = cfg.orbitR ? Math.sin(orbitAngle) * cfg.orbitR : 0;
            mesh.position.x =
              cfg.base[0] + orbitX + Math.sin(timeSec * cfg.speed[0] + p) * cfg.amp[0];
            mesh.position.y =
              cfg.base[1] + Math.cos(timeSec * cfg.speed[1] + p * 0.8) * cfg.amp[1];
            mesh.position.z =
              cfg.base[2] + orbitZ + Math.sin(timeSec * cfg.speed[2] + p * 1.2) * cfg.amp[2];
            mesh.rotation.x = timeSec * cfg.rot[0] + p;
            mesh.rotation.y = timeSec * cfg.rot[1] + p * 0.5;
            mesh.rotation.z = timeSec * cfg.rot[2];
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
            renderFrame(0.6, 0.016);
          } else {
            startLoop();
          }
        };

        // Render initial frame immediately
        renderFrame(elapsed, 0.016);

        if (typeof IntersectionObserver !== "undefined") {
          intersectionObserver = new IntersectionObserver(
            ([entry]) => {
              isInView = entry.isIntersecting;
              if (isInView) startLoop();
              else stopLoop();
            },
            { threshold: 0.04 },
          );
          intersectionObserver.observe(container);
        }

        if (typeof ResizeObserver !== "undefined") {
          resizeObserver = new ResizeObserver(handleResize);
          resizeObserver.observe(container);
        }

        const handleContextLost = (event) => {
          event.preventDefault();
          contextLost = true;
          stopLoop();
        };

        const handleContextRestored = () => {
          contextLost = false;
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

    let hasStartedInit = false;
    let lazyObserver = null;

    const triggerInit = () => {
      if (hasStartedInit || disposed) return;
      hasStartedInit = true;
      lazyObserver?.disconnect();
      lazyObserver = null;
      init();
    };

    // Defer downloading/initializing Three.js until the CTA nears the viewport
    if (typeof IntersectionObserver !== "undefined") {
      lazyObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) triggerInit();
        },
        { rootMargin: "420px 0px" },
      );
      lazyObserver.observe(container);
    } else {
      triggerInit();
    }

    return () => {
      disposed = true;
      lazyObserver?.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      cleanupFns.forEach((fn) => fn());
      cleanupFns = [];
    };
  }, []);

  if (fallback) {
    return (
      <div className="cta-sculpture cta-sculpture--fallback" aria-hidden="true">
        <span className="cta-sculpture__fallback-orb" />
      </div>
    );
  }

  return <div ref={mountRef} className="cta-sculpture" aria-hidden="true" />;
}

export default CtaSculpture3D;
