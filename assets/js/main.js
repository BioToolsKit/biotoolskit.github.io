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

  // Element-by-element entrance choreography: each content item enters on its own.
  const enterItems = new Set();
  const prepareEnter = (element, direction = "up", delay = 0) => {
    if (!element || enterItems.has(element)) return;
    element.classList.add("enter-item", `enter-${direction}`);
    element.style.setProperty("--enter-delay", `${delay}ms`);
    enterItems.add(element);
  };
  const prepareGroup = (selector, direction, step = 70, initial = 0) => {
    document.querySelectorAll(selector).forEach((element, index) => {
      prepareEnter(element, direction, initial + index * step);
    });
  };

  // Header and hero: brand/navigation arrive first, then the copy and emblem.
  prepareGroup(".brand", "left", 0);
  prepareGroup(".site-nav a", "up", 65, 90);
  prepareGroup(".menu-toggle", "scale", 0);
  prepareGroup(".hero-copy > .eyebrow", "left", 0);
  prepareGroup(".hero-copy > h1", "left", 0, 100);
  prepareGroup(".hero-copy > .hero-lead", "left", 0, 210);
  prepareGroup(".hero-copy > .hero-actions", "up", 0, 320);
  prepareGroup(".hero-copy > .hero-values", "up", 0, 430);
  document.querySelectorAll(".hero-actions > .button").forEach((element, index) => prepareEnter(element, "up", 340 + index * 95));
  document.querySelectorAll(".hero-values > span").forEach((element, index) => prepareEnter(element, "up", 470 + index * 85));
  prepareGroup(".hero-art > .hero-logo", "scale", 0, 220);
  prepareGroup(".hero-art > .art-caption", "right", 0, 360);
  prepareGroup(".hero-art > .art-chip-top, .hero-art > .art-chip-side", "scale", 100, 290);
  document.querySelectorAll(".art-caption > span").forEach((element, index) => prepareEnter(element, "right", 390 + index * 75));

  // Section titles: eyebrow and heading enter from the left; descriptions from the right.
  prepareGroup(".section-heading .eyebrow", "left");
  prepareGroup(".section-heading h2", "left", 0, 90);
  prepareGroup(".section-heading > p", "right", 0, 180);

  // Each card's icon, status, title, description and action gets its own short delay.
  document.querySelectorAll(".tool-card").forEach(card => {
    card.querySelectorAll(".tool-icon, .tool-card-top, h3, p, .card-link, .card-note")
      .forEach((element, index) => {
        const direction = element.matches(".tool-icon") ? "scale"
          : element.matches(".card-link, .card-note") ? "right"
          : element.matches(".tool-card-top") ? "left" : "up";
        prepareEnter(element, direction, index * 65);
      });
    card.querySelectorAll(".status, .card-index").forEach((element, index) => {
      prepareEnter(element, "up", 120 + index * 45);
    });
  });

  // Feature band elements arrive from their own visual directions.
  prepareGroup(".docking-symbol", "scale");
  prepareGroup(".docking-content .eyebrow", "left");
  prepareGroup(".docking-content h2", "left", 0, 85);
  prepareGroup(".docking-content p", "left", 0, 170);
  prepareGroup(".docking-meta > *", "right", 90);

  // The approach statement and each principle's number/title/body are independent.
  prepareGroup(".approach-heading .eyebrow", "left");
  prepareGroup(".approach-heading h2", "left", 0, 90);
  prepareGroup(".approach-heading p", "left", 0, 190);
  document.querySelectorAll(".principle").forEach((principle, index) => {
    prepareEnter(principle.querySelector(".principle-number"), "left", index * 80);
    prepareEnter(principle.querySelector("h3"), "up", index * 80 + 65);
    prepareEnter(principle.querySelector("p"), "right", index * 80 + 125);
  });

  // Closing CTA and footer receive a final, balanced stagger.
  prepareGroup(".join-inner .eyebrow", "left");
  prepareGroup(".join-inner h2", "left", 0, 85);
  prepareGroup(".join-inner p", "left", 0, 170);
  prepareGroup(".join-inner .button", "right", 0, 180);
  prepareGroup(".footer-brand", "left");
  prepareGroup(".footer-copy", "up", 0, 90);
  prepareGroup(".footer-links a", "right", 75, 130);

  if (reduceMotion) {
    enterItems.forEach(element => element.classList.add("is-entered"));
  } else if ("IntersectionObserver" in window) {
    const enterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-entered");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -28px 0px" });
    enterItems.forEach(element => enterObserver.observe(element));
  } else {
    enterItems.forEach(element => element.classList.add("is-entered"));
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