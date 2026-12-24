import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import TeamNetwork3D from "./TeamNetwork3D";
import "../../styles/TeamImplementation.css";

gsap.registerPlugin(ScrollTrigger);

const teamCapabilities = [
  "Website & Mobile App Development",
  "SEO, Google My Business & Paid Ads",
  "Social Media & Content Strategy",
  "Graphic Design & Brand Identity",
];

const implementationSteps = [
  "Clear scoping & requirement alignment",
  "Thoughtful design & responsive engineering",
  "Focused review & pre-launch checks",
  "Ongoing updates & collaborative support",
];

function TeamImplementation() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        isMobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        isReduced: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { isDesktop, isReduced } = context.conditions;
        if (isReduced) return undefined;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 74%",
            once: true,
          },
        });

        tl.fromTo(
          section.querySelectorAll(".team-impl__header-item"),
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: "power3.out",
          },
          0,
        )
          .fromTo(
            section.querySelector(".team-impl__panel--team"),
            { opacity: 0, x: isDesktop ? -28 : 0, y: isDesktop ? 0 : 22 },
            { opacity: 1, x: 0, y: 0, duration: 0.72, ease: "power3.out" },
            0.14,
          )
          .fromTo(
            section.querySelector(".team-impl__visual"),
            { opacity: 0, scale: 0.92 },
            { opacity: 1, scale: 1, duration: 0.8, ease: "power3.out" },
            0.18,
          )
          .fromTo(
            section.querySelector(".team-impl__panel--impl"),
            { opacity: 0, x: isDesktop ? 28 : 0, y: isDesktop ? 0 : 22 },
            { opacity: 1, x: 0, y: 0, duration: 0.72, ease: "power3.out" },
            0.22,
          )
          .fromTo(
            section.querySelectorAll(".team-impl__connector-pulse"),
            { scaleX: 0 },
            { scaleX: 1, duration: 0.65, ease: "power2.out" },
            0.34,
          );

        return undefined;
      },
      section,
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="team-implementation"
      className="team-impl"
      aria-labelledby="team-impl-heading"
    >
      <div className="team-impl__ambient" aria-hidden="true" />

      <div className="team-impl__inner">
        <header className="team-impl__header">
          <p className="team-impl__header-item team-impl__eyebrow">
            OUR TEAM &amp; IMPLEMENTATION
          </p>
          <h2
            id="team-impl-heading"
            className="team-impl__header-item team-impl__heading"
          >
            Skilled people,{" "}
            <span className="team-impl__accent">structured execution.</span>
          </h2>
          <p className="team-impl__header-item team-impl__lead">
            Digital outcomes depend on both capability and coordination. Our
            team connects design, development, and marketing inside one clear
            implementation flow.
          </p>
        </header>

        <div className="team-impl__grid">
          <div className="team-impl__panel team-impl__panel--team">
            <span className="team-impl__top-rule team-impl__top-rule--cyan" aria-hidden="true" />
            <div className="team-impl__panel-head">
              <span className="team-impl__index" aria-hidden="true">
                01
              </span>
              <span className="team-impl__tag">Our Team</span>
            </div>
            <h3 className="team-impl__panel-title">
              Multi-disciplinary capabilities aligned to your goals
            </h3>
            <p className="team-impl__panel-copy">
              Our result-oriented team brings together developers, designers,
              and digital marketers focused on practical solutions that help
              businesses connect clearly with their audiences.
            </p>
            <ul className="team-impl__list" aria-label="Team capabilities">
              {teamCapabilities.map((item) => (
                <li key={item} className="team-impl__list-item">
                  <span className="team-impl__dot" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="team-impl__visual">
            <span className="team-impl__connector team-impl__connector--left" aria-hidden="true">
              <span className="team-impl__connector-pulse team-impl__connector-pulse--left" />
              <span className="team-impl__connector-node" />
            </span>

            <div className="team-impl__visual-stage">
              <span className="team-impl__visual-halo" aria-hidden="true" />
              <TeamNetwork3D />
            </div>

            <span className="team-impl__connector team-impl__connector--right" aria-hidden="true">
              <span className="team-impl__connector-node" />
              <span className="team-impl__connector-pulse team-impl__connector-pulse--right" />
            </span>
          </div>

          <div className="team-impl__panel team-impl__panel--impl">
            <span className="team-impl__top-rule team-impl__top-rule--violet" aria-hidden="true" />
            <div className="team-impl__panel-head">
              <span className="team-impl__index team-impl__index--violet" aria-hidden="true">
                02
              </span>
              <span className="team-impl__tag">Implementation</span>
            </div>
            <h3 className="team-impl__panel-title">
              Guided delivery built around timelines and budgets
            </h3>
            <p className="team-impl__panel-copy">
              From planning and implementation to ongoing support, every
              project is shaped around real client requirements so execution
              stays transparent, adaptable, and easy to collaborate on.
            </p>
            <ul className="team-impl__list" aria-label="Implementation approach">
              {implementationSteps.map((item) => (
                <li key={item} className="team-impl__list-item">
                  <span className="team-impl__dot" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TeamImplementation;
