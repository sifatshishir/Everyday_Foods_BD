import catalogData from '@/data/catalog.json';
import { PriceService, tcbReport, TcbPriceItem } from '@/lib/prices';
import regionalData from '@/data/prices/wfp-regional.json';
import researchedData from '@/data/prices/researched.json';
import { TextIndex } from '@/lib/search';

export type OutletType =
  | 'kacha_bazar' | 'local_grocery' | 'super_shop' | 'online'
  | 'butcher_fish' | 'haat' | 'tcb_truck' | 'specialty';

export interface CatalogNutrition {
  kcal: number | null; protein: number | null; fat: number | null; carbs: number | null; fiber: number | null;
  calcium: number | null; iron: number | null; zinc: number | null; vitA: number | null; vitC: number | null;
  folate: number | null; sodium: number | null; potassium: number | null;
}

export interface CatalogItem {
  id: string;
  nameEn: string;
  nameBn: string;
  aliases: string[];
  category: string;
  subcategory: string;
  kind: 'food' | 'prepared';
  faoCode?: string;
  nutritionSource: 'fao' | 'fao_similar' | null;
  nutritionRef?: string;
  nutrition?: CatalogNutrition;
  priceId?: string;
  outlets: OutletType[];
  bestValueOutlet: OutletType;
  seasonMonths: number[];
  regions: string[];
  isBranded: boolean;
  guideId?: string;
}

export interface CatalogCategory { id: string; en: string; bn: string; emoji: string }

const data = catalogData as unknown as {
  categories: CatalogCategory[];
  subcategories: Record<string, { en: string; bn: string }>;
  items: CatalogItem[];
};

export const categories = data.categories;
export const subcategories = data.subcategories;
export const catalogItems = data.items;
export const shoppableItems = data.items.filter((i) => i.kind === 'food');
const byId = new Map(data.items.map((i) => [i.id, i]));

export const OUTLET_LABELS: Record<OutletType, { en: string; bn: string; group: 'local' | 'shop' | 'online' }> = {
  kacha_bazar: { en: 'Kacha bazar', bn: 'কাঁচা বাজার', group: 'local' },
  local_grocery: { en: 'Local grocery (mudi dokan)', bn: 'মুদি দোকান', group: 'local' },
  haat: { en: 'Haat (weekly market)', bn: 'হাট', group: 'local' },
  butcher_fish: { en: 'Butcher / fish shop', bn: 'মাংস/মাছের দোকান', group: 'local' },
  tcb_truck: { en: 'TCB truck / family card', bn: 'টিসিবি ট্রাক / ফ্যামিলি কার্ড', group: 'local' },
  super_shop: { en: 'Super shop', bn: 'সুপার শপ', group: 'shop' },
  specialty: { en: 'Specialty shop (sweet shop, pharmacy, import shop)', bn: 'বিশেষ দোকান (মিষ্টি, ফার্মেসি, আমদানি পণ্য)', group: 'shop' },
  online: { en: 'Online (Chaldal, Shwapno, Foodpanda Mart…)', bn: 'অনলাইন (চালডাল, স্বপ্ন, ফুডপান্ডা মার্ট…)', group: 'online' },
};

export function getCatalogItem(id: string): CatalogItem | undefined {
  return byId.get(id);
}

export function getCategory(id: string): CatalogCategory | undefined {
  return data.categories.find((c) => c.id === id);
}

export const isInSeason = (item: CatalogItem, month = new Date().getMonth() + 1) =>
  item.seasonMonths.length === 0 || item.seasonMonths.includes(month);

const tcbById = new Map(tcbReport.items.map((i) => [i.foodId, i]));

