/* Copy-to-clipboard for the BibTeX blocks. The button stays hidden unless the
   clipboard is actually available, so the control is never a dead affordance;
   without it the entry is still there to select. */
(function () {
  if (!navigator.clipboard || !navigator.clipboard.writeText) return;

  var RESET = 2200;

  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.cite-copy') : null;
    if (!btn) return;

    var code = btn.parentNode.querySelector('code');
    if (!code) return;

    navigator.clipboard.writeText(code.textContent).then(function () {
      say(btn, 'Copied');
    }, function () {
      say(btn, 'Press \u2318C');
    });
  });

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
