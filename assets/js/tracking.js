/* ==========================================================================
   Parclx — tracking.js
   Same field, same validation, same four statuses and result layout as the
   live parclx.com tracking widget. Mock result: it walks the four stages and
   ends delivered, exactly like the live one ("نتيجة تجريبية للعرض فقط").
   ========================================================================== */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const EN = window.PARCLX_EN || {};
  const I18N = window.ParclxI18N;
  const t = ar => (I18N && I18N.lang === 'en' ? (EN[ar] || ar) : ar);

  const STEPS = [
    'تم استلام الشحنة من المرسل',
    'وصلت لمركز الفرز',
    'مع المندوب في الطريق إليك',
    'تم التسليم'
  ];

  let current = null;   // { no, stage }
  let timer = null;

  function render() {
    const list = $('#trkList');
    if (!list || !current) return;
    list.innerHTML = STEPS.map((s, i) => {
      const on = i <= current.stage ? ' on' : '';
      const now = i === current.stage && current.stage < STEPS.length - 1 ? ' now' : '';
      return '<li class="' + (on + now).trim() + '">' + t(s) + '</li>';
    }).join('');
    const state = $('#trkState');
    if (state) {
      const done = current.stage >= STEPS.length - 1;
      state.textContent = t(done ? 'تم التسليم' : 'في الطريق');
      state.style.background = done ? 'rgba(29,190,107,.18)' : 'rgba(255,255,255,.07)';
      state.style.borderColor = done ? 'rgba(29,190,107,.35)' : 'rgba(255,255,255,.14)';
      state.style.color = done ? 'var(--g-3)' : 'var(--muted)';
    }
  }

  function start(no) {
    const res = $('#trackRes');
    current = { no: no, stage: 0 };
    $('#trkNo').textContent = no;
    res.classList.add('open');
    render();
    clearInterval(timer);
    let i = 0;
    timer = setInterval(() => {
      i++;
      current.stage = Math.min(i, STEPS.length - 1);
      render();
      if (i >= STEPS.length - 1) clearInterval(timer);
    }, 750);
  }

  function bind() {
    const form = $('#trackForm');
    if (!form) return;
    const input = $('#trackInput'), err = $('#trackErr');

    form.addEventListener('submit', e => {
      e.preventDefault();
      const raw = (input.value || '').trim().replace(/\s/g, '');
      if (!raw) {
        err.textContent = t('اكتب رقم الشحنة أو رقم جوال المستلم');
        err.classList.add('on'); input.classList.add('bad'); input.focus();
        return;
      }
      const ok = /^PX-?\d{4,}(-?\d+)?$/i.test(raw) || /^(05|\+9665|9665)\d{8}$/.test(raw);
      if (!ok) {
        err.textContent = t('الرقم غير صحيح. مثال: PX-2026-48215 أو 05xxxxxxxx');
        err.classList.add('on'); input.classList.add('bad'); input.focus();
        return;
      }
      err.textContent = ''; err.classList.remove('on'); input.classList.remove('bad');
      start(raw.toUpperCase());
    });

    input.addEventListener('input', () => {
      input.classList.remove('bad');
      err.classList.remove('on');
    });

    document.addEventListener('parclx:lang', () => {
      if (current) render();
      if (err.classList.contains('on')) err.textContent = t(err.textContent);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();
})();
