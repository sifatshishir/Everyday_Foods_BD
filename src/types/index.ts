export type Language = 'en' | 'bn';

export type FoodCategory =
  | 'chicken'
  | 'fish'
  | 'eggs'
  | 'meat'
  | 'dal'
  | 'rice_grains'
  | 'vegetables'
  | 'fruits'
  | 'dairy'
  | 'nuts_seeds'
  | 'oils'
  | 'snacks';

export type BudgetLevel = 'low' | 'medium' | 'high' | 'premium';

export interface NutritionInfo {
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams?: number;
}

export interface RetailerOption {
  name: string;
  nameBn: string;
  type: 'supermarket' | 'online' | 'local_market' | 'butcher_fish';
  approxPriceRange: string;
  url?: string;
  notes?: string;
  notesBn?: string;
}

export interface FoodVariant {
  id: string;
  name: string;
  nameBn: string;
  budgetLevel: BudgetLevel;
  pricePerKgApprox: number;
  description: string;
  descriptionBn: string;
  bestFor: string[];
  bestForBn: string[];
  tasteRating: string;
  regularUse: 'excellent' | 'moderate' | 'occasional';
}

export interface FoodItem {
  id: string;
  name: string;
  nameBn: string;
  category: FoodCategory;
  image: string;
  shortSummary: string;
  shortSummaryBn: string;
  nutrition: NutritionInfo;
  servingSize: string;
  servingSizeBn: string;
  pricePerUnitApprox: number; // in BDT
  unit: string;
  unitBn: string;
  budgetLevel: BudgetLevel;
  seasonality: string; // e.g. "Year round" or "Winter"
  seasonalityBn: string;
  availability: string;
  availabilityBn: string;
  preparationMethods: string[];
  preparationMethodsBn: string[];
  regularUseNotes: string;
  regularUseNotesBn: string;
  healthContext: string;
  healthContextBn: string;
  alternatives: string[]; // food IDs
  variants?: FoodVariant[];
  retailers?: RetailerOption[];
  isPopular?: boolean;
}

export interface FamilyProfile {
  id: string;
  name: string;
  adultsCount: number;
  childrenCount: number;
  elderlyCount: number;
  isVegetarian: boolean;
  weeklyBudget: number; // in BDT
  dietaryRestrictions: string[];
  favouriteFoodIds: string[];
  avoidedFoodIds: string[];
  cookingStylePreference: 'quick' | 'traditional' | 'balanced' | 'budget';
}

export interface MealItem {
  id: string;
  title: string;
  titleBn: string;
  type: 'breakfast' | 'lunch' | 'snack' | 'dinner';
  image: string;
  foodIds: string[];
  estimatedCostBDT: number; // total for family
  nutrition: NutritionInfo;
  tags: string[];
  tagsBn: string[];
  whySelected: string;
  whySelectedBn: string;
  preparationTip: string;
  preparationTipBn: string;
  swapOptions?: string[]; // Meal IDs or Food IDs for swap
}

export interface DayPlan {
  dayName: string;
  dayNameBn: string;
  breakfast: MealItem;
  lunch: MealItem;
  snack: MealItem;
  dinner: MealItem;
  totalCostBDT: number;
}

export interface WeeklyPlan {
  id: string;
  familyProfile: FamilyProfile;
  days: DayPlan[];
  totalEstimatedCostBDT: number;
  createdAt: string;
}

export interface GroceryItem {
  id: string;
  foodId: string;
  name: string;
  nameBn: string;
  category: FoodCategory;
  quantity: string;
  quantityBn: string;
  estimatedCostBDT: number;
  checked: boolean;
  image?: string;
}

export interface FoodComparison {
  id: string;
  title: string;
  titleBn: string;
  foodIds: string[];
  summary: string;
  summaryBn: string;
  bestBudgetPickId: string;
  bestPremiumPickId: string;
  bestMiddleGroundId: string;
}

// ==========================================
// CANONICAL NUTRITION & FOOD DATABASE TYPES (FAO / INFOODS)
// ==========================================

