import type { Metadata } from 'next';
import './globals.css';
import { LanguageProvider } from '@/context/LanguageContext';
import { PriceAreaProvider } from '@/context/PriceAreaContext';
import { ThemeProvider, THEME_INIT_SCRIPT } from '@/context/ThemeContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Analytics } from "@vercel/analytics/next"

export const metadata: Metadata = {
  title: 'Everyday Food BD — আজকের বাজারদর, রেসিপি ও খাবার পরিকল্পনা',
  description: "Daily official Bangladeshi market prices, recipes from what you have at home, and family meal & grocery plans costed at today's prices.",
  metadataBase: new URL('https://everyday-foods-bd.vercel.app'),
  openGraph: {
    title: 'Everyday Food BD — আজকের বাজারদরে খাবার ও বাজার পরিকল্পনা',
    description: 'Daily market prices, recipes and family meal plans for Bangladesh. Free.',
    url: 'https://everyday-foods-bd.vercel.app',
    siteName: 'Everyday Food BD',
    images: [
      {
        url: 'https://everyday-foods-bd.vercel.app/api/og?members=4&budget=5000&days=7',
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
    title: 'Everyday Food BD — আজকের বাজারদরে খাবার ও বাজার পরিকল্পনা',
    description: 'Daily market prices, recipes and family meal plans for Bangladesh. Free.',
    images: ['https://everyday-foods-bd.vercel.app/api/og?members=4&budget=5000&days=7'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // translate="no": the app has its own Bangla/English switch; stop the browser from auto-translating it.
    <html lang="bn" translate="no" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <meta name="google" content="notranslate" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="notranslate app-backdrop min-h-screen flex flex-col font-sans antialiased text-slate-900 dark:text-slate-100">
        <ThemeProvider>
          <LanguageProvider>
          <PriceAreaProvider>
            <Analytics />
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
          </PriceAreaProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
