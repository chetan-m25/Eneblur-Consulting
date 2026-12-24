import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "../../styles/AboutProcess.css";

gsap.registerPlugin(ScrollTrigger);

const stages = [
  {
    number: "01",
    title: "Planning",
    summary:
      "We start by understanding your business goals, audience, requirements, timeline, and budget so every decision has a clear direction.",
    points: [
      "Goal & requirement discovery",
      "Scope, priorities & roadmap",
    ],
  },
  {
    number: "02",
    title: "Execution",
    summary:
      "Our team brings strategy, design, development, and marketing together—turning agreed plans into polished digital experiences.",
    points: [
      "Design, build & content alignment",
      "Review, refinement & launch",
    ],
  },
  {
    number: "03",
    title: "Support",
    summary:
      "Our involvement continues after launch with updates, practical guidance, and ongoing digital support as your business evolves.",
    points: [
      "Post-launch monitoring & updates",
      "Ongoing collaborative assistance",
    ],
  },
];

function AboutProcess() {
  const sectionRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const mm = gsap.matchMedia();

    const applyStageProgress = (progress, items, markers, isDesktop) => {
      const clamped = Math.min(Math.max(progress, 0), 1);
      const count = items.length;

      items.forEach((item, index) => {
        const threshold = count > 1 ? index / (count - 1) : 0;
        const reach =
          threshold === 0
            ? 1
            : gsap.utils.clamp(0, 1, (clamped - (threshold - 0.34)) / 0.34);

        const inv = 1 - reach;
        if (isDesktop) {
          // Distinct directional motion per stage on desktop
          const x = index === 0 ? -inv * 20 : index === 2 ? inv * 20 : 0;
          const y = index === 1 ? inv * 22 : inv * 8;
          const scale = index === 1 ? 0.96 + reach * 0.04 : 1;
          gsap.set(item, {
            opacity: 0.28 + reach * 0.72,
            x,
            y,
            scale,
          });
        } else {
          gsap.set(item, {
            opacity: 0.28 + reach * 0.72,
            x: 0,
            y: inv * 16,
            scale: 1,
          });
        }

        const marker = markers[index];
        if (marker) {
          marker.classList.toggle(
            "about-process__marker--active",
            clamped >= threshold - 0.04,
          );
        }
      });

      const currentIdx = clamped >= 0.72 ? 2 : clamped >= 0.32 ? 1 : 0;
      setActiveIndex((prev) => (prev === currentIdx ? prev : currentIdx));
    };

    mm.add(
      {
        isDesktop:
          "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        isMobile:
          "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        isReduced: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { isDesktop, isReduced } = context.conditions;
        const items = Array.from(
          section.querySelectorAll(".about-process__stage"),
        );
        const markers = Array.from(
          section.querySelectorAll(".about-process__marker"),
        );
        const fill = section.querySelector(".about-process__progress-fill");

        if (isReduced) {
          if (fill) gsap.set(fill, { scaleX: 1, scaleY: 1 });
          items.forEach((item) =>
            gsap.set(item, { opacity: 1, x: 0, y: 0, scale: 1 }),
          );
          markers.forEach((marker) =>
            marker.classList.add("about-process__marker--active"),
          );
          setActiveIndex(2);
          return undefined;
        }

        if (fill) {
          gsap.set(
            fill,
            isDesktop ? { scaleX: 0, scaleY: 1 } : { scaleX: 1, scaleY: 0 },
          );
        }
        applyStageProgress(0, items, markers, isDesktop);

        const proxy = { progress: 0 };

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section.querySelector(".about-process__timeline"),
            start: isDesktop ? "top 78%" : "top 75%",
            end: isDesktop ? "bottom 42%" : "bottom 50%",
            scrub: 0.25,
            invalidateOnRefresh: true,
          },
        });

        tl.to(proxy, {
          progress: 1,
          duration: 1,
          ease: "none",
          onUpdate: () => {
            if (fill) {
              if (isDesktop) {
                gsap.set(fill, { scaleX: proxy.progress, scaleY: 1 });
              } else {
                gsap.set(fill, { scaleX: 1, scaleY: proxy.progress });
              }
            }
            applyStageProgress(proxy.progress, items, markers, isDesktop);
          },
        });

        return () => {
          tl.kill();
        };
      },
      section,
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about-process"
      className="about-process"
      aria-labelledby="about-process-heading"
    >
      <div className="about-process__ambient" aria-hidden="true" />

      <div className="about-process__inner">
        <header className="about-process__header">
          <p className="about-process__eyebrow">HOW WE WORK</p>
          <h2 id="about-process-heading" className="about-process__heading">
            Three clear stages,{" "}
            <span className="about-process__accent">built for clarity.</span>
          </h2>
          <p className="about-process__lead">
            A practical workflow keeps communication straightforward and ensures
            every project moves smoothly from first conversation to ongoing
            support.
          </p>
        </header>

        <div className="about-process__timeline">
          <div className="about-process__track" aria-hidden="true">
            <span className="about-process__progress-fill" />
          </div>

          <ol className="about-process__stages">
            {stages.map((stage, index) => {
              const isSelected = activeIndex === index;
              return (
                <li
                  key={stage.number}
                  className={`about-process__stage${isSelected ? " about-process__stage--current" : ""}`}
                >
                  <button
                    type="button"
                    className="about-process__marker"
                    aria-label={`Stage ${stage.number}: ${stage.title}`}
                    aria-pressed={isSelected}
                    onClick={() => setActiveIndex(index)}
                  >
                    <span
                      className="about-process__marker-dot"
                      aria-hidden="true"
                    />
                  </button>

                  <div
                    className="about-process__card"
                    onMouseEnter={() => setActiveIndex(index)}
                  >
                    <div className="about-process__card-top">
                      <span className="about-process__number">
                        {stage.number}
                      </span>
                      <span className="about-process__phase-label">
                        Step {index + 1} of {stages.length}
                      </span>
                    </div>

                    <h3 className="about-process__title">{stage.title}</h3>
                    <p className="about-process__summary">{stage.summary}</p>

                    <ul className="about-process__points">
                      {stage.points.map((point) => (
                        <li key={point} className="about-process__point">
                          <span
                            className="about-process__point-dot"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

export default AboutProcess;
