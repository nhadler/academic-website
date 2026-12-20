/* Page behaviour for the publication list: copy-to-clipboard for the BibTeX
   blocks, and focus management for the jump navigation.

   The copy button stays hidden unless the clipboard is actually available, so
   the control is never a dead affordance; without it the entry is still there
   to select. */

/* The jump links moved the page but left focus on <body>, so a keyboard or
   screen-reader user was dropped back at the top of the document while the
   viewport sat four sections down. Send focus where the scroll went. */
(function () {
  var nav = document.querySelector('.jump-nav');
  if (!nav) return;

  nav.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var target = document.getElementById(a.getAttribute('href').slice(1));
    if (!target) return;
    /* Focusable only on arrival, so it never joins the tab order itself. */
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
})();

(function () {
  if (!navigator.clipboard || !navigator.clipboard.writeText) return;

  var RESET = 2200;

  /* The button's own label changing is silent to assistive technology.
     One polite region for the page carries the result instead. */
  var live = document.createElement('div');
  live.className = 'visually-hidden';
  live.setAttribute('role', 'status');
  live.setAttribute('aria-live', 'polite');
  document.body.appendChild(live);

  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.cite-copy') : null;
    if (!btn) return;

    var code = btn.parentNode.querySelector('code');
    if (!code) return;

    navigator.clipboard.writeText(code.textContent).then(function () {
      say(btn, 'Copied');
      announce('BibTeX entry copied');
    }, function () {
      say(btn, 'Press \u2318C');
      announce('Copy failed. Select the entry and copy it by hand.');
    });
  });

  function announce(text) {
    /* Cleared first so the same message twice is still announced twice. */
    live.textContent = '';
    setTimeout(function () { live.textContent = text; }, 60);
  }

  function say(btn, text) {
    if (btn.dataset.resetting) clearTimeout(Number(btn.dataset.resetting));
    btn.textContent = text;
    btn.classList.add('is-done');
    btn.dataset.resetting = String(setTimeout(function () {
      btn.textContent = 'Copy';
      btn.classList.remove('is-done');
      delete btn.dataset.resetting;
    }, RESET));
  }

  var buttons = document.querySelectorAll('.cite-copy');
  for (var i = 0; i < buttons.length; i++) buttons[i].hidden = false;
})();
