import { useEffect, useRef, useState } from "react";

// Fast deterministic 2D tileable-X value noise for realistic planetary surfaces
function makeNoise2D(seed = 1) {
  const SIZE = 64;
  const grid = new Float32Array(SIZE * SIZE);
  let s = seed * 1664525 + 1013904223;
  for (let i = 0; i < grid.length; i += 1) {
    s = (s * 1664525 + 1013904223) >>> 0;
    grid[i] = (s & 0xffff) / 0xffff;
  }

  const sample = (x, y) => {
    const xi = ((Math.floor(x) % SIZE) + SIZE) % SIZE;
    const yi = Math.max(0, Math.min(SIZE - 1, Math.floor(y)));
    const x1 = (xi + 1) % SIZE;
    const y1 = Math.min(SIZE - 1, yi + 1);
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const a = grid[yi * SIZE + xi];
    const b = grid[yi * SIZE + x1];
    const c = grid[y1 * SIZE + xi];
    const d = grid[y1 * SIZE + x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };

  return (u, v, freqX = 8, freqY = 4) => {
    let val = 0;
    let amp = 0.5;
    let fx = freqX;
    let fy = freqY;
    for (let o = 0; o < 4; o += 1) {
      val += sample(u * fx, v * fy) * amp;
      fx *= 2;
      fy *= 2;
      amp *= 0.5;
    }
    return val;
  };
}

// Fast, smooth painterly planet texture — zero slow Canvas2D blur() stalls
function createPlanetMaps(THREE, cfg, maxAniso) {
  const W = 512;
  const H = 256;

  const albedoCanvas = document.createElement("canvas");
  albedoCanvas.width = W;
  albedoCanvas.height = H;
  const aCtx = albedoCanvas.getContext("2d");

  const grad = aCtx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, cfg.colors[2]);
  grad.addColorStop(0.35, cfg.colors[1]);
  grad.addColorStop(0.72, cfg.colors[2]);
  grad.addColorStop(1, cfg.colors[0]);
  aCtx.fillStyle = grad;
  aCtx.fillRect(0, 0, W, H);

  let s = cfg.seed * 1973;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  // Soft gradient-feathered atmospheric bands (instant paint, zero blur filter)
  for (let i = 0; i < 10; i += 1) {
    const y = rand() * H;
    const h = 22 + rand() * 38;
    const bandGrad = aCtx.createLinearGradient(0, y - h * 0.5, 0, y + h * 0.5);
    bandGrad.addColorStop(0, "rgba(255,255,255,0)");
    bandGrad.addColorStop(0.5, cfg.colors[i % 2 === 0 ? 3 : 1]);
    bandGrad.addColorStop(1, "rgba(255,255,255,0)");
    aCtx.globalAlpha = 0.14 + rand() * 0.12;
    aCtx.fillStyle = bandGrad;
    aCtx.fillRect(0, y - h * 0.5, W, h);
  }

  // Soft feathered radial cloud/swirl highlights
  for (let i = 0; i < 16; i += 1) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 34 + rand() * 58;
    const pGrad = aCtx.createRadialGradient(x, y, 0, x, y, r);
    pGrad.addColorStop(0, cfg.colors[i % 3 === 0 ? 3 : 2]);
    pGrad.addColorStop(1, "rgba(255,255,255,0)");
    aCtx.globalAlpha = 0.14 + rand() * 0.1;
    aCtx.fillStyle = pGrad;
    aCtx.save();
    aCtx.translate(x, y);
    aCtx.scale(1.8, 0.52);
    aCtx.translate(-x, -y);
    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();
    aCtx.restore();
  }
  aCtx.globalAlpha = 1;

  // Lightweight 256x128 smooth bump map (4x faster initial generation)
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = 256;
  bumpCanvas.height = 128;
  const bCtx = bumpCanvas.getContext("2d");
  const noise = makeNoise2D(cfg.seed);
  const bImg = bCtx.createImageData(256, 128);
  for (let y = 0; y < 128; y += 1) {
    for (let x = 0; x < 256; x += 1) {
      const v = Math.round(108 + noise(x / 256, y / 128, 6, 4) * 40);
      const idx = (y * 256 + x) * 4;
      bImg.data[idx + 0] = v;
      bImg.data[idx + 1] = v;
      bImg.data[idx + 2] = v;
      bImg.data[idx + 3] = 255;
    }
  }
  bCtx.putImageData(bImg, 0, 0);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = maxAniso;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAniso;
  bumpMap.minFilter = THREE.LinearMipmapLinearFilter;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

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

