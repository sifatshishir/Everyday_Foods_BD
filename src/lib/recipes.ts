import recipeData from '@/data/recipes.json';
import {
  CatalogItem, getCatalogItem, getItemPrice, searchFoods, shoppableItems, subcategories, toBnDigits,
} from '@/lib/catalog';
import { TextIndex } from '@/lib/search';

export interface RecipeIngredient {
  id?: string;
  group?: string[];
  alts: string[];
  grams: number;
  basic: boolean;
  optional: boolean;
}

export interface Recipe {
  id: string;
  nameEn: string;
  nameBn: string;
  meals: ('breakfast' | 'lunch' | 'dinner' | 'snack')[];
  type: 'veg' | 'egg' | 'fish' | 'chicken' | 'meat' | 'sweet' | 'drink';
  timeMin: number;
  serves: number;
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  ingredients: RecipeIngredient[];
  stepsEn: string[];
  stepsBn: string[];
  nutritionPerServing: Record<string, number>;
  nutritionCoverage: number;
}

export const recipes = recipeData as unknown as Recipe[];
const recipeById = new Map(recipes.map((r) => [r.id, r]));
export const getRecipe = (id: string) => recipeById.get(id);

/** Every catalog item that can be used for this ingredient line. */
export function ingredientCandidates(ing: RecipeIngredient): CatalogItem[] {
  if (ing.group) return shoppableItems.filter((i) => ing.group!.includes(i.subcategory));
  return [ing.id!, ...ing.alts].map((id) => getCatalogItem(id)).filter((x): x is CatalogItem => !!x);
}

/** Display name for an ingredient line, e.g. "Rui (or Katla, Mrigel…)" or "Any small fish". */
export function ingredientLabel(ing: RecipeIngredient, lang: 'bn' | 'en', chosen?: CatalogItem): { name: string; note?: string } {
  if (chosen) return { name: lang === 'bn' ? chosen.nameBn : chosen.nameEn };
  if (ing.group) {
    const names = ing.group.map((g) => (lang === 'bn' ? subcategories[g]?.bn : subcategories[g]?.en)).filter(Boolean);
    return { name: lang === 'bn' ? `যেকোনো: ${names.join(' / ')}` : `Any: ${names.join(' / ')}` };
  }
  const main = getCatalogItem(ing.id!);
  const alts = ing.alts.map((a) => getCatalogItem(a)).filter(Boolean) as CatalogItem[];
  return {
    name: main ? (lang === 'bn' ? main.nameBn : main.nameEn) : ing.id!,
    note: alts.length
      ? (lang === 'bn' ? 'অথবা ' : 'or ') + alts.slice(0, 3).map((a) => (lang === 'bn' ? a.nameBn : a.nameEn)).join(', ') + (alts.length > 3 ? '…' : '')
      : undefined,
  };
}

// ───────────────────────── Cost from real prices ─────────────────────────

const GRAMS_PER_PIECE: Record<string, number> = { egg: 50, 'egg-deshi': 45, 'egg-duck': 70, 'egg-quail': 10, 'egg-deshi-duck': 65, lemon: 40 };

/** Human amount for an ingredient: pieces for eggs, ml for liquids, g/kg otherwise. */
export function amountLabel(item: CatalogItem | null, grams: number, lang: 'bn' | 'en'): string {
  const d = (v: number | string) => (lang === 'bn' ? toBnDigits(v) : String(v));
  const unit = item ? getItemPrice(item, false)?.unit : undefined;
  if (item && (item.category === 'eggs' || GRAMS_PER_PIECE[item.id])) {
    const pcs = Math.max(1, Math.round(grams / (GRAMS_PER_PIECE[item.id] ?? 50)));
    return lang === 'bn' ? `${d(pcs)}টি` : `${pcs} pc${pcs > 1 ? 's' : ''}`;
  }
  const ml = unit === 'litre' || item?.category === 'oils_fats' || item?.subcategory === 'milk';
  if (grams >= 1000) {
    const v = Math.round(grams / 100) / 10;
    return `${d(v)} ${ml ? (lang === 'bn' ? 'লিটার' : 'L') : lang === 'bn' ? 'কেজি' : 'kg'}`;
  }
  const v = grams < 20 ? Math.round(grams) : Math.round(grams / 5) * 5;
  return `${d(v)} ${ml ? (lang === 'bn' ? 'মিলি' : 'ml') : lang === 'bn' ? 'গ্রাম' : 'g'}`;
}

/** Taka cost of `grams` of an item, or null if we have no price for it. */
export function costOf(item: CatalogItem, grams: number): { taka: number; source: 'TCB' | 'WFP' | 'estimate' } | null {
  const p = getItemPrice(item);
  if (!p) return null;
  let taka: number;
  if (p.unit === 'dozen' || p.unit === 'hali') {
    const per = p.unit === 'dozen' ? 12 : 4;
    const pieceGrams = GRAMS_PER_PIECE[item.id] ?? (item.category === 'eggs' ? 50 : 40);
    taka = (grams / pieceGrams) * (p.avg / per);
  } else if (p.unit === 'piece' || p.unit === 'bunch') {
    taka = (grams / 300) * p.avg; // ~300 g per piece/bunch (lau, shak)
  } else {
    taka = (grams / 1000) * p.avg; // kg or litre (ml ≈ g for oil/milk at this precision)
  }
  return { taka, source: p.source };
}

