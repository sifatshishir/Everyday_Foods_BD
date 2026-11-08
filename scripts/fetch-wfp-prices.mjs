#!/usr/bin/env node
/**
 * Monthly retail prices from WFP market monitoring (open data on HDX, CC BY-IGO):
 * https://data.humdata.org/dataset/wfp-food-prices-for-bangladesh
 *
 * Fills gaps TCB's daily list does not cover (most vegetables, pangas, tilapia…).
 * For each commodity it takes the most recent month with data and the median
 * price across markets. Writes src/data/prices/wfp.json.
 *   node scripts/fetch-wfp-prices.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src/data/prices/wfp.json');
const OUT_REGIONAL = path.join(ROOT, 'src/data/prices/wfp-regional.json');
const REGIONAL_MAX_LAG_DAYS = 120; // a division's figure must be within ~4 months of the newest WFP month
const PACKAGE_API = 'https://data.humdata.org/api/3/action/package_show?id=wfp-food-prices-for-bangladesh';
const USER_AGENT = 'EverydayFoodsBD/1.0 (+https://github.com/sifatshishir/Everyday_Foods_BD; open data reader)';
const MAX_AGE_DAYS = 210; // ignore commodities with no data in ~7 months

/** WFP commodity|unit → app price id. factor converts WFP unit into ours. */
export const WFP_MAP = [
  { c: 'Papaya (green)', u: 'KG', id: 'veg-papaya-green', unit: 'kg', en: 'Green papaya', bn: 'কাঁচা পেঁপে' },
  { c: 'Snake gourd', u: 'KG', id: 'veg-snake-gourd', unit: 'kg', en: 'Snake gourd (chichinga)', bn: 'চিচিঙ্গা' },
  { c: 'Spinach (malabar)', u: 'KG', id: 'shak-pui', unit: 'kg', en: 'Pui shak', bn: 'পুঁই শাক' },
  { c: 'Spinach (red)', u: 'KG', id: 'shak-laal-palong', unit: 'kg', en: 'Lal shak', bn: 'লাল শাক' },
  { c: 'Gourd (bottle)', u: 'KG', id: 'lau-bottle-gourd', unit: 'kg', en: 'Lau (bottle gourd)', bn: 'লাউ' },
  { c: 'Gourd (bitter)', u: 'KG', id: 'bitter-gourd-korola', unit: 'kg', en: 'Korola', bn: 'করলা' },
  { c: 'Carrots', u: 'KG', id: 'veg-carrot', unit: 'kg', en: 'Carrot', bn: 'গাজর' },
  { c: 'Tomatoes (red)', u: 'KG', id: 'veg-tomato', unit: 'kg', en: 'Tomato', bn: 'টমেটো' },
  { c: 'Cabbage', u: 'KG', id: 'veg-cabbage', unit: 'kg', en: 'Cabbage', bn: 'বাঁধাকপি' },
  { c: 'Pumpkin', u: 'KG', id: 'veg-pumpkin', unit: 'kg', en: 'Pumpkin', bn: 'মিষ্টি কুমড়া' },
  { c: 'Cauliflower', u: 'KG', id: 'veg-cauliflower', unit: 'kg', en: 'Cauliflower', bn: 'ফুলকপি' },
  { c: 'Hyacinth (sim)', u: 'KG', id: 'veg-shim', unit: 'kg', en: 'Shim (beans)', bn: 'শিম' },
  { c: 'Eggplants', u: 'KG', id: 'eggplant-begun', unit: 'kg', en: 'Brinjal', bn: 'বেগুন' },
  { c: 'Cucumber (short, khira)', u: 'KG', id: 'cucumber', unit: 'kg', en: 'Cucumber', bn: 'শসা' },
  { c: 'Chili (green)', u: 'KG', id: 'green-chili', unit: 'kg', en: 'Green chilli', bn: 'কাঁচা মরিচ' },
  { c: 'Potatoes (Holland, white)', u: 'KG', id: 'potato-regular', unit: 'kg', en: 'Potato', bn: 'আলু' },
  { c: 'Fish (live, pangasius)', u: 'KG', id: 'fish-pangas', unit: 'kg', en: 'Pangas', bn: 'পাঙাশ' },
  { c: 'Fish (live, tilapia)', u: 'KG', id: 'fish-tilapia', unit: 'kg', en: 'Tilapia', bn: 'তেলাপিয়া' },
  { c: 'Fish (dry, belt 10-12)', u: 'KG', id: 'shutki-chhuri', unit: 'kg', en: 'Chhuri shutki', bn: 'ছুরি শুঁটকি' },
  { c: 'Meat (chicken, sonali)', u: 'KG', id: 'chicken-sonali', unit: 'kg', en: 'Sonali chicken', bn: 'সোনালী মুরগি' },
  { c: 'Oil (mustard)', u: 'L', id: 'oil-mustard-pure', unit: 'litre', en: 'Mustard oil', bn: 'সরিষার তেল' },
  { c: 'Milk (cow, pasteurized)', u: 'L', id: 'milk-liquid-cow', unit: 'litre', en: 'Milk (pasteurised)', bn: 'গরুর দুধ' },
  { c: 'Milk', u: 'L', id: 'milk-liquid-cow', unit: 'litre', en: 'Milk', bn: 'গরুর দুধ' },
  { c: 'Bananas (ripe)', u: '1 piece', id: 'fruit-banana-shobri', unit: 'dozen', factor: 12, en: 'Banana', bn: 'কলা' },
  { c: 'Bananas (green)', u: '1 piece', id: 'veg-kachkola', unit: 'hali', factor: 4, en: 'Green banana (kachkola)', bn: 'কাঁচকলা' },
  { c: 'Oranges (malta)', u: 'KG', id: 'fruit-malta', unit: 'kg', en: 'Malta', bn: 'মাল্টা' },
  { c: 'Apples (royal gala)', u: 'KG', id: 'fruit-apple', unit: 'kg', en: 'Apple', bn: 'আপেল' },
  { c: 'Turmeric (powder, Fresh)', u: 'KG', id: 'spice-turmeric-powder', unit: 'kg', en: 'Turmeric powder (packet)', bn: 'হলুদ গুঁড়া' },
  { c: 'Beans (mung, large grain)', u: 'KG', id: 'dal-moong-whole', unit: 'kg', en: 'Whole moong', bn: 'আস্ত মুগ' },
  { c: 'Onions (imported, China)', u: 'KG', id: 'onion-imported', unit: 'kg', en: 'Onion (imported)', bn: 'আমদানি পেঁয়াজ' },
  { c: 'Onions (imported, India)', u: 'KG', id: 'onion-imported', unit: 'kg', en: 'Onion (imported)', bn: 'আমদানি পেঁয়াজ' },
];

