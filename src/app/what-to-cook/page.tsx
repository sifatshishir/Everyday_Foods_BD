'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { 
  UtensilsCrossed, 
  Sparkles, 
  Clock, 
  ChefHat, 
  Check, 
  Plus, 
  X, 
  Youtube, 
  Copy, 
  Flame, 
  HelpCircle, 
  Lightbulb,
  ArrowRight,
  RefreshCw,
  Search,
  BookOpen,
  Shuffle,
  CheckSquare,
  Square,
  Users,
  Play,
  Pause,
  RotateCcw,
  MessageCircle,
  Share2,
  Tag
} from 'lucide-react';

interface Recipe {
  id: string;
  name: string;
  nameBn: string;
  category: string;
  prepTimeMinutes: number;
  difficulty: string;
  estimatedCostBDT: number;
  matchedIngredients: string[];
  missingIngredients: string[];
  steps: string[];
  stepsBn: string[];
  chefTip: string;
  chefTipBn: string;
  youtubeUrl: string;
}

// Master list of ingredients with both Bangla and English for auto-suggestion
const AUTO_SUGGEST_ITEMS = [
  { bn: 'আলু (Potato)', en: 'Potato', search: 'potato alu aaloo আলু', category: 'veggies' },
  { bn: 'ডিম (Eggs)', en: 'Eggs', search: 'egg eggs dim deem ডিম', category: 'eggs_dal' },
  { bn: 'হাঁসের ডিম (Duck Eggs)', en: 'Duck Eggs', search: 'duck egg haser dim হাঁসের ডিম', category: 'eggs_dal' },
  { bn: 'মুরগির মাংস (Chicken)', en: 'Chicken', search: 'chicken murgi murga মাংস মুরগি', category: 'meat_fish' },
  { bn: 'গরুর মাংস (Beef)', en: 'Beef', search: 'beef gorur mangsho গরু মাংস', category: 'meat_fish' },
  { bn: 'খাসির মাংস (Mutton)', en: 'Mutton', search: 'mutton khashi goat meat খাসি', category: 'meat_fish' },
  { bn: 'রুই মাছ (Rui Fish)', en: 'Rui Fish', search: 'rui rohu fish mach মাছ রুই', category: 'meat_fish' },
  { bn: 'ইলিশ মাছ (Ilish / Hilsa)', en: 'Hilsa Fish', search: 'ilish hilsa fish ইলিশ মাছ', category: 'meat_fish' },
  { bn: 'কাতলা মাছ (Katla Fish)', en: 'Katla Fish', search: 'katla fish কাতলা মাছ', category: 'meat_fish' },
  { bn: 'পাঙ্গাস ও তেলাপিয়া (Pangas / Tilapia)', en: 'Pangas & Tilapia', search: 'pangas tilapia মাছ পাঙ্গাস তেলাপিয়া', category: 'meat_fish' },
  { bn: 'চিংড়ি মাছ (Prawn / Shrimp)', en: 'Prawns / Shrimp', search: 'chingri prawn shrimp চিংড়ি মাছ', category: 'meat_fish' },
  { bn: 'পাবদা মাছ (Pabda Fish)', en: 'Pabda Fish', search: 'pabda fish পাবদা মাছ', category: 'meat_fish' },
  { bn: 'ছোট মাছ ও কাঁচকি (Small Fish)', en: 'Small Fish / Kaski', search: 'small fish kaski mola ছোট মাছ কাঁচকি', category: 'meat_fish' },
  { bn: 'মসুর ডাল (Red Lentil)', en: 'Masoor Dal', search: 'masoor dal lentil red dal মসুর ডাল', category: 'eggs_dal' },
  { bn: 'মুগ ডাল (Moong Dal)', en: 'Moong Dal', search: 'moong dal yellow dal মুগ ডাল', category: 'eggs_dal' },
  { bn: 'ছোলা বুট (Chickpeas)', en: 'Chickpeas / Chola', search: 'chola chickpeas boot ছোলা বুট', category: 'eggs_dal' },
  { bn: 'পেঁয়াজ (Onion)', en: 'Onion', search: 'onion peyaj piyaz পেঁয়াজ', category: 'veggies' },
  { bn: 'রসুন (Garlic)', en: 'Garlic', search: 'garlic roshun roshon রসুন', category: 'spices' },
  { bn: 'আদা (Ginger)', en: 'Ginger', search: 'ginger ada আদা', category: 'spices' },
  { bn: 'কাঁচামরিচ (Green Chili)', en: 'Green Chili', search: 'green chili morich kacha মরিচ কাঁচামরিচ', category: 'spices' },
  { bn: 'টমেটো (Tomato)', en: 'Tomato', search: 'tomato টমেটো', category: 'veggies' },
  { bn: 'লাউ (Bottle Gourd)', en: 'Bottle Gourd (Lau)', search: 'lau bottle gourd kaddu লাউ', category: 'veggies' },
  { bn: 'বেগুন (Eggplant / Begun)', en: 'Eggplant (Begun)', search: 'begun eggplant brinjal বেগুন', category: 'veggies' },
  { bn: 'পটল (Pointed Gourd)', en: 'Pointed Gourd (Potol)', search: 'potol pointed gourd পটল', category: 'veggies' },
  { bn: 'ঢ্যাঁড়শ (Okra / Ladyfinger)', en: 'Okra (Dherosh)', search: 'dherosh okra ladyfinger ভেন্ডি ঢ্যাঁড়শ', category: 'veggies' },
  { bn: 'করলা ও উচ্ছে (Bitter Gourd)', en: 'Bitter Gourd (Korola)', search: 'korola bitter gourd uchhe করলা উচ্ছে', category: 'veggies' },
  { bn: 'মিষ্টি কুমড়া (Sweet Pumpkin)', en: 'Sweet Pumpkin', search: 'mishti kumra pumpkin মিষ্টি কুমড়া', category: 'veggies' },
  { bn: 'কাঁচা পেঁপে (Green Papaya)', en: 'Raw Papaya', search: 'kacha pepe raw papaya পেঁপে', category: 'veggies' },
  { bn: 'ফুলকপি (Cauliflower)', en: 'Cauliflower', search: 'phulkopi cauliflower ফুলকপি', category: 'veggies' },
  { bn: 'বাঁধাকপি (Cabbage)', en: 'Cabbage', search: 'badhakopi cabbage বাঁধাকপি', category: 'veggies' },
  { bn: 'লাল শাক ও পালং শাক (Shak)', en: 'Leafy Greens (Shak)', search: 'shak spinach palong laal শাক পালং লাল', category: 'veggies' },
  { bn: 'পুঁই শাক (Malabar Spinach)', en: 'Malabar Spinach', search: 'pui shak spinach পুঁই শাক', category: 'veggies' },
  { bn: 'ভাত / চাল (Rice)', en: 'Rice / Steamed Rice', search: 'rice bhat chal ভাত চাল', category: 'grains' },
  { bn: 'আটা ও ময়দা (Flour / Atta)', en: 'Whole Wheat Flour', search: 'atta flour maida ruti আটা ময়দা রুটি', category: 'grains' },
  { bn: 'মুড়ি ও চিঁড়া (Muri & Chira)', en: 'Puffed Rice / Chira', search: 'muri chira puffed rice মুড়ি চিঁড়া', category: 'grains' },
  { bn: 'তরল দুধ (Fresh Milk)', en: 'Fresh Milk', search: 'milk dudh milk দুধ', category: 'grains' },
  { bn: 'টক দই (Plain Yogurt / Curd)', en: 'Yogurt / Curd', search: 'tok doi curd yogurt দই টক দই', category: 'spices' },
  { bn: 'পাউরুটি (Bread)', en: 'Bread', search: 'bread pauruti পাউরুটি', category: 'grains' },
  { bn: 'ধনেপাতা (Coriander)', en: 'Coriander Leaves', search: 'dhonia pata coriander cilantro ধনেপাতা', category: 'spices' },
  { bn: 'কাঁচা আম ও পাকা আম (Mango)', en: 'Mango (Raw & Ripe)', search: 'mango aam aamshotto আম কাঁচা আম', category: 'veggies' },
  { bn: 'কাঁঠালের বিচি ও এঁচোড় (Jackfruit)', en: 'Jackfruit & Seeds', search: 'kathal echor bichi কাঁঠাল এঁচোড়', category: 'veggies' },
  { bn: 'কাঁচাকলা (Raw Plantain)', en: 'Raw Plantain', search: 'kacha kola plantain কাঁচাকলা', category: 'veggies' },
  { bn: 'পেয়ারা (Guava)', en: 'Guava', search: 'guava peyara পেয়ারা', category: 'veggies' },
  { bn: 'জলপাই (Olive)', en: 'Olive (Jolpai)', search: 'jolpai olive জলপাই আচার', category: 'veggies' },
  { bn: 'চিনা বাদাম (Peanuts)', en: 'Peanuts', search: 'badam peanuts বাদাম', category: 'grains' },
  { bn: 'সরিষার তেল (Mustard Oil)', en: 'Mustard Oil', search: 'shorshe mustard oil সরিষার তেল', category: 'spices' }
];

