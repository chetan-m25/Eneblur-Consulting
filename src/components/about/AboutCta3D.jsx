import { useEffect, useRef, useState } from "react";

function AboutCta3D() {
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

        const fitRadius = 1.98;
        const updateCameraFraming = (w, h) => {
          const aspect = w / h;
          camera.aspect = aspect;
          const vFovRad = THREE.MathUtils.degToRad(camera.fov);
          const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * aspect);
          const distV = fitRadius / Math.sin(vFovRad / 2);
          const distH = fitRadius / Math.sin(hFovRad / 2);
          camera.position.set(0, 0, Math.max(distV, distH) * 1.1);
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
        renderer.toneMappingExposure = 1.24;

        const canvas = renderer.domElement;
        canvas.className = "about-cta-3d__canvas";
        canvas.setAttribute("aria-hidden", "true");
        container.appendChild(canvas);

        const pmrem = new THREE.PMREMGenerator(renderer);
        const envScene = new RoomEnvironment();
        const envTarget = pmrem.fromScene(envScene, 0.04);
        scene.environment = envTarget.texture;
        envScene.dispose();

        // Atmospheric studio lights in Eneblur palette
        scene.add(new THREE.AmbientLight(0xd4e2ff, 0.55));

        const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
        keyLight.position.set(4.5, 5, 6);
        scene.add(keyLight);

        const cyanLight = new THREE.PointLight(0x35c9dc, 28, 20, 1.5);
        cyanLight.position.set(-3.2, 2.4, 3.6);
        scene.add(cyanLight);

        const violetLight = new THREE.PointLight(0x9138e8, 28, 20, 1.5);
        violetLight.position.set(3.2, -2.2, 3.4);
        scene.add(violetLight);

        const blueLight = new THREE.PointLight(0x3868f5, 22, 20, 1.5);
        blueLight.position.set(0, 2.8, -2.8);
        scene.add(blueLight);

        const coreMat = new THREE.MeshPhysicalMaterial({
          color: 0x3868f5,
          metalness: 0.72,
          roughness: 0.1,
          clearcoat: 1,
          clearcoatRoughness: 0.04,
          emissive: 0x1e3a8a,
          emissiveIntensity: 0.35,
          envMapIntensity: 1.55,
        });

        const ringOuterMat = new THREE.MeshPhysicalMaterial({
          color: 0x35c9dc,
          metalness: 0.9,
          roughness: 0.12,
          clearcoat: 1,
          envMapIntensity: 1.5,
        });

        const ringMidMat = new THREE.MeshPhysicalMaterial({
          color: 0x9138e8,
          metalness: 0.86,
          roughness: 0.14,
          clearcoat: 1,
          envMapIntensity: 1.45,
        });

        const ringInnerMat = new THREE.MeshPhysicalMaterial({
          color: 0xc2d8ff,
          metalness: 0.92,
          roughness: 0.08,
          clearcoat: 1,
          envMapIntensity: 1.6,
        });

        const satMat = new THREE.MeshPhysicalMaterial({
          color: 0xbff6ff,
          metalness: 0.85,
          roughness: 0.08,
          emissive: 0x2563eb,
          emissiveIntensity: 0.45,
          envMapIntensity: 1.5,
        });

        const materials = [
          coreMat,
          ringOuterMat,
          ringMidMat,
          ringInnerMat,
          satMat,
        ];

        const coreGeo = new THREE.DodecahedronGeometry(0.62, 1);
        const outerGeo = new THREE.TorusGeometry(1.48, 0.055, 24, 128);
        const midGeo = new THREE.TorusGeometry(1.16, 0.042, 20, 112);
        const innerGeo = new THREE.TorusGeometry(0.88, 0.025, 16, 96);
        const satGeo = new THREE.SphereGeometry(0.11, 24, 20);
        const geometries = [coreGeo, outerGeo, midGeo, innerGeo, satGeo];

        const group = new THREE.Group();
        scene.add(group);

        const core = new THREE.Mesh(coreGeo, coreMat);
        group.add(core);

        const ringOuter = new THREE.Mesh(outerGeo, ringOuterMat);
        ringOuter.rotation.set(1.02, 0.35, 0.18);
        group.add(ringOuter);

        const ringMid = new THREE.Mesh(midGeo, ringMidMat);
        ringMid.rotation.set(-0.74, 0.62, -0.3);
        group.add(ringMid);

        const ringInner = new THREE.Mesh(innerGeo, ringInnerMat);
        ringInner.rotation.set(0.45, -0.82, 0.55);
        group.add(ringInner);

        const satA = new THREE.Mesh(satGeo, satMat);
        ringOuter.add(satA);
        const satB = new THREE.Mesh(satGeo, satMat);
        satB.scale.setScalar(0.82);
        ringMid.add(satB);

        let pointerX = 0;
        let pointerY = 0;
        let smoothX = 0;
        let smoothY = 0;
        let isInView = true;
        let isTabVisible = !document.hidden;
        let elapsed = 0.7;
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
          const damp = 1 - Math.exp(-6 * dt);
          smoothX += (pointerX - smoothX) * damp;
          smoothY += (pointerY - smoothY) * damp;

          group.rotation.y = t * 0.14 + smoothX * 0.3;
          group.rotation.x = Math.sin(t * 0.18) * 0.1 + smoothY * 0.18;
          group.position.y = Math.sin(t * 0.36) * 0.06;

          core.rotation.y = -t * 0.28;
          core.rotation.x = t * 0.2;

          ringOuter.rotation.z = t * 0.22;
          ringMid.rotation.z = -t * 0.28;
          ringInner.rotation.z = t * 0.34;

          satA.position.set(
            Math.cos(t * 0.6) * 1.48,
            Math.sin(t * 0.6) * 1.48,
            0,
          );
          satB.position.set(
            Math.cos(-t * 0.72 + 1.4) * 1.16,
            Math.sin(-t * 0.72 + 1.4) * 1.16,
            0,
          );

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
            renderFrame(0.7, 0.016);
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
      <div className="about-cta-3d about-cta-3d--fallback" aria-hidden="true">
        <span className="about-cta-3d__ring about-cta-3d__ring--outer" />
        <span className="about-cta-3d__ring about-cta-3d__ring--inner" />
        <span className="about-cta-3d__core" />
      </div>
    );
  }

  return <div ref={mountRef} className="about-cta-3d" aria-hidden="true" />;
}

export default AboutCta3D;
