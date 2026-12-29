import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "../../styles/HomeSections.css";

const CtaSculpture3D = lazy(() => import("./CtaSculpture3D"));

gsap.registerPlugin(ScrollTrigger);

function Icon({ children, className = "" }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

function RevealSection({ children, className = "", id, label }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const targets = section.querySelectorAll("[data-reveal]");
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    if (motionPreference.matches || !("IntersectionObserver" in window)) {
      targets.forEach((target) =>
        target.classList.add("home-reveal--visible"),
      );
      return undefined;
    }

    document.documentElement.classList.add("home-reveals-enabled");
    // Reveal each target once, then stop observing it to avoid extra scroll work.
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("home-reveal--visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" },
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id={id}
      aria-label={label}
      className={`home-section ${className}`}
    >
      {children}
    </section>
  );
}

function SectionHeading({ eyebrow, title, description, id }) {
  return (
    <div className="home-section__heading" data-reveal>
      {eyebrow && <p className="home-section__eyebrow">{eyebrow}</p>}
      <h2 id={id} className="home-section__title">
        {title}
      </h2>
      {description && (
        <p className="home-section__description">{description}</p>
      )}
    </div>
  );
}

const services = [
  {
    title: "Website Development",
    description:
      "Responsive business websites, web applications and e-commerce websites built around your needs.",
    icon: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M3 9h18M8 4v5m-1 5 2 2-2 2m5 0h3" />
      </>
    ),
  },
  {
    title: "Search Engine Services",
    description:
      "SEO, SEM and Google Business Profile support to improve search visibility and help customers find your business.",
    icon: (
      <>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 5 5m-10.2-13v5.6m-2.8-2.8h5.6" />
      </>
    ),
  },
  {
    title: "Social Media Marketing",
    description:
      "Social promotions, audience engagement and social media management shaped around your communication needs.",
    icon: (
      <>
        <path d="M3 11v2a2 2 0 0 0 2 2h2l9 5V4l-9 5H5a2 2 0 0 0-2 2Z" />
        <path d="m7 15 1.5 5H12l-2-4.2M19 9a4 4 0 0 1 0 6" />
      </>
    ),
  },
  {
    title: "Graphic Design Services",
    description:
      "Logos, brochures, banners, digital flyers and promotional creatives for clear brand communication.",
    icon: (
      <>
        <path d="m4 14.8 1.1-4.1 7.8-7.8 4.2 4.2-7.8 7.8L5.2 16 4 14.8Z" />
        <path d="m11.8 5 4.2 4.2M3.5 17h13" />
      </>
    ),
  },
];