export interface CostLine {
  ingredient: RecipeIngredient;
  item: CatalogItem | null;
  taka: number | null;
  source: 'TCB' | 'WFP' | 'estimate' | null;
}

export interface RecipeCost {
  total: number;
  perServing: number;
  lines: CostLine[];
  /** Share (by weight) of required ingredients that have a price. 1 = fully priced. */
  pricedShare: number;
  tcbShare: number;
  unpriced: CatalogItem[];
}

/**
 * Cost of a recipe for `servings` people using today's prices.
 * For each ingredient it uses the item the user picked (if any), otherwise the
 * cheapest priced option. Optional ingredients are excluded.
 */
export function recipeCost(recipe: Recipe, servings = recipe.serves, picked: string[] = []): RecipeCost {
  const scale = servings / recipe.serves;
  const lines: CostLine[] = [];
  let total = 0, grams = 0, pricedGrams = 0, tcbGrams = 0;
  const unpriced: CatalogItem[] = [];
  for (const ing of recipe.ingredients) {
    if (ing.optional) continue;
    const g = ing.grams * scale;
    const cands = ingredientCandidates(ing);
    const pickedItem = cands.find((c) => picked.includes(c.id));
    // Cost with what the user picked; else the recipe's main ingredient; else its
    // alternatives in order; for "any fish/any shak" groups use the median price,
    // so a recipe is never made to look cheaper by silently swapping ingredients.
    type Priced = { item: CatalogItem; c: NonNullable<ReturnType<typeof costOf>> };
    const priced = (item: CatalogItem): Priced | null => {
      const c = costOf(item, g);
      return c ? { item, c } : null;
    };
    let best: Priced | null = pickedItem ? priced(pickedItem) : null;
    if (!best && !ing.group) {
      for (const item of cands) {
        best = priced(item);
        if (best) break;
      }
    }
    if (!best && ing.group) {
      // Median of foods with their own price; similar-food estimates only if none have one.
      const all = cands.map(priced).filter((x): x is Priced => !!x);
      const direct = all.filter((x) => !getItemPrice(x.item)?.fromSimilar);
      const use = (direct.length ? direct : all).sort((a, b) => a.c.taka - b.c.taka);
      if (use.length) best = use[Math.floor((use.length - 1) / 2)];
    }
    grams += g;
    if (best) {
      total += best.c.taka;
      pricedGrams += g;
      if (best.c.source === 'TCB') tcbGrams += g;
      lines.push({ ingredient: ing, item: best.item, taka: best.c.taka, source: best.c.source });
    } else {
      const item = pickedItem ?? cands[0] ?? null;
      if (item) unpriced.push(item);
      lines.push({ ingredient: ing, item, taka: null, source: null });
    }
  }
  return {
    total: Math.round(total),
    perServing: Math.round(total / servings),
    lines,
    pricedShare: grams ? pricedGrams / grams : 0,
    tcbShare: grams ? tcbGrams / grams : 0,
    unpriced,
  };
}

// ───────────────────────── Search ─────────────────────────

export type MatchKind = 'exact' | 'ingredient' | 'similar' | 'popular';

export interface RecipeMatch {
  recipe: Recipe;
  kind: MatchKind;
  /** Selected foods this recipe uses. */
  uses: CatalogItem[];
  /** Main ingredients still needed (not selected). */
  missing: RecipeIngredient[];
  /** For "similar" matches: which selected food was swapped for which similar one. */
  similarTo?: { selected: CatalogItem; used: CatalogItem };
}

const MIN_RESULTS = 2;
const POPULAR = ['masoor-dal', 'dim-bhaji', 'alu-bhorta', 'macher-jhol', 'murgir-jhol', 'mixed-sobji-bhaji', 'shak-bhaji', 'moong-khichuri'];

function popularFill(existing: RecipeMatch[], need: number): RecipeMatch[] {
  const have = new Set(existing.map((m) => m.recipe.id));
  return POPULAR.filter((id) => !have.has(id))
    .slice(0, need)
    .map((id) => ({ recipe: recipeById.get(id)!, kind: 'popular' as const, uses: [], missing: [] }));
}

function mainIngredients(r: Recipe) {
  return r.ingredients.filter((i) => !i.basic && !i.optional);
}

/**
 * Recipes for a set of selected ingredients. Always returns at least 2 results:
 * direct matches first, then recipes using similar foods (same kind of fish,
 * vegetable…), then everyday favourites — each labelled so users know why.
 */
