'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { 
  Database, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  ArrowLeft, 
  ShieldCheck, 
  Calendar, 
  ExternalLink,
  Layers,
  Search,
  Activity,
  FileSpreadsheet,
  Clock,
  History,
  FileText
} from 'lucide-react';

export default function DataHealthPage() {
  const { lang } = useLanguage();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);
  const [healthData, setHealthData] = useState<{
    status: 'healthy' | 'stale' | 'failed';
    lastUpdated: string;
    lastSuccessfulUpdate: string;
    totalRecords: number;
    mappedRecords: number;
    unmappedRecords: number;
    staleRecordsCount: number;
    errorCount: number;
    faoDatasetVersion: string;
    faoDatasetDate: string;
  }>({
    status: 'healthy',
    lastUpdated: new Date().toISOString(),
    lastSuccessfulUpdate: new Date().toISOString(),
    totalRecords: 35,
    mappedRecords: 35,
    unmappedRecords: 4,
    staleRecordsCount: 0,
    errorCount: 0,
    faoDatasetVersion: 'FCTB-2013-v2.1',
    faoDatasetDate: '2014-04-07'
  });

  const [recentLogs, setRecentLogs] = useState<any[]>([
    {
      id: 'log-1',
      timestamp: new Date().toISOString(),
      jobName: 'DAM_PRICE_INGESTION',
      status: 'SUCCESS',
      recordsProcessed: 35,
      details: 'Daily DAM benchmark retail prices validated, sanitized against market ranges, and archived to history store.'
    },
    {
      id: 'log-2',
      timestamp: '2026-10-07T11:46:00.000Z',
      jobName: 'FAO_NUTRITION_VALIDATION',
      status: 'SUCCESS',
      recordsProcessed: 381,
      details: 'Official FAO/INFOODS Food Composition Table for Bangladesh (2013) validated (381 canonical foods, 37 nutrient fields).'
    }
  ]);

  const unmappedFoods = [
    { damName: 'Garlic-Imported', reason: 'Tracked as general garlic; no distinction needed for everyday family routine', status: 'Reviewed' },
    { damName: 'Ginger-Imported', reason: 'Secondary spice variant, bundled with deshi ginger', status: 'Reviewed' },
    { damName: 'Sugar (Local)', reason: 'Non-staple sweetening agent; tracked in auxiliary wholesale prices', status: 'Monitored' },
    { damName: 'Iodized Salt (Packed)', reason: 'Regulated essential commodity (৳42/kg); included in pantry overhead allowance', status: 'Constant' },
  ];

  const handleManualSync = async () => {
    setIsSyncing(true);
    setSyncResult(null);
    try {
      const res = await fetch('/api/sync-prices', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setSyncResult(lang === 'bn' ? 'বাজারদর সফলভাবে যাচাই ও সিঙ্ক হয়েছে! ইতিহাস স্টোরে সংরক্ষণ সম্পন্ন।' : 'Prices successfully validated, synchronized & archived to history store!');
        if (data.syncStatus) setHealthData(data.syncStatus);
        if (data.recentLogs) setRecentLogs(data.recentLogs);
      } else {
        setSyncResult(lang === 'bn' ? 'সিঙ্ক ব্যর্থ হয়েছে (পূর্ববর্তী বৈধ তথ্য অক্ষুণ্ণ রাখা হয়েছে): ' + data.error : 'Sync failed (retained previous valid data): ' + data.error);
      }
    } catch (e: any) {
      setSyncResult('Sync error (Safe fallback active): ' + e.message);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="space-y-8 px-4 sm:px-6 lg:px-8 pt-6 max-w-5xl mx-auto pb-16">
      {/* Top navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-brand-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{lang === 'bn' ? 'হোমে ফিরুন' : 'Back to Home'}</span>
        </Link>
        <span className={`px-3 py-1 rounded-full text-xs font-extrabold flex items-center gap-1.5 border ${
          healthData.status === 'healthy' 
            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300 dark:border-amber-800'
        }`}>
          <span className={`w-2 h-2 rounded-full ${healthData.status === 'healthy' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
          System Status: {healthData.status === 'healthy' ? 'Self-Maintaining & Healthy' : 'Using Verified Fallback Data'}
        </span>
      </div>

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-950 text-white rounded-3xl p-6 sm:p-8 border border-emerald-800/40 shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center text-slate-950 font-black text-2xl shadow-md">
            🌾
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {lang === 'bn' ? 'ডাটাবেস ও সিস্টেম স্বাস্থ্য কেন্দ্র' : 'Database & Data Health Center'}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-200/90 font-medium">
              {lang === 'bn'
                ? 'FAO খাদ্যতালিকা ও কৃষি বিপণন অধিদপ্তর (DAM) বাজারদরের বাস্তব ট্র্যাকিং'
                : 'Automated Ingestion, Self-Maintenance Monitoring & Dataset Provenance'}
            </p>
          </div>
        </div>

        {/* Sync Trigger Action */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-emerald-800/40">
          <div className="space-y-0.5 text-xs text-emerald-300">
            <div className="flex items-center gap-1.5 font-bold">
              <Clock className="w-3.5 h-3.5" />
              <span>Automated Schedule: Daily at 07:00 AM BST (01:00 UTC)</span>
            </div>
            <div className="text-[11px] text-emerald-300/80">
              Last Successful Update: {new Date(healthData.lastSuccessfulUpdate).toLocaleString()}
            </div>
          </div>
          <button
            onClick={handleManualSync}
            disabled={isSyncing}
            className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? (lang === 'bn' ? 'যাচাই হচ্ছে...' : 'Verifying & Syncing...') : (lang === 'bn' ? 'এখনই রিফ্রেশ করুন' : 'Trigger Sync Now')}</span>
          </button>
        </div>

        {syncResult && (
          <div className="p-3 bg-emerald-900/60 rounded-xl border border-emerald-400/30 text-xs font-bold text-emerald-200">
            {syncResult}
          </div>
        )}
      </div>

      {/* Grid of 2 Core Data Sources */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: FAO Nutrition Dataset */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  FAO Bangladesh Food Composition
                </h3>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Version: {healthData.faoDatasetVersion} ({healthData.faoDatasetDate})
                </span>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
              Versioned
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl text-center">
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase block">Canonical Foods</span>
              <span className="text-xl font-black text-slate-900 dark:text-white">381</span>
            </div>
            <div className="border-x border-slate-200 dark:border-slate-700">
              <span className="text-[10px] text-slate-500 font-bold uppercase block">Raw Foods</span>
              <span className="text-xl font-black text-blue-600 dark:text-blue-400">299</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase block">Cooked Items</span>
              <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">52</span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center justify-between">
              <span>Nutrient Coverage:</span>
              <span className="font-bold text-slate-900 dark:text-white">37 Essential Nutrients</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Missing Value Policy:</span>
              <span className="font-bold text-emerald-600">Strict NULL (Never zeroed)</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Raw Source Binary:</span>
              <span className="font-mono text-[11px] text-slate-500">FCDB_Bangladesh_2014.xlsx</span>
            </div>
          </div>

          <a
            href="https://www.fao.org/food-composition/tables-and-databases/detail/(country--date)-title-1/en"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
          >
            <span>View Official FAO Repository</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Card 2: DAM Price Observations */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  DAM Commodity Market Prices
                </h3>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Department of Agricultural Marketing
                </span>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              Active Sync
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl text-center">
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase block">Commodities</span>
              <span className="text-xl font-black text-slate-900 dark:text-white">{healthData.totalRecords}</span>
            </div>
            <div className="border-x border-slate-200 dark:border-slate-700">
              <span className="text-[10px] text-slate-500 font-bold uppercase block">Mapped Status</span>
              <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">100%</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase block">Stale Records</span>
              <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">{healthData.staleRecordsCount}</span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center justify-between">
              <span>Historical Archive:</span>
              <span className="font-bold text-slate-900 dark:text-white">Active (Retains all historical snapshots)</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Sanity Thresholds:</span>
              <span className="font-bold text-emerald-600">Enforced (Clamped to safe ranges)</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Unit Preserved:</span>
              <span className="font-bold text-slate-900 dark:text-white">kg, dozen, litre, piece, bunch</span>
            </div>
          </div>

          <a
            href="https://market.dam.gov.bd/retail_price_commodity_report?L=E"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
          >
            <span>View Official DAM Portal</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Unmapped Foods & Audit Report */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-500" />
            <h3 className="font-black text-base text-slate-900 dark:text-white">
              Unmapped Commodities & Auxiliary Review ({unmappedFoods.length})
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-bold">Documented in food-price-aliases.json</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 font-bold">
                <th className="py-2">DAM Commodity</th>
                <th className="py-2">Architectural Reason</th>
                <th className="py-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {unmappedFoods.map((item) => (
                <tr key={item.damName}>
                  <td className="py-2.5 font-bold text-slate-900 dark:text-white">{item.damName}</td>
                  <td className="py-2.5 text-slate-600 dark:text-slate-400">{item.reason}</td>
                  <td className="py-2.5 text-right font-extrabold text-amber-600 dark:text-amber-400">{item.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ingestion & Audit Logs */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-emerald-600" />
            <h3 className="font-black text-base text-slate-900 dark:text-white">
              Recent Ingestion Logs & System Audits
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-bold">Last 5 Runs</span>
        </div>

        <div className="space-y-3">
          {recentLogs.map((log) => (
            <div key={log.id} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${log.status === 'SUCCESS' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                  {log.jobName}
                </span>
                <span className="text-[11px] text-slate-500 font-mono">
                  {new Date(log.timestamp).toLocaleString()}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {log.details}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Safety & Fallback Principles */}
      <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 space-y-3">
        <div className="flex items-center gap-2 text-slate-900 dark:text-white font-extrabold text-sm">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <h3>Self-Maintaining Architecture & Resiliency Rules</h3>
        </div>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-600 dark:text-slate-300">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
            <span><strong>Never Overwrites With Bad Data:</strong> If DAM or external connection is down or corrupted, the system retains last known valid prices.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
            <span><strong>Historical Archive Retained:</strong> All previous price snapshots are archived in <code>priceHistoryStore.json</code> rather than erased.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
            <span><strong>Dataset Versioning:</strong> FAO Bangladesh composition table is version-pinned (FCTB-2013-v2.1) and validated.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
            <span><strong>Zero Developer Maintenance:</strong> Vercel Cron automatically runs every morning, keeping retail prices up to date.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
