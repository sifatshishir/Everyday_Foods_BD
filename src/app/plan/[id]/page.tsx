'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { demoWeeklyPlan } from '@/data/samplePlans';
import { MealCard } from '@/components/ui/MealCard';
import { Sparkles, ArrowRight, Share2, CheckCircle2 } from 'lucide-react';

export default function SharedPlanPage() {
  const { lang, t } = useLanguage();
  const params = useParams();
  const planId = params?.id as string;

  const plan = demoWeeklyPlan;

  return (
    <div className="space-y-8 px-4 sm:px-6 lg:px-8 pt-6 max-w-6xl mx-auto pb-12">
      {/* Banner */}
      <div className="bg-gradient-to-br from-emerald-800 to-teal-900 text-white rounded-3xl p-6 sm:p-10 shadow-viral space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md text-emerald-300 text-xs font-bold border border-white/15">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Shared Family Food Plan / শেয়ার করা রুটিন</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black">
          {plan.familyProfile.name}&apos;s 7-Day Food Plan
        </h1>
        <p className="text-sm text-emerald-100 max-w-2xl">
          Family of {plan.familyProfile.adultsCount + plan.familyProfile.childrenCount} • Total Weekly Budget: ৳{plan.totalEstimatedCostBDT.toLocaleString()}
        </p>

        {/* Primary CTA Conversion for Virality */}
        <div className="pt-2">
          <Link
            href="/family-setup"
            className="inline-flex items-center gap-2 px-8 py-4 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm rounded-2xl shadow-lg transition-all group"
          >
            <span>Create Your Own Free Family Plan →</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>

      {/* Plan Preview */}
      <div className="space-y-4">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">
          Sample Routine Preview
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <MealCard meal={plan.days[0].breakfast} />
          <MealCard meal={plan.days[0].lunch} />
          <MealCard meal={plan.days[0].snack} />
          <MealCard meal={plan.days[0].dinner} />
        </div>
      </div>
    </div>
  );
}
