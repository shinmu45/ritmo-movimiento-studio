/**
 * Ritmo & Movimiento Studio - Main Application Script (ES6+)
 */

document.addEventListener("DOMContentLoaded", () => {
  initNavbarEffects();
  initRevealAnimations();
  initDynamicYear();
  initBackToTop();
  initClassesFilter();
  initScheduleAndPricing();
  initContactForm();
});

/**
 * Highlights the active navigation link based on the current page URL
 * and applies a scrolled class to the navbar.
 */
function initNavbarEffects() {
  const navbar = document.querySelector(".studio-navbar");
  const navLinks = document.querySelectorAll(".studio-navbar .nav-link");
  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  navLinks.forEach((link) => {
    const linkPage = link.getAttribute("href");
    if (linkPage === currentPage) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    } else {
      link.classList.remove("active");
      link.removeAttribute("aria-current");
    }
  });

  if (!navbar) return;

  const handleScroll = () => {
    navbar.classList.toggle("scrolled", window.scrollY > 24);
  };

  handleScroll();
  window.addEventListener("scroll", handleScroll, { passive: true });
}

/**
 * Reveals elements with [data-reveal] as they enter the viewport.
 */
function initRevealAnimations() {
  const elements = document.querySelectorAll("[data-reveal]");
  if (!elements.length) return;

  if (!("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("revealed"));
    return;
  }

  document.documentElement.classList.add("js-reveal");

  const revealIfVisible = (el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.98 && rect.bottom > 0) {
      el.classList.add("revealed");
      return true;
    }
    return false;
  };

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: "0px 0px -10px 0px" }
  );

  elements.forEach((el) => {
    if (!revealIfVisible(el)) {
      observer.observe(el);
    }
  });
}

/**
 * Updates footer copyright year automatically.
 */
function initDynamicYear() {
  const yearEls = document.querySelectorAll("[data-current-year]");
  const year = new Date().getFullYear();
  yearEls.forEach((el) => {
    el.textContent = year;
  });
}

/**
 * Controls visibility and click behavior of the Back-to-Top button.
 */
function initBackToTop() {
  const btn = document.getElementById("backToTopBtn");
  if (!btn) return;

  window.addEventListener(
    "scroll",
    () => {
      btn.classList.toggle("visible", window.scrollY > 360);
    },
    { passive: true }
  );

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/**
 * Interactive filter for clases.html (by style, age group, level, and search text).
 */
function initClassesFilter() {
  const grid = document.getElementById("classesGrid");
  if (!grid) return;

  const styleButtons = document.querySelectorAll("[data-filter-style]");
  const ageSelect = document.getElementById("filterAge");
  const levelSelect = document.getElementById("filterLevel");
  const searchInput = document.getElementById("filterSearch");
  const resetBtn = document.getElementById("resetFiltersBtn");
  const clearEmptyBtn = document.getElementById("clearEmptyFiltersBtn");
  const resultsCount = document.getElementById("classesCount");
  const emptyState = document.getElementById("classesEmptyState");
  const cards = Array.from(grid.querySelectorAll("[data-class-card]"));

  let selectedStyle = "todos";

  // Check if URL has ?estilo= parameter
  const params = new URLSearchParams(window.location.search);
  const urlStyle = params.get("estilo");
  if (urlStyle) {
    selectedStyle = urlStyle.toLowerCase();
    styleButtons.forEach((btn) => {
      btn.classList.toggle(
        "active",
        btn.getAttribute("data-filter-style") === selectedStyle
      );
    });
  }

  const applyFilters = () => {
    const selectedAge = ageSelect ? ageSelect.value : "todas";
    const selectedLevel = levelSelect ? levelSelect.value : "todos";
    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";

    let visibleCount = 0;

    cards.forEach((card) => {
      const cardStyle = card.dataset.style || "";
      const cardAges = (card.dataset.age || "").split(",");
      const cardLevel = card.dataset.level || "";
      const cardText = card.textContent.toLowerCase();

      const matchesStyle =
        selectedStyle === "todos" || cardStyle === selectedStyle;
      const matchesAge =
        selectedAge === "todas" || cardAges.includes(selectedAge);
      const matchesLevel =
        selectedLevel === "todos" || cardLevel === selectedLevel;
      const matchesQuery = !query || cardText.includes(query);

      const isVisible =
        matchesStyle && matchesAge && matchesLevel && matchesQuery;

      card.classList.toggle("d-none", !isVisible);
      if (isVisible) visibleCount += 1;
    });

    if (resultsCount) {
      resultsCount.textContent = `${visibleCount} ${
        visibleCount === 1 ? "programa encontrado" : "programas encontrados"
      }`;
    }

    if (emptyState) {
      emptyState.classList.toggle("d-none", visibleCount > 0);
    }
  };

  const resetAllFilters = () => {
    selectedStyle = "todos";
    styleButtons.forEach((btn) => {
      btn.classList.toggle(
        "active",
        btn.getAttribute("data-filter-style") === "todos"
      );
    });
    if (ageSelect) ageSelect.value = "todas";
    if (levelSelect) levelSelect.value = "todos";
    if (searchInput) searchInput.value = "";
    applyFilters();
  };

  styleButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedStyle = btn.getAttribute("data-filter-style") || "todos";
      styleButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      applyFilters();
    });
  });

  if (ageSelect) ageSelect.addEventListener("change", applyFilters);
  if (levelSelect) levelSelect.addEventListener("change", applyFilters);
  if (searchInput) searchInput.addEventListener("input", applyFilters);
  if (resetBtn) resetBtn.addEventListener("click", resetAllFilters);
  if (clearEmptyBtn) clearEmptyBtn.addEventListener("click", resetAllFilters);

  applyFilters();
}

