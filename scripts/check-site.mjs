import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { findReceiptTimeClaim } from './receipt-claim.mjs';

const root = new URL('../dist/', import.meta.url).pathname;
const failures = [];
const htmlFiles = [];
const allFiles = [];

function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) walk(path);
    else {
      allFiles.push(path);
      if (entry.name.endsWith('.html')) htmlFiles.push(path);
    }
  }
}

function fail(message) {
  failures.push(message);
}

function resolvePublicPath(pathname) {
  const clean = decodeURIComponent(pathname.split(/[?#]/)[0]).replace(/^\//, '');
  const direct = join(root, clean);
  if (existsSync(direct) && statSync(direct).isFile()) return direct;
  if (extname(clean)) return direct;
  return join(root, clean, 'index.html');
}

if (!existsSync(root)) {
  console.error('dist/ does not exist. Run the Astro build first.');
  process.exit(1);
}

walk(root);

const requiredFiles = [
  'index.html',
  'en/index.html',
  'legal/index.html',
  'de/impressum/index.html',
  'ueber-mich/index.html',
  'en/about/index.html',
  '404.html',
  '_headers',
  '_redirects',
  'robots.txt',
  'llms.txt',
  'humans.txt',
  'contact.vcf',
  'contact-qr.svg',
  'og-image.png',
  '.well-known/security.txt',
];

for (const file of requiredFiles) {
  if (!existsSync(join(root, file))) fail(`Missing required output: ${file}`);
}

for (const path of allFiles) {
  if (path.endsWith('/demoday-stage.webp')) fail('Retired stage photo in public output');
  const size = statSync(path).size;
  if (size > 25 * 1024 * 1024) fail(`${relative(root, path)} exceeds Cloudflare Workers' 25 MiB static asset limit`);
}

for (const path of htmlFiles) {
  const rel = relative(root, path);
  const html = readFileSync(path, 'utf8');
  const titleCount = (html.match(/<title>/g) || []).length;
  const h1Count = (html.match(/<h1(?:\s|>)/g) || []).length;
  const mainCount = (html.match(/<main(?:\s|>)/g) || []).length;

  if (!/^<!doctype html>/i.test(html)) fail(`${rel}: missing HTML doctype`);
  if (!/<html\s+lang="(?:en|de)"/.test(html)) fail(`${rel}: missing supported html lang`);
  if (titleCount !== 1) fail(`${rel}: expected one title, found ${titleCount}`);
  if (!/<meta\s+name="description"\s+content="[^"]{80,180}"/.test(html)) fail(`${rel}: missing or poorly sized description`);
  if (!/<link\s+rel="canonical"\s+href="https:\/\/tarikermis\.com\//.test(html)) fail(`${rel}: missing canonical tarikermis.com URL`);
  if (h1Count !== 1) fail(`${rel}: expected one h1, found ${h1Count}`);
  if (mainCount !== 1) fail(`${rel}: expected one main, found ${mainCount}`);

  for (const image of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt="[^"]*"/.test(image[0])) fail(`${rel}: image without alt attribute: ${image[0].slice(0, 100)}`);
    if (!/\bwidth="\d+"/.test(image[0]) || !/\bheight="\d+"/.test(image[0])) {
      fail(`${rel}: image missing intrinsic dimensions: ${image[0].slice(0, 100)}`);
    }
  }

  for (const link of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
    if (!/\brel="[^"]*noopener/.test(link[0])) fail(`${rel}: target=_blank link missing noopener`);
  }

  for (const attribute of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    const pathname = attribute[1];
    if (pathname === '/' || pathname.startsWith('/#')) continue;
    const target = resolvePublicPath(pathname);
    if (!existsSync(target)) fail(`${rel}: broken internal asset or link ${pathname}`);
  }
}

const combinedHtml = htmlFiles.map((path) => readFileSync(path, 'utf8')).join('\n');
for (const forbidden of ['tarik.n3tz.io', 'developer-portfolio-1hanzla100', 'AI Expert & Pioneer', '100% proficiency']) {
  if (combinedHtml.includes(forbidden)) fail(`Forbidden legacy content found: ${forbidden}`);
}

// Claims that were wrong once. "In meinem eigenen Betrieb" attributed a figure to Tarik's own business that is not his.
for (const forbidden of ['In meinem eigenen Betrieb', 'In my own business', 'in my own business']) {
  if (combinedHtml.includes(forbidden)) fail(`Misattributed claim found: ${forbidden}`);
}

// The receipt time comparison (two hours to ten minutes, 91 % faster receipt processing) is not a claim of this site.
// The check is scoped to that claim (see scripts/receipt-claim.mjs): durations, percentages and the word "pilot" are
// fine on their own. Every text file in dist/ is checked, not only HTML, so both languages, structured data, meta
// tags, alt text, llms.txt and humans.txt are covered.
for (const path of allFiles.filter((file) => ['.html', '.txt', '.xml', '.json', '.webmanifest', '.vcf', '.js', '.css'].includes(extname(file)))) {
  const text = readFileSync(path, 'utf8');
  if (text.includes('demoday-stage.webp')) fail(`${relative(root, path)}: retired stage photo reference`);
  const claim = findReceiptTimeClaim(text, extname(path));
  if (claim) fail(`${relative(root, path)}: receipt time comparison found (${claim.rule}): "${claim.excerpt}"`);
}

for (const path of htmlFiles) {
  const rel = relative(root, path);
  const html = readFileSync(path, 'utf8');

  for (const block of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let data;
    try {
      data = JSON.parse(block[1]);
    } catch (error) {
      fail(`${rel}: JSON-LD is not valid JSON (${error.message})`);
      continue;
    }
    const walk = (node) => {
      if (Array.isArray(node)) return node.forEach(walk);
      if (!node || typeof node !== 'object') return;
      if ('knowsLanguage' in node) {
        const unsupported = [node.knowsLanguage].flat().filter((code) => !['de', 'en', 'tr'].includes(code));
        if (unsupported.length) fail(`${rel}: knowsLanguage lists unsupported language(s): ${unsupported.join(', ')}`);
      }
      Object.values(node).forEach(walk);
    };
    walk(data);
  }

  // hreflang: x-default is the German version of the page.
  const xDefault = html.match(/<link rel="alternate" hreflang="x-default" href="([^"]+)"/);
  if (xDefault) {
    const lang = html.match(/<html\s+lang="(de|en)"/)?.[1];
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    const german = html.match(/<link rel="alternate" hreflang="de" href="([^"]+)"/)?.[1];
    const expected = lang === 'de' ? canonical : german;
    if (xDefault[1] !== expected) fail(`${rel}: hreflang x-default ${xDefault[1]} is not the German version ${expected}`);
  }
}

