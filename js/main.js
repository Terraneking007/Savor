/* Shared site foundation. Modules are deferred classic scripts so the site
   works on a static server with no bundler, packages or external dependencies. */
(() => {
  "use strict";

  const Savor = (window.Savor = window.Savor || {});
  const ready = (callback) => {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
    } else callback();
  };
  Savor.ready = ready;

  function initNavigation() {
    const header = document.querySelector(".site-header");
    const toggle = header?.querySelector(".nav-toggle");
    const nav = header?.querySelector("#site-nav");
    if (!header || !toggle || !nav) return;

    // Dedicated navigation threshold keeps all seven links readable.
    // Synchronize with --bp-nav-desktop and the 76em CSS media query.
    const desktop = window.matchMedia("(min-width: 76em)");
    const accessibleLabel = toggle.querySelector(".sr-only");
    const isOpen = () => toggle.getAttribute("aria-expanded") === "true";

    function setOpen(open, returnFocus = false) {
      const mobileOpen = !desktop.matches && open;
      toggle.setAttribute("aria-expanded", String(mobileOpen));
      accessibleLabel.textContent = mobileOpen ? "Close menu" : "Open menu";
      nav.hidden = !desktop.matches && !mobileOpen;
      if (returnFocus && !desktop.matches) toggle.focus();
    }

    function measureHeader() {
      // Avoid obscuring anchor destinations if type or viewport changes header height.
      const height = Math.ceil(header.getBoundingClientRect().height);
      document.documentElement.style.setProperty("--header-height", height + "px");
    }

    function onViewportChange() {
      const focusInNav = nav.contains(document.activeElement);
      const toggleFocused = document.activeElement === toggle;
      toggle.hidden = desktop.matches;
      setOpen(false, !desktop.matches && focusInNav);
      if (desktop.matches && toggleFocused) nav.querySelector("a")?.focus();
      measureHeader();
    }
    toggle.addEventListener("click", () => setOpen(!isOpen()));

    // Disclosure navigation: links remain ordinary anchors, not ARIA menuitems.
    header.addEventListener("click", (event) => {
      const link = event.target.closest("a[href^='#']");
      if (!link) return;
      if (!desktop.matches && isOpen()) setOpen(false);
      const destination = document.getElementById(link.hash.slice(1));
      if (destination) {
        destination.setAttribute("tabindex", "-1");
        destination.focus({ preventScroll: true });
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isOpen()) {
        event.preventDefault();
        setOpen(false, true);
      }
    });
    document.addEventListener("pointerdown", (event) => {
      if (!header.contains(event.target) && isOpen()) {
        setOpen(false, nav.contains(document.activeElement));
      }
    });
    document.addEventListener("focusin", (event) => {
      if (!header.contains(event.target) && isOpen()) setOpen(false);
    });
    if (desktop.addEventListener) desktop.addEventListener("change", onViewportChange);
    else desktop.addListener(onViewportChange);
    header.classList.add("is-enhanced");
    document.body.classList.add("has-fixed-header");
    onViewportChange();
    if ("ResizeObserver" in window) new ResizeObserver(measureHeader).observe(header);
    else window.addEventListener("resize", measureHeader, { passive: true });
    if (document.fonts?.ready) document.fonts.ready.then(measureHeader);
  }

  function initActiveSections() {
    const links = Array.from(document.querySelectorAll(".nav-links a[href^='#'], .header-reserve"));
    const header = document.querySelector(".site-header");
    // Sections without a separate nav item belong to a meaningful parent group.
    const groupById = {
      home: "home", about: "about", signature: "menu", menu: "menu",
      cocktails: "menu", events: "events", vip: "vip", "private-dining": "vip",
      gallery: "gallery", testimonials: "gallery", reservations: "reservations",
      inquiries: "vip", contact: "contact", footer: "contact"
    };
    const sections = [...document.querySelectorAll("main > section[id], footer[id]")]
      .filter((section) => groupById[section.id]);
    if (!links.length || !sections.length) return;

    let scheduled = false;
    let previous = "";
    function update() {
      scheduled = false;
      const offset = (header?.getBoundingClientRect().height || 0) + Math.min(140, window.innerHeight * .15);
      let current = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= offset) current = section;
        else break;
      }
      // Ensure contact is highlighted when the final section is shorter than the viewport.
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) {
        current = sections[sections.length - 1];
      }
      const id = groupById[current.id];
      if (id === previous) return;
      previous = id;
      links.forEach((link) => {
        if (link.hash === "#" + id) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }
    function schedule() {
      if (!scheduled) { scheduled = true; requestAnimationFrame(update); }
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("hashchange", schedule);
    window.addEventListener("load", schedule, { once: true });
    update();
  }

  function initHeroFilm() {
    const hero = document.getElementById("home");
    const film = document.getElementById("hero-film");
    const button = hero?.querySelector("[data-film-toggle]");
    const label = button?.querySelector("[data-film-label]");
    const status = hero?.querySelector("[data-film-status]");
    if (!hero || !film || !button || !label || !status || typeof film.play !== "function") return;

    let requested = false;
    let attempt = 0;
    function renderState() {
      const playing = requested || (!film.paused && !film.ended);
      button.classList.toggle("is-playing", playing);
      label.textContent = playing ? "Pause film" : film.currentTime > 0 && !film.ended ? "Resume film" : "Play the film";
    }
    function stop() {
      requested = false;
      attempt += 1;
      film.pause();
      renderState();
    }
    function showError() {
      requested = false;
      if (!film.paused) film.pause();
      hero.classList.remove("is-film-visible");
      status.textContent = "The film could not play. Please try again or use the poster.";
      renderState();
    }

    button.addEventListener("click", async () => {
      status.textContent = "";
      if (requested || (!film.paused && !film.ended)) { stop(); return; }
      const id = ++attempt;
      requested = true;
      renderState();
      if (film.error) film.load();
      try {
        // Only this user-initiated handler calls play(). The video has no sound track.
        await film.play();
        if (id !== attempt) return;
        requested = false;
        renderState();
      } catch (error) {
        if (id !== attempt) return;
        showError();
      }
    });
    film.addEventListener("playing", () => {
      if (!film.paused) {
        hero.classList.add("is-film-visible");
        requested = false;
        status.textContent = "";
        renderState();
      }
    });
    film.addEventListener("pause", () => { requested = false; renderState(); });
    film.addEventListener("ended", () => {
      requested = false;
      hero.classList.remove("is-film-visible");
      film.currentTime = 0;
      status.textContent = "Film finished.";
      renderState();
    });
    film.addEventListener("error", showError);
    // Leaving the hero or hiding the tab pauses playback; it never restarts by itself.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting && (requested || !film.paused)) stop();
      }, { threshold: 0 }).observe(hero);
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && (requested || !film.paused)) stop();
    });
    button.hidden = false;
    renderState();
  }

  function initFloatingActions() {
    const actions = document.querySelector("[data-floating-actions]");
    const hero = document.querySelector("#home");
    const reservation = document.querySelector("#reservations");
    const inquiry = document.querySelector("#inquiries");
    if (!actions || !hero || !reservation || !inquiry) return;

    let scheduled = false;
    function update() {
      scheduled = false;
      const formNear = [reservation, inquiry].some((section) => {
        const rect = section.getBoundingClientRect();
        return rect.top < window.innerHeight && rect.bottom > 0;
      });
      // Do not place floating controls over the form or introductory CTA.
      const shouldHide = hero.getBoundingClientRect().bottom > 0 || formNear;
      // Preserve keyboard focus if a floating link is currently being used.
      actions.hidden = shouldHide && !actions.contains(document.activeElement);
    }
    function schedule() {
      if (!scheduled) { scheduled = true; window.requestAnimationFrame(update); }
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    actions.addEventListener("focusout", schedule);
    update();
  }

  // Future gallery/media/WhatsApp integrations may use this shared dialog.
  // No dialog opens until a real feature supplies its own content.
  function openDialog(title, content, opener = document.activeElement) {
    const template = document.getElementById("dialog-template");
    if (!template || typeof HTMLDialogElement === "undefined" ||
        typeof HTMLDialogElement.prototype.showModal !== "function") return null;
    const dialog = template.content.firstElementChild.cloneNode(true);
    // Use a unique ID if more than one feature ever opens a dialog.
    const id = "dialog-title-" + (++openDialog.counter);
    const heading = dialog.querySelector("h2");
    heading.id = id;
    heading.textContent = title;
    dialog.setAttribute("aria-labelledby", id);
    const body = dialog.querySelector("[data-dialog-content]");
    if (content instanceof Node) body.append(content);
    else body.textContent = String(content);
    const close = dialog.querySelector("[data-dialog-close]");
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => {
      dialog.remove();
      if (opener?.isConnected) opener.focus();
    }, { once: true });
    document.body.append(dialog);
    dialog.showModal();
    close.focus();
    return dialog;
  }
  openDialog.counter = 0;
  Savor.openDialog = openDialog;

  ready(() => {
    initNavigation();
    initActiveSections();
    initHeroFilm();
    initFloatingActions();
  });
})();
