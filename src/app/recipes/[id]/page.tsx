'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { usePriceArea } from '@/context/PriceAreaContext';
import { Clock, ExternalLink, Share2 } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { Card, Hero, Page, PageHeader, Section, SourceBadge, Stepper, btnPrimary, btnSecondary } from '@/components/ui/kit';
import { recipeVisual } from '@/lib/visuals';
import { formatTaka, getItemPrice, toBnDigits } from '@/lib/catalog';
import { amountLabel, getRecipe, ingredientCandidates, ingredientLabel, recipeCost, webSearchLink } from '@/lib/recipes';
import { tcbReport } from '@/lib/prices';

const NUTR: { key: string; en: string; bn: string; unit: string }[] = [
  { key: 'kcal', en: 'Energy', bn: 'শক্তি', unit: 'kcal' },
  { key: 'protein', en: 'Protein', bn: 'প্রোটিন', unit: 'g' },
  { key: 'carbs', en: 'Carbs', bn: 'শর্করা', unit: 'g' },
  { key: 'fat', en: 'Fat', bn: 'চর্বি', unit: 'g' },
  { key: 'fiber', en: 'Fibre', bn: 'আঁশ', unit: 'g' },
  { key: 'iron', en: 'Iron', bn: 'আয়রন', unit: 'mg' },
  { key: 'calcium', en: 'Calcium', bn: 'ক্যালসিয়াম', unit: 'mg' },
  { key: 'vitC', en: 'Vitamin C', bn: 'ভিটামিন সি', unit: 'mg' },
];

const DIFF = { easy: { en: 'Easy', bn: 'সহজ' }, medium: { en: 'Medium', bn: 'মাঝারি' }, hard: { en: 'Takes effort', bn: 'একটু কঠিন' } };

