'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { ThemeToggle } from '@/context/ThemeContext';
import { Home, CalendarDays, BookOpen, Scale, Heart, Globe, UtensilsCrossed, MoreHorizontal, X, Database, Tag, ShoppingBasket } from 'lucide-react';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { lang, setLang, t } = useLanguage();
  const [moreOpen, setMoreOpen] = useState(false);

  const bn = lang === 'bn';
  const navItems = [
    { href: '/', label: t('home'), icon: Home },
    { href: '/prices', label: bn ? 'আজকের বাজারদর' : "Today's prices", icon: Tag },
    { href: '/recipes', label: bn ? 'কী রান্না করবেন' : 'What to cook', icon: UtensilsCrossed },
    { href: '/plan', label: bn ? 'খাবার ও বাজার পরিকল্পনা' : 'Meal & grocery plan', icon: CalendarDays },
    { href: '/foods', label: bn ? 'সব খাবার' : 'All foods', icon: ShoppingBasket },
    { href: '/guide', label: t('foodGuide'), icon: BookOpen },
    { href: '/compare', label: t('compareFoods'), icon: Scale },
    { href: '/favorites', label: t('favorites'), icon: Heart },
    { href: '/data-health', label: bn ? 'তথ্যের উৎস' : 'Data sources', icon: Database },
  ];

  // Primary tabs always visible on mobile
  const primaryMobileItems = [
    { href: '/', label: t('home'), icon: Home },
    { href: '/prices', label: bn ? 'বাজারদর' : 'Prices', icon: Tag },
    { href: '/recipes', label: bn ? 'রান্না' : 'Cook', icon: UtensilsCrossed },
    { href: '/plan', label: bn ? 'পরিকল্পনা' : 'Plan', icon: CalendarDays },
  ];

  // Extra items shown in "More" drawer
  const extraMobileItems = navItems.filter(
    item => !primaryMobileItems.find(p => p.href === item.href)
  );

  return (
    <>
      {/* ─── Desktop Sidebar ─────────────────────────────────── */}
      <aside className="hidden md:flex flex-col w-64 bg-white/85 dark:bg-slate-950/80 backdrop-blur-xl border-r border-slate-200 dark:border-slate-800 min-h-screen fixed left-0 top-0 z-30 shadow-sm">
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

        {/* Language + theme */}
        <div className="px-3 py-2.5 bg-brand-50/60 dark:bg-slate-800/60 mx-3 my-3 rounded-xl flex items-center justify-between gap-2">
          <span className="sr-only">Language / ভাষা</span>
          <Globe className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" aria-hidden />
          <div className="flex flex-1 bg-white dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setLang('bn')}
              className={`flex-1 px-2 py-1 text-xs font-semibold rounded-md transition-all ${
                lang === 'bn'
                  ? 'bg-brand-gradient text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-brand-600'
              }`}
            >
              বাংলা
            </button>
            <button
              onClick={() => setLang('en')}
              className={`flex-1 px-2 py-1 text-xs font-semibold rounded-md transition-all ${
                lang === 'en'
                  ? 'bg-brand-gradient text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-brand-600'
              }`}
            >
              English
            </button>
          </div>
          <ThemeToggle />
        </div>

        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.href === '/' ? pathname === '/' : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-brand-50 to-emerald-50/40 dark:from-brand-950/70 dark:to-slate-900 text-brand-700 dark:text-brand-300 font-semibold shadow-xs border border-brand-200 dark:border-brand-800'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-brand-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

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

      {/* ─── Mobile Top Header ───────────────────────────────── */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-40 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 h-14 flex items-center justify-between shadow-sm">
        <Link href="/" className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-emerald-400 flex items-center justify-center text-white font-bold text-base shadow-sm">
            🌾
          </div>
          <div>
            <span className="font-extrabold text-slate-900 dark:text-white text-sm leading-tight block">
              {t('appName')}
            </span>
            <span className="text-[9px] uppercase tracking-wider text-brand-600 font-semibold block -mt-0.5">
              Bangladesh First
            </span>
          </div>
        </Link>
        <div className="flex items-center gap-2">
        <ThemeToggle />
        <button
          onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
          className="px-3 py-1.5 text-xs font-bold bg-brand-50 text-brand-700 dark:bg-slate-800 dark:text-brand-300 rounded-xl border border-brand-200 dark:border-slate-700 flex items-center gap-1.5"
        >
          <Globe className="w-3 h-3" />
          {lang === 'bn' ? 'English' : 'বাংলা'}
        </button>
        </div>
      </header>

      {/* ─── Mobile Bottom Navigation Bar ───────────────────── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/90 dark:bg-slate-950/90 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 shadow-2xl">
        <div className="flex items-stretch h-16">
          {primaryMobileItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.href === '/' ? pathname === '/' : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMoreOpen(false)}
                className={`flex-1 flex flex-col items-center justify-center gap-0.5 transition-all ${
                  isActive
                    ? 'text-brand-600 dark:text-brand-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <div className={`p-1.5 rounded-xl transition-all ${isActive ? 'bg-brand-50 dark:bg-brand-950/50' : ''}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className={`text-[10px] leading-none font-semibold ${isActive ? 'font-bold' : ''}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}

          {/* More Button */}
          <button
            onClick={() => setMoreOpen(!moreOpen)}
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 transition-all ${
              moreOpen ? 'text-brand-600 dark:text-brand-400' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <div className={`p-1.5 rounded-xl transition-all ${moreOpen ? 'bg-brand-50 dark:bg-brand-950/50' : ''}`}>
              {moreOpen ? <X className="w-5 h-5" /> : <MoreHorizontal className="w-5 h-5" />}
            </div>
            <span className="text-[10px] leading-none font-semibold">
              {lang === 'bn' ? 'আরও' : 'More'}
            </span>
          </button>
        </div>
      </nav>

      {/* ─── Mobile "More" Drawer ────────────────────────────── */}
      {moreOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="absolute bottom-16 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shadow-2xl rounded-t-3xl p-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mb-4" />
            <p className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 px-1">
              {lang === 'bn' ? 'সকল পেজ' : 'All Pages'}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {extraMobileItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.href === '/' ? pathname === '/' : pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border transition-all ${
                      isActive
                        ? 'bg-brand-50 dark:bg-brand-950/50 border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-[10px] font-semibold text-center leading-tight">
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