/**
 * Extra WFP commodities used only for per-division prices (TCB already gives the
 * Dhaka price for these, but TCB is Dhaka-only and prices differ by area).
 */
export const REGIONAL_EXTRA = [
  { c: 'Rice (coarse)', u: 'KG', id: 'rice-coarse' },
  { c: 'Lentils (masur)', u: 'KG', id: 'dal-masoor-imported' },
  { c: 'Oil (soybean, fortified)', u: 'L', id: 'oil-soybean-loose' },
  { c: 'Oil (palm)', u: 'L', id: 'oil-palm-loose' },
  { c: 'Sugar', u: 'KG', id: 'sugar' },
  { c: 'Wheat flour', u: 'KG', id: 'flour-atta-loose' },
  { c: 'Meat (chicken, broiler)', u: 'KG', id: 'chicken-broiler' },
  { c: 'Eggs (brown)', u: '1 piece', id: 'egg-farm-red', factor: 12 },
  { c: 'Garlic (imported, China)', u: 'KG', id: 'garlic-imported' },
];

/** Per-division medians + an "area factor" per division (median of division ÷ national price). */
function buildRegional(rows, I) {
  const maps = [...WFP_MAP, ...REGIONAL_EXTRA];
  const key = (r) => `${r[I.commodity]}|${r[I.unit]}`;
  const wanted = new Map(maps.map((m) => [`${m.c}|${m.u}`, m]));
  const cells = new Map(); // id → division → month → {prices, markets}
  let newest = '';
  for (const r of rows) {
    const m = wanted.get(key(r));
    if (!m) continue;
    const div = r[I.admin1], month = r[I.date].slice(0, 7), price = Number(r[I.price]) * (m.factor ?? 1);
    if (!div || !(price > 0)) continue;
    if (month > newest) newest = month;
    const byDiv = cells.get(m.id) ?? new Map(); cells.set(m.id, byDiv);
    const byMonth = byDiv.get(div) ?? new Map(); byDiv.set(div, byMonth);
    const c = byMonth.get(month) ?? { prices: [], markets: new Set() }; byMonth.set(month, c);
    c.prices.push(price); c.markets.add(`${r[I.admin2]}/${r[I.market]}`);
  }
  const lagCutoff = new Date(new Date(newest + '-01').getTime() - REGIONAL_MAX_LAG_DAYS * 86400000).toISOString().slice(0, 7);
  const items = {};
  const ratios = new Map(); // division → ratios to national median of the same month
  for (const [id, byDiv] of [...cells].sort(([a], [b]) => a.localeCompare(b))) {
    const out = {};
    for (const [div, byMonth] of [...byDiv].sort(([a], [b]) => a.localeCompare(b))) {
      const month = [...byMonth.keys()].sort().pop();
      if (month < lagCutoff) continue;
      const { prices, markets } = byMonth.get(month);
      out[div] = { median: Math.round(median(prices)), min: Math.round(Math.min(...prices)), max: Math.round(Math.max(...prices)), month, markets: markets.size };
    }
    if (Object.keys(out).length < 3) continue; // need several divisions to say anything about area
    items[id] = out;
    // ratio per division vs. the all-division median, using the same month only
    const months = new Map();
    for (const [div, v] of Object.entries(out)) { const a = months.get(v.month) ?? []; a.push([div, v.median]); months.set(v.month, a); }
    for (const list of months.values()) {
      if (list.length < 4) continue;
      const nat = median(list.map(([, p]) => p));
      for (const [div, p] of list) { const a = ratios.get(div) ?? []; a.push(p / nat); ratios.set(div, a); }
    }
  }
  const factors = {};
  for (const [div, rs] of [...ratios].sort(([a], [b]) => a.localeCompare(b))) {
    if (rs.length >= 4) factors[div] = { factor: Math.round(median(rs) * 1000) / 1000, basedOn: rs.length };
  }
  return { newestMonth: newest, items, factors };
}

