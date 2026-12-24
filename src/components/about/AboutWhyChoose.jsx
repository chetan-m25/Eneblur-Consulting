import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "../../styles/AboutWhyChoose.css";

gsap.registerPlugin(ScrollTrigger);

const statements = [
  {
    number: "01",
    title: "Result-Oriented Team",
    description:
      "A team focused on practical digital solutions and business goals—pairing thoughtful design and dependable engineering with clear communication.",
  },
  {
    number: "02",
    title: "Multi-Dimensional Digital Presence",
    description:
      "Website development, mobile apps, SEO, social media marketing, and branding working together inside one cohesive digital strategy.",
  },
  {
    number: "03",
    title: "Customer-Centric Approach",
    description:
      "Solutions shaped around your real requirements, budgets, and timelines—from initial planning and implementation to ongoing support.",
  },
];

function AboutWhyChoose() {
  const sectionRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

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

        gsap.fromTo(
          section.querySelectorAll(".about-why__reveal"),
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: section,
              start: "top 76%",
              once: true,
            },
          },
        );

        // Scroll-reactive active number transition as each statement passes center
        const rows = Array.from(section.querySelectorAll(".about-why__item"));
        rows.forEach((row, index) => {
          ScrollTrigger.create({
            trigger: row,
            start: "top 64%",
            end: "bottom 38%",
            onEnter: () => setActiveIndex(index),
            onEnterBack: () => setActiveIndex(index),
          });
        });

        const ambient = section.querySelector(".about-why__ambient");
        if (ambient) {
          gsap.fromTo(
            ambient,
            { y: -32 },
            {
              y: 32,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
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

  return (
    <section
      ref={sectionRef}
      id="about-why-choose"
      className="about-why"
      aria-labelledby="about-why-heading"
    >
      <div className="about-why__ambient" aria-hidden="true" />

      <div className="about-why__inner">
        <header className="about-why__header">
          <p className="about-why__reveal about-why__eyebrow">
            WHY CHOOSE ENEBLUR
          </p>
          <h2
            id="about-why-heading"
            className="about-why__reveal about-why__heading"
          >
            Built for businesses that value{" "}
            <span className="about-why__accent">practical progress.</span>
          </h2>
        </header>

        <ol className="about-why__list">
          {statements.map((item, index) => {
            const isActive = activeIndex === index;
            return (
              <li
                key={item.number}
                className={`about-why__reveal about-why__item${isActive ? " about-why__item--active" : ""}`}
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                onClick={() => setActiveIndex(index)}
              >
                <span className="about-why__rule" aria-hidden="true" />

                <div className="about-why__row">
                  <span className="about-why__number" aria-hidden="true">
                    {item.number}
                  </span>

                  <div className="about-why__copy">
                    <h3 className="about-why__title">{item.title}</h3>
                    <p className="about-why__description">{item.description}</p>
                  </div>

                  <span className="about-why__indicator" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none">
                      <path
                        d="M5 12h14m0 0-5.5-5.5M19 12l-5.5 5.5"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export default AboutWhyChoose;
