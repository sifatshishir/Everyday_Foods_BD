'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { usePriceArea } from '@/context/PriceAreaContext';
import { AreaPicker } from '@/components/AreaPicker';
import { Check, Copy, RefreshCw, Share2 } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { Card, Chip, ChipRow, Page, PageHeader, Section, Segmented, SourceBadge, Stepper, btnPrimary, btnSecondary } from '@/components/ui/kit';
import { OUTLET_LABELS, formatTaka, toBnDigits } from '@/lib/catalog';
import {
  DEFAULT_PLAN, GroceryLine, MealPlan, PlanInput, PlanStyle, SLOT_LABELS, buildMealPlan, buyQuantity, dayName, peopleCount, planFromQuery, planShareText, planToQuery, todayISO,
} from '@/lib/mealPlan';

const PRESETS: { key: string; en: string; bn: string; v: Pick<PlanInput, 'adults' | 'children' | 'elderly'> }[] = [
  { key: 'single', en: 'Just me', bn: 'একা', v: { adults: 1, children: 0, elderly: 0 } },
  { key: 'couple', en: 'Couple', bn: 'দুজন', v: { adults: 2, children: 0, elderly: 0 } },
  { key: 'small', en: 'Small family', bn: 'ছোট পরিবার', v: { adults: 2, children: 1, elderly: 0 } },
  { key: 'family', en: 'Family of 5', bn: '৫ জনের পরিবার', v: { adults: 2, children: 2, elderly: 1 } },
  { key: 'joint', en: 'Joint family', bn: 'যৌথ পরিবার', v: { adults: 4, children: 3, elderly: 2 } },
];

const STYLE_HINT: Record<PlanStyle, { en: string; bn: string }> = {
  saving: { en: 'Dal, vegetables, eggs, small fish; meat rarely', bn: 'ডাল, সবজি, ডিম, ছোট মাছ; মাংস কম' },
  balanced: { en: 'Fish or chicken most days, meat once a week', bn: 'বেশিরভাগ দিন মাছ বা মুরগি, সপ্তাহে একদিন মাংস' },
  comfortable: { en: 'Bigger fish, meat twice a week, Friday special', bn: 'বড় মাছ, সপ্তাহে দুদিন মাংস, শুক্রবার বিশেষ খাবার' },
};

type View = 'menu' | 'shopping';
type Group = 'local' | 'shop' | 'online';
const GROUP_LABEL: Record<Group, { en: string; bn: string }> = {
  local: { en: 'Local bazar & grocery', bn: 'কাঁচা বাজার ও মুদি দোকান' },
  shop: { en: 'Super shop', bn: 'সুপার শপ' },
  online: { en: 'Online', bn: 'অনলাইন' },
};

function groceryText(plan: MealPlan, lang: 'bn' | 'en', url: string) {
  const bn = lang === 'bn';
  const lines = [bn ? `🛒 বাজারের তালিকা — ${toBnDigits(plan.input.days)} দিন` : `🛒 Shopping list — ${plan.input.days} day(s)`];
  for (const g of ['local', 'shop', 'online'] as Group[]) {
    const items = plan.grocery.filter((l) => OUTLET_LABELS[l.outlet].group === g);
    if (!items.length) continue;
    lines.push('', `📍 ${bn ? GROUP_LABEL[g].bn : GROUP_LABEL[g].en}`);
    for (const l of items) {
      lines.push(`☐ ${bn ? l.item.nameBn : l.item.nameEn} — ${buyQuantity(l, lang)}${l.cost != null ? ` (~${formatTaka(l.cost, lang)})` : ''}`);
    }
  }
  lines.push('', bn ? `মোট আনুমানিক ${formatTaka(plan.total, lang)} • ${plan.priceDate} এর দাম` : `Total approx. ${formatTaka(plan.total, lang)} • prices of ${plan.priceDate}`, url);
  return lines.join('\n');
}

