import { FamilyProfile, WeeklyPlan, MealItem, GroceryItem, DayPlan } from '@/types';
import { demoWeeklyPlan } from '@/data/samplePlans';

const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const dayNamesBn = ['সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার', 'রবিবার'];

export function generateWeeklyPlan(profile: FamilyProfile, daysCount: number = 7): WeeklyPlan {
  const totalPeopleEquivalent = profile.adultsCount + profile.childrenCount * 0.7 + profile.elderlyCount * 0.8;
  const scaleRatio = Math.max(0.35, totalPeopleEquivalent / 3.4);

  const generatedDays: DayPlan[] = [];
  let planTotalCost = 0;

  for (let i = 0; i < daysCount; i++) {
    const templateDay = demoWeeklyPlan.days[i % demoWeeklyPlan.days.length];
    const dayIndex = i + 1;
    const dayName = `${dayNames[i % 7]} (Day ${dayIndex})`;
    const dayNameBn = `${dayNamesBn[i % 7]} (দিন ${dayIndex})`;

    const scaleMeal = (meal: MealItem): MealItem => {
      const estimatedCostBDT = Math.max(25, Math.round(meal.estimatedCostBDT * scaleRatio));
      return {
        ...meal,
        id: `m-${i}-${meal.type}`,
        estimatedCostBDT,
      };
    };

    const breakfast = scaleMeal(templateDay.breakfast);
    const lunch = scaleMeal(templateDay.lunch);
    const snack = scaleMeal(templateDay.snack);
    const dinner = scaleMeal(templateDay.dinner);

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
    items: { name: string; nameBn: string; qty: string; qtyBn: string; cost: number }[];
  }[];
  moneySavingTips: { tip: string; tipBn: string }[];
}

