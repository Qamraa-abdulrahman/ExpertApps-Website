// Generates the static Projects, product-detail, Contact and 404 pages.
// Run: node tools/build-pages.js   (re-run after editing the data below)
// All six product pages share one template (productPage) with separate data, images and links.
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');

/* ---------- helpers ---------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Image size straight from the file (webp / png), so every <img> gets width/height and no layout shift
function size(rel) {
  const b = fs.readFileSync(path.join(root, rel));
  if (b.toString('ascii', 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)];
  const fmt = b.toString('ascii', 12, 16);
  if (fmt === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (fmt === 'VP8L') { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
  if (fmt === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  throw new Error('unknown image ' + rel);
}
const img = (u, rel, alt, extra = '') => { const [w, h] = size(rel); return `<img src="${u(rel)}" alt="${esc(alt)}" width="${w}" height="${h}"${extra}>`; };

const PRODUCTS = ['bontech', 'histoapp', 'ebssar', 'oncomeet', 'auctionex', 'voxera'];
const NAV_PRODUCTS = [
  ['bontech', 'BonTech'], ['histoapp', 'Histo App'], ['ebssar', 'Ebssar'], ['oncomeet', 'OncoMeet'],
  ['auctionex', 'AuctionEx'], ['voxera', 'Voxera'],
];
const productHref = (key) => (key ? `${key}.html` : 'projects.html');

/* ---------- shared partials ---------- */
// Head script (all pages): "js" for no-JS fallbacks; "motion-pending" pre-hides the hero pieces motion.js
// animates in (skipped under reduced motion, and removed after 2.5s whatever happens, so nothing stays hidden)
const HEAD_JS = `<script>(function(d){d.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('motion-pending');setTimeout(function(){d.classList.remove('motion-pending')},2500)}})(document.documentElement)</script>`;
// Scripts (all pages, deferred, in order): motion libraries + motion layer, then the page behaviour
const SCRIPTS = ['assets/vendor/gsap.min.js', 'assets/vendor/ScrollTrigger.min.js', 'assets/vendor/lenis.min.js', 'motion.js', 'main.js'];
const scripts = (u) => SCRIPTS.map((f) => `  <script src="${u(f)}" defer></script>`).join('\n');
function head(u, { title, description, bodyClass, base }) {
  return `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">${base ? `\n  <base href="${base}">` : ''}
  <link rel="icon" href="${u('assets/hero/brand-symbol.svg')}" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alexandria:wght@400;500;600;700&family=DM+Sans:opsz,wght@9..40,500&family=IBM+Plex+Sans:wght@400;500;600;700&family=Inter:wght@400;600;700&display=swap">
  <link rel="stylesheet" href="${u('styles.css')}">
  <link rel="stylesheet" href="${u('motion.css')}">
  ${HEAD_JS}
</head>
<body class="${bodyClass}">
  <a class="skip-link" href="#main">Skip to content</a>
`;
}

function header(u, active) {
  const cur = (k) => (active === k ? ' is-active" aria-current="page' : '');
  const productActive = PRODUCTS.includes(active);
  const items = NAV_PRODUCTS.map(([k, label]) => `            <li><a href="${u(productHref(k))}"${k && k === active ? ' aria-current="page"' : ''}${k ? '' : ' data-todo="Tabseer product page"'}>${label}</a></li>`).join('\n');
  // Language switch: the same page in the Arabic version (ar/<page>.html); tools/build-ar.js flips it back on the Arabic side
  const page = active ? `${active}.html` : '404.html';
  const actions = `<a class="lang-toggle" href="${u(`ar/${page}`)}" lang="ar" hreflang="ar" aria-label="العربية">AR</a>
        <a class="btn btn--primary" href="${u('contact.html')}">Contact Us <img class="btn__icon" src="${u('assets/icons/arrow-right.svg')}" alt="" width="10" height="10"></a>`;
  return `
  <!-- ============================== Header (Figma: Top Navbar / Light) ============================== -->
  <header class="site-header site-header--light" data-header>
    <a class="site-header__logo" href="${u('index.html')}" aria-label="ExpertApps home">
      <img src="${u('assets/icons/logo-header-dark.png')}" alt="ExpertApps" width="149" height="44">
    </a>

    <nav class="site-nav" id="site-nav" aria-label="Primary" data-nav>
      <ul class="site-nav__list">
        <li><a class="nav-link" href="${u('index.html')}">Home</a></li>
        <li><a class="nav-link" href="${u('about.html')}">About</a></li>
        <li class="nav-dropdown" data-dropdown>
          <button class="nav-link nav-link--dropdown${productActive ? ' is-active' : ''}" type="button" aria-expanded="false" aria-controls="products-menu" data-dropdown-toggle>
            Our Product
            <img class="nav-link__chevron" src="${u('assets/icons/chevron-down-dark.svg')}" alt="" width="15" height="15">
          </button>
          <ul class="nav-dropdown__menu" id="products-menu" data-dropdown-menu>
${items}
          </ul>
        </li>
        <li><a class="nav-link" href="${u('services.html')}">Services</a></li>
        <li><a class="nav-link${cur('projects')}" href="${u('projects.html')}">Project</a></li>
        <li><a class="nav-link${cur('contact')}" href="${u('contact.html')}">Contact</a></li>
      </ul>
      <div class="site-nav__actions site-nav__actions--mobile">
        ${actions}
      </div>
    </nav>

    <div class="site-header__actions">
      ${actions}
    </div>

    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Open menu" data-menu-toggle>
      <span class="menu-toggle__bar"></span>
      <span class="menu-toggle__bar"></span>
      <span class="menu-toggle__bar"></span>
    </button>
  </header>
`;
}

