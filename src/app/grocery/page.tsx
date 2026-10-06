'use client';

import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { getSavedGroceryItems, saveGroceryItems, getSavedWeeklyPlan } from '@/lib/storage';
import { generateGroceryListFromPlan } from '@/lib/planEngine';
import { foodCategoryMetadata } from '@/data/bangladeshiFoods';
import { GroceryItem } from '@/types';
import { ShoppingBag, Plus, Trash2, Check, Copy, Printer } from 'lucide-react';

export default function GroceryPlannerPage() {
  const { lang, t } = useLanguage();
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [copied, setCopied] = useState<boolean>(false);
  const [newItemName, setNewItemName] = useState<string>('');
  const [newItemQty, setNewItemQty] = useState<string>('');

  useEffect(() => {
    const saved = getSavedGroceryItems();
    if (saved && saved.length > 0) {
      setItems(saved);
    } else {
      const plan = getSavedWeeklyPlan();
      const generated = generateGroceryListFromPlan(plan);
      setItems(generated);
      saveGroceryItems(generated);
    }
  }, []);

  const handleToggleCheck = (id: string) => {
    const updated = items.map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    setItems(updated);
    saveGroceryItems(updated);
  };

  const handleDeleteItem = (id: string) => {
    const updated = items.filter((item) => item.id !== id);
    setItems(updated);
    saveGroceryItems(updated);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    const newItem: GroceryItem = {
      id: `custom-${Date.now()}`,
      foodId: 'custom',
      name: newItemName,
      nameBn: newItemName,
      category: 'vegetables',
      quantity: newItemQty || '1 kg',
      quantityBn: newItemQty || '১ কেজি',
      estimatedCostBDT: 100,
      checked: false,
    };

    const updated = [...items, newItem];
    setItems(updated);
    saveGroceryItems(updated);
    setNewItemName('');
    setNewItemQty('');
  };

  const totalCost = items.reduce((acc, curr) => acc + (curr.checked ? 0 : curr.estimatedCostBDT), 0);
  const targetBudget = 6000;

  const handleCopyText = () => {
    const text = items
      .map((i) => `${i.checked ? '✅' : '☐'} ${lang === 'bn' ? i.nameBn : i.name} — ${lang === 'bn' ? i.quantityBn : i.quantity}`)
      .join('\n');
    navigator.clipboard.writeText(`🛒 Everyday Food BD Grocery List:\n\n${text}\n\nEstimated Total: ৳${totalCost}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 px-4 sm:px-6 lg:px-8 pt-6 max-w-5xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-bold">
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Smart Shopping Checklist / বাজার তালিকা</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {lang === 'bn' ? 'সাপ্তাহিক বাজারের তালিকা' : 'This Week\'s Grocery List'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Auto-generated from your weekly meal plan. Check off items while at the market.
          </p>
        </div>

        {/* Cost summary card */}
        <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
          <div className="text-right">
            <span className="text-[10px] text-slate-500 font-semibold uppercase block">Estimated Total</span>
            <span className="text-2xl font-black text-emerald-600">৳{totalCost.toLocaleString()}</span>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-700" />
          <div>
            <span className="text-[10px] text-slate-500 font-semibold uppercase block">Target Budget</span>
            <span className="text-sm font-bold text-slate-700 dark:text-slate-300">৳{targetBudget.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Quick Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <form onSubmit={handleAddItem} className="flex-1 flex gap-2 min-w-[280px]">
          <input
            type="text"
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            placeholder={lang === 'bn' ? 'নতুন বাজার আইটেম যুক্ত করুন...' : 'Add item (e.g. Chili, Garlic)...'}
            className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold focus:outline-none"
          />
          <input
            type="text"
            value={newItemQty}
            onChange={(e) => setNewItemQty(e.target.value)}
            placeholder="Qty (e.g. 500g)"
            className="w-28 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold focus:outline-none"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </form>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyText}
            className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied List!' : 'Copy Text'}</span>
          </button>

          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Grocery Items Checklist with Clean Category Badges */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-soft space-y-3">
        {items.map((item) => {
          const meta = foodCategoryMetadata[item.category] || { emoji: '🥬', color: 'from-emerald-500 to-green-600' };

          return (
            <div
              key={item.id}
              onClick={() => handleToggleCheck(item.id)}
              className={`cursor-pointer p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                item.checked
                  ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-brand-500 shadow-xs'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-colors flex-shrink-0 ${
                    item.checked
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700'
                  }`}
                >
                  {item.checked && <Check className="w-4 h-4 stroke-[3]" />}
                </div>

                {/* Aesthetic Category Emoji Badge */}
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-xl flex-shrink-0">
                  {meta.emoji}
                </div>

                <div>
                  <h4 className={`font-bold text-sm text-slate-900 dark:text-white ${item.checked ? 'line-through text-slate-400' : ''}`}>
                    {lang === 'bn' ? item.nameBn : item.name}
                  </h4>
                  <span className="text-xs text-slate-500">
                    {lang === 'bn' ? item.quantityBn : item.quantity}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                  ~৳{item.estimatedCostBDT}
                </span>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteItem(item.id);
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-700 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
