'use client';

import { useLanguage } from '@/context/LanguageContext';
import { Card, Page, PageHeader, Section } from '@/components/ui/kit';
import { tcbReport, wfpReport } from '@/lib/prices';
import { catalogItems, getItemPrice, shoppableItems, toBnDigits } from '@/lib/catalog';
import { recipes } from '@/lib/recipes';

export default function DataSourcesPage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const d = (v: number | string) => (bn ? toBnDigits(v) : String(v));

  const stale = tcbReport.items.filter((i) => i.status === 'stale').length;
  const ageDays = Math.floor((Date.now() - new Date(`${tcbReport.reportDate}T00:00:00+06:00`).getTime()) / 86400000);
  const wfpMonths = [...new Set(wfpReport.items.map((i) => i.month))].sort();
  const prices = shoppableItems.map((i) => getItemPrice(i, false));
  const direct = prices.filter((p) => p && p.source !== 'estimate').length;
  const estimated = prices.filter((p) => p?.source === 'estimate').length;
  const withNutrition = catalogItems.filter((i) => i.nutrition).length;
  const goodRecipes = recipes.filter((r) => r.nutritionCoverage >= 0.9).length;

  const rows: { title: string; value: string; note: string; href?: string; ok: boolean }[] = [
    {
      title: bn ? 'টিসিবি দৈনিক বাজারদর (ঢাকা)' : 'TCB daily retail prices (Dhaka)',
      value: bn ? `${d(tcbReport.reportDate)} • ${d(tcbReport.items.length)}টি পণ্য` : `${tcbReport.reportDate} • ${tcbReport.items.length} items`,
      note: bn
        ? `${ageDays <= 1 ? 'হালনাগাদ' : `${d(ageDays)} দিন আগের`}। ${stale ? `${d(stale)}টি পণ্য আজকের তালিকায় নেই — সর্বশেষ জানা দাম দেখানো হচ্ছে।` : 'সব পণ্য আজকের তালিকা থেকে।'} টিসিবি এখন স্ক্যান করা PDF দেয়; OCR দিয়ে পড়া হয়, আর একই তালিকার আরেকটি সংখ্যা মিললে তবেই দাম নেওয়া হয়। হাতে হালনাগাদ করা হয় (npm run fetch:tcb); ৬০%-এর বেশি হঠাৎ পরিবর্তন বাদ দেওয়া হয়।`
        : `${ageDays <= 1 ? 'Up to date' : `${ageDays} days old`}. ${stale ? `${stale} items missing from the latest list — showing last known price.` : 'All items from the latest list.'} TCB now posts a scanned PDF; it is read with OCR, and a price is used only when another figure on the same sheet confirms it. Updated by hand (npm run fetch:tcb); jumps over 60% are rejected.`,
      href: tcbReport.sourceUrl,
      ok: ageDays <= 4,
    },
    {
      title: bn ? 'WFP মাসিক বাজার পর্যবেক্ষণ' : 'WFP monthly market monitoring',
      value: bn ? `${wfpMonths.join(', ')} • ${d(wfpReport.items.length)}টি পণ্য` : `${wfpMonths.join(', ')} • ${wfpReport.items.length} items`,
      note: bn
        ? 'টিসিবি তালিকায় নেই এমন সবজি, মাছ ও ফলের দেশজুড়ে মধ্যম দর (HDX, CC BY-IGO)। প্রতি সপ্তাহে দেখা হয়।'
        : 'National median for vegetables, fish and fruit not on TCB\'s list (HDX, CC BY-IGO). Checked weekly.',
      href: wfpReport.sourceUrl,
      ok: true,
    },
    {
      title: bn ? 'দামের আওতা' : 'Price coverage',
      value: bn ? `${d(direct)}টি খাবারের সরাসরি দাম, ${d(estimated)}টি আনুমানিক` : `${direct} foods with a direct price, ${estimated} estimated`,
      note: bn
        ? 'বাকি খাবারের দাম কাছাকাছি খাবারের মধ্যম দাম থেকে অনুমান করা হয় এবং সবসময় "আনুমানিক" লেখা থাকে। মসলা, প্যাকেটজাত ও ব্র্যান্ডের পণ্যের দাম অনুমান করা হয় না।'
        : 'Other foods use the median of similar foods and are always labelled "estimate". Spices, packaged and branded goods are never estimated.',
      ok: true,
    },
    {
      title: bn ? 'পুষ্টি তথ্য' : 'Nutrition data',
      value: bn ? `${d(withNutrition)}/${d(catalogItems.length)}টি খাবার` : `${withNutrition}/${catalogItems.length} foods`,
      note: bn ? 'FAO/INFOODS বাংলাদেশ খাদ্য উপাদান সারণি ২০১৩ (প্রতি ১০০ গ্রাম)।' : 'FAO/INFOODS Food Composition Table for Bangladesh 2013 (per 100 g).',
      href: 'https://www.fao.org/infoods/infoods/tables-and-databases/faoinfoods-databases/en/',
      ok: true,
    },
    {
      title: bn ? 'রেসিপি' : 'Recipes',
      value: bn ? `${d(recipes.length)}টি রেসিপি • ${d(goodRecipes)}টির পূর্ণ পুষ্টি হিসাব` : `${recipes.length} recipes • ${goodRecipes} with full nutrition`,
      note: bn
        ? 'আমাদের নিজেদের লেখা, প্রতিটি উপকরণ খাদ্য তালিকার সাথে যাচাই করা। অন্য ওয়েবসাইটের রেসিপি কপি করা হয় না।'
        : 'Written by us; every ingredient is checked against the food list. We never copy other websites\' recipes.',
      ok: true,
    },
  ];

  return (
    <Page>
      <PageHeader
        title={bn ? 'তথ্যের উৎস' : 'Data sources'}
        subtitle={bn ? 'দাম ও পুষ্টির তথ্য কোথা থেকে আসে এবং কতটা হালনাগাদ' : 'Where prices and nutrition come from, and how fresh they are'}
      />
      <div className="space-y-3">
        {rows.map((r) => (
          <Card key={r.title} className="space-y-1">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-semibold">{r.title}</h2>
              <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${r.ok ? 'bg-brand-500' : 'bg-amber-500'}`} aria-label={r.ok ? 'ok' : 'stale'} />
            </div>
            <div className="text-sm font-medium tabular-nums">{r.value}</div>
            <p className="text-sm text-slate-600 dark:text-slate-400">{r.note}</p>
            {r.href && <a href={r.href} target="_blank" rel="noreferrer" className="text-sm text-brand-700 underline">{bn ? 'মূল উৎস' : 'Original source'}</a>}
          </Card>
        ))}
      </div>
      <Section title={bn ? 'কীভাবে তথ্য আনা হয়' : 'How data is collected'}>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {bn
            ? 'শুধু সরকারি ও উন্মুক্ত তথ্য ব্যবহার করা হয়, নিজেদের পরিচয় দিয়ে এবং দিনে একবার। কোনো দোকান বা ওয়েবসাইট থেকে গোপনে তথ্য সংগ্রহ করা হয় না। দাম ঢাকার খুচরা বাজারের; আপনার এলাকায় কিছুটা ভিন্ন হতে পারে।'
            : 'Only public and open data is used, fetched once a day with an honest identity. No shop or website is scraped covertly. Prices are Dhaka retail and may differ a little in your area.'}
        </p>
      </Section>
    </Page>
  );
}