function cta(u) {
  return `
    <!-- ============================== CTA (shared) ============================== -->
    <section class="section cta-section" aria-labelledby="cta-title" data-rise>
      <div class="container">
        <div class="cta">
          <div class="cta__lines" aria-hidden="true">
            <div class="cta__lines-box"><div class="cta__lines-inner"><img src="${u('assets/cta/lines.svg')}" alt=""></div></div>
          </div>
          <div class="cta__content">
            <div class="cta__text">
              <h2 class="cta__title" id="cta-title">Let’s Build Your Next Digital Solution</h2>
              <p class="cta__lead">From software engineering and AI to enterprise solutions, ExpertApps helps turn your business needs into reliable, scalable technology.</p>
            </div>
            <a class="btn btn--light" href="${u('contact.html')}">Contact Us</a>
          </div>
        </div>
      </div>
    </section>
`;
}

// Shared site footer — Figma "Footer Section" / Status=Dark (4993:5702). One source for every page:
// the generated pages call footer(), and the hand-written Home / About / Services get the same
// markup injected below (injectFooter), so all pages (and their Arabic twins) stay identical.
function siteFooter(u, active) {
  const cur = (k) => (active === k ? ' class="is-active" aria-current="page"' : '');
  const link = (k, label, href = `${k}.html`) => `              <li><a href="${u(href)}"${cur(k)}>${label}</a></li>`;
  const prods = [['auctionex', 'AuctionEx'], ['bontech', 'BonTech'], ['ebssar', 'Ebssar'], ['histoapp', 'Histo App'], ['oncomeet', 'OncoMeet'], ['voxera', 'Voxera']]
    .map(([k, l]) => link(k, l)).join('\n');
  const social = (href, name, i) => `            <li><a href="${href}" target="_blank" rel="noopener noreferrer" aria-label="ExpertApps on ${name} (opens in a new tab)"><img src="${u(`assets/footer/social-dark-${i}.svg`)}" alt="" width="28" height="28"></a></li>`;
  return `<!-- ============================== Footer (shared component, Figma Footer / Dark) ============================== -->
  <footer class="site-footer">
    <div class="site-footer__inner">
      <div class="site-footer__main">
        <div class="site-footer__brand">
          <img class="site-footer__logo" src="${u('assets/footer/logo-footer-dark.webp')}" alt="ExpertApps" width="184" height="69" loading="lazy">
          <p>Engineering advanced technology ecosystems, Artificial Intelligence infrastructures, and reliable custom software platforms for the Kingdom of Saudi Arabia.</p>
          <ul class="socials">
${social('https://sa.linkedin.com/company/expertappscom', 'LinkedIn', 1)}
${social('https://x.com/expertappscom', 'X', 2)}
${social('https://www.facebook.com/ExpertAppscom/', 'Facebook', 3)}
${social('https://www.instagram.com/expertapps', 'Instagram', 4)}
          </ul>
        </div>
        <div class="site-footer__cols">
          <nav class="footer-col" aria-label="Company">
            <h2 class="footer-col__title">Company</h2>
            <ul>
${link('about', 'About Us')}
${link('services', 'Services')}
${link('projects', 'Projects')}
${link('contact', 'Contact Us')}
            </ul>
          </nav>
          <nav class="footer-col" aria-label="Our Products">
            <h2 class="footer-col__title">Our Products</h2>
            <ul>
${prods}
            </ul>
          </nav>
          <div class="footer-col footer-col--wide">
            <h2 class="footer-col__title">Headquarters</h2>
            <address>
              <p>King Fahd Road, Olaya District, Riyadh, Kingdom of Saudi Arabia</p>
              <p><a href="mailto:info@expertapps.com.sa">info@expertapps.com.sa</a></p>
              <p><a href="tel:+966112307873">+966 11 230 7873</a></p>
            </address>
          </div>
        </div>
      </div>
      <hr class="site-footer__line">
      <p class="site-footer__copy">© 2026 ExpertApps. All rights reserved.</p>
    </div>
  </footer>`;
}

function footer(u, active) {
  return `
  ${siteFooter(u, active)}

${scripts(u)}
</body>
</html>
`;
}

// Client logos — same set and sizes as the Home / Services strip
const LOGOS = [
  ['iaf', 'IAF', 103, 74, '138.16%', '-19.08%'], ['amjad', 'Amjad Watan', 103, 77], ['tabseer', 'Tabseer', 152, 51],
  ['unido', 'UNIDO', 81, 64], ['osa', 'SDAIA', 99, 74], ['client-4', 'Ministry of Health', 94, 88],
  ['alharamain', 'Alharamain', 99, 74], ['aci', 'Global ACI', 103, 79, '130.38%', '-15.19%'],
  ['gcc', 'GCC Accreditation Center', 103, 91, '113.19%', '-6.59%'], ['logo-img', 'Client logo', 116, 42],
  ['image-123', 'Client logo', 150, 36], ['oncomeet', 'OncoMeet', 160, 31], ['ebssar', 'Ebssar', 150, 33],
  ['image-1', 'Client logo', 105, 42], ['eiacl', 'EIACL', 103, 77], ['image-141', 'Client logo', 77, 66],
  ['image-142', 'Client logo', 120, 57], ['image-146', 'Client logo', 130, 87], ['image-147', 'Client logo', 100, 100],
];
const logoTrack = (u, indent) => LOGOS.map(([f, alt, w, h, ih, it]) =>
  `${indent}<li class="logo${ih ? ' logo--crop' : ''}" style="--w:${w}px;--h:${h}px${ih ? `;--ih:${ih};--it:${it}` : ''}"><img src="${u(`assets/clients/${f}.png`)}" alt="${alt}"></li>`).join('\n');

// Hero device shot: shown at its natural size inside a 407px-tall clip (Figma "Frame 2147241197"), scaled down on narrow screens
// Figma display widths (the exports are higher resolution)
const HERO_W = { bontech: 789, histoapp: 789, ebssar: 789, oncomeet: 789, auctionex: 789, voxera: 789 };
const heroClip = (rel, key) => { const [w, h] = size(rel), dw = HERO_W[key]; return `--w:${dw};--h:${Math.min(Math.round(dw * h / w), 407)}`; };
// Project image that opens in the shared lightbox (main.js); the button is the click / keyboard target.
// data-full = the uncropped, full-resolution export (assets/products/<p>/full/)
const zoomable = (html, alt, full) => `<button class="lb-trigger" type="button" aria-haspopup="dialog" aria-label="Enlarge image: ${esc(alt)}" data-lightbox data-full="${full}">${html}</button>`;
// Optional store badges under the hero button (Figma Hero property "show App Store and Google Play"); only for products with `stores`
const storeBadges = (u, stores) => !stores ? '' : `
        <div class="pd-hero__stores">
${stores.map(([k, alt, url]) => `          <a class="store-badge" href="${esc(url)}" target="_blank" rel="noopener"><img src="${u(`assets/products/shared/store-${k}.svg`)}" alt="${esc(alt)}" width="120" height="40"><span class="visually-hidden"> (opens in a new tab)</span></a>`).join('\n')}
        </div>`;
