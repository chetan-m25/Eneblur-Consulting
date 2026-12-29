import { useEffect, useRef, useState } from "react";

const NODE_POSITIONS = [
  [-1.42, 0.72, 0.24],
  [-1.18, -0.58, 0.62],
  [-0.64, 1.18, -0.32],
  [-0.54, -1.04, -0.44],
  [0.12, 0.96, 0.76],
  [0.16, -1.16, 0.34],
  [0.78, 1.12, -0.28],
  [0.86, -0.68, -0.62],
  [1.42, 0.54, 0.18],
  [1.24, -0.56, 0.52],
];

const EDGES = [
  // Hub (index -1 handled separately) to inner/outer nodes
  [0, 2],
  [0, 1],
  [0, 4],
  [1, 3],
  [1, 5],
  [2, 4],
  [2, 6],
  [3, 5],
  [3, 7],
  [4, 6],
  [4, 8],
  [5, 7],
  [5, 9],
  [6, 8],
  [7, 9],
  [8, 9],
];

const PULSE_PATHS = [
  [0, 4],
  [4, 8],
  [1, 5],
  [5, 9],
  [2, 6],
  [3, 7],
];

function TeamNetwork3D() {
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

        const fitRadius = 1.92;
        const updateCameraFraming = (w, h) => {
          const aspect = w / h;
          camera.aspect = aspect;
          const vFovRad = THREE.MathUtils.degToRad(camera.fov);
          const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * aspect);
          const distV = fitRadius / Math.sin(vFovRad / 2);
          const distH = fitRadius / Math.sin(hFovRad / 2);
          camera.position.set(0, 0, Math.max(distV, distH) * 1.12);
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
        canvas.className = "team-network-3d__canvas";
        canvas.setAttribute("aria-hidden", "true");
        container.appendChild(canvas);

        const pmrem = new THREE.PMREMGenerator(renderer);
        const envScene = new RoomEnvironment();
        const envTarget = pmrem.fromScene(envScene, 0.04);
        scene.environment = envTarget.texture;
        envScene.dispose();

        // Studio lighting in Eneblur palette
        scene.add(new THREE.AmbientLight(0xd4e2ff, 0.6));

        const keyLight = new THREE.DirectionalLight(0xffffff, 1.9);
        keyLight.position.set(4, 4.5, 5.5);
        scene.add(keyLight);

        const cyanLight = new THREE.PointLight(0x35c9dc, 22, 18, 1.5);
        cyanLight.position.set(-3.2, 2.0, 3.0);
        scene.add(cyanLight);

        const blueLight = new THREE.PointLight(0x3868f5, 22, 18, 1.5);
        blueLight.position.set(3.2, -1.8, 3.2);
        scene.add(blueLight);

        const violetLight = new THREE.PointLight(0x9138e8, 20, 18, 1.5);
        violetLight.position.set(0, 2.8, -2.6);
        scene.add(violetLight);

        const hubMat = new THREE.MeshPhysicalMaterial({
          color: 0x3868f5,
          metalness: 0.78,
          roughness: 0.14,
          clearcoat: 1,
          emissive: 0x1d4ed8,
          emissiveIntensity: 0.34,
          envMapIntensity: 1.5,
        });

        const nodePalette = [
          new THREE.MeshPhysicalMaterial({
            color: 0x35c9dc,
            metalness: 0.82,
            roughness: 0.12,
            clearcoat: 1,
            envMapIntensity: 1.4,
          }),
          new THREE.MeshPhysicalMaterial({
            color: 0x6b9bff,
            metalness: 0.8,
            roughness: 0.14,
            clearcoat: 1,
            envMapIntensity: 1.4,
          }),
          new THREE.MeshPhysicalMaterial({
            color: 0x9138e8,
            metalness: 0.82,
            roughness: 0.14,
            clearcoat: 1,
            envMapIntensity: 1.4,
          }),
        ];

        const pulseMat = new THREE.MeshBasicMaterial({
          color: 0xb8f3ff,
          transparent: true,
          opacity: 0.92,
        });

        const ringMat = new THREE.MeshStandardMaterial({
          color: 0x6b9bff,
          metalness: 0.85,
          roughness: 0.25,
          transparent: true,
          opacity: 0.4,
        });

        const lineMat = new THREE.LineBasicMaterial({
          color: 0x6b9bff,
          transparent: true,
          opacity: 0.34,
        });

        const spokeMat = new THREE.LineBasicMaterial({
          color: 0x35c9dc,
          transparent: true,
          opacity: 0.28,
        });

        const materials = [
          hubMat,
          ...nodePalette,
          pulseMat,
          ringMat,
          lineMat,
          spokeMat,
        ];

        const hubGeo = new THREE.OctahedronGeometry(0.32, 1);
        const nodeGeo = new THREE.SphereGeometry(0.115, 22, 18);
        const pulseGeo = new THREE.SphereGeometry(0.042, 12, 10);
        const ringGeo = new THREE.TorusGeometry(0.58, 0.012, 12, 64);

        const group = new THREE.Group();
        scene.add(group);

        // Central collaboration hub
        const hub = new THREE.Mesh(hubGeo, hubMat);
        group.add(hub);

        const hubRing = new THREE.Mesh(ringGeo, ringMat);
        hubRing.rotation.set(1.1, 0.3, 0);
        group.add(hubRing);

        // Surrounding network nodes
        const baseVectors = NODE_POSITIONS.map(
          ([x, y, z]) => new THREE.Vector3(x, y, z),
        );

        const nodeMeshes = baseVectors.map((vec, index) => {
          const mesh = new THREE.Mesh(
            nodeGeo,
            nodePalette[index % nodePalette.length],
          );
          mesh.position.copy(vec);
          const scale = 0.82 + (index % 3) * 0.16;
          mesh.scale.setScalar(scale);
          group.add(mesh);
          return mesh;
        });

        // Outer constellation lines
        const edgePositions = new Float32Array(EDGES.length * 6);
        EDGES.forEach(([a, b], i) => {
          edgePositions[i * 6 + 0] = baseVectors[a].x;
          edgePositions[i * 6 + 1] = baseVectors[a].y;
          edgePositions[i * 6 + 2] = baseVectors[a].z;
          edgePositions[i * 6 + 3] = baseVectors[b].x;
          edgePositions[i * 6 + 4] = baseVectors[b].y;
          edgePositions[i * 6 + 5] = baseVectors[b].z;
        });
        const edgeGeo = new THREE.BufferGeometry();
        edgeGeo.setAttribute(
          "position",
          new THREE.BufferAttribute(edgePositions, 3),
        );
        const edgeLines = new THREE.LineSegments(edgeGeo, lineMat);
        group.add(edgeLines);

        // Radial spokes connecting the hub to every node
        const spokePositions = new Float32Array(baseVectors.length * 6);
        baseVectors.forEach((vec, i) => {
          spokePositions[i * 6 + 0] = 0;
          spokePositions[i * 6 + 1] = 0;
          spokePositions[i * 6 + 2] = 0;
          spokePositions[i * 6 + 3] = vec.x;
          spokePositions[i * 6 + 4] = vec.y;
          spokePositions[i * 6 + 5] = vec.z;
        });
        const spokeGeo = new THREE.BufferGeometry();
        spokeGeo.setAttribute(
          "position",
          new THREE.BufferAttribute(spokePositions, 3),
        );
        const spokeLines = new THREE.LineSegments(spokeGeo, spokeMat);
        group.add(spokeLines);

        // Signal pulses traveling smoothly across selected edges
        const pulses = PULSE_PATHS.map(([from, to], idx) => {
          const mesh = new THREE.Mesh(pulseGeo, pulseMat);
          group.add(mesh);
          return {
            mesh,
            from,
            to,
            speed: 0.28 + (idx % 3) * 0.08,
            offset: idx * 0.19,
          };
        });

        const geometries = [hubGeo, nodeGeo, pulseGeo, ringGeo, edgeGeo, spokeGeo];

        let pointerX = 0;
        let pointerY = 0;
        let smoothX = 0;
        let smoothY = 0;
        let isInView = true;
        let isTabVisible = !document.hidden;
        let elapsed = 0.6;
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

          group.rotation.y = t * 0.15 + smoothX * 0.28;
          group.rotation.x = Math.sin(t * 0.2) * 0.12 + smoothY * 0.18;
          group.position.y = Math.sin(t * 0.35) * 0.06;

          hub.rotation.y = -t * 0.3;
          hub.rotation.x = t * 0.22;
          hubRing.rotation.z = t * 0.24;

          nodeMeshes.forEach((mesh, idx) => {
            const base = baseVectors[idx];
            mesh.position.y = base.y + Math.sin(t * 0.7 + idx * 0.9) * 0.045;
          });

          pulses.forEach(({ mesh, from, to, speed, offset }) => {
            const progress = (t * speed + offset) % 1;
            const a = nodeMeshes[from].position;
            const b = nodeMeshes[to].position;
            mesh.position.lerpVectors(a, b, progress);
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
      <div
        className="team-network-3d team-network-3d--fallback"
        aria-hidden="true"
      >
        <span className="team-network-3d__fallback-line team-network-3d__fallback-line--a" />
        <span className="team-network-3d__fallback-line team-network-3d__fallback-line--b" />
        <span className="team-network-3d__fallback-node team-network-3d__fallback-node--hub" />
        <span className="team-network-3d__fallback-node team-network-3d__fallback-node--a" />
        <span className="team-network-3d__fallback-node team-network-3d__fallback-node--b" />
        <span className="team-network-3d__fallback-node team-network-3d__fallback-node--c" />
        <span className="team-network-3d__fallback-node team-network-3d__fallback-node--d" />
      </div>
    );
  }

  return <div ref={mountRef} className="team-network-3d" aria-hidden="true" />;
}

export default TeamNetwork3D;
