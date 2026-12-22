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
      className={`hero-section relative isolate min-h-[100svh] overflow-x-clip overflow-y-hidden bg-[#f3f1fb] text-[#171a35]${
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
        className="hero-ambient-orb hero-ambient-orb--blue pointer-events-none absolute -left-32 top-10 -z-10 h-72 w-72 rounded-full bg-[#3868f5]/12 blur-[68px] sm:h-80 sm:w-80 sm:blur-[92px]"
      />
      <div
        aria-hidden="true"
        className="hero-ambient-orb hero-ambient-orb--violet pointer-events-none absolute -right-36 bottom-0 -z-10 h-80 w-80 rounded-full bg-[#9138e8]/11 blur-[74px] sm:h-96 sm:w-96 sm:blur-[108px]"
      />

      <div className="mx-auto grid min-h-[100svh] max-w-7xl grid-cols-1 items-center gap-10 px-4 pb-12 pt-24 sm:px-6 sm:pb-16 sm:pt-28 md:gap-12 lg:grid-cols-[1.06fr_0.94fr] lg:gap-8 lg:px-8 lg:pb-14 lg:pt-28 xl:gap-12 2xl:max-w-[82rem]">
        <div className="relative z-10 mx-auto w-full max-w-2xl text-left lg:mx-0">
          <div className="hero-enter hero-enter--1 inline-flex w-fit max-w-full items-center gap-2.5 rounded-2xl bg-white/80 px-3.5 py-2 text-[0.68rem] font-semibold leading-5 tracking-[0.06em] text-[#2f5ee8] shadow-[0_4px_16px_rgba(16,21,43,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md sm:text-xs">
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              <span className="hero-indicator-dot absolute inline-flex h-full w-full rounded-full bg-[#35c9dc]/60 blur-[3px]" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#35c9dc]" />
            </span>
            <span className="min-w-0">
              Designing Digital Success for Startups and Enterprises
            </span>
          </div>

          <h1
            id="hero-heading"
            className="mt-6 max-w-[16ch] text-[clamp(2.1rem,4.4vw,4.15rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-[#171a35] sm:mt-8"
          >
            <span className="hero-heading-reveal hero-heading-reveal--first block">
              Build a Stronger
            </span>{" "}
            <span className="hero-gradient-text block">
              Digital Presence.
            </span>
          </h1>

          <p className="hero-enter hero-enter--3 mt-5 max-w-[52ch] text-[0.975rem] leading-[1.7] text-[#464e6e] sm:mt-6 sm:text-[1.0625rem]">
            From professional websites to digital marketing and creative
            communication, we help businesses bring their ideas to life.
          </p>

          <div className="hero-enter hero-enter--4 mt-8 flex flex-col gap-3 min-[430px]:flex-row sm:mt-9 sm:gap-3.5">
            <Link
              to="/services"
              className="group agency-cta hero-primary-cta inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full px-6 text-sm font-semibold text-[#f7f7ff] min-[430px]:w-auto"
            >
              Explore Our Services
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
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
              className="group hero-secondary-cta inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full border border-[#171a35]/14 bg-white/82 px-6 text-sm font-semibold text-[#171a35] shadow-[0_6px_18px_rgba(16,21,43,0.06),inset_0_1px_0_rgba(255,255,255,0.92)] backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-[#3868f5]/38 hover:bg-white hover:shadow-[0_10px_24px_rgba(56,104,245,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3868f5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#eaeefc] motion-reduce:transition-none min-[430px]:w-auto"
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
          className="hero-visual-enter relative mx-auto aspect-square w-full max-w-[22.5rem] sm:max-w-[28rem] lg:ml-auto lg:mr-0 lg:max-w-[27.5rem] xl:max-w-[31rem] 2xl:max-w-[32.5rem]"
        >
          <div className="hero-visual-scene absolute inset-0 overflow-hidden rounded-[1.85rem] sm:rounded-[2.4rem]">
            <div
              aria-hidden="true"
              className="absolute inset-[7%] rounded-full border border-[#171a35]/[0.07]"
            />
            <div
              aria-hidden="true"
              className="hero-orbit absolute inset-[14%] rounded-full border border-dashed border-[#3868f5]/[0.22]"
            >
              <span className="hero-particle absolute -left-1 top-[34%] h-2 w-2 rounded-full bg-[#35c9dc] shadow-[0_0_12px_rgba(53,201,220,0.7)]" />
              <span className="hero-particle hero-particle--delayed absolute -right-1 bottom-[25%] h-1.5 w-1.5 rounded-full bg-[#9138e8] shadow-[0_0_10px_rgba(145,56,232,0.6)]" />
            </div>
            <div
              aria-hidden="true"
              className="absolute inset-[24%] rounded-full border border-[#171a35]/[0.06]"
            />
            <div
              aria-hidden="true"
              className="hero-orb absolute left-1/2 top-1/2 h-[62%] w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full"
            />

            <div className="hero-float hero-float--slow absolute left-[4%] top-[6%] hidden max-w-[46%] items-center gap-2 rounded-2xl bg-white/86 px-2.5 py-2 shadow-[0_12px_28px_rgba(16,21,43,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-md sm:flex sm:gap-2.5 sm:px-3 sm:py-2 xl:left-[3%] xl:top-[7%] xl:gap-3 xl:px-3.5 xl:py-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#3868f5]/15 to-[#35c9dc]/18 text-[#3868f5] ring-1 ring-[#3868f5]/15 xl:h-8 xl:w-8">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  className="h-3.5 w-3.5 xl:h-4 xl:w-4"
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
                <span className="block text-[0.54rem] font-medium tracking-[0.14em] text-[#6d7594] xl:text-[0.6rem]">
                  MADE FOR
                </span>
                <span className="mt-0.5 block truncate text-[0.68rem] font-semibold text-[#171a35] xl:text-xs">
                  What&apos;s next
                </span>
              </span>
            </div>

            <div className="hero-float absolute right-[4%] top-[7%] hidden max-w-[44%] items-center gap-2 rounded-full bg-white/86 px-3 py-2 shadow-[0_12px_28px_rgba(16,21,43,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-md sm:flex sm:gap-2 xl:right-[3%] xl:top-[8%] xl:px-3.5 xl:py-2.5">
              <span className="hero-indicator-dot h-2 w-2 shrink-0 rounded-full bg-[#35c9dc] shadow-[0_0_10px_rgba(53,201,220,0.65)]" />
              <span className="truncate text-[0.65rem] font-medium text-[#171a35] xl:text-xs">
                Ideas in motion
              </span>
            </div>

            <div className="absolute left-1/2 top-1/2 z-10 w-[82%] max-w-[21rem] -translate-x-1/2 -translate-y-1/2 sm:w-[70%]">
              <div className="hero-glass-panel hero-dashboard-float w-full rounded-[1.4rem] border border-[rgba(100,160,255,0.22)] bg-white/86 p-4 shadow-[0_24px_60px_rgba(16,21,43,0.11),inset_0_1px_0_rgba(255,255,255,0.96)] backdrop-blur-xl sm:rounded-[1.65rem] sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#3868f5] to-[#9138e8] shadow-[0_6px_18px_rgba(56,104,245,0.3)]">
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
                    <span className="truncate text-[0.6rem] font-semibold tracking-[0.15em] text-[#464e6e] sm:text-[0.68rem]">
                      ENEBLUR / DIGITAL
                    </span>
                  </div>
                  <span className="hero-indicator-dot h-1.5 w-1.5 shrink-0 rounded-full bg-[#35c9dc] shadow-[0_0_8px_rgba(53,201,220,0.65)]" />
                </div>

                <p className="mt-4 font-heading text-lg font-semibold tracking-[-0.035em] !text-[#171a35] sm:mt-5 sm:text-xl">
                  Web &amp; digital marketing
                </p>
                <p className="mt-1 text-[0.68rem] leading-5 text-[#50597a] sm:text-xs">
                  Design, visibility and creative communication.
                </p>

                <div
                  aria-hidden="true"
                  className="relative mt-4 flex h-14 items-end gap-1.5 overflow-hidden rounded-xl border border-[#171a35]/[0.07] bg-gradient-to-b from-[#eaeefc]/80 to-white/50 px-3 pt-2 sm:mt-5 sm:h-16 sm:gap-2"
                >
                  <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-[#171a35]/[0.09]" />
                  <span className="h-[34%] flex-1 rounded-t-sm bg-gradient-to-t from-[#3868f5]/42 to-[#3868f5]/85" />
                  <span className="h-[48%] flex-1 rounded-t-sm bg-gradient-to-t from-[#35c9dc]/45 to-[#3868f5]/85" />
                  <span className="h-[42%] flex-1 rounded-t-sm bg-gradient-to-t from-[#3868f5]/38 to-[#9138e8]/75" />
                  <span className="h-[72%] flex-1 rounded-t-sm bg-gradient-to-t from-[#3868f5]/48 to-[#35c9dc]/85" />
                  <span className="h-[61%] flex-1 rounded-t-sm bg-gradient-to-t from-[#3868f5]/42 to-[#3868f5]/80" />
                  <span className="h-[88%] flex-1 rounded-t-sm bg-gradient-to-t from-[#9138e8]/48 to-[#9138e8]/88" />
                  <span className="h-[78%] flex-1 rounded-t-sm bg-gradient-to-t from-[#3868f5]/48 to-[#9138e8]/80" />
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 text-[0.54rem] font-medium tracking-[0.12em] text-[#6d7594] sm:text-[0.6rem]">
                  <span>WEBSITES</span>
                  <span className="h-px flex-1 bg-gradient-to-r from-[#3868f5]/35 via-[#9138e8]/30 to-transparent" />
                  <span>MARKETING</span>
                </div>
              </div>
            </div>

            <div className="hero-float hero-float--slow absolute bottom-[6%] left-[4%] hidden max-w-[48%] items-center gap-2 rounded-2xl bg-white/86 px-2.5 py-2 shadow-[0_12px_28px_rgba(16,21,43,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-md sm:flex sm:gap-2.5 sm:px-3 sm:py-2 xl:bottom-[7%] xl:left-[3%] xl:gap-3 xl:px-3.5 xl:py-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#9138e8]/10 text-[#9138e8] ring-1 ring-[#9138e8]/15 xl:h-8 xl:w-8">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  className="h-3.5 w-3.5 xl:h-4 xl:w-4"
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
                <span className="block text-[0.54rem] font-medium tracking-[0.14em] text-[#6d7594] xl:text-[0.6rem]">
                  BUILT WITH
                </span>
                <span className="mt-0.5 block truncate text-[0.68rem] font-semibold text-[#171a35] xl:text-xs">
                  Purpose &amp; precision
                </span>
              </span>
            </div>

            <div className="hero-float absolute bottom-[7%] right-[4%] hidden max-w-[44%] items-center gap-2 rounded-full bg-white/86 px-3 py-2 shadow-[0_12px_28px_rgba(16,21,43,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-md sm:flex sm:gap-2 xl:bottom-[8%] xl:right-[3%] xl:px-3.5 xl:py-2.5">
              <span className="flex -space-x-1" aria-hidden="true">
                <span className="h-3.5 w-3.5 rounded-full border border-white bg-[#3868f5] xl:h-4 xl:w-4" />
                <span className="h-3.5 w-3.5 rounded-full border border-white bg-[#9138e8] xl:h-4 xl:w-4" />
                <span className="h-3.5 w-3.5 rounded-full border border-white bg-[#35c9dc] xl:h-4 xl:w-4" />
              </span>
              <span className="truncate text-[0.65rem] font-medium text-[#171a35] xl:text-xs">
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
