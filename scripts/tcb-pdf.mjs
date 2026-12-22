/**
 * Reader for TCB's daily price PDF.
 *
 * Since December 2026 TCB posts its daily list as a scanned PDF (a picture of the
 * signed printout) instead of an Excel sheet. This module finds the table grid in
 * each page picture and reads every cell on its own with Tesseract OCR (Bangla).
 *
 * It only reports what it read. The caller decides which numbers it trusts
 * (see parseTcbPdf in fetch-tcb-prices.mjs): a misread digit must never become a price.
 */
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const sharp = require('sharp');
const { createWorker, PSM } = require('tesseract.js');

// Language data (downloaded once from the tesseract.js CDN) is cached outside git.
const CACHE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../node_modules/.cache/tesseract');
const DARK = 160; // grey level below which a pixel counts as ink or grid line
const INK = 110; // stricter level used to decide whether a cell is empty

/** The JPEG page pictures inside a scanned PDF, in file order. */
export function pdfPageImages(pdf) {
  const pages = [];
  let i = 0;
  while ((i = pdf.indexOf('/DCTDecode', i)) >= 0) {
    let start = pdf.indexOf('stream', i) + 6;
    if (pdf[start] === 13) start++;
    if (pdf[start] === 10) start++;
    const end = pdf.indexOf('endstream', start);
    if (end < 0) break;
    const jpg = pdf.subarray(start, end);
    if (jpg[0] === 0xff && jpg[1] === 0xd8) pages.push(jpg);
    i = end;
  }
  return pages;
}

/**
 * Scans are often a little crooked; then a column rule drifts across pixel columns
 * and is not found. Try small rotations and keep the one whose rows of ink line up
 * best (sharpest horizontal profile). Returns the straightened page as raw grey pixels.
 */
async function straighten(jpg) {
  const small = await sharp(jpg).grayscale().resize({ width: 1000 }).raw().toBuffer({ resolveWithObject: true });
  const smallImg = () => sharp(small.data, { raw: small.info });
  let best = { angle: 0, score: -1 };
  for (let tenths = -20; tenths <= 20; tenths++) {
    const angle = tenths / 10;
    const { data, info } = await smallImg().rotate(angle, { background: '#ffffff' }).grayscale().raw().toBuffer({ resolveWithObject: true });
    const ch = info.channels;
    let score = 0;
    for (let y = 0; y < info.height; y++) {
      let n = 0;
      for (let x = 0; x < info.width; x++) if (data[(y * info.width + x) * ch] < DARK) n++;
      score += n * n;
    }
    if (score > best.score) best = { angle, score };
  }
  let img = sharp(jpg).grayscale();
  if (best.angle !== 0) img = img.rotate(best.angle, { background: '#ffffff' });
  const { data, info } = await img.grayscale().raw().toBuffer({ resolveWithObject: true });
  // Keep one grey channel.
  const px = info.channels === 1 ? data : Buffer.from(Array.from({ length: info.width * info.height }, (_, i) => data[i * info.channels]));
  return { px, W: info.width, H: info.height, angle: best.angle };
}

/** Group sorted indices into runs: [[start, end], …] (gaps of up to 3 px join). */
function runs(idx) {
  const out = [];
  for (const i of idx) {
    const last = out[out.length - 1];
    if (last && i - last[1] <= 3) last[1] = i;
    else out.push([i, i]);
  }
  return out;
}

/** Longest stretch of ink along a line, allowing small breaks in a scanned rule. */
function longestRun(isDark, n) {
  let best = 0, cur = 0, gap = 0;
  for (let i = 0; i < n; i++) {
    if (isDark(i)) { cur += gap + 1; gap = 0; }
    else if (cur && gap < 6) gap++;
    else { cur = 0; gap = 0; }
    if (cur > best) best = cur;
  }
  return best;
}