// Household scenario presets
const SCENARIOS = [
  { id: 'bachelor', label: '⚡ ব্যাচেলর ঝটপট', labelEn: '⚡ Bachelor Quick', items: ['আলু (Potato)', 'ডিম (Eggs)', 'পেঁয়াজ (Onion)'] },
  { id: 'rainy', label: '🌧️ বৃষ্টির দিন স্পেশাল', labelEn: '🌧️ Rainy Day Special', items: ['ভাত / চাল (Rice)', 'মসুর ডাল (Red Lentil)', 'ডিম (Eggs)', 'বেগুন (Eggplant / Begun)'] },
  { id: 'diabetic', label: '🥗 লো-অয়েল ও ডায়েট', labelEn: '🥗 Low Oil / Diabetic', items: ['লাউ (Bottle Gourd)', 'লাল শাক ও পালং শাক (Shak)', 'মসুর ডাল (Red Lentil)'] },
  { id: 'family_lunch', label: '🍲 পারিবারিক তৃপ্তিকর লাঞ্চ', labelEn: '🍲 Family Lunch', items: ['মুরগির মাংস (Chicken)', 'আলু (Potato)', 'পেঁয়াজ (Onion)', 'রসুন (Garlic)'] },
  { id: 'light_dinner', label: '🌙 রাতের হালকা খাবার', labelEn: '🌙 Light Dinner', items: ['আটা ও ময়দা (Flour / Atta)', 'ডিম (Eggs)', 'টমেটো (Tomato)'] }
];

