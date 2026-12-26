// Shared procedural blue planet helpers reused across HeroPlanets3D and BluePlanetJourney
export const BLUE_PLANET_CONFIG = {
  id: "web",
  kind: "gas",
  radius: 1.06,
  pos: [-0.1, 0.04, 0.14],
  colors: ["#143ec2", "#255df0", "#4d82fb", "#8cb6ff"],
  rim: "#5f98ff",
  bumpScale: 0.005,
  roughness: 0.36,
  rotSpeed: 0.12,
  floatSpeed: 0.4,
  floatAmp: 0.09,
  driftAmp: 0.05,
  orbitR: 0.0,
  phase: 0.3,
  seed: 11,
  ring: false,
};

// Fast deterministic 2D tileable-X value noise for realistic planetary surfaces
export function makeNoise2D(seed = 1) {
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

function parseHex(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function samplePalette(palette, t) {
  const c = Math.max(0, Math.min(1, t)) * (palette.length - 1);
  const i = Math.min(palette.length - 2, Math.floor(c));
  const f = c - i;
  const a = palette[i];
  const b = palette[i + 1];
  return [
    Math.round(a[0] + (b[0] - a[0]) * f),
    Math.round(a[1] + (b[1] - a[1]) * f),
    Math.round(a[2] + (b[2] - a[2]) * f),
  ];
}

// 100% seamlessly tileable-X procedural planet surface + bump map (zero vertical seam)
export function createPlanetMaps(THREE, cfg, maxAniso) {
  const W = 256;
  const H = 128;

  const albedoCanvas = document.createElement("canvas");
  albedoCanvas.width = W;
  albedoCanvas.height = H;
  const aCtx = albedoCanvas.getContext("2d");
  const aImg = aCtx.createImageData(W, H);

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = W;
  bumpCanvas.height = H;
  const bCtx = bumpCanvas.getContext("2d");
  const bImg = bCtx.createImageData(W, H);

  const noiseA = makeNoise2D(cfg.seed);
  const noiseB = makeNoise2D(cfg.seed + 17);
  const palette = cfg.colors.map(parseHex);

  for (let y = 0; y < H; y += 1) {
    const v = y / (H - 1);
    const pole = Math.abs(v - 0.5) * 2;
    const latBand = Math.sin(v * Math.PI * (cfg.kind === "gas" ? 7 : 3));

    for (let x = 0; x < W; x += 1) {
      const u = x / W;
      const warpX = (noiseB(u, v, 4, 2) - 0.5) * (cfg.kind === "gas" ? 0.22 : 0.14);
      const warpY = (noiseB(u + 0.5, v, 4, 3) - 0.5) * 0.12;
      const n1 = noiseA(
        u + warpX,
        Math.max(0, Math.min(1, v + warpY)),
        cfg.kind === "gas" ? 4 : 6,
        cfg.kind === "gas" ? 6 : 4,
      );
      const n2 = noiseB(u, v, 10, 6);

      let elev;
      if (cfg.kind === "gas") {
        elev = n1 * 0.62 + n2 * 0.22 + (latBand * 0.5 + 0.5) * 0.16;
      } else if (cfg.kind === "earthlike") {
        elev = n1 * 0.72 + n2 * 0.28;
        elev = elev * 0.92 + (1 - pole * pole) * 0.08;
      } else {
        elev = n1 * 0.66 + n2 * 0.24 + (1 - Math.abs(v - 0.5) * 1.4) * 0.1;
      }

      elev = elev * (1 - pole * pole * 0.16) + pole * pole * 0.08;

      const rgb = samplePalette(palette, elev);
      const idx = (y * W + x) * 4;
      aImg.data[idx + 0] = rgb[0];
      aImg.data[idx + 1] = rgb[1];
      aImg.data[idx + 2] = rgb[2];
      aImg.data[idx + 3] = 255;

      const bv = Math.round(96 + elev * 72);
      bImg.data[idx + 0] = bv;
      bImg.data[idx + 1] = bv;
      bImg.data[idx + 2] = bv;
      bImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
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

export function createAtmosphereMaterial(THREE, colorHex, intensity = 0.22) {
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

export function createOuterHaloMaterial(THREE, colorHex, intensity = 0.08) {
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
