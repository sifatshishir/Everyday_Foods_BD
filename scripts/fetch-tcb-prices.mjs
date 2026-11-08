#!/usr/bin/env node
/**
 * Daily price fetcher — Trading Corporation of Bangladesh (TCB)
 *
 * TCB publishes a free, public Excel sheet every working day with Dhaka retail
 * prices (today / 1 week ago / 1 month ago / 1 year ago) for ~50 essentials:
 * https://tcb.gov.bd/pages/daily-rmps
 *
 * This script fetches it openly: honest User-Agent, one listing request plus one
 * file per report, a pause between requests. It never invents or clamps values —
 * an item whose price looks wrong keeps its last good value and is marked stale.
 *
 * Usage:
 *   node scripts/fetch-tcb-prices.mjs              # newest report
 *   node scripts/fetch-tcb-prices.mjs --backfill 10 # also add the last 10 reports to history
 *   node scripts/fetch-tcb-prices.mjs --file path.xlsx  # parse a local file (testing)
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import https from 'node:https';
import tls from 'node:tls';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const XLSX = require('xlsx');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'src/data/prices');
const LATEST_FILE = path.join(OUT_DIR, 'latest.json');
const HISTORY_FILE = path.join(OUT_DIR, 'history.json');
const LISTING_URL = 'https://tcb.gov.bd/pages/daily-rmps';
const USER_AGENT =
  'EverydayFoodsBD/1.0 (+https://github.com/sifatshishir/Everyday_Foods_BD; daily public price list reader)';
const MAX_DAILY_CHANGE = 0.6; // reject a jump of more than ±60% vs the last good value
const HISTORY_DAYS = 400;

/**
 * TCB row name (Bangla) → app food id.
 * unit: the unit we store; factor converts TCB's quoted pack/unit into our unit
 * (e.g. 5-litre bottle → per litre = 1/5, one hali (4 eggs) → per dozen = 3).
 */
