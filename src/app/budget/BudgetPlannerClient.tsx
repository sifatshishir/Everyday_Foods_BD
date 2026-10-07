'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { calculateInteractiveBudget, InteractiveBudgetPlan, ProteinDietType } from '@/lib/planEngine';
import { ViralCardGenerator } from '@/components/ui/ViralCardGenerator';
import { 
  PieChart, 
  TrendingDown, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Users, 
  Calendar, 
  Wallet, 
  Store, 
  Utensils, 
  ShieldCheck, 
  Lightbulb,
  Share2,
  Bot,
  ExternalLink,
  Youtube,
  RefreshCw,
  Copy,
  Check,
  Flame,
  Droplet,
  Wheat,
  Clock,
  MapPin,
  Navigation
} from 'lucide-react';

interface AIResultState {
  aiResponse: string;
  actionableAdvice: string[];
  sources: { title: string; url: string }[];
  youtubeUrl: string;
}

function BudgetPlannerContent() {
  const { lang } = useLanguage();
  const searchParams = useSearchParams();

  // Read initial parameters from URL if shared via link
  const initialMembers = Number(searchParams.get('members')) || 4;
  const initialBudget = Number(searchParams.get('budget')) || 5000;
  const initialDays = Number(searchParams.get('days')) || 7;
  const initialProtein = (searchParams.get('protein') as ProteinDietType) || 'balanced';
  const initialMarket = (searchParams.get('market') as any) || 'kacha_bazar';
  const initialDivision = searchParams.get('division') || 'dhaka';

  // User input states
  const [familyMembers, setFamilyMembers] = useState<number>(initialMembers);
  const [daysCount, setDaysCount] = useState<number>(initialDays);
  const [targetBudgetBDT, setTargetBudgetBDT] = useState<number>(initialBudget);
  const [proteinFocus, setProteinFocus] = useState<ProteinDietType>(initialProtein);
  const [marketType, setMarketType] = useState<'kacha_bazar' | 'supershop'>(initialMarket);
  const [division, setDivision] = useState<string>(initialDivision);
  const [isDetectingLocation, setIsDetectingLocation] = useState<boolean>(false);
  const [locationStatusMessage, setLocationStatusMessage] = useState<string | null>(null);

  // Advanced budget & diet parameters
  const [oilPreference, setOilPreference] = useState<'mustard' | 'soybean' | 'rice_bran'>('mustard');
  const [carbPreference, setCarbPreference] = useState<'regular_rice' | 'brown_rice_roti' | 'roti_only'>('regular_rice');
  const [mealFrequency, setMealFrequency] = useState<'3_meals' | '4_meals' | '2_meals'>('4_meals');

  // Live AI Consultation State
  const [isConsultingAI, setIsConsultingAI] = useState<boolean>(false);
  const [aiData, setAiData] = useState<AIResultState | null>(null);
  const [origin, setOrigin] = useState<string>('');
  const [linkCopied, setLinkCopied] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
    }
  }, []);

  // Synchronize state if URL query params change (e.g. shared link opened)
  useEffect(() => {
    const m = Number(searchParams.get('members'));
    const b = Number(searchParams.get('budget'));
    const d = Number(searchParams.get('days'));
    const p = searchParams.get('protein') as ProteinDietType;
    const mk = searchParams.get('market') as any;
    const div = searchParams.get('division');

    if (m && m >= 1) setFamilyMembers(m);
    if (b && b >= 500) setTargetBudgetBDT(b);
    if (d && d >= 1) setDaysCount(d);
    if (p) setProteinFocus(p);
    if (mk) setMarketType(mk);
    if (div) setDivision(div);
  }, [searchParams]);

  // Construct dynamic shareable URL with parameters (always use public vercel domain so Meta/FB/WhatsApp crawlers can fetch the image card)
  const isLocalHost = origin.includes('localhost') || origin.includes('127.0.0.1') || !origin;
  const publicBase = isLocalHost ? 'https://everydayfoodbd.vercel.app' : origin;
  const shareableUrl = `${publicBase}/budget?members=${familyMembers}&budget=${targetBudgetBDT}&days=${daysCount}&protein=${proteinFocus}&market=${marketType}&division=${division}`;

  // Geolocation auto-detection handler
  const handleAutoDetectLocation = () => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setLocationStatusMessage(lang === 'bn' ? 'ব্রাউজারে লোকেশন সাপোর্ট নেই' : 'Geolocation is not supported');
      return;
    }

    setIsDetectingLocation(true);
    setLocationStatusMessage(lang === 'bn' ? 'আপনার এলাকা শনাক্ত করা হচ্ছে...' : 'Detecting your area...');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;

        // Coordinate clustering to 8 divisions in Bangladesh
        let detected = 'dhaka';
        if (lat >= 25.5) {
          detected = 'rangpur';
        } else if (lat >= 24.3 && lon < 89.2) {
          detected = 'rajshahi';
        } else if (lat >= 24.0 && lon >= 91.0) {
          detected = 'sylhet';
        } else if (lat >= 24.2 && lon >= 89.8 && lon <= 91.0) {
          detected = 'mymensingh';
        } else if (lat <= 22.8 && lon >= 91.5) {
          detected = 'chittagong';
        } else if (lat <= 23.0 && lon >= 89.9 && lon <= 91.2) {
          detected = 'barisal';
        } else if (lat <= 23.5 && lon < 89.9) {
          detected = 'khulna';
        } else {
          detected = 'dhaka';
        }

        setDivision(detected);
        setIsDetectingLocation(false);
        const nameMap: Record<string, string> = {
          dhaka: 'ঢাকা মেট্রো',
          chittagong: 'চট্টগ্রাম',
          sylhet: 'সিলেট',
          rajshahi: 'রাজশাহী',
          rangpur: 'রংপুর',
          khulna: 'খুলনা',
          barisal: 'বরিশাল',
          mymensingh: 'ময়মনসিংহ'
        };
        setLocationStatusMessage(lang === 'bn' ? `শনাক্ত হয়েছে: ${nameMap[detected]} (দর সমন্বিত)` : `Detected: ${detected.toUpperCase()}`);
        setTimeout(() => setLocationStatusMessage(null), 4000);
      },
      (err) => {
        setIsDetectingLocation(false);
        setLocationStatusMessage(lang === 'bn' ? 'লোকেশন পাওয়া যায়নি (ম্যানুয়ালি বেছে নিন)' : 'Location permission denied (Choose manually)');
        setTimeout(() => setLocationStatusMessage(null), 3500);
      },
      { timeout: 8000 }
    );
  };

  // Calculate live rule-based plan with localized DAM market division rates
  const budgetPlan: InteractiveBudgetPlan = calculateInteractiveBudget(
    familyMembers,
    daysCount,
    targetBudgetBDT,
    proteinFocus,
    marketType,
    oilPreference,
    carbPreference,
    mealFrequency,
    division
  );

  const fetchAIAnalysis = async () => {
    setIsConsultingAI(true);
    try {
      const res = await fetch('/api/ai-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'budget',
          familyMembers,
          daysCount,
          targetBudgetBDT,
          proteinFocus,
          marketType,
          division,
          oilPreference,
          carbPreference,
          mealFrequency,
          lang,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setAiData(data);
      }
    } catch (err) {
      console.error('Failed to get AI analysis', err);
    } finally {
      setIsConsultingAI(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAIAnalysis();
    }, 400);
    return () => clearTimeout(timer);
  }, [familyMembers, daysCount, targetBudgetBDT, proteinFocus, marketType, division, oilPreference, carbPreference, mealFrequency, lang]);

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(shareableUrl);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  return (
    <div className="space-y-6 sm:space-y-8 px-3 sm:px-6 lg:px-8 pt-3 sm:pt-6 max-w-6xl mx-auto pb-16">
      {/* Header Banner - Responsive padding */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-emerald-500/30 shadow-soft space-y-2.5 sm:space-y-3 relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] sm:text-xs font-bold border border-emerald-400/20">
            <PieChart className="w-3.5 h-3.5" />
            <span>BD Smart Budget Planner • Verified Prices</span>
          </div>

          <button
            onClick={handleCopyShareLink}
            className="py-1 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
          >
            {linkCopied ? <Check className="w-3.5 h-3.5 text-emerald-900" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{linkCopied ? 'Link Copied!' : 'Copy Link'}</span>
          </button>
        </div>

        <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-white leading-tight">
          {familyMembers === 1 
            ? (lang === 'bn' ? 'একাকী / ব্যাচেলর খাদ্য বাজেট ও ডায়েট' : 'Single Person / Bachelor Food Budget')
            : (lang === 'bn' ? 'পারিবারিক খাবার বাজেট ও ডায়েট প্ল্যানার' : 'Family Food Budget & Diet Optimizer')}
        </h1>
        <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl">
          {lang === 'bn'
            ? 'একাকী ব্যাচেলর থেকে শুরু করে বড় পরিবার—সুষম খাবার ও বাজারদরের সাশ্রয়ী হিসাব।'
            : 'From single bachelors to full families—get instant itemized budget optimization.'}
        </p>
      </div>

      {/* Main Grid: Inputs vs Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
        {/* Left Column: Interactive Inputs (5 cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4 sm:space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-600" />
              <span>{lang === 'bn' ? '১. আপনার চাহিদা ও খাবারের ধরন' : '1. Enter Budget & Diet Choices'}</span>
            </h2>
            <span className="text-[10px] sm:text-[11px] text-brand-600 font-bold bg-brand-50 dark:bg-brand-950 px-2 py-0.5 rounded-full">
              Live Update
            </span>
          </div>

          {/* 1. Family / Single Person Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-brand-600" />
                {lang === 'bn' ? 'সদস্য সংখ্যা (পরিবার / একাকী)' : 'Household / Person Count'}
              </span>
              <span className="text-brand-600 font-black text-sm">
                {familyMembers === 1 ? '1 Person (Bachelor / একা)' : `${familyMembers} Persons`}
              </span>
            </label>
            <div className="grid grid-cols-6 gap-1">
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    setFamilyMembers(num);
                    if (num === 1 && targetBudgetBDT > 8000) setTargetBudgetBDT(2500);
                  }}
                  className={`py-2 rounded-xl font-extrabold text-xs transition-all ${
                    familyMembers === num
                      ? 'bg-brand-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {num === 1 ? '1 (একা)' : num === 6 ? '6+' : num}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Duration Selector (Days) */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-amber-500" />
                {lang === 'bn' ? 'পরিকল্পনার মেয়াদ' : 'Plan Duration'}
              </span>
              <span className="text-amber-600 font-black text-sm">{daysCount} Days</span>
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {[3, 7, 14, 30].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDaysCount(d)}
                  className={`py-2 rounded-xl font-extrabold text-xs transition-all ${
                    daysCount === d
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {d === 7 ? '7D (1W)' : d === 14 ? '14D (2W)' : d === 30 ? '30D (1M)' : `${d}D`}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Budget Target */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-emerald-600" />
                {lang === 'bn' ? 'টার্গেট বাজেট (৳)' : 'Target Food Budget (৳)'}
              </span>
              <span className="text-emerald-600 font-black text-sm">৳{targetBudgetBDT.toLocaleString()}</span>
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {(familyMembers === 1 ? [1500, 2500, 4000, 6000] : [3000, 5000, 8000, 12000]).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setTargetBudgetBDT(b)}
                  className={`py-2 rounded-xl font-bold text-xs transition-all ${
                    targetBudgetBDT === b
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  ৳{b / 1000}k
                </button>
              ))}
            </div>
            {/* Slider */}
            <div className="pt-2">
              <input
                type="range"
                min={familyMembers === 1 ? "1000" : "2000"}
                max={familyMembers === 1 ? "10000" : "25000"}
                step="500"
                value={targetBudgetBDT}
                onChange={(e) => setTargetBudgetBDT(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>
          </div>

          {/* 4. Protein / Food Focus & Diet Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Utensils className="w-4 h-4 text-teal-600" />
              {lang === 'bn' ? 'আমিষ ও ডায়েট ক্যাটাগরি' : 'Diet & Protein Category'}
            </label>
            <div className="space-y-1.5">
              {[
                { id: 'balanced', label: 'Balanced Mix (মাছ, মুরগি ও ডিম)', icon: '🐟🍗' },
                { id: 'chicken_eggs', label: 'Budget Chicken & Eggs (সাশ্রয়ী মুরগি ও ডিম)', icon: '🥚🍗' },
                { id: 'fish_heavy', label: 'Fish Lovers (দেশি নদী ও পুকুরের মাছ)', icon: '🐟🌊' },
                { id: 'weight_loss_diabetic', label: 'Weight Loss / Diabetic (ওজন নিয়ন্ত্রণ ও সুগার ডায়েট)', icon: '🥗🥑' },
                { id: 'high_protein_fitness', label: 'High-Protein Fitness (জিম ও বডিবিল্ডিং)', icon: '💪🥚' },
                { id: 'vegetarian', label: 'Vegetarian & Dal (নিরামিষাশী ও শাকসবজি)', icon: '🥬🌾' },
                { id: 'meat_heavy', label: 'Meat Lovers (গরু/খাসি স্পেশাল)', icon: '🥩🍖' },
                { id: 'bachelor_quick', label: 'Bachelor Quick (ব্যাচেলর ঝটপট রান্না)', icon: '🍳⚡' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setProteinFocus(item.id as ProteinDietType)}
                  className={`w-full p-2.5 rounded-xl text-left font-bold text-xs flex items-center justify-between border transition-all ${
                    proteinFocus === item.id
                      ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-500 text-teal-950 dark:text-teal-200 shadow-xs'
                      : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </span>
                  {proteinFocus === item.id && <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          {/* 5. Extra Custom Controls (Oil, Carbs, Frequency) */}
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider block">
              {lang === 'bn' ? 'অতিরিক্ত কাস্টমাইজেশন:' : 'Advanced Cooking Preferences:'}
            </span>

            {/* Cooking Oil */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <Droplet className="w-3.5 h-3.5 text-amber-500" />
                {lang === 'bn' ? 'রান্নার তেল' : 'Cooking Oil'}
              </label>
              <div className="grid grid-cols-3 gap-1">
                {[
                  { id: 'mustard', label: 'সরিষা (Mustard)' },
                  { id: 'soybean', label: 'সয়াবিন (Soybean)' },
                  { id: 'rice_bran', label: 'রাইস ব্রান (Rice Bran)' },
                ].map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setOilPreference(o.id as any)}
                    className={`py-1.5 px-2 rounded-xl text-[11px] font-bold transition-all ${
                      oilPreference === o.id
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Meal Frequency */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-blue-500" />
                {lang === 'bn' ? 'দৈনিক বেলার সংখ্যা' : 'Daily Meal Frequency'}
              </label>
              <div className="grid grid-cols-3 gap-1">
                {[
                  { id: '4_meals', label: '৪ বেলা (নাস্তা সহ)' },
                  { id: '3_meals', label: '৩ বেলা (স্ট্যান্ডার্ড)' },
                  { id: '2_meals', label: '২ বেলা (ডায়েট)' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setMealFrequency(f.id as any)}
                    className={`py-1.5 px-2 rounded-xl text-[11px] font-bold transition-all ${
                      mealFrequency === f.id
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Market Type */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <Store className="w-3.5 h-3.5 text-teal-600" />
                {lang === 'bn' ? 'বাজারের ধরন' : 'Market Place'}
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setMarketType('kacha_bazar')}
                  className={`p-2.5 rounded-xl text-center border font-bold text-[11px] transition-all ${
                    marketType === 'kacha_bazar'
                      ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  <span className="block font-black">🥬 স্থানীয় কাঁচাবাজার</span>
                  <span className="text-[10px] opacity-80 block">Local Kacha Bazar (সাশ্রয়ী)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMarketType('supershop')}
                  className={`p-2.5 rounded-xl text-center border font-bold text-[11px] transition-all ${
                    marketType === 'supershop'
                      ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  <span className="block font-black">🏬 সুপারশপ (স্বপ্ন, মীনাবাজার, ইউনিমার্ট)</span>
                  <span className="text-[10px] opacity-80 block">Shwapno / Meena Bazar / Unimart / Agora</span>
                </button>
              </div>
            </div>

            {/* Division / Local Area Selection with Auto-GPS Detection */}
            <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-rose-500" />
                  <span>{lang === 'bn' ? 'এলাকা / বিভাগ নির্বাচন (বাস্তব দামের ভিন্নতা):' : 'Area / Division (Local Price Rates):'}</span>
                </label>
                <button
                  type="button"
                  onClick={handleAutoDetectLocation}
                  disabled={isDetectingLocation}
                  className="inline-flex items-center gap-1 text-[10px] font-extrabold text-brand-600 hover:text-brand-700 bg-brand-50 dark:bg-brand-950/60 px-2 py-0.5 rounded-full border border-brand-200 dark:border-brand-800 disabled:opacity-50 transition-all cursor-pointer"
                  title="Auto-detect division using device GPS"
                >
                  <Navigation className={`w-3 h-3 ${isDetectingLocation ? 'animate-spin' : ''}`} />
                  <span>{isDetectingLocation ? (lang === 'bn' ? 'শনাক্ত হচ্ছে...' : 'Detecting...') : (lang === 'bn' ? 'GPS অটো-ডিটেক্ট' : 'GPS Auto-Detect')}</span>
                </button>
              </div>

              {locationStatusMessage && (
                <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800">
                  {locationStatusMessage}
                </div>
              )}

              <select
                value={division}
                onChange={(e) => setDivision(e.target.value)}
                className="w-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 outline-none focus:border-brand-500 transition-all cursor-pointer"
              >
                <option value="dhaka">ঢাকা মেট্রো ও আশপাশ (Dhaka Metropolitan)</option>
                <option value="chittagong">চট্টগ্রাম বিভাগ (Chittagong Division)</option>
                <option value="rajshahi">রাজশাহী ও উত্তরবঙ্গ (Rajshahi & North Bengal - সাশ্রয়ী)</option>
                <option value="sylhet">সিলেট বিভাগ (Sylhet Division)</option>
                <option value="khulna">খুলনা বিভাগ (Khulna Division)</option>
                <option value="barisal">বরিশাল বিভাগ (Barisal Division)</option>
                <option value="rangpur">রংপুর বিভাগ (Rangpur Division - সাশ্রয়ী)</option>
                <option value="mymensingh">ময়মনসিংহ বিভাগ (Mymensingh Division)</option>
                <option value="national_avg">জাতীয় গড় দর (DAM National Average)</option>
              </select>

              {budgetPlan.areaLabel?.noteBn && (
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium italic">
                  💡 {budgetPlan.areaLabel.noteBn}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: 1. খাত অনুযায়ী খরচের হিসাব (Main Part First), 2. Metrics, 3. AI Insights, 4. Viral Card (7 cols) */}
        <div className="lg:col-span-7 space-y-5 sm:space-y-6">
          {/* Main Card: খাত অনুযায়ী খরচের হিসাব & Cost Metrics */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-emerald-600" />
                  <span>{lang === 'bn' ? 'খাত অনুযায়ী খরচের হিসাব:' : 'Category-wise Cost Breakdown:'}</span>
                </h2>
                <span className="text-[11px] text-slate-500 font-semibold block mt-0.5">
                  {familyMembers === 1 ? '1 Person (Bachelor / একা)' : `${familyMembers} Members (সদস্য)`} • {daysCount} Days
                </span>
              </div>
              <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-xl border border-emerald-200 dark:border-emerald-800">
                মোট: ৳{budgetPlan.totalEstimatedCostBDT.toLocaleString()}
              </span>
            </div>

            {/* Category Visual Bars & Cost Breakdown (Top Priority) */}
            <div className="space-y-3">
              {budgetPlan.categories.map((cat) => (
                <div key={cat.id} className="p-3.5 bg-slate-50 dark:bg-slate-800/70 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-2">
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span className="flex items-center gap-1.5 text-slate-900 dark:text-white">
                      <span>{cat.emoji}</span>
                      <span>{lang === 'bn' ? cat.nameBn : cat.name}</span>
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      ৳{cat.costBDT.toLocaleString()} ({cat.percentage}%)
                    </span>
                  </div>

                  {/* Progress visual bar */}
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${cat.percentage}%` }}
                    />
                  </div>

                  {/* Sub-items preview */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {cat.items.map((it, i) => (
                      <div key={i} className="text-[11px] bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-200/50 dark:border-slate-700/50 flex justify-between">
                        <span className="text-slate-600 dark:text-slate-400 truncate pr-1">
                          {lang === 'bn' ? it.nameBn : it.name} ({lang === 'bn' ? it.qtyBn : it.qty})
                        </span>
                        <span className="font-black text-slate-900 dark:text-white shrink-0">~৳{it.cost}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* 3 Metric Cards: Estimated Cost, Cost Per Person, Surplus/Deficit (Immediately after Category list) */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider block">
                {lang === 'bn' ? 'সারসংক্ষেপ ও প্রতিজনের দৈনিক খরচ:' : 'Summary & Daily Cost Per Person:'}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
                  <span className="text-[10px] sm:text-[11px] font-bold text-slate-500 block uppercase">Estimated Cost</span>
                  <span className="text-2xl font-black text-slate-900 dark:text-white">৳{budgetPlan.totalEstimatedCostBDT.toLocaleString()}</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">{daysCount} Days Total</span>
                </div>

                <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-center">
                  <span className="text-[10px] sm:text-[11px] font-bold text-teal-700 dark:text-teal-400 block uppercase">Daily Cost / Person</span>
                  <span className="text-2xl font-black text-teal-700 dark:text-teal-300">৳{budgetPlan.costPerPersonPerDay}</span>
                  <span className="text-[10px] text-teal-600/80 dark:text-teal-400 block mt-0.5">প্রতিদিন প্রতিজন</span>
                </div>

                <div className={`p-3.5 sm:p-4 rounded-xl sm:rounded-2xl text-center border ${
                  budgetPlan.savingsOrSurplusBDT >= 0
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-800 dark:text-emerald-300'
                    : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 text-amber-800 dark:text-amber-300'
                }`}>
                  <span className="text-[10px] sm:text-[11px] font-bold block uppercase">
                    {budgetPlan.savingsOrSurplusBDT >= 0 ? 'Within Budget 🎉' : 'Over Budget ⚠️'}
                  </span>
                  <span className="text-2xl font-black">
                    {budgetPlan.savingsOrSurplusBDT >= 0 ? `+৳${budgetPlan.savingsOrSurplusBDT.toLocaleString()}` : `-৳${Math.abs(budgetPlan.savingsOrSurplusBDT).toLocaleString()}`}
                  </span>
                  <span className="text-[10px] block mt-0.5">
                    {budgetPlan.savingsOrSurplusBDT >= 0 ? 'Surplus / সেভিংস' : 'Exceeds target'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Google AI Live Analysis Box (Placed after the core breakdown) */}
          <div className="bg-gradient-to-br from-blue-950 via-slate-900 to-emerald-950 rounded-2xl sm:rounded-3xl p-4 sm:p-6 border-2 border-blue-500/40 text-white shadow-soft space-y-3.5 sm:space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-blue-500 text-white flex items-center justify-center font-bold">
                  <Bot className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5">
                    <span>Google AI Household Insights</span>
                    <span className="text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded-full bg-blue-400/20 text-blue-300 font-bold border border-blue-400/30">
                      Live AI
                    </span>
                  </h3>
                  <span className="text-[10px] sm:text-[11px] text-blue-200 block">
                    {lang === 'bn' ? 'আপনার নির্বাচিত ডায়েট ও তথ্যের বিশ্লেষণ' : 'Synthesized using your custom diet & BD market data'}
                  </span>
                </div>
              </div>

              <button
                onClick={fetchAIAnalysis}
                disabled={isConsultingAI}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                title="Refresh AI analysis"
              >
                <RefreshCw className={`w-4 h-4 ${isConsultingAI ? 'animate-spin text-blue-400' : ''}`} />
              </button>
            </div>

            {isConsultingAI ? (
              <div className="py-6 flex items-center justify-center gap-2 text-sm text-blue-200">
                <span className="w-4 h-4 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
                <span>{lang === 'bn' ? 'গুগল এআই থেকে ডায়েট ও বাজেট বিশ্লেষণ আনা হচ্ছে...' : 'Querying Google AI & local BD market data...'}</span>
              </div>
            ) : aiData ? (
              <div className="space-y-4 animate-in fade-in duration-300">
                <p className="text-xs sm:text-sm text-blue-50 leading-relaxed font-medium">
                  {aiData.aiResponse}
                </p>

                {aiData.actionableAdvice && aiData.actionableAdvice.length > 0 && (
                  <div className="bg-white/10 p-3.5 rounded-2xl border border-white/10 space-y-2 text-xs">
                    <span className="font-extrabold text-amber-300 block">
                      💡 {lang === 'bn' ? 'গুগল এআই স্পেশাল ডায়েট ও বাজেট হ্যাকস:' : 'AI Actionable Diet & Budget Hacks:'}
                    </span>
                    <ul className="space-y-1.5 text-blue-100">
                      {aiData.actionableAdvice.map((adv, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-amber-400 font-bold">•</span>
                          <span>{adv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Search Sources & YouTube Video Links */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] border-t border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="text-blue-300 font-bold">Sources:</span>
                    {aiData.sources && aiData.sources.length > 0 ? (
                      aiData.sources.map((s, idx) => (
                        <a
                          key={idx}
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-blue-200 hover:text-white underline"
                        >
                          <span>{s.title}</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      ))
                    ) : (
                      <span className="text-blue-200">BD Bazar Index & Nutrition API</span>
                    )}
                  </div>

                  <a
                    href={aiData.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-[11px] transition-colors shadow-xs"
                  >
                    <Youtube className="w-3.5 h-3.5" />
                    <span>Watch Diet Recipe Videos</span>
                  </a>
                </div>
              </div>
            ) : null}
          </div>

          {/* Viral Facebook / Image Share Card */}
          <div className="space-y-3">
            <div className="flex justify-between items-center px-1">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <Share2 className="w-4 h-4 text-brand-600" />
                <span>{lang === 'bn' ? 'ফেসবুকে শেয়ারযোগ্য চ্যালেঞ্জ কার্ড' : 'Shareable Facebook Budget Challenge Card'}</span>
              </h3>
              <span className="text-[11px] text-slate-500">100% Free • Click to Download</span>
            </div>

            <ViralCardGenerator
              cardType="budgetChallenge"
              title={familyMembers === 1 ? `১ জনের ${daysCount} দিনের ডায়েট ও বাজেট প্ল্যান` : `${familyMembers} সদস্যের ${daysCount} দিনের বাজেট চ্যালেঞ্জ`}
              subtitle={`টার্গেট ৳${budgetPlan.totalEstimatedCostBDT.toLocaleString()} • প্রতিদিন প্রতিজন মাত্র ৳${budgetPlan.costPerPersonPerDay}`}
              familySize={familyMembers}
              weeklyBudget={budgetPlan.totalEstimatedCostBDT}
              plannedDaysCount={daysCount}
              costPerPersonDay={budgetPlan.costPerPersonPerDay}
              highlightText={proteinFocus === 'weight_loss_diabetic' ? 'ডায়াবেটিস ও ওজন নিয়ন্ত্রণে সেরা পুষ্টিকর বাঙালি মেনু' : 'সাশ্রয়ী বাজেটেই পুষ্টিকর ও সুস্বাদু বাঙালি খাবার সম্ভব!'}
              shareCustomUrl={shareableUrl}
              sampleMeals={{
                breakfast: proteinFocus === 'weight_loss_diabetic' ? 'ডিম সেদ্ধ ও শশা-টমেটো সালাদ' : 'ডিম পরোটা ও চা / রুটি-ভাজি',
                lunch: 'তাজা মাছের ঝোল + শাকভাজি + ঘন ডাল',
                snack: 'দেশি পেয়ারা / টক দই ও মুড়ি',
                dinner: 'সোনালী মুরগি ভুনা + পাঁচমিশালি সবজি'
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BudgetPlannerPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center font-bold text-slate-500">Loading Budget Planner...</div>}>
      <BudgetPlannerContent />
    </Suspense>
  );
}
