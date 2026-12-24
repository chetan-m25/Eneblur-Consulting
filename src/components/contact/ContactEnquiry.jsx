import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "../../styles/ContactEnquiry.css";

gsap.registerPlugin(ScrollTrigger);

const SERVICES = [
  "Website Development",
  "Mobile App Development",
  "Digital Marketing",
  "Search Engine Optimization",
  "Social Media Marketing",
  "Graphic Design",
  "Branding & Creative Communication",
];

const INITIAL_VALUES = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  service: "",
  message: "",
};

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = "Please enter your name.";
  if (!values.email.trim()) {
    errors.email = "Please enter your email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (
    values.phone.trim() &&
    !/^[+]?[\d\s()-]{7,18}$/.test(values.phone.trim())
  ) {
    errors.phone = "Please enter a valid phone number.";
  }
  if (!values.subject.trim()) errors.subject = "Please add a short subject.";
  if (!values.service) {
    errors.service = "Please select a service you are interested in.";
  }
  if (!values.message.trim() || values.message.trim().length < 10) {
    errors.message = "Please share a few details (at least 10 characters).";
  }
  return errors;
}

function buildMailtoHref(values) {
  const subject = encodeURIComponent(
    `[Website Enquiry] ${values.subject.trim()} — ${values.service}`,
  );
  const body = encodeURIComponent(
    [
      `Name: ${values.name.trim()}`,
      `Email: ${values.email.trim()}`,
      values.phone.trim() ? `Phone: ${values.phone.trim()}` : null,
      `Service Interest: ${values.service}`,
      "",
      values.message.trim(),
    ]
      .filter(Boolean)
      .join("\n"),
  );
  return `mailto:eneblurconsulting@gmail.com?subject=${subject}&body=${body}`;
}

