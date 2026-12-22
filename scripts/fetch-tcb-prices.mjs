#!/usr/bin/env node
/**
 * Daily price fetcher — Trading Corporation of Bangladesh (TCB)
 *
 * TCB publishes a free, public list every working day with Dhaka retail
 * prices (today / 1 week ago / 1 month ago / 1 year ago) for ~50 essentials:
 * https://tcb.gov.bd/pages/daily-rmps
 * It used to be an Excel sheet; since December 2026 it is a scanned PDF, read
 * with OCR (scripts/tcb-pdf.mjs). Both formats are supported.
 *
 * This script fetches it openly: honest User-Agent, one listing request plus one
 * file per report, a pause between requests. It never invents or clamps values —
 * an item whose price looks wrong keeps its last good value and is marked stale.
 *
 * Usage:
 *   node scripts/fetch-tcb-prices.mjs              # newest report
 *   node scripts/fetch-tcb-prices.mjs --backfill 10 # also add the last 10 reports to history
 *   node scripts/fetch-tcb-prices.mjs --file path.xlsx  # parse a local file (testing)
 *   node scripts/fetch-tcb-prices.mjs --file path.pdf --date 2026-12-21
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import https from 'node:https';
import tls from 'node:tls';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { readTcbPdf } from './tcb-pdf.mjs';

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

/**
 * Every row TCB prints, exactly as printed ("name | unit", digits in ASCII).
 * OCR text is matched to the closest of these, then TCB_MAP applies as for Excel.
 */
const TCB_ROWS = [
  'চাল সুগন্ধী (পোলাও) | প্রতি কেজি', 'চাল সুগন্ধী (পোলাও) | প্রতি কেজি প্যাঃ', 'চাল সরু (নাজির) | প্রতি কেজি',
  'চাল সরু (মিনিকেট) | প্রতি কেজি', 'চাল (মাঝারী)(পাইজাম) | প্রতি কেজি', 'চাল (মাঝারী)(আটাশ) | প্রতি কেজি',
  'চাল (মোটা)/স্বর্ণা/চায়না ইরি | প্রতি কেজি', 'আটা সাদা (খোলা) | প্রতি কেজি', 'আটা (প্যাকেট) | প্রতি কেজি প্যাঃ',
  'ময়দা (খোলা) | প্রতি কেজি', 'ময়দা (প্যাকেট) | প্রতি কেজি প্যাঃ', 'সয়াবিন তেল (লুজ) | প্রতি লিটার',
  'সয়াবিন তেল (বোতল) | 5 লিটার', 'সয়াবিন তেল (বোতল) | 2 লিটার', 'সয়াবিন তেল (বোতল) | 1 লিটার',
  'পাম অয়েল (লুজ) | প্রতি লিটার', 'সুপার পাম অয়েল (লুজ) | প্রতি লিটার', 'রাইস ব্রান তেল (বোতল) | 5 লিটার',
  'মশুর ডাল (বড় দানা) | প্রতি কেজি', 'মশুর ডাল (মাঝারী দানা) | প্রতি কেজি', 'মশুর ডাল (ছোট দানা) | প্রতি কেজি',
  'মুগ ডাল (মানভেদে) | প্রতি কেজি', 'এ্যাংকর ডাল | প্রতি কেজি', 'ছোলা (মানভেদে) | প্রতি কেজি', 'আলু (পুরাতন) | প্রতি কেজি',
  'পিঁয়াজ (দেশী) | প্রতি কেজি', 'পিঁয়াজ (আমদানি) | প্রতি কেজি', 'রসুন (দেশী) | প্রতি কেজি', 'রসুন (আমদানি) | প্রতি কেজি',
  'শুকনা মরিচ (দেশী) | প্রতি কেজি', 'শুকনা মরিচ (আমদানি) | প্রতি কেজি', 'হলুদ (দেশী) | প্রতি কেজি',
  'হলুদ (আমদানি) | প্রতি কেজি', 'আদা (দেশী) | প্রতি কেজি', 'আদা (আমদানি) | প্রতি কেজি', 'জিরা | প্রতি কেজি',
  'দারুচিনি | প্রতি কেজি', 'লবঙ্গ | প্রতি কেজি', 'এলাচ(ছোট) | প্রতি কেজি', 'ধনে | প্রতি কেজি', 'তেজপাতা | প্রতি কেজি',
  'রুই | প্রতি কেজি', 'পাঙ্গাস | প্রতি কেজি', 'ইলিশ (ওজন ভেদে) | প্রতি কেজি', 'গরু | প্রতি কেজি', 'খাসী | প্রতি কেজি',
  'মুরগী (ব্রয়লার) | প্রতি কেজি', 'মুরগী (সোনালী) | প্রতি কেজি', 'মুরগী (দেশী) | প্রতি কেজি', 'ডানো | 1 কেজি',
  'ডিপ্লোমা (নিউজিল্যান্ড) | 1 কেজি', 'ফ্রেশ | 1 কেজি', 'মার্কস | 1 কেজি', 'চিনি | প্রতি কেজি',
  // Dates are printed under either name (renamed in December 2026).
  'খেজুর (সাধারণ মানের) | প্রতি কেজি', 'খেজুর (জাহেদী,ডিগলেট নুর,বরই) | প্রতি কেজি',
  'লবণ (প্যাঃ)আয়োডিনযুক্ত | প্রতি কেজি', 'লেবু | প্রতি হালি',
  'কাঁচামরিচ | প্রতি কেজি', 'বেগুন | প্রতি কেজি', 'শসা | প্রতি কেজি', 'ডিম (ফার্ম) | প্রতি হালি',
  'লেখার কাগজ(সাদা) | প্রতি দিস্তা', 'এম,এস রড (60 গ্রেড) | প্রতি মেঃটন', 'এম,এস রড (40 গ্রেড) | প্রতি মেঃটন',
].map((row) => {
  const [name, unit] = row.split(' | ');
  return { name, unit, nameKey: textKey(name), unitKey: textKey(unit), digits: digitsOf(unit) };
});

