/* ==========================================================================
   Parclx — theme.js
   Theme by time of day: light 06:00-18:00, dark 18:00-06:00, device local time.
   A manual pick (light or dark) is stored and stops the clock from overriding
   it; cycling on to "auto" clears the stored pick and hands control back to
   the clock. The initial attribute is set by the tiny inline script in <head>
   so there is no flash before this file runs.
   ========================================================================== */
(function () {
  'use strict';
  var KEY = 'parclx-theme';
  var DAY_START = 6, DAY_END = 18;
  var root = document.documentElement;
  var timer = null;

  function byClock() {
    var h = new Date().getHours();
    return (h >= DAY_START && h < DAY_END) ? 'light' : 'dark';
  }
  function stored() {
    try {
      var v = localStorage.getItem(KEY);
      return (v === 'light' || v === 'dark') ? v : null;
    } catch (e) { return null; }
  }
  function mode() { return stored() || 'auto'; }
  function current() { return stored() || byClock(); }

  function label(m) {
    var en = document.body && document.body.dataset.lang === 'en';
    if (m === 'light') return en ? 'Light theme. Click for dark' : 'الوضع الفاتح. اضغط للوضع الداكن';
    if (m === 'dark') return en ? 'Dark theme. Click for automatic' : 'الوضع الداكن. اضغط للتلقائي';
    return en ? 'Automatic by time of day. Click for light' : 'تلقائي حسب وقت اليوم. اضغط للوضع الفاتح';
  }

  function paint() {
    var m = mode();
    root.setAttribute('data-theme', m === 'auto' ? byClock() : m);
    root.setAttribute('data-mode', m);
    var btn = document.getElementById('themeBtn');
    if (btn) {
      btn.setAttribute('data-mode', m);
      btn.setAttribute('aria-label', label(m));
      btn.setAttribute('title', label(m));
    }
    document.dispatchEvent(new CustomEvent('parclx:theme', { detail: { theme: root.getAttribute('data-theme'), mode: m } }));
  }

  function nextBoundary() {
    var now = new Date();
    var next = new Date(now.getTime());
    var h = now.getHours();
    if (h < DAY_START) { next.setHours(DAY_START, 0, 0, 0); }
    else if (h < DAY_END) { next.setHours(DAY_END, 0, 0, 0); }
    else { next.setDate(next.getDate() + 1); next.setHours(DAY_START, 0, 0, 0); }
    return Math.max(1000, next.getTime() - now.getTime());
  }

  /* in auto, flip at the next 06:00 / 18:00 boundary, then schedule the one after */
  function schedule() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (stored()) return;
    timer = setTimeout(function () {
      timer = null;
      if (!stored()) { paint(); schedule(); }
    }, nextBoundary());
  }

  function cycle() {
    var m = mode();
    var next = m === 'light' ? 'dark' : (m === 'dark' ? 'auto' : 'light');
    try {
      if (next === 'auto') localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, next);
    } catch (e) {}
    paint();
    schedule();
  }

  function wire() {
    var btn = document.getElementById('themeBtn');
    if (btn) {
      btn.addEventListener('click', cycle);
      paint();
    }
    document.addEventListener('parclx:lang', paint);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && !stored()) { paint(); schedule(); }
    });
    window.addEventListener('focus', function () {
      if (!stored()) { paint(); schedule(); }
    });
    schedule();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();

  window.ParclxTheme = {
    get: current,
    mode: mode,
    set: function (t) {
      try {
        if (t === 'auto') localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, t);
      } catch (e) {}
      paint(); schedule();
    },
    tick: function () { paint(); schedule(); }
  };
})();
