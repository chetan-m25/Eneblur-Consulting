import AgencyIntro from "../components/sections/AgencyIntro";
import Hero from "../components/sections/Hero";
import OurClients from "../components/sections/OurClients";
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
      <OurProcess />
      <FeaturedProjects />
      <WhyChooseEneblur />
      <OurClients />
      <FinalCallToAction />
    </>
  );
}

export default Home;