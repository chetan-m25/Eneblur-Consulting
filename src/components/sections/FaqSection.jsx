import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import "../../styles/FaqSection.css";

gsap.registerPlugin(ScrollTrigger);

const FAQ_ITEMS = [
  {
    question: "What services does Eneblur Consulting provide?",
    answer:
      "Eneblur Consulting offers website development, mobile app development, search engine optimization (SEO), Google Business Profile support, digital marketing, social media marketing, graphic design, and branding & identity services.",
  },
  {
    question: "How do I know which digital services are right for my business?",
    answer:
      "We start by understanding your business goals, target audience, and current online presence. From there, we recommend a practical mix of website, search, social, and creative services that fit your priorities instead of pushing unnecessary extras.",
  },
  {
    question: "How long does it take to develop a website?",
    answer:
      "Timelines depend on the project scope, number of pages, custom features, content readiness, and review rounds. Once we understand your requirements, we share a clear milestone schedule before development begins.",
  },
  {
    question: "Does Eneblur develop e-commerce websites?",
    answer:
      "Yes. We build responsive business websites, web applications, and e-commerce platforms tailored around your product catalog, customer journey, and operational needs.",
  },
  {
    question: "Can you redesign or improve an existing website?",
    answer:
      "Yes. Whether your current site feels outdated, loads slowly, or struggles on mobile, we can refresh the design, improve usability, restructure content, and modernize performance while keeping what already works for your brand.",
  },
  {
    question: "Do you provide SEO and digital marketing services?",
    answer:
      "Yes. We support businesses with on-page and local SEO, search engine marketing, Google Business Profile optimization, paid ad management, and social media campaigns aimed at improving visibility and reaching relevant audiences. Because search algorithms and competition evolve, we focus on sustainable best practices rather than guaranteed rankings.",
  },
  {
    question: "How much does a website or digital marketing project cost?",
    answer:
      "Pricing varies based on project scope, design complexity, required functionality, and ongoing campaign goals. After a brief discussion about what you need, we provide a transparent, customized quote with no hidden surprises.",
  },
  {
    question: "Will Eneblur support us after the project goes live?",
    answer:
      "Yes. We stay involved beyond launch with ongoing support, updates, troubleshooting, and guidance so your website and digital presence continue running smoothly as your business grows.",
  },
  {
    question: "How does your project development process work?",
    answer:
      "We follow five clear stages: Discover (understanding your goals), Strategize (planning structure and priorities), Design (crafting clear visual experiences), Develop (building responsive, reliable solutions), and Deliver (testing, launching, and supporting your project).",
  },
  {
    question: "Does Eneblur work with businesses outside Hubballi?",
    answer:
      "Yes. While Eneblur Consulting is based in Hubballi, we collaborate with businesses across Karnataka, India, and beyond through smooth remote communication and regular project updates.",
  },
];

const FaqItem = memo(function FaqItem({ index, question, answer, isOpen, onToggle }) {
  const triggerId = `faq-trigger-${index}`;
  const panelId = `faq-panel-${index}`;

  return (
    <div className={`faq-item${isOpen ? " is-open" : ""}`}>
      <h3 className="faq-item__heading">
        <button
          id={triggerId}
          type="button"
          className="faq-item__trigger"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => onToggle(index)}
        >
          <span className="faq-item__question">{question}</span>
          <span className="faq-item__icon" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none">
              <path
                d="M8 3.25v9.5M3.25 8h9.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        className="faq-item__panel"
        aria-hidden={!isOpen}
      >
        <div className="faq-item__panel-inner">
          <p className="faq-item__answer">{answer}</p>
        </div>
      </div>
    </div>
  );
});

function FaqSection() {
  const sectionRef = useRef(null);
  const [openIndex, setOpenIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isReduced: "(prefers-reduced-motion: reduce)",
        isMotion: "(prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const { isReduced } = context.conditions;
        if (isReduced) return undefined;

        const intro = section.querySelector(".faq-section__intro");
        const items = Array.from(section.querySelectorAll(".faq-item"));

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 80%",
            once: true,
          },
        });

        if (intro) {
          tl.fromTo(
            intro,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.6,
              ease: "power2.out",
              clearProps: "transform,opacity",
            },
            0,
          );
        }

        if (items.length) {
          tl.fromTo(
            items,
            { opacity: 0, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              stagger: 0.045,
              ease: "power2.out",
              clearProps: "transform,opacity",
            },
            0.1,
          );
        }

        return undefined;
      },
      section,
    );

    return () => mm.revert();
  }, []);

  const handleToggle = useCallback((index) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  }, []);

  return (
    <section
      ref={sectionRef}
      id="faq"
      className="faq-section"
      aria-labelledby="faq-heading"
    >
      <div className="faq-section__inner">
        <div className="faq-section__intro">
          <p className="faq-section__eyebrow">FREQUENTLY ASKED</p>
          <h2 id="faq-heading" className="faq-section__heading">
            Got Questions?{" "}
            <span className="faq-section__gradient">We&apos;ve Got Answers.</span>
          </h2>
          <p className="faq-section__description">
            Clear answers to help you understand our services, process, and how
            we work with businesses to choose the right digital solutions.
          </p>
        </div>

        <div className="faq-list" role="presentation">
          {FAQ_ITEMS.map(({ question, answer }, index) => (
            <FaqItem
              key={question}
              index={index}
              question={question}
              answer={answer}
              isOpen={openIndex === index}
              onToggle={handleToggle}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default FaqSection;
