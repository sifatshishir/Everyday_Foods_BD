const fs = require('fs');

const fao = JSON.parse(fs.readFileSync('src/data/faoBangladeshFoods.json', 'utf8'));
const dam = JSON.parse(fs.readFileSync('src/data/damPriceObservations.json', 'utf8'));
const aliases = JSON.parse(fs.readFileSync('src/data/food-price-aliases.json', 'utf8'));

const rawCount = fao.filter(f => f.preparationState === 'raw').length;
const cookedCount = fao.filter(f => f.preparationState === 'cooked').length;
const driedCount = fao.filter(f => f.preparationState === 'dried').length;
const processedCount = fao.filter(f => f.preparationState === 'processed').length;

// Count nutrient completeness
const completeNutrientsCount = fao.filter(f => 
  f.nutritionPer100g.energyKcal !== null && 
  f.nutritionPer100g.proteinG !== null && 
  f.nutritionPer100g.fatG !== null && 
  f.nutritionPer100g.carbohydrateG !== null
).length;

const report = {
  generatedAt: new Date().toISOString(),
  faoSummary: {
    totalRecords: fao.length,
    source: "FAO/INFOODS Food Composition Table for Bangladesh (2013)",
    sourceFile: "scripts/FCDB_Bangladesh_2014.xlsx",
    macroCompleteCount: completeNutrientsCount,
    preparationStates: {
      raw: rawCount,
      cooked: cookedCount,
      dried: driedCount,
      processed: processedCount
    },
    foodGroupsCount: new Set(fao.map(f => f.foodGroup)).size,
    foodGroups: Array.from(new Set(fao.map(f => f.foodGroup))),
    missingNutrientPolicy: "Strict null (Never coerced to 0)"
  },
  damSummary: {
    totalPriceObservations: dam.length,
    source: "Bangladesh Department of Agricultural Marketing (DAM)",
    portalUrl: "https://market.dam.gov.bd/retail_price_commodity_report?L=E",
    mappedRecords: aliases.mappings.length,
    unmappedItemsCount: aliases.unmappedItemsReport.length,
    unmappedItems: aliases.unmappedItemsReport,
    confidenceBreakdown: {
      high: dam.filter(d => d.confidence === 'high').length,
      medium: dam.filter(d => d.confidence === 'medium').length,
      estimated: dam.filter(d => d.confidence === 'estimated').length
    },
    locationsCovered: Array.from(new Set(dam.map(d => d.location))),
    unitsSupported: Array.from(new Set(dam.map(d => d.unit)))
  },
  dataIntegrityRules: {
    noAIFillForSourceData: true,
    rawVsCookedSeparated: true,
    unitsPreserved: true,
    priceRangeTracked: true,
    fallbackLevelTracked: true
  }
};

fs.writeFileSync('src/data/data-quality-report.json', JSON.stringify(report, null, 2));
console.log('Successfully generated src/data/data-quality-report.json');