const arrowIcon = (u) => `<img class="btn__icon" src="${u('assets/icons/arrow-right.svg')}" alt="" width="10" height="10">`;

/* ======================================================================
   Product data (Figma frames 30:1478 BonTech, 30:1747 HistoApp, 30:2758 Ebssar,
   30:2019 OncoMeet, 30:2225 AuctionEx, 212:12256 Voxera)
   ====================================================================== */
const CARD = {
  oncomeet: { title: 'OncoMeet', text: 'Oncology Collaboration Platform' },
  histoapp: { title: 'HistoApp', text: 'Digital Pathology Platform' },
  ebssar: { title: 'Ebssar', text: 'A customizable e-learning platform for education and professional training.' },
  bontech: { title: 'BonTech', text: 'Restaurant operations, connected' },
};

const DATA = {
  bontech: {
    name: 'BonTech',
    title: 'Restaurant operations, connected',
    lead: 'BonTech is a connected restaurant management platform that brings ordering, kitchen workflows, inventory, loyalty, and integrations into one system.',
    button: ['Visit BonTech', 'https://bontech.sa/en'],
    overviewTitle: 'A unified platform for restaurant operations',
    overview: 'BonTech is a cloud restaurant management platform built in Saudi Arabia for restaurant operators, managers, and teams. It brings POS, kitchen display, inventory, loyalty, and reporting into one connected system that is ready for ZATCA e-invoicing. Restaurants can run one location or many, with a Saudi support team behind them.',
    info: { owner: 'ExpertApps', platforms: 'Web Platform · Mobile App', sector: 'Restaurants & Hospitality', services: 'Custom Software Engineering · Artificial Intelligence Solutions · Enterprise Systems Integration', deliverables: 'Restaurant POS, kitchen display, QR ordering, guest app, management dashboard' },
    challengeTitle: 'Restaurants face high costs and operational chaos due to poorly integrated POS systems',
    challenge: 'Ordering, kitchen workflows, inventory, loyalty, and delivery apps usually run on separate tools that don’t talk to each other. Teams re-enter the same data by hand, service slows down, and managers lack a clear view across shifts and branches.',
    deliveredTitle: 'One platform for the whole restaurant',
    delivered: [
      ['Connected ordering and POS', 'Take orders from the POS or QR codes, split bills, and accept cash, card, and online payments, even when the connection drops.'],
      ['Kitchen operations and KDS', 'Send orders to kitchen screens and follow each one from checkout to ready.'],
      ['Inventory, loyalty, and reports', 'Track stock and waste, run loyalty offers, and follow sales, cashier, and attendance reports across branches.'],
      ['Integrations', 'Connect delivery platforms, payment processors, and accounting tools through an open API.'],
      ['BonTech AI', 'Support ordering, surface insights, and suggest upsells.'],
    ],
    highlightsTitle: 'A POS system that streamlines operations and delivers real-time insights for multi-location growth',
    gallery: 4,
    more: ['oncomeet', 'histoapp', 'ebssar'],
  },
  histoapp: {
    name: 'HistoApp',
    title: 'Digital pathology workflows, connected',
    lead: 'HistoApp is a digital pathology platform that connects slide digitization, case management, collaboration, reporting, AI-assisted analysis, and system integrations in one workflow.',
    button: ['Visit Histo App', 'https://histo-app.com/'],
    overviewTitle: 'A connected platform for modern pathology workflows',
    overview: 'HistoApp brings the pathology workflow into one digital environment — from case registration and slide tracking to digitization, review, collaboration, reporting, AI applications, and digital archiving.',
    info: { owner: 'ExpertApps', platforms: 'Web Platform', sector: 'Healthcare · Digital Pathology', services: 'Healthcare Technology Solutions · Custom Software Engineering · Artificial Intelligence Solutions · Enterprise Systems Integration', deliverables: 'Digital Pathology Platform, Slide Workflow Management, Digital Viewer, Structured Reporting, AI Integration, Digital Archive' },
    challengeTitle: 'Pathology workflows are often spread across multiple systems and tools',
    challenge: 'Case registration, specimen tracking, slide preparation, scanning, review, reporting, and archiving can happen across separate systems. HistoApp connects these stages into one continuous digital workflow.',
    deliveredTitle: 'One platform across the pathology workflow',
    delivered: [
      ['Register & Identify', 'Register cases and specimens and connect them with QR and barcode identification.'],
      ['Track & Digitize', 'Track specimens and slides through preparation and connect digitized slides with their cases.'],
      ['Review & Collaborate', 'Review whole-slide images digitally, annotate findings, and collaborate through telepathology and second opinions.'],
      ['Report & Integrate', 'Create structured reports and connect the workflow with LIS, HIS, scanners, printers, and other laboratory systems.'],
      ['AI & Archive', 'Support AI applications within the pathology workflow and securely archive digital cases and slides for future retrieval.'],
    ],
    highlightsTitle: 'HistoApp automates the full pathology lifecycle from sample reception to final reporting on one unified telepathology platform',
    gallery: 5,
    more: ['oncomeet', 'ebssar', 'bontech'],
  },
  ebssar: {
    name: 'Ebssar',
    title: 'Pathology education, made interactive',
    lead: 'An educational platform designed to bring real pathology cases, digital slides, and interactive learning into one connected experience.',
    button: ['Visit Ebssar', 'https://ebssar.com/home'],
    overviewTitle: 'A digital learning environment built for pathology education',
    overview: 'Ebssar helps educators and institutions deliver pathology training through interactive courses, real digital slides, assessments, and practical learning experiences.',
    info: { owner: 'ExpertApps', platforms: 'Web Platform', sector: 'Healthcare · Education', services: 'Healthcare Technology Solutions · Custom Software Engineering', deliverables: 'Pathology Education Platform, Virtual Microscopy, Course & Assessment Management, Digital Slide Learning' },
    challengeTitle: 'Pathology education needs access to more real cases',
    challenge: 'Traditional pathology training often depends on a limited number of physical slides and real patient cases, reducing students’ exposure to different pathological conditions.',
    deliveredTitle: 'A more practical way to learn pathology',
    delivered: [
      ['Digital Pathology Learning', 'Access and explore real pathology slides in an interactive digital environment.'],
      ['Interactive Courses & Assessment', 'Combine pathology slides with educational content, quizzes, assessments, and learning materials.'],
      ['Learning Management Experience', 'Give educators the tools to create courses while helping learners follow their learning and progress.'],
    ],
    highlightsTitle: 'A specialized medical education platform that empowers the pathology community through structured learning, interactive case discussions, and slide management',
    gallery: 7,
    accreditation: {
      title: 'Accredited for digital learning',
      text: 'Ebssar is accredited by the National eLearning Center (NeLC) in Saudi Arabia as an Educational Platform Provider under the Short Training Programs classification.',
      alt: 'Ebssar accreditation certificate from the National eLearning Center (NeLC)',
    },
    more: ['oncomeet', 'histoapp', 'bontech'],
  },
  oncomeet: {
    name: 'OncoMeet',
    title: 'Oncology teams, connected around every case',
    lead: 'A collaborative oncology platform that brings multidisciplinary teams, patient cases, and clinical discussions together in one connected environment.',
    button: ['Visit OncoMeet', 'https://oncomeet.com/'],
    overviewTitle: 'A collaborative platform built for multidisciplinary oncology care',
    overview: 'OncoMeet helps oncology teams organize patient cases, collaborate across specialties, and manage multidisciplinary tumor board discussions within one digital environment.',
    info: { owner: 'ExpertApps', platforms: 'Web Platform', sector: 'Healthcare · Oncology', services: 'Healthcare Technology Solutions · Custom Software Engineering', deliverables: 'Oncology Collaboration Platform, Tumor Board Management, Telemedicine, Clinical Decision Support' },
    challengeTitle: 'Traditional tumor boards face fragmented patient data, manual workflows, and communication delays',
    challenge: 'Oncology decisions often involve multiple specialists, patient information, clinical discussions, and treatment planning across different teams and locations.',
    deliveredTitle: 'One place for multidisciplinary oncology collaboration',
    delivered: [
      ['Patient Case Collaboration', 'Bring patient cases and clinical information together for multidisciplinary review.'],
      ['Tumor Board Management', 'Organize and manage multidisciplinary tumor board discussions in one environment.'],
      ['Remote Clinical Collaboration', 'Enable oncology teams to collaborate and participate remotely across locations.'],
    ],
    highlightsTitle: 'A digital tumor board platform that unifies multidisciplinary oncology workflows, case presentation, and collaborative decision-making',
    gallery: 7,
    more: ['histoapp', 'ebssar', 'oncomeet'], // Figma lists OncoMeet itself here — flagged for review
  },
  auctionex: {
    name: 'AuctionEx',
    title: 'Digital auctions, managed from end to end',
    lead: 'A digital auction ecosystem that connects auction management, real-time bidding, and bidder experiences across web and mobile.',
    button: ['Visit AuctionEx', 'https://auction-ex.com/'],
    overviewTitle: 'A complete digital environment for managing auctions',
    overview: 'AuctionEx brings auction setup, bidder management, live bidding, monitoring, and reporting into one connected digital experience for administrators and participants.',
    info: { owner: 'AuctionEx', platforms: 'Web Platform · Mobile App', sector: 'Commerce · Auctions', services: 'UI/UX Design · Digital Product Design', deliverables: 'Admin Platform · Bidder Mobile App · Marketing Website' },
    challengeTitle: 'Digital auctions require multiple experiences to work as one',
    challenge: 'Managing auctions involves administrators, bidders, auction items, live activity, and transactions — all of which need to stay connected throughout the auction process.',
    deliveredTitle: 'One connected experience for auctions and bidding',
    delivered: [
      ['Auction Management', 'Create and manage auctions, participants, items, and bidding activity from one administrative platform.'],
      ['Digital Bidding Experience', 'Enable bidders to participate through a dedicated mobile experience with live and queue-based bidding.'],
      ['Monitoring & Reporting', 'Give administrators visibility into auction activity through dashboards and reporting tools.'],
    ],
    highlightsTitle: 'Built around the complete auction journey',
    gallery: 6,
    more: ['oncomeet', 'histoapp', 'ebssar'],
  },
  voxera: {
    name: 'Voxera',
    title: 'Customer conversations, connected',
    lead: 'An Arabic-first cloud contact center for managing customer conversations, calls, campaigns, and service operations.',
    button: ['Visit Website', 'https://voxera.mosandah.com.sa/'],
    stores: [
      ['google-play', 'Get it on Google Play', 'https://play.google.com/store/apps/details?id=sa.com.mosandah.voxera'],
      ['app-store', 'Download on the App Store', 'https://apps.apple.com/app/id6839089752'],
    ],
    overviewTitle: 'Built for modern customer service operations',
    overview: 'Voxera gives service teams and supervisors the tools to manage conversations, customers, calls, tickets, campaigns, and performance across web and mobile.',
    info: { owner: 'ExpertApps', platforms: 'Web Platform · Mobile App', sector: 'Customer Service · Contact Center', services: 'Custom Software Engineering · Artificial Intelligence Solutions · Enterprise Systems Integration', deliverables: 'Cloud Contact Center · Unified Inbox · Call Management · WhatsApp Campaigns · AI Assistant · Reporting & Monitoring' },
    challengeTitle: 'Customer interactions are often scattered across channels and tools',
    challenge: 'Managing multiple communication channels separately makes it harder for teams to maintain context, coordinate responses, and monitor service performance.',
    deliveredTitle: 'A complete contact center experience',
    delivered: [
      ['Connect Conversations', 'Bring WhatsApp, Messenger, and Instagram conversations into one unified inbox.'],
      ['Manage Calls', 'Connect phone operations with call history, recordings, and cloud PBX integration.'],
      ['Support & Collaborate', 'Assign conversations, add internal notes, manage customers, and track support tickets.'],
      ['Engage Customers', 'Create and manage WhatsApp campaigns using approved templates and customer audiences.'],
      ['Monitor & Improve', 'Track live calls, queues, team performance, reports, and customer-service operations.'],
      ['Assist with AI', 'Use AI to answer customers from the company knowledge base and review campaign content before sending.'],
    ],
    highlightsTitle: 'Explore the Voxera experience across web and mobile',
    gallery: 8,
    more: ['oncomeet', 'histoapp', 'ebssar'],
  },
};

