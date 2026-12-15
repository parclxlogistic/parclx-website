/* ==========================================================================
   Parclx — pricing.js
   ==========================================================================

   ▓▓▓  RATE TABLE — edit prices here only, nothing else needs to change  ▓▓▓

   Lifted unchanged from the live parclx.com build (its priceCalc function):
   every tier on the live site carries a flat +10 SAR "baseLift", and the
   numbers below are the pre-lift tiers exactly as the live source stores
   them. Same bands, same per-extra-kg rate, same 15% VAT, same minimum.

   ========================================================================== */
const PRICING = {
  vat: 0.15,                 // ضريبة القيمة المضافة
  baseLift: 10,              // the live site's flat +10 on doc / small / large / min
  volumetricDivisor: 5000,   // (L × W × H cm) ÷ 5000
  docMaxKg: 2,               // مستندات حتى 2 كجم
  smallBandKg: 5,            // فئة الوزن الصغيرة: حتى 5 كجم
  largeBandKg: 15,           // فئة الوزن المتوسطة: من 6 إلى 15 كجم
  coldIndex: 1,              // s[1] / m[1] = السعر المبرّد
  zones: {
    // doc = مستندات | s = [عادي, مبرّد] حتى 5 كجم | m = [عادي, مبرّد] 6–15 كجم
    // x = سعر كل كجم زائد فوق 15 | min = الحد الأدنى للسعر
    in:  { doc: 17, s: [23, 28], m: [30, 35], x: 3, min: 17 },
    out: { doc: 25, s: [35, 40], m: [45, 50], x: 5, min: 25 }
  },
  currency: { ar: 'ر.س', en: 'SAR' }
};
/* ▓▓▓  end of rate table  ▓▓▓ */

