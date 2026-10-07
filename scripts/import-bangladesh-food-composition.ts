const xlsx = require('xlsx');
const fs = require('fs');

const wb = xlsx.readFile('scripts/FCDB_Bangladesh_2014.xlsx');
const sheet = wb.Sheets['UserDB_Main_table'];
const rawData = xlsx.utils.sheet_to_json(sheet, { header: 1 });

console.log('Total rows in UserDB_Main_table:', rawData.length);

// Column map from Row 0:
// 0: Code, 1: Foodname in English, 2: Foodname in Bengali, 3: Scientific name, 4: Source/BiblioID, 5: EDIBLE
// 6: ENERC (kcal), 7: WATER (g), 8: PROT (g), 9: FATCE (g), 10: CHOAVLDF (g), 11: FIBTG (g), 12: ASH (g)
// 13: CA (mg), 14: FE (mg), 15: MG (mg), 16: P (mg), 17: K (mg), 18: NA (mg), 19: ZN (mg), 20: CU (mg)
// 21: VITA_RAE (mcg), 22: RETOL (mcg), 23: CARTBEQ (mcg), 24: CARTA (mcg), 25: CARTB (mcg), 26: CRYPX (mcg)
// 27: VITD (mcg), 28: VITE (mg), 29: THIA (mg), 30: RIBF (mg), 31: NIAEQ (mg), 32: NIA (mg), 33: NIATRP (mg)
// 34: VITB6A (mg), 35: FOL (mcg), 36: ASCL (mg) [Vit C]

function parseNum(val) {
  if (val === null || val === undefined || val === '' || val === '-' || val === '[]' || val === 'Tr' || val === 'tr') {
    return null;
  }
  if (typeof val === 'number') return isNaN(val) ? null : Number(val.toFixed(2));
  let str = String(val).trim();
  // Handle (324)1360 energy format -> take the kcal in parens or first number
  const parenMatch = str.match(/\(([0-9.]+)\)/);
  if (parenMatch) return Number(parseFloat(parenMatch[1]).toFixed(2));
  // Remove brackets e.g. [12.3]
  str = str.replace(/[\[\]]/g, '').trim();
  const num = parseFloat(str);
  return isNaN(num) ? null : Number(num.toFixed(2));
}

let currentCategory = 'Miscellaneous';
const items = [];

for (let r = 2; r < rawData.length; r++) {
  const row = rawData[r];
  if (!row || !row[0]) continue;
  const col0 = String(row[0]).trim();

  // Category header row: e.g. "01 Cereals and their products "
  if (col0.match(/^\d{2}\s/)) {
    currentCategory = col0.replace(/^\d{2}\s+/, '').trim();
    continue;
  }

  // Food row: starts with "01_0001", "02_0015", etc.
  if (col0.match(/^\d{2}_\d{4}/)) {
    const code = col0;
    const nameEn = row[1] ? String(row[1]).trim() : '';
    const nameBn = row[2] ? String(row[2]).trim() : '';
    const scientificName = row[3] ? String(row[3]).trim() : null;
    const sourceRef = row[4] ? String(row[4]).trim() : 'FAO/INFOODS FCTB 2013';
    const ediblePortion = parseNum(row[5]);

    // Parse preparation state from name
    const lowerEn = nameEn.toLowerCase();
    let prepState = 'raw';
    if (lowerEn.includes('cooked') || lowerEn.includes('boiled') || lowerEn.includes('fried') || lowerEn.includes('roasted') || lowerEn.includes('baked')) {
      prepState = 'cooked';
    } else if (lowerEn.includes('dried') || lowerEn.includes('dry')) {
      prepState = 'dried';
    } else if (lowerEn.includes('canned') || lowerEn.includes('processed')) {
      prepState = 'processed';
    }

    const energyKcal = parseNum(row[6]);
    const waterG = parseNum(row[7]);
    const proteinG = parseNum(row[8]);
    const fatG = parseNum(row[9]);
    const carbohydrateG = parseNum(row[10]);
    const fiberG = parseNum(row[11]);
    const ashG = parseNum(row[12]);
    const calciumMg = parseNum(row[13]);
    const ironMg = parseNum(row[14]);
    const magnesiumMg = parseNum(row[15]);
    const phosphorusMg = parseNum(row[16]);
    const potassiumMg = parseNum(row[17]);
    const sodiumMg = parseNum(row[18]);
    const zincMg = parseNum(row[19]);
    const copperMg = parseNum(row[20]);
    const vitaminAMcg = parseNum(row[21]);
    const retinolMcg = parseNum(row[22]);
    const betaCaroteneMcg = parseNum(row[23]);
    const vitaminDMcg = parseNum(row[27]);
    const vitaminEMg = parseNum(row[28]);
    const thiaminMg = parseNum(row[29]);
    const riboflavinMg = parseNum(row[30]);
    const niacinMg = parseNum(row[31]);
    const vitaminB6Mg = parseNum(row[34]);
    const folateMcg = parseNum(row[35]);
    const vitaminCMg = parseNum(row[36]);

    // Generate canonical ID
    const cleanId = nameEn
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
    const canonicalId = `fao_${code}_${cleanId.slice(0, 40)}`;

    items.push({
      faoCode: code,
      canonicalId,
      nameEn,
      nameBn,
      scientificName,
      foodGroup: currentCategory,
      preparationState: prepState,
      ediblePortion,
      nutritionPer100g: {
        energyKcal,
        waterG,
        proteinG,
        fatG,
        carbohydrateG,
        fiberG,
        ashG,
        calciumMg,
        ironMg,
        magnesiumMg,
        phosphorusMg,
        potassiumMg,
        sodiumMg,
        zincMg,
        copperMg,
        vitaminAMcg,
        retinolMcg,
        betaCaroteneMcg,
        vitaminDMcg,
        vitaminEMg,
        thiaminMg,
        riboflavinMg,
        niacinMg,
        vitaminB6Mg,
        folateMcg,
        vitaminCMg
      },
      source: 'FAO/INFOODS Food Composition Table for Bangladesh (2013)',
      sourceReference: sourceRef
    });
  }
}

console.log(`Successfully extracted ${items.length} canonical food items!`);

// Summary of preparation states
const prepStats = {};
items.forEach(it => { prepStats[it.preparationState] = (prepStats[it.preparationState] || 0) + 1; });
console.log('Preparation states breakdown:', prepStats);

// Write to JSON
fs.writeFileSync('src/data/faoBangladeshFoods.json', JSON.stringify(items, null, 2));
console.log('Saved src/data/faoBangladeshFoods.json');
