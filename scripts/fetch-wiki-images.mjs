#!/usr/bin/env node
/**
 * Downloads the lead photo of a Wikipedia article (via the public MediaWiki API) for the
 * foods/recipes listed in scripts/image-sources.json — used where the AI model can't draw
 * the real thing (specific fish species, shak, local fruits).
 *
 * Only freely licensed files (CC0 / public domain / CC BY / CC BY-SA) are used; author and
 * licence are saved to src/data/image-credits.json and shown in the app. Polite: one request
 * at a time, honest User-Agent, ~1 request/second.
 *
 *   node scripts/fetch-wiki-images.mjs            # fetch all not yet credited
 *   node scripts/fetch-wiki-images.mjs --force    # refetch all
 *   node scripts/fetch-wiki-images.mjs --only rui,koi
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UA = 'EverydayFoodsBD/1.0 (https://github.com/sifatshishir/Everyday_Foods_BD; image fetcher)';
const SOURCES = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/image-sources.json'), 'utf8'));
const CREDITS_FILE = path.join(ROOT, 'src/data/image-credits.json');
const credits = fs.existsSync(CREDITS_FILE) ? JSON.parse(fs.readFileSync(CREDITS_FILE, 'utf8')) : { foods: {}, recipes: {} };
const OK_LICENSE = /^(cc0|public domain|pd\b|cc[ -]by(-sa)?[ -]\d)/i;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function getJson(url) {
  await sleep(1000);
  const res = await fetch(url, { headers: { 'user-agent': UA, 'api-user-agent': UA } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}
const strip = (html = '') => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/** No lead image on Wikipedia → first photo on Commons whose file name contains the title. */
async function commonsSearch(title) {
  const q = new URLSearchParams({ action: 'query', list: 'search', srnamespace: '6', srsearch: `"${title}"`, srlimit: '10', format: 'json', formatversion: '2' });
  const j = await getJson(`https://commons.wikimedia.org/w/api.php?${q}`);
  const words = title.toLowerCase().split(' ');
  const hit = (j.query?.search ?? []).find((h) => /.(jpe?g|png)$/i.test(h.title) && words.every((w) => h.title.toLowerCase().replace(/_/g, ' ').includes(w)));
  return hit ? hit.title.replace(/^File:/, '') : null;
}

async function leadImage(title) {
  if (title.startsWith('commons:')) return fileInfo(await commonsSearch(title.slice(8)), title.slice(8));
  const q = new URLSearchParams({ action: 'query', titles: title, prop: 'pageimages', piprop: 'name', redirects: '1', format: 'json', formatversion: '2' });
  const j = await getJson(`https://en.wikipedia.org/w/api.php?${q}`);
  const page = j.query?.pages?.[0];
  let file = page && !page.missing ? page.pageimage : null;
  if (!file) file = await commonsSearch(title);
  return fileInfo(file, page?.title ?? title);
}

async function fileInfo(file, article) {
  if (!file) return null;
  const q2 = new URLSearchParams({ action: 'query', titles: `File:${file}`, prop: 'imageinfo', iiprop: 'url|extmetadata|mime', iiurlwidth: '800', format: 'json', formatversion: '2' });
  const k = await getJson(`https://commons.wikimedia.org/w/api.php?${q2}`);
  let info = k.query?.pages?.[0]?.imageinfo?.[0];
  if (!info) {
    const e = await getJson(`https://en.wikipedia.org/w/api.php?${q2}`); // file hosted on en.wikipedia
    info = e.query?.pages?.[0]?.imageinfo?.[0];
  }
  if (!info || !/jpeg|png|webp/.test(info.mime)) return null;
  const m = info.extmetadata ?? {};
  return {
    article,
    file,
    thumb: info.thumburl ?? info.url,
    page: info.descriptionurl,
    license: strip(m.LicenseShortName?.value),
    author: strip(m.Artist?.value).slice(0, 120) || 'Unknown',
  };
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null;
  const failed = [];
  for (const kind of ['foods', 'recipes']) {
    credits[kind] ??= {};
    for (const [id, title] of Object.entries(SOURCES[kind] ?? {})) {
      if (only && !only.includes(id)) continue;
      if (!force && credits[kind][id]) continue;
      try {
        const img = await leadImage(title);
        if (!img) { failed.push(`${kind}/${id} (${title}): no lead image`); continue; }
        if (!OK_LICENSE.test(img.license)) { failed.push(`${kind}/${id} (${title}): licence "${img.license}"`); continue; }
        await sleep(1000);
        const res = await fetch(img.thumb, { headers: { 'user-agent': UA } });
        if (!res.ok) throw new Error(`download ${res.status}`);
        const buf = Buffer.from(await res.arrayBuffer());
        const dir = path.join(ROOT, 'public/images', kind);
        fs.mkdirSync(path.join(dir, 'thumb'), { recursive: true });
        await sharp(buf).resize(800, 800, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 74 }).toFile(path.join(dir, `${id}.webp`));
        await sharp(buf).resize(160, 160, { fit: 'contain', background: '#ffffff' }).webp({ quality: 70 }).toFile(path.join(dir, 'thumb', `${id}.webp`));
        credits[kind][id] = { source: 'Wikimedia Commons', file: img.file, author: img.author, license: img.license, url: img.page };
        console.log(`ok ${kind}/${id} ← ${img.file} (${img.license})`);
      } catch (e) {
        failed.push(`${kind}/${id} (${title}): ${e.message}`);
      }
      fs.writeFileSync(CREDITS_FILE, JSON.stringify(credits, null, 1) + '\n');
    }
  }
  if (failed.length) console.log(`\nNot fetched (${failed.length}):\n  ` + failed.join('\n  '));
}

main().catch((e) => { console.error(e); process.exit(1); });
