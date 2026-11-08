'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { usePriceArea } from '@/context/PriceAreaContext';
import { useLanguage } from '@/context/LanguageContext';
import { Card, Chip, ChipRow, Empty, Page, PageHeader, SearchBox, SourceBadge, Tile } from '@/components/ui/kit';
import { categoryVisual, itemVisual } from '@/lib/visuals';
import {
  CatalogItem, OUTLET_LABELS, categories, getItemPrice, isInSeason, searchFoods, shoppableItems, subcategories, toBnDigits, UNIT_LABELS,
} from '@/lib/catalog';

type OutletFilter = 'all' | 'local' | 'shop' | 'online';

export default function FoodsPage() {
  const { lang } = useLanguage();
  usePriceArea(); // prices follow the chosen division / own prices
  const bn = lang === 'bn';
  const n = (v: number) => (bn ? toBnDigits(v) : String(v));
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const [outlet, setOutlet] = useState<OutletFilter>('all');
  const [seasonOnly, setSeasonOnly] = useState(false);

  // Allow deep links like /foods?c=fish
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get('c');
    if (c && categories.some((x) => x.id === c)) setCat(c);
  }, []);

  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const i of shoppableItems) m[i.category] = (m[i.category] ?? 0) + 1;
    return m;
  }, []);

  const list = useMemo(() => {
    let items: CatalogItem[] = q.trim() ? searchFoods(q, 200) : cat ? shoppableItems.filter((i) => i.category === cat) : [];
    if (q.trim() && cat) items = items.filter((i) => i.category === cat);
    if (outlet !== 'all') items = items.filter((i) => i.outlets.some((o) => OUTLET_LABELS[o].group === outlet));
    if (seasonOnly) items = items.filter((i) => isInSeason(i));
    return items;
  }, [q, cat, outlet, seasonOnly]);

  const showGrid = !q.trim() && !cat;
  const grouped = useMemo(() => {
    if (q.trim()) return [['', list]] as [string, CatalogItem[]][];
    const g = new Map<string, CatalogItem[]>();
    for (const i of list) g.set(i.subcategory, [...(g.get(i.subcategory) ?? []), i]);
    return [...g.entries()];
  }, [list, q]);

  return (
    <Page>
      <PageHeader
        title={bn ? 'সব খাবার' : 'All foods'}
        subtitle={bn ? `${n(shoppableItems.length)}টি বাংলাদেশি খাবার — দাম, পুষ্টি ও কোথায় পাবেন` : `${shoppableItems.length} Bangladeshi foods — price, nutrition and where to buy`}
      />
      <SearchBox value={q} onChange={setQ} placeholder={bn ? 'খুঁজুন: ইলিশ, পটল, boal, okra…' : 'Search: ilish, potol, boal, okra…'} />

      {showGrid ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {categories.filter((c) => counts[c.id]).map((c) => (
            <button key={c.id} type="button" onClick={() => setCat(c.id)}
              className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/90 p-3 text-left shadow-sm shadow-slate-900/[0.03] transition hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-md dark:bg-slate-900/70 dark:border-slate-800">
              <Tile emoji={c.emoji} gradient={categoryVisual(c.id).gradient} size="sm" />
              <span className="min-w-0">
                <span className="block font-medium leading-tight">{bn ? c.bn : c.en}</span>
                <span className="text-xs text-slate-500">{n(counts[c.id])}{bn ? 'টি' : ' items'}</span>
              </span>
            </button>
          ))}
        </div>
      ) : (
        <>
          <ChipRow>
            <Chip active={!cat} onClick={() => setCat(null)}>{bn ? 'সব বিভাগ' : 'All categories'}</Chip>
            {categories.filter((c) => counts[c.id]).map((c) => (
              <Chip key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>{c.emoji} {bn ? c.bn : c.en}</Chip>
            ))}
          </ChipRow>
          <ChipRow>
            {([['all', bn ? 'যেকোনো জায়গা' : 'Anywhere'], ['local', bn ? 'কাঁচা বাজার / মুদি দোকান' : 'Local bazar / grocery'], ['shop', bn ? 'সুপার শপ' : 'Super shop'], ['online', bn ? 'অনলাইন' : 'Online']] as [OutletFilter, string][]).map(([v, label]) => (
              <Chip key={v} active={outlet === v} onClick={() => setOutlet(v)}>{label}</Chip>
            ))}
            <Chip active={seasonOnly} onClick={() => setSeasonOnly(!seasonOnly)}>{bn ? '🌱 এখন মৌসুম' : '🌱 In season now'}</Chip>
          </ChipRow>

          {!list.length && <Empty>{bn ? 'কিছু পাওয়া যায়নি। অন্য বানানে চেষ্টা করুন।' : 'Nothing found. Try another spelling.'}</Empty>}
          {grouped.map(([sub, items]) => (
            <section key={sub || 'results'} className="space-y-2">
              {sub && <h2 className="text-sm font-semibold text-slate-500">{bn ? subcategories[sub]?.bn : subcategories[sub]?.en}</h2>}
              <Card className="divide-y divide-slate-100 p-0 dark:divide-slate-800">
                {items.map((i) => <FoodRow key={i.id} item={i} lang={lang} />)}
              </Card>
            </section>
          ))}
        </>
      )}
    </Page>
  );
}

function FoodRow({ item, lang }: { item: CatalogItem; lang: 'bn' | 'en' }) {
  const bn = lang === 'bn';
  const p = getItemPrice(item, false);
  const unit = p ? UNIT_LABELS[p.unit] ?? { en: p.unit, bn: p.unit } : null;
  const where = [...new Set(item.outlets.map((o) => OUTLET_LABELS[o].group))]
    .map((g) => (g === 'local' ? (bn ? 'বাজার' : 'bazar') : g === 'shop' ? (bn ? 'সুপার শপ' : 'super shop') : bn ? 'অনলাইন' : 'online'))
    .join(' · ');
  return (
    <Link href={`/foods/${item.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50">
      <div className="flex min-w-0 items-center gap-3">
      <Tile {...itemVisual(item)} size="sm" />
      <div className="min-w-0">
        <div className="font-medium truncate">{bn ? item.nameBn : item.nameEn}</div>
        <div className="text-xs text-slate-500 truncate">
          {bn ? item.nameEn : item.nameBn} · {where}
          {!isInSeason(item) && <span className="text-amber-700">{bn ? ' · মৌসুম নয়' : ' · off season'}</span>}
        </div>
      </div>
      </div>
      {p && unit && (
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="text-sm font-semibold tabular-nums">৳{bn ? toBnDigits(p.avg) : p.avg}<span className="text-xs font-normal text-slate-500">/{bn ? unit.bn : unit.en}</span></span>
          <SourceBadge source={p.source} lang={lang} title={bn ? p.labelBn : p.labelEn} />
        </div>
      )}
    </Link>
  );
}
