'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { ShieldCheck, Heart, User, ExternalLink } from 'lucide-react';
import { DeveloperModal } from '@/components/ui/DeveloperModal';

export const Footer: React.FC = () => {
  const { t } = useLanguage();
  const [isDevModalOpen, setIsDevModalOpen] = useState<boolean>(false);

  return (
    <>
      <footer className="mt-16 bg-slate-900 text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-slate-800">
            <div>
              <div className="flex items-center space-x-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold text-base">
                  🌾
                </div>
                <span className="font-extrabold text-white text-lg">{t('appName')}</span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                {t('tagline')}
              </p>
              <p className="text-xs text-brand-400 font-semibold uppercase tracking-wider">
                🇧🇩 Built for Bangladeshi Households
              </p>
            </div>

            <div className="md:col-span-2 bg-slate-800/60 p-5 rounded-2xl border border-slate-700/60">
              <div className="flex items-center gap-2 mb-2 text-amber-400">
                <ShieldCheck className="w-5 h-5 flex-shrink-0" />
                <h4 className="font-bold text-sm text-slate-100">Nutrition & Health Safety Disclaimer</h4>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {t('disclaimer')}
              </p>
              <p className="text-[11px] text-slate-400 mt-2">
                All prices, market estimations, and nutrition values are contextual guidelines. Always inspect food freshness at your local bazaar or supermarket.
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
            <p>© {new Date().getFullYear()} Everyday Food BD. Free for everyone in Bangladesh.</p>

            <div className="flex items-center gap-2">
              <span>Made with</span>
              <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
              <span>by</span>
              <button
                onClick={() => setIsDevModalOpen(true)}
                className="font-extrabold text-emerald-400 hover:text-emerald-300 underline underline-offset-4 flex items-center gap-1 transition-colors"
              >
                <span className="notranslate" translate="no">Sifat Shishir</span>
                <User className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Developer Modal */}
      <DeveloperModal
        isOpen={isDevModalOpen}
        onClose={() => setIsDevModalOpen(false)}
      />
    </>
  );
};
