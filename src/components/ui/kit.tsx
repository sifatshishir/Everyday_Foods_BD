'use client';

import Link from 'next/link';
import React from 'react';
import { clsx } from 'clsx';
import { Minus, Plus, Search, X } from 'lucide-react';

/** Small shared building blocks so every page looks and behaves the same. */

/** Primary call-to-action style (green gradient). */
export const btnPrimary =
  'bg-brand-gradient text-white shadow-md shadow-emerald-600/20 hover:brightness-110 active:brightness-95 transition';
/** Secondary (outlined) button style. */
export const btnSecondary =
  'border border-slate-200 bg-white/80 text-slate-800 hover:border-brand-400 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 transition';

export function Page({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={clsx('mx-auto w-full max-w-3xl px-4 py-5 sm:py-8 space-y-5', className)}>{children}</div>;
}

export function PageHeader({ title, subtitle, back }: { title: string; subtitle?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="space-y-1.5">
      {back && (
        <Link href={back.href} className="text-sm text-slate-500 hover:text-brand-700 dark:text-slate-400 dark:hover:text-brand-400">
          ← {back.label}
        </Link>
      )}
      <h1 className="text-gradient text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
      {subtitle && <p className="text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>}
    </header>
  );
}

export function Card({ children, className, as: As = 'div', ...rest }: { children: React.ReactNode; className?: string; as?: any } & Record<string, any>) {
  return (
    <As
      className={clsx(
        'rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm shadow-slate-900/[0.03] backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none',
        className,
      )}
      {...rest}
    >
      {children}
    </As>
  );
}

/** A coloured gradient square with an emoji — the picture for a food or dish. */
export function Tile({ emoji, gradient, thumb, size = 'md', className }: { emoji: string; gradient: string; img?: string; thumb?: string; credit?: unknown; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  return (
    <span
      aria-hidden
      className={clsx(
        'relative grid shrink-0 place-items-center overflow-hidden bg-gradient-to-br shadow-sm ring-1 ring-black/5 dark:ring-white/10',
        gradient,
        size === 'sm' && 'h-10 w-10 rounded-xl text-xl',
        size === 'md' && 'h-14 w-14 rounded-2xl text-3xl',
        size === 'lg' && 'h-20 w-20 rounded-3xl text-5xl',
        className,
      )}
    >
      <span className="drop-shadow-[0_2px_2px_rgba(0,0,0,0.25)]">{emoji}</span>
      {thumb && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumb} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
      )}
    </span>
  );
}

/** Banner at the top of food and recipe pages: AI photo when available, else gradient + emoji. */
export function Hero({ emoji, gradient, img, credit, children }: { emoji: string; gradient: string; img?: string; thumb?: string; credit?: { author: string; license: string; url: string }; children: React.ReactNode }) {
  return (
    <div className={clsx('relative overflow-hidden rounded-3xl bg-gradient-to-br p-5 text-white shadow-lg sm:p-6', gradient, img && 'min-h-[13rem] sm:min-h-[15rem]')}>
      <span aria-hidden className="pointer-events-none absolute -right-3 -bottom-6 select-none text-[7.5rem] leading-none opacity-90 drop-shadow-[0_6px_10px_rgba(0,0,0,0.25)] sm:text-[9rem]">
        {emoji}
      </span>
      {img ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt="" className="absolute inset-0 h-full w-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent sm:bg-gradient-to-r sm:from-black/70 sm:via-black/35" />
          {credit ? (
            <a href={credit.url} target="_blank" rel="noreferrer" className="absolute right-3 top-3 z-10 max-w-[60%] truncate rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-medium text-white/90 backdrop-blur hover:bg-black/60" title={`Photo: ${credit.author} · ${credit.license} · Wikimedia Commons`}>
              📷 {credit.author} · {credit.license}
            </a>
          ) : (
            <span className="absolute right-3 top-3 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-medium text-white/85 backdrop-blur" title="AI-generated illustration / এআই দিয়ে তৈরি ছবি">AI</span>
          )}
        </>
      ) : (
        <div aria-hidden className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/20 blur-2xl" />
      )}
      <div className={clsx('relative space-y-1 [text-shadow:0_1px_3px_rgba(0,0,0,0.45)]', img ? 'flex min-h-[10rem] max-w-[90%] flex-col justify-end sm:min-h-[12rem] sm:max-w-[65%]' : 'max-w-[70%]')}>{children}</div>
    </div>
  );
}