export default function PlanPage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const d = (v: number | string) => (bn ? toBnDigits(v) : String(v));
  const [input, setInput] = useState<PlanInput | null>(null);
  const [budgetText, setBudgetText] = useState('');
  const [view, setView] = useState<View>('menu');
  const [ticked, setTicked] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState<string | null>(null);

  // Read the plan from the URL so a shared link shows exactly the same plan.
  useEffect(() => {
    const p = planFromQuery(new URLSearchParams(window.location.search));
    setInput(p);
    setBudgetText(p.budget ? String(p.budget) : '');
  }, []);
  useEffect(() => {
    if (input) window.history.replaceState(null, '', `/plan?${planToQuery(input)}`);
  }, [input]);

  const { area, myPrices } = usePriceArea();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- prices read area/own prices from the price module
  const plan = useMemo(() => (input && peopleCount(input) > 0 ? buildMealPlan(input) : null), [input, area, myPrices]);
  const shares = useMemo(() => {
    if (!plan) return null;
    const total = plan.grocery.reduce((s, g) => s + (g.cost ?? 0), 0) || 1;
    const by = (src: GroceryLine['source']) => Math.round((plan.grocery.filter((g) => g.source === src).reduce((s, g) => s + (g.cost ?? 0), 0) / total) * 100);
    return { tcb: by('TCB'), wfp: by('WFP'), est: by('estimate'), mine: by('mine') };
  }, [plan]);

  if (!input) return <Page><div className="h-64 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" /></Page>;

  const set = (patch: Partial<PlanInput>) => { setInput((p) => ({ ...(p ?? DEFAULT_PLAN), ...patch })); setTicked(new Set()); };
  const url = () => `${window.location.origin}/plan?${planToQuery({ ...input, start: input.start ?? todayISO() })}`;
  const flash = (k: string) => { setCopied(k); setTimeout(() => setCopied(null), 2000); };
  const shareWhatsApp = (text: string) => window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  const shareNative = async (text: string) => {
    if (navigator.share) {
      try { await navigator.share({ title: bn ? 'খাবারের পরিকল্পনা' : 'Meal plan', text }); return; } catch { return; }
    }
    shareWhatsApp(text);
  };
  const copy = async (text: string, k: string) => { try { await navigator.clipboard.writeText(text); flash(k); } catch { /* ignore */ } };
  const people = peopleCount(input);
  const preset = PRESETS.find((p) => p.v.adults === input.adults && p.v.children === input.children && p.v.elderly === input.elderly)?.key;

  return (
    <Page>
      <PageHeader
        title={bn ? 'খাবার ও বাজার পরিকল্পনা' : 'Meal & grocery plan'}
        subtitle={bn ? 'আজকের বাজারদরে আপনার পরিবারের মেনু ও বাজার খরচ' : "Your household's menu and grocery cost at today's prices"}
      />

      <Card className="space-y-4">
        <ChipRow>
          {PRESETS.map((p) => (
            <Chip key={p.key} active={preset === p.key} onClick={() => set(p.v)}>{bn ? p.bn : p.en}</Chip>
          ))}
        </ChipRow>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          <Stepper label={bn ? 'প্রাপ্তবয়স্ক' : 'Adults'} hint={bn ? '১৩–৫৯ বছর' : '13–59 years'} value={input.adults} format={d} onChange={(v) => set({ adults: v })} />
          <Stepper label={bn ? 'শিশু' : 'Children'} hint={bn ? '৩–১২ বছর (বড়দের ৬০% খাবার)' : '3–12 years (60% of an adult portion)'} value={input.children} format={d} onChange={(v) => set({ children: v })} />
          <Stepper label={bn ? 'বয়স্ক' : 'Elderly'} hint={bn ? '৬০+ বছর' : '60+ years'} value={input.elderly} format={d} onChange={(v) => set({ elderly: v })} />
        </div>
        <div className="space-y-2">
          <div className="text-sm font-medium">{bn ? 'কত দিনের' : 'How many days'}</div>
          <Segmented<number> value={input.days} onChange={(v) => set({ days: v })}
            options={[{ value: 1, label: bn ? '১ দিন' : '1 day' }, { value: 7, label: bn ? '১ সপ্তাহ' : '1 week' }, { value: 30, label: bn ? '১ মাস' : '1 month' }]} />
        </div>
        <div className="space-y-2">
          <div className="text-sm font-medium">{bn ? 'খাবারের ধরন' : 'Style'}</div>
          <Segmented<PlanStyle> value={input.style} onChange={(v) => set({ style: v })}
            options={[{ value: 'saving', label: bn ? 'সাশ্রয়ী' : 'Saving' }, { value: 'balanced', label: bn ? 'মাঝারি' : 'Balanced' }, { value: 'comfortable', label: bn ? 'স্বচ্ছন্দ' : 'Comfortable' }]} />
          <p className="text-xs text-slate-500">{bn ? STYLE_HINT[input.style].bn : STYLE_HINT[input.style].en}</p>
        </div>
        <ChipRow>
          <Chip active={input.vegetarian} onClick={() => set({ vegetarian: !input.vegetarian })}>{bn ? '🥬 নিরামিষ' : '🥬 Vegetarian'}</Chip>
          <Chip active={input.noBeef} onClick={() => set({ noBeef: !input.noBeef })}>{bn ? 'গরুর মাংস নয়' : 'No beef'}</Chip>
          <Chip active={input.noMutton} onClick={() => set({ noMutton: !input.noMutton })}>{bn ? 'খাসির মাংস নয়' : 'No mutton'}</Chip>
        </ChipRow>
        <label className="block space-y-1">
          <span className="text-sm font-medium">{bn ? `বাজেট (ঐচ্ছিক) — পুরো ${d(input.days)} দিনের জন্য` : `Budget (optional) — for all ${input.days} day(s)`}</span>
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 focus-within:border-brand-500 dark:border-slate-700">
            <span className="text-slate-500">৳</span>
            <input
              inputMode="numeric"
              value={budgetText}
              onChange={(e) => {
                const raw = e.target.value.replace(/[০-৯]/g, (c) => String('০১২৩৪৫৬৭৮৯'.indexOf(c))).replace(/[^\d]/g, '');
                setBudgetText(raw);
                set({ budget: raw ? Number(raw) : undefined });
              }}
              placeholder={bn ? 'যেমন ৫০০০' : 'e.g. 5000'}
              className="w-full bg-transparent outline-none"
            />
          </div>
        </label>
      </Card>

      {!plan ? (
        <p className="text-center text-sm text-slate-500">{bn ? 'অন্তত একজন সদস্য যোগ করুন।' : 'Add at least one person.'}</p>
      ) : (
        <>
          <Card className="space-y-3">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-xs text-slate-500">{bn ? `মোট (${d(input.days)} দিন)` : `Total (${input.days} d)`}</div>
                <div className="text-gradient text-xl font-extrabold tabular-nums sm:text-2xl">{formatTaka(plan.total, lang)}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{bn ? 'প্রতিদিন' : 'Per day'}</div>
                <div className="text-gradient text-xl font-extrabold tabular-nums sm:text-2xl">{formatTaka(plan.perDay, lang)}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{bn ? 'জনপ্রতি দিনে' : 'Per person/day'}</div>
                <div className="text-gradient text-xl font-extrabold tabular-nums sm:text-2xl">{formatTaka(plan.perPersonPerDay, lang)}</div>
              </div>
            </div>
            {input.budget ? (
              plan.overBudgetBy > 0 ? (
                <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-800">
                  {bn
                    ? `বাজেটের চেয়ে ${formatTaka(plan.overBudgetBy, lang)} বেশি লাগবে। "সাশ্রয়ী" ধরন বেছে নিন বা বাজেট বাড়ান। ${d(people)} জনের জন্য সবচেয়ে সাশ্রয়ী মেনুতেও ন্যূনতম খরচ এটুকু।`
                    : `${formatTaka(plan.overBudgetBy, lang)} over budget. Choose "Saving" or raise the budget — this is already the cheapest fit for ${people} people.`}
                </p>
              ) : (
                <p className="rounded-xl bg-brand-50 px-3 py-2 text-sm text-brand-800">
                  {bn ? `বাজেটের মধ্যে ✓ — প্রায় ${formatTaka(input.budget - plan.total, lang)} বাঁচবে` : `Within budget ✓ — about ${formatTaka(input.budget - plan.total, lang)} left`}
                </p>
              )
            ) : null}
            {shares && (
              <div className="space-y-1">
                <div className="flex h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" aria-hidden>
                  <div className="bg-brand-500" style={{ width: `${shares.tcb}%` }} />
                  <div className="bg-sky-400" style={{ width: `${shares.wfp}%` }} />
                  <div className="bg-amber-400" style={{ width: `${shares.est}%` }} />
                  <div className="bg-violet-400" style={{ width: `${shares.mine}%` }} />
                </div>
                <p className="text-xs text-slate-500">
                  {bn
                    ? `খরচের ${d(shares.tcb)}% টিসিবির ${d(plan.priceDate)} তারিখের ঢাকা বাজারদরে, ${d(shares.wfp)}% WFP মাসিক দরে, ${d(shares.est)}% আনুমানিক${shares.mine ? `, ${d(shares.mine)}% আপনার নিজের দামে` : ''}। চাল, ডাল, তেল, মসলা সহ — রান্নার গ্যাস বাদে।`
                    : `${shares.tcb}% of cost at TCB Dhaka prices of ${plan.priceDate}, ${shares.wfp}% WFP monthly, ${shares.est}% estimated${shares.mine ? `, ${shares.mine}% your own prices` : ''}. Includes rice, dal, oil and spices — not cooking gas.`}
                </p>
                <AreaPicker className="pt-1" />
              </div>
            )}
          </Card>

          <div className="grid grid-cols-3 gap-2">
            <button type="button" onClick={() => shareWhatsApp(planShareText(plan, lang, url()))}
              className={`inline-flex items-center justify-center gap-1.5 rounded-2xl px-3 py-3 text-sm font-medium ${btnPrimary}`}>
              <Share2 className="h-4 w-4" /> WhatsApp
            </button>
            <button type="button" onClick={() => shareNative(planShareText(plan, lang, url()))}
              className={`rounded-2xl px-3 py-3 text-sm font-medium ${btnSecondary}`}>
              {bn ? 'অন্যভাবে শেয়ার' : 'Share…'}
            </button>
            <button type="button" onClick={() => copy(url(), 'link')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-2xl px-3 py-3 text-sm font-medium ${btnSecondary}`}>
              {copied === 'link' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {bn ? 'লিংক' : 'Link'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1">
              <Segmented<View> value={view} onChange={setView}
                options={[{ value: 'menu', label: bn ? 'মেনু' : 'Menu' }, { value: 'shopping', label: bn ? `বাজারের তালিকা (${d(plan.grocery.length)})` : `Shopping (${plan.grocery.length})` }]} />
            </div>
            <button type="button" onClick={() => set({ seed: input.seed + 1 })} title={bn ? 'নতুন মেনু' : 'New menu'}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2.5 text-sm hover:border-brand-400 dark:border-slate-700">
              <RefreshCw className="h-4 w-4" /> {bn ? 'বদলান' : 'Shuffle'}
            </button>
          </div>

          {view === 'menu' ? (
            <div className="space-y-2">
              {plan.days.map((day) => (
                <details key={day.index} open={day.index === 0} className="group rounded-2xl border border-slate-200/80 bg-white/90 shadow-sm shadow-slate-900/[0.03] dark:bg-slate-900/70 dark:border-slate-800">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3">
                    <span className="font-medium">
                      {dayName(day.date, lang)}
                      <span className="ml-2 text-xs font-normal text-slate-500">
                        {bn ? `${d(day.date.getDate())}/${d(day.date.getMonth() + 1)}` : `${day.date.getDate()}/${day.date.getMonth() + 1}`}
                      </span>
                    </span>
                    <span className="text-sm tabular-nums text-slate-600 dark:text-slate-300">{formatTaka(day.cost, lang)}</span>
                  </summary>
                  <div className="space-y-2 border-t border-slate-100 px-4 py-3 dark:border-slate-800">
                    {day.meals.map((meal) => (
                      <div key={meal.slot} className="flex gap-3 text-sm">
                        <span className="w-14 shrink-0 text-slate-500">{bn ? SLOT_LABELS[meal.slot].bn : SLOT_LABELS[meal.slot].en}</span>
                        <span className="flex-1">
                          {meal.dishes.map((x, i) => (
                            <span key={x.recipe.id + i}>
                              {i > 0 && ', '}
                              <Link href={`/recipes/${x.recipe.id}?s=${Math.max(1, Math.round(plan.portions))}`} className="underline decoration-slate-300 underline-offset-2 hover:text-brand-700">
                                {bn ? x.recipe.nameBn : x.recipe.nameEn}
                              </Link>
                            </span>
                          ))}
                        </span>
                        <span className="shrink-0 tabular-nums text-slate-500">{formatTaka(meal.cost, lang)}</span>
                      </div>
                    ))}
                    <p className="pt-1 text-xs text-slate-500">
                      {bn
                        ? `প্রাপ্তবয়স্ক একজনের জন্য প্রায় ${d(day.kcalPerAdult)} কিলোক্যালরি, ${d(day.proteinPerAdult)} গ্রাম প্রোটিন`
                        : `About ${day.kcalPerAdult} kcal and ${day.proteinPerAdult} g protein per adult`}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {(['local', 'shop', 'online'] as Group[]).map((g) => {
                const items = plan.grocery.filter((l) => OUTLET_LABELS[l.outlet].group === g);
                if (!items.length) return null;
                const sub = items.reduce((s, l) => s + (l.cost ?? 0), 0);
                return (
                  <Section key={g} title={bn ? GROUP_LABEL[g].bn : GROUP_LABEL[g].en} action={<span className="text-sm tabular-nums text-slate-500">{formatTaka(sub, lang)}</span>}>
                    <Card className="divide-y divide-slate-100 p-0 dark:divide-slate-800">
                      {items.map((l) => {
                        const done = ticked.has(l.item.id);
                        return (
                          <label key={l.item.id} className="flex cursor-pointer items-center gap-3 px-4 py-2.5">
                            <input type="checkbox" checked={done} className="h-5 w-5 accent-brand-600"
                              onChange={() => setTicked((t) => { const n = new Set(t); if (n.has(l.item.id)) n.delete(l.item.id); else n.add(l.item.id); return n; })} />
                            <span className={`min-w-0 flex-1 ${done ? 'text-slate-400 line-through' : ''}`}>
                              <span className="block truncate font-medium">{bn ? l.item.nameBn : l.item.nameEn}</span>
                              <span className="text-xs text-slate-500">{buyQuantity(l, lang)} · {bn ? OUTLET_LABELS[l.outlet].bn : OUTLET_LABELS[l.outlet].en}</span>
                            </span>
                            <span className="flex shrink-0 items-center gap-1.5 text-sm tabular-nums">
                              {l.cost != null ? formatTaka(l.cost, lang) : '—'}
                              {l.source && <SourceBadge source={l.source} lang={lang} />}
                            </span>
                          </label>
                        );
                      })}
                    </Card>
                  </Section>
                );
              })}
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => shareWhatsApp(groceryText(plan, lang, url()))}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-2xl px-3 py-3 text-sm font-medium ${btnPrimary}`}>
                  <Share2 className="h-4 w-4" /> {bn ? 'তালিকা WhatsApp-এ' : 'List to WhatsApp'}
                </button>
                <button type="button" onClick={() => copy(groceryText(plan, lang, url()), 'list')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-2xl px-3 py-3 text-sm font-medium ${btnSecondary}`}>
                  {copied === 'list' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {bn ? 'তালিকা কপি' : 'Copy list'}
                </button>
              </div>
            </div>
          )}

          <p className="text-xs text-slate-500">
            {bn
              ? 'পরিমাণ প্রতি বেলার সাধারণ পরিবেশন ধরে হিসাব করা। দাম ঢাকার খুচরা বাজারের — আপনার এলাকায় কিছুটা কম-বেশি হতে পারে। শেয়ার করা লিংক খুললে একই মেনু দেখা যাবে, দাম সেদিনের বাজারদরে।'
              : "Quantities assume typical home portions. Prices are Dhaka retail — your area may differ a little. A shared link opens the same menu, priced at that day's rates."}
          </p>
        </>
      )}
    </Page>
  );
}
