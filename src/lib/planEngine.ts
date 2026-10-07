import { FamilyProfile, WeeklyPlan, MealItem, GroceryItem, DayPlan, NutritionInfo } from '@/types';
import { demoWeeklyPlan } from '@/data/samplePlans';
import { bangladeshiFoods } from '@/data/bangladeshiFoods';
import { PriceService, NutritionService } from '@/lib/foodServices';

const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const dayNamesBn = ['সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার', 'রবিবার'];

/**
 * Meal pool for dynamic planning
 */
const MEAL_LIBRARY: MealItem[] = [
  // Breakfasts
  {
    id: 'meal-bf-1',
    title: 'Roti + Egg Bhuna + Mixed Vegetables',
    titleBn: 'লাল আটার রুটি + ডিম ভূনা + পাঁচমিশালি সবজি ভাজি',
    type: 'breakfast',
    image: 'https://images.unsplash.com/photo-1516448620398-c5f44bf9f441?auto=format&fit=crop&w=600&q=80',
    foodIds: ['rice_roti', 'eggs', 'laal_palong_shak', 'potatoes'],
    estimatedCostBDT: 150,
    nutrition: { calories: 380, proteinGrams: 18, carbsGrams: 42, fatGrams: 14, fiberGrams: 5 },
    tags: ['High Protein', 'Family Classic'],
    tagsBn: ['উচ্চ প্রোটিন', 'পারিবারিক জনপ্রিয়'],
    whySelected: 'Balanced complex carbohydrates and high-biological value egg protein.',
    whySelectedBn: 'জটিল শর্করা ও ডিমের উৎকৃষ্ট প্রোটিনের দারুণ সমন্বয়।',
    preparationTip: 'Use minimal mustard oil for frying the eggs.',
    preparationTipBn: 'ডিম ভুনায় পরিমিত সরিষার তেল ব্যবহার করুন।'
  },
  {
    id: 'meal-bf-2',
    title: 'Chira + Milk + Banana + Honey',
    titleBn: 'চিঁড়া + দুধ + সবরি কলা',
    type: 'breakfast',
    image: 'https://images.unsplash.com/photo-1505253758473-96b7015fcd40?auto=format&fit=crop&w=600&q=80',
    foodIds: ['milk', 'banana'],
    estimatedCostBDT: 120,
    nutrition: { calories: 340, proteinGrams: 12, carbsGrams: 58, fatGrams: 6, fiberGrams: 4 },
    tags: ['Quick', 'Vegetarian'],
    tagsBn: ['ঝটপট', 'নিরামিষ'],
    whySelected: 'Gentle on digestion, calcium-rich, and ready in minutes without stove cooking.',
    whySelectedBn: 'হজমে সহজ, ক্যালসিয়াম সমৃদ্ধ এবং চুলায় রান্না ছাড়াই প্রস্তুত।',
    preparationTip: 'Wash flattened rice (chira) well and soak in milk for 10 minutes.',
    preparationTipBn: 'চিঁড়া ভালো করে ধুয়ে ১০ মিনিট দুধে ভিজিয়ে রাখুন।'
  },
  {
    id: 'meal-bf-3',
    title: 'Khichuri + Omelette + Begun Bhaja',
    titleBn: 'পাতলা খিচুড়ি + ডিম ভাজা + বেগুন ভাজা',
    type: 'breakfast',
    image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80',
    foodIds: ['rice_roti', 'masoor_dal', 'eggs'],
    estimatedCostBDT: 140,
    nutrition: { calories: 420, proteinGrams: 16, carbsGrams: 56, fatGrams: 14, fiberGrams: 5 },
    tags: ['Traditional', 'Comfort Food'],
    tagsBn: ['ঐতিহ্যবাহী', 'আরামদায়ক খাবার'],
    whySelected: 'Rice and lentil combination gives a complete amino-acid protein profile.',
    whySelectedBn: 'চাল ও ডালের মিশ্রণে তৈরি পরিপূর্ণ অ্যামিনো এসিড সমৃদ্ধ প্রোটিন।',
    preparationTip: 'Cook with green chili and turmeric for natural anti-inflammatory benefits.',
    preparationTipBn: 'কাঁচা মরিচ ও হলুদ দিয়ে রান্না করুন।'
  },

  // Lunches
  {
    id: 'meal-ln-1',
    title: 'Rice + Rui Fish Jhol + Masoor Dal + Shak',
    titleBn: 'ভাত + রুই মাছের পাতলা ঝোল + মসুর ডাল + লাল শাক',
    type: 'lunch',
    image: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=600&q=80',
    foodIds: ['rui_fish', 'masoor_dal', 'laal_palong_shak', 'rice_roti'],
    estimatedCostBDT: 320,
    nutrition: { calories: 540, proteinGrams: 32, carbsGrams: 68, fatGrams: 12, fiberGrams: 6 },
    tags: ['Heart Healthy', 'Omega-3'],
    tagsBn: ['হৃদযন্ত্রের জন্য ভালো', 'ওমেগা-৩'],
    whySelected: 'Freshwater Rohu provides lean protein and omega-3 fatty acids for heart and brain.',
    whySelectedBn: 'তাজা রুই মাছ হৃদযন্ত্র ও মেধার জন্য জরুরি ওমেগা-৩ ফ্যাটি এসিড যোগায়।',
    preparationTip: 'Add green chili and fresh coriander towards the end of curry.',
    preparationTipBn: 'নামানোর আগে কাঁচামরিচ ও ধনেপাতা ছিটিয়ে দিন।'
  },
  {
    id: 'meal-ln-2',
    title: 'Rice + Chicken Curry (Murgi Bhuna) + Lau Chingri + Dal',
    titleBn: 'ভাত + সোনালী মুরগি ভুনা + কচি লাউ + ঘন ডাল',
    type: 'lunch',
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80',
    foodIds: ['chicken', 'lau_gourd', 'masoor_dal', 'rice_roti'],
    estimatedCostBDT: 340,
    nutrition: { calories: 580, proteinGrams: 36, carbsGrams: 65, fatGrams: 16, fiberGrams: 5 },
    tags: ['High Protein', 'Family Favorite'],
    tagsBn: ['উচ্চ প্রোটিন', 'পারিবারিক প্রিয়'],
    whySelected: 'Lean poultry and hydrating bottle gourd make a balanced, satisfying midday meal.',
    whySelectedBn: 'সাশ্রয়ী মুরগির প্রোটিন ও পানির পরিমাণ সমৃদ্ধ লাউয়ের চমৎকার যুগলবন্দী।',
    preparationTip: 'Trim visible skin before cooking to keep saturated fats low.',
    preparationTipBn: 'চর্বি কমাতে মুরগির চামড়া ছাড়িয়ে রান্না করুন।'
  },
  {
    id: 'meal-ln-3',
    title: 'Rice + Tilapia/Pangas Jhal + Begun Bhorta + Dal',
    titleBn: 'ভাত + সাশ্রয়ী তেলাপিয়া ভুনা + বেগুন ভর্তা + পাতলা ডাল',
    type: 'lunch',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
    foodIds: ['tilapia', 'masoor_dal', 'rice_roti'],
    estimatedCostBDT: 240,
    nutrition: { calories: 510, proteinGrams: 28, carbsGrams: 64, fatGrams: 14, fiberGrams: 6 },
    tags: ['Budget Friendly', 'High Protein'],
    tagsBn: ['বাজেট বান্ধব', 'উচ্চ প্রোটিন'],
    whySelected: 'Best protein-per-taka option among fresh fishes, highly practical on tight budgets.',
    whySelectedBn: 'সাশ্রয়ী খরচে চমৎকার প্রোটিন প্রাপ্তি—বাজেট নিয়ন্ত্রণের জন্য সেরা।',
    preparationTip: 'Marinate with turmeric, mustard paste and garlic before cooking.',
    preparationTipBn: 'হলুদ ও রসুন বাটা দিয়ে ম্যারিনেট করে রান্না করুন।'
  },
  {
    id: 'meal-ln-4',
    title: 'Rice + Moong Dal + Potol Bhaja + Tok Doi',
    titleBn: 'ভাত + সোনালী মুগ ডাল + পটল ভাজি + টক দই',
    type: 'lunch',
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
    foodIds: ['moong_dal', 'tok_doi', 'rice_roti'],
    estimatedCostBDT: 190,
    nutrition: { calories: 460, proteinGrams: 20, carbsGrams: 70, fatGrams: 10, fiberGrams: 7 },
    tags: ['Vegetarian', 'Gut Friendly'],
    tagsBn: ['নিরামিষ', 'হজমে সহায়ক'],
    whySelected: '100% vegetarian lunch rich in gut-healthy probiotics from artisanal plain yogurt.',
    whySelectedBn: 'টক দইয়ের প্রোবায়োটিক পেটের স্বাস্থ্য ভালো রাখে এবং ডাল প্রোটিন যোগায়।',
    preparationTip: 'Roast moong dal dry before boiling to release maximum aroma.',
    preparationTipBn: 'মুগ ডাল সেদ্ধ করার আগে হালকা ভেজে নিন।'
  },

  // Snacks
  {
    id: 'meal-sn-1',
    title: 'Fresh Guava + Spiced Salt (Peara Makha)',
    titleBn: 'তাজা দেশি পেয়ারা মাখা',
    type: 'snack',
    image: 'https://images.unsplash.com/photo-1536511135899-738d2f7f7142?auto=format&fit=crop&w=600&q=80',
    foodIds: ['guava'],
    estimatedCostBDT: 60,
    nutrition: { calories: 120, proteinGrams: 3, carbsGrams: 24, fatGrams: 1, fiberGrams: 6 },
    tags: ['Vitamin C Champion', 'Low Calorie'],
    tagsBn: ['ভিটামিন সি ভরপুর', 'কম ক্যালোরি'],
    whySelected: 'Contains 4x more Vitamin C than imported oranges at 1/5th the price.',
    whySelectedBn: 'আমদানিকৃত কমলার চেয়ে ৪ গুণ বেশি ভিটামিন সি, দামেও অত্যন্ত সাশ্রয়ী।',
    preparationTip: 'Eat with raw peel intact for maximum dietary fiber and antioxidants.',
    preparationTipBn: 'খোসা সহ খেলে আঁশ ও অ্যান্টিঅক্সিডেন্ট পুরোটাই মেলে।'
  },
  {
    id: 'meal-sn-2',
    title: 'Muri Makha + Chola (Puffed Rice & Chickpea)',
    titleBn: 'মুড়ি মাখা + সেদ্ধ ছোলা + কাঁচা মরিচ',
    type: 'snack',
    image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80',
    foodIds: ['chana_dal'],
    estimatedCostBDT: 70,
    nutrition: { calories: 180, proteinGrams: 7, carbsGrams: 32, fatGrams: 3, fiberGrams: 4 },
    tags: ['Traditional', 'Zero Oil'],
    tagsBn: ['ঐতিহ্যবাহী', 'তেলবিহীন'],
    whySelected: 'Traditional light snack packed with protein from boiled chickpeas.',
    whySelectedBn: 'সেদ্ধ ছোলার প্রোটিন ও মুড়ির হালকা সন্তুষ্টি।',
    preparationTip: 'Toss with chopped cucumber, coriander, and lemon juice.',
    preparationTipBn: 'শসা, ধনেপাতা ও লেবুর রস মিশিয়ে নিন।'
  },

  // Dinners
  {
    id: 'meal-dn-1',
    title: 'Roti + Mixed Vegetable Sabji + Masoor Dal',
    titleBn: 'আটার রুটি + পাঁচমিশালি সবজি + ঘন মসুর ডাল',
    type: 'dinner',
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=80',
    foodIds: ['rice_roti', 'masoor_dal', 'potatoes', 'laal_palong_shak'],
    estimatedCostBDT: 180,
    nutrition: { calories: 420, proteinGrams: 18, carbsGrams: 66, fatGrams: 8, fiberGrams: 8 },
    tags: ['Light Dinner', 'Diabetic Friendly'],
    tagsBn: ['হালকা রাতের খাবার', 'ডায়াবেটিস বান্ধব'],
    whySelected: 'Light on the stomach before bedtime with plenty of gut-friendly fiber.',
    whySelectedBn: 'ঘুমানোর আগে সহজে হজম হয় এবং উচ্চ আঁশ রক্তে শর্করা নিয়ন্ত্রণে রাখে।',
    preparationTip: 'Cook vegetables with whole cumin seeds (jira) and green chili.',
    preparationTipBn: 'আস্ত জিরা ফোড়ন দিয়ে সবজি রান্না করুন।'
  },
  {
    id: 'meal-dn-2',
    title: 'Rice/Roti + Small Fish Chorchori + Shak Bhaji',
    titleBn: 'রুটি/ভাত + ছোট মাছের চচ্চড়ি + শাক ভাজি',
    type: 'dinner',
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=600&q=80',
    foodIds: ['laal_palong_shak', 'rice_roti'],
    estimatedCostBDT: 230,
    nutrition: { calories: 460, proteinGrams: 26, carbsGrams: 58, fatGrams: 12, fiberGrams: 5 },
    tags: ['Calcium Powerhouse', 'Traditional'],
    tagsBn: ['ক্যালসিয়ামের খনি', 'ঐতিহ্যবাহী'],
    whySelected: 'Eating small fish with bones provides optimal bioavailable calcium and Vitamin A.',
    whySelectedBn: 'কাঁটাসহ ছোট মাছ দাঁত ও হাড়ের জন্য প্রয়োজনীয় ক্যালসিয়ামের শ্রেষ্ঠ উৎস।',
    preparationTip: 'Cook on low flame with thinly sliced potatoes and onions.',
    preparationTipBn: 'মিহি আলু ও পেঁয়াজ কুচি দিয়ে অল্প আঁচে চচ্চড়ি করুন।'
  },
  {
    id: 'meal-dn-3',
    title: 'Rice + Dim Bhuna + Aloor Bhorta + Dal',
    titleBn: 'ভাত + ডিম ভুনা + আলু ভর্তা + পাতলা ডাল',
    type: 'dinner',
    image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=600&q=80',
    foodIds: ['eggs', 'potatoes', 'masoor_dal', 'rice_roti'],
    estimatedCostBDT: 170,
    nutrition: { calories: 450, proteinGrams: 22, carbsGrams: 62, fatGrams: 12, fiberGrams: 5 },
    tags: ['Quick Comfort', 'Affordable'],
    tagsBn: ['ঝটপট', 'সাশ্রয়ী'],
    whySelected: 'Bangladeshi household staple that satisfies every family member on a budget.',
    whySelectedBn: 'বাঙালি পরিবারের নির্ভরযোগ্য, সাশ্রয়ী ও তৃপ্তিদায়ক রাতের আহার।',
    preparationTip: 'Use mustard oil in aloor bhorta for authentic Bangladeshi aroma.',
    preparationTipBn: 'আলু ভর্তায় খাঁটি সরিষার তেল ও শুকনা মরিচ ব্যবহার করুন।'
  }
];