/**
 * Interactive schedule filtering and billing toggle on horarios.html.
 */
function initScheduleAndPricing() {
  const scheduleBody = document.getElementById("scheduleTableBody");
  if (scheduleBody) {
    const dayButtons = document.querySelectorAll("[data-filter-day]");
    const levelSelect = document.getElementById("scheduleLevelFilter");
    const rows = Array.from(scheduleBody.querySelectorAll("tr"));
    const noRowsMsg = document.getElementById("scheduleEmptyState");
    let activeDay = "todos";

    const filterSchedule = () => {
      const selectedLevel = levelSelect ? levelSelect.value : "todos";
      let visibleRows = 0;

      rows.forEach((row) => {
        const rowDay = row.dataset.day || "";
        const rowLevel = row.dataset.level || "";

        const matchDay = activeDay === "todos" || rowDay === activeDay;
        const matchLevel =
          selectedLevel === "todos" || rowLevel === selectedLevel;

        const show = matchDay && matchLevel;
        row.classList.toggle("d-none", !show);
        if (show) visibleRows += 1;
      });

      if (noRowsMsg) {
        noRowsMsg.classList.toggle("d-none", visibleRows > 0);
      }
    };

    dayButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeDay = btn.getAttribute("data-filter-day") || "todos";
        dayButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        filterSchedule();
      });
    });

    if (levelSelect) {
      levelSelect.addEventListener("change", filterSchedule);
    }
  }

  // Monthly vs Quarterly pricing toggle
  const billingToggle = document.getElementById("billingToggle");
  if (billingToggle) {
    const priceEls = document.querySelectorAll("[data-monthly-price]");
    const periodEls = document.querySelectorAll("[data-billing-period]");

    const updatePrices = () => {
      const isQuarterly = billingToggle.checked;
      priceEls.forEach((el) => {
        const monthly = Number(el.dataset.monthlyPrice);
        const quarterly = Number(el.dataset.quarterlyPrice);
        el.textContent = `$${isQuarterly ? quarterly : monthly}`;
      });
      periodEls.forEach((el) => {
        el.textContent = isQuarterly ? "/ mes (plan trimestral)" : "/ mes";
      });
    };

    billingToggle.addEventListener("change", updatePrices);
    updatePrices();
  }
}

