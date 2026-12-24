import AboutHero from "../components/about/AboutHero";
import WhoWeAre from "../components/about/WhoWeAre";
import TeamImplementation from "../components/about/TeamImplementation";
import AboutProcess from "../components/about/AboutProcess";
import AboutWhyChoose from "../components/about/AboutWhyChoose";
import OurClients from "../components/sections/OurClients";
import AboutCta from "../components/about/AboutCta";

function About() {
  return (
    <>
      <AboutHero />
      <WhoWeAre />
      <TeamImplementation />
      <AboutProcess />
      <AboutWhyChoose />
      <OurClients />
      <AboutCta />
    </>
  );
}

export default About;
