import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import eneblurLogo from "../../assets/logos/Eneblur-logo-176.png";
import "../../styles/Footer.css";

const quickLinks = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Projects", to: "/projects" },
  { label: "Our Process", to: "/process" },
  { label: "Contact", to: "/contact" },
];

const serviceLinks = [
  "Web Development",
  "Mobile App Development",
  "Digital Marketing",
  "Search Engine Optimization",
  "UI/UX & Creative Design",
  "Branding & Identity",
];

const socialLinks = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/eneblurconsultinghubli",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <rect
          x="3.25"
          y="3.25"
          width="17.5"
          height="17.5"
          rx="5.2"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <circle
          cx="12"
          cy="12"
          r="4"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <circle cx="17.8" cy="6.4" r="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/channel/UCj-RVoh5FzkSfsR_FTYADZw",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <rect
          x="2.5"
          y="5.25"
          width="19"
          height="13.5"
          rx="4"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path d="M10 8.7v6.6l5.5-3.3L10 8.7Z" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/eneblur-consulting/home/",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.35V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.6 0 4.268 2.368 4.268 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM7.119 20.452H3.55V9h3.569v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    label: "X",
    href: "https://x.com/EneblurC61955",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.636 7.584H.475l8.6-9.83L0 1.153h7.594l5.243 6.932zm-1.291 19.494h2.039L6.486 3.24H4.298z" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/eneblurconsulting",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
        <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.8-.1-1.7-.2-2.5-.2-2.5 0-4.2 1.5-4.2 4.3V10H7.4v3h2.7v8h3.4z" />
      </svg>
    ),
  },
];

function Footer() {
  const footerRef = useRef(null);

  useEffect(() => {
    const footer = footerRef.current;
    if (
      !footer ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      return undefined;
    }

    footer.classList.add("site-footer--reveal-ready");
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        footer.classList.add("site-footer--revealed");
        observer.disconnect();
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
    );

    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <footer ref={footerRef} className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__main">
          <div className="site-footer__brand">
            <p className="site-footer__eyebrow">CREATIVE DIGITAL AGENCY</p>
            <Link to="/" className="site-footer__logo">
              <img src={eneblurLogo} alt="" width="40" height="37" />
              <span>Eneblur Consulting</span>
            </Link>
            <p className="site-footer__brand-description">
              Creative thinking and modern technology for meaningful digital
              experiences.
            </p>
          </div>
          <nav
            aria-label="Footer navigation"
            className="site-footer__nav site-footer__nav--explore"
          >
            <h2>Explore</h2>
            <ul>
              {quickLinks.map(({ label, to }) => (
                <li key={to}>
                  <Link to={to}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav
            aria-label="Footer services"
            className="site-footer__nav site-footer__nav--services"
          >
            <h2>Services</h2>
            <ul>
              {serviceLinks.map((label) => (
                <li key={label}>
                  <Link to="/services">{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <section
            className="site-footer__social"
            aria-labelledby="site-footer-social-title"
          >
            <h2 id="site-footer-social-title">Follow Us</h2>
            <ul className="site-footer__social-list">
              {socialLinks.map(({ label, href, icon }) => (
                <li key={label}>
                  <a
                    className="site-footer__social-link"
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${label} (opens in a new tab)`}
                  >
                    <span className="site-footer__social-icon">{icon}</span>
                    <span>{label}</span>
                    <span
                      className="site-footer__social-external"
                      aria-hidden="true"
                    >
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <div className="site-footer__bottom">
          <span>
            © {new Date().getFullYear()} Eneblur Consulting. All rights reserved.
          </span>
          <Link to="/contact">
            Let&apos;s create something meaningful{" "}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default Footer;