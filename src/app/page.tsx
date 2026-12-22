'use client';

import Link from 'next/link';
import { ArrowDownRight, ArrowUpRight, CalendarDays, ShoppingBasket, Tag, UtensilsCrossed } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { Card, Page, Tile } from '@/components/ui/kit';
import { itemVisual } from '@/lib/visuals';
import { tcbReport } from '@/lib/prices';
import { getCatalogItem, shoppableItems, toBnDigits, UNIT_LABELS } from '@/lib/catalog';
import { recipes } from '@/lib/recipes';

/** Everyday staples shown on the home page, in this order. */
const STAPLES = ['rice-coarse', 'potato-regular', 'onion-local', 'egg-farm-red', 'chicken-broiler', 'oil-soybean-loose', 'dal-masoor-imported', 'green-chili'];
const PANTRY = ['egg', 'potato', 'masoor-dal', 'rui', 'lau', 'chicken-broiler', 'pangas', 'brinjal'];

export default function HomePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const d = (v: number | string) => (bn ? toBnDigits(v) : String(v));
  const staples = STAPLES.map((id) => tcbReport.items.find((i) => i.foodId === id)).filter((x): x is (typeof tcbReport.items)[number] => !!x);

  const tiles = [
    { href: '/prices', icon: Tag, grad: 'from-emerald-400 to-green-600', title: bn ? 'আজকের বাজারদর' : "Today's prices", text: bn ? `${d(tcbReport.items.length)}টি পণ্যের সরকারি দর, ${d(tcbReport.reportDate)} তারিখের` : `${tcbReport.items.length} official prices of ${tcbReport.reportDate}` },
    { href: '/recipes', icon: UtensilsCrossed, grad: 'from-orange-400 to-rose-500', title: bn ? 'কী রান্না করবেন' : 'What to cook', text: bn ? `ঘরে যা আছে তা দিয়ে ${d(recipes.length)}টি রেসিপি থেকে` : `From ${recipes.length} recipes, using what you have` },
    { href: '/plan', icon: CalendarDays, grad: 'from-sky-400 to-indigo-500', title: bn ? 'খাবার ও বাজার পরিকল্পনা' : 'Meal & grocery plan', text: bn ? 'একা বা পরিবার — সপ্তাহ/মাসের মেনু ও খরচ' : 'Single or family — weekly/monthly menu and cost' },
    { href: '/foods', icon: ShoppingBasket, grad: 'from-amber-400 to-orange-500', title: bn ? 'সব খাবার' : 'All foods', text: bn ? `${d(shoppableItems.length)}টি খাবার — পুষ্টি ও কোথায় পাবেন` : `${shoppableItems.length} foods — nutrition and where to buy` },
  ];

  return (
    <Page>
      <header className="relative overflow-hidden rounded-3xl bg-brand-gradient p-6 text-white shadow-xl shadow-emerald-700/20 sm:p-8">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-amber-300/30 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-teal-300/30 blur-3xl" />
        <span aria-hidden className="pointer-events-none absolute -bottom-4 right-3 select-none text-7xl opacity-90 drop-shadow-lg sm:text-8xl">🍛</span>
        <div className="relative max-w-[78%] space-y-2">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{bn ? 'প্রতিদিনের খাবার, আজকের দামে' : "Everyday food, at today's prices"}</h1>
          <p className="text-sm text-white/90 sm:text-base">
            {bn ? 'কী রান্না করবেন, কত খরচ হবে আর কোথায় কিনবেন — সরকারি বাজারদর ও বাংলাদেশি খাদ্য তালিকা থেকে।' : 'What to cook, what it costs and where to buy — from official market prices and the Bangladesh food table.'}
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link href="/recipes" className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-emerald-700 shadow-sm hover:bg-emerald-50 dark:bg-white dark:text-emerald-700">{bn ? 'আজ কী রান্না করবেন?' : 'What to cook today?'}</Link>
            <Link href="/plan" className="rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/40 backdrop-blur hover:bg-white/25">{bn ? 'সপ্তাহের পরিকল্পনা' : 'Plan the week'}</Link>
          </div>
        </div>
      </header>

      <Card className="p-0">
        <div className="flex items-baseline justify-between px-4 pt-3">
          <h2 className="font-semibold">{bn ? 'আজকের বাজারদর' : "Today's prices"}</h2>
          <span className="text-xs text-slate-500">{bn ? `টিসিবি, ঢাকা • ${d(tcbReport.reportDate)}` : `TCB Dhaka • ${tcbReport.reportDate}`}</span>
        </div>
        <ul className="grid grid-cols-2 gap-px p-2 sm:grid-cols-4">
          {staples.map((s) => {
            const week = s.weekAgo ? (s.weekAgo.min + s.weekAgo.max) / 2 : null;
            const pct = week ? Math.round(((s.priceAvg - week) / week) * 100) : 0;
            const unit = UNIT_LABELS[s.unit] ?? { en: s.unit, bn: s.unit };
            const catalogId = shoppableItems.find((i) => i.priceId === s.foodId)?.id;
            return (
              <li key={s.foodId}>
                <Link href={catalogId ? `/foods/${catalogId}` : '/prices'} className="block rounded-xl px-2 py-2 hover:bg-slate-50 dark:hover:bg-slate-800">
                  <div className="truncate text-sm text-slate-600 dark:text-slate-300">{bn ? s.nameBn : s.nameEn}</div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold tabular-nums">৳{d(Math.round(s.priceAvg))}</span>
                    <span className="text-xs text-slate-500">/{bn ? unit.bn : unit.en}</span>
                    {pct !== 0 && (
                      <span className={`inline-flex items-center text-xs ${pct > 0 ? 'text-rose-600' : 'text-brand-700'}`}>
                        {pct > 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}{d(Math.abs(pct))}%
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link href="/prices" className="block border-t border-slate-100 px-4 py-2.5 text-sm font-medium text-brand-700 dark:border-slate-800">
          {bn ? 'সব দাম দেখুন →' : 'See all prices →'}
        </Link>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        {tiles.map(({ href, icon: Icon, title, text, grad }) => (
          <Link key={href} href={href} className="group flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm shadow-slate-900/[0.03] transition hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-md dark:bg-slate-900/70 dark:border-slate-800">
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${grad} text-white shadow-md transition group-hover:scale-105`}><Icon className="h-5 w-5" /></span>
            <span>
              <span className="block font-semibold">{title}</span>
              <span className="text-sm text-slate-600 dark:text-slate-400">{text}</span>
            </span>
          </Link>
        ))}
      </div>

      <section className="space-y-2">
        <h2 className="font-semibold">{bn ? 'ঘরে কী আছে?' : 'What do you have at home?'}</h2>
        <div className="flex flex-wrap gap-2">
          {PANTRY.map((id) => getCatalogItem(id)).filter(Boolean).map((f) => (
            <Link key={f!.id} href={`/recipes?i=${f!.id}`} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 py-1 pl-1 pr-3 text-sm shadow-sm hover:border-brand-400 dark:bg-slate-900/70 dark:border-slate-700">
              <Tile {...itemVisual(f!)} size="sm" className="!h-7 !w-7 !rounded-full !text-sm" />
              {bn ? f!.nameBn : f!.nameEn}
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">{bn ? 'দ্রুত পরিকল্পনা' : 'Quick plans'}</h2>
        <div className="grid grid-cols-3 gap-2 text-center text-sm">
          {[
            { q: 'a=1&c=0&e=0&d=7&m=saving', bn: 'একা, সাশ্রয়ী সপ্তাহ', en: 'Single, saving week' },
            { q: 'a=2&c=2&e=0&d=7&m=balanced', bn: '৪ জনের পরিবার, সপ্তাহ', en: 'Family of 4, week' },
            { q: 'a=2&c=2&e=1&d=30&m=balanced', bn: '৫ জন, পুরো মাস', en: '5 people, month' },
          ].map((p) => (
            <Link key={p.q} href={`/plan?${p.q}`} className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white to-emerald-50/70 px-2 py-3 font-medium shadow-sm transition hover:-translate-y-0.5 hover:border-brand-400 dark:from-slate-900 dark:to-emerald-950/40 dark:border-slate-800">
              {bn ? p.bn : p.en}
            </Link>
          ))}
        </div>
      </section>

      <p className="text-xs text-slate-500">
        {bn ? 'দাম: টিসিবি (প্রতিদিন), WFP (মাসিক)। পুষ্টি: FAO/INFOODS বাংলাদেশ খাদ্য উপাদান সারণি। ' : 'Prices: TCB (daily), WFP (monthly). Nutrition: FAO/INFOODS Food Composition Table for Bangladesh. '}
        <Link href="/data-health" className="underline">{bn ? 'বিস্তারিত' : 'Details'}</Link>
      </p>
    </Page>
  );
}
