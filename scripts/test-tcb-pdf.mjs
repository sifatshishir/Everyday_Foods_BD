// Checks for the TCB PDF reader's matching rules (no OCR or network needed).
import assert from 'node:assert/strict';
import { alignRows, numberReadings } from './fetch-tcb-prices.mjs';

// OCR text as Tesseract really gave it for 21 Dec 2026, in print order; one-letter-apart names must not swap.
const ocr = [
  ['সয়াবিন তেল (বোতল)', '৫ লিটার'], ['সয়াবিন তেল (বোতল)', '২ লিটার'], ['সয়াবিন তেল (বোতল)', '১ লিটার'],
  ['জরা', 'প্রাত কোজ'], ['দান্নাচান', 'প্রাত কোজ'], ['লবঙ্জ', 'প্রাত কোজ'], ['এলাচ(ছোঢ)', 'প্রাত কোজ'], ['ধনে', 'প্রাত কোজ'],
  ['রুই', 'প্রতি কেজি'], ['পাঙ্গাস', 'প্লরাত কোজ'], ['হালশ (ওজন ভেদে)', 'প্রাত কোজ'], ['গ্রু', 'প্রাত কোজ'], ['খাসা', 'প্রাত কোজ'],
  ['চান', 'প্রাত কোজ'],
];
const got = alignRows(ocr.map(([name, unit]) => ({ name, unit }))).map((r) => r && `${r.name} | ${r.unit}`);
assert.deepEqual(got, [
  'সয়াবিন তেল (বোতল) | 5 লিটার', 'সয়াবিন তেল (বোতল) | 2 লিটার', 'সয়াবিন তেল (বোতল) | 1 লিটার',
  'জিরা | প্রতি কেজি', 'দারুচিনি | প্রতি কেজি', 'লবঙ্গ | প্রতি কেজি', 'এলাচ(ছোট) | প্রতি কেজি', 'ধনে | প্রতি কেজি',
  'রুই | প্রতি কেজি', 'পাঙ্গাস | প্রতি কেজি', 'ইলিশ (ওজন ভেদে) | প্রতি কেজি', 'গরু | প্রতি কেজি', 'খাসী | প্রতি কেজি',
  'চিনি | প্রতি কেজি',
].map((s) => s.normalize('NFC')));
// A pack size that can't be read matches nothing rather than the wrong bottle.
assert.equal(alignRows([{ name: 'সয়াবিন তেল (বোতল)', unit: '? লিটার' }])[0], null);

assert.deepEqual(numberReadings('১,০১৫'), [1015]);
assert.deepEqual(numberReadings('১১০০০'), [11000, 1000]); // comma read as ১
assert.deepEqual(numberReadings('-'), [0]);
assert.deepEqual(numberReadings(''), [0]);
console.log('TCB PDF reader checks passed');
