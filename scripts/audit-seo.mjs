// Auditoria de SEO do dist: roda depois do build (npm run audit:seo).
// Confere title, description, canonical, Open Graph, H1, JSON-LD, imagens, links internos e sitemap.
// Dois modos, detectados pelo robots.txt do dist:
//   producao (Allow: /): tudo indexavel, com sitemap, sem aviso de previa;
//   previa (Disallow: /): tudo noindex, sem sitemap, com aviso de previa (GitHub Pages, PUBLIC_BASE_PATH).
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const ORIGIN = process.env.PUBLIC_SITE_URL ?? 'https://dpimoveismg.com.br';

const BASE = (process.env.PUBLIC_BASE_PATH ?? '').replace(/\/$/, '');
const robotsPath = join(DIST, 'robots.txt');
const PREVIEW = existsSync(robotsPath) && /Disallow:\s*\/\s*$/m.test(readFileSync(robotsPath, 'utf8'));
console.log(`Modo: ${PREVIEW ? 'PRÉVIA (noindex)' : 'PRODUÇÃO'}${BASE ? `, base ${BASE}` : ''}`);

const problems = [];
const notes = [];
const fail = (page, msg) => problems.push(`${page}: ${msg}`);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const files = walk(DIST);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const routeOf = (file) => {
  const rel = relative(DIST, file).split(sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404';
  return '/' + rel.replace(/\/index\.html$/, '');
};
const routes = new Set(htmlFiles.map(routeOf));

const sitemap = existsSync(join(DIST, 'sitemap-0.xml')) ? readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8') : '';
const sitemapLocs = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
const normalizeLoc = (u) => u.replace(/\/$/, '');

const titles = new Map();
const descriptions = new Map();
const rows = [];

for (const file of htmlFiles) {
  const route = routeOf(file);
  const html = readFileSync(file, 'utf8');
  const attr = (re) => html.match(re)?.[1];
  const noindex = /<meta name="robots" content="[^"]*noindex/.test(html);

  const title = attr(/<title>([^<]*)<\/title>/);
  const description = attr(/<meta name="description" content="([^"]*)"/);
  const canonical = attr(/<link rel="canonical" href="([^"]*)"/);
  const h1s = (html.match(/<h1[\s>]/g) ?? []).length;

  if (!title) fail(route, 'sem <title>');
  else if (!noindex) {
    if (title.length > 65) fail(route, `title longo (${title.length}): ${title}`);
    if (title.length < 20) fail(route, `title curto (${title.length}): ${title}`);
    titles.set(title, [...(titles.get(title) ?? []), route]);
  }
  if (!description) fail(route, 'sem meta description');
  else if (!noindex) {
    if (description.length > 165) fail(route, `description longa (${description.length})`);
    if (description.length < 70) fail(route, `description curta (${description.length})`);
    descriptions.set(description, [...(descriptions.get(description) ?? []), route]);
  }

  if (PREVIEW) {
    if (!noindex) fail(route, 'previa com página indexável (falta noindex)');
    if (!html.includes('Prévia para aprovação')) fail(route, 'previa sem aviso no topo');
    if (html.includes('googletagmanager')) fail(route, 'previa com métrica (GA4)');
  } else {
    if (noindex && route !== '/404') fail(route, 'producao com noindex');
    if (html.includes('Prévia para aprovação')) fail(route, 'producao com aviso de previa');
  }

  if (!canonical) fail(route, 'sem canonical');
  else if (!noindex) {
    const expected = new URL(route, ORIGIN).href;
    if (canonical !== expected) fail(route, `canonical ${canonical} difere de ${expected}`);
    if (canonical !== canonical.toLowerCase()) fail(route, 'canonical com maiúsculas');
    if (route !== '/' && canonical.endsWith('/')) fail(route, 'canonical com barra final');
  }

  if (h1s !== 1) fail(route, `${h1s} <h1> (esperado 1)`);
  if (!noindex && !html.includes('max-image-preview:large')) fail(route, 'sem max-image-preview:large');
  for (const icon of ['rel="icon"', 'rel="apple-touch-icon"']) if (!html.includes(icon)) fail(route, `sem ${icon}`);
  if (!/<html lang="pt-BR"/.test(html)) fail(route, 'html sem lang pt-BR');

  for (const p of ['og:title', 'og:description', 'og:image', 'og:url', 'og:type', 'og:locale']) {
    if (!html.includes(`property="${p}"`)) fail(route, `sem ${p}`);
  }
  if (!html.includes('name="twitter:card"')) fail(route, 'sem twitter:card');

  // JSON-LD
  const ldBlocks = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  const ldTypes = [];
  if (!ldBlocks.length) fail(route, 'sem JSON-LD');
  for (const block of ldBlocks) {
    try {
      const data = JSON.parse(block[1]);
      for (const item of Array.isArray(data) ? data : [data]) {
        ldTypes.push(item['@type']);
        if (item['@context'] !== 'https://schema.org') fail(route, `JSON-LD sem @context (${item['@type']})`);
        const text = JSON.stringify(item);
        if (/undefined|NaN|\[object/.test(text)) fail(route, `JSON-LD com valor inválido (${item['@type']})`);
        if (item['@type'] === 'Product' && item.offers && !(item.offers.price > 0)) fail(route, 'Offer sem preço válido');
      }
    } catch (e) {
      fail(route, `JSON-LD não parseia: ${e.message}`);
    }
  }

  // Imagens e links
  for (const img of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt=/.test(img[0])) fail(route, `<img> sem alt: ${img[0].slice(0, 80)}`);
    if (!/\bwidth=/.test(img[0]) || !/\bheight=/.test(img[0])) fail(route, `<img> sem width/height: ${img[0].slice(0, 80)}`);
  }
  for (const a of html.matchAll(/<(?:a|link)\b[^>]*\bhref="(\/[^"#?]*)(?:[#?][^"]*)?"/g)) {
    if (BASE && !a[1].startsWith(BASE + '/') && a[1] !== BASE) {
      fail(route, `link/asset sem o base ${BASE}: ${a[1]}`);
      continue;
    }
    const target = (BASE ? a[1].slice(BASE.length) : a[1]).replace(/\/$/, '') || '/';
    if (/\.[a-z0-9]{2,5}$/i.test(target)) {
      if (!existsSync(join(DIST, target))) fail(route, `link para arquivo inexistente ${target}`);
    } else if (!routes.has(target)) {
      fail(route, `link interno quebrado ${a[1]}`);
    }
  }
  for (const m of html.matchAll(/\b(?:src|srcset)="([^"]+)"/g)) {
    for (const part of m[1].split(',')) {
      const u = part.trim().split(/\s+/)[0];
      if (!u.startsWith('/') || u.startsWith('//')) continue;
      if (BASE && !u.startsWith(BASE + '/')) { fail(route, `src sem o base ${BASE}: ${u}`); continue; }
      const rel = BASE ? u.slice(BASE.length) : u;
      if (!existsSync(join(DIST, rel))) fail(route, `imagem inexistente ${u}`);
    }
  }
  if (/<!--/.test(html)) fail(route, 'comentário HTML no dist');

  // Sitemap
  const inSitemap = sitemapLocs.has(new URL(route, ORIGIN).href) || sitemapLocs.has(normalizeLoc(new URL(route, ORIGIN).href));
  if (PREVIEW) {
    if (inSitemap) fail(route, 'previa com sitemap');
  } else {
    if (noindex && inSitemap) fail(route, 'noindex dentro do sitemap');
    if (!noindex && !inSitemap) fail(route, 'página indexável fora do sitemap');
  }
  if (route === '/404' && !noindex) fail(route, '404 sem noindex');

  rows.push({ route, noindex, title: title?.length, desc: description?.length, ld: ldTypes.join('+') });
}

