'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

type Theme = 'light' | 'dark';

const ThemeContext = createContext<{ theme: Theme; toggle: () => void } | undefined>(undefined);

/**
 * Runs before the page paints (inlined in <head>) so there is no flash of the wrong theme.
 * Uses the saved choice, else the phone/computer's own dark-mode setting.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('ef_theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}var d=document.documentElement;d.classList.toggle('dark',t==='dark');d.style.colorScheme=t}catch(e){}})();`;

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  }, []);

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    const d = document.documentElement;
    d.classList.toggle('dark', next === 'dark');
    d.style.colorScheme = next;
    try { localStorage.setItem('ef_theme', next); } catch { /* private mode */ }
  };

  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};

export function ThemeToggle({ className = '', label }: { className?: string; label?: { light: string; dark: string } }) {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';
  const text = label ? (dark ? label.light : label.dark) : undefined;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={dark ? 'Light theme' : 'Dark theme'}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-brand-400 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 ${className}`}
    >
      {dark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-500" />}
      {text && <span>{text}</span>}
    </button>
  );
}
