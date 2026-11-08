'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DIVISIONS, DivisionId, MyPrice, setPriceContext } from '@/lib/catalog';

const AREA_KEY = 'ef_price_area';
const MINE_KEY = 'ef_my_prices';

interface PriceAreaValue {
  area: DivisionId | null;
  setArea: (a: DivisionId | null) => void;
  myPrices: Record<string, MyPrice>;
  /** Save (price > 0) or remove (null) the user's own price for a catalog item. */
  setMyPrice: (itemId: string, price: number | null, unit: string) => void;
}

const Ctx = createContext<PriceAreaValue | null>(null);

const read = <T,>(key: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
};
const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode / storage full: the setting just won't persist */
  }
};

export function PriceAreaProvider({ children }: { children: React.ReactNode }) {
  const [area, setAreaState] = useState<DivisionId | null>(null);
  const [myPrices, setMine] = useState<Record<string, MyPrice>>({});

  useEffect(() => {
    const a = read<string | null>(AREA_KEY, null);
    if (a && DIVISIONS.some((d) => d.id === a)) setAreaState(a as DivisionId);
    const m = read<Record<string, MyPrice>>(MINE_KEY, {});
    if (m && typeof m === 'object') setMine(m);
  }, []);

  // Keep the price module in step before children render.
  setPriceContext(area, myPrices);

  const setArea = useCallback((a: DivisionId | null) => {
    setAreaState(a);
    write(AREA_KEY, a);
  }, []);

  const setMyPrice = useCallback((itemId: string, price: number | null, unit: string) => {
    setMine((prev) => {
      const next = { ...prev };
      if (price && price > 0) next[itemId] = { price: Math.round(price), unit, date: new Date().toISOString().slice(0, 10) };
      else delete next[itemId];
      write(MINE_KEY, next);
      return next;
    });
  }, []);

  const value = useMemo(() => ({ area, setArea, myPrices, setMyPrice }), [area, setArea, myPrices, setMyPrice]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Components that show prices call this so they re-render when the area or own prices change. */
export function usePriceArea(): PriceAreaValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePriceArea must be used inside PriceAreaProvider');
  return v;
}
