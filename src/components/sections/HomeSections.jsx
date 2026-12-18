import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "../../styles/HomeSections.css";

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
          {services.map(({ title, description, icon }, index) => (
            <Link
              to="/services"
              className={`service-card service-card--${index + 1}`}
              data-reveal
              style={{ "--reveal-order": index }}
              key={title}
            >
              <span className="service-card__topline">
                <span className="service-card__icon">
                  <Icon>{icon}</Icon>
                </span>
                <span className="service-card__index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </span>
              <h3>{title}</h3>
              <p>{description}</p>
              <span className="service-card__link">
                <span>Explore service</span>
                <span className="service-card__arrow" aria-hidden="true">
                  ↗
                </span>
              </span>
            </Link>
          ))}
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
        <div className="projects-grid" aria-labelledby="projects-heading">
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

export function OurProcess() {
  return (
    <RevealSection className="process-section" label="Our process">
      <div className="home-section__inner">
        <SectionHeading
          eyebrow="HOW WE WORK"
          title="A thoughtful process, from first idea to launch."
          description="A clear path keeps collaboration focused at every stage."
          id="process-heading"
        />
        <ol
          className="process-timeline"
          aria-labelledby="process-heading"
          data-reveal
        >
          {processStages.map(({ number, title, description, icon }, index) => (
            <li
              className="process-stage"
              data-reveal
              style={{ "--reveal-order": index }}
              key={number}
            >
              <span className="process-stage__marker">
                <Icon>{icon}</Icon>
              </span>
              <span className="process-stage__number">{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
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
  return (
    <RevealSection
      className="why-section"
      label="Why choose Eneblur"
      id="why-eneblur"
    >
      <div className="why-section__inner">
        <div className="why-section__intro" data-reveal>
          <p className="home-section__eyebrow">WHY ENEBLUR</p>
          <h2>
            <span className="why-section__heading-line">A practical</span>{" "}
            <span className="why-section__heading-line">digital partner</span>{" "}
            <span className="why-section__heading-highlight">
              for your business.
            </span>
          </h2>
          <div className="why-section__graphic" aria-hidden="true">
            <span className="why-section__graphic-orbit" />
            <span className="why-section__graphic-core">
              <span className="why-section__graphic-letter">E</span>
            </span>
            <span className="why-section__graphic-caption">
              WEBSITES + DIGITAL MARKETING
            </span>
          </div>
        </div>
        <ol className="why-feature-rows">
          {strengths.map(({ number, title, description, icon }, index) => (
            <li
              className="why-feature-row"
              data-number={number}
              data-reveal
              style={{ "--reveal-order": index }}
              key={number}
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
    </RevealSection>
  );
}

export function FinalCallToAction() {
  return (
    <RevealSection className="final-cta-section" label="Start a conversation">
      <div className="home-section__inner">
        <div className="final-cta">
          <div className="final-cta__content">
            <p
              className="home-section__eyebrow final-cta__eyebrow"
              data-reveal
              style={{ "--reveal-order": 0 }}
            >
              LET&apos;S TALK ABOUT YOUR NEXT STEP
            </p>
            <h2
              className="final-cta__heading"
              data-reveal
              style={{ "--reveal-order": 1 }}
            >
              Ready to Grow{" "}
              <span>Your Digital Presence?</span>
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
            <p
              className="final-cta__secondary"
              data-reveal
              style={{ "--reveal-order": 4 }}
            >
              Based in Hubballi, working with businesses across industries.
            </p>
          </div>
        </div>
      </div>
    </RevealSection>
  );
}