/* ---------- product template ---------- */
function productPage(key) {
  const d = DATA[key], u = (p) => p, dir = `assets/products/${key}`;
  const infoRows = [['Owner', d.info.owner], ['Platforms', d.info.platforms], ['Sector', d.info.sector], ['Services', d.info.services, true], ['Deliverables', d.info.deliverables]]
    .map(([k, v, brand]) => `            <div class="info-card__row"><dt>${k}</dt><dd${brand ? ' class="info-card__brand"' : ''}>${esc(v)}</dd></div>`).join('\n');
  const steps = d.delivered.map(([t, x], i) => `            <li class="steps__item" data-rise>
              <span class="steps__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
              <div class="steps__text"><h3 class="steps__title">${esc(t)}</h3><p class="steps__desc">${esc(x)}</p></div>
            </li>`).join('\n');
  const shots = Array.from({ length: d.gallery }, (_, i) =>
    `          <li class="gallery__item">${zoomable(img(u, `${dir}/gallery-${i + 1}.webp`, `${d.name} screen ${i + 1} of ${d.gallery}`, ' loading="lazy" decoding="async"'), `${d.name} screen ${i + 1} of ${d.gallery}`, `${dir}/full/gallery-${i + 1}.webp`)}</li>`).join('\n');
  const more = d.more.map((m) => `          <li class="more-card" data-rise>
            <a class="more-card__link" href="${m}.html">
              <span class="more-card__media">${img(u, `assets/products/cards/${m}.webp`, '', ' loading="lazy" decoding="async"')}</span>
              <span class="more-card__body">
                <span class="more-card__badge">Owned Product</span>
                <span class="more-card__title">${CARD[m].title}</span>
                <span class="more-card__text">${esc(CARD[m].text)}</span>
              </span>
            </a>
          </li>`).join('\n');
  const acc = d.accreditation ? `
    <!-- ============================== Accreditation (Ebssar only) ============================== -->
    <section class="section pd-accreditation" aria-labelledby="acc-title">
      <div class="pd-accreditation__inner">
        <div class="pd-accreditation__text" data-rise>
          <p class="eyebrow">Accreditation</p>
          <h2 class="pd-h3" id="acc-title">${esc(d.accreditation.title)}</h2>
          <p class="pd-accreditation__body">${esc(d.accreditation.text)}</p>
        </div>
        <div class="pd-accreditation__media" data-rise>${zoomable(img(u, `${dir}/accreditation.webp`, d.accreditation.alt, ' loading="lazy" decoding="async"'), d.accreditation.alt, `${dir}/full/accreditation.webp`)}</div>
      </div>
    </section>
` : '';

  return head(u, { title: `${d.name} — ${d.title.replace(/\.$/, '')} | ExpertApps`, description: d.lead, bodyClass: `page-product page-product--${key} alt-sections` })
    + header(u, key) + `
  <main id="main">
    <!-- ============================== Hero ============================== -->
    <section class="pd-hero${d.stores ? ' pd-hero--stores' : ''}" aria-labelledby="pd-title">
      <div class="pd-hero__text">
        ${img(u, `${dir}/logo.webp`, `${d.name} logo`, ' class="pd-hero__logo"')}
        <div class="pd-hero__heads">
          <h1 class="pd-hero__title" id="pd-title">${esc(d.title)}</h1>
          <p class="pd-hero__lead">${esc(d.lead)}</p>
        </div>
        <a class="btn pd-hero__btn" href="${esc(d.button[1])}" target="_blank" rel="noopener">${esc(d.button[0])}<img src="assets/products/shared/arrow-up-right.svg" alt="" width="12" height="12"><span class="visually-hidden"> (opens in a new tab)</span></a>${storeBadges(u, d.stores)}
      </div>
      <div class="pd-hero__media" style="${heroClip(`${dir}/hero.webp`, key)}">${zoomable(img(u, `${dir}/hero.webp`, `${d.name} on desktop and mobile screens`, ' fetchpriority="high"'), `${d.name} on desktop and mobile screens`, `${dir}/full/hero.webp`)}</div>
    </section>

    <!-- ============================== Project Overview ============================== -->
    <section class="section pd-overview" aria-labelledby="overview-title">
      <div class="pd-overview__band">
        <div class="pd-overview__text" data-rise>
          <p class="eyebrow">Project Overview</p>
          <h2 class="pd-h3" id="overview-title">${esc(d.overviewTitle)}</h2>
          <p class="pd-body-l">${esc(d.overview)}</p>
        </div>
        <dl class="info-card" aria-label="Project quick info" data-rise>
${infoRows}
        </dl>
      </div>
    </section>

    <!-- ============================== The Challenge ============================== -->
    <section class="section pd-challenge" aria-labelledby="challenge-title">
      <div class="pd-challenge__inner" data-rise>
        <p class="eyebrow">The Challenge</p>
        <h2 class="pd-h3" id="challenge-title">${esc(d.challengeTitle)}</h2>
        <p class="pd-body-l">${esc(d.challenge)}</p>
      </div>
    </section>

    <!-- ============================== What We Delivered ============================== -->
    <section class="section pd-delivered" aria-labelledby="delivered-title">
      <div class="pd-delivered__inner">
        <div class="pd-delivered__head" data-rise>
          <p class="eyebrow">What We Delivered</p>
          <h2 class="pd-h3" id="delivered-title">${esc(d.deliveredTitle)}</h2>
        </div>
        <ol class="steps">
${steps}
        </ol>
      </div>
    </section>

    <!-- ============================== Project Highlights ============================== -->
    <section class="section pd-highlights" aria-labelledby="highlights-title" data-gallery>
      <div class="pd-highlights__head">
        <div data-rise>
          <p class="eyebrow">Project Highlights</p>
          <h2 class="pd-h4" id="highlights-title">${esc(d.highlightsTitle)}</h2>
        </div>
        <div class="gallery__nav" data-rise>
          <button class="gallery__btn gallery__btn--prev" type="button" aria-label="Previous image" aria-controls="gallery-${key}" data-gallery-prev>
            <img class="gallery__on" src="assets/products/shared/arrow-next.svg" alt="" width="48" height="48"><img class="gallery__off" src="assets/products/shared/arrow-prev-outline.svg" alt="" width="48" height="48">
          </button>
          <button class="gallery__btn gallery__btn--next" type="button" aria-label="Next image" aria-controls="gallery-${key}" data-gallery-next>
            <img class="gallery__on" src="assets/products/shared/arrow-next.svg" alt="" width="48" height="48"><img class="gallery__off" src="assets/products/shared/arrow-prev-outline.svg" alt="" width="48" height="48">
          </button>
        </div>
      </div>
      <div class="gallery__viewport" id="gallery-${key}" role="region" aria-roledescription="carousel" aria-label="${d.name} screens" tabindex="0" data-gallery-track data-rise>
        <ul class="gallery__track">
${shots}
        </ul>
      </div>
    </section>
${acc}
    <!-- ============================== More from ExpertApps ============================== -->
    <section class="section pd-more" aria-labelledby="more-title">
      <div class="pd-more__inner">
        <div class="pd-more__head" data-rise>
          <p class="eyebrow">More Projects</p>
          <h2 class="pd-h3" id="more-title">More from ExpertApps</h2>
        </div>
        <ul class="more-grid">
${more}
        </ul>
      </div>
    </section>
` + cta(u) + `  </main>
` + footer(u, key);
}

