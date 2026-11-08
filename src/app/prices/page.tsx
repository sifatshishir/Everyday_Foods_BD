'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { Card, Chip, ChipRow, Page, PageHeader, SearchBox, Section, SourceBadge } from '@/components/ui/kit';
import { tcbReport, wfpReport } from '@/lib/prices';
import { getCategory, shoppableItems, toBnDigits, UNIT_LABELS, CatalogItem } from '@/lib/catalog';
import { foldText } from '@/lib/search';

const avg = (p: { min: number; max: number } | null) => (p ? (p.min + p.max) / 2 : null);

function Trend({ now, before, lang, label }: { now: number; before: number | null; lang: 'bn' | 'en'; label: string }) {
  if (!before) return null;
  const pct = Math.round(((now - before) / before) * 100);
  const n = lang === 'bn' ? toBnDigits(Math.abs(pct)) : Math.abs(pct);
  const Icon = pct > 0 ? ArrowUpRight : pct < 0 ? ArrowDownRight : Minus;
  const color = pct > 0 ? 'text-rose-600' : pct < 0 ? 'text-brand-700' : 'text-slate-400';
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs ${color}`} title={label}>
      <Icon className="h-3.5 w-3.5" />
      {pct === 0 ? (lang === 'bn' ? 'একই' : 'same') : `${n}%`}
    </span>
  );
}

const firstItemFor = (priceId: string): CatalogItem | undefined => shoppableItems.find((i) => i.priceId === priceId);

export default function PricesPage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const n = (v: number) => (bn ? toBnDigits(v.toLocaleString('en-IN')) : v.toLocaleString('en-IN'));
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('all');

  const rows = useMemo(
    () =>
      tcbReport.items.map((i) => {
        const item = firstItemFor(i.foodId);
        return { ...i, item, category: item?.category ?? 'other' };
      }),
    [],
  );
  const cats = useMemo(() => [...new Set(rows.map((r) => r.category))], [rows]);
  const fq = foldText(q);
  const shown = rows.filter(
    (r) =>
      (cat === 'all' || r.category === cat) &&
      (!fq || foldText(`${r.nameBn} ${r.nameEn} ${r.item?.aliases.join(' ') ?? ''}`).includes(fq)),
  );
  const upCount = rows.filter((r) => r.weekAgo && r.priceAvg > avg(r.weekAgo)!).length;
  const downCount = rows.filter((r) => r.weekAgo && r.priceAvg < avg(r.weekAgo)!).length;

  return (
    <Page>
      <PageHeader
        title={bn ? 'আজকের বাজারদর' : "Today's market prices"}
        subtitle={
          <>
            {bn ? 'ঢাকার খুচরা বাজার • টিসিবি প্রতিবেদন ' : 'Dhaka retail • TCB report of '}
            <b>{bn ? toBnDigits(tcbReport.reportDate) : tcbReport.reportDate}</b>
            {' • '}
            <a href={tcbReport.sourceUrl} target="_blank" rel="noreferrer" className="underline">
              {bn ? 'উৎস' : 'source'}
            </a>
          </>
        }
      />

      <Card className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <span>{bn ? `${n(rows.length)}টি পণ্য` : `${rows.length} items`}</span>
        <span className="text-rose-600">{bn ? `সপ্তাহে বেড়েছে ${n(upCount)}টি` : `${upCount} up this week`}</span>
        <span className="text-brand-700">{bn ? `কমেছে ${n(downCount)}টি` : `${downCount} down`}</span>
        <span className="text-slate-500">{bn ? `বাজার: ${tcbReport.markets.join(', ')}` : `Markets: ${tcbReport.markets.join(', ')}`}</span>
      </Card>

      <SearchBox value={q} onChange={setQ} placeholder={bn ? 'পণ্য খুঁজুন: চাল, ডিম, পেঁয়াজ…' : 'Search: rice, egg, onion…'} />
      <ChipRow>
        <Chip active={cat === 'all'} onClick={() => setCat('all')}>{bn ? 'সব' : 'All'}</Chip>
        {cats.map((c) => {
          const meta = getCategory(c);
          return (
            <Chip key={c} active={cat === c} onClick={() => setCat(c)}>
              {meta ? `${meta.emoji} ${bn ? meta.bn : meta.en}` : bn ? 'অন্যান্য' : 'Other'}
            </Chip>
          );
        })}
      </ChipRow>

      <Card className="divide-y divide-slate-100 p-0 dark:divide-slate-800">
        {shown.map((r) => {
          const unit = UNIT_LABELS[r.unit] ?? { en: r.unit, bn: r.unit };
          const body = (
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <div className="font-medium truncate">{bn ? r.nameBn : r.nameEn}</div>
                <div className="text-xs text-slate-500">
                  {bn ? `প্রতি ${unit.bn}` : `per ${unit.en}`}
                  {r.status === 'stale' && <span className="ml-2 text-amber-700">{bn ? '• সর্বশেষ জানা দর' : '• last known'}</span>}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-semibold tabular-nums">৳{n(r.priceMin)}–{n(r.priceMax)}</div>
                <div className="flex justify-end gap-2">
                  <Trend now={r.priceAvg} before={avg(r.weekAgo)} lang={lang} label={bn ? '১ সপ্তাহ আগের তুলনায়' : 'vs 1 week ago'} />
                  <span className="text-[11px] text-slate-400">{bn ? 'সপ্তাহ' : 'wk'}</span>
                  <Trend now={r.priceAvg} before={avg(r.yearAgo)} lang={lang} label={bn ? '১ বছর আগের তুলনায়' : 'vs 1 year ago'} />
                  <span className="text-[11px] text-slate-400">{bn ? 'বছর' : 'yr'}</span>
                </div>
              </div>
            </div>
          );
          return r.item ? (
            <Link key={r.foodId} href={`/foods/${r.item.id}`} className="block hover:bg-slate-50 dark:hover:bg-slate-800/50">{body}</Link>
          ) : (
            <div key={r.foodId}>{body}</div>
          );
        })}
        {!shown.length && <div className="p-6 text-center text-sm text-slate-500">{bn ? 'কিছু পাওয়া যায়নি' : 'Nothing found'}</div>}
      </Card>

      <Section title={bn ? 'অন্যান্য সবজি ও মাছ (মাসিক দর)' : 'More vegetables & fish (monthly)'}>
        <p className="text-sm text-slate-600">
          {bn
            ? 'টিসিবি তালিকায় নেই এমন পণ্যের দাম — বিশ্ব খাদ্য কর্মসূচির (WFP) দেশজুড়ে বাজার পর্যবেক্ষণের মধ্যম দর।'
            : "Prices for items not on TCB's list — national median from WFP market monitoring."}{' '}
          <a href={wfpReport.sourceUrl} target="_blank" rel="noreferrer" className="underline">{bn ? 'উৎস' : 'source'}</a>
        </p>
        <Card className="divide-y divide-slate-100 p-0 dark:divide-slate-800">
          {wfpReport.items
            .filter((w) => !tcbReport.items.some((t) => t.foodId === w.priceId))
            .map((w) => {
              const item = firstItemFor(w.priceId);
              const unit = UNIT_LABELS[w.unit] ?? { en: w.unit, bn: w.unit };
              const body = (
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <div className="font-medium truncate">{bn ? w.nameBn : w.nameEn}</div>
                    <div className="text-xs text-slate-500">{bn ? `প্রতি ${unit.bn} • ${w.month}` : `per ${unit.en} • ${w.month}`}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold tabular-nums">৳{n(w.priceMedian)}</span>
                    <SourceBadge source="WFP" lang={lang} />
                  </div>
                </div>
              );
              return item ? <Link key={w.priceId} href={`/foods/${item.id}`} className="block hover:bg-slate-50 dark:hover:bg-slate-800/50">{body}</Link> : <div key={w.priceId}>{body}</div>;
            })}
        </Card>
      </Section>

      <p className="text-xs text-slate-500">
        {bn
          ? 'দাম প্রতিদিন সকালে স্বয়ংক্রিয়ভাবে সরকারি টিসিবি তালিকা থেকে হালনাগাদ হয়। এলাকা ও দোকানভেদে দাম কিছুটা ভিন্ন হতে পারে।'
          : "Prices update automatically every morning from TCB's public list. Your local shop may differ a little."}
      </p>
    </Page>
  );
}
