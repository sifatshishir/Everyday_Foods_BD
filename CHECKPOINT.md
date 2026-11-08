## Resume here
Updated: 2026-11-08 · Branch: main @ 9181b2d (origin/main @ 6b40e66; cbd8d65 + 9181b2d + this checkpoint not pushed) · Live: https://everyday-foods-bd.vercel.app
- Done (since): fixed production domain in metadata/OG/share (was everydayfoodbd.vercel.app → 404) and /budget?members redirect; dark/light theme toggle, gradient UI, gradient food/recipe tiles (src/lib/visuals.ts); Tailwind now scans src/data+lib (category gradients were purged → "whitish" cards); html translate="no" stops Chrome auto-translate fighting the language switch.
- GitHub: workflow "Daily prices" run #1 (manual) succeeded in 41 s, no data change so no commit yet; no branch protection; Actions allowed; private repo (free 2,000 min/month, ~150–250 used).
- Done: real prices (TCB daily xlsx + WFP monthly, honest User-Agent), 544-item catalog (473 shoppable, 22 categories, where-to-buy, seasons, FAO nutrition), 90 validated bilingual recipes, typo/Bangla/romanised search (no vectors), meal-plan engine with URL-shareable plans and Bangla WhatsApp text.
- Done (UI): /prices, /foods, /foods/[id], /recipes (ingredient picker + name search, ≥2 results always), /recipes/[id] (servings, per-line ৳ + source, swap ingredients, share), /plan (household presets, 1/7/30 days, style, budget, diet, menu + grocery list by outlet, WhatsApp/copy), new home, slim navbar, /data-health = read-only "Data sources".
- Done (cleanup): removed fake sync API + Vercel cron, DuckDuckGo-scraping APIs, old planner/budget/grocery/family-setup/what-to-cook/assistant pages (redirects in next.config.mjs), planEngine, debug scripts.
- Evidence: `npm test` 16/16 pass; `npm run typecheck` clean; `next build` OK; pages checked in browser at 375px and desktop.
- Next: (1) real food images — proposed: local ComfyUI (RTX 4080 SUPER here, ComfyUI not running/installed on :8188) with an open-licence model for dishes/generic items, Wikimedia Commons photos for specific fish/greens; app falls back to gradient tiles; (2) DAM district prices; (3) shrink client bundle (catalog.json ~300 KB).
- Constraint: everything must stay free (Vercel Hobby, GitHub free Actions, no paid APIs).
- Blocked / needs user: push main; decide image approach (ComfyUI install/model choice).
- Verify with: `npm test` · `npm run typecheck` · `npx next build` · `npm run fetch:tcb` (prints "unchanged" when no new report)

## How data flows
- `npm run fetch:tcb` → `src/data/prices/latest.json` + `history.json` (rejects >60% jumps, keeps stale items, refuses <15 items, writes only on change).
- `npm run fetch:wfp` → `src/data/prices/wfp.json` (latest month ≤210 days, national median).
- `npm run build:data` → `src/data/catalog.json` (from `scripts/catalog-source.mjs`) and `src/data/recipes.json` (from `scripts/recipe-source*.mjs`), both validated and deterministic.
- Price precedence: TCB → WFP → hand estimate (`estimatedPrices.json`) → similar-food median (labelled "estimate"; never for spices/packaged/branded).
- Known gaps: hilsa is not on TCB's current list (shows labelled estimate ৳1450/kg); ~35–40% of a plan's cost can be estimates/WFP — always shown on /plan.
