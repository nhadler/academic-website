(function () {
  var KEY = 'theme';
  var media = window.matchMedia('(prefers-color-scheme: dark)');

  function getMode() {
    var v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' || v === 'auto' ? v : 'auto';
  }

  function resolved(mode) {
    return mode === 'auto' ? (media.matches ? 'dark' : 'light') : mode;
  }

  var LABELS = {
    auto: 'Color scheme: auto, following your system. Activate for light.',
    light: 'Color scheme: light. Activate for dark.',
    dark: 'Color scheme: dark. Activate to follow your system.'
  };

  function label(mode) {
    var btn = document.querySelector('.theme-toggle');
    if (!btn) return;
    btn.setAttribute('aria-label', LABELS[mode]);
    btn.setAttribute('title', LABELS[mode]);
  }

  function apply() {
    var mode = getMode();
    var root = document.documentElement;
    root.setAttribute('data-theme', resolved(mode));
    root.setAttribute('data-theme-mode', mode);
    label(mode);
  }

  apply();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { label(getMode()); });
  } else {
    label(getMode());
  }

  if (media.addEventListener) {
    media.addEventListener('change', function () {
      if (getMode() === 'auto') apply();
    });
  }

  window.cycleTheme = function () {
    var next = { auto: 'light', light: 'dark', dark: 'auto' }[getMode()];
    if (next === 'auto') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
    apply();
  };
})();