const SURPRISE_COMBOS = [
  ['আলু (Potato)', 'ডিম (Eggs)', 'পেঁয়াজ (Onion)', 'কাঁচামরিচ (Green Chili)'],
  ['রুই মাছ (Rui Fish)', 'আলু (Potato)', 'টমেটো (Tomato)', 'ধনেপাতা (Coriander)'],
  ['মুরগির মাংস (Chicken)', 'আলু (Potato)', 'পেঁয়াজ (Onion)', 'রসুন (Garlic)'],
  ['লাউ (Bottle Gourd)', 'মসুর ডাল (Red Lentil)', 'কাঁচামরিচ (Green Chili)'],
  ['বেগুন (Eggplant / Begun)', 'রসুন (Garlic)', 'সরিষার তেল (Mustard Oil)', 'কাঁচামরিচ (Green Chili)'],
  ['ভাত / চাল (Rice)', 'ডিম (Eggs)', 'মসুর ডাল (Red Lentil)'],
  ['চিংড়ি মাছ (Prawn / Shrimp)', 'লাউ (Bottle Gourd)', 'কাঁচামরিচ (Green Chili)'],
  ['লাল শাক ও পালং শাক (Shak)', 'রসুন (Garlic)', 'কাঁচামরিচ (Green Chili)', 'সরিষার তেল (Mustard Oil)']
];

