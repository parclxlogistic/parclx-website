/* ==========================================================================
   Parclx — app.js
   preloader, nav, motion, i18n (AR ⇄ EN), interactive services, FAQ,
   coverage map, counters, cursor, magnetic buttons
   ========================================================================== */
(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EN = window.PARCLX_EN || {};

  /* ---------------- i18n ---------------- */
  const I18N = {
    lang: 'ar',
    init() {
      $$('[data-i18n]').forEach(el => {
        if (el.dataset.arSaved === undefined) {
          el.dataset.arSaved = el.textContent.replace(/\s+/g, ' ').trim();
        }
        const ar = el.dataset.arSaved;
        el.dataset.enText = EN[ar] || ar;
      });
      $$('[data-i18n-html]').forEach(el => {
        if (el.dataset.arHtml === undefined) el.dataset.arHtml = el.innerHTML;
      });
      $$('[data-i18n-aria]').forEach(el => {
        if (el.dataset.ariaAr === undefined) el.dataset.ariaAr = el.getAttribute('aria-label') || '';
      });
    },
    t(ar) {
      if (this.lang === 'ar') return ar;
      return EN[ar] || ar;
    },
    set(lang) {
      this.lang = lang;
      const html = document.documentElement;
      html.lang = lang;
      html.dir = lang === 'ar' ? 'rtl' : 'ltr';
      document.body.dir = html.dir;
      document.body.dataset.lang = lang;
      $$('[data-i18n]').forEach(el => {
        el.textContent = lang === 'ar' ? el.dataset.arSaved : el.dataset.enText;
      });
      $$('[data-i18n-html]').forEach(el => {
        el.innerHTML = lang === 'ar' ? el.dataset.arHtml : (el.dataset.en || el.dataset.arHtml);
      });
      $$('[data-i18n-aria]').forEach(el => {
        el.setAttribute('aria-label', lang === 'ar' ? el.dataset.ariaAr : (EN[el.dataset.ariaAr] || el.dataset.ariaAr));
      });
      const lbl = $('#langLabel');
      if (lbl) lbl.textContent = lang === 'ar' ? 'EN' : 'ع';
      try { localStorage.setItem('parclx-lang', lang); } catch (e) {}
      document.dispatchEvent(new CustomEvent('parclx:lang', { detail: { lang } }));
    },
    toggle() { this.set(this.lang === 'ar' ? 'en' : 'ar'); }
  };
  window.ParclxI18N = I18N;

  /* ---------------- preloader ---------------- */
  function bootLoader() {
    const done = () => {
      const l = $('#loader');
      if (!l) return;
      l.classList.add('done');
      document.body.classList.remove('loading');
      setTimeout(() => l.remove(), 800);
    };
    const start = Date.now();
    window.addEventListener('load', () => {
      const wait = Math.max(0, 1250 - (Date.now() - start));
      setTimeout(done, reduce ? 0 : wait);
    });
    setTimeout(done, 3600); // safety
  }

  /* ---------------- scroll progress + nav ---------------- */
  function scrollUI() {
    const bar = $('#progress'), nav = $('#nav');
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? (window.scrollY / h) * 100 : 0;
      if (bar) bar.style.width = p + '%';
      if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // active nav link
    const links = $$('.nav-links a');
    const map = links.map(a => ({ a, sec: $(a.getAttribute('href')) })).filter(x => x.sec);
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (!e.isIntersecting) return;
        const hit = map.find(m => m.sec === e.target);
        if (!hit) return;
        links.forEach(l => l.classList.remove('active'));
        hit.a.classList.add('active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach(m => io.observe(m.sec));
  }

  /* ---------------- mobile menu ---------------- */
  function mobileMenu() {
    const m = $('#mmenu'), b = $('#burger'), c = $('#mmenuClose');
    const open = v => {
      if (!m) return;
      m.classList.toggle('open', v);
      document.body.style.overflow = v ? 'hidden' : '';
      if (b) b.setAttribute('aria-expanded', String(v));
    };
    if (b) b.addEventListener('click', () => open(true));
    if (c) c.addEventListener('click', () => open(false));
    $$('#mmenu a').forEach(a => a.addEventListener('click', () => open(false)));
  }

  /* ---------------- particles + parallax ---------------- */
  function heroFx() {
    const box = $('#particles');
    if (box && !reduce) {
      let html = '';
      for (let i = 0; i < 34; i++) {
        const s = (Math.random() * 3.4 + 1.4).toFixed(1);
        const g = Math.random() > .45;
        html += `<span class="particle" style="left:${(Math.random() * 100).toFixed(2)}%;top:${(Math.random() * 100).toFixed(2)}%;width:${s}px;height:${s}px;background:${g ? 'rgba(29,190,107,.55)' : 'rgba(255,255,255,.28)'};opacity:${(Math.random() * .5 + .15).toFixed(2)};animation-duration:${(Math.random() * 9 + 7).toFixed(1)}s;animation-delay:-${(Math.random() * 8).toFixed(1)}s"></span>`;
      }
      box.innerHTML = html;
    }
    const blobs = $$('[data-parallax]');
    if (!blobs.length || reduce) return;
    let tx = 0, ty = 0, cx = 0, cy = 0, raf;
    window.addEventListener('mousemove', e => {
      tx = (e.clientX / window.innerWidth - .5);
      ty = (e.clientY / window.innerHeight - .5);
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
    function tick() {
      cx += (tx - cx) * .06; cy += (ty - cy) * .06;
      blobs.forEach(el => {
        const k = parseFloat(el.dataset.parallax) * 26;
        el.style.translate = `${(-cx * k).toFixed(1)}px ${(-cy * k).toFixed(1)}px`;
      });
      raf = Math.abs(tx - cx) > .001 || Math.abs(ty - cy) > .001 ? requestAnimationFrame(tick) : null;
    }
  }

  /* ---------------- cursor ---------------- */
  function cursorFx() {
    if (reduce || window.matchMedia('(hover:none)').matches) return;
    const ring = $('#cursor'), dot = $('#cursorDot');
    if (!ring || !dot) return;
    let mx = 0, my = 0, rx = 0, ry = 0;
    window.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.translate = `${mx}px ${my}px`;
    }, { passive: true });
    (function loop() {
      rx += (mx - rx) * .16; ry += (my - ry) * .16;
      ring.style.translate = `${rx}px ${ry}px`;
      requestAnimationFrame(loop);
    })();
    const hot = 'a,button,.svc,.cap,.why,.step,.city,.faq-q,.contact-card,.mq-item,input,select';
    document.addEventListener('mouseover', e => {
      if (e.target.closest(hot)) ring.classList.add('hot');
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest(hot)) ring.classList.remove('hot');
    });
  }

  /* ---------------- magnetic + ripple ---------------- */
  function buttonsFx() {
    if (!reduce) {
      $$('.magnetic').forEach(btn => {
        btn.addEventListener('mousemove', e => {
          const r = btn.getBoundingClientRect();
          const x = (e.clientX - r.left - r.width / 2) * .18;
          const y = (e.clientY - r.top - r.height / 2) * .28;
          btn.style.translate = `${x}px ${y}px`;
        });
        btn.addEventListener('mouseleave', () => { btn.style.translate = '0 0'; });
      });
    }
    document.addEventListener('click', e => {
      const b = e.target.closest('.btn');
      if (!b || reduce) return;
      const r = b.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const s = document.createElement('span');
      s.className = 'ripple';
      s.style.width = s.style.height = size + 'px';
      s.style.left = (e.clientX - r.left - size / 2) + 'px';
      s.style.top = (e.clientY - r.top - size / 2) + 'px';
      b.appendChild(s);
      setTimeout(() => s.remove(), 700);
    });
  }

  /* ---------------- reveal + counters ---------------- */
  function reveals() {
    const els = $$('.rv');
    if (!('IntersectionObserver' in window) || reduce) {
      els.forEach(e => e.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: .12, rootMargin: '0px 0px -8% 0px' });
    els.forEach(e => {
      const r = e.getBoundingClientRect();
      if (r.top < window.innerHeight * .92 && r.bottom > 0) e.classList.add('in');
      else io.observe(e);
    });
  }

  function counters() {
    const nodes = $$('[data-count]');
    if (!nodes.length) return;
    const run = el => {
      const target = parseFloat(el.dataset.count) || 0;
      const suffix = el.dataset.suffix || '';
      if (reduce) { el.textContent = target + suffix; return; }
      const dur = 1500, t0 = performance.now();
      const step = now => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
    }, { threshold: .5 });
    nodes.forEach(n => io.observe(n));
  }

  /* ---------------- interactive services ---------------- */
  function services() {
    const cards = $$('.svc[data-svc]');
    if (!cards.length) return;
    const desktop = () => window.matchMedia('(hover:hover) and (min-width:861px)').matches;

    const setState = (card, open) => {
      card.classList.toggle('open', open);
      card.setAttribute('aria-expanded', String(open));
    };
    const closeAll = except => cards.forEach(c => { if (c !== except) { setState(c, false); c.dataset.pinned = ''; } });

    cards.forEach(card => {
      const openIt = () => { closeAll(card); setState(card, true); };

      card.addEventListener('mouseenter', () => { if (desktop()) openIt(); });
      card.addEventListener('mouseleave', () => {
        if (desktop() && !card.dataset.pinned) setState(card, false);
      });
      card.addEventListener('click', e => {
        if (e.target.closest('a')) return;              // let the links work
        const isOpen = card.classList.contains('open');
        if (isOpen && card.dataset.pinned) { setState(card, false); card.dataset.pinned = ''; }
        else { openIt(); card.dataset.pinned = '1'; }
      });
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const isOpen = card.classList.contains('open');
          if (isOpen) { setState(card, false); card.dataset.pinned = ''; }
          else { openIt(); card.dataset.pinned = '1'; }
        }
      });
    });
  }

  /* ---------------- faq ---------------- */
  function faq() {
    $$('#faqList .faq').forEach(item => {
      const q = $('.faq-q', item);
      if (!q) return;
      q.setAttribute('aria-expanded', 'false');
      q.addEventListener('click', () => {
        const open = item.classList.contains('open');
        $$('#faqList .faq').forEach(i => { i.classList.remove('open'); const b = $('.faq-q', i); if (b) b.setAttribute('aria-expanded', 'false'); });
        if (!open) { item.classList.add('open'); q.setAttribute('aria-expanded', 'true'); }
      });
    });
  }

  /* ---------------- coverage map ---------------- */
  function coverage() {
    const box = $('#mapBox');
    if (!box || !window.KSA_MAP) return;
    box.innerHTML = window.KSA_MAP;
    const svg = $('svg', box);
    if (svg) { svg.removeAttribute('role'); svg.setAttribute('aria-hidden', 'true'); }

    const cities = $$('.city', box);
    cities.forEach(g => {
      const id = g.getAttribute('data-c');
      const name = (g.querySelector('text') || {}).textContent || '';
      g.dataset.name = name.trim();
      g.setAttribute('role', 'button');
      g.setAttribute('tabindex', '0');
      g.setAttribute('aria-label', name.trim());
      const pt = g.querySelector('.pt');
      // bigger touch target
      const hit = g.querySelector('.hit');
      if (hit) hit.setAttribute('r', '15');
      // one pulsing ring, moved to whichever city is selected
      if (pt && !g.classList.contains('minor')) g.dataset.hasPt = '1';
    });

    const cityEl = $('#covCity'), durEl = $('#covDur'), goEl = $('#covGo');
    let current = 'riyadh';

    const label = () => {
      const isR = current === 'riyadh';
      if (isR) {
        cityEl.textContent = I18N.t('داخل الرياض');
        durEl.textContent = I18N.t('خلال 24 ساعة');
      } else {
        const g = $('.city[data-c="' + current + '"]', box);
        const ar = g ? g.dataset.name : '';
        cityEl.textContent = I18N.lang === 'ar' ? ar : (EN[ar] || ar);
        durEl.textContent = I18N.t('من 2 إلى 5 أيام عمل');
      }
      if (goEl) goEl.setAttribute('href', '#pricing');
    };

    const ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    ring.setAttribute('class', 'ring');
    ring.setAttribute('r', '8');

    const select = id => {
      current = id;
      cities.forEach(c => c.classList.toggle('sel', c.getAttribute('data-c') === id));
      const g = $('.city[data-c="' + id + '"]', box);
      const pt = g && g.querySelector('.pt');
      if (pt && g.dataset.hasPt) {
        ring.setAttribute('cx', pt.getAttribute('cx'));
        ring.setAttribute('cy', pt.getAttribute('cy'));
        if (ring.parentNode !== g) g.insertBefore(ring, pt);
      }
      label();
      document.dispatchEvent(new CustomEvent('parclx:city', { detail: { id } }));
    };

    cities.forEach(g => {
      g.addEventListener('click', () => select(g.getAttribute('data-c')));
      g.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(g.getAttribute('data-c')); }
      });
    });

    select('riyadh');
    document.addEventListener('parclx:lang', label);
  }

  /* ---------------- marquee ---------------- */
  function marquee() {
    const track = $('#mqTrack');
    if (!track) return;
    const row = $('.mq-row', track);
    if (!row) return;
    const base = Array.from(row.children);
    const target = Math.max(window.innerWidth * 2, 1500);
    let guard = 0;
    while (row.scrollWidth < target && guard++ < 24) {
      base.forEach(n => row.appendChild(n.cloneNode(true)));
    }
    const clone = row.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.appendChild(clone);
  }

  /* ---------------- init ---------------- */
  function init() {
    I18N.init();
    bootLoader();
    scrollUI();
    mobileMenu();
    heroFx();
    cursorFx();
    buttonsFx();
    reveals();
    counters();
    services();
    faq();
    marquee();
    coverage();

    const langBtn = $('#langBtn');
    if (langBtn) langBtn.addEventListener('click', () => I18N.toggle());

    // restore language choice
    try {
      const saved = localStorage.getItem('parclx-lang');
      if (saved === 'en') I18N.set('en');
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
