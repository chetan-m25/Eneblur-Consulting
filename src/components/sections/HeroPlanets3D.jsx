import { useEffect, useRef, useState } from "react";
import {
  BLUE_PLANET_CONFIG,
  createAtmosphereMaterial,
  createOuterHaloMaterial,
  createPlanetMaps,
} from "./bluePlanetShared";

// Light, natural Saturn-like champagne/peach translucent ring
function createRingTexture(THREE, maxAniso) {
  const W = 512;
  const H = 16;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, "rgba(255, 224, 186, 0)");
  grad.addColorStop(0.16, "rgba(252, 212, 168, 0.42)");
  grad.addColorStop(0.4, "rgba(255, 232, 204, 0.68)");
  grad.addColorStop(0.55, "rgba(244, 196, 158, 0.24)");
  grad.addColorStop(0.76, "rgba(255, 224, 188, 0.56)");
  grad.addColorStop(0.92, "rgba(242, 198, 162, 0.28)");
  grad.addColorStop(1, "rgba(255, 224, 186, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

// Six natural, dimensional planets representing Eneblur's complete digital services
const PLANET_CONFIGS = [
  BLUE_PLANET_CONFIG,
  {
    id: "mobile",
    kind: "ice",
    radius: 0.56,
    pos: [-1.86, -1.32, 0.72],
    colors: ["#0d6f8b", "#22b6d4", "#5ad9eb", "#a7f0f9"],
    rim: "#35c9dc",
    bumpScale: 0.01,
    roughness: 0.86,
    rotSpeed: -0.2,
    floatSpeed: 0.56,
    floatAmp: 0.11,
    driftAmp: 0.07,
    orbitR: 0.07,
    phase: 1.4,
    seed: 22,
    ring: false,
  },
  {
    id: "seo",
    kind: "earthlike",
    radius: 0.54,
    pos: [1.24, 1.66, -0.42],
    colors: ["#0b634b", "#11a375", "#2ed49e", "#87f2cb"],
    rim: "#34d399",
    bumpScale: 0.01,
    roughness: 0.88,
    rotSpeed: 0.18,
    floatSpeed: 0.52,
    floatAmp: 0.11,
    driftAmp: 0.07,
    orbitR: 0.08,
    phase: 2.6,
    seed: 33,
    ring: false,
  },
  {
    id: "marketing",
    kind: "gas",
    radius: 0.68,
    pos: [2.12, 0.24, 0.42],
    colors: ["#9e3a16", "#db6d2a", "#f59c4d", "#fcd29e"],
    rim: "#fdba74",
    bumpScale: 0.01,
    roughness: 0.88,
    rotSpeed: 0.15,
    floatSpeed: 0.48,
    floatAmp: 0.1,
    driftAmp: 0.06,
    orbitR: 0.07,
    phase: 3.7,
    seed: 55,
    ring: true,
  },
  {
    id: "social",
    kind: "gas",
    radius: 0.52,
    pos: [-1.78, 1.42, -0.2],
    colors: ["#9f1239", "#e11d48", "#fb7185", "#fecdd3"],
    rim: "#fb7185",
    bumpScale: 0.01,
    roughness: 0.88,
    rotSpeed: -0.17,
    floatSpeed: 0.54,
    floatAmp: 0.11,
    driftAmp: 0.07,
    orbitR: 0.08,
    phase: 4.8,
    seed: 66,
    ring: false,
  },
  {
    id: "design",
    kind: "gas",
    radius: 0.78,
    pos: [1.06, -1.68, -0.18],
    colors: ["#4e1f9c", "#8338e0", "#ab60f8", "#d6a4ff"],
    rim: "#c084fc",
    bumpScale: 0.01,
    roughness: 0.88,
    rotSpeed: -0.14,
    floatSpeed: 0.44,
    floatAmp: 0.1,
    driftAmp: 0.06,
    orbitR: 0.06,
    phase: 5.7,
    seed: 44,
    ring: false,
  },
];

const PAIR_INDICES = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [0, 5],
];