/**
 * Comparison key for OCR'd Bangla: letters only. Vowel signs, hasanta, nukta and
 * chandrabindu are dropped because OCR confuses them most (ি/ী/া).
 */
function textKey(s) {
  return clean(s)
    .replace(/[\u0981-\u0983\u09BC\u09BE-\u09CD\u09D7\u200C\u200D]/g, '')
    .replace(/[^\u0980-\u09FF]/g, '');
}
function digitsOf(s) {
  return (clean(s).match(/\d+/g) ?? []).join(',');
}
function editDistance(a, b) {
  const A = [...a], B = [...b];
  let prev = Array.from({ length: B.length + 1 }, (_, j) => j);
  for (let i = 1; i <= A.length; i++) {
    const cur = [i];
    for (let j = 1; j <= B.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[B.length];
}

/**
 * Match OCR'd rows to the printed rows. TCB prints its rows in a fixed order, so
 * the match is an in-order alignment (like a diff): a row may only match a printed
 * row that comes after the previous match. That keeps one-letter-apart names
 * (গরু / জিরা, ধনে / চিনি) from being swapped. Returns the printed row or null per OCR row.
 */
export function alignRows(texts) {
  const t = texts.map(({ name, unit }) => ({ nameKey: textKey(name), unitKey: textKey(unit), digits: digitsOf(unit) }));
  const n = t.length, m = TCB_ROWS.length;
  const cost = (i, j) => {
    const a = t[i], r = TCB_ROWS[j];
    if (!a.nameKey || a.digits !== r.digits) return Infinity; // pack sizes (5/2/1 litre) must match exactly; stray digits in names are OCR noise
    const dn = editDistance(a.nameKey, r.nameKey);
    const du = editDistance(a.unitKey, r.unitKey);
    if (dn > Math.max(1, Math.ceil(0.34 * r.nameKey.length)) || du > Math.max(2, Math.round(0.4 * r.unitKey.length))) return Infinity;
    return (dn + du) / (r.nameKey.length + r.unitKey.length);
  };
  const SKIP_OCR = 1, SKIP_PRINTED = 0.2; // a printed row may be missing on some days
  const D = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j * SKIP_PRINTED : j === 0 ? i * SKIP_OCR : 0)));
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      D[i][j] = Math.min(D[i - 1][j] + SKIP_OCR, D[i][j - 1] + SKIP_PRINTED, D[i - 1][j - 1] + cost(i - 1, j - 1));
  const out = new Array(n).fill(null);
  for (let i = n, j = m; i > 0 && j > 0; ) {
    if (D[i][j] === D[i - 1][j - 1] + cost(i - 1, j - 1)) { out[i - 1] = TCB_ROWS[j - 1]; i--; j--; }
    else if (D[i][j] === D[i - 1][j] + SKIP_OCR) i--;
    else j--;
  }
  return out;
}

