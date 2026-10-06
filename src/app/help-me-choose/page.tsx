'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useLanguage } from '@/context/LanguageContext';
import { bangladeshiFoods } from '@/data/bangladeshiFoods';
import { FoodCategory, FoodItem } from '@/types';
import { HelpCircle, Sparkles, CheckCircle2, ArrowRight, Wallet, Users, Flame } from 'lucide-react';

export default function HelpMeChoosePage() {
  const { lang, t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<FoodCategory>('chicken');
  const [selectedFoodId, setSelectedFoodId] = useState<string>('all');
  const [priority, setPriority] = useState<string>('regular');
  const [familyMembers, setFamilyMembers] = useState<number>(4);
  const [budgetLimit, setBudgetLimit] = useState<number>(500);
  const [result, setResult] = useState<any | null>(null);

  const availableItems = bangladeshiFoods.filter((f) => f.category === selectedCategory);

  const handleDecision = () => {
    let chosenFood: FoodItem = availableItems[0] || bangladeshiFoods[0];

    if (selectedFoodId !== 'all') {
      const match = bangladeshiFoods.find((f) => f.id === selectedFoodId);
      if (match) chosenFood = match;
    } else {
      if (priority === 'budget') {
        const sorted = [...availableItems].sort((a, b) => a.pricePerUnitApprox - b.pricePerUnitApprox);
        chosenFood = sorted[0];
      } else if (priority === 'protein') {
        const sorted = [...availableItems].sort((a, b) => b.nutrition.proteinGrams - a.nutrition.proteinGrams);
        chosenFood = sorted[0];
      }
    }

    const totalEst = Math.round(chosenFood.pricePerUnitApprox * (familyMembers / 4));

    let advice = '';
    let adviceBn = '';

    if (priority === 'budget') {
      advice = `Best value choice for ৳${chosenFood.pricePerUnitApprox}/${chosenFood.unit}. High volume at lowest market cost.`;
      adviceBn = `কেজি প্রতি ৳${chosenFood.pricePerUnitApprox} টাকায় সবচেয়ে সাশ্রয়ী পছন্দ। কম বাজেটে বেশি পরিবারের পেট ভরানোর সেরা বিকল্প।`;
    } else if (priority === 'premium') {
      advice = `Premium choice for authentic traditional taste and guest feasts.`;
      adviceBn = `মেহমানদারি ও বিশেষ দিনের রাজকীয় ঐতিহ্যবাহী স্বাদের জন্য সেরা।`;
    } else {
      advice = `Balanced everyday choice loved by children and adults alike.`;
      adviceBn = `দৈনন্দিন পারিবারিক রান্নায় সবচেয়ে ভারসাম্যপূর্ণ ও সুস্বাদু পছন্দ।`;
    }

    setResult({
      food: chosenFood,
      estimatedCost: totalEst,
      advice,
      adviceBn,
    });
  };

  return (
    <div className="space-y-8 px-4 sm:px-6 lg:px-8 pt-6 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-soft space-y-2 text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Smart Buying Helper / কী কেনা উচিত?</span>
        </div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">
          {lang === 'bn' ? 'কী কিনবেন? আপনার সুবিধামতো নির্বাচন করুন' : 'What Should You Buy? Custom Decision Helper'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
          Choose your food category, select specific items, priority, and family size to get a tailored Bangladeshi food recommendation.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-soft space-y-6">
        {/* Step 1: Food Category */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
            1. Select Food Category / ক্যাটাগরি:
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'chicken', name: 'Chicken (মুরগি)', emoji: '🍗' },
              { id: 'fish', name: 'Fish (মাছ)', emoji: '🐟' },
              { id: 'meat', name: 'Meat (মাংস)', emoji: '🥩' },
              { id: 'eggs', name: 'Eggs (ডিম)', emoji: '🥚' },
              { id: 'dal', name: 'Dal & Legumes (ডাল)', emoji: '🍲' },
              { id: 'vegetables', name: 'Vegetables (শাকসবজি)', emoji: '🥬' },
              { id: 'fruits', name: 'Fruits (ফলমূল)', emoji: '🍌' },
              { id: 'rice_grains', name: 'Grains (চাল/আটা)', emoji: '🌾' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.id as FoodCategory);
                  setSelectedFoodId('all');
                }}
                className={`p-3 rounded-2xl font-bold text-xs transition-all text-left flex items-center gap-2 border ${
                  selectedCategory === cat.id
                    ? 'bg-brand-600 text-white border-brand-600 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>{cat.emoji}</span>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Specific Item Selector */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
            2. Select Specific Food Item / নির্দিষ্ট খাবার (Optional):
          </label>
          <select
            value={selectedFoodId}
            onChange={(e) => setSelectedFoodId(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-extrabold text-slate-900 dark:text-white focus:outline-none focus:border-brand-600"
          >
            <option value="all">-- Recommend Best Item in {selectedCategory.toUpperCase()} --</option>
            {availableItems.map((item) => (
              <option key={item.id} value={item.id}>
                {lang === 'bn' ? item.nameBn : item.name} (~৳{item.pricePerUnitApprox}/{item.unit})
              </option>
            ))}
          </select>
        </div>

        {/* Step 3: Priority Selector */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
            3. What is your priority today? / আজকের প্রধান লক্ষ্য:
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'budget', name: 'Lowest Cost (কম বাজেট)' },
              { id: 'regular', name: 'Everyday Household (নিয়মিত)' },
              { id: 'protein', name: 'Highest Protein (উচ্চ প্রোটিন)' },
              { id: 'premium', name: 'Premium Taste (সেরা স্বাদ)' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPriority(p.id)}
                className={`p-3 rounded-2xl font-bold text-xs transition-all text-center border ${
                  priority === p.id
                    ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* Step 4: Family Members & Budget Limit */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-brand-600" /> Family Members: {familyMembers}
            </label>
            <input
              type="number"
              min={1}
              max={15}
              value={familyMembers}
              onChange={(e) => setFamilyMembers(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <Wallet className="w-3.5 h-3.5 text-emerald-600" /> Budget Limit: ৳{budgetLimit}
            </label>
            <input
              type="number"
              min={50}
              max={3000}
              step={50}
              value={budgetLimit}
              onChange={(e) => setBudgetLimit(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
            />
          </div>
        </div>

        <button
          onClick={handleDecision}
          className="w-full py-4 bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-base rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
        >
          <Sparkles className="w-5 h-5 text-amber-300" />
          <span>Get Tailored Recommendation / সিদ্ধান্ত দেখুন</span>
        </button>

        {/* Tailored Result Output */}
        {result && (
          <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-slate-800 dark:to-slate-800 border border-emerald-200 dark:border-slate-700 space-y-4 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 flex-shrink-0">
                  <Image src={result.food.image} alt={result.food.name} fill className="object-cover" />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider block">
                    Recommended Choice
                  </span>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">
                    {lang === 'bn' ? result.food.nameBn : result.food.name}
                  </h3>
                  <span className="text-xs text-emerald-700 dark:text-emerald-400 font-bold">
                    ~৳{result.food.pricePerUnitApprox} / {lang === 'bn' ? result.food.unitBn : result.food.unit}
                  </span>
                </div>
              </div>

              <div className="text-left sm:text-right bg-white dark:bg-slate-900 p-3 rounded-2xl border border-emerald-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-500 font-semibold block">Est. Cost for {familyMembers} People</span>
                <span className="text-xl font-black text-emerald-600">৳{result.estimatedCost}</span>
              </div>
            </div>

            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-white/80 dark:bg-slate-900/80 p-3.5 rounded-2xl border border-slate-200/60 dark:border-slate-700">
              💡 {lang === 'bn' ? result.adviceBn : result.advice}
            </p>

            {/* Preparation Tip */}
            <div className="text-xs text-slate-600 dark:text-slate-400">
              <strong className="text-slate-900 dark:text-white">Suggested Cooking Style:</strong>{' '}
              {(lang === 'bn' ? result.food.preparationMethodsBn : result.food.preparationMethods).join(', ')}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