export interface ItemPrice {
  min: number;
  max: number;
  avg: number;
  unit: string;
  source: PriceSource;
  /** Division the price was localised to (only set when it was changed for the area). */
  area?: string;
  /** The national/Dhaka price before localising or before the user's own price. */
  base?: { avg: number; source: PriceSource };
  /** Link to the public report a researched estimate was read from. */
  sourceUrl?: string;
  /** true when no price exists for this food and we use the median of similar foods. */
  fromSimilar: boolean;
  date: string;
  labelEn: string;
  labelBn: string;
  tcb?: TcbPriceItem;
}

export type PriceSource = 'TCB' | 'WFP' | 'estimate' | 'mine';

function directPrice(item: CatalogItem): ItemPrice | null {
  if (!item.priceId) return null;
  const obs = PriceService.getPrice(item.priceId);
  if (!obs || obs.foodId !== item.priceId || !obs.priceAvg) return null;
  const label = PriceService.describeFreshness(obs);
  return {
    min: obs.priceMin,
    max: obs.priceMax,
    avg: obs.priceAvg,
    unit: obs.unit,
    source: obs.source === 'TCB' ? 'TCB' : obs.source === 'WFP' ? 'WFP' : 'estimate',
    fromSimilar: false,
    date: obs.fetchedAt,
    labelEn: label.en,
    labelBn: label.bn,
    tcb: tcbById.get(item.priceId),
  };
}

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

// Per-kg medians of priced foods, by subcategory and by category (for the fallback).
const similarMedians = (() => {
  const bySub = new Map<string, { prices: number[]; names: string[] }>();
  const byCat = new Map<string, { prices: number[]; names: string[] }>();
  for (const it of shoppableItems) {
    const p = directPrice(it);
    if (!p || p.unit !== 'kg' || p.source === 'estimate' || it.isBranded) continue;
    for (const [map, key] of [[bySub, it.subcategory], [byCat, it.category]] as const) {
      const e = map.get(key) ?? { prices: [], names: [] };
      e.prices.push(p.avg);
      e.names.push(it.nameBn + '|' + it.nameEn);
      map.set(key, e);
    }
  }
  return { bySub, byCat };
})();

/**
 * Price for a catalog item: TCB daily list → WFP monthly → labelled estimate.
 * With `allowSimilar`, a food with no price of its own gets the median per-kg price
 * of officially priced foods of the same kind (clearly marked as such).
 */
interface ResearchedSource { name: string; nameBn: string; date: string; url: string }
const researched = researchedData as unknown as {
  sources: Record<string, ResearchedSource>;
  items: Record<string, { min: number; max: number; unit: string; src: string; note?: string }>;
};

/** A price read by hand from a dated newspaper market report (see researched.json). */
function researchedPrice(item: CatalogItem): ItemPrice | null {
  const r = researched.items[item.id];
  const src = r && researched.sources[r.src];
  if (!r || !src) return null;
  const note = r.note ? ` — ${r.note}` : '';
  return {
    min: r.min, max: r.max, avg: Math.round((r.min + r.max) / 2), unit: r.unit, source: 'estimate', fromSimilar: false,
    date: src.date, sourceUrl: src.url,
    labelEn: `Estimate from ${src.name}, ${src.date}${note}`,
    labelBn: `${src.nameBn} থেকে আনুমানিক, ${toBnDigits(src.date)}${note}`,
  };
}