// ---- Founder pages, sitemap and link graph -------------------------------------------------------------------------

const pageUrl = (rel) => {
  const path = '/' + rel.replace(/index\.html$/, '');
  return `https://tarikermis.com${path}`;
};
const pages = new Map(); // canonical URL -> { rel, html, noindex }
for (const path of htmlFiles) {
  const rel = relative(root, path);
  if (rel === '404.html') continue;
  const html = readFileSync(path, 'utf8');
  pages.set(pageUrl(rel), { rel, html, noindex: /<meta name="robots" content="[^"]*noindex/.test(html) });
}

const founderUrls = ['https://tarikermis.com/ueber-mich/', 'https://tarikermis.com/en/about/'];
for (const url of founderUrls) if (!pages.has(url)) fail(`Missing founder page ${url}`);

// Every page's canonical is its own URL.
for (const [url, { rel, html }] of pages) {
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (canonical !== url) fail(`${rel}: canonical ${canonical} is not the page's own URL ${url}`);
}

// hreflang is reciprocal and points at pages that exist.
const alternatesOf = (html) =>
  Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]));
for (const [url, { rel, html }] of pages) {
  const alternates = alternatesOf(html);
  for (const [lang, target] of Object.entries(alternates)) {
    if (lang === 'x-default' || target === url) continue;
    const other = pages.get(target);
    if (!other) {
      fail(`${rel}: hreflang ${lang} points at ${target}, which is not a built page`);
      continue;
    }
    const back = Object.values(alternatesOf(other.html));
    if (!back.includes(url)) fail(`${rel}: hreflang pair with ${target} is not reciprocal`);
  }
}

