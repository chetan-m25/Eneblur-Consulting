import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCallback, useEffect, useRef, useState } from "react";
import AgencyIntro from "../components/sections/AgencyIntro";
import BluePlanetJourney from "../components/sections/BluePlanetJourney";
import Hero from "../components/sections/Hero";
import {
  FeaturedProjects,
  FinalCallToAction,
  OurProcess,
  ServicesOverview,
  WhyChooseEneblur,
} from "../components/sections/HomeSections";
import OurClients from "../components/sections/OurClients";

gsap.registerPlugin(ScrollTrigger);

function Home() {
  const overlapRef = useRef(null);
  const heroHoverRef = useRef(null);
  const [journeyEnabled, setJourneyEnabled] = useState(
    () =>
      typeof window !== "undefined" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e) => setJourneyEnabled(!e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const handleHeroPlanetHover = useCallback((id) => {
    heroHoverRef.current = id;
  }, []);

  useEffect(() => {
    const wrap = overlapRef.current;
    if (!wrap) return undefined;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop:
          "(min-width: 1024px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)",
        isCompact:
          "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const { isDesktop } = context.conditions;
        const intro = wrap.querySelector(".agency-intro");
        const services = wrap.querySelector(".services-section");
        const servicesInner = wrap.querySelector(
          ".services-section > .home-section__inner",
        );
        if (!intro || !services) return undefined;

        if (isDesktop) {
          gsap.fromTo(
            intro,
            { scale: 1, opacity: 1 },
            {
              scale: 0.965,
              opacity: 0.68,
              ease: "none",
              scrollTrigger: {
                trigger: services,
                start: "top 95%",
                end: "top 15%",
                scrub: 0.35,
                invalidateOnRefresh: true,
              },
            },
          );
        }

        if (servicesInner) {
          gsap.fromTo(
            servicesInner,
            { y: 28, opacity: 0.82 },
            {
              y: 0,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: services,
                start: "top 92%",
                end: "top 32%",
                scrub: 0.35,
                invalidateOnRefresh: true,
              },
            },
          );
        }

        return undefined;
      },
      wrap,
    );

    return () => mm.revert();
  }, []);

  return (
    <>
      {journeyEnabled && <BluePlanetJourney heroHoverRef={heroHoverRef} />}
      <Hero
        hideAnchorPlanet={journeyEnabled}
        onPlanetHover={handleHeroPlanetHover}
      />
      <div ref={overlapRef} className="intro-services-overlap">
        <AgencyIntro planetJourneyActive={journeyEnabled} />
        <ServicesOverview />
      </div>
      <OurProcess />
      <FeaturedProjects />
      <WhyChooseEneblur />
      <OurClients />
      <FinalCallToAction />
    </>
  );
}

export default Home;