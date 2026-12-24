import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "../../styles/ContactCta.css";

gsap.registerPlugin(ScrollTrigger);

function scrollToForm() {
  const formSection = document.getElementById("enquiry-form");
  if (!formSection) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  formSection.scrollIntoView({
    behavior: reduced ? "auto" : "smooth",
    block: "start",
  });
}

function ContactCta() {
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
            start: "top 78%",
            once: true,
          },
        });

        tl.fromTo(
          section.querySelectorAll(".c-end__word"),
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.08,
            ease: "expo.out",
          },
          0,
        )
          .fromTo(
            section.querySelector(".c-end__draw-line"),
            { scaleX: 0 },
            { scaleX: 1, duration: 1.05, ease: "power3.inOut" },
            0.25,
          )
          .fromTo(
            section.querySelector(".c-end__dot"),
            { scale: 0, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(2)" },
            1.1,
          )
          .fromTo(
            section.querySelector(".c-end__action-row"),
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
            0.55,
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
      id="contact-finale"
      className="c-end"
      aria-labelledby="contact-cta-heading"
    >
      <div className="c-end__ambient" aria-hidden="true" />
      <div className="c-end__grid-lines" aria-hidden="true" />

      <div className="c-end__inner">
        <p className="c-end__index">05 / NEXT STEP</p>

        <h2 id="contact-cta-heading" className="c-end__heading">
          <span className="c-end__mask">
            <span className="c-end__word">GOOD</span>
          </span>{" "}
          <span className="c-end__mask">
            <span className="c-end__word">THINGS</span>
          </span>{" "}
          <span className="c-end__mask">
            <span className="c-end__word c-end__word--accent">START</span>
          </span>{" "}
          <span className="c-end__mask">
            <span className="c-end__word c-end__word--accent">HERE.</span>
          </span>
        </h2>

        <div className="c-end__line-wrap" aria-hidden="true">
          <span className="c-end__draw-line" />
          <span className="c-end__dot" />
        </div>

        <div className="c-end__action-row">
          <p className="c-end__copy">
            Ready when you are. Share your goals and let&apos;s map out a clear
            digital step forward together.
          </p>

          <button
            ref={ctaRef}
            type="button"
            className="agency-cta c-end__btn"
            onClick={scrollToForm}
            onPointerMove={handleMagneticMove}
            onPointerLeave={handleMagneticLeave}
          >
            <span>Back to Enquiry Form</span>
            <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </section>
  );
}

export default ContactCta;
