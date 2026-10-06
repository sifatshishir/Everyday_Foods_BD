'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { 
  Home, 
  CalendarDays, 
  BookOpen, 
  Scale, 
  ShoppingBag, 
  PieChart, 
  Bot, 
  Heart, 
  HelpCircle,
  Globe,
  UtensilsCrossed
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { lang, setLang, t } = useLanguage();

  const navItems = [
    { href: '/', label: t('home'), icon: Home },
    { href: '/what-to-cook', label: t('whatToCook'), icon: UtensilsCrossed },
    { href: '/planner', label: t('myWeek'), icon: CalendarDays },
    { href: '/budget', label: t('budgetPlanner'), icon: PieChart },
    { href: '/guide', label: t('foodGuide'), icon: BookOpen },
    { href: '/compare', label: t('compareFoods'), icon: Scale },
    { href: '/grocery', label: t('groceryList'), icon: ShoppingBag },
    { href: '/help-me-choose', label: t('helpChoose'), icon: HelpCircle },
    { href: '/assistant', label: t('aiAssistant'), icon: Bot },
    { href: '/favorites', label: t('favorites'), icon: Heart },
  ];

  const mobileNavItems = [
    { href: '/', label: t('home'), icon: Home },
    { href: '/what-to-cook', label: t('whatToCook'), icon: UtensilsCrossed },
    { href: '/planner', label: t('myWeek'), icon: CalendarDays },
    { href: '/budget', label: t('budgetPlanner'), icon: PieChart },
    { href: '/assistant', label: t('aiAssistant'), icon: Bot },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 min-h-screen fixed left-0 top-0 z-30 shadow-sm">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-emerald-400 flex items-center justify-center text-white font-bold text-lg shadow-md group-hover:scale-105 transition-transform">
              🌾
            </div>
            <div>
              <span className="font-extrabold text-slate-900 dark:text-white text-lg tracking-tight block">
                {t('appName')}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-brand-600 font-semibold block -mt-1">
                Bangladesh First
              </span>
            </div>
          </Link>
        </div>

        {/* Language Switcher Bar */}
        <div className="px-4 py-3 bg-brand-50/50 dark:bg-slate-800/50 mx-3 my-3 rounded-xl flex items-center justify-between">
          <span className="text-xs text-slate-600 dark:text-slate-300 font-medium flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-brand-600" />
            Language / ভাষা:
          </span>
          <div className="flex bg-white dark:bg-slate-700 p-0.5 rounded-lg border border-slate-200 dark:border-slate-600">
            <button
              onClick={() => setLang('bn')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                lang === 'bn'
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-brand-600'
              }`}
            >
              বাংলা 🇧🇩
            </button>
            <button
              onClick={() => setLang('en')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                lang === 'en'
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-brand-600'
              }`}
            >
              EN 🇬🇧
            </button>
          </div>
        </div>

        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
                  isActive
                    ? 'bg-brand-50 dark:bg-brand-950/50 text-brand-700 dark:text-brand-400 font-semibold shadow-xs border border-brand-200 dark:border-brand-800'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-brand-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Free Banner in Sidebar */}
        <div className="p-4 m-3 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-slate-800 dark:to-slate-800 rounded-2xl border border-emerald-100 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">100% Free Forever</span>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
            {t('freeNoLogin')}
          </p>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold text-base">
            🌾
          </div>
          <span className="font-extrabold text-slate-900 dark:text-white text-base">
            {t('appName')}
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
            className="px-2.5 py-1 text-xs font-bold bg-brand-50 text-brand-700 dark:bg-slate-800 dark:text-brand-300 rounded-lg border border-brand-200 dark:border-slate-700 flex items-center gap-1"
          >
            <Globe className="w-3 h-3" />
            {lang === 'bn' ? 'EN 🇬🇧' : 'বাংলা 🇧🇩'}
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 px-2 py-1.5 flex justify-around items-center shadow-lg">
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center py-1 px-3 rounded-xl transition-all ${
                isActive
                  ? 'text-brand-600 dark:text-brand-400 font-bold scale-105'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] leading-none">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </>
  );
};