export function generateWeeklyPlan(profile: FamilyProfile, daysCount: number = 7): WeeklyPlan {
  const totalPeopleEquivalent = profile.adultsCount + profile.childrenCount * 0.7 + profile.elderlyCount * 0.8;
  const scaleRatio = Math.max(0.35, totalPeopleEquivalent / 3.4);

  const generatedDays: DayPlan[] = [];
  let planTotalCost = 0;

  // Filter meals based on profile preferences
  const filterMeals = (type: 'breakfast' | 'lunch' | 'snack' | 'dinner') => {
    let pool = MEAL_LIBRARY.filter(m => m.type === type);
    if (profile.isVegetarian) {
      pool = pool.filter(m => !m.foodIds.some(id => ['chicken', 'beef', 'mutton', 'rui_fish', 'tilapia', 'ilish'].includes(id)));
    }
    if (profile.avoidedFoodIds && profile.avoidedFoodIds.length > 0) {
      pool = pool.filter(m => !m.foodIds.some(id => profile.avoidedFoodIds.includes(id)));
    }
    return pool.length > 0 ? pool : MEAL_LIBRARY.filter(m => m.type === type);
  };

  const bfPool = filterMeals('breakfast');
  const lnPool = filterMeals('lunch');
  const snPool = filterMeals('snack');
  const dnPool = filterMeals('dinner');

  for (let i = 0; i < daysCount; i++) {
    const dayIndex = i + 1;
    const dayName = `${dayNames[i % 7]} (Day ${dayIndex})`;
    const dayNameBn = `${dayNamesBn[i % 7]} (দিন ${dayIndex})`;

    const scaleMeal = (meal: MealItem): MealItem => {
      // Recalculate cost based on current DAM price observations
      let calculatedCost = 0;
      if (meal.foodIds && meal.foodIds.length > 0) {
        meal.foodIds.forEach(id => {
          const obs = PriceService.getPrice(id);
          if (obs) {
            // Approx 100g per person portion
            calculatedCost += PriceService.calculateCost(id, 100 * totalPeopleEquivalent);
          }
        });
      }
      const finalCost = calculatedCost > 20 
        ? Math.round(calculatedCost) 
        : Math.max(25, Math.round(meal.estimatedCostBDT * scaleRatio));

      return {
        ...meal,
        id: `m-${i}-${meal.type}-${meal.id}`,
        estimatedCostBDT: finalCost,
      };
    };

    const breakfast = scaleMeal(bfPool[i % bfPool.length]);
    const lunch = scaleMeal(lnPool[i % lnPool.length]);
    const snack = scaleMeal(snPool[i % snPool.length]);
    const dinner = scaleMeal(dnPool[i % dnPool.length]);

    const dayCost = breakfast.estimatedCostBDT + lunch.estimatedCostBDT + snack.estimatedCostBDT + dinner.estimatedCostBDT;
    planTotalCost += dayCost;

    generatedDays.push({
      dayName,
      dayNameBn,
      breakfast,
      lunch,
      snack,
      dinner,
      totalCostBDT: dayCost,
    });
  }

  return {
    id: `plan-${Date.now()}`,
    familyProfile: profile,
    days: generatedDays,
    totalEstimatedCostBDT: planTotalCost,
    createdAt: new Date().toISOString(),
  };
}

