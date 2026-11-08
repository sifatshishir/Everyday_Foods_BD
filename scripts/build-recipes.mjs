#!/usr/bin/env node
/**
 * Validates scripts/recipe-source.mjs against the catalog and writes src/data/recipes.json.
 * Exit 1 on any invalid recipe. Also reports ingredient coverage: how many foods
 * appear (directly, as an alternative, or via an "any:" group) in at least 2 recipes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RECIPES as BASE_RECIPES } from './recipe-source.mjs';
import { MORE_RECIPES } from './recipe-source-more.mjs';

const RECIPES = [...BASE_RECIPES, ...MORE_RECIPES];

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/catalog.json'), 'utf8'));
const items = new Map(catalog.items.map((i) => [i.id, i]));
const shoppable = catalog.items.filter((i) => i.kind === 'food');
const subcats = new Set(Object.keys(catalog.subcategories));

const MEALS = new Set(['breakfast', 'lunch', 'dinner', 'snack']);
const TYPES = new Set(['veg', 'egg', 'fish', 'chicken', 'meat', 'sweet', 'drink']);
const errors = [];

function parseIngredient(line, recipeId) {
  const parts = line.trim().split(/\s+/);
  const [ref, qty, ...rest] = parts;
  const grams = Number(qty);
  const ing = { grams, basic: false, optional: false, alts: [] };
  if (!Number.isFinite(grams) || grams <= 0) errors.push(`${recipeId}: bad quantity in "${line}"`);
  if (ref.startsWith('any:')) {
    ing.group = ref.slice(4).split(',');
    for (const s of ing.group) if (!subcats.has(s)) errors.push(`${recipeId}: unknown subcategory "${s}"`);
  } else {
    ing.id = ref;
    const it = items.get(ref);
    if (!it) errors.push(`${recipeId}: unknown ingredient "${ref}"`);
    else if (it.kind !== 'food') errors.push(`${recipeId}: "${ref}" is a cooked dish, not an ingredient`);
  }
  for (const r of rest) {
    if (r === 'basic') ing.basic = true;
    else if (r === 'opt') ing.optional = true;
    else if (r.startsWith('alt=')) {
      ing.alts = r.slice(4).split('/');
      for (const a of ing.alts) if (!items.has(a)) errors.push(`${recipeId}: unknown alternative "${a}"`);
    } else errors.push(`${recipeId}: unknown flag "${r}" in "${line}"`);
  }
  return ing;
}

/** Catalog items an ingredient line can be satisfied by. */
function candidates(ing) {
  if (ing.group) return shoppable.filter((i) => ing.group.includes(i.subcategory));
  return [ing.id, ...ing.alts].map((id) => items.get(id)).filter(Boolean);
}

function avgNutrition(list) {
  const withN = list.filter((i) => i.nutrition);
  if (!withN.length) return null;
  const keys = Object.keys(withN[0].nutrition);
  return Object.fromEntries(
    keys.map((k) => [k, withN.reduce((s, i) => s + (i.nutrition[k] ?? 0), 0) / withN.length]),
  );
}

const seen = new Set();
const out = RECIPES.map((r) => {
  if (seen.has(r.id)) errors.push(`duplicate recipe id ${r.id}`);
  seen.add(r.id);
  if (!r.en || !r.bn || !/[ঀ-৿]/.test(r.bn)) errors.push(`${r.id}: needs English and Bangla names`);
  if (!r.meal?.length || r.meal.some((m) => !MEALS.has(m))) errors.push(`${r.id}: bad meal list`);
  if (!TYPES.has(r.type)) errors.push(`${r.id}: bad type ${r.type}`);
  if (!(r.serves > 0) || !(r.time > 0)) errors.push(`${r.id}: serves/time required`);
  if (!r.en_steps?.length || r.en_steps.length !== r.bn_steps?.length) errors.push(`${r.id}: English and Bangla steps must both exist and match in count`);

  const ingredients = r.ing.map((l) => parseIngredient(l, r.id));
  if (!ingredients.some((i) => !i.basic && !i.optional)) errors.push(`${r.id}: needs at least one main ingredient`);

  // Nutrition per serving from FAO values (group lines use the group average)
  const total = {};
  let covered = 0;
  let totalGrams = 0;
  for (const ing of ingredients) {
    if (ing.optional) continue;
    totalGrams += ing.grams;
    const n = avgNutrition(candidates(ing).slice(0, ing.group ? undefined : 1));
    if (!n) continue;
    covered += ing.grams;
    for (const [k, v] of Object.entries(n)) total[k] = (total[k] ?? 0) + (v * ing.grams) / 100;
  }
  const round = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;
  const perServing = Object.fromEntries(Object.entries(total).map(([k, v]) => [k, round(v / r.serves, k === 'kcal' ? 0 : 1)]));

  return {
    id: r.id,
    nameEn: r.en,
    nameBn: r.bn,
    meals: r.meal,
    type: r.type,
    timeMin: r.time,
    serves: r.serves,
    difficulty: r.diff ?? 'easy',
    tags: r.tags ?? [],
    ingredients,
    stepsEn: r.en_steps,
    stepsBn: r.bn_steps,
    nutritionPerServing: perServing,
    nutritionCoverage: totalGrams ? round(covered / totalGrams, 2) : 0,
  };
});

if (errors.length) {
  console.error(`Recipes have ${errors.length} error(s):\n  ` + errors.join('\n  '));
  process.exit(1);
}

// Coverage: main-ingredient foods that appear in >= 2 recipes
const MAIN_CATS = new Set(['fish', 'dry_fish', 'meat', 'poultry', 'eggs', 'vegetables', 'leafy_greens', 'roots_tubers', 'pulses', 'rice_grains']);
const count = new Map();
for (const r of out) {
  const ids = new Set();
  for (const ing of r.ingredients) for (const c of candidates(ing)) ids.add(c.id);
  for (const id of ids) count.set(id, (count.get(id) ?? 0) + 1);
}
const mains = shoppable.filter((i) => MAIN_CATS.has(i.category));
const weak = mains.filter((i) => (count.get(i.id) ?? 0) < 2);

fs.writeFileSync(path.join(ROOT, 'src/data/recipes.json'), JSON.stringify(out) + '\n');
console.log(`Recipes: ${out.length} valid. Main-ingredient foods in 2+ recipes: ${mains.length - weak.length}/${mains.length}.`);
if (weak.length) console.log(`Fewer than 2 direct recipes (search falls back to similar foods): ${weak.map((i) => i.id).join(', ')}`);
