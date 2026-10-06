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
