import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "../../styles/SelectedWorkGallery.css";

gsap.registerPlugin(ScrollTrigger);

function SelectedWorkGallery({ projects }) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const mobileTrackRef = useRef(null);
  const dotsRef = useRef(null);
  const railRef = useRef(null);
  const numRef = useRef(null);
  const catRef = useRef(null);
  const titleRef = useRef(null);
  const descRef = useRef(null);
  const visitRef = useRef(null);
  const scrollTriggerRef = useRef(null);

  // Desktop pinned 3D curved horizontal portfolio gallery
  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track || projects.length === 0) return undefined;

    const slides = Array.from(track.querySelectorAll(".swg__slide"));
    const railBtns = Array.from(
      railRef.current?.querySelectorAll(".swg__rail-btn") || [],
    );

    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        let activeIdx = -1;

        const syncMeta = (idx) => {
          if (idx === activeIdx) return;
          activeIdx = idx;
          const project = projects[idx];
          if (!project) return;

          if (numRef.current) {
            numRef.current.textContent = String(idx + 1).padStart(2, "0");
          }
          if (catRef.current) catRef.current.textContent = project.category;
          if (titleRef.current) titleRef.current.textContent = project.title;
          if (descRef.current) descRef.current.textContent = project.description;
          if (visitRef.current) {
            visitRef.current.setAttribute("href", project.url);
            visitRef.current.setAttribute(
              "aria-label",
              `Visit ${project.title} website (opens in a new tab)`,
            );
          }

          slides.forEach((slide, i) => {
            slide.classList.toggle("is-active", i === idx);
          });
          railBtns.forEach((btn, i) => {
            const isActive = i === idx;
            btn.classList.toggle("is-active", isActive);
            btn.setAttribute("aria-current", isActive ? "true" : "false");
          });
        };

        const applyTransforms = (progress) => {
          const maxIndex = projects.length - 1;
          const focus = progress * maxIndex;
          const stageWidth = track.clientWidth || 1000;
          const spread = Math.min(stageWidth * 0.44, 520);

          slides.forEach((slide, i) => {
            const d = i - focus;
            const absD = Math.abs(d);
            const x = d * spread;
            const z = -absD * 110;
            const y = Math.min(absD * absD * 14, 70);
            const rotY = Math.max(-34, Math.min(34, d * -18));
            const scale = Math.max(0.72, 1 - absD * 0.14);
            const opacity = absD > 2.4 ? 0 : Math.max(0.16, 1 - absD * 0.34);

            gsap.set(slide, {
              xPercent: -50,
              yPercent: -50,
              x,
              y,
              z,
              rotateY: rotY,
              scale,
              opacity,
              zIndex: Math.round(20 - absD * 4),
              pointerEvents: absD < 0.65 ? "auto" : "none",
            });
          });

          const nextIdx = Math.max(0, Math.min(maxIndex, Math.round(focus)));
          syncMeta(nextIdx);
        };

        // Initial resting state before scroll begins
        applyTransforms(0);

        const st = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * 2.8)}`,
          pin: true,
          scrub: 0.45,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => applyTransforms(self.progress),
          onRefresh: (self) => applyTransforms(self.progress),
        });

        scrollTriggerRef.current = st;

        return () => {
          scrollTriggerRef.current = null;
          st.kill();
        };
      },
      section,
    );

    return () => mm.revert();
  }, [projects]);

  // Mobile & Tablet native horizontal swipe carousel indicator sync
  useEffect(() => {
    const track = mobileTrackRef.current;
    const dotsWrap = dotsRef.current;
    if (!track || !dotsWrap) return undefined;

    const cards = Array.from(track.querySelectorAll(".swg__mobile-card"));
    const dots = Array.from(dotsWrap.querySelectorAll(".swg__dot"));
    if (!cards.length || !dots.length) return undefined;

    let activeIndex = 0;
    let rafId = null;

    const setActiveDot = (index) => {
      if (index === activeIndex) return;
      activeIndex = index;
      dots.forEach((dot, i) => {
        const isActive = i === index;
        dot.classList.toggle("is-active", isActive);
        dot.setAttribute("aria-current", isActive ? "true" : "false");
      });
    };

    const updateFromScroll = () => {
      rafId = null;
      const scrollLeft = track.scrollLeft;
      const firstOffset = cards[0].offsetLeft;
      let closest = 0;
      let minDist = Infinity;

      cards.forEach((card, i) => {
        const dist = Math.abs(card.offsetLeft - firstOffset - scrollLeft);
        if (dist < minDist) {
          minDist = dist;
          closest = i;
        }
      });

      setActiveDot(closest);
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateFromScroll);
    };

    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === 0);
      dot.setAttribute("aria-current", i === 0 ? "true" : "false");
    });

    track.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      track.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const jumpToDesktopSlide = (index) => {
    const st = scrollTriggerRef.current;
    if (!st || projects.length < 2) return;
    const targetProgress = index / (projects.length - 1);
    const targetY = st.start + (st.end - st.start) * targetProgress;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const scrollToMobileProject = (index) => {
    const track = mobileTrackRef.current;
    if (!track) return;
    const cards = track.querySelectorAll(".swg__mobile-card");
    const target = cards[index];
    if (!target) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const firstOffset = cards[0].offsetLeft;

    track.scrollTo({
      left: target.offsetLeft - firstOffset,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  const first = projects[0];
  const totalStr = String(projects.length).padStart(2, "0");

  return (
    <section
      ref={sectionRef}
      id="selected-work"
      className="swg"
      aria-labelledby="projects-heading"
    >
      <div className="swg__inner">
        <header className="swg__header">
          <p className="swg__eyebrow">ENEBLUR WEB DESIGN PORTFOLIO</p>
          <div className="swg__header-row">
            <h2 id="projects-heading" className="swg__title">
              Selected <span>Work</span>
            </h2>
            <p className="swg__subtitle">
              A selection of live websites from Eneblur&apos;s published
              portfolio.
            </p>
          </div>
        </header>

        {/* Desktop pinned 3D curved horizontal gallery */}
        <div className="swg__desktop">
          <div className="swg__stage">
            <div ref={trackRef} className="swg__track">
              {projects.map(({ title, image, url }, index) => (
                <figure className="swg__slide" key={title}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="swg__slide-link"
                    aria-label={`Visit ${title} website (opens in a new tab)`}
                  >
                    <img
                      src={image}
                      alt={`${title} website screenshot`}
                      loading={index === 0 ? "eager" : "lazy"}
                      decoding="async"
                    />
                    <span className="swg__slide-badge" aria-hidden="true">
                      Visit Website ↗
                    </span>
                  </a>
                </figure>
              ))}
            </div>
          </div>

          <div className="swg__floor-glow" aria-hidden="true" />

          <div className="swg__bar">
            <div className="swg__active-meta" aria-live="polite">
              <div className="swg__active-num">
                <span ref={numRef}>01</span>
                <small>/ {totalStr}</small>
              </div>
              <div className="swg__active-copy">
                <p ref={catRef} className="swg__active-cat">
                  {first?.category}
                </p>
                <h3 ref={titleRef} className="swg__active-title">
                  {first?.title}
                </h3>
                <p ref={descRef} className="swg__active-desc">
                  {first?.description}
                </p>
              </div>
            </div>

            <div className="swg__controls">
              <a
                ref={visitRef}
                href={first?.url}
                target="_blank"
                rel="noopener noreferrer"
                className="agency-cta swg__visit"
                aria-label={`Visit ${first?.title} website (opens in a new tab)`}
              >
                <span>Visit Website</span>
                <span aria-hidden="true">↗</span>
              </a>

              <div
                ref={railRef}
                className="swg__rail"
                role="group"
                aria-label="Jump to project"
              >
                {projects.map(({ title }, index) => (
                  <button
                    key={title}
                    type="button"
                    className="swg__rail-btn"
                    aria-label={`View project ${index + 1}: ${title}`}
                    onClick={() => jumpToDesktopSlide(index)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tablet & Mobile touch-friendly horizontal swipe carousel */}
        <div className="swg__mobile-wrap">
          <div ref={mobileTrackRef} className="swg__mobile-track">
            {projects.map(
              ({ title, category, description, image, url }, index) => (
                <article className="swg__mobile-card" key={title}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="swg__mobile-shot"
                    aria-label={`Visit ${title} website (opens in a new tab)`}
                  >
                    <img
                      src={image}
                      alt={`${title} website screenshot`}
                      loading="lazy"
                      decoding="async"
                    />
                  </a>
                  <div className="swg__mobile-body">
                    <div className="swg__mobile-meta">
                      <p className="swg__mobile-cat">{category}</p>
                      <span className="swg__mobile-num" aria-hidden="true">
                        0{index + 1}
                      </span>
                    </div>
                    <h3>{title}</h3>
                    <p className="swg__mobile-desc">{description}</p>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="swg__mobile-link"
                    >
                      Visit Website <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </article>
              ),
            )}
          </div>

          <div
            ref={dotsRef}
            className="swg__dots"
            role="group"
            aria-label="Project slides"
          >
            {projects.map(({ title }, index) => (
              <button
                key={title}
                type="button"
                className="swg__dot"
                aria-label={`View project ${index + 1}: ${title}`}
                onClick={() => scrollToMobileProject(index)}
              />
            ))}
          </div>
        </div>

        <div className="swg__footer-cta">
          <Link to="/projects" className="home-outline-cta">
            Explore Our Portfolio <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default SelectedWorkGallery;
