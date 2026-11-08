#!/usr/bin/env node
/**
 * Generates a photo-style picture for every food and recipe with a LOCAL ComfyUI
 * (free, runs on your own GPU) and saves small WebP files the app shows.
 *
 *   node scripts/generate-images.mjs                 # everything missing
 *   node scripts/generate-images.mjs --only potato,hilsa,recipe:dim-alu-jhol
 *   node scripts/generate-images.mjs --kind recipes --force
 *   node scripts/generate-images.mjs --manifest      # just rebuild src/data/images.json
 *
 * Model: RealVisXL V5.0 (SDXL, photorealistic). Images are AI illustrations, and the
 * app labels them as such. Set COMFY_URL to use another ComfyUI address.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const COMFY = process.env.COMFY_URL ?? 'http://127.0.0.1:8188';
const MODEL = 'RealVisXL_V5.0_fp16.safetensors';
const OUT = { foods: path.join(ROOT, 'public/images/foods'), recipes: path.join(ROOT, 'public/images/recipes') };
const MANIFEST = path.join(ROOT, 'src/data/images.json');
const SIZE = 640; // saved size (px); generated at 1024

const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/catalog.json'), 'utf8'));
const recipes = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/recipes.json'), 'utf8'));
const itemById = new Map(catalog.items.map((i) => [i.id, i]));

// ───────────────────────── Prompts ─────────────────────────

const PHOTO = 'professional food photography, natural soft daylight, shallow depth of field, sharp focus, high detail, realistic texture, 50mm lens';
const NEGATIVE =
  'text, words, letters, writing, watermark, logo, label, brand name, signature, people, person, hands, fingers, face, cartoon, anime, illustration, painting, drawing, sketch, 3d render, cgi, plastic look, blurry, lowres, jpeg artifacts, deformed, duplicate, cropped, oversaturated, ugly, rotten, dirty';

/** "Anchovy, Gangetic hairfin, dried" → "Gangetic hairfin anchovy, dried" (closer to plain English). */
function cleanName(name) {
  let n = name.replace(/\*/g, '').replace(/\((?:packet|loose|bottle)[^)]*\)/gi, '');
  n = n.replace(/,?\s*(without bones|eyes included|with bones|edible portion|raw \(without skin\)|without skin|raw|boneless)\b/gi, '');
  n = n.replace(/\s+/g, ' ').replace(/\s*,\s*$/, '').trim();
  let parts = n.split(',').map((s) => s.trim()).filter(Boolean);
  parts = parts.filter((p, i) => i === 0 || !/%|\bfarmed\b|\bfat\b|\bmilled\b|\bimported\b|\blocal\b/i.test(p));
  parts = parts.map((p) => p.replace(/^Leaves (\w+)/i, '$1 leaves').replace(/combined species\s*/i, ''));
  if (parts.length >= 2 && /^leaves$/i.test(parts[1])) parts = [`${parts[0]} leaves`, ...parts.slice(2)];
  // Colour / variety qualifier → adjective: "Amaranth leaves, red" → "red amaranth leaves", "Potato, Diamond" → "Diamond potato".
  if (parts.length >= 2 && !/dried|whole|split|ground|powder|fresh|ripe|mature|boiled|cooked|parboiled|seeds?\b|flour/i.test(parts[1])) {
    return [`${parts[1]} ${parts[0].toLowerCase()}`, ...parts.slice(2)].join(', ');
  }
  return parts.join(', ');
}

/** A romanised local name helps the model for Bangladeshi items (ilish, boal, pui shak…). */
function localName(item) {
  const a = (item.aliases ?? []).find((x) => /^[a-z][a-z\s-]+$/i.test(x) && x.length > 2 && !item.nameEn.toLowerCase().includes(x.toLowerCase()));
  return a ? ` (Bangladeshi "${a}")` : '';
}

