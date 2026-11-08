'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { bangladeshiFoods, foodCategoryMetadata } from '@/data/bangladeshiFoods';
import { BookOpen, Search, ArrowRight, Heart } from 'lucide-react';
import { toggleFavorite, getSavedFavorites } from '@/lib/storage';
import { PriceService } from '@/lib/foodServices';
import { categoryVisual, guideCatalogId, guideCatalogIds, guidePhoto, itemVisual } from '@/lib/visuals';
import { CatalogItem, categories as catalogCategories, getCatalogItem, getItemPrice, searchFoods, shoppableItems, subcategories, toBnDigits, UNIT_LABELS } from '@/lib/catalog';
import { usePriceArea } from '@/context/PriceAreaContext';

/** Guide categories → catalog categories, so every food of that kind is listed. */
const GUIDE_TO_CATALOG: Record<string, string[]> = {
  chicken: ['poultry'], meat: ['meat'], fish: ['fish', 'dry_fish'], eggs: ['eggs'], dal: ['pulses'],
  vegetables: ['vegetables', 'leafy_greens', 'roots_tubers'], fruits: ['fruits'], rice_grains: ['rice_grains'],
  dairy: ['dairy'], nuts_seeds: ['nuts_seeds', 'oils_fats'],
};
/** Catalog categories with no hand-written guide profiles get their own pills. */
const EXTRA_CATALOG = ['spices', 'sweeteners', 'sweets', 'bakery_snacks', 'beverages', 'packaged', 'baby_food'];
const PAGE = 60;

interface CardData {
  key: string;
  href: string;
  name: string;
  summary: string;
  gradient: string;
  emoji: string;
  catLabel: string;
  img?: string;
  price?: { text: string; badge: string; title: string; official: boolean };
  kcal?: number;
  protein?: number;
  carbs?: number;
  footer?: string;
  fav?: { on: boolean; toggle: (e: React.MouseEvent) => void };
}

/** Full-photo card: the food's photo is the background, text sits on a dark fade at the bottom. */
function GuideCard({ c, bn }: { c: CardData; bn: boolean }) {
  const chip = (
    <span className="bg-black/35 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold border border-white/20 flex items-center gap-1.5 shadow-xs">
      <span>{c.emoji}</span>
      <span>{c.catLabel}</span>
    </span>
  );
  const fav = c.fav ? (
    <button
      onClick={c.fav.toggle}
      aria-label={bn ? 'প্রিয় তালিকায় রাখুন' : 'Add to favourites'}
      className={`w-8 h-8 rounded-full backdrop-blur-md flex items-center justify-center transition-all shadow-xs ${c.fav.on ? 'bg-rose-500 text-white' : 'bg-black/35 hover:bg-black/55 text-white'}`}
    >
      <Heart className={`w-4 h-4 ${c.fav.on ? 'fill-white' : ''}`} />
    </button>
  ) : <span />;
  const price = c.price && (
    <>
      <span className="bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-xl text-xs font-black border border-white/10 text-amber-300 shadow-xs">{c.price.text}</span>
      <span
        title={c.price.title}
        className={`backdrop-blur-md px-2 py-0.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wide border ${c.price.official ? 'bg-emerald-950/80 border-emerald-400/30 text-emerald-300' : 'bg-slate-900/80 border-white/20 text-slate-200'}`}
      >
        {c.price.badge}
      </span>
    </>
  );
  const photo = c.img ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={c.img} alt={c.name} loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
  ) : (
    <span className="absolute -right-2 -bottom-4 -z-10 text-8xl opacity-25 pointer-events-none select-none">{c.emoji}</span>
  );
  const nut = (cls: string) =>
    c.kcal != null && (
      <>
        <span className={cls}>{Math.round(c.kcal)} kcal</span>
        {c.protein != null && <span className={cls}>{c.protein}g {bn ? 'প্রোটিন' : 'Protein'}</span>}
        {c.carbs != null && <span className={cls}>{c.carbs}g {bn ? 'শর্করা' : 'Carbs'}</span>}
      </>
    );
  const details = (
    <span className="flex items-center gap-1 transition-transform group-hover:translate-x-1">
      {bn ? 'বিস্তারিত' : 'Details'} <ArrowRight className="w-3.5 h-3.5" />
    </span>
  );

  return (
    <Link
      href={c.href}
      className={`group relative isolate flex min-h-[340px] flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br ${c.gradient} text-white shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-card-hover`}
    >
      {photo}
      {/* category tint, light at the top, dark at the bottom where the text sits */}
      <div className={`absolute inset-0 -z-10 bg-gradient-to-br ${c.gradient} opacity-25 mix-blend-multiply`} />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-slate-950/10" />
      <div className="flex items-center justify-between p-4">{chip}{fav}</div>
      <div className="space-y-2.5 p-5">
        {price && <div className="flex flex-wrap items-center gap-2">{price}</div>}
        <h3 className="text-xl font-extrabold leading-snug drop-shadow">{c.name}</h3>
        <p className="text-xs leading-relaxed text-white/85 line-clamp-2">{c.summary}</p>
        <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px] font-bold">
          {nut('rounded-lg bg-white/15 px-2 py-0.5 backdrop-blur-md')}
          {c.footer && !c.price && <span className="rounded-lg bg-white/15 px-2 py-0.5 backdrop-blur-md">{c.footer}</span>}
          <span className="ml-auto text-xs text-white/90">{details}</span>
        </div>
      </div>
    </Link>
  );
}

