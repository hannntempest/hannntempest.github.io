(function () {
  const root = document.documentElement;
  const toggle = document.getElementById("theme-toggle");
  const saved = localStorage.getItem("hp-theme");

  if (saved === "dark" || saved === "light") {
    root.setAttribute("data-theme", saved);
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("hp-theme", next);
      if (typeof syncBgVideo === "function") syncBgVideo();
    });
  }

  // Year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Scroll Progress Bar
  const progressBar = document.getElementById("scroll-progress");
  window.addEventListener("scroll", function () {
    if (!progressBar) return;
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
    progressBar.style.width = pct.toFixed(2) + "%";
  }, { passive: true });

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
    }, { threshold: 0.12 });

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
            setTimeout(tick, 32);
          } else {
            charIdx += 1;
            roleEl.textContent = current.slice(0, charIdx);
            if (charIdx === current.length) {
              deleting = true;
              setTimeout(tick, 2200);
              return;
            }
            setTimeout(tick, 52);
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

  // Project Detail Modal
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
    const imgWrap = document.getElementById("modal-img-wrap");
    const modalImg = document.getElementById("modal-img");
    if (p.image) {
      imgWrap.style.display = "block";
      modalImg.src = "static/" + p.image;
      modalImg.alt = p.name;
      document.getElementById("modal-status").textContent = p.status;
    } else {
      imgWrap.style.display = "none";
      modalImg.src = "";
    }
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

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModal();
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

  // Optimized Live Wallpaper Controller (reduced-motion, save-data, tab-visibility auto-pause, user toggle)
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