export const TCB_MAP = [
  { re: /^চাল সুগন্ধী \(পোলাও\)$/, unitRe: /প্রতি কেজি$/, id: 'rice-aromatic-polao', en: 'Aromatic rice (polao, loose)', unit: 'kg' },
  { re: /^চাল সুগন্ধী \(পোলাও\)$/, unitRe: /প্যা/, id: 'rice-aromatic-polao-packet', en: 'Aromatic rice (polao, packet)', unit: 'kg' },
  { re: /^চাল সরু/, id: 'rice-aman-fine', en: 'Fine rice (Nazirshail / Miniket)', unit: 'kg' },
  { re: /^চাল \(মাঝারী\)/, id: 'rice-boro-medium', en: 'Medium rice (Paijam / BR-28)', unit: 'kg' },
  { re: /^চাল \(মোটা\)/, id: 'rice-coarse', en: 'Coarse rice (Swarna / China IRRI)', unit: 'kg' },
  { re: /^আটা সাদা \(খোলা\)/, id: 'flour-atta-loose', en: 'Atta (loose)', unit: 'kg' },
  { re: /^আটা \(প্যাকেট\)/, id: 'flour-atta', en: 'Atta (packet)', unit: 'kg' },
  { re: /^ময়দা \(খোলা\)/, id: 'flour-maida-loose', en: 'Maida (loose)', unit: 'kg' },
  { re: /^ময়দা \(প্যাকেট\)/, id: 'flour-maida-packet', en: 'Maida (packet)', unit: 'kg' },
  { re: /^সয়াবিন তেল \(লুজ\)/, id: 'oil-soybean-loose', en: 'Soybean oil (loose)', unit: 'litre' },
  { re: /^সয়াবিন তেল \(বোতল\)/, unitRe: /^(১|1) লিটার/, id: 'oil-soybean-bottled', en: 'Soybean oil (1 L bottle)', unit: 'litre' },
  { re: /^সয়াবিন তেল \(বোতল\)/, unitRe: /^(৫|5) লিটার/, id: 'oil-soybean-5l', en: 'Soybean oil (5 L bottle, per litre)', unit: 'litre', factor: 1 / 5 },
  { re: /^পাম অয়েল \(লুজ\)/, id: 'oil-palm-loose', en: 'Palm oil (loose)', unit: 'litre' },
  { re: /^সুপার পাম অয়েল/, id: 'oil-super-palm-loose', en: 'Super palm oil (loose)', unit: 'litre' },
  { re: /^রাইস ব্রান তেল/, unitRe: /^(৫|5) লিটার/, id: 'oil-rice-bran', en: 'Rice bran oil (5 L bottle, per litre)', unit: 'litre', factor: 1 / 5 },
  { re: /^মশুর ডাল \(বড় দানা\)/, id: 'dal-masoor-imported', en: 'Masoor dal (bold grain)', unit: 'kg' },
  { re: /^মশুর ডাল \(মাঝারী দানা\)/, id: 'dal-masoor-medium', en: 'Masoor dal (medium grain)', unit: 'kg' },
  { re: /^মশুর ডাল \(ছোট দানা\)/, id: 'dal-masoor-desi', en: 'Masoor dal (small grain / deshi)', unit: 'kg' },
  { re: /^মুগ ডাল/, id: 'dal-moong', en: 'Moong dal', unit: 'kg' },
  { re: /^এ্যাংকর ডাল/, id: 'dal-anchor', en: 'Anchor dal (yellow split pea)', unit: 'kg' },
  { re: /^ছোলা/, id: 'dal-chana', en: 'Chola (chickpea)', unit: 'kg' },
  { re: /^আলু/, id: 'potato-regular', en: 'Potato', unit: 'kg' },
  { re: /^পিঁয়াজ \(দেশী\)/, id: 'onion-local', en: 'Onion (local)', unit: 'kg' },
  { re: /^পিঁয়াজ \(আমদানি\)/, id: 'onion-imported', en: 'Onion (imported)', unit: 'kg' },
  { re: /^রসুন \(দেশী\)/, id: 'garlic-local', en: 'Garlic (local)', unit: 'kg' },
  { re: /^রসুন \(আমদানি\)/, id: 'garlic-imported', en: 'Garlic (imported)', unit: 'kg' },
  { re: /^শুকনা মরিচ \(দেশী\)/, id: 'chili-dry-local', en: 'Dry chilli (local)', unit: 'kg' },
  { re: /^শুকনা মরিচ \(আমদানি\)/, id: 'chili-dry-imported', en: 'Dry chilli (imported)', unit: 'kg' },
  { re: /^হলুদ \(দেশী\)/, id: 'turmeric-local', en: 'Turmeric (local)', unit: 'kg' },
  { re: /^হলুদ \(আমদানি\)/, id: 'turmeric-imported', en: 'Turmeric (imported)', unit: 'kg' },
  { re: /^আদা \(দেশী\)/, id: 'ginger-local', en: 'Ginger (local)', unit: 'kg' },
  { re: /^আদা \(আমদানি\)/, id: 'ginger-imported', en: 'Ginger (imported)', unit: 'kg' },
  { re: /^জিরা/, id: 'spice-cumin', en: 'Cumin', unit: 'kg' },
  { re: /^দারুচিনি/, id: 'spice-cinnamon', en: 'Cinnamon', unit: 'kg' },
  { re: /^লবঙ্গ/, id: 'spice-clove', en: 'Clove', unit: 'kg' },
  { re: /^এলাচ/, id: 'spice-cardamom', en: 'Cardamom (small)', unit: 'kg' },
  { re: /^ধনে/, id: 'spice-coriander', en: 'Coriander seed', unit: 'kg' },
  { re: /^তেজপাতা/, id: 'spice-bay-leaf', en: 'Bay leaf', unit: 'kg' },
  { re: /^রুই/, id: 'fish-rui-medium', en: 'Rui fish', unit: 'kg' },
  { re: /^ইলিশ/, id: 'fish-ilish-medium', en: 'Hilsa (ilish)', unit: 'kg' },
  { re: /^গরু/, id: 'beef-meat', en: 'Beef', unit: 'kg' },
  { re: /^খাসী/, id: 'mutton-meat', en: 'Mutton (khashi)', unit: 'kg' },
  { re: /^মুরগী\s*\(ব্রয়লার\)/, id: 'chicken-broiler', en: 'Chicken (broiler)', unit: 'kg' },
  { re: /^মুরগী\s*\(দেশী\)/, id: 'chicken-deshi', en: 'Chicken (deshi)', unit: 'kg' },
  { re: /^মুরগী\s*\(সোনালী/, id: 'chicken-sonali', en: 'Chicken (sonali)', unit: 'kg' },
  { re: /^ডানো/, id: 'milk-powder-dano', en: 'Milk powder (Dano, 1 kg)', unit: 'kg' },
  { re: /^ডিপ্লোমা/, id: 'milk-powder-diploma', en: 'Milk powder (Diploma, 1 kg)', unit: 'kg' },
  { re: /^ফ্রেশ/, id: 'milk-powder-fresh', en: 'Milk powder (Fresh, 1 kg)', unit: 'kg' },
  { re: /^মার্কস/, id: 'milk-powder-marks', en: 'Milk powder (Marks, 1 kg)', unit: 'kg' },
  { re: /^চিনি/, id: 'sugar', en: 'Sugar', unit: 'kg' },
  { re: /^খেজুর/, id: 'fruit-dates', en: 'Dates (regular)', unit: 'kg' },
  { re: /^লবণ/, id: 'salt-iodized', en: 'Salt (iodised, packet)', unit: 'kg' },
  { re: /^লেবু/, id: 'lemon', en: 'Lemon', unit: 'hali' },
  { re: /^কাঁচামরিচ/, id: 'green-chili', en: 'Green chilli', unit: 'kg' },
  { re: /^বেগুন/, id: 'eggplant-begun', en: 'Brinjal (begun)', unit: 'kg' },
  { re: /^শসা/, id: 'cucumber', en: 'Cucumber', unit: 'kg' },
  { re: /^ডিম \(ফার্ম\)/, id: 'egg-farm-red', en: 'Egg (farm)', unit: 'dozen', factor: 3 },
];
// Bangla letters such as য় can be stored composed or decomposed; compare in one form (NFC).
for (const m of TCB_MAP) {
  m.re = new RegExp(m.re.source.normalize('NFC'));
  if (m.unitRe) m.unitRe = new RegExp(m.unitRe.source.normalize('NFC'));
}
const IGNORED_ROWS = /কাগজ|রড|^সয়াবিন তেল \(বোতল\) \| 2 লিটার/;

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const toAsciiDigits = (s) => String(s).replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
const clean = (s) => toAsciiDigits(String(s).normalize('NFC')).replace(/\s+/g, ' ').trim();
const num = (v) => (typeof v === 'number' ? v : Number(clean(v))) || 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function excelSerialToISO(serial) {
  const ms = Date.UTC(1899, 11, 30) + Math.round(serial) * 86400000;
  return new Date(ms).toISOString().slice(0, 10);
}

/**
 * Some gov.bd servers send their certificate without the intermediate CA, which
 * browsers fix by downloading it ("AIA fetching") but Node does not. We do the
 * same as a browser: download the intermediate named in the certificate and add
 * it to the trusted set. Verification stays ON — the intermediate must still
 * chain to a trusted root, so a forged one would be rejected.
 */
const extraCAs = [];

function rawGet(url, redirects = 5) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https:') ? https : http;
    const opts = { headers: { 'User-Agent': USER_AGENT }, timeout: 60000 };
    if (extraCAs.length) opts.ca = [...tls.rootCertificates, ...extraCAs];
    const req = lib.get(url, opts, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirects > 0) {
        res.resume();
        resolve(rawGet(new URL(res.headers.location, url).toString(), redirects - 1));
        return;
      }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks) }));
    });
    req.on('timeout', () => req.destroy(new Error(`Timeout for ${url}`)));
    req.on('error', reject);
  });
}

