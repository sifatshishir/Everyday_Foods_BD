'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { Card, Chip, ChipRow, Page, PageHeader, SearchBox, SourceBadge, Tile } from '@/components/ui/kit';
import { itemVisual } from '@/lib/visuals';
import { tcbReport, wfpReport } from '@/lib/prices';
import { categories, getCategory, getItemPrice, searchFoods, shoppableItems, toBnDigits, UNIT_LABELS, CatalogItem, ItemPrice, DIVISIONS } from '@/lib/catalog';
import { usePriceArea } from '@/context/PriceAreaContext';
import { AreaPicker } from '@/components/AreaPicker';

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

type Row = { item: CatalogItem; price: ItemPrice | null };
type Src = 'all' | ItemPrice['source'];
const SOURCE_ORDER: Record<ItemPrice['source'], number> = { mine: -1, TCB: 0, WFP: 1, estimate: 2 };
const catOrder = new Map(categories.map((c, i) => [c.id, i]));

/** Every shoppable food with its price (own → TCB → WFP → estimate), then by category. */
const buildRows = (): Row[] =>
  shoppableItems
    .map((item) => ({ item, price: getItemPrice(item) }))
    .sort(
      (a, b) =>
        (a.price ? SOURCE_ORDER[a.price.source] : 3) - (b.price ? SOURCE_ORDER[b.price.source] : 3) ||
        (catOrder.get(a.item.category) ?? 99) - (catOrder.get(b.item.category) ?? 99),
    );

