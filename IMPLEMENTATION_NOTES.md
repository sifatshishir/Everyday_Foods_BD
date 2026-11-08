# Everyday Foods BD — Review & Implementation Notes

Review date: 2026-11-08. Based on the code at commit `d9bdc38`.

---

## 0. Where the app stands today (findings)

| Area | Current state | Problem |
|---|---|---|
| Food catalog (`src/data/bangladeshiFoods.ts`) | 54 foods: 21 fruits, 8 fish, 8 vegetables, 4 meat, 3 rice, 3 dal, 2 dairy, 2 eggs, 2 nuts, 1 chicken | Many everyday foods are missing. There are **0** spices, leafy greens (shak), oils, snacks, dry fish, sweets, packaged goods or beverages. Only 1 food says where to buy it. |
| Nutrition (`faoBangladeshFoods.json`) | 381 foods from the FAO/INFOODS Bangladesh table (FCTB 2013), with 26 nutrients each | Good data, but it is **not linked to the catalog** users browse. `nameBn` holds romanised names ("Jaab, gota"), not Bangla script. |
| Prices (`damPriceObservations.json`) | 35 items | The values were **typed in by hand** ("typical 2026 prices"), yet they are labelled `source: DAM, confidence: high`. Users are shown estimates as if they were official figures. |
| Daily price cron (`api/sync-prices`) | Runs at 01:00 UTC through `vercel.json` | **It fetches nothing.** It re-reads the same JSON, clamps values to fixed limits and writes them back with today's date. On Vercel the filesystem is read-only/temporary, so the write fails or is lost. Clamping a bad value also creates a fake price; a bad value should be rejected instead. |
| Recipes (`api/what-to-cook`) | About 700 lines of `if (hasPotato) …` returning hard-coded recipes | There is no recipe database. Recipes can't be searched, filtered, scaled or costed, and they are not linked to nutrition. |
| Live "search" (ai-plan, assistant, what-to-cook) | Scrapes DuckDuckGo's HTML page while pretending to be a Chrome browser | Fragile, against DDG's terms, and the results aren't checked. |
| Images | 54 of 61 `image:` fields are empty | Food cards have no pictures. |
| User data (`lib/storage.ts`) | localStorage only | Lost when the browser is cleared, and can't move between devices. |
| Security | `CRON_SECRET` is optional; `/data-health` admin page is public; AI/search routes have no rate limit | Anyone can trigger the sync or hammer the API routes. |
| Tests | No test script; `scripts/test-all-systems.ts` is ad hoc | Regressions can't be caught. |

---

## 1. On scraping with rotating keys/IPs to hide who is scraping — recommendation: don't

I won't help build the stealth part (rotating IPs, user agents or keys so the site can't tell who is scraping). Reasons:

- It gets around the site's own access controls. That breaks most sites' terms and can count as unauthorised access under Bangladeshi and other laws. For a public app with your name on it, that is a real legal and reputational risk.
- It isn't needed. The best Bangladeshi price data is **public government data** that you can collect openly.
- It breaks anyway. Anti-bot systems change, a stealth scraper turns into ongoing maintenance, and blocked sites go missing without warning.

**What to do instead (section 3):** collect openly from official sources, with an honest identity (`User-Agent: EverydayFoodsBD/1.0 (+https://your-site/contact)`), one polite request per page, respect `robots.txt`, and cache results. For commercial sites (Chaldal, Shwapno, Meena Bazar, Unimart, Foodpanda Mart), ask for permission or a partner/affiliate feed rather than scraping them.

---

## 2. Full food catalog with category and where to buy — TOP PRIORITY

### 2.1 Category list (replaces the current 12-value `FoodCategory`)

Two levels, category → subcategory, with English and Bangla names:

