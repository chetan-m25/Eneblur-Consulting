import { useEffect, useRef } from "react";
import "../../styles/CustomCursor.css";

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], summary, label, select, [tabindex]:not([tabindex="-1"])';

function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return undefined;

    const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!pointerQuery.matches || motionQuery.matches) {
      return undefined;
    }

    let rafId = null;
    let lastTime = performance.now();
    let isVisible = false;
    let isHovering = false;
    let isPressed = false;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let ringScale = 1;
    let targetScale = 1;
    let lastTarget = null;

    const updateVisibility = (visible) => {
      if (isVisible === visible) return;
      isVisible = visible;
      dot.classList.toggle("is-visible", visible);
      ring.classList.toggle("is-visible", visible);
    };

    const syncTargetScale = () => {
      if (isPressed) {
        targetScale = 0.62;
      } else if (isHovering) {
        targetScale = 1.38;
      } else {
        targetScale = 1;
      }
      ring.classList.toggle("is-hovering", isHovering && !isPressed);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const tick = (now) => {
      const dt = Math.min(Math.max((now - lastTime) * 0.001, 0), 0.05);
      lastTime = now;

      // Centre dot stays tightly locked to actual pointer
      dot.style.transform = `translate3d(${mouseX.toFixed(1)}px, ${mouseY.toFixed(1)}px, 0) translate(-50%, -50%)`;

      // Outer ring follows smoothly with frame-rate-independent exponential damping
      const posDamp = 1 - Math.exp(-16 * dt);
      ringX += (mouseX - ringX) * posDamp;
      ringY += (mouseY - ringY) * posDamp;

      // Crisp shrink on click & snappy spring back on release
      const scaleRate = isPressed ? 28 : 14;
      const scaleDamp = 1 - Math.exp(-scaleRate * dt);
      ringScale += (targetScale - ringScale) * scaleDamp;

      ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${ringScale.toFixed(3)})`;

      const settling =
        Math.abs(mouseX - ringX) > 0.1 ||
        Math.abs(mouseY - ringY) > 0.1 ||
        Math.abs(targetScale - ringScale) > 0.004;

      if (settling) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (rafId !== null) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerMove = (event) => {
      if (event.pointerType !== "mouse") return;
      mouseX = event.clientX;
      mouseY = event.clientY;

      // Update dot immediately on pointer event for lowest perceived tracking latency
      dot.style.transform = `translate3d(${mouseX.toFixed(1)}px, ${mouseY.toFixed(1)}px, 0) translate(-50%, -50%)`;

      if (!isVisible) {
        ringX = mouseX;
        ringY = mouseY;
        updateVisibility(true);
      }

      if (event.target !== lastTarget) {
        lastTarget = event.target;
        const overInteractive = Boolean(event.target?.closest?.(INTERACTIVE_SELECTOR));
        if (overInteractive !== isHovering) {
          isHovering = overInteractive;
          syncTargetScale();
        }
      }

      startLoop();
    };

    const handlePointerDown = (event) => {
      if (event.pointerType !== "mouse") return;
      isPressed = true;
      // Nudge slightly so rapid consecutive clicks always produce a visible pulse
      ringScale = Math.max(ringScale, 0.86);
      syncTargetScale();
      startLoop();
    };

    const handlePointerUp = (event) => {
      if (event.pointerType !== "mouse") return;
      isPressed = false;
      syncTargetScale();
      startLoop();
    };

    const handlePointerLeave = () => {
      isPressed = false;
      updateVisibility(false);
    };

    const handleWindowBlur = () => {
      isPressed = false;
      updateVisibility(false);
    };

    document.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerdown", handlePointerDown, { passive: true });
    document.addEventListener("pointerup", handlePointerUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      stopLoop();
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("pointerup", handlePointerUp);
      document.documentElement.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, []);

  return (
    <div className="custom-cursor" aria-hidden="true">
      <span ref={ringRef} className="custom-cursor__ring" />
      <span ref={dotRef} className="custom-cursor__dot" />
    </div>
  );
}

export default CustomCursor;
