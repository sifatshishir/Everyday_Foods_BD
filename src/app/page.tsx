'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { generateWeeklyPlan } from '@/lib/planEngine';
import { saveWeeklyPlan, saveFamilyProfile } from '@/lib/storage';
import { WeeklyPlan } from '@/types';
import { 
  Calendar, 
  ShoppingBag, 
  Scale, 
  PieChart, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  Share2,
  Users,
  Wallet,
  Copy,
  Check,
  Download,
  UtensilsCrossed,
  Dumbbell,
  Salad,
  User,
  Zap
} from 'lucide-react';
import { ViralCardGenerator } from '@/components/ui/ViralCardGenerator';

export default function LandingPage() {
  const { lang, t } = useLanguage();

  // Lifestyle switcher for interactive builder
  const [activeLifestyle, setActiveLifestyle] = useState<'family' | 'single' | 'diet' | 'gym'>('family');
  const [demoFamilySize, setDemoFamilySize] = useState<number>(4);
  const [demoBudget, setDemoBudget] = useState<number>(5000);
  const [demoDays, setDemoDays] = useState<number>(7);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedPlan, setGeneratedPlan] = useState<WeeklyPlan | null>(null);
  const [loadingStep, setLoadingStep] = useState<string>('');
  const [copiedText, setCopiedText] = useState<boolean>(false);

  const handleLifestyleChange = (type: 'family' | 'single' | 'diet' | 'gym') => {
    setActiveLifestyle(type);
    if (type === 'single') {
      setDemoFamilySize(1);
      setDemoBudget(2000);
    } else if (type === 'diet') {
      setDemoFamilySize(1);
      setDemoBudget(2500);
    } else if (type === 'gym') {
      setDemoFamilySize(1);
      setDemoBudget(3500);
    } else {
      setDemoFamilySize(4);
      setDemoBudget(5000);
    }
  };

  const handleBuildWeekDemo = () => {
    setIsGenerating(true);
    setGeneratedPlan(null);

    const steps = [
      lang === 'bn' ? 'আপনার নির্বাচিত ডায়েট ও সদস্য সংখ্যা বিশ্লেষণ করা হচ্ছে...' : 'Analyzing lifestyle, nutrition & budget...',
      lang === 'bn' ? 'সপ্তাহের খাবারের মধ্যে পুষ্টি ও প্রোটিনের সামঞ্জস্য করা হচ্ছে...' : 'Balancing protein, macros & seasonal ingredients...',
      lang === 'bn' ? 'স্থানীয় সেরা তাজা খাবার নির্বাচন করা হচ্ছে...' : 'Selecting best seasonal Bangladeshi ingredients...',
      lang === 'bn' ? 'আপনার ব্যক্তিগত সাপ্তাহিক রুটিন তৈরি হচ্ছে...' : 'Generating your personalized routine...',
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        setLoadingStep(steps[currentStep]);
        currentStep++;
      } else {
        clearInterval(interval);

        const profileName = activeLifestyle === 'single'
          ? (lang === 'bn' ? 'ব্যাচেলর / একাকী মিল প্ল্যান' : 'Bachelor / Single Person Plan')
          : activeLifestyle === 'diet'
          ? (lang === 'bn' ? 'ওজন নিয়ন্ত্রণ ও ডায়াবেটিক ডায়েট' : 'Weight Loss & Diabetic Routine')
          : activeLifestyle === 'gym'
          ? (lang === 'bn' ? 'জিম ও হাই-প্রোটিন ফিটনেস প্ল্যান' : 'Gym & High-Protein Fitness Plan')
          : (lang === 'bn' ? 'পারিবারিক খাবার প্ল্যান' : 'Family Food Plan');

        const customProfile = {
          id: `profile-${Date.now()}`,
          name: profileName,
          adultsCount: Math.max(1, Math.ceil(demoFamilySize / 2)),
          childrenCount: Math.floor(demoFamilySize / 2),
          elderlyCount: 0,
          isVegetarian: false,
          weeklyBudget: demoBudget,
          dietaryRestrictions: [],
          favouriteFoodIds: ['chicken', 'rui_fish', 'eggs', 'lau_gourd'],
          avoidedFoodIds: [],
          cookingStylePreference: 'balanced' as const
        };

        const newPlan = generateWeeklyPlan(customProfile, demoDays);
        saveFamilyProfile(customProfile);
        saveWeeklyPlan(newPlan);

        setGeneratedPlan(newPlan);
        setIsGenerating(false);
      }
    }, 400);
  };

  const getPlanAsPlainText = (): string => {
    if (!generatedPlan) return '';
    let text = `🌾 Everyday Food BD — ${generatedPlan.familyProfile.name}\n\n`;
    text += `Target: ${demoFamilySize === 1 ? '1 Person (Single/Diet)' : `${demoFamilySize} Members`} | Budget: ৳${demoBudget} | Days: ${demoDays}\n`;
    text += `Total Estimated Cost: ৳${generatedPlan.totalEstimatedCostBDT}\n\n`;

    generatedPlan.days.forEach((day, i) => {
      text += `--- Day ${i + 1} (${lang === 'bn' ? day.dayNameBn : day.dayName}) ---\n`;
      text += `🌅 Breakfast: ${lang === 'bn' ? day.breakfast.titleBn : day.breakfast.title} (~৳${day.breakfast.estimatedCostBDT})\n`;
      text += `☀️ Lunch: ${lang === 'bn' ? day.lunch.titleBn : day.lunch.title} (~৳${day.lunch.estimatedCostBDT})\n`;
      text += `☕ Snack: ${lang === 'bn' ? day.snack.titleBn : day.snack.title} (~৳${day.snack.estimatedCostBDT})\n`;
      text += `🌙 Dinner: ${lang === 'bn' ? day.dinner.titleBn : day.dinner.title} (~৳${day.dinner.estimatedCostBDT})\n\n`;
    });

    text += `Plan yours free at: https://everydayfoodbd.vercel.app`;
    return text;
  };

  const handleCopyTextPlan = () => {
    const text = getPlanAsPlainText();
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2500);
  };

  return (
    <div className="space-y-8 sm:space-y-12 md:space-y-16 px-3 sm:px-6 lg:px-8 pt-3 sm:pt-6">
      {/* 1. Hero Section - Sleek & Mobile Optimized */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-brand-900 to-slate-900 text-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-12 shadow-viral border border-brand-700/30">
        <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-64 sm:w-96 h-64 sm:h-96 bg-brand-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 translate-y-12 -translate-x-12 w-56 sm:w-80 h-56 sm:h-80 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4 sm:space-y-6">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold text-emerald-300 border border-white/15">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>{t('freeNoLogin')}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
            {t('landingHeroTitle')}
          </h1>

          <p className="text-xs sm:text-base md:text-lg text-emerald-100/90 leading-relaxed max-w-2xl">
            {lang === 'bn'
              ? 'পরিবার, একাকী ব্যাচেলর কিংবা ডায়েট—প্রতিদিনের খাঁটি বাংলাদেশি খাবারের রুটিন, বাজারদর ও পুষ্টি সম্পূর্ণ বিনামূল্যে তৈরি করুন।'
              : 'Practical food guidance for Bangladeshi life — plan family meals, single bachelor routines, fitness diets & what to cook today.'}
          </p>

          {/* Quick Primary Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4 pt-1 sm:pt-2">
            <Link
              href="/budget"
              className="w-full px-5 py-3 sm:px-8 sm:py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm sm:text-base rounded-xl sm:rounded-2xl shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 group cursor-pointer"
            >
              <span>{lang === 'bn' ? '১. বাজেট ও খাবার প্ল্যান করুন' : '1. Plan Budget & Meals'}</span>
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              href="/what-to-cook"
              className="w-full px-5 py-3 sm:px-8 sm:py-4 bg-white/10 hover:bg-white/20 text-white font-bold text-sm sm:text-base rounded-xl sm:rounded-2xl backdrop-blur-md border border-white/20 transition-all text-center flex items-center justify-center gap-2 cursor-pointer"
            >
              <UtensilsCrossed className="w-4 h-4 text-amber-300" />
              <span>{lang === 'bn' ? '২. আজ কী রান্না করবেন?' : '2. What to Cook Today?'}</span>
            </Link>
          </div>

          {/* Mobile Quick Nav Shortcuts Bar */}
          <div className="pt-2 flex flex-wrap items-center gap-2 text-[11px] sm:text-xs">
            <span className="text-emerald-300 font-bold block sm:inline">
              {lang === 'bn' ? 'সোজা চলে যান:' : 'Quick Jump:'}
            </span>
            <Link href="/budget?members=1" className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors">
              🧑 {lang === 'bn' ? 'ব্যাচেলর' : 'Single / Bachelor'}
            </Link>
            <Link href="/budget?protein=weight_loss_diabetic" className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors">
              🥗 {lang === 'bn' ? 'ডায়াবেটিস' : 'Diabetic Diet'}
            </Link>
            <Link href="/guide" className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors">
              📖 {lang === 'bn' ? 'ফুড গাইড' : 'Food Guide'}
            </Link>
            <Link href="/grocery" className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors">
              🛒 {lang === 'bn' ? 'বাজারের ফর্দ' : 'Grocery'}
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Interactive Lifestyle & Meal Routine Builder */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-4 sm:p-8 md:p-10 border border-slate-200/80 dark:border-slate-800 shadow-soft">
        <div className="text-center max-w-2xl mx-auto space-y-1.5 sm:space-y-2 mb-6 sm:mb-8">
          <span className="text-[11px] sm:text-xs font-extrabold text-brand-600 uppercase tracking-widest flex items-center justify-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            Instant Custom Meal & Budget Builder
          </span>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white">
            {lang === 'bn' ? 'আপনার লাইফস্টাইল অনুযায়ী রুটিন সাজান' : 'Choose Your Lifestyle & Build Instant Routine'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {lang === 'bn'
              ? 'নিচের মোডগুলো থেকে আপনার উপযোগী ক্যাটাগরি বেছে নিন এবং সাথে সাথে সম্পূর্ণ রুটিন পেয়ে যান।'
              : 'Select your preferred mode below to instantly generate a custom meal plan and shareable social card.'}
          </p>
        </div>

        {/* Lifestyle Mode Switcher Tabs */}
        <div className="max-w-xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 mb-5 sm:mb-6">
          {[
            { id: 'family', label: '👨‍👩‍👧‍👦 Family', sub: 'পরিবার' },
            { id: 'single', label: '🧑 Bachelor', sub: 'একা' },
            { id: 'diet', label: '🥗 Diabetic', sub: 'ডায়েট' },
            { id: 'gym', label: '💪 Gym Protein', sub: 'ফিটনেস' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleLifestyleChange(tab.id as any)}
              className={`py-2.5 sm:py-3 px-1.5 sm:px-2 rounded-xl sm:rounded-2xl text-xs font-extrabold transition-all border text-center cursor-pointer ${
                activeLifestyle === tab.id
                  ? 'bg-brand-600 text-white border-brand-600 shadow-sm scale-102'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
              }`}
            >
              <span className="block font-black leading-tight">{tab.label}</span>
              <span className="text-[10px] opacity-80 block leading-tight">({tab.sub})</span>
            </button>
          ))}
        </div>

        {/* Inputs Form */}
        <div className="max-w-xl mx-auto space-y-6">
          {/* Member Count */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-brand-600" />
                {lang === 'bn' ? 'সদস্য সংখ্যা' : 'Target Persons'}
              </span>
              <span className="text-brand-600 font-black text-sm">
                {demoFamilySize === 1 ? '1 Person (Single / একা)' : `${demoFamilySize} People`}
              </span>
            </label>
            <div className="grid grid-cols-6 gap-1.5">
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setDemoFamilySize(num)}
                  className={`py-2 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                    demoFamilySize === num
                      ? 'bg-brand-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {num === 1 ? '1 (একা)' : num === 6 ? '6+' : num}
                </button>
              ))}
            </div>
          </div>

          {/* Budget selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-emerald-600" />
                {t('weeklyBudget')}:
              </span>
              <span className="text-emerald-600 font-black text-sm">৳{demoBudget.toLocaleString()}</span>
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {(demoFamilySize === 1 ? [1500, 2500, 3500, 5000] : [3000, 5000, 7500, 10000]).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setDemoBudget(b)}
                  className={`py-2 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                    demoBudget === b
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  ৳{b.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          {/* Days selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-amber-500" />
                {t('planDays')}:
              </span>
              <span className="text-amber-600 font-black text-sm">{demoDays} Days</span>
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {[3, 7, 14, 30].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDemoDays(d)}
                  className={`py-2 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                    demoDays === d
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {d === 7 ? '7D (1W)' : d === 14 ? '14D (2W)' : d === 30 ? '30D (1M)' : `${d} Days`}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleBuildWeekDemo}
            disabled={isGenerating}
            className="w-full py-4 bg-gradient-to-r from-brand-600 to-emerald-600 hover:from-brand-700 hover:to-emerald-700 text-white font-extrabold text-base rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {isGenerating ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>{loadingStep || 'Building Custom Routine...'}</span>
              </span>
            ) : (
              <>
                <span>{t('buildMyWeek')}</span>
                <Sparkles className="w-5 h-5 text-amber-300" />
              </>
            )}
          </button>
        </div>

        {/* Custom Generated Result Output */}
        {generatedPlan && (
          <div className="mt-10 pt-10 border-t border-slate-100 dark:border-slate-800 space-y-8 animate-in fade-in duration-500">
            <div className="text-center space-y-1">
              <span className="inline-block px-3.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-extrabold text-xs">
                🎉 Your Custom {generatedPlan.familyProfile.name} is Ready!
              </span>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                {demoFamilySize === 1 ? '1 Person (Single / Diet)' : `${demoFamilySize} Members`} • ৳{demoBudget.toLocaleString()} Budget • {demoDays} Days Planned
              </h3>
            </div>

            {/* Option 1: Shareable Image Social Card */}
            <div className="space-y-3">
              <div className="flex justify-between items-center max-w-lg mx-auto">
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>📸 Option 1: Shareable Visual Card</span>
                </h4>
                <span className="text-[11px] text-slate-500">Instant Download & Social Sharing</span>
              </div>

              <ViralCardGenerator
                cardType={activeLifestyle === 'diet' ? 'budgetChallenge' : 'familyPlan'}
                title={lang === 'bn' ? `${demoFamilySize === 1 ? '১ জনের' : `${demoFamilySize} সদস্যের`} ${demoDays} দিনের ${generatedPlan.familyProfile.name}` : `Our ${demoDays}-Day Food Plan`}
                subtitle={lang === 'bn' ? `সুষম ও সাশ্রয়ী খাঁটি বাংলাদেশি খাবার তালিকা` : `Balanced Bangladeshi meal plan`}
                familySize={demoFamilySize}
                weeklyBudget={generatedPlan.totalEstimatedCostBDT}
                plannedDaysCount={demoDays}
                costPerPersonDay={Math.round(generatedPlan.totalEstimatedCostBDT / (demoFamilySize * demoDays))}
                highlightText={activeLifestyle === 'diet' ? 'ওজন নিয়ন্ত্রণ ও ডায়াবেটিসে স্বাস্থ্যকর খাবারের তালিকা' : 'Zero food waste • 100% Seasonal Bangladeshi ingredients'}
                sampleMeals={{
                  breakfast: lang === 'bn' ? generatedPlan.days[0].breakfast.titleBn : generatedPlan.days[0].breakfast.title,
                  lunch: lang === 'bn' ? generatedPlan.days[0].lunch.titleBn : generatedPlan.days[0].lunch.title,
                  snack: lang === 'bn' ? generatedPlan.days[0].snack.titleBn : generatedPlan.days[0].snack.title,
                  dinner: lang === 'bn' ? generatedPlan.days[0].dinner.titleBn : generatedPlan.days[0].dinner.title,
                }}
              />
            </div>

            {/* Option 2: Full Text Routine Breakdown with Copy Button */}
            <div className="max-w-lg mx-auto bg-slate-50 dark:bg-slate-800/80 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>📄 Option 2: Full Text Routine</span>
                </h4>
                <button
                  onClick={handleCopyTextPlan}
                  className="py-1.5 px-3 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl flex items-center gap-1 transition-colors cursor-pointer"
                >
                  {copiedText ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedText ? 'Copied!' : 'Copy Routine Text'}</span>
                </button>
              </div>

              <div className="space-y-3 max-h-72 overflow-y-auto text-xs text-slate-700 dark:text-slate-300 pr-2">
                {generatedPlan.days.map((day, idx) => (
                  <div key={idx} className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/60 dark:border-slate-700 space-y-1">
                    <span className="font-extrabold text-brand-600 block">
                      Day {idx + 1} ({lang === 'bn' ? day.dayNameBn : day.dayName}) — ~৳{day.totalCostBDT}
                    </span>
                    <p><strong>🌅 Breakfast:</strong> {lang === 'bn' ? day.breakfast.titleBn : day.breakfast.title}</p>
                    <p><strong>☀️ Lunch:</strong> {lang === 'bn' ? day.lunch.titleBn : day.lunch.title}</p>
                    <p><strong>☕ Snack:</strong> {lang === 'bn' ? day.snack.titleBn : day.snack.title}</p>
                    <p><strong>🌙 Dinner:</strong> {lang === 'bn' ? day.dinner.titleBn : day.dinner.title}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-center pt-2">
              <Link
                href="/planner"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-brand-600 text-white font-black text-sm hover:bg-brand-700 transition-colors shadow-md cursor-pointer"
              >
                <span>Customize & Edit This Plan in Interactive Planner</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* 3. Four Key Specialized Tools Showcase */}
      <section className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {lang === 'bn' ? 'আপনার সুবিধার জন্য বিশেষায়িত টুলস' : 'Key Bangladeshi Food Tools'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {lang === 'bn'
              ? 'দৈনন্দিন পারিবারিক খাবার, ব্যাচেলর মিল, জিম ডায়েট ও রেসিপি তৈরির সব সমাধান'
              : 'Built specifically for Bangladeshi households, bachelors, and health enthusiasts'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link href="/what-to-cook" className="group bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-soft hover:shadow-card-hover transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center font-bold text-2xl group-hover:scale-110 transition-transform">
              🍳
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors">
                {lang === 'bn' ? 'আজ কী রান্না করব?' : 'What to Cook Today?'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                {lang === 'bn' ? 'ফ্রিজে যা আছে তা দিয়ে ধাপে ধাপে পয়েন্ট আকারে ম্যাজিক রেসিপি পান।' : 'Input available kitchen items to get point-by-point recipes.'}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 group-hover:translate-x-1 transition-transform">
              Find Recipes <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <Link href="/budget?protein=weight_loss_diabetic" className="group bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-soft hover:shadow-card-hover transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-2xl group-hover:scale-110 transition-transform">
              🥗
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors">
                {lang === 'bn' ? 'ডায়াবেটিক ও ওজন নিয়ন্ত্রণ' : 'Diabetic & Weight Loss'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                {lang === 'bn' ? 'লো-কার্ব ও হাই-ফাইবার দেশি সবজির পুষ্টিকর ডায়েট প্ল্যান।' : 'Low-carb, high-fiber Bangladeshi meal and budget tracker.'}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 group-hover:translate-x-1 transition-transform">
              View Diet Plan <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <Link href="/budget?protein=high_protein_fitness&members=1" className="group bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-soft hover:shadow-card-hover transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 flex items-center justify-center font-bold text-2xl group-hover:scale-110 transition-transform">
              💪
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors">
                {lang === 'bn' ? 'জিম ও হাই-প্রোটিন প্ল্যান' : 'Gym & Fitness Nutrition'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                {lang === 'bn' ? 'ডিম, মুরগি ও টক দইয়ে বডিবিল্ডিং ও পেশী গঠনের সাশ্রয়ী হিসাব।' : 'High-protein egg, chicken & curd plan for muscle building.'}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 group-hover:translate-x-1 transition-transform">
              Gym Planner <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <Link href="/budget?members=1" className="group bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-soft hover:shadow-card-hover transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-400 flex items-center justify-center font-bold text-2xl group-hover:scale-110 transition-transform">
              🧑
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors">
                {lang === 'bn' ? 'ব্যাচেলর ও একাকী প্ল্যানার' : 'Single / Bachelor Planner'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                {lang === 'bn' ? '১ জনের জন্য ঝটপট রান্না ও সাশ্রয়ী মাসিক মেস/বাজারের হিসাব।' : 'Quick low-effort 1-person meal routine & budget planner.'}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 group-hover:translate-x-1 transition-transform">
              Bachelor Plan <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