export function recipesForIngredients(selectedIds: string[], limit = 30): RecipeMatch[] {
  const selected = selectedIds.map((id) => getCatalogItem(id)).filter((x): x is CatalogItem => !!x);
  if (!selected.length) return popularFill([], 6);
  const selSet = new Set(selected.map((s) => s.id));

  const scored: { m: RecipeMatch; score: number }[] = [];
  for (const recipe of recipes) {
    const uses = new Map<string, CatalogItem>();
    let mainHits = 0, basicHits = 0;
    const mains = mainIngredients(recipe);
    const missing: RecipeIngredient[] = [];
    for (const ing of recipe.ingredients) {
      const hit = ingredientCandidates(ing).find((c) => selSet.has(c.id));
      if (hit) {
        uses.set(hit.id, hit);
        if (!ing.basic && !ing.optional) mainHits++;
        else basicHits++;
      } else if (!ing.basic && !ing.optional) missing.push(ing);
    }
    if (!uses.size) continue;
    // Prefer recipes that use more of what the user has and need fewer extra items.
    const score = mainHits * 10 + basicHits * 2 + (uses.size / selected.length) * 5 - missing.length * 3 - recipe.timeMin / 60;
    if (mainHits === 0 && mains.length > 0 && selected.some((s) => !['spices', 'sweeteners', 'oils_fats'].includes(s.category))) {
      // Only seasoning-level matches (e.g. onion) — keep, but rank lower.
      scored.push({ m: { recipe, kind: 'ingredient', uses: [...uses.values()], missing }, score: score - 20 });
    } else {
      scored.push({ m: { recipe, kind: 'ingredient', uses: [...uses.values()], missing }, score });
    }
  }
  const results = scored.sort((a, b) => b.score - a.score).map((s) => s.m).slice(0, limit);
  if (results.length >= MIN_RESULTS) return results;

  // Fallback 1: swap each selected food for similar foods (same subcategory, then category).
  const have = new Set(results.map((r) => r.recipe.id));
  for (const sel of selected) {
    const similar = [
      ...shoppableItems.filter((i) => i.subcategory === sel.subcategory && i.id !== sel.id),
      ...shoppableItems.filter((i) => i.category === sel.category && i.subcategory !== sel.subcategory),
    ];
    for (const sim of similar) {
      for (const recipe of recipes) {
        if (have.has(recipe.id)) continue;
        if (mainIngredients(recipe).some((ing) => ingredientCandidates(ing).some((c) => c.id === sim.id))) {
          have.add(recipe.id);
          results.push({ recipe, kind: 'similar', uses: [], missing: [], similarTo: { selected: sel, used: sim } });
          if (results.length >= Math.max(MIN_RESULTS, 4)) break;
        }
      }
      if (results.length >= Math.max(MIN_RESULTS, 4)) break;
    }
  }
  if (results.length < MIN_RESULTS) results.push(...popularFill(results, MIN_RESULTS - results.length + 2));
  return results;
}

const recipeIndex = new TextIndex(
  recipes.map((r) => ({
    item: r,
    fields: [
      { text: r.nameEn, weight: 3 },
      { text: r.nameBn, weight: 3 },
      { text: r.tags.join(' '), weight: 2 },
      {
        text: mainIngredients(r)
          .flatMap((ing) => (ing.group ? ing.group.flatMap((g) => [subcategories[g]?.en ?? '', subcategories[g]?.bn ?? '']) : [ing.id!, ...ing.alts].map((id) => {
            const it = getCatalogItem(id);
            return it ? `${it.nameEn} ${it.nameBn} ${it.aliases.join(' ')}` : '';
          })))
          .join(' '),
        weight: 1.5,
      },
    ],
  })),
);

/**
 * Free-text recipe search ("ilish", "চিংড়ি মালাইকারি", "chicken curry", "breakfast").
 * Always returns at least 2 results: name/tag matches, then recipes using the foods
 * the words refer to, then everyday favourites.
 */
export function searchRecipes(query: string, limit = 30): RecipeMatch[] {
  const q = query.trim();
  if (!q) return popularFill([], 8);
  const words = q.split(/\s+/).length;
  // Short queries must match every word; longer ones most words.
  const hits = recipeIndex.search(q, limit).filter((h) => h.coverage >= (words <= 2 ? 1 : 0.6));
  const results: RecipeMatch[] = hits.map((h) => ({ recipe: h.item, kind: 'exact', uses: [], missing: [] }));
  if (results.length >= MIN_RESULTS) return results;

  // Words may name foods ("boal", "kochur loti") — use the ingredient search for those.
  const foods = searchFoods(q, 5);
  if (foods.length) {
    const have = new Set(results.map((r) => r.recipe.id));
    for (const m of recipesForIngredients([foods[0].id], limit)) {
      if (!have.has(m.recipe.id) && m.kind !== 'popular') {
        have.add(m.recipe.id);
        results.push(m);
      }
    }
  }
  if (results.length < MIN_RESULTS) results.push(...popularFill(results, MIN_RESULTS - results.length + 2));
  return results.slice(0, limit);
}

/** Link to search videos elsewhere — we link out, we don't copy other sites' recipes. */
export const webSearchLink = (query: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(`${query} recipe bangla`)}`;