function ContactEnquiry() {
  const sectionRef = useRef(null);
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [integrationNotice, setIntegrationNotice] = useState(false);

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

        gsap.fromTo(
          section.querySelectorAll(".c-form__draw-rule"),
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.85,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: section,
              start: "top 76%",
              once: true,
            },
          },
        );

        gsap.fromTo(
          section.querySelectorAll(".c-form__slide"),
          { opacity: 0, x: -18 },
          {
            opacity: 1,
            x: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: {
              trigger: section,
              start: "top 74%",
              once: true,
            },
          },
        );

        return undefined;
      },
      section,
    );

    return () => mm.revert();
  }, []);

  const handleChange = (field) => (event) => {
    const nextValue = event.target.value;
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    setIntegrationNotice(false);
    if (touched[field]) {
      setErrors((prev) => {
        const next = validate({ ...values, [field]: nextValue });
        return { ...prev, [field]: next[field] };
      });
    }
  };

  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const next = validate(values);
    setErrors((prev) => ({ ...prev, [field]: next[field] }));
  };

  const handleServiceSelect = (service) => {
    setValues((prev) => ({ ...prev, service }));
    setTouched((prev) => ({ ...prev, service: true }));
    setErrors((prev) => ({ ...prev, service: undefined }));
    setIntegrationNotice(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    setTouched({
      name: true,
      email: true,
      phone: true,
      subject: true,
      service: true,
      message: true,
    });

    if (Object.keys(validationErrors).length > 0) {
      setIntegrationNotice(false);
      const firstInvalid = Object.keys(validationErrors)[0];
      const fieldEl = sectionRef.current?.querySelector(
        `[data-field="${firstInvalid}"]`,
      );
      fieldEl?.focus();
      return;
    }

    setIntegrationNotice(true);
  };

  return (
    <section
      ref={sectionRef}
      id="enquiry-form"
      className="c-form"
      aria-labelledby="contact-enquiry-heading"
    >
      <div className="c-form__inner">
        <div className="c-form__meta-row">
          <span className="c-form__index">02 / ENQUIRY</span>
          <span className="c-form__direct">
            <a href="mailto:eneblurconsulting@gmail.com">
              eneblurconsulting@gmail.com
            </a>
            <span aria-hidden="true">·</span>
            <a href="tel:+917686006867">+91 76860 06867</a>
            <span aria-hidden="true">·</span>
            <a href="tel:+917795857129">+91 77958 57129</a>
          </span>
        </div>
        <span className="c-form__draw-rule" aria-hidden="true" />

        <header className="c-form__header">
          <h2
            id="contact-enquiry-heading"
            className="c-form__slide c-form__heading"
          >
            TELL US WHAT YOU&apos;RE{" "}
            <span className="c-form__accent">IMAGINING.</span>
          </h2>
          <p className="c-form__slide c-form__intro">
            Fill in the brief below. We review every enquiry directly from our
            Hubballi headquarters.
          </p>
        </header>

        <form className="c-form__body" onSubmit={handleSubmit} noValidate>
          {/* Section 01: Identity */}
          <span className="c-form__draw-rule" aria-hidden="true" />
          <div className="c-form__band">
            <div className="c-form__band-label">
              <span className="c-form__step-num">01</span>
              <span className="c-form__step-title">Your Details</span>
            </div>

            <div className="c-form__band-fields">
              <div className="c-form__row-2">
                <div className="c-form__field">
                  <label htmlFor="enquiry-name">
                    Full Name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="enquiry-name"
                    data-field="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Your full name"
                    value={values.name}
                    onChange={handleChange("name")}
                    onBlur={handleBlur("name")}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "err-name" : undefined}
                    required
                  />
                  <span className="c-form__underline" aria-hidden="true" />
                  {errors.name && (
                    <p id="err-name" className="c-form__error" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="c-form__field">
                  <label htmlFor="enquiry-email">
                    Email Address <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="enquiry-email"
                    data-field="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    value={values.email}
                    onChange={handleChange("email")}
                    onBlur={handleBlur("email")}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "err-email" : undefined}
                    required
                  />
                  <span className="c-form__underline" aria-hidden="true" />
                  {errors.email && (
                    <p id="err-email" className="c-form__error" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="c-form__field c-form__field--half">
                <label htmlFor="enquiry-phone">Phone Number</label>
                <input
                  id="enquiry-phone"
                  data-field="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+91 98765 43210"
                  value={values.phone}
                  onChange={handleChange("phone")}
                  onBlur={handleBlur("phone")}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "err-phone" : undefined}
                />
                <span className="c-form__underline" aria-hidden="true" />
                {errors.phone && (
                  <p id="err-phone" className="c-form__error" role="alert">
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Section 02: Scope */}
          <span className="c-form__draw-rule" aria-hidden="true" />
          <div className="c-form__band">
            <div className="c-form__band-label">
              <span className="c-form__step-num">02</span>
              <span className="c-form__step-title">Project Scope</span>
            </div>

            <div className="c-form__band-fields">
              <div className="c-form__field">
                <label htmlFor="enquiry-subject">
                  Subject <span aria-hidden="true">*</span>
                </label>
                <input
                  id="enquiry-subject"
                  data-field="subject"
                  name="subject"
                  type="text"
                  placeholder="e.g. Website redesign or brand campaign"
                  value={values.subject}
                  onChange={handleChange("subject")}
                  onBlur={handleBlur("subject")}
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={errors.subject ? "err-subject" : undefined}
                  required
                />
                <span className="c-form__underline" aria-hidden="true" />
                {errors.subject && (
                  <p id="err-subject" className="c-form__error" role="alert">
                    {errors.subject}
                  </p>
                )}
              </div>

              <fieldset
                className="c-form__fieldset"
                aria-describedby={errors.service ? "err-service" : undefined}
              >
                <legend>
                  Service Interest <span aria-hidden="true">*</span>
                </legend>
                <div className="c-form__chips">
                  {SERVICES.map((service, index) => {
                    const selected = values.service === service;
                    return (
                      <button
                        key={service}
                        type="button"
                        data-field={index === 0 ? "service" : undefined}
                        className={`c-form__chip${selected ? " is-selected" : ""}`}
                        aria-pressed={selected}
                        onClick={() => handleServiceSelect(service)}
                      >
                        {service}
                      </button>
                    );
                  })}
                </div>
                {errors.service && (
                  <p id="err-service" className="c-form__error" role="alert">
                    {errors.service}
                  </p>
                )}
              </fieldset>
            </div>
          </div>

          {/* Section 03: Message */}
          <span className="c-form__draw-rule" aria-hidden="true" />
          <div className="c-form__band">
            <div className="c-form__band-label">
              <span className="c-form__step-num">03</span>
              <span className="c-form__step-title">Message</span>
            </div>

            <div className="c-form__band-fields">
              <div className="c-form__field">
                <label htmlFor="enquiry-message">
                  Project Details <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id="enquiry-message"
                  data-field="message"
                  name="message"
                  rows="4"
                  placeholder="Share your goals, timeline, or anything helpful..."
                  value={values.message}
                  onChange={handleChange("message")}
                  onBlur={handleBlur("message")}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? "err-message" : undefined}
                  required
                />
                <span className="c-form__underline" aria-hidden="true" />
                {errors.message && (
                  <p id="err-message" className="c-form__error" role="alert">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="c-form__submit-bar">
                <button type="submit" className="agency-cta c-form__submit">
                  <span>Prepare Enquiry</span>
                  <span aria-hidden="true">→</span>
                </button>
                <p className="c-form__note">
                  Required fields are marked with *
                </p>
              </div>

              {integrationNotice && (
                <div className="c-form__notice" role="status" aria-live="polite">
                  <strong>Direct form submission isn&apos;t connected yet.</strong>
                  <p>
                    No backend endpoint is configured in this build, so your
                    message was not sent automatically. Connect an endpoint
                    (such as Formspree or a server API) to enable live
                    submissions, or send your validated enquiry via email below.
                  </p>
                  <a href={buildMailtoHref(values)} className="c-form__mailto">
                    Open in Email App <span aria-hidden="true">↗</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}

export default ContactEnquiry;