export default function FoodGuidePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  usePriceArea(); // prices follow the chosen division / own prices
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [shown, setShown] = useState(PAGE);

  React.useEffect(() => {
    setFavorites(getSavedFavorites());
  }, []);
  React.useEffect(() => setShown(PAGE), [selectedCategory, searchQuery]);

  const catalogCat = (id: string) => catalogCategories.find((c) => c.id === id);
  const pills: { id: string; name: string; nameBn: string; emoji: string }[] = [
    { id: 'all', name: 'All Foods', nameBn: 'সব খাবার', emoji: '🥗' },
    { id: 'chicken', name: 'Chicken & poultry', nameBn: 'মুরগি ও হাঁস', emoji: '🍗' },
    { id: 'meat', name: 'Meat', nameBn: 'মাংস', emoji: '🥩' },
    { id: 'fish', name: 'Fish', nameBn: 'মাছ', emoji: '🐟' },
    { id: 'eggs', name: 'Eggs', nameBn: 'ডিম', emoji: '🥚' },
    { id: 'dal', name: 'Dal & Legumes', nameBn: 'ডাল ও শিম', emoji: '🍲' },
    { id: 'vegetables', name: 'Vegetables', nameBn: 'শাকসবজি', emoji: '🥬' },
    { id: 'fruits', name: 'Fruits', nameBn: 'ফলমূল', emoji: '🍌' },
    { id: 'rice_grains', name: 'Grains', nameBn: 'চাল ও শস্য', emoji: '🌾' },
    { id: 'dairy', name: 'Dairy & Milk', nameBn: 'দুধ ও দই', emoji: '🥛' },
    { id: 'nuts_seeds', name: 'Nuts, seeds & oils', nameBn: 'বাদাম, বীজ ও তেল', emoji: '🥜' },
    ...EXTRA_CATALOG.map((id) => {
      const c = catalogCat(id);
      return { id, name: c?.en ?? id, nameBn: c?.bn ?? id, emoji: c?.emoji ?? '🍽️' };
    }),
  ];

  const q = searchQuery.trim();
  const guideFoods = bangladeshiFoods.filter((food) => {
    const matchesCategory = selectedCategory === 'all' || food.category === selectedCategory;
    const query = q.toLowerCase();
    const matchesSearch = !query || food.name.toLowerCase().includes(query) || food.nameBn.includes(query) || food.shortSummary.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  // Every other catalog food of the chosen kind (e.g. cashew, almond, pistachio under nuts).
  const catalogFoods = useMemo(() => {
    const cats = selectedCategory === 'all' ? null : new Set(GUIDE_TO_CATALOG[selectedCategory] ?? [selectedCategory]);
    const pool = q ? searchFoods(q, 300) : shoppableItems;
    return pool.filter((i) => !guideCatalogIds.has(i.id) && (!cats || cats.has(i.category)));
  }, [selectedCategory, q]);

  const handleToggleFav = (e: React.MouseEvent, foodId: string) => {
    e.preventDefault();
    setFavorites(toggleFavorite(foodId));
  };

  const n = (x: number) => (bn ? toBnDigits(x) : String(x));
  /** The same price the rest of the app shows (TCB → WFP → report → estimate, area, own price). */
  const catalogPrice = (item: CatalogItem): CardData['price'] => {
    const p = getItemPrice(item);
    const unit = p ? UNIT_LABELS[p.unit] ?? { en: p.unit, bn: p.unit } : null;
    if (!p || !unit) return undefined;
    return {
      text: `৳${n(p.avg)} / ${bn ? unit.bn : unit.en}`,
      badge: p.source === 'TCB' ? (bn ? 'টিসিবি' : 'TCB') : p.source === 'WFP' ? 'WFP' : p.source === 'mine' ? (bn ? 'আমার দাম' : 'My price') : bn ? 'আনুমানিক' : 'Estimate',
      title: bn ? p.labelBn : p.labelEn,
      official: p.source === 'TCB' || p.source === 'WFP',
    };
  };

  const guideCards: CardData[] = guideFoods.map((food) => {
    const meta = foodCategoryMetadata[food.category] || { emoji: '🍲', color: 'from-emerald-600 to-teal-700', label: '', labelBn: '' };
    const pd = PriceService.getPriceDisplay(food.id);
    const linked = guideCatalogId(food.id);
    const linkedItem = linked ? getCatalogItem(linked) : undefined;
    const current = linkedItem ? catalogPrice(linkedItem) : undefined;
    return {
      key: food.id,
      href: `/guide/${food.id}`,
      name: bn ? food.nameBn : food.name,
      summary: bn ? food.shortSummaryBn : food.shortSummary,
      gradient: meta.color,
      emoji: meta.emoji,
      catLabel: bn ? meta.labelBn : meta.label,
      img: guidePhoto(food.id)?.img,
      price: current ?? {
        text: `৳${pd.priceAvg || food.pricePerUnitApprox} / ${bn ? food.unitBn : food.unit}`,
        badge: pd.isEstimated ? (bn ? 'আনুমানিক' : 'Estimate') : bn ? `টিসিবি ${pd.dateStr}` : `TCB ${pd.dateStr}`,
        title: pd.dateStr ? `${pd.sourceName} — ${pd.dateStr}` : pd.sourceName,
        official: !pd.isEstimated,
      },
      kcal: food.nutrition.calories,
      protein: food.nutrition.proteinGrams,
      carbs: food.nutrition.carbsGrams,
      footer: bn ? pd.freshnessLabelBn : pd.freshnessLabel,
      fav: { on: favorites.includes(food.id), toggle: (e) => handleToggleFav(e, food.id) },
    };
  });

  const catalogCards: CardData[] = catalogFoods.slice(0, shown).map((item) => {
    const v = itemVisual(item);
    const cat = catalogCat(item.category);
    const price = catalogPrice(item);
    const sub = subcategories[item.subcategory];
    const nut = item.nutrition as { kcal?: number; protein?: number; carbs?: number } | undefined;
    return {
      key: item.id,
      href: `/foods/${item.id}`,
      name: bn ? item.nameBn : item.nameEn,
      summary: [bn ? item.nameEn : item.nameBn, sub ? (bn ? sub.bn : sub.en) : ''].filter(Boolean).join(' · '),
      gradient: categoryVisual(item.category).gradient,
      emoji: v.emoji,
      catLabel: cat ? (bn ? cat.bn : cat.en) : '',
      img: v.img,
      price,
      kcal: nut?.kcal,
      protein: nut?.protein,
      carbs: nut?.carbs,
      footer: price ? undefined : bn ? 'দাম জানা নেই' : 'No price yet',
    };
  });

  const grid = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6';

  return (
    <div className="space-y-8 px-4 sm:px-6 lg:px-8 pt-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-soft space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Bangladeshi Food Directory / ফুড গাইড</span>
        </div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">
          {bn ? 'বাংলাদেশের দৈনন্দিন ফুড গাইড' : 'Everyday Bangladeshi Food Directory'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          {bn
            ? `${toBnDigits(bangladeshiFoods.length)}টি খাবারের বিস্তারিত গাইড, আর সাথে বাজারের আরও ${toBnDigits(shoppableItems.length - guideCatalogIds.size)}টি খাবার — দাম, পুষ্টি ও কোথায় পাবেন।`
            : `Detailed guides for ${bangladeshiFoods.length} everyday foods, plus ${shoppableItems.length - guideCatalogIds.size} more foods from the bazar — price, nutrition and where to buy.`}
        </p>
        <div className="relative max-w-lg">
          <Search className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={bn ? 'খাবার খুঁজুন (যেমন: কাজু বাদাম, রুই, পেয়ারা, ইলিশ)...' : 'Search foods (e.g. cashew, rui, guava, ilish)...'}
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold focus:outline-none focus:border-brand-600"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {pills.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2.5 rounded-2xl font-bold text-xs whitespace-nowrap transition-all flex items-center gap-1.5 border ${
              selectedCategory === cat.id
                ? 'bg-brand-600 text-white border-brand-600 shadow-xs'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
            }`}
          >
            <span>{cat.emoji}</span>
            <span>{bn ? cat.nameBn : cat.name}</span>
          </button>
        ))}
      </div>

      {guideCards.length > 0 && (
        <div className={grid}>
          {guideCards.map((c) => <GuideCard key={c.key} c={c} bn={bn} />)}
        </div>
      )}

      {catalogFoods.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {guideCards.length ? (bn ? 'আরও খাবার' : 'More foods') : bn ? 'খাবার' : 'Foods'}{' '}
            <span className="text-sm font-bold text-slate-500">({bn ? toBnDigits(catalogFoods.length) : catalogFoods.length})</span>
          </h2>
          <div className={grid}>
            {catalogCards.map((c) => <GuideCard key={c.key} c={c} bn={bn} />)}
          </div>
          {catalogFoods.length > shown && (
            <div className="text-center">
              <button
                onClick={() => setShown((s) => s + PAGE)}
                className="rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {bn ? `আরও দেখুন (${toBnDigits(catalogFoods.length - shown)})` : `Show more (${catalogFoods.length - shown})`}
              </button>
            </div>
          )}
        </section>
      )}

      {!guideCards.length && !catalogFoods.length && (
        <p className="text-center text-sm text-slate-500">{bn ? 'কিছু পাওয়া যায়নি' : 'Nothing found'}</p>
      )}
    </div>
  );
}