const SCENES = {
  fish: (n) => `fresh whole raw ${n}${/fish|mach/i.test(n) ? '' : ' fish'}, freshly caught Bangladeshi river fish, glistening scales, laid on a green banana leaf on a wet wooden board at a fish market`,
  dry_fish: (n) => `${n}, sun-dried shutki: stiff shriveled brownish-golden dried fish, not fresh, piled on a woven bamboo mat at a dry fish market`,
  meat: (n) => `fresh raw ${n}, butcher cut pieces on a wooden chopping board, Bangladeshi kitchen`,
  poultry: (n) => `raw uncooked ${n}, plucked and cleaned, pale pink raw skin, not cooked, not roasted, on a wooden chopping board`,
  eggs: (n) => `a few whole ${n} in a small woven bamboo basket, one cracked egg nearby`,
  vegetables: (n) => `fresh raw ${n}, Bangladeshi vegetable, heaped in a woven bamboo basket at a village bazar`,
  leafy_greens: (n) => `fresh bunch of ${n}, leafy green vegetable (shak) tied with jute string, on a bamboo tray at a Bangladeshi bazar`,
  roots_tubers: (n) => `fresh raw ${n}, freshly dug with a little soil, in a jute sack basket`,
  fruits: (n) => `fresh ripe ${n}, whole and one cut open, on a rustic wooden table`,
  rice_grains: (n) => `uncooked ${n} in a clay bowl and spilling onto a jute cloth, close-up of the grains`,
  pulses: (n) => `uncooked ${n} (dal) in a brass bowl with a wooden scoop, close-up of the grains`,
  nuts_seeds: (n) => `${n} in a small wooden bowl, close-up`,
  spices: (n) => `${n}, Bangladeshi cooking spice in a small clay bowl, close-up, warm light`,
  oils_fats: (n) => `${n} in a small clear glass bowl, no bottle, no label, beside its source ingredient`,
  sweeteners: (n) => `${n} in a small ceramic bowl with a spoon`,
  dairy: (n) => `${n} in a plain glass or clay pot, no packaging`,
  sweets: (n) => `${n}, traditional Bangladeshi sweet (mishti), served on a small plate`,
  bakery_snacks: (n) => `${n}, freshly served on a plate, plain without packaging`,
  beverages: (n) => `a glass or cup of ${n}, served on a wooden table`,
  packaged: (n) => `${n}, only the food itself served in a plain white bowl, no packaging, no box, no bottle, no label`,
  baby_food: (n) => `${n} prepared in a small baby bowl with a spoon`,
  prepared: (n) => `${n}, Bangladeshi home-cooked food on a plate`,
};

const SHELLFISH = (n) => `fresh raw ${n}, whole shellfish with shells, laid on a green banana leaf on a wet wooden board at a Bangladeshi fish market`;

