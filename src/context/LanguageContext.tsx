'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language } from '@/types';

interface Dictionary {
  [key: string]: {
    en: string;
    bn: string;
  };
}

export const translations: Dictionary = {
  appName: { en: 'Everyday Food BD', bn: 'এভরিডে ফুড বিডি' },
  tagline: { en: 'Know your food. Plan your meals. Shop smarter.', bn: 'খাদ্য জানুন। খাবার পরিকল্পনা করুন। বুদ্ধিমত্তায় বাজার করুন।' },
  landingHeroTitle: { en: 'Eat Better. Shop Smarter.', bn: 'ভালো খান, বুদ্ধিমত্তার সাথে বাজার করুন।' },
  landingHeroSubtitle: {
    en: 'Practical food guidance for everyday Bangladeshi life — what to eat, what to buy, where to find it, and how to plan your family\'s food without wasting money.',
    bn: 'বাংলাদেশের দৈনন্দিন জীবনের জন্য ব্যবহারিক খাদ্য নির্দেশিকা — কী খাবেন, কী কিনবেন, কোথায় পাবেন এবং অপচয় না করে পরিবারের খাবারের পরিকল্পনা কীভাবে করবেন।'
  },
  planMyWeek: { en: 'Plan My Week', bn: 'সাপ্তাহিক প্ল্যান তৈরি করুন' },
  exploreFoods: { en: 'Explore Foods', bn: 'খাবার এক্সপ্লোর করুন' },
  freeNoLogin: { en: '100% Free • No Signup Required', bn: '১০০% ফ্রি • কোন সাইন আপ লাগবে না' },
  
  // Landing cards
  whatCanIDo: { en: 'What can you do?', bn: 'আপনি কী কী করতে পারেন?' },
  cardPlanMealsTitle: { en: 'Plan My Meals', bn: 'খাবারের রুটিন' },
  cardPlanMealsDesc: { en: 'Build a practical weekly food plan for your Bangladeshi household.', bn: 'আপনার পরিবারের জন্য সহজ ও পুষ্টিকর সাপ্তাহিক খাবারের রুটিন তৈরি করুন।' },
  cardGroceryTitle: { en: 'Plan My Grocery', bn: 'বাজারের তালিকা' },
  cardGroceryDesc: { en: 'Know exactly what to buy before stepping out to the local market.', bn: 'বাজারে যাওয়ার আগেই জানুন কী কিনবেন এবং কত খরচ হবে।' },
  cardUnderstandTitle: { en: 'Understand My Food', bn: 'খাবার চিনে নিন' },
  cardUnderstandDesc: { en: 'Compare Deshi vs Broiler chicken, Rui vs Tilapia, and more.', bn: 'দেশি বনাম ব্রয়লার মুরগি, রুই বনাম তেলাপিয়া ইত্যাদির তুলনা দেখুন।' },
  cardBudgetTitle: { en: 'Stay Within Budget', bn: 'বাজেট নিয়ন্ত্রণে রাখুন' },
  cardBudgetDesc: { en: 'Build a healthy family plan fitting your exact monthly budget.', bn: 'আপনার নির্দিষ্ট বাজেটের মধ্যে পুষ্টিকর খাবারের পরিকল্পনা করুন।' },

  // Mini Demo / Interactive challenge
  miniDemoTitle: { en: 'What Would Your Week Look Like?', bn: 'আপনার সপ্তাহটি কেমন হবে?' },
  miniDemoSubtitle: { en: 'Try our instant family budget calculator demo', bn: 'আমাদের ইনস্ট্যান্ট ফ্যামিলি বাজেট ক্যালকুলেটর ট্রাই করুন' },
  familyMembers: { en: 'Family Members', bn: 'পরিবারের সদস্য সংখ্যা' },
  weeklyBudget: { en: 'Weekly Budget', bn: 'সাপ্তাহিক বাজেট' },
  planDays: { en: 'Days to Plan', bn: 'কত দিনের পরিকল্পনা' },
  buildMyWeek: { en: 'Build My Week', bn: 'সপ্তাহটি সাজান' },
  
  // Nav
  home: { en: 'Home', bn: 'হোম' },
  myWeek: { en: 'My Week', bn: 'সাপ্তাহিক প্ল্যান' },
  foodGuide: { en: 'Food Guide', bn: 'ফুড গাইড' },
  compareFoods: { en: 'Compare Foods', bn: 'খাবারের তুলনা' },
  groceryList: { en: 'Grocery List', bn: 'বাজারের তালিকা' },
  budgetPlanner: { en: 'Budget Planner', bn: 'বাজেট প্ল্যানার' },
  aiAssistant: { en: 'AI Assistant', bn: 'এআই সহকারী' },
  favorites: { en: 'Favorites', bn: 'পছন্দের তালিকা' },
  settings: { en: 'Settings', bn: 'সেটিংস' },
  helpChoose: { en: 'Help Me Choose', bn: 'কী কিনব?' },
  whatToCook: { en: 'What to Cook Today?', bn: 'আজ কী রান্না করব?' },
  share: { en: 'Share', bn: 'শেয়ার করুন' },
  
  // Disclaimer
  disclaimer: {
    en: 'Recommendations are for general wellness and educational purposes. If you have a medical condition, pregnancy, or specific requirements, consult a professional.',
    bn: 'পরামর্শগুলো সাধারণ স্বাস্থ্য ও শিক্ষার উদ্দেশ্যে। আপনার স্বাস্থ্যগত বিশেষ সমস্যা বা অ্যালার্জি থাকলে বিশেষজ্ঞ চিকিৎসকের পরামর্শ নিন।'
  },
  
  // Viral share text
  sharePlanTitle: { en: 'Share Your Family Plan', bn: 'পরিবারের সাথে প্ল্যান শেয়ার করুন' },
  sharePlanPrompt: { en: 'Send this to the person who does the grocery shopping!', bn: 'যিনি বাজারের দায়িত্বে আছেন তাঁকে এখনই পাঠিয়ে দিন!' },
  shareFB: { en: 'Share on Facebook', bn: 'ফেসবুকে শেয়ার করুন' },
  shareWA: { en: 'Send on WhatsApp', bn: 'হোয়াটসঅ্যাপে পাঠান' },
  copyLink: { en: 'Copy Link', bn: 'লিংক কপি করুন' },
  downloadCard: { en: 'Download Card', bn: 'কার্ড ডাউনলোড করুন' },
  challengeCardTitle: { en: 'Can You Feed 4 People for ৳5,000?', bn: '৳৫,০০০ টাকায় ৪ জনের পুরো সপ্তাহের সুষম খাবার সম্ভব?' },
  
  // Home dashboard
  goodMorning: { en: 'Good day 👋', bn: 'শুভ দিন 👋' },
  whatShouldEatToday: { en: 'What should we eat today?', bn: 'আজ কী রান্না করবেন?' },
  breakfast: { en: 'Breakfast', bn: 'সকালের নাস্তা' },
  lunch: { en: 'Lunch', bn: 'দুপুরের খাবার' },
  snack: { en: 'Evening Snack', bn: 'বিকেলের নাস্তা' },
  dinner: { en: 'Dinner', bn: 'রাতের খাবার' },
  swapMeal: { en: 'Swap Meal', bn: 'বদলে নিন' },
  details: { en: 'Details', bn: 'বিস্তারিত' },
  
  // Budget optimizer
  optimizeBudget: { en: 'Optimize My Budget', bn: 'বাজেট অপটিমাইজ করুন' },
  saveAmount: { en: 'Save ৳', bn: 'সাশ্রয় ৳' },
  estimatedTotal: { en: 'Estimated Total', bn: 'আনুমানিক মোট খরচ' },
  remaining: { en: 'Remaining', bn: 'অবশিষ্ট' },
};

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>('bn'); // default to Bangla for BD audience!

  useEffect(() => {
    const saved = localStorage.getItem('ef_lang') as Language;
    if (saved && (saved === 'en' || saved === 'bn')) {
      setLangState(saved);
    }
  }, []);

  // Keep <html lang> in sync so screen readers and browsers know which language is shown.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    try { localStorage.setItem('ef_lang', newLang); } catch { /* private mode */ }
  };

  const t = (key: string): string => {
    if (translations[key]) {
      return translations[key][lang] || translations[key]['en'];
    }
    return key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      <div className={lang === 'bn' ? 'font-bangla' : 'font-sans'}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
