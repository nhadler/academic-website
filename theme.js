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

  /* The cycle is computed, not fixed, so the first press always changes
     something you can see. A fixed auto -> light -> dark order meant that on
     a light system the first press moved auto to light and looked broken. */
  function nextMode(mode) {
    var sys = media.matches ? 'dark' : 'light';
    var opposite = sys === 'dark' ? 'light' : 'dark';
    if (mode === 'auto') return opposite;
    if (mode === opposite) return sys;
    return 'auto';
  }

  var NAMES = {
    auto: 'auto, following your system',
    light: 'light',
    dark: 'dark'
  };
  var TARGETS = { auto: 'to follow your system', light: 'for light', dark: 'for dark' };

  /* The icon alone cannot distinguish three states, so the current one is
     named in text beside it as well. */
  var WORDS = { auto: 'auto', light: 'light', dark: 'dark' };

  function label(mode) {
    var btn = document.querySelector('.theme-toggle');
    if (!btn) return;
    var text = 'Color scheme: ' + NAMES[mode] + '. Activate ' + TARGETS[nextMode(mode)] + '.';
    btn.setAttribute('aria-label', text);
    btn.setAttribute('title', text);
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
      /* Even when the mode is explicit, the label names the next step, and
         the next step depends on what the system is doing. */
      if (getMode() === 'auto') apply(); else label(getMode());
    });
  }

  window.cycleTheme = function () {
    var next = nextMode(getMode());
    store(next === 'auto' ? null : next);
    apply();
  };
})();