export function calculateInteractiveBudget(
  familyMembers: number,
  daysCount: number,
  targetBudgetBDT: number,
  proteinFocus: ProteinDietType = 'balanced',
  marketType: 'kacha_bazar' | 'supershop' = 'kacha_bazar',
  oilPreference: 'mustard' | 'soybean' | 'rice_bran' = 'mustard',
  carbPreference: 'regular_rice' | 'brown_rice_roti' | 'roti_only' = 'regular_rice',
  mealFrequency: '3_meals' | '4_meals' | '2_meals' = '4_meals'
): InteractiveBudgetPlan {
  const marketMultiplier = marketType === 'supershop' ? 1.18 : 1.0;
  const daysRatio = daysCount / 7;
  const personRatio = Math.max(0.35, familyMembers / 4);
  const freqMultiplier = mealFrequency === '2_meals' ? 0.78 : mealFrequency === '3_meals' ? 0.9 : 1.0;

  // Base 7-day 4-person estimates in Kacha Bazar
  let proteinBase = 2200;
  let vegBase = 900;
  let staplesBase = 1200;
  let dairyFruitsBase = 700;

  if (proteinFocus === 'chicken_eggs') {
    proteinBase = 1600;
    vegBase = 950;
    dairyFruitsBase = 750;
  } else if (proteinFocus === 'fish_heavy') {
    proteinBase = 2700;
    vegBase = 900;
  } else if (proteinFocus === 'vegetarian') {
    proteinBase = 850; // Dal, Paneer, Chola
    vegBase = 1600;
    staplesBase = 1350;
    dairyFruitsBase = 900;
  } else if (proteinFocus === 'meat_heavy') {
    proteinBase = 3500;
    vegBase = 800;
    staplesBase = 1200;
  } else if (proteinFocus === 'weight_loss_diabetic') {
    proteinBase = 2400; // Lean fish, eggs, boiled chicken
    vegBase = 1700; // Extra greens & low GI vegetables
    staplesBase = 700; // Minimal carbs (red rice, oats, atta)
    dairyFruitsBase = 600; // Tok doi, guava, green papaya
  } else if (proteinFocus === 'high_protein_fitness') {
    proteinBase = 3400; // Extra eggs (4-6/day), chicken breast, tok doi
    vegBase = 1100;
    staplesBase = 900;
    dairyFruitsBase = 1000;
  } else if (proteinFocus === 'bachelor_quick') {
    proteinBase = 1500; // Eggs, broiler chicken, quick fish fry
    vegBase = 700; // Potatoes, onions, instant greens
    staplesBase = 800;
    dairyFruitsBase = 500; // Bananas, tea, biscuits
  }

  // Oil adjustments
  if (oilPreference === 'mustard') {
    staplesBase += 80;
  } else if (oilPreference === 'rice_bran') {
    staplesBase += 150;
  }

  // Carb adjustments
  if (carbPreference === 'brown_rice_roti' || carbPreference === 'roti_only') {
    staplesBase += 100;
  }

  const proteinCost = Math.round(proteinBase * daysRatio * personRatio * marketMultiplier * freqMultiplier);
  const vegCost = Math.round(vegBase * daysRatio * personRatio * marketMultiplier * freqMultiplier);
  const staplesCost = Math.round(staplesBase * daysRatio * personRatio * marketMultiplier * freqMultiplier);
  const dairyFruitsCost = Math.round(dairyFruitsBase * daysRatio * personRatio * marketMultiplier * freqMultiplier);

  const totalEstimatedCostBDT = Math.max(300, proteinCost + vegCost + staplesCost + dairyFruitsCost);
  const costPerPersonPerDay = Math.round(totalEstimatedCostBDT / (Math.max(1, familyMembers) * Math.max(1, daysCount)));
  const savingsOrSurplusBDT = targetBudgetBDT - totalEstimatedCostBDT;

  const categories = [
    {
      id: 'protein',
      name: proteinFocus === 'vegetarian' ? 'Lentils & Plant Protein' : 'Fish, Poultry & Eggs',
      nameBn: proteinFocus === 'vegetarian' ? 'ডাল, ছোলা ও নিরামিষ প্রোটিন' : 'মাছ, মাংস ও ডিম',
      costBDT: proteinCost,
      percentage: Math.round((proteinCost / totalEstimatedCostBDT) * 100),
      emoji: proteinFocus === 'vegetarian' ? '🍲' : proteinFocus === 'fish_heavy' ? '🐟' : '🍗',
      items: [
        {
          name: proteinFocus === 'vegetarian' ? 'Masoor & Chana Dal (মসুর ও ছোলার ডাল)' : 'Farm Eggs (ডিম)',
          nameBn: proteinFocus === 'vegetarian' ? 'মসুর ও ছোলার ডাল' : 'ফার্মের লাল ডিম',
          qty: `${Math.max(6, Math.round(24 * daysRatio * personRatio))} pcs / kg`,
          qtyBn: `${Math.max(6, Math.round(24 * daysRatio * personRatio))} টি / কেজি`,
          cost: Math.round(proteinCost * 0.35)
        },
        {
          name: proteinFocus === 'chicken_eggs' || proteinFocus === 'bachelor_quick' ? 'Broiler / Sonali Chicken' : proteinFocus === 'fish_heavy' ? 'Rui, Katla & Pabda Fish' : 'Rui / Sonali Chicken',
          nameBn: proteinFocus === 'chicken_eggs' || proteinFocus === 'bachelor_quick' ? 'সোনালী / ব্রয়লার মুরগি' : proteinFocus === 'fish_heavy' ? 'রুই, কাতলা ও পাবদা মাছ' : 'তাজা রুই ও মুরগি',
          qty: `${Math.max(0.5, 2.5 * daysRatio * personRatio).toFixed(1)} kg`,
          qtyBn: `${Math.max(0.5, 2.5 * daysRatio * personRatio).toFixed(1)} কেজি`,
          cost: Math.round(proteinCost * 0.65)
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
        { name: 'Potatoes, Onions, Garlic & Ginger', nameBn: 'আলু, পেঁয়াজ, রসুন ও আদা', qty: `${Math.max(1, 4 * daysRatio * personRatio).toFixed(1)} kg`, qtyBn: `${Math.max(1, 4 * daysRatio * personRatio).toFixed(1)} কেজি`, cost: Math.round(vegCost * 0.4) },
        { name: 'Seasonal Greens & Veg (Lau, Shak, Potol)', nameBn: 'তাজা শাক ও তরকারি (লাউ, শাক, পটল)', qty: `${Math.max(1, 5 * daysRatio * personRatio).toFixed(1)} kg`, qtyBn: `${Math.max(1, 5 * daysRatio * personRatio).toFixed(1)} কেজি`, cost: Math.round(vegCost * 0.6) }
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
        { name: carbPreference === 'roti_only' ? 'Whole Wheat Atta' : 'Miniket Rice & Lal Atta', nameBn: carbPreference === 'roti_only' ? 'লাল আটা' : 'মিনিকেট চাল ও আটা', qty: `${Math.max(1.5, 6 * daysRatio * personRatio).toFixed(1)} kg`, qtyBn: `${Math.max(1.5, 6 * daysRatio * personRatio).toFixed(1)} কেজি`, cost: Math.round(staplesCost * 0.5) },
        { name: oilPreference === 'mustard' ? 'Mustard Oil (সরিষার তেল)' : 'Soybean/Rice Bran Oil', nameBn: oilPreference === 'mustard' ? 'ঘানির সরিষার তেল' : 'সয়াবিন/রাইস ব্রান তেল', qty: `${Math.max(0.5, 1.5 * daysRatio * personRatio).toFixed(1)} L`, qtyBn: `${Math.max(0.5, 1.5 * daysRatio * personRatio).toFixed(1)} লিটার`, cost: Math.round(staplesCost * 0.5) }
      ]
    },
    {
      id: 'dairy_fruits',
      name: 'Fruits, Yogurt, Milk & Snacks',
      nameBn: 'মরশুমি ফল, টক দই, দুধ ও বিকালের নাস্তা',
      costBDT: dairyFruitsCost,
      percentage: Math.round((dairyFruitsCost / totalEstimatedCostBDT) * 100),
      emoji: '🍌',
      items: [
        { name: 'Local Guava, Papaya, Bananas', nameBn: 'দেশি পেয়ারা, পাকা পেঁপে ও কলা', qty: `${Math.max(1, 3 * daysRatio * personRatio).toFixed(1)} kg`, qtyBn: `${Math.max(1, 3 * daysRatio * personRatio).toFixed(1)} কেজি`, cost: Math.round(dairyFruitsCost * 0.55) },
        { name: 'Plain Tok Doi, Muri & Tea', nameBn: 'টক দই, মুড়ি ও চা পাতা', qty: '1 set', qtyBn: '১ সেট', cost: Math.round(dairyFruitsCost * 0.45) }
      ]
    }
  ];

  const moneySavingTips = [
    {
      tip: 'Shop at morning local Kacha Bazar rather than evening to get fresher vegetables at 15-20% lower prices.',
      tipBn: 'সকালের তাজা কাঁচাবাজার থেকে কেনাকাটা করলে সুপারশপের তুলনায় ১৫-২০% খরচ বাঁচে।'
    },
    {
      tip: 'Substitute imported fruits (Apple/Malta ৳350/kg) with local seasonal Guava, Amra & Papaya (৳60-80/kg) for superior Vitamin C.',
      tipBn: 'আমদানিকৃত আপেল-মাল্টার বদলে দেশি পেয়ারা, আমড়া বা পাকা পেঁপে খান—খরচ কমবে এবং ভিটামিন সি বেশি পাবেন।'
    },
    {
      tip: 'Cook mixed vegetables (Panchmishali Sobji) using leftover veggies before fresh grocery trips to eliminate kitchen food waste.',
      tipBn: 'ফ্রিজের অবশিষ্ট সবজি দিয়ে পাঁচমিশালি সবজি রান্না করলে অপচয় সম্পূর্ণ রোধ হয়।'
    }
  ];

  return {
    familyMembers,
    daysCount,
    targetBudgetBDT,
    proteinFocus,
    marketType,
    oilPreference,
    carbPreference,
    mealFrequency,
    totalEstimatedCostBDT,
    costPerPersonPerDay,
    savingsOrSurplusBDT,
    categories,
    moneySavingTips
  };
}

export function generateGroceryListFromPlan(plan: WeeklyPlan): GroceryItem[] {
  const daysCount = plan.days.length || 7;
  const daysRatio = daysCount / 7;
  const profile = plan.familyProfile;
  const personRatio = Math.max(0.35, profile.adultsCount + profile.childrenCount * 0.7) / 3.4;

  const defaultItems: GroceryItem[] = [
    {
      id: 'g-1',
      foodId: 'eggs',
      name: 'Farm Eggs',
      nameBn: 'ফার্মের লাল ডিম',
      category: 'eggs',
      quantity: `${Math.max(6, Math.round(24 * daysRatio * personRatio))} pcs`,
      quantityBn: `${Math.max(6, Math.round(24 * daysRatio * personRatio))} টি`,
      estimatedCostBDT: Math.round(290 * daysRatio * personRatio),
      checked: false
    },
    {
      id: 'g-2',
      foodId: 'chicken',
      name: 'Sonali / Broiler Chicken',
      nameBn: 'সোনালী / ব্রয়লার মুরগি',
      category: 'chicken',
      quantity: `${Math.max(0.5, 2.5 * daysRatio * personRatio).toFixed(1)} kg`,
      quantityBn: `${Math.max(0.5, 2.5 * daysRatio * personRatio).toFixed(1)} কেজি`,
      estimatedCostBDT: Math.round(680 * daysRatio * personRatio),
      checked: false
    },
    {
      id: 'g-3',
      foodId: 'rui_fish',
      name: 'Rui / Katla Fish',
      nameBn: 'রুই / কাতলা মাছ',
      category: 'fish',
      quantity: `${Math.max(0.5, 1.5 * daysRatio * personRatio).toFixed(1)} kg`,
      quantityBn: `${Math.max(0.5, 1.5 * daysRatio * personRatio).toFixed(1)} কেজি`,
      estimatedCostBDT: Math.round(510 * daysRatio * personRatio),
      checked: false
    },
    {
      id: 'g-4',
      foodId: 'masoor_dal',
      name: 'Masoor Dal',
      nameBn: 'মসুর ডাল',
      category: 'dal',
      quantity: `${Math.max(0.3, 1 * daysRatio * personRatio).toFixed(1)} kg`,
      quantityBn: `${Math.max(0.3, 1 * daysRatio * personRatio).toFixed(1)} কেজি`,
      estimatedCostBDT: Math.round(130 * daysRatio * personRatio),
      checked: false
    },
    {
      id: 'g-5',
      foodId: 'lau_gourd',
      name: 'Bottle Gourd (Lau)',
      nameBn: 'কচি লাউ',
      category: 'vegetables',
      quantity: `${Math.max(1, Math.round(2 * daysRatio * personRatio))} pcs`,
      quantityBn: `${Math.max(1, Math.round(2 * daysRatio * personRatio))} টি`,
      estimatedCostBDT: Math.round(120 * daysRatio * personRatio),
      checked: false
    },
    {
      id: 'g-6',
      foodId: 'laal_palong_shak',
      name: 'Leafy Greens (Shak)',
      nameBn: 'তাজা শাক (লাল/পালং/কলমি)',
      category: 'vegetables',
      quantity: `${Math.max(1, Math.round(4 * daysRatio * personRatio))} bundles`,
      quantityBn: `${Math.max(1, Math.round(4 * daysRatio * personRatio))} আঁটি`,
      estimatedCostBDT: Math.round(80 * daysRatio * personRatio),
      checked: false
    },
    {
      id: 'g-7',
      foodId: 'guava',
      name: 'Guava (Peyara) & Papaya',
      nameBn: 'দেশি পেয়ারা ও পাকা পেঁপে',
      category: 'fruits',
      quantity: `${Math.max(0.5, 1.5 * daysRatio * personRatio).toFixed(1)} kg`,
      quantityBn: `${Math.max(0.5, 1.5 * daysRatio * personRatio).toFixed(1)} কেজি`,
      estimatedCostBDT: Math.round(135 * daysRatio * personRatio),
      checked: false
    },
    {
      id: 'g-8',
      foodId: 'banana',
      name: 'Sabri Banana',
      nameBn: 'সবরি কলা',
      category: 'fruits',
      quantity: `${Math.max(6, Math.round(24 * daysRatio * personRatio))} pcs`,
      quantityBn: `${Math.max(6, Math.round(24 * daysRatio * personRatio))} টি`,
      estimatedCostBDT: Math.round(240 * daysRatio * personRatio),
      checked: false
    },
    {
      id: 'g-9',
      foodId: 'rice_roti',
      name: 'Parboiled Rice (সিদ্ধ চাল)',
      nameBn: 'সিদ্ধ মিনিকেট / নাজিরশাইল চাল',
      category: 'rice_grains',
      quantity: `${Math.max(1, 5 * daysRatio * personRatio).toFixed(1)} kg`,
      quantityBn: `${Math.max(1, 5 * daysRatio * personRatio).toFixed(1)} কেজি`,
      estimatedCostBDT: Math.round(330 * daysRatio * personRatio),
      checked: false
    },
    {
      id: 'g-10',
      foodId: 'rice_roti',
      name: 'Atta & Spices (আটা ও মসলা)',
      nameBn: 'লাল আটা ও রান্নার মসলা',
      category: 'rice_grains',
      quantity: `${Math.max(0.5, 3 * daysRatio * personRatio).toFixed(1)} kg`,
      quantityBn: `${Math.max(0.5, 3 * daysRatio * personRatio).toFixed(1)} কেজি`,
      estimatedCostBDT: Math.round(250 * daysRatio * personRatio),
      checked: false
    },
  ];

  return defaultItems;
}