// Very subtle, natural thin atmospheric rim glow (zero soap-bubble ring!)
function createAtmosphereMaterial(THREE, colorHex, intensity = 0.22) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: intensity },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float rim = 1.0 - max(0.0, dot(vNormal, vViewDir));
        float glow = pow(rim, 4.8) * uIntensity;
        gl_FragColor = vec4(uColor, glow);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

// Whisper-soft outer edge feather (almost invisible — prevents harsh cutoff)
function createOuterHaloMaterial(THREE, colorHex, intensity = 0.08) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: intensity },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float edge = clamp(0.62 - dot(vNormal, vViewDir), 0.0, 1.0);
        float aura = pow(edge, 4.2) * uIntensity;
        gl_FragColor = vec4(uColor, aura);
      }
    `,
    side: THREE.BackSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

// Six natural, matte planets representing Eneblur's complete digital services
const PLANET_CONFIGS = [
  {
    id: "web",
    kind: "gas",
    radius: 0.92,
    pos: [-0.14, 0.08, 0.14],
    colors: ["#143ec2", "#255df0", "#4d82fb", "#8cb6ff"],
    rim: "#5f98ff",
    bumpScale: 0.01,
    roughness: 0.88,
    rotSpeed: 0.12,
    floatSpeed: 0.4,
    floatAmp: 0.09,
    driftAmp: 0.05,
    orbitR: 0.0,
    phase: 0.3,
    seed: 11,
    ring: false,
  },
  {
    id: "mobile",
    kind: "ice",
    radius: 0.46,
    pos: [-1.52, -1.08, 0.84],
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
    radius: 0.44,
    pos: [0.92, 1.48, -0.45],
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
    radius: 0.58,
    pos: [1.68, 0.24, 0.52],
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
    radius: 0.42,
    pos: [-1.42, 1.18, -0.18],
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
    radius: 0.66,
    pos: [0.68, -1.32, -0.16],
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

function HeroPlanets3D({ hoveredPlanet, onHoverChange }) {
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

        const fitRadius = 2.7;
        let baseCameraZ = 8.6;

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

        // Natural matte planetary lighting (no harsh plastic specular hotspot)
        scene.add(new THREE.AmbientLight(0x6b7fa8, 0.52));

        const keyLight = new THREE.DirectionalLight(0xfff6ea, 2.05);
        keyLight.position.set(-4.5, 3.4, 5.2);
        scene.add(keyLight);

        const rimCyan = new THREE.DirectionalLight(0x7ec8e8, 0.45);
        rimCyan.position.set(5, 2.2, -3.2);
        scene.add(rimCyan);

        const rimViolet = new THREE.DirectionalLight(0xa382d6, 0.35);
        rimViolet.position.set(2, -4.5, -2.8);
        scene.add(rimViolet);

        const geometries = [];
        const materials = [];
        const textures = [];

        const root = new THREE.Group();
        scene.add(root);

        const sphereGeo = new THREE.SphereGeometry(1, 36, 28);
        const atmoGeo = new THREE.SphereGeometry(1.015, 28, 22);
        const haloGeo = new THREE.SphereGeometry(1.09, 28, 22);
        geometries.push(sphereGeo, atmoGeo, haloGeo);

        const hitMeshes = [];
        const planets = PLANET_CONFIGS.map((cfg) => {
          const group = new THREE.Group();
          group.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);

          const { map, bumpMap } = createPlanetMaps(THREE, cfg, maxAniso);
          textures.push(map, bumpMap);

          // Matte natural planetary surface — no glossy plastic clearcoat!
          const mat = new THREE.MeshStandardMaterial({
            map,
            emissiveMap: map,
            emissive: new THREE.Color(cfg.rim),
            emissiveIntensity: 0.06,
            bumpMap,
            bumpScale: cfg.bumpScale,
            roughness: 0.88,
            metalness: 0.0,
          });
          materials.push(mat);

          const mesh = new THREE.Mesh(sphereGeo, mat);
          mesh.scale.setScalar(cfg.radius);
          mesh.userData.planetId = cfg.id;
          group.add(mesh);
          hitMeshes.push(mesh);

          // Very subtle atmospheric limb scatter
          const atmoMat = createAtmosphereMaterial(THREE, cfg.rim, 0.22);
          materials.push(atmoMat);
          const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
          atmoMesh.scale.setScalar(cfg.radius);
          group.add(atmoMesh);

          // Whisper-soft outer edge feather
          const haloMat = createOuterHaloMaterial(THREE, cfg.rim, 0.08);
          materials.push(haloMat);
          const haloMesh = new THREE.Mesh(haloGeo, haloMat);
          haloMesh.scale.setScalar(cfg.radius);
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
          return { cfg, group, mesh, atmoMat, haloMat, ringMesh, scale: 1 };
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

        const isMobile = window.innerWidth < 768;
        const farStars = createStars(isMobile ? 32 : 68, 10, 6.8, -5.5, -2.2, 0.025, 0.46);
        const nearStars = createStars(isMobile ? 12 : 24, 7.2, 5.2, 0.6, 2.2, 0.032, 0.54);

        const raycaster = new THREE.Raycaster();
        const pointerNdc = new THREE.Vector2(99, 99);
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

          raycaster.setFromCamera(pointerNdc, camera);
          const hits = raycaster.intersectObjects(hitMeshes, false);
          const nextId = hits.length > 0 ? hits[0].object.userData.planetId : null;
          if (nextId !== hoveredId) {
            hoveredId = nextId;
            onHoverChange?.(nextId);
          }
        };

        const handlePointerLeave = () => {
          pointerNdc.set(99, 99);
          pointerX = 0;
          pointerY = 0;
          if (hoveredId !== null) {
            hoveredId = null;
            onHoverChange?.(null);
          }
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

          camera.position.x = smoothX * 0.34;
          camera.position.y = 0.08 - smoothY * 0.22;
          camera.position.z = baseCameraZ + (1 - eased) * 0.7;
          camera.lookAt(0.08, 0.0, 0);

          root.rotation.y = smoothX * 0.09;
          root.rotation.x = -smoothY * 0.05;

          const activeHover = hoveredId || externalHoverRef.current;

          planets.forEach((p, idx) => {
            const { cfg, group, mesh, atmoMat, haloMat, ringMesh } = p;
            const orbitX = Math.cos(t * cfg.floatSpeed * 0.55 + cfg.phase) * cfg.orbitR;
            const orbitZ = Math.sin(t * cfg.floatSpeed * 0.55 + cfg.phase) * cfg.orbitR * 0.6;

            group.position.x =
              cfg.pos[0] + orbitX + Math.cos(t * cfg.floatSpeed * 0.6 + cfg.phase) * cfg.driftAmp;
            group.position.y =
              cfg.pos[1] + Math.sin(t * cfg.floatSpeed + cfg.phase) * cfg.floatAmp;
            group.position.z = cfg.pos[2] + orbitZ;

            mesh.rotation.y = t * cfg.rotSpeed;
            mesh.rotation.x = Math.sin(t * 0.14 + idx) * 0.06;

            if (ringMesh) {
              ringMesh.rotation.z = -0.2 + Math.sin(t * 0.2) * 0.06;
            }

            const isHighlighted = activeHover === cfg.id;
            const targetScale = (0.82 + eased * 0.18) * (isHighlighted ? 1.08 : 1);
            p.scale += (targetScale - p.scale) * damp;
            group.scale.setScalar(p.scale);

            atmoMat.uniforms.uIntensity.value +=
              ((isHighlighted ? 0.38 : 0.22) - atmoMat.uniforms.uIntensity.value) * damp;
            haloMat.uniforms.uIntensity.value +=
              ((isHighlighted ? 0.16 : 0.08) - haloMat.uniforms.uIntensity.value) * damp;
          });

          const attr = lineGeo.attributes.position;
          PAIR_INDICES.forEach(([a, b], i) => {
            const pa = planets[a].group.position;
            const pb = planets[b].group.position;
            attr.setXYZ(i * 2 + 0, pa.x, pa.y, pa.z);
            attr.setXYZ(i * 2 + 1, pb.x, pb.y, pb.z);
          });
          attr.needsUpdate = true;

          lineMat.opacity = 0.14 + Math.sin(t * 0.65) * 0.06;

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
        document.addEventListener("visibilitychange", handleVisibilityChange);
        motionQuery.addEventListener("change", handleMotionChange);

        startLoop();

        cleanupFns.push(() => {
          stopLoop();
          container.removeEventListener("pointermove", handlePointerMove);
          container.removeEventListener("pointerleave", handlePointerLeave);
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

    init();

    return () => {
      disposed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      cleanupFns.forEach((fn) => fn());
      cleanupFns = [];
    };
  }, [onHoverChange]);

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
