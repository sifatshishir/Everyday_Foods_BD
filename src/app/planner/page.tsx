'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { getSavedWeeklyPlan, saveWeeklyPlan } from '@/lib/storage';
import { WeeklyPlan, DayPlan, MealItem } from '@/types';
import { MealCard } from '@/components/ui/MealCard';
import { ViralCardGenerator } from '@/components/ui/ViralCardGenerator';
import { 
  CalendarDays, 
  ShoppingBag, 
  Sparkles, 
  Share2, 
  ChevronRight, 
  RefreshCw,
  SlidersHorizontal,
  Wallet,
  Bot,
  ExternalLink,
  Youtube
} from 'lucide-react';

interface AIAdvisorState {
  aiResponse: string;
  actionableAdvice: string[];
  sources: { title: string; url: string }[];
  youtubeUrl: string;
}

export default function WeeklyPlannerPage() {
  const { lang, t } = useLanguage();
  const [plan, setPlan] = useState<WeeklyPlan | null>(null);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [showShareModal, setShowShareModal] = useState<boolean>(false);
  const [aiAdvisor, setAiAdvisor] = useState<AIAdvisorState | null>(null);
  const [loadingAI, setLoadingAI] = useState<boolean>(false);

  useEffect(() => {
    const saved = getSavedWeeklyPlan();
    setPlan(saved);

    // Fetch Google AI consultation for this plan
    const fetchAI = async () => {
      if (!saved) return;
      setLoadingAI(true);
      try {
        const res = await fetch('/api/ai-plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'meal-plan',
            familyMembers: saved.familyProfile.adultsCount + saved.familyProfile.childrenCount,
            daysCount: saved.days.length,
            targetBudgetBDT: saved.totalEstimatedCostBDT,
            lang,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          setAiAdvisor(data);
        }
      } catch (e) {
        console.error('Failed to fetch AI plan advice', e);
      } finally {
        setLoadingAI(false);
      }
    };

    fetchAI();
  }, [lang]);

  if (!plan) return null;

  const activeDay: DayPlan = plan.days[selectedDayIndex] || plan.days[0];

  const handleMealSwap = (type: 'breakfast' | 'lunch' | 'snack' | 'dinner', newMeal: MealItem) => {
    if (!plan) return;

    const updatedDays = [...plan.days];
    const currentDay = { ...updatedDays[selectedDayIndex] };

    currentDay[type] = newMeal;
    currentDay.totalCostBDT =
      currentDay.breakfast.estimatedCostBDT +
      currentDay.lunch.estimatedCostBDT +
      currentDay.snack.estimatedCostBDT +
      currentDay.dinner.estimatedCostBDT;

    updatedDays[selectedDayIndex] = currentDay;

    const newTotalCost = updatedDays.reduce((acc, d) => acc + d.totalCostBDT, 0);

    const updatedPlan: WeeklyPlan = {
      ...plan,
      days: updatedDays,
      totalEstimatedCostBDT: newTotalCost,
    };

    setPlan(updatedPlan);
    saveWeeklyPlan(updatedPlan);
  };

  return (
    <div className="space-y-8 px-4 sm:px-6 lg:px-8 pt-6 max-w-7xl mx-auto pb-16">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 text-xs font-bold border border-brand-200 dark:border-brand-800">
            <CalendarDays className="w-3.5 h-3.5" />
            <span>{plan.familyProfile.name}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {lang === 'bn' ? `আপনার ${plan.days.length} দিনের খাবার রুটিন` : `Your ${plan.days.length}-Day Family Food Routine`}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {plan.familyProfile.adultsCount} Adults, {plan.familyProfile.childrenCount} Children • Target Budget: ৳{plan.familyProfile.weeklyBudget.toLocaleString()}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-emerald-50 dark:bg-slate-800 p-3 px-4 rounded-2xl border border-emerald-200 dark:border-slate-700 text-right">
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase block">Estimated Plan Total</span>
            <span className="text-xl font-black text-emerald-700 dark:text-emerald-400">৳{plan.totalEstimatedCostBDT.toLocaleString()}</span>
          </div>

          <button
            onClick={() => setShowShareModal(!showShareModal)}
            className="py-3 px-4 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Plan / শেয়ার</span>
          </button>

          <Link
            href="/grocery"
            className="py-3 px-4 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Grocery List</span>
          </Link>

          <Link
            href="/family-setup"
            className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 transition-colors"
            title="Edit Family Profile"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Google AI Meal Optimizer Insights Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 rounded-3xl p-5 sm:p-6 border border-blue-500/30 text-white shadow-soft space-y-3">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-blue-500 text-white flex items-center justify-center font-bold">
              <Bot className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-sm text-white">
              Google AI Meal Optimization & Bangladeshi Routine Guide
            </span>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-400/20 text-blue-300 font-bold border border-blue-400/30">
            Active AI Assistant
          </span>
        </div>

        {loadingAI ? (
          <div className="py-2 flex items-center gap-2 text-xs text-blue-200">
            <span className="w-3.5 h-3.5 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
            <span>Analyzing nutritional balance and seasonal ingredients with Google AI...</span>
          </div>
        ) : aiAdvisor ? (
          <div className="space-y-3">
            <p className="text-xs sm:text-sm text-blue-100 leading-relaxed font-medium">
              {aiAdvisor.aiResponse}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {aiAdvisor.actionableAdvice?.map((tip, idx) => (
                <div key={idx} className="bg-white/10 p-2.5 rounded-xl border border-white/10 text-xs text-blue-100 flex items-start gap-1.5">
                  <span className="text-amber-300 font-bold">•</span>
                  <span>{tip}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-1">
              <a
                href={aiAdvisor.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors"
              >
                <Youtube className="w-4 h-4" />
                <span>Watch Recipe Preparation Guides</span>
              </a>
            </div>
          </div>
        ) : null}
      </div>

      {/* Share Generator Modal Popup */}
      {showShareModal && (
        <div className="bg-slate-900/60 backdrop-blur-md p-6 rounded-3xl border border-slate-700 max-w-xl mx-auto shadow-2xl space-y-4">
          <div className="flex justify-between items-center border-b border-white/10 pb-3">
            <h3 className="font-extrabold text-white text-base">Export & Share Family Food Routine</h3>
            <button onClick={() => setShowShareModal(false)} className="text-slate-400 hover:text-white text-sm font-bold bg-white/10 px-3 py-1 rounded-xl">✕ Close</button>
          </div>
          <ViralCardGenerator
            cardType="familyPlan"
            title={lang === 'bn' ? `${plan.familyProfile.name} - ${plan.days.length} দিনের খাবার রুটিন` : `${plan.familyProfile.name}'s ${plan.days.length}-Day Plan`}
            subtitle={lang === 'bn' ? `সুষম খাঁটি বাংলাদেশি খাবার পরিকল্পনা` : `Balanced Bangladeshi family food choices`}
            familySize={plan.familyProfile.adultsCount + plan.familyProfile.childrenCount}
            weeklyBudget={plan.totalEstimatedCostBDT}
            plannedDaysCount={plan.days.length}
            costPerPersonDay={Math.round(plan.totalEstimatedCostBDT / (Math.max(1, plan.familyProfile.adultsCount + plan.familyProfile.childrenCount) * plan.days.length))}
            highlightText={lang === 'bn' ? 'অপচয়হীন ও পুষ্টিকর বাংলাদেশি পরিবারের খাবার তালিকা' : 'Zero food waste • 100% Seasonal Bangladeshi ingredients'}
            sampleMeals={{
              breakfast: lang === 'bn' ? plan.days[0].breakfast.titleBn : plan.days[0].breakfast.title,
              lunch: lang === 'bn' ? plan.days[0].lunch.titleBn : plan.days[0].lunch.title,
              snack: lang === 'bn' ? plan.days[0].snack.titleBn : plan.days[0].snack.title,
              dinner: lang === 'bn' ? plan.days[0].dinner.titleBn : plan.days[0].dinner.title,
            }}
          />
        </div>
      )}

      {/* Day Horizontal Bar Selector */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {plan.days.map((day, idx) => {
          const isSelected = selectedDayIndex === idx;
          return (
            <button
              key={day.dayName}
              onClick={() => setSelectedDayIndex(idx)}
              className={`flex-1 min-w-[100px] p-3 rounded-2xl font-bold text-xs transition-all text-center border ${
                isSelected
                  ? 'bg-brand-600 text-white border-brand-600 shadow-md scale-102'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="block text-[10px] uppercase opacity-80">Day {idx + 1}</span>
              <span className="text-sm font-extrabold block">
                {lang === 'bn' ? day.dayNameBn : day.dayName}
              </span>
              <span className={`text-[10px] block mt-0.5 ${isSelected ? 'text-emerald-200' : 'text-slate-400'}`}>
                ৳{day.totalCostBDT}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Day Header */}
      <div className="flex items-center justify-between pt-2">
        <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span>{lang === 'bn' ? activeDay.dayNameBn : activeDay.dayName} Meals</span>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            Day Total: ৳{activeDay.totalCostBDT}
          </span>
        </h2>

        <span className="text-xs text-slate-500 italic">
          Click &quot;Swap Meal&quot; to customize any dish
        </span>
      </div>

      {/* Active Day 4 Meals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MealCard
          meal={activeDay.breakfast}
          onSwapSuccess={(newMeal) => handleMealSwap('breakfast', newMeal)}
        />
        <MealCard
          meal={activeDay.lunch}
          onSwapSuccess={(newMeal) => handleMealSwap('lunch', newMeal)}
        />
        <MealCard
          meal={activeDay.snack}
          onSwapSuccess={(newMeal) => handleMealSwap('snack', newMeal)}
        />
        <MealCard
          meal={activeDay.dinner}
          onSwapSuccess={(newMeal) => handleMealSwap('dinner', newMeal)}
        />
      </div>
    </div>
  );
}
