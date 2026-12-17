/* ExpertApps motion layer — one module for every page, English and Arabic.
   Libraries (assets/vendor): GSAP + ScrollTrigger (animation, scroll triggers), Lenis (smooth wheel scrolling).
   Loaded (deferred) before main.js, so main.js can see window.MOTION and hand its own simple
   reveals over to this file. Nothing here changes layout, colour or type: transform, opacity
   and clip-path only, and every animated element ends exactly in its approved CSS state
   (inline styles are cleared at the end).

   Tokens (seconds) — fast .22 · standard .35 · reveal .7 · hero ~1.2 total · page .26 / .44
   Easing — power3.out / power4.out / expo.out, cubic-bezier(.22,1,.36,1) in CSS
   Fallbacks — reduced motion: nothing is hidden or moved (CSS + main.js behave as before);
   missing libraries: same; head script removes the pre-hide class after 2.5s regardless. */
(() => {
  'use strict';
  const doc = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gsap = window.gsap, ST = window.ScrollTrigger;
  const on = !reduce && !!gsap && !!ST;
  window.MOTION = { on };
  const release = () => doc.classList.remove('motion-pending');
  if (!on) { release(); return; }

  gsap.registerPlugin(ST);
  ST.config({ ignoreMobileResize: true });
  doc.classList.add('motion-on');

  const RTL = doc.dir === 'rtl';
  const mq = (q) => window.matchMedia(q).matches;
  const small = () => window.innerWidth < 768;
  const JOURNEY = '(min-width: 1160px) and (prefers-reduced-motion: no-preference)'; // Services: scroll-driven rows
  const D = (px) => (small() ? Math.round(px * 0.6) : px);       // shorter travel on phones
  const START = 'top 85%';
  const EASE = { out: 'power3.out', out4: 'power4.out', expo: 'expo.out', inOut: 'power3.inOut' };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const PRODUCTS = ['bontech', 'histoapp', 'ebssar', 'oncomeet', 'auctionex', 'voxera'];
  const keyOf = (href) => { try { const m = /\/([a-z]+)\.html$/.exec(new URL(href, location.href).pathname); return m && PRODUCTS.includes(m[1]) ? m[1] : null; } catch { return null; } };
  const here = keyOf(location.href);

  /* ------------------------------------------------------------------
     Page transitions: cross-document View Transitions (CSS in motion.css)
     + shared element: a project card's image morphs into that product's
     hero, and back. Names are set only for the pair involved, so a page
     never has duplicate names.
     ------------------------------------------------------------------ */
  const cardMediaFor = (k) => $(`.project-card[href$="${k}.html"]`) || $(`.proj-card:has(a[href$="${k}.html"]) .proj-card__media`) || $(`.more-card__link[href$="${k}.html"] .more-card__media`);
  const heroMedia = $('.pd-hero__media');
  if (here && heroMedia) { heroMedia.style.setProperty('--vt-name', `vt-${here}`); heroMedia.style.viewTransitionClass = 'vt-product'; }
  const nameCard = (k) => { if (!k || k === here) return; const el = cardMediaFor(k); if (el) { el.style.viewTransitionName = `vt-${k}`; el.style.viewTransitionClass = 'vt-product'; } };
  window.addEventListener('pageswap', (e) => { if (e.viewTransition && e.activation && e.activation.entry) nameCard(keyOf(e.activation.entry.url)); });
  window.addEventListener('pagereveal', (e) => { if (e.viewTransition && window.navigation && navigation.activation && navigation.activation.from) nameCard(keyOf(navigation.activation.from.url)); });
  // browsers without cross-document view transitions: a short fade on internal navigation
  const crossDocVT = 'onpagereveal' in window && window.CSS && CSS.supports('view-transition-name: none');
  if (!crossDocVT) {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if ((a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;   // external, mailto:, tel:
      if (url.pathname === location.pathname) return;                               // same-page anchors
      e.preventDefault();
      gsap.to(document.body, { opacity: 0, y: -12, duration: 0.26, ease: 'power2.in', onComplete: () => { location.href = url.href; } });
    });
    window.addEventListener('pageshow', (e) => { if (e.persisted) gsap.set(document.body, { clearProps: 'opacity,transform' }); }); // back/forward cache
    if (document.referrer && new URL(document.referrer).origin === location.origin) gsap.from(document.body, { opacity: 0, y: 20, duration: 0.44, ease: EASE.out, clearProps: 'opacity,transform' });
  }

  /* ------------------------------------------------------------------
     Smooth scrolling (Lenis) — mouse / trackpad only; touch stays native.
     Native scrollbar, keyboard, anchors and history all keep working.
     ------------------------------------------------------------------ */
  let lenis = null;
  if (window.Lenis && mq('(hover: hover) and (pointer: fine)')) {
    // anchors stay native (CSS smooth scroll + scroll-margin), so in-page links land exactly where they did before
    lenis = new window.Lenis({ lerp: 0.12, smoothWheel: true, anchors: false, autoRaf: false });
    lenis.on('scroll', ST.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  }

  /* ------------------------------------------------------------------
     Building blocks
     ------------------------------------------------------------------ */
  const done = []; // timelines registered for scroll, to finish them early (anchors)
  const pending = []; // entrances still waiting for their element to reach the viewport

  // Heading → lines (never letters: Arabic shaping stays intact). Only plain-text headings.
  function splitLines(el) {
    if (el._mHtml != null) return true;
    if ([...el.childNodes].some((n) => n.nodeType === 1 && n.tagName !== 'BR')) return false;
    const html = el.innerHTML;
    const words = [];
    el.textContent = '';
    const src = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html').body.firstChild;
    src.childNodes.forEach((n) => {
      if (n.nodeType === 3) n.textContent.split(/\s+/).filter(Boolean).forEach((w) => { const s = document.createElement('span'); s.textContent = w; words.push(s); });
      else words.push('br');
    });
    words.forEach((w, i) => { if (w === 'br') el.appendChild(document.createElement('br')); else { el.appendChild(w); if (i < words.length - 1) el.appendChild(document.createTextNode(' ')); } });
    const lines = [];
    let top = null;
    words.forEach((w) => {
      if (w === 'br') { top = null; return; }
      const t = Math.round(w.offsetTop);
      if (top === null || Math.abs(t - top) > 2) { lines.push([]); top = t; }
      lines[lines.length - 1].push(w.textContent);
    });
    el.textContent = '';
    lines.forEach((ws) => {
      const line = document.createElement('span'); line.className = 'm-line';
      const inner = document.createElement('span'); inner.className = 'm-line__in'; inner.textContent = ws.join(' ');
      line.appendChild(inner); el.appendChild(line);
    });
    el._mHtml = html;
    el.classList.add('m-split');
    return true;
  }
  const unsplit = (el) => { if (el._mHtml != null) { el.innerHTML = el._mHtml; el._mHtml = null; el.classList.remove('m-split'); } };

  // Masked line reveal (whole-element rise when a heading has inline markup)
  const none = (els) => !els || (Array.isArray(els) && !els.length);
  function headingIn(el) {
    if (!el) return gsap.timeline();
    const tl = gsap.timeline({ onComplete: () => unsplit(el) });
    if (splitLines(el)) tl.fromTo($$('.m-line__in', el), { yPercent: 110 }, { yPercent: 0, duration: 0.8, ease: EASE.out4, stagger: 0.08, immediateRender: true });
    else tl.fromTo(el, { y: D(24), opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: EASE.out, clearProps: 'transform,opacity', immediateRender: true });
    return tl;
  }
  const fadeUp = (els, d = 20, dur = 0.7, stagger = 0) => none(els) ? gsap.timeline() : gsap.fromTo(els, { y: D(d), opacity: 0 }, { y: 0, opacity: 1, duration: dur, ease: EASE.out, stagger, clearProps: 'transform,opacity', immediateRender: true });
  const fadeDown = (els) => none(els) ? gsap.timeline() : gsap.fromTo(els, { y: -12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: EASE.out, clearProps: 'transform,opacity', immediateRender: true });
  // cards: from() so each ends on its own CSS opacity (dimmed carousel cards stay at 40%)
  const cardsIn = (els, stagger = 0.09, scale = true) => none(els) ? gsap.timeline() : gsap.from(els, { y: D(36), ...(scale ? { scale: 0.98 } : {}), opacity: 0, duration: 0.65, ease: EASE.out, stagger, clearProps: 'transform,opacity', immediateRender: true });
  // power4.out = cubic-bezier(.22, 1, .36, 1); from(): ends on each element's own opacity (capabilities are 85%)
  const rowUp = (els, stagger = 0) => gsap.from(els, { y: 24, opacity: 0, duration: 0.75, ease: EASE.out4, stagger, clearProps: 'transform,opacity', immediateRender: true });
  // list rows slide in from the reading-start side
  const rowsIn = (els, stagger = 0.08) => none(els) ? gsap.timeline() : gsap.from(els, { x: (RTL ? 1 : -1) * D(24), opacity: 0, duration: 0.6, ease: EASE.out, stagger, clearProps: 'transform,opacity', immediateRender: true });
  // image curtain: the frame opens bottom-up while the picture settles from 1.08
  function imageIn(frame, img, at = 0, tl = gsap.timeline()) {
    if (!frame) return tl;
    const r = getComputedStyle(frame).borderRadius || '0px';
    tl.fromTo(frame, { clipPath: `inset(100% 0% 0% 0% round ${r})` }, { clipPath: `inset(0% 0% 0% 0% round ${r})`, duration: 0.9, ease: EASE.expo, clearProps: 'clipPath', immediateRender: true }, at);
    if (img) {
      gsap.set(img, { transition: 'none' }); // the hover transition would fight the tween
      tl.fromTo(img, { scale: 1.08 }, { scale: 1, duration: 1.1, ease: EASE.expo, clearProps: 'transform,transition', immediateRender: true }, at);
    }
    return tl;
  }

  // Register a timeline to play once when `trigger` enters the bottom 15% of the viewport
  function onScroll(trigger, build, start = START) {
    if (!trigger || trigger.closest('[hidden]')) return;
    // already on screen when the page opens (first view below the hero, or a restored position): shown as is,
    // never hidden and re-shown (no flash, no waiting)
    if (trigger.getBoundingClientRect().top < window.innerHeight) return;
    const tl = gsap.timeline({ paused: true });
    build(tl);
    const at = parseFloat(String(start).split(' ')[1]) / 100 || 0.85;
    watch(() => trigger.getBoundingClientRect().top < window.innerHeight * at, tl);
    done.push({ el: trigger, tl });
  }
  // One shared check (per frame, on scroll / resize / load) against live positions, so late layout changes
  // (lazy images, fonts) can never leave an entrance unplayed; content scrolled past in one jump plays too.
  function watch(test, tl) { pending.push({ test, tl }); queueCheck(); }
  let checkRaf = 0;
  function queueCheck() { if (!checkRaf) checkRaf = requestAnimationFrame(check); }
  function check() {
    checkRaf = 0;
    for (let i = pending.length - 1; i >= 0; i--) if (pending[i].test()) { pending[i].tl.play(); pending.splice(i, 1); }
  }
  window.addEventListener('scroll', queueCheck, { passive: true });
  window.addEventListener('resize', queueCheck);
  window.addEventListener('load', queueCheck);
  // finish the entrances in/around an anchor target; true if any was still pending (its element was offset)
  const finishWithin = (target) => { let moved = false; done.forEach(({ el, tl }) => { if ((target.contains(el) || el.contains(target)) && tl.progress() < 1) { tl.progress(1); moved = true; } }); return moved; };

  /* ------------------------------------------------------------------
     Page heroes: entrance on load (header, eyebrow, masked title, lead,
     buttons, visual) — overlapping, ~1.2s in total
     ------------------------------------------------------------------ */
  function heroes() {
    const header = $('.site-header');
    const tl = gsap.timeline({ delay: 0.05 });
    if (header) tl.add(fadeDown(header), 0);
    const homeHero = $('.hero');
    if (homeHero) {
      if ($('.hero__field')) tl.add(gsap.fromTo('.hero__field', { opacity: 0, scale: 0.96, y: D(32) }, { opacity: 1, scale: 1, y: 0, duration: 1.1, ease: EASE.expo, clearProps: 'transform,opacity', immediateRender: true }), 0);
      tl.add(fadeUp($('.hero__content .eyebrow'), 12, 0.5), 0.1);
      tl.add(headingIn($('.hero__title')), 0.15);
      tl.add(fadeUp($('.hero__lead'), 20, 0.7), 0.4);
      tl.add(fadeUp($$('.hero__actions .btn'), 16, 0.6, 0.09), 0.55);
    }
    const pd = $('.pd-hero');
    if (pd) {
      tl.add(fadeUp($('.pd-hero__logo'), 12, 0.5), 0.1);
      tl.add(headingIn($('.pd-hero__title')), 0.15);
      tl.add(fadeUp($('.pd-hero__lead'), 20, 0.7), 0.35);
      tl.add(fadeUp($('.pd-hero__btn'), 16, 0.6), 0.5);
      if ($('.store-badge')) tl.add(fadeUp($$('.store-badge'), 16, 0.6, 0.09), 0.6);
      if ($('.pd-hero__media')) tl.add(gsap.fromTo('.pd-hero__media', { opacity: 0, scale: 0.96, y: D(32) }, { opacity: 1, scale: 1, y: 0, duration: 1, ease: EASE.expo, clearProps: 'transform,opacity', immediateRender: true }), 0.35);
    }
    const ab = $('.about-hero');
    if (ab) {
      tl.add(headingIn($('.about-hero__title')), 0.1);
      tl.add(fadeUp($$('.about-hero__lead p'), 20, 0.7, 0.08), 0.35);
      tl.add(fadeUp($$('.about-hero__actions .btn'), 16, 0.6, 0.09), 0.5);
      if ($('.about-hero__image')) tl.add(imageIn($('.about-hero__image'), null), 0.3);
    }
    const sv = $('.svc-hero');
    if (sv) {
      tl.add(fadeUp($('.svc-hero .eyebrow'), 12, 0.5), 0.1);
      tl.add(headingIn($('.svc-hero__title')), 0.15);
      tl.add(fadeUp($('.svc-hero__lead'), 20, 0.7), 0.4);
      tl.add(fadeUp($('.svc-hero__btn'), 16, 0.6), 0.55);
      if ($('.svc-hero__media')) tl.add(gsap.fromTo('.svc-hero__media', { opacity: 0, scale: 0.96, y: D(32) }, { opacity: 1, scale: 1, y: 0, duration: 1, ease: EASE.expo, clearProps: 'transform,opacity', immediateRender: true }), 0.3);
    }
    const pj = $('.pj-hero');
    if (pj) {
      tl.add(fadeUp($('.pj-hero .eyebrow'), 12, 0.5), 0.1);
      tl.add(headingIn($('.pj-hero__title')), 0.15);
      tl.add(fadeUp($('.pj-hero__lead'), 20, 0.7), 0.4);
      tl.add(fadeUp($('.pj-partners'), 16, 0.7), 0.6);
    }
    const ct = $('.ct-touch__head');
    if (ct) {
      tl.add(fadeUp($('.ct-touch__head .eyebrow'), 12, 0.5), 0.1);
      tl.add(headingIn($('.ct-touch__head h1')), 0.15);
      tl.add(fadeUp($('.ct-touch__lead'), 20, 0.7), 0.4);
    }
    const nf = $('.nf');
    if (nf) {
      tl.add(fadeUp($('.nf__code'), 24, 0.8), 0.1);
      tl.add(fadeUp($('.nf__text'), 20, 0.7), 0.3);
      tl.add(fadeUp($('.nf__btn'), 16, 0.6), 0.45);
    }
    release(); // gsap now holds the starting states of everything it pre-hid
  }

  /* ------------------------------------------------------------------
     Scroll reveals by content type
     ------------------------------------------------------------------ */
  const HERO_SCOPE = '.hero, .pd-hero, .about-hero, .svc-hero, .pj-hero, .ct-touch__head, .nf, .site-footer';
  function sections() {
    // headings (mask), their eyebrows just before, leads just after
    $$('main h1, main h2').forEach((h) => {
      if (h.closest(HERO_SCOPE) || h.matches('.visually-hidden, .tabs__nojs-title, .mvv__title, .cta__title')) return;
      onScroll(h, (tl) => {
        const head = h.parentElement;
        const eyebrow = head && $$(':scope > .eyebrow', head)[0];
        if (eyebrow) tl.add(fadeUp(eyebrow, 12, 0.5), 0);
        tl.add(headingIn(h), eyebrow ? 0.08 : 0);
        const lead = h.nextElementSibling;
        if (lead && lead.matches('p')) tl.add(fadeUp(lead, 20, 0.7), 0.25);
      });
    });
    $$('.pd-body-l:not(.pd-h3 + .pd-body-l), .chairman__message, .pd-accreditation__body').forEach((p) => {
      if (p.previousElementSibling && p.previousElementSibling.matches('h1, h2')) return;
      onScroll(p, (tl) => tl.add(fadeUp(p, 20, 0.7)));
    });

    // card groups
    const groups = [
      ['.services__track', '.service-card', (els) => cardsIn(els, 0.09, false)], // no scale: it would disturb the scroller's snap points
      ['.stats', '.stat', cardsIn],
      ...(small() ? [['.svc-group__cards', '.svc-card', cardsIn]] : []), // phones: cards; from 768px: rows, below
      ['.more-grid', '.more-card', cardsIn],
      ['.why__grid', '.reason', cardsIn],
      ['.mvv__list', '.mvv__item', (els) => fadeUp(els, 24, 0.8, 0.12)],
      ['.gallery__track', '.gallery__item', cardsIn],
      ['.steps', '.steps__item', rowsIn],
      ['.contact-info', '.contact-info__row', rowsIn],
      ['.capabilities', '.capability', (els) => cardsIn(els, 0.06)],
    ];
    groups.forEach(([box, item, fx]) => $$(box).forEach((g) => {
      if (g.closest('[data-industries]')) return; // the industries panel has its own sequence
      const els = $$(`:scope > ${item}, :scope > li > ${item}`, g);
      if (els.length) onScroll(g, (tl) => tl.add(fx(els)));
    }));
    // single blocks
    $$('.info-card, .ct-form, .chairman__card, .gallery__nav, .work__more, .clients__viewport').forEach((b) => {
      if (b.closest(HERO_SCOPE)) return;
      onScroll(b, (tl) => tl.add(fadeUp(b, 24, 0.7)));
    });

    // project images: curtain + settle, titles after, cards staggered
    $$('.work__grid').forEach((g) => onScroll(g, (tl) => {
      $$('.project-card', g).forEach((c, i) => { imageIn(c, $('.project-card__img', c), i * 0.1, tl); tl.add(fadeUp($('.project-card__body', c), 16, 0.6), 0.35 + i * 0.1); });
    }));
    $$('.proj-grid').forEach((g) => onScroll(g, (tl) => {
      $$('.proj-card', g).forEach((c, i) => {
        const at = Math.min(i, 5) * 0.08;
        tl.add(fadeUp(c, 24, 0.6), at);
        imageIn($('.proj-card__media', c), $('.proj-card__media img', c), at, tl);
      });
    }));
    // Services rows (from 768px): the artwork panel fades up, then title, description and capabilities in turn.
    // Only the panel and the text move here; the cursor tilt (main.js) owns the artwork inside the panel.
    // On desktop widths serviceJourney() ties the rows to the scroll position instead.
    if (!small() && !mq(JOURNEY)) $$('.svc-card').forEach((c) => onScroll(c, (tl) => {
      tl.add(rowUp($('.svc-card__media', c)), 0);
      tl.add(rowUp(['.svc-card__title', '.svc-card__text', '.svc-card__caps'].map((q) => $(q, c)), 0.08), 0.08);
    }));
    $$(small() ? '.svc-card__media, .more-card__media' : '.more-card__media').forEach((m) => onScroll(m, (tl) => imageIn(m, $('img', m), 0.1, tl)));
    $$('.pd-accreditation__media, .ct-location__map').forEach((m) => onScroll(m, (tl) => imageIn(m, $('img', m), 0, tl)));

    // statistics count up once (a founding year is not a count, so it stays as published)
    $$('.stat__value').forEach((el) => {
      const m = /^(\D*)(\d+)(\D*)$/.exec(el.textContent.trim());
      if (!m || (+m[2] >= 1900 && +m[2] <= 2100)) return;
      const target = +m[2];
      onScroll(el, (tl) => {
        const o = { v: 0 };
        el.textContent = `${m[1]}0${m[3]}`;
        tl.to(o, { v: target, duration: 1.3, ease: 'power2.out', onUpdate: () => { el.textContent = `${m[1]}${Math.round(o.v)}${m[3]}`; }, onComplete: () => { el.textContent = `${m[1]}${target}${m[3]}`; } }, 0.15);
      });
    });

    // Projects tabs: cards of the newly shown panel come in quickly (called by main.js)
    window.__riseShow = (root) => gsap.from($$('.proj-card', root), { y: D(20), opacity: 0, duration: 0.45, ease: EASE.out, stagger: 0.05, clearProps: 'transform,opacity' });
  }

  /* ------------------------------------------------------------------
     Services (desktop): one continuous journey through the eight rows.
     Every row's look is a pure function of where the row is on screen, worked
     out in the shared ticker right after Lenis has moved the page. Nothing is
     triggered or replayed, so scrolling up is the exact reverse.
       in   (row top at the bottom edge → row centre at 62% of the screen)
            the row rises 60px and grows from .96; the panel also comes 35px from
            its own side; panel, title, description, capabilities fade in turn
       rest (the reading area) the plain layout, no inline styles
       out  (row top above 20%, centre above 40% → row almost gone) shrinks to .96, fades to .65,
            drifts up 24px, while the next rows are still on their way in
     Layers: panel and text block carry the scroll motion, the artwork inside the
     panel keeps the cursor tilt (main.js). The row element itself never moves, so
     links to #service-name land where they should and its place can be read live.
     ------------------------------------------------------------------ */
  function serviceJourney() {
    const rows = $$('.svc-card').map((row) => ({ row, media: $('.svc-card__media', row), body: $('.svc-card__body', row), text: ['.svc-card__title', '.svc-card__text', '.svc-card__caps'].map((q) => $(q, row)) }));
    if (!rows.length) return;
    const IN = { y: 60, x: 35, scale: 0.04, text: 20, step: 0.1 }, OUT = { y: 24, scale: 0.04, fade: 0.35 };
    const media = window.matchMedia(JOURNEY);
    const clamp = (v) => Math.max(0, Math.min(1, v));
    const soften = (p) => 1 - (1 - p) * (1 - p);              // in: settles gently
    const part = (p, i) => clamp((p - i * IN.step) / (1 - 3 * IN.step)); // panel, title, description, capabilities: each a step later
    const set = (el, transform, opacity) => {
      if (el._jt !== transform) { el.style.transform = transform; el._jt = transform; }
      if (el._jo !== opacity) { el.style.opacity = opacity; el._jo = opacity; }
    };
    let last = -1, dirty = true;
    const measure = () => { // both blocks scale around the centre of the row, so the row scales as one
      rows.forEach((o) => {
        const cx = o.row.offsetWidth / 2, cy = o.row.offsetHeight / 2;
        o.side = Math.sign(o.media.offsetLeft + o.media.offsetWidth / 2 - o.row.offsetLeft - cx); // 1: panel on the right, -1: on the left (also in RTL)
        [o.media, o.body].forEach((el) => { el.style.transformOrigin = `${cx - (el.offsetLeft - o.row.offsetLeft)}px ${cy - (el.offsetTop - o.row.offsetTop)}px`; });
      });
      dirty = true;
    };
    const frame = () => {
      if (!media.matches || (window.scrollY === last && !dirty)) return;
      last = window.scrollY; dirty = false;
      const vh = window.innerHeight;
      const tops = rows.map((o) => o.row.getBoundingClientRect()); // all reads first, then the writes
      rows.forEach((o, n) => {
        const { top, height: h } = tops[n];
        const p = clamp((vh - top) / (0.38 * vh + h / 2));
        const exit = Math.min(0.2 * vh, 0.4 * vh - h / 2);            // never before the centre has passed 40% (short screens)
        const q = clamp((exit - top) / (exit + h - 0.08 * vh)) ** 2; // out: starts almost unnoticeably
        const e = soften(p), y = (1 - e) * IN.y - q * OUT.y, k = 1 - (1 - e) * IN.scale - q * OUT.scale, dim = 1 - q * OUT.fade;
        const rest = p === 1 && q === 0;
        const a = soften(part(p, 0));
        set(o.media, rest ? '' : `translate3d(${((1 - a) * IN.x * o.side).toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${k.toFixed(4)})`, rest ? '' : (a * dim).toFixed(3));
        set(o.body, rest ? '' : `translate3d(0, ${y.toFixed(2)}px, 0) scale(${k.toFixed(4)})`, rest || dim === 1 ? '' : dim.toFixed(3));
        o.text.forEach((el, i) => {
          const t = soften(part(p, i + 1));
          set(el, t === 1 ? '' : `translate3d(0, ${((1 - t) * IN.text).toFixed(2)}px, 0)`, t === 1 ? '' : (t * (i === 2 ? 0.85 : 1)).toFixed(3)); // capabilities rest at 85%
        });
      });
    };
    const toggle = () => {
      if (media.matches) { rows.forEach((o) => finishWithin(o.row)); measure(); frame(); return; }
      rows.forEach((o) => [o.media, o.body, ...o.text].forEach((el) => { set(el, '', ''); el.style.transformOrigin = ''; })); // tablet, phone, reduced motion: plain rows
    };
    media.addEventListener('change', toggle);
    window.addEventListener('resize', () => { if (media.matches) measure(); });
    if ('ResizeObserver' in window) { const ro = new ResizeObserver(() => { if (media.matches) measure(); }); rows.forEach((o) => ro.observe(o.row)); }
    gsap.ticker.add(frame); // after Lenis in the same tick: no one-frame lag
    if (media.matches) toggle();
  }

  /* Industries: icons appear along the arc from the centre outward, then the panel */
  function industries() {
    const sec = $('[data-industries]');
    if (!sec) return;
    const stage = $('.industries__stage', sec);
    onScroll(stage, (tl) => {
      const st = sec.industriesState ? sec.industriesState() : null;
      const items = $$('.industry', sec).map((el, i) => ({ el, d: st ? Math.abs(st.pos[i]) : 0 })).sort((a, b) => a.d - b.d);
      items.forEach(({ el, d }) => {
        tl.add(gsap.from($('.industry__icon', el), { scale: 0.5, opacity: 0, duration: 0.6, ease: EASE.out, clearProps: 'transform,opacity', immediateRender: true }), 0.05 + d * 0.08);
        tl.add(gsap.from($('.industry__label', el), { opacity: 0, duration: 0.5, ease: EASE.out, clearProps: 'opacity', immediateRender: true }), 0.2 + d * 0.08);
      });
      tl.add(fadeUp($$('.ring-arrow', sec), 8, 0.5), 0.3);
      tl.add(fadeUp($('.industries__title', sec), 16, 0.6), 0.35);
      tl.add(fadeUp($('.industries__desc', sec), 16, 0.6), 0.45);
      tl.add(cardsIn($$('.capability', sec), 0.07), 0.55);
    }, 'top 80%');
  }

  /* CTA: the blue panel opens from a smaller rounded mask, then its copy and button */
  function cta() {
    $$('.cta').forEach((c) => onScroll(c, (tl) => {
      const r = getComputedStyle(c).borderRadius;
      tl.fromTo(c, { clipPath: `inset(12% 8% 12% 8% round ${r})` }, { clipPath: `inset(0% 0% 0% 0% round ${r})`, duration: 1, ease: EASE.expo, clearProps: 'clipPath', immediateRender: true }, 0);
      tl.add(headingIn($('.cta__title', c)), 0.25);
      tl.add(fadeUp($('.cta__lead', c), 16, 0.7), 0.4);
      tl.add(fadeUp($('.cta .btn', c.parentElement) || $('.btn', c), 12, 0.6), 0.55);
    }));
  }

  /* Scroll-linked depth: hero layers, product hero shot, CTA lines (desktop, scrubbed, reversible) */
  function parallax() {
    if (!mq('(min-width: 1024px) and (hover: hover)')) return;
    const hero = $('.hero');
    if (hero) {
      const s = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to('.hero__glow--blue', { y: 140, ease: 'none', scrollTrigger: s });       // background: slowest
      gsap.to('.hero__glow--green', { y: 90, scale: 1.08, ease: 'none', scrollTrigger: s });
      gsap.to('.hero__content', { y: -50, opacity: 0.35, ease: 'none', scrollTrigger: { ...s, end: 'bottom 20%' } }); // foreground: faster, eases into the next section
    }
    const pd = $('.pd-hero__media img');
    if (pd) gsap.to(pd, { yPercent: -4, ease: 'none', scrollTrigger: { trigger: '.pd-hero', start: 'top top', end: 'bottom top', scrub: true } });
    $$('.cta__lines').forEach((l) => gsap.fromTo(l, { y: -30 }, { y: 30, ease: 'none', scrollTrigger: { trigger: l.closest('.cta'), start: 'top bottom', end: 'bottom top', scrub: true } }));
  }

  /* Client logos: hover eases the marquee down to a slow drift, leaving eases it back */
  function marquee() {
    if (!mq('(hover: hover)')) return;
    $$('.clients__viewport').forEach((vp) => {
      const track = $('.clients__track', vp);
      if (!track || !track.getAnimations) return;
      const rate = { v: 1 };
      const apply = () => track.getAnimations().forEach((a) => { a.playbackRate = rate.v; });
      vp.addEventListener('pointerenter', () => gsap.to(rate, { v: 0.2, duration: 0.6, ease: 'power2.out', overwrite: true, onUpdate: apply }));
      vp.addEventListener('pointerleave', () => gsap.to(rate, { v: 1, duration: 0.8, ease: 'power2.inOut', overwrite: true, onUpdate: apply }));
    });
  }

  /* Anchors: their target section shows immediately */
  // Clicks run before the browser scrolls, so the target is already in place. Other fragment changes
  // (typed URL, history) scroll first: the target is then re-aimed at its true position (scroll-margin kept).
  function anchors() {
    const target = (hash) => { try { return hash && hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null; } catch { return null; } };
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]'), t = a && target(a.getAttribute('href'));
      if (!t) return;
      finishWithin(t);
      if (a.matches('.skip-link') || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // native: focus moves to the content
      // Aim at the target's resting position: on Home, <main> is tucked under the hero while it is on screen
      // and slides out as the hero leaves (main.js), so a plain anchor jump would stop short by that offset.
      e.preventDefault();
      const main = $('main'), tf = main && main.style.transform.match(/translateY\((-?[\d.]+)px\)/);
      const tuck = tf && main.contains(t) ? parseFloat(tf[1]) : 0;
      const y = Math.max(0, t.getBoundingClientRect().top + window.scrollY - tuck - (parseFloat(getComputedStyle(t).scrollMarginTop) || 0));
      if (lenis) lenis.scrollTo(y); else window.scrollTo({ top: y, behavior: 'smooth' });
      if (location.hash !== a.getAttribute('href')) history.pushState(null, '', a.getAttribute('href'));
    });
    window.addEventListener('hashchange', () => { const t = target(location.hash); if (t && finishWithin(t)) requestAnimationFrame(() => t.scrollIntoView({ block: 'start' })); });
    const t0 = target(location.hash);
    if (t0) finishWithin(t0);
  }

  /* ------------------------------------------------------------------
     Start: after the DOM (main.js has built the industry ring, marquee
     clones…) and the fonts (heading lines are measured in the real font).
     ------------------------------------------------------------------ */
  const start = () => {
    if (window.__motionStarted) return;
    window.__motionStarted = true;
    heroes();
    sections();
    industries();
    cta();
    parallax();
    serviceJourney();
    marquee();
    anchors();
    window.addEventListener('load', () => ST.refresh());
    // Late height changes (lazy images, fonts): re-measure the scrubbed effects, but only once scrolling has
    // been idle — a refresh restores the scroll position, so running it mid-scroll would hold the page back.
    // (Lenis tracks its own scroll limit; the one-time entrances use live positions and never need this.)
    if ('ResizeObserver' in window) {
      let dirty = false, idle = 0, last = document.body.scrollHeight;
      const settle = () => { clearTimeout(idle); idle = setTimeout(() => { if (dirty && !(lenis && lenis.isScrolling)) { dirty = false; ST.refresh(); } else if (dirty) settle(); }, 400); };
      new ResizeObserver(() => { const hgt = document.body.scrollHeight; if (Math.abs(hgt - last) < 1) return; last = hgt; dirty = true; settle(); }).observe(document.body);
      window.addEventListener('scroll', () => { if (dirty) settle(); }, { passive: true });
    }
  };
  const fonts = document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 700))]) : Promise.resolve();
  const domReady = new Promise((r) => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', r, { once: true }) : r()));
  Promise.all([domReady, fonts]).then(start).catch(() => { release(); });
})();
