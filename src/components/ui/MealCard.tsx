'use client';

import React, { useState } from 'react';
import { MealItem } from '@/types';
import { useLanguage } from '@/context/LanguageContext';
import { RefreshCw, Share2, Sparkles, Clock, ChevronRight } from 'lucide-react';
import { MealSwapModal } from './MealSwapModal';

interface MealCardProps {
  meal: MealItem;
  onSwapSuccess?: (newMeal: MealItem) => void;
  onOpenShare?: (meal: MealItem) => void;
}

export const MealCard: React.FC<MealCardProps> = ({ meal, onSwapSuccess, onOpenShare }) => {
  const { lang, t } = useLanguage();
  const [isSwapOpen, setIsSwapOpen] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const getMealEmojiAndGradient = () => {
    switch (meal.type) {
      case 'breakfast':
        return { emoji: '🌅', bg: 'from-amber-500 via-orange-500 to-amber-600', label: lang === 'bn' ? 'সকালের নাস্তা' : 'Breakfast' };
      case 'lunch':
        return { emoji: '☀️', bg: 'from-emerald-600 via-teal-600 to-emerald-700', label: lang === 'bn' ? 'দুপুরের খাবার' : 'Lunch' };
      case 'snack':
        return { emoji: '☕', bg: 'from-orange-500 via-amber-600 to-yellow-600', label: lang === 'bn' ? 'বিকেলের নাস্তা' : 'Snack' };
      case 'dinner':
        return { emoji: '🌙', bg: 'from-indigo-600 via-slate-700 to-slate-900', label: lang === 'bn' ? 'রাতের খাবার' : 'Dinner' };
      default:
        return { emoji: '🍛', bg: 'from-emerald-600 to-teal-700', label: 'Meal' };
    }
  };

  const style = getMealEmojiAndGradient();

  return (
    <>
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 overflow-hidden shadow-soft hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between group">
        <div>
          {/* Aesthetic Card Header Banner */}
          <div className={`relative h-28 w-full bg-gradient-to-r ${style.bg} p-4 flex flex-col justify-between text-white`}>
            <div className="flex items-center justify-between">
              <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold border border-white/20 flex items-center gap-1.5">
                <span>{style.emoji}</span>
                <span>{style.label}</span>
              </span>

              {onOpenShare && (
                <button
                  onClick={() => onOpenShare(meal)}
                  className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md flex items-center justify-center transition-all"
                  title="Share this meal"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between">
              <span className="bg-black/30 backdrop-blur-md px-2.5 py-0.5 rounded-lg text-xs font-black">
                ৳{meal.estimatedCostBDT} <span className="text-[10px] font-normal opacity-90">({lang === 'bn' ? 'পরিবার' : 'family'})</span>
              </span>
              <span className="text-xs font-bold text-emerald-200">
                {meal.nutrition.calories} kcal
              </span>
            </div>
          </div>

          {/* Card Body */}
          <div className="p-4 space-y-3">
            <h3 className="font-black text-base text-slate-900 dark:text-white leading-snug group-hover:text-brand-600 transition-colors">
              {lang === 'bn' ? meal.titleBn : meal.title}
            </h3>

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5">
              {(lang === 'bn' ? meal.tagsBn : meal.tags).map((tag, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-brand-50 text-brand-700 dark:bg-slate-700 dark:text-brand-300 border border-brand-100 dark:border-slate-600"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Why selected quote */}
            <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-700/50 italic">
              💡 &quot;{lang === 'bn' ? meal.whySelectedBn : meal.whySelected}&quot;
            </p>

            {/* Nutrition Pills */}
            <div className="grid grid-cols-3 gap-2 text-center py-2 px-1 bg-slate-100/60 dark:bg-slate-700/40 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300">
              <div>
                <span className="block text-[10px] text-slate-500 dark:text-slate-400">Protein</span>
                <span className="font-bold text-slate-900 dark:text-white">{meal.nutrition.proteinGrams}g</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-500 dark:text-slate-400">Carbs</span>
                <span className="font-bold text-slate-900 dark:text-white">{meal.nutrition.carbsGrams}g</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-500 dark:text-slate-400">Fat</span>
                <span className="font-bold text-slate-900 dark:text-white">{meal.nutrition.fatGrams}g</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="px-4 pb-4 pt-1 flex items-center gap-2">
          <button
            onClick={() => setIsSwapOpen(true)}
            className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-brand-50 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 hover:text-brand-700 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 border border-slate-200 dark:border-slate-600"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{t('swapMeal')}</span>
          </button>
          <button
            onClick={() => setShowDetailsModal(true)}
            className="py-2 px-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs transition-colors shadow-xs flex items-center justify-center gap-1"
          >
            <span>{t('details')}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Swap Modal */}
      {isSwapOpen && (
        <MealSwapModal
          currentMeal={meal}
          onClose={() => setIsSwapOpen(false)}
          onSelectAlternative={(altMeal) => {
            if (onSwapSuccess) onSwapSuccess(altMeal);
            setIsSwapOpen(false);
          }}
        />
      )}

      {/* Details Modal */}
      {showDetailsModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Meal Guide</span>
                <h3 className="font-extrabold text-xl text-slate-900 dark:text-white">
                  {lang === 'bn' ? meal.titleBn : meal.title}
                </h3>
              </div>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-4 h-4 text-brand-600" />
                  Why this meal is recommended:
                </h4>
                <p className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
                  {lang === 'bn' ? meal.whySelectedBn : meal.whySelected}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 mb-1">
                  <Clock className="w-4 h-4 text-amber-500" />
                  Everyday Preparation Tip:
                </h4>
                <p className="bg-amber-50 dark:bg-slate-800/80 p-3 rounded-xl border border-amber-100 dark:border-slate-700 text-amber-900 dark:text-amber-200">
                  {lang === 'bn' ? meal.preparationTipBn : meal.preparationTip}
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowDetailsModal(false)}
              className="w-full py-3 bg-brand-600 text-white font-bold rounded-2xl hover:bg-brand-700 transition-colors"
            >
              Done / ঠিক আছে
            </button>
          </div>
        </div>
      )}
    </>
  );
};
