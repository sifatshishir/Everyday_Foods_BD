'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { getSavedFamilyProfile, saveFamilyProfile, saveWeeklyPlan } from '@/lib/storage';
import { generateWeeklyPlan } from '@/lib/planEngine';
import { FamilyProfile } from '@/types';
import { Users, Wallet, Heart, ChefHat, Sparkles, ArrowRight } from 'lucide-react';

export default function FamilySetupPage() {
  const { lang, t } = useLanguage();
  const router = useRouter();

  const [profile, setProfile] = useState<FamilyProfile>({
    id: 'user-family',
    name: 'My Bangladeshi Household',
    adultsCount: 2,
    childrenCount: 2,
    elderlyCount: 0,
    isVegetarian: false,
    weeklyBudget: 6000,
    dietaryRestrictions: [],
    favouriteFoodIds: ['chicken', 'rui_fish', 'eggs'],
    avoidedFoodIds: [],
    cookingStylePreference: 'balanced'
  });

  useEffect(() => {
    const saved = getSavedFamilyProfile();
    if (saved) setProfile(saved);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveFamilyProfile(profile);

    // Generate updated weekly plan using recommendation engine
    const newPlan = generateWeeklyPlan(profile, 7);
    saveWeeklyPlan(newPlan);

    router.push('/planner');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold">
          <Users className="w-3.5 h-3.5" />
          <span>Family Setup / পরিবারের তথ্য</span>
        </div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">
          {lang === 'bn' ? 'আপনার পরিবারের প্রোফাইল সাজান' : 'Customize Your Family Profile'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Set members, weekly budget, and preferences to build your ideal food routine.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-soft space-y-6">
        {/* Household Name */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
            Household Name / পরিবারের নাম
          </label>
          <input
            type="text"
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            placeholder="e.g. Rahman Family"
            className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold focus:outline-none focus:border-brand-600"
            required
          />
        </div>

        {/* Member Counts */}
        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Adults (বয়স্ক)</label>
            <input
              type="number"
              min={1}
              max={10}
              value={profile.adultsCount}
              onChange={(e) => setProfile({ ...profile, adultsCount: Number(e.target.value) })}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-center"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Children (শিশু)</label>
            <input
              type="number"
              min={0}
              max={10}
              value={profile.childrenCount}
              onChange={(e) => setProfile({ ...profile, childrenCount: Number(e.target.value) })}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-center"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Elderly (বয়োজ্যেষ্ঠ)</label>
            <input
              type="number"
              min={0}
              max={10}
              value={profile.elderlyCount}
              onChange={(e) => setProfile({ ...profile, elderlyCount: Number(e.target.value) })}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-center"
            />
          </div>
        </div>

        {/* Weekly Budget Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-emerald-600" />
              Weekly Food Budget / সাপ্তাহিক বাজেট
            </label>
            <span className="text-base font-black text-emerald-600">৳{profile.weeklyBudget.toLocaleString()}</span>
          </div>
          <input
            type="range"
            min={2500}
            max={15000}
            step={500}
            value={profile.weeklyBudget}
            onChange={(e) => setProfile({ ...profile, weeklyBudget: Number(e.target.value) })}
            className="w-full accent-brand-600"
          />
          <div className="flex justify-between text-[11px] text-slate-400">
            <span>৳2,500</span>
            <span>৳7,500</span>
            <span>৳15,000</span>
          </div>
        </div>

        {/* Cooking Style Preference */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <ChefHat className="w-4 h-4 text-amber-500" />
            Cooking Style / রান্নার ধরন
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'balanced', name: 'Balanced Everyday', nameBn: 'সুষম দৈনন্দিন রান্না' },
              { id: 'quick', name: 'Quick & Low Effort', nameBn: 'ঝটপট সহজ রান্না' },
              { id: 'traditional', name: 'Traditional BD', nameBn: 'ঐতিহ্যবাহী কষা ঝোল' },
              { id: 'budget', name: 'Strict Budget', nameBn: 'বাজেট প্রথম' }
            ].map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => setProfile({ ...profile, cookingStylePreference: style.id as any })}
                className={`p-3 rounded-2xl text-xs font-bold text-left transition-all border ${
                  profile.cookingStylePreference === style.id
                    ? 'bg-brand-50 border-brand-600 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {lang === 'bn' ? style.nameBn : style.name}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-4 bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-base rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
        >
          <span>Save & Generate My Routine</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
}
