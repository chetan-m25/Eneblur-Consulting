import { useEffect, useRef } from "react";
import gsap from "gsap";
import "../../styles/ContactHero.css";

function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}

const ROUTES = [
  "M 110 150 C 200 100, 270 210, 360 140",
  "M 110 150 C 160 280, 260 320, 355 340",
  "M 360 140 C 390 220, 385 275, 355 340",
  "M 60 265 C 145 250, 225 235, 315 245",
  "M 185 85 C 245 145, 290 215, 315 245",
];

const NODES = [
  { x: 110, y: 150, label: "HUBBALLI HQ", align: "start", dx: -16, dy: -20, accent: "#35c9dc", r: 7 },
  { x: 360, y: 140, label: "VIJAYAPURA", align: "end", dx: 10, dy: -20, accent: "#a855f7", r: 5.5 },
  { x: 355, y: 340, label: "BENGALURU", align: "end", dx: 10, dy: 28, accent: "#6d93ff", r: 5.5 },
  { x: 60, y: 265, label: "", align: "start", dx: 0, dy: 0, accent: "#6d93ff", r: 3.5 },
  { x: 315, y: 245, label: "", align: "start", dx: 0, dy: 0, accent: "#a855f7", r: 4 },
  { x: 185, y: 85, label: "", align: "start", dx: 0, dy: 0, accent: "#35c9dc", r: 3.5 },
];

