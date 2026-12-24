(() => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  const hero = document.querySelector(".hero");
  const progress = document.querySelector(".scroll-progress");
  const navLinks = nav ? [...nav.querySelectorAll('a[href^="#"]')] : [];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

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

  // Scroll progress, glass header and restrained background parallax.
  let scrollQueued = false;
  const updateScrollEffects = () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollTop / scrollable));
      if (header) header.classList.toggle("is-scrolled", scrollTop > 24);
      if (progress) progress.style.transform = `scaleX(${ratio})`;

      const drift = scrollTop / 220;
      const root = document.documentElement;
      root.style.setProperty("--page-scroll", ratio.toFixed(4));
      root.style.setProperty("--ambient-scroll-a", `${Math.sin(drift) * 95}px`);
      root.style.setProperty("--ambient-scroll-b", `${Math.cos(drift * .82) * -110}px`);
      root.style.setProperty("--ambient-scroll-c", `${Math.sin(drift * .68) * 72}px`);
      root.style.setProperty("--ambient-scroll-d", `${Math.cos(drift * .55) * -80}px`);
      scrollQueued = false;
    });
  };
  updateScrollEffects();
  window.addEventListener("scroll", updateScrollEffects, { passive: true });
  window.addEventListener("resize", updateScrollEffects, { passive: true });

  // Keep the navigation's active marker in sync with the visible section.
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

  // AOS-inspired staggered reveals for the page's main content groups.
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
        element.style.setProperty("--reveal-delay", (index % 4) * 85 + "ms");
      } else if (element.classList.contains("principle")) {
        element.style.setProperty("--reveal-delay", (index % 4) * 95 + "ms");
      }
    });

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.10, rootMargin: "0px 0px -35px 0px" });

    revealElements.forEach(element => revealObserver.observe(element));
  }

  // Pointer-following green light in the hero, similar to the reference site's glow.
  if (hero && finePointer && !reduceMotion) {
    hero.addEventListener("pointermove", event => {
      const rect = hero.getBoundingClientRect();
      hero.style.setProperty("--pointer-x", `${event.clientX - rect.left}px`);
      hero.style.setProperty("--pointer-y", `${event.clientY - rect.top}px`);
    }, { passive: true });
  }

  // Subtle pointer sheen and restrained 3D tilt on research cards.
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".tool-card").forEach(card => {
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
        card.style.setProperty("--pointer-x", `${(x * 100).toFixed(1)}%`);
        card.style.setProperty("--pointer-y", `${(y * 100).toFixed(1)}%`);
        card.style.setProperty("--tilt-x", `${((x - .5) * 3.2).toFixed(2)}deg`);
        card.style.setProperty("--tilt-y", `${((.5 - y) * 3.2).toFixed(2)}deg`);
      }, { passive: true });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--pointer-x", "100%");
        card.style.setProperty("--pointer-y", "0%");
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
      }, { passive: true });
    });
  }

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();