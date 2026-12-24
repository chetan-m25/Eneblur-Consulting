import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AboutCta3D from "./AboutCta3D";
import "../../styles/AboutCta.css";

gsap.registerPlugin(ScrollTrigger);

function AboutCta() {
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

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 76%",
            once: true,
          },
        });

        tl.fromTo(
          section.querySelectorAll(".about-cta__reveal"),
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            stagger: 0.08,
            ease: "power3.out",
          },
          0,
        ).fromTo(
          section.querySelector(".about-cta__visual"),
          { opacity: 0, scale: 0.92 },
          { opacity: 1, scale: 1, duration: 0.85, ease: "power3.out" },
          0.14,
        );

        const horizon = section.querySelector(".about-cta__horizon");
        if (horizon) {
          gsap.fromTo(
            horizon,
            { y: 28, opacity: 0.65 },
            {
              y: -14,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.55,
              },
            },
          );
        }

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
      id="about-cta"
      className="about-cta"
      aria-labelledby="about-cta-heading"
    >
      <div className="about-cta__backdrop" aria-hidden="true">
        <span className="about-cta__glow" />
        <span className="about-cta__horizon" />
      </div>

      <div className="about-cta__inner">
        <div className="about-cta__grid">
          <div className="about-cta__content">
            <p className="about-cta__reveal about-cta__eyebrow">
              START A CONVERSATION
            </p>

            <h2
              id="about-cta-heading"
              className="about-cta__reveal about-cta__heading"
            >
              Ready to build what&apos;s{" "}
              <span className="about-cta__accent">
                next for your business?
              </span>
            </h2>

            <p className="about-cta__reveal about-cta__description">
              From websites and mobile apps to SEO, social media, and creative
              branding — let&apos;s talk through your goals and plan the right
              digital step forward.
            </p>

            <div className="about-cta__reveal about-cta__actions">
              <Link
                ref={ctaRef}
                to="/contact"
                className="agency-cta about-cta__primary"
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
              <Link to="/services" className="about-cta__secondary">
                Explore Our Services <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>

          <div className="about-cta__visual">
            <span className="about-cta__visual-halo" aria-hidden="true" />
            <AboutCta3D />
          </div>
        </div>

        <ul
          className="about-cta__reveal about-cta__meta"
          aria-label="Agency summary"
        >
          <li>Hubballi, Karnataka · India</li>
          <li>Web · Mobile · Marketing · Branding</li>
          <li>10+ Years of Experience</li>
        </ul>
      </div>
    </section>
  );
}

export default AboutCta;
