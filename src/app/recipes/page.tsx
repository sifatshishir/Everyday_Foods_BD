'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Clock, ExternalLink, X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { Chip, ChipRow, Empty, Page, PageHeader, SearchBox, Segmented, Tile } from '@/components/ui/kit';
import { recipeVisual } from '@/lib/visuals';
import { CatalogItem, formatTaka, getCatalogItem, searchFoods, toBnDigits } from '@/lib/catalog';
import { Recipe, RecipeMatch, ingredientLabel, recipeCost, recipesForIngredients, searchRecipes, webSearchLink } from '@/lib/recipes';

type Mode = 'ingredients' | 'name';
type Meal = 'all' | Recipe['meals'][number];

const QUICK_PICKS = ['egg', 'potato', 'masoor-dal', 'rui', 'chicken-broiler', 'pangas', 'lau', 'potol', 'brinjal', 'tomato', 'lal-shak', 'chingri', 'beef', 'mishti-kumra', 'chira', 'atta'];

const KIND_LABEL: Record<RecipeMatch['kind'], { en: string; bn: string; cls: string }> = {
  exact: { en: 'Match', bn: 'মিলেছে', cls: 'bg-brand-50 text-brand-800' },
  ingredient: { en: 'Uses your ingredients', bn: 'আপনার উপকরণে', cls: 'bg-brand-50 text-brand-800' },
  similar: { en: 'Similar ingredient', bn: 'কাছাকাছি উপকরণে', cls: 'bg-sky-50 text-sky-800' },
  popular: { en: 'Everyday favourite', bn: 'জনপ্রিয় রান্না', cls: 'bg-slate-100 text-slate-700' },
};

