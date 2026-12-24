import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import AboutHero3D from "./AboutHero3D";
import "../../styles/AboutHero.css";

const headlineWords = [
  { text: "WE", accent: false },
  { text: "TURN", accent: false },
  { text: "IDEAS", accent: false },
  { text: "INTO", accent: false },
  { text: "DIGITAL", accent: true },
  { text: "EXPERIENCES.", accent: true },
];

function AboutHero() {
  const sectionRef = useRef(null);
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

        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        tl.fromTo(
          section.querySelector(".about-hero__eyebrow"),
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.55 },
          0.05,
        )
          .fromTo(
            section.querySelectorAll(".about-hero__word"),
            { opacity: 0, y: 32, clipPath: "inset(0 0 100% 0)" },
            {
              opacity: 1,
              y: 0,
              clipPath: "inset(0 0 0% 0)",
              duration: 0.72,
              stagger: 0.065,
            },
            0.12,
          )
          .fromTo(
            section.querySelector(".about-hero__description"),
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.62 },
            0.48,
          )
          .fromTo(
            section.querySelector(".about-hero__actions"),
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.55 },
            0.58,
          )
          .fromTo(
            section.querySelector(".about-hero__meta-line"),
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.5 },
            0.66,
          )
          .fromTo(
            section.querySelector(".about-hero__visual"),
            { opacity: 0, scale: 0.94 },
            { opacity: 1, scale: 1, duration: 0.9 },
            0.2,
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
    const x = (event.clientX - (rect.left + rect.width / 2)) * 0.16;
    const y = (event.clientY - (rect.top + rect.height / 2)) * 0.18;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  };

  const handleMagneticLeave = () => {
    const el = ctaRef.current;
    if (!el) return;
    el.style.transform = "";
  };

  return (
    <section
      ref={sectionRef}
      className="about-hero"
      aria-labelledby="about-hero-heading"
    >
      <div className="about-hero__ambient" aria-hidden="true" />
      <div className="about-hero__grid-lines" aria-hidden="true" />

      <div className="about-hero__inner">
        <div className="about-hero__content">
          <p className="about-hero__eyebrow">ABOUT ENEBLUR</p>

          <h1 id="about-hero-heading" className="about-hero__heading">
            {headlineWords.map(({ text, accent }) => (
              <span
                key={text}
                className={`about-hero__word${accent ? " about-hero__word--accent" : ""}`}
              >
                {text}
              </span>
            ))}
          </h1>

          <p className="about-hero__description">
            Eneblur Consulting is a Hubballi-based digital solutions and
            creative agency bringing together web development, digital marketing
            and thoughtful design to help businesses strengthen their online
            presence.
          </p>

          <div className="about-hero__actions">
            <Link
              ref={ctaRef}
              to="/contact"
              className="agency-cta about-hero__cta"
              onPointerMove={handleMagneticMove}
              onPointerLeave={handleMagneticLeave}
            >
              Start a Conversation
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
            <Link to="/projects" className="about-hero__secondary">
              View Our Work <span aria-hidden="true">↗</span>
            </Link>
          </div>

          <div className="about-hero__meta-line">
            <span>HUBBALLI, KARNATAKA</span>
            <span className="about-hero__meta-dot" aria-hidden="true" />
            <span>10+ YEARS OF EXPERIENCE</span>
          </div>
        </div>

        <div className="about-hero__visual">
          <div className="about-hero__halo" aria-hidden="true" />
          <AboutHero3D />
        </div>
      </div>
    </section>
  );
}

export default AboutHero;
