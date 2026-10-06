'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { bangladeshiFoods, foodCategoryMetadata } from '@/data/bangladeshiFoods';
import { 
  ArrowLeft, 
  Store, 
  ShieldCheck, 
  HelpCircle, 
  Flame
} from 'lucide-react';

export default function FoodDetailPage() {
  const { lang, t } = useLanguage();
  const params = useParams();
  const foodId = params?.id as string;

  const food = bangladeshiFoods.find((f) => f.id === foodId) || bangladeshiFoods[0];
  const meta = foodCategoryMetadata[food.category] || { emoji: '🍲', color: 'from-emerald-700 to-teal-800' };

  return (
    <div className="space-y-8 px-4 sm:px-6 lg:px-8 pt-6 max-w-5xl mx-auto pb-12">
      {/* Back Button */}
      <Link
        href="/guide"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-brand-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Food Directory</span>
      </Link>

      {/* Hero Banner Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-soft">
        <div className={`relative bg-gradient-to-r ${meta.color} p-6 sm:p-10 text-white space-y-4`}>
          <div className="flex items-center justify-between">
            <span className="bg-white/20 backdrop-blur-md px-3.5 py-1 rounded-full text-xs font-bold border border-white/20 flex items-center gap-1.5">
              <span>{meta.emoji}</span>
              <span>{lang === 'bn' ? meta.labelBn : meta.label}</span>
            </span>

            <div className="bg-black/30 backdrop-blur-md px-3 py-1 rounded-xl text-xs font-black">
              ৳{food.pricePerUnitApprox} / {lang === 'bn' ? food.unitBn : food.unit}
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-black">
              {lang === 'bn' ? food.nameBn : food.name}
            </h1>
            <p className="text-sm text-emerald-100 max-w-2xl leading-relaxed">
              {lang === 'bn' ? food.shortSummaryBn : food.shortSummary}
            </p>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 text-center text-xs">
          <div>
            <span className="text-slate-500 dark:text-slate-400 block font-semibold">Protein</span>
            <span className="font-extrabold text-slate-900 dark:text-white text-base">{food.nutrition.proteinGrams}g</span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400 block font-semibold">Calories</span>
            <span className="font-extrabold text-slate-900 dark:text-white text-base">{food.nutrition.calories} kcal</span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400 block font-semibold">Seasonality</span>
            <span className="font-extrabold text-slate-900 dark:text-white text-sm">{lang === 'bn' ? food.seasonalityBn : food.seasonality}</span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400 block font-semibold">Budget Tier</span>
            <span className="font-extrabold text-emerald-600 uppercase text-sm">{food.budgetLevel}</span>
          </div>
        </div>
      </div>

      {/* "Which One Should I Buy?" Variants Section (If present) */}
      {food.variants && food.variants.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-soft space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-bold text-amber-500 uppercase tracking-wider flex items-center gap-1">
              <HelpCircle className="w-4 h-4" />
              Buying Decision Guide / কোনটি কিনবেন?
            </span>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              Which one should you buy for regular household eating?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {food.variants.map((v) => (
              <div
                key={v.id}
                className="bg-slate-50 dark:bg-slate-800/80 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                      {lang === 'bn' ? v.nameBn : v.name}
                    </h3>
                    <span className="text-xs font-black text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded-md">
                      ৳{v.pricePerKgApprox}/kg
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 mb-3">
                    {lang === 'bn' ? v.descriptionBn : v.description}
                  </p>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Best for:</span>
                    <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-0.5">
                      {(lang === 'bn' ? v.bestForBn : v.bestFor).map((item, idx) => (
                        <li key={idx} className="flex items-center gap-1">
                          <span className="text-emerald-500 font-bold">•</span> {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Regular Use:</span>
                  <span className="font-bold text-slate-900 dark:text-white capitalize">{v.regularUse}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* "Where Can I Buy This?" Retailer Section */}
      {food.retailers && food.retailers.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-soft space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider flex items-center gap-1">
              <Store className="w-4 h-4" />
              Where to Buy / কোথায় পাবেন
            </span>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              Available Stores & Markets in Bangladesh
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {food.retailers.map((r, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2"
              >
                <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Store className="w-4 h-4 text-brand-600" />
                  {lang === 'bn' ? r.nameBn : r.name}
                </h4>
                <p className="text-xs text-emerald-600 font-bold">
                  Price range: {r.approxPriceRange}
                </p>
                {r.notes && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {lang === 'bn' ? r.notesBn : r.notes}
                  </p>
                )}
                <div className="pt-2">
                  <span className="text-[10px] text-slate-400 bg-white dark:bg-slate-700 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-600 inline-block">
                    Check current store price
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Health Context */}
      <div className="bg-emerald-50 dark:bg-slate-800 p-6 rounded-3xl border border-emerald-100 dark:border-slate-700 flex items-start gap-4">
        <ShieldCheck className="w-6 h-6 text-emerald-600 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="font-bold text-sm text-emerald-950 dark:text-emerald-200">
            Everyday Health & Practicality Note
          </h4>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            {lang === 'bn' ? food.healthContextBn : food.healthContext}
          </p>
        </div>
      </div>
    </div>
  );
}