function parseCsvLine(line) {
  const out = [];
  let cur = '', quoted = false;
  for (const ch of line) {
    if (ch === '"') quoted = !quoted;
    else if (ch === ',' && !quoted) { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

async function get(url) {
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res;
}

async function main() {
  const pkg = await (await get(PACKAGE_API)).json();
  const resource = pkg.result.resources.find((r) => /food prices/i.test(r.name) && r.url.endsWith('.csv'));
  if (!resource) throw new Error('WFP price CSV not found in HDX package');
  const csv = await (await get(resource.url)).text();
  const [header, , ...rows] = csv.split('\n'); // 2nd line is HXL tags
  const cols = parseCsvLine(header);
  const idx = (name) => cols.indexOf(name);
  const I = { date: idx('date'), admin1: idx('admin1'), admin2: idx('admin2'), market: idx('market'), commodity: idx('commodity'), unit: idx('unit'), type: idx('pricetype'), price: idx('price') };
  if (Object.values(I).some((i) => i < 0)) throw new Error('WFP CSV columns changed: ' + header);

  const cutoff = new Date(Date.now() - MAX_AGE_DAYS * 86400000).toISOString().slice(0, 10);
  const byKey = new Map(); // "commodity|unit" → Map(month → prices[])
  const recent = [];
  for (const line of rows) {
    if (!line.trim()) continue;
    const r = parseCsvLine(line);
    if (r[I.type] !== 'Retail' || r[I.date] < cutoff) continue;
    recent.push(r);
    const key = `${r[I.commodity]}|${r[I.unit]}`;
    const price = Number(r[I.price]);
    if (!(price > 0)) continue;
    const month = r[I.date].slice(0, 7);
    if (!byKey.has(key)) byKey.set(key, new Map());
    const months = byKey.get(key);
    if (!months.has(month)) months.set(month, { prices: [], markets: new Set() });
    months.get(month).prices.push(price);
    months.get(month).markets.add(r[I.market]);
  }

  const items = [];
  const seen = new Set();
  for (const m of WFP_MAP) {
    if (seen.has(m.id)) continue;
    const months = byKey.get(`${m.c}|${m.u}`);
    if (!months?.size) continue;
    const latest = [...months.keys()].sort().pop();
    const { prices, markets } = months.get(latest);
    const f = m.factor ?? 1;
    seen.add(m.id);
    items.push({
      priceId: m.id,
      nameEn: m.en,
      nameBn: m.bn,
      unit: m.unit,
      priceMedian: Math.round(median(prices) * f),
      priceMin: Math.round(Math.min(...prices) * f),
      priceMax: Math.round(Math.max(...prices) * f),
      month: latest,
      markets: markets.size,
      wfpCommodity: m.c,
    });
  }
  if (items.length < 8) throw new Error(`Only ${items.length} WFP items matched — refusing to overwrite`);

  const out = {
    source: 'WFP',
    sourceName: 'WFP market monitoring — national median retail price (HDX open data)',
    sourceNameBn: 'বিশ্ব খাদ্য কর্মসূচি (WFP) বাজার পর্যবেক্ষণ — জাতীয় মধ্যম খুচরা দর',
    sourceUrl: 'https://data.humdata.org/dataset/wfp-food-prices-for-bangladesh',
    license: 'CC BY-IGO',
    fetchedAt: new Date().toISOString(),
    items: items.sort((a, b) => a.priceId.localeCompare(b.priceId)),
  };
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const regional = buildRegional(recent, I);
  const regionalOut = {
    source: 'WFP',
    sourceName: 'WFP market monitoring — median retail price per division (HDX open data)',
    sourceUrl: out.sourceUrl,
    license: 'CC BY-IGO',
    ...regional,
  };
  const prevR = fs.existsSync(OUT_REGIONAL) ? fs.readFileSync(OUT_REGIONAL, 'utf8') : '';
  const nextR = JSON.stringify(regionalOut, null, 2) + '\n';
  if (prevR !== nextR) {
    fs.writeFileSync(OUT_REGIONAL, nextR);
    console.log(`WFP regional: ${Object.keys(regional.items).length} items, factors ${Object.entries(regional.factors).map(([d, f]) => `${d} ${f.factor}`).join(', ')}`);
  }
  // Keep the old timestamp when nothing changed, so scheduled runs don't create empty commits.
  const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : null;
  if (prev && JSON.stringify({ ...out, fetchedAt: prev.fetchedAt }) === JSON.stringify(prev)) {
    console.log('WFP prices unchanged since the last run.');
    return;
  }
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
  console.log(`WFP: ${items.length} items (${items.map((i) => `${i.priceId} ${i.month}`).join(', ')})`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`WFP price fetch failed: ${err.message}`);
    process.exit(1);
  });
}
