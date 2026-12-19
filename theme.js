(function () {
  var KEY = 'theme';
  var media = window.matchMedia('(prefers-color-scheme: dark)');

  var memo = null;

  function read() {
    try { return localStorage.getItem(KEY); } catch (e) { return memo; }
  }

  function store(v) {
    memo = v;
    try {
      if (v === null) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, v);
    } catch (e) { /* storage blocked: the in-memory value still drives this page */ }
  }

  function getMode() {
    var v = read();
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

  /* The icon alone cannot distinguish three states, so the current one is
     named in text beside it as well. */
  var WORDS = { auto: 'auto', light: 'light', dark: 'dark' };

  function label(mode) {
    var btn = document.querySelector('.theme-toggle');
    if (!btn) return;
    btn.setAttribute('aria-label', LABELS[mode]);
    btn.setAttribute('title', LABELS[mode]);
    var word = btn.querySelector('.theme-word');
    if (word) word.textContent = WORDS[mode];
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
    store(next === 'auto' ? null : next);
    apply();
  };
})();
