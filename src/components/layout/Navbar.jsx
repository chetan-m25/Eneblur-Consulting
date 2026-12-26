import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import eneblurLogo from "../../assets/logos/Eneblur-logo-176.png";
import "../../styles/Navbar.css";

const serviceLinks = [
  "Website Development",
  "Mobile App Development",
  "Digital Marketing",
  "Search Engine Optimization",
  "Social Media Marketing",
  "UI/UX & Creative Design",
  "Branding & Identity",
];

const companyLinks = [
  { label: "Portfolio", to: "/projects" },
  { label: "Blogs", unavailable: true },
  { label: "Careers", unavailable: true },
];

const linkStyles =
  "site-navbar__link rounded-md px-2.5 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3868f5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f6fc] motion-reduce:transition-none";

const ctaStyles =
  "group agency-cta inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-[#f8fafc] sm:px-5";

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
      <path
        d="M4.167 10h11.666m0 0-5-5m5 5-5 5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronIcon({ expanded }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className={`site-navbar__chevron${expanded ? " is-open" : ""}`}
    >
      <path
        d="m4 6 4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [hoveredDropdown, setHoveredDropdown] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const headerRef = useRef(null);
  const menuButtonRef = useRef(null);
  const dropdownButtonRefs = useRef({});

  useEffect(() => {
    function handlePointerDown(event) {
      if (!headerRef.current?.contains(event.target)) {
        setIsMenuOpen(false);
        setOpenDropdown(null);
        setHoveredDropdown(null);
      }
    }

    function handleKeyDown(event) {
      if (event.key !== "Escape") return;

      const activeDropdown = openDropdown || hoveredDropdown;
      if (activeDropdown) {
        setOpenDropdown(null);
        setHoveredDropdown(null);
        dropdownButtonRefs.current[activeDropdown]?.focus();
      } else if (isMenuOpen) {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen, openDropdown, hoveredDropdown]);

  useEffect(() => {
    function updateScrolledState() {
      const scrolled = window.scrollY > 50;
      setIsScrolled((prev) => (prev === scrolled ? prev : scrolled));
    }

    updateScrolledState();
    window.addEventListener("scroll", updateScrolledState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrolledState);
  }, []);

  function closeMenus() {
    setIsMenuOpen(false);
    setOpenDropdown(null);
    setHoveredDropdown(null);
  }

  function handleBrandClick() {
    closeMenus();
    if (location.pathname === "/") {
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      window.scrollTo({
        top: 0,
        behavior: prefersReduced ? "auto" : "smooth",
      });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  function toggleDropdown(name) {
    setOpenDropdown((current) => (current === name ? null : name));
    setHoveredDropdown(null);
  }

  function renderDropdown(name, links) {
    const expanded = openDropdown === name || hoveredDropdown === name;
    return (
      <div
        className="site-navbar__item site-navbar__dropdown-wrap"
        onMouseEnter={() => {
          setHoveredDropdown(name);
          setOpenDropdown((current) => (current === name ? current : null));
        }}
        onMouseLeave={() =>
          setHoveredDropdown((current) => (current === name ? null : current))
        }
      >
        <button
          ref={(element) => {
            dropdownButtonRefs.current[name] = element;
          }}
          type="button"
          className={`${linkStyles} site-navbar__dropdown-trigger${expanded ? " is-open" : ""}`}
          aria-expanded={expanded}
          aria-controls={`desktop-${name}-menu`}
          onClick={() => toggleDropdown(name)}
        >
          {name === "services" ? "Services" : "Company"}
          <ChevronIcon expanded={expanded} />
        </button>
        {expanded && (
          <ul
            id={`desktop-${name}-menu`}
            className="site-navbar__dropdown"
            aria-label={`${name === "services" ? "Services" : "Company"} links`}
          >
            {links.map((item) => {
              const label = typeof item === "string" ? item : item.label;
              if (typeof item !== "string" && item.unavailable) {
                return (
                  <li key={label}>
                    <span
                      className="site-navbar__dropdown-link is-unavailable"
                      aria-disabled="true"
                      title={`No ${label.toLowerCase()} page is available yet`}
                    >
                      {label}
                    </span>
                  </li>
                );
              }
              return (
                <li key={label}>
                  <NavLink
                    to={typeof item === "string" ? "/services" : item.to}
                    onClick={closeMenus}
                    className={({ isActive }) =>
                      `site-navbar__dropdown-link${isActive ? " is-active" : ""}`
                    }
                  >
                    {label}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  }

  return (
    <header
      ref={headerRef}
      className={`site-navbar${isScrolled ? " is-scrolled" : ""}`}
    >
      <div className="site-navbar__capsule">
        <Link
          to="/"
          aria-label="Eneblur Consulting home"
          className="site-navbar__brand"
          onClick={handleBrandClick}
        >
          <img
            src={eneblurLogo}
            alt=""
            className="h-9 w-10 shrink-0 object-contain"
            width="40"
            height="37"
          />
          <span className="whitespace-nowrap text-lg font-semibold tracking-tight text-[#171a35] sm:text-xl">
            Eneblur Consulting
          </span>
        </Link>

        <nav aria-label="Main navigation" className="site-navbar__desktop-nav">
          <NavLink
            to="/"
            end
            onClick={closeMenus}
            className={({ isActive }) =>
              `${linkStyles}${isActive ? " is-active" : ""}`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/about"
            onClick={closeMenus}
            className={({ isActive }) =>
              `${linkStyles}${isActive ? " is-active" : ""}`
            }
          >
            About
          </NavLink>
          {renderDropdown("services", serviceLinks)}
          {renderDropdown("company", companyLinks)}
          <NavLink
            to="/contact"
            onClick={closeMenus}
            className={({ isActive }) =>
              `${linkStyles}${isActive ? " is-active" : ""}`
            }
          >
            Contact
          </NavLink>
        </nav>

        <div className="site-navbar__actions">
          <Link
            to="/contact"
            onClick={closeMenus}
            className={`${ctaStyles} site-navbar__desktop-cta`}
          >
            Let&apos;s Talk
            <ArrowIcon />
          </Link>

          <button
            ref={menuButtonRef}
            type="button"
            aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => {
              setIsMenuOpen((open) => !open);
              setOpenDropdown(null);
              setHoveredDropdown(null);
            }}
            className={`site-navbar__menu-button${isMenuOpen ? " is-open" : ""}`}
          >
            <span className="sr-only">
              {isMenuOpen ? "Close menu" : "Open menu"}
            </span>
            <span className="site-navbar__menu-icon" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>

      <div
        id="mobile-navigation"
        aria-hidden={!isMenuOpen}
        inert={!isMenuOpen}
        className={`site-navbar__mobile-panel${isMenuOpen ? " is-open" : ""}`}
      >
        <nav aria-label="Mobile navigation">
          <ul className="site-navbar__mobile-list">
            <li>
              <NavLink
                to="/"
                end
                onClick={closeMenus}
                className={({ isActive }) =>
                  `site-navbar__mobile-link${isActive ? " is-active" : ""}`
                }
              >
                Home
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/about"
                onClick={closeMenus}
                className={({ isActive }) =>
                  `site-navbar__mobile-link${isActive ? " is-active" : ""}`
                }
              >
                About
              </NavLink>
            </li>
            <li className="site-navbar__mobile-group">
              <button
                type="button"
                aria-expanded={openDropdown === "mobile-services"}
                aria-controls="mobile-services-menu"
                onClick={() => toggleDropdown("mobile-services")}
                className="site-navbar__mobile-link site-navbar__mobile-toggle"
              >
                Services
                <ChevronIcon expanded={openDropdown === "mobile-services"} />
              </button>
              {openDropdown === "mobile-services" && (
                <ul id="mobile-services-menu" className="site-navbar__mobile-submenu">
                  {serviceLinks.map((label) => (
                    <li key={label}>
                      <NavLink
                        to="/services"
                        onClick={closeMenus}
                        className="site-navbar__mobile-sublink"
                      >
                        {label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              )}
            </li>
            <li className="site-navbar__mobile-group">
              <button
                type="button"
                aria-expanded={openDropdown === "mobile-company"}
                aria-controls="mobile-company-menu"
                onClick={() => toggleDropdown("mobile-company")}
                className="site-navbar__mobile-link site-navbar__mobile-toggle"
              >
                Company
                <ChevronIcon expanded={openDropdown === "mobile-company"} />
              </button>
              {openDropdown === "mobile-company" && (
                <ul id="mobile-company-menu" className="site-navbar__mobile-submenu">
                  {companyLinks.map(({ label, to, unavailable }) => (
                    <li key={label}>
                      {unavailable ? (
                        <span
                          className="site-navbar__mobile-sublink is-unavailable"
                          aria-disabled="true"
                          title={`No ${label.toLowerCase()} page is available yet`}
                        >
                          {label}
                        </span>
                      ) : (
                        <NavLink
                          to={to}
                          onClick={closeMenus}
                          className="site-navbar__mobile-sublink"
                        >
                          {label}
                        </NavLink>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </li>
            <li>
              <NavLink
                to="/contact"
                onClick={closeMenus}
                className={({ isActive }) =>
                  `site-navbar__mobile-link${isActive ? " is-active" : ""}`
                }
              >
                Contact
              </NavLink>
            </li>
          </ul>
          <Link to="/contact" onClick={closeMenus} className={`${ctaStyles} site-navbar__mobile-cta`}>
            Let&apos;s Talk
            <ArrowIcon />
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