/* ======================================================================
   Projects (Figma 105:13852 Products tab · 105:13749 Client Projects tab)
   ====================================================================== */
const PROJECT_PRODUCTS = [
  ['histoapp', 'HistoApp', 'Connecting every stage of the digital pathology workflow in one platform'],
  ['oncomeet', 'OncoMeet', 'Bringing oncology teams together around connected patient cases and clinical collaboration'],
  ['ebssar', 'Ebssar', 'Transforming pathology education through an interactive digital learning experience'],
  ['auctionex', 'AuctionEx', 'Digitizing auctions and asset exchange through a connected enterprise platform'],
  ['voxera', 'Voxera', 'Unifying customer conversations in one connected platform'],
  ['bontech', 'BonTech', 'Running restaurant operations from orders and kitchen workflows to inventory and loyalty'],
];
const PROJECT_CLIENTS = [
  ['iaf-pms', 'Project Management System', 'Connecting accreditation and project management in one integrated platform for seamless tracking and collaboration'],
  ['watheeq', 'Watheeq Company', 'Turning complex conformity assessment processes into structured digital workflows'],
  ['sdaia-osa', 'SDAIA — OSA Platform', 'Building a connected digital platform for managing OSA operations and workflows'],
  ['haram-led', 'Guidance LED Screens', 'Delivering digital guidance displays for clear and effective visitor communication'],
  ['tabseer-security', 'Security & IT Infrastructure', 'Building a connected technology environment across security, network and surveillance systems'],
  ['unido-app', 'App & Interactive Website', 'Connecting accreditation bodies with qualified assessors through web and mobile experiences'],
  ['egac-accreditation', 'Accreditation Process System', 'Automating accreditation workflows from applications and review to management and follow-up'],
  ['pajill-call-center', 'Unified Call Center', 'Centralizing customer communications through one unified call center solution'],
  ['arac', 'Arab Accreditation Cooperation', 'Streamlining accreditation workflows through a centralized digital platform that simplifies coordination, tracking, and daily operations'],
  ['global-aci', 'Global Accreditation', 'Connecting accreditation bodies worldwide through digital collaboration, streamlined processes, and efficient information sharing'],
  ['raed-launch', 'Ra’ed Digital Launch', 'Creating an interactive digital experience for the launch of Ra’ed'],
  ['elegancia-call-center', 'Elegancia Qatar — Call Center', 'Connecting business communications with integrated call center and IP telephony'],
  ['meeting-room', 'Meeting Room Technology', 'Creating connected meeting spaces with integrated collaboration technology'],
];
// No artwork yet: Neutral/50 panel instead of an image (Figma "Project_empty/img" 5041:7738)
const NO_IMAGE = new Set(['elegancia-call-center', 'meeting-room']);