| Category | Subcategories (examples) |
|---|---|
| চাল ও শস্য Rice & grains | Miniket, Nazirshail, BR-28, coarse rice, chinigura (aromatic), atta, maida, suji, chira, muri, khoi, oats, corn |
| ডাল Pulses | Masoor (deshi/imported), mug, chola, khesari, mashkalai, motor, boot |
| মাছ Fish | River (ilish, rui, katla, mrigel, boal, aair, pangas), small fish (mola, kachki, puti, tengra, shing, magur, koi), sea fish (rupchanda, loitta, coral), shrimp/prawn (bagda, golda, chingri) |
| শুঁটকি Dry fish | Loitta, chhuri, chingri, mola shutki |
| মাংস Meat | Beef, mutton, khashi, goat, duck, pigeon, liver/offal |
| মুরগি Poultry | Broiler, sonali, deshi, layer (culled) |
| ডিম Eggs | Farm (red/white), deshi, duck, quail |
| শাক Leafy greens | Lal shak, palong, pui, kolmi, data, kochu, lau shak, shorisha shak, mula shak, helencha |
| সবজি Vegetables | Potato, onion, garlic, ginger, tomato, brinjal, lau, kumra, potol, jhinge, korola, dherosh, sheem, fulkopi, badhakopi, mula, gajor, kachkola, chalkumra, kochur mukhi, mushroom |
| ফল Fruits | Mango (seasonal varieties), jackfruit, litchi, banana, guava, papaya, pineapple, watermelon, imported apples/oranges/grapes/dates |
| মসলা Spices | Turmeric, chilli (dry/green), cumin, coriander, bay leaf, cinnamon, cardamom, clove, panch phoron, ready-mixes |
| তেল ও চর্বি Oils & fats | Soybean (bottled/loose), mustard, palm, rice bran, ghee, butter |
| দুধ ও দুগ্ধজাত Dairy | Liquid milk (loose/packet), powdered milk, doi, mishti doi, paneer/chhana |
| চিনি, লবণ, গুড় Sweeteners & salt | Sugar (loose/packet), gur (khejur/akh), salt, honey |
| বেকারি ও নাস্তা Bakery & snacks | Bread, biscuits, cake rusk, chanachur, noodles |
| মিষ্টি Sweets | Roshogolla, chomchom, sandesh |
| পানীয় Beverages | Tea, coffee, juice, soft drinks, water |
| প্যাকেটজাত Packaged | Sauces, pickles (achar), instant mixes |
| শিশুখাদ্য Baby food | Formula, cerelac-type cereals |
| বাদাম ও বীজ Nuts & seeds | Peanut, cashew, almond, til (sesame), chia, flax |

Target: **400+ catalog items** to start. The FAO table already has 381 foods with nutrition. Use it as the base list, then add packaged and branded items.

### 2.2 Where to buy — new field on every food

```ts
type OutletType =
  | 'kacha_bazar'      // wet market: Karwan Bazar, Mohammadpur Krishi Market…
  | 'local_grocery'    // mudi dokan
  | 'super_shop'       // Shwapno, Meena Bazar, Agora, Unimart, Prince Bazar
  | 'online'           // Chaldal, Shwapno online, Foodpanda Mart
  | 'butcher_fish'     // specialist meat/fish shops
  | 'haat'             // weekly rural market
  | 'tcb_truck'        // TCB subsidised sale (OMS/family card)
  | 'specialty';       // import shops, organic stores

interface Availability {
  outlets: OutletType[];          // where it is normally sold
  bestValueOutlet: OutletType;    // usually cheapest
  priceGapNote?: string;          // e.g. "super shop ~15–25% higher, but pre-cleaned"
  seasonMonths?: number[];        // 1–12; empty = year-round
  regions?: string[];             // e.g. 'Sylhet' for shatkora; empty = nationwide
  isBranded: boolean;             // packaged goods → price differs by brand
}
```

The "where to buy" UI groups outlets into **Local bazar**, **Super shop** and **Online**, shows the typical price gap, and only links to retailer sites (no scraping them).

### 2.3 One food record linking everything

```
CatalogFood
 ├─ id, nameEn, nameBn (proper Bangla script), aliases[] (romanised + regional names: "aloo", "alu", "গোল আলু")
 ├─ category, subcategory
 ├─ nutritionRef → FAO code (or USDA FDC id if not in the FAO table)
 ├─ priceRef     → DAM/TCB commodity id(s)
 ├─ availability (2.2)
 ├─ image (section 5)
 └─ dietTags: ['diabetic_ok', 'high_protein', 'low_cost', 'halal', 'vegetarian' …]
```

### 2.4 Steps