async function addMissingIntermediate(url) {
  const { hostname } = new URL(url);
  const issuerUrl = await new Promise((resolve, reject) => {
    const sock = tls.connect(443, hostname, { servername: hostname, rejectUnauthorized: false }, () => {
      const info = sock.getPeerCertificate().infoAccess;
      sock.end();
      resolve(info?.['CA Issuers - URI']?.[0]);
    });
    sock.on('error', reject);
  });
  if (!issuerUrl) return false;
  const { status, body } = await rawGet(issuerUrl);
  if (status !== 200) return false;
  const pem = new crypto.X509Certificate(body).toString();
  if (extraCAs.includes(pem)) return false;
  extraCAs.push(pem);
  return true;
}

async function httpGet(url, asBuffer = false) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const { status, body } = await rawGet(url);
      if (status !== 200) throw new Error(`HTTP ${status} for ${url}`);
      return asBuffer ? body : body.toString('utf8');
    } catch (err) {
      if (err.code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' && (await addMissingIntermediate(url))) continue;
      if (attempt === 3) throw err;
      await sleep(5000 * attempt);
    }
  }
}

/** Parse a TCB daily retail price workbook into price items. */
export function parseTcbWorkbook(buffer) {
  const wb = XLSX.read(buffer, { type: 'buffer' });
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' });

  // Report date: the header row holds Excel date serials for "today", "1 week ago", …
  let reportDate = null;
  for (const r of rows.slice(0, 12)) {
    if (typeof r[2] === 'number' && r[2] > 40000 && r[2] < 60000) {
      reportDate = excelSerialToISO(r[2]);
      break;
    }
  }
  if (!reportDate) {
    const dateCell = rows.slice(0, 12).flat().map(clean).find((c) => /তারিখ/.test(c));
    const m = dateCell && dateCell.match(/(\d{2})-(\d{2})-(\d{4})/);
    if (m) reportDate = `${m[3]}-${m[2]}-${m[1]}`;
  }
  if (!reportDate) throw new Error('Could not find the report date in the TCB sheet');

  let markets = [];
  const items = [];
  const unmapped = [];
  const seen = new Set();
  for (const r of rows) {
    const name = clean(r[0]);
    if (!name) continue;
    if (/যে সকল বাজার/.test(name)) {
      markets = clean(r.slice(1).join(' ')).replace(/।$/, '').split(/[,،]/).map((s) => s.trim()).filter(Boolean);
      break; // everything after this is a repeat summary and the distribution list
    }
    const unitBn = clean(r[1]);
    const min = num(r[2]);
    const max = num(r[3]);
    if (!unitBn || (!min && !max)) continue; // section headers, or item not in market today (TCB shows 0)

    const rule = TCB_MAP.find((m) => m.re.test(name) && (!m.unitRe || m.unitRe.test(unitBn)));
    if (!rule) {
      unmapped.push(`${name} | ${unitBn}`);
      continue;
    }
    if (seen.has(rule.id)) continue;
    seen.add(rule.id);

    const f = rule.factor ?? 1;
    const pair = (a, b) => {
      const lo = Math.round(num(a) * f);
      const hi = Math.round(num(b) * f);
      return lo || hi ? { min: lo, max: hi } : null;
    };
    const today = pair(r[2], r[3]);
    items.push({
      foodId: rule.id,
      nameBn: name,
      nameEn: rule.en,
      unit: rule.unit,
      unitBn,
      priceMin: today.min,
      priceMax: today.max,
      priceAvg: Math.round((today.min + today.max) / 2),
      weekAgo: pair(r[4], r[5]),
      monthAgo: pair(r[6], r[7]),
      yearAgo: pair(r[9], r[10]),
      reportDate,
      status: 'fresh',
    });
  }
  // The non-food rows (paper, steel rods) are expected to be unmapped.
  return { reportDate, markets, items, unmapped: unmapped.filter((u) => !IGNORED_ROWS.test(u.normalize('NFC'))) };
}