function ContactHero() {
  const sectionRef = useRef(null);
  const svgRef = useRef(null);
  const ctaRef = useRef(null);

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

        const paths = section.querySelectorAll(".c-hero__route-draw");
        paths.forEach((path) => {
          const length = path.getTotalLength();
          gsap.set(path, {
            strokeDasharray: length,
            strokeDashoffset: length,
          });
        });

        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

        tl.fromTo(
          section.querySelector(".c-hero__rule-top"),
          { scaleX: 0 },
          { scaleX: 1, duration: 0.75, ease: "power3.out" },
          0,
        )
          .fromTo(
            section.querySelectorAll(".c-hero__meta-item"),
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.55, stagger: 0.08 },
            0.12,
          )
          .fromTo(
            section.querySelectorAll(".c-hero__word"),
            { yPercent: 108, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.075 },
            0.16,
          )
          .fromTo(
            section.querySelector(".c-hero__lead"),
            { opacity: 0, x: -18 },
            { opacity: 1, x: 0, duration: 0.68, ease: "power3.out" },
            0.46,
          )
          .fromTo(
            section.querySelector(".c-hero__actions"),
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
            0.56,
          )
          .to(
            paths,
            {
              strokeDashoffset: 0,
              duration: 1.35,
              stagger: 0.12,
              ease: "power2.inOut",
            },
            0.22,
          )
          .fromTo(
            section.querySelectorAll(".c-hero__node-group"),
            { scale: 0, opacity: 0, transformOrigin: "center" },
            {
              scale: 1,
              opacity: 1,
              duration: 0.55,
              stagger: 0.08,
              ease: "back.out(1.8)",
            },
            0.52,
          );

        return undefined;
      },
      section,
    );

    return () => mm.revert();
  }, []);

  const handleMagneticMove = (event) => {
    const el = ctaRef.current;
    if (!el || event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - (rect.left + rect.width / 2)) * 0.14;
    const y = (event.clientY - (rect.top + rect.height / 2)) * 0.16;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  };

  const handleMagneticLeave = () => {
    const el = ctaRef.current;
    if (el) el.style.transform = "";
  };

  return (
    <section
      ref={sectionRef}
      className="c-hero"
      aria-labelledby="contact-hero-heading"
    >
      <div className="c-hero__inner">
        <div className="c-hero__top-bar">
          <span className="c-hero__rule-top" aria-hidden="true" />
          <p className="c-hero__meta-item">01 / CONTACT</p>
          <p className="c-hero__meta-item c-hero__meta-item--right">
            HUBBALLI · BENGALURU · VIJAYAPURA
          </p>
        </div>

        <div className="c-hero__grid">
          <div className="c-hero__copy">
            <h1 id="contact-hero-heading" className="c-hero__heading">
              <span className="c-hero__line">
                <span className="c-hero__mask">
                  <span className="c-hero__word">LET&apos;S</span>
                </span>{" "}
                <span className="c-hero__mask">
                  <span className="c-hero__word">
                    TALK<span className="c-hero__dot-blue">.</span>
                  </span>
                </span>
              </span>
              <span className="c-hero__line">
                <span className="c-hero__mask">
                  <span className="c-hero__word c-hero__word--accent">
                    WHAT&apos;S
                  </span>
                </span>{" "}
                <span className="c-hero__mask">
                  <span className="c-hero__word c-hero__word--accent">
                    NEXT?
                  </span>
                </span>
              </span>
            </h1>

            <p className="c-hero__lead">
              Start a conversation with Eneblur Consulting about websites,
              mobile apps, SEO, digital marketing, or branding — shaped around
              your real goals and timeline.
            </p>

            <div className="c-hero__actions">
              <button
                ref={ctaRef}
                type="button"
                className="agency-cta c-hero__btn c-hero__btn--primary"
                onClick={() => scrollToId("enquiry-form")}
                onPointerMove={handleMagneticMove}
                onPointerLeave={handleMagneticLeave}
              >
                <span>Start an Enquiry</span>
                <span aria-hidden="true">↓</span>
              </button>

              <button
                type="button"
                className="c-hero__btn c-hero__btn--ghost"
                onClick={() => scrollToId("office-locations")}
              >
                <span>View Office Map</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          <div className="c-hero__diagram-wrap" aria-hidden="true">
            <div className="c-hero__diagram-header">
              <span>CONNECTIVITY MATRIX</span>
              <span>15.36°N · 75.12°E</span>
            </div>

            <svg
              ref={svgRef}
              viewBox="0 0 440 420"
              fill="none"
              className="c-hero__diagram"
            >
              {/* Crisp Swiss background coordinate grid */}
              <g className="c-hero__svg-grid">
                {[60, 140, 220, 300, 380].map((x) => (
                  <line key={`v-${x}`} x1={x} y1="20" x2={x} y2="400" />
                ))}
                {[60, 140, 220, 300, 380].map((y) => (
                  <line key={`h-${y}`} x1="20" y1={y} x2="420" y2={y} />
                ))}
              </g>

              {/* Concentric hairline radar arcs centered on Hubballi HQ */}
              <circle
                cx="110"
                cy="150"
                r="72"
                stroke="rgba(53, 201, 220, 0.28)"
                strokeWidth="1"
                strokeDasharray="3 6"
              />
              <circle
                cx="110"
                cy="150"
                r="140"
                stroke="rgba(182, 188, 208, 0.14)"
                strokeWidth="1"
              />

              {/* Animated SVG route paths */}
              {ROUTES.map((d, i) => (
                <g key={d}>
                  <path
                    d={d}
                    stroke="rgba(182, 188, 208, 0.14)"
                    strokeWidth="1.2"
                  />
                  <path
                    id={`c-hero-route-${i}`}
                    d={d}
                    className="c-hero__route-draw"
                    stroke={i % 2 === 0 ? "#35c9dc" : "#a855f7"}
                    strokeWidth={i < 3 ? "2" : "1.25"}
                    strokeLinecap="round"
                  />
                </g>
              ))}

              {/* Traveling pulse dots along the primary routes */}
              <circle r="3.8" fill="#35c9dc" className="c-hero__traveler">
                <animateMotion
                  dur="4.6s"
                  repeatCount="indefinite"
                  path={ROUTES[0]}
                />
              </circle>
              <circle r="3.8" fill="#a855f7" className="c-hero__traveler">
                <animateMotion
                  dur="5.4s"
                  repeatCount="indefinite"
                  path={ROUTES[1]}
                />
              </circle>
              <circle r="3.2" fill="#6d93ff" className="c-hero__traveler">
                <animateMotion
                  dur="4.2s"
                  repeatCount="indefinite"
                  path={ROUTES[2]}
                />
              </circle>

              {/* Connected location nodes */}
              {NODES.map((node, index) => (
                <g key={`${node.x}-${node.y}`} className="c-hero__node-group">
                  {index === 0 && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="16"
                      stroke="rgba(53, 201, 220, 0.48)"
                      strokeWidth="1.2"
                      className="c-hero__hq-ring"
                    />
                  )}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={node.r}
                    fill={node.accent}
                  />
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={node.r - 2.6}
                    fill="#10152b"
                  />
                  {node.label && (
                    <text
                      x={node.x + node.dx}
                      y={node.y + node.dy}
                      textAnchor={node.align}
                      className="c-hero__node-label"
                    >
                      {node.label}
                    </text>
                  )}
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ContactHero;