1. Move the catalog out of the `.ts` file into a data file (`src/data/catalog/*.json`, one per category) with a Zod schema check in a `validate-catalog` script.
2. Auto-generate draft records from the 381 FAO foods (category from `foodGroup`), then review by hand: correct Bangla names, add aliases, merge raw/cooked duplicates.
3. Add items missing from the FAO table (packaged goods, sweets, modern items), using USDA FoodData Central for their nutrition (public domain) and marking `nutritionSource`.
4. Fill in `availability` for every item. This is local knowledge, so a reviewer checklist (CSV) is the fastest way.
5. Update search to use the aliases, so Bangla, romanised and English names all match.
6. Add a page that browses by category, filters by outlet ("only kacha bazar items") and shows a "missing food? tell us" button that feeds the backlog.

---

## 3. Daily morning price updates (real ones)

### 3.1 Sources (all public)

| Source | What it gives | How |
|---|---|---|
| **TCB** (Trading Corporation of Bangladesh), tcb.gov.bd daily retail price list | ~50 essentials, Dhaka markets, min–max, updated every working day | HTML table / PDF. Parse it. |
| **DAM** (Department of Agricultural Marketing), market.dam.gov.bd | Retail and wholesale prices by **district** for many commodities | The portal is already explored in `scripts/inspect_dam*.js`. Turn that into a real fetcher. |
| **WFP / HDX** Bangladesh food prices | Monthly prices by market, open licence | CSV download. Good for history and checks. |
| **Users** | Prices for local items | "Report today's price" button. Show these separately, marked *community*, after checks (median of several reports). |
| Retailers (Chaldal, Shwapno…) | Super shop prices | **Only with permission or a partner feed.** |

Before you build it, confirm that each source's current URL and format still match.

### 3.2 Pipeline

```
GitHub Actions cron  (08:00 BST = 02:00 UTC, after TCB/DAM publish)
  → fetch TCB + DAM politely (honest User-Agent, 1 request per page, retries with back-off)
  → parse → map commodity names → catalog ids (food-price-aliases.json)
  → check each value:
       * reject if it moved more than ±40% from yesterday or falls outside the long-run range
       * a rejected item keeps its LAST GOOD price, marked `stale`. Never clamp, never invent.
  → write prices to a database (Neon/Supabase Postgres free tier)
     OR, cheapest option: commit `src/data/prices/2026-11-08.json` + `latest.json` to the repo,
     which makes Vercel redeploy
  → record a run log (records fetched, mapped, unmapped, rejected) and alert on failure (GitHub email)
```

Why GitHub Actions rather than the Vercel cron: Vercel functions can't save files, and the current route never fetched anything. Remove or rewrite `api/sync-prices` so it doesn't claim it synced when it didn't.

### 3.3 Data and UI

- Store each observation as: `{ catalogId, source, market, district, priceMin, priceMax, unit, observedDate, fetchedAt, status }`.
- Show every price with its source and date, e.g. "TCB, 8 Nov, Dhaka". Show labels such as *Today*, *3 days old*, *Estimate*. Relabel the current hand-typed values as `estimated`.
- Add a 30/90-day price chart, "cheaper than last week" badges, and a district picker (DAM has district data).
- The budget planner uses today's prices, falling back to the last good price.

---

## 4. Nutrition list

1. Join the 381 FAO foods to the catalog (2.3) so every food page shows its full nutrient table.
2. Fix `nameBn` to proper Bangla script.
3. Calculate recipe nutrition from ingredients: grams × nutrients per 100 g × edible portion, with simple cooking-loss factors (USDA retention factors).
4. Daily targets from Bangladesh dietary guidelines / WHO values by age, sex and activity. The planner compares a day's plan against them (protein, iron, calcium, vitamin A, fibre and sodium matter most in BD).
5. Health filters for common conditions (diabetes, high blood pressure, pregnancy, children under 5), each with a "talk to a doctor" disclaimer. The spec's nutrition safety section already covers this.
6. Show where each figure comes from ("FAO FCTB 2013").

---

## 5. Food and recipe images

Order of preference:

