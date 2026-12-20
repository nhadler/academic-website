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

/* The TOC figures are thumbnails so the list can be read in sequence. Each
   one opens to full width on click. The button is built here rather than in
   the markup so that without script the figure stays a plain image instead of
   a control that does nothing. */
(function () {
  var figs = document.querySelectorAll('.pub-toc');
  for (var i = 0; i < figs.length; i++) {
    (function (fig) {
      var img = fig.querySelector('img');
      if (!img) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pub-toc-btn';
      btn.setAttribute('aria-expanded', 'false');
      /* The figure's own alt text names the control; nothing new is invented. */
      btn.setAttribute('aria-label', img.getAttribute('alt') || 'Figure');
      img.parentNode.insertBefore(btn, img);
      btn.appendChild(img);
      btn.addEventListener('click', function () {
        var open = fig.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    })(figs[i]);
  }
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
