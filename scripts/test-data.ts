/**
 * Data & search tests. Run: npm test
 * Fails (exit 1) if any guarantee is broken.
 */
import assert from 'node:assert/strict';
import { shoppableItems, searchFoods, getItemPrice, getCatalogItem, setPriceContext, getOfficialPrice } from '@/lib/catalog';
import researchedJson from '@/data/prices/researched.json';
import { recipes, recipesForIngredients, searchRecipes, recipeCost } from '@/lib/recipes';
import { DEFAULT_PLAN, buildMealPlan, planFromQuery, planToQuery } from '@/lib/mealPlan';

let failures = 0;
function test(name: string, fn: () => void) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
  } catch (err) {
    failures++;
    console.error(`  ✗ ${name}\n    ${(err as Error).message}`);
  }
}

console.log('Recipe search');

test('every food returns at least 2 recipes when selected alone', () => {
  const MAIN = new Set(['fish', 'dry_fish', 'meat', 'poultry', 'eggs', 'vegetables', 'leafy_greens', 'roots_tubers', 'pulses', 'rice_grains', 'fruits', 'dairy', 'spices', 'nuts_seeds', 'oils_fats', 'sweeteners', 'bakery_snacks', 'beverages', 'packaged', 'sweets', 'baby_food']);
  const bad = shoppableItems.filter((i) => MAIN.has(i.category) && recipesForIngredients([i.id]).length < 2);
  assert.equal(bad.length, 0, `fewer than 2 recipes for: ${bad.map((b) => b.id).join(', ')}`);
});

test('any 2–3 ingredient combination returns at least 2 recipes', () => {
  const ids = shoppableItems.map((i) => i.id);
  let seed = 42;
  const rand = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  for (let n = 0; n < 500; n++) {
    const pick = Array.from({ length: 2 + Math.floor(rand() * 2) }, () => ids[Math.floor(rand() * ids.length)]);
    assert.ok(recipesForIngredients(pick).length >= 2, `combo ${pick.join('+')}`);
  }
});

test('selected main ingredient ranks a recipe that actually uses it first', () => {
  for (const id of ['rui', 'hilsa', 'egg', 'potato', 'chicken-broiler', 'masoor-dal', 'lal-shak', 'boal', 'beef']) {
    const top = recipesForIngredients([id])[0];
    assert.equal(top.kind, 'ingredient', `${id}: top result is ${top.kind}`);
    assert.ok(top.uses.some((u) => u.id === id), `${id}: top recipe ${top.recipe.id} does not use it`);
  }
});

test('combination prefers recipes using both foods', () => {
  const top = recipesForIngredients(['egg', 'potato'])[0];
  assert.equal(top.recipe.id, 'dim-alu-jhol');
  const top2 = recipesForIngredients(['lau', 'chingri'])[0];
  assert.equal(top2.recipe.id, 'lau-chingri');
});

test('text search works in Bangla, romanised and English, with typos', () => {
  const cases: [string, string][] = [
    ['ilish', 'shorshe-ilish'], ['ইলিশ', 'shorshe-ilish'], ['hilsa', 'shorshe-ilish'], ['elish', 'shorshe-ilish'],
    ['khichuri', 'moong-khichuri'], ['খিচুড়ি', 'moong-khichuri'], ['khicuri', 'moong-khichuri'],
    ['chicken curry', 'murgir-jhol'], ['murgi', 'murgir-jhol'], ['মুরগি', 'murgir-jhol'],
    ['begun bhorta', 'begun-bhorta'], ['বেগুন ভর্তা', 'begun-bhorta'], ['malaikari', 'chingri-malaikari'],
    ['dal', 'masoor-dal'], ['ডাল', 'masoor-dal'], ['tehari', 'tehari'], ['payesh', 'payesh'],
  ];
  for (const [q, expected] of cases) {
    const ids = searchRecipes(q).slice(0, 8).map((m) => m.recipe.id);
    assert.ok(ids.includes(expected), `"${q}" → [${ids.join(', ')}] (expected ${expected})`);
  }
});

test('any query returns at least 2 recipes', () => {
  for (const q of ['boal', 'koi', 'kochur loti', 'shutki', 'xyz nonsense', 'broccoli', 'quail', 'ওলকপি', 'pizza', 'oats']) {
    assert.ok(searchRecipes(q).length >= 2, `"${q}"`);
  }
});

console.log('Food search');

test('food search finds Bangla, romanised and English names', () => {
  const cases: [string, string][] = [
    ['ilish', 'hilsa'], ['ইলিশ', 'hilsa'], ['rui', 'rui'], ['রুই', 'rui'], ['potol', 'potol'], ['পটল', 'potol'],
    ['lal shak', 'lal-shak'], ['লাল শাক', 'lal-shak'], ['dherosh', 'dherosh'], ['okra', 'dherosh'],
    ['peyaj', 'onion'], ['পেঁয়াজ', 'onion'], ['boal', 'boal'], ['বোয়াল', 'boal'], ['murgi', 'chicken-broiler'],
  ];
  for (const [q, expected] of cases) {
    const ids = searchFoods(q, 10).map((i) => i.id);
    assert.ok(ids.includes(expected), `"${q}" → [${ids.slice(0, 6).join(', ')}] (expected ${expected})`);
  }
});

console.log('Prices & costs');

test('TCB prices are attached to the right foods', () => {
  for (const id of ['rice-fine', 'potato', 'onion', 'egg', 'chicken-broiler', 'beef', 'masoor-dal', 'soybean-oil', 'sugar']) {
    const p = getItemPrice(getCatalogItem(id)!);
    assert.ok(p && p.source === 'TCB' && p.avg > 0, `${id}: ${JSON.stringify(p)}`);
  }
});

test('recipe costs are realistic and scale with servings', () => {
  for (const r of recipes) {
    const c = recipeCost(r);
    assert.ok(c.total >= 0, r.id);
    if (c.pricedShare > 0.6) {
      assert.ok(c.perServing >= 3 && c.perServing <= 900, `${r.id}: ৳${c.perServing}/serving looks wrong`);
    }
  }
  const dal = recipes.find((r) => r.id === 'masoor-dal')!;
  const c5 = recipeCost(dal, 5), c10 = recipeCost(dal, 10);
  assert.ok(Math.abs(c10.total - 2 * c5.total) <= 2, 'doubling servings should double cost');
});

test('egg cost uses dozen price correctly (3 eggs ≈ ¼ dozen)', () => {
  const egg = getCatalogItem('egg')!;
  const p = getItemPrice(egg)!;
  const r = recipes.find((x) => x.id === 'dim-bhaji')!; // 150 g = 3 eggs, 2 servings
  const line = recipeCost(r).lines.find((l) => l.item?.id === 'egg')!;
  assert.ok(Math.abs(line.taka! - (p.avg / 12) * 3) < 1, `egg line ৳${line.taka}`);
});

console.log('\nMeal plans');

const menuOf = (p: ReturnType<typeof buildMealPlan>) => p.days.map((d) => d.meals.map((m) => m.dishes.map((x) => x.recipe.id).join('+')).join('|')).join('\n');

test('shared link reproduces the same menu (URL round trip with start date)', () => {
  const input = { ...DEFAULT_PLAN, adults: 3, children: 2, style: 'comfortable' as const, seed: 42, start: '2026-11-06' };
  const back = planFromQuery(new URLSearchParams(planToQuery(input)));
  assert.deepEqual(back, { ...input, budget: undefined });
  assert.equal(menuOf(buildMealPlan(input)), menuOf(buildMealPlan(back)));
  assert.equal(buildMealPlan(back).days[0].date.getDay(), 5, '2026-11-06 is a Friday');
});

test('plans for every household size and style are fully priced and sensible', () => {
  for (const style of ['saving', 'balanced', 'comfortable'] as const) {
    for (const [a, c, e] of [[1, 0, 0], [2, 0, 0], [2, 2, 1], [4, 3, 2]]) {
      const plan = buildMealPlan({ ...DEFAULT_PLAN, adults: a, children: c, elderly: e, style, days: 7, start: '2026-11-08' });
      assert.equal(plan.days.length, 7);
      assert.ok(plan.pricedShare > 0.9, `${style} ${a}/${c}/${e}: priced ${plan.pricedShare}`);
      assert.ok(plan.perPersonPerDay > 40 && plan.perPersonPerDay < 400, `${style} ${a}/${c}/${e}: ৳${plan.perPersonPerDay}/person/day`);
      assert.ok(plan.days.every((d) => d.meals.length === 3), 'three meals a day');
    }
  }
});

test('style order: saving < balanced < comfortable (family of 4, 30 days)', () => {
  const cost = (style: 'saving' | 'balanced' | 'comfortable') =>
    buildMealPlan({ ...DEFAULT_PLAN, adults: 2, children: 2, style, days: 30, start: '2026-11-08' }).total;
  const [s, b, c] = [cost('saving'), cost('balanced'), cost('comfortable')];
  assert.ok(s < b && b < c, `saving ৳${s}, balanced ৳${b}, comfortable ৳${c}`);
});

test('budget fitting lowers cost and respects the budget when possible', () => {
  const free = buildMealPlan({ ...DEFAULT_PLAN, adults: 2, children: 1, days: 7, start: '2026-11-08' });
  const budget = Math.round(free.total * 0.85);
  const fitted = buildMealPlan({ ...DEFAULT_PLAN, adults: 2, children: 1, days: 7, budget, start: '2026-11-08' });
  assert.ok(fitted.total < free.total, 'fitted plan should be cheaper');
  assert.ok(fitted.total <= budget || fitted.overBudgetBy === fitted.total - budget);
});

test('every breakfast is a full meal (includes rice, ruti, bread, chira, oats…)', () => {
  const staple = (id: string) => {
    const r = recipes.find((x) => x.id === id)!;
    return r.ingredients.some((i) => !i.basic && ['rice_grains', 'bakery_snacks'].includes((i.id ? getCatalogItem(i.id)?.category : shoppableItems.find((f) => i.group!.includes(f.subcategory))?.category) ?? ''));
  };
  for (const style of ['saving', 'balanced', 'comfortable'] as const) {
    const plan = buildMealPlan({ ...DEFAULT_PLAN, style, days: 30, start: '2026-11-08' });
    for (const day of plan.days) {
      const bf = day.meals.find((m) => m.slot === 'breakfast')!;
      assert.ok(bf.dishes.some((x) => staple(x.recipe.id)), `${style} day ${day.index}: ${bf.dishes.map((x) => x.recipe.id)}`);
    }
  }
});

test('vegetarian and no-beef plans contain no excluded dishes', () => {
  const veg = buildMealPlan({ ...DEFAULT_PLAN, vegetarian: true, days: 30, start: '2026-11-08' });
  assert.ok(veg.days.every((d) => d.meals.every((m) => m.dishes.every((x) => !['fish', 'chicken', 'meat'].includes(x.recipe.type)))));
  const nb = buildMealPlan({ ...DEFAULT_PLAN, noBeef: true, style: 'comfortable', days: 30, start: '2026-11-08' });
  const ids = nb.grocery.map((g) => g.item.id);
  assert.ok(!ids.some((id) => id.startsWith('beef')), `beef found: ${ids.filter((id) => id.startsWith('beef'))}`);
});

console.log('Local prices');

test('division localises WFP and TCB staples, own price wins, reset restores', () => {
  const byPriceId = (pid: string) => shoppableItems.find((i) => i.priceId === pid)!;
  const pangas = byPriceId('fish-pangas');
  const chicken = byPriceId('chicken-broiler');
  assert.ok(pangas && chicken, 'test items exist');
  const natPangas = getItemPrice(pangas)!;
  const national = new Map(shoppableItems.map((i) => [i.id, getItemPrice(i)]));
  setPriceContext('Rangpur', {});
  const rp = getItemPrice(pangas)!;
  // Sources change daily, so check the rule on whatever is localised today.
  const local = shoppableItems.map((i) => ({ i, p: getItemPrice(i) })).filter((x) => x.p?.area);
  assert.ok(local.length > 0, 'some foods follow the division');
  for (const { i, p } of local) {
    assert.equal(p!.area, 'Rangpur');
    assert.ok(p!.source === 'TCB' || p!.source === 'WFP', i.id + ' must stay an official price');
    assert.equal(p!.base?.avg, national.get(i.id)!.avg, i.id + ' keeps its national price as base');
  }
  // a food WFP does not track keeps its national price
  const rui = byPriceId('fish-rui-medium');
  assert.equal(getItemPrice(rui)!.avg, (setPriceContext(null, {}), getItemPrice(rui)!.avg));
  setPriceContext('Rangpur', { [pangas.id]: { price: 199, unit: 'kg', date: '2026-11-08' } });
  const mine = getItemPrice(pangas)!;
  assert.equal(mine.source, 'mine');
  assert.equal(mine.avg, 199);
  assert.equal(getOfficialPrice(pangas)!.avg, rp.avg);
  setPriceContext(null, {});
  assert.equal(getItemPrice(pangas)!.avg, natPangas.avg);
});

test('researched prices: every id, source and unit is valid, and beats hand estimates', () => {
  const r = researchedJson as { sources: Record<string, unknown>; items: Record<string, { min: number; max: number; unit: string; src: string }> };
  for (const [id, v] of Object.entries(r.items)) {
    assert.ok(getCatalogItem(id), 'unknown catalog id ' + id);
    assert.ok(r.sources[v.src], 'unknown source for ' + id);
    assert.ok(['kg', 'litre', 'dozen', 'hali', 'piece', 'bunch'].includes(v.unit), 'bad unit for ' + id);
    assert.ok(v.min > 0 && v.max >= v.min, 'bad range for ' + id);
  }
  // Which foods TCB/WFP cover changes from day to day and this test gates the daily
  // price job, so check the rule for every item instead of naming one food.
  for (const id of Object.keys(r.items)) {
    const p = getItemPrice(getCatalogItem(id)!)!;
    assert.ok(p.source === 'TCB' || p.source === 'WFP' || p.sourceUrl, 'expected an official or sourced price for ' + id);
  }
});

if (failures) {
  console.error(`\n${failures} test(s) failed`);
  process.exit(1);
}
console.log('\nAll tests passed');