/** Hand-written subjects where the food-table name misleads the model. */
const HINTS = {
  'masoor-dal': 'orange-red split masoor lentils (masoor dal)',
  'lal-shak': 'red amaranth leaves (lal shak) with green-edged crimson leaves and thin stems',
  'data-shak': 'green amaranth leaves (data shak) with tender stems',
  'pui-shak': 'Malabar spinach (pui shak) with thick glossy heart-shaped leaves and red-green stems',
  'kolmi-shak': 'water spinach (kolmi shak) with long hollow stems and arrow-shaped leaves',
  'moong-dal': 'yellow split moong dal',
  'khesari-dal': 'pale yellow split grass pea lentils (khesari dal)',
  'mashkalai-dal': 'split black gram (mashkalai dal), white inside with black skin',
  chola: 'whole brown chickpeas (Bengal gram, chola)',
  shing: 'live stinging catfish (shing mach), dark slender catfish',
  magur: 'walking catfish (magur mach), dark grey slender catfish',
  koi: 'climbing perch fish (koi mach), small greenish-gold fish',
  'bagda-chingri': 'giant tiger prawns (bagda chingri) with dark striped shells',
  'golda-chingri': 'giant freshwater river prawns (golda chingri) with long blue claws',
  kachkola: 'green unripe cooking plantains (kachkola)',
  dherosh: 'fresh green okra pods (dherosh)',
  'snack-dalmut': 'dalmut, crunchy fried spiced lentil and peanut snack mix',
  'sweets-chomchom': 'chomchom, oval elongated pinkish-brown Bangladeshi milk sweets dusted with grated mawa',
  'sweets-kalojam': 'kalojam, very dark brown almost black fried milk-ball sweets soaked in sugar syrup',
  'sweets-rasmalai': 'rasmalai, soft flat white cheese dumplings floating in thick saffron cream milk',
  'sweets-halwa': 'suji halwa, golden semolina halwa garnished with almonds and raisins in a bowl',
  'sweets-firni': 'firni, creamy ground-rice pudding set in small clay bowls, topped with pistachio',
  'sweets-ice-cream': 'scoops of vanilla and mango ice cream in a glass bowl',
  'milk-uht': 'a glass of milk beside a plain white unlabeled milk carton',
  'shutki-loitta': 'dried Bombay duck fish (loitta shutki), long pale shriveled dried fish hanging on a bamboo rack',
  'shutki-chhuri': 'dried ribbonfish (chhuri shutki), long thin silvery ribbon-shaped dried fish',
  'shutki-chingri': 'small dried orange-pink shrimp (chingri shutki) in a pile',
  'shutki-mola': 'tiny dried small fish (mola and kachki shutki) in a pile',
  'shutki-shidol': 'shidol shutki, fermented dried fish paste shaped into brownish balls',
  'shutki-nona-ilish': 'salt-cured hilsa fish steaks (nona ilish) coated in coarse salt',
  'fish-chingri-chapda': 'small raw freshwater prawns (chapda chingri), grey translucent shells',
  'beef-liver': 'a large whole raw beef liver lobe and thick slices, smooth glossy dark maroon organ meat',
  'chicken-liver': 'whole raw chicken livers, smooth glossy dark maroon liver lobes, soft organ meat, not muscle meat',
  'lamb-mutton-liver-raw': 'whole raw mutton liver lobes, smooth glossy dark maroon organ meat, not muscle meat',
  'goat-kolija': 'whole raw goat liver lobes, smooth glossy dark maroon organ meat, not muscle meat',
  'beef-bot': 'raw beef tripe (bot), pale cream honeycomb-textured tripe pieces',
  'beef-paya': 'raw cow feet trotters with hooves, cut into chunks, skin on, bony',
  'lotus-seeds-green': 'fresh green lotus seed pod with green seeds in its holes',
  'mayonnaise-salted': 'creamy white mayonnaise in a small white bowl',
  'baking-powder': 'white baking powder in a small bowl with a measuring spoon',
  'fish-tuna-canned': 'flaked canned tuna in a small bowl',
  'ready-firni-mix': 'firni rice pudding set in small clay bowls',
  'baking-vinegar': 'clear vinegar in a small glass bowl',
  'baking-cornflour': 'fine white cornflour in a bowl beside a corn cob',
  'baking-yeast': 'dry active yeast granules in a small bowl',
  'chicken-broiler': 'whole raw broiler chicken, plucked',
  'chicken-sonali': 'whole raw sonali chicken, plucked, lean with yellowish skin',
  'chicken-deshi': 'whole raw deshi country chicken, plucked, small and lean',
  'chicken-layer': 'whole raw layer hen, plucked',
  'chicken-quail': 'raw plucked dressed quails',
  'chicken-turkey': 'whole raw plucked turkey',
  'red-gram-split-dried': 'dry uncooked yellow split pigeon peas (arhar dal), raw dry lentils, not cooked',
  'dal-masoor-imported': 'orange-red split masoor lentils (masoor dal), bold grain',
  'dal-masoor-medium': 'orange-red split masoor lentils (masoor dal)',
  'chira': 'dry flattened rice flakes (chira, poha), thin flat irregular white flakes, uncooked',
  khoi: 'popped rice (khoi), white puffed popcorn-like rice',
  'muri': 'a heap of puffed rice (muri), very light airy crispy white puffed grains, like rice krispies',
  'noodles-instant': 'a block of dry instant noodles beside a bowl of cooked noodles',
  'mankochu': 'giant taro root (mankochu), a huge thick brown hairy elongated tuber, cut showing white flesh',
  'spice-meat-masala': 'dark brown meat masala spice powder',
  honey: 'golden honey in a glass bowl with a wooden honey dipper',
  'khejur-gur': 'date palm jaggery (khejur gur), dark brown round jaggery cakes',
  'jagggery-liquid-date-palm': 'liquid date palm jaggery (jhola gur), thick dark amber syrup in a clay pot',
  salt: 'fine white table salt in a small bowl',
  'sugar-packet': 'white granulated sugar in a bowl',
  'salt-rock': 'black salt (bit lobon), dark pinkish rock crystals and powder',
  data: 'thick green amaranth stems (data) cut and tied in bundles',
  'bean-scarlet-runner': 'flat green runner bean pods',
  'lemon-peel': 'fresh lime peel zest strips',
  'veg-kachur-loti': 'taro stolons (kochur loti), long thin green runners tied in bundles',
  'veg-thor': 'banana stem (thor), white cylindrical inner banana trunk cut into pieces',
  'palmyra-palm-cotyledon': 'palmyra palm ice apple (taal shash), translucent jelly-like kernels',
  'palmyra-palm-pulp-orange-flesh-ripe': 'ripe palmyra palm fruit (taal), black round fruit with orange fibrous pulp',
  'mula-shak': 'fresh bunch of radish greens (mula shak), long lobed rough green radish leaves with small white radishes attached',
  'cassava-leaves': 'fresh cassava leaves, palmate hand-shaped leaves with 5 to 7 narrow lobes and red stems',
  'fish-squid': 'raw whole squid, cleaned white squid tubes with tentacles',
  ginger: 'fresh ginger root rhizomes, knobbly light-brown roots, one piece cut open',
  'ginger-imported': 'large fresh ginger root rhizomes, knobbly light-brown roots',
  'dock-leaves': 'fresh bunch of sour dock leaves (chuka palong), bright green spear-shaped leaves',
  'helencha-shak': 'fresh bunch of helencha shak (Enhydra fluctuans), small narrow leaves on soft hollow green stems',
  'drinks-horlicks': 'a glass of warm malted milk drink with a spoon, plain unlabeled jar of malt powder beside it',
};

