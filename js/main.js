/* ==========================================================================
   MAIN.JS — all page behaviour
   --------------------------------------------------------------------------
   Sections:
   1.  Helpers
   2.  Content rendering from js/config.js
   3.  Contact details applied from config
   4.  Theme toggle
   5.  Sticky header state
   6.  Mobile navigation (focus trap, Escape)
   7.  Active nav link while scrolling
   8.  Scroll-reveal animations
   9.  Animated counters
   10. Expand live sites
   11. Back to top
   12. Contact form (validation, fetch, token)
   --------------------------------------------------------------------------
   Everything degrades gracefully: if a feature cannot run, the page still
   works because the full content is already in index.html.
   ========================================================================== */
(function () {
  "use strict";

  var SITE = window.SITE || {};
  var doc = document;
  var root = doc.documentElement;
  // Always permit tasteful, high-performance portfolio animations and micro-interactions
  var reduceMotion = false;

  /* ======================================================================
     1. HELPERS
     ====================================================================== */
  function $(sel, scope) { return (scope || doc).querySelector(sel); }
  function $$(sel, scope) { return Array.prototype.slice.call((scope || doc).querySelectorAll(sel)); }

  // Escape user-editable strings before they go into HTML templates.
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function waLink() {
    var number = SITE.whatsapp || "919550926882";
    var text = SITE.whatsappText || "Hi Vaheed, I'd like to discuss a website project.";
    return "https://wa.me/" + number + "?text=" + encodeURIComponent(text);
  }

  var arrowSvg =
    '<svg class="icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" ' +
    'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';

  var IMG_FALLBACK = ' onerror="this.remove()"';

  // Live cards shown before the "Show more" button reveals the rest.
  var VISIBLE_LIVE = 3;

  /* ======================================================================
     2. CONTENT RENDERING
     ----------------------------------------------------------------------
     Each render function replaces the static fallback markup in index.html
     with the same structure built from SITE. If config.js is missing or a
     list is empty, the fallback markup stays untouched.
     ====================================================================== */
  /* Technology chips: the brand mark always shows, the name appears on hover.
     The SVG symbols live in the sprite at the top of index.html. */
  var TECH = {
    html: { cls: "tech-html5", symbol: "i-html5", label: "HTML5" },
    css: { cls: "tech-css3", symbol: "i-css3", label: "CSS3" },
    js: { cls: "tech-javascript", symbol: "i-javascript", label: "JavaScript" },
    php: { cls: "tech-php", symbol: "i-php", label: "PHP" },
    mysql: { cls: "tech-mysql", symbol: "i-mysql", label: "MySQL" },
    seo: { cls: "tech-seo", symbol: "i-seo", label: "SEO" }
  };

  function techKey(tag) {
    var name = String(tag).toLowerCase();
    if (name === "html5") return "html";
    if (name === "css3") return "css";
    if (name === "javascript") return "js";
    return TECH[name] ? name : "";
  }

  function techItem(tag) {
    var key = techKey(tag);
    if (!key) {
      return '<li class="tech tech-generic"><span class="tech-name">' + esc(tag) + "</span></li>";
    }
    var t = TECH[key];
    return '<li class="tech ' + t.cls + '">' +
      '<svg class="tech-logo" aria-hidden="true"><use href="#' + t.symbol + '"></use></svg>' +
      '<span class="tech-name">' + t.label + "</span>" +
    "</li>";
  }

  function techRow(tags) {
    if (!tags || !tags.length) return "";
    return '<ul class="tech-row" aria-label="Technologies used">' +
      tags.map(techItem).join("") +
    "</ul>";
  }

  function imgPath(project) {
    return "images/projects/" + project.slug + ".webp";
  }

  function getBadgeHtml(project) {
    if (project.isArchived || project.kind === "previous" || project.type === "archived") {
      return '<span class="shot-badge shot-badge-archived">Archived</span>';
    }
    if ((project.badge && project.badge.toLowerCase().indexOf("development") !== -1) || project.type === "ongoing") {
      return '<span class="shot-badge shot-badge-ongoing"><span class="pulse-dot pulse-amber" aria-hidden="true"></span>In Progress</span>';
    }
    if (project.kind === "demo" || project.type === "app") {
      return '<span class="shot-badge shot-badge-demo">Demo</span>';
    }
    return '<span class="shot-badge shot-badge-live"><span class="pulse-dot" aria-hidden="true"></span>Live</span>';
  }

  /* One card design for everything: live sites, demos, ongoing builds, and archives. */
  function renderCard(project) {
    var badge = getBadgeHtml(project);
    var filterGroup = project.type || (project.kind === "demo" ? "app" : (project.isArchived ? "archived" : "live"));
    var linkBtn = "";
    if (project.isArchived) {
      linkBtn = '<span class="btn btn-ghost proj-link is-archived" title="Domain retired by client">' +
        esc(project.linkLabel || "Domain Expired") +
        '<span class="archived-tag" aria-hidden="true">Archived</span></span>';
    } else {
      var linkText = project.linkLabel || (project.type === "app" ? "Open web app" : (project.type === "ongoing" ? "Preview build" : "Visit site"));
      linkBtn = '<a class="btn btn-ghost proj-link" href="' + esc(project.url) + '" target="_blank" rel="noopener noreferrer">' +
        esc(linkText) + arrowSvg + '</a>';
    }

    var imgMarkup = project.isArchived
      ? ""
      : '<img src="' + esc(imgPath(project)) + '" alt="' + esc(project.imageAlt || project.name) + '"' +
          ' width="1600" height="1000" loading="lazy" decoding="async"' + IMG_FALLBACK + '>';

    return '<article class="proj reveal" data-filter-group="' + esc(filterGroup) + '">' +
      '<div class="shot">' + badge +
        imgMarkup +
      '</div>' +
      '<div class="proj-body">' +
        '<div class="proj-meta">' +
          '<span class="proj-category">' + esc(project.category || "Relocation Platform") + '</span>' +
        '</div>' +
        '<h3>' + esc(project.name) + '</h3>' +
        '<p>' + esc(project.description) + '</p>' +
        linkBtn +
      '</div>' +
    '</article>';
  }

  function initials(name) {
    return name.split(/\s+/).map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase();
  }

  var SERVICE_ICONS = {
    monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
    code: '<path d="m15 18 5-5-5-5"/><path d="m9 6-5 5 5 5"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'
  };

  function serviceIcon(name) {
    var paths = SERVICE_ICONS[name] || SERVICE_ICONS.monitor;
    return '<span class="service-icon" aria-hidden="true">' +
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
      'stroke-linecap="round" stroke-linejoin="round">' + paths + "</svg></span>";
  }

  function renderService(service, index) {
    var num = "0" + ((index || 0) + 1) + " / 04";
    var pills = (service.bullets || []).map(function (b) {
      return '<span class="service-pill">' + esc(b) + "</span>";
    }).join("");
    return '<article class="service reveal">' +
      '<div class="service-top">' +
        '<span class="service-index">' + num + '</span>' +
        serviceIcon(service.icon) +
      '</div>' +
      '<div class="service-body">' +
        "<h3>" + esc(service.title) + "</h3>" +
        "<p>" + esc(service.description) + "</p>" +
        '<div class="service-tags">' + pills + '</div>' +
      '</div>' +
      '<div class="service-footer">' +
        '<a class="service-action-link" href="#contact">Discuss this service' + arrowSvg + '</a>' +
      '</div>' +
    "</article>";
  }

  function renderProcessStep(step, index) {
    return '<li class="process-step reveal">' +
      '<span class="process-index">0' + (index + 1) + "</span>" +
      '<div class="process-step-header">' +
        '<span class="process-phase-tag">Phase 0' + (index + 1) + "</span>" +
      '</div>' +
      "<h3>" + esc(step.title) + "</h3>" +
      "<p>" + esc(step.text) + "</p>" +
    "</li>";
  }

  function renderTestimonial(item) {
    var badge = item.isSample && SITE.SHOW_SAMPLE_BADGE !== false
      ? '<span class="badge badge-sample" data-sample-badge>Sample</span>'
      : "";
    return '<figure class="quote-card reveal">' + badge +
      "<blockquote>" + esc(item.quote) + "</blockquote>" +
      '<figcaption data-initials="' + esc(initials(item.author)) + '"><strong>' + esc(item.author) +
      "</strong><span>" + esc(item.role) + "</span></figcaption>" +
    "</figure>";
  }

  function renderAll() {
    // Only populate if containers are empty (preserves full semantic HTML in index.html)
    var unifiedGrid = $("#work-grid");
    if (unifiedGrid && !unifiedGrid.children.length) {
      var projects = Array.isArray(SITE.projects) ? SITE.projects : [];
      if (projects.length) {
        unifiedGrid.innerHTML = projects.map(renderCard).join("");
      }
    }

    var servicesBox = $("#services-grid");
    if (servicesBox && !servicesBox.children.length) {
      if (Array.isArray(SITE.services) && SITE.services.length) {
        servicesBox.innerHTML = SITE.services.map(renderService).join("");
      }
    }

    var processBox = $("#process-list");
    if (processBox && !processBox.children.length) {
      if (Array.isArray(SITE.process) && SITE.process.length) {
        processBox.innerHTML = SITE.process.map(renderProcessStep).join("");
      }
    }

    var testimonialsSection = $("#testimonials");
    var testimonialsBox = $("#testimonials-grid");
    if (testimonialsSection) {
      if (SITE.SHOW_TESTIMONIALS === false) {
        testimonialsSection.hidden = true; // section can be turned off entirely
      } else if (testimonialsBox && !testimonialsBox.children.length && Array.isArray(SITE.testimonials) && SITE.testimonials.length) {
        testimonialsBox.innerHTML = SITE.testimonials.map(renderTestimonial).join("");
      }
    }

    // Availability text
    $$("[data-site='availability']").forEach(function (el) {
      if (SITE.availability) el.textContent = SITE.availability;
    });
  }

  /* ======================================================================
     3. CONTACT DETAILS FROM CONFIG
     ====================================================================== */
  function applyContactDetails() {
    if (SITE.whatsapp || SITE.whatsappText) {
      $$('a[href^="https://wa.me/"]').forEach(function (a) { a.href = waLink(); });
    }
    if (SITE.email) {
      $$('a[href^="mailto:"]').forEach(function (a) {
        var subject = "Website project enquiry";
        // Keep the existing subject if one was set in the markup.
        var current = a.getAttribute("href") || "";
        var match = current.match(/subject=([^&]+)/);
        if (match) subject = decodeURIComponent(match[1]);
        a.href = "mailto:" + SITE.email + "?subject=" + encodeURIComponent(subject);
      });
      $$("[data-site='email']").forEach(function (el) { el.textContent = SITE.email; });
    }
    if (SITE.linkedin) {
      $$('a[href*="linkedin.com"]').forEach(function (a) { a.href = SITE.linkedin; });
    }
    var year = $("#year");
    if (year) year.textContent = new Date().getFullYear();
  }

  /* ======================================================================
     4. THEME TOGGLE
     ====================================================================== */
  function initTheme() {
    var toggle = $("#theme-toggle");
    if (!toggle) return;

    // The switch reports the state it is in: checked = dark, unchecked = light.
    function label() {
      var isDark = root.getAttribute("data-theme") === "dark";
      var next = isDark ? "Switch to light mode" : "Switch to dark mode";
      toggle.setAttribute("aria-checked", isDark ? "true" : "false");
      toggle.setAttribute("aria-label", next);
      toggle.setAttribute("title", next);
    }
    label();

    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      var meta = $("meta[name='color-scheme']");
      if (meta) meta.setAttribute("content", next);
      try { localStorage.setItem("theme", next); } catch (e) { /* storage blocked */ }
      label();
    });
  }

  /* ======================================================================
     5. STICKY HEADER
     ====================================================================== */
  function initHeaderState() {
    var header = $("#site-header");
    if (!header) return;
    var ticking = false;

    function update() {
      if (window.scrollY > 12) header.classList.add("is-scrolled");
      else header.classList.remove("is-scrolled");
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    update();
  }

  /* ======================================================================
     6. MOBILE NAVIGATION
     ====================================================================== */
  function initNav() {
    var toggle = $("#nav-toggle");
    var nav = $("#primary-nav");
    if (!toggle || !nav) return;

    var focusable = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      doc.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      if (open) {
        // Small delay so the panel is visible, and so the click has finished
        // focusing the toggle, before focus moves into the menu.
        window.setTimeout(function () {
          var first = nav.querySelector(focusable);
          if (first) first.focus();
        }, 80);
      }
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    // Close after choosing a link, and when clicking outside the panel
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    doc.addEventListener("click", function (e) {
      if (nav.classList.contains("is-open") && !nav.contains(e.target) && !toggle.contains(e.target)) {
        setOpen(false);
      }
    });

    // Escape closes; Tab is trapped inside the open panel
    doc.addEventListener("keydown", function (e) {
      if (!nav.classList.contains("is-open")) return;

      if (e.key === "Escape") {
        setOpen(false);
        toggle.focus();
        return;
      }
      if (e.key === "Tab") {
        var items = $$(focusable, nav).filter(function (el) { return el.offsetParent !== null; });
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && doc.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && doc.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    // Reset state when the viewport grows past the mobile breakpoint
    window.matchMedia("(min-width: 901px)").addEventListener("change", function (e) {
      if (e.matches) setOpen(false);
    });
  }

  /* ======================================================================
     7. ACTIVE NAV LINK
     ====================================================================== */
  function initScrollSpy() {
    var links = $$(".nav-link");
    if (!links.length || !("IntersectionObserver" in window)) return;
    var map = {};
    links.forEach(function (a) {
      var id = a.getAttribute("href");
      if (id && id.charAt(0) === "#") map[id.slice(1)] = a;
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove("is-active"); a.removeAttribute("aria-current"); });
        var link = map[entry.target.id];
        if (link) {
          link.classList.add("is-active");
          link.setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

    Object.keys(map).forEach(function (id) {
      var section = doc.getElementById(id);
      if (section) observer.observe(section);
    });
  }

  /* ======================================================================
     8. SCROLL REVEAL
     ====================================================================== */
  function initReveal() {
    var items = $$(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window) || reduceMotion) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    // Small stagger inside grids so cards arrive one after another.
    [".work-grid", ".services-grid", ".testimonials-grid",
     ".process-list", ".highlight-row"].forEach(function (groupSel) {
      $$(groupSel).forEach(function (group) {
        $$(".reveal", group).forEach(function (el, i) {
          el.style.setProperty("--reveal-delay", Math.min(i * 70, 350) + "ms");
        });
      });
    });

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    items.forEach(function (el) { observer.observe(el); });
  }

  /* ======================================================================
     8b. PROCESS CONNECTOR LINE
     ----------------------------------------------------------------------
     The line is a CSS pseudo-element that scales into view when the
     timeline first appears on screen.
     ====================================================================== */
  function initProcessLine() {
    var list = $("#process-list");
    if (!list) return;

    if (!("IntersectionObserver" in window) || reduceMotion) {
      list.classList.add("is-drawn");
      return;
    }

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-drawn");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });

    observer.observe(list);
  }

  /* ======================================================================
     8c. HERO PORTRAIT — parallax and missing-asset fallback
     ----------------------------------------------------------------------
     A small pointer-driven tilt on the portrait. Pointer-fine devices only,
     and never when the visitor prefers reduced motion.
     ====================================================================== */
  function initHeroPortrait() {
    var figure = $(".hero-portrait");
    var img = $(".portrait-img");
    if (!figure || !img) return;

    function onError() {
      var fallback = img.getAttribute("data-fallback");
      if (fallback && img.getAttribute("src") !== fallback) {
        img.setAttribute("src", fallback);
      } else {
        figure.classList.add("no-portrait");
      }
    }

    img.addEventListener("error", onError);
    img.addEventListener("load", function () {
      figure.classList.remove("no-portrait");
    });

    var layer = $("[data-parallax='portrait']");
    var hero = $(".hero");
    if (!layer || !hero) return;

    var bgName = $("[data-parallax='bg-name']");
    var raf = null;
    var tx = 0, ty = 0, cx = 0, cy = 0;

    // Seed initial cursor spotlight coordinates to center of hero
    hero.style.setProperty("--mouse-x", (hero.offsetWidth * 0.5).toFixed(1) + "px");
    hero.style.setProperty("--mouse-y", (hero.offsetHeight * 0.4).toFixed(1) + "px");

    function clamp(n) { return Math.max(-1, Math.min(1, n)); }

    function apply() {
      raf = null;
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      layer.style.transform =
        "perspective(1100px) rotateY(" + (cx * 6.5).toFixed(2) + "deg)" +
        " rotateX(" + (-cy * 5.2).toFixed(2) + "deg)" +
        " translate3d(" + (cx * 12).toFixed(2) + "px," + (cy * 8).toFixed(2) + "px,0)";
      if (bgName) {
        bgName.style.transform =
          "translate3d(" + (-cx * 10).toFixed(2) + "px," + (-cy * 6).toFixed(2) + "px,0)";
      }
      var haze = $(".hero-haze");
      if (haze) {
        haze.style.transform = "translate3d(" + (cx * 26).toFixed(1) + "px," + (cy * 20).toFixed(1) + "px,0)";
      }
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) {
        raf = window.requestAnimationFrame(apply);
      }
    }

    function onMove(e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty("--mouse-x", (e.clientX - r.left).toFixed(1) + "px");
      hero.style.setProperty("--mouse-y", (e.clientY - r.top).toFixed(1) + "px");
      tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2);
      ty = clamp(((e.clientY - r.top) / r.height - 0.5) * 2);
      if (raf === null) raf = window.requestAnimationFrame(apply);
    }

    function onLeave() {
      tx = 0; ty = 0;
      if (raf === null) raf = window.requestAnimationFrame(apply);
    }

    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerleave", onLeave);

    // Pause hero ambient animations when scrolled out of view (baseline-ui performance)
    if ("IntersectionObserver" in window) {
      var heroObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            hero.classList.remove("is-offscreen");
          } else {
            hero.classList.add("is-offscreen");
          }
        });
      }, { threshold: 0 });
      heroObs.observe(hero);
    }
  }

  /* ======================================================================
     8d. MAGNETIC BUTTONS (Desktop hover micro-interaction)
     ====================================================================== */
  function initMagneticButtons() {
    var buttons = $$(".hero-cta, .btn-letstalk");
    buttons.forEach(function (btn) {
      var raf = null;
      var bx = 0, by = 0, curX = 0, curY = 0;

      function render() {
        raf = null;
        curX += (bx - curX) * 0.22;
        curY += (by - curY) * 0.22;
        btn.style.transform = "translate3d(" + curX.toFixed(2) + "px," + curY.toFixed(2) + "px,0)";
        if (Math.abs(bx - curX) > 0.01 || Math.abs(by - curY) > 0.01) {
          raf = window.requestAnimationFrame(render);
        } else if (bx === 0 && by === 0) {
          btn.style.transform = "";
        }
      }

      btn.addEventListener("pointermove", function (e) {
        var rect = btn.getBoundingClientRect();
        var relX = e.clientX - (rect.left + rect.width / 2);
        var relY = e.clientY - (rect.top + rect.height / 2);
        bx = relX * 0.35;
        by = relY * 0.35;
        if (!raf) raf = window.requestAnimationFrame(render);
      }, { passive: true });

      btn.addEventListener("pointerleave", function () {
        bx = 0;
        by = 0;
        if (!raf) raf = window.requestAnimationFrame(render);
      });
    });
  }

  /* ======================================================================
     8e. HERO TYPING EFFECT — rotating roles with smooth human cadence
     ====================================================================== */
  function initHeroTyping() {
    var textEl = $(".hero-typing-text");
    if (!textEl) return;

    var roles = [
      "Web Experience Creator",
      "Full-Stack Developer",
      "Product Builder",
      "UI/UX Craftsman"
    ];
    var roleIndex = 0;
    var charIndex = roles[0].length;
    var isDeleting = true;
    var holdDuration = 2600;
    var typeSpeed = 75;
    var deleteSpeed = 40;

    function step() {
      var current = roles[roleIndex];
      if (isDeleting) {
        charIndex--;
        textEl.textContent = current.substring(0, charIndex);
        if (charIndex === 0) {
          isDeleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          setTimeout(step, 350);
          return;
        }
        setTimeout(step, deleteSpeed);
      } else {
        charIndex++;
        textEl.textContent = current.substring(0, charIndex);
        if (charIndex === current.length) {
          isDeleting = true;
          setTimeout(step, holdDuration);
          return;
        }
        setTimeout(step, typeSpeed);
      }
    }

    // Let user see "Product Builder" first, then rotate smoothly
    setTimeout(step, holdDuration);
  }

  /* ======================================================================
     8f. HERO ENTRANCE CLEANUP — release keyframe locks once finished
     ====================================================================== */
  function initHeroEntrance() {
    var enterEls = $$(".hero-enter");
    enterEls.forEach(function (el) {
      el.addEventListener("animationend", function () {
        el.style.opacity = "1";
        el.style.translate = "0 0";
        el.style.animation = "none";
      }, { once: true });
    });
  }

  /* ======================================================================
     9. COUNTERS
     ====================================================================== */
  function initCounters() {
    var counters = $$(".counter");
    if (!counters.length) return;

    function run(el) {
      var target = parseInt(el.getAttribute("data-count"), 10) || 0;
      if (reduceMotion) { el.textContent = target; return; }
      var start = null;
      var duration = 1100;

      var pad = el.getAttribute("data-pad") === "true";

      function step(now) {
        if (start === null) start = now;
        var progress = Math.min((now - start) / duration, 1);
        // ease-out for a soft landing
        var eased = 1 - Math.pow(1 - progress, 3);
        var val = Math.round(target * eased);
        el.textContent = pad && val < 10 ? "0" + val : String(val);
        if (progress < 1) window.requestAnimationFrame(step);
        else el.textContent = pad && target < 10 ? "0" + target : String(target);
      }
      window.requestAnimationFrame(step);
    }

    if (!("IntersectionObserver" in window)) {
      counters.forEach(run);
      return;
    }
    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          run(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { observer.observe(el); });
  }

  /* ======================================================================
     10. EXPAND LIVE SITES & CATEGORY FILTERING
     ====================================================================== */
  function initWorkFilter() {
    var pills = $$(".filter-pill");
    var grid = $("#work-grid");
    if (!pills.length || !grid) return;

    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        var filter = pill.getAttribute("data-filter");
        pills.forEach(function (p) {
          p.classList.remove("is-active");
          p.setAttribute("aria-selected", "false");
        });
        pill.classList.add("is-active");
        pill.setAttribute("aria-selected", "true");

        var cards = $$(".proj", grid);
        cards.forEach(function (card) {
          var group = card.getAttribute("data-filter-group");
          var match = (filter === "all") || (group === filter);
          if (match) {
            card.classList.remove("is-filtered-out");
            card.style.display = "";
          } else {
            card.classList.add("is-filtered-out");
            card.style.display = "none";
          }
        });
      });
    });
  }

  function initWorkToggle() {
    var btn = $("#work-toggle");
    var grid = $("#work-live");
    if (!btn || !grid) return;

    if (!$$(".is-extra", grid).length) {
      var wrap = $("#work-more-wrap");
      if (wrap) wrap.hidden = true;
      return;
    }

    var label = $(".btn-label", btn);
    btn.addEventListener("click", function () {
      var open = grid.classList.toggle("is-expanded");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.classList.toggle("is-open", open);
      if (label) label.textContent = open ? "Show fewer live sites" : "Show more live sites";
    });
  }

  /* ======================================================================
     11. BACK TO TOP
     ====================================================================== */
  function initBackToTop() {
    var btn = $("#to-top");
    if (!btn) return;
    var ticking = false;

    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        btn.classList.toggle("is-visible", window.scrollY > 500);
        ticking = false;
      });
    }, { passive: true });

    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      var logo = $(".logo");
      if (logo) logo.focus({ preventScroll: true });
    });
  }

  /* ======================================================================
     12. CONTACT FORM
     ----------------------------------------------------------------------
     - validates in the browser with friendly inline messages
     - posts JSON via fetch() to contact.php
     - falls back to a normal form post when fetch is unavailable
     ====================================================================== */
  function initForm() {
    var form = $("#contact-form");
    if (!form) return;

    var status = $("#form-status");
    var button = $("#submit-btn");
    var labelEl = button ? $(".btn-label", button) : null;
    var pageLoaded = Date.now();
    var csrfToken = null;
    var tokenRequested = false;
    // Vercel cannot run contact.php, so it posts to the Node function instead
    // and has no CSRF token to fetch. Hostinger keeps using contact.php.
    var onVercel = window.location.hostname.slice(-11) === ".vercel.app";
    var endpoint = onVercel ? "/api/contact" : "contact.php";

    // Ask the server for a CSRF token once, lazily, on first interaction.
    function fetchToken() {
      if (onVercel || csrfToken || tokenRequested || !window.fetch) return;
      tokenRequested = true;
      fetch("contact.php?csrf=1", { credentials: "same-origin", headers: { Accept: "application/json" } })
        .then(function (r) { return r.json(); })
        .then(function (data) { if (data && data.token) csrfToken = data.token; })
        .catch(function () { /* form still works without a token */ });
    }
    form.addEventListener("focusin", fetchToken, { once: true });

    function setStatus(message, type) {
      if (!status) return;
      status.textContent = message;
      status.classList.remove("is-success", "is-error");
      if (type) status.classList.add("is-" + type);
    }

    function fieldError(input, message) {
      var field = input.closest(".field");
      var error = doc.getElementById(input.id + "-error");
      if (field) field.classList.toggle("has-error", Boolean(message));
      input.setAttribute("aria-invalid", message ? "true" : "false");
      if (error) {
        error.textContent = message || "";
        error.hidden = !message;
      }
      return !message;
    }

    function validate() {
      var name = $("#name");
      var email = $("#email");
      var message = $("#message");
      var ok = true;

      if (!name.value.trim() || name.value.trim().length < 2) {
        ok = fieldError(name, "Please tell me your name.") && ok;
      } else {
        fieldError(name, "");
      }

      var emailValue = email.value.trim();
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailValue);
      if (!emailValue) ok = fieldError(email, "Please add an email address so I can reply.") && ok;
      else if (!emailOk) ok = fieldError(email, "That email address does not look right.") && ok;
      else fieldError(email, "");

      if (message.value.trim().length < 10) {
        ok = fieldError(message, "A sentence or two about the project helps — at least 10 characters.") && ok;
      } else {
        fieldError(message, "");
      }

      return ok;
    }

    // Clear a field's error as soon as the visitor starts fixing it.
    $$("input, textarea", form).forEach(function (input) {
      input.addEventListener("input", function () {
        if (input.id === "company") return;
        if (input.closest(".field") && input.closest(".field").classList.contains("has-error")) {
          fieldError(input, "");
        }
      });
    });

    form.addEventListener("submit", function (e) {
      if (!validate()) {
        e.preventDefault();
        var firstInvalid = form.querySelector(".has-error input, .has-error textarea");
        if (firstInvalid) firstInvalid.focus();
        setStatus("Please check the highlighted fields.", "error");
        return;
      }

      if (!window.fetch) return; // let the browser submit normally
      e.preventDefault();

      button.classList.add("is-loading");
      button.disabled = true;
      if (labelEl) labelEl.textContent = "Sending";
      setStatus(""); // Keep clean: inline button spinner indicates loading, no redundant raw message below

      var formData = new FormData(form);
      formData.append("ajax", "1");
      formData.append("elapsed", String(Date.now() - pageLoaded));
      if (csrfToken) formData.append("csrf_token", csrfToken);

      // URL-encoded body works across Vercel Node serverless and native PHP without multipart parsing issues
      var payload = new URLSearchParams(formData);

      fetch(endpoint, {
        method: "POST",
        body: payload,
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
          "X-Requested-With": "XMLHttpRequest",
          Accept: "application/json"
        }
      })
        .then(function (response) {
          return response.text().then(function (text) {
            var data;
            try {
              data = JSON.parse(text);
            } catch (err) {
              throw new Error("Server temporarily unavailable. Please email or message via WhatsApp directly.");
            }
            if (!response.ok || !data.ok) {
              throw new Error(data.error || "The message could not be sent.");
            }
            return data;
          });
        })
        .then(function () {
          form.reset();
          setStatus("Thank you — your message is on its way. I usually reply within 24 hours.", "success");
        })
        .catch(function (error) {
          setStatus(
            (error && error.message ? error.message : "Something went wrong.") +
            " You can also email vaheedbasha882@gmail.com or message me on WhatsApp.",
            "error"
          );
        })
        .then(function () {
          button.classList.remove("is-loading");
          button.disabled = false;
          if (labelEl) labelEl.textContent = "Send message";
        });
    });
  }

  /* ======================================================================
     INIT
     ====================================================================== */
  function init() {
    renderAll();
    initWorkFilter();
    initWorkToggle();
    applyContactDetails();
    initTheme();
    initHeaderState();
    initNav();
    initScrollSpy();
    initReveal();
    initHeroEntrance();
    initHeroPortrait();
    initMagneticButtons();
    initHeroTyping();
    initProcessLine();
    initCounters();
    initBackToTop();
    initForm();
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init);
  else init();
})();