export type ProteinDietType = 
  | 'balanced' 
  | 'chicken_eggs' 
  | 'fish_heavy' 
  | 'meat_heavy' 
  | 'vegetarian' 
  | 'weight_loss_diabetic' 
  | 'high_protein_fitness' 
  | 'bachelor_quick';

export interface InteractiveBudgetPlan {
  familyMembers: number;
  daysCount: number;
  targetBudgetBDT: number;
  proteinFocus: ProteinDietType;
  marketType: 'kacha_bazar' | 'supershop';
  oilPreference?: 'mustard' | 'soybean' | 'rice_bran';
  carbPreference?: 'regular_rice' | 'brown_rice_roti' | 'roti_only';
  mealFrequency?: '3_meals' | '4_meals' | '2_meals';
  divisionKey?: string;
  areaLabel?: { en: string; bn: string; noteBn: string };
  totalEstimatedCostBDT: number;
  costPerPersonPerDay: number;
  savingsOrSurplusBDT: number;
  categories: {
    id: string;
    name: string;
    nameBn: string;
    costBDT: number;
    percentage: number;
    emoji: string;
    items: { name: string; nameBn: string; qty: string; qtyBn: string; cost: number; unitPrice?: string }[];
  }[];
  moneySavingTips: { tip: string; tipBn: string }[];
  priceSourceNotice: { en: string; bn: string };
}