export default function RecipesPage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const [mode, setMode] = useState<Mode>('ingredients');
  const [picked, setPicked] = useState<string[]>([]);
  const [foodQ, setFoodQ] = useState('');
  const [q, setQ] = useState('');
  const [meal, setMeal] = useState<Meal>('all');

  // Deep links: /recipes?i=egg,potato or /recipes?q=khichuri
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const i = sp.get('i')?.split(',').filter((id) => getCatalogItem(id)) ?? [];
    const qq = sp.get('q') ?? '';
    if (i.length) setPicked(i);
    if (qq) { setQ(qq); setMode('name'); }
  }, []);
  useEffect(() => {
    const sp = new URLSearchParams();
    if (mode === 'ingredients' && picked.length) sp.set('i', picked.join(','));
    if (mode === 'name' && q.trim()) sp.set('q', q.trim());
    const s = sp.toString();
    window.history.replaceState(null, '', s ? `/recipes?${s}` : '/recipes');
  }, [mode, picked, q]);

  const suggestions = useMemo(() => (foodQ.trim() ? searchFoods(foodQ, 8).filter((f) => !picked.includes(f.id)) : []), [foodQ, picked]);
  const quick = useMemo(() => QUICK_PICKS.map((id) => getCatalogItem(id)).filter((x): x is CatalogItem => !!x && !picked.includes(x.id)), [picked]);

  const matches = useMemo(() => {
    const list = mode === 'ingredients' ? (picked.length ? recipesForIngredients(picked) : searchRecipes('', 12)) : searchRecipes(q);
    const filtered = meal === 'all' ? list : list.filter((m) => m.recipe.meals.includes(meal));
    // Never let a filter empty the list: fall back to the unfiltered results.
    return filtered.length >= 2 ? filtered : list;
  }, [mode, picked, q, meal]);

  const add = (id: string) => { setPicked((p) => (p.includes(id) ? p : [...p, id])); setFoodQ(''); };
  const remove = (id: string) => setPicked((p) => p.filter((x) => x !== id));
  const webQuery = mode === 'name' ? q : picked.map((id) => getCatalogItem(id)?.nameBn).join(' ');

  return (
    <Page>
      <PageHeader
        title={bn ? 'আজ কী রান্না করবেন?' : 'What to cook today?'}
        subtitle={bn ? 'ঘরে যা আছে বেছে নিন — রেসিপি, খরচ ও পুষ্টি দেখুন' : 'Pick what you have — see recipes, cost and nutrition'}
      />
      <Segmented<Mode>
        value={mode}
        onChange={setMode}
        options={[
          { value: 'ingredients', label: bn ? 'উপকরণ দিয়ে' : 'By ingredients' },
          { value: 'name', label: bn ? 'নাম দিয়ে' : 'By name' },
        ]}
      />

      {mode === 'ingredients' ? (
        <div className="space-y-3">
          <div className="relative">
            <SearchBox value={foodQ} onChange={setFoodQ} placeholder={bn ? 'উপকরণ লিখুন: ডিম, আলু, ইলিশ…' : 'Type an ingredient: egg, potato, ilish…'} />
            {suggestions.length > 0 && (
              <ul className="absolute z-20 mt-1 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg dark:bg-slate-900 dark:border-slate-700">
                {suggestions.map((f) => (
                  <li key={f.id}>
                    <button type="button" onClick={() => add(f.id)} className="flex w-full justify-between px-4 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800">
                      <span>{bn ? f.nameBn : f.nameEn}</span>
                      <span className="text-xs text-slate-500">{bn ? f.nameEn : f.nameBn}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {picked.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {picked.map((id) => {
                const f = getCatalogItem(id)!;
                return (
                  <button key={id} type="button" onClick={() => remove(id)}
                    className="inline-flex items-center gap-1 rounded-full bg-brand-gradient px-3 py-1.5 text-sm text-white shadow-sm">
                    {bn ? f.nameBn : f.nameEn} <X className="h-3.5 w-3.5" aria-label={bn ? 'সরান' : 'remove'} />
                  </button>
                );
              })}
              <button type="button" onClick={() => setPicked([])} className="text-sm text-slate-500 underline">{bn ? 'সব মুছুন' : 'Clear'}</button>
            </div>
          )}
          <ChipRow>
            {quick.map((f) => (
              <Chip key={f.id} onClick={() => add(f.id)}>+ {bn ? f.nameBn : f.nameEn}</Chip>
            ))}
          </ChipRow>
        </div>
      ) : (
        <SearchBox value={q} onChange={setQ} autoFocus placeholder={bn ? 'রান্নার নাম: খিচুড়ি, ভর্তা, shorshe ilish…' : 'Dish name: khichuri, bhorta, shorshe ilish…'} />
      )}

      <ChipRow>
        {(['all', 'breakfast', 'lunch', 'dinner', 'snack'] as Meal[]).map((m) => (
          <Chip key={m} active={meal === m} onClick={() => setMeal(m)}>
            {{ all: bn ? 'সব বেলা' : 'Any meal', breakfast: bn ? 'সকালের নাস্তা' : 'Breakfast', lunch: bn ? 'দুপুর' : 'Lunch', dinner: bn ? 'রাত' : 'Dinner', snack: bn ? 'বিকেলের নাস্তা' : 'Snack' }[m]}
          </Chip>
        ))}
      </ChipRow>

      {mode === 'ingredients' && !picked.length && (
        <p className="text-sm text-slate-500">{bn ? 'উপকরণ বাছাই করুন — নিচে প্রতিদিনের জনপ্রিয় রান্না:' : 'Pick ingredients — meanwhile, everyday favourites:'}</p>
      )}

      <div className="grid gap-3">
        {matches.map((m) => <RecipeCard key={m.recipe.id} m={m} picked={picked} lang={lang} showKind={mode === 'name' || picked.length > 0} />)}
        {!matches.length && <Empty>{bn ? 'কিছু পাওয়া যায়নি' : 'Nothing found'}</Empty>}
      </div>

      {webQuery.trim() && (
        <a href={webSearchLink(webQuery)} target="_blank" rel="noreferrer"
          className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 hover:border-brand-400 dark:border-slate-700 dark:text-slate-200">
          <ExternalLink className="h-4 w-4" />
          {bn ? `"${webQuery}" — আরও রান্নার ভিডিও ইউটিউবে দেখুন` : `More "${webQuery}" cooking videos on YouTube`}
        </a>
      )}
    </Page>
  );
}

function RecipeCard({ m, picked, lang, showKind }: { m: RecipeMatch; picked: string[]; lang: 'bn' | 'en'; showKind: boolean }) {
  const bn = lang === 'bn';
  const r = m.recipe;
  const cost = recipeCost(r, r.serves, picked);
  const kind = KIND_LABEL[m.kind];
  const use = picked.length ? `?use=${picked.join(',')}` : '';
  return (
    <Link href={`/recipes/${r.id}${use}`}
      className="block rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm shadow-slate-900/[0.03] transition hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-md dark:bg-slate-900/70 dark:border-slate-800">
      <div className="flex items-start justify-between gap-3">
        <Tile {...recipeVisual(r.type)} size="md" />
        <div className="min-w-0 flex-1">
          <div className="font-semibold leading-snug">{bn ? r.nameBn : r.nameEn}</div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{bn ? `${toBnDigits(r.timeMin)} মিনিট` : `${r.timeMin} min`}</span>
            {showKind && <span className={`rounded-md px-1.5 py-0.5 font-medium ${kind.cls}`}>{bn ? kind.bn : kind.en}</span>}
          </div>
        </div>
        {cost.pricedShare >= 0.5 && (
          <div className="shrink-0 text-right">
            <div className="font-semibold tabular-nums">{formatTaka(cost.perServing, lang)}</div>
            <div className="text-[11px] text-slate-500">{bn ? 'জনপ্রতি' : 'per person'}</div>
          </div>
        )}
      </div>
      {m.kind === 'similar' && m.similarTo && (
        <p className="mt-2 text-xs text-sky-800">
          {bn ? `${m.similarTo.selected.nameBn}-এর বদলে ${m.similarTo.used.nameBn} দিয়ে রান্না — একই রকম হয়` : `Made with ${m.similarTo.used.nameEn} — works with ${m.similarTo.selected.nameEn} too`}
        </p>
      )}
      {m.missing.length > 0 && (
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
          {bn ? 'আরও লাগবে: ' : 'Also needs: '}
          {m.missing.slice(0, 4).map((i) => ingredientLabel(i, lang).name).join(', ')}
          {m.missing.length > 4 ? '…' : ''}
        </p>
      )}
    </Link>
  );
}
