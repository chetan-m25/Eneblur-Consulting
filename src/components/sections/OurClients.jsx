import { useEffect, useRef } from "react";
import aakankshLogo from "../../assets/images/AAKANKSH.webp";
import aloraLogo from "../../assets/images/ALORA.png";
import arinaLogo from "../../assets/images/ARINA.png";
import attarLogo from "../../assets/images/ATTAR.png";
import dandeliLogo from "../../assets/images/DANDELI.png";
import fernLogo from "../../assets/images/FERN.png";
import gitLogo from "../../assets/images/GIT.png";
import gitplLogo from "../../assets/images/GITPL.png";
import goldLogo from "../../assets/images/GOLD.png";
import hegdeLogo from "../../assets/images/HEGDE.png";
import imesLogo from "../../assets/images/IMES.png";
import jsGlobalLogo from "../../assets/images/JSGLOBAL.png";
import maheshLogo from "../../assets/images/MAHESH.webp";
import masterChefLogo from "../../assets/images/MASTERCHEF.png";
import nakshLogo from "../../assets/images/NAKSH.png";
import neelneerLogo from "../../assets/images/NEELNEER.webp";
import signLogo from "../../assets/images/SIGN.png";
import softilityLogo from "../../assets/images/SOFTILITY.png";
import utmLogo from "../../assets/images/UTM.png";
import vishwaradhyaLogo from "../../assets/images/VISHWARADHYA.webp";
import SSOLogo from "../../assets/images/SSO.png";
import "../../styles/OurClients.css";

const topRowLogos = [
  { src: aakankshLogo, alt: "Aakanksh logo" },
  { src: aloraLogo, alt: "Alora logo" },
  { src: arinaLogo, alt: "Arina logo" },
  { src: attarLogo, alt: "Attar logo" },
  { src: dandeliLogo, alt: "Dandeli logo" },
  { src: fernLogo, alt: "Fern logo" },
  { src: gitLogo, alt: "GIT logo" },
  { src: gitplLogo, alt: "GITPL logo" },
  { src: goldLogo, alt: "Gold logo" },
  { src: hegdeLogo, alt: "Hegde logo" },
  { src: imesLogo, alt: "IMES logo" },
];

const bottomRowLogos = [
  { src: jsGlobalLogo, alt: "JS Global logo" },
  { src: maheshLogo, alt: "Mahesh logo" },
  { src: masterChefLogo, alt: "MasterChef logo" },
  { src: nakshLogo, alt: "Naksh logo" },
  { src: neelneerLogo, alt: "Neelneer logo" },
  { src: signLogo, alt: "Sign logo" },
  { src: softilityLogo, alt: "Softility logo" },
  { src: utmLogo, alt: "UTM logo" },
  { src: vishwaradhyaLogo, alt: "Vishwaradhya logo" },
  { src: SSOLogo, alt: "SSO logo" },
];

function MarqueeRow({ logos, direction, rowKey }) {
  return (
    <div className="our-clients__marquee">
      <div className={`our-clients__track our-clients__track--${direction}`}>
        <ul className="our-clients__group">
          {logos.map(({ src, alt }, index) => (
            <li className="our-clients__item" key={`${rowKey}-primary-${index}`}>
              <img
                src={src}
                alt={alt}
                width="168"
                height="64"
                loading="lazy"
                decoding="async"
                draggable="false"
              />
            </li>
          ))}
        </ul>
        <ul
          className="our-clients__group our-clients__group--duplicate"
          aria-hidden="true"
        >
          {logos.map(({ src }, index) => (
            <li
              className="our-clients__item"
              key={`${rowKey}-duplicate-${index}`}
            >
              <img
                src={src}
                alt=""
                width="168"
                height="64"
                loading="lazy"
                decoding="async"
                draggable="false"
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function OurClients() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      section.classList.add("our-clients--visible");
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        section.classList.add("our-clients--visible");
        observer.disconnect();
      },
      { threshold: 0.15 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="our-clients"
      aria-labelledby="our-clients-heading"
    >
      <div className="our-clients__inner">
        <div className="our-clients__heading">
          <p className="our-clients__eyebrow">TRUSTED BY BUSINESSES</p>
          <h2 id="our-clients-heading">
            Brands we&apos;ve helped move forward.
          </h2>
        </div>

        <div className="our-clients__lanes" role="region" aria-label="Client logos">
          <MarqueeRow logos={topRowLogos} direction="left" rowKey="top" />
          <MarqueeRow logos={bottomRowLogos} direction="right" rowKey="bottom" />
        </div>
      </div>
    </section>
  );
}

export default OurClients;
