(function () {
  var STORAGE_KEY = "tapdesk-theme";
  var root = document.documentElement;

  function applyTheme(mode) {
    if (mode === "light" || mode === "dark") {
      root.setAttribute("data-theme", mode);
    } else {
      root.removeAttribute("data-theme");
      mode = "auto";
    }
    var buttons = document.querySelectorAll("[data-theme-set]");
    buttons.forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-theme-set") === mode ? "true" : "false");
    });
  }

  var saved = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch (_) {}
  applyTheme(saved || "auto");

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
