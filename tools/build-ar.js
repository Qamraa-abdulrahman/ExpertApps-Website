// Builds the Arabic site (ar/*.html) from the finished English pages.
// Run after any English change:  node tools/build-pages.js   (runs this too)   or   node tools/build-ar.js
//   node tools/build-ar.js --extract   lists every English string that still has no Arabic entry
//
// Per page it: translates text + user-facing attributes from tools/i18n-ar.js (one dictionary =
// one terminology reference for the whole site), sets lang="ar" dir="rtl", points asset paths one
// folder up (page links stay inside /ar/), flips the language switch back to the English page,
// isolates any Latin run left inside Arabic text (e-mail, phone) with <bdi dir="ltr">,
// keeps phone numbers / e-mail addresses left-to-right, and fails if any English text is left.
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const { AR, KEEP } = require('./i18n-ar');

const PAGES = ['index.html', 'about.html', 'services.html', 'projects.html', 'contact.html', '404.html',
  'bontech.html', 'histoapp.html', 'ebssar.html', 'oncomeet.html', 'auctionex.html', 'voxera.html'];
const ATTRS = ['alt', 'aria-label', 'placeholder', 'title', 'data-required', 'data-email', 'data-value', 'aria-roledescription'];
const EXTRACT = process.argv.includes('--extract');

