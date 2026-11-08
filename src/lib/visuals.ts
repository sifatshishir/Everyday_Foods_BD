/**
 * Colour + emoji for each food category and recipe type, used as the "picture" for
 * foods and dishes until licensed photos are added. Full class names are written out
 * so Tailwind keeps them (this folder is in tailwind.config content).
 */

import images from '@/data/images.json';
import credits from '@/data/image-credits.json';

/** `img` / `thumb` are set when an AI-generated photo exists (see scripts/generate-images.mjs). */
export interface PhotoCredit { author: string; license: string; url: string }
export interface Visual { emoji: string; gradient: string; img?: string; thumb?: string; credit?: PhotoCredit }

const FOOD_IMAGES = new Set<string>(images.foods);
const RECIPE_IMAGES = new Set<string>(images.recipes);
const CREDITS = credits as Record<'foods' | 'recipes', Record<string, PhotoCredit>>;
const photo = (kind: 'foods' | 'recipes', id: string) => ({
  img: `/images/${kind}/${id}.webp`,
  thumb: `/images/${kind}/thumb/${id}.webp`,
  credit: CREDITS[kind]?.[id],
});

export const CATEGORY_VISUALS: Record<string, Visual> = {
  rice_grains: { emoji: '🌾', gradient: 'from-amber-400 via-yellow-500 to-orange-500' },
  pulses: { emoji: '🫘', gradient: 'from-orange-400 via-amber-500 to-yellow-600' },
  vegetables: { emoji: '🥦', gradient: 'from-lime-400 via-green-500 to-emerald-600' },
  leafy_greens: { emoji: '🥬', gradient: 'from-green-400 via-emerald-500 to-teal-600' },
  roots_tubers: { emoji: '🥔', gradient: 'from-amber-500 via-orange-500 to-stone-600' },
  fish: { emoji: '🐟', gradient: 'from-sky-400 via-cyan-500 to-blue-600' },
  dry_fish: { emoji: '🐠', gradient: 'from-orange-300 via-amber-500 to-yellow-700' },
  meat: { emoji: '🥩', gradient: 'from-rose-400 via-red-500 to-red-700' },
  poultry: { emoji: '🍗', gradient: 'from-orange-400 via-amber-500 to-red-500' },
  eggs: { emoji: '🥚', gradient: 'from-yellow-300 via-amber-400 to-orange-400' },
  dairy: { emoji: '🥛', gradient: 'from-sky-300 via-indigo-400 to-violet-500' },
  fruits: { emoji: '🥭', gradient: 'from-yellow-400 via-orange-500 to-rose-500' },
  nuts_seeds: { emoji: '🥜', gradient: 'from-amber-500 via-orange-600 to-amber-800' },
  spices: { emoji: '🌶️', gradient: 'from-red-500 via-orange-500 to-amber-500' },
  oils_fats: { emoji: '🫒', gradient: 'from-yellow-400 via-lime-500 to-green-600' },
  sweeteners: { emoji: '🍯', gradient: 'from-amber-300 via-orange-400 to-amber-600' },
  bakery_snacks: { emoji: '🍞', gradient: 'from-amber-400 via-orange-400 to-rose-400' },
  sweets: { emoji: '🍮', gradient: 'from-pink-400 via-rose-500 to-fuchsia-600' },
  beverages: { emoji: '🍵', gradient: 'from-emerald-400 via-teal-500 to-cyan-600' },
  packaged: { emoji: '🥫', gradient: 'from-slate-400 via-slate-500 to-indigo-500' },
  baby_food: { emoji: '🍼', gradient: 'from-pink-300 via-sky-400 to-indigo-400' },
  prepared: { emoji: '🍛', gradient: 'from-orange-400 via-red-500 to-rose-600' },
};

export const RECIPE_VISUALS: Record<string, Visual> = {
  veg: { emoji: '🥘', gradient: 'from-lime-400 via-green-500 to-emerald-600' },
  egg: { emoji: '🍳', gradient: 'from-yellow-300 via-amber-400 to-orange-500' },
  fish: { emoji: '🐟', gradient: 'from-sky-400 via-cyan-500 to-blue-600' },
  chicken: { emoji: '🍗', gradient: 'from-orange-400 via-amber-500 to-red-500' },
  meat: { emoji: '🍖', gradient: 'from-rose-400 via-red-500 to-red-700' },
  sweet: { emoji: '🍮', gradient: 'from-pink-400 via-rose-500 to-fuchsia-600' },
  drink: { emoji: '🍵', gradient: 'from-emerald-400 via-teal-500 to-cyan-600' },
};

const FALLBACK: Visual = { emoji: '🍽️', gradient: 'from-emerald-400 via-teal-500 to-cyan-600' };