export default function WhatToCookPage() {
  const { lang } = useLanguage();

  // Selected ingredients state
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([
    'আলু (Potato)',
    'ডিম (Eggs)',
    'পেঁয়াজ (Onion)'
  ]);
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>('all');
  const [inputValue, setInputValue] = useState<string>('');
  const [suggestions, setSuggestions] = useState<typeof AUTO_SUGGEST_ITEMS>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'snack' | 'dinner'>('lunch');
  const [cookingStyle, setCookingStyle] = useState<'quick' | 'traditional' | 'healthy'>('quick');

  // Generator result state
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [recipes, setRecipes] = useState<Recipe[] | null>(null);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [sourceLinks, setSourceLinks] = useState<{ title: string; url: string }[]>([]);
  
  // Selected recipe for full modal view
  const [activeModalRecipe, setActiveModalRecipe] = useState<Recipe | null>(null);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [portionCount, setPortionCount] = useState<number>(4);
  const [copiedModal, setCopiedModal] = useState<boolean>(false);
  const [modalToast, setModalToast] = useState<string | null>(null);

  // Modal In-Kitchen Timer State
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      if (typeof window !== 'undefined' && 'Notification' in window) {
        alert('🔔 রান্নার টাইমার শেষ হয়েছে! (Cooking Timer Done!)');
      }
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds]);

  // Auto-suggestion filter on typing
  useEffect(() => {
    if (!inputValue.trim()) {
      setSuggestions([]);
      setIsDropdownOpen(false);
      return;
    }
    const q = inputValue.toLowerCase().trim();
    const matched = AUTO_SUGGEST_ITEMS.filter(
      item => item.search.includes(q) || item.bn.toLowerCase().includes(q) || item.en.toLowerCase().includes(q)
    );
    setSuggestions(matched);
    setIsDropdownOpen(matched.length > 0);
  }, [inputValue]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectSuggestion = (item: { bn: string; en: string }) => {
    const name = item.bn;
    if (!selectedIngredients.includes(name)) {
      setSelectedIngredients([...selectedIngredients, name]);
    }
    setInputValue('');
    setIsDropdownOpen(false);
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    if (!selectedIngredients.includes(inputValue.trim())) {
      setSelectedIngredients([...selectedIngredients, inputValue.trim()]);
    }
    setInputValue('');
    setIsDropdownOpen(false);
  };

  const handleRemoveIngredient = (item: string) => {
    setSelectedIngredients(selectedIngredients.filter((i) => i !== item));
  };

  const handleTogglePill = (item: string) => {
    if (selectedIngredients.includes(item)) {
      setSelectedIngredients(selectedIngredients.filter(i => i !== item));
    } else {
      setSelectedIngredients([...selectedIngredients, item]);
    }
  };

  // Scenario Loader
  const handleApplyScenario = (items: string[]) => {
    setSelectedIngredients(items);
  };

  // Gamified Meal Roulette
  const handleSurpriseSpin = () => {
    const randomIndex = Math.floor(Math.random() * SURPRISE_COMBOS.length);
    const chosen = SURPRISE_COMBOS[randomIndex];
    setSelectedIngredients(chosen);
  };

  const handleGenerateRecipes = async () => {
    if (selectedIngredients.length === 0) return;
    setIsGenerating(true);
    setRecipes(null);
    setAiSummary(null);
    setSourceLinks([]);

    try {
      const res = await fetch('/api/what-to-cook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ingredients: selectedIngredients,
          mealType,
          cookingStyle,
          lang
        })
      });

      if (res.ok) {
        const data = await res.json();
        setRecipes(data.recipes || []);
        if (data.aiSummary) setAiSummary(data.aiSummary);
        if (data.sourceLinks) setSourceLinks(data.sourceLinks);
      }
    } catch (err) {
      console.error('Failed to generate recipes', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleOpenModal = (recipe: Recipe) => {
    setActiveModalRecipe(recipe);
    setCompletedSteps([]);
    setPortionCount(4);
    setIsTimerRunning(false);
    setTimerSeconds(recipe.prepTimeMinutes * 60);
  };

  const handleToggleStep = (stepIdx: number) => {
    if (completedSteps.includes(stepIdx)) {
      setCompletedSteps(completedSteps.filter(s => s !== stepIdx));
    } else {
      setCompletedSteps([...completedSteps, stepIdx]);
    }
  };

  const handleCopyRecipeText = (recipe: Recipe) => {
    const text = `🍳 ${lang === 'bn' ? recipe.nameBn : recipe.name}\n` +
      `⏱️ রান্নার সময়: ${recipe.prepTimeMinutes} মিনিট | ৳ আনুমানিক খরচ: ~৳${Math.round(recipe.estimatedCostBDT * (portionCount / 4))}\n` +
      `👨‍👩‍👧‍👦 পরিবেশন: ${portionCount} জন\n\n` +
      `📝 ধাপে ধাপে প্রণালী:\n` +
      (lang === 'bn' ? recipe.stepsBn.join('\n') : recipe.steps.join('\n')) +
      `\n\n💡 শেফের সিক্রেট টিপস: ${lang === 'bn' ? recipe.chefTipBn : recipe.chefTip}\n\n` +
      `👉 Everyday Food BD (https://everydayfoodbd.vercel.app/what-to-cook)`;

    navigator.clipboard.writeText(text);
    setCopiedModal(true);
    setModalToast(lang === 'bn' ? 'সম্পূর্ণ রেসিপি কপি হয়েছে!' : 'Recipe copied!');
    setTimeout(() => {
      setCopiedModal(false);
      setModalToast(null);
    }, 2500);
  };

  const handleShareWhatsAppRecipe = (recipe: Recipe) => {
    const text = `🍳 *${lang === 'bn' ? recipe.nameBn : recipe.name}*\n` +
      `⏱️ সময়: ${recipe.prepTimeMinutes} mins | ৳ খরচ: ~৳${Math.round(recipe.estimatedCostBDT * (portionCount / 4))} (${portionCount} জন)\n\n` +
      `📝 *ধাপে ধাপে প্রণালী:*\n` +
      (lang === 'bn' ? recipe.stepsBn.join('\n\n') : recipe.steps.join('\n\n')) +
      `\n\n💡 *শেফের বিশেষ টিপস:* ${lang === 'bn' ? recipe.chefTipBn : recipe.chefTip}\n\n` +
      `👉 দেখুন: https://everydayfoodbd.vercel.app/what-to-cook`;

    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  // Filtered pantry items by tab
  const categoryTabs = [
    { id: 'all', label: 'সব উপকরণ', labelEn: 'All Popular', icon: '✨' },
    { id: 'meat_fish', label: 'মাছ ও মাংস', labelEn: 'Meat & Fish', icon: '🍗' },
    { id: 'eggs_dal', label: 'ডিম ও ডাল', labelEn: 'Eggs & Dal', icon: '🥚' },
    { id: 'veggies', label: 'শাকসবজি ও আলু', labelEn: 'Veggies & Shak', icon: '🥬' },
    { id: 'grains', label: 'চাল, আটা ও দুধ', labelEn: 'Staples & Grains', icon: '🌾' },
    { id: 'spices', label: 'মসলা ও তেল', labelEn: 'Spices & Oil', icon: '🧂' }
  ];

  const displayedPantryPills = activeCategoryTab === 'all'
    ? AUTO_SUGGEST_ITEMS.slice(0, 20)
    : AUTO_SUGGEST_ITEMS.filter(item => item.category === activeCategoryTab);

  return (
    <div className="space-y-8 px-4 sm:px-6 lg:px-8 pt-6 max-w-5xl mx-auto pb-20">
      {/* Lucrative Header Banner with Roulette CTA */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border-2 border-emerald-500/30 shadow-soft space-y-4 relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-10 -top-10 w-48 h-48 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-wrap items-center justify-between gap-3 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold border border-amber-400/30">
            <ChefHat className="w-3.5 h-3.5" />
            <span>Smart Kitchen Assistant / আজ কী রান্না করব?</span>
          </div>

          {/* Gamified Surprise Me Roulette Button */}
          <button
            onClick={handleSurpriseSpin}
            className="py-2 px-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 animate-spin duration-1000" />
            <span>{lang === 'bn' ? '🎲 কী রাঁধবেন দিশেহারা? সারপ্রাইজ স্পিন!' : '🎲 Surprise Meal Spin!'}</span>
          </button>
        </div>

        <div className="space-y-1 relative z-10">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            {lang === 'bn' ? 'ঘরে থাকা জিনিসে ঝটপট সুস্বাদু রান্না' : 'What Should I Cook Today? — Magic Pantry Chef'}
          </h1>
          <p className="text-sm text-emerald-100/90 max-w-2xl leading-relaxed">
            {lang === 'bn'
              ? 'ঘরে মাত্র ১-২টি উপাদান থাকলেও সিলেক্ট করুন (যেমন: শুধু আলু বা ডিম)। সাথে সাথে পেয়ে যাবেন খাঁটি বাঙালি রেসিপি, টিপস ও ভিডিও!'
              : 'Select whatever ingredients you have at home (even just potato or eggs). Get instant point-by-point recipes and tips!'}
          </p>
        </div>

        {/* Quick Scenario Preset Chips */}
        <div className="pt-2 border-t border-emerald-500/20 flex flex-wrap items-center gap-2 relative z-10">
          <span className="text-[11px] font-bold text-emerald-300">
            {lang === 'bn' ? 'পপুলার পরিস্থিতি:' : 'Quick Presets:'}
          </span>
          {SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              onClick={() => handleApplyScenario(sc.items)}
              className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold transition-all border border-white/10 cursor-pointer"
            >
              {lang === 'bn' ? sc.label : sc.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Main Ingredient Input & Drawer Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-soft space-y-6">
        {/* 1. Interactive Auto-Suggest Search Box */}
        <div className="space-y-2 relative" ref={dropdownRef}>
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Search className="w-4 h-4 text-brand-600" />
              {lang === 'bn' ? 'উপকরণ লিখুন বা খুঁজুন (বাংলা / English অটো সাজেশন):' : 'Type or Search Ingredients (Bilingual Auto-Suggest):'}
            </span>
            <span className="text-xs text-brand-600 font-extrabold bg-brand-50 dark:bg-brand-950 px-2 py-0.5 rounded-lg">
              {selectedIngredients.length} {lang === 'bn' ? 'টি উপাদান নির্বাচিত' : 'Selected'}
            </span>
          </label>

          <form onSubmit={handleAddCustom} className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onFocus={() => { if (suggestions.length > 0) setIsDropdownOpen(true); }}
                placeholder={lang === 'bn' ? 'উপকরণের নাম লিখুন (যেমন: potato, আলু, ডিম, chicken, মাছ, লাউ)...' : 'Type ingredient (e.g. potato, egg, chicken, fish, dal)...'}
                className="w-full px-4 py-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-sm font-semibold focus:outline-none focus:border-brand-600 transition-colors"
              />
              {inputValue && (
                <button
                  type="button"
                  onClick={() => setInputValue('')}
                  className="absolute right-3.5 top-4 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="submit"
              className="px-6 py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-sm rounded-2xl flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === 'bn' ? 'যোগ করুন' : 'Add'}</span>
            </button>
          </form>

          {/* Auto-Suggestion Dropdown Menu */}
          {isDropdownOpen && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-800 rounded-2xl border-2 border-brand-500 shadow-2xl z-50 max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700">
              {suggestions.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectSuggestion(s)}
                  className="w-full text-left px-4 py-3 hover:bg-brand-50 dark:hover:bg-slate-700 flex items-center justify-between transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-slate-900 dark:text-white group-hover:text-brand-600">
                      {s.bn}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">({s.en})</span>
                  </div>
                  <span className="text-xs text-brand-600 font-bold bg-brand-50 dark:bg-brand-950 px-2 py-0.5 rounded-lg">
                    + Add
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 2. Selected Tags Chip Cloud */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider block">
              {lang === 'bn' ? 'নির্বাচিত উপকরণসমূহ (ক্লিক করে বাদ দিন):' : 'Selected Pantry Items (Click to remove):'}
            </span>
            {selectedIngredients.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedIngredients([])}
                className="text-[11px] font-bold text-rose-500 hover:underline cursor-pointer"
              >
                {lang === 'bn' ? 'সব মুছুন' : 'Clear All'}
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2 p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 min-h-[52px] items-center">
            {selectedIngredients.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-extrabold text-xs shadow-xs animate-in zoom-in-95 duration-200"
              >
                <span>{item}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveIngredient(item)}
                  className="hover:text-amber-200 transition-colors cursor-pointer"
                  title="Remove"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
            {selectedIngredients.length === 0 && (
              <span className="text-xs text-slate-400 italic">
                {lang === 'bn' ? 'কোনো উপাদান সিলেক্ট করা নেই। নিচের ড্রয়ার বা সার্চ থেকে বেছে নিন...' : 'No ingredients selected. Pick from the categories below...'}
              </span>
            )}
          </div>
        </div>

        {/* 3. Categorized Pantry Drawer */}
        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-teal-600" />
              <span>{lang === 'bn' ? 'ক্যাটাগরি ড্রয়ার থেকে দ্রুত উপাদান যোগ করুন:' : 'Quick Add from Pantry Drawer:'}</span>
            </span>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {categoryTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategoryTab(tab.id)}
                className={`px-3 py-1.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all flex items-center gap-1.5 border cursor-pointer ${
                  activeCategoryTab === tab.id
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{lang === 'bn' ? tab.label : tab.labelEn}</span>
              </button>
            ))}
          </div>

          {/* Filtered Chips Grid */}
          <div className="flex flex-wrap gap-1.5 pt-1 max-h-48 overflow-y-auto pr-1">
            {displayedPantryPills.map((pill) => {
              const isSelected = selectedIngredients.includes(pill.bn);
              return (
                <button
                  key={pill.bn}
                  type="button"
                  onClick={() => handleTogglePill(pill.bn)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    isSelected
                      ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-teal-500'
                  }`}
                >
                  {isSelected ? '✓ ' : '+ '} {pill.bn}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Meal Type & Cooking Preference */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
              {lang === 'bn' ? 'বেলার ধরন (Meal Time)' : 'Meal Time'}
            </label>
            <div className="grid grid-cols-4 gap-1">
              {[
                { id: 'breakfast', label: 'সকাল', en: 'Breakfast' },
                { id: 'lunch', label: 'দুপুর', en: 'Lunch' },
                { id: 'snack', label: 'নাস্তা', en: 'Snack' },
                { id: 'dinner', label: 'রাত', en: 'Dinner' }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMealType(m.id as any)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    mealType === m.id
                      ? 'bg-brand-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {lang === 'bn' ? m.label : m.en}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
              {lang === 'bn' ? 'রান্নার ধরন (Cooking Style)' : 'Cooking Style'}
            </label>
            <div className="grid grid-cols-3 gap-1">
              {[
                { id: 'quick', label: 'ঝটপট (<২০ মি.)', en: 'Quick' },
                { id: 'traditional', label: 'ঐতিহ্যবাহী ভুনা', en: 'Traditional' },
                { id: 'healthy', label: 'কম তেল/ডায়েট', en: 'Healthy' }
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setCookingStyle(s.id as any)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    cookingStyle === s.id
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {lang === 'bn' ? s.label : s.en}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerateRecipes}
          disabled={isGenerating || selectedIngredients.length === 0}
          className="w-full py-4 bg-gradient-to-r from-brand-600 via-emerald-600 to-teal-600 hover:from-brand-700 hover:to-teal-700 text-white font-black text-base rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer transform active:scale-98"
        >
          {isGenerating ? (
            <span className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
              <span>{lang === 'bn' ? 'গুগল এআই দিয়ে চমৎকার রেসিপি তৈরি হচ্ছে...' : 'Crafting Delicious Recipes with AI...'}</span>
            </span>
          ) : (
            <>
              <Sparkles className="w-5 h-5 text-amber-300" />
              <span>{lang === 'bn' ? 'আজকের সেরা রেসিপিগুলো দেখুন (Generate Recipes)' : 'Generate What to Cook Today'}</span>
            </>
          )}
        </button>
      </div>

      {/* Generated Recipe Cards Grid */}
      {recipes && recipes.length > 0 && (
        <div className="space-y-6 animate-in fade-in duration-400">
          {/* Google AI Live Answer Banner */}
          {aiSummary && (
            <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-blue-50 dark:from-slate-900 dark:via-emerald-950/40 dark:to-slate-900 border-2 border-emerald-500/40 rounded-3xl p-5 shadow-soft space-y-3">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-black text-sm">
                <Sparkles className="w-4 h-4 text-brand-600 animate-pulse" />
                <span>{lang === 'bn' ? 'গুগল এআই সার্চ রেসিপি বিশ্লেষণ (Google AI Search Insight)' : 'Google AI Recipe Search Insight'}</span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                {aiSummary}
              </p>
              {sourceLinks && sourceLinks.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-emerald-200 dark:border-emerald-800/60 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-bold">{lang === 'bn' ? 'তথ্যসূত্র (Web Sources):' : 'Web Sources:'}</span>
                  {sourceLinks.map((src, i) => (
                    <a
                      key={i}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold bg-white dark:bg-slate-800 px-2.5 py-0.5 rounded-md border border-emerald-200 dark:border-slate-700"
                    >
                      {src.title} ↗
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="text-center space-y-1">
            <span className="px-3.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-extrabold text-xs">
              🎉 {recipes.length} {lang === 'bn' ? 'টি দারুণ রেসিপি প্রস্তুত!' : 'Delicious Recipes Ready!'}
            </span>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              {lang === 'bn' ? 'রেসিপি কার্ডে ক্লিক করে লাইভ কুকিং মোড দেখুন' : 'Click Any Recipe to Enter Step-by-Step Cooking Mode'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((r) => (
              <div
                key={r.id}
                onClick={() => handleOpenModal(r)}
                className="group bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 hover:border-emerald-500 shadow-soft hover:shadow-card-hover p-6 flex flex-col justify-between space-y-4 transition-all cursor-pointer transform hover:-translate-y-1"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 text-[11px] font-extrabold border border-emerald-200 dark:border-emerald-800 uppercase">
                      {r.category} • {r.difficulty}
                    </span>
                    <span className="text-base font-black text-emerald-600 dark:text-emerald-400">
                      ~৳{r.estimatedCostBDT}
                    </span>
                  </div>

                  <h3 className="font-black text-xl text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors leading-snug">
                    {lang === 'bn' ? r.nameBn : r.name}
                  </h3>

                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    <span>{lang === 'bn' ? 'রান্নার সময়:' : 'Prep Time:'} <strong>{r.prepTimeMinutes} {lang === 'bn' ? 'মিনিট' : 'mins'}</strong></span>
                  </div>

                  {/* Matched Ingredients Tags */}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {r.matchedIngredients.map((ing, i) => (
                      <span key={i} className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                        ✓ {ing}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="font-extrabold text-brand-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>{lang === 'bn' ? 'রান্না শুরু করুন' : 'Start Cooking'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-slate-400 text-[11px] font-semibold">
                    {r.steps.length} {lang === 'bn' ? 'টি ধাপ' : 'Steps'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* INTERACTIVE FULL RECIPE & COOKING MODE MODAL */}
      {activeModalRecipe && (
        <div
          onClick={() => setActiveModalRecipe(null)}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-700 max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6 relative animate-in zoom-in-95 duration-200"
          >
            {/* Modal Close Button */}
            <button
              onClick={() => setActiveModalRecipe(null)}
              className="absolute right-5 top-5 w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Modal Header */}
            <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-4 pr-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 text-xs font-extrabold uppercase">
                  {activeModalRecipe.category} • {activeModalRecipe.difficulty}
                </span>
                <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
                  {lang === 'bn' ? 'খরচ:' : 'Cost:'} ~৳{Math.round(activeModalRecipe.estimatedCostBDT * (portionCount / 4))}
                </span>
                <span className="px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-xs font-extrabold">
                  ⏱️ {activeModalRecipe.prepTimeMinutes} mins
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-snug">
                {lang === 'bn' ? activeModalRecipe.nameBn : activeModalRecipe.name}
              </h3>
            </div>

            {/* Interactive Cooking Controls Bar (Portion Scaler & Kitchen Timer) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200/80 dark:border-slate-700">
              {/* Portion Scaler */}
              <div className="space-y-1">
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-teal-600" />
                  <span>{lang === 'bn' ? 'পরিবেশন সংখ্যা (Servings):' : 'Portion Scaler:'}</span>
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 4, 6].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setPortionCount(num)}
                      className={`py-1 px-3 rounded-xl font-bold text-xs transition-all ${
                        portionCount === num
                          ? 'bg-teal-600 text-white shadow-xs'
                          : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {num} {lang === 'bn' ? 'জন' : 'p'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Kitchen Countdown Timer Widget */}
              <div className="space-y-1">
                <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    <span>{lang === 'bn' ? 'কিচেন টাইমার:' : 'Kitchen Timer:'}</span>
                  </span>
                  <span className="text-amber-600 font-mono font-black text-sm">
                    {Math.floor(timerSeconds / 60)}:{(timerSeconds % 60).toString().padStart(2, '0')}
                  </span>
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setIsTimerRunning(!isTimerRunning)}
                    className={`py-1 px-3 rounded-xl font-bold text-xs flex items-center gap-1 text-white transition-all ${
                      isTimerRunning ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    {isTimerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    <span>{isTimerRunning ? 'Pause' : 'Start Timer'}</span>
                  </button>
                  <button
                    onClick={() => { setIsTimerRunning(false); setTimerSeconds(activeModalRecipe.prepTimeMinutes * 60); }}
                    className="py-1 px-2.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-300"
                    title="Reset"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* Step by Step Instructions with Interactive Cooking Checkboxes */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <ChefHat className="w-4 h-4 text-brand-600" />
                  <span>{lang === 'bn' ? 'ধাপে ধাপে রান্নার প্রণালী (ক্লিক করে টিক দিন):' : 'Interactive Step-by-Step Cooking Steps:'}</span>
                </h4>
                <span className="text-[11px] text-slate-400 font-semibold">
                  {completedSteps.length} / {activeModalRecipe.steps.length} {lang === 'bn' ? 'সম্পন্ন' : 'Done'}
                </span>
              </div>

              <div className="space-y-2.5">
                {(lang === 'bn' ? activeModalRecipe.stepsBn : activeModalRecipe.steps).map((step, idx) => {
                  const isDone = completedSteps.includes(idx);
                  return (
                    <div
                      key={idx}
                      onClick={() => handleToggleStep(idx)}
                      className={`p-4 rounded-2xl border text-xs sm:text-sm leading-relaxed flex items-start gap-3 transition-all cursor-pointer ${
                        isDone
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-500/50 text-emerald-950 dark:text-emerald-200'
                          : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <button
                        type="button"
                        className="mt-0.5 text-brand-600 shrink-0"
                      >
                        {isDone ? (
                          <CheckSquare className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-400" />
                        )}
                      </button>
                      <span className={isDone ? 'line-through opacity-80' : ''}>{step}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Chef Pro Tip */}
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-300 dark:border-amber-800 space-y-1 shadow-xs">
              <span className="text-xs font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-600" />
                <span>{lang === 'bn' ? 'শেফের বিশেষ গোপন টিপস (Chef Secret):' : 'Chef Golden Secret Tip:'}</span>
              </span>
              <p className="text-xs text-amber-950 dark:text-amber-200 leading-relaxed font-medium">
                {lang === 'bn' ? activeModalRecipe.chefTipBn : activeModalRecipe.chefTip}
              </p>
            </div>

            {/* Modal Bottom Actions */}
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopyRecipeText(activeModalRecipe)}
                    className="py-2.5 px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedModal ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedModal ? 'Copied Recipe!' : 'Copy Recipe'}</span>
                  </button>

                  <button
                    onClick={() => handleShareWhatsAppRecipe(activeModalRecipe)}
                    className="py-2.5 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </button>
                </div>

                <a
                  href={activeModalRecipe.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <Youtube className="w-4 h-4" />
                  <span>{lang === 'bn' ? 'ভিডিও রেসিপি দেখুন' : 'Watch Video on YouTube'}</span>
                </a>
              </div>

              {modalToast && (
                <div className="p-2 rounded-xl bg-emerald-500 text-white text-xs font-bold text-center animate-pulse">
                  {modalToast}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