export const DIVISION_PRICE_MULTIPLIERS: Record<string, { multiplier: number; labelBn: string; labelEn: string; transportNoteBn: string }> = {
  dhaka: { multiplier: 1.05, labelBn: 'ঢাকা মেট্রো ও আশপাশ', labelEn: 'Dhaka Metropolitan & Suburbs', transportNoteBn: 'সর্বোচ্চ চাহিদা ও মেট্রো পরিবহন খরচ সমন্বিত' },
  chittagong: { multiplier: 1.03, labelBn: 'চট্টগ্রাম বিভাগ', labelEn: 'Chittagong Division', transportNoteBn: 'সামুদ্রিক মাছ সাশ্রয়ী, শাকসবজি সামান্য বেশি' },
  sylhet: { multiplier: 1.06, labelBn: 'সিলেট বিভাগ', labelEn: 'Sylhet Division', transportNoteBn: 'উঁচু জমি ও পরিবহন ব্যয়ের কারণে বাজারদর সামান্য বেশি' },
  rajshahi: { multiplier: 0.93, labelBn: 'রাজশাহী ও উত্তরবঙ্গ', labelEn: 'Rajshahi & North Bengal', transportNoteBn: 'চাল ও স্থানীয় শাকসবজি সরাসরি চাষের এলাকা হিসেবে ৫-৮% সাশ্রয়ী' },
  rangpur: { multiplier: 0.91, labelBn: 'রংপুর বিভাগ', labelEn: 'Rangpur Division', transportNoteBn: 'কৃষি উৎপাদন অঞ্চল হিসেবে শাকসবজি ও ডিম স্থানীয়ভাবে সাশ্রয়ী' },
  khulna: { multiplier: 0.95, labelBn: 'খুলনা বিভাগ', labelEn: 'Khulna Division', transportNoteBn: 'দক্ষিণাঞ্চলের মাছ ও চালের নিয়মিত জোগান' },
  barisal: { multiplier: 0.94, labelBn: 'বরিশাল বিভাগ', labelEn: 'Barisal Division', transportNoteBn: 'নদীমাতৃক অঞ্চল, দেশি তাজা মাছ ও চাল সহজলভ্য' },
  mymensingh: { multiplier: 0.94, labelBn: 'ময়মনসিংহ বিভাগ', labelEn: 'Mymensingh Division', transportNoteBn: 'কৃষি ও মৎস্য খামার অঞ্চল, আমিষের দাম সাশ্রয়ী' },
  national_avg: { multiplier: 1.0, labelBn: 'জাতীয় গড় বাজারদর', labelEn: 'National Average', transportNoteBn: 'কৃষি বিপণন অধিদপ্তরের (DAM) ৮ বিভাগের গড় দর' },
};