function basePrice(item: CatalogItem, allowSimilar: boolean): ItemPrice | null {
  // Official daily/monthly prices first; a dated, sourced report beats an undated hand estimate.
  const official = directPrice(item);
  const direct = official && official.source !== 'estimate' ? official : researchedPrice(item) ?? official;
  if (direct || !allowSimilar || item.isBranded || ['spices', 'packaged', 'sweets', 'baby_food', 'beverages', 'bakery_snacks'].includes(item.category)) return direct;
  // Same subcategory first (e.g. other gourds). Whole-category medians only where
  // prices are similar enough (vegetables, greens…) — never for fish or meat.
  const CATEGORY_OK = ['vegetables', 'leafy_greens', 'roots_tubers', 'fruits', 'pulses', 'rice_grains'];
  const e = (similarMedians.bySub.get(item.subcategory)?.prices.length ?? 0) >= 2
    ? similarMedians.bySub.get(item.subcategory)!
    : CATEGORY_OK.includes(item.category) ? similarMedians.byCat.get(item.category) : undefined;
  if (!e || e.prices.length < 2) return null;
  const avg = Math.round(median(e.prices));
  const namesBn = e.names.slice(0, 3).map((n) => n.split('|')[0]).join(', ');
  const namesEn = e.names.slice(0, 3).map((n) => n.split('|')[1]).join(', ');
  return {
    min: Math.round(Math.min(...e.prices)),
    max: Math.round(Math.max(...e.prices)),
    avg,
    unit: 'kg',
    source: 'estimate',
    fromSimilar: true,
    date: '',
    labelEn: `Estimate from similar foods (${namesEn})`,
    labelBn: `একই ধরনের খাবারের দাম থেকে আনুমানিক (${namesBn})`,
  };
}

// ── Local prices ────────────────────────────────────────────────────────────
// TCB only surveys Dhaka city markets. WFP surveys ~110 markets in all 8 divisions,
// so for the staples it covers we can say how a division differs from Dhaka.

export const DIVISIONS = [
  { id: 'Dhaka', en: 'Dhaka', bn: 'ঢাকা' },
  { id: 'Chittagong', en: 'Chattogram', bn: 'চট্টগ্রাম' },
  { id: 'Rajshahi', en: 'Rajshahi', bn: 'রাজশাহী' },
  { id: 'Khulna', en: 'Khulna', bn: 'খুলনা' },
  { id: 'Barisal', en: 'Barishal', bn: 'বরিশাল' },
  { id: 'Sylhet', en: 'Sylhet', bn: 'সিলেট' },
  { id: 'Rangpur', en: 'Rangpur', bn: 'রংপুর' },
  { id: 'Mymensingh', en: 'Mymensingh', bn: 'ময়মনসিংহ' },
] as const;
export type DivisionId = (typeof DIVISIONS)[number]['id'];

interface RegionalCell { median: number; min: number; max: number; month: string; markets: number }
const regional = regionalData as unknown as { newestMonth: string; items: Record<string, Partial<Record<string, RegionalCell>>> };
export const regionalPriceIds = new Set(Object.keys(regional.items));

/** A price the user typed for their own bazar (kept in their browser only). */
export interface MyPrice { price: number; unit: string; date: string }

let priceArea: DivisionId | null = null;
let myPrices: Record<string, MyPrice> = {};

/** Called by PriceAreaProvider; getItemPrice reads these. */
export function setPriceContext(area: DivisionId | null, mine: Record<string, MyPrice>) {
  priceArea = area;
  myPrices = mine;
}

const divisionName = (id: string, bn: boolean) => {
  const d = DIVISIONS.find((x) => x.id === id);
  return d ? (bn ? d.bn : d.en) : id;
};