for (const [t, rs] of titles) if (rs.length > 1 && !rs.every((r) => r === '/404')) fail(rs.join(', '), `title duplicado: ${t}`);
for (const [d, rs] of descriptions) if (rs.length > 1) fail(rs.join(', '), `description duplicada: ${d.slice(0, 60)}`);

// Arquivos de apoio
for (const f of ['robots.txt', 'llms.txt', 'favicon.svg', 'favicon-48.png', 'apple-touch-icon.png', 'logo/dp-imoveis-monograma-512.png', 'og-default.png', ...(PREVIEW ? [] : ['sitemap-index.xml'])]) {
  if (!existsSync(join(DIST, f))) fail('dist', `falta ${f}`);
}
if (existsSync(join(DIST, 'robots.txt'))) {
  const robots = readFileSync(join(DIST, 'robots.txt'), 'utf8');
  if (!PREVIEW && !robots.includes('Sitemap:')) fail('robots.txt', 'sem linha Sitemap');
}
if (existsSync(join(DIST, 'llms.txt'))) {
  const llms = readFileSync(join(DIST, 'llms.txt'), 'utf8');
  for (const m of llms.matchAll(/\]\((https?:\/\/[^)]+)\)/g)) {
    const u = new URL(m[1]);
    if (u.origin === new URL(ORIGIN).origin && !routes.has(u.pathname.replace(/\/$/, '') || '/')) {
      fail('llms.txt', `link para rota inexistente ${m[1]}`);
    }
  }
}
// Mock não pode sair no dist de CI
// Nenhum XML de feed (mock ou real, com rua) pode estar no site publicado.
const xmlInDist = files.filter((f) => f.endsWith('.xml') && !/sitemap/.test(f));
for (const f of xmlInDist) fail('dist', `XML de feed publicado: ${relative(DIST, f)}`);
if (existsSync(join(DIST, 'images', 'listings', 'mock')) && (process.env.CI || process.env.CF_PAGES)) fail('dist', 'fotos do mock publicadas em CI');

console.table(rows);
if (notes.length) console.log(notes.join('\n'));
if (problems.length) {
  console.error(`\n${problems.length} problema(s):\n- ` + problems.join('\n- '));
  process.exit(1);
}
console.log(`\nSEO ok (${PREVIEW ? 'prévia' : 'produção'}): ${htmlFiles.length} páginas, sitemap com ${sitemapLocs.size} URLs.`);
