const { FoodService, PriceService, NutritionService, ValueService } = require('../src/lib/foodServices');
const { generateWeeklyPlan, calculateInteractiveBudget, generateGroceryListFromPlan } = require('../src/lib/planEngine');
const faoFoods = require('../src/data/faoBangladeshFoods.json');
const damPrices = require('../src/data/damPriceObservations.json');

console.log('====================================================');
console.log('EVERYDAY FOODS BD - COMPREHENSIVE DATA & ENGINE TEST');
console.log('====================================================\n');

// 1. DATASET STATS
console.log('--- 1. DATASET STATS ---');
console.log('Total FAO Canonical Foods:', faoFoods.length);
const rawCount = faoFoods.filter(f => f.preparationState === 'raw').length;
const cookedCount = faoFoods.filter(f => f.preparationState === 'cooked').length;
const driedCount = faoFoods.filter(f => f.preparationState === 'dried').length;
console.log(`Raw: ${rawCount} | Cooked: ${cookedCount} | Dried: ${driedCount}`);
console.log('Total DAM Retail Price Observations:', damPrices.length);

// 2. SEARCH & ALIAS TEST
console.log('\n--- 2. BANGLA + ENGLISH SEARCH RESOLUTION ---');
const testQueries = ['Broiler Chicken', 'ব্রয়লার', 'মুরগি', 'Rui', 'রুই মাছ', 'masoor dal', 'মসুর ডাল', 'লাউ'];
testQueries.forEach(q => {
  const res = FoodService.searchFoods(q);
  console.log(`Query: "${q}" -> Found ${res.length} matches. Top pick: ${res[0] ? `${res[0].name} (${res[0].nameBn})` : 'None'}`);
});

// 3. RAW VS COOKED NUTRITION TEST
console.log('\n--- 3. RAW VS COOKED NUTRITION DIFFERENTIATION ---');
const rawRice = faoFoods.find(f => f.nameEn.includes('Rice, BR-28, parboiled, milled, raw'));
const cookedRice = faoFoods.find(f => f.nameEn.includes('Rice, BR-28, boiled*'));
console.log('Raw Rice (100g):', rawRice ? `${rawRice.nutritionPer100g.energyKcal} kcal, ${rawRice.nutritionPer100g.proteinG}g protein` : 'Not found');
console.log('Cooked Rice/Bhat (100g):', cookedRice ? `${cookedRice.nutritionPer100g.energyKcal} kcal, ${cookedRice.nutritionPer100g.proteinG}g protein` : 'Not found');

// 4. PRICE OBSERVATION & FRESHNESS TEST
console.log('\n--- 4. PRICE SERVICE & BENCHMARKS ---');
const priceCheckItems = ['chicken-broiler', 'chicken-sonali', 'egg-farm-red', 'fish-rui-medium', 'potato-regular', 'rice-aman-fine'];
priceCheckItems.forEach(id => {
  const p = PriceService.getPriceDisplay(id);
  console.log(`Food [${id}] -> Price: ৳${p.priceAvg} / ${p.unit} | Source: ${p.sourceName} | Freshness: ${p.freshnessLabel}`);
});

// 5. FOOD VALUE SCORE TEST (Protein per Taka)
console.log('\n--- 5. VALUE SCORES (PROTEIN PER TAKA) ---');
['chicken-broiler', 'egg-farm-red', 'dal-masoor-desi', 'fish-rui-medium', 'fish-tilapia'].forEach(id => {
  const score = ValueService.calculateValueScore(id);
  console.log(`[${score.foodName}]: ${score.proteinPerTaka}g protein per ৳100 (${score.valueRating}) -> ${score.explanation}`);
});

// 6. DETERMINISTIC PLAN ENGINE TEST (Various Household Sizes)
console.log('\n--- 6. DETERMINISTIC PLAN ENGINE & BUDGET OPTIMIZER ---');
const profiles = [
  { name: '1 Person (Bachelor)', adultsCount: 1, childrenCount: 0, elderlyCount: 0, isVegetarian: false, weeklyBudget: 1500, avoidedFoodIds: [], cookingStylePreference: 'balanced', id: 'p1', dietaryRestrictions: [], favouriteFoodIds: [] },
  { name: '2 People (Couple)', adultsCount: 2, childrenCount: 0, elderlyCount: 0, isVegetarian: false, weeklyBudget: 3000, avoidedFoodIds: [], cookingStylePreference: 'balanced', id: 'p2', dietaryRestrictions: [], favouriteFoodIds: [] },
  { name: '4 People (Family)', adultsCount: 2, childrenCount: 2, elderlyCount: 0, isVegetarian: false, weeklyBudget: 5500, avoidedFoodIds: [], cookingStylePreference: 'balanced', id: 'p4', dietaryRestrictions: [], favouriteFoodIds: [] },
];

profiles.forEach(p => {
  const plan = generateWeeklyPlan(p, 7);
  const grocery = generateGroceryListFromPlan(plan);
  const totalGroceryCost = grocery.reduce((acc, item) => acc + item.estimatedCostBDT, 0);
  console.log(`Profile [${p.name}]: Plan Cost: ৳${plan.totalEstimatedCostBDT} | Grocery Items: ${grocery.length} | Aggregated Grocery Cost: ৳${totalGroceryCost}`);
});

// 7. BUDGET CALCULATION & SMART SUBSTITUTION TEST
console.log('\n--- 7. BUDGET CALCULATOR & DATA-DRIVEN SUBSTITUTIONS ---');
const bPlanUnder = calculateInteractiveBudget(4, 7, 6000, 'balanced', 'kacha_bazar');
console.log(`Budget ৳6000 (Target) -> Estimated Cost: ৳${bPlanUnder.totalEstimatedCostBDT} (Surplus: ৳${bPlanUnder.savingsOrSurplusBDT})`);
console.log('Tips:', bPlanUnder.moneySavingTips[0].tip);

const bPlanOver = calculateInteractiveBudget(4, 7, 3500, 'meat_heavy', 'supershop');
console.log(`Budget ৳3500 (Tight Meat Heavy) -> Estimated Cost: ৳${bPlanOver.totalEstimatedCostBDT} (Deficit: ৳${bPlanOver.savingsOrSurplusBDT})`);
console.log('Deficit Substitution Tip:', bPlanOver.moneySavingTips[0].tip);

console.log('\n====================================================');
console.log('ALL TESTS EXECUTED SUCCESSFULLY!');
console.log('====================================================');