(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const EN = window.PARCLX_EN || {};
  const I18N = window.ParclxI18N;

  const CITIES = [["riyadh", "الرياض"], ["jeddah", "جدة"], ["dammam", "الدمام"], ["mecca", "مكة المكرمة"], ["medina", "المدينة المنورة"], ["khobar", "الخبر"], ["abha", "أبها"], ["tabuk", "تبوك"], ["buraidah", "بريدة"], ["c107968", "الطائف"], ["c106281", "حائل"], ["c103630", "نجران"], ["c109571", "الهفوف"], ["c106297", "حفر الباطن"], ["c109435", "الجبيل"], ["c100425", "ينبع"], ["c108512", "عرعر"], ["c102527", "سكاكا"], ["c105299", "جازان"], ["c109953", "الباحة"], ["c105072", "خميس مشيط"], ["c109353", "الخرج"], ["c109101", "المبرز"], ["c102651", "صبيا"], ["c101732", "عنيزة"], ["c107781", "الزلفي"], ["c103369", "بيشة"], ["c108648", "القريات"], ["c107797", "الظهران"], ["c108927", "القطيف"], ["c110325", "الدوادمي"], ["c108435", "الرس"], ["c103035", "رابغ"], ["c109253", "الليث"], ["c110619", "أبو عريش"], ["c101313", "طريف"], ["c110312", "الدرعية"], ["c109380", "الخفجي"], ["c100926", "أملج"], ["c108773", "الوجه"], ["c109878", "البكيرية"], ["c107692", "بلجرشي"], ["c12546009", "رنية"], ["c110250", "عفيف"], ["c101516", "تيماء"], ["c108841", "العلا"], ["c102170", "شقراء"], ["c107312", "بقيق"], ["c108048", "السليل"], ["c106909", "ضبا"], ["c107744", "بدر"], ["c109306", "الخرمة"], ["c109131", "المذنب"], ["c110314", "الدلم"], ["c108617", "النماص"], ["c106744", "فرسان"], ["c104578", "مهد الذهب"], ["c409682", "ثول"], ["c12495725", "بارق"], ["c104923", "خليص"], ["c393275", "تربة"], ["c104716", "ليلى"], ["c13631408", "حوطة بني تميم"], ["c107588", "بقعاء"], ["c101631", "طبرجل"], ["c106102", "حقل"], ["c108918", "القيصومة"], ["c102891", "رأس تنورة"], ["c102318", "سيهات"], ["c102585", "صفوى"], ["c107117", "ضمد"], ["c102451", "صامطة"], ["c108655", "عنك"], ["c104376", "مرات"], ["x0", "وادي الدواسر"], ["x1", "المجمعة"], ["x2", "شرورة"], ["x3", "القنفذة"], ["x4", "رفحاء"], ["x5", "دومة الجندل"], ["x6", "أحد رفيدة"], ["x7", "حوطة سدير"], ["x8", "النبك"], ["other", "مدينة أخرى"]];

  window.PARCLX_CITIES = CITIES;

  const state = { from: 'riyadh', to: 'jeddah', type: 'box', cold: false, kg: '3', l: '', w: '', h: '' };

  const t = ar => (I18N && I18N.lang === 'en' ? (EN[ar] || ar) : ar);
  const lifted = v => v + PRICING.baseLift;
  const zoneOf = () => (state.from === 'riyadh' && state.to === 'riyadh' ? PRICING.zones.in : PRICING.zones.out);

  /* ---- the calculation: identical to the live site ---- */
  function compute(s) {
    const kg = parseFloat(s.kg);
    if (!(kg > 0)) return { ok: false, msg: 'اكتب الوزن الفعلي بالكيلو (أكبر من صفر)' };

    const l = parseFloat(s.l) || 0, w = parseFloat(s.w) || 0, h = parseFloat(s.h) || 0;
    const hasDims = !!(s.l || s.w || s.h);
    if (hasDims && !(l > 0 && w > 0 && h > 0)) {
      return { ok: false, msg: 'للوزن الحجمي اكتب الطول والعرض والارتفاع كلها، أو اتركها فاضية' };
    }
    const vol = hasDims ? (l * w * h) / PRICING.volumetricDivisor : null;
    const cw = Math.max(kg, vol || 0);
    const inside = s.from === 'riyadh' && s.to === 'riyadh';
    const z = inside ? PRICING.zones.in : PRICING.zones.out;

    if (s.type === 'doc' && cw > PRICING.docMaxKg) {
      return { ok: false, msg: 'المستندات حتى 2 كجم. اختر "طرد" لهذا الوزن' };
    }

    const ci = s.cold ? PRICING.coldIndex : 0;
    let price;
    if (s.type === 'doc') price = lifted(z.doc);
    else if (cw <= PRICING.smallBandKg) price = lifted(z.s[ci]);
    else if (cw <= PRICING.largeBandKg) price = lifted(z.m[ci]);
    else price = lifted(z.m[ci]) + Math.ceil(cw - PRICING.largeBandKg) * z.x;

    const sub = Math.max(price, lifted(z.min));
    const vat = sub * PRICING.vat;
    return { ok: true, kg, vol, cw, inside, sub, vat, tot: sub + vat };
  }

  const money = n => {
    const v = (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, '');
    return v + ' ' + t('ر.س');
  };

  /* ---- render ---- */
  function renderCities() {
    const from = $('#fromCity'), to = $('#toCity');
    if (!from || !to) return;
    const opts = CITIES.map(([id, ar]) => {
      const label = I18N && I18N.lang === 'en' ? (EN[ar] || ar) : ar;
      return '<option value="' + id + '">' + label + '</option>';
    }).join('');
    from.innerHTML = opts; to.innerHTML = opts;
    from.value = state.from; to.value = state.to;
  }

  /* The price table is gone: the calculator never shows a figure, and the
     call to action lives once, in the result block. */
  function renderRates() {
    const box = $('#rateTable');
    if (!box) return;
    box.innerHTML = '<div class="calc-cta">' +
      '<p>' + t('عبّي بياناتك وفريقنا يتواصل معك.') + '</p>' +
      '<a class="btn btn--outline" data-wa href="#contact"><svg><use href="#i-whatsapp"/></svg><span>' + t('تواصل معنا') + '</span></a>' +
      '</div>';
  }

  function renderOut() {
    const out = $('#calcOut'), err = $('#calcErr');
    if (!out) return;
    const r = compute(state);
    if (err) err.textContent = r.ok ? '' : t(r.msg);
    out.innerHTML =
      '<div class="demo">' +
        '<span class="demo-ic"><svg><use href="#i-spark"/></svg></span>' +
        '<b>' + t('اطلب تسعير أو خدمة') + '</b>' +
        '<p>' + t('عبّي بياناتك وفريقنا يتواصل معك.') + '</p>' +
        '<div class="demo-cta">' +
          '<button type="button" class="btn btn--primary" data-quote>' + t('طلب تسعير أو خدمة') + '</button>' +
          '<a class="btn btn--outline" data-wa href="#contact"><svg><use href="#i-whatsapp"/></svg><span>' + t('تواصل معنا') + '</span></a>' +
        '</div>' +
      '</div>';
  }

  function seg(group, on) {
    $$(group + ' button').forEach(b => b.classList.toggle('on', b === on));
  }

  function bind() {
    const f = $('#calcForm');
    if (!f) return;

    renderCities(); renderRates(); renderOut();

    $('#fromCity').addEventListener('change', e => { state.from = e.target.value; renderOut(); });
    $('#toCity').addEventListener('change', e => { state.to = e.target.value; renderOut(); });
    $('#weight').addEventListener('input', e => { state.kg = e.target.value; renderOut(); });
    ['l', 'w', 'h'].forEach(k => {
      const el = $('#dim' + k.toUpperCase());
      if (el) el.addEventListener('input', e => { state[k] = e.target.value; renderOut(); });
    });

    const doc = $('#segDoc'), box = $('#segBox');
    doc.addEventListener('click', () => { state.type = 'doc'; state.cold = false; seg('.calc-seg', doc); $('#segCold').disabled = true; $('#segCold').classList.remove('on'); $('#segNormal').classList.add('on'); renderOut(); });
    box.addEventListener('click', () => { state.type = 'box'; seg('.calc-seg', box); $('#segCold').disabled = false; renderOut(); });

    const normal = $('#segNormal'), cold = $('#segCold');
    normal.addEventListener('click', () => { state.cold = false; normal.classList.add('on'); cold.classList.remove('on'); renderOut(); });
    cold.addEventListener('click', () => { if (state.type === 'doc') return; state.cold = true; cold.classList.add('on'); normal.classList.remove('on'); renderOut(); });

    // map → calculator
    document.addEventListener('parclx:city', e => {
      const id = e.detail.id;
      const sel = $('#toCity');
      if (!sel) return;
      state.to = id;
      sel.value = id;
      renderOut();
    });

    document.addEventListener('parclx:lang', () => { renderCities(); renderRates(); renderOut(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();
})();
