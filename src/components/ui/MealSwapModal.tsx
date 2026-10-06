'use client';

import React from 'react';
import { MealItem } from '@/types';
import { useLanguage } from '@/context/LanguageContext';
import { ArrowRight, CheckCircle2, TrendingDown, Sparkles } from 'lucide-react';

interface MealSwapModalProps {
  currentMeal: MealItem;
  onClose: () => void;
  onSelectAlternative: (newMeal: MealItem) => void;
}

export const MealSwapModal: React.FC<MealSwapModalProps> = ({
  currentMeal,
  onClose,
  onSelectAlternative,
}) => {
  const { lang } = useLanguage();

  // Generate 3 contextual Bangladeshi alternative options dynamically
  const alternatives: MealItem[] = [
    {
      ...currentMeal,
      id: `${currentMeal.id}-alt-1`,
      title: 'Rice + Rui Fish Jhol + Dal + Vegetables',
      titleBn: 'ভাত + রুই মাছের পাতলা ঝোল + ডাল + সবজি',
      estimatedCostBDT: Math.max(140, currentMeal.estimatedCostBDT - 65),
      whySelected: 'Swaps meat for freshwater fish rich in Omega-3.',
      whySelectedBn: 'মাংসের পরিবর্তে রুই মাছ, যা পুষ্টিকর ও ওমেগা-৩ সমৃদ্ধ।',
      nutrition: { ...currentMeal.nutrition, proteinGrams: 30, calories: 480 }
    },
    {
      ...currentMeal,
      id: `${currentMeal.id}-alt-2`,
      title: 'Khichuri + Egg Bhuna + Begun Bhaja',
      titleBn: 'ভুনা খিচুড়ি + ডিম ভূনা + বেগুন ভাজা',
      estimatedCostBDT: Math.max(120, currentMeal.estimatedCostBDT - 90),
      whySelected: 'Super fast prep, combines plant and egg protein.',
      whySelectedBn: 'ঝটপট রান্না, ডাল ও ডিমের চমৎকার সুষম পুষ্টি।',
      nutrition: { ...currentMeal.nutrition, proteinGrams: 26, calories: 520 }
    },
    {
      ...currentMeal,
      id: `${currentMeal.id}-alt-3`,
      title: 'Roti + Sonali Chicken Curry + Cucumber Salad',
      titleBn: 'লাল আটার রুটি + সোনালী মুরগির ঝোল + শসা সালাদ',
      estimatedCostBDT: Math.max(160, currentMeal.estimatedCostBDT - 30),
      whySelected: 'Traditional poultry taste at lower price than deshi chicken.',
      whySelectedBn: 'দেশি মুরগির স্বাদ কিন্তু কম খরচে সোনালী চিকেন।',
      nutrition: { ...currentMeal.nutrition, proteinGrams: 34, calories: 450 }
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span className="text-xs font-bold text-brand-600 uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Smart Meal Swap / খাবার বদলে নিন
            </span>
            <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
              {lang === 'bn' ? 'বিকল্প ৩টি চমৎকার পছন্দ' : '3 Recommended Alternatives'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 flex items-center justify-center font-bold"
          >
            ✕
          </button>
        </div>

        {/* Current Meal Callout */}
        <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold uppercase">Current Selection</span>
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">
              {lang === 'bn' ? currentMeal.titleBn : currentMeal.title}
            </h4>
          </div>
          <div className="text-right">
            <span className="font-extrabold text-base text-slate-900 dark:text-white">৳{currentMeal.estimatedCostBDT}</span>
          </div>
        </div>

        {/* Alternatives List */}
        <div className="space-y-3">
          {alternatives.map((alt, index) => {
            const savings = currentMeal.estimatedCostBDT - alt.estimatedCostBDT;
            return (
              <div
                key={alt.id}
                onClick={() => onSelectAlternative(alt)}
                className="group cursor-pointer bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-brand-500 dark:hover:border-brand-500 hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-brand-100 text-brand-800 font-bold text-xs flex items-center justify-center">
                      {index + 1}
                    </span>
                    <h5 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors">
                      {lang === 'bn' ? alt.titleBn : alt.title}
                    </h5>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 pl-7">
                    {lang === 'bn' ? alt.whySelectedBn : alt.whySelected}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 pl-7 sm:pl-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-700">
                  <div className="text-right">
                    <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                      ৳{alt.estimatedCostBDT}
                    </div>
                    {savings > 0 && (
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md flex items-center gap-1">
                        <TrendingDown className="w-3 h-3" />
                        {lang === 'bn' ? `সাশ্রয় ৳${savings}` : `Save ৳${savings}`}
                      </span>
                    )}
                  </div>
                  <div className="w-8 h-8 rounded-xl bg-brand-50 group-hover:bg-brand-600 group-hover:text-white text-brand-600 flex items-center justify-center transition-colors">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold rounded-2xl hover:bg-slate-200 transition-colors text-sm"
        >
          Cancel / বাতিল
        </button>
      </div>
    </div>
  );
};