function HeroPlanets3D({
  hoveredPlanet,
  onHoverChange,
  scrollProgressRef,
  hideAnchorPlanet = false,
}) {
  const mountRef = useRef(null);
  const externalHoverRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    externalHoverRef.current = hoveredPlanet;
  }, [hoveredPlanet]);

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
        const THREE = await import("three");
        if (disposed || !mountRef.current) return;

        const scene = new THREE.Scene();

        const getPixelRatio = () =>
          Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.25 : 1.5);

        const width = Math.max(container.clientWidth, 1);
        const height = Math.max(container.clientHeight, 1);

        const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 80);

        const fitRadius = 2.95;
        let baseCameraZ = 9.2;

        const updateCameraFraming = (w, h) => {
          const aspect = w / h;
          camera.aspect = aspect;
          const vFovRad = THREE.MathUtils.degToRad(camera.fov);
          const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * aspect);
          const distV = fitRadius / Math.sin(vFovRad / 2);
          const distH = fitRadius / Math.sin(hFovRad / 2);
          baseCameraZ = Math.max(distV, distH) * 1.03;
          camera.position.set(0, 0.08, baseCameraZ);
          camera.lookAt(0.08, 0.0, 0);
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
        renderer.toneMappingExposure = 1.12;

        const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);

        const canvas = renderer.domElement;
        canvas.className = "hero-pl-3d__canvas";
        canvas.setAttribute("aria-hidden", "true");
        container.appendChild(canvas);

        // Dimensional studio-inspired lighting: soft specular key + cool rim + violet fill
        scene.add(new THREE.AmbientLight(0x7488b8, 0.48));

        const keyLight = new THREE.DirectionalLight(0xfff7ee, 2.35);
        keyLight.position.set(-4.2, 3.8, 5.6);
        scene.add(keyLight);

        const rimCyan = new THREE.DirectionalLight(0x76d6f0, 0.65);
        rimCyan.position.set(5.2, 2.4, -3.0);
        scene.add(rimCyan);

        const rimViolet = new THREE.DirectionalLight(0xb084f5, 0.48);
        rimViolet.position.set(1.8, -4.6, -2.4);
        scene.add(rimViolet);

        const geometries = [];
        const materials = [];
        const textures = [];

        const root = new THREE.Group();
        scene.add(root);

        const sphereGeo = new THREE.SphereGeometry(1, 32, 24);
        const atmoGeo = new THREE.SphereGeometry(1.015, 22, 16);
        const haloGeo = new THREE.SphereGeometry(1.09, 22, 16);
        geometries.push(sphereGeo, atmoGeo, haloGeo);

        const hitMeshes = [];
        const planets = PLANET_CONFIGS.map((cfg) => {
          const group = new THREE.Group();
          group.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);

          const isAnchor = cfg.id === "web";
          const isExternalAnchor = isAnchor && hideAnchorPlanet;
          const { map, bumpMap } = isExternalAnchor
            ? { map: null, bumpMap: null }
            : createPlanetMaps(THREE, cfg, maxAniso);
          if (map) textures.push(map);
          if (bumpMap) textures.push(bumpMap);

          // Satin-gloss dimensional surface with natural specular highlight & soft shadow
          const mat = new THREE.MeshStandardMaterial({
            map,
            emissiveMap: map,
            emissive: new THREE.Color(cfg.rim),
            emissiveIntensity: isAnchor ? 0.08 : 0.055,
            bumpMap,
            bumpScale: 0.005,
            roughness: isAnchor ? 0.36 : 0.42,
            metalness: 0.08,
            colorWrite: !isExternalAnchor,
            depthWrite: !isExternalAnchor,
          });
          materials.push(mat);

          const mesh = new THREE.Mesh(sphereGeo, mat);
          mesh.scale.setScalar(cfg.radius);
          mesh.userData.planetId = cfg.id;
          group.add(mesh);
          hitMeshes.push(mesh);

          // Restrained atmospheric limb scatter
          const atmoMat = createAtmosphereMaterial(THREE, cfg.rim, isAnchor ? 0.3 : 0.24);
          materials.push(atmoMat);
          const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
          atmoMesh.scale.setScalar(cfg.radius);
          atmoMesh.visible = !isExternalAnchor;
          group.add(atmoMesh);

          // Whisper-soft outer edge feather
          const haloMat = createOuterHaloMaterial(THREE, cfg.rim, isAnchor ? 0.11 : 0.08);
          materials.push(haloMat);
          const haloMesh = new THREE.Mesh(haloGeo, haloMat);
          haloMesh.scale.setScalar(cfg.radius);
          haloMesh.visible = !isExternalAnchor;
          group.add(haloMesh);

          // High-resolution banded ring for the Orange Digital Strategy planet
          let ringMesh = null;
          if (cfg.ring) {
            const innerR = cfg.radius * 1.36;
            const outerR = cfg.radius * 2.1;
            const ringGeo = new THREE.RingGeometry(innerR, outerR, 96, 2);
            const posAttr = ringGeo.attributes.position;
            const uvAttr = ringGeo.attributes.uv;
            for (let i = 0; i < posAttr.count; i += 1) {
              const x = posAttr.getX(i);
              const y = posAttr.getY(i);
              const dist = Math.sqrt(x * x + y * y);
              uvAttr.setXY(i, (dist - innerR) / (outerR - innerR), 0.5);
            }
            geometries.push(ringGeo);

            const ringTex = createRingTexture(THREE, maxAniso);
            textures.push(ringTex);
            const ringMat = new THREE.MeshStandardMaterial({
              map: ringTex,
              transparent: true,
              opacity: 0.94,
              side: THREE.DoubleSide,
              roughness: 0.55,
              metalness: 0.12,
              depthWrite: false,
            });
            materials.push(ringMat);
            ringMesh = new THREE.Mesh(ringGeo, ringMat);
            ringMesh.rotation.set(1.2, 0.36, -0.2);
            group.add(ringMesh);
          }

          root.add(group);
          return { cfg, group, mesh, mat, atmoMat, haloMat, ringMesh, scale: 1, extraRot: 0 };
        });

        // Ultra-subtle connecting vectors between planets
        const linePositions = new Float32Array(PAIR_INDICES.length * 6);
        const lineGeo = new THREE.BufferGeometry();
        lineGeo.setAttribute(
          "position",
          new THREE.BufferAttribute(linePositions, 3),
        );
        geometries.push(lineGeo);
        const lineMat = new THREE.LineBasicMaterial({
          color: 0x7ea6ff,
          transparent: true,
          opacity: 0.24,
        });
        materials.push(lineMat);
        const connectingLines = new THREE.LineSegments(lineGeo, lineMat);
        root.add(connectingLines);

        // Crisp traveling signal dots
        const pulseGeo = new THREE.SphereGeometry(0.036, 10, 8);
        geometries.push(pulseGeo);
        const pulseMat = new THREE.MeshBasicMaterial({
          color: 0xe6f8ff,
          transparent: true,
          opacity: 0.9,
        });
        materials.push(pulseMat);
        const pulses = PAIR_INDICES.map(([a, b], i) => {
          const mesh = new THREE.Mesh(pulseGeo, pulseMat);
          root.add(mesh);
          return { mesh, a, b, speed: 0.2 + i * 0.04, offset: i * 0.25 };
        });

        // Sharp sparse multi-depth stars
        const isMobile = window.innerWidth < 768;

        // Delicate tilted elliptical orbital rings & luminous satellites
        const orbitConfigs = isMobile
          ? [{ rx: 1.96, ry: 1.02, rotX: 0.56, rotY: 0.2, rotZ: -0.22, color: 0x6ea8ff, opacity: 0.14 }]
          : [
              { rx: 2.02, ry: 1.08, rotX: 0.54, rotY: 0.18, rotZ: -0.24, color: 0x6ea8ff, opacity: 0.15 },
              { rx: 2.74, ry: 1.48, rotX: 0.36, rotY: -0.28, rotZ: 0.32, color: 0xa78bfa, opacity: 0.11 },
            ];

        const satGeo = new THREE.SphereGeometry(0.032, 10, 8);
        geometries.push(satGeo);

        const orbitSystems = orbitConfigs.map((oc) => {
          const curve = new THREE.EllipseCurve(0, 0, oc.rx, oc.ry, 0, Math.PI * 2, false, 0);
          const pts2d = curve.getPoints(96);
          const pts3d = pts2d.map((pt) => new THREE.Vector3(pt.x, pt.y, 0));
          const ringGeo = new THREE.BufferGeometry().setFromPoints(pts3d);
          geometries.push(ringGeo);

          const ringMat = new THREE.LineBasicMaterial({
            color: oc.color,
            transparent: true,
            opacity: oc.opacity,
          });
          materials.push(ringMat);

          const pivot = new THREE.Group();
          pivot.position.set(-0.1, 0.04, 0.14);
          pivot.rotation.set(oc.rotX, oc.rotY, oc.rotZ);
          pivot.add(new THREE.LineLoop(ringGeo, ringMat));
          root.add(pivot);

          return { pivot, rx: oc.rx, ry: oc.ry };
        });

        const satSpecs = isMobile
          ? [
              { orbitIdx: 0, speed: 0.34, phase: 0.4, color: 0x9be7ff },
              { orbitIdx: 0, speed: -0.26, phase: 3.5, color: 0xc4b5fd },
            ]
          : [
              { orbitIdx: 0, speed: 0.34, phase: 0.4, color: 0x9be7ff },
              { orbitIdx: 0, speed: -0.26, phase: 3.5, color: 0xfde68a },
              { orbitIdx: 1, speed: 0.22, phase: 1.9, color: 0xc4b5fd },
            ];

        const satellites = satSpecs.map((spec) => {
          const sMat = new THREE.MeshBasicMaterial({
            color: spec.color,
            transparent: true,
            opacity: 0.9,
          });
          materials.push(sMat);
          const sMesh = new THREE.Mesh(satGeo, sMat);
          orbitSystems[spec.orbitIdx].pivot.add(sMesh);
          return { mesh: sMesh, spec, orbit: orbitSystems[spec.orbitIdx] };
        });

        const createStars = (count, sx, sy, zMin, zMax, size, opacity) => {
          const pos = new Float32Array(count * 3);
          for (let i = 0; i < count; i += 1) {
            pos[i * 3 + 0] = (Math.random() - 0.5) * sx;
            pos[i * 3 + 1] = (Math.random() - 0.5) * sy;
            pos[i * 3 + 2] = zMin + Math.random() * (zMax - zMin);
          }
          const geo = new THREE.BufferGeometry();
          geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
          geometries.push(geo);
          const mat = new THREE.PointsMaterial({
            color: 0xd9eeff,
            size,
            transparent: true,
            opacity,
            depthWrite: false,
          });
          materials.push(mat);
          const pts = new THREE.Points(geo, mat);
          scene.add(pts);
          return pts;
        };

        const farStars = createStars(isMobile ? 32 : 68, 10, 6.8, -5.5, -2.2, 0.025, 0.46);
        const nearStars = createStars(isMobile ? 12 : 24, 7.2, 5.2, 0.6, 2.2, 0.032, 0.54);

        const raycaster = new THREE.Raycaster();
        const pointerNdc = new THREE.Vector2(99, 99);
        let pendingRaycast = false;
        let hoveredId = null;
        let pointerX = 0;
        let pointerY = 0;
        let smoothX = 0;
        let smoothY = 0;
        let introProgress = motionQuery.matches ? 1 : 0;
        let isInView = true;
        let isTabVisible = !document.hidden;
        let elapsed = 0.5;
        let lastTime = performance.now();

        const handlePointerMove = (event) => {
          if (event.pointerType !== "mouse" || motionQuery.matches) return;
          const rect = container.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
          const ny = -((event.clientY - rect.top) / rect.height) * 2 + 1;
          pointerNdc.set(nx, ny);
          pointerX = THREE.MathUtils.clamp(nx, -1, 1);
          pointerY = THREE.MathUtils.clamp(ny, -1, 1);
          pendingRaycast = true;
        };

        const handlePointerLeave = () => {
          pointerNdc.set(99, 99);
          pointerX = 0;
          pointerY = 0;
          pendingRaycast = false;
          container.style.cursor = "";
          if (hoveredId !== null) {
            hoveredId = null;
            onHoverChange?.(null);
          }
        };

        // Lightweight touch tap selection on mobile/tablet
        const handlePointerDown = (event) => {
          if (event.pointerType === "mouse") return;
          const rect = container.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
          const ny = -((event.clientY - rect.top) / rect.height) * 2 + 1;
          pointerNdc.set(nx, ny);
          raycaster.setFromCamera(pointerNdc, camera);
          const hits = raycaster.intersectObjects(hitMeshes, false);
          const tappedId = hits.length > 0 ? hits[0].object.userData.planetId : null;
          const nextId = tappedId && tappedId === hoveredId ? null : tappedId;
          hoveredId = nextId;
          onHoverChange?.(nextId);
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
          if (introProgress < 1) {
            introProgress = Math.min(1, introProgress + dt * 0.85);
          }
          const eased = 1 - (1 - introProgress) ** 3;

          const damp = 1 - Math.exp(-5.2 * dt);
          smoothX += (pointerX - smoothX) * damp;
          smoothY += (pointerY - smoothY) * damp;

          const sp = scrollProgressRef?.current ?? 0;

          camera.position.x = smoothX * 0.34;
          camera.position.y = 0.08 - smoothY * 0.22 - sp * 0.24;
          camera.position.z = baseCameraZ + (1 - eased) * 0.7 + sp * 0.72;
          camera.lookAt(0.08, 0.0, 0);

          root.rotation.y = smoothX * 0.09 + sp * 0.42;
          root.rotation.x = -smoothY * 0.05 + sp * 0.14;

          const activeHover = hoveredId || externalHoverRef.current;

          planets.forEach((p, idx) => {
            const { cfg, group, mesh, mat, atmoMat, haloMat, ringMesh } = p;
            const isAnchor = cfg.id === "web";
            const dir = idx % 2 === 0 ? 1 : -1;
            const motionScale = isMobile ? 0.65 : 1;
            const scrollExpand = isAnchor ? 1 : 1 + sp * 0.14;
            const orbitX = Math.cos(t * cfg.floatSpeed * 0.55 * dir + cfg.phase) * cfg.orbitR * motionScale;
            const orbitZ = Math.sin(t * cfg.floatSpeed * 0.55 * dir + cfg.phase) * cfg.orbitR * 0.65 * motionScale;

            group.position.x =
              cfg.pos[0] * scrollExpand + orbitX + Math.cos(t * cfg.floatSpeed * 0.58 + cfg.phase) * cfg.driftAmp * motionScale;
            group.position.y =
              cfg.pos[1] * scrollExpand + Math.sin(t * cfg.floatSpeed + cfg.phase) * cfg.floatAmp * motionScale;
            group.position.z = cfg.pos[2] + orbitZ;

            const isHighlighted = activeHover === cfg.id;
            if (isHighlighted) {
              p.extraRot += dt * 1.1;
            }
            mesh.rotation.y = t * cfg.rotSpeed + p.extraRot;
            mesh.rotation.x = Math.sin(t * 0.14 + idx) * 0.06;

            if (ringMesh) {
              ringMesh.rotation.z = -0.2 + Math.sin(t * 0.2) * 0.06 + sp * 0.18;
            }

            const targetScale = (0.82 + eased * 0.18) * (isHighlighted ? 1.16 : 1);
            p.scale += (targetScale - p.scale) * damp;
            group.scale.setScalar(p.scale);

            const baseEmissive = isAnchor ? 0.08 : 0.055;
            const baseAtmo = isAnchor ? 0.3 : 0.24;
            const baseHalo = isAnchor ? 0.11 : 0.08;
            mat.emissiveIntensity += ((isHighlighted ? 0.24 : baseEmissive) - mat.emissiveIntensity) * damp;
            atmoMat.uniforms.uIntensity.value +=
              ((isHighlighted ? 0.56 : baseAtmo) - atmoMat.uniforms.uIntensity.value) * damp;
            haloMat.uniforms.uIntensity.value +=
              ((isHighlighted ? 0.24 : baseHalo) - haloMat.uniforms.uIntensity.value) * damp;
          });

          // Animate satellites smoothly along their tilted elliptical orbital paths
          satellites.forEach(({ mesh, spec, orbit }) => {
            const angle = t * spec.speed + spec.phase;
            mesh.position.set(
              Math.cos(angle) * orbit.rx,
              Math.sin(angle) * orbit.ry,
              0,
            );
          });

          const attr = lineGeo.attributes.position;
          PAIR_INDICES.forEach(([a, b], i) => {
            const pa = planets[a].group.position;
            const pb = planets[b].group.position;
            attr.setXYZ(i * 2 + 0, pa.x, pa.y, pa.z);
            attr.setXYZ(i * 2 + 1, pb.x, pb.y, pb.z);
          });
          attr.needsUpdate = true;

          lineMat.opacity = (activeHover ? 0.28 : 0.14) + Math.sin(t * 0.65) * 0.05;

          pulses.forEach(({ mesh, a, b, speed, offset }) => {
            const progress = (t * speed + offset) % 1;
            mesh.position.lerpVectors(
              planets[a].group.position,
              planets[b].group.position,
              progress,
            );
          });

          farStars.rotation.y = t * 0.01 + smoothX * 0.025;
          farStars.material.opacity = 0.42 + Math.sin(t * 0.5) * 0.06;
          nearStars.rotation.y = t * 0.02 + smoothX * 0.06;
          nearStars.position.y = -smoothY * 0.1;
          nearStars.material.opacity = 0.5 + Math.cos(t * 0.7) * 0.08;

          if (pendingRaycast) {
            pendingRaycast = false;
            raycaster.setFromCamera(pointerNdc, camera);
            const hits = raycaster.intersectObjects(hitMeshes, false);
            const nextId = hits.length > 0 ? hits[0].object.userData.planetId : null;
            if (nextId !== hoveredId) {
              hoveredId = nextId;
              container.style.cursor = nextId ? "pointer" : "";
              onHoverChange?.(nextId);
            }
          }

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
            introProgress = 1;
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

        container.addEventListener("pointermove", handlePointerMove);
        container.addEventListener("pointerleave", handlePointerLeave);
        container.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("visibilitychange", handleVisibilityChange);
        motionQuery.addEventListener("change", handleMotionChange);

        startLoop();

        cleanupFns.push(() => {
          stopLoop();
          container.removeEventListener("pointermove", handlePointerMove);
          container.removeEventListener("pointerleave", handlePointerLeave);
          container.removeEventListener("pointerdown", handlePointerDown);
          document.removeEventListener("visibilitychange", handleVisibilityChange);
          motionQuery.removeEventListener("change", handleMotionChange);
          geometries.forEach((g) => g.dispose());
          materials.forEach((m) => m.dispose());
          textures.forEach((tx) => tx.dispose());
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

    // Defer WebGL initialization past first paint so hero text & CTAs render instantly
    let idleHandle = null;
    let timeoutHandle = null;
    if (typeof window.requestIdleCallback === "function") {
      idleHandle = window.requestIdleCallback(() => init(), { timeout: 300 });
    } else {
      timeoutHandle = window.setTimeout(() => init(), 80);
    }

    return () => {
      disposed = true;
      if (idleHandle !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== null) window.clearTimeout(timeoutHandle);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      cleanupFns.forEach((fn) => fn());
      cleanupFns = [];
    };
  }, [onHoverChange, scrollProgressRef, hideAnchorPlanet]);

  if (fallback) {
    return (
      <div className="hero-pl-3d hero-pl-3d--fallback" aria-hidden="true">
        <span className="hero-pl-fb hero-pl-fb--blue" />
        <span className="hero-pl-fb hero-pl-fb--cyan" />
        <span className="hero-pl-fb hero-pl-fb--green" />
        <span className="hero-pl-fb hero-pl-fb--violet" />
        <span className="hero-pl-fb hero-pl-fb--orange" />
      </div>
    );
  }

  return <div ref={mountRef} className="hero-pl-3d" aria-hidden="true" />;
}

export default HeroPlanets3D;