/**
 * Possible values of an OCR'd number cell. 0 means "not in the market" (a dash).
 * A thousands comma is sometimes read as ১, so "১১০০০" may also be 1,000.
 */
export function numberReadings(text) {
  const t = clean(text);
  if (!t || /^[-–]+$/.test(t)) return [0];
  const digits = t.replace(/[^0-9]/g, '');
  if (!digits) return [];
  const out = [Number(digits)];
  if (digits.length >= 5 && digits[1] === '1') out.push(Number(digits[0] + digits.slice(2)));
  return out;
}

/**
 * Parse a scanned TCB PDF. Today's min and max are each accepted only when a second
 * number backs them: the same row's week-ago or month-ago price, the "changed this
 * week" table on page 2, the last stored TCB price, or (failing those) two readings of
 * the cell prepared in different ways that give the same number. Anything else is left
 * out, so the item keeps its last good price and is marked stale.
 */
export async function parseTcbPdf(buffer, reportDate, previous) {
  const doc = await readTcbPdf(buffer);
  const prevById = new Map((previous?.items ?? []).map((i) => [i.foodId, i]));
  const items = [];
  const unmapped = [];
  const unconfirmed = [];
  const seen = new Set();
  const isDate = (s) => /\d\s*-\s*\d/.test(clean(s));
  try {
    // "Changed this week" table: today's min/max printed a second time.
    const changed = new Map();
    const changeRows = doc.tables.filter((t) => t.columns === 8).flatMap((t) => t.rows);
    alignRows(changeRows.map((r) => ({ name: r.cells[0], unit: r.cells[1] }))).forEach((printed, k) => {
      if (printed) changed.set(printed, [numberReadings(changeRows[k].cells[2]), numberReadings(changeRows[k].cells[3])]);
    });

    const main = doc.tables.filter((t) => t.columns === 12).flatMap((t) => t.rows);
    const printedRows = alignRows(main.map((r) => ({ name: r.cells[0], unit: r.cells[1] })));
    for (const [k, row] of main.entries()) {
      const [nameText, unitText] = row.cells;
      // Number cells: 2,3 today · 4,5 week ago · 6,7 month ago · 9,10 year ago (8 and 11 are % change).
      const first = new Map([2, 3, 4, 5, 6, 7, 9, 10].map((c) => [c, numberReadings(row.cells[c])]));
      if (!first.get(2).length || !first.get(3).length || isDate(row.cells[2])) continue; // header or section title
      const printed = printedRows[k];
      if (!printed) {
        if (textKey(nameText).length >= 2) unmapped.push(`OCR: ${clean(nameText)} | ${clean(unitText)}`);
        continue;
      }
      const name = clean(printed.name);
      const unitBn = clean(printed.unit);
      if (first.get(2).includes(0) && first.get(3).includes(0)) continue; // not in the market today
      const rule = TCB_MAP.find((m) => m.re.test(name) && (!m.unitRe || m.unitRe.test(unitBn)));
      if (!rule) {
        if (!IGNORED_ROWS.test(`${name} | ${unitBn}`)) unmapped.push(`${name} | ${unitBn}`);
        continue;
      }
      if (seen.has(rule.id)) continue; // e.g. Nazirshail is listed before Miniket; the first row counts
      seen.add(rule.id);
      const f = rule.factor ?? 1;
      const prev = prevById.get(rule.id);

      const reads = new Map(first);
      // All readings of today's min (side 0) or max (side 1) that another number backs up.
      const backed = (c, side) => {
        const refs = [...reads.get(side ? 5 : 4), ...reads.get(side ? 7 : 6), ...(changed.get(printed)?.[side] ?? [])];
        return reads.get(c).filter((v) => v > 0 && (refs.includes(v) || (prev && Math.round(v * f) === (side ? prev.priceMax : prev.priceMin))));
      };
      // TCB's max is never more than 4× its min; a misread comma (১,৯০০ → ১১৯০০) is.
      const choose = (mins, maxs) => {
        for (const lo of mins) for (const hi of maxs) if (lo <= hi && hi <= 4 * lo) return [lo, hi];
        return [];
      };
      let [min, max] = choose(backed(2, 0), backed(3, 1));
      if (min === undefined) {
        // Read the row's numbers once more, prepared differently, and try again.
        const second = new Map();
        for (const c of [2, 3, 4, 5, 6, 7]) {
          second.set(c, numberReadings(await doc.reread(row, c)));
          reads.set(c, [...new Set([...first.get(c), ...second.get(c)])]);
        }
        // Last resort: both readings of the cell give the same number.
        const agree = (c) => (first.get(c)[0] > 0 && first.get(c)[0] === second.get(c)[0] ? [first.get(c)[0]] : []);
        const or = (list, c) => (list.length ? list : agree(c));
        [min, max] = choose(or(backed(2, 0), 2), or(backed(3, 1), 3));
      }
      if (min === undefined || max === undefined || min > max) {
        unconfirmed.push(`${name} | ${unitBn} (read ${reads.get(2).join('/')}–${reads.get(3).join('/')})`);
        continue;
      }

      const avg = (min + max) / 2;
      const ok = (v) => v > avg / 3 && v < avg * 3;
      const pick = (c) => reads.get(c).find((v) => v === min || v === max) ?? reads.get(c).find(ok);
      const pair = (cMin, cMax) => {
        const lo = pick(cMin);
        const hi = pick(cMax);
        if (!ok(lo) || !ok(hi) || lo > hi) return null; // unreadable or a dash: show nothing rather than a guess
        return { min: Math.round(lo * f), max: Math.round(hi * f) };
      };
      items.push({
        foodId: rule.id,
        nameBn: name,
        nameEn: rule.en,
        unit: rule.unit,
        unitBn,
        priceMin: Math.round(min * f),
        priceMax: Math.round(max * f),
        priceAvg: Math.round(avg * f),
        weekAgo: pair(4, 5),
        monthAgo: pair(6, 7),
        yearAgo: pair(9, 10),
        reportDate,
        status: 'fresh',
      });
    }
  } finally {
    await doc.close();
  }
  return { reportDate, markets: previous?.markets ?? [], items, unmapped, unconfirmed };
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

/** Report links on the listing page, newest first, with the date shown next to each. */
async function listReportFiles() {
  const html = await httpGet(LISTING_URL);
  const out = [];
  for (const [tr] of html.matchAll(/<tr[\s\S]*?<\/tr>/g)) {
    const link = tr.match(/href="(https:\/\/[^"]+office-tcb\/[^"]+\.(?:xlsx|pdf))"/);
    if (!link || out.some((r) => r.url === link[1])) continue;
    const d = tr.replace(/<[^>]+>/g, ' ').match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/); // shown as month/day/year
    const date = d ? `${d[3]}-${d[1].padStart(2, '0')}-${d[2].padStart(2, '0')}` : null;
    out.push({ url: link[1], date });
  }
  return out;
}

