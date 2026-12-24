import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "../../styles/WhoWeAre.css";

gsap.registerPlugin(ScrollTrigger);

const pillars = [
  {
    index: "01",
    label: "Hubballi Roots",
    detail:
      "Based in Hubballi, Karnataka, India, partnering with startups and established businesses across industries and regions.",
  },
  {
    index: "02",
    label: "Digital Expertise",
    detail:
      "Website development, mobile apps, SEO, social media marketing, graphic design, and branding brought together cleanly.",
  },
  {
    index: "03",
    label: "Proven Track Record",
    detail:
      "10+ years of experience delivering 80+ websites, managing 40+ social media accounts, and supporting 40+ SEO & GMB clients.",
  },
];

function WhoWeAre() {
  const sectionRef = useRef(null);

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
          section.querySelectorAll(".who-we-are__reveal"),
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: {
              trigger: section,
              start: "top 76%",
              once: true,
            },
          },
        );

        const layerBack = section.querySelector(".who-we-are__layer--back");
        const layerMid = section.querySelector(".who-we-are__layer--mid");
        const badges = section.querySelectorAll(".who-we-are__chip");

        if (layerBack) {
          gsap.fromTo(
            layerBack,
            { y: 24, rotate: -4 },
            {
              y: -24,
              rotate: 4,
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

        if (layerMid) {
          gsap.fromTo(
            layerMid,
            { y: -18 },
            {
              y: 18,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.5,
              },
            },
          );
        }

        badges.forEach((badge, idx) => {
          const offset = idx % 2 === 0 ? 18 : -16;
          gsap.fromTo(
            badge,
            { y: offset },
            {
              y: -offset,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.55,
              },
            },
          );
        });

        return undefined;
      },
      section,
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="who-we-are"
      className="who-we-are"
      aria-labelledby="who-we-are-heading"
    >
      <div className="who-we-are__ambient" aria-hidden="true" />

      <div className="who-we-are__inner">
        <div className="who-we-are__visual" aria-hidden="true">
          <div className="who-we-are__composition">
            {/* Back orbital geometric layer */}
            <svg
              className="who-we-are__layer who-we-are__layer--back"
              viewBox="0 0 480 480"
              fill="none"
            >
              <defs>
                <linearGradient id="wwa-grad-a" x1="0" y1="0" x2="480" y2="480">
                  <stop stopColor="#3868f5" stopOpacity="0.4" />
                  <stop offset="0.55" stopColor="#9138e8" stopOpacity="0.28" />
                  <stop offset="1" stopColor="#35c9dc" stopOpacity="0.34" />
                </linearGradient>
                <linearGradient id="wwa-grad-b" x1="480" y1="0" x2="0" y2="480">
                  <stop stopColor="#35c9dc" stopOpacity="0.22" />
                  <stop offset="1" stopColor="#3868f5" stopOpacity="0.06" />
                </linearGradient>
              </defs>
              <circle
                cx="240"
                cy="240"
                r="198"
                stroke="url(#wwa-grad-a)"
                strokeWidth="1.2"
                strokeDasharray="6 8"
              />
              <circle
                cx="240"
                cy="240"
                r="142"
                stroke="url(#wwa-grad-a)"
                strokeWidth="1"
              />
              <path
                d="M68 240H412M240 68V412M118 118L362 362M362 118L118 362"
                stroke="url(#wwa-grad-b)"
                strokeWidth="1"
              />
              <circle cx="240" cy="42" r="5" fill="#35c9dc" />
              <circle cx="438" cy="240" r="4.5" fill="#9138e8" />
              <circle cx="240" cy="438" r="4.5" fill="#3868f5" />
              <circle cx="42" cy="240" r="4" fill="#35c9dc" />
            </svg>

            {/* Layered architectural shapes */}
            <div className="who-we-are__layer who-we-are__layer--mid">
              <span className="who-we-are__shape who-we-are__shape--violet" />
              <span className="who-we-are__shape who-we-are__shape--blue" />
              <span className="who-we-are__shape who-we-are__shape--core">
                <span className="who-we-are__core-mark">E</span>
              </span>
            </div>

            {/* Frosted glass identity chips */}
            <div className="who-we-are__chip who-we-are__chip--top">
              <span className="who-we-are__chip-dot who-we-are__chip-dot--cyan" />
              <div>
                <strong>Hubballi, India</strong>
                <span>Karnataka Roots</span>
              </div>
            </div>

            <div className="who-we-are__chip who-we-are__chip--right">
              <span className="who-we-are__chip-dot who-we-are__chip-dot--blue" />
              <div>
                <strong>10+ Years</strong>
                <span>Agency Experience</span>
              </div>
            </div>

            <div className="who-we-are__chip who-we-are__chip--bottom">
              <span className="who-we-are__chip-dot who-we-are__chip-dot--violet" />
              <div>
                <strong>Web · Apps · Marketing</strong>
                <span>Connected Digital Craft</span>
              </div>
            </div>
          </div>
        </div>

        <div className="who-we-are__content">
          <p className="who-we-are__reveal who-we-are__eyebrow">WHO WE ARE</p>

          <h2
            id="who-we-are-heading"
            className="who-we-are__reveal who-we-are__heading"
          >
            Rooted in Hubballi,{" "}
            <span className="who-we-are__accent">
              focused on meaningful digital growth.
            </span>
          </h2>

          <p className="who-we-are__reveal who-we-are__lead">
            Eneblur Consulting is a digital solutions and creative agency based
            in Hubballi, Karnataka, India. With over 10+ years of experience,
            we help businesses build and strengthen their digital presence
            through practical technology, thoughtful design, and focused
            marketing.
          </p>

          <p className="who-we-are__reveal who-we-are__body">
            From responsive websites and mobile applications to search engine
            optimization, social media marketing, graphic design, and branding,
            our work connects creativity with real business goals across
            education, healthcare, hospitality, real estate, engineering, and
            beyond.
          </p>

          <dl className="who-we-are__pillars">
            {pillars.map(({ index, label, detail }) => (
              <div key={index} className="who-we-are__reveal who-we-are__pillar">
                <span className="who-we-are__pillar-index" aria-hidden="true">
                  {index}
                </span>
                <div className="who-we-are__pillar-copy">
                  <dt>{label}</dt>
                  <dd>{detail}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

export default WhoWeAre;