export function Chip({ active, onClick, children, className }: { active?: boolean; onClick?: () => void; children: React.ReactNode; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={clsx(
        'shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm transition-colors',
        active
          ? 'border-transparent bg-brand-gradient text-white shadow-sm shadow-emerald-600/20'
          : 'border-slate-200 bg-white/80 text-slate-700 hover:border-brand-400 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200',
        className,
      )}
    >
      {children}
    </button>
  );
}

export function ChipRow({ children }: { children: React.ReactNode }) {
  return <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">{children}</div>;
}

export function SearchBox({ value, onChange, placeholder, autoFocus }: { value: string; onChange: (v: string) => void; placeholder: string; autoFocus?: boolean }) {
  return (
    <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 shadow-sm shadow-slate-900/[0.03] focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/10 dark:border-slate-700 dark:bg-slate-900/70">
      <Search className="h-5 w-5 text-slate-400" aria-hidden />
      <input
        type="text"
        inputMode="search"
        enterKeyHint="search"
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent text-base outline-none placeholder:text-slate-400"
      />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label="Clear" className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
          <X className="h-4 w-4" />
        </button>
      )}
    </label>
  );
}

export function Stepper({ label, value, onChange, min = 0, max = 20, hint, format = String }: { label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; hint?: string; format?: (v: number) => string }) {
  const btn = 'grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white/80 hover:border-brand-500 disabled:opacity-30 dark:border-slate-700 dark:bg-slate-800';
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div>
        <div className="font-medium">{label}</div>
        {hint && <div className="text-xs text-slate-500 dark:text-slate-400">{hint}</div>}
      </div>
      <div className="flex items-center gap-3">
        <button type="button" aria-label={`${label} −`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))} className={btn}>
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-6 text-center text-lg font-semibold tabular-nums">{format(value)}</span>
        <button type="button" aria-label={`${label} +`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))} className={btn}>
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function Segmented<T extends string | number>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="grid rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => (
        <button key={String(o.value)} type="button" onClick={() => onChange(o.value)} aria-pressed={o.value === value}
          className={clsx('rounded-lg px-2 py-2 text-sm font-medium transition-colors',
            o.value === value ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-950 dark:text-brand-300' : 'text-slate-600 dark:text-slate-300')}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

const SOURCE_STYLE: Record<string, string> = {
  TCB: 'bg-brand-50 text-brand-800 border-brand-200 dark:bg-brand-950/60 dark:text-brand-300 dark:border-brand-800',
  WFP: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
  mine: 'bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800',
  estimate: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
};

/** Where a price comes from — always shown next to a price. */
export function SourceBadge({ source, title, lang }: { source: 'TCB' | 'WFP' | 'estimate' | 'mine'; title?: string; lang: 'bn' | 'en' }) {
  const label = source === 'mine' ? (lang === 'bn' ? 'আমার দাম' : 'My price') : source === 'TCB' ? (lang === 'bn' ? 'টিসিবি' : 'TCB') : source === 'WFP' ? 'WFP' : lang === 'bn' ? 'আনুমানিক' : 'Estimate';
  return (
    <span title={title} className={clsx('inline-flex items-center rounded-md border px-1.5 py-0.5 text-[11px] font-medium', SOURCE_STYLE[source])}>
      {label}
    </span>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">{children}</div>;
}

export function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between gap-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