/**
 * Custom JavaScript validation and query-param prefill for contacto.html.
 */
function initContactForm() {
  const form = document.getElementById("enrollmentForm");
  if (!form) return;

  const fullName = document.getElementById("fullName");
  const email = document.getElementById("email");
  const phone = document.getElementById("phone");
  const ageGroup = document.getElementById("ageGroup");
  const danceStyle = document.getElementById("danceStyle");
  const preferredSchedule = document.getElementById("preferredSchedule");
  const message = document.getElementById("message");
  const terms = document.getElementById("termsCheck");
  const successAlert = document.getElementById("formSuccessAlert");
  const summaryEl = document.getElementById("formSuccessSummary");

  // Pre-fill style or plan if passed via URL query string
  const params = new URLSearchParams(window.location.search);
  const preselectedClass = params.get("clase");
  const preselectedPlan = params.get("plan");

  if (preselectedClass && danceStyle) {
    const matchingOption = Array.from(danceStyle.options).find(
      (opt) => opt.value.toLowerCase() === preselectedClass.toLowerCase()
    );
    if (matchingOption) {
      danceStyle.value = matchingOption.value;
    }
  }

  if (preselectedPlan && message) {
    message.value = `Hola, me interesa inscribirme en el plan "${preselectedPlan}". Quisiera confirmar disponibilidad.`;
  }

  const validators = {
    fullName: (val) => val.trim().length >= 3,
    email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()),
    phone: (val) => /^[+\d\s()-]{8,18}$/.test(val.trim()),
    ageGroup: (val) => val !== "",
    danceStyle: (val) => val !== "",
    preferredSchedule: (val) => val !== "",
    terms: (checked) => checked === true,
  };

  const validateField = (input, isValid) => {
    if (!input) return true;
    input.classList.toggle("is-valid", isValid);
    input.classList.toggle("is-invalid", !isValid);
    return isValid;
  };

  // Real-time feedback on blur/change
  fullName?.addEventListener("input", () =>
    validateField(fullName, validators.fullName(fullName.value))
  );
  email?.addEventListener("input", () =>
    validateField(email, validators.email(email.value))
  );
  phone?.addEventListener("input", () =>
    validateField(phone, validators.phone(phone.value))
  );
  ageGroup?.addEventListener("change", () =>
    validateField(ageGroup, validators.ageGroup(ageGroup.value))
  );
  danceStyle?.addEventListener("change", () =>
    validateField(danceStyle, validators.danceStyle(danceStyle.value))
  );
  preferredSchedule?.addEventListener("change", () =>
    validateField(
      preferredSchedule,
      validators.preferredSchedule(preferredSchedule.value)
    )
  );
  terms?.addEventListener("change", () =>
    validateField(terms, validators.terms(terms.checked))
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const results = [
      validateField(fullName, validators.fullName(fullName.value)),
      validateField(email, validators.email(email.value)),
      validateField(phone, validators.phone(phone.value)),
      validateField(ageGroup, validators.ageGroup(ageGroup.value)),
      validateField(danceStyle, validators.danceStyle(danceStyle.value)),
      validateField(
        preferredSchedule,
        validators.preferredSchedule(preferredSchedule.value)
      ),
      validateField(terms, validators.terms(terms.checked)),
    ];

    const isFormValid = results.every(Boolean);

    if (!isFormValid) {
      const firstInvalid = form.querySelector(".is-invalid");
      firstInvalid?.focus();
      return;
    }

    if (summaryEl) {
      summaryEl.textContent = `Gracias, ${fullName.value.trim()}. Recibimos tu solicitud para ${
        danceStyle.value
      } (${ageGroup.value}) en horario ${
        preferredSchedule.value
      }. Te escribiremos a ${email.value.trim()} en menos de 24 horas.`;
    }

    if (successAlert) {
      successAlert.classList.remove("d-none");
      successAlert.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    form.reset();
    form.querySelectorAll(".is-valid, .is-invalid").forEach((el) => {
      el.classList.remove("is-valid", "is-invalid");
    });
  });
}
