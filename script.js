/**
 * SAMANTHACONNECTS.COM — Interactive Behavior & Accessibility Enhancements
 * Vanilla JS: Mobile Nav, Service Pillar Tabs, Portfolio Filtering,
 * Scroll Reveal Animations, Subtle Metric Animation, and Contact Handling.
 */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Accessible Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  const navToggle = document.querySelector(".nav-toggle");
  const primaryNav = document.getElementById("primary-nav");

  if (navToggle && primaryNav) {
    const closeMenu = () => {
      primaryNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    };

    navToggle.addEventListener("click", () => {
      const isOpen = primaryNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    // Close menu when an anchor link is clicked
    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    // Close menu with Escape key
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
        closeMenu();
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Interactive Service Pillar Tabs (with Keyboard Navigation)
     ------------------------------------------------------------------------ */
  const tabs = Array.from(document.querySelectorAll('.pillar-tab[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('.pillar-panel[role="tabpanel"]'));

  const activateTab = (targetTab, shouldFocus = false) => {
    tabs.forEach((tab) => {
      const isSelected = tab === targetTab;
      tab.classList.toggle("is-active", isSelected);
      tab.setAttribute("aria-selected", String(isSelected));
      tab.setAttribute("tabindex", isSelected ? "0" : "-1");
    });

    panels.forEach((panel) => {
      const isMatch = panel.id === targetTab.getAttribute("aria-controls");
      panel.hidden = !isMatch;
      panel.classList.toggle("is-active", isMatch);
    });

    if (shouldFocus) {
      targetTab.focus();
    }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));

    tab.addEventListener("keydown", (event) => {
      let nextIndex = null;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        nextIndex = (index + 1) % tabs.length;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = tabs.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        activateTab(tabs[nextIndex], true);
      }
    });
  });

  // Pre-select Service Interest dropdown when clicking pillar CTAs
  const serviceSelect = document.getElementById("service-interest");
  document.querySelectorAll("[data-prefill-service]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      if (!serviceSelect) return;
      const value = trigger.getAttribute("data-prefill-service");
      if (value) {
        serviceSelect.value = value;
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. Portfolio Category Filter Tags
     ------------------------------------------------------------------------ */
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn[data-filter]"));
  const portfolioCards = Array.from(document.querySelectorAll(".portfolio-card[data-category]"));

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.getAttribute("data-filter");

      filterButtons.forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle("is-active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });

      portfolioCards.forEach((card) => {
        const categories = (card.getAttribute("data-category") || "").split(/\s+/);
        const shouldShow = filter === "all" || categories.includes(filter);
        card.classList.toggle("is-hidden", !shouldShow);
      });
    });
  });

  /* ------------------------------------------------------------------------
     5. Scroll-Triggered Reveal Animations & Subtle Metric Count-Up
     ------------------------------------------------------------------------ */
  const revealElements = Array.from(document.querySelectorAll("[data-reveal]"));
  const metricNumbers = Array.from(document.querySelectorAll(".metric-number[data-count-target]"));

  const animateMetric = (el) => {
    if (el.dataset.animated === "true") return;
    el.dataset.animated = "true";

    const target = parseFloat(el.dataset.countTarget || "0");
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";

    if (prefersReducedMotion) {
      el.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
      return;
    }

    const duration = 850;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;
      el.textContent = `${prefix}${current.toFixed(decimals)}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
      }
    };

    requestAnimationFrame(step);
  };

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
    metricNumbers.forEach((el) => animateMetric(el));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = parseInt(el.getAttribute("data-delay") || "0", 10);
          setTimeout(() => {
            el.classList.add("is-visible");
          }, delay);
          observer.unobserve(el);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
    );

    revealElements.forEach((el) => revealObserver.observe(el));

    const metricObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateMetric(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );

    metricNumbers.forEach((el) => metricObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     6. Contact Form Submission (Formspree + Automatic Mailto Fallback)
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");

  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      formStatus.classList.remove("is-error");

      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        formStatus.textContent = "Please complete all required fields before sending.";
        formStatus.classList.add("is-error");
        return;
      }

      const actionUrl = contactForm.getAttribute("action") || "";
      const formData = new FormData(contactForm);
      const name = String(formData.get("name") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const service = String(formData.get("service_interest") || "").trim();
      const message = String(formData.get("message") || "").trim();

      // If Formspree endpoint hasn't been configured yet, gracefully open mailto
      if (!actionUrl || actionUrl.includes("YOUR_FORMSPREE_ID")) {
        const subject = encodeURIComponent(`[SamanthaConnects] ${service} Inquiry from ${name}`);
        const body = encodeURIComponent(
          `Name: ${name}\nEmail: ${email}\nService Interest: ${service}\n\nProject Brief:\n${message}`
        );
        formStatus.textContent = "Opening your email client to send directly to srileydrake@gmail.com...";
        window.location.href = `mailto:srileydrake@gmail.com?subject=${subject}&body=${body}`;
        return;
      }

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      formStatus.textContent = "Sending your inquiry...";

      try {
        const response = await fetch(actionUrl, {
          method: "POST",
          body: formData,
          headers: { Accept: "application/json" },
        });

        if (response.ok) {
          contactForm.reset();
          formStatus.textContent = "Thank you—your inquiry has been received. Samantha will reply directly.";
        } else {
          throw new Error("Submission failed");
        }
      } catch (_err) {
        formStatus.textContent =
          "There was an issue submitting the form. Please email srileydrake@gmail.com directly.";
        formStatus.classList.add("is-error");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
})();