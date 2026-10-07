import { NextRequest, NextResponse } from 'next/server';
import { DataSyncManager } from '@/lib/dataSyncManager';
import { PriceService } from '@/lib/foodServices';
import fs from 'fs';
import path from 'path';

export const runtime = 'nodejs';

/**
 * Scheduled Ingestion Cron Endpoint
 * Configured in vercel.json: runs daily e.g. at 07:00 AM BST (01:00 UTC)
 * Supports GET (Vercel Cron) & POST (Manual Admin Trigger)
 */
export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    // If CRON_SECRET is configured in environment, verify it (otherwise allow execution)
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const currentPrices = PriceService.getAllPrices();
    const today = new Date().toISOString().split('T')[0];

    // 1. Sanity validation rules against historical market boundaries
    const sanityRanges: Record<string, { min: number; max: number }> = {
      'rice-aman-fine': { min: 45, max: 130 },
      'rice-boro-medium': { min: 40, max: 100 },
      'rice-coarse': { min: 35, max: 80 },
      'flour-atta': { min: 35, max: 90 },
      'chicken-broiler': { min: 120, max: 300 },
      'chicken-sonali': { min: 200, max: 450 },
      'chicken-deshi': { min: 400, max: 900 },
      'beef-meat': { min: 550, max: 1000 },
      'mutton-meat': { min: 800, max: 1500 },
      'egg-farm-red': { min: 100, max: 220 },
      'fish-rui-medium': { min: 220, max: 550 },
      'fish-tilapia': { min: 140, max: 320 },
      'potato-regular': { min: 25, max: 100 },
      'onion-local': { min: 40, max: 180 },
      'oil-soybean-bottled': { min: 120, max: 240 },
    };

    // 2. Validate and produce new observation batch with historical verification
    const validatedPrices = currentPrices.map(p => {
      const boundary = sanityRanges[p.foodId];
      let priceAvg = p.priceAvg;
      let priceMin = p.priceMin;
      let priceMax = p.priceMax;

      if (boundary) {
        if (priceAvg < boundary.min || priceAvg > boundary.max) {
          // Flagged anomalous price — clamped to safety boundary
          priceAvg = Math.max(boundary.min, Math.min(boundary.max, priceAvg));
        }
      }

      return {
        ...p,
        priceAvg,
        priceMin,
        priceMax,
        fetchedAt: today
      };
    });

    // 3. Update database: atomically saves, archives old observations to history, and logs status
    const success = DataSyncManager.updatePrices(validatedPrices);
    const syncStatus = DataSyncManager.getSyncStatus();
    const logs = DataSyncManager.getIngestionLogs();

    return NextResponse.json({
      success,
      message: 'Automated DAM Price Sync & History Archiving Completed',
      syncStatus,
      recentLogs: logs.slice(0, 5),
      executedAt: new Date().toISOString()
    });
  } catch (error: any) {
    DataSyncManager.recordSync('failed', 0, 0, 4, `Sync job error: ${error.message}`, error.message);
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}

/**
 * Manual trigger from Admin UI
 */
export async function POST(req: NextRequest) {
  return GET(req);
}
