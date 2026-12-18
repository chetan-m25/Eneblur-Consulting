import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import eneblurLogo from "../../assets/logos/Eneblur-logo-176.png";
import "../../styles/Navbar.css";

const navigationLinks = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Services", to: "/services" },
  { label: "Projects", to: "/projects" },
  { label: "Process", to: "/process" },
  { label: "Contact", to: "/contact" },
];

const linkStyles =
  "site-navbar__link rounded-md px-2.5 py-2 text-sm font-medium text-[#94a3b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070d19] motion-reduce:transition-none";

const ctaStyles =
  "group agency-cta inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-[#f8fafc] sm:px-5";

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    if (!isMenuOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <header className="site-navbar sticky top-0 z-50 text-[#f8fafc]">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6 lg:min-h-[76px] lg:px-8">
        <Link
          to="/"
          aria-label="Eneblur Consulting home"
          className="flex min-w-0 items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-4 focus-visible:ring-offset-[#070d19]"
        >
          <img
            src={eneblurLogo}
            alt=""
            className="h-9 w-10 shrink-0 object-contain"
            width="40"
            height="37"
          />
          <span className="whitespace-nowrap text-lg font-semibold tracking-tight text-white sm:text-xl">
            Eneblur Consulting
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-2 lg:flex">
          {navigationLinks.map(({ label, to }) => (
            <NavLink
              key={label}
              to={to}
              className={({ isActive }) =>
                `${linkStyles}${isActive ? " text-white" : ""}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="hidden lg:flex">
            <Link to="/contact" className={ctaStyles}>
              Let&apos;s Talk
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className="h-4 w-4"
              >
                <path
                  d="M4.167 10h11.666m0 0-5-5m5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="site-navbar__menu-button relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 lg:hidden motion-reduce:transition-none"
          >
            <span className="sr-only">
              {isMenuOpen ? "Close menu" : "Open menu"}
            </span>
            <span className="relative flex h-4 w-5 flex-col justify-between">
              <span
                className={`site-navbar__icon-line h-0.5 w-5 rounded-full bg-current ${
                  isMenuOpen ? "translate-y-[7px] rotate-45" : ""
                }`}
              />
              <span
                className={`site-navbar__icon-line site-navbar__icon-line--middle h-0.5 w-5 rounded-full bg-current ${
                  isMenuOpen ? "scale-0 opacity-0" : ""
                }`}
              />
              <span
                className={`site-navbar__icon-line h-0.5 w-5 rounded-full bg-current ${
                  isMenuOpen ? "-translate-y-[7px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      <div
        id="mobile-navigation"
        aria-hidden={!isMenuOpen}
        inert={!isMenuOpen}
        className={`site-navbar__mobile-panel overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out lg:hidden motion-reduce:transition-none ${
          isMenuOpen
            ? "max-h-96 opacity-100"
            : "pointer-events-none max-h-0 opacity-0"
        }`}
      >
        <nav aria-label="Mobile navigation" className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
          <ul className="flex flex-col gap-1">
            {navigationLinks.map(({ label, to }) => (
              <li key={label}>
                <NavLink
                  to={to}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `${linkStyles} flex min-h-11 items-center${
                      isActive ? " text-white" : ""
                    }`
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
          <Link
            to="/contact"
            onClick={closeMenu}
            className={`${ctaStyles} mt-3 w-full`}
          >
            Let&apos;s Talk
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="h-4 w-4"
            >
              <path
                d="M4.167 10h11.666m0 0-5-5m5 5-5 5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;