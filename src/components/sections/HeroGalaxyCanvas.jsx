import { useEffect, useRef } from "react";

const STAR_COLORS = [
  "240, 246, 255", // cool white
  "186, 230, 253", // ice blue
  "221, 214, 254", // soft violet
  "165, 243, 252", // subtle cyan
];

const METEOR_COLORS = [
  { trail: "53, 201, 220", head: "232, 253, 255" }, // cyan
  { trail: "96, 165, 250", head: "230, 244, 255" }, // electric blue
  { trail: "168, 85, 247", head: "245, 236, 255" }, // violet
];

function resetStar(star, randomZ = false) {
  if (randomZ) {
    // Even initial distribution across the entire hero viewport
    star.x = (Math.random() - 0.5) * 1.7;
    star.y = (Math.random() - 0.5) * 1.7;
  } else {
    // Recycled stars always re-enter smoothly inside the inner core (never at an edge)
    const angle = Math.random() * Math.PI * 2;
    const dist = 0.08 + Math.random() * 0.54;
    star.x = Math.cos(angle) * dist;
    star.y = Math.sin(angle) * dist;
  }
  star.z = randomZ ? 0.2 + Math.random() * 0.8 : 1.0;
  // Gentle, cinematic cruise speed (~18% slower, never warp/hyperspace)
  star.speed = 0.053 + Math.random() * 0.07;
  star.baseRadius = 0.65 + Math.random() * 1.15;
  star.baseAlpha = 0.34 + Math.random() * 0.5;
  star.color = STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)];
  star.twinkles = Math.random() < 0.22;
  star.twinkleSpeed = 0.9 + Math.random() * 1.2;
  star.twinklePhase = Math.random() * Math.PI * 2;
  return star;
}

function createStar(randomZ = true) {
  return resetStar({}, randomZ);
}

function createStars(isMobile, isTablet) {
  // ~30% more stars than previous pass for richer deep-space depth
  const count = isMobile ? 36 : isTablet ? 58 : 84;
  const stars = [];
  for (let i = 0; i < count; i += 1) {
    stars.push(createStar(true));
  }
  return stars;
}

function spawnMeteor(width, height) {
  const palette = METEOR_COLORS[Math.floor(Math.random() * METEOR_COLORS.length)];
  const mode = Math.random();
  let angleDeg;
  let startX;

  if (mode < 0.4) {
    // Upper-left -> lower-right
    angleDeg = 35 + Math.random() * 27;
    startX = width * (0.04 + Math.random() * 0.52);
  } else if (mode < 0.8) {
    // Upper-right -> lower-left
    angleDeg = 118 + Math.random() * 27;
    startX = width * (0.44 + Math.random() * 0.52);
  } else {
    // Slightly steeper downward diagonal
    angleDeg = 68 + Math.random() * 44;
    startX = width * (0.14 + Math.random() * 0.72);
  }

  const rad = (angleDeg * Math.PI) / 180;
  const startY = height * (-0.03 + Math.random() * 0.24);
  const speed = (Math.min(width, 1280) * 0.16 + 105) * (0.88 + Math.random() * 0.24);

  return {
    x: startX,
    y: startY,
    vx: Math.cos(rad) * speed,
    vy: Math.sin(rad) * speed,
    length: 125 + Math.random() * 80,
    age: 0,
    duration: 1.55 + Math.random() * 0.65,
    width: 1.2 + Math.random() * 0.5,
    palette,
  };
}

/**
 * Lightweight 2D Canvas forward-travelling radial starfield & shooting stars for the Hero background.
 * - Stars gently approach from a distant vanishing point and expand radially outward.
 * - Zero WebGL overhead (does not compete with Three.js planet canvases).
 * - Pauses automatically when scrolled out of view or when the tab is hidden.
 * - Respects prefers-reduced-motion with a single static star frame.
 */
function HeroGalaxyCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return undefined;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return undefined;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 1;
    let height = 1;
    let dpr = 1;
    let cx = 0.5;
    let cy = 0.5;
    let stars = [];
    let meteor = null;
    let isMobile = window.innerWidth < 768;
    let isTablet = window.innerWidth >= 768 && window.innerWidth < 1024;
    let nextMeteorIn = isMobile ? 3.5 + Math.random() * 2.5 : 2.2 + Math.random() * 2.4;

    let rafId = null;
    let lastTime = performance.now();
    let elapsed = 0;
    let inView = true;
    let tabVisible = !document.hidden;
    let resizeRaf = null;

    const projectStar = (s) => {
      const invZ = 1 / Math.max(0.14, s.z);
      const halfW = width * 0.5;
      const halfH = height * 0.5;
      return {
        sx: cx + s.x * invZ * halfW,
        sy: cy + s.y * invZ * halfH,
        depth: Math.max(0, Math.min(1, 1 - s.z)),
      };
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        const { sx, sy, depth } = projectStar(s);
        if (sx < -6 || sx > width + 6 || sy < -6 || sy > height + 6) continue;
        const radius = s.baseRadius * (0.45 + depth * 1.15);
        const alpha = s.baseAlpha * (0.28 + depth * 0.72);
        ctx.fillStyle = `rgba(${s.color}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const nextW = Math.max(1, Math.ceil(rect.width));
      const nextH = Math.max(1, Math.ceil(rect.height));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const nextMobile = window.innerWidth < 768;
      const nextTablet = window.innerWidth >= 768 && window.innerWidth < 1024;

      if (
        nextW === width &&
        nextH === height &&
        nextDpr === dpr &&
        stars.length > 0
      ) {
        return;
      }

      const breakpointChanged = nextMobile !== isMobile || nextTablet !== isTablet;

      width = nextW;
      height = nextH;
      dpr = nextDpr;
      isMobile = nextMobile;
      isTablet = nextTablet;

      // Subtle distant vanishing point centered in the hero depth field
      cx = width * 0.5;
      cy = height * 0.48;

      canvas.width = Math.ceil(width * dpr);
      canvas.height = Math.ceil(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (stars.length === 0 || breakpointChanged) {
        stars = createStars(isMobile, isTablet);
      }
      meteor = null;

      if (motionQuery.matches) {
        drawStatic();
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const tick = (now) => {
      if (motionQuery.matches || !inView || !tabVisible) {
        rafId = null;
        return;
      }

      const dt = Math.min(Math.max((now - lastTime) * 0.001, 0), 0.05);
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      // Subtle radial zoom-through-space starfield with even viewport frustum distribution
      const halfW = Math.max(1, width * 0.5);
      const halfH = Math.max(1, height * 0.5);
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        s.z -= s.speed * dt;

        if (s.z <= 0.14) {
          resetStar(s, false);
          continue;
        }

        const { sx, sy, depth } = projectStar(s);
        const edgeDist = Math.max(Math.abs(sx - cx) / halfW, Math.abs(sy - cy) / halfH);
        if (edgeDist >= 1.02) {
          resetStar(s, false);
          continue;
        }

        // Smooth fade-in from vanishing point and soft dissolve before any viewport edge
        const fadeIn = Math.min(1, (1 - s.z) / 0.28);
        const edgeFade = edgeDist > 0.86 ? Math.max(0, (1.02 - edgeDist) / 0.16) : 1;
        const twinkle = s.twinkles
          ? 0.66 + 0.34 * Math.sin(elapsed * s.twinkleSpeed + s.twinklePhase)
          : 1;
        const radius = s.baseRadius * (0.42 + depth * 1.38);
        const alpha = s.baseAlpha * fadeIn * edgeFade * (0.3 + depth * 0.7) * twinkle;
        if (alpha <= 0.004) continue;

        ctx.fillStyle = `rgba(${s.color}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Occasional shooting star travelling strictly from upper screen downward
      if (!meteor) {
        nextMeteorIn -= dt;
        if (nextMeteorIn <= 0) {
          meteor = spawnMeteor(width, height);
        }
      } else {
        meteor.age += dt;
        meteor.x += meteor.vx * dt;
        meteor.y += meteor.vy * dt;

        const progress = meteor.age / meteor.duration;
        if (progress >= 1) {
          meteor = null;
          nextMeteorIn = isMobile
            ? 5.8 + Math.random() * 4.8
            : 3.8 + Math.random() * 4.0;
        } else {
          const env =
            progress < 0.18
              ? progress / 0.18
              : progress > 0.64
                ? (1 - progress) / 0.36
                : 1;
          const fade = Math.max(0, Math.min(1, env)) * 0.86;

          const speed = Math.hypot(meteor.vx, meteor.vy) || 1;
          const dirX = meteor.vx / speed;
          const dirY = meteor.vy / speed;
          const hx = meteor.x;
          const hy = meteor.y;
          const tx = hx - dirX * meteor.length;
          const ty = hy - dirY * meteor.length;

          const grad = ctx.createLinearGradient(tx, ty, hx, hy);
          grad.addColorStop(0, `rgba(${meteor.palette.trail}, 0)`);
          grad.addColorStop(0.45, `rgba(${meteor.palette.trail}, ${(fade * 0.25).toFixed(3)})`);
          grad.addColorStop(0.82, `rgba(${meteor.palette.trail}, ${(fade * 0.68).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${meteor.palette.head}, ${fade.toFixed(3)})`);

          ctx.strokeStyle = grad;
          ctx.lineWidth = meteor.width;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(hx, hy);
          ctx.stroke();

          const halo = ctx.createRadialGradient(hx, hy, 0, hx, hy, meteor.width * 4.4);
          halo.addColorStop(0, `rgba(${meteor.palette.head}, ${(fade * 0.92).toFixed(3)})`);
          halo.addColorStop(0.42, `rgba(${meteor.palette.trail}, ${(fade * 0.36).toFixed(3)})`);
          halo.addColorStop(1, `rgba(${meteor.palette.trail}, 0)`);

          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(hx, hy, meteor.width * 4.4, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(${meteor.palette.head}, ${fade.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(hx, hy, meteor.width * 1.05, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (motionQuery.matches || !inView || !tabVisible || rafId !== null) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const scheduleResize = () => {
      if (resizeRaf !== null) return;
      resizeRaf = window.requestAnimationFrame(() => {
        resizeRaf = null;
        resize();
      });
    };

    resize();
    if (motionQuery.matches) {
      drawStatic();
    } else {
      startLoop();
    }

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              inView = entry.isIntersecting;
              if (inView && tabVisible && !motionQuery.matches) startLoop();
              else stopLoop();
            },
            { threshold: 0.02 },
          )
        : null;
    intersectionObserver?.observe(host);

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(scheduleResize)
        : null;
    resizeObserver?.observe(host);

    const handleVisibility = () => {
      tabVisible = !document.hidden;
      if (tabVisible && inView && !motionQuery.matches) startLoop();
      else stopLoop();
    };

    const handleMotionChange = () => {
      if (motionQuery.matches) {
        stopLoop();
        meteor = null;
        drawStatic();
      } else {
        startLoop();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      stopLoop();
      if (resizeRaf !== null) window.cancelAnimationFrame(resizeRaf);
      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-pl__galaxy-canvas" aria-hidden="true" />;
}

export default HeroGalaxyCanvas;
