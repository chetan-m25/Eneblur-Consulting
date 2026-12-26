import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../../styles/Hero.css";
import HeroPlanets3D from "./HeroPlanets3D";

gsap.registerPlugin(ScrollTrigger);

const KEYWORDS = ["GROWTH.", "IMPACT.", "CONTENT.", "RESULTS."];

const PLANET_LABELS = [
  { id: "web", text: "Web Development", className: "hero-pl__label--web" },
  { id: "mobile", text: "Mobile App Development", className: "hero-pl__label--mobile" },
  { id: "seo", text: "SEO & Search Visibility", className: "hero-pl__label--seo" },
  { id: "marketing", text: "Digital Marketing", className: "hero-pl__label--marketing" },
  { id: "social", text: "Social Media Marketing", className: "hero-pl__label--social" },
  { id: "design", text: "Graphic Design", className: "hero-pl__label--design" },
];

function Hero({ hideAnchorPlanet = false, onPlanetHover }) {
  const sectionRef = useRef(null);
  const bgRafRef = useRef(null);
  const isActiveRef = useRef(true);
  const scrollProgressRef = useRef(0);
  const [keywordState, setKeywordState] = useState({ current: 0, prev: null });
  const [hoveredPlanet, setHoveredPlanet] = useState(null);

  const handleHoverChange = useCallback(
    (id) => {
      setHoveredPlanet(id);
      onPlanetHover?.(id);
    },
    [onPlanetHover],
  );

  // Gentle full-width background parallax (zero React re-renders)
  const handleHeroPointerMove = (event) => {
    const section = sectionRef.current;
    if (!section || event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const { clientX, clientY } = event;
    if (bgRafRef.current !== null) return;

    bgRafRef.current = window.requestAnimationFrame(() => {
      bgRafRef.current = null;
      const rect = section.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const hx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width - 0.5) * 2));
      const hy = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height - 0.5) * 2));
      section.style.setProperty("--hx", hx.toFixed(3));
      section.style.setProperty("--hy", hy.toFixed(3));
    });
  };

  const handleHeroPointerLeave = () => {
    if (bgRafRef.current !== null) {
      window.cancelAnimationFrame(bgRafRef.current);
      bgRafRef.current = null;
    }
    sectionRef.current?.style.setProperty("--hx", "0");
    sectionRef.current?.style.setProperty("--hy", "0");
  };

  // Pause CSS background animations & keyword cycling when offscreen or tab is hidden
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    let inView = true;
    let tabVisible = !document.hidden;

    const syncActive = () => {
      const active = inView && tabVisible;
      isActiveRef.current = active;
      section.classList.toggle("is-paused", !active);
    };

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              inView = entry.isIntersecting;
              syncActive();
            },
            { threshold: 0.02 },
          )
        : null;

    observer?.observe(section);

    const handleVisibility = () => {
      tabVisible = !document.hidden;
      syncActive();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      if (bgRafRef.current !== null) {
        window.cancelAnimationFrame(bgRafRef.current);
        bgRafRef.current = null;
      }
    };
  }, []);

  // Coordinated entrance — headline stays readable immediately (no blank screen)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isReduced: "(prefers-reduced-motion: reduce)",
        isMotion: "(prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const { isReduced } = context.conditions;
        if (isReduced) return undefined;

        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

        tl.fromTo(
          section.querySelector(".hero-pl__eyebrow"),
          { y: 12, opacity: 0.2 },
          { y: 0, opacity: 1, duration: 0.55 },
          0,
        )
          .fromTo(
            section.querySelector(".hero-pl__line--outline .hero-pl__word"),
            { yPercent: 85 },
            { yPercent: 0, duration: 0.72 },
            0.05,
          )
          .fromTo(
            section.querySelector(".hero-pl__line--solid .hero-pl__word"),
            { yPercent: 85 },
            { yPercent: 0, duration: 0.76 },
            0.14,
          )
          .fromTo(
            section.querySelector(".hero-pl__description"),
            { y: 14, opacity: 0.2 },
            { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" },
            0.28,
          )
          .fromTo(
            section.querySelector(".hero-pl__actions"),
            { y: 12, opacity: 0.2 },
            { y: 0, opacity: 1, duration: 0.55, ease: "power3.out" },
            0.36,
          );

        const stage = section.querySelector(".hero-pl__stage");
        if (stage) {
          gsap.to(stage, {
            y: 42,
            scale: 0.94,
            rotation: 2.2,
            transformOrigin: "center center",
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: 0.5,
              onUpdate: (self) => {
                scrollProgressRef.current = self.progress;
              },
            },
          });
        }

        return undefined;
      },
      section,
    );

    return () => mm.revert();
  }, []);

  // Dual-slot simultaneous vertical masked keyword cycle (zero blank gap, zero shift)
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return undefined;

    const timer = window.setInterval(() => {
      if (!isActiveRef.current) return;
      setKeywordState((s) => ({
        current: (s.current + 1) % KEYWORDS.length,
        prev: s.current,
      }));
    }, 2800);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-labelledby="hero-heading"
      className="hero-pl"
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
    >
      {/* Full-bleed seamless atmospheric background — zero clipped circular divs */}
      <div className="hero-pl__atmosphere" aria-hidden="true" />
      <div className="hero-pl__stars hero-pl__stars--far" aria-hidden="true" />
      <div className="hero-pl__stars hero-pl__stars--mid" aria-hidden="true" />
      <div className="hero-pl__stars hero-pl__stars--near" aria-hidden="true" />

      {/* Static, contained diagonal trajectories (zero per-frame SVG repaint) */}
      <svg
        className="hero-pl__cosmic-paths"
        viewBox="0 0 1440 720"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="hero-arc-blue" x1="0" y1="360" x2="1440" y2="260" gradientUnits="userSpaceOnUse">
            <stop stopColor="#35c9dc" stopOpacity="0" />
            <stop offset="0.28" stopColor="#35c9dc" stopOpacity="0.24" />
            <stop offset="0.62" stopColor="#3868f5" stopOpacity="0.3" />
            <stop offset="0.88" stopColor="#9138e8" stopOpacity="0.2" />
            <stop offset="1" stopColor="#9138e8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="hero-arc-violet" x1="0" y1="540" x2="1440" y2="180" gradientUnits="userSpaceOnUse">
            <stop stopColor="#3868f5" stopOpacity="0" />
            <stop offset="0.35" stopColor="#9138e8" stopOpacity="0.2" />
            <stop offset="0.72" stopColor="#35c9dc" stopOpacity="0.24" />
            <stop offset="1" stopColor="#35c9dc" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M -60 520 C 320 340, 760 440, 1500 180"
          stroke="url(#hero-arc-blue)"
          strokeWidth="1.25"
        />
        <path
          d="M -80 180 C 380 390, 860 220, 1500 460"
          stroke="url(#hero-arc-violet)"
          strokeWidth="1"
          strokeDasharray="6 10"
        />
      </svg>

      {/* Lightweight GPU-composited drifting nodes (replace SMIL animateMotion) */}
      <div className="hero-pl__arc-dots" aria-hidden="true">
        <span className="hero-pl__arc-dot hero-pl__arc-dot--blue" />
        <span className="hero-pl__arc-dot hero-pl__arc-dot--violet" />
      </div>

      {/* Content aligns flush with Navbar capsule edges */}
      <div className="hero-pl__outer">
        <div className="hero-pl__inner">
          {/* LEFT: 3-line Hello Updigital-inspired Composition */}
          <div className="hero-pl__copy">
            <p className="hero-pl__eyebrow">
              DIGITAL AGENCY · HUBBALLI, INDIA
            </p>

            <h1 id="hero-heading" className="hero-pl__heading">
              <span className="hero-pl__line hero-pl__line--outline">
                <span className="hero-pl__mask">
                  <span className="hero-pl__word hero-pl__word--outline">
                    WE BRING
                  </span>
                </span>
              </span>

              <span
                className="hero-pl__line hero-pl__line--keyword"
                aria-live="polite"
              >
                <span className="hero-pl__keyword-slot">
                  {keywordState.prev !== null && (
                    <span
                      key={`prev-${keywordState.prev}`}
                      className="hero-pl__kw hero-pl__kw--out"
                      aria-hidden="true"
                    >
                      {KEYWORDS[keywordState.prev]}
                    </span>
                  )}
                  <span
                    key={`cur-${keywordState.current}`}
                    className={`hero-pl__kw${keywordState.prev !== null ? " hero-pl__kw--in" : ""}`}
                  >
                    {KEYWORDS[keywordState.current]}
                  </span>
                </span>
              </span>

              <span className="hero-pl__line hero-pl__line--solid">
                <span className="hero-pl__mask">
                  <span className="hero-pl__word hero-pl__word--solid">
                    TO BRANDS.
                  </span>
                </span>
              </span>
            </h1>

            <p className="hero-pl__description">
              Creative thinking and modern technology come together to build
              meaningful digital experiences and help businesses grow.
            </p>

            <div className="hero-pl__actions">
              <Link
                to="/services"
                className="agency-cta hero-pl__cta hero-pl__cta--primary"
              >
                <span>Explore Our Services</span>
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M3.75 10h12.5m0 0-5.25-5.25M16.25 10 11 15.25"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>

              <Link
                to="/projects"
                className="hero-pl__cta hero-pl__cta--secondary"
              >
                <span>View Our Work</span>
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M6 14 14 6m0 0H7m7 0v7"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
            </div>
          </div>

          {/* RIGHT: 6 Independent Digital Service Planets */}
          <div className="hero-pl__stage">
            <HeroPlanets3D
              hoveredPlanet={hoveredPlanet}
              onHoverChange={handleHoverChange}
              scrollProgressRef={scrollProgressRef}
              hideAnchorPlanet={hideAnchorPlanet}
            />

            {PLANET_LABELS.map(({ id, text, className }) => (
              <span
                key={id}
                className={`hero-pl__label ${className}${hoveredPlanet === id ? " is-highlighted" : ""}`}
                onMouseEnter={() => handleHoverChange(id)}
                onMouseLeave={() => handleHoverChange(null)}
                onClick={() => handleHoverChange(hoveredPlanet === id ? null : id)}
              >
                <i className="hero-pl__label-dot" aria-hidden="true" />
                <span>{text}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Subtle cinematic scroll cue */}
      <span className="hero-pl__scroll-cue" aria-hidden="true">
        <i />
      </span>
    </section>
  );
}

export default Hero;