export type PreparationState = 'raw' | 'cooked' | 'boiled' | 'fried' | 'dried' | 'processed';

export interface DetailedNutritionPer100g {
  energyKcal: number | null;
  waterG?: number | null;
  proteinG: number | null;
  fatG: number | null;
  carbohydrateG: number | null;
  fiberG?: number | null;
  ashG?: number | null;
  calciumMg?: number | null;
  ironMg?: number | null;
  magnesiumMg?: number | null;
  phosphorusMg?: number | null;
  potassiumMg?: number | null;
  sodiumMg?: number | null;
  zincMg?: number | null;
  copperMg?: number | null;
  vitaminAMcg?: number | null;
  retinolMcg?: number | null;
  betaCaroteneMcg?: number | null;
  vitaminDMcg?: number | null;
  vitaminEMg?: number | null;
  thiaminMg?: number | null;
  riboflavinMg?: number | null;
  niacinMg?: number | null;
  vitaminB6Mg?: number | null;
  folateMcg?: number | null;
  vitaminCMg?: number | null;
}

export interface CanonicalFood {
  id: string;
  faoCode?: string;
  name: string;
  localName: string;
  bengaliName: string;
  scientificName?: string | null;
  category: FoodCategory;
  subcategory?: string;
  foodGroup: string;
  preparationState: PreparationState;
  serving: {
    servingSizeGram: number;
    description: string;
    descriptionBn: string;
  };
  nutrition: DetailedNutritionPer100g;
  variants?: FoodVariant[];
  aliases: string[];
  seasonality: string;
  seasonalityBn: string;
  budgetLevel: BudgetLevel;
  source: string;
  sourceReference: string;
  image?: string;
}

// ==========================================
// PRICE OBSERVATIONS (DAM / MARKET BENCHMARKS)
// ==========================================

export type PriceConfidence = 'high' | 'medium' | 'estimated';
export type PriceFreshnessState = 'updated_today' | 'updated_recent' | 'last_known' | 'typical_range' | 'estimated';

export interface PriceObservation {
  foodId: string;
  canonicalId?: string;
  productName: string;
  productNameBn: string;
  variant?: string;
  priceMin: number;
  priceMax: number;
  priceAvg: number;
  currency: 'BDT';
  unit: string; // 'kg', 'dozen', 'piece', 'litre', 'bunch'
  normalizedPrice?: number; // e.g. price per 1 piece or 1 kg
  normalizedUnit?: string;
  location: string;
  division?: string;
  district?: string;
  upazila?: string;
  market?: string;
  source: 'Department of Agricultural Marketing (DAM)' | 'TCB' | 'Market Survey' | 'Supermarket' | 'Market Estimate' | 'WFP';
  sourceUrl?: string;
  fetchedAt: string; // ISO date 'YYYY-MM-DD'
  confidence: PriceConfidence;
}

export interface FoodPriceDisplay {
  priceMin: number;
  priceMax: number;
  priceAvg: number;
  unit: string;
  freshnessLabel: string;
  freshnessLabelBn: string;
  sourceName: string;
  dateStr: string;
  isEstimated: boolean;
}

// ==========================================
// VALUE & COMPARISON ENGINES
// ==========================================

export interface FoodValueScore {
  foodId: string;
  foodName: string;
  foodNameBn: string;
  proteinPerTaka: number; // grams of protein per 100 BDT
  caloriesPerTaka: number; // kcal per 100 BDT
  valueRating: 'exceptional' | 'great' | 'moderate' | 'premium';
  explanation: string;
  explanationBn: string;
}

export interface SeasonalityInfo {
  month: number; // 1-12
  seasonName: 'Summer (গ্রীষ্ম)' | 'Monsoon (বর্ষা)' | 'Autumn (শরৎ/হেমন্ত)' | 'Winter (শীত)' | 'Spring (বসন্ত)';
  peakFoods: string[];
  plentifulAffordableFoods: string[];
}