function projectsPage() {
  const u = (p) => p;
  const card = ([k, t, x], link) => `          <li class="proj-card" data-rise>
            ${NO_IMAGE.has(k) ? '<div class="proj-card__media proj-card__media--empty"></div>' : `<div class="proj-card__media">${img(u, `assets/projects/${k}.webp`, '', ' loading="lazy" decoding="async"')}</div>`}
            <div class="proj-card__body">
              <h3 class="proj-card__title">${esc(t)}</h3>
              <p class="proj-card__text">${esc(x)}</p>${link ? `
              <a class="proj-card__more" href="${k}.html">Learn More<span class="visually-hidden"> about ${esc(t)}</span><img src="assets/products/shared/arrow-up-right.svg" alt="" width="12" height="12"></a>` : ''}
            </div>
          </li>`;
  return head(u, { title: 'Projects — Projects Built for Real-World Challenges | ExpertApps', description: 'Explore selected projects that show how ExpertApps turns complex business needs into practical digital solutions across different sectors.', bodyClass: 'page-projects' })
    + header(u, 'projects') + `
  <main id="main">
    <!-- ============================== Hero + Trusted Partner strip ============================== -->
    <section class="pj-hero" aria-labelledby="pj-title">
      <div class="pj-hero__content">
        <p class="eyebrow">Saudi Technology Partner Since 2008</p>
        <h1 class="pj-hero__title" id="pj-title">Projects Built for Real-World Challenges</h1>
        <p class="pj-hero__lead">Explore selected projects that show how ExpertApps turns complex business needs into practical digital solutions across different sectors.</p>
      </div>
      <div class="pj-hero__arcs" aria-hidden="true"><span></span><span></span></div>
      <div class="pj-partners clients">
        <h2 class="pj-partners__title">Trusted Partner</h2>
        <div class="clients__viewport pj-partners__viewport">
          <ul class="clients__track" data-marquee>
${logoTrack(u, '            ')}
          </ul>
        </div>
      </div>
    </section>

    <!-- ============================== Tabs + grids ============================== -->
    <section class="section pj-work" aria-label="Projects" data-tabs>
      <div class="pj-work__inner">
        <div class="tabs" role="tablist" aria-label="Project type" data-tablist>
          <span class="tabs__indicator" aria-hidden="true" data-tab-indicator></span>
          <button class="tabs__tab" type="button" role="tab" id="tab-products" aria-selected="true" aria-controls="panel-products" data-tab="products">Products</button>
          <button class="tabs__tab" type="button" role="tab" id="tab-clients" aria-selected="false" aria-controls="panel-clients" tabindex="-1" data-tab="clients">Client Projects</button>
        </div>
        <div class="tabs__panels" data-tab-panels>
          <div class="tabs__panel is-active" id="panel-products" role="tabpanel" aria-labelledby="tab-products" data-tabpanel="products">
            <h2 class="tabs__nojs-title">Products</h2>
            <ul class="proj-grid">
${PROJECT_PRODUCTS.map((p) => card(p, true)).join('\n')}
            </ul>
          </div>
          <div class="tabs__panel" id="panel-clients" role="tabpanel" aria-labelledby="tab-clients" data-tabpanel="clients">
            <h2 class="tabs__nojs-title">Client Projects</h2>
            <ul class="proj-grid proj-grid--clients">
${PROJECT_CLIENTS.map((p) => card(p, false)).join('\n')}
            </ul>
          </div>
        </div>
      </div>
    </section>
` + cta(u) + `  </main>
` + footer(u, 'projects');
}