function foodPrompt(item) {
  const n = HINTS[item.id] ?? cleanName(item.nameEn.replace(/catfiah|catifish/gi, 'catfish')).replace(/\b(\w+) \1\b/gi, '$1') + localName(item);
  const shell = /prawn|shrimp|chingri|crab|kakra|lobster/i.test(item.nameEn + item.id);
  const scene = shell && item.category === 'fish' ? SHELLFISH(n) : (SCENES[item.category] ?? SCENES.prepared)(n);
  return `${scene}, ${PHOTO}`;
}

const SERVE = {
  veg: 'served in a ceramic bowl on a rustic wooden table, with a plate of steamed white rice nearby',
  egg: 'served in a ceramic bowl, homestyle, with steamed rice or ruti nearby',
  fish: 'fish curry served in a traditional bowl, with steamed white rice, Bangladeshi home style',
  chicken: 'chicken curry served in a traditional bowl, rich gravy, with steamed rice',
  meat: 'meat curry served in a traditional bowl, rich dark gravy, with steamed rice',
  sweet: 'traditional dessert served in a small clay bowl',
  drink: 'served in a glass on a wooden table',
};

const RECIPE_HINTS = {
  'chitoi-pitha': 'chitoi pitha, soft round Bangladeshi rice-flour cakes, served on a plate with a small bowl of mashed chili',
  'ruti-alu-bhaji': 'handmade whole-wheat ruti flatbreads with a plate of dry stir-fried diced potato bhaji',
  'chira-doi-kola': 'flattened rice (chira) mixed with yogurt and sliced banana in a bowl, Bangladeshi breakfast',
  'fruit-chaat': 'fruit chaat, cubed mixed fruits sprinkled with spices in a bowl',
  'macher-bhaja': 'pan-fried fish steaks (mach bhaja), golden turmeric-spiced crispy fish pieces on a plate',
  'chira-polao': 'chira polao, yellow flattened rice stir-fried with peanuts, onion and green chili',
  beguni: 'beguni, eggplant slices fried in golden gram flour batter',
  luchi: 'luchi, small round puffed deep-fried white flatbreads',
  'panta-bhat': 'panta bhat, rice soaked in water in a clay bowl with green chili, onion and fried fish',
  jhalmuri: 'jhal muri, puffed rice mixed with onion, chili, peanuts and mustard oil in a paper cone',
  tehari: 'beef tehari, yellow spiced rice cooked together with small beef pieces',
  'rupchanda-fry': 'whole pan-fried pomfret fish, crispy golden spiced skin, on a plate with sliced onion and lemon',
};

