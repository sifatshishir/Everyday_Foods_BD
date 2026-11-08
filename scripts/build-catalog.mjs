#!/usr/bin/env node
/**
 * Builds src/data/catalog.json from scripts/catalog-source.mjs + the FAO table.
 * Fails (exit 1) on broken references so bad data never reaches the app.
 *   node scripts/build-catalog.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES, SUBCATEGORIES, FAO_LINES, EXTRA_LINES } from './catalog-source.mjs';
import { TCB_MAP } from './fetch-tcb-prices.mjs';
import { WFP_MAP } from './fetch-wfp-prices.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

export const OUTLETS = {
  kb: 'kacha_bazar', lg: 'local_grocery', ss: 'super_shop', on: 'online',
  bf: 'butcher_fish', ht: 'haat', tcb: 'tcb_truck', sp: 'specialty',
};

const SUB_TO_CAT = {
  rice: 'rice_grains', flour: 'rice_grains', flattened: 'rice_grains', millet: 'rice_grains', noodles: 'rice_grains',
  dal: 'pulses', whole_pulse: 'pulses',
  gourd: 'vegetables', winter_veg: 'vegetables', summer_veg: 'vegetables', everyday_veg: 'vegetables', beans: 'vegetables', onion_garlic: 'vegetables',
  shak: 'leafy_greens', potato: 'roots_tubers', kochu: 'roots_tubers',
  carp: 'fish', river: 'fish', small_fish: 'fish', catfish: 'fish', hilsa: 'fish', sea_fish: 'fish', farmed: 'fish', prawn: 'fish', shellfish: 'fish',
  shutki: 'dry_fish', beef: 'meat', goat: 'meat', offal: 'meat', other_meat: 'meat', chicken: 'poultry', duck: 'poultry', egg: 'eggs',
  milk: 'dairy', milk_powder: 'dairy', doi: 'dairy',
  seasonal_fruit: 'fruits', everyday_fruit: 'fruits', imported_fruit: 'fruits',
  nuts: 'nuts_seeds', seeds: 'nuts_seeds', coconut: 'nuts_seeds',
  whole_spice: 'spices', ground_spice: 'spices', herbs: 'spices',
  oil: 'oils_fats', ghee: 'oils_fats', sugar: 'sweeteners', salt: 'sweeteners', honey: 'sweeteners',
  bread: 'bakery_snacks', biscuit: 'bakery_snacks', snack: 'bakery_snacks',
  mishti: 'sweets', doi_sweet: 'sweets', tea_coffee: 'beverages', drinks: 'beverages',
  ready: 'packaged', sauce: 'packaged', baking: 'packaged', baby: 'baby_food', cooked: 'prepared',
};

const errors = [];
const warnings = [];

const fao = read('src/data/faoBangladeshFoods.json');
const faoByCode = new Map(fao.map((f) => [f.faoCode, f]));
const tcb = read('src/data/prices/latest.json');
const estimates = read('src/data/prices/estimatedPrices.json');
// Any id TCB reports (even if missing from today's sheet) or that has an estimate
const priceIds = new Set([...TCB_MAP.map((m) => m.id), ...WFP_MAP.map((m) => m.id), ...tcb.items.map((i) => i.foodId), ...estimates.map((e) => e.foodId)]);
const guideSrc = fs.readFileSync(path.join(ROOT, 'src/data/bangladeshiFoods.ts'), 'utf8');
const guideIds = new Set([...guideSrc.matchAll(/^    id: '([^']+)'/gm)].map((m) => m[1]));

const catDefaults = Object.fromEntries(CATEGORIES.map(([id, , , , outlets, best]) => [id, { outlets, best }]));

function parseFlags(str = '') {
  const flags = { hidden: false, branded: false };
  for (const tok of str.trim().split(/\s+(?=[a-z]+:|[HB]\b)/).filter(Boolean)) {
    if (tok === 'H') flags.hidden = true;
    else if (tok === 'B') flags.branded = true;
    else {
      const i = tok.indexOf(':');
      flags[tok.slice(0, i)] = tok.slice(i + 1).trim();
    }
  }
  return flags;
}

function parseMonths(s) {
  if (!s) return [];
  const [a, b] = s.split('-').map(Number);
  const out = [];
  for (let m = a; ; m = (m % 12) + 1) {
    out.push(m);
    if (m === (b ?? a) || out.length > 12) break;
  }
  return out;
}

const slug = (s) =>
  s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function compactNutrition(n) {
  if (!n) return null;
  const r = (v, d = 1) => (typeof v === 'number' ? Math.round(v * 10 ** d) / 10 ** d : null);
  return {
    kcal: r(n.energyKcal, 0), protein: r(n.proteinG), fat: r(n.fatG), carbs: r(n.carbohydrateG), fiber: r(n.fiberG),
    calcium: r(n.calciumMg, 0), iron: r(n.ironMg), zinc: r(n.zincMg), vitA: r(n.vitaminAMcg, 0), vitC: r(n.vitaminCMg),
    folate: r(n.folateMcg, 0), sodium: r(n.sodiumMg, 0), potassium: r(n.potassiumMg, 0),
  };
}

function buildItem({ id, nameEn, nameBn, sub, flags, faoCode, nutritionCode, romanised }) {
  const category = SUB_TO_CAT[sub];
  if (!category) errors.push(`${id}: unknown subcategory "${sub}"`);
  if (!SUBCATEGORIES[sub]) errors.push(`${id}: subcategory "${sub}" has no label`);
  const def = catDefaults[category] ?? { outlets: 'kb', best: 'kb' };
  const outletCodes = (flags.o ?? def.outlets).split(',');
  for (const c of outletCodes) if (!OUTLETS[c]) errors.push(`${id}: unknown outlet "${c}"`);
  const best = outletCodes.includes(def.best) ? def.best : outletCodes[0];
  if (flags.p && !priceIds.has(flags.p)) errors.push(`${id}: price id "${flags.p}" not in TCB list or estimates`);
  if (flags.g && !guideIds.has(flags.g)) errors.push(`${id}: guide id "${flags.g}" does not exist`);
  const nutriFao = nutritionCode ? faoByCode.get(nutritionCode) : null;
  if (nutritionCode && !nutriFao) errors.push(`${id}: FAO code ${nutritionCode} not found`);

  const aliases = new Set(
    [...(flags.a ? flags.a.split('/') : []), ...(romanised ? [romanised] : [])]
      .map((a) => a.trim().toLowerCase())
      .filter(Boolean),
  );
  return {
    id,
    nameEn,
    nameBn,
    aliases: [...aliases],
    category,
    subcategory: sub,
    kind: flags.hidden || category === 'prepared' ? 'prepared' : 'food',
    ...(faoCode ? { faoCode } : {}),
    nutritionSource: nutriFao ? (faoCode ? 'fao' : 'fao_similar') : null,
    ...(nutriFao ? { nutritionRef: nutritionCode, nutrition: compactNutrition(nutriFao.nutritionPer100g) } : {}),
    ...(flags.p ? { priceId: flags.p } : {}),
    outlets: outletCodes.map((c) => OUTLETS[c]),
    bestValueOutlet: OUTLETS[best],
    seasonMonths: parseMonths(flags.s),
    regions: flags.r ? flags.r.split('/').map((s) => s.trim()) : [],
    isBranded: flags.branded,
    ...(flags.g ? { guideId: flags.g } : {}),
  };
}

const items = [];
const listedCodes = new Set();
for (const line of FAO_LINES.trim().split('\n')) {
  const [code, nameBn, sub, flagStr] = line.split('|');
  const f = faoByCode.get(code);
  if (!f) {
    errors.push(`FAO code ${code} not found`);
    continue;
  }
  listedCodes.add(code);
  const flags = parseFlags(flagStr);
  const nameEn = flags.en ?? f.nameEn.replace(/, raw$/i, '').replace(/\s*\(without salt\)/i, '');
  const romanised = f.nameBn.split(',')[0].trim();
  items.push(buildItem({ id: flags.id ?? slug(nameEn), nameEn, nameBn, sub, flags, faoCode: code, nutritionCode: code, romanised }));
}
for (const f of fao) if (!listedCodes.has(f.faoCode) && !/human/i.test(f.nameEn) && !/drinking/i.test(f.nameEn)) warnings.push(`FAO ${f.faoCode} ${f.nameEn} not in catalog`);

for (const line of EXTRA_LINES.trim().split('\n')) {
  const [id, nameEn, nameBn, sub, flagStr] = line.split('|');
  const flags = parseFlags(flagStr);
  items.push(buildItem({ id, nameEn, nameBn, sub, flags, nutritionCode: flags.f }));
}

const seen = new Map();
for (const it of items) {
  if (seen.has(it.id)) errors.push(`duplicate id ${it.id}`);
  seen.set(it.id, it);
  if (!it.nameBn || !/[ঀ-৿]/.test(it.nameBn)) errors.push(`${it.id}: Bangla name missing`);
}

if (warnings.length) console.warn(`Warnings (${warnings.length}):\n  ` + warnings.join('\n  '));
if (errors.length) {
  console.error(`Catalog has ${errors.length} error(s):\n  ` + errors.join('\n  '));
  process.exit(1);
}

const out = {
  generatedFrom: 'scripts/catalog-source.mjs + FAO/INFOODS Food Composition Table for Bangladesh (2013)',
  categories: CATEGORIES.map(([id, en, bn, emoji]) => ({ id, en, bn, emoji })),
  subcategories: Object.fromEntries(Object.entries(SUBCATEGORIES).map(([k, [en, bn]]) => [k, { en, bn }])),
  outlets: OUTLETS,
  items,
};
fs.writeFileSync(path.join(ROOT, 'src/data/catalog.json'), JSON.stringify(out) + '\n');
const shown = items.filter((i) => i.kind === 'food');
const byCat = {};
for (const i of shown) byCat[i.category] = (byCat[i.category] ?? 0) + 1;
console.log(`Catalog: ${items.length} items (${shown.length} shoppable, ${items.length - shown.length} cooked/nutrition-only).`);
console.log(Object.entries(byCat).map(([k, v]) => `${k}:${v}`).join(' '));
console.log(`With price: ${shown.filter((i) => i.priceId).length} · with nutrition: ${shown.filter((i) => i.nutrition).length}`);
