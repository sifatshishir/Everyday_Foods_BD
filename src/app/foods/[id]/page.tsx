'use client';

import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { Card, Empty, Hero, Page, PageHeader, Section, SourceBadge } from '@/components/ui/kit';
import { itemVisual } from '@/lib/visuals';
import {
  OUTLET_LABELS, getCatalogItem, getCategory, getItemPrice, isInSeason, subcategories, toBnDigits, UNIT_LABELS,
} from '@/lib/catalog';
import { recipesForIngredients } from '@/lib/recipes';
import { usePriceArea } from '@/context/PriceAreaContext';
import { AreaPicker } from '@/components/AreaPicker';
import { MyPriceEditor } from '@/components/MyPriceEditor';

const MONTHS_BN = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const NUTRIENTS: { key: string; en: string; bn: string; unit: string }[] = [
  { key: 'kcal', en: 'Energy', bn: 'শক্তি', unit: 'kcal' },
  { key: 'protein', en: 'Protein', bn: 'প্রোটিন', unit: 'g' },
  { key: 'fat', en: 'Fat', bn: 'চর্বি', unit: 'g' },
  { key: 'carbs', en: 'Carbohydrate', bn: 'শর্করা', unit: 'g' },
  { key: 'fiber', en: 'Fibre', bn: 'আঁশ', unit: 'g' },
  { key: 'calcium', en: 'Calcium', bn: 'ক্যালসিয়াম', unit: 'mg' },
  { key: 'iron', en: 'Iron', bn: 'আয়রন', unit: 'mg' },
  { key: 'zinc', en: 'Zinc', bn: 'জিংক', unit: 'mg' },
  { key: 'vitA', en: 'Vitamin A', bn: 'ভিটামিন এ', unit: 'mcg' },
  { key: 'vitC', en: 'Vitamin C', bn: 'ভিটামিন সি', unit: 'mg' },
  { key: 'folate', en: 'Folate', bn: 'ফোলেট', unit: 'mcg' },
  { key: 'potassium', en: 'Potassium', bn: 'পটাশিয়াম', unit: 'mg' },
  { key: 'sodium', en: 'Sodium', bn: 'সোডিয়াম', unit: 'mg' },
];