function recipePrompt(r) {
  if (RECIPE_HINTS[r.id]) return `${RECIPE_HINTS[r.id]}, authentic Bangladeshi home cooking, appetizing, 45 degree angle, ${PHOTO}`;
  const mains = r.ingredients
    .filter((i) => !i.basic && !i.optional && i.id)
    .map((i) => itemById.get(i.id))
    .filter(Boolean)
    .slice(0, 4)
    .map((i) => cleanName(i.nameEn).split(',')[0].toLowerCase());
  const withWhat = mains.length ? `, made with ${mains.join(', ')}` : '';
  if (/bhorta/.test(r.id)) return `${r.nameEn}: a small round mound of hand-mashed ${mains.join(' and ') || 'vegetables'} mixed with chopped raw onion, green chili and mustard oil, thick mashed texture like mashed potato, served on a small plate, no curry, no gravy, no rice, authentic Bangladeshi bhorta, ${PHOTO}`;
  const serve = false
    ? ''
    : /bhaji/.test(r.id)
      ? 'bhaji: dry stir-fried with no gravy, served on a plate'
      : SERVE[r.type] ?? SERVE.veg;
  return `${r.nameEn}, authentic Bangladeshi home-cooked dish${withWhat}, ${serve}, appetizing, 45 degree angle, ${PHOTO}`;
}

/** The audit found the model cannot draw these recognisably; the app shows the emoji tile instead. */
export const NO_AI_IMAGE = new Set(['lemon-peel', 'veg-kachur-loti', 'veg-thor', 'palmyra-palm-cotyledon', 'snack-dalmut', 'sweets-halwa', 'chicken-liver', 'beef-paya', 'muri', 'elephant-apple-ripe', 'amra', 'java-apple', 'bengal-dayflower-leaves', 'methi-shak', 'bullocks-heart-ripe', 'jambos', 'bel', 'veg-mocha', 'shim', 'cassava-leaves', 'helencha-shak']);

// ───────────────────────── ComfyUI ─────────────────────────

const seedFor = (id) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 1_000_000_007;

function workflow(prompt, seed) {
  return {
    4: { class_type: 'CheckpointLoaderSimple', inputs: { ckpt_name: MODEL } },
    5: { class_type: 'EmptyLatentImage', inputs: { width: 1024, height: 1024, batch_size: 1 } },
    6: { class_type: 'CLIPTextEncode', inputs: { text: prompt, clip: ['4', 1] } },
    7: { class_type: 'CLIPTextEncode', inputs: { text: NEGATIVE, clip: ['4', 1] } },
    3: {
      class_type: 'KSampler',
      inputs: { seed, steps: 30, cfg: 5, sampler_name: 'dpmpp_2m_sde', scheduler: 'karras', denoise: 1, model: ['4', 0], positive: ['6', 0], negative: ['7', 0], latent_image: ['5', 0] },
    },
    8: { class_type: 'VAEDecode', inputs: { samples: ['3', 0], vae: ['4', 2] } },
    9: { class_type: 'PreviewImage', inputs: { images: ['8', 0] } },
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function generate(prompt, seed) {
  const res = await fetch(`${COMFY}/prompt`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: workflow(prompt, seed), client_id: 'everyday-foods' }) });
  if (!res.ok) throw new Error(`ComfyUI /prompt ${res.status}: ${await res.text()}`);
  const { prompt_id } = await res.json();
  for (let i = 0; i < 600; i++) {
    await sleep(1000);
    const h = await (await fetch(`${COMFY}/history/${prompt_id}`)).json();
    const entry = h[prompt_id];
    if (!entry) continue;
    if (entry.status?.status_str === 'error') throw new Error(`ComfyUI error: ${JSON.stringify(entry.status.messages).slice(0, 300)}`);
    const img = entry.outputs?.['9']?.images?.[0];
    if (img) {
      const q = new URLSearchParams({ filename: img.filename, subfolder: img.subfolder ?? '', type: img.type ?? 'temp' });
      return Buffer.from(await (await fetch(`${COMFY}/view?${q}`)).arrayBuffer());
    }
  }
  throw new Error('Timed out waiting for ComfyUI');
}

