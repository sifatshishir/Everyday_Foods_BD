'use client';

import Link from 'next/link';
import React from 'react';
import { clsx } from 'clsx';
import { Minus, Plus, Search, X } from 'lucide-react';

/** Small shared building blocks so every page looks and behaves the same. */

export function Page({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={clsx('mx-auto w-full max-w-3xl px-4 py-5 sm:py-8 space-y-5', className)}>{children}</div>;
}

export function PageHeader({ title, subtitle, back }: { title: string; subtitle?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="space-y-1">
      {back && (
        <Link href={back.href} className="text-sm text-slate-500 hover:text-brand-700">
          ← {back.label}
        </Link>
      )}
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h1>
      {subtitle && <p className="text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>}
    </header>
  );
}

export function Card({ children, className, as: As = 'div', ...rest }: { children: React.ReactNode; className?: string; as?: any } & Record<string, any>) {
  return (
    <As className={clsx('rounded-2xl border border-slate-200/80 bg-white dark:bg-slate-900 dark:border-slate-800 p-4', className)} {...rest}>
      {children}
    </As>
  );
}

export function Chip({ active, onClick, children, className }: { active?: boolean; onClick?: () => void; children: React.ReactNode; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={clsx(
        'shrink-0 rounded-full border px-3 py-1.5 text-sm transition-colors whitespace-nowrap',
        active
          ? 'border-brand-600 bg-brand-600 text-white'
          : 'border-slate-200 bg-white text-slate-700 hover:border-brand-400 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200',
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
    <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 focus-within:border-brand-500 dark:bg-slate-900 dark:border-slate-700">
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
        <button type="button" onClick={() => onChange('')} aria-label="Clear" className="text-slate-400 hover:text-slate-600">
          <X className="h-4 w-4" />
        </button>
      )}
    </label>
  );
}

export function Stepper({ label, value, onChange, min = 0, max = 20, hint, format = String }: { label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; hint?: string; format?: (v: number) => string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div>
        <div className="font-medium">{label}</div>
        {hint && <div className="text-xs text-slate-500">{hint}</div>}
      </div>
      <div className="flex items-center gap-3">
        <button type="button" aria-label={`${label} −`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}
          className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 disabled:opacity-30 hover:border-brand-500 dark:border-slate-700">
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-6 text-center text-lg font-semibold tabular-nums">{format(value)}</span>
        <button type="button" aria-label={`${label} +`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}
          className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 disabled:opacity-30 hover:border-brand-500 dark:border-slate-700">
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function Segmented<T extends string | number>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="grid rounded-xl bg-slate-100 p-1 dark:bg-slate-800" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => (
        <button key={String(o.value)} type="button" onClick={() => onChange(o.value)} aria-pressed={o.value === value}
          className={clsx('rounded-lg px-2 py-2 text-sm font-medium transition-colors', o.value === value ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-900' : 'text-slate-600 dark:text-slate-300')}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

const SOURCE_STYLE: Record<string, string> = {
  TCB: 'bg-brand-50 text-brand-800 border-brand-200',
  WFP: 'bg-sky-50 text-sky-800 border-sky-200',
  estimate: 'bg-amber-50 text-amber-800 border-amber-200',
};

/** Where a price comes from — always shown next to a price. */
export function SourceBadge({ source, title, lang }: { source: 'TCB' | 'WFP' | 'estimate'; title?: string; lang: 'bn' | 'en' }) {
  const label = source === 'TCB' ? (lang === 'bn' ? 'টিসিবি' : 'TCB') : source === 'WFP' ? 'WFP' : lang === 'bn' ? 'আনুমানিক' : 'Estimate';
  return (
    <span title={title} className={clsx('inline-flex items-center rounded-md border px-1.5 py-0.5 text-[11px] font-medium', SOURCE_STYLE[source])}>
      {label}
    </span>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">{children}</div>;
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
