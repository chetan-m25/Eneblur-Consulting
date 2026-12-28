import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import {
    BLUE_PLANET_CONFIG,
    createAtmosphereMaterial,
    createOuterHaloMaterial,
    createPlanetMaps,
} from "./bluePlanetShared";

gsap.registerPlugin(ScrollTrigger);

const BASE_SIZE = 320;

function smootherstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/**
 * Single shared 3D blue planet rendered in a compact GPU-composited box.
 * - Top of page: rests in Hero center with normal idle glow.
 * - On scroll: activates full Hero hover glow, rotates smoothly with scroll progress,
 *   and glides along a gentle arc to the exact center of Agency Intro's left visual.
 * - On arrival: stops traveling & stops auto-rotation; responds to hover cleanly.
 */
function BluePlanetJourney({ heroHoverRef }) {
  const boxRef = useRef(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return undefined;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return undefined;

    let disposed = false;
    let rafId = null;
    let renderer = null;
    let cleanupFns = [];

    const init = async () => {
      try {
        const THREE = await import("three");
        if (disposed || !boxRef.current) return;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 20);
        camera.position.set(0, 0, 4.4);

        const getPixelRatio = () =>
          Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.25 : 1.5);

        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(getPixelRatio());
        renderer.setSize(BASE_SIZE, BASE_SIZE, false);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;

        const canvas = renderer.domElement;
        canvas.style.cssText = "display:block;width:100%;height:100%;";
        canvas.setAttribute("aria-hidden", "true");
        box.appendChild(canvas);

        const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);

        // Exact same directional lighting & shading as HeroPlanets3D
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

        const { map, bumpMap } = createPlanetMaps(THREE, BLUE_PLANET_CONFIG, maxAniso);

        const sphereGeo = new THREE.SphereGeometry(1, 36, 28);
        const atmoGeo = new THREE.SphereGeometry(1.015, 24, 18);
        const haloGeo = new THREE.SphereGeometry(1.09, 24, 18);

        const mat = new THREE.MeshStandardMaterial({
          map,
          emissiveMap: map,
          emissive: new THREE.Color(BLUE_PLANET_CONFIG.rim),
          emissiveIntensity: 0.065,
          bumpMap,
          bumpScale: BLUE_PLANET_CONFIG.bumpScale ?? 0.012,
          roughness: BLUE_PLANET_CONFIG.roughness,
          metalness: 0.02,
        });

        const group = new THREE.Group();
        const mesh = new THREE.Mesh(sphereGeo, mat);
        group.add(mesh);

        const atmoMat = createAtmosphereMaterial(THREE, BLUE_PLANET_CONFIG.rim, 0.3);
        group.add(new THREE.Mesh(atmoGeo, atmoMat));

        const haloMat = createOuterHaloMaterial(THREE, BLUE_PLANET_CONFIG.rim, 0.11);
        group.add(new THREE.Mesh(haloGeo, haloMat));

        scene.add(group);

        // Cached anchor coordinates measured relative to each actual container
        const metrics = {
          heroCx: 0,
          heroCy: 0,
          heroSize: 210,
          introCx: 0,
          introCy: 0,
          introSize: 210,
          journeyStart: 0,
          journeyEnd: 700,
          hideAfter: 1500,
        };

        const measure = () => {
          const heroStage = document.querySelector(".hero-pl__stage");
          const introVisual = document.querySelector(".agency-intro__visual");
          const introSection = document.querySelector(".agency-intro");
          if (!heroStage || !introVisual || !introSection) return;

          const sy = window.scrollY;
          const sx = window.scrollX;
          const hRect = heroStage.getBoundingClientRect();
          const iRect = introVisual.getBoundingClientRect();
          const sRect = introSection.getBoundingClientRect();

          const isMobile = window.innerWidth < 768;
          metrics.heroCx = hRect.left + sx + hRect.width * (isMobile ? 0.49 : 0.478);
          metrics.heroCy = hRect.top + sy + hRect.height * 0.5;
          metrics.heroSize = Math.min(hRect.width, hRect.height) * (isMobile ? 0.4 : 0.375);

          // Exact visual centre of Agency Intro's left-side planetary container
          // (subtract any active CSS entrance translate so it never snaps after reveal)
          const iTransform = window.getComputedStyle(introVisual).transform;
          const iOffset =
            iTransform && iTransform !== "none" ? new DOMMatrix(iTransform) : null;
          const iTx = iOffset ? iOffset.m41 : 0;
          const iTy = iOffset ? iOffset.m42 : 0;
          metrics.introCx = iRect.left - iTx + sx + iRect.width * 0.5;
          metrics.introCy = iRect.top - iTy + sy + iRect.height * 0.5;
          metrics.introSize = iRect.width * 0.44;

          // Long, gradual scroll distance — begins on first downward scroll,
          // finishes cleanly as Agency Intro's left visual centers in viewport.
          metrics.journeyStart = Math.max(0, hRect.top + sy);
          const settleAtCenter =
            iRect.top + sy + iRect.height * 0.5 - window.innerHeight * 0.48;
          metrics.journeyEnd = Math.max(metrics.journeyStart + 420, settleAtCenter - 70);
          metrics.hideAfter = sRect.bottom + sy + 120;
        };

        measure();
        const lateMeasureTimer = window.setTimeout(measure, 450);

        // Hover tracking directly on Agency Intro's settled planet zone
        let isIntroHovered = false;
        const introVisualEl = document.querySelector(".agency-intro__visual");
        const handleIntroPointerMove = (event) => {
          if (event.pointerType !== "mouse" || !introVisualEl) return;
          const rect = introVisualEl.getBoundingClientRect();
          const dx = event.clientX - (rect.left + rect.width * 0.5);
          const dy = event.clientY - (rect.top + rect.height * 0.5);
          const dist = Math.hypot(dx, dy);
          isIntroHovered = dist <= rect.width * 0.24;
          introVisualEl.style.cursor = isIntroHovered ? "pointer" : "";
        };
        const handleIntroPointerLeave = () => {
          isIntroHovered = false;
          if (introVisualEl) introVisualEl.style.cursor = "";
        };

        introVisualEl?.addEventListener("pointermove", handleIntroPointerMove);
        introVisualEl?.addEventListener("pointerleave", handleIntroPointerLeave);

        let isTabVisible = !document.hidden;
        let smoothP = 0;
        let smoothScale = 1;
        let spinAngle = 0.5 * 0.06;
        let floatPhase = 0.5 * 0.45;
        let elapsed = 0.5;
        let lastTime = performance.now();

        const updatePositionAndRender = (dt) => {
          const sy = window.scrollY;

          if (sy > metrics.hideAfter) {
            box.style.visibility = "hidden";
            return;
          }
          box.style.visibility = "visible";

          const rawP =
            (sy - metrics.journeyStart) /
            Math.max(1, metrics.journeyEnd - metrics.journeyStart);
          const targetP = smootherstep(0, 1, rawP);

          // Responsive, zero-lag scroll interpolation (reversible both ways)
          const pDamp = 1 - Math.exp(-15 * dt);
          smoothP += (targetP - smoothP) * pDamp;
          const p = Math.abs(smoothP - targetP) < 0.0005 ? targetP : smoothP;

          // Smooth continuous blend near arrival (zero abrupt threshold jumps)
          const arrivedMix = smootherstep(0.84, 1, p);
          const isArrived = p >= 0.992;

          // Fade out gently as Agency Intro exits toward Services
          const exitFade =
            sy > metrics.journeyEnd + 100
              ? 1 - smootherstep(metrics.hideAfter - 280, metrics.hideAfter, sy)
              : 1;

          // Graceful curved arc from Hero right to Agency Intro left
          const isMobile = window.innerWidth < 768;
          const arcX = Math.sin(p * Math.PI) * (isMobile ? 0 : -44);
          const docX = metrics.heroCx + (metrics.introCx - metrics.heroCx) * p + arcX;
          const docY = metrics.heroCy + (metrics.introCy - metrics.heroCy) * p;
          const vpX = docX - window.scrollX;
          const vpY = docY - sy;

          const isHoveredInHero = heroHoverRef?.current === "web" && p < 0.15;
          const isHoveredHere = isArrived && isIntroHovered;
          const isHoverActive = isHoveredInHero || isHoveredHere;

          const baseSize = metrics.heroSize + (metrics.introSize - metrics.heroSize) * p;
          const damp = 1 - Math.exp(-5.4 * dt);
          const targetHoverScale = isHoverActive ? 1.09 : 1;
          smoothScale += (targetHoverScale - smoothScale) * damp;

          const cssScale = (baseSize * smoothScale) / BASE_SIZE;
          box.style.transform = `translate3d(${(vpX - BASE_SIZE / 2).toFixed(1)}px, ${(vpY - BASE_SIZE / 2).toFixed(1)}px, 0) scale(${cssScale.toFixed(4)})`;
          box.style.opacity = exitFade.toFixed(3);

          // Integrate spin & float continuously so there is never a phase/angle jump on arrival or reverse scroll
          const spinRate = 0.06 + (0.14 - 0.06) * arrivedMix + (isHoverActive ? 0.95 : 0);
          spinAngle += dt * spinRate;
          mesh.rotation.y = spinAngle + p * Math.PI * 0.9;
          mesh.rotation.x = Math.sin(elapsed * 0.4) * 0.05 + Math.sin(p * Math.PI) * 0.16;

          const floatSpeed = 0.45 + (0.72 - 0.45) * arrivedMix;
          const floatAmp = 0.02 + (0.055 - 0.02) * arrivedMix;
          floatPhase += dt * floatSpeed;
          group.position.y = Math.sin(floatPhase) * floatAmp;

          // Living illumination blended smoothly across idle → travel → arrived
          const travelMix = smootherstep(0, 0.06, p) * (1 - arrivedMix);
          const breath = Math.sin(elapsed * 0.85);
          let targetEmissive =
            0.08 * (1 - arrivedMix) + (0.14 + breath * 0.03) * arrivedMix;
          let targetAtmo =
            0.3 * (1 - arrivedMix) + (0.4 + breath * 0.06) * arrivedMix;
          let targetHalo =
            0.11 * (1 - arrivedMix) + (0.17 + breath * 0.03) * arrivedMix;

          if (travelMix > 0) {
            targetEmissive = targetEmissive * (1 - travelMix) + 0.24 * travelMix;
            targetAtmo = targetAtmo * (1 - travelMix) + 0.56 * travelMix;
            targetHalo = targetHalo * (1 - travelMix) + 0.24 * travelMix;
          }

          if (isHoverActive) {
            targetEmissive = 0.26;
            targetAtmo = 0.58;
            targetHalo = 0.26;
          }

          mat.emissiveIntensity += (targetEmissive - mat.emissiveIntensity) * damp;
          atmoMat.uniforms.uIntensity.value +=
            (targetAtmo - atmoMat.uniforms.uIntensity.value) * damp;
          haloMat.uniforms.uIntensity.value +=
            (targetHalo - haloMat.uniforms.uIntensity.value) * damp;

          renderer.render(scene, camera);
        };

        const tick = (now) => {
          if (disposed || !isTabVisible) {
            rafId = null;
            return;
          }
          if (window.scrollY > metrics.hideAfter) {
            box.style.visibility = "hidden";
            rafId = null;
            return;
          }
          const dt = Math.min(Math.max((now - lastTime) * 0.001, 0), 0.05);
          lastTime = now;
          elapsed += dt;
          updatePositionAndRender(dt);
          rafId = window.requestAnimationFrame(tick);
        };

        const startLoop = () => {
          if (rafId !== null || disposed || !isTabVisible) return;
          if (window.scrollY > metrics.hideAfter) return;
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(tick);
        };

        const stopLoop = () => {
          if (rafId !== null) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
          }
        };

        let currentPixelRatio = getPixelRatio();
        let measureRaf = null;
        let contextLost = false;

        const handleResize = () => {
          if (measureRaf !== null) return;
          measureRaf = window.requestAnimationFrame(() => {
            measureRaf = null;
            if (disposed || contextLost) return;
            const nextPr = getPixelRatio();
            if (nextPr !== currentPixelRatio) {
              currentPixelRatio = nextPr;
              renderer?.setPixelRatio(nextPr);
            }
            measure();
            startLoop();
          });
        };

        const handleContextLost = (event) => {
          event.preventDefault();
          contextLost = true;
          stopLoop();
        };

        const handleContextRestored = () => {
          contextLost = false;
          startLoop();
        };

        const handleScrollWake = () => {
          if (!contextLost && window.scrollY <= metrics.hideAfter && rafId === null) {
            startLoop();
          }
        };

        const handleVisibility = () => {
          isTabVisible = !document.hidden;
          if (isTabVisible && !contextLost) startLoop();
          else stopLoop();
        };

        canvas.addEventListener("webglcontextlost", handleContextLost, false);
        canvas.addEventListener("webglcontextrestored", handleContextRestored, false);
        window.addEventListener("scroll", handleScrollWake, { passive: true });
        window.addEventListener("resize", handleResize, { passive: true });
        window.addEventListener("load", handleResize, { once: true });
        ScrollTrigger.addEventListener("refresh", handleResize);
        document.addEventListener("visibilitychange", handleVisibility);

        updatePositionAndRender(0.016);
        startLoop();

        cleanupFns.push(() => {
          window.clearTimeout(lateMeasureTimer);
          if (measureRaf !== null) window.cancelAnimationFrame(measureRaf);
          stopLoop();
          introVisualEl?.removeEventListener("pointermove", handleIntroPointerMove);
          introVisualEl?.removeEventListener("pointerleave", handleIntroPointerLeave);
          if (introVisualEl) introVisualEl.style.cursor = "";
          canvas.removeEventListener("webglcontextlost", handleContextLost, false);
          canvas.removeEventListener("webglcontextrestored", handleContextRestored, false);
          window.removeEventListener("scroll", handleScrollWake);
          window.removeEventListener("resize", handleResize);
          window.removeEventListener("load", handleResize);
          ScrollTrigger.removeEventListener("refresh", handleResize);
          document.removeEventListener("visibilitychange", handleVisibility);
          sphereGeo.dispose();
          atmoGeo.dispose();
          haloGeo.dispose();
          mat.dispose();
          atmoMat.dispose();
          haloMat.dispose();
          map.dispose();
          bumpMap.dispose();
          renderer?.dispose();
          if (canvas.parentNode === box) {
            box.removeChild(canvas);
          }
        });
      } catch {
        if (box) box.style.visibility = "hidden";
      }
    };

    // Start on the next frame after first paint in lockstep with HeroPlanets3D
    const startHandle = window.requestAnimationFrame(() => {
      if (!disposed) init();
    });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(startHandle);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      cleanupFns.forEach((fn) => fn());
      cleanupFns = [];
    };
  }, [heroHoverRef]);

  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 4,
        width: `${BASE_SIZE}px`,
        height: `${BASE_SIZE}px`,
        pointerEvents: "none",
        willChange: "transform, opacity",
        transformOrigin: "center center",
      }}
    />
  );
}

export default BluePlanetJourney;
