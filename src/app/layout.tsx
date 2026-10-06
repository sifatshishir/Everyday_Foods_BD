import type { Metadata } from 'next';
import './globals.css';
import { LanguageProvider } from '@/context/LanguageContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Analytics } from "@vercel/analytics/next"

export const metadata: Metadata = {
  title: 'Everyday Food BD — Know Your Food, Plan Meals & Shop Smarter',
  description: 'Practical food guidance for everyday Bangladeshi life. Plan weekly family meals, understand food choices like Deshi vs Broiler, and shop within budget.',
  metadataBase: new URL('https://everydayfoodbd.vercel.app'),
  openGraph: {
    title: 'Everyday Food BD — পারিবারিক খাবার রুটিন ও বাজেট প্ল্যানার',
    description: 'Build a practical family food plan using everyday Bangladeshi foods. 100% Free.',
    url: 'https://everydayfoodbd.vercel.app',
    siteName: 'Everyday Food BD',
    images: [
      {
        url: 'https://everydayfoodbd.vercel.app/api/og?members=4&budget=5000&days=7',
        width: 1200,
        height: 630,
        alt: 'Everyday Food BD - Family Food & Budget Planner',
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn" className="scroll-smooth">
      <body className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans antialiased text-slate-900 dark:text-slate-100">
        <LanguageProvider>
          <Analytics></Analytics>
          <div className="flex flex-1">
            <Navbar />
            {/* pt-14 on mobile = space for sticky top header (56px); md:pt-0 = sidebar handles spacing */}
            <main className="flex-1 md:ml-64 pt-14 md:pt-0 pb-24 md:pb-6 transition-all min-w-0 overflow-x-hidden">
              {children}
            </main>
          </div>
          <div className="md:ml-64 mb-16 md:mb-0">
            <Footer />
          </div>
        </LanguageProvider>
      </body>
    </html>
  );
}
