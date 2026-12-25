import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "../../styles/ContactLocations.css";

gsap.registerPlugin(ScrollTrigger);

const OFFICES = [
  {
    id: "hubballi",
    number: "01",
    city: "Hubballi",
    role: "Headquarters",
    isPrimary: true,
    address:
      "TF 25/26, 3rd Floor, Galaxy Mall, CTS No. 25/26, J C Nagar Main Road, Beside Women's College, Hubballi, Karnataka 580020",
    mapQuery:
      "Eneblur Consulting, Galaxy Mall, J C Nagar Main Road, Beside Women's College, Hubballi, Karnataka 580020",
    zoom: 17,
    phones: ["+91 76860 06867", "+91 77958 57129"],
    email: "eneblurconsulting@gmail.com",
  },
  {
    id: "bengaluru",
    number: "02",
    city: "Bengaluru",
    role: "Regional Office",
    isPrimary: false,
    address:
      "Balaji Nilayam, 2nd B Cross, Vidhyapeeth Circle, Vidhyapeeth, Bengaluru, Karnataka 560070",
    mapQuery:
      "Vidhyapeeth Circle, Vidhyapeeth, Bengaluru, Karnataka 560070",
    zoom: 16,
    phones: ["+91 76860 06867", "+91 77958 57129"],
    email: "eneblurconsulting@gmail.com",
  },
  {
    id: "vijayapura",
    number: "03",
    city: "Vijayapura",
    role: "Regional Office",
    isPrimary: false,
    address:
      "3rd Floor, Darbar Square, Ram Mandir Road, Opposite Balaji Temple, Vijayapura, Karnataka 586101",
    mapQuery:
      "Darbar Square, Ram Mandir Road, Opposite Balaji Temple, Vijayapura, Karnataka 586101",
    zoom: 16,
    phones: ["+91 76860 06867", "+91 77958 57129"],
    email: "eneblurconsulting@gmail.com",
  },
];

function getEmbedUrl(query, zoom = 16) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
}

