'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { ExternalLink, Briefcase, Quote, Heart, ArrowLeft } from 'lucide-react';

export default function CreatorPage() {
  const { lang } = useLanguage();

  return (
    <div className="space-y-8 px-4 sm:px-6 lg:px-8 pt-6 max-w-3xl mx-auto pb-12">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-brand-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </Link>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-soft">
        <div className="h-40 bg-gradient-to-r from-emerald-700 via-teal-700 to-slate-900 relative" />

        <div className="px-6 sm:px-8 relative -mt-16 pb-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="relative w-32 h-32 rounded-3xl overflow-hidden border-4 border-white dark:border-slate-900 shadow-xl bg-slate-100">
              <Image
                src="/images/shishir.jpg"
                alt="Sifat Shishir"
                fill
                className="object-cover"
                priority
              />
            </div>

            <a
              href="https://www.facebook.com/sifat.shishir"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 transition-colors self-start sm:self-auto"
            >
              <span>Connect on Facebook</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-black text-slate-900 dark:text-white notranslate" translate="no">
              Sifat Shishir
            </h1>
            <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
              <Briefcase className="w-4 h-4" />
              Software Development Lead at Enosis Solutions
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
              <Quote className="w-5 h-5 text-amber-500" />
              Creator Quote & Vision
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
              &quot;I built Everyday Food BD completely as a passion project to help Bangladeshi households make better everyday food decisions. It is not a rigid diet app—it is a practical household companion that answers everyday questions: What should we cook today? How can we buy nutritious food within our budget? And how can we shop smarter at our local bazaars?&quot;
            </p>
          </div>

          <div className="text-xs text-slate-500 flex items-center gap-1">
            <span>Made with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>for Bangladeshi families worldwide.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