function localise(item: CatalogItem, p: ItemPrice | null): ItemPrice | null {
  if (!p || !priceArea || !item.priceId || p.fromSimilar) return p;
  const cells = regional.items[item.priceId];
  const here = cells?.[priceArea];
  if (!here) return p;
  const nameEn = divisionName(priceArea, false), nameBn = divisionName(priceArea, true);
  const base = { avg: p.avg, source: p.source };
  if (p.source === 'WFP') {
    return {
      ...p, min: here.min, max: here.max, avg: here.median, date: here.month, area: priceArea, base,
      labelEn: `WFP median for ${nameEn} division, ${here.month} (${here.markets} markets)`,
      labelBn: `${nameBn} বিভাগের WFP মধ্যম দর, ${toBnDigits(here.month)} (${toBnDigits(here.markets)}টি বাজার)`,
    };
  }
  // TCB (Dhaka, today) × the gap WFP measured between this division and Dhaka in the same month.
  const dhaka = cells?.Dhaka;
  if (p.source !== 'TCB' || !dhaka || dhaka.month !== here.month || priceArea === 'Dhaka') return p;
  const ratio = here.median / dhaka.median;
  if (Math.abs(ratio - 1) < 0.02) return p; // no real difference
  const pct = Math.round(Math.abs(ratio - 1) * 100);
  const cheaper = ratio < 1;
  return {
    ...p, min: Math.round(p.min * ratio), max: Math.round(p.max * ratio), avg: Math.round(p.avg * ratio), area: priceArea, base,
    labelEn: `TCB Dhaka price adjusted for ${nameEn}: WFP found it ${pct}% ${cheaper ? 'cheaper' : 'dearer'} there than in Dhaka (${here.month})`,
    labelBn: `টিসিবির ঢাকার দাম ${nameBn}র জন্য সমন্বয় করা: WFP-র হিসাবে সেখানে ঢাকার চেয়ে ${toBnDigits(pct)}% ${cheaper ? 'কম' : 'বেশি'} (${toBnDigits(here.month)})`,
  };
}

/**
 * Price for a catalog item, in order: the user's own bazar price → TCB daily list
 * (localised to their division where WFP data allows) → WFP monthly → labelled estimate.
 * With `allowSimilar`, a food with no price of its own gets the median per-kg price
 * of officially priced foods of the same kind (clearly marked as such).
 */
export function getItemPrice(item: CatalogItem, allowSimilar = true): ItemPrice | null {
  const p = localise(item, basePrice(item, allowSimilar));
  const mine = myPrices[item.id];
  if (!mine || !(mine.price > 0)) return p;
  return {
    min: mine.price, max: mine.price, avg: mine.price, unit: mine.unit, source: 'mine', fromSimilar: false, date: mine.date,
    base: p ? { avg: p.avg, source: p.source } : undefined,
    labelEn: `Your own bazar price, saved on this device (${mine.date})`,
    labelBn: `আপনার নিজের বাজারের দাম, এই ডিভাইসে রাখা (${toBnDigits(mine.date)})`,
  };
}

/** The price without the user's own value (to show what TCB/WFP say next to it). */
export const getOfficialPrice = (item: CatalogItem) => localise(item, basePrice(item, true));

export const UNIT_LABELS: Record<string, { en: string; bn: string }> = {
  kg: { en: 'kg', bn: 'কেজি' },
  litre: { en: 'litre', bn: 'লিটার' },
  dozen: { en: 'dozen', bn: 'ডজন' },
  hali: { en: 'hali (4)', bn: 'হালি' },
  piece: { en: 'piece', bn: 'পিস' },
  bunch: { en: 'bunch', bn: 'আঁটি' },
};

const foodIndex = new TextIndex(
  shoppableItems.map((item) => ({
    item,
    fields: [
      { text: item.nameBn, weight: 3 },
      { text: item.nameEn, weight: 3 },
      { text: item.aliases.join(' '), weight: 2.5 },
      { text: `${data.subcategories[item.subcategory]?.en ?? ''} ${data.subcategories[item.subcategory]?.bn ?? ''}`, weight: 1 },
    ],
    // Everyday foods with a market price rank above rarer ones on equal text matches.
    boost: item.priceId ? 0.6 : 0,
  })),
);

export function searchFoods(query: string, limit = 60): CatalogItem[] {
  return foodIndex.search(query, limit).filter((h) => h.coverage >= 0.5).map((h) => h.item);
}

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
export const toBnDigits = (v: number | string) => String(v).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
export const formatTaka = (v: number, lang: 'bn' | 'en') =>
  lang === 'bn' ? `৳${toBnDigits(Math.round(v).toLocaleString('en-IN'))}` : `৳${Math.round(v).toLocaleString('en-IN')}`;
