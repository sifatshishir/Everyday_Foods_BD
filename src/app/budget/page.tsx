import type { Metadata } from 'next';
import BudgetPlannerPage from './BudgetPlannerClient';

const BASE = 'https://everydayfoodbd.vercel.app';

// generateMetadata reads the real URL search params so the OG image reflects
// the actual plan that was shared (members, budget, days, protein, market).
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}): Promise<Metadata> {
  const params = await searchParams;

  const members = String(params.members || '4');
  const budget  = String(params.budget  || '5000');
  const days    = String(params.days    || '7');
  const protein = String(params.protein || 'balanced');
  const market  = String(params.market  || 'kacha_bazar');
  const division = String(params.division || 'dhaka');

  const numMembers = Math.max(1, parseInt(members, 10) || 4);
  const numBudget  = parseInt(budget, 10) || 5000;
  const numDays    = Math.max(1, parseInt(days, 10) || 7);
  const dailyPP    = Math.round(numBudget / (numMembers * numDays));

  const planLabel  = numMembers === 1 ? '1-Person' : `${numMembers}-Person Family`;
  const ogTitle    = `${numDays}-Day ${planLabel} Food Plan — BDT ${numBudget.toLocaleString()} (BDT ${dailyPP}/person/day)`;
  const ogDesc     = `Practical Bangladeshi family meal plan. Budget BDT ${numBudget.toLocaleString()} for ${numMembers} person${numMembers > 1 ? 's' : ''} over ${numDays} days. 100% Free.`;

  const ogImageUrl =
    `${BASE}/api/og?members=${members}&budget=${budget}&days=${days}&protein=${protein}&market=${market}&division=${division}`;

  const pageUrl =
    `${BASE}/budget?members=${members}&budget=${budget}&days=${days}&protein=${protein}&market=${market}&division=${division}`;

  return {
    title: `${ogTitle} | Everyday Food BD`,
    description: ogDesc,
    openGraph: {
      title: ogTitle,
      description: ogDesc,
      url: pageUrl,
      siteName: 'Everyday Food BD',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: ogTitle,
        },
      ],
      locale: 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: ogDesc,
      images: [ogImageUrl],
    },
  };
}

export default BudgetPlannerPage;
