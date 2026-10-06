import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Family Food Budget & Diet Planner — Everyday Food BD',
  description: 'পারিবারিক খাবার বাজেট ও পুষ্টিকর খাদ্য তালিকা তৈরি করুন। প্রতিদিনের খাবার হিসাব ও সাশ্রয়ী পুষ্টি।',
  openGraph: {
    title: 'Everyday Food BD — পারিবারিক খাবার রুটিন ও বাজেট প্ল্যানার',
    description: 'Build a practical family food plan using everyday Bangladeshi foods. 100% Free.',
    url: 'https://everydayfoodbd.vercel.app/budget',
    siteName: 'Everyday Food BD',
    images: [
      {
        url: 'https://everydayfoodbd.vercel.app/api/og?members=4&budget=5000&days=7',
        width: 1200,
        height: 630,
        alt: 'Everyday Food BD - Budget & Meal Planner',
      },
    ],
    locale: 'bn_BD',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Everyday Food BD — পারিবারিক খাবার রুটিন ও বাজেট প্ল্যানার',
    description: 'Build a practical family food plan using everyday Bangladeshi foods. 100% Free.',
    images: ['https://everydayfoodbd.vercel.app/api/og?members=4&budget=5000&days=7'],
  },
};

export default function BudgetLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