/* ======================================================================
   Contact (Figma 338:14869, field states 494:5682)
   ====================================================================== */
// Del Mar Center pin on Google Maps (verified 2026-12-10: opens "دلمار سنتر", 3571 Imam Saud Ibn Abdulaziz Rd, Riyadh)
const MAP_URL = 'https://www.google.com/maps/place/%D8%AF%D9%84%D9%85%D8%A7%D8%B1+%D8%B3%D9%86%D8%AA%D8%B1/@24.7515477,46.6735553,17z/data=!3m1!4b1!4m6!3m5!1s0x3e2efd97a46bb007:0xaa31406a71ab270c!8m2!3d24.7515477!4d46.6735553!16s%2Fg%2F11rclf210b';
const NEW_TAB = '<span class="visually-hidden"> (opens Google Maps in a new tab)</span>';

function contactPage() {
  const u = (p) => p;
  const REQ = 'Please complete this required field.';
  const label = (id, text, req) => `<div class="field__label-row"><label class="field__label" for="${id}">${text}${req ? '<span class="field__req" aria-hidden="true">*</span><span class="visually-hidden"> (required)</span>' : ''}</label></div>`;
  const err = (id) => `<p class="field__error" id="${id}-error" hidden></p>`;
  const reasons = ['General Inquiry', 'Feedback / Suggestions', 'Technical Support', 'Sales & Pricing', 'Business Partnership'];
  const info = [
    ['phone', 'Phone', '<a href="tel:+966112307873">+966 11 230 7873</a>'],
    ['email', 'E-mail', '<a href="mailto:info@expertapps.com.sa">info@expertapps.com.sa</a>'],
    ['address', 'Address', `<a href="${MAP_URL}" target="_blank" rel="noopener">Office No. (26), First Floor, Delmar Center Building${NEW_TAB}</a>`],
    ['time', 'Open Hours', 'Sunday – Thursday 8:00 AM – 6:00 PM'],
  ].map(([i, l, v]) => `            <li class="contact-info__row" data-rise>
              <span class="contact-info__icon"><img src="assets/contact/${i}.svg" alt="" width="24" height="24"></span>
              <span class="contact-info__text"><span class="contact-info__label">${l}</span><span class="contact-info__value">${v}</span></span>
            </li>`).join('\n');

  return head(u, { title: 'Contact — Get in Touch | ExpertApps', description: 'Contact ExpertApps with questions, feedback or support requests. We respond within 24 hours.', bodyClass: 'page-contact' })
    + header(u, 'contact') + `
  <main id="main">
    <!-- ============================== Get in Touch + form ============================== -->
    <section class="section ct-touch" aria-labelledby="ct-title">
      <header class="ct-touch__head">
        <p class="eyebrow">Our Contact</p>
        <h1 class="ct-h2" id="ct-title">Get in Touch</h1>
        <p class="ct-touch__lead">Please feel free to contact us if you have questions, concerns and/or feedback or if you need any support.<br>We will respond within 24 hours.</p>
      </header>

      <form class="ct-form" action="#" method="post" novalidate data-contact-form data-rise>
        <div class="ct-form__fields">
          <div class="field" data-field>
            ${label('ct-name', 'Name', true)}
            <div class="field__wrap"><input class="field__box" id="ct-name" name="name" type="text" autocomplete="name" placeholder="Ahmed" required data-required="${REQ}" aria-describedby="ct-name-error"></div>
            ${err('ct-name')}
          </div>
          <div class="field" data-field>
            ${label('ct-email', 'Email', false)}
            <div class="field__wrap"><input class="field__box" id="ct-email" name="email" type="email" autocomplete="email" inputmode="email" placeholder="Ahmed@gmail.com" data-email="Email must be formatted correctly." aria-describedby="ct-email-error"></div>
            ${err('ct-email')}
          </div>
          <div class="field field--select" data-field data-select>
            ${label('ct-reason', 'Reason for Inquiry', true)}
            <div class="field__wrap">
              <select class="field__box field__native" id="ct-reason" name="reason" required data-required="${REQ}" aria-describedby="ct-reason-error">
                <option value="">Select reason</option>
${reasons.map((r) => `                <option>${esc(r)}</option>`).join('\n')}
              </select>
              <button class="field__box select__button" type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="ct-reason-list" aria-labelledby="ct-reason-label ct-reason-value" hidden data-select-button>
                <span class="visually-hidden" id="ct-reason-label">Reason for Inquiry (required)</span>
                <span class="select__value is-placeholder" id="ct-reason-value" data-select-value>Select reason</span>
                <img class="select__chevron" src="assets/contact/chevron-down.svg" alt="" width="22" height="22">
              </button>
              <ul class="select__list" id="ct-reason-list" role="listbox" aria-label="Reason for Inquiry" tabindex="-1" hidden data-select-list>
${reasons.map((r, i) => `                <li class="select__option" role="option" id="ct-reason-opt-${i}" aria-selected="false" data-value="${esc(r)}">${esc(r)}</li>`).join('\n')}
              </ul>
            </div>
            ${err('ct-reason')}
          </div>
          <div class="field" data-field>
            ${label('ct-phone', 'Phone number', true)}
            <div class="field__wrap"><input class="field__box" id="ct-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="05XXXXXXXX" required data-required="${REQ}" aria-describedby="ct-phone-error"></div>
            ${err('ct-phone')}
          </div>
          <div class="field" data-field>
            ${label('ct-message', 'Message', false)}
            <div class="field__wrap"><textarea class="field__box field__box--area" id="ct-message" name="message" rows="4" placeholder="Write your message here..."></textarea></div>
          </div>
        </div>
        <button class="btn btn--primary ct-form__send" type="submit">Send</button>
        <p class="ct-form__status" role="status" aria-live="polite" data-form-status></p>
      </form>
    </section>

    <!-- ============================== Contact & Location ============================== -->
    <section class="section ct-location" aria-labelledby="loc-title">
      <h2 class="ct-h2 ct-location__title" id="loc-title" data-rise>Contact &amp; Location</h2>
      <div class="ct-location__body">
        <ul class="contact-info">
${info}
        </ul>
        <a class="ct-location__map" href="${MAP_URL}" target="_blank" rel="noopener" data-rise>${img(u, 'assets/contact/map.png', 'Map showing the ExpertApps office at Delmar Center Building', ' loading="lazy" decoding="async"')}${NEW_TAB}</a>
      </div>
    </section>

    <!-- ============================== Clients ============================== -->
    <section class="section clients" aria-labelledby="clients-title">
      <h2 class="clients__title" id="clients-title">Trusted by Industry Leaders Worldwide</h2>
      <div class="clients__viewport">
        <ul class="clients__track" data-marquee>
${logoTrack(u, '          ')}
        </ul>
      </div>
    </section>
  </main>
` + footer(u, 'contact');
}

