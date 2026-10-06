import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'What Should I Cook Today? (আজ কী রান্না করব?) — Everyday Food BD',
  description: 'ঘরে থাকা ১-২টি উপকরণ সিলেক্ট করুন এবং সাথে সাথে পান ঝটপট ও পুষ্টিকর বাঙালি রেসিপি, টিপস ও ভিডিও।',
  openGraph: {
    title: 'আজ কী রান্না করব? — ঘরে থাকা উপকরণে ঝটপট ম্যাজিক রান্না',
    description: 'Select whatever you have in your kitchen (even just potato & eggs) and get instant step-by-step recipes!',
    url: 'https://everydayfoodbd.vercel.app/what-to-cook',
    siteName: 'Everyday Food BD',
    images: [
      {
        url: 'https://everydayfoodbd.vercel.app/api/og?members=4&budget=5000&days=7',
        width: 1200,
        height: 630,
        alt: 'What Should I Cook Today - Everyday Food BD',
      },
    ],
    locale: 'bn_BD',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'আজ কী রান্না করব? — Everyday Food BD Pantry Chef',
    description: 'Instant step-by-step recipes from ingredients you have at home.',
    images: ['https://everydayfoodbd.vercel.app/api/og?members=4&budget=5000&days=7'],
  },
};

export default function WhatToCookLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
