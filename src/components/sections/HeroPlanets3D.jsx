import { useEffect, useRef, useState } from "react";
import {
  BLUE_PLANET_CONFIG,
  createAtmosphereMaterial,
  createOuterHaloMaterial,
  createPlanetMaps,
} from "./bluePlanetShared";

// Realistic multi-band Saturn-like planetary ring with Cassini & Encke divisions
function createRingTexture(THREE, maxAniso) {
  const W = 512;
  const H = 32;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0.0, "rgba(218, 192, 164, 0)");
  grad.addColorStop(0.08, "rgba(212, 184, 152, 0.24)");
  grad.addColorStop(0.18, "rgba(232, 204, 172, 0.58)");
  grad.addColorStop(0.32, "rgba(245, 222, 194, 0.78)");
  grad.addColorStop(0.44, "rgba(226, 194, 158, 0.62)");
  grad.addColorStop(0.5, "rgba(182, 152, 124, 0.14)"); // Cassini Division
  grad.addColorStop(0.56, "rgba(208, 178, 146, 0.22)");
  grad.addColorStop(0.64, "rgba(238, 210, 178, 0.66)");
  grad.addColorStop(0.76, "rgba(228, 196, 162, 0.52)");
  grad.addColorStop(0.84, "rgba(196, 168, 138, 0.18)"); // subtle Encke gap
  grad.addColorStop(0.9, "rgba(224, 194, 162, 0.42)");
  grad.addColorStop(0.97, "rgba(206, 178, 148, 0.16)");
  grad.addColorStop(1.0, "rgba(206, 178, 148, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle concentric ringlet striations for natural planetary depth
  for (let x = 0; x < W; x += 3) {
    const ripple = (Math.sin(x * 0.29) + Math.sin(x * 0.71)) * 0.04;
    if (ripple > 0) {
      ctx.fillStyle = `rgba(255, 240, 220, ${ripple.toFixed(3)})`;
      ctx.fillRect(x, 0, 1, H);
    } else {
      ctx.fillStyle = `rgba(74, 48, 30, ${(-ripple * 0.9).toFixed(3)})`;
      ctx.fillRect(x, 0, 1, H);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

// Six realistic, dimensional planets forming a balanced miniature solar system
const PLANET_CONFIGS = [
  BLUE_PLANET_CONFIG,
  {
    id: "mobile",
    kind: "ice",
    radius: 0.65,
    pos: [-2.02, -1.42, 0.66],
    colors: ["#0c4f66", "#1d8ca8", "#56b8cf", "#a8dde8"],
    rim: "#58cee2",
    bumpScale: 0.015,
    roughness: 0.68,
    rotSpeed: -0.18,
    floatSpeed: 0.52,
    floatAmp: 0.1,
    driftAmp: 0.06,
    orbitR: 0.07,
    phase: 1.4,
    seed: 22,
    ring: false,
  },
  {
    id: "seo",
    kind: "earthlike",
    radius: 0.63,
    pos: [1.34, 1.78, -0.4],
    colors: ["#0e3d52", "#156958", "#2f9e73", "#6cb88f", "#b8d8cc"],
    rim: "#4cc99c",
    bumpScale: 0.018,
    roughness: 0.74,
    rotSpeed: 0.16,
    floatSpeed: 0.48,
    floatAmp: 0.1,
    driftAmp: 0.06,
    orbitR: 0.08,
    phase: 2.6,
    seed: 33,
    ring: false,
  },
  {
    id: "marketing",
    kind: "gas",
    radius: 0.78,
    pos: [2.28, 0.24, 0.36],
    colors: ["#7c341a", "#b8612b", "#dca067", "#f0d2b0"],
    rim: "#e8b482",
    bumpScale: 0.014,
    roughness: 0.72,
    rotSpeed: 0.14,
    floatSpeed: 0.44,
    floatAmp: 0.09,
    driftAmp: 0.055,
    orbitR: 0.07,
    phase: 3.7,
    seed: 55,
    ring: true,
  },
  {
    id: "social",
    kind: "rocky",
    radius: 0.6,
    pos: [-1.92, 1.54, -0.2],
    colors: ["#5c1f2e", "#9e3545", "#cf6470", "#ebb0b5"],
    rim: "#e07b86",
    bumpScale: 0.02,
    roughness: 0.78,
    rotSpeed: -0.16,
    floatSpeed: 0.5,
    floatAmp: 0.1,
    driftAmp: 0.06,
    orbitR: 0.075,
    phase: 4.8,
    seed: 66,
    ring: false,
  },
  {
    id: "design",
    kind: "gas",
    radius: 0.88,
    pos: [1.14, -1.82, -0.18],
    colors: ["#351f6e", "#5c3ca8", "#8f6fd4", "#cab8f0"],
    rim: "#a78be8",
    bumpScale: 0.014,
    roughness: 0.7,
    rotSpeed: -0.13,
    floatSpeed: 0.42,
    floatAmp: 0.09,
    driftAmp: 0.055,
    orbitR: 0.06,
    phase: 5.7,
    seed: 44,
    ring: false,
  },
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

        const fitRadius = 3.28;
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
        renderer.autoClear = false;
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

        // Separate background scene rendered first so original translucent blue/cyan/violet
        // orbits always stay strictly behind every planet sphere with zero color darkening.
        const orbitScene = new THREE.Scene();
        const orbitRoot = new THREE.Group();
        orbitScene.add(orbitRoot);

        const sphereGeo = new THREE.SphereGeometry(1, 42, 32);
        const atmoGeo = new THREE.SphereGeometry(1.016, 26, 20);
        const haloGeo = new THREE.SphereGeometry(1.095, 24, 18);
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

          // Realistic celestial surface with natural diffuse lighting & subtle atmosphere
          const mat = new THREE.MeshStandardMaterial({
            map,
            emissiveMap: map,
            emissive: new THREE.Color(cfg.rim),
            emissiveIntensity: isAnchor ? 0.065 : 0.04,
            bumpMap,
            bumpScale: cfg.bumpScale ?? 0.014,
            roughness: cfg.roughness ?? 0.72,
            metalness: 0.02,
            colorWrite: !isExternalAnchor,
            depthWrite: !isExternalAnchor,
          });
          materials.push(mat);

          const mesh = new THREE.Mesh(sphereGeo, mat);
          mesh.scale.setScalar(cfg.radius);
          mesh.renderOrder = 0;
          mesh.userData.planetId = cfg.id;
          group.add(mesh);
          hitMeshes.push(mesh);

          // Restrained atmospheric limb scatter
          const atmoMat = createAtmosphereMaterial(THREE, cfg.rim, isAnchor ? 0.3 : 0.24);
          materials.push(atmoMat);
          const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
          atmoMesh.scale.setScalar(cfg.radius);
          atmoMesh.renderOrder = 3;
          atmoMesh.visible = !isExternalAnchor;
          group.add(atmoMesh);

          // Whisper-soft outer edge feather
          const haloMat = createOuterHaloMaterial(THREE, cfg.rim, isAnchor ? 0.11 : 0.08);
          materials.push(haloMat);
          const haloMesh = new THREE.Mesh(haloGeo, haloMat);
          haloMesh.scale.setScalar(cfg.radius);
          haloMesh.renderOrder = 1;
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
            ringMesh.renderOrder = 2;
            ringMesh.rotation.set(1.2, 0.36, -0.2);
            group.add(ringMesh);
          }

          root.add(group);
          return { cfg, group, mesh, mat, atmoMat, haloMat, ringMesh, scale: 1, extraRot: 0 };
        });

        // Sharp sparse multi-depth stars
        const isMobile = window.innerWidth < 768;

        // Delicate tilted elliptical celestial orbits rendered behind all planets
        const orbitConfigs = isMobile
          ? [{ rx: 2.16, ry: 1.12, rotX: 0.56, rotY: 0.2, rotZ: -0.22, color: 0x6ea8ff, opacity: 0.14 }]
          : [
              { rx: 2.16, ry: 1.14, rotX: 0.54, rotY: 0.18, rotZ: -0.24, color: 0x6ea8ff, opacity: 0.15 },
              { rx: 2.86, ry: 1.54, rotX: 0.36, rotY: -0.28, rotZ: 0.32, color: 0xa78bfa, opacity: 0.11 },
              { rx: 3.16, ry: 1.72, rotX: 0.44, rotY: 0.12, rotZ: -0.1, color: 0x67e8f9, opacity: 0.075 },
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
          orbitRoot.add(pivot);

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

        const farStars = createStars(isMobile ? 24 : 52, 10, 6.8, -5.5, -2.2, 0.024, 0.42);
        const nearStars = createStars(isMobile ? 9 : 18, 7.2, 5.2, 0.6, 2.2, 0.03, 0.48);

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

        let currentPixelRatio = getPixelRatio();
        let contextLost = false;

        const renderComposite = () => {
          orbitRoot.rotation.copy(root.rotation);
          renderer.clear();
          renderer.render(orbitScene, camera);
          renderer.clearDepth();
          renderer.render(scene, camera);
        };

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
          if (motionQuery.matches) renderComposite();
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

          // Forward radial zoom-through-space depth stars (+Z drift toward camera)
          const advancePointsZ = (pts, speed, zMin, zMax) => {
            const attr = pts.geometry.attributes.position;
            const arr = attr.array;
            for (let i = 0; i < attr.count; i += 1) {
              const iz = i * 3 + 2;
              let z = arr[iz] + speed * dt;
              if (z > zMax) z = zMin;
              arr[iz] = z;
            }
            attr.needsUpdate = true;
          };

          advancePointsZ(farStars, 0.21, -5.5, -2.2);
          farStars.position.x = smoothX * 0.06;
          farStars.position.y = smoothY * 0.04;
          farStars.material.opacity = 0.38 + Math.sin(t * 0.18) * 0.03;

          advancePointsZ(nearStars, 0.36, 0.6, 2.2);
          nearStars.position.x = smoothX * 0.12;
          nearStars.position.y = -smoothY * 0.08;
          nearStars.material.opacity = 0.44 + Math.cos(t * 0.22) * 0.04;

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

          renderComposite();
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
        container.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("visibilitychange", handleVisibilityChange);
        motionQuery.addEventListener("change", handleMotionChange);

        startLoop();

        cleanupFns.push(() => {
          stopLoop();
          canvas.removeEventListener("webglcontextlost", handleContextLost, false);
          canvas.removeEventListener("webglcontextrestored", handleContextRestored, false);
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

    // Start WebGL init on the next frame after first paint so hero text renders instantly
    // without the noticeable 300ms idle-callback pop-in delay.
    const startHandle = window.requestAnimationFrame(() => {
      if (!disposed) init();
    });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(startHandle);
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
