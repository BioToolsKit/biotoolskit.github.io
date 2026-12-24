(() => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  const navLinks = nav ? [...nav.querySelectorAll('a[href^="#"]')] : [];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const closeMenu = () => {
    if (!toggle || !nav) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation");
  };

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.setAttribute("aria-label", open ? "Open navigation" : "Close navigation");
      nav.classList.toggle("is-open", !open);
    });

    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMenu();
    });
    document.addEventListener("click", event => {
      if (!nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
    });
  }

  const updateHeader = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach(link => {
          const active = link.getAttribute("href") === "#" + id;
          link.classList.toggle("is-active", active);
          if (active) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-32% 0px -54% 0px", threshold: 0 });
    sections.forEach(section => sectionObserver.observe(section));
  }

  const revealTargets = [
    ".hero-copy", ".hero-art", ".section-heading", ".tool-card",
    ".docking-symbol", ".docking-content", ".docking-meta",
    ".approach-heading", ".principle", ".join-inner > *"
  ];
  const revealElements = [...new Set(revealTargets.flatMap(selector => [...document.querySelectorAll(selector)]))];

  if (!reduceMotion && "IntersectionObserver" in window) {
    revealElements.forEach((element, index) => {
      element.classList.add("reveal");
      if (element.classList.contains("tool-card")) {
        element.style.setProperty("--reveal-delay", (index % 4) * 75 + "ms");
      } else if (element.classList.contains("principle")) {
        element.style.setProperty("--reveal-delay", (index % 4) * 85 + "ms");
      }
    });

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -45px 0px" });

    revealElements.forEach(element => revealObserver.observe(element));
  }

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();