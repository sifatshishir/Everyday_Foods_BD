import { PriceObservation, FoodPriceDisplay } from '@/types';
import tcbLatest from '@/data/prices/latest.json';
import estimatedRawPrices from '@/data/prices/estimatedPrices.json';
import wfpRaw from '@/data/prices/wfp.json';
import { bangladeshiFoods } from '@/data/bangladeshiFoods';

/**
 * Prices: official TCB daily list (fetched every morning by
 * scripts/fetch-tcb-prices.mjs) with labelled estimates filling the gaps.
 */
export interface TcbPriceItem {
  foodId: string;
  nameBn: string;
  nameEn: string;
  unit: string;
  priceMin: number;
  priceMax: number;
  priceAvg: number;
  weekAgo: { min: number; max: number } | null;
  monthAgo: { min: number; max: number } | null;
  yearAgo: { min: number; max: number } | null;
  reportDate: string;
  status: 'fresh' | 'stale';
}

export const tcbReport = tcbLatest as unknown as {
  source: string;
  sourceName: string;
  sourceNameBn: string;
  sourceUrl: string;
  reportDate: string;
  fetchedAt: string;
  location: string;
  markets: string[];
  items: TcbPriceItem[];
};

const tcbPrices: PriceObservation[] = tcbReport.items.map(i => ({
  foodId: i.foodId,
  productName: i.nameEn,
  productNameBn: i.nameBn,
  priceMin: i.priceMin,
  priceMax: i.priceMax,
  priceAvg: i.priceAvg,
  currency: 'BDT',
  unit: i.unit,
  location: tcbReport.location,
  market: tcbReport.markets.join(', '),
  source: 'TCB',
  sourceUrl: tcbReport.sourceUrl,
  fetchedAt: i.reportDate,
  confidence: i.status === 'fresh' ? 'high' : 'medium',
}));
const estimatedPrices = estimatedRawPrices as PriceObservation[];

export const wfpReport = wfpRaw as unknown as {
  sourceName: string; sourceNameBn: string; sourceUrl: string; fetchedAt: string;
  items: { priceId: string; nameEn: string; nameBn: string; unit: string; priceMedian: number; priceMin: number; priceMax: number; month: string; markets: number }[];
};
const wfpPrices: PriceObservation[] = wfpReport.items.map(i => ({
  foodId: i.priceId,
  productName: i.nameEn,
  productNameBn: i.nameBn,
  priceMin: i.priceMin,
  priceMax: i.priceMax,
  priceAvg: i.priceMedian,
  currency: 'BDT',
  unit: i.unit,
  location: `Bangladesh (${i.markets} markets)`,
  source: 'WFP',
  sourceUrl: wfpReport.sourceUrl,
  fetchedAt: i.month,
  confidence: 'medium',
}));

/** Whole days between an ISO date (YYYY-MM-DD) and today. */
const daysSince = (isoDate: string): number => {
  const then = Date.parse(isoDate + 'T00:00:00Z');
  if (Number.isNaN(then)) return Infinity;
  return Math.floor((Date.now() - then) / 86400000);
};

// ==========================================
// 1. PRICE SERVICE
// ==========================================

export class PriceService {
  // Official TCB prices first; hand-made estimates only fill the gaps.
  // Order of trust: TCB daily list → WFP monthly market monitoring → labelled estimates.
  private static prices: PriceObservation[] = (() => {
    const out = [...tcbPrices];
    const has = (id: string) => out.some(o => o.foodId === id);
    for (const w of wfpPrices) if (!has(w.foodId)) out.push(w);
    for (const e of estimatedPrices) if (!has(e.foodId)) out.push(e);
    return out;
  })();

  /**
   * Get price observation for a specific food or variant
   */
  public static getPrice(foodId: string, location?: string): PriceObservation | null {
    const cleanId = foodId.toLowerCase().trim();

    // Exact foodId match
    const match = this.prices.find(p =>
      p.foodId.toLowerCase() === cleanId ||
      (p.canonicalId && p.canonicalId.toLowerCase() === cleanId)
    );
    if (match) return match;

    // Substring / variant fuzzy match
    const partial = this.prices.find(p =>
      cleanId.includes(p.foodId.toLowerCase()) ||
      p.foodId.toLowerCase().includes(cleanId) ||
      (p.canonicalId && cleanId.includes(p.canonicalId.toLowerCase()))
    );
    if (partial) return partial;

    // Typical price written in the food guide (an estimate, not a market report)
    const legacy = bangladeshiFoods.find(f => f.id === cleanId);
    if (legacy && legacy.pricePerUnitApprox > 0) {
      return {
        foodId: legacy.id,
        productName: legacy.name,
        productNameBn: legacy.nameBn,
        priceMin: Math.round(legacy.pricePerUnitApprox * 0.9),
        priceMax: Math.round(legacy.pricePerUnitApprox * 1.1),
        priceAvg: legacy.pricePerUnitApprox,
        currency: 'BDT',
        unit: legacy.unit,
        location: location || 'Bangladesh (typical)',
        source: 'Market Estimate',
        fetchedAt: '',
        confidence: 'estimated'
      };
    }

    return null;
  }

  /** Honest freshness label: where the price came from and how old it is. */
  public static describeFreshness(obs: PriceObservation): { en: string; bn: string } {
    if (obs.source === 'WFP') {
      return { en: `Monthly market price • WFP ${obs.fetchedAt}`, bn: `মাসিক বাজারদর • WFP ${obs.fetchedAt}` };
    }
    if (obs.source !== 'TCB' || obs.confidence === 'estimated') {
      return { en: 'Estimated typical price', bn: 'আনুমানিক সাধারণ দর' };
    }
    const age = daysSince(obs.fetchedAt);
    const date = obs.fetchedAt;
    if (obs.confidence !== 'high') {
      return { en: `Last known price • TCB ${date}`, bn: `সর্বশেষ জানা দর • টিসিবি ${date}` };
    }
    if (age <= 1) return { en: "Today's market price • TCB", bn: 'আজকের বাজারদর • টিসিবি' };
    if (age <= 4) return { en: `Updated ${age} days ago • TCB`, bn: `${age} দিন আগের দর • টিসিবি` };
    return { en: `Last known price • TCB ${date}`, bn: `সর্বশেষ জানা দর • টিসিবি ${date}` };
  }

  /**
   * Get price display with freshness indicator
   */
  public static getPriceDisplay(foodId: string, location?: string): FoodPriceDisplay {
    const obs = this.getPrice(foodId, location);
    if (obs) {
      const label = this.describeFreshness(obs);
      return {
        priceMin: obs.priceMin,
        priceMax: obs.priceMax,
        priceAvg: obs.priceAvg,
        unit: obs.unit,
        freshnessLabel: label.en,
        freshnessLabelBn: label.bn,
        sourceName: obs.source === 'TCB' ? 'Trading Corporation of Bangladesh (TCB)' : obs.source === 'WFP' ? 'WFP market monitoring' : 'Estimate',
        dateStr: obs.fetchedAt,
        isEstimated: obs.confidence === 'estimated'
      };
    }

    // Default fallback if food not found in price table
    return {
      priceMin: 0,
      priceMax: 0,
      priceAvg: 0,
      unit: 'kg',
      freshnessLabel: 'No price data yet',
      freshnessLabelBn: 'দামের তথ্য এখনো নেই',
      sourceName: 'None',
      dateStr: '',
      isEstimated: true
    };
  }

  /**
   * Calculate ingredient cost from quantity and unit
   */
  public static calculateCost(foodId: string, quantityGram: number): number {
    const obs = this.getPrice(foodId);
    if (!obs) return 0;

    if (obs.unit === 'kg') {
      return Math.round((quantityGram / 1000) * obs.priceAvg);
    }
    if (obs.unit === 'dozen') {
      const pieceCount = Math.max(1, Math.round(quantityGram / 60)); // ~60g per egg
      const piecePrice = obs.priceAvg / 12;
      return Math.round(pieceCount * piecePrice);
    }
    if (obs.unit === 'hali') {
      const pieces = Math.max(1, Math.round(quantityGram / 60));
      return Math.round(pieces * (obs.priceAvg / 4));
    }
    if (obs.unit === 'piece' || obs.unit === 'bunch') {
      const pieces = Math.max(0.5, quantityGram / 300);
      return Math.round(pieces * obs.priceAvg);
    }
    if (obs.unit === 'litre') {
      return Math.round((quantityGram / 1000) * obs.priceAvg);
    }

    return Math.round((quantityGram / 1000) * obs.priceAvg);
  }

  /**
   * Return all current price observations
   */
  public static getAllPrices(): PriceObservation[] {
    return this.prices;
  }
}