function readJSON(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

/** Keep the last good value for any item whose new price jumps implausibly or that disappeared. */
function validateAgainstPrevious(parsed, previous) {
  const prevById = new Map((previous?.items ?? []).map((i) => [i.foodId, i]));
  const rejected = [];
  const items = parsed.items.map((item) => {
    const prev = prevById.get(item.foodId);
    const bad =
      item.priceMin > item.priceMax ||
      item.priceAvg <= 0 ||
      (prev && prev.status === 'fresh' && Math.abs(item.priceAvg - prev.priceAvg) / prev.priceAvg > MAX_DAILY_CHANGE);
    if (bad && prev) {
      rejected.push({ foodId: item.foodId, got: item.priceAvg, kept: prev.priceAvg });
      return { ...prev, status: 'stale' };
    }
    return item;
  });
  // Items TCB skipped today (e.g. hilsa out of season) stay visible as "last known".
  for (const [id, prev] of prevById) {
    if (!items.some((i) => i.foodId === id)) items.push({ ...prev, status: 'stale' });
  }
  return { items, rejected };
}

function addToHistory(history, reportDate, items) {
  history[reportDate] = Object.fromEntries(
    items.filter((i) => i.status === 'fresh').map((i) => [i.foodId, i.priceAvg]),
  );
  const dates = Object.keys(history).sort().reverse().slice(0, HISTORY_DAYS);
  return Object.fromEntries(dates.sort().map((d) => [d, history[d]]));
}

async function listReportFiles() {
  const html = await httpGet(LISTING_URL);
  const links = [...html.matchAll(/href="(https:\/\/[^"]+office-tcb\/[^"]+\.xlsx)"/g)].map((m) => m[1]);
  return [...new Set(links)];
}

function writeIfChanged(file, text) {
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text) return false;
  fs.writeFileSync(file, text);
  return true;
}

