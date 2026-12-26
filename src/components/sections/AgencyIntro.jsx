import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "../../styles/AgencyIntro.css";

gsap.registerPlugin(ScrollTrigger);

const capabilities = [
  {
    label: "Digital Marketing",
    className: "agency-intro__capability--marketing",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M3 15.5h3V10H3v5.5Zm5.5 0h3V7h-3v8.5Zm5.5 0h3V4.5h-3v11Z"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="m3.5 8 4-2 3.25 1 4.75-3"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "Web Development",
    className: "agency-intro__capability--web",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="m7 4.5-4 5.5 4 5.5m6-11 4 5.5-4 5.5m-1.5-12-3 13"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "Creative Design",
    className: "agency-intro__capability--design",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="m4 14.8 1.1-4.1 7.8-7.8 4.2 4.2-7.8 7.8L5.2 16 4 14.8Z"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="m11.8 5 4.2 4.2M3.5 17h13"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    label: "Technology",
    className: "agency-intro__capability--technology",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <circle cx="10" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="4" cy="5" r="1.5" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="16" cy="5" r="1.5" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="4" cy="15" r="1.5" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="16" cy="15" r="1.5" stroke="currentColor" strokeWidth="1.3" />
        <path
          d="m5.2 6 3.1 2.7m3.4 0L14.8 6m-6.5 5.3L5.2 14m6.5-2.7 3.1 2.7"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>
    ),
  },
  {
    label: "Strategy",
    className: "agency-intro__capability--strategy",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.3" />
        <path
          d="m12.9 7.1-1.8 4-4 1.8 1.8-4 4-1.8Z"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

const pointerStyleProperties = [
  "--orb-rotate-x",
  "--orb-rotate-y",
  "--orb-light-offset-x",
  "--orb-light-offset-y",
  "--capability-x",
  "--capability-y",
];

function resetOrbPointerStyles(element) {
  pointerStyleProperties.forEach((property) => {
    element.style.removeProperty(property);
  });
}

function AgencyIntro({ planetJourneyActive = false }) {
  const sectionRef = useRef(null);
  const statsRef = useRef(null);
  const pointerFrameRef = useRef(null);
  const pointerCoordinatesRef = useRef({ x: 0, y: 0 });
  const pointerElementRef = useRef(null);
  const prefersReducedMotionRef = useRef(false);

  useLayoutEffect(() => {
    const stats = statsRef.current;
    if (!stats) return undefined;

    const counters = Array.from(
      stats.querySelectorAll("[data-count-target]"),
    );
    const showFinalValues = () => {
      counters.forEach((counter) => {
        counter.textContent = counter.dataset.countTarget;
      });
    };
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (motionQuery.matches || typeof IntersectionObserver === "undefined") {
      showFinalValues();
      return undefined;
    }

    let animationFrame = null;
    let hasStarted = false;
    let hasFinished = false;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || hasStarted) return;

      hasStarted = true;
      observer.disconnect();
      const startTime = performance.now();

      // Update text nodes directly so each animation frame avoids a React render.
      function updateCounters(timestamp) {
        const progress = Math.min((timestamp - startTime) / 2000, 1);
        const easedProgress = 1 - (1 - progress) ** 3;

        counters.forEach((counter) => {
          const target = Number(counter.dataset.countTarget);
          counter.textContent = String(Math.round(target * easedProgress));
        });

        if (progress < 1 && !hasFinished) {
          animationFrame = window.requestAnimationFrame(updateCounters);
          return;
        }

        hasFinished = true;
        animationFrame = null;
        showFinalValues();
      }

      animationFrame = window.requestAnimationFrame(updateCounters);
    }, { threshold: 0.2 });

    function handleMotionPreferenceChange(event) {
      if (!event.matches || hasFinished) return;

      hasFinished = true;
      observer.disconnect();
      if (animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = null;
      }
      showFinalValues();
    }

    motionQuery.addEventListener("change", handleMotionPreferenceChange);
    observer.observe(stats);

    return () => {
      observer.disconnect();
      motionQuery.removeEventListener("change", handleMotionPreferenceChange);
      if (animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
      }
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    prefersReducedMotionRef.current = motionQuery.matches;

    function handleMotionPreferenceChange(event) {
      prefersReducedMotionRef.current = event.matches;

      if (event.matches && pointerElementRef.current) {
        if (pointerFrameRef.current !== null) {
          window.cancelAnimationFrame(pointerFrameRef.current);
          pointerFrameRef.current = null;
        }

        resetOrbPointerStyles(pointerElementRef.current);
        pointerElementRef.current = null;
      }
    }

    motionQuery.addEventListener("change", handleMotionPreferenceChange);

    let hasEntered = false;
    const observer =
      section && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              section.classList.toggle(
                "agency-intro--in-view",
                entry.isIntersecting,
              );

              if (entry.isIntersecting && !hasEntered) {
                hasEntered = true;
                section.classList.add("agency-intro--visible");
              }
            },
            { threshold: 0.18 },
          )
        : null;

    if (section && !observer) {
      section.classList.add(
        "agency-intro--visible",
        "agency-intro--in-view",
      );
    }

    observer?.observe(section);
    return () => {
      observer?.disconnect();
      motionQuery.removeEventListener("change", handleMotionPreferenceChange);

      if (pointerFrameRef.current !== null) {
        window.cancelAnimationFrame(pointerFrameRef.current);
      }
    };
  }, []);

  function handleOrbPointerMove(event) {
    if (event.pointerType !== "mouse" || prefersReducedMotionRef.current) {
      return;
    }

    pointerCoordinatesRef.current.x = event.clientX;
    pointerCoordinatesRef.current.y = event.clientY;
    pointerElementRef.current = event.currentTarget;

    if (pointerFrameRef.current !== null) {
      return;
    }

    // Coalesce pointer events and write visual properties once per frame.
    pointerFrameRef.current = window.requestAnimationFrame(() => {
      pointerFrameRef.current = null;
      const element = pointerElementRef.current;

      if (!element) {
        return;
      }

      const bounds = element.getBoundingClientRect();
      const x = Math.max(
        -1,
        Math.min(
          1,
          ((pointerCoordinatesRef.current.x - bounds.left) / bounds.width -
            0.5) *
            2,
        ),
      );
      const y = Math.max(
        -1,
        Math.min(
          1,
          ((pointerCoordinatesRef.current.y - bounds.top) / bounds.height -
            0.5) *
            2,
        ),
      );
      const style = element.style;

      style.setProperty("--orb-rotate-x", `${-y * 4}deg`);
      style.setProperty("--orb-rotate-y", `${x * 5}deg`);
      style.setProperty("--orb-light-offset-x", `${x * 12}px`);
      style.setProperty("--orb-light-offset-y", `${y * 12}px`);
      style.setProperty("--capability-x", `${x * 3}px`);
      style.setProperty("--capability-y", `${y * 3}px`);
    });
  }

  function handleOrbPointerLeave(event) {
    if (pointerFrameRef.current !== null) {
      window.cancelAnimationFrame(pointerFrameRef.current);
      pointerFrameRef.current = null;
    }

    pointerElementRef.current = null;
    resetOrbPointerStyles(event.currentTarget);
  }

  // Scroll-linked staggered reveal of orbital rings & capability labels as the planet settles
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
        const labels = Array.from(
          section.querySelectorAll(".agency-intro__capability"),
        );
        const orbits = Array.from(
          section.querySelectorAll(".agency-intro__orbit"),
        );
        if (!labels.length) return undefined;

        if (isReduced) {
          gsap.set(labels, { opacity: 1, scale: 1, y: 0 });
          gsap.set(orbits, { opacity: 1, scale: 1 });
          return undefined;
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 44%",
            end: "top 4%",
            scrub: 0.45,
          },
        });

        tl.fromTo(
          orbits,
          { opacity: 0, scale: 0.86 },
          { opacity: 1, scale: 1, duration: 0.42, stagger: 0.08, ease: "power2.out" },
          0,
        );

        tl.fromTo(
          labels,
          { opacity: 0, scale: 0.82, y: 14 },
          { opacity: 1, scale: 1, y: 0, duration: 0.34, stagger: 0.13, ease: "power3.out" },
          0.38,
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
      aria-labelledby="agency-intro-heading"
      className={`agency-intro${planetJourneyActive ? " agency-intro--planet-journey" : ""}${
        typeof IntersectionObserver === "undefined"
          ? " agency-intro--visible agency-intro--in-view"
          : ""
      }`}
    >
      <div aria-hidden="true" className="agency-intro__backdrop" />

      <div className="agency-intro__layout">
        <div
          className="agency-intro__reveal agency-intro__visual"
          role="group"
          aria-label="Interactive digital agency orb and capabilities"
          onPointerMove={handleOrbPointerMove}
          onPointerLeave={handleOrbPointerLeave}
        >
          <div className="agency-intro__orb-scene">
            <div className="agency-intro__visual-glow" />
            <div className="agency-intro__orbit agency-intro__orbit--outer">
              <span className="agency-intro__orbit-particle" />
            </div>
            <div className="agency-intro__orbit agency-intro__orbit--middle">
              <span className="agency-intro__orbit-particle" />
            </div>
            <div className="agency-intro__orbit agency-intro__orbit--inner">
              <span className="agency-intro__orbit-particle" />
            </div>

            <svg
              aria-hidden="true"
              viewBox="0 0 480 480"
              className="agency-intro__connections"
            >
              <defs>
                <linearGradient
                  id="agency-intro-energy"
                  x1="20"
                  y1="240"
                  x2="460"
                  y2="240"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#22d3ee" stopOpacity="0.18" />
                  <stop offset="0.5" stopColor="#7c3aed" stopOpacity="0.58" />
                  <stop offset="1" stopColor="#60a5fa" stopOpacity="0.28" />
                </linearGradient>
                <linearGradient
                  id="agency-intro-plane-a"
                  x1="36"
                  y1="140"
                  x2="444"
                  y2="340"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#35c9dc" stopOpacity="0.46" />
                  <stop offset="0.5" stopColor="#3868f5" stopOpacity="0.18" />
                  <stop offset="1" stopColor="#9138e8" stopOpacity="0.42" />
                </linearGradient>
              </defs>
              {/* Layered elliptical orbital planes matching the Hero's 3D planetary system */}
              <ellipse
                cx="240"
                cy="240"
                rx="206"
                ry="108"
                transform="rotate(-22 240 240)"
                stroke="url(#agency-intro-plane-a)"
                strokeWidth="1.2"
                strokeDasharray="none"
              />
              <ellipse
                cx="240"
                cy="240"
                rx="184"
                ry="88"
                transform="rotate(28 240 240)"
                stroke="rgba(168, 85, 247, 0.34)"
                strokeWidth="1"
                strokeDasharray="4 7"
              />
              {/* Delicate trajectory lines & luminous anchor nodes connecting the 5 services */}
              <path d="M240 240 240 42M240 240 436 128M240 240 436 352M240 240 240 438M240 240 44 240" />
              <circle cx="240" cy="42" r="3.5" />
              <circle cx="436" cy="128" r="3.5" />
              <circle cx="436" cy="352" r="3.5" />
              <circle cx="240" cy="438" r="3.5" />
              <circle cx="44" cy="240" r="3.5" />
            </svg>

            <div className="agency-intro__core">
              <span className="agency-intro__sphere-light" aria-hidden="true" />
              <span className="agency-intro__core-label">ENEBLUR</span>
            </div>

            <div className="agency-intro__particles" aria-hidden="true">
              <span className="agency-intro__particle agency-intro__particle--one" />
              <span className="agency-intro__particle agency-intro__particle--two" />
              <span className="agency-intro__particle agency-intro__particle--three" />
              <span className="agency-intro__particle agency-intro__particle--four" />
              <span className="agency-intro__particle agency-intro__particle--five" />
            </div>

            <ul
              className="agency-intro__capabilities"
              aria-label="Agency capabilities"
            >
              {capabilities.map(({ label, className, icon }) => (
                <li
                  key={label}
                  className={`agency-intro__capability ${className}`}
                >
                  {icon}
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="agency-intro__content">
          <p className="agency-intro__reveal agency-intro__eyebrow">
            HUBBALLI-BASED · 10+ YEARS OF EXPERIENCE
          </p>

          <h2
            id="agency-intro-heading"
            className="agency-intro__reveal agency-intro__heading"
          >
            Web Development &amp; Digital Marketing,{" "}
            <span className="agency-intro__gradient">
              Built Around Your Business.
            </span>
          </h2>

          <p className="agency-intro__reveal agency-intro__description">
            Eneblur Consulting helps businesses strengthen their digital
            presence through website development, digital marketing and
            creative communication. Its services bring together practical
            technology, thoughtful design and digital marketing solutions to
            help businesses connect with their audiences.
          </p>

          <Link
            to="/about"
            className="agency-intro__reveal agency-intro__cta agency-cta"
          >
            Learn More About Eneblur
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="agency-intro__arrow"
            >
              <path
                d="M3.75 10h12.5m0 0-5.25-5.25M16.25 10 11 15.25"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>
      </div>
      <ul
        ref={statsRef}
        className="agency-intro__stats"
        aria-label="Eneblur company statistics"
      >
        <li className="agency-intro__stat">
          <strong aria-label="80+">
            <span aria-hidden="true" data-count-target="80">0</span>+
          </strong>
          <span>Websites Designed</span>
        </li>
        <li className="agency-intro__stat">
          <strong aria-label="40+">
            <span aria-hidden="true" data-count-target="40">0</span>+
          </strong>
          <span>Social Media Accounts</span>
        </li>
        <li className="agency-intro__stat">
          <strong aria-label="₹5L">
            ₹<span aria-hidden="true" data-count-target="5">0</span>L
          </strong>
          <span>Ads Managed</span>
        </li>
        <li className="agency-intro__stat">
          <strong aria-label="40+">
            <span aria-hidden="true" data-count-target="40">0</span>+
          </strong>
          <span>SEO &amp; GMB Clients</span>
        </li>
      </ul>
    </section>
  );
}

export default AgencyIntro;