// Sitemap: lists every indexable page once, only existing URLs, hreflang links equal the page heads.
const sitemapPath = join(root, 'sitemap-0.xml');
if (!existsSync(sitemapPath)) {
  fail('sitemap-0.xml is missing');
} else {
  const xml = readFileSync(sitemapPath, 'utf8');
  const entries = new Map();
  for (const block of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = block[1].match(/<loc>([^<]+)<\/loc>/)?.[1];
    if (!loc) continue;
    if (entries.has(loc)) fail(`sitemap lists ${loc} twice`);
    entries.set(loc, {
      lastmod: block[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1],
      links: Object.fromEntries([...block[1].matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]])),
    });
  }
  for (const [url, page] of pages) {
    if (!page.noindex && !entries.has(url)) fail(`sitemap is missing ${url}`);
    if (page.noindex && entries.has(url)) fail(`sitemap lists noindex page ${url}`);
  }
  for (const [loc, entry] of entries) {
    if (loc.endsWith('/contact.vcf')) continue;
    const page = pages.get(loc);
    if (!page) {
      fail(`sitemap lists ${loc}, which is not a built page`);
      continue;
    }
    const head = alternatesOf(page.html);
    for (const lang of ['de', 'en']) {
      if (entry.links[lang] && head[lang] && entry.links[lang] !== head[lang]) {
        fail(`${loc}: sitemap hreflang ${lang} ${entry.links[lang]} differs from the page head ${head[lang]}`);
      }
    }
    if (page.rel.includes('ueber-mich') || page.rel.includes('about')) {
      if (!entry.links.de || !entry.links.en) fail(`${loc}: sitemap entry has no de/en hreflang pair`);
    }
  }
  for (const url of founderUrls) {
    const page = pages.get(url);
    const modified = page?.html.match(/"dateModified":"(\d{4}-\d{2}-\d{2})"/)?.[1];
    const lastmod = entries.get(url)?.lastmod?.slice(0, 10);
    if (!modified || modified !== lastmod) fail(`${url}: sitemap lastmod ${lastmod} does not match dateModified ${modified}`);
  }
}

const robots = readFileSync(join(root, 'robots.txt'), 'utf8');
if (!/^Sitemap: https:\/\/tarikermis\.com\/sitemap-index\.xml$/m.test(robots)) fail('robots.txt does not name sitemap-index.xml');
if (!existsSync(join(root, 'sitemap-index.xml'))) fail('sitemap-index.xml is missing');

// Internal link graph: every indexable page is linked from another page.
const inbound = new Map([...pages.keys()].map((url) => [url, new Set()]));
for (const [url, { html }] of pages) {
  for (const match of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
    const href = match[1];
    if (!href.startsWith('/') && !href.startsWith('https://tarikermis.com/')) continue;
    const target = new URL(href, 'https://tarikermis.com/');
    target.hash = '';
    target.search = '';
    const key = target.href;
    if (key !== url && inbound.has(key)) inbound.get(key).add(url);
  }
}
for (const [url, from] of inbound) {
  if (!pages.get(url).noindex && from.size === 0) fail(`${url} has no internal link pointing at it`);
}

