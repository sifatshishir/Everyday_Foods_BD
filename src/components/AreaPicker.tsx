'use client';

import { MapPin } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { usePriceArea } from '@/context/PriceAreaContext';
import { DIVISIONS, DivisionId } from '@/lib/catalog';

/** "Your area" selector. Prices of staples WFP tracks per division follow it. */
export function AreaPicker({ className = '' }: { className?: string }) {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const { area, setArea } = usePriceArea();
  return (
    <label className={`flex flex-wrap items-center gap-2 text-sm ${className}`}>
      <MapPin className="h-4 w-4 text-brand-700 dark:text-brand-400" aria-hidden />
      <span className="text-slate-600 dark:text-slate-300">{bn ? 'আপনার বিভাগ' : 'Your division'}</span>
      <select
        value={area ?? ''}
        onChange={(e) => setArea((e.target.value || null) as DivisionId | null)}
        className="max-w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
      >
        <option value="">{bn ? 'বাছাই করা নেই (ঢাকা/জাতীয় দর)' : 'Not set (Dhaka / national)'}</option>
        {DIVISIONS.map((d) => (
          <option key={d.id} value={d.id}>{bn ? d.bn : d.en}</option>
        ))}
      </select>
    </label>
  );
}
