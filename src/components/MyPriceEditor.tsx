'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { usePriceArea } from '@/context/PriceAreaContext';
import { CatalogItem, getOfficialPrice, toBnDigits, UNIT_LABELS } from '@/lib/catalog';

/** Lets the user save what this food costs at their own bazar. Stays in their browser. */
export function MyPriceEditor({ item }: { item: CatalogItem }) {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const { myPrices, setMyPrice } = usePriceArea();
  const official = getOfficialPrice(item);
  const saved = myPrices[item.id];
  const [value, setValue] = useState('');
  const [unit, setUnit] = useState(official?.unit ?? 'kg');

  useEffect(() => {
    setValue(saved ? String(saved.price) : '');
    if (saved) setUnit(saved.unit);
  }, [saved]);

  // Accept Bangla digits too.
  const parsed = Number(value.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).replace(/[^\d.]/g, ''));
  const valid = parsed > 0 && parsed < 100000;
  const unitFixed = !!official;

  return (
    <form
      className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) setMyPrice(item.id, parsed, unit);
      }}
    >
      <div className="text-sm font-medium">{bn ? 'আমার বাজারের দাম' : 'My bazar price'}</div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-slate-500">৳</span>
        <input
          inputMode="decimal"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={official ? String(official.avg) : bn ? 'যেমন ১২০' : 'e.g. 120'}
          aria-label={bn ? 'আপনার বাজারের দাম (টাকা)' : 'Your bazar price (taka)'}
          className="w-28 rounded-lg border border-slate-300 bg-white px-2 py-1.5 tabular-nums dark:border-slate-700 dark:bg-slate-900"
        />
        <span className="text-slate-500">/</span>
        {unitFixed ? (
          <span className="text-sm">{bn ? UNIT_LABELS[unit]?.bn ?? unit : UNIT_LABELS[unit]?.en ?? unit}</span>
        ) : (
          <select value={unit} onChange={(e) => setUnit(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900">
            {Object.entries(UNIT_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{bn ? v.bn : v.en}</option>
            ))}
          </select>
        )}
        <button type="submit" disabled={!valid || (saved?.price === Math.round(parsed) && saved.unit === unit)} className="rounded-lg bg-brand-700 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-40">
          {bn ? 'রাখুন' : 'Save'}
        </button>
        {saved && (
          <button type="button" onClick={() => setMyPrice(item.id, null, unit)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700">
            {bn ? 'মুছুন' : 'Remove'}
          </button>
        )}
      </div>
      <p className="text-xs text-slate-500">
        {saved
          ? bn
            ? `${toBnDigits(saved.date)} তারিখে রাখা। রেসিপি ও খাবার পরিকল্পনার খরচে এটাই ব্যবহার হবে।`
            : `Saved ${saved.date}. Recipe and meal-plan costs use this price.`
          : bn
            ? 'আপনার এলাকার দাম অন্যরকম হলে লিখে রাখুন — শুধু এই ডিভাইসে থাকবে, কোথাও পাঠানো হয় না।'
            : 'If your area’s price is different, save it — it stays on this device and is never sent anywhere.'}
      </p>
    </form>
  );
}
