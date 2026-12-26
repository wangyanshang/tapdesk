(function () {
  /* Single Waitlist & Zero-Cookie Funnel Endpoint (updated in 1 shot by scripts/switch-custom-domain.sh) */
  var WAITLIST_API_BASE = "https://tapdesk-waitlist.oldphoto-cloudflare.workers.dev";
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

  /* 2. Coarse platform & UTM helpers (zero cookies, zero PII) */
  function detectPlatform() {
    var ua = navigator.userAgent || "";
    var plat = navigator.platform || "";
    if (/iPad|iPhone|iPod/i.test(ua) || (plat === "MacIntel" && navigator.maxTouchPoints > 1)) return "ios";
    if (/Android/i.test(ua)) return "android";
    if (/HarmonyOS|OpenHarmony/i.test(ua)) return "harmonyos";
    if (/Macintosh|Mac OS X/i.test(ua)) return "mac";
    if (/Windows/i.test(ua)) return "windows";
    return "web";
  }

  function getUtmParams() {
    var source = "direct";
    var campaign = "none";
    try {
      var params = new URLSearchParams(window.location.search || "");
      var s = (params.get("utm_source") || "").trim();
      var c = (params.get("utm_campaign") || "").trim();
      if (s) source = s.slice(0, 64);
      if (c) campaign = c.slice(0, 64);
    } catch (_) {}
    return { utm_source: source, utm_campaign: campaign };
  }

  var detectedPlatform = detectPlatform();
  var utmParams = getUtmParams();

  /* 3. Zero-cookie aggregate funnel event ping */
  function sendEvent(eventName, platformOverride) {
    if (!eventName || typeof fetch !== "function") return;
    try {
      fetch(WAITLIST_API_BASE + "/api/event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: eventName,
          utm_source: utmParams.utm_source,
          platform: platformOverride || detectedPlatform
        }),
        keepalive: true,
        mode: "cors",
        credentials: "omit"
      }).catch(function () {});
    } catch (_) {}
  }

  sendEvent("page_view");

  /* 4. Device-aware primary CTA promotion */
  function applyDeviceAwareCta() {
    var container = document.getElementById("hero-cta-grid");
    var note = document.getElementById("device-cta-note");
    if (!container) return;

    var targetKey = "mac";
    var label = "Recommended for macOS · Apple Notarized Universal DMG";
    if (detectedPlatform === "ios") {
      targetKey = "ios";
      label = "Detected iPhone / iPad · Join iOS + Watch v2.9.2 Public TestFlight";
    } else if (detectedPlatform === "android") {
      targetKey = "android";
      label = "Detected Android · TapDesk v1.1.0 LIVE on Google Play (178 regions)";
    } else if (detectedPlatform === "harmonyos") {
      targetKey = "harmony";
      label = "Detected HarmonyOS · v1.0.0 LIVE on Huawei AppGallery";
    } else if (detectedPlatform !== "mac") {
      targetKey = "mac";
      label = "Start with Apple Notarized Mac Companion v2.5.2 + Mobile Client";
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

  /* 5. Hero 15s Demo Video + Switchable 4-Step Real-Screenshot Walkthrough */
  function initShowcase() {
    var rootEl = document.getElementById("hero-showcase");
    if (!rootEl) return;

    var modeButtons = Array.prototype.slice.call(rootEl.querySelectorAll("[data-showcase-mode]"));
    var views = Array.prototype.slice.call(rootEl.querySelectorAll("[data-showcase-view]"));
    var demoVideo = rootEl.querySelector("video");

    var slides = Array.prototype.slice.call(rootEl.querySelectorAll("[data-slide]"));
    var tabs = Array.prototype.slice.call(rootEl.querySelectorAll("[data-slide-tab]"));
    var progressBar = rootEl.querySelector("[data-showcase-progress]");
    var playBtn = rootEl.querySelector("[data-showcase-toggle]");

    var reduceMotion = false;
    try {
      reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (_) {}

    var activeMode = "video";
    var DURATION = 4800;
    var TICK = 80;
    var current = 0;
    var elapsed = 0;
    var paused = reduceMotion;
    var hovered = false;

    function setMode(mode) {
      activeMode = mode === "walkthrough" ? "walkthrough" : "video";
      modeButtons.forEach(function (btn) {
        btn.setAttribute("aria-selected", btn.getAttribute("data-showcase-mode") === activeMode ? "true" : "false");
      });
      views.forEach(function (v) {
        v.hidden = v.getAttribute("data-showcase-view") !== activeMode;
      });
      if (demoVideo) {
        if (activeMode === "video" && !reduceMotion) {
          var p = demoVideo.play();
          if (p && typeof p.catch === "function") p.catch(function () {});
        } else if (activeMode !== "video") {
          try { demoVideo.pause(); } catch (_) {}
        }
      }
    }

    modeButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setMode(btn.getAttribute("data-showcase-mode"));
      });
    });

    rootEl.querySelectorAll("[data-switch-mode]").forEach(function (el) {
      el.addEventListener("click", function () {
        setMode(el.getAttribute("data-switch-mode"));
      });
    });

    if (demoVideo && reduceMotion) {
      try { demoVideo.pause(); } catch (_) {}
    }

    if (slides.length && tabs.length) {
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
        if (activeMode !== "walkthrough" || paused || hovered) return;
        elapsed += TICK;
        var pct = Math.min(100, (elapsed / DURATION) * 100);
        if (progressBar) progressBar.style.width = pct + "%";
        if (elapsed >= DURATION) {
          selectSlide(current + 1, true);
        }
      }, TICK);
    }

    setMode("video");
  }
  initShowcase();

  /* 6. App Store Launch & $14.99 Early Bird Waitlist Form */
  function initWaitlistForm() {
    var form = document.getElementById("waitlist-form");
    if (!form) return;

    var emailInput = form.querySelector('input[name="email"]');
    var platformSelect = form.querySelector('select[name="platform"]');
    var hpInput = form.querySelector('input[name="website"]');
    var submitBtn = form.querySelector('button[type="submit"]');
    var statusEl = document.getElementById("waitlist-status");
    var openedTracked = false;

    function setStatus(kind, msg) {
      if (!statusEl) return;
      statusEl.className = "waitlist-status" + (kind ? " is-" + kind : "");
      statusEl.textContent = msg;
    }

    function isLikelyValidEmail(raw) {
      if (!raw || raw.length < 5 || raw.length > 254) return false;
      return /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[a-z]{2,24}$/i.test(raw);
    }

    if (emailInput) {
      emailInput.addEventListener("focus", function () {
        if (!openedTracked) {
          openedTracked = true;
          sendEvent("waitlist_open");
        }
      });
    }

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var email = emailInput ? emailInput.value.trim() : "";
      var selectedPlatform = platformSelect ? platformSelect.value.trim() : "";
      var honeypot = hpInput ? hpInput.value.trim() : "";

      if (!isLikelyValidEmail(email)) {
        setStatus("error", "Please enter a valid email address.");
        if (emailInput) emailInput.focus();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Joining...";
      }
      setStatus("info", "Reserving your $14.99 Early Bird launch alert...");

      var payload = {
        email: email,
        platform: selectedPlatform || detectedPlatform,
        source: "site_hero",
        utm_source: utmParams.utm_source,
        utm_campaign: utmParams.utm_campaign,
        website: honeypot
      };

      fetch(WAITLIST_API_BASE + "/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        mode: "cors",
        credentials: "omit"
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) {
            return { status: res.status, ok: res.ok, data: data };
          });
        })
        .then(function (result) {
          if (result.ok && result.data && result.data.ok) {
            if (result.data.alreadyJoined) {
              setStatus("info", "You're already on the list — we'll send one alert on App Store launch day.");
            } else {
              setStatus("ok", "Joined! We'll send one email when TapDesk launches on the App Store ($14.99 Early Bird).");
              if (emailInput) emailInput.value = "";
              sendEvent("waitlist_submit", selectedPlatform || detectedPlatform);
            }
          } else if (result.status === 400 && result.data && result.data.error === "invalid_email") {
            setStatus("error", "Please enter a valid email address.");
          } else if (result.status === 429) {
            setStatus("error", "Too many requests — please wait a minute and try again.");
          } else {
            setStatus("error", "Couldn't complete signup right now — please try again or join TestFlight directly.");
          }
        })
        .catch(function () {
          setStatus("error", "Network error — please try again in a moment, or join iOS TestFlight directly.");
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Notify Me";
          }
        });
    });
  }
  initWaitlistForm();

  /* 7. Global click delegation (theme + CTA funnel events + clipboard copy) */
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

    var tracked = ev.target.closest("[data-track-event]");
    if (tracked) {
      var evName = tracked.getAttribute("data-track-event");
      if (evName) sendEvent(evName);
      if (evName === "waitlist_open") {
        var emailField = document.getElementById("waitlist-email");
        if (emailField) {
          setTimeout(function () { emailField.focus(); }, 180);
        }
      }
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