// ───────────────────────── Jobs ─────────────────────────

function writeManifest() {
  const list = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)).sort() : []);
  const m = { generator: 'ComfyUI · RealVisXL V5.0 (AI illustration)', foods: list(OUT.foods), recipes: list(OUT.recipes) };
  fs.writeFileSync(MANIFEST, JSON.stringify(m) + '\n');
  return m;
}

async function main() {
  const args = process.argv.slice(2);
  const arg = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
  if (args.includes('--manifest')) {
    const m = writeManifest();
    console.log(`Manifest: ${m.foods.length} foods, ${m.recipes.length} recipes`);
    return;
  }
  const force = args.includes('--force');
  const kind = arg('--kind');
  const only = arg('--only')?.split(',');
  const limit = Number(arg('--limit') ?? Infinity);
  const saveRaw = arg('--raw'); // optional folder to also save full-size PNGs for review

  let jobs = [
    ...catalog.items.filter((i) => i.kind === 'food').map((i) => ({ kind: 'foods', id: i.id, prompt: foodPrompt(i) })),
    ...recipes.map((r) => ({ kind: 'recipes', id: r.id, prompt: recipePrompt(r) })),
  ];
  if (kind) jobs = jobs.filter((j) => j.kind === kind);
  if (only) jobs = jobs.filter((j) => only.includes(j.id) || only.includes(`recipe:${j.id}`));
  const creditsFile = path.join(ROOT, 'src/data/image-credits.json');
  const credited = fs.existsSync(creditsFile) ? JSON.parse(fs.readFileSync(creditsFile, 'utf8')) : { foods: {}, recipes: {} };
  jobs = jobs.filter((j) => !credited[j.kind]?.[j.id] && !NO_AI_IMAGE.has(j.id));
  if (!force) jobs = jobs.filter((j) => !fs.existsSync(path.join(OUT[j.kind], `${j.id}.webp`)));
  jobs = jobs.slice(0, limit);

  if (args.includes('--dry')) {
    for (const j of jobs) console.log(`${j.kind}/${j.id}: ${j.prompt}`);
    return;
  }
  for (const d of Object.values(OUT)) fs.mkdirSync(d, { recursive: true });
  console.log(`Generating ${jobs.length} images with ${MODEL} at ${COMFY}`);
  const t0 = Date.now();
  let done = 0;
  for (const j of jobs) {
    try {
      const png = await generate(j.prompt, seedFor(j.id));
      if (saveRaw) { fs.mkdirSync(saveRaw, { recursive: true }); fs.writeFileSync(path.join(saveRaw, `${j.kind}-${j.id}.png`), png); }
      await sharp(png).resize(SIZE, SIZE).webp({ quality: 72 }).toFile(path.join(OUT[j.kind], `${j.id}.webp`));
      fs.mkdirSync(path.join(OUT[j.kind], 'thumb'), { recursive: true });
      await sharp(png).resize(160, 160).webp({ quality: 70 }).toFile(path.join(OUT[j.kind], 'thumb', `${j.id}.webp`));
      done++;
      const per = (Date.now() - t0) / done / 1000;
      console.log(`[${done}/${jobs.length}] ${j.kind}/${j.id} (${per.toFixed(1)}s/img, ~${Math.round(((jobs.length - done) * per) / 60)} min left)`);
    } catch (err) {
      console.error(`FAILED ${j.kind}/${j.id}: ${err.message}`);
    }
    if (done % 25 === 0) writeManifest();
  }
  const m = writeManifest();
  console.log(`Done. Manifest: ${m.foods.length} foods, ${m.recipes.length} recipes.`);
}

main().catch((e) => { console.error(e); process.exit(1); });