async function main() {
  const args = process.argv.slice(2);
  const fileArg = args.includes('--file') ? args[args.indexOf('--file') + 1] : null;
  const backfill = args.includes('--backfill') ? Number(args[args.indexOf('--backfill') + 1]) : 0;

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const previous = readJSON(LATEST_FILE, null);
  let history = readJSON(HISTORY_FILE, {});

  let reports = [];
  if (fileArg) {
    reports.push({ url: path.resolve(fileArg), buffer: fs.readFileSync(fileArg) });
  } else {
    const links = await listReportFiles();
    if (!links.length) throw new Error('No TCB report files found on the listing page — the page layout may have changed');
    for (const url of links.slice(0, Math.max(1, backfill))) {
      reports.push({ url, buffer: await httpGet(url, true) });
      await sleep(2000);
    }
  }

  const parsedReports = reports
    .map((r) => {
      try {
        return { ...parseTcbWorkbook(r.buffer), url: r.url };
      } catch (err) {
        console.warn(`Skipping ${r.url}: ${err.message}`);
        return null;
      }
    })
    .filter(Boolean)
    .sort((a, b) => (a.reportDate < b.reportDate ? 1 : -1));
  if (!parsedReports.length) throw new Error('No TCB report could be parsed');

  for (const p of parsedReports.slice(1)) history = addToHistory(history, p.reportDate, p.items);

  const newest = parsedReports[0];
  if (newest.items.length < 15) throw new Error(`Only ${newest.items.length} items parsed — refusing to overwrite good data`);
  if (previous && previous.reportDate > newest.reportDate) {
    console.log(`Newest TCB report (${newest.reportDate}) is older than stored data (${previous.reportDate}); nothing to do.`);
    return;
  }

  const { items, rejected } = validateAgainstPrevious(newest, previous);
  history = addToHistory(history, newest.reportDate, items);

  const latest = {
    source: 'TCB',
    sourceName: 'Trading Corporation of Bangladesh (TCB) — Dhaka daily retail market price',
    sourceNameBn: 'টিসিবি — ঢাকা মহানগরীর দৈনিক খুচরা বাজারদর',
    sourceUrl: LISTING_URL,
    fileUrl: newest.url.startsWith('http') ? newest.url : undefined,
    reportDate: newest.reportDate,
    fetchedAt: new Date().toISOString(),
    location: 'Dhaka',
    markets: newest.markets,
    items: items.sort((a, b) => a.foodId.localeCompare(b.foodId)),
    rejected,
    unmapped: newest.unmapped,
  };
  // Only touch files when the data changed, so scheduled re-runs don't create empty commits.
  const sameData = previous && JSON.stringify({ ...latest, fetchedAt: previous.fetchedAt }) === JSON.stringify(previous);
  if (!sameData) fs.writeFileSync(LATEST_FILE, JSON.stringify(latest, null, 2) + '\n');
  writeIfChanged(HISTORY_FILE, JSON.stringify(history, null, 1) + '\n');
  if (sameData) console.log(`TCB ${newest.reportDate} is unchanged since the last run.`);

  console.log(
    `TCB ${newest.reportDate}: ${items.filter((i) => i.status === 'fresh').length} fresh, ` +
      `${items.filter((i) => i.status === 'stale').length} stale, ${rejected.length} rejected, ` +
      `${newest.unmapped.length} unmapped${newest.unmapped.length ? ` (${newest.unmapped.join('; ')})` : ''}. ` +
      `History: ${Object.keys(history).length} days.`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`TCB price fetch failed: ${err.message}`);
    process.exit(1);
  });
}