export default function FoodDetailPage({ params }: { params: { id: string } }) {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  usePriceArea(); // re-render when the area or own price changes
  const n = (v: number | string) => (bn ? toBnDigits(v) : String(v));
  const item = getCatalogItem(decodeURIComponent(params.id));

  if (!item) {
    return (
      <Page>
        <PageHeader title={bn ? 'খাবারটি পাওয়া যায়নি' : 'Food not found'} back={{ href: '/foods', label: bn ? 'সব খাবার' : 'All foods' }} />
      </Page>
    );
  }

  const cat = getCategory(item.category);
  const price = getItemPrice(item);
  const unit = price ? UNIT_LABELS[price.unit] ?? { en: price.unit, bn: price.unit } : null;
  const recipeMatches = recipesForIngredients([item.id], 8);
  const months = item.seasonMonths;
  const tcb = price?.tcb;

  return (
    <Page>
      <Link href={`/foods?c=${item.category}`} className="text-sm text-slate-500 hover:text-brand-700 dark:text-slate-400">
        ← {cat ? (bn ? cat.bn : cat.en) : bn ? 'সব খাবার' : 'All foods'}
      </Link>
      <Hero {...itemVisual(item)}>
        <div className="text-xs font-semibold uppercase tracking-wide text-white/85">{bn ? subcategories[item.subcategory]?.bn : subcategories[item.subcategory]?.en}</div>
        <h1 className="text-2xl font-extrabold leading-tight sm:text-3xl">{bn ? item.nameBn : item.nameEn}</h1>
        <p className="text-sm text-white/90">
          {bn ? item.nameEn : item.nameBn}
          {item.regions.length > 0 && <> · {bn ? 'অঞ্চল: ' : 'Region: '}{item.regions.join(', ')}</>}
        </p>
      </Hero>

      <Card className="space-y-2">
        <div className="text-sm text-slate-500">{bn ? 'দাম' : 'Price'}</div>
        {price && unit ? (
          <>
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-3xl font-bold tabular-nums">৳{n(price.avg)}</span>
              <span className="text-slate-500">/ {bn ? unit.bn : unit.en}</span>
              {price.min !== price.max && <span className="text-sm text-slate-500">(৳{n(price.min)}–{n(price.max)})</span>}
              <SourceBadge source={price.source} lang={lang} />
            </div>
            <div className="text-xs text-slate-500">
              {price.area && '📍 '}
              {bn ? price.labelBn : price.labelEn}
              {price.base && price.base.avg !== price.avg && (bn ? ` • ঢাকা/জাতীয় দর ৳${n(price.base.avg)}` : ` • Dhaka/national ৳${n(price.base.avg)}`)}
              {price.sourceUrl && (
                <> • <a href={price.sourceUrl} target="_blank" rel="noreferrer" className="underline">{bn ? 'উৎস' : 'source'}</a></>
              )}
            </div>
            {tcb && (
              <div className="grid grid-cols-3 gap-2 pt-2 text-center text-sm">
                {([['weekAgo', bn ? '১ সপ্তাহ আগে' : '1 week ago'], ['monthAgo', bn ? '১ মাস আগে' : '1 month ago'], ['yearAgo', bn ? '১ বছর আগে' : '1 year ago']] as const).map(([k, label]) => {
                  const v = tcb[k];
                  return (
                    <div key={k} className="rounded-xl bg-slate-50 p-2 dark:bg-slate-800">
                      <div className="text-xs text-slate-500">{label}</div>
                      <div className="font-medium tabular-nums">{v ? `৳${n(v.min)}–${n(v.max)}` : '—'}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <div className="text-sm text-slate-600">
            {bn ? 'এই পণ্যের নির্ভরযোগ্য দাম এখনো পাওয়া যায়নি।' : 'No reliable price for this item yet.'}
          </div>
        )}
        <AreaPicker />
        <MyPriceEditor item={item} />
      </Card>

      <Section title={bn ? 'কোথায় পাবেন' : 'Where to buy'}>
        <Card className="space-y-2">
          <ul className="space-y-1.5">
            {item.outlets.map((o) => (
              <li key={o} className="flex items-center justify-between gap-2">
                <span>{bn ? OUTLET_LABELS[o].bn : OUTLET_LABELS[o].en}</span>
                {o === item.bestValueOutlet && (
                  <span className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-800">{bn ? 'সাধারণত সবচেয়ে সস্তা' : 'usually cheapest'}</span>
                )}
              </li>
            ))}
          </ul>
          {item.isBranded && (
            <p className="text-xs text-slate-500">{bn ? 'প্যাকেটজাত পণ্য — ব্র্যান্ডভেদে দাম ভিন্ন।' : 'Packaged product — price varies by brand.'}</p>
          )}
          <p className="text-sm">
            {months.length === 0
              ? bn ? '📅 সারা বছর পাওয়া যায়' : '📅 Available year-round'
              : `📅 ${bn ? 'মৌসুম' : 'Season'}: ${months.map((m) => (bn ? MONTHS_BN : MONTHS_EN)[m - 1]).join(', ')}`}
            {months.length > 0 && (
              <span className={isInSeason(item) ? 'text-brand-700' : 'text-amber-700'}>
                {' '}· {isInSeason(item) ? (bn ? 'এখন মৌসুম' : 'in season now') : bn ? 'এখন মৌসুম নয় — দাম বেশি হতে পারে' : 'off season now — may cost more'}
              </span>
            )}
          </p>
        </Card>
      </Section>

      <Section title={bn ? 'পুষ্টিগুণ (প্রতি ১০০ গ্রাম)' : 'Nutrition (per 100 g)'}>
        {item.nutrition ? (
          <Card className="p-0">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {NUTRIENTS.filter((x) => (item.nutrition as any)[x.key] != null).map((x) => (
                  <tr key={x.key}>
                    <td className="px-4 py-2 text-slate-600 dark:text-slate-300">{bn ? x.bn : x.en}</td>
                    <td className="px-4 py-2 text-right font-medium tabular-nums">{n((item.nutrition as any)[x.key])} {x.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="border-t border-slate-100 px-4 py-2 text-xs text-slate-500 dark:border-slate-800">
              {item.nutritionSource === 'fao_similar'
                ? bn ? 'কাছাকাছি একটি খাবারের মান — FAO/INFOODS বাংলাদেশ খাদ্য উপাদান সারণি ২০১৩' : 'Values of a closely similar food — FAO/INFOODS Food Composition Table for Bangladesh (2013)'
                : bn ? 'উৎস: FAO/INFOODS বাংলাদেশ খাদ্য উপাদান সারণি ২০১৩' : 'Source: FAO/INFOODS Food Composition Table for Bangladesh (2013)'}
            </p>
          </Card>
        ) : (
          <Empty>{bn ? 'এই খাবারের পুষ্টি তথ্য এখনো যোগ হয়নি।' : 'Nutrition data not added yet for this food.'}</Empty>
        )}
      </Section>

      <Section title={bn ? 'এটা দিয়ে কী রান্না করবেন' : 'What to cook with it'}>
        <div className="grid gap-2">
          {recipeMatches.map((m) => (
            <Link key={m.recipe.id} href={`/recipes/${m.recipe.id}?use=${item.id}`}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 hover:border-brand-400 dark:bg-slate-900 dark:border-slate-800">
              <span className="font-medium">{bn ? m.recipe.nameBn : m.recipe.nameEn}</span>
              <span className="text-xs text-slate-500">
                {m.kind === 'similar' && m.similarTo ? (bn ? `${m.similarTo.used.nameBn} দিয়ে` : `with ${m.similarTo.used.nameEn}`) : `${n(m.recipe.timeMin)} ${bn ? 'মিনিট' : 'min'}`}
              </span>
            </Link>
          ))}
        </div>
      </Section>

      {item.guideId && (
        <Link href={`/guide/${item.guideId}`} className="block text-sm text-brand-700 underline">
          {bn ? 'বিস্তারিত গাইড: কোনটা কিনবেন, স্বাস্থ্য পরামর্শ →' : 'Detailed guide: which to buy, health notes →'}
        </Link>
      )}
    </Page>
  );
}
