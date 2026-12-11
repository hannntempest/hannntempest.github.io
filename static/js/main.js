(function () {
  const root = document.documentElement;
  const toggle = document.getElementById("theme-toggle");
  const saved = localStorage.getItem("hp-theme");

  if (saved === "dark" || saved === "light") {
    root.setAttribute("data-theme", saved);
  }

  // Remove P5 intro curtain cleanly after animation ends
  const curtain = document.getElementById("p5-curtain");
  if (curtain) {
    setTimeout(function () {
      curtain.remove();
    }, 1000);
  }

  // Year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Exact Top Scroll for Home / Brand links (prevents sticky-nav drag offset)
  const mobileDrawer = document.getElementById("mobile-drawer");
  const mobileBtn = document.getElementById("mobile-menu-btn");

  function closeMobileMenu() {
    if (!mobileDrawer || !mobileBtn) return;
    mobileDrawer.classList.remove("open");
    mobileDrawer.setAttribute("aria-hidden", "true");
    mobileBtn.setAttribute("aria-expanded", "false");
    mobileBtn.innerHTML = '<span class="hamburger-icon" aria-hidden="true">☰</span>';
  }

  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener("click", function () {
      const opening = !mobileDrawer.classList.contains("open");
      if (opening) {
        mobileDrawer.classList.add("open");
        mobileDrawer.setAttribute("aria-hidden", "false");
        mobileBtn.setAttribute("aria-expanded", "true");
        mobileBtn.innerHTML = '<span class="hamburger-icon" aria-hidden="true">✕</span>';
      } else {
        closeMobileMenu();
      }
    });

    mobileDrawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMobileMenu);
    });
  }

  document.querySelectorAll("[data-scroll-top]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      closeMobileMenu();
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (history.replaceState) history.replaceState(null, "", "#home");
    });
  });

  // Scroll Progress Bar + Reveal Navbar After Home (Fix-4) + Active Nav Highlight
  const siteHeader = document.getElementById("site-header");
  const profileSection = document.getElementById("profile");
  const progressBar = document.getElementById("scroll-progress");
  const navLinks = document.querySelectorAll(".nav-links a[href^='#']");
  const sections = Array.from(document.querySelectorAll("section[id]"));

  function updateScrollUI() {
    const h = document.documentElement;
    if (progressBar) {
      const max = h.scrollHeight - h.clientHeight;
      const pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
      progressBar.style.width = pct.toFixed(2) + "%";
    }

    // Show navbar only once user scrolls into Profile (hidden cleanly on Home stage)
    if (siteHeader && profileSection) {
      const profileTop = profileSection.getBoundingClientRect().top;
      const showNav = profileTop <= 130;
      siteHeader.classList.toggle("is-visible", showNav);
      if (!showNav) closeMobileMenu();
    }

    let currentId = "home";
    for (let i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= 140) {
        currentId = sections[i].id;
      }
    }
    navLinks.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + currentId);
    });
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  window.addEventListener("hashchange", function () { setTimeout(updateScrollUI, 60); });
  window.addEventListener("load", updateScrollUI);
  updateScrollUI();

  // Scroll Reveal + Count-Up Metrics
  const revealEls = document.querySelectorAll(".reveal");
  const countEls = document.querySelectorAll(".count-up");
  const counted = new WeakSet();

  function animateCount(el) {
    if (counted.has(el)) return;
    counted.add(el);
    const target = parseInt(el.getAttribute("data-target") || "0", 10);
    const duration = 900;
    const start = performance.now();
    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          entry.target.querySelectorAll(".count-up").forEach(animateCount);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
    countEls.forEach(animateCount);
  }

  // Typewriter Rotating Role
  const roleEl = document.getElementById("rotating-role");
  if (roleEl) {
    try {
      const roles = JSON.parse(roleEl.getAttribute("data-roles") || "[]");
      if (roles.length > 1) {
        let roleIdx = 0;
        let charIdx = roles[0].length;
        let deleting = true;

        setTimeout(function tick() {
          const current = roles[roleIdx];
          if (deleting) {
            charIdx -= 1;
            roleEl.textContent = current.slice(0, charIdx);
            if (charIdx === 0) {
              deleting = false;
              roleIdx = (roleIdx + 1) % roles.length;
              setTimeout(tick, 320);
              return;
            }
            setTimeout(tick, 30);
          } else {
            charIdx += 1;
            roleEl.textContent = current.slice(0, charIdx);
            if (charIdx === current.length) {
              deleting = true;
              setTimeout(tick, 2100);
              return;
            }
            setTimeout(tick, 48);
          }
        }, 2000);
      }
    } catch (_) {}
  }

  // Project Filter Tabs
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const filter = btn.getAttribute("data-filter");
      filterBtns.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");

      projectCards.forEach(function (card) {
        const cats = (card.getAttribute("data-categories") || "").split(" ");
        const show = filter === "all" || cats.includes(filter);
        card.classList.toggle("hidden", !show);
      });
    });
  });

  // Project Detail Modal (Uniform No-Photo Technical Spec View)
  const modal = document.getElementById("project-modal");
  const dataNode = document.getElementById("projects-data");
  let projectsMap = {};
  if (dataNode) {
    try {
      const arr = JSON.parse(dataNode.textContent || "[]");
      arr.forEach(function (p) { projectsMap[p.id] = p; });
    } catch (_) {}
  }

  function openProjectModal(id) {
    const p = projectsMap[id];
    if (!p || !modal) return;
    const statusEl = document.getElementById("modal-status");
    statusEl.textContent = p.status;
    statusEl.className = "nophoto-status" + (p.status.indexOf("Active") !== -1 ? " status-active" : "");
    document.getElementById("modal-meta").textContent = p.code + " // " + p.role + " · " + p.period;
    document.getElementById("modal-title").textContent = p.name;
    document.getElementById("modal-subtitle").textContent = p.subtitle;
    document.getElementById("modal-summary").textContent = p.summary;

    const detailsList = document.getElementById("modal-details");
    detailsList.innerHTML = "";
    (p.details || []).forEach(function (d) {
      const li = document.createElement("li");
      li.textContent = d;
      detailsList.appendChild(li);
    });

    const stackWrap = document.getElementById("modal-stack");
    stackWrap.innerHTML = "";
    (p.stack || []).forEach(function (s) {
      const span = document.createElement("span");
      span.className = "tag tag-solid";
      span.textContent = s;
      stackWrap.appendChild(span);
    });

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  projectCards.forEach(function (card) {
    card.addEventListener("click", function () {
      openProjectModal(card.getAttribute("data-project-id"));
    });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openProjectModal(card.getAttribute("data-project-id"));
      }
    });
  });

  document.querySelectorAll("[data-close-modal]").forEach(function (el) {
    el.addEventListener("click", closeModal);
  });

  // Experience Photo Lightbox
  const lightbox = document.getElementById("photo-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCap = document.getElementById("lightbox-caption");

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || "";
    if (lightboxCap) lightboxCap.textContent = caption || "";
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-lightbox]").forEach(function (el) {
    el.addEventListener("click", function () {
      openLightbox(el.getAttribute("data-lightbox"), el.getAttribute("data-lightbox-caption"));
    });
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(el.getAttribute("data-lightbox"), el.getAttribute("data-lightbox-caption"));
      }
    });
  });

  document.querySelectorAll("[data-close-lightbox]").forEach(function (el) {
    el.addEventListener("click", closeLightbox);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeModal();
      closeLightbox();
      closeMobileMenu();
    }
  });

  // Copy Email Button
  const copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      const mail = copyBtn.getAttribute("data-email") || "";
      if (navigator.clipboard && mail) {
        navigator.clipboard.writeText(mail).then(function () {
          const orig = copyBtn.textContent;
          copyBtn.textContent = "Email Copied ✓";
          setTimeout(function () { copyBtn.textContent = orig; }, 1800);
        });
      }
    });
  }

  // Optimized Live Wallpaper Controller
  const bgVideo = document.getElementById("bg-video");
  const motionBtn = document.getElementById("bg-motion-toggle");
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = navigator.connection && navigator.connection.saveData;
  let userPaused = localStorage.getItem("hp-bg-paused") === "1" || reducedMotion || Boolean(saveData);

  function syncBgVideo() {
    if (!bgVideo) return;
    const isLight = root.getAttribute("data-theme") === "light";
    if (motionBtn) {
      motionBtn.style.display = isLight ? "none" : "inline-flex";
    }
    if (userPaused || isLight) {
      bgVideo.pause();
      bgVideo.classList.add("is-paused");
      if (motionBtn) motionBtn.innerHTML = '<span aria-hidden="true">▶</span>';
    } else {
      bgVideo.classList.remove("is-paused");
      const p = bgVideo.play();
      if (p && typeof p.catch === "function") p.catch(function () {});
      if (motionBtn) motionBtn.innerHTML = '<span aria-hidden="true">⏸</span>';
    }
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("hp-theme", next);
      syncBgVideo();
    });
  }

  if (bgVideo) {
    bgVideo.addEventListener("canplay", function () {
      bgVideo.classList.add("is-ready");
    });
    if (bgVideo.readyState >= 3) {
      bgVideo.classList.add("is-ready");
    }
    syncBgVideo();

    document.addEventListener("visibilitychange", function () {
      if (userPaused || root.getAttribute("data-theme") === "light") return;
      if (document.hidden) {
        bgVideo.pause();
      } else {
        const p = bgVideo.play();
        if (p && typeof p.catch === "function") p.catch(function () {});
      }
    });
  }

  if (motionBtn) {
    motionBtn.addEventListener("click", function () {
      userPaused = !userPaused;
      localStorage.setItem("hp-bg-paused", userPaused ? "1" : "0");
      syncBgVideo();
    });
  }
})();
