/* ==========================================================================
   Parclx — pages.js
   Page-level wiring for the multipage build: renders the quote and courier
   forms inline on their own pages, reusing the same form markup and
   validation as the modal (forms.js).
   ========================================================================== */
(function () {
  'use strict';
  function init() {
    if (!window.ParclxForms) return;
    var q = document.getElementById('quoteFormHost');
    if (q) window.ParclxForms.open('quote', q);
    var c = document.getElementById('courierFormHost');
    if (c) window.ParclxForms.open('courier', c);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
