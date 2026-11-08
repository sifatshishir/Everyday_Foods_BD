import catalogData from '@/data/catalog.json';
import { PriceService, tcbReport, TcbPriceItem } from '@/lib/prices';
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
  source: 'TCB' | 'WFP' | 'estimate';
  /** true when no price exists for this food and we use the median of similar foods. */
  fromSimilar: boolean;
  date: string;
  labelEn: string;
  labelBn: string;
  tcb?: TcbPriceItem;
}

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
export function getItemPrice(item: CatalogItem, allowSimilar = true): ItemPrice | null {
  const direct = directPrice(item);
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