/** Specific emoji for well-known items, so a potato looks like a potato and not a generic root. */
const ITEM_EMOJI: Record<string, string> = {
  potato: '🥔', 'sweet-potato': '🍠', tomato: '🍅', brinjal: '🍆', onion: '🧅', garlic: '🧄', ginger: '🫚', carrot: '🥕',
  cucumber: '🥒', 'green-chili': '🌶️', 'chili-dry': '🌶️', corn: '🌽', cabbage: '🥬', cauliflower: '🥦', mushroom: '🍄',
  egg: '🥚', 'egg-duck': '🥚', 'egg-deshi': '🥚', chingri: '🦐', 'golda-chingri': '🦐', 'bagda-chingri': '🦐', crab: '🦀',
  banana: '🍌', mango: '🥭', pineapple: '🍍', watermelon: '🍉', apple: '🍎', orange: '🍊', lemon: '🍋', grapes: '🍇',
  coconut: '🥥', jackfruit: '🍈', papaya: '🍈', guava: '🍐', 'rice-fine': '🍚', 'rice-coarse': '🍚', muri: '🍿',
  milk: '🥛', ghee: '🧈', butter: '🧈', honey: '🍯', sugar: '🧂', salt: '🧂', tea: '🍵', 'bread-sliced': '🍞',
  peanut: '🥜', 'chicken-broiler': '🍗', 'chicken-sonali': '🍗', 'chicken-deshi': '🍗', beef: '🥩', mutton: '🥩', duck: '🦆',
};

export const categoryVisual = (category: string): Visual => CATEGORY_VISUALS[category] ?? FALLBACK;
export const itemVisual = (item: { id: string; category: string }): Visual => {
  const v = categoryVisual(item.category);
  return { ...v, ...(ITEM_EMOJI[item.id] ? { emoji: ITEM_EMOJI[item.id] } : {}), ...(FOOD_IMAGES.has(item.id) ? photo('foods', item.id) : {}) };
};
/** Food-guide entries (src/data/bangladeshiFoods.ts) → the catalog photo that shows the same food. */
const GUIDE_PHOTO: Record<string, string> = {
  chicken: 'chicken-broiler', beef: 'beef', mutton: 'mutton', duck_meat: 'duck', beef_liver: 'beef-liver',
  ilish: 'hilsa', rui_fish: 'rui', katla_fish: 'katla', pangas_tilapia: 'pangas', chingri: 'chingri', pabda: 'pabda',
  shing_magur: 'shing', kaski_mola: 'kachki', eggs: 'egg', deshi_duck_eggs: 'egg-deshi-duck', lau_gourd: 'lau',
  alu_potato: 'potato', begun: 'brinjal', potol: 'potol', dherosh: 'dherosh', korola: 'korola', laal_palong_shak: 'lal-shak',
  pui_shak: 'pui-shak', masoor_dal: 'masoor-dal', moong_dal: 'moong-dal', chola_chickpeas: 'chola', miniket_rice: 'rice-br28',
  lal_atta: 'atta-brown', muri_chira: 'chira', mango: 'mango-langra', jackfruit: 'jackfruit', lychee: 'lychee', guava: 'guava',
  banana: 'banana', paka_pepe: 'papaya', blackberry_jam: 'kalojam', watermelon: 'watermelon', pineapple: 'pineapple',
  green_coconut_dab: 'fruit-green-coconut', pomegranate_dalim: 'pomegranate', dragon_fruit: 'fruit-dragon', malta_orange: 'malta',
  boroi_jujube: 'boroi', amloki: 'amloki', starfruit_kamranga: 'kamranga', olive_jolpai: 'fruit-olive', dates_khejur: 'dates',
  apple_grapes: 'apple', cow_milk: 'milk', tok_mishti_doi: 'mishti-doi', mustard_oil: 'mustard-oil', peanuts: 'peanut',
};
/** The catalog food a guide profile describes (for its photo and its price). */
export const guideCatalogId = (guideId: string): string | undefined => GUIDE_PHOTO[guideId];
/** Catalog foods that already have a hand-written guide profile. */
export const guideCatalogIds = new Set(Object.values(GUIDE_PHOTO));
export const guidePhoto = (guideId: string) => {
  const id = GUIDE_PHOTO[guideId];
  return id && (FOOD_IMAGES.has(id) || CREDITS.foods?.[id]) ? photo('foods', id) : null;
};

export const recipeVisual = (r: { id: string; type: string }): Visual => ({
  ...(RECIPE_VISUALS[r.type] ?? FALLBACK),
  ...(RECIPE_IMAGES.has(r.id) ? photo('recipes', r.id) : {}),
});
