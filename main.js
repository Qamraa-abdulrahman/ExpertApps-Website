/* ExpertApps interactions (homepage + About)
   - Hero symbol field (symbols grow near the pointer) + scroll reveal
   - Mobile menu and "Our Product" dropdown
   - Services carousel
   - Industries selector
   - Client logo marquee
   - About: Mission / Vision / Values highlight cycle
   - Projects / product / Contact pages: entrance motion, tabs, gallery, custom select, form validation
   - Project detail pages: image lightbox
   - Services: artwork that follows the cursor
*/
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const debounce = (fn, ms = 150) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  /* ------------------------------------------------------------------
     0. Language + direction
     The Arabic pages live in /ar/ and load this same file. Asset paths are
     resolved from the script's own location (the site root), UI strings
     come from T, and horizontal scrollers / arrow keys follow the reading
     direction (RTL: "next" is to the left, scrollLeft runs 0 → negative).
     ------------------------------------------------------------------ */
  const ROOT = new URL('./', (document.currentScript && document.currentScript.src) || location.href).href;
  const AR = document.documentElement.lang === 'ar';
  const RTL = document.documentElement.dir === 'rtl';
  const FWD = RTL ? 'ArrowLeft' : 'ArrowRight';   // key that moves to the next item
  const BACK = RTL ? 'ArrowRight' : 'ArrowLeft';
  const T = AR ? {
    openMenu: 'فتح القائمة', closeMenu: 'إغلاق القائمة',
    viewer: 'عارض الصور', zoomOut: 'تصغير', zoomIn: 'تكبير', closeViewer: 'إغلاق عارض الصور',
    formDone: 'شكرًا لك، اكتملت بياناتك. الإرسال الإلكتروني غير متاح حاليًا، لذا يرجى مراسلتنا على <bdi dir="ltr">info@expertapps.com.sa</bdi> أو الاتصال على <bdi dir="ltr">+966 11 230 7873</bdi>.',
  } : {
    openMenu: 'Open menu', closeMenu: 'Close menu',
    viewer: 'Image viewer', zoomOut: 'Zoom out', zoomIn: 'Zoom in', closeViewer: 'Close image viewer',
    formDone: 'Thank you — your details are complete. Online sending isn’t connected yet, so please email info@expertapps.com.sa or call +966 11 230 7873 for now.',
  };

  /* ------------------------------------------------------------------
     1. Hero symbol field
     Figma reference: a square, column-aligned grid (≈39 × 22 across a
     1440 × 810 frame → 37px). At rest every centre is a ~2px grey dot,
     drawn as a CSS background. Near a fine pointer, brand symbols appear
     on those same centres: ≈22px at the nearest one, then ≈18 / 14 / 9 /
     5px, fading out by ~300px. Centres never move. Symbol images are
     only created for centres the pointer is affecting (small DOM).
     ------------------------------------------------------------------ */
  const SYMBOL_SRC = `${ROOT}assets/hero/brand-symbol.svg`;
  const STEP = 37;

  const hero = document.querySelector('[data-hero]');
  const field = document.querySelector('[data-symbols]');
  const cursorGlow = document.querySelector('[data-hero-cursor]');

  // Pointer effect tuning
  const REACH = 300;          // px — beyond this a centre stays a resting dot
  const FALLOFF = 2.1;        // size = 2 + 20 · (1 − d/REACH)^FALLOFF  → 22 / 18 / 14 / 9.5 / 7 px at 0 / 1 / 2 / 3 / 4 steps
  const SIZE_REST = 2, SIZE_PEAK = 22;
  const EASE_IN = 0.2;        // per-frame approach while growing (≈ 60fps)
  const EASE_OUT = 0.08;      // slower settle back to a dot (~1s)

  let symbols = [];           // { cx, cy, v, el } — v = current influence 0..1, el only while v > 0
  const pool = [];

  function buildSymbolField() {
    if (!hero || !field) return;
    const w = hero.clientWidth, h = hero.clientHeight;
    // Column centred on the hero's middle; rows centred vertically
    const x0 = ((w / 2) % STEP + STEP) % STEP;
    const y0 = ((h % STEP) / 2) + STEP / 2;
    field.style.setProperty('--grid-x', `${(x0 - STEP / 2).toFixed(2)}px`);
    field.style.setProperty('--grid-y', `${(y0 - STEP / 2).toFixed(2)}px`);
    symbols.forEach((s) => { if (s.el) { s.el.remove(); pool.push(s.el); } });
    symbols = [];
    for (let y = y0; y < h; y += STEP) {
      for (let x = x0; x < w; x += STEP) symbols.push({ cx: x, cy: y, v: 0, el: null });
    }
  }

  function setupHeroSymbols() {
    if (!hero) return;
    let raf = 0, last = 0, px = -9999, py = -9999, active = false, nearest = null;
    const enabled = () => finePointer.matches && !reduceMotion.matches;

    const paint = (s, glow) => {
      if (s.v < 0.002) { // back to a dot: return the image to the pool
        if (s.el) { s.el.remove(); pool.push(s.el); s.el = null; }
        return;
      }
      if (!s.el) {
        s.el = pool.pop() || Object.assign(new Image(), { src: SYMBOL_SRC, alt: '', decoding: 'async' });
        s.el.style.left = `${s.cx}px`; s.el.style.top = `${s.cy}px`;
        field.appendChild(s.el);
      }
      const size = SIZE_REST + (SIZE_PEAK - SIZE_REST) * s.v;
      s.el.style.transform = `scale(${(size / SIZE_PEAK).toFixed(3)})`;
      s.el.style.opacity = Math.min(1, 0.35 + s.v * 1.3).toFixed(3);
      s.el.style.filter = glow ? `drop-shadow(0 0 ${(2 + s.v * 4).toFixed(1)}px rgb(56 160 255 / ${(s.v * 0.7).toFixed(2)}))` : '';
    };

    const frame = (now) => {
      const dt = last ? Math.min(64, now - last) : 16.7; last = now;
      const kIn = 1 - Math.pow(1 - EASE_IN, dt / 16.7), kOut = 1 - Math.pow(1 - EASE_OUT, dt / 16.7);
      let moving = false, best = null, bestD = Infinity;
      for (const s of symbols) {
        let target = 0;
        if (active) {
          const dx = s.cx - px, dy = s.cy - py;
          if (Math.abs(dx) < REACH && Math.abs(dy) < REACH) {
            const d = Math.hypot(dx, dy);
            if (d < bestD) { bestD = d; best = s; }
            if (d < REACH) target = Math.pow(1 - d / REACH, FALLOFF);
          }
        }
        if (target === s.v && s !== nearest) continue;
        let v = s.v + (target - s.v) * (target > s.v ? kIn : kOut);
        if (Math.abs(target - v) < 0.002) v = target; else moving = true;
        s.v = v;
        paint(s, false);
      }
      // the light sits on the nearest centre only
      if (nearest !== best) { if (nearest) paint(nearest, false); nearest = best; }
      if (nearest) {
        paint(nearest, true);
        hero.style.setProperty('--mx-px', `${nearest.cx}px`);
        hero.style.setProperty('--my-px', `${nearest.cy}px`);
      }
      raf = moving ? requestAnimationFrame(frame) : 0;
      if (!raf) last = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

    hero.addEventListener('pointermove', (e) => {
      if (!enabled() || e.pointerType === 'touch') return;
      const rect = hero.getBoundingClientRect();
      px = e.clientX - rect.left; py = e.clientY - rect.top;
      active = true; hero.classList.add('is-lit');
      kick();
    });
    const release = () => { active = false; hero.classList.remove('is-lit'); kick(); };
    hero.addEventListener('pointerleave', release);
    const reset = () => { if (!enabled()) release(); };
    reduceMotion.addEventListener?.('change', reset);
    finePointer.addEventListener?.('change', reset);
    hero.heroState = () => {
      const live = symbols.filter((s) => s.el);
      return { active, peak: Math.max(0, ...symbols.map((s) => s.v)), count: symbols.length, live: live.length, glow: !!cursorGlow };
    };
  }

  /* Scroll: the hero rises as one rounded panel and <main> slides out from under it.
     <main> starts tucked under the hero by the section gap plus part of the next section's
     empty top padding (no content is hidden at rest), then catches up as the hero scrolls away. */
  function setupHeroReveal() {
    const main = document.getElementById('main');
    if (!hero || !main) return;
    let raf = 0;
    const reveal = () => {
      const gap = parseFloat(getComputedStyle(main.firstElementChild).marginTop) || 0;
      return gap + (window.innerWidth >= 768 ? 32 : 20);
    };
    const update = () => {
      raf = 0;
      if (reduceMotion.matches) { main.style.transform = ''; return; }
      const h = hero.offsetHeight;
      const p = Math.min(1, Math.max(0, window.scrollY / h));
      const off = reveal() * (1 - p);
      const px = Math.round(off); // whole pixels keep the text crisp
      main.style.transform = px > 0 ? `translateY(${-px}px)` : '';
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    reduceMotion.addEventListener?.('change', update);
    update();
  }

  /* Home sections: a short, calm entrance (small rise + fade) the first time each one
     enters the viewport. Transform/opacity only, so layout and scroll length never change.
     Sections already on screen at load, and everything under reduced motion, show at once. */
  function setupSectionReveal() {
    const main = document.getElementById('main');
    if (window.MOTION && window.MOTION.on) return; // motion.js runs the entrances
    if (!hero || !main || reduceMotion.matches || !('IntersectionObserver' in window)) return;
    const items = [...main.children].filter((el) => el.matches('section'));
    const vh = window.innerHeight;
    const pending = items.filter((el) => el.getBoundingClientRect().top > vh * 0.92);
    if (!pending.length) return;
    pending.forEach((el) => el.classList.add('reveal'));
    // hide first, enable the transition one frame later so nothing fades out on load
    requestAnimationFrame(() => requestAnimationFrame(() => pending.forEach((el) => el.classList.add('reveal--armed'))));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    pending.forEach((el) => io.observe(el));
    // turning on reduced motion mid-visit shows everything that is still waiting
    reduceMotion.addEventListener?.('change', () => { if (reduceMotion.matches) pending.forEach((el) => el.classList.add('is-in')); });
  }

  buildSymbolField();
  setupHeroSymbols();
  setupHeroReveal();
  setupSectionReveal();
  let lastHeroSize = hero ? `${hero.clientWidth}x${hero.clientHeight}` : '';
  if (hero) window.addEventListener('resize', debounce(() => {
    const size = `${hero.clientWidth}x${hero.clientHeight}`;
    if (size !== lastHeroSize) { lastHeroSize = size; buildSymbolField(); }
  }, 200));

  /* ------------------------------------------------------------------
     2. Header: mobile menu + "Our Product" dropdown
     ------------------------------------------------------------------ */
  const nav = document.querySelector('[data-nav]');
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const dropdown = document.querySelector('[data-dropdown]');
  const dropdownToggle = document.querySelector('[data-dropdown-toggle]');

  const setDropdown = (open) => {
    if (!dropdown) return;
    dropdown.classList.toggle('is-open', open);
    dropdownToggle.setAttribute('aria-expanded', String(open));
  };
  const setMenu = (open) => {
    if (!nav) return;
    nav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? T.closeMenu : T.openMenu);
    if (!open) setDropdown(false);
  };

  menuToggle?.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  // Desktop: hover opens the menu; a click right after a hover-open keeps it open instead of toggling it shut
  let openedByHover = false;
  dropdownToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (openedByHover) { openedByHover = false; setDropdown(true); return; }
    setDropdown(!dropdown.classList.contains('is-open'));
  });
  const hoverMode = (e) => e.pointerType === 'mouse' && window.innerWidth > 1023;
  dropdown?.addEventListener('pointerenter', (e) => { if (hoverMode(e) && !dropdown.classList.contains('is-open')) { openedByHover = true; setDropdown(true); } });
  dropdown?.addEventListener('pointerleave', (e) => { if (hoverMode(e)) { openedByHover = false; setDropdown(false); } });
  document.addEventListener('click', (e) => {
    if (dropdown && !dropdown.contains(e.target)) setDropdown(false);
    if (nav && nav.classList.contains('is-open') && !nav.contains(e.target) && !menuToggle.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (dropdown?.classList.contains('is-open')) { setDropdown(false); dropdownToggle.focus(); }
    else if (nav?.classList.contains('is-open')) { setMenu(false); menuToggle.focus(); }
  });
  nav?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('resize', debounce(() => { if (window.innerWidth > 1023) setMenu(false); }));

  // Highlight the nav link of the section in view
  const homeLink = document.querySelector('.site-nav [data-nav-home]');
  const navLinks = [...document.querySelectorAll('.site-nav .nav-link[href^="#"]')];
  if (homeLink) navLinks.unshift(homeLink);
  // (skipped on inner pages whose own nav link is marked aria-current, e.g. About)
  if ('IntersectionObserver' in window && navLinks.length && !document.querySelector('.site-nav [aria-current="page"]:not([data-nav-home])')) {
    const byId = new Map(navLinks.map((l) => [l === homeLink ? 'top' : l.getAttribute('href').slice(1), l]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const link = byId.get(en.target.id);
        if (link && en.isIntersecting) { navLinks.forEach((l) => l.classList.remove('is-active')); link.classList.add('is-active'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    byId.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* ------------------------------------------------------------------
     3. Services carousel
     One native horizontal scroller: arrows step one card, touch and
     trackpad scroll natively, a mouse can drag it. Arrow states and the
     dimming of cards outside the content column (Figma: 40%) follow the
     scroll position, whatever moved it.
     ------------------------------------------------------------------ */
  const carousel = document.querySelector('[data-carousel]');
  if (carousel) {
    const viewport = carousel.querySelector('[data-carousel-viewport]');
    const track = carousel.querySelector('[data-carousel-track]');
    const cards = [...track.children];
    const prev = carousel.querySelector('[data-carousel-prev]');
    const next = carousel.querySelector('[data-carousel-next]');
    const container = carousel.querySelector('.container');
    const smooth = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

    // layout boxes (offset*), not getBoundingClientRect: entrance / hover transforms must not change the geometry
    const step = () => cards[0].offsetWidth + (parseFloat(getComputedStyle(track).columnGap) || 0);
    const maxScroll = () => Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    // distance scrolled from the start edge (RTL scrollLeft runs 0 → negative)
    const pos = () => Math.abs(viewport.scrollLeft);
    const goTo = (i) => {
      const left = Math.min(Math.max(i, 0) * step(), maxScroll());
      viewport.scrollTo({ left: RTL ? -left : left, behavior: smooth() });
    };
    const current = () => {
      const s = step();
      return pos() >= maxScroll() - 1 ? Math.ceil(pos() / s) : Math.round(pos() / s);
    };

    const update = () => {
      const x = pos();
      prev.disabled = x <= 1;
      next.disabled = x >= maxScroll() - 1;
      const box = container.getBoundingClientRect();
      const cs = getComputedStyle(container);
      const left = box.left + parseFloat(cs.paddingLeft) - 1;
      const right = box.right - parseFloat(cs.paddingRight) + 1;
      const t = track.getBoundingClientRect();
      cards.forEach((card) => {
        const l = t.left + card.offsetLeft - track.offsetLeft;
        card.classList.toggle('is-dimmed', l < left || l + card.offsetWidth > right);
      });
    };
    let ticking = false;
    viewport.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; update(); });
    }, { passive: true });

    prev.addEventListener('click', () => goTo(Math.round(pos() / step()) - 1));
    next.addEventListener('click', () => goTo(Math.round(pos() / step()) + 1));
    viewport.addEventListener('keydown', (e) => {
      if (e.key === FWD) { e.preventDefault(); goTo(current() + 1); }
      if (e.key === BACK) { e.preventDefault(); goTo(current() - 1); }
    });
    // Mouse drag (touch and trackpads already scroll the track natively)
    let drag = null;
    let suppressClick = false;
    viewport.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { x: e.clientX, left: viewport.scrollLeft, moved: false, lastX: e.clientX, lastT: e.timeStamp, v: 0 };
    });
    viewport.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 5) return;
      if (!drag.moved) {
        drag.moved = true;
        viewport.classList.add('is-dragging');
        viewport.setPointerCapture(e.pointerId);
      }
      const dt = Math.max(1, e.timeStamp - drag.lastT);
      drag.v = 0.8 * ((e.clientX - drag.lastX) / dt) + 0.2 * drag.v; // px/ms, smoothed
      drag.lastX = e.clientX; drag.lastT = e.timeStamp;
      viewport.scrollLeft = drag.left - dx;
      e.preventDefault();
    });
    const endDrag = (e) => {
      if (!drag) return;
      const { moved, v } = drag;
      drag = null;
      if (!moved) return;
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);
      if (viewport.hasPointerCapture?.(e.pointerId)) viewport.releasePointerCapture(e.pointerId);
      // Settle on the nearest card, carried a little further by a quick flick
      const projected = pos() - (RTL ? -v : v) * 160;
      const target = Math.round(projected / step());
      viewport.classList.remove('is-dragging');
      goTo(target);
    };
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('click', (e) => { if (suppressClick) { e.preventDefault(); e.stopPropagation(); } }, true);
    viewport.addEventListener('dragstart', (e) => e.preventDefault());

    update();
    window.addEventListener('resize', debounce(update));
  }

  /* ------------------------------------------------------------------
     4. Industries selector
     Content and icons from the 8 "Industries Section" variants in Figma.
     Glyph boxes (left/top/width/height in % of the circle) are taken from
     the Figma insets so each icon keeps its designed size and position.
     ------------------------------------------------------------------ */
  const I = `${ROOT}assets/industries/`;
  const CIRCLE_OFF = `${I}circle-inactive.svg`, CIRCLE_ON = `${I}circle-active.svg`;
  const INDUSTRIES = [
    { id: 'healthcare', label: 'Healthcare', title: 'Healthcare',
      desc: 'Technology solutions designed to support modern healthcare operations, connected workflows, integration, and intelligent decision-making.',
      caps: ['Digital Pathology', 'Healthcare AI', 'Clinical Integration', 'Oncology Platforms'],
      off: { glyph: `${I}healthcare-icon.svg`, box: [24.47, 27.66, 51.6, 44.14] },
      on: { glyph: `${I}healthcare-icon-active.svg`, box: [29.23, 32.75, 41.13, 35.21] } },
    { id: 'government', label: 'Government', title: 'Government',
      desc: 'Modernizing public sector operations with secure, scalable technology solutions for digital transformation and citizen services.',
      caps: ['Digital Government', 'Workflow Automation', 'Data & Analytics', 'Systems Integration'],
      off: { glyph: `${I}government-icon.svg`, box: [23.93, 23.93, 52.13, 44.15] },
      on: { glyph: `${I}government-icon-active.svg`, box: [29.23, 32.04, 41.54, 35.21] } },
    { id: 'telecom', label: 'Telecom', title: 'Telecommunications',
      desc: 'Enabling next-generation connectivity through intelligent network management, automation, and customer experience platforms.',
      caps: ['Network Solutions', 'Customer Platforms', 'Intelligent Automation', 'Data & AI'],
      off: { full: `${I}telecom.svg` }, on: { full: `${I}telecom-active.svg` } },
    { id: 'banking', label: 'Banking', title: 'Banking & Financial Services',
      desc: 'Driving financial innovation with secure, compliant technology solutions for modern banking and wealth management.',
      caps: ['Digital Banking', 'Enterprise Integration', 'Data & Analytics', 'Intelligent Automation'],
      off: { glyph: `${I}banking-icon.svg`, box: [23.81, 27, 51.32, 46] },
      on: { glyph: `${I}banking-icon-active.svg`, box: [29.3, 31.41, 41.41, 37.18] } },
    { id: 'education', label: 'Education', title: 'Education',
      desc: 'Transforming learning experiences with connected platforms, intelligent analytics, and digital campus solutions.',
      caps: ['Digital Learning', 'Learning Platforms', 'Data & Analytics', 'Systems Integration'],
      off: { glyph: `${I}education-icon.svg`, box: [23.81, 27, 51.32, 46] },
      on: { glyph: `${I}education-icon-active.svg`, box: [29.23, 31.34, 41.54, 37.32] } },
    { id: 'retail', label: 'Retail', title: 'Retail',
      desc: 'Powering modern retail with omnichannel commerce, inventory intelligence, and personalized customer journeys.',
      caps: ['Digital Commerce', 'Customer Experience', 'Data & Analytics', 'Enterprise Integration'],
      off: { glyph: `${I}retail-icon.svg`, box: [27, 25.94, 46, 48.65] },
      on: { glyph: `${I}retail-icon-active.svg`, box: [31.41, 30.35, 37.18, 39.3] } },
    { id: 'hospitality', label: 'Hospitality', title: 'Hospitality',
      desc: 'Elevating guest experiences through connected property management, smart operations, and personalized service delivery.',
      caps: ['Property Management', 'Guest Experience', 'Revenue Systems', 'Smart Operations'],
      off: { full: `${I}hospitality.svg` }, on: { full: `${I}hospitality-active.svg` } },
    { id: 'energy', label: 'Energy', title: 'Energy',
      desc: 'Accelerating the energy transition with intelligent grid management, asset optimization, and sustainable operations technology.',
      caps: ['Asset Analytics', 'Smart Operations', 'Data & AI', 'Systems Integration'],
      off: { glyph: `${I}energy-icon.svg`, box: [35.1, 27.66, 28.73, 45.04] },
      on: { full: `${I}energy-active.svg` } },
  ];
  // Arabic copy for the same eight industries (label = short name under the circle, title = panel heading)
  if (AR) {
    const IND_AR = {
      healthcare: ['الصحة', 'الرعاية الصحية', 'حلول تقنية تدعم عمليات الرعاية الصحية الحديثة، وتربط مسارات العمل والأنظمة، وتساعد على اتخاذ قرارات أذكى.',
        ['علم الأمراض الرقمي', 'الذكاء الاصطناعي في الرعاية الصحية', 'التكامل السريري', 'منصات الأورام']],
      government: ['الحكومة', 'القطاع الحكومي', 'نطوّر عمليات القطاع العام بحلول تقنية آمنة وقابلة للتوسع تدعم التحول الرقمي وخدمات المواطنين.',
        ['الحكومة الرقمية', 'أتمتة سير العمل', 'البيانات والتحليلات', 'تكامل الأنظمة']],
      telecom: ['الاتصالات', 'الاتصالات', 'نمكّن الجيل القادم من الاتصال عبر إدارة ذكية للشبكات، والأتمتة، ومنصات تجربة العملاء.',
        ['حلول الشبكات', 'منصات العملاء', 'الأتمتة الذكية', 'البيانات والذكاء الاصطناعي']],
      banking: ['البنوك', 'الخدمات المصرفية والمالية', 'ندعم الابتكار المالي بحلول تقنية آمنة ومتوافقة مع الأنظمة للخدمات المصرفية الحديثة وإدارة الثروات.',
        ['الخدمات المصرفية الرقمية', 'تكامل الأنظمة المؤسسية', 'البيانات والتحليلات', 'الأتمتة الذكية']],
      education: ['التعليم', 'التعليم', 'نطوّر تجارب التعلم عبر منصات مترابطة وتحليلات ذكية وحلول رقمية للحرم الجامعي.',
        ['التعلم الرقمي', 'منصات التعلم', 'البيانات والتحليلات', 'تكامل الأنظمة']],
      retail: ['التجزئة', 'قطاع التجزئة', 'نمكّن قطاع التجزئة الحديث بالتجارة متعددة القنوات، وإدارة ذكية للمخزون، ورحلات عملاء مخصصة.',
        ['التجارة الرقمية', 'تجربة العملاء', 'البيانات والتحليلات', 'تكامل الأنظمة المؤسسية']],
      hospitality: ['الضيافة', 'الضيافة', 'نرتقي بتجربة الضيوف عبر إدارة مترابطة للمنشآت، وعمليات ذكية، وخدمات مخصصة.',
        ['إدارة المنشآت', 'تجربة الضيوف', 'أنظمة الإيرادات', 'العمليات الذكية']],
      energy: ['الطاقة', 'الطاقة', 'نسرّع التحول في قطاع الطاقة عبر إدارة ذكية للشبكات، وتحسين أداء الأصول، وتقنيات تدعم استدامة العمليات.',
        ['تحليلات الأصول', 'العمليات الذكية', 'البيانات والذكاء الاصطناعي', 'تكامل الأنظمة']],
    };
    INDUSTRIES.forEach((ind) => { const [label, title, desc, caps] = IND_AR[ind.id]; Object.assign(ind, { label, title, desc, caps }); });
  }
  // Slot geometry (offset from centre, top, size) — Figma: 142 / 94 / 72 / 58, hidden 48.
  const SLOTS = {
    desktop: [[0, 17, 142], [144, 61, 94], [240, 109, 72], [336, 156, 58], [432, 188, 48]],
    tablet:  [[0, 10, 120], [124, 46, 80], [210, 86, 60], [290, 124, 48], [360, 150, 40]],
    mobile:  [[0, 0, 96], [94, 30, 62], [158, 62, 46], [210, 92, 36], [250, 110, 30]],
  };
  const MAX_VISIBLE = { desktop: 3, tablet: 3, mobile: 2 };

  const section = document.querySelector('[data-industries]');
  if (section) {
    const ring = section.querySelector('[data-industries-ring]');
    const panel = section.querySelector('[data-industries-panel]');
    const titleEl = panel.querySelector('[data-industry-title]');
    const descEl = panel.querySelector('[data-industry-desc]');
    const capsEl = panel.querySelector('[data-industry-caps]');
    let active = 0;

    const layer = (spec, isActive) => {
      const el = document.createElement('span');
      el.className = `industry__layer industry__layer--${isActive ? 'active' : 'inactive'}`;
      if (spec.full) {
        el.innerHTML = `<img class="industry__circle" src="${spec.full}" alt="">`;
      } else {
        const [l, t, w, h] = spec.box;
        el.innerHTML = `<img class="industry__circle" src="${isActive ? CIRCLE_ON : CIRCLE_OFF}" alt="">` +
          `<img src="${spec.glyph}" alt="" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%">`;
      }
      return el;
    };

    const items = INDUSTRIES.map((ind, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'industry';
      btn.id = `industry-${ind.id}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-controls', 'industry-panel');
      btn.setAttribute('aria-label', ind.title);
      const icon = document.createElement('span');
      icon.className = 'industry__icon';
      icon.append(layer(ind.off, false), layer(ind.on, true));
      const label = document.createElement('span');
      label.className = 'industry__label';
      label.textContent = ind.label;
      btn.append(icon, label);
      btn.addEventListener('click', () => select(i));
      ring.appendChild(btn);
      return btn;
    });

    const mode = () => (window.innerWidth >= 1024 ? 'desktop' : window.innerWidth >= 640 ? 'tablet' : 'mobile');

    // Arc motion: each item has a continuous slot position p (0 = centre, ±1, ±2 … along the arc).
    // With the motion layer (GSAP) on, p is tweened so icons travel along the curve through the
    // intermediate slots, growing / shrinking and fading on the way; otherwise CSS transitions
    // move them between slots as before.
    const ARC = !!(window.MOTION && window.MOTION.on && window.gsap);
    if (ARC) section.classList.add('is-arc-js');
    const posOf = items.map(() => 0);
    const tweens = [];
    const slotAt = (slots, a) => {
      const L = slots.length - 1, i = Math.min(Math.floor(a), L), j = Math.min(i + 1, L), f = Math.min(a, L) - i;
      return slots[i].map((v, q) => v + (slots[j][q] - v) * f);
    };
    const place = (btn, p) => {
      const m = mode(), a = Math.abs(p);
      const [dx, top, size] = slotAt(SLOTS[m], a);
      btn.style.setProperty('--dx', `${Math.sign(p) * dx * (RTL ? -1 : 1)}px`); // RTL: next items sit to the left
      btn.style.setProperty('--top', `${top}px`);
      btn.style.setProperty('--size', `${size}px`);
      btn.style.setProperty('--alpha', String(Math.max(0, Math.min(1, MAX_VISIBLE[m] + 1 - a)))); // fades out past the last visible slot
      btn.style.zIndex = String(10 - Math.round(a));
    };
    const layout = (animate = false) => {
      const m = mode(), n = items.length;
      items.forEach((btn, i) => {
        let k = (i - active + n) % n;           // 0..n-1 clockwise
        if (k > n / 2) k -= n;                   // -> signed slot (-3..4)
        const visible = Math.abs(k) <= MAX_VISIBLE[m];
        btn.tabIndex = i === active ? 0 : -1;
        btn.setAttribute('aria-selected', String(i === active));
        btn.classList.toggle('is-active', i === active);
        btn.inert = !visible;
        if (tweens[i]) tweens[i].kill();
        if (animate && ARC && !reduceMotion.matches) {
          const from = posOf[i];
          let d = k - from;                      // shortest way round the ring
          if (d > n / 2) d -= n; else if (d < -n / 2) d += n;
          const o = { p: from };
          tweens[i] = window.gsap.to(o, {
            p: from + d, duration: 0.6, ease: 'power3.inOut',
            onUpdate: () => { posOf[i] = o.p; place(btn, o.p); },
            onComplete: () => { posOf[i] = k; place(btn, k); }, // items that went round the back land on their wrapped slot (hidden)
          });
        } else { posOf[i] = k; place(btn, k); }
      });
    };
    section.industriesState = () => ({ active, pos: posOf.slice() });

    const renderPanel = () => {
      const ind = INDUSTRIES[active];
      titleEl.textContent = ind.title;
      descEl.textContent = ind.desc;
      capsEl.replaceChildren(...ind.caps.map((c) => {
        const li = document.createElement('li');
        li.className = 'capability';
        li.innerHTML = `<img src="${I}brand-dot.svg" alt="" width="12" height="12">`;
        li.append(c);
        return li;
      }));
      panel.setAttribute('aria-labelledby', items[active].id);
    };

    let swapTimer;
    function select(i, focus = false) {
      const n = items.length;
      const nextIndex = (i + n) % n;
      if (nextIndex === active) return;
      active = nextIndex;
      layout(true);
      if (focus) items[active].focus();
      clearTimeout(swapTimer);
      if (reduceMotion.matches) { renderPanel(); return; }
      if (ARC) { // old content lifts away, new content rises in, capability cards follow one by one
        const g = window.gsap, caps = () => [...capsEl.children];
        panel.style.minHeight = `${panel.offsetHeight}px`; // section height stays put during the swap
        g.killTweensOf([titleEl, descEl, ...caps()]);
        g.to([titleEl, descEl, ...caps()], {
          y: -8, opacity: 0, duration: 0.2, ease: 'power2.in',
          onComplete: () => {
            renderPanel();
            g.fromTo([titleEl, descEl], { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out', stagger: 0.06, clearProps: 'transform,opacity' });
            g.fromTo(caps(), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out', stagger: 0.06, delay: 0.1, clearProps: 'transform,opacity', onComplete: () => { panel.style.minHeight = ''; } });
          },
        });
        return;
      }
      panel.classList.add('is-swapping');
      swapTimer = setTimeout(() => { renderPanel(); panel.classList.remove('is-swapping'); }, 200);
    }

    section.querySelector('[data-industries-prev]').addEventListener('click', () => select(active - 1));
    section.querySelector('[data-industries-next]').addEventListener('click', () => select(active + 1));
    ring.addEventListener('keydown', (e) => {
      if (e.key === FWD) { e.preventDefault(); select(active + 1, true); }
      if (e.key === BACK) { e.preventDefault(); select(active - 1, true); }
    });

    layout();
    renderPanel();
    window.addEventListener('resize', debounce(layout));
  }

  /* ------------------------------------------------------------------
     5. Client logos marquee — duplicate the row for a seamless loop (every strip on the page)
     ------------------------------------------------------------------ */
  document.querySelectorAll('[data-marquee]').forEach((marquee) => {
    const originals = [...marquee.children];
    originals.forEach((li) => {
      const clone = li.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelector('img').alt = '';
      marquee.appendChild(clone);
    });
    // Shift by exactly one set (logo widths + gaps) so the loop has no jump
    const setShift = () => {
      const first = originals[0].getBoundingClientRect().left;
      const firstClone = marquee.children[originals.length].getBoundingClientRect().left;
      marquee.style.setProperty('--marquee-shift', `${first - firstClone}px`);
    };
    window.addEventListener('load', setShift);
    window.addEventListener('resize', debounce(setShift));
    setShift();
  });

  /* ------------------------------------------------------------------
     6. About — Mission / Vision / Values highlight cycle
     One item is highlighted at a time (Mission → Vision → Values → …).
     The timer only runs while the section is on screen; when it leaves,
     the current item and its remaining time are kept and resumed later.
     Reduced motion: no cycling, all three shown in full.
     ------------------------------------------------------------------ */
  const MVV_DURATION = 3000; // ms each item stays highlighted (3 items → 9s cycle)

  const mvv = document.querySelector('[data-mvv]');
  if (mvv) {
    const mvvItems = [...mvv.querySelectorAll('[data-mvv-item]')];
    let current = 0;
    let remaining = MVV_DURATION;
    let startedAt = 0;
    let timer = 0;
    let onScreen = false;

    const show = (i) => {
      current = i;
      mvvItems.forEach((item, k) => {
        const on = k === i;
        item.classList.toggle('is-active', on);
        item.querySelector('[data-mvv-trigger]').setAttribute('aria-pressed', String(on));
      });
      mvv.dataset.mvvActive = String(i);
    };
    const running = () => timer !== 0;
    const stop = () => {
      if (!running()) return;
      clearTimeout(timer); timer = 0;
      remaining = Math.max(0, remaining - (performance.now() - startedAt));
    };
    const run = () => {
      if (running() || !onScreen || document.hidden || reduceMotion.matches) return;
      startedAt = performance.now();
      timer = setTimeout(() => {
        timer = 0;
        remaining = MVV_DURATION;
        show((current + 1) % mvvItems.length);
        run();
      }, remaining);
    };
    const setStatic = () => {
      const isStatic = reduceMotion.matches;
      mvv.classList.toggle('is-static', isStatic);
      if (isStatic) {
        stop();
        mvvItems.forEach((item) => item.querySelector('[data-mvv-trigger]').removeAttribute('aria-pressed'));
      } else {
        show(current);
        run();
      }
    };

    // Choosing an item (Figma prototype: click) highlights it and restarts its full duration
    mvvItems.forEach((item, i) => item.querySelector('[data-mvv-trigger]').addEventListener('click', () => {
      if (reduceMotion.matches) return;
      stop();
      remaining = MVV_DURATION;
      show(i);
      run();
    }));

    // Expose state for debugging/tests
    mvv.mvvState = () => ({ active: current, running: running(), remaining: running() ? remaining - (performance.now() - startedAt) : remaining });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) run(); else stop();
      }, { threshold: 0.25 }).observe(mvv);
    } else {
      onScreen = true;
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else run(); });
    reduceMotion.addEventListener?.('change', setStatic);
    setStatic();
  }

  /* ------------------------------------------------------------------
     7. New pages — entrance motion (Projects, product pages, Contact)
     Each [data-rise] element fades in with a 12px rise (360ms ease-out) the
     first time it enters the viewport. Elements that enter together get a
     50ms stagger (capped), so long grids never build up a cumulative delay.
     Elements already on screen at load, hidden tab panels, no JS and reduced
     motion: shown as is.
     ------------------------------------------------------------------ */
  (function setupRise() {
    const els = [...document.querySelectorAll('[data-rise]')];
    if (window.MOTION && window.MOTION.on) return; // motion.js runs the entrances (and defines __riseShow)
    if (!els.length || reduceMotion.matches || !('IntersectionObserver' in window)) return;
    const vh = window.innerHeight;
    const pending = els.filter((el) => el.getClientRects().length && el.getBoundingClientRect().top > vh * 0.92);
    if (!pending.length) return;
    const finish = (el) => { el.classList.remove('rise', 'rise--armed', 'is-in'); el.style.removeProperty('--rise-delay'); };
    pending.forEach((el) => el.classList.add('rise'));
    requestAnimationFrame(() => requestAnimationFrame(() => pending.forEach((el) => el.classList.add('rise--armed'))));
    const io = new IntersectionObserver((entries) => {
      const batch = entries.filter((en) => en.isIntersecting).map((en) => en.target)
        .sort((a, b) => { const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return (ra.top - rb.top) || (ra.left - rb.left); });
      batch.forEach((el, i) => {
        io.unobserve(el);
        el.style.setProperty('--rise-delay', `${Math.min(i, 4) * 50}ms`);
        el.classList.add('is-in');
        el.addEventListener('transitionend', () => finish(el), { once: true });
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    pending.forEach((el) => io.observe(el));
    reduceMotion.addEventListener?.('change', () => { if (reduceMotion.matches) pending.forEach(finish); });
    // used by the tabs: show a panel's items at once (the panel has its own quick fade)
    window.__riseShow = (root) => root.querySelectorAll('.rise').forEach((el) => { io.unobserve(el); finish(el); });
  })();

  /* ------------------------------------------------------------------
     8. Tabs (Projects: Products / Client Projects)
     ARIA tablist with automatic activation (←/→/Home/End). The panel swaps in
     place with a 180ms fade, the pill indicator slides to the new tab, and the
     tabs keep their position on screen even when the new grid is shorter.
     ------------------------------------------------------------------ */
  document.querySelectorAll('[data-tabs]').forEach((root) => {
    const list = root.querySelector('[data-tablist]');
    const wrap = root.querySelector('[data-tab-panels]');
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    let current = Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'));

    const place = () => {
      const t = tabs[current];
      list.style.setProperty('--tab-x', `${t.offsetLeft}px`);
      list.style.setProperty('--tab-w', `${t.offsetWidth}px`);
    };
    const apply = (i) => {
      tabs.forEach((t, k) => {
        const on = k === i;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[k].classList.toggle('is-active', on);
        panels[k].hidden = !on;
      });
      current = i;
      place();
    };
    const select = (i, focus) => {
      if (focus) tabs[i].focus();
      if (i === current) return;
      const doc = document.documentElement;
      const before = wrap.offsetHeight;
      wrap.style.minHeight = `${before}px`;           // hold the height while swapping
      apply(i);
      window.__riseShow?.(panels[i]);
      if (!reduceMotion.matches) {
        panels[i].classList.remove('is-entering');
        void panels[i].offsetWidth;
        panels[i].classList.add('is-entering');
      }
      // let the section shrink only by the slack below the viewport, so the scroll position never clamps
      const natural = panels[i].offsetHeight;
      const slack = doc.scrollHeight - (window.scrollY + window.innerHeight);
      const keep = Math.max(natural, before - Math.max(0, slack));
      wrap.style.minHeight = keep > natural + 1 ? `${keep}px` : '';
      history.replaceState(null, '', i === 0 ? location.pathname + location.search : `#${tabs[i].dataset.tab}`);
    };

    tabs.forEach((t, i) => t.addEventListener('click', () => select(i, false)));
    list.addEventListener('keydown', (e) => {
      const keys = { [FWD]: current + 1, [BACK]: current - 1, Home: 0, End: tabs.length - 1 };
      if (!(e.key in keys)) return;
      e.preventDefault();
      select((keys[e.key] + tabs.length) % tabs.length, true);
    });

    const fromHash = tabs.findIndex((t) => location.hash === `#${t.dataset.tab}`);
    apply(fromHash >= 0 ? fromHash : current);
    requestAnimationFrame(() => list.classList.add('is-ready'));
    document.fonts?.ready.then(place);
    window.addEventListener('resize', debounce(place));
  });

  /* ------------------------------------------------------------------
     9. Project Highlights gallery — a native horizontal scroller
     Arrows step one image (smooth unless reduced motion), touch/trackpad
     scroll natively, ←/→/Home/End work when the strip has focus, and each
     arrow switches to its outlined "edge" state at the start / end.
     ------------------------------------------------------------------ */
  document.querySelectorAll('[data-gallery]').forEach((g) => {
    const vp = g.querySelector('[data-gallery-track]');
    const prev = g.querySelector('[data-gallery-prev]');
    const next = g.querySelector('[data-gallery-next]');
    const items = [...vp.querySelectorAll('.gallery__item')];
    const behavior = () => (reduceMotion.matches ? 'auto' : 'smooth');
    const step = () => (items[1] ? items[1].offsetLeft - items[0].offsetLeft : vp.clientWidth * 0.8);
    const go = (dir) => vp.scrollBy({ left: dir * step(), behavior: behavior() });
    const update = () => {
      const max = vp.scrollWidth - vp.clientWidth;
      const x = Math.abs(vp.scrollLeft); // RTL scrollLeft runs 0 → negative
      const atStart = x <= 2, atEnd = x >= max - 2;
      prev.setAttribute('aria-disabled', String(atStart));
      next.setAttribute('aria-disabled', String(atEnd));
    };
    let raf = 0;
    vp.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); }, { passive: true });
    prev.addEventListener('click', () => { if (prev.getAttribute('aria-disabled') !== 'true') go(-1); });
    next.addEventListener('click', () => { if (next.getAttribute('aria-disabled') !== 'true') go(1); });
    vp.addEventListener('keydown', (e) => {
      if (e.key === FWD) { e.preventDefault(); go(1); }
      else if (e.key === BACK) { e.preventDefault(); go(-1); }
      else if (e.key === 'Home') { e.preventDefault(); vp.scrollTo({ left: 0, behavior: behavior() }); }
      else if (e.key === 'End') { e.preventDefault(); vp.scrollTo({ left: RTL ? -vp.scrollWidth : vp.scrollWidth, behavior: behavior() }); }
    });
    items.forEach((li) => li.querySelector('img')?.addEventListener('load', update, { once: true }));
    window.addEventListener('resize', debounce(update));
    update();
  });

  /* ------------------------------------------------------------------
     10. Custom select (Contact: Reason for Inquiry)
     Enhances the native <select> (kept as the value holder and no-JS fallback)
     with the Figma dropdown: button + listbox, ↑/↓/Home/End/Enter/Esc, closes
     on outside click.
     ------------------------------------------------------------------ */
  document.querySelectorAll('[data-select]').forEach((field) => {
    const native = field.querySelector('select');
    const btn = field.querySelector('[data-select-button]');
    const list = field.querySelector('[data-select-list]');
    const valueEl = field.querySelector('[data-select-value]');
    const opts = [...list.querySelectorAll('[role="option"]')];
    const placeholder = valueEl.textContent;
    let active = -1;
    btn.hidden = false;
    btn.setAttribute('aria-describedby', native.getAttribute('aria-describedby') || '');
    field.querySelector('label')?.addEventListener('click', (e) => { e.preventDefault(); btn.focus(); });

    const isOpen = () => !list.hidden;
    const highlight = (i) => {
      active = (i + opts.length) % opts.length;
      opts.forEach((o, k) => o.classList.toggle('is-active', k === active));
      list.setAttribute('aria-activedescendant', opts[active].id);
      opts[active].scrollIntoView?.({ block: 'nearest' });
    };
    const open = () => {
      list.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      highlight(Math.max(0, opts.findIndex((o) => o.getAttribute('aria-selected') === 'true')));
      list.focus();
    };
    const close = (refocus) => {
      if (!isOpen()) return;
      list.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      if (refocus) btn.focus();
    };
    const choose = (i) => {
      const o = opts[i];
      opts.forEach((x) => x.setAttribute('aria-selected', String(x === o)));
      native.value = o.dataset.value;
      valueEl.textContent = o.dataset.value || placeholder;
      valueEl.classList.toggle('is-placeholder', !o.dataset.value);
      native.dispatchEvent(new Event('change', { bubbles: true }));
      close(true);
    };

    btn.addEventListener('click', () => (isOpen() ? close(true) : open()));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); }
    });
    list.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); highlight(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); highlight(active - 1); }
      else if (e.key === 'Home') { e.preventDefault(); highlight(0); }
      else if (e.key === 'End') { e.preventDefault(); highlight(opts.length - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); }
      else if (e.key === 'Tab') close(false);
    });
    opts.forEach((o, i) => {
      o.addEventListener('click', () => choose(i));
      o.addEventListener('pointermove', () => { if (active !== i) highlight(i); });
    });
    document.addEventListener('pointerdown', (e) => { if (isOpen() && !field.contains(e.target)) close(false); });
    list.addEventListener('focusout', (e) => { if (!field.contains(e.relatedTarget)) close(false); });
  });

  /* ------------------------------------------------------------------
     11. Contact form validation
     Required: Name, Reason, Phone. Email is optional but must be well formed
     when filled. Errors appear under each field (aria-invalid + describedby),
     entered values are kept. Sending is NOT connected to any backend yet, so a
     valid form shows a notice instead of submitting.
     ------------------------------------------------------------------ */
  const contactForm = document.querySelector('[data-contact-form]');
  if (contactForm) {
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const status = contactForm.querySelector('[data-form-status]');
    const fields = [...contactForm.querySelectorAll('[data-field]')].map((f) => ({
      control: f.querySelector('input, textarea, select'),
      button: f.querySelector('[data-select-button]'),
      error: f.querySelector('.field__error'),
    })).filter((f) => f.error);

    const check = (f) => {
      const c = f.control, v = c.value.trim();
      let msg = '';
      if (c.dataset.required && !v) msg = c.dataset.required;
      else if (c.dataset.email && v && !EMAIL_RE.test(v)) msg = c.dataset.email;
      f.error.textContent = msg;
      f.error.hidden = !msg;
      [c, f.button].forEach((el) => { if (!el) return; if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); });
      return !msg;
    };
    fields.forEach((f) => {
      // once a field has shown an error, re-check it as the visitor types
      const recheck = () => { status.textContent = ''; if (!f.error.hidden) check(f); };
      f.control.addEventListener('input', recheck);
      f.control.addEventListener('change', recheck);
      if (f.control.dataset.email) f.control.addEventListener('blur', () => { if (f.control.value.trim()) check(f); });
    });
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const results = fields.map(check);
      const firstBad = fields[results.indexOf(false)];
      if (firstBad) {
        status.textContent = '';
        (firstBad.button && !firstBad.button.hidden ? firstBad.button : firstBad.control).focus();
        return;
      }
      status.innerHTML = T.formDone;
    });
  }

  /* ------------------------------------------------------------------
     12. Image lightbox (project detail pages)
     Any [data-lightbox] button opens its image in a fullscreen viewer:
     fitted to ~92% of the viewport width (and the available height), zoom
     with +/−, wheel, pinch or double-click/tap, drag to pan, close with ×,
     Esc or a click outside the image. Focus stays inside and returns to the
     image that opened it; page scroll is locked and restored. Shows the
     full-resolution, uncropped file from data-full when the trigger has one.
     ------------------------------------------------------------------ */
  const lbTriggers = [...document.querySelectorAll('[data-lightbox]')];
  if (lbTriggers.length) {
    const MIN = 1, MAX = 4, STEP = 1.5, DBL = 2.5;
    const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('data-lenis-prevent', ''); // wheel = zoom inside the viewer
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', T.viewer);
    box.innerHTML = `
      <div class="lightbox__stage" data-lb-stage><img class="lightbox__img" alt="" draggable="false" data-lb-img></div>
      <div class="lightbox__controls">
        <button class="lightbox__btn" type="button" aria-label="${T.zoomOut}" data-lb-out>${icon('<path d="M5 12h14"/>')}</button>
        <button class="lightbox__btn" type="button" aria-label="${T.zoomIn}" data-lb-in>${icon('<path d="M12 5v14M5 12h14"/>')}</button>
        <button class="lightbox__btn" type="button" aria-label="${T.closeViewer}" data-lb-close>${icon('<path d="M6 6l12 12M18 6L6 18"/>')}</button>
      </div>`;
    document.body.appendChild(box);
    const stage = box.querySelector('[data-lb-stage]');
    const pic = box.querySelector('[data-lb-img]');
    const btnIn = box.querySelector('[data-lb-in]'), btnOut = box.querySelector('[data-lb-out]'), btnClose = box.querySelector('[data-lb-close]');
    const buttons = [btnOut, btnIn, btnClose];

    let opener = null, savedY = 0, s = 1, x = 0, y = 0, baseW = 0, baseH = 0, closeTimer = 0;

    const fit = () => { // ≈92% of the width, never taller than the space below the controls
      const ratio = (pic.naturalWidth || 16) / (pic.naturalHeight || 9);
      const maxW = window.innerWidth * 0.92, maxH = window.innerHeight - 2 * 76;
      baseW = Math.min(maxW, maxH * ratio); baseH = baseW / ratio;
      pic.style.width = `${baseW}px`; pic.style.height = `${baseH}px`;
    };
    const clamp = () => {
      const lx = Math.max(0, (baseW * s - window.innerWidth) / 2), ly = Math.max(0, (baseH * s - window.innerHeight) / 2);
      x = Math.min(lx, Math.max(-lx, x)); y = Math.min(ly, Math.max(-ly, y));
    };
    const render = (animate) => {
      clamp();
      box.classList.toggle('is-animating', !!animate && !reduceMotion.matches);
      box.style.setProperty('--lb-s', s); box.style.setProperty('--lb-x', `${x}px`); box.style.setProperty('--lb-y', `${y}px`);
      box.classList.toggle('is-zoomed', s > 1.001);
      btnOut.disabled = s <= MIN + 0.001; btnIn.disabled = s >= MAX - 0.001;
    };
    // zoom to `next`, keeping the point (px, py) — viewport coords — under the pointer
    const zoomTo = (next, px = window.innerWidth / 2, py = window.innerHeight / 2, animate = true) => {
      next = Math.min(MAX, Math.max(MIN, next));
      const cx = px - window.innerWidth / 2, cy = py - window.innerHeight / 2;
      x = cx - (cx - x) * (next / s); y = cy - (cy - y) * (next / s);
      s = next;
      if (s === MIN) { x = 0; y = 0; }
      render(animate);
    };

    const open = (trigger) => {
      clearTimeout(closeTimer);
      opener = trigger;
      const src = trigger.querySelector('img');
      pic.src = trigger.dataset.full || src.currentSrc || src.src; // highest-resolution, uncropped version when available
      pic.alt = src.alt;
      box.setAttribute('aria-label', `${T.viewer}: ${src.alt}`);
      s = 1; x = 0; y = 0;
      savedY = window.scrollY;
      const sbw = window.innerWidth - document.documentElement.clientWidth;
      window.__lenis?.stop(); // smooth scrolling pauses under the viewer
      document.documentElement.style.overflow = 'hidden';
      if (sbw) document.body.style.paddingRight = `${sbw}px`;
      box.hidden = false;
      const show = () => { fit(); render(false); box.classList.add('is-opening'); requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('is-open'))); setTimeout(() => box.classList.remove('is-opening'), 220); };
      if (pic.complete && pic.naturalWidth) show(); else pic.addEventListener('load', show, { once: true });
      btnClose.focus({ preventScroll: true });
    };
    const close = () => {
      if (box.hidden) return;
      box.classList.remove('is-open', 'is-opening');
      closeTimer = setTimeout(() => { box.hidden = true; }, reduceMotion.matches ? 0 : 200);
      document.documentElement.style.overflow = '';
      document.body.style.paddingRight = '';
      window.scrollTo({ top: savedY, behavior: 'instant' });
      window.__lenis?.start();
      opener?.focus({ preventScroll: true });
    };

    lbTriggers.forEach((t) => t.addEventListener('click', () => open(t)));
    btnClose.addEventListener('click', close);
    btnIn.addEventListener('click', () => zoomTo(s * STEP));
    btnOut.addEventListener('click', () => zoomTo(s / STEP));
    window.addEventListener('resize', debounce(() => { if (!box.hidden) { fit(); render(false); } }));

    box.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomTo(s * STEP); }
      else if (e.key === '-') { e.preventDefault(); zoomTo(s / STEP); }
      else if (s > 1 && e.key.startsWith('Arrow')) {
        e.preventDefault();
        const d = 60; x += e.key === 'ArrowLeft' ? d : e.key === 'ArrowRight' ? -d : 0; y += e.key === 'ArrowUp' ? d : e.key === 'ArrowDown' ? -d : 0;
        render(true);
      } else if (e.key === 'Tab') { // focus trap over the enabled controls
        const list = buttons.filter((b) => !b.disabled);
        const i = list.indexOf(document.activeElement);
        e.preventDefault();
        list[(i + (e.shiftKey ? -1 : 1) + list.length) % list.length].focus();
      }
    });

    stage.addEventListener('wheel', (e) => { e.preventDefault(); zoomTo(s * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY, false); }, { passive: false });
    let lastType = 'mouse';
    stage.addEventListener('pointerdown', (e) => { lastType = e.pointerType; }, true);
    // (pointer capture retargets dblclick to the stage, so hit-test the image)
    stage.addEventListener('dblclick', (e) => { if (lastType !== 'touch' && pic.contains(document.elementFromPoint(e.clientX, e.clientY))) zoomTo(s > 1 ? 1 : DBL, e.clientX, e.clientY); });

    // pointers: drag to pan, two fingers to pinch, tap outside to close, double-tap to toggle zoom
    const pts = new Map();
    let pinch = null, drag = null, moved = false, lastTap = 0;
    stage.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      stage.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = false;
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
        drag = null;
      } else if (pts.size === 1) {
        drag = { x: e.clientX, y: e.clientY, ox: x, oy: y };
      }
    });
    stage.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size === 2) {
        const [a, b] = [...pts.values()];
        moved = true;
        const want = pinch.s * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.d);
        zoomTo(want, pinch.mx, pinch.my, false);
      } else if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
        if (moved && s > 1) { box.classList.add('is-panning'); x = drag.ox + dx; y = drag.oy + dy; render(false); }
      }
    });
    const end = (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      box.classList.remove('is-panning');
      if (pts.size < 2) pinch = null;
      if (pts.size === 1) { const [p] = [...pts.values()]; drag = { x: p.x, y: p.y, ox: x, oy: y }; return; }
      drag = null;
      if (e.type === 'pointercancel' || moved) return;
      const onImage = e.target === pic || pic.contains(document.elementFromPoint(e.clientX, e.clientY));
      if (!onImage) { close(); return; }
      if (e.pointerType === 'touch') { // double-tap
        const now = Date.now();
        if (now - lastTap < 300) { zoomTo(s > 1 ? 1 : DBL, e.clientX, e.clientY); lastTap = 0; } else lastTap = now;
      }
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);

    // expose for tests
    box.lbState = () => ({ open: !box.hidden, s, x, y, baseW, baseH, src: pic.getAttribute('src') });
  }

  /* ------------------------------------------------------------------
     13. Services: the artwork follows the cursor (Figma 5032:8272)
     Figma's five states are one artwork plane under 1000px perspective:
     Rest, and four corners at ±5° on both axes, 1.03 scale and a small drift
     toward that corner. The cursor position is turned into a point between
     those states (a corner is reached in the middle of its quadrant) and the
     plane eases to it every frame. The panel around it never moves.
     Mouse only, from 768px, off under reduced motion.
     ------------------------------------------------------------------ */
  const TILT = { deg: 5, scale: 0.03, x: 3.6, y: 2.25, width: 552, enter: 90, leave: 120 }; // enter / leave: easing time constants (ms)
  const tiltOn = () => !reduceMotion.matches && finePointer.matches && window.innerWidth >= 768;
  document.querySelectorAll('.svc-card__media').forEach((panel) => {
    const art = panel.querySelector('img');
    const cur = { x: 0, y: 0, a: 0 }, to = { x: 0, y: 0, a: 0 }; // x, y: -1…1 between the corners; a: 0 at rest … 1 active
    let box = null, raf = 0, last = 0;
    const corner = (p) => Math.max(-1, Math.min(1, (p - 0.5) * 4));
    const frame = (now) => {
      const k = 1 - Math.exp(-Math.min(50, now - (last || now - 16)) / (to.a ? TILT.enter : TILT.leave));
      last = now;
      let moving = false;
      ['x', 'y', 'a'].forEach((q) => {
        const d = to[q] - cur[q];
        if (Math.abs(d) > 0.0015) { cur[q] += d * k; moving = true; } else cur[q] = to[q];
      });
      if (!moving && !to.a) { art.style.transform = ''; art.style.willChange = ''; raf = 0; last = 0; return; } // Rest = the plain layout
      const u = box ? box.w / TILT.width : 1;
      art.style.transform = `rotateX(${(cur.y * TILT.deg).toFixed(3)}deg) rotateY(${(cur.x * TILT.deg).toFixed(3)}deg) translate(${(cur.x * TILT.x * u).toFixed(2)}px, ${(cur.y * TILT.y * u).toFixed(2)}px) scale(${(1 + cur.a * TILT.scale).toFixed(4)})`;
      raf = moving ? requestAnimationFrame(frame) : 0;
      if (!raf) last = 0;
    };
    const run = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const leave = () => { if (!to.a) return; to.x = 0; to.y = 0; to.a = 0; run(); };
    panel.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || !tiltOn()) return;
      if (!to.a || !box) { // measured once per visit, in page coordinates, not on every move
        const r = panel.getBoundingClientRect();
        box = { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height };
        art.style.willChange = 'transform';
      }
      to.x = corner((e.pageX - box.x) / box.w);
      to.y = corner((e.pageY - box.y) / box.h);
      to.a = 1;
      run();
    });
    panel.addEventListener('pointerleave', leave);
    panel.addEventListener('pointercancel', leave);
    window.addEventListener('resize', () => { box = null; if (!tiltOn()) leave(); });
    reduceMotion.addEventListener?.('change', leave);
    panel.tiltState = () => ({ ...cur, running: !!raf }); // for tests
  });
})();
