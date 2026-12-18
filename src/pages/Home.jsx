import AgencyIntro from "../components/sections/AgencyIntro";
import Hero from "../components/sections/Hero";
import {
  FeaturedProjects,
  FinalCallToAction,
  OurProcess,
  ServicesOverview,
  WhyChooseEneblur,
} from "../components/sections/HomeSections";

function Home() {
  return (
    <>
      <Hero />
      <AgencyIntro />
      <ServicesOverview />
      <FeaturedProjects />
      <OurProcess />
      <WhyChooseEneblur />
      <FinalCallToAction />
    </>
  );
}

export default Home;