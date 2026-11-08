import { CatalogItem, OutletType, OUTLET_LABELS, formatTaka, getItemPrice, toBnDigits } from '@/lib/catalog';
import { tcbReport } from '@/lib/prices';
import { Recipe, costOf, ingredientCandidates, recipeCost, recipes } from '@/lib/recipes';

// ───────────────────────── Inputs ─────────────────────────

export type PlanStyle = 'saving' | 'balanced' | 'comfortable';

export interface PlanInput {
  adults: number;
  children: number; // 3–12 years
  elderly: number;
  days: number;     // 1, 7, 30
  style: PlanStyle;
  /** Optional spending limit for the whole period (taka). */
  budget?: number;
  vegetarian: boolean; // no fish/meat; eggs and milk allowed
  noBeef: boolean;
  noMutton: boolean;
  seed: number;
  /** First day of the plan (YYYY-MM-DD). Set in shared links so the menu is identical. */
  start?: string;
}

export const DEFAULT_PLAN: PlanInput = {
  adults: 2, children: 1, elderly: 0, days: 7, style: 'balanced', vegetarian: false, noBeef: false, noMutton: false, seed: 1,
};

const PORTION = { adult: 1, child: 0.6, elderly: 0.85 };

/** People expressed as adult portions (a child eats ~60% of an adult portion). */
export const portions = (p: Pick<PlanInput, 'adults' | 'children' | 'elderly'>) =>
  Math.max(0.6, p.adults * PORTION.adult + p.children * PORTION.child + p.elderly * PORTION.elderly);

export const peopleCount = (p: Pick<PlanInput, 'adults' | 'children' | 'elderly'>) => p.adults + p.children + p.elderly;

export function planToQuery(p: PlanInput): string {
  const q = new URLSearchParams({
    a: String(p.adults), c: String(p.children), e: String(p.elderly), d: String(p.days), m: p.style, s: String(p.seed),
  });
  if (p.budget) q.set('b', String(p.budget));
  if (p.vegetarian) q.set('veg', '1');
  if (p.noBeef) q.set('nobeef', '1');
  if (p.noMutton) q.set('nomutton', '1');
  if (p.start) q.set('t', p.start);
  return q.toString();
}

export function planFromQuery(q: URLSearchParams): PlanInput {
  const int = (k: string, def: number, min: number, max: number) => {
    const v = Number(q.get(k));
    return Number.isFinite(v) && q.has(k) ? Math.min(max, Math.max(min, Math.round(v))) : def;
  };
  const style = q.get('m');
  return {
    adults: int('a', DEFAULT_PLAN.adults, 0, 20),
    children: int('c', DEFAULT_PLAN.children, 0, 20),
    elderly: int('e', DEFAULT_PLAN.elderly, 0, 20),
    days: int('d', DEFAULT_PLAN.days, 1, 31),
    style: style === 'saving' || style === 'comfortable' ? style : 'balanced',
    budget: q.has('b') ? int('b', 0, 0, 10_000_000) || undefined : undefined,
    vegetarian: q.get('veg') === '1',
    noBeef: q.get('nobeef') === '1',
    noMutton: q.get('nomutton') === '1',
    seed: int('s', 1, 1, 1_000_000),
    start: /^\d{4}-\d{2}-\d{2}$/.test(q.get('t') ?? '') ? q.get('t')! : undefined,
  };
}

// ───────────────────────── Recipe pools ─────────────────────────

const RICE_DISHES = new Set(['sada-bhat', 'sada-polao', 'tehari', 'moong-khichuri', 'bhuna-khichuri-chicken', 'panta-bhat', 'millet-khichuri']);
const byId = new Map(recipes.map((r) => [r.id, r]));
const RICE = byId.get('sada-bhat')!;
const RUTI = byId.get('ruti');
/** Does the dish already include a staple (rice, flour, bread, chira, oats…)? */
const hasStaple = (r: Recipe) =>
  r.ingredients.some((i) => !i.basic && ['rice_grains', 'bakery_snacks'].includes(ingredientCandidates(i)[0]?.category ?? ''));
const isDal = (r: Recipe) => r.type === 'veg' && r.tags.some((t) => t === 'dal' || t === 'ডাল');
const lunchDinner = (r: Recipe) => r.meals.includes('lunch') || r.meals.includes('dinner');

function allowed(r: Recipe, p: PlanInput) {
  const ids = r.ingredients.flatMap((i) => (i.id ? [i.id] : []));
  if (p.vegetarian && ['fish', 'chicken', 'meat'].includes(r.type)) return false;
  if (p.noBeef && ids.some((id) => id.startsWith('beef') || id === 'buffalo')) return false;
  if (p.noMutton && ids.some((id) => id === 'mutton' || id === 'lamb' || id === 'goat-kolija')) return false;
  return true;
}

// Plans only use dishes we can price (≥85% of ingredients by weight), so totals are real money.
const wellPriced = new Set(recipes.filter((r) => recipeCost(r).pricedShare >= 0.85).map((r) => r.id));

function pools(p: PlanInput) {
  const all = recipes.filter((r) => allowed(r, p));
  const priced = all.filter((r) => wellPriced.has(r.id));
  const ok = priced.length >= 20 ? priced : all;
  return {
    breakfast: ok.filter((r) => r.meals.includes('breakfast') && r.id !== 'ruti' && !['sweet', 'drink', 'meat', 'chicken'].includes(r.type) && r.timeMin <= 45),
    dal: ok.filter((r) => isDal(r) && lunchDinner(r) && !r.tags.includes('festive')),
    veg: ok.filter((r) => r.type === 'veg' && lunchDinner(r) && !isDal(r) && !RICE_DISHES.has(r.id) && r.id !== 'ruti' && r.serves >= 3),
    fish: ok.filter((r) => r.type === 'fish' && lunchDinner(r)),
    chicken: ok.filter((r) => r.type === 'chicken' && lunchDinner(r) && !RICE_DISHES.has(r.id) && r.id !== 'chicken-roast'),
    meat: ok.filter((r) => r.type === 'meat' && lunchDinner(r) && !RICE_DISHES.has(r.id) && r.id !== 'bot-bhuna'),
    egg: ok.filter((r) => r.type === 'egg' && lunchDinner(r)),
    treat: ok.filter((r) => ['tehari', 'bhuna-khichuri-chicken', 'chicken-roast'].includes(r.id)),
  };
}

/** Weekly protein rhythm for lunch, by style (7 slots, repeats for longer plans). */
const LUNCH_ROTATION: Record<PlanStyle, ('fish' | 'chicken' | 'meat' | 'egg' | 'dal')[]> = {
  saving: ['fish', 'egg', 'chicken', 'fish', 'egg', 'fish', 'dal'],
  balanced: ['fish', 'chicken', 'fish', 'egg', 'fish', 'chicken', 'meat'],
  comfortable: ['fish', 'chicken', 'meat', 'fish', 'chicken', 'fish', 'meat'],
};

// Small deterministic PRNG so the same inputs give the same plan (shareable links).
function rng(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

// ───────────────────────── Plan ─────────────────────────

export type Slot = 'breakfast' | 'lunch' | 'dinner';

export interface PlannedDish { recipe: Recipe; cost: number; pricedShare: number }
export interface PlannedMeal { slot: Slot; dishes: PlannedDish[]; cost: number }
export interface PlannedDay { index: number; date: Date; meals: PlannedMeal[]; cost: number; kcalPerAdult: number; proteinPerAdult: number }

export interface GroceryLine {
  item: CatalogItem;
  grams: number;
  cost: number | null;
  source: 'TCB' | 'WFP' | 'estimate' | null;
  outlet: OutletType;
}

export interface MealPlan {
  input: PlanInput;
  portions: number;
  days: PlannedDay[];
  total: number;
  perDay: number;
  perPersonPerDay: number;
  /** Share of total cost based on official TCB prices (rest are estimates). */
  tcbShare: number;
  /** Share (by weight) of ingredients that had any price at all. */
  pricedShare: number;
  overBudgetBy: number;
  grocery: GroceryLine[];
  priceDate: string;
}

function dish(recipe: Recipe, portionCount: number): PlannedDish {
  const c = recipeCost(recipe, portionCount);
  return { recipe, cost: c.total, pricedShare: c.pricedShare };
}

export function buildMealPlan(input: PlanInput): MealPlan {
  const pc = portions(input);
  const pool = pools(input);
  const rand = rng(input.seed * 7919 + input.days);
  const lastUsed = new Map<string, number>();
  const start = input.start ? new Date(`${input.start}T00:00:00`) : new Date();
  start.setHours(0, 0, 0, 0);

  // Cost band by style: saving → cheapest half, balanced → all but the priciest quarter,
  // comfortable → anything (and favours the upper half for main dishes).
  const perServing = new Map(recipes.map((r) => [r.id, recipeCost(r, pc).perServing]));
  type Band = 'cheap' | 'mid' | 'any' | 'upper';
  const pick = (list: Recipe[], day: number, gap = 3, band: Band = 'any'): Recipe | null => {
    if (!list.length) return null;
    const fresh = list.filter((r) => day - (lastUsed.get(r.id) ?? -99) > gap);
    let cands = [...(fresh.length ? fresh : list)].sort((a, b) => perServing.get(a.id)! - perServing.get(b.id)!);
    const n = cands.length;
    if (band === 'cheap') cands = cands.slice(0, Math.max(2, Math.ceil(n / 2)));
    else if (band === 'mid') cands = cands.slice(0, Math.max(2, Math.ceil(n * 0.75)));
    else if (band === 'upper') cands = cands.slice(Math.floor(n / 3));
    const r = cands[Math.floor(rand() * cands.length)];
    lastUsed.set(r.id, day);
    return r;
  };

  const mainBand: Band = input.style === 'saving' ? 'cheap' : input.style === 'balanced' ? 'mid' : 'upper';
  const sideBand: Band = input.style === 'saving' ? 'cheap' : input.style === 'balanced' ? 'mid' : 'any';
  const days: PlannedDay[] = [];
  for (let d = 0; d < input.days; d++) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + d);
    const meals: PlannedMeal[] = [];

    const bf = pick(pool.breakfast, d, 3, sideBand);
    // Side dishes like dim bhaji, bhorta or sobji are eaten with ruti — add it so breakfast is a full meal.
    if (bf) meals.push({ slot: 'breakfast', dishes: !hasStaple(bf) && RUTI ? [dish(RUTI, pc), dish(bf, pc)] : [dish(bf, pc)], cost: 0 });

    // Lunch: rice + protein + dal. Friday may be a one-pot treat when the style allows.
    const isFriday = date.getDay() === 5;
    const lunch: PlannedDish[] = [];
    if (isFriday && input.style !== 'saving' && pool.treat.length && !input.vegetarian) {
      lunch.push(dish(pick(pool.treat, d, 6, 'any')!, pc));
    } else {
      let kind = LUNCH_ROTATION[input.style][d % 7];
      if (input.vegetarian && kind !== 'egg') kind = 'dal';
      if (kind === 'meat' && !pool.meat.length) kind = 'chicken';
      const proteinPool = kind === 'dal' ? pool.egg : pool[kind];
      const main = pick(proteinPool.length ? proteinPool : pool.egg, d, 3, mainBand);
      lunch.push(dish(RICE, pc));
      if (main) lunch.push(dish(main, pc));
      const dal = pick(pool.dal, d, 1, sideBand);
      if (dal) lunch.push(dish(dal, pc));
    }
    meals.push({ slot: 'lunch', dishes: lunch, cost: 0 });

    // Dinner: rice + vegetable/bhorta (+ a light protein unless saving).
    const dinner: PlannedDish[] = [dish(RICE, pc)];
    const veg = pick(pool.veg, d, 2, sideBand);
    if (veg) dinner.push(dish(veg, pc));
    if (input.style !== 'saving') {
      const light = pick([...pool.egg, ...pool.fish.filter((r) => r.timeMin <= 35)], d, 3, input.style === 'balanced' ? 'cheap' : 'mid');
      if (light) dinner.push(dish(light, pc));
    } else {
      const dal = pick(pool.dal, d, 1, 'cheap');
      if (dal) dinner.push(dish(dal, pc));
    }
    meals.push({ slot: 'dinner', dishes: dinner, cost: 0 });

    for (const m of meals) m.cost = m.dishes.reduce((s, x) => s + x.cost, 0);
    const kcal = meals.flatMap((m) => m.dishes).reduce((s, x) => s + (x.recipe.nutritionPerServing.kcal ?? 0), 0);
    const protein = meals.flatMap((m) => m.dishes).reduce((s, x) => s + (x.recipe.nutritionPerServing.protein ?? 0), 0);
    days.push({ index: d, date, meals, cost: meals.reduce((s, m) => s + m.cost, 0), kcalPerAdult: Math.round(kcal), proteinPerAdult: Math.round(protein) });
  }

  // Fit to budget: swap the most expensive protein dishes for the cheapest ones until it fits.
  const total = () => days.reduce((s, d) => s + d.cost, 0);
  if (input.budget && total() > input.budget) {
    const cheapMains = [...pool.egg, ...pool.fish, ...pool.chicken]
      .map((r) => dish(r, pc))
      .sort((a, b) => a.cost - b.cost)
      .slice(0, 4);
    for (let guard = 0; guard < 200 && total() > input.budget; guard++) {
      let worst: { day: PlannedDay; meal: PlannedMeal; i: number } | null = null;
      for (const day of days) for (const meal of day.meals) meal.dishes.forEach((x, i) => {
        if (['fish', 'chicken', 'meat'].includes(x.recipe.type) && (!worst || x.cost > worst.meal.dishes[worst.i].cost)) worst = { day, meal, i };
      });
      if (!worst) break;
      const w = worst as { day: PlannedDay; meal: PlannedMeal; i: number };
      const current = w.meal.dishes[w.i];
      const swap = cheapMains[guard % cheapMains.length];
      if (!swap || swap.cost >= current.cost) {
        // Nothing cheaper — drop dinner's extra protein instead.
        const dinner = w.day.meals.find((m) => m.slot === 'dinner');
        const extra = dinner?.dishes.findIndex((x, i) => i >= 2 && x.recipe.type !== 'veg');
        if (dinner && extra !== undefined && extra >= 0) dinner.dishes.splice(extra, 1);
        else break;
      } else {
        w.meal.dishes[w.i] = swap;
      }
      for (const m of w.day.meals) m.cost = m.dishes.reduce((s, x) => s + x.cost, 0);
      for (const day of days) day.cost = day.meals.reduce((s, m) => s + m.cost, 0);
    }
  }

  // Grocery list: add up every ingredient across the plan.
  const grams = new Map<string, { item: CatalogItem; grams: number }>();
  for (const day of days) for (const meal of day.meals) for (const x of meal.dishes) {
    for (const line of recipeCost(x.recipe, pc).lines) {
      const item = line.item ?? ingredientCandidates(line.ingredient)[0];
      if (!item) continue;
      const g = (line.ingredient.grams * pc) / x.recipe.serves;
      const cur = grams.get(item.id) ?? { item, grams: 0 };
      cur.grams += g;
      grams.set(item.id, cur);
    }
  }
  const grocery: GroceryLine[] = [...grams.values()]
    .map(({ item, grams: g }) => {
      const c = costOf(item, g);
      return { item, grams: g, cost: c ? Math.round(c.taka) : null, source: c?.source ?? null, outlet: item.bestValueOutlet };
    })
    .sort((a, b) => (b.cost ?? 0) - (a.cost ?? 0));

  const sum = Math.round(total());
  const tcbCost = grocery.filter((g) => g.source === 'TCB').reduce((s, g) => s + (g.cost ?? 0), 0);
  const groceryCost = grocery.reduce((s, g) => s + (g.cost ?? 0), 0);
  const allGrams = grocery.reduce((s, g) => s + g.grams, 0);
  const pricedGrams = grocery.filter((g) => g.cost !== null).reduce((s, g) => s + g.grams, 0);
  return {
    input,
    portions: pc,
    days,
    total: sum,
    perDay: Math.round(sum / input.days),
    perPersonPerDay: Math.round(sum / input.days / Math.max(1, peopleCount(input))),
    tcbShare: groceryCost ? tcbCost / groceryCost : 0,
    pricedShare: allGrams ? pricedGrams / allGrams : 0,
    overBudgetBy: input.budget ? Math.max(0, sum - input.budget) : 0,
    grocery,
    priceDate: tcbReport.reportDate,
  };
}

// ───────────────────────── Display helpers ─────────────────────────

export const SLOT_LABELS: Record<Slot, { en: string; bn: string }> = {
  breakfast: { en: 'Breakfast', bn: 'সকাল' },
  lunch: { en: 'Lunch', bn: 'দুপুর' },
  dinner: { en: 'Dinner', bn: 'রাত' },
};

const BN_DAYS = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
const EN_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const dayName = (d: Date, lang: 'bn' | 'en') => (lang === 'bn' ? BN_DAYS : EN_DAYS)[d.getDay()];

/** "1.5 kg", "18 pcs (1.5 dozen)", "750 ml" — how much to buy. */
export function buyQuantity(line: GroceryLine, lang: 'bn' | 'en'): string {
  const p = getItemPrice(line.item);
  const bn = lang === 'bn';
  const n = (v: number) => (bn ? toBnDigits(v) : String(v));
  if (p && (p.unit === 'dozen' || p.unit === 'hali')) {
    const pieceG = line.item.category === 'eggs' ? 50 : 40;
    const pcs = Math.max(1, Math.ceil(line.grams / pieceG));
    return bn ? `${n(pcs)}টি` : `${pcs} pcs`;
  }
  const liquid = p?.unit === 'litre' || line.item.category === 'oils_fats' || line.item.id === 'milk';
  if (line.grams >= 1000) {
    const v = Math.ceil((line.grams / 1000) * 4) / 4; // round up to ¼ kg / ¼ L
    return `${n(v)} ${liquid ? (bn ? 'লিটার' : 'L') : bn ? 'কেজি' : 'kg'}`;
  }
  const v = line.grams >= 100 ? Math.ceil(line.grams / 50) * 50 : Math.ceil(line.grams / 5) * 5;
  return `${n(v)} ${liquid ? (bn ? 'মিলি' : 'ml') : bn ? 'গ্রাম' : 'g'}`;
}

export function outletGroup(o: OutletType) {
  return OUTLET_LABELS[o].group;
}

/** Plain-text plan for WhatsApp / Messenger, in Bangla or English. */
export function planShareText(plan: MealPlan, lang: 'bn' | 'en', url: string): string {
  const bn = lang === 'bn';
  const p = plan.input;
  const who = bn
    ? [p.adults && `${toBnDigits(p.adults)} জন বড়`, p.children && `${toBnDigits(p.children)} শিশু`, p.elderly && `${toBnDigits(p.elderly)} বয়স্ক`].filter(Boolean).join(', ')
    : [p.adults && `${p.adults} adult${p.adults > 1 ? 's' : ''}`, p.children && `${p.children} child${p.children > 1 ? 'ren' : ''}`, p.elderly && `${p.elderly} elderly`].filter(Boolean).join(', ');
  const lines: string[] = [];
  lines.push(bn ? `🍽️ খাবারের পরিকল্পনা — ${toBnDigits(p.days)} দিন (${who})` : `🍽️ Meal plan — ${p.days} day${p.days > 1 ? 's' : ''} (${who})`);
  lines.push(
    bn
      ? `💰 মোট আনুমানিক বাজার খরচ ${formatTaka(plan.total, 'bn')} • দিনে ${formatTaka(plan.perDay, 'bn')} • জনপ্রতি দিনে ${formatTaka(plan.perPersonPerDay, 'bn')}`
      : `💰 Estimated grocery cost ${formatTaka(plan.total, 'en')} • ${formatTaka(plan.perDay, 'en')}/day • ${formatTaka(plan.perPersonPerDay, 'en')} per person/day`,
  );
  lines.push(bn ? `(টিসিবি ঢাকা বাজারদর, ${plan.priceDate})` : `(TCB Dhaka retail prices, ${plan.priceDate})`);
  lines.push('');
  for (const day of plan.days.slice(0, 7)) {
    lines.push(`📅 ${dayName(day.date, lang)}`);
    for (const meal of day.meals) {
      const names = meal.dishes.map((x) => (bn ? x.recipe.nameBn : x.recipe.nameEn)).join(', ');
      lines.push(`• ${bn ? SLOT_LABELS[meal.slot].bn : SLOT_LABELS[meal.slot].en}: ${names}`);
    }
  }
  if (plan.days.length > 7) lines.push(bn ? `…আরও ${toBnDigits(plan.days.length - 7)} দিন` : `…and ${plan.days.length - 7} more days`);
  lines.push('');
  lines.push(bn ? `পুরো পরিকল্পনা ও বাজারের তালিকা: ${url}` : `Full plan and shopping list: ${url}`);
  return lines.join('\n');
}

/** Today's date as YYYY-MM-DD in local time. */
export const todayISO = () => {
  const t = new Date();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
};