function writeIfChanged(file, text) {
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text) return false;
  fs.writeFileSync(file, text);
  return true;
}

async function parseReport(r, previous) {
  if (/\.pdf$/i.test(r.url)) {
    if (!r.date) throw new Error('no report date for this PDF (use --date YYYY-MM-DD with --file)');
    return parseTcbPdf(r.buffer, r.date, previous);
  }
  return parseTcbWorkbook(r.buffer);
}

async function main() {
  const args = process.argv.slice(2);
  const arg = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
  const fileArg = arg('--file');
  const backfill = Number(arg('--backfill') ?? 0);

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const previous = readJSON(LATEST_FILE, null);
  let history = readJSON(HISTORY_FILE, {});

  let reports = [];
  if (fileArg) {
    reports.push({ url: path.resolve(fileArg), date: arg('--date'), buffer: fs.readFileSync(fileArg) });
  } else {
    const links = await listReportFiles();
    if (!links.length) throw new Error('No TCB report files found on the listing page — the page layout may have changed');
    for (const link of links.slice(0, Math.max(1, backfill))) {
      reports.push({ ...link, buffer: await httpGet(link.url, true) });
      await sleep(2000);
    }
  }

  // Oldest first, so each report is checked against the one before it.
  reports.reverse();
  let current = previous;
  let changedAny = false;
  for (const [n, r] of reports.entries()) {
    const isNewest = n === reports.length - 1;
    let parsed;
    try {
      parsed = await parseReport(r, current);
    } catch (err) {
      if (isNewest && !changedAny) throw err;
      console.warn(`Skipping ${r.url}: ${err.message}`);
      continue;
    }
    if (current && current.reportDate > parsed.reportDate) {
      history = addToHistory(history, parsed.reportDate, parsed.items); // older than what we have: history only
      continue;
    }
    if (parsed.items.length < 15) {
      const msg = `TCB ${parsed.reportDate}: only ${parsed.items.length} items read — refusing to overwrite good data`;
      if (isNewest && !changedAny) throw new Error(msg);
      console.warn(msg);
      continue;
    }
    const { items, rejected } = validateAgainstPrevious(parsed, current);
    history = addToHistory(history, parsed.reportDate, items);
    current = {
      source: 'TCB',
      sourceName: 'Trading Corporation of Bangladesh (TCB) — Dhaka daily retail market price',
      sourceNameBn: 'টিসিবি — ঢাকা মহানগরীর দৈনিক খুচরা বাজারদর',
      sourceUrl: LISTING_URL,
      fileUrl: r.url.startsWith('http') ? r.url : undefined,
      reportDate: parsed.reportDate,
      fetchedAt: new Date().toISOString(),
      location: 'Dhaka',
      markets: parsed.markets,
      items: items.sort((a, b) => a.foodId.localeCompare(b.foodId)),
      rejected,
      unmapped: parsed.unmapped,
      ...(parsed.unconfirmed ? { unconfirmed: parsed.unconfirmed } : {}),
    };
    changedAny = true;
    console.log(
      `TCB ${parsed.reportDate}: ${items.filter((i) => i.status === 'fresh').length} fresh, ` +
        `${items.filter((i) => i.status === 'stale').length} stale, ${rejected.length} rejected, ` +
        `${parsed.unmapped.length} unmapped${parsed.unmapped.length ? ` (${parsed.unmapped.join('; ')})` : ''}` +
        (parsed.unconfirmed?.length ? `, ${parsed.unconfirmed.length} unconfirmed (${parsed.unconfirmed.join('; ')})` : '') +
        '.',
    );
  }
  if (!changedAny) {
    writeIfChanged(HISTORY_FILE, JSON.stringify(history, null, 1) + '\n');
    console.log(`Newest TCB report is not newer than stored data (${previous?.reportDate}); nothing to do.`);
    return;
  }

  // Only touch files when the data changed, so re-runs don't create empty commits.
  const sameData = previous && JSON.stringify({ ...current, fetchedAt: previous.fetchedAt }) === JSON.stringify(previous);
  if (!sameData) fs.writeFileSync(LATEST_FILE, JSON.stringify(current, null, 2) + '\n');
  writeIfChanged(HISTORY_FILE, JSON.stringify(history, null, 1) + '\n');
  console.log(sameData ? `TCB ${current.reportDate} is unchanged since the last run.` : `Saved TCB ${current.reportDate}. History: ${Object.keys(history).length} days.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`TCB price fetch failed: ${err.message}`);
    process.exit(1);
  });
}