function getDirectionsUrl(query) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function ContactLocations() {
  const mapBandRef = useRef(null);
  const directoryRef = useRef(null);
  const [selectedId, setSelectedId] = useState("hubballi");

  const activeOffice =
    OFFICES.find((office) => office.id === selectedId) || OFFICES[0];

  useEffect(() => {
    const mapBand = mapBandRef.current;
    const directory = directoryRef.current;
    if (!mapBand || !directory) return undefined;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isReduced: "(prefers-reduced-motion: reduce)",
        isMotion: "(prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const { isReduced } = context.conditions;
        if (isReduced) return undefined;

        const route = mapBand.querySelector(".c-loc__route-line");
        if (route) {
          const length = route.getTotalLength();
          gsap.set(route, {
            strokeDasharray: length,
            strokeDashoffset: length,
          });
          gsap.to(route, {
            strokeDashoffset: 0,
            duration: 1.2,
            ease: "power2.inOut",
            scrollTrigger: {
              trigger: mapBand,
              start: "top 78%",
              once: true,
            },
          });
        }

        gsap.fromTo(
          mapBand.querySelectorAll(".c-loc__reveal"),
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.68,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: {
              trigger: mapBand,
              start: "top 76%",
              once: true,
            },
          },
        );

        gsap.fromTo(
          directory.querySelectorAll(".c-dir__reveal"),
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.68,
            stagger: 0.09,
            ease: "power3.out",
            scrollTrigger: {
              trigger: directory,
              start: "top 78%",
              once: true,
            },
          },
        );

        return undefined;
      },
    );

    return () => mm.revert();
  }, []);

  const handleSelectAndScroll = (officeId) => {
    setSelectedId(officeId);
    if (mapBandRef.current) {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      mapBandRef.current.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  return (
    <>
      {/* 03 — Google Maps: DARK */}
      <section
        ref={mapBandRef}
        id="office-locations"
        className="c-loc"
        aria-labelledby="contact-loc-heading"
      >
        <div className="c-loc__ambient" aria-hidden="true" />

        <div className="c-loc__inner">
          <div className="c-loc__meta-row">
            <span className="c-loc__index">03 / GOOGLE MAPS</span>
            <span className="c-loc__state">KARNATAKA · INDIA</span>
          </div>

          <header className="c-loc__header">
            <h2
              id="contact-loc-heading"
              className="c-loc__reveal c-loc__heading"
            >
              Find us on the map,{" "}
              <span className="c-loc__accent">across three cities.</span>
            </h2>

            {/* Animated SVG route strip linking all three offices */}
            <div className="c-loc__route-strip" aria-hidden="true">
              <svg viewBox="0 0 600 44" fill="none">
                <line
                  x1="40"
                  y1="22"
                  x2="560"
                  y2="22"
                  stroke="rgba(182, 188, 208, 0.2)"
                  strokeWidth="1.5"
                />
                <path
                  d="M40 22 L560 22"
                  className="c-loc__route-line"
                  stroke="url(#c-loc-route-grad)"
                  strokeWidth="2"
                />
                <defs>
                  <linearGradient
                    id="c-loc-route-grad"
                    x1="40"
                    y1="22"
                    x2="560"
                    y2="22"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stopColor="#35c9dc" />
                    <stop offset="0.52" stopColor="#3868f5" />
                    <stop offset="1" stopColor="#9138e8" />
                  </linearGradient>
                </defs>
                <circle r="4" fill="#35c9dc" className="c-loc__route-traveler">
                  <animateMotion
                    dur="4.6s"
                    repeatCount="indefinite"
                    path="M40 22 L560 22"
                  />
                </circle>
                <circle cx="40" cy="22" r="6" fill="#35c9dc" />
                <circle cx="300" cy="22" r="5" fill="#6d93ff" />
                <circle cx="560" cy="22" r="5" fill="#a855f7" />
              </svg>
              <div className="c-loc__route-labels">
                <span>Hubballi HQ</span>
                <span>Bengaluru</span>
                <span>Vijayapura</span>
              </div>
            </div>
          </header>

          {/* Rounded pill selector tabs */}
          <div
            className="c-loc__tabs"
            role="tablist"
            aria-label="Select office location on map"
          >
            {OFFICES.map((office) => {
              const isSelected = office.id === activeOffice.id;
              return (
                <button
                  key={office.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`c-loc__tab${isSelected ? " is-active" : ""}`}
                  onClick={() => setSelectedId(office.id)}
                >
                  <span className="c-loc__tab-num">{office.number}</span>
                  <span>{office.city}</span>
                  {office.isPrimary && (
                    <span className="c-loc__tab-tag">HQ</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="c-loc__showcase">
            <aside className="c-loc__panel" aria-label="Selected office details">
              <div className="c-loc__panel-head">
                <span
                  className={`c-loc__badge${activeOffice.isPrimary ? " is-primary" : ""}`}
                >
                  {activeOffice.role}
                </span>
                <span className="c-loc__panel-index" aria-hidden="true">
                  {activeOffice.number} / 03
                </span>
              </div>

              <h3 className="c-loc__panel-city">{activeOffice.city}</h3>
              <p className="c-loc__panel-address">{activeOffice.address}</p>

              <dl className="c-loc__details">
                <div>
                  <dt>Phone</dt>
                  <dd>
                    {activeOffice.phones.map((phone) => (
                      <a key={phone} href={`tel:${phone.replace(/\s+/g, "")}`}>
                        {phone}
                      </a>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${activeOffice.email}`}>
                      {activeOffice.email}
                    </a>
                  </dd>
                </div>
              </dl>

              <a
                href={getDirectionsUrl(activeOffice.mapQuery)}
                target="_blank"
                rel="noopener noreferrer"
                className="agency-cta c-loc__dir-btn"
              >
                Get Directions <span aria-hidden="true">↗</span>
              </a>
            </aside>

            <div
              className={`c-loc__map-wrap${activeOffice.isPrimary ? " is-primary" : ""}`}
            >
              <iframe
                key={activeOffice.id}
                title={`Eneblur Consulting ${activeOffice.city} office on Google Maps`}
                src={getEmbedUrl(activeOffice.mapQuery, activeOffice.zoom)}
                className="c-loc__map-iframe"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>

      {/* 04 — Office Directory: LIGHT */}
      <section
        ref={directoryRef}
        id="office-directory"
        className="c-dir"
        aria-labelledby="office-directory-heading"
      >
        <div className="c-dir__ambient" aria-hidden="true" />

        <div className="c-dir__inner">
          <div className="c-dir__meta-row">
            <span className="c-dir__index">04 / OFFICE DIRECTORY</span>
            <span className="c-dir__note">
              Click any office to focus the map above
            </span>
          </div>

          <h2 id="office-directory-heading" className="c-dir__reveal c-dir__heading">
            Three locations,{" "}
            <span className="c-dir__accent">one digital team.</span>
          </h2>

          <ol className="c-dir__grid">
            {OFFICES.map((office) => {
              const isSelected = office.id === activeOffice.id;
              return (
                <li
                  key={office.id}
                  className={`c-dir__reveal c-dir__office${isSelected ? " is-active" : ""}`}
                >
                  <div className="c-dir__office-top">
                    <span className="c-dir__office-num">{office.number}</span>
                    <span
                      className={`c-dir__office-role${office.isPrimary ? " is-hq" : ""}`}
                    >
                      {office.role}
                    </span>
                  </div>

                  <h3 className="c-dir__office-city">
                    <button
                      type="button"
                      onClick={() => handleSelectAndScroll(office.id)}
                    >
                      {office.city}
                    </button>
                  </h3>

                  <p className="c-dir__office-address">{office.address}</p>

                  <div className="c-dir__office-contacts">
                    <a href={`tel:${office.phones[0].replace(/\s+/g, "")}`}>
                      {office.phones[0]}
                    </a>
                    <a href={`tel:${office.phones[1].replace(/\s+/g, "")}`}>
                      {office.phones[1]}
                    </a>
                  </div>

                  <a
                    href={getDirectionsUrl(office.mapQuery)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="c-dir__office-dir"
                    aria-label={`Get directions to Eneblur Consulting ${office.city}`}
                  >
                    Directions <span aria-hidden="true">↗</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    </>
  );
}

export default ContactLocations;
