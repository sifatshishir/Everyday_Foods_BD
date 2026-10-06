'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { ViralCardGenerator } from '@/components/ui/ViralCardGenerator';
import { Share2, Sparkles, Trophy, Users } from 'lucide-react';

export default function ShareHubPage() {
  const { lang, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'familyPlan' | 'budgetChallenge' | 'foodComparison'>('familyPlan');

  return (
    <div className="space-y-8 px-4 sm:px-6 lg:px-8 pt-6 max-w-4xl mx-auto pb-12">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold">
          <Share2 className="w-3.5 h-3.5" />
          <span>Facebook Share Hub / ভাইরাল শেয়ার কার্ড</span>
        </div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">
          {lang === 'bn' ? 'ফেসবুকে শেয়ার করুন সুন্দর পোস্ট কার্ড' : 'Generate & Share Stunning Viral Cards'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Share your family food routine, budget achievements, or food comparisons with 1-click image download and Facebook share!
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 justify-center">
        <button
          onClick={() => setActiveTab('familyPlan')}
          className={`px-4 py-2.5 rounded-2xl font-bold text-xs flex items-center gap-1.5 transition-all ${
            activeTab === 'familyPlan'
              ? 'bg-brand-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Family Food Plan</span>
        </button>

        <button
          onClick={() => setActiveTab('budgetChallenge')}
          className={`px-4 py-2.5 rounded-2xl font-bold text-xs flex items-center gap-1.5 transition-all ${
            activeTab === 'budgetChallenge'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>৳5,000 Budget Challenge</span>
        </button>
      </div>

      {/* Generator Card */}
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-soft">
        <ViralCardGenerator
          cardType={activeTab}
          title={
            activeTab === 'budgetChallenge'
              ? 'Can You Feed 4 People for ৳5,000?'
              : 'Our Family 7-Day Food Routine'
          }
          subtitle={
            activeTab === 'budgetChallenge'
              ? 'I planned 7 days of balanced family meals for ৳4,850. Can you beat it?'
              : 'Practical everyday Bangladeshi meal plan'
          }
          familySize={4}
          weeklyBudget={activeTab === 'budgetChallenge' ? 4850 : 5800}
          plannedDaysCount={7}
          highlightText="Send this to the person who does the grocery shopping!"
        />
      </div>
    </div>
  );
}
