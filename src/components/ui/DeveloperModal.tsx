'use client';

import React, { useRef, useEffect } from 'react';
import Image from 'next/image';
import { useLanguage } from '@/context/LanguageContext';
import { ExternalLink, Heart, Briefcase, Quote } from 'lucide-react';

interface DeveloperModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DeveloperModal: React.FC<DeveloperModalProps> = ({ isOpen, onClose }) => {
  const { lang } = useLanguage();
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on backdrop (outside) click
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
      onClose();
    }
  };

  // Close on Escape key
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={handleBackdropClick}
    >
      <div
        ref={panelRef}
        className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 relative"
      >
        {/* Header gradient banner */}
        <div className="h-32 bg-gradient-to-r from-emerald-600 via-teal-600 to-slate-900 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-950/40 text-white hover:bg-slate-950/60 flex items-center justify-center font-bold backdrop-blur-md transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Profile body */}
        <div className="px-6 relative -mt-16 pb-6 space-y-5">
          <div className="flex items-end justify-between">
            <div className="relative w-28 h-28 rounded-2xl overflow-hidden border-4 border-white dark:border-slate-900 shadow-xl bg-slate-100">
              <Image
                src="/images/shishir.jpg"
                alt="Sifat Shishir"
                title="Sifat Shishir"
                fill
                className="object-cover"
                priority
              />
            </div>
            <a
              href="https://www.facebook.com/sifat.shishir"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
            >
              <span>Facebook Profile</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Name & Title */}
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="text-2xl font-black text-slate-900 dark:text-white notranslate" translate="no">
                Sifat Shishir
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                Creator
              </span>
            </div>
            <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5" />
              Software Development Lead at Enosis Solutions
            </p>
          </div>

          {/* Quote */}
          <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-2">
            <div className="flex items-center gap-1.5 text-amber-500 font-bold text-xs">
              <Quote className="w-4 h-4" />
              <span>Project Story &amp; Vision</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic">
              &quot;I built Everyday Food BD as a passion project to help Bangladeshi families make better everyday food choices — a practical household companion that answers: What should we cook today? How can we eat nutritiously within budget? How can we shop smarter at local bazaars?&quot;
            </p>
          </div>

          <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500">
            <span>Built with ❤️ for Bangladesh</span>
            <button
              onClick={onClose}
              className="font-bold text-slate-700 dark:text-slate-300 hover:underline"
            >
              Close Window
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
