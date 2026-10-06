'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { Settings, Globe, Trash2, ShieldCheck } from 'lucide-react';

export default function SettingsPage() {
  const { lang, setLang, t } = useLanguage();

  const handleClearData = () => {
    if (confirm('Clear all locally saved family profiles and plans?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="space-y-8 px-4 sm:px-6 lg:px-8 pt-6 max-w-3xl mx-auto pb-12">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-soft space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
          <Settings className="w-3.5 h-3.5" />
          <span>App Settings / সেটিংস</span>
        </div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">
          Settings & Preferences
        </h1>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-soft space-y-6">
        {/* Language */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-brand-600" />
              Application Language / ভাষা
            </h4>
            <p className="text-xs text-slate-500">Choose between Bangla 🇧🇩 and English 🇬🇧</p>
          </div>

          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setLang('bn')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                lang === 'bn' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              বাংলা 🇧🇩
            </button>
            <button
              onClick={() => setLang('en')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                lang === 'en' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              EN 🇬🇧
            </button>
          </div>
        </div>

        {/* Clear Data */}
        <div className="flex items-center justify-between pt-2">
          <div>
            <h4 className="font-bold text-sm text-rose-600 flex items-center gap-2">
              <Trash2 className="w-4 h-4" />
              Reset Local Storage Data
            </h4>
            <p className="text-xs text-slate-500">Resets saved family profile and weekly routine back to default.</p>
          </div>

          <button
            onClick={handleClearData}
            className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 transition-colors"
          >
            Reset App Data
          </button>
        </div>
      </div>
    </div>
  );
}