const decode = (s) => s.replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const encText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const encAttr = (s) => encText(s).replace(/"/g, '&quot;');
const norm = (s) => decode(s).replace(/\s+/g, ' ').trim();
const hasLatin = (s) => /[A-Za-z]/.test(s);
const hasArabic = (s) => /[؀-ۿ]/.test(s);
// A Latin run inside Arabic text: brand / product names, acronyms (API, HL7 / FHIR / DICOM, 24/7 …)
const LATIN_RUN = /[A-Za-z0-9][A-Za-z0-9.&/+'’ -]*[A-Za-z0-9+]|[A-Za-z]/g;
const isolate = (s) => s.replace(LATIN_RUN, (m) => (/[A-Za-z]/.test(m) ? `<bdi dir="ltr">${m}</bdi>` : m));

const missing = new Map(); // key -> pages
const miss = (k, page) => { if (!missing.has(k)) missing.set(k, new Set()); missing.get(k).add(page); };
// Strings that stay as they are: no letters, an allowed name (KEEP), or already Arabic
const keepAsIs = (k) => !hasLatin(k) || KEEP.has(k) || /^[\w.+-]+@[\w.-]+$/.test(k);
const stripOk = (v) => [...KEEP].reduce((a, k) => a.split(k).join(' '), v).replace(/[\w.+-]+@[\w.-]+/g, ' ');

function tr(k, page) {
  if (Object.prototype.hasOwnProperty.call(AR, k)) return AR[k];
  if (keepAsIs(k)) return null;
  miss(k, page);
  return null;
}

// Rewrites one relative URL for a page that lives in /ar/
function url(v, is404) {
  if (!v || /^(#|https?:|mailto:|tel:|data:|javascript:)/.test(v)) return v;
  if (is404) return /^\/[\w-]+\.html/.test(v) ? '/ar' + v : v;            // 404 uses root-absolute URLs
  if (/^[\w-]+\.html(#.*)?$/.test(v)) return v;                            // sibling page in /ar/
  return '../' + v;                                                        // assets, styles.css, main.js
}

function convert(page) {
  const src = fs.readFileSync(path.join(root, page), 'utf8');
  const is404 = page === '404.html';
  const parts = src.split(/(<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<[^>]+>)/);
  const out = [];
  let inTitle = false, pendingLtr = false, inBdi = 0;
  for (let i = 0; i < parts.length; i++) {
    let p = parts[i];
    if (!p) continue;
    if (p.startsWith('<!--')) { out.push(p); continue; }
    if (p.startsWith('<script')) {
      out.push(p.replace(/src="([^"]+)"/, (m, v) => `src="${url(v, is404)}"`));
      continue;
    }
    if (p.startsWith('<')) {
      const tag = (p.match(/^<\/?([a-zA-Z0-9-]+)/) || [])[1] || '';
      if (tag === 'title') inTitle = !p.startsWith('</');
      if (tag === 'html' && !p.startsWith('</')) p = p.replace('lang="en"', 'lang="ar"').replace('dir="ltr"', 'dir="rtl"');
      // URLs
      p = p.replace(/\s(src|href|data-full)="([^"]*)"/g, (m, a, v) => ` ${a}="${encAttr(url(decode(v), is404))}"`);
      p = p.replace(/\ssrcset="([^"]*)"/g, (m, v) => ` srcset="${v.split(',').map((x) => { const [f, d] = x.trim().split(/\s+/); return url(f, is404) + (d ? ' ' + d : ''); }).join(', ')}"`);
      p = p.replace(/url\((["']?)([^)"']+)\1\)/g, (m, q, v) => `url(${q}${url(v, is404)}${q})`);
      // language switch → back to the English page
      if (/class="lang-toggle"/.test(p)) {
        p = p.replace(/href="[^"]*"/, () => `href="${is404 ? '/404.html' : '../' + page}"`)
          .replace('lang="ar"', 'lang="en"').replace('hreflang="ar"', 'hreflang="en"').replace('aria-label="العربية"', 'aria-label="English"');
        out.push(p);
        if (parts[i + 1] === 'AR') { out.push('EN'); i++; }
        continue;
      }
      // phone numbers / e-mail addresses read left-to-right
      if (/^<a\b/.test(p) && /href="(tel|mailto):/.test(p) && !/\sdir=/.test(p)) p = p.replace(/^<a\b/, '<a dir="ltr"');
      if (/^<input\b/.test(p) && /type="(email|tel)"/.test(p)) p = p.replace(/^<input\b/, '<input dir="ltr"');
      // meta description
      if (/^<meta\b/.test(p) && /name="description"/.test(p)) {
        p = p.replace(/content="([^"]*)"/, (m, v) => { const t = tr(norm(v), page); return `content="${t != null ? encAttr(t.replace(/<[^>]+>/g, '')) : v}"`; });
      }
      // user-facing attributes
      p = p.replace(new RegExp(`\\s(${ATTRS.join('|')})="([^"]*)"`, 'g'), (m, a, v) => {
        const k = norm(v);
        if (!k) return m;
        const t = tr(k, page);
        return t != null ? ` ${a}="${encAttr(t.replace(/<[^>]+>/g, ''))}"` : m;
      });
      if (tag === 'bdi') inBdi += p.startsWith('</') ? -1 : 1;
      out.push(p);
      continue;
    }
    // text node
    // Industries ring arrows point outward in RTL: previous (right side) ›, next (left side) ‹
    if ((p === '‹' || p === '›') && /class="ring-arrow ring-arrow--(prev|next)"/.test(out[out.length - 1] || '')) {
      out.push(/ring-arrow--prev/.test(out[out.length - 1]) ? '›' : '‹');
      continue;
    }
    const k = norm(p);
    if (!k) { out.push(p); continue; }
    const t = tr(k, page);
    if (t == null) { out.push(p); continue; }
    const lead = p.match(/^\s*/)[0], trail = p.match(/\s*$/)[0];
    // keep a separating space where the English had one (e.g. before an inline element)
    let body = inTitle ? encText(t) : (hasArabic(t) && !inBdi ? isolate(encText(t)) : encText(t));
    // links / buttons are often flex boxes: keep a label with an isolated name as one inline run
    if (body.includes('<bdi') && /^<(a|button)\b/.test(out[out.length - 1] || '')) body = `<span>${body}</span>`;
    out.push(lead + body + trail);
  }
  let html = out.join('');
  // Signature caption: name and job title as two elements, so the Arabic version can space them (styles.css, "Arabic title spacing")
  html = html.replace(/(<span class="chairman__caption">)([^<]*)<br>([^<]*)(<\/span>)/, '$1<span>$2</span><span>$3</span>$4');
  // English page link for search engines / the switcher, next to the canonical page
  return html;
}

fs.mkdirSync(path.join(root, 'ar'), { recursive: true });
const results = {};
for (const page of PAGES) results[page] = convert(page);

if (missing.size) {
  const list = [...missing].map(([k, pages]) => `${JSON.stringify(k)}  [${[...pages].join(', ')}]`);
  if (EXTRACT) { console.log(list.join('\n')); console.log(`\n${missing.size} strings without Arabic`); process.exit(0); }
  console.error('Missing Arabic for:\n' + list.join('\n'));
  process.exit(1);
}
if (EXTRACT) { console.log('All strings translated'); process.exit(0); }

// Safety net: no English words may remain in text or user-facing attributes of an Arabic page
for (const [page, html] of Object.entries(results)) {
  const visible = html.replace(/<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>/g, ' ');
  const left = [];
  // Strict: no Latin letters anywhere in Arabic text or labels, except e-mail / phone / format hints (KEEP)
  visible.split(/(<[^>]+>)/).forEach((seg) => {
    if (seg.startsWith('<')) {
      (seg.match(new RegExp(`\\s(?:${ATTRS.join('|')})="([^"]*)"`, 'g')) || []).forEach((a) => {
        const v = norm(a.replace(/^[^"]*"|"$/g, ''));
        if (hasLatin(stripOk(v)) && v !== 'English') left.push(v);
      });
    } else {
      const v = norm(seg);
      if (hasLatin(stripOk(v)) && v !== 'EN') left.push(v);
    }
  });
  if (left.length) { console.error(`English left on ar/${page}:`, left); process.exit(1); }
  fs.writeFileSync(path.join(root, 'ar', page), html);
  console.log('wrote ar/' + page, html.length);
}