export function calculateInteractiveBudget(
  familyMembers: number,
  daysCount: number,
  targetBudgetBDT: number,
  proteinFocus: ProteinDietType = 'balanced',
  marketType: 'kacha_bazar' | 'supershop' = 'kacha_bazar',
  oilPreference: 'mustard' | 'soybean' | 'rice_bran' = 'mustard',
  carbPreference: 'regular_rice' | 'brown_rice_roti' | 'roti_only' = 'regular_rice',
  mealFrequency: '3_meals' | '4_meals' | '2_meals' = '4_meals',
  divisionKey: string = 'dhaka'
): InteractiveBudgetPlan {
  const divisionInfo = DIVISION_PRICE_MULTIPLIERS[divisionKey.toLowerCase()] || DIVISION_PRICE_MULTIPLIERS['dhaka'];
  const divMultiplier = divisionInfo.multiplier;
  const marketMultiplier = (marketType === 'supershop' ? 1.18 : 1.0) * divMultiplier;
  const daysRatio = daysCount / 7;
  const personRatio = Math.max(0.35, familyMembers / 4);
  const freqMultiplier = mealFrequency === '2_meals' ? 0.78 : mealFrequency === '3_meals' ? 0.9 : 1.0;

  // Retrieve authoritative current DAM benchmark prices
  const broilerPrice = PriceService.getPrice('chicken-broiler')?.priceAvg || 190;
  const sonaliPrice = PriceService.getPrice('chicken-sonali')?.priceAvg || 315;
  const eggPrice = PriceService.getPrice('egg-farm-red')?.priceAvg || 150; // per dozen
  const ruiPrice = PriceService.getPrice('fish-rui-medium')?.priceAvg || 360;
  const tilapiaPrice = PriceService.getPrice('fish-tilapia')?.priceAvg || 220;
  const dalPrice = PriceService.getPrice('dal-masoor-desi')?.priceAvg || 148;
  const potatoPrice = PriceService.getPrice('potato-regular')?.priceAvg || 60;
  const onionPrice = PriceService.getPrice('onion-local')?.priceAvg || 112;
  const riceFinePrice = PriceService.getPrice('rice-aman-fine')?.priceAvg || 76;
  const mustardOilPrice = PriceService.getPrice('oil-mustard-pure')?.priceAvg || 310;
  const soybeanOilPrice = PriceService.getPrice('oil-soybean-bottled')?.priceAvg || 168;

  // Real 7-day 4-person quantities
  let eggDozens = 2 * personRatio * daysRatio;
  let chickenKg = 2.0 * personRatio * daysRatio;
  let fishKg = 1.8 * personRatio * daysRatio;
  let dalKg = 1.0 * personRatio * daysRatio;
  let vegKg = 9.0 * personRatio * daysRatio;
  let riceKg = 6.0 * personRatio * daysRatio;
  let oilLitres = 1.5 * personRatio * daysRatio;
  let fruitsKg = 3.5 * personRatio * daysRatio;

  if (proteinFocus === 'chicken_eggs') {
    eggDozens *= 1.5;
    chickenKg *= 1.2;
    fishKg = 0;
  } else if (proteinFocus === 'fish_heavy') {
    fishKg *= 1.6;
    chickenKg = 0.5 * personRatio * daysRatio;
  } else if (proteinFocus === 'vegetarian') {
    eggDozens = 0;
    chickenKg = 0;
    fishKg = 0;
    dalKg *= 2.5;
    vegKg *= 1.4;
  } else if (proteinFocus === 'weight_loss_diabetic') {
    riceKg *= 0.4;
    vegKg *= 1.5;
    fishKg *= 1.2;
  } else if (proteinFocus === 'high_protein_fitness') {
    eggDozens *= 2.0;
    chickenKg *= 1.5;
    riceKg *= 0.7;
  } else if (proteinFocus === 'bachelor_quick') {
    eggDozens *= 1.2;
    fishKg = 0.5 * personRatio * daysRatio;
  }

  // Calculate costs using DAM prices
  const proteinCost = Math.round(
    (eggDozens * eggPrice + chickenKg * (proteinFocus === 'bachelor_quick' ? broilerPrice : sonaliPrice) + fishKg * ruiPrice + dalKg * dalPrice) * 
    marketMultiplier * freqMultiplier
  );

  const vegCost = Math.round(
    (vegKg * 0.4 * potatoPrice + vegKg * 0.2 * onionPrice + vegKg * 0.4 * 65) * 
    marketMultiplier * freqMultiplier
  );

  const staplesCost = Math.round(
    (riceKg * riceFinePrice + oilLitres * (oilPreference === 'mustard' ? mustardOilPrice : soybeanOilPrice) + 180 * daysRatio * personRatio) * 
    marketMultiplier * freqMultiplier
  );

  const dairyFruitsCost = Math.round(
    (fruitsKg * 85 + 200 * daysRatio * personRatio) * 
    marketMultiplier * freqMultiplier
  );

  const totalEstimatedCostBDT = Math.max(300, proteinCost + vegCost + staplesCost + dairyFruitsCost);
  const costPerPersonPerDay = Math.round(totalEstimatedCostBDT / (Math.max(1, familyMembers) * Math.max(1, daysCount)));
  const savingsOrSurplusBDT = targetBudgetBDT - totalEstimatedCostBDT;

  const categories = [
    {
      id: 'protein',
      name: proteinFocus === 'vegetarian' ? 'Lentils & Plant Protein' : 'Fish, Poultry & Eggs',
      nameBn: proteinFocus === 'vegetarian' ? 'ডাল, ছোলা ও নিরামিষ প্রোটিন' : 'মাছ, মুরগি ও ডিম',
      costBDT: proteinCost,
      percentage: Math.round((proteinCost / totalEstimatedCostBDT) * 100),
      emoji: proteinFocus === 'vegetarian' ? '🍲' : proteinFocus === 'fish_heavy' ? '🐟' : '🍗',
      items: [
        {
          name: proteinFocus === 'vegetarian' ? 'Masoor & Moong Dal' : 'Farm Brown Eggs (ডিম)',
          nameBn: proteinFocus === 'vegetarian' ? 'দেশি মসুর ও মুগ ডাল' : 'ফার্মের লাল ডিম',
          qty: `${Math.max(6, Math.round(eggDozens * 12))} pcs`,
          qtyBn: `${Math.max(6, Math.round(eggDozens * 12))} টি`,
          cost: Math.round(eggDozens * eggPrice * marketMultiplier),
          unitPrice: `৳${Math.round(eggPrice / 12)}/pc`
        },
        {
          name: proteinFocus === 'chicken_eggs' || proteinFocus === 'bachelor_quick' ? 'Broiler Chicken (ব্রয়লার)' : proteinFocus === 'fish_heavy' ? 'Rui & Katla Fish (রুই/কাতল)' : 'Sonali Chicken & Rui Fish',
          nameBn: proteinFocus === 'chicken_eggs' || proteinFocus === 'bachelor_quick' ? 'ব্রয়লার মুরগি' : proteinFocus === 'fish_heavy' ? 'রুই ও কাতলা মাছ' : 'সোনালী মুরগি ও রুই মাছ',
          qty: `${Math.max(0.5, chickenKg + fishKg).toFixed(1)} kg`,
          qtyBn: `${Math.max(0.5, chickenKg + fishKg).toFixed(1)} কেজি`,
          cost: Math.round((chickenKg * broilerPrice + fishKg * ruiPrice) * marketMultiplier),
          unitPrice: `৳${broilerPrice}-${ruiPrice}/kg`
        }
      ]
    },
    {
      id: 'vegetables',
      name: 'Fresh Vegetables & Leafy Greens',
      nameBn: 'তাজা শাকসবজি ও আলু-পেঁয়াজ',
      costBDT: vegCost,
      percentage: Math.round((vegCost / totalEstimatedCostBDT) * 100),
      emoji: '🥬',
      items: [
        { 
          name: 'Potatoes & Deshi Onions (আলু ও পেঁয়াজ)', 
          nameBn: 'গোল আলু ও দেশি পেঁয়াজ', 
          qty: `${Math.max(1, vegKg * 0.5).toFixed(1)} kg`, 
          qtyBn: `${Math.max(1, vegKg * 0.5).toFixed(1)} কেজি`, 
          cost: Math.round((vegKg * 0.3 * potatoPrice + vegKg * 0.2 * onionPrice) * marketMultiplier),
          unitPrice: `৳${potatoPrice}/kg আলু`
        },
        { 
          name: 'Seasonal Greens & Lau (শাক ও লাউ)', 
          nameBn: 'তাজা শাক, লাউ ও পটল', 
          qty: `${Math.max(1, vegKg * 0.5).toFixed(1)} kg`, 
          qtyBn: `${Math.max(1, vegKg * 0.5).toFixed(1)} কেজি`, 
          cost: Math.round(vegKg * 0.5 * 65 * marketMultiplier),
          unitPrice: '৳২৫/আঁটি'
        }
      ]
    },
    {
      id: 'staples',
      name: 'Rice, Atta, Oil & Spices',
      nameBn: 'চাল, আটা, তেল ও মসলা',
      costBDT: staplesCost,
      percentage: Math.round((staplesCost / totalEstimatedCostBDT) * 100),
      emoji: '🍚',
      items: [
        { 
          name: carbPreference === 'roti_only' ? 'Whole Wheat Atta' : 'Aman/Miniket Rice (চাল)', 
          nameBn: carbPreference === 'roti_only' ? 'লাল আটা' : 'মিনিকেট / নাজিরশাইল চাল', 
          qty: `${Math.max(1.5, riceKg).toFixed(1)} kg`, 
          qtyBn: `${Math.max(1.5, riceKg).toFixed(1)} কেজি`, 
          cost: Math.round(riceKg * riceFinePrice * marketMultiplier),
          unitPrice: `৳${riceFinePrice}/kg`
        },
        { 
          name: oilPreference === 'mustard' ? 'Pure Mustard Oil (সরিষার তেল)' : 'Bottled Soybean Oil', 
          nameBn: oilPreference === 'mustard' ? 'ঘানির সরিষার তেল' : 'বোতলজাত সয়াবিন তেল', 
          qty: `${Math.max(0.5, oilLitres).toFixed(1)} L`, 
          qtyBn: `${Math.max(0.5, oilLitres).toFixed(1)} লিটার`, 
          cost: Math.round(oilLitres * (oilPreference === 'mustard' ? mustardOilPrice : soybeanOilPrice) * marketMultiplier),
          unitPrice: `৳${oilPreference === 'mustard' ? mustardOilPrice : soybeanOilPrice}/L`
        }
      ]
    },
    {
      id: 'dairy_fruits',
      name: 'Seasonal Fruits & Healthy Snacks',
      nameBn: 'মরশুমি ফল, টক দই ও নাস্তা',
      costBDT: dairyFruitsCost,
      percentage: Math.round((dairyFruitsCost / totalEstimatedCostBDT) * 100),
      emoji: '🍌',
      items: [
        { 
          name: 'Guava, Papaya & Bananas', 
          nameBn: 'দেশি পেয়ারা, পাকা পেঁপে ও কলা', 
          qty: `${Math.max(1, fruitsKg).toFixed(1)} kg`, 
          qtyBn: `${Math.max(1, fruitsKg).toFixed(1)} কেজি`, 
          cost: Math.round(fruitsKg * 85 * marketMultiplier),
          unitPrice: '৳৮০/kg পেয়ারা'
        },
        { 
          name: 'Tok Doi & Muri (টক দই ও মুড়ি)', 
          nameBn: 'টক দই ও দেশি মুড়ি', 
          qty: '1 pack', 
          qtyBn: '১ প্যাকেট', 
          cost: Math.round(200 * daysRatio * personRatio * marketMultiplier),
          unitPrice: '৳৯০/kg দই'
        }
      ]
    }
  ];

  // Data-driven budget substitution suggestions if over budget
  const moneySavingTips = [];
  if (savingsOrSurplusBDT < 0) {
    const deficit = Math.abs(savingsOrSurplusBDT);
    moneySavingTips.push({
      tip: `Smart Substitution: Replacing Sonali Chicken with Broiler saves approx ৳${Math.round(chickenKg * (sonaliPrice - broilerPrice))} BDT over ${daysCount} days with identical protein!`,
      tipBn: `সাশ্রয়ী বিকল্প: সোনালী মুরগির বদলে ব্রয়লার নিলে সমপরিমাণ প্রোটিন পাবেন এবং ${daysCount} দিনে প্রায় ৳${Math.round(chickenKg * (sonaliPrice - broilerPrice))} টাকা বাঁচবে!`
    });
    moneySavingTips.push({
      tip: `Fish Value Swap: Choosing Tilapia/Pangas (৳200/kg) instead of large Rui (৳360/kg) cuts your fish bill by 40% while preserving lean omega-3s.`,
      tipBn: `মাছের সাশ্রয়ী নির্বাচন: বড় রুইয়ের বদলে তাজা তেলাপিয়া/পাঙ্গাশ নিলে পুষ্টি বজায় রেখেই মাছের খরচ ৪০% কমে যাবে।`
    });
  } else {
    moneySavingTips.push({
      tip: 'Shop at morning local Kacha Bazar rather than evening or supershops to save 15-20% on fresh greens and vegetables.',
      tipBn: 'সকালের তাজা কাঁচাবাজার থেকে কেনাকাটা করলে সুপারশপের তুলনায় ১৫-২০% খরচ বাঁচে।'
    });
    moneySavingTips.push({
      tip: 'Substitute imported fruits (Apple/Malta ৳350/kg) with local seasonal Guava & Papaya (৳80/kg) for 4x more Vitamin C.',
      tipBn: 'আমদানিকৃত আপেল-মাল্টার বদলে দেশি পেয়ারা বা পাকা পেঁপে খান—খরচ কমবে এবং ভিটামিন সি বেশি পাবেন।'
    });
  }

  moneySavingTips.push({
    tip: 'Cook mixed vegetables (Panchmishali Sobji) using leftover vegetables to achieve zero kitchen food waste.',
    tipBn: 'ফ্রিজের অবশিষ্ট সবজি দিয়ে পাঁচমিশালি সবজি রান্না করলে অপচয় সম্পূর্ণ রোধ হয়।'
  });

  return {
    familyMembers,
    daysCount,
    targetBudgetBDT,
    proteinFocus,
    marketType,
    oilPreference,
    carbPreference,
    mealFrequency,
    divisionKey,
    areaLabel: {
      en: divisionInfo.labelEn,
      bn: divisionInfo.labelBn,
      noteBn: divisionInfo.transportNoteBn,
    },
    totalEstimatedCostBDT,
    costPerPersonPerDay,
    savingsOrSurplusBDT,
    categories,
    moneySavingTips,
    priceSourceNotice: {
      en: `Prices verified against Bangladesh Department of Agricultural Marketing (DAM) retail benchmarks for ${divisionInfo.labelEn} (October 2026).`,
      bn: `মূল্যতালিকা বাংলাদেশ কৃষি বিপণন অধিদপ্তর (DAM) ও ${divisionInfo.labelBn}-এর স্থানীয় খুচরা দর অনুযায়ী সমন্বিত (অক্টোবর ২০২৬)।`
    }
  };
}

