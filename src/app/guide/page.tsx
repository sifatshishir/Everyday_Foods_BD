'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { bangladeshiFoods, foodCategoryMetadata } from '@/data/bangladeshiFoods';
import { FoodCategory } from '@/types';
import { BookOpen, Search, ArrowRight, Sparkles, Heart } from 'lucide-react';
import { toggleFavorite, getSavedFavorites } from '@/lib/storage';
import { PriceService } from '@/lib/foodServices';

export default function FoodGuidePage() {
  const { lang, t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [favorites, setFavorites] = useState<string[]>([]);

  React.useEffect(() => {
    setFavorites(getSavedFavorites());
  }, []);

  const categories: { id: string; name: string; nameBn: string; emoji: string }[] = [
    { id: 'all', name: 'All Foods', nameBn: 'সব খাবার', emoji: '🥗' },
    { id: 'chicken', name: 'Chicken', nameBn: 'মুরগি', emoji: '🍗' },
    { id: 'meat', name: 'Meat', nameBn: 'মাংস', emoji: '🥩' },
    { id: 'fish', name: 'Fish', nameBn: 'মাছ', emoji: '🐟' },
    { id: 'eggs', name: 'Eggs', nameBn: 'ডিম', emoji: '🥚' },
    { id: 'dal', name: 'Dal & Legumes', nameBn: 'ডাল ও শিম', emoji: '🍲' },
    { id: 'vegetables', name: 'Vegetables', nameBn: 'শাকসবজি', emoji: '🥬' },
    { id: 'fruits', name: 'Fruits', nameBn: 'ফলমূল', emoji: '🍌' },
    { id: 'rice_grains', name: 'Grains', nameBn: 'চাল ও শস্য', emoji: '🌾' },
    { id: 'dairy', name: 'Dairy & Milk', nameBn: 'দুধ ও দই', emoji: '🥛' },
    { id: 'nuts_seeds', name: 'Nuts & Oils', nameBn: 'বাদাম ও তেল', emoji: '🥜' },
  ];

  const filteredFoods = bangladeshiFoods.filter((food) => {
    const matchesCategory = selectedCategory === 'all' || food.category === selectedCategory;
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      food.name.toLowerCase().includes(query) ||
      food.nameBn.includes(query) ||
      food.shortSummary.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  const handleToggleFav = (e: React.MouseEvent, foodId: string) => {
    e.preventDefault();
    const updated = toggleFavorite(foodId);
    setFavorites(updated);
  };

  return (
    <div className="space-y-8 px-4 sm:px-6 lg:px-8 pt-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-soft space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Bangladeshi Food Directory / ফুড গাইড</span>
        </div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">
          {lang === 'bn' ? 'বাংলাদেশের দৈনন্দিন ফুড গাইড' : 'Everyday Bangladeshi Food Directory'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          Understand nutritional practicalities, budget levels, store availability, and preparation methods for everyday foods.
        </p>

        {/* Search Input */}
        <div className="relative max-w-lg">
          <Search className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={lang === 'bn' ? 'খাবার খুঁজুন (যেমন: মুরগি, রুই, পেয়ারা, ইলিশ)...' : 'Search foods (e.g. Chicken, Rui, Guava, Ilish)...'}
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold focus:outline-none focus:border-brand-600"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2.5 rounded-2xl font-bold text-xs whitespace-nowrap transition-all flex items-center gap-1.5 border ${
                isSelected
                  ? 'bg-brand-600 text-white border-brand-600 shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>{cat.emoji}</span>
              <span>{lang === 'bn' ? cat.nameBn : cat.name}</span>
            </button>
          );
        })}
      </div>

      {/* Food Cards Catalog */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFoods.map((food) => {
          const isFav = favorites.includes(food.id);
          const meta = foodCategoryMetadata[food.category] || { emoji: '🍲', color: 'from-emerald-600 to-teal-700' };
          const priceDisplay = PriceService.getPriceDisplay(food.id);

          return (
            <Link
              key={food.id}
              href={`/guide/${food.id}`}
              className="group bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-soft hover:shadow-card-hover hover:-translate-y-0.5 transition-all flex flex-col justify-between"
            >
              <div>
                {/* Modern Lucrative Visual Banner with Category Gradient & Watermark */}
                <div className={`relative h-32 w-full bg-gradient-to-br ${meta.color} p-4 flex flex-col justify-between text-white overflow-hidden shadow-inner`}>
                  {/* Decorative background watermark */}
                  <span className="absolute -right-2 -bottom-4 text-7xl opacity-20 pointer-events-none select-none transition-transform group-hover:scale-110 duration-300">
                    {meta.emoji}
                  </span>
                  <div className="absolute -left-6 -top-6 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none" />

                  <div className="flex items-center justify-between relative z-10">
                    <span className="bg-black/30 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold border border-white/20 flex items-center gap-1.5 shadow-xs">
                      <span>{meta.emoji}</span>
                      <span>{lang === 'bn' ? meta.labelBn : meta.label}</span>
                    </span>

                    <button
                      onClick={(e) => handleToggleFav(e, food.id)}
                      className={`w-8 h-8 rounded-full backdrop-blur-md flex items-center justify-center transition-all shadow-xs ${
                        isFav ? 'bg-rose-500 text-white' : 'bg-black/30 hover:bg-black/50 text-white'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-white' : ''}`} />
                    </button>
                  </div>

                  <div className="flex items-end justify-between relative z-10">
                    <span className="bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-xl text-xs font-black border border-white/10 text-amber-300 shadow-xs flex items-center gap-1">
                      <span>৳{priceDisplay.priceAvg || food.pricePerUnitApprox} / {lang === 'bn' ? food.unitBn : food.unit}</span>
                    </span>
                    <span
                      title={priceDisplay.dateStr ? `${priceDisplay.sourceName} — ${priceDisplay.dateStr}` : priceDisplay.sourceName}
                      className={`backdrop-blur-md px-2 py-0.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wide border ${
                        priceDisplay.isEstimated
                          ? 'bg-slate-900/80 border-white/20 text-slate-200'
                          : 'bg-emerald-950/80 border-emerald-400/30 text-emerald-300'
                      }`}
                    >
                      {priceDisplay.isEstimated
                        ? (lang === 'bn' ? 'আনুমানিক' : 'Estimate')
                        : (lang === 'bn' ? `টিসিবি ${priceDisplay.dateStr}` : `TCB ${priceDisplay.dateStr}`)}
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-extrabold text-lg text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors leading-snug">
                      {lang === 'bn' ? food.nameBn : food.name}
                    </h3>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                    {lang === 'bn' ? food.shortSummaryBn : food.shortSummary}
                  </p>

                  {/* Nutrition micro pills (FAO 2013) */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold text-[10px]">
                      {food.nutrition.calories} kcal
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 font-bold text-[10px]">
                      {food.nutrition.proteinGrams}g Protein
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-bold text-[10px]">
                      {food.nutrition.carbsGrams}g Carbs
                    </span>
                    <span className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 text-[9px] font-semibold">
                      FAO 2013
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/60 text-xs">
                <span className="font-bold text-slate-500 dark:text-slate-400 text-[10px]">
                  {lang === 'bn' ? priceDisplay.freshnessLabelBn : priceDisplay.freshnessLabel}
                </span>
                <span className="font-bold text-brand-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  {lang === 'bn' ? 'বিস্তারিত' : 'Details'} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
