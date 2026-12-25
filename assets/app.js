(function () {
  var STORAGE_KEY = "tapdesk-theme";
  var root = document.documentElement;

  /* 1. Theme switcher */
  function applyTheme(mode) {
    if (mode === "light" || mode === "dark") {
      root.setAttribute("data-theme", mode);
    } else {
      root.removeAttribute("data-theme");
      mode = "auto";
    }
    document.querySelectorAll("[data-theme-set]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-theme-set") === mode ? "true" : "false");
    });
  }

  var saved = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch (_) {}
  applyTheme(saved || "auto");

  /* 2. Device-aware primary CTA promotion */
  function applyDeviceAwareCta() {
    var container = document.getElementById("hero-cta-grid");
    var note = document.getElementById("device-cta-note");
    if (!container) return;

    var ua = navigator.userAgent || "";
    var platform = navigator.platform || "";
    var isIOS = /iPad|iPhone|iPod/i.test(ua) || (platform === "MacIntel" && navigator.maxTouchPoints > 1);
    var isAndroid = /Android/i.test(ua);
    var isMac = !isIOS && /Macintosh|Mac OS X/i.test(ua);

    var targetKey = "mac";
    var label = "Recommended for macOS · Apple Notarized Universal DMG";
    if (isIOS) {
      targetKey = "ios";
      label = "Detected iPhone / iPad · Join iOS + Apple Watch Public TestFlight";
    } else if (isAndroid) {
      targetKey = "android";
      label = "Detected Android · Live on Google Play (178 regions)";
    } else if (!isMac) {
      targetKey = "mac";
      label = "Start with Apple Notarized Mac Companion v2.5.1 + Mobile Client";
    }

    if (note) {
      note.innerHTML = "<span>" + label + "</span>";
    }

    var primaryEl = container.querySelector('[data-platform-cta="' + targetKey + '"]');
    if (primaryEl && targetKey !== "mac") {
      var macBtn = container.querySelector('[data-platform-cta="mac"]');
      if (macBtn) {
        macBtn.classList.remove("btn-primary");
        macBtn.classList.add("btn-secondary");
      }
      primaryEl.classList.remove("btn-secondary", "btn-subtle");
      primaryEl.classList.add("btn-primary");
      container.insertBefore(primaryEl, container.firstChild);
    }
  }
  applyDeviceAwareCta();

  /* 3. Interactive auto-playing real-screenshot walkthrough */
  function initShowcase() {
    var rootEl = document.getElementById("hero-showcase");
    if (!rootEl) return;

    var slides = Array.prototype.slice.call(rootEl.querySelectorAll("[data-slide]"));
    var tabs = Array.prototype.slice.call(rootEl.querySelectorAll("[data-slide-tab]"));
    var progressBar = rootEl.querySelector("[data-showcase-progress]");
    var playBtn = rootEl.querySelector("[data-showcase-toggle]");
    if (!slides.length || !tabs.length) return;

    var reduceMotion = false;
    try {
      reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (_) {}

    var DURATION = 4800;
    var TICK = 80;
    var current = 0;
    var elapsed = 0;
    var paused = reduceMotion;
    var hovered = false;

    function updatePlayBtn() {
      if (!playBtn) return;
      playBtn.textContent = paused ? "Play" : "Pause";
      playBtn.setAttribute("aria-pressed", paused ? "true" : "false");
    }

    function selectSlide(idx, resetTimer) {
      current = (idx + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        s.classList.toggle("is-active", i === current);
      });
      tabs.forEach(function (t, i) {
        t.setAttribute("aria-selected", i === current ? "true" : "false");
      });
      if (resetTimer) {
        elapsed = 0;
        if (progressBar) progressBar.style.width = "0%";
      }
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () {
        selectSlide(i, true);
      });
    });

    if (playBtn) {
      playBtn.addEventListener("click", function () {
        paused = !paused;
        updatePlayBtn();
      });
    }

    rootEl.addEventListener("mouseenter", function () { hovered = true; });
    rootEl.addEventListener("mouseleave", function () { hovered = false; });

    selectSlide(0, true);
    updatePlayBtn();

    setInterval(function () {
      if (paused || hovered) return;
      elapsed += TICK;
      var pct = Math.min(100, (elapsed / DURATION) * 100);
      if (progressBar) progressBar.style.width = pct + "%";
      if (elapsed >= DURATION) {
        selectSlide(current + 1, true);
      }
    }, TICK);
  }
  initShowcase();

  /* 4. Global click delegation (theme + clipboard copy) */
  document.addEventListener("click", function (ev) {
    var themeBtn = ev.target.closest("[data-theme-set]");
    if (themeBtn) {
      var mode = themeBtn.getAttribute("data-theme-set");
      try {
        if (mode === "auto") {
          localStorage.removeItem(STORAGE_KEY);
        } else {
          localStorage.setItem(STORAGE_KEY, mode);
        }
      } catch (_) {}
      applyTheme(mode);
      return;
    }

    var copyBtn = ev.target.closest("[data-copy-target]");
    if (copyBtn) {
      var targetId = copyBtn.getAttribute("data-copy-target");
      var el = document.getElementById(targetId);
      if (!el || !navigator.clipboard) return;
      var text = el.textContent.trim();
      navigator.clipboard.writeText(text).then(function () {
        var orig = copyBtn.textContent;
        copyBtn.textContent = "Copied";
        setTimeout(function () {
          copyBtn.textContent = orig;
        }, 1600);
      }).catch(function () {});
    }
  });
})();
