/* ==========================================================================
   Parclx — forms.js
   One request form for "طلب تسعير أو خدمة" (quote + service, merged), and the
   courier application form. Both post to Web3Forms, the service the old
   parclx.com site already uses, with the key bound to info@parclx.com.
   Labels, options and the confirmation text are Mohamed's own wording.
   ========================================================================== */
(function () {
  'use strict';

  var EN = window.PARCLX_EN || {};
  var lang = function () { return document.body.dataset.lang === 'en' ? 'en' : 'ar'; };
  var t = function (ar) { return lang() === 'en' ? (EN[ar] || ar) : ar; };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function cfg() { return (window.PARCLX_CONFIG || {}).FORM || {}; }

  /* ---------------- cities ---------------- */
  var CITIES = [
    ['riyadh', 'الرياض', 'Riyadh'], ['jeddah', 'جدة', 'Jeddah'], ['makkah', 'مكة المكرمة', 'Makkah'],
    ['madinah', 'المدينة المنورة', 'Madinah'], ['dammam', 'الدمام', 'Dammam'], ['khobar', 'الخبر', 'Khobar'],
    ['dhahran', 'الظهران', 'Dhahran'], ['ahsa', 'الأحساء', 'Al Ahsa'], ['taif', 'الطائف', 'Taif'],
    ['buraydah', 'بريدة', 'Buraydah'], ['unaizah', 'عنيزة', 'Unaizah'], ['tabuk', 'تبوك', 'Tabuk'],
    ['abha', 'أبها', 'Abha'], ['khamis', 'خميس مشيط', 'Khamis Mushait'], ['hail', 'حائل', 'Hail'],
    ['jazan', 'جيزان', 'Jazan'], ['najran', 'نجران', 'Najran'], ['yanbu', 'ينبع', 'Yanbu'],
    ['jubail', 'الجبيل', 'Jubail'], ['rabigh', 'رابغ', 'Rabigh'], ['qurayyat', 'القريات', 'Qurayyat'],
    ['arar', 'عرعر', 'Arar'], ['sakaka', 'سكاكا', 'Sakaka'], ['baha', 'الباحة', 'Al Baha'],
    ['bisha', 'بيشة', 'Bisha'], ['dawasir', 'وادي الدواسر', 'Wadi ad-Dawasir'],
    ['hafrbatin', 'حفر الباطن', 'Hafar Al-Batin'], ['kharj', 'الخرج', 'Al Kharj'],
    ['majmaah', 'المجمعة', 'Al Majmaah'], ['zulfi', 'الزلفي', 'Al Zulfi'],
    ['other', 'مدينة أخرى', 'Other city']
  ];
  var cityName = function (c) { return lang() === 'en' ? c[2] : c[1]; };

  /* ---------------- services and their detail fields ---------------- */
  var VEHICLE = [['car', 'سيارة', 'Car'], ['bike', 'دراجة نارية', 'Motorcycle'], ['van', 'فان', 'Van'],
                 ['truck', 'شاحنة', 'Truck'], ['other', 'أخرى', 'Other']];
  var RANGE = [['city', 'داخل المدينة', 'Inside the city'], ['inter', 'بين المدن', 'Between cities'],
               ['all', 'جميع أنحاء المملكة', 'Across the Kingdom']];
  var COOL = [['chilled', 'مبرد', 'Chilled'], ['frozen', 'مجمد', 'Frozen']];

  var SERVICES = [
    { k: 'parcels', ar: 'توصيل الطرود والشحنات', en: 'Parcel and shipment delivery', cod: true, f: [
      { id: 'monthly', type: 'number', ar: 'عدد الشحنات الشهري', en: 'Monthly shipments' },
      { id: 'range', type: 'select', ar: 'نطاق التوصيل', en: 'Delivery range', opts: RANGE }] },
    { k: 'sameday', ar: 'التوصيل في نفس اليوم', en: 'Same-day delivery', cod: true, f: [
      { id: 'daily', type: 'number', ar: 'عدد الشحنات اليومي', en: 'Daily shipments' }] },
    { k: 'instant', ar: 'التوصيل الفوري', en: 'Instant delivery', cod: false, f: [
      { id: 'daily', type: 'number', ar: 'عدد الطلبات اليومي', en: 'Daily orders' }] },
    { k: 'consolidation', ar: 'تجميع الشحنات', en: 'Shipment consolidation', cod: false, f: [
      { id: 'daily', type: 'number', ar: 'عدد الشحنات اليومي', en: 'Daily shipments' },
      { id: 'pickups', type: 'number', ar: 'عدد مواقع الاستلام', en: 'Pickup locations' }] },
    { k: 'food', ar: 'توصيل الطعام', en: 'Food delivery', cod: false, f: [
      { id: 'daily', type: 'number', ar: 'عدد الطلبات اليومي', en: 'Daily orders' },
      { id: 'branches', type: 'number', ar: 'عدد الفروع', en: 'Branches' }] },
    { k: 'staffing', ar: 'توفير المناديب', en: 'Courier staffing', cod: false, f: [
      { id: 'couriers', type: 'number', ar: 'عدد المناديب المطلوب', en: 'Couriers needed' },
      { id: 'vehicle', type: 'select', ar: 'نوع المركبة', en: 'Vehicle type', opts: VEHICLE }] },
    { k: 'fleet', ar: 'إدارة وتشغيل الأساطيل', en: 'Fleet management and operations', cod: false, f: [
      { id: 'vehicles', type: 'number', ar: 'عدد المركبات', en: 'Vehicles' },
      { id: 'vehicle', type: 'select', ar: 'نوع المركبة', en: 'Vehicle type', opts: VEHICLE }] },
    { k: 'cold', ar: 'الشحن المبرد', en: 'Refrigerated shipping', cod: true, f: [
      { id: 'monthly', type: 'number', ar: 'عدد الشحنات الشهري', en: 'Monthly shipments' },
      { id: 'cool', type: 'select', ar: 'نوع التبريد', en: 'Cooling type', opts: COOL }] },
    { k: 'storage', ar: 'التخزين والتجهيز', en: 'Storage and fulfilment', cod: false, f: [
      { id: 'products', type: 'text', ar: 'نوع المنتجات', en: 'Product type' },
      { id: 'monthly', type: 'number', ar: 'عدد الطلبات الشهري', en: 'Monthly orders' }] },
    { k: 'logistics', ar: 'النقل والخدمات اللوجستية', en: 'Transport and logistics', cod: false, f: [
      { id: 'goods', type: 'text', ar: 'نوع البضاعة', en: 'Goods type' },
      { id: 'vehicle', type: 'select', ar: 'نوع المركبة', en: 'Vehicle type', opts: VEHICLE }] },
    { k: 'other', ar: 'أخرى', en: 'Other', cod: false, f: [
      { id: 'desc', type: 'textarea', ar: 'وصف الخدمة المطلوبة', en: 'Describe the service you need' }] }
  ];
  var svcByAr = function (ar) { for (var i = 0; i < SERVICES.length; i++) if (SERVICES[i].ar === ar) return SERVICES[i]; return null; };
  var svcName = function (s) { return lang() === 'en' ? s.en : s.ar; };

  var EXPERIENCE = ['أمازون', 'نون', 'أرامكس', 'هنقرستيشن', 'كيتا', 'جاهز', 'مرسول', 'أخرى', 'ما عندي خبرة'];

  var modal, body, openKind = null, inlineHost = null;

  /* ---------------- markup helpers ---------------- */
  function cityOptions() {
    return '<option value="">' + esc(t('اختر')) + '</option>' +
      CITIES.map(function (c) { return '<option value="' + esc(c[1]) + '">' + esc(cityName(c)) + '</option>'; }).join('');
  }
  function field(id, label, control, cls) {
    return '<label class="fld2 ' + (cls || '') + '" for="' + id + '"><span>' + esc(label) + '</span>' + control +
      '<small class="f-err" data-err="' + id + '"></small></label>';
  }
  function serviceOptions() {
    return '<option value="">' + esc(t('اختر الخدمة')) + '</option>' +
      SERVICES.map(function (s) { return '<option value="' + esc(s.ar) + '">' + esc(svcName(s)) + '</option>'; }).join('');
  }

  /* ---------------- the merged request form ---------------- */
  function requestHTML() {
    return '<h3 id="pxModalTitle">' + esc(t('اطلب تسعير أو خدمة')) + '</h3>' +
      '<p class="m-sub">' + esc(t('عبّي بياناتك وفريقنا يتواصل معك.')) + '</p>' +
      '<div class="fgrid">' +
        field('qfName', t('الاسم *'), '<input id="qfName" type="text" autocomplete="name">') +
        field('qfCompany', t('اسم الشركة أو المتجر *'), '<input id="qfCompany" type="text" autocomplete="organization">') +
        field('qfPhone', t('رقم الجوال'), '<input id="qfPhone" type="tel" inputmode="tel" dir="ltr" autocomplete="tel" placeholder="05X XXX XXXX">') +
        field('qfEmail', t('البريد الإلكتروني'), '<input id="qfEmail" type="email" inputmode="email" dir="ltr" autocomplete="email" placeholder="name@company.com">') +
        field('qfCity', t('المدينة *'), '<select id="qfCity">' + cityOptions() + '</select>') +
        field('qfService', t('نوع الخدمة *'), '<select id="qfService">' + serviceOptions() + '</select>') +
      '</div>' +
      '<p class="f-hint">' + esc(t('رقم الجوال أو البريد الإلكتروني، واحد منهم على الأقل.')) + '</p>' +
      '<div id="dsvcHost"></div>' +
      field('qfNotes', t('ملاحظات إضافية'), '<textarea id="qfNotes" rows="3"></textarea>') +
      '<div class="f-alert" id="qfAlert" role="alert"></div>' +
      '<button type="button" class="btn btn--primary btn--lg modal-submit" data-send="request">' + esc(t('أرسل الطلب')) + '</button>';
  }

  function dynHTML(svc) {
    if (!svc) return '';
    var rows = svc.f.map(function (f) {
      var id = 'qf_' + svc.k + '_' + f.id;
      var control;
      if (f.type === 'number') {
        control = '<input id="' + id + '" type="number" inputmode="numeric" min="1" step="1" data-num="1">';
      } else if (f.type === 'select') {
        control = '<select id="' + id + '"><option value="">' + esc(t('اختر')) + '</option>' +
          f.opts.map(function (o) { return '<option value="' + esc(o[1]) + '">' + esc(lang() === 'en' ? o[2] : o[1]) + '</option>'; }).join('') + '</select>';
      } else if (f.type === 'textarea') {
        control = '<textarea id="' + id + '" rows="3"></textarea>';
      } else {
        control = '<input id="' + id + '" type="text">';
      }
      return field(id, lang() === 'en' ? f.en : f.ar, control);
    }).join('');
    var cod = svc.cod
      ? '<label class="f-chk" for="qfCod"><input id="qfCod" type="checkbox"><span>' + esc(t('التحصيل عند الاستلام')) + '</span></label>'
      : '';
    return '<div class="dsvc" id="dsvc"><h4>' + esc(t('تفاصيل الخدمة')) + '</h4><div class="fgrid">' + rows + '</div>' + cod + '</div>';
  }

  /* ---------------- courier application ---------------- */
  function courierHTML() {
    return '<h3 id="pxModalTitle">' + esc(t('للكباتن')) + '</h3>' +
      '<div class="fgrid">' +
        field('cfName', t('الاسم الكامل *'), '<input id="cfName" type="text" autocomplete="name">') +
        field('cfPhone', t('رقم الجوال *'), '<input id="cfPhone" type="tel" inputmode="tel" dir="ltr" autocomplete="tel" placeholder="05X XXX XXXX">') +
        field('cfCity', t('المدينة *'), '<select id="cfCity">' + cityOptions() + '</select>') +
      '</div>' +
      '<div class="fld2" data-chips="veh">' +
        '<span>' + esc(t('خبرتك في التوصيل مع (اختر كل ما ينطبق) *')) + '</span>' +
        '<div class="chips">' + EXPERIENCE.map(function (o) {
          return '<button type="button" class="chip2" data-val="' + esc(o) + '">' + esc(t(o)) + '</button>';
        }).join('') + '</div>' +
        '<small class="f-err" data-err="veh"></small>' +
      '</div>' +
      field('cfNotes', t('ملاحظات (اختياري)'), '<textarea id="cfNotes" rows="3"></textarea>') +
      '<div class="f-alert" id="cfAlert" role="alert"></div>' +
      '<button type="button" class="btn btn--primary btn--lg modal-submit" data-send="courier">' + esc(t('سجّل بياناتك')) + '</button>';
  }

  /* ---------------- success ---------------- */
  function doneHTML(kind, ref) {
    return '<div class="modal-done"><span class="done-ic"><svg><use href="#i-check"/></svg></span>' +
      '<h3>' + esc(t('تم استلام طلبك بنجاح، وسيتواصل معك فريق باركلكس في أقرب وقت. شكرًا لثقتك بنا.')) + '</h3>' +
      '<p class="f-ref">' + esc(t('رقم الطلب')) + ': <b dir="ltr">' + esc(ref) + '</b></p>' +
      '<button type="button" class="btn btn--primary modal-submit" data-close="1">' + esc(t('إغلاق')) + '</button></div>';
  }

  /* ---------------- modal plumbing ---------------- */
  function build() {
    modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'pxModal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'pxModalTitle');
    modal.innerHTML = '<div class="modal-card">' +
      '<button type="button" class="modal-x" data-close="1"><svg><use href="#i-close"/></svg></button>' +
      '<div class="modal-body"></div></div>';
    document.body.appendChild(modal);
    body = modal.querySelector('.modal-body');
    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.closest('[data-close]')) close();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('on')) close(); });
  }

  /* keep what the visitor already typed when the form repaints (language switch) */
  function snapshot() {
    var out = {};
    if (!body) return out;
    body.querySelectorAll('input, select, textarea').forEach(function (el) {
      if (!el.id) return;
      out[el.id] = el.type === 'checkbox' ? el.checked : el.value;
    });
    return out;
  }
  function restore(vals) {
    Object.keys(vals).forEach(function (id) {
      var el = body.querySelector('#' + id);
      if (!el) return;
      if (el.type === 'checkbox') el.checked = vals[id];
      else el.value = vals[id];
    });
  }

  function paint(keep) {
    if (!openKind) return;
    var vals = keep ? snapshot() : {};
    body.innerHTML = openKind === 'courier' ? courierHTML() : requestHTML();
    body.querySelectorAll('.chip2').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.val === 'ما عندي خبرة') {
          body.querySelectorAll('.chip2').forEach(function (x) { x.classList.remove('on'); });
          b.classList.add('on');
        } else {
          var none = body.querySelector('.chip2[data-val="ما عندي خبرة"]');
          if (none) none.classList.remove('on');
          b.classList.toggle('on');
        }
      });
    });
    var svc = body.querySelector('#qfService');
    if (svc) {
      var host = body.querySelector('#dsvcHost');
      host.innerHTML = dynHTML(svcByAr(svc.value));
      svc.addEventListener('change', function () { host.innerHTML = dynHTML(svcByAr(svc.value)); });
    }
    restore(vals);                     // after the dynamic block exists, so its fields come back too
    var svc2 = body.querySelector('#qfService'), host2 = body.querySelector('#dsvcHost');
    if (svc2 && host2 && svc2.value) {  // repaint after a language switch: rebuild the chosen service block
      host2.innerHTML = dynHTML(svcByAr(svc2.value));
      restore(vals);
    }
    body.querySelectorAll('.fld2 input, .fld2 select, .fld2 textarea').forEach(function (el) {
      var clear = function () { if (el.id) err(el.id, ''); };
      el.addEventListener('input', clear);
      el.addEventListener('change', clear);
    });
    if (inlineHost) {                  // the page carries its own heading and intro line
      var h3 = body.querySelector('h3'), sub = body.querySelector('.m-sub');
      if (h3) h3.remove();
      if (sub) sub.remove();
    }
    var send = body.querySelector('[data-send]');
    if (send) send.addEventListener('click', function () { submit(send.dataset.send, send); });
  }

  function err(id, msg) {
    var el = body.querySelector('[data-err="' + id + '"]');
    if (el) el.textContent = msg || '';
    var wrap = body.querySelector('[data-err="' + id + '"]');
    if (wrap && wrap.closest('.fld2')) wrap.closest('.fld2').classList.toggle('bad', !!msg);
  }
  function alertBox(id, msg) {
    var el = body.querySelector('#' + id);
    if (el) { el.textContent = msg || ''; el.classList.toggle('on', !!msg); }
  }

  /* ---------------- validation ---------------- */
  function val(id) { var el = body.querySelector('#' + id); return el ? String(el.value).trim() : ''; }
  var PHONE = /^(?:\+966|00966|966|0)?5\d{8}$/;
  var EMAIL = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
  function phoneOk(v) { return PHONE.test(v.replace(/[\s\-()]/g, '')); }

  /* ---------------- reference number ---------------- */
  function reference() {
    var d = new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    var stamp = String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate());
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 4; i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
    return 'PX-' + stamp + '-' + s;
  }

  /* ---------------- submission ---------------- */
  function collect(kind, ref) {
    var d = {};
    if (kind === 'courier') {
      d['الاسم'] = val('cfName');
      d['رقم الجوال'] = val('cfPhone');
      d['المدينة'] = val('cfCity');
      d['خبرة التوصيل'] = Array.prototype.map.call(body.querySelectorAll('.chip2.on'), function (b) {
        return t(b.dataset.val);
      }).join('، ');
      if (val('cfNotes')) d['ملاحظات'] = val('cfNotes');
    } else {
      d['الاسم'] = val('qfName');
      d['اسم الشركة أو المتجر'] = val('qfCompany');
      if (val('qfPhone')) d['رقم الجوال'] = val('qfPhone');
      if (val('qfEmail')) d['البريد الإلكتروني'] = val('qfEmail');
      d['المدينة'] = val('qfCity');
      var svc = svcByAr(val('qfService'));
      d['نوع الخدمة'] = svc ? svcName(svc) : val('qfService');
      if (svc) {
        svc.f.forEach(function (f) {
          var v = val('qf_' + svc.k + '_' + f.id);
          if (v) d[lang() === 'en' ? f.en : f.ar] = v;
        });
        var cod = body.querySelector('#qfCod');
        if (cod && cod.checked) d['التحصيل عند الاستلام'] = 'نعم';
      }
      if (val('qfNotes')) d['ملاحظات إضافية'] = val('qfNotes');
    }
    d['رقم الطلب'] = ref;
    return d;
  }

  function submit(kind, btn) {
    var bad = 0;
    alertBox(kind === 'courier' ? 'cfAlert' : 'qfAlert', '');

    if (kind === 'courier') {
      if (!val('cfName')) { err('cfName', t('الاسم مطلوب')); bad++; } else err('cfName', '');
      if (!phoneOk(val('cfPhone'))) { err('cfPhone', t('أدخل رقم جوال سعودي صحيح')); bad++; } else err('cfPhone', '');
      if (!val('cfCity')) { err('cfCity', t('اختر المدينة')); bad++; } else err('cfCity', '');
      if (!body.querySelector('.chip2.on')) { err('veh', t('اختر خيارًا واحدًا على الأقل')); bad++; } else err('veh', '');
    } else {
      if (!val('qfName')) { err('qfName', t('الاسم مطلوب')); bad++; } else err('qfName', '');
      if (!val('qfCompany')) { err('qfCompany', t('اسم الشركة أو المتجر مطلوب')); bad++; } else err('qfCompany', '');
      var ph = val('qfPhone'), em = val('qfEmail');
      if (ph && !phoneOk(ph)) { err('qfPhone', t('أدخل رقم جوال سعودي صحيح')); bad++; } else err('qfPhone', '');
      if (em && !EMAIL.test(em)) { err('qfEmail', t('أدخل بريدًا إلكترونيًا صحيحًا')); bad++; } else err('qfEmail', '');
      if (!ph && !em) { err('qfPhone', t('أدخل رقم الجوال أو البريد الإلكتروني')); bad++; }
      if (!val('qfCity')) { err('qfCity', t('اختر المدينة')); bad++; } else err('qfCity', '');
      if (!val('qfService')) { err('qfService', t('اختر نوع الخدمة')); bad++; } else err('qfService', '');
      var svc = svcByAr(val('qfService'));
      if (svc) svc.f.forEach(function (f) {
        if (f.type !== 'number') return;
        var id = 'qf_' + svc.k + '_' + f.id, v = val(id);
        if (v && (!/^\d+$/.test(v) || parseInt(v, 10) < 1)) { err(id, t('أدخل رقمًا صحيحًا أكبر من صفر')); bad++; }
        else err(id, '');
      });
    }
    if (bad) {
      var firstBad = body.querySelector('.fld2.bad input, .fld2.bad select');
      if (firstBad) try { firstBad.focus({ preventScroll: false }); } catch (e) {}
      return;
    }

    var ref = reference();
    var data = collect(kind, ref);
    var c = cfg();
    var payload = Object.assign({}, data, {
      access_key: kind === 'courier' ? (c.JOB_ACCESS_KEY || c.ACCESS_KEY) : c.ACCESS_KEY,
      subject: kind === 'courier' ? (c.JOB_SUBJECT || 'طلب توظيف - كابتن توصيل') : (c.QUOTE_SUBJECT || 'طلب تسعير أو خدمة - باركلكس'),
      from_name: c.FROM_NAME || 'Parclx',
      botcheck: false
    });

    var label = btn.textContent;
    btn.disabled = true;
    btn.textContent = t('جاري الإرسال...');

    fetch(c.ENDPOINT || 'https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      return r.json().then(function (j) { return { ok: r.ok, j: j }; }, function () { return { ok: r.ok, j: {} }; });
    }).then(function (res) {
      if (res.ok && res.j && res.j.success) {
        body.innerHTML = doneHTML(kind, ref);
        var cl = body.querySelector('[data-close]');
        if (cl) cl.addEventListener('click', close);
      } else {
        fail(kind, btn, label);
      }
    }).catch(function () { fail(kind, btn, label); });
  }

  function fail(kind, btn, label) {
    btn.disabled = false;
    btn.textContent = label;
    alertBox(kind === 'courier' ? 'cfAlert' : 'qfAlert', t('تعذّر إرسال الطلب. تأكد من الاتصال وحاول مرة أخرى.'));
  }

  function open(kind, host) {
    if (host) {
      inlineHost = host;
      openKind = kind;
      body = host;
      paint();
      var h = host.querySelector('h3');
      if (h) h.remove();               // the page already carries the heading
      var sub = host.querySelector('.m-sub');
      if (sub) sub.remove();           // and its own one-line intro
      return;
    }
    if (!modal) build();
    body = modal.querySelector('.modal-body');
    inlineHost = null;
    openKind = kind;
    paint();
    modal.classList.add('on');
    document.body.classList.add('modal-open');
    var first = body.querySelector('input, select, textarea');
    if (first) setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }

  function close() {
    if (inlineHost) {
      var kind = openKind;
      body = inlineHost;
      openKind = kind;
      paint();                          // after the success state, restore the form
      inlineHost = null;
      openKind = null;
      body = modal ? modal.querySelector('.modal-body') : null;
      return;
    }
    if (!modal) return;
    modal.classList.remove('on');
    document.body.classList.remove('modal-open');
    openKind = null;
  }

  /* ---------------- whatsapp ---------------- */
  function waNumber() {
    var n = (window.PARCLX_CONFIG || {}).WHATSAPP_NUMBER || '';
    return String(n).replace(/[^\d]/g, '');
  }
  function applyWa() {
    var n = waNumber();
    document.querySelectorAll('[data-wa]').forEach(function (el) {
      if (n) el.setAttribute('href', 'https://wa.me/' + n);
      else el.setAttribute('data-wa-pending', '1');
    });
  }

  /* ---------------- wiring ---------------- */
  function wire() {
    applyWa();
    document.addEventListener('click', function (e) {
      var wa = e.target.closest('[data-wa]');
      if (wa) {
        var n = waNumber();
        if (!n) {
          e.preventDefault();
          var c = document.getElementById('contact');
          if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          wa.setAttribute('href', 'https://wa.me/' + n);
        }
        return;
      }
      var q = e.target.closest('[data-quote], [data-service]');
      if (q) { e.preventDefault(); open('quote'); return; }
      var c = e.target.closest('[data-courier]');
      if (c) {
        e.preventDefault();
        // the captain page carries the application form inline: go to it instead of
        // opening a second copy in the modal
        var host = document.getElementById('courierFormHost');
        if (host) {
          host.scrollIntoView({ behavior: 'smooth', block: 'center' });
          var f = host.querySelector('input');
          if (f) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (err) {} }, 400);
        } else {
          open('courier');
        }
        return;
      }
    });
    document.addEventListener('parclx:lang', function () { if (openKind) paint(true); applyWa(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();

  window.ParclxForms = { open: open, close: close };
})();
