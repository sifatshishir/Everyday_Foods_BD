/**
 * Text search for foods and recipes, tuned for how people in Bangladesh type:
 * Bangla script, romanised Bangla ("ilish", "elish", "begun") and English, with
 * spelling differences and small typos.
 *
 * No vector search is needed at this size (hundreds of foods/recipes): a word index
 * with spelling folding + edit distance is exact, explainable, instant and free.
 */

const BN_FOLD: [RegExp, string][] = [
  [/[ঁঃ]/g, ''],            // chandrabindu / visarga often skipped
  [/ী/g, 'ি'], [/ূ/g, 'ু'], // long/short vowels used interchangeably
  [/ঈ/g, 'ই'], [/ঊ/g, 'উ'],
  [/[শষ]/g, 'স'], [/ণ/g, 'ন'], [/ঢ়/g, 'র'], [/ড়/g, 'র'], [/য়/g, 'য'], [/ৎ/g, 'ত'],
  [/্‌?/g, ''],              // hasanta / conjunct joiner
];

const LATIN_FOLD: [RegExp, string][] = [
  [/ph/g, 'f'], [/sh/g, 's'], [/ch/g, 'c'], [/kh/g, 'k'], [/gh/g, 'g'], [/bh/g, 'b'],
  [/dh/g, 'd'], [/th/g, 't'], [/jh/g, 'j'], [/w/g, 'o'], [/y/g, 'i'], [/ee/g, 'i'],
  [/oo/g, 'u'], [/z/g, 'j'], [/q/g, 'k'], [/x/g, 'ks'],
  [/(.)\1+/g, '$1'],        // doubled letters: "murgii" → "murgi"
  [/h/g, ''],               // remaining h: "hilsa"/"ilsa", "dhal"/"dal"
  [/^e/, 'i'],              // "elish"/"ilish"
  [/a$/, ''],               // "begun"/"beguna", "dala"
];

/** Lower-case, unify Unicode and spelling variants so similar spellings compare equal. */
export function foldText(text: string): string {
  let s = text.normalize('NFC').toLowerCase();
  for (const [re, to] of BN_FOLD) s = s.replace(re, to);
  return s.replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
}

function foldWord(w: string): string {
  if (!/^[a-z0-9]+$/.test(w)) return w; // Bangla already folded
  let s = w;
  for (const [re, to] of LATIN_FOLD) s = s.replace(re, to);
  return s || w;
}

const STOP_WORDS = new Set([
  'and', 'or', 'with', 'the', 'a', 'of', 'recipe', 'recipes', 'how', 'to', 'make', 'cook', 'bangla', 'bangladeshi',
  'ও', 'এবং', 'দিয়ে', 'দিয়ে', 'রেসিপি', 'রান্না', 'কিভাবে', 'কীভাবে',
]);

export function tokenize(text: string): string[] {
  return foldText(text)
    .split(' ')
    .filter((w) => w && !STOP_WORDS.has(w))
    .map(foldWord);
}

/** Levenshtein distance with early exit once it exceeds `max`. */
function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

/** How well one query word matches one indexed word: 1 exact, 0.8 prefix, 0.6 typo, 0 none. */
export function wordScore(q: string, w: string): number {
  if (q === w) return 1;
  if (q.length >= 2 && w.startsWith(q)) return 0.8;
  if (q.length >= 4 && q.startsWith(w) && w.length >= 3) return 0.7;
  const max = q.length >= 8 ? 2 : q.length >= 4 ? 1 : 0;
  if (max && editDistance(q, w, max) <= max) return 0.6;
  return 0;
}

export interface SearchDoc<T> {
  item: T;
  /** Weighted text fields: names weigh more than tags or ingredient lists. */
  fields: { text: string; weight: number }[];
  /** Small ranking boost for common items (e.g. foods with a market price). */
  boost?: number;
}

interface IndexedDoc<T> {
  item: T;
  words: { w: string; weight: number }[];
  /** Words as typed (lower-cased, unfolded) — an exact hit here beats a folded collision like "dima" → "dim". */
  raw: Set<string>;
  boost: number;
}

const rawWords = (text: string) => text.normalize('NFC').toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);

export interface SearchHit<T> {
  item: T;
  score: number;
  /** Share of query words that matched (1 = all words found). */
  coverage: number;
}

export class TextIndex<T> {
  private docs: IndexedDoc<T>[];

  constructor(docs: SearchDoc<T>[]) {
    this.docs = docs.map((d) => {
      const best = new Map<string, number>();
      for (const f of d.fields) {
        for (const w of tokenize(f.text)) best.set(w, Math.max(best.get(w) ?? 0, f.weight));
      }
      const raw = new Set(d.fields.filter((f) => f.weight >= 2).flatMap((f) => rawWords(f.text)));
      return { item: d.item, words: [...best].map(([w, weight]) => ({ w, weight })), raw, boost: d.boost ?? 0 };
    });
  }

  search(query: string, limit = 50): SearchHit<T>[] {
    const qWords = tokenize(query);
    if (!qWords.length) return [];
    const qRaw = rawWords(query);
    const hits: SearchHit<T>[] = [];
    for (const doc of this.docs) {
      let score = 0;
      let matched = 0;
      for (const q of qWords) {
        let best = 0;
        for (const { w, weight } of doc.words) {
          const s = wordScore(q, w) * weight;
          if (s > best) best = s;
        }
        if (best > 0) matched++;
        score += best;
      }
      if (!matched) continue;
      score += qRaw.filter((w) => doc.raw.has(w)).length * 0.5 + doc.boost;
      hits.push({ item: doc.item, score, coverage: matched / qWords.length });
    }
    return hits
      .sort((a, b) => b.coverage - a.coverage || b.score - a.score)
      .slice(0, limit);
  }
}
