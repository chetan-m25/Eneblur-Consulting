import { useEffect, useRef, useState } from "react";
import "../../styles/SectionNav.css";

const SECTIONS = [
  { num: "01", label: "Home", selector: ".hero-pl", light: false },
  { num: "02", label: "About Us", selector: ".agency-intro", light: false },
  { num: "03", label: "Our Services", selector: ".services-section", light: true },
  { num: "04", label: "How We Work", selector: ".process-section", light: false },
  { num: "05", label: "Selected Work", selector: ".projects-section", light: true },
  { num: "06", label: "Why Eneblur", selector: ".why-section", light: false },
  { num: "07", label: "Our Clients", selector: ".our-clients", light: true },
];

const ROW_STEP_PX = 20;
const CENTER_SLOT = 3; // Middle row (0..6) aligned with the fixed label & dash

function computeScrollIndex(elements) {
  const anchorY = window.innerHeight * 0.48;
  const centers = elements.map((el) => {
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    return rect.top + rect.height * 0.5;
  });

  if (centers.length === 0) return 0;
  if (anchorY <= centers[0]) return 0;
  const last = centers.length - 1;
  if (anchorY >= centers[last]) return last;

  for (let i = 0; i < last; i += 1) {
    const a = centers[i];
    const b = centers[i + 1];
    if (anchorY >= a && anchorY <= b) {
      const span = Math.max(1, b - a);
      return i + (anchorY - a) / span;
    }
  }
  return 0;
}

function SectionNav() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [inFinalCta, setInFinalCta] = useState(false);

  const trackRef = useRef(null);
  const numRefs = useRef([]);

  useEffect(() => {
    const elements = SECTIONS.map((s) => document.querySelector(s.selector));
    const finalCta = document.querySelector(".final-cta-section");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let targetPos = computeScrollIndex(elements);
    let currentPos = targetPos;
    let rafId = null;
    let lastTime = performance.now();

    const applyVisuals = (pos) => {
      const track = trackRef.current;
      if (track) {
        const offsetY = (CENTER_SLOT - pos) * ROW_STEP_PX;
        track.style.transform = `translate3d(0, ${offsetY.toFixed(2)}px, 0)`;
      }

      for (let i = 0; i < SECTIONS.length; i += 1) {
        const el = numRefs.current[i];
        if (!el) continue;
        const dist = Math.abs(i - pos);

        if (motionQuery.matches) {
          el.style.opacity = dist < 0.5 ? "1" : Math.max(0.2, 0.72 - dist * 0.16).toFixed(2);
          el.style.filter = "none";
        } else {
          // Sharp active center; smoothly fade & blur neighboring numbers by continuous distance
          const opacity = Math.max(0.1, Math.min(1, Math.exp(-dist * 0.62)));
          const blur = dist <= 0.18 ? 0 : Math.min(1.8, (dist - 0.18) * 0.62);
          el.style.opacity = opacity.toFixed(3);
          el.style.filter = blur === 0 ? "none" : `blur(${blur.toFixed(2)}px)`;
        }
      }
    };

    const syncDiscreteState = (pos) => {
      const nextIdx = Math.max(0, Math.min(SECTIONS.length - 1, Math.round(pos)));
      setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));

      if (finalCta) {
        const fRect = finalCta.getBoundingClientRect();
        const isDark = fRect.top <= window.innerHeight * 0.5;
        setInFinalCta((prev) => (prev === isDark ? prev : isDark));
      }
    };

    let needsMeasure = false;

    const tick = (now) => {
      const dt = Math.min(Math.max((now - lastTime) * 0.001, 0), 0.05);
      lastTime = now;

      if (needsMeasure) {
        needsMeasure = false;
        targetPos = computeScrollIndex(elements);
        syncDiscreteState(targetPos);
      }

      if (motionQuery.matches) {
        currentPos = targetPos;
        applyVisuals(currentPos);
        rafId = null;
        return;
      }

      // Weighted watch-crown damping for silky bidirectional scroll response
      const damp = 1 - Math.exp(-12 * dt);
      currentPos += (targetPos - currentPos) * damp;

      if (Math.abs(targetPos - currentPos) < 0.002) {
        currentPos = targetPos;
        applyVisuals(currentPos);
        rafId = null;
        return;
      }

      applyVisuals(currentPos);
      rafId = window.requestAnimationFrame(tick);
    };

    const scheduleTick = () => {
      needsMeasure = true;
      if (rafId === null) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    applyVisuals(currentPos);
    syncDiscreteState(currentPos);

    window.addEventListener("scroll", scheduleTick, { passive: true });
    window.addEventListener("resize", scheduleTick, { passive: true });

    return () => {
      window.removeEventListener("scroll", scheduleTick);
      window.removeEventListener("resize", scheduleTick);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleNavigate = (section, index) => {
    const el = document.querySelector(section.selector);
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = prefersReduced ? "auto" : "smooth";

    setActiveIndex(index);
    setInFinalCta(false);

    if (index === 0) {
      window.scrollTo({ top: 0, behavior });
      return;
    }

    el.scrollIntoView({ behavior, block: "start" });
  };

  const isLight = !inFinalCta && Boolean(SECTIONS[activeIndex]?.light);

  return (
    <nav
      className={`section-nav${isLight ? " is-light" : ""}`}
      aria-label="Homepage sections"
    >
      {/* Stationary label & dash anchored at vertical center */}
      <div className="section-nav__anchor" aria-hidden="true">
        <span className="section-nav__label-slot">
          {SECTIONS.map((section, index) => (
            <span
              key={section.num}
              className={`section-nav__label${index === activeIndex ? " is-active" : ""}`}
            >
              {section.label}
            </span>
          ))}
        </span>
        <span className="section-nav__dash" />
      </div>

      {/* Rotating vertical number wheel (01–07) */}
      <div className="section-nav__wheel">
        <ol ref={trackRef} className="section-nav__track">
          {SECTIONS.map((section, index) => {
            const isActive = index === activeIndex;
            return (
              <li
                key={section.num}
                className={`section-nav__item${isActive ? " is-active" : ""}`}
              >
                <button
                  type="button"
                  className="section-nav__btn"
                  aria-current={isActive ? "true" : undefined}
                  aria-label={`${section.num} — ${section.label}`}
                  onClick={() => handleNavigate(section, index)}
                >
                  <span
                    ref={(el) => {
                      numRefs.current[index] = el;
                    }}
                    className="section-nav__num"
                  >
                    {section.num}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}

export default SectionNav;
