'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { foodComparisonsData, bangladeshiFoods, foodCategoryMetadata } from '@/data/bangladeshiFoods';
import { FoodItem } from '@/types';
import { Scale, Sparkles, Share2, Plus, X } from 'lucide-react';
import { ViralCardGenerator } from '@/components/ui/ViralCardGenerator';

export default function CompareFoodsPage() {
  const { lang, t } = useLanguage();
  const [activeComparisonId, setActiveComparisonId] = useState<string>('deshi-vs-broiler');
  const [selectedFoodIds, setSelectedFoodIds] = useState<string[]>(['chicken', 'rui_fish', 'guava']);
  const [showViralCard, setShowViralCard] = useState<boolean>(false);

  const activeComparison = foodComparisonsData.find((c) => c.id === activeComparisonId) || foodComparisonsData[0];

  const handleSelectFood = (index: number, foodId: string) => {
    const updated = [...selectedFoodIds];
    updated[index] = foodId;
    setSelectedFoodIds(updated);
  };

  const handleAddFoodSlot = () => {
    if (selectedFoodIds.length < 4) {
      setSelectedFoodIds([...selectedFoodIds, bangladeshiFoods[0].id]);
    }
  };

  const handleRemoveFoodSlot = (index: number) => {
    if (selectedFoodIds.length > 2) {
      setSelectedFoodIds(selectedFoodIds.filter((_, i) => i !== index));
    }
  };

  const comparedFoodObjects: FoodItem[] = selectedFoodIds
    .map((id) => bangladeshiFoods.find((f) => f.id === id))
    .filter(Boolean) as FoodItem[];

  return (
    <div className="space-y-8 px-4 sm:px-6 lg:px-8 pt-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-soft space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold">
          <Scale className="w-3.5 h-3.5" />
          <span>Food Battles & Custom Comparisons / খাবারের তুলনা</span>
        </div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">
          {lang === 'bn' ? 'দৈনন্দিন খাবারের তুলনা ও সঠিক পছন্দ' : 'Compare Any Bangladeshi Foods Side-by-Side'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          Select any 2 to 4 Bangladeshi foods below to compare prices, protein density, calories, and household practicality.
        </p>

        {/* Preset Selector */}
        <div className="flex flex-wrap gap-2 pt-2">
          <span className="text-xs font-bold text-slate-500 self-center mr-1">Popular Comparisons:</span>
          {foodComparisonsData.map((comp) => (
            <button
              key={comp.id}
              onClick={() => setActiveComparisonId(comp.id)}
              className={`px-3.5 py-2 rounded-2xl font-bold text-xs transition-all border ${
                activeComparisonId === comp.id
                  ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
              }`}
            >
              {lang === 'bn' ? comp.titleBn : comp.title}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Custom Food Selector Bar */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-extrabold text-lg text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-600" />
            <span>Interactive Custom Food Picker</span>
          </h3>

          {selectedFoodIds.length < 4 && (
            <button
              onClick={handleAddFoodSlot}
              className="px-3 py-1.5 bg-brand-50 hover:bg-brand-100 text-brand-700 font-bold text-xs rounded-xl flex items-center gap-1 border border-brand-200"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Food Slot</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {selectedFoodIds.map((selectedId, slotIndex) => (
            <div key={slotIndex} className="space-y-1.5 relative">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-500 uppercase">Food Slot {slotIndex + 1}</label>
                {selectedFoodIds.length > 2 && (
                  <button
                    onClick={() => handleRemoveFoodSlot(slotIndex)}
                    className="text-rose-500 hover:text-rose-700 text-xs"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <select
                value={selectedId}
                onChange={(e) => handleSelectFood(slotIndex, e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-brand-600"
              >
                {bangladeshiFoods.map((f) => (
                  <option key={f.id} value={f.id}>
                    {lang === 'bn' ? f.nameBn : f.name} (৳{f.pricePerUnitApprox}/{f.unit})
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>

      {/* Dynamic Side-by-Side Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {comparedFoodObjects.map((food) => {
          const meta = foodCategoryMetadata[food.category] || { emoji: '🍲', color: 'from-emerald-600 to-teal-700' };

          return (
            <div
              key={food.id}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-soft flex flex-col justify-between"
            >
              <div>
                <div className={`relative h-24 w-full bg-gradient-to-r ${meta.color} p-4 flex flex-col justify-between text-white`}>
                  <div className="flex items-center justify-between">
                    <span className="bg-white/20 backdrop-blur-md px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1">
                      <span>{meta.emoji}</span>
                      <span>{meta.label}</span>
                    </span>
                    <span className="bg-black/30 backdrop-blur-md px-2 py-0.5 rounded-lg text-xs font-black">
                      ৳{food.pricePerUnitApprox}/{food.unit}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-white/90 uppercase">{food.seasonality}</span>
                </div>

                <div className="p-5 space-y-4">
                  <h3 className="font-black text-lg text-slate-900 dark:text-white leading-tight">
                    {lang === 'bn' ? food.nameBn : food.name}
                  </h3>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-slate-500 font-semibold">Protein</span>
                      <span className="font-extrabold text-brand-600">{food.nutrition.proteinGrams}g</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-slate-500 font-semibold">Calories</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{food.nutrition.calories} kcal</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-slate-500 font-semibold">Fat</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{food.nutrition.fatGrams}g</span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-slate-500 font-semibold">Budget Tier</span>
                      <span className="font-bold text-emerald-600 uppercase">{food.budgetLevel}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs text-slate-600 dark:text-slate-300">
                    💡 {lang === 'bn' ? food.regularUseNotesBn : food.regularUseNotes}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