/** Find the tables on one page: their rows, and the column edges within each row. */
function findTables(px, W, H) {
  const dark = (x, y) => px[y * W + x] < DARK;
  const rowIdx = [];
  for (let y = 0; y < H; y++) if (longestRun((x) => dark(x, y), W) >= 0.3 * W) rowIdx.push(y);
  const hlines = runs(rowIdx);

  // Rules closer than 130 px belong to the same table.
  const groups = [];
  for (const l of hlines) {
    const g = groups[groups.length - 1];
    if (g && l[0] - g[g.length - 1][1] < 130) g.push(l);
    else groups.push([l]);
  }

  // Column rules are found row by row: a row is ~45 px tall, so a crooked scan barely
  // moves a rule inside it. A rule is a pixel column that is dark for 85% of the row.
  const rowRules = (a, b) => {
    const idx = [];
    for (let x = 0; x < W; x++) {
      let n = 0;
      for (let y = a; y <= b; y++) if (px[y * W + x] < 190) n++;
      if (n >= 0.85 * (b - a + 1)) idx.push(x);
    }
    return runs(idx);
  };
  const tables = [];
  for (const g of groups) {
    if (g.length < 4) continue;
    const rows = [];
    for (let r = 0; r + 1 < g.length; r++) {
      const y0 = g[r][1] + 1, y1 = g[r + 1][0] - 1;
      if (y1 - y0 >= 25) rows.push({ y0, y1, rules: rowRules(y0, y1) });
    }
    // The table's column count is the most common one; rows with merged cells (headers,
    // the market list) or a broken rule borrow the rules of the nearest complete row.
    const counts = new Map();
    for (const r of rows) counts.set(r.rules.length, (counts.get(r.rules.length) ?? 0) + 1);
    const [ruleCount] = [...counts].sort((p, q) => q[1] - p[1])[0] ?? [0];
    const full = rows.filter((r) => r.rules.length === ruleCount);
    for (const r of rows) {
      if (r.rules.length === ruleCount) continue;
      r.rules = full.reduce((best, f) => (Math.abs(f.y0 - r.y0) < Math.abs(best.y0 - r.y0) ? f : best)).rules;
    }
    tables.push({ columns: ruleCount - 1, rows });
  }
  return tables;
}

/**
 * Open a TCB PDF and read its tables.
 * Returns { tables: [{ columns, rows: [{ cells: [text, …], box(i) }] }], reread(row, i), close() }.
 * Text cells use the normal Bangla model; number cells allow only Bangla digits, comma and dash.
 */
export async function readTcbPdf(pdf) {
  const pages = pdfPageImages(pdf);
  if (!pages.length) throw new Error('No page pictures found in the TCB PDF');
  const opts = { cachePath: CACHE, logger: () => {} };
  const textOcr = await createWorker('ben', 1, opts);
  await textOcr.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_LINE });
  const numOcr = await createWorker('ben', 1, opts);
  await numOcr.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_LINE, tessedit_char_whitelist: '০১২৩৪৫৬৭৮৯,-' });

  async function ocr(page, box, worker, variant) {
    const [x0, x1, y0, y1] = box;
    const left = x0 + 4, top = y0 + 3, width = x1 - x0 - 8, height = y1 - y0 - 6;
    if (width < 10 || height < 10) return '';
    let ink = 0;
    for (let y = top; y < top + height; y++) for (let x = left; x < left + width; x++) if (page.px[y * page.W + x] < INK) ink++;
    if (ink < 25) return '';
    let img = sharp(page.px, { raw: { width: page.W, height: page.H, channels: 1 } }).extract({ left, top, width, height });
    // Two different clean-ups, so a second reading is not just the first one repeated.
    img = variant === 0 ? img.threshold(170) : img.resize({ width: Math.round(width * 1.6) }).normalise();
    const png = await img.extend({ top: 20, bottom: 20, left: 20, right: 20, background: '#ffffff' }).withMetadata({ density: 300 }).png().toBuffer();
    const { data } = await worker.recognize(png);
    return data.text.replace(/\s+/g, ' ').trim();
  }

  const tables = [];
  try {
    for (const jpg of pages) {
      const page = await straighten(jpg);
      for (const t of findTables(page.px, page.W, page.H)) {
        const { columns } = t;
        if (columns !== 12 && columns !== 8) continue; // main price table, or the "changed this week" table
        const rows = [];
        for (const { y0, y1, rules } of t.rows) {
          const box = (c) => [rules[c][1] + 1, rules[c + 1][0] - 1, y0, y1];
          const cells = [];
          for (let c = 0; c < columns; c++) {
            const isNumber = c >= 2 && c !== 8 && c !== 11 && !(columns === 8 && c >= 6);
            const isPercentOrNote = c === 8 || c === 11 || (columns === 8 && c >= 6);
            cells.push(isPercentOrNote ? '' : await ocr(page, box(c), isNumber ? numOcr : textOcr, 0));
          }
          rows.push({ cells, page, box });
        }
        tables.push({ columns, rows });
      }
    }
  } catch (err) {
    await textOcr.terminate();
    await numOcr.terminate();
    throw err;
  }

  return {
    tables,
    /** A second, differently prepared reading of a number cell. */
    reread: (row, c) => ocr(row.page, row.box(c), numOcr, 1),
    close: async () => {
      await textOcr.terminate();
      await numOcr.terminate();
    },
  };
}