// The founder pages describe the same person as the home page.
const personOf = (html) => {
  for (const block of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    const graph = JSON.parse(block[1])['@graph'] ?? [];
    const person = graph.find((node) => node['@type'] === 'Person' && node['@id']);
    if (person) return person;
  }
};
for (const [founderUrl, homeUrl] of [
  ['https://tarikermis.com/ueber-mich/', 'https://tarikermis.com/'],
  ['https://tarikermis.com/en/about/', 'https://tarikermis.com/en/'],
]) {
  const a = personOf(pages.get(founderUrl)?.html ?? '');
  const b = personOf(pages.get(homeUrl)?.html ?? '');
  if (!a || !b) {
    fail(`${founderUrl}: Person node with @id missing on the founder page or the home page`);
    continue;
  }
  for (const key of ['@id', 'name', 'image', 'jobTitle']) {
    if (JSON.stringify(a[key]) !== JSON.stringify(b[key])) fail(`${founderUrl}: Person.${key} differs from the home page`);
  }
  if (JSON.stringify(a.sameAs) !== JSON.stringify(b.sameAs)) fail(`${founderUrl}: Person.sameAs differs from the home page`);
}

// Copy rules (Atlas tarik-communication-voice.md): no dashes as punctuation, no hype words, no placeholders.
const bannedCopy = [
  [/[—–]/, 'dash used as punctuation'],
  [/\b(nahtlos\w*|revolutionär\w*|innovativ\w*|ganzheitlich\w*|game-changer|next level|im handumdrehen)\b/i, 'hype word'],
  [/\b(seamless\w*|leverage[sd]?|delve|cutting-edge|robust solution|moving forward)\b/i, 'hype word'],
  [/\bsmart(?! contracts)\b/i, 'hype word'],
  [/\[ECHTE ZAHL\]|TODO|lorem ipsum/i, 'placeholder'],
];
// Figures on the founder pages must come from a sourced list: years of the vita, the document count and the dates
// of the Demo Day and its press release. Anything else is an invented or unsourced number.
const sourcedFigures = new Set(['1', '15', '22', '23', '23.09.2026', '26.000', '26,000', '2014', '2016', '2018', '2019', '2021', '2022', '2023', '2024', '2025', '2026']);
for (const [url, { rel, html }] of pages) {
  const body = html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? '';
  const text = body.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&');
  // The legal texts are not rewritten here; the rules apply to the pages with authored copy.
  for (const [pattern, label] of /^(legal|de\/impressum)\//.test(rel) ? [] : bannedCopy) {
    const hit = text.match(pattern);
    if (hit) fail(`${rel}: ${label}: "${hit[0]}"`);
  }
  if (founderUrls.includes(url)) {
    // The contact block holds the phone number; it is not a claim.
    const claims = text.replace(/Zeig mir, wo es bei dir hakt[\s\S]*$|Show me where things get stuck[\s\S]*$/, ' ');
    // Digits inside names (n3tz, Integr8, N4) are not figures.
    const figures = [...claims.matchAll(/(?<![\p{L}\d])\d+(?:[.,]\d+)*(?![\p{L}\d])/gu)].map((m) => m[0]);
    for (const figure of figures) {
      if (!sourcedFigures.has(figure)) fail(`${rel}: figure "${figure}" is not in the sourced list of scripts/check-site.mjs`);
    }
  }
}

const headers = readFileSync(join(root, '_headers'), 'utf8');
for (const header of ['Content-Security-Policy', 'Permissions-Policy', 'Referrer-Policy', 'X-Content-Type-Options']) {
  if (!headers.includes(header)) fail(`_headers is missing ${header}`);
}

const vcard = readFileSync(join(root, 'contact.vcf'), 'utf8');
for (const field of ['BEGIN:VCARD', 'FN:Tarik Ermis', 'EMAIL;TYPE=INTERNET,WORK:tarik@n3tz.ai', 'END:VCARD']) {
  if (!vcard.includes(field)) fail(`contact.vcf is missing ${field}`);
}

if (failures.length) {
  console.error(`\nSite check failed with ${failures.length} problem(s):`);
  failures.forEach((message) => console.error(`  - ${message}`));
  process.exit(1);
}

const bytes = allFiles.reduce((sum, path) => sum + statSync(path).size, 0);
console.log(`Site check passed: ${htmlFiles.length} HTML pages, ${allFiles.length} files, ${(bytes / 1024).toFixed(1)} KiB.`);
