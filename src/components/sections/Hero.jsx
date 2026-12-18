import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "../../styles/Hero.css";

function Hero() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) {
      return undefined;
    }

    if (typeof IntersectionObserver === "undefined") {
      section.classList.add("hero-section--in-view");
      return undefined;
    }

    // Let CSS pause ambient animations offscreen without rerendering React.
    const observer = new IntersectionObserver(
      ([entry]) => {
        section.classList.toggle(
          "hero-section--in-view",
          entry.isIntersecting,
        );
      },
      { threshold: 0.08 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-labelledby="hero-heading"
      className={`hero-section relative isolate min-h-[calc(100svh-4rem)] overflow-hidden bg-[#070d19] text-[#f8fafc] lg:min-h-[calc(100svh-4.75rem)]${
        typeof IntersectionObserver === "undefined"
          ? " hero-section--in-view"
          : ""
      }`}
    >
      <div
        aria-hidden="true"
        className="hero-mesh pointer-events-none absolute inset-0 -z-10"
      />
      <div
        aria-hidden="true"
        className="hero-ambient-orb hero-ambient-orb--blue pointer-events-none absolute -left-32 top-12 -z-10 h-80 w-80 rounded-full bg-[#2563eb]/12 blur-[56px] sm:blur-[80px]"
      />
      <div
        aria-hidden="true"
        className="hero-ambient-orb hero-ambient-orb--violet pointer-events-none absolute -right-36 bottom-0 -z-10 h-96 w-96 rounded-full bg-[#7c3aed]/12 blur-[64px] sm:blur-[96px]"
      />

      <div className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 sm:py-16 md:gap-12 lg:min-h-[calc(100svh-4.75rem)] lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:px-8 lg:py-12">
        <div className="relative z-10 mx-auto w-full max-w-2xl lg:mx-0">
          <div className="hero-enter hero-enter--1 inline-flex w-fit max-w-full items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.035] px-3.5 py-2 text-[0.68rem] font-semibold leading-5 tracking-[0.08em] text-cyan-100/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur-sm sm:text-xs">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#22d3ee]/60 blur-[3px]" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#22d3ee]" />
            </span>
            <span className="min-w-0">
              Designing Digital Success for Startups and Enterprises
            </span>
          </div>

          <h1
            id="hero-heading"
            className="mt-7 max-w-[18ch] text-[clamp(2.125rem,4.7vw,4.25rem)] font-semibold leading-[1.08] tracking-[-0.045em] text-[#f8fafc] sm:mt-8 sm:text-[clamp(2.5rem,4.7vw,4.25rem)]"
          >
            <span className="hero-heading-reveal hero-heading-reveal--first block">
              Build a Stronger
            </span>{" "}
            <span className="hero-gradient-text block">
              Digital Presence.
            </span>
          </h1>

          <p className="hero-enter hero-enter--3 mt-6 max-w-xl text-base leading-7 text-[#94a3b8] sm:mt-7 sm:text-[17px] sm:leading-7">
            From professional websites to digital marketing and creative
            communication, we help businesses bring their ideas to life.
          </p>

          <div className="hero-enter hero-enter--4 mt-8 flex flex-col gap-3 min-[430px]:flex-row sm:mt-9">
            <Link
              to="/services"
              className="group agency-cta inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full px-6 text-sm font-semibold text-[#f8fafc] min-[430px]:w-auto"
            >
              Explore Our Services
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className="h-4 w-4"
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
            <Link
              to="/projects"
              className="group inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full border border-white/15 bg-white/[0.035] px-6 text-sm font-semibold text-[#f8fafc] backdrop-blur-sm transition duration-200 hover:border-cyan-200/30 hover:bg-white/[0.065] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070d19] motion-reduce:transition-none min-[430px]:w-auto"
            >
              View Our Work
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
              >
                <path
                  d="M6 14 14 6m0 0H7m7-0v7"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </div>
        </div>

        <figure
          role="img"
          aria-label="Abstract digital experience illustration with a glowing orb and layered interface elements"
          className="hero-enter hero-enter--3 relative mx-auto aspect-square w-full max-w-[32rem] lg:ml-auto"
        >
          <div className="hero-visual-scene absolute inset-0 overflow-hidden rounded-[2rem] sm:rounded-[2.5rem]">
            <div
              aria-hidden="true"
              className="absolute inset-[7%] rounded-full border border-white/[0.07]"
            />
            <div
              aria-hidden="true"
              className="hero-orbit absolute inset-[15%] rounded-full border border-dashed border-blue-100/[0.12]"
            >
              <span className="absolute -left-1 top-[34%] h-2 w-2 rounded-full bg-cyan-200 shadow-[0_0_16px_rgba(103,232,249,0.95)]" />
              <span className="absolute -right-1 bottom-[25%] h-1.5 w-1.5 rounded-full bg-violet-200 shadow-[0_0_14px_rgba(196,181,253,0.9)]" />
            </div>
            <div
              aria-hidden="true"
              className="absolute inset-[24%] rounded-full border border-white/[0.06]"
            />
            <div
              aria-hidden="true"
              className="hero-orb absolute left-1/2 top-1/2 h-[62%] w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full"
            />

            <div className="hero-float hero-float--slow absolute left-[2%] top-[12%] hidden max-w-[40%] items-center gap-2.5 rounded-2xl border border-white/15 bg-slate-900/65 px-3 py-2.5 shadow-[0_16px_40px_rgba(2,6,23,0.35)] backdrop-blur-md sm:flex lg:hidden xl:flex sm:gap-3 sm:px-4 sm:py-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-400/25 to-cyan-300/10 text-cyan-100 ring-1 ring-white/10">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  className="h-4 w-4"
                >
                  <path
                    d="m10 2 1.75 5.25L17 9l-5.25 1.75L10 16l-1.75-5.25L3 9l5.25-1.75L10 2Z"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="min-w-0">
                <span className="block text-[0.58rem] font-medium tracking-[0.16em] text-slate-400 sm:text-[0.62rem]">
                  MADE FOR
                </span>
                <span className="mt-0.5 block truncate text-[0.7rem] font-medium text-white sm:text-xs">
                  What&apos;s next
                </span>
              </span>
            </div>

            <div className="hero-float absolute right-[2%] top-[12%] hidden max-w-[40%] items-center gap-2 rounded-full border border-white/15 bg-slate-900/65 px-3 py-2.5 shadow-[0_16px_40px_rgba(2,6,23,0.35)] backdrop-blur-md sm:flex lg:hidden xl:flex sm:gap-2.5 sm:px-4">
              <span className="hero-indicator-dot h-2 w-2 shrink-0 rounded-full bg-[#22d3ee] shadow-[0_0_12px_rgba(34,211,238,0.65)]" />
              <span className="truncate text-[0.65rem] font-medium text-slate-100 sm:text-xs">
                Ideas in motion
              </span>
            </div>

            <div className="absolute left-1/2 top-1/2 z-10 w-[78%] max-w-[21rem] -translate-x-1/2 -translate-y-1/2 sm:w-[68%]">
              <div className="hero-glass-panel hero-dashboard-float w-full rounded-[1.4rem] border border-white/[0.13] bg-[#0b1428]/90 p-4 shadow-[0_24px_70px_rgba(2,6,23,0.48),inset_0_1px_0_rgba(255,255,255,0.07)] backdrop-blur-lg sm:rounded-[1.65rem] sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563eb] to-[#7c3aed] shadow-[0_5px_18px_rgba(37,99,235,0.24)]">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 20 20"
                        fill="none"
                        className="h-4 w-4 text-white"
                      >
                        <path
                          d="M4 13.5 8 9.5l2.5 2.5L16 6.5M11.5 6.5H16v4.5"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <span className="truncate text-[0.6rem] font-semibold tracking-[0.15em] text-slate-300 sm:text-[0.68rem]">
                      ENEBLUR / DIGITAL
                    </span>
                  </div>
                  <span className="hero-indicator-dot h-1.5 w-1.5 shrink-0 rounded-full bg-[#22d3ee] shadow-[0_0_12px_rgba(34,211,238,0.7)]" />
                </div>

                <h2 className="mt-4 text-lg font-medium tracking-[-0.04em] text-white sm:mt-5 sm:text-xl">
                  Web &amp; digital marketing
                </h2>
                <p className="mt-1 text-[0.68rem] leading-5 text-slate-400 sm:text-xs">
                  Design, visibility and creative communication.
                </p>

                <div
                  aria-hidden="true"
                  className="relative mt-4 flex h-14 items-end gap-1.5 overflow-hidden rounded-xl border border-white/[0.07] bg-gradient-to-b from-white/[0.035] to-transparent px-3 pt-2 sm:mt-5 sm:h-16 sm:gap-2"
                >
                  <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-white/[0.08]" />
                  <span className="h-[34%] flex-1 rounded-t-sm bg-gradient-to-t from-blue-600/20 to-blue-300/60" />
                  <span className="h-[48%] flex-1 rounded-t-sm bg-gradient-to-t from-blue-600/25 to-cyan-200/65" />
                  <span className="h-[42%] flex-1 rounded-t-sm bg-gradient-to-t from-blue-600/25 to-indigo-300/65" />
                  <span className="h-[72%] flex-1 rounded-t-sm bg-gradient-to-t from-indigo-600/30 to-blue-200/70" />
                  <span className="h-[61%] flex-1 rounded-t-sm bg-gradient-to-t from-blue-600/25 to-cyan-200/65" />
                  <span className="h-[88%] flex-1 rounded-t-sm bg-gradient-to-t from-violet-600/35 to-violet-200/75" />
                  <span className="h-[78%] flex-1 rounded-t-sm bg-gradient-to-t from-blue-600/30 to-blue-200/70" />
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 text-[0.54rem] font-medium tracking-[0.12em] text-slate-500 sm:text-[0.6rem]">
                  <span>WEBSITES</span>
                  <span className="h-px flex-1 bg-gradient-to-r from-blue-300/30 via-violet-300/30 to-transparent" />
                  <span>MARKETING</span>
                </div>
              </div>
            </div>

            <div className="hero-float hero-float--slow absolute bottom-[7%] left-[2%] hidden max-w-[43%] items-center gap-2.5 rounded-2xl border border-white/15 bg-slate-900/65 px-3 py-2.5 shadow-[0_16px_40px_rgba(2,6,23,0.35)] backdrop-blur-md sm:flex lg:hidden xl:flex sm:gap-3 sm:px-4 sm:py-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-400/10 text-violet-200 ring-1 ring-violet-200/15">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  className="h-4 w-4"
                >
                  <path
                    d="M5 5.5h10M5 10h6M5 14.5h8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <circle cx="14.5" cy="10" r="1" fill="currentColor" />
                </svg>
              </span>
              <span className="min-w-0">
                <span className="block text-[0.58rem] font-medium tracking-[0.16em] text-slate-400 sm:text-[0.62rem]">
                  BUILT WITH
                </span>
                <span className="mt-0.5 block truncate text-[0.7rem] font-medium text-white sm:text-xs">
                  Purpose &amp; precision
                </span>
              </span>
            </div>

            <div className="hero-float absolute bottom-[7%] right-[2%] hidden max-w-[40%] items-center gap-2 rounded-full border border-white/15 bg-slate-900/65 px-3 py-2.5 shadow-[0_16px_40px_rgba(2,6,23,0.35)] backdrop-blur-md sm:flex lg:hidden xl:flex sm:gap-2.5 sm:px-4">
              <span className="flex -space-x-1" aria-hidden="true">
                <span className="h-4 w-4 rounded-full border border-[#111a2b] bg-blue-300" />
                <span className="h-4 w-4 rounded-full border border-[#111a2b] bg-violet-300" />
                <span className="h-4 w-4 rounded-full border border-[#111a2b] bg-cyan-200" />
              </span>
              <span className="truncate text-[0.65rem] font-medium text-slate-100 sm:text-xs">
                One clear vision
              </span>
            </div>
          </div>
        </figure>
      </div>
    </section>
  );
}

export default Hero;
