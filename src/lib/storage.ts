import { FamilyProfile, WeeklyPlan, GroceryItem } from '@/types';
import { demoWeeklyPlan } from '@/data/samplePlans';

const PROFILE_KEY = 'ef_family_profile';
const PLAN_KEY = 'ef_weekly_plan';
const GROCERY_KEY = 'ef_grocery_items';
const FAVORITES_KEY = 'ef_favorites';

export const getSavedFamilyProfile = (): FamilyProfile => {
  if (typeof window === 'undefined') return demoWeeklyPlan.familyProfile;
  try {
    const data = localStorage.getItem(PROFILE_KEY);
    return data ? JSON.parse(data) : demoWeeklyPlan.familyProfile;
  } catch (e) {
    return demoWeeklyPlan.familyProfile;
  }
};

export const saveFamilyProfile = (profile: FamilyProfile): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch (e) {
    console.error('Failed to save profile', e);
  }
};

export const getSavedWeeklyPlan = (): WeeklyPlan => {
  if (typeof window === 'undefined') return demoWeeklyPlan;
  try {
    const data = localStorage.getItem(PLAN_KEY);
    return data ? JSON.parse(data) : demoWeeklyPlan;
  } catch (e) {
    return demoWeeklyPlan;
  }
};

export const saveWeeklyPlan = (plan: WeeklyPlan): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
  } catch (e) {
    console.error('Failed to save weekly plan', e);
  }
};

export const getSavedGroceryItems = (): GroceryItem[] => {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(GROCERY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

export const saveGroceryItems = (items: GroceryItem[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(GROCERY_KEY, JSON.stringify(items));
  } catch (e) {
    console.error('Failed to save grocery items', e);
  }
};

export const getSavedFavorites = (): string[] => {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(FAVORITES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

export const toggleFavorite = (foodId: string): string[] => {
  const current = getSavedFavorites();
  const exists = current.includes(foodId);
  const updated = exists ? current.filter((id) => id !== foodId) : [...current, foodId];
  if (typeof window !== 'undefined') {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  }
  return updated;
};