export default function RecipeDetailPage({ params }: { params: { id: string } }) {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const d = (v: number | string) => (bn ? toBnDigits(v) : String(v));
  const recipe = getRecipe(decodeURIComponent(params.id));
  const [servings, setServings] = useState(recipe?.serves ?? 4);
  const [useIds, setUseIds] = useState<string[]>([]);
  /** Per ingredient line (index in recipe.ingredients): the item the user chose. */
  const [choice, setChoice] = useState<Record<number, string>>({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    setUseIds(sp.get('use')?.split(',').filter(Boolean) ?? []);
    const s = Number(sp.get('s'));
    if (s >= 1 && s <= 30) setServings(s);
  }, []);

  const picked = useMemo(() => {
    if (!recipe) return [];
    let ids = [...useIds];
    for (const [idx, id] of Object.entries(choice)) {
      const cands = ingredientCandidates(recipe.ingredients[Number(idx)]).map((c) => c.id);
      ids = ids.filter((x) => !cands.includes(x));
      ids.push(id);
    }
    return ids;
  }, [recipe, useIds, choice]);

  const { area, myPrices } = usePriceArea();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- costs read area/own prices from the price module
  const cost = useMemo(() => (recipe ? recipeCost(recipe, servings, picked) : null), [recipe, servings, picked, area, myPrices]);

  if (!recipe || !cost) {
    return (
      <Page>
        <PageHeader title={bn ? 'রেসিপি পাওয়া যায়নি' : 'Recipe not found'} back={{ href: '/recipes', label: bn ? 'রেসিপি' : 'Recipes' }} />
      </Page>
    );
  }

  const name = bn ? recipe.nameBn : recipe.nameEn;
  const steps = bn ? recipe.stepsBn : recipe.stepsEn;
  const lineFor = (idx: number) => cost.lines.find((l) => l.ingredient === recipe.ingredients[idx]);
  const scale = servings / recipe.serves;
  const mains = recipe.ingredients.map((ing, idx) => ({ ing, idx })).filter((x) => !x.ing.basic && !x.ing.optional);
  const basics = recipe.ingredients.map((ing, idx) => ({ ing, idx })).filter((x) => x.ing.basic && !x.ing.optional);
  const optional = recipe.ingredients.map((ing, idx) => ({ ing, idx })).filter((x) => x.ing.optional);

  const shareText = () => {
    const url = `${window.location.origin}/recipes/${recipe.id}?s=${servings}${picked.length ? `&use=${picked.join(',')}` : ''}`;
    const lines = [...mains, ...basics].map(({ ing, idx }) => {
      const l = lineFor(idx);
      return `• ${ingredientLabel(ing, lang, l?.item ?? undefined).name} — ${amountLabel(l?.item ?? null, ing.grams * scale, lang)}`;
    });
    return bn
      ? `🍳 ${name} (${d(servings)} জনের জন্য)\nআনুমানিক খরচ: ${formatTaka(cost.total, lang)} (জনপ্রতি ${formatTaka(cost.perServing, lang)}) — ${d(tcbReport.reportDate)} এর বাজারদরে\n\nউপকরণ:\n${lines.join('\n')}\n\nরান্নার নিয়ম: ${url}`
      : `🍳 ${name} (for ${servings})\nApprox. cost: ${formatTaka(cost.total, lang)} (${formatTaka(cost.perServing, lang)} per person) — prices of ${tcbReport.reportDate}\n\nIngredients:\n${lines.join('\n')}\n\nMethod: ${url}`;
  };
  const share = async () => {
    const text = shareText();
    if (navigator.share) {
      try { await navigator.share({ title: name, text }); return; } catch { /* cancelled */ }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(shareText()); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ }
  };

  const row = (ing: (typeof recipe.ingredients)[number], idx: number, showCost: boolean) => {
    const l = lineFor(idx);
    const cands = ingredientCandidates(ing);
    const chosen = l?.item ?? cands[0] ?? null;
    const label = ingredientLabel(ing, lang, chosen ?? undefined);
    const price = chosen ? getItemPrice(chosen) : null;
    return (
      <li key={idx} className="flex items-start justify-between gap-3 py-2.5">
        <div className="min-w-0">
          {cands.length > 1 ? (
            <select
              value={chosen?.id}
              onChange={(e) => setChoice((c) => ({ ...c, [idx]: e.target.value }))}
              className="max-w-full rounded-lg border border-slate-200 bg-white py-1 pl-2 pr-7 font-medium dark:bg-slate-900 dark:border-slate-700"
              aria-label={bn ? 'উপকরণ বদলান' : 'Change ingredient'}
            >
              {cands.map((c) => <option key={c.id} value={c.id}>{bn ? c.nameBn : c.nameEn}</option>)}
            </select>
          ) : (
            <span className="font-medium">{label.name}</span>
          )}
          <div className="text-xs text-slate-500">{amountLabel(chosen, ing.grams * scale, lang)}</div>
        </div>
        {showCost && (
          <div className="flex shrink-0 items-center gap-1.5 text-sm">
            {l?.taka != null ? (
              <>
                <span className="tabular-nums">{formatTaka(l.taka, lang)}</span>
                {l.source && <SourceBadge source={l.source} lang={lang} title={price ? (bn ? price.labelBn : price.labelEn) : undefined} />}
              </>
            ) : (
              <span className="text-xs text-slate-400">{bn ? 'দাম নেই' : 'no price'}</span>
            )}
          </div>
        )}
      </li>
    );
  };

  return (
    <Page>
      <Link href="/recipes" className="text-sm text-slate-500 hover:text-brand-700 dark:text-slate-400">← {bn ? 'রেসিপি' : 'Recipes'}</Link>
      <Hero {...recipeVisual(recipe)}>
        <h1 className="text-2xl font-extrabold leading-tight sm:text-3xl">{name}</h1>
        <p className="text-sm text-white/90">{bn ? recipe.nameEn : recipe.nameBn}</p>
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-medium">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2.5 py-1 backdrop-blur"><Clock className="h-3.5 w-3.5" />{bn ? `${d(recipe.timeMin)} মিনিট` : `${recipe.timeMin} min`}</span>
          <span className="rounded-full bg-black/20 px-2.5 py-1 backdrop-blur">{bn ? DIFF[recipe.difficulty].bn : DIFF[recipe.difficulty].en}</span>
        </div>
      </Hero>

      <Card className="space-y-3">
        <Stepper label={bn ? 'কতজনের জন্য' : 'Servings'} value={servings} onChange={setServings} min={1} max={30} format={d} />
        <div className="flex items-end justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
          <div>
            <div className="text-sm text-slate-500">{bn ? 'মোট বাজার খরচ' : 'Total cost'}</div>
            <div className="text-3xl font-bold tabular-nums">{formatTaka(cost.total, lang)}</div>
          </div>
          <div className="text-right">
            <div className="text-lg font-semibold tabular-nums">{formatTaka(cost.perServing, lang)}</div>
            <div className="text-xs text-slate-500">{bn ? 'জনপ্রতি' : 'per person'}</div>
          </div>
        </div>
        <p className="text-xs text-slate-500">
          {bn
            ? `${d(tcbReport.reportDate)} তারিখের দামে। ${cost.tcbShare > 0.995 ? 'সব উপকরণ টিসিবির দৈনিক দরে।' : `${d(Math.round(cost.tcbShare * 100))}% উপকরণ টিসিবির দৈনিক দরে, বাকিটা মাসিক/আনুমানিক দরে।`}`
            : `At prices of ${tcbReport.reportDate}. ${cost.tcbShare > 0.995 ? 'All ingredients at TCB daily prices.' : `${Math.round(cost.tcbShare * 100)}% of ingredients at TCB daily prices, the rest monthly/estimated.`}`}
          {cost.unpriced.length > 0 && (bn ? ` দাম পাওয়া যায়নি: ${cost.unpriced.map((i) => i.nameBn).join(', ')}।` : ` No price for: ${cost.unpriced.map((i) => i.nameEn).join(', ')}.`)}
        </p>
      </Card>

      <Section title={bn ? 'উপকরণ' : 'Ingredients'}>
        <Card className="py-1">
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {mains.map((x) => row(x.ing, x.idx, true))}
          </ul>
          {basics.length > 0 && (
            <>
              <div className="pt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{bn ? 'তেল, মসলা ও অন্যান্য' : 'Oil, spices & basics'}</div>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {basics.map((x) => row(x.ing, x.idx, true))}
              </ul>
            </>
          )}
          {optional.length > 0 && (
            <>
              <div className="pt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{bn ? 'ইচ্ছা হলে (খরচে ধরা নেই)' : 'Optional (not in cost)'}</div>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {optional.map((x) => row(x.ing, x.idx, false))}
              </ul>
            </>
          )}
        </Card>
      </Section>

      <Section title={bn ? 'রান্নার নিয়ম' : 'Method'}>
        <ol className="space-y-3">
          {steps.map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-gradient text-sm font-semibold text-white shadow-sm">{d(i + 1)}</span>
              <p className="pt-0.5 leading-relaxed">{s}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section title={bn ? 'পুষ্টি (জনপ্রতি)' : 'Nutrition (per serving)'}>
        <Card>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
            {NUTR.filter((x) => recipe.nutritionPerServing[x.key] != null).map((x) => (
              <div key={x.key}>
                <div className="text-xs text-slate-500">{bn ? x.bn : x.en}</div>
                <div className="font-semibold tabular-nums">{d(Math.round(recipe.nutritionPerServing[x.key]))} {x.unit}</div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">
            {bn ? 'FAO/INFOODS বাংলাদেশ খাদ্য উপাদান সারণি থেকে হিসাব করা' : 'Calculated from the FAO/INFOODS Food Composition Table for Bangladesh'}
            {recipe.nutritionCoverage < 0.9 && (bn ? ` (${d(Math.round(recipe.nutritionCoverage * 100))}% উপকরণের তথ্য আছে)` : ` (${Math.round(recipe.nutritionCoverage * 100)}% of ingredients covered)`)}
          </p>
        </Card>
      </Section>

      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={share} className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 font-medium ${btnPrimary}`}>
          <Share2 className="h-4 w-4" /> {bn ? 'শেয়ার করুন' : 'Share'}
        </button>
        <button type="button" onClick={copy} className={`rounded-2xl px-4 py-3 font-medium ${btnSecondary}`}>
          {copied ? (bn ? 'কপি হয়েছে ✓' : 'Copied ✓') : bn ? 'বাজারের তালিকা কপি' : 'Copy shopping list'}
        </button>
      </div>
      <a href={webSearchLink(recipe.nameBn)} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-sm text-slate-600 underline">
        <ExternalLink className="h-4 w-4" /> {bn ? 'রান্নার ভিডিও ইউটিউবে দেখুন' : 'Watch cooking videos on YouTube'}
      </a>
      <Link href="/plan" className="block text-center text-sm text-brand-700 underline">
        {bn ? 'পুরো সপ্তাহের খাবার পরিকল্পনা করুন →' : 'Plan the whole week →'}
      </Link>
    </Page>
  );
}
