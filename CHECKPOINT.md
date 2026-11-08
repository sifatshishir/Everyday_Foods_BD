## Resume here
Updated: 2026-11-08 · Branch: main @ 33047ea (not pushed; user pushes main) · Live: https://everyday-foods-bd.vercel.app
- Done (images): 452/473 foods + 90/90 recipes have photos, every one audited against its name. Fish species, shak, local fruits + 6 recipes = Wikimedia Commons by scientific name (`node scripts/fetch-wiki-images.mjs`, list in scripts/image-sources.json, credits in src/data/image-credits.json shown on hero). Rest = local ComfyUI RealVisXL (`node scripts/generate-images.mjs`, needs ComfyUI on :8188; skips credited ids and NO_AI_IMAGE). 21 items with no correct image show the emoji tile (NO_AI_IMAGE list). Tile/Hero take img/thumb/credit from src/lib/visuals.ts.
- Done (prices): /prices lists + searches all 473 foods with TCB/WFP/estimate badge (cauliflower was hidden in the WFP section). 234 foods still have no price.
- Scraping: Shwapno ToS §11.5–11.6 forbid automated access/scraping → not used; foodpanda/pandamart app-only, ToS forbid. Use DAM (gov) instead, or ask retailers for a feed.
- Earlier: domain fix, dark/light theme, gradient UI, translate="no". GitHub workflow "Daily prices" run #1 succeeded.
- Done: real prices (TCB daily xlsx + WFP monthly, honest User-Agent), 544-item catalog (473 shoppable, 22 categories, where-to-buy, seasons, FAO nutrition), 90 validated bilingual recipes, typo/Bangla/romanised search (no vectors), meal-plan engine with URL-shareable plans and Bangla WhatsApp text.
- Done (UI): /prices, /foods, /foods/[id], /recipes (ingredient picker + name search, ≥2 results always), /recipes/[id] (servings, per-line ৳ + source, swap ingredients, share), /plan (household presets, 1/7/30 days, style, budget, diet, menu + grocery list by outlet, WhatsApp/copy), new home, slim navbar, /data-health = read-only "Data sources".
- Done (cleanup): removed fake sync API + Vercel cron, DuckDuckGo-scraping APIs, old planner/budget/grocery/family-setup/what-to-cook/assistant pages (redirects in next.config.mjs), planEngine, debug scripts.
- Evidence: `npm test` 16/16 pass; `npm run typecheck` clean; `next build` OK; pages checked in browser at 375px and desktop.
- DAM checked 2026-11-08: market.dam.gov.bd lists 434 commodities (18 fish, ~45 veg/shak, spices, dairy) but every report (market_daily_price_report, commodity_wise_report, retail_price_commodity_report) returns an EMPTY table, also via DAM's own form in a browser; ~25 s per request; no robots.txt. Not usable until DAM publishes data again. WFP: all remaining unmapped commodities overlap TCB except imported onion (added, 5730874).
- Next: (1) fill the ~233 unpriced foods — needs user choice: researched estimates from news bazar reports (labelled, dated) / user-submitted prices / retailer data feed; (2) better photos for the 21 emoji-only items and the B&W drawing fish; (3) shrink client bundle (catalog.json ~300 KB).
- Constraint: everything must stay free (Vercel Hobby, GitHub free Actions, no paid APIs).
- Blocked / needs user: push main.
- Verify with: `npm test` · `npm run typecheck` · `npx next build` · `npm run fetch:tcb` (prints "unchanged" when no new report)

## How data flows
- `npm run fetch:tcb` → `src/data/prices/latest.json` + `history.json` (rejects >60% jumps, keeps stale items, refuses <15 items, writes only on change).
- `npm run fetch:wfp` → `src/data/prices/wfp.json` (latest month ≤210 days, national median).
- `npm run build:data` → `src/data/catalog.json` (from `scripts/catalog-source.mjs`) and `src/data/recipes.json` (from `scripts/recipe-source*.mjs`), both validated and deterministic.
- Price precedence: TCB → WFP → hand estimate (`estimatedPrices.json`) → similar-food median (labelled "estimate"; never for spices/packaged/branded).
- Known gaps: hilsa is not on TCB's current list (shows labelled estimate ৳1450/kg); ~35–40% of a plan's cost can be estimates/WFP — always shown on /plan.
