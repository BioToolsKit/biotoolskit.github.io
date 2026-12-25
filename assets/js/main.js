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

  // BioToolsKit Local Runner pairing. Localhost is contacted only after an
  // explicit user action so browsers can request Loopback Network Access.
  const runnerDialog = document.getElementById("runner-dialog");
  if (runnerDialog) {
    const runnerUrlInput = document.getElementById("runner-url");
    const runnerCodeInput = document.getElementById("runner-pairing-code");
    const runnerConnectButton = document.getElementById("runner-connect-button");
    const runnerVerifyButton = document.getElementById("runner-verify-button");
    const runnerCloseButton = document.getElementById("runner-dialog-close");
    const runnerFeedback = document.getElementById("runner-feedback");
    const runnerConnectedPanel = document.getElementById("runner-connected-panel");
    const runnerConnectedTitle = document.getElementById("runner-connected-title");
    const runnerConnectedDetail = document.getElementById("runner-connected-detail");
    const runnerSessionKey = "biotoolskit.local-runner.session.v1";
    let runnerSession = null;
    let runnerBusy = false;

    const setRunnerFeedback = (message, kind = "") => {
      runnerFeedback.textContent = message;
      runnerFeedback.classList.remove("is-error", "is-success");
      if (kind) runnerFeedback.classList.add(kind === "error" ? "is-error" : "is-success");
    };

    const setRunnerBusy = busy => {
      runnerBusy = busy;
      runnerConnectButton.disabled = busy;
      runnerVerifyButton.disabled = busy;
      runnerConnectButton.textContent = busy ? "Connecting…" : "Connect and pair →";
      runnerVerifyButton.textContent = busy ? "Verifying…" : "Verify saved connection";
    };

    const setRunnerConnected = capabilities => {
      const version = typeof capabilities.runner_version === "string"
        ? capabilities.runner_version : "version unavailable";
      runnerConnectedTitle.textContent = `Connected to BioToolsKit Local Runner ${version}`;
      runnerConnectedDetail.textContent = capabilities.stage === "job_execution_v1"
        ? "Pairing is successful. This runner supports bounded local docking jobs using prepared PDBQT files. Website job-submission controls are being added separately."
        : "Pairing is successful. This runner currently verifies connectivity only; upgrade the Local Runner to enable local docking jobs.";
      runnerConnectedPanel.hidden = false;
      runnerConnectButton.hidden = true;
      runnerVerifyButton.hidden = false;
      setRunnerFeedback("Secure local pairing is active for this browser tab.", "success");
    };

    const clearRunnerConnected = () => {
      runnerConnectedPanel.hidden = true;
      runnerConnectButton.hidden = false;
      runnerVerifyButton.hidden = true;
      runnerSession = null;
    };

    const normaliseRunnerOrigin = value => {
      let parsed;
      try {
        parsed = new URL(value.trim());
      } catch {
        throw new Error("Enter the full local URL printed by the runner, for example http://127.0.0.1:54321.");
      }
      if (
        parsed.protocol !== "http:" ||
        parsed.hostname !== "127.0.0.1" ||
        !parsed.port ||
        parsed.username ||
        parsed.password ||
        parsed.pathname !== "/" ||
        parsed.search ||
        parsed.hash
      ) {
        throw new Error("For security, the runner URL must be http://127.0.0.1 with an explicit port and no extra path.");
      }
      return parsed.origin;
    };

    const fetchRunnerJson = async (origin, path, options = {}) => {
      const response = await fetch(origin + path, {
        mode: "cors",
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
        ...options
      });
      let payload = null;
      try {
        payload = await response.json();
      } catch {
        throw new Error("The local service returned an unreadable response. Check that the URL belongs to BioToolsKit Local Runner.");
      }
      if (!response.ok) {
        const messages = {
          401: "The pairing code or saved session was not accepted.",
          403: "The runner rejected this website origin. Start it with its default BioToolsKit website origin.",
          409: "This runner process is already paired. Verify the saved session or restart the runner to generate a new code.",
          410: "The pairing code has expired. Restart the runner and use its new code.",
          413: "The local service rejected an oversized request.",
          429: "The five pairing attempts have been used. Restart the runner to generate a new code."
        };
        throw new Error(messages[response.status] || `The local runner returned HTTP ${response.status}.`);
      }
      return payload;
    };

    const validateRunnerCapabilities = capabilities => {
      const connectivityOnly =
        capabilities.stage === "connectivity_only" &&
        capabilities.job_submission_enabled === false;
      const localJobsAvailable =
        capabilities.stage === "job_execution_v1" &&
        capabilities.job_submission_enabled === true;
      if (
        capabilities.api_version !== 1 ||
        (!connectivityOnly && !localJobsAvailable)
      ) {
        throw new Error("The runner returned an unknown capability stage.");
      }
      return capabilities;
    };

    const explainConnectionError = error => {
      if (error && error.message) {
        if (error.name === "TypeError" || /failed to fetch|networkerror|load failed/i.test(error.message)) {
          return "The browser could not reach the local runner. Confirm it is running, check the exact port printed in the terminal, and allow this site's Loopback/Local Network Access permission if your browser asks.";
        }
        return error.message;
      }
      return "The local connection could not be completed. Confirm that the runner is running and try again.";
    };

    const readSavedRunnerSession = () => {
      try {
        const raw = sessionStorage.getItem(runnerSessionKey);
        if (!raw) return null;
        const saved = JSON.parse(raw);
        if (saved && typeof saved.origin === "string" && typeof saved.token === "string" && /^[A-Za-z0-9_-]{40,}$/.test(saved.token)) return saved;
      } catch {
        // Storage may be unavailable in private or restricted browsing modes.
      }
      return null;
    };

    const saveRunnerSession = session => {
      runnerSession = session;
      try {
        sessionStorage.setItem(runnerSessionKey, JSON.stringify(session));
        return true;
      } catch {
        return false;
      }
    };

    const forgetRunnerSession = () => {
      runnerSession = null;
      try { sessionStorage.removeItem(runnerSessionKey); } catch { /* Storage is optional. */ }
      clearRunnerConnected();
    };

    const openRunnerDialog = event => {
      if (event) event.preventDefault();
      const saved = readSavedRunnerSession() || runnerSession;
      runnerConnectedPanel.hidden = true;
      runnerConnectButton.hidden = false;
      runnerVerifyButton.hidden = true;
      runnerCodeInput.value = "";

      if (saved) {
        try {
          const origin = normaliseRunnerOrigin(saved.origin);
          runnerSession = { origin, token: saved.token };
          runnerUrlInput.value = origin;
          setRunnerFeedback("A saved session is available. Select Connect and pair to verify it. A new pairing code is only needed after restarting the runner.");
        } catch {
          forgetRunnerSession();
          setRunnerFeedback("The saved local connection was invalid and has been cleared. Enter the current runner URL and pairing code to pair again.", "error");
        }
      } else {
        clearRunnerConnected();
        setRunnerFeedback("Enter the local URL and one-time pairing code, then select Connect and pair.");
      }

      if (typeof runnerDialog.showModal === "function") runnerDialog.showModal();
      else runnerDialog.setAttribute("open", "");
    };

    document.querySelectorAll("[data-open-runner-dialog]").forEach(trigger => {
      trigger.addEventListener("click", openRunnerDialog);
    });
    runnerCloseButton.addEventListener("click", () => {
      if (typeof runnerDialog.close === "function") runnerDialog.close();
      else runnerDialog.removeAttribute("open");
    });

    runnerConnectButton.addEventListener("click", async () => {
      if (runnerBusy) return;
      let origin;
      try {
        origin = normaliseRunnerOrigin(runnerUrlInput.value);
      } catch (error) {
        setRunnerFeedback(error.message, "error");
        runnerUrlInput.focus();
        return;
      }

      const code = runnerCodeInput.value.trim();
      const saved = runnerSession || readSavedRunnerSession();
      const canVerifySavedSession = Boolean(saved && saved.origin === origin);

      let pairingAccepted = false;
      setRunnerBusy(true);
      setRunnerFeedback(
        canVerifySavedSession
          ? "Checking the saved local session before requesting a new pairing…"
          : "Checking the local runner and requesting a secure pairing…"
      );

      try {
        if (canVerifySavedSession) {
          try {
            const capabilities = validateRunnerCapabilities(
              await fetchRunnerJson(origin, "/v1/capabilities", {
                method: "GET",
                headers: { "Authorization": `Bearer ${saved.token}` }
              })
            );
            runnerSession = { origin, token: saved.token };
            runnerCodeInput.value = "";
            setRunnerConnected(capabilities);
            return;
          } catch (error) {
            if (!error || error.message !== "The pairing code or saved session was not accepted.") {
              throw error;
            }
            forgetRunnerSession();
            setRunnerFeedback("The saved session is no longer valid. Checking whether this runner needs a fresh pairing code…");
          }
        }

        const health = await fetchRunnerJson(origin, "/v1/health");
        if (health.service !== "BioToolsKit Local Runner" || health.api_version !== 1) {
          throw new Error("The service at this address is not a supported BioToolsKit Local Runner API.");
        }
        if (health.paired) {
          throw new Error("This runner is already paired, but this browser has no valid saved session. Restart the runner to generate a fresh pairing code, then try again.");
        }
        if (!code) {
          setRunnerFeedback("Paste the current one-time pairing code from the runner terminal. A new code is needed only when pairing this browser or after restarting the runner.", "error");
          runnerCodeInput.focus();
          return;
        }

        const paired = await fetchRunnerJson(origin, "/v1/pair", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code })
        });
        if (paired.paired !== true || typeof paired.token !== "string" || paired.token.length < 40) {
          throw new Error("The runner response did not contain a valid pairing session.");
        }

        pairingAccepted = true;
        const savedSuccessfully = saveRunnerSession({ origin, token: paired.token });
        runnerCodeInput.value = "";
        const capabilities = validateRunnerCapabilities(
          await fetchRunnerJson(origin, "/v1/capabilities", {
            method: "GET",
            headers: { "Authorization": `Bearer ${paired.token}` }
          })
        );
        setRunnerConnected(capabilities);
        if (!savedSuccessfully) {
          setRunnerFeedback("Connected for this page session. Browser storage is unavailable, so the connection will not survive a reload.", "success");
        }
      } catch (error) {
        if (pairingAccepted && runnerSession && typeof runnerSession.token === "string") {
          runnerConnectButton.hidden = true;
          runnerVerifyButton.hidden = false;
          runnerCodeInput.value = "";
          setRunnerFeedback("The runner accepted pairing, but capability verification did not finish. Select Verify saved connection to retry without consuming another pairing attempt.", "error");
        } else {
          setRunnerFeedback(explainConnectionError(error), "error");
        }
      } finally {
        setRunnerBusy(false);
      }
    });

    runnerVerifyButton.addEventListener("click", async () => {
      if (runnerBusy) return;
      const saved = runnerSession || readSavedRunnerSession();
      if (!saved) {
        forgetRunnerSession();
        setRunnerFeedback("No saved session was found. Start the runner and pair again.", "error");
        return;
      }
      let origin;
      try {
        origin = normaliseRunnerOrigin(saved.origin);
      } catch (error) {
        forgetRunnerSession();
        setRunnerFeedback(error.message, "error");
        return;
      }

      setRunnerBusy(true);
      setRunnerFeedback("Verifying the saved local session…");
      try {
        const capabilities = await fetchRunnerJson(origin, "/v1/capabilities", {
          method: "GET",
          headers: { "Authorization": `Bearer ${saved.token}` }
        });
        validateRunnerCapabilities(capabilities);
        runnerSession = { origin, token: saved.token };
        setRunnerConnected(capabilities);
      } catch (error) {
        if (error && /pairing code or saved session/i.test(error.message)) {
          forgetRunnerSession();
          runnerUrlInput.value = "";
          setRunnerFeedback("This runner session has expired or the runner was restarted. Start it again and pair using its newly displayed code.", "error");
        } else {
          setRunnerFeedback(explainConnectionError(error), "error");
        }
      } finally {
        setRunnerBusy(false);
      }
    });
  }

})();