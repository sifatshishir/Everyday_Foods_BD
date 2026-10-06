'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useLanguage } from '@/context/LanguageContext';
import { bangladeshiFoods, foodCategoryMetadata } from '@/data/bangladeshiFoods';
import { getSavedFavorites, toggleFavorite } from '@/lib/storage';
import { Heart, ArrowRight } from 'lucide-react';

export default function FavoritesPage() {
  const { lang } = useLanguage();
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  useEffect(() => {
    setFavoriteIds(getSavedFavorites());
  }, []);

  const favFoods = bangladeshiFoods.filter((f) => favoriteIds.includes(f.id));

  const handleRemove = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    const updated = toggleFavorite(id);
    setFavoriteIds(updated);
  };

  return (
    <div className="space-y-8 px-4 sm:px-6 lg:px-8 pt-6 max-w-7xl mx-auto pb-12">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-soft space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-bold">
          <Heart className="w-3.5 h-3.5 fill-rose-600" />
          <span>Saved Favorites / পছন্দের খাবারসমূহ</span>
        </div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">
          {lang === 'bn' ? 'পছন্দের খাবারের তালিকা' : 'Your Saved Favorite Foods'}
        </h1>
      </div>

      {favFoods.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto text-2xl">
            ❤️
          </div>
          <h3 className="font-bold text-lg text-slate-900 dark:text-white">No saved favorites yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Click the heart icon on any food in the Food Directory to save it here for quick access.
          </p>
          <Link
            href="/guide"
            className="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 text-white font-bold text-xs rounded-2xl hover:bg-brand-700 transition-colors"
          >
            <span>Explore Food Guide</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {favFoods.map((food) => {
            const meta = foodCategoryMetadata[food.category] || { emoji: '🍲', color: 'from-emerald-600 to-teal-700', label: 'Food', labelBn: 'খাবার' };
            return (
              <Link
                key={food.id}
                href={`/guide/${food.id}`}
                className="group bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-soft hover:shadow-card-hover transition-all flex flex-col justify-between"
              >
                <div>
                  <div className={`relative h-28 w-full bg-gradient-to-r ${meta.color} p-4 flex flex-col justify-between text-white overflow-hidden`}>
                    <span className="absolute -right-2 -bottom-4 text-6xl opacity-20 pointer-events-none select-none">
                      {meta.emoji}
                    </span>
                    <div className="flex items-center justify-between relative z-10">
                      <span className="bg-black/30 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold border border-white/20 flex items-center gap-1.5">
                        <span>{meta.emoji}</span>
                        <span>{lang === 'bn' ? meta.labelBn : meta.label}</span>
                      </span>
                      <button
                        onClick={(e) => handleRemove(e, food.id)}
                        className="w-8 h-8 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-xs"
                      >
                        <Heart className="w-4 h-4 fill-white" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between relative z-10">
                      <span className="bg-slate-950/70 backdrop-blur-md px-2.5 py-0.5 rounded-lg text-xs font-black text-amber-300">
                        ৳{food.pricePerUnitApprox} / {lang === 'bn' ? food.unitBn : food.unit}
                      </span>
                      <span className="text-[10px] font-bold text-white/90 uppercase">
                        {food.seasonality}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 space-y-2">
                    <h3 className="font-extrabold text-lg text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors">
                      {lang === 'bn' ? food.nameBn : food.name}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {lang === 'bn' ? food.shortSummaryBn : food.shortSummary}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/60 text-xs">
                  <span className="font-bold text-slate-500 dark:text-slate-400 text-[11px]">
                    Protein: <strong className="text-brand-600">{food.nutrition.proteinGrams}g</strong>
                  </span>
                  <span className="font-bold text-brand-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    {lang === 'bn' ? 'বিস্তারিত' : 'View'} <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