/* ======================================================================
   404 (Figma 93:8473) — served for any unknown path, so every URL is root-absolute
   ====================================================================== */
function notFoundPage() {
  const u = (p) => '/' + p;
  return head(u, { title: 'Page not found | ExpertApps', description: 'The page you’re looking for isn’t available.', bodyClass: 'page-404' })
    + header(u, null) + `
  <main id="main">
    <section class="nf" aria-labelledby="nf-title">
      <img class="nf__bg" src="/assets/404/background.webp" alt="" width="1672" height="941" fetchpriority="high">
      <div class="nf__content">
        <h1 class="nf__code" id="nf-title"><span class="visually-hidden">Error </span>404</h1>
        <p class="nf__text">The page you’re looking for isn’t available, but we can reconnect you to the right place.</p>
        <a class="btn btn--primary nf__btn" href="/index.html">Back Home ${arrowIcon(u)}</a>
      </div>
    </section>
  </main>
` + footer(u, null);
}

/* ---------- write ---------- */
const out = { 'projects.html': projectsPage(), 'contact.html': contactPage(), '404.html': notFoundPage() };
PRODUCTS.forEach((k) => { out[`${k}.html`] = productPage(k); });
// Same footer on the hand-written pages (replaces their <footer> block in place)
const injectFooter = (file, active) => {
  const p = path.join(root, file), html = fs.readFileSync(p, 'utf8');
  const re = /<!-- =+ Footer[^>]*-->\s*<footer class="site-footer">[\s\S]*?<\/footer>/;
  if (!re.test(html)) throw new Error('no footer block in ' + file);
  fs.writeFileSync(p, html.replace(re, () => siteFooter((x) => x, active)));
  console.log('footer →', file);
};
injectFooter('index.html', null); injectFooter('about.html', 'about'); injectFooter('services.html', 'services');
// …and the same head script, motion stylesheet and scripts (idempotent)
const injectAssets = (file) => {
  const p = path.join(root, file);
  let html = fs.readFileSync(p, 'utf8')
    .replace(/\n  <link rel="stylesheet" href="motion\.css">/g, '')
    .replace(/\n  <script>[^<]*classList\.add\('js'\)[^<]*<\/script>/g, '')
    .replace(/\n  <script src="[^"]*" defer><\/script>/g, '');
  html = html.replace('  <link rel="stylesheet" href="styles.css">', `  <link rel="stylesheet" href="styles.css">\n  <link rel="stylesheet" href="motion.css">\n  ${HEAD_JS}`);
  html = html.replace(/\n<\/body>/, `\n${scripts((x) => x)}\n</body>`);
  fs.writeFileSync(p, html);
};
['index.html', 'about.html', 'services.html'].forEach(injectAssets);
for (const [f, html] of Object.entries(out)) { fs.writeFileSync(path.join(root, f), html); console.log('wrote', f, html.length); }

// Arabic version (ar/*.html) — rebuilt from these pages plus the hand-written Home / About / Services
require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'build-ar.js')], { stdio: 'inherit' });