1. **Your own photos** (or community uploads you moderate). Best quality and no licence issues.
2. **Wikimedia Commons**. Many Bangladeshi foods are there. Each file has its own licence (CC-BY/CC-BY-SA), so you **must store and show the author, licence and link**. Download a copy; don't hotlink.
3. **Unsplash / Pexels APIs**. Free, with attribution. Unsplash requires hotlinking through its API and a download trigger. Coverage of BD-specific dishes is thin.
4. **AI-generated images** to fill gaps, labelled "illustration", and never used to show what a real product or brand looks like.

Don't take images from Google Images, recipe blogs or retailer sites. They are copyrighted.

Implementation: add `image: { src, alt, credit, license, sourceUrl }` to every food and recipe. Store files in `/public/foods/<id>.webp` (small, about 800 px) or Vercel Blob/Cloudinary. Use `next/image` with a category placeholder when there is no image. Add a script that lists items still missing an image.

---

## 6. Recipes and daily diet

1. Add a recipe database (`src/data/recipes/*.json`):
   `{ id, nameEn, nameBn, mealType[], cuisineRegion, servings, prepMin, cookMin, ingredients: [{ catalogId, grams, note }], steps[], stepsBn[], tags, image }`.
   Because ingredients use `catalogId`, recipes get **automatic cost (today's prices) and nutrition**.
2. Start with around 150 everyday dishes: bhaat, dal, bhaji, bhorta, shak, machher jhol, murgir jhol, khichuri, ruti/paratha, nashta items, tiffin, Ramadan/iftar.
3. Replace the hard-coded `if/else` in `api/what-to-cook` with a search: "I have potato, egg, onion" → recipes ranked by how many ingredients you already have, then by cost.
4. Daily plan: each morning, suggest breakfast/lunch/dinner that fits the family profile, budget, diet tags, season and today's prices. Add "swap" and "add to grocery list" (planEngine already has a lot of this).
5. Optional AI: use Claude **only on top of your recipe database** (pick, explain, adapt) rather than making up recipes. Replace the DuckDuckGo scraping with this. Put the key in an env variable and add rate limits.

---

## 7. Platform and safety fixes

- [x] ~~Make `CRON_SECRET` required~~ — the fake `/api/sync-prices` route and the Vercel cron were removed; prices now update via `.github/workflows/daily-prices.yml`.
- [x] `/data-health` is now a read-only "Data sources" page with no actions, so it needs no protection.
- [x] ~~Rate-limit the AI/what-to-cook APIs~~ — `/api/ai-plan`, `/api/assistant`, `/api/what-to-cook` were removed (they scraped DuckDuckGo with fake User-Agents).
- [x] Removed the DuckDuckGo HTML scraping and fake browser User-Agents.
- [ ] Optional accounts (Supabase Auth) to sync family profile, plans and favourites. Keep localStorage for guests.
- [x] `npm test` (scripts/test-data.ts, 16 checks) and `npm run typecheck`. Tests run in the daily price workflow; not yet on every push.
- [x] Deleted leftover debug files (`scripts/inspect_*.js`, `test_hilsa_search.js`, DAM `.html` dumps, `import-dam-prices.ts`, `test-all-systems.ts`).

---

## 8. Suggested order of work

| # | Item | Why first |
|---|---|---|
| 1 | Label current prices honestly (`estimated`) and fix/disable the fake sync | Users currently see invented "official" prices |
| 2 | Catalog schema + category list + where-to-buy field (2.1–2.2) | Everything else (prices, nutrition, recipes, images) links to catalog ids |
| 3 | Import the 381 FAO foods into the catalog and fill in availability | Gets "all foods" coverage quickly |
| 4 | Real TCB + DAM daily fetcher on GitHub Actions | Real daily prices |
| 5 | Recipe database + ingredient-based what-to-cook | Core "daily recipe" promise |
| 6 | Images with credits | Visual quality |
| 7 | Daily diet suggestions using prices + nutrition targets | Combines everything |
| 8 | Security fixes, tests, accounts | Before public launch |

**Status (2026-11-08):** 1, 2, 3, 5 and most of 8 are done; 4 is done for TCB (daily) and WFP (monthly) but DAM is deferred (its report endpoint returned no table). Images (6) are not started. Item 7 is covered by `/plan` (menus and grocery lists costed at today's prices for any household). See `CHECKPOINT.md`.