export function ServicesOverview() {
  const [flippedIndex, setFlippedIndex] = useState(null);

  const handleCardClick = (event, index) => {
    // Allow Explore link clicks to navigate independently
    if (event.target.closest("a")) return;
    // Toggle tap-flip cleanly on touch/coarse-pointer devices without fighting desktop hover
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }
    setFlippedIndex((current) => (current === index ? null : index));
  };

  return (
    <RevealSection className="services-section" label="Services overview">
      <div className="home-section__inner">
        <div className="services-heading" data-reveal>
          <div className="services-heading__main">
            <p className="services-heading__eyebrow">OUR SERVICES</p>
            <h2 id="services-heading">
              Digital services, built around your business.
            </h2>
          </div>
          <p className="services-heading__description">
            Website development, digital marketing and creative communication
            for businesses at every stage.
          </p>
        </div>
        <div className="services-grid" aria-labelledby="services-heading">
          {services.map(({ title, description, icon }, index) => {
            const isFlipped = flippedIndex === index;
            return (
              <div
                className="service-card-slot"
                data-reveal
                style={{ "--reveal-order": index }}
                key={title}
              >
                <div
                  className={`service-card service-card--${index + 1}${isFlipped ? " is-flipped" : ""}`}
                  onClick={(event) => handleCardClick(event, index)}
                >
                  <div className="service-card__inner">
                    {/* Front cover — light-galaxy card with subtle orbital motif */}
                    <div className="service-card__face service-card__face--front">
                      <svg
                        className="service-card__motif"
                        viewBox="0 0 220 220"
                        fill="none"
                        aria-hidden="true"
                      >
                        <ellipse
                          cx="148"
                          cy="142"
                          rx="96"
                          ry="44"
                          transform={`rotate(${-18 + index * 14} 148 142)`}
                          stroke="currentColor"
                          strokeWidth="1"
                          opacity="0.32"
                        />
                        <ellipse
                          cx="148"
                          cy="142"
                          rx="66"
                          ry="30"
                          transform={`rotate(${24 - index * 12} 148 142)`}
                          stroke="currentColor"
                          strokeWidth="0.9"
                          strokeDasharray="3 5"
                          opacity="0.28"
                        />
                        <circle cx={196 - index * 8} cy={112 + index * 6} r="3" fill="currentColor" opacity="0.65" />
                        <circle cx={88 + index * 10} cy={166 - index * 5} r="2.2" fill="currentColor" opacity="0.5" />
                      </svg>
                      <span className="service-card__topline">
                        <span className="service-card__icon">
                          <Icon>{icon}</Icon>
                        </span>
                        <span className="service-card__index" aria-hidden="true">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </span>
                      <div className="service-card__front-body">
                        <h3>{title}</h3>
                        <span className="service-card__hint" aria-hidden="true">
                          details <span>→</span>
                        </span>
                      </div>
                    </div>

                    {/* Back face — entire card clickable, navigates to /services */}
                    <Link
                      to="/services"
                      className="service-card__face service-card__face--back"
                      aria-label={`Explore ${title}`}
                    >
                      <span className="service-card__back-index" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3>{title}</h3>
                      <p>{description}</p>
                      <span className="service-card__back-explore" aria-hidden="true">
                        <span className="service-card__back-label">EXPLORE</span>
                        <span className="service-card__back-arrow">↗</span>
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="services-section__action" data-reveal>
          <Link to="/services" className="home-outline-cta">
            Explore All Services <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </RevealSection>
  );
}

const projects = [
  {
    title: "Alora Institute",
    category: "Education · Coaching",
    description: "Expert coaching for NEET, KCET, DCET and IIT-JEE.",
    image: "https://www.eneblur.com/images/web/Alora-Institute.jpg",
    url: "https://alorainstitute.com/",
  },
  {
    title: "Global Educare Foundation",
    category: "Education · PU & Degree College",
    description: "A PU and degree college serving North Karnataka.",
    image: "https://www.eneblur.com/images/web/global-educare-foundation.jpg",
    url: "https://globaleducarefoundation.org/",
  },
  {
    title: "Mahesh Pharma",
    category: "Healthcare · Pharmaceuticals",
    description: "A quality healthcare products supplier.",
    image: "https://www.eneblur.com/images/web/mahesh-pharma.jpg",
    url: "https://maheshpharma.in/",
  },
  {
    title: "Seacon Properties",
    category: "Real Estate · Construction",
    description: "A real estate and construction company in Hubli.",
    image: "https://www.eneblur.com/images/web/Seacon-Properties.jpeg",
    url: "https://seaconproperties.com/",
  },
  {
    title: "Naptune Engineers",
    category: "Engineering · Air Conditioning",
    description:
      "Efficient and reliable air conditioning solutions for every space.",
    image: "https://www.eneblur.com/images/web/naptune.PNG",
    url: "https://naptuneengineers.com/",
  },
  {
    title: "Violin Shruthi",
    category: "Music · Personal Portfolio",
    description:
      "A personal showcase of Carnatic music, tradition and artistic legacy.",
    image: "https://www.eneblur.com/images/web/Violin-Shruthi-Frontend.jpeg",
    url: "https://violinshruthi.com/",
  },
];

export function FeaturedProjects() {
  const gridRef = useRef(null);
  const dotsRef = useRef(null);

  useEffect(() => {
    const grid = gridRef.current;
    const dotsWrap = dotsRef.current;
    if (!grid || !dotsWrap) return undefined;

    const cards = Array.from(grid.querySelectorAll(".project-card"));
    const dots = Array.from(dotsWrap.querySelectorAll(".projects-carousel-dot"));
    if (!cards.length || !dots.length) return undefined;

    let activeIndex = 0;
    let rafId = null;

    const setActiveDot = (index) => {
      if (index === activeIndex) return;
      activeIndex = index;
      dots.forEach((dot, i) => {
        const isActive = i === index;
        dot.classList.toggle("is-active", isActive);
        dot.setAttribute("aria-current", isActive ? "true" : "false");
      });
    };

    const updateActiveFromScroll = () => {
      rafId = null;
      const scrollLeft = grid.scrollLeft;
      const firstOffset = cards[0].offsetLeft;
      let closest = 0;
      let minDist = Infinity;

      cards.forEach((card, i) => {
        const dist = Math.abs(card.offsetLeft - firstOffset - scrollLeft);
        if (dist < minDist) {
          minDist = dist;
          closest = i;
        }
      });

      setActiveDot(closest);
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateActiveFromScroll);
    };

    // Initialize first indicator state
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === 0);
      dot.setAttribute("aria-current", i === 0 ? "true" : "false");
    });

    grid.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      grid.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const scrollToProject = (index) => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = grid.querySelectorAll(".project-card");
    const target = cards[index];
    if (!target) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const firstOffset = cards[0].offsetLeft;

    grid.scrollTo({
      left: target.offsetLeft - firstOffset,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  return (
    <RevealSection className="projects-section" label="Featured projects">
      <div className="home-section__inner">
        <div className="projects-heading" data-reveal>
          <p className="projects-heading__eyebrow">
            ENEBLUR WEB DESIGN PORTFOLIO
          </p>
          <div className="projects-heading__row">
            <h2 id="projects-heading">
              Selected <span>Work</span>
            </h2>
            <p>
              A selection of live websites from Eneblur&apos;s published
              portfolio.
            </p>
          </div>
          <span className="projects-heading__index" aria-hidden="true">
            SELECTED CLIENT WORK <span>01 — 06</span>
          </span>
        </div>
        <div
          ref={gridRef}
          className="projects-grid"
          aria-labelledby="projects-heading"
        >
          {projects.map(
            ({ title, category, description, image, url }, index) => (
              <article
                className="project-card"
                data-reveal
                style={{ "--reveal-order": index }}
                key={title}
              >
                <a
                  className="project-card__visual-link"
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit ${title} website (opens in a new tab)`}
                >
                  <img
                    src={image}
                    alt={`${title} website screenshot`}
                    loading="lazy"
                    decoding="async"
                  />
                  <span
                    className="project-card__image-action"
                    aria-hidden="true"
                  >
                    Visit website <span>↗</span>
                  </span>
                </a>
                <div className="project-card__body">
                  <div className="project-card__meta">
                    <p className="project-card__category">{category}</p>
                    <span className="project-card__number" aria-hidden="true">
                      0{index + 1}
                    </span>
                  </div>
                  <h3>{title}</h3>
                  <p className="project-card__description">{description}</p>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-card__link"
                  >
                    Visit Website <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </article>
            ),
          )}
        </div>
        <div className="projects-carousel-controls">
          <div
            ref={dotsRef}
            className="projects-carousel-dots"
            role="group"
            aria-label="Project slides"
          >
            {projects.map(({ title }, index) => (
              <button
                key={title}
                type="button"
                className="projects-carousel-dot"
                aria-label={`View project ${index + 1}: ${title}`}
                onClick={() => scrollToProject(index)}
              />
            ))}
          </div>
        </div>
        <div className="projects-section__action" data-reveal>
          <Link to="/projects" className="home-outline-cta">
            Explore Our Portfolio <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </RevealSection>
  );
}

const processStages = [
  {
    number: "01",
    title: "Discover",
    description: "We listen, ask questions, and get to know your needs.",
    icon: (
      <>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 5 5m-10.2-13v5.6m-2.8-2.8h5.6" />
      </>
    ),
  },
  {
    number: "02",
    title: "Strategize",
    description: "We align on priorities and map a thoughtful way forward.",
    icon: (
      <>
        <path d="M4 19V5m0 14h16" />
        <path d="m7 15 4-4 3 2 5-6" />
      </>
    ),
  },
  {
    number: "03",
    title: "Design",
    description: "We shape ideas into clear, considered experiences.",
    icon: (
      <>
        <path d="m15 5 4 4M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" />
      </>
    ),
  },
  {
    number: "04",
    title: "Develop",
    description: "We bring the agreed experience to life with care.",
    icon: (
      <>
        <path d="m8 8-4 4 4 4m8-8 4 4-4 4m-3-11-2 14" />
      </>
    ),
  },
  {
    number: "05",
    title: "Deliver",
    description: "We prepare your solution for launch and what comes next.",
    icon: (
      <>
        <path d="M20 7 10 17l-5-5" />
        <path d="M12 3a9 9 0 1 0 9 9" />
      </>
    ),
  },
];

function RocketIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z" />
      <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </svg>
  );
}

const stageAccents = [
  { color: "#35c9dc", border: "rgba(53, 201, 220, 0.78)" }, // 01 cyan
  { color: "#a855f7", border: "rgba(168, 85, 247, 0.78)" }, // 02 violet
  { color: "#3868f5", border: "rgba(56, 104, 245, 0.82)" }, // 03 electric blue
  { color: "#2dd4bf", border: "rgba(45, 212, 191, 0.78)" }, // 04 cyan/teal
  { color: "#7c6cf6", border: "rgba(124, 108, 246, 0.82)" }, // 05 violet/blue
];

export function OurProcess() {
  const timelineWrapRef = useRef(null);

  useEffect(() => {
    const wrap = timelineWrapRef.current;
    if (!wrap) return undefined;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isReduced: "(prefers-reduced-motion: reduce)",
        isMotion: "(prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const { isReduced } = context.conditions;
        const fill = wrap.querySelector(".process-rail__fill");
        const rocket = wrap.querySelector(".process-rail__rocket");
        const stages = Array.from(wrap.querySelectorAll(".process-stage"));

        // Batch ALL layout reads ONCE before any style writes (prevents forced reflow)
        const wrapHeight = wrap.offsetHeight;
        const wrapRect = wrap.getBoundingClientRect();
        const dotRatios = stages.map((stage) => {
          const dot = stage.querySelector(".process-stage__dot");
          if (wrapRect.height <= 0 || !dot) return 0;
          const dotRect = dot.getBoundingClientRect();
          const dotCenter = dotRect.top + dotRect.height / 2;
          return Math.min(1, Math.max(0, (dotCenter - wrapRect.top) / wrapRect.height));
        });

        if (isReduced) {
          gsap.set(fill, { scaleY: 1 });
          gsap.set(rocket, { y: wrapHeight, opacity: 1 });
          stages.forEach((stage, index) => {
            const accent = stageAccents[index] || stageAccents[0];
            gsap.set(stage.querySelector(".process-stage__dot"), {
              borderColor: accent.border,
              scale: 1,
            });
            gsap.set(stage.querySelector(".process-stage__dot-core"), {
              opacity: 1,
              scale: 1,
            });
            gsap.set(stage.querySelector(".process-stage__dot-glow"), {
              opacity: 0.85,
              scale: 1,
            });
            gsap.set(stage.querySelector(".process-stage__connector-fill"), {
              scaleX: 1,
              opacity: 1,
            });
            gsap.set(stage.querySelector(".process-card"), {
              opacity: 1,
              y: 0,
              scale: 1,
              borderColor: "rgba(100, 160, 255, 0.3)",
            });
            gsap.set(stage.querySelector(".process-card__number"), {
              color: accent.color,
            });
          });
          return undefined;
        }

        // Initial inactive states (visible outlined glass markers, dim upcoming cards)
        gsap.set(fill, { scaleY: 0, transformOrigin: "top center" });
        gsap.set(rocket, { y: 0 });
        stages.forEach((stage) => {
          gsap.set(stage.querySelector(".process-stage__dot"), {
            borderColor: "rgba(130, 150, 210, 0.32)",
            scale: 1,
          });
          gsap.set(stage.querySelector(".process-stage__dot-core"), {
            opacity: 0.32,
            scale: 0.72,
          });
          gsap.set(stage.querySelector(".process-stage__dot-glow"), {
            opacity: 0,
            scale: 0.6,
          });
          gsap.set(stage.querySelector(".process-stage__connector-fill"), {
            scaleX: 0,
            opacity: 0,
          });
          gsap.set(stage.querySelector(".process-card"), {
            opacity: 0.18,
            y: 12,
            scale: 1,
            borderColor: "rgba(130, 150, 210, 0.16)",
          });
          gsap.set(stage.querySelector(".process-card__number"), {
            color: "rgba(182, 188, 208, 0.42)",
          });
        });

        // One master scrubbed timeline with deliberate scroll distance & tight response
        const master = gsap.timeline({
          scrollTrigger: {
            trigger: wrap,
            start: "top 72%",
            end: "bottom 42%",
            scrub: 0.15,
            invalidateOnRefresh: true,
          },
        });

        master.to(fill, { scaleY: 1, duration: 1, ease: "none" }, 0);
        master.to(
          rocket,
          { y: () => wrap.offsetHeight, duration: 1, ease: "none" },
          0,
        );

        stages.forEach((stage, index) => {
          const accent = stageAccents[index] || stageAccents[0];
          const dot = stage.querySelector(".process-stage__dot");
          const dotCore = stage.querySelector(".process-stage__dot-core");
          const dotGlow = stage.querySelector(".process-stage__dot-glow");
          const connectorFill = stage.querySelector(
            ".process-stage__connector-fill",
          );
          const card = stage.querySelector(".process-card");
          const number = stage.querySelector(".process-card__number");

          const dotRatio = dotRatios[index] ?? 0;
          const markerStart = Math.max(0, dotRatio - 0.045);
          const glowStart = Math.max(0, dotRatio - 0.035);
          const connectorStart = Math.max(0, dotRatio - 0.02);
          const cardStart = Math.max(0, dotRatio - 0.065);
          const cardDur = Math.min(0.095, 1 - cardStart);

          // Marker border activates right as rocket reaches node
          master.to(
            dot,
            {
              borderColor: accent.border,
              scale: 1.06,
              duration: Math.min(0.06, 1 - markerStart),
              ease: "power1.out",
            },
            markerStart,
          );

          // Inner dot brightens smoothly
          master.to(
            dotCore,
            {
              opacity: 1,
              scale: 1,
              duration: Math.min(0.06, 1 - markerStart),
              ease: "power1.out",
            },
            markerStart,
          );

          // Soft radial glow develops smoothly as rocket passes node
          master.to(
            dotGlow,
            {
              opacity: 0.9,
              scale: 1,
              duration: Math.min(0.07, 1 - glowStart),
              ease: "power1.out",
            },
            glowStart,
          );

          // Horizontal connector illuminates from node toward card
          master.to(
            connectorFill,
            {
              scaleX: 1,
              opacity: 1,
              duration: Math.min(0.06, 1 - connectorStart),
              ease: "power1.out",
            },
            connectorStart,
          );

          // Restrained progressive card reveal synchronized to rocket reaching its node
          master.to(
            card,
            {
              opacity: 1,
              y: 0,
              borderColor: "rgba(100, 160, 255, 0.32)",
              duration: cardDur,
              ease: "power1.out",
            },
            cardStart,
          );

          // Stage number shifts softly to accent color
          master.to(
            number,
            {
              color: accent.color,
              duration: cardDur,
              ease: "power1.out",
            },
            cardStart,
          );
        });

        return undefined;
      },
      wrap,
    );

    const handleLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", handleLoad);

    return () => {
      window.removeEventListener("load", handleLoad);
      mm.revert();
    };
  }, []);

  return (
    <RevealSection className="process-section" label="Our process">
      <div className="home-section__inner">
        <SectionHeading
          eyebrow="HOW WE WORK"
          title="A thoughtful process, from first idea to launch."
          description="A clear path keeps collaboration focused at every stage."
          id="process-heading"
        />
        <div ref={timelineWrapRef} className="process-timeline-wrap">
          <div className="process-rail" aria-hidden="true">
            <span className="process-rail__track" />
            <span className="process-rail__fill" />
            <span className="process-rail__rocket">
              <RocketIcon />
            </span>
          </div>
          <ol className="process-timeline" aria-labelledby="process-heading">
            {processStages.map(({ number, title, description, icon }, index) => {
              const side = index % 2 === 0 ? "left" : "right";
              return (
                <li
                  className={`process-stage process-stage--${side} process-stage--${index + 1}`}
                  key={number}
                >
                  <span className="process-stage__connector" aria-hidden="true">
                    <span className="process-stage__connector-fill" />
                  </span>
                  <span className="process-stage__dot" aria-hidden="true">
                    <span className="process-stage__dot-glow" />
                    <span className="process-stage__dot-core" />
                  </span>
                  <article className="process-card">
                    <div className="process-card__header">
                      <span className="process-card__icon">
                        <Icon>{icon}</Icon>
                      </span>
                      <span className="process-card__number">{number}</span>
                    </div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="process-section__action" data-reveal>
          <Link to="/process" className="home-text-link">
            Explore our process <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </RevealSection>
  );
}

const strengths = [
  {
    number: "01",
    title: "Result-Oriented Team",
    description:
      "A team focused on practical digital solutions and business goals.",
    icon: (
      <Icon className="why-feature-row__icon-svg">
        <circle cx="12" cy="12" r="8.5" />
        <circle cx="12" cy="12" r="4.5" />
        <path d="m12 12 7-7m-4 0h4v4" />
      </Icon>
    ),
  },
  {
    number: "02",
    title: "Multi-Dimensional Digital Presence",
    description:
      "Website development and digital marketing solutions working together.",
    icon: (
      <Icon className="why-feature-row__icon-svg">
        <rect x="3" y="4" width="18" height="13" rx="2" />
        <path d="M8 21h8m-4-4v4m-5-13h6m-6 3h4m7-3v5" />
      </Icon>
    ),
  },
  {
    number: "03",
    title: "Customer-Centric Approach",
    description:
      "Solutions shaped around client requirements, budgets and timelines.",
    icon: (
      <Icon className="why-feature-row__icon-svg">
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20v-1a6.5 6.5 0 0 1 13 0v1m1-11.5a3.5 3.5 0 0 1 0 6.8m2 2.2a5.5 5.5 0 0 1 3 4.5" />
      </Icon>
    ),
  },
  {
    number: "04",
    title: "Planning & Ongoing Support",
    description:
      "From project planning and implementation to ongoing support, we stay involved throughout the journey.",
    icon: (
      <Icon className="why-feature-row__icon-svg">
        <path d="M3 14v-3a9 9 0 0 1 18 0v3" />
        <path d="M21 15a2 2 0 0 1-2 2h-1v-5h1a2 2 0 0 1 2 2v1ZM3 15a2 2 0 0 0 2 2h1v-5H5a2 2 0 0 0-2 2v1Z" />
        <path d="M17 17a5 5 0 0 1-5 5h-1" />
      </Icon>
    ),
  },
];

export function WhyChooseEneblur() {
  const sectionRef = useRef(null);
  const listRef = useRef(null);
  const previewRef = useRef(null);
  const rafRef = useRef(null);
  const pointerClientRef = useRef({ x: 0, y: 0, inside: false });
  const posRef = useRef({ tx: 0, ty: 0, cx: 0, cy: 0, init: false });
  const [activeIndex, setActiveIndex] = useState(null);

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

        const intro = section.querySelector(".why-section__intro");
        const graphic = section.querySelector(".why-section__graphic");
        const rows = Array.from(section.querySelectorAll(".why-feature-row"));

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 78%",
            once: true,
          },
        });

        if (intro) {
          tl.fromTo(
            intro.querySelectorAll(".home-section__eyebrow, h2"),
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              stagger: 0.1,
              ease: "power2.out",
            },
            0,
          );
        }

        if (graphic) {
          tl.fromTo(
            graphic,
            { opacity: 0, scale: 0.94 },
            {
              opacity: 1,
              scale: 1,
              duration: 0.75,
              ease: "power2.out",
            },
            0.18,
          );
        }

        if (rows.length) {
          tl.fromTo(
            rows,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              stagger: 0.1,
              ease: "power2.out",
            },
            0.16,
          );
        }

        return undefined;
      },
      section,
    );

    const handleScrollDismiss = () => {
      if (!pointerClientRef.current.inside || !listRef.current) return;
      const rect = listRef.current.getBoundingClientRect();
      const { x, y } = pointerClientRef.current;
      if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
        pointerClientRef.current.inside = false;
        posRef.current.init = false;
        setActiveIndex(null);
      }
    };

    window.addEventListener("scroll", handleScrollDismiss, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScrollDismiss);
      mm.revert();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const canHoverPreview = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const schedulePreviewMove = () => {
    if (rafRef.current !== null) return;
    let lastTime = null;

    const step = (now) => {
      const preview = previewRef.current;
      if (!preview) {
        rafRef.current = null;
        return;
      }
      const dt = lastTime === null ? 0.016 : Math.min(Math.max((now - lastTime) * 0.001, 0), 0.05);
      lastTime = now;
      const p = posRef.current;
      const damp = 1 - Math.exp(-15 * dt);
      p.cx += (p.tx - p.cx) * damp;
      p.cy += (p.ty - p.cy) * damp;

      preview.style.transform = `translate3d(${p.cx.toFixed(1)}px, ${p.cy.toFixed(1)}px, 0) translate(-50%, -50%)`;

      if (Math.abs(p.tx - p.cx) < 0.35 && Math.abs(p.ty - p.cy) < 0.35) {
        p.cx = p.tx;
        p.cy = p.ty;
        preview.style.transform = `translate3d(${p.cx.toFixed(1)}px, ${p.cy.toFixed(1)}px, 0) translate(-50%, -50%)`;
        rafRef.current = null;
        return;
      }

      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
  };

  const resolveActiveRow = (clientY) => {
    const list = listRef.current;
    if (!list) return null;
    const rows = Array.from(list.querySelectorAll(".why-feature-row"));
    let closestIdx = 0;
    let closestDist = Infinity;
    for (let i = 0; i < rows.length; i += 1) {
      const rect = rows[i].getBoundingClientRect();
      if (clientY >= rect.top && clientY <= rect.bottom) {
        return i;
      }
      const center = rect.top + rect.height * 0.5;
      const dist = Math.abs(clientY - center);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    }
    return closestIdx;
  };

  const handleListPointerMove = (event) => {
    if (event.pointerType !== "mouse" || !canHoverPreview()) return;
    pointerClientRef.current = { x: event.clientX, y: event.clientY, inside: true };

    const nextIdx = resolveActiveRow(event.clientY);
    if (nextIdx !== null) {
      setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
    }

    const previewEl = previewRef.current;
    const halfW = (previewEl?.offsetWidth || 320) * 0.5;
    const halfH = (previewEl?.offsetHeight || 216) * 0.5;
    const pad = 16;

    // Viewport-relative clamping keeps the fixed card completely inside screen & never clipped
    const targetX = Math.max(halfW + pad, Math.min(window.innerWidth - halfW - pad, event.clientX));
    const targetY = Math.max(halfH + pad, Math.min(window.innerHeight - halfH - pad, event.clientY));

    const p = posRef.current;
    p.tx = targetX;
    p.ty = targetY;

    if (!p.init) {
      p.cx = targetX;
      p.cy = targetY;
      p.init = true;
      if (previewEl) {
        previewEl.style.transform = `translate3d(${targetX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      return;
    }

    schedulePreviewMove();
  };

  const handleListPointerLeave = (event) => {
    if (event.pointerType !== "mouse") return;
    pointerClientRef.current.inside = false;
    setActiveIndex(null);
    posRef.current.init = false;
  };

  const handleRowClick = (index) => {
    if (canHoverPreview()) return;
    setActiveIndex((prev) => (prev === index ? null : index));
  };

  const activeStrength = activeIndex !== null ? strengths[activeIndex] : null;

  const previewPortal = (
    <div
      ref={previewRef}
      className={`why-preview-card${activeStrength ? " is-visible" : ""}`}
      aria-hidden="true"
    >
      <div className="why-preview-card__stack">
        {strengths.map(({ number, title, icon }, idx) => (
          <div
            key={number}
            className={`why-preview-card__slide why-preview-card__slide--${idx + 1}${
              activeIndex === idx ? " is-active" : ""
            }`}
          >
            <svg
              className="why-preview-card__motif"
              viewBox="0 0 140 140"
              fill="none"
              aria-hidden="true"
            >
              <ellipse
                cx="102"
                cy="96"
                rx="58"
                ry="26"
                transform="rotate(-24 102 96)"
                stroke="currentColor"
                strokeWidth="1.1"
                opacity="0.32"
              />
              <ellipse
                cx="102"
                cy="96"
                rx="38"
                ry="17"
                transform="rotate(28 102 96)"
                stroke="currentColor"
                strokeWidth="0.95"
                strokeDasharray="4 6"
                opacity="0.26"
              />
              <circle cx="122" cy="72" r="3" fill="currentColor" opacity="0.65" />
              <circle cx="72" cy="112" r="2.2" fill="currentColor" opacity="0.5" />
            </svg>
            <div className="why-preview-card__top">
              <span className="why-preview-card__num">{number}</span>
              <span className="why-preview-card__icon">{icon}</span>
            </div>
            <p className="why-preview-card__title">{title}</p>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      className="home-section why-section"
      aria-label="Why choose Eneblur"
      id="why-eneblur"
    >
      <div className="why-section__inner">
        <div className="why-section__intro">
          <p className="home-section__eyebrow why-section__eyebrow">
            WHY ENEBLUR
          </p>
          <h2>
            <span className="why-section__heading-line">A practical</span>{" "}
            <span className="why-section__heading-line">digital partner</span>{" "}
            <span className="why-section__heading-highlight">
              for your business.
            </span>
          </h2>
          <div className="why-section__graphic" aria-hidden="true">
            <span className="why-section__ambient" />
            <span className="why-section__orbit why-section__orbit--outer">
              <span className="why-section__orbit-dot why-section__orbit-dot--cyan" />
            </span>
            <span className="why-section__orbit why-section__orbit--inner">
              <span className="why-section__orbit-dot why-section__orbit-dot--violet" />
            </span>
            <span className="why-section__graphic-core">
              <span className="why-section__graphic-letter">E</span>
            </span>
          </div>
        </div>
        <ol
          ref={listRef}
          className="why-feature-rows"
          onPointerMove={handleListPointerMove}
          onPointerLeave={handleListPointerLeave}
        >
          {strengths.map(({ number, title, description, icon }, index) => (
            <li
              className={`why-feature-row${activeIndex === index ? " is-active" : ""}`}
              key={number}
              onClick={() => handleRowClick(index)}
            >
              <span className="why-feature-row__number">{number}</span>
              <div className="why-feature-row__copy">
                <h3 className="why-feature-row__title">{title}</h3>
                <p className="why-feature-row__description">{description}</p>
              </div>
              <span className="why-feature-row__icon" aria-hidden="true">
                {icon}
              </span>
            </li>
          ))}
        </ol>
      </div>

      {/* Render preview card in a body portal so it sits above SectionNav and never clips */}
      {typeof document !== "undefined" && createPortal(previewPortal, document.body)}
    </section>
  );
}

export function FinalCallToAction() {
  return (
    <RevealSection className="final-cta-section" label="Start a conversation">
      <div className="home-section__inner">
        <div className="final-cta-card">
          <div className="final-cta__content">
            <p
              className="home-section__eyebrow final-cta__eyebrow"
              data-reveal
              style={{ "--reveal-order": 0 }}
            >
              READY TO GROW?
            </p>
            <h2
              className="final-cta__heading"
              data-reveal
              style={{ "--reveal-order": 1 }}
            >
              LET&apos;S BUILD
              <br />
              <span>SOMETHING</span>
              <br />
              <span>GREAT.</span>
            </h2>
            <p
              className="final-cta__description"
              data-reveal
              style={{ "--reveal-order": 2 }}
            >
              Let&apos;s discuss your website, marketing or creative
              requirements and explore how Eneblur can help.
            </p>
            <Link
              to="/contact"
              className="final-cta__button"
              data-reveal
              style={{ "--reveal-order": 3 }}
            >
              Start a Conversation <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="final-cta__visual">
            <Suspense fallback={<div className="cta-sculpture" aria-hidden="true" />}>
              <CtaSculpture3D />
            </Suspense>
          </div>
        </div>
      </div>
    </RevealSection>
  );
}