export default function PricesPage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const n = (v: number) => (bn ? toBnDigits(v.toLocaleString('en-IN')) : v.toLocaleString('en-IN'));
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('all');
  const [src, setSrc] = useState<Src>('all');
  const { area, myPrices } = usePriceArea();
  const ALL_ROWS = useMemo(buildRows, [area, myPrices]);
  const ROW_BY_ID = useMemo(() => new Map(ALL_ROWS.map((r) => [r.item.id, r])), [ALL_ROWS]);
  const areaName = DIVISIONS.find((d) => d.id === area);
  const localCount = ALL_ROWS.filter((r) => r.price?.area).length;

  const shown = useMemo(() => {
    let rows: Row[] = q.trim() ? searchFoods(q, 300).map((item) => ROW_BY_ID.get(item.id)).filter((r): r is Row => !!r) : ALL_ROWS;
    if (cat !== 'all') rows = rows.filter((r) => r.item.category === cat);
    if (src !== 'all') rows = rows.filter((r) => r.price?.source === src);
    return rows;
  }, [q, cat, src, ALL_ROWS, ROW_BY_ID]);

  const counts = useMemo(() => {
    const c: Record<ItemPrice['source'], number> = { mine: 0, TCB: 0, WFP: 0, estimate: 0 };
    for (const r of ALL_ROWS) if (r.price) c[r.price.source]++;
    return c;
  }, [ALL_ROWS]);
  const cats = categories.filter((c) => ALL_ROWS.some((r) => r.item.category === c.id));
  const upCount = tcbReport.items.filter((r) => r.weekAgo && r.priceAvg > avg(r.weekAgo)!).length;
  const downCount = tcbReport.items.filter((r) => r.weekAgo && r.priceAvg < avg(r.weekAgo)!).length;
  const SRC_LABEL: Record<Src, string> = {
    all: bn ? 'সব উৎস' : 'All sources',
    mine: bn ? `আমার দাম (${n(counts.mine)})` : `My prices (${counts.mine})`,
    TCB: bn ? `টিসিবি দৈনিক (${n(counts.TCB)})` : `TCB daily (${counts.TCB})`,
    WFP: bn ? `WFP মাসিক (${n(counts.WFP)})` : `WFP monthly (${counts.WFP})`,
    estimate: bn ? `আনুমানিক (${n(counts.estimate)})` : `Estimate (${counts.estimate})`,
  };

  return (
    <Page>
      <PageHeader
        title={bn ? 'আজকের বাজারদর' : "Today's market prices"}
        subtitle={
          <>
            {bn ? 'ঢাকার খুচরা বাজার • টিসিবি প্রতিবেদন ' : 'Dhaka retail • TCB report of '}
            <b>{bn ? toBnDigits(tcbReport.reportDate) : tcbReport.reportDate}</b>
            {' • '}
            <a href={tcbReport.sourceUrl} target="_blank" rel="noreferrer" className="underline">{bn ? 'টিসিবি উৎস' : 'TCB source'}</a>
            {' • '}
            <a href={wfpReport.sourceUrl} target="_blank" rel="noreferrer" className="underline">{bn ? 'WFP উৎস' : 'WFP source'}</a>
          </>
        }
      />

      <Card className="space-y-2 text-sm">
        <AreaPicker />
        <p className="text-xs text-slate-500">
          {areaName
            ? bn
              ? `${areaName.bn}: ${n(localCount)}টি প্রধান খাবারের দাম WFP-র বিভাগীয় বাজার-জরিপ দিয়ে সমন্বয় করা (📍 চিহ্ন)। বাকিগুলো ঢাকা/জাতীয় দর — নিজের বাজারের দাম জানলে খাবারে ঢুকে "আমার বাজারের দাম" দিন, সব হিসাবে সেটাই ব্যবহার হবে।`
              : `${areaName.en}: ${localCount} staples are adjusted with WFP's market survey for this division (📍). The rest are Dhaka/national prices — open a food and save "my bazar price" to use your own everywhere.`
            : bn
              ? 'টিসিবির দর শুধু ঢাকা শহরের। আপনার বিভাগ বাছুন, অথবা কোনো খাবারে ঢুকে "আমার বাজারের দাম" দিন — এই ডিভাইসেই থাকবে।'
              : 'TCB prices are for Dhaka city only. Pick your division, or open any food and save "my bazar price" — it stays on this device.'}
        </p>
      </Card>

      <Card className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <span>{bn ? `${n(ALL_ROWS.length)}টি খাবার` : `${ALL_ROWS.length} foods`}</span>
        <span className="text-rose-600">{bn ? `টিসিবি: সপ্তাহে বেড়েছে ${n(upCount)}টি` : `TCB: ${upCount} up this week`}</span>
        <span className="text-brand-700">{bn ? `কমেছে ${n(downCount)}টি` : `${downCount} down`}</span>
      </Card>

      <SearchBox value={q} onChange={setQ} placeholder={bn ? 'যেকোনো খাবার খুঁজুন: ফুলকপি, ইলিশ, ডিম…' : 'Search any food: cauliflower, hilsa, egg…'} />
      <ChipRow>
        {(['all', ...(counts.mine ? (['mine'] as const) : []), 'TCB', 'WFP', 'estimate'] as const).map((s) => (
          <Chip key={s} active={src === s} onClick={() => setSrc(s)}>{SRC_LABEL[s]}</Chip>
        ))}
      </ChipRow>
      <ChipRow>
        <Chip active={cat === 'all'} onClick={() => setCat('all')}>{bn ? 'সব' : 'All'}</Chip>
        {cats.map((c) => (
          <Chip key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>{`${c.emoji} ${bn ? c.bn : c.en}`}</Chip>
        ))}
      </ChipRow>

      <Card className="divide-y divide-slate-100 p-0 dark:divide-slate-800">
        {shown.map(({ item, price }) => {
          const unit = price ? UNIT_LABELS[price.unit] ?? { en: price.unit, bn: price.unit } : null;
          const t = price?.tcb;
          const meta = getCategory(item.category);
          return (
            <Link key={item.id} href={`/foods/${item.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <div className="flex min-w-0 items-center gap-3">
                <Tile {...itemVisual(item)} size="sm" />
                <div className="min-w-0">
                  <div className="truncate font-medium">{bn ? item.nameBn : item.nameEn}</div>
                  <div className="truncate text-xs text-slate-500">
                    {unit ? (bn ? `প্রতি ${unit.bn}` : `per ${unit.en}`) : meta ? (bn ? meta.bn : meta.en) : ''}
                    {(price?.source === 'WFP' || price?.sourceUrl) && price.date && ` • ${bn ? toBnDigits(price.date) : price.date}`}
                    {price?.area && <span className="ml-1" title={bn ? price.labelBn : price.labelEn}>📍</span>}
                    {price?.base && price.base.avg !== price.avg && (
                      <span className="ml-1 text-slate-400">{bn ? `(ঢাকা/জাতীয় ৳${n(price.base.avg)})` : `(Dhaka/national ৳${n(price.base.avg)})`}</span>
                    )}
                    {t?.status === 'stale' && <span className="ml-2 text-amber-700">{bn ? '• সর্বশেষ জানা দর' : '• last known'}</span>}
                  </div>
                </div>
              </div>
              <div className="shrink-0 text-right">
                {price ? (
                  <>
                    <div className="flex items-center justify-end gap-2">
                      <span className="font-semibold tabular-nums">{price.min !== price.max ? `৳${n(price.min)}–${n(price.max)}` : `৳${n(price.avg)}`}</span>
                      <SourceBadge source={price.source} title={bn ? price.labelBn : price.labelEn} lang={lang} />
                    </div>
                    {t && (
                      <div className="flex justify-end gap-2">
                        <Trend now={t.priceAvg} before={avg(t.weekAgo)} lang={lang} label={bn ? '১ সপ্তাহ আগের তুলনায়' : 'vs 1 week ago'} />
                        <span className="text-[11px] text-slate-400">{bn ? 'সপ্তাহ' : 'wk'}</span>
                        <Trend now={t.priceAvg} before={avg(t.yearAgo)} lang={lang} label={bn ? '১ বছর আগের তুলনায়' : 'vs 1 year ago'} />
                        <span className="text-[11px] text-slate-400">{bn ? 'বছর' : 'yr'}</span>
                      </div>
                    )}
                  </>
                ) : (
                  <span className="text-xs text-slate-400">{bn ? 'দাম জানা নেই' : 'no price yet'}</span>
                )}
              </div>
            </Link>
          );
        })}
        {!shown.length && <div className="p-6 text-center text-sm text-slate-500">{bn ? 'কিছু পাওয়া যায়নি' : 'Nothing found'}</div>}
      </Card>

      <p className="text-xs text-slate-500">
        {bn
          ? 'টিসিবি: ঢাকা শহরের সরকারি দৈনিক দর, প্রতিদিন সকালে স্বয়ংক্রিয়ভাবে হালনাগাদ। WFP: ৮ বিভাগের ~১১০টি বাজারের মাসিক জরিপ। 📍 = আপনার বিভাগের জন্য সমন্বয় করা। আনুমানিক: হাতে-যাচাই করা বা একই ধরনের খাবারের দাম থেকে। একই শহরেও বাজার ও দোকানভেদে দাম আলাদা — তাই "আমার বাজারের দাম" দিলে সেটাই সবচেয়ে ঠিক।'
          : 'TCB: official Dhaka city daily prices, updated automatically every morning. WFP: monthly survey of ~110 markets in all 8 divisions. 📍 = adjusted for your division. Estimate: hand-checked or from similar foods. Prices differ even between bazars in one town, so your own saved price is the most accurate.'}
      </p>
    </Page>
  );
}