export function generateGroceryListFromPlan(plan: WeeklyPlan): GroceryItem[] {
  const daysCount = plan.days.length || 7;
  const daysRatio = daysCount / 7;
  const profile = plan.familyProfile;
  const personRatio = Math.max(0.35, profile.adultsCount + profile.childrenCount * 0.7) / 3.4;

  // Aggregate actual ingredients from plan's selected meals
  const foodFrequency: Record<string, number> = {};
  plan.days.forEach(day => {
    [day.breakfast, day.lunch, day.snack, day.dinner].forEach(meal => {
      if (meal && meal.foodIds) {
        meal.foodIds.forEach(id => {
          foodFrequency[id] = (foodFrequency[id] || 0) + 1;
        });
      }
    });
  });

  const groceryItems: GroceryItem[] = [];
  let gIndex = 1;

  for (const [foodId, freq] of Object.entries(foodFrequency)) {
    const food = bangladeshiFoods.find(f => f.id === foodId);
    const obs = PriceService.getPrice(foodId);
    
    if (food) {
      // Calculate practical purchasing units
      let qtyStr = '';
      let qtyStrBn = '';
      let cost = 0;

      if (food.unit === 'dozen' || foodId.includes('egg')) {
        const count = Math.max(6, Math.round(freq * 4 * personRatio));
        qtyStr = `${count} pcs`;
        qtyStrBn = `${count} টি`;
        const dozenPrice = obs?.priceAvg || 150;
        cost = Math.round((count / 12) * dozenPrice);
      } else if (food.unit === 'kg') {
        const kg = Math.max(0.5, Number((freq * 0.4 * personRatio).toFixed(1)));
        qtyStr = `${kg} kg`;
        qtyStrBn = `${kg} কেজি`;
        const kgPrice = obs?.priceAvg || food.pricePerUnitApprox;
        cost = Math.round(kg * kgPrice);
      } else if (food.unit === 'bunch' || food.unit === 'bundle') {
        const bunches = Math.max(1, Math.round(freq * personRatio));
        qtyStr = `${bunches} bunches`;
        qtyStrBn = `${bunches} আঁটি`;
        cost = Math.round(bunches * 25);
      } else {
        const pieces = Math.max(1, Math.round(freq * personRatio));
        qtyStr = `${pieces} pcs`;
        qtyStrBn = `${pieces} টি`;
        cost = Math.round(pieces * (obs?.priceAvg || food.pricePerUnitApprox));
      }

      groceryItems.push({
        id: `g-${gIndex++}`,
        foodId: food.id,
        name: food.name,
        nameBn: food.nameBn,
        category: food.category,
        quantity: qtyStr,
        quantityBn: qtyStrBn,
        estimatedCostBDT: cost,
        checked: false,
        image: food.image
      });
    }
  }

  // If no items generated, fall back to balanced baseline
  if (groceryItems.length === 0) {
    const fallbackList = [
      { id: 'g-1', foodId: 'eggs', name: 'Farm Eggs', nameBn: 'ফার্মের লাল ডিম', category: 'eggs' as const, quantity: `${Math.max(6, Math.round(24 * daysRatio * personRatio))} pcs`, quantityBn: `${Math.max(6, Math.round(24 * daysRatio * personRatio))} টি`, estimatedCostBDT: Math.round(300 * daysRatio * personRatio), checked: false },
      { id: 'g-2', foodId: 'chicken', name: 'Broiler / Sonali Chicken', nameBn: 'সোনালী / ব্রয়লার মুরগি', category: 'chicken' as const, quantity: `${Math.max(0.5, 2.5 * daysRatio * personRatio).toFixed(1)} kg`, quantityBn: `${Math.max(0.5, 2.5 * daysRatio * personRatio).toFixed(1)} কেজি`, estimatedCostBDT: Math.round(680 * daysRatio * personRatio), checked: false },
      { id: 'g-3', foodId: 'rui_fish', name: 'Rui / Katla Fish', nameBn: 'রুই / কাতলা মাছ', category: 'fish' as const, quantity: `${Math.max(0.5, 1.5 * daysRatio * personRatio).toFixed(1)} kg`, quantityBn: `${Math.max(0.5, 1.5 * daysRatio * personRatio).toFixed(1)} কেজি`, estimatedCostBDT: Math.round(540 * daysRatio * personRatio), checked: false },
      { id: 'g-4', foodId: 'masoor_dal', name: 'Masoor Dal', nameBn: 'দেশি মসুর ডাল', category: 'dal' as const, quantity: `${Math.max(0.3, 1 * daysRatio * personRatio).toFixed(1)} kg`, quantityBn: `${Math.max(0.3, 1 * daysRatio * personRatio).toFixed(1)} কেজি`, estimatedCostBDT: Math.round(148 * daysRatio * personRatio), checked: false },
      { id: 'g-5', foodId: 'lau_gourd', name: 'Bottle Gourd (Lau)', nameBn: 'কচি লাউ', category: 'vegetables' as const, quantity: `${Math.max(1, Math.round(2 * daysRatio * personRatio))} pcs`, quantityBn: `${Math.max(1, Math.round(2 * daysRatio * personRatio))} টি`, estimatedCostBDT: Math.round(140 * daysRatio * personRatio), checked: false },
    ];
    return fallbackList;
  }

  return groceryItems;
}
