'use client';

import React, { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { useLanguage } from '@/context/LanguageContext';
import { Download, Share2, Facebook, MessageCircle, Copy, Check, Sparkles, Utensils, Users, Calendar, Wallet } from 'lucide-react';

interface ViralCardProps {
  cardType?: 'familyPlan' | 'budgetChallenge' | 'foodComparison';
  title?: string;
  subtitle?: string;
  familySize?: number;
  weeklyBudget?: number;
  plannedDaysCount?: number;
  highlightText?: string;
  sampleMeals?: {
    breakfast?: string;
    lunch?: string;
    snack?: string;
    dinner?: string;
  };
  costPerPersonDay?: number;
  shareCustomUrl?: string;
}

export const ViralCardGenerator: React.FC<ViralCardProps> = ({
  cardType = 'familyPlan',
  title,
  subtitle,
  familySize = 4,
  weeklyBudget = 5000,
  plannedDaysCount = 7,
  highlightText = 'Zero food waste • 100% Seasonal Bangladeshi ingredients',
  sampleMeals,
  costPerPersonDay,
  shareCustomUrl,
}) => {
  const { lang } = useLanguage();
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  const computedCostPerPersonDay =
    costPerPersonDay ||
    Math.round(weeklyBudget / (Math.max(1, familySize) * Math.max(1, plannedDaysCount)));

  const defaultTitle =
    title ||
    (lang === 'bn'
      ? `${familySize} সদস্যের ${plannedDaysCount} দিনের খাবার রুটিন`
      : `Our Family ${plannedDaysCount}-Day Food Plan`);

  const defaultSubtitle =
    subtitle ||
    (lang === 'bn'
      ? `বাজেট ৳${weeklyBudget.toLocaleString()} • প্রতিদিন প্রতিজন মাত্র ৳${computedCostPerPersonDay}`
      : `Budget ৳${weeklyBudget.toLocaleString()} • Daily ৳${computedCostPerPersonDay} per person`);

  // Detect live origin (Always guarantee public domain for localhost so Facebook & WhatsApp crawlers can render the image card)
  const getShareUrl = (): string => {
    let base = 'https://everydayfoodbd.vercel.app';
    if (typeof window !== 'undefined') {
      const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      if (!isLocal) {
        base = window.location.origin;
      }
    }
    if (shareCustomUrl) {
      return shareCustomUrl.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/, base);
    }
    return `${base}/budget?members=${familySize}&budget=${weeklyBudget}&days=${plannedDaysCount}`;
  };

  const finalShareUrl = getShareUrl();

  const shareText = `🌾 Everyday Food BD — ${plannedDaysCount} Days Family Food Plan (এভরিডে ফুড বিডি)
👨‍👩‍👧‍👦 Family / পরিবার: ${familySize} ${lang === 'bn' ? 'সদস্য' : 'Members'}
💰 Budget / বাজেট: ৳${weeklyBudget.toLocaleString()} (৳${computedCostPerPersonDay}/person/day)
✨ Feature: "${highlightText}"

🍽️ Sample Routine:
🌅 Breakfast: ${sampleMeals?.breakfast || 'Dim Porota & Cha / Ruti'}
☀️ Lunch: ${sampleMeals?.lunch || 'Rui Macher Jhol + Shak + Dal'}
☕ Evening: ${sampleMeals?.snack || 'Muri Makha & Seasonal Fruit'}
🌙 Dinner: ${sampleMeals?.dinner || 'Chicken Bhuna & Sobji'}

👉 View & Customize Live Plan:
${finalShareUrl}`;

  // Pixel-perfect auto-wrapped HTML5 Canvas renderer returning dataURL, Blob, and File
  const getCardCanvasAndBlob = (): Promise<{ dataUrl: string; blob: Blob | null; file: File | null }> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const width = 1200;
      const height = 1000;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        resolve({ dataUrl: '', blob: null, file: null });
        return;
      }

      // Background Gradient
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#022c22'); // Darkest emerald
      grad.addColorStop(0.3, '#064e3b'); // Emerald 900
      grad.addColorStop(0.7, '#134e4a'); // Teal 900
      grad.addColorStop(1, '#0f172a'); // Slate 900
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Ambient circular glows
      ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
      ctx.beginPath();
      ctx.arc(width - 80, height - 80, 280, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(245, 158, 11, 0.08)';
      ctx.beginPath();
      ctx.arc(80, 80, 240, 0, Math.PI * 2);
      ctx.fill();

      // Outer Rounded Border
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
      ctx.lineWidth = 4;
      ctx.strokeRect(30, 30, width - 60, height - 60);

      // Header Bar
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(60, 60, 64, 64);
      ctx.font = 'bold 36px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#0f172a';
      ctx.fillText('🌾', 72, 108);

      ctx.textAlign = 'left';
      ctx.font = 'bold 34px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('Everyday Food BD', 145, 95);

      ctx.font = '20px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#a7f3d0';
      ctx.fillText('এভরিডে ফুড বিডি — পারিবারিক খাবার ও বাজেট প্ল্যানার 🇧🇩', 145, 125);

      // Badge Right
      ctx.fillStyle = 'rgba(245, 158, 11, 0.2)';
      ctx.fillRect(width - 320, 65, 260, 52);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.strokeRect(width - 320, 65, 260, 52);
      ctx.font = 'bold 20px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#fde68a';
      ctx.fillText(cardType === 'budgetChallenge' ? '৳ BUDGET CHALLENGE' : `${plannedDaysCount} DAYS PLAN`, width - 305, 98);

      // Helper function to draw wrapped/fitted text
      const drawFittedText = (text: string, x: number, y: number, maxWidth: number, initialSize: number, color: string, isBold: boolean = true) => {
        let size = initialSize;
        ctx.textAlign = 'center';
        do {
          ctx.font = `${isBold ? 'bold ' : ''}${size}px "Segoe UI", Roboto, sans-serif`;
          if (ctx.measureText(text).width <= maxWidth || size <= 20) break;
          size -= 2;
        } while (size > 20);
        ctx.fillStyle = color;
        ctx.fillText(text, x, y);
      };

      // Main Title & Subtitle (Auto-fitted so text never clips outside)
      drawFittedText(defaultTitle, width / 2, 215, width - 140, 42, '#ffffff', true);
      drawFittedText(defaultSubtitle, width / 2, 265, width - 160, 24, '#a7f3d0', false);

      // 3 Stat Boxes
      const boxY = 320;
      const boxW = 340;
      const boxH = 140;
      const gap = 30;
      const startX = (width - (3 * boxW + 2 * gap)) / 2;

      // Box 1: Family Size
      ctx.fillStyle = 'rgba(6, 78, 59, 0.75)';
      ctx.fillRect(startX, boxY, boxW, boxH);
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.4)';
      ctx.strokeRect(startX, boxY, boxW, boxH);
      ctx.font = 'bold 18px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#6ee7b7';
      ctx.fillText('👨‍👩‍👧‍👦 FAMILY SIZE', startX + boxW / 2, boxY + 45);
      ctx.font = 'bold 36px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${familySize} Members`, startX + boxW / 2, boxY + 100);

      // Box 2: Total Budget
      const box2X = startX + boxW + gap;
      ctx.fillStyle = 'rgba(6, 78, 59, 0.75)';
      ctx.fillRect(box2X, boxY, boxW, boxH);
      ctx.strokeRect(box2X, boxY, boxW, boxH);
      ctx.font = 'bold 18px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#fde68a';
      ctx.fillText('💰 TOTAL BUDGET', box2X + boxW / 2, boxY + 45);
      ctx.font = 'bold 36px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(`৳${weeklyBudget.toLocaleString()}`, box2X + boxW / 2, boxY + 100);

      // Box 3: Daily Per Person
      const box3X = startX + 2 * (boxW + gap);
      ctx.fillStyle = 'rgba(6, 78, 59, 0.75)';
      ctx.fillRect(box3X, boxY, boxW, boxH);
      ctx.strokeRect(box3X, boxY, boxW, boxH);
      ctx.font = 'bold 18px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#5eead4';
      ctx.fillText('🗓️ DAILY / PERSON', box3X + boxW / 2, boxY + 45);
      ctx.font = 'bold 36px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`৳${computedCostPerPersonDay} / day`, box3X + boxW / 2, boxY + 100);

      // Sample Meals Preview Box
      const mealBoxY = 495;
      const mealBoxW = width - 120;
      const mealBoxH = 220;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
      ctx.fillRect(60, mealBoxY, mealBoxW, mealBoxH);
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
      ctx.strokeRect(60, mealBoxY, mealBoxW, mealBoxH);

      ctx.textAlign = 'left';
      ctx.font = 'bold 22px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#6ee7b7';
      ctx.fillText(`🍲 Sample Daily Menu Preview (${plannedDaysCount * 4} Total Meals Planned)`, 85, mealBoxY + 42);

      // 4 Meal Columns
      const colW = (mealBoxW - 40) / 4;
      const colY = mealBoxY + 85;

      const truncateText = (str: string, maxLen: number = 26) => {
        return str.length > maxLen ? str.slice(0, maxLen - 2) + '..' : str;
      };

      // Breakfast
      ctx.font = 'bold 18px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText('🌅 Breakfast', 85, colY);
      ctx.font = '15px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(truncateText(sampleMeals?.breakfast || 'Dim Porota & Cha'), 85, colY + 32);

      // Lunch
      ctx.font = 'bold 18px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#34d399';
      ctx.fillText('☀️ Lunch', 85 + colW, colY);
      ctx.font = '15px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(truncateText(sampleMeals?.lunch || 'Rui Macher Jhol + Dal'), 85 + colW, colY + 32);

      // Snack
      ctx.font = 'bold 18px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#5eead4';
      ctx.fillText('☕ Evening', 85 + 2 * colW, colY);
      ctx.font = '15px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(truncateText(sampleMeals?.snack || 'Muri Makhana & Fruit'), 85 + 2 * colW, colY + 32);

      // Dinner
      ctx.font = 'bold 18px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#93c5fd';
      ctx.fillText('🌙 Dinner', 85 + 3 * colW, colY);
      ctx.font = '15px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(truncateText(sampleMeals?.dinner || 'Murgi Bhuna & Sobji'), 85 + 3 * colW, colY + 32);

      // Nutrition highlight line inside meal box
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(75, mealBoxY + 155, mealBoxW - 30, 45);
      ctx.textAlign = 'center';
      ctx.font = 'bold 16px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#a7f3d0';
      ctx.fillText('✅ 100% Balanced Nutrition • Fresh Local Ingredients • Zero Mealtime Confusion', width / 2, mealBoxY + 183);

      // Highlight Text Banner
      drawFittedText(`"${highlightText}"`, width / 2, 775, width - 140, 22, '#fde68a', true);

      // Bottom Footer Bar with URL
      ctx.fillStyle = 'rgba(6, 78, 59, 0.9)';
      ctx.fillRect(60, 825, width - 120, 110);
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.4)';
      ctx.strokeRect(60, 825, width - 120, 110);

      ctx.textAlign = 'center';
      ctx.font = 'bold 20px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('✨ Free Plan Generator for Bangladeshi Families — Plan Yours Now!', width / 2, 865);

      ctx.font = 'bold 20px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(finalShareUrl, width / 2, 905);

      const dataUrl = canvas.toDataURL('image/png');
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], `everyday-food-bd-${plannedDaysCount}days-plan.png`, { type: 'image/png' });
          resolve({ dataUrl, blob, file });
        } else {
          resolve({ dataUrl, blob: null, file: null });
        }
      }, 'image/png');
    });
  };

  const [shareToast, setShareToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setShareToast(msg);
    setTimeout(() => setShareToast(null), 3500);
  };

  // 1. Unified Native Share (with Image File & Link)
  const handleNativeShare = async () => {
    try {
      setDownloading(true);
      const { file, blob, dataUrl } = await getCardCanvasAndBlob();

      if (navigator.canShare && file && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: defaultTitle,
          text: shareText + '\n\n' + finalShareUrl,
          url: finalShareUrl,
          files: [file],
        });
        showToast(lang === 'bn' ? 'সফলভাবে শেয়ার হয়েছে!' : 'Shared successfully with image!');
        return;
      }

      // Fallback: share url+text only (when file sharing not supported e.g. desktop, older iOS)
      if (navigator.share) {
        try {
          await navigator.share({ title: defaultTitle, text: shareText, url: finalShareUrl });
          return;
        } catch (err2: any) {
          if (err2.name === 'AbortError') return;
        }
      }

      // Fallback for desktop: Copy image blob + text to clipboard & download image
      if (blob && navigator.clipboard && (window as any).ClipboardItem) {
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ 'image/png': blob })
          ]);
        } catch (e) {
          navigator.clipboard.writeText(`${shareText}\n\n${finalShareUrl}`);
        }
      } else {
        navigator.clipboard.writeText(`${shareText}\n\n${finalShareUrl}`);
      }

      // Auto-trigger PNG download so user has file on desktop
      if (dataUrl) {
        const link = document.createElement('a');
        link.download = `everyday-food-bd-${plannedDaysCount}days-plan.png`;
        link.href = dataUrl;
        link.click();
      }

      showToast(lang === 'bn' ? 'ছবি ও প্ল্যান টেক্সট কপি হয়েছে! যেকোনো চ্যাটে পেস্ট করুন।' : 'Image & Plan copied to clipboard!');
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Share error:', err);
      }
    } finally {
      setDownloading(false);
    }
  };

  // 2. Direct WhatsApp Share (Opens WhatsApp with structured plan text & rich link preview)
  const handleWhatsAppShare = () => {
    try {
      navigator.clipboard.writeText(shareText);
    } catch (e) {}
    showToast(lang === 'bn' ? 'হোয়াটসঅ্যাপ ওপেন হচ্ছে... মেসেজে ছবির প্রিভিউ ও লিংক যুক্ত রয়েছে!' : 'Opening WhatsApp with plan & image preview!');
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank');
  };

  // 3. Direct Facebook Share (Opens Facebook with dynamic OpenGraph image card preview)
  const handleFacebookShare = () => {
    showToast(lang === 'bn' ? 'ফেসবুক ওপেন হচ্ছে... পোস্টের কার্ড ইমেজ স্বয়ংক্রিয়ভাবে লোড হবে!' : 'Opening Facebook with automatic image card & link!');
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(finalShareUrl)}`;
    window.open(url, '_blank', 'width=650,height=500');
  };

  // 4. Copy Image to Clipboard
  const handleCopyImageOnly = async () => {
    try {
      setDownloading(true);
      const { blob } = await getCardCanvasAndBlob();
      if (blob && navigator.clipboard && (window as any).ClipboardItem) {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ]);
        showToast(lang === 'bn' ? 'কার্ডের ছবি কপি হয়েছে! যেকোনো চ্যাটে পেস্ট (Ctrl+V) করুন।' : 'Card image copied! Paste (Ctrl+V) into any chat.');
      } else {
        showToast(lang === 'bn' ? 'ব্রাউজারে সরাসরি ছবি কপি সমর্থিত নয়, Save PNG বাটনে ক্লিক করুন।' : 'Clipboard image not supported on this browser. Use Save PNG.');
      }
    } catch (err) {
      showToast(lang === 'bn' ? 'ছবি কপি করা যায়নি, Save PNG বাটনে ক্লিক করুন।' : 'Failed to copy image. Use Save PNG.');
    } finally {
      setDownloading(false);
    }
  };

  // 5. Download PNG
  const handleDownload = async () => {
    try {
      setDownloading(true);
      const { dataUrl } = await getCardCanvasAndBlob();
      if (dataUrl) {
        const link = document.createElement('a');
        link.download = `everyday-food-bd-${plannedDaysCount}days-plan.png`;
        link.href = dataUrl;
        link.click();
        showToast(lang === 'bn' ? 'কার্ড ইমেজ ডাউনলোড হয়েছে!' : 'PNG card image downloaded!');
        return;
      }
    } catch (err) {
      console.error('Failed to export image', err);
    } finally {
      setDownloading(false);
    }
  };

  // 6. Copy Link & Text
  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    showToast(lang === 'bn' ? 'সম্পূর্ণ প্ল্যান বিবরণ ও লিংক কপি হয়েছে!' : 'Full plan text & link copied!');
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-4">
      {/* High Aesthetic Renderable Social Card */}
      <div
        ref={cardRef}
        className="relative bg-gradient-to-br from-emerald-900 via-teal-900 to-slate-950 text-white p-6 sm:p-8 rounded-3xl shadow-viral overflow-hidden border-2 border-emerald-500/40 max-w-lg mx-auto select-none"
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
      >
        {/* Background ambient lighting */}
        <div className="absolute -right-8 -bottom-8 w-44 h-44 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -left-8 -top-8 w-44 h-44 bg-amber-500/20 rounded-full blur-2xl pointer-events-none" />

        {/* Top Header Bar */}
        <div className="flex items-center justify-between border-b border-emerald-500/30 pb-4 mb-4 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-amber-400 text-slate-950 font-black flex items-center justify-center text-lg shadow-sm">
              🌾
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-white text-base tracking-tight">Everyday Food BD</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/30 text-emerald-300 font-bold border border-emerald-400/30">
                  🇧🇩 BD
                </span>
              </div>
              <span className="text-[11px] text-emerald-200/90 font-medium block">
                {lang === 'bn' ? 'এভরিডে ফুড বিডি — পারিবারিক খাবার রুটিন' : 'Bangladeshi Household Meal & Budget Planner'}
              </span>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 font-extrabold text-xs border border-amber-400/30">
            {cardType === 'budgetChallenge' ? '৳ BUDGET CHALLENGE' : `${plannedDaysCount} DAYS PLAN`}
          </span>
        </div>

        {/* Main Content Body */}
        <div className="space-y-4 my-2 relative z-10">
          <div className="text-center space-y-1">
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-snug">
              {defaultTitle}
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100 font-medium">
              {defaultSubtitle}
            </p>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-3 gap-2 bg-emerald-950/70 backdrop-blur-md p-3.5 rounded-2xl border border-emerald-500/30 text-center shadow-inner">
            <div className="space-y-0.5">
              <span className="text-[10px] text-emerald-300 uppercase font-bold flex items-center justify-center gap-1">
                <Users className="w-3 h-3" /> Family
              </span>
              <span className="text-base sm:text-lg font-black text-white">{familySize} Members</span>
            </div>
            <div className="border-x border-emerald-500/30 space-y-0.5">
              <span className="text-[10px] text-amber-300 uppercase font-bold flex items-center justify-center gap-1">
                <Wallet className="w-3 h-3" /> Total Budget
              </span>
              <span className="text-base sm:text-lg font-black text-amber-300">৳{weeklyBudget.toLocaleString()}</span>
            </div>
            <div className="space-y-0.5">
              <span className="text-[10px] text-teal-300 uppercase font-bold flex items-center justify-center gap-1">
                <Calendar className="w-3 h-3" /> Daily Cost
              </span>
              <span className="text-base sm:text-lg font-black text-white">৳{computedCostPerPersonDay}/day</span>
            </div>
          </div>

          {/* Sample Menu Highlights */}
          <div className="bg-slate-900/60 p-3.5 rounded-2xl border border-emerald-500/20 space-y-2 text-xs">
            <div className="flex items-center justify-between text-[11px] font-bold text-emerald-300 border-b border-white/10 pb-1.5">
              <span className="flex items-center gap-1">
                <Utensils className="w-3 h-3" /> Sample Daily Menu Preview
              </span>
              <span className="text-amber-300 font-extrabold">{plannedDaysCount * 4} Meals Total</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="bg-white/5 p-2 rounded-xl border border-white/5">
                <span className="text-amber-300 font-bold block">🌅 Breakfast</span>
                <span className="text-white font-medium line-clamp-1">
                  {sampleMeals?.breakfast || 'Dim Porota & Cha'}
                </span>
              </div>
              <div className="bg-white/5 p-2 rounded-xl border border-white/5">
                <span className="text-emerald-300 font-bold block">☀️ Lunch</span>
                <span className="text-white font-medium line-clamp-1">
                  {sampleMeals?.lunch || 'Rui Macher Jhol + Shak + Dal'}
                </span>
              </div>
              <div className="bg-white/5 p-2 rounded-xl border border-white/5">
                <span className="text-teal-300 font-bold block">☕ Evening</span>
                <span className="text-white font-medium line-clamp-1">
                  {sampleMeals?.snack || 'Muri Makhana & Seasonal Fruit'}
                </span>
              </div>
              <div className="bg-white/5 p-2 rounded-xl border border-white/5">
                <span className="text-blue-300 font-bold block">🌙 Dinner</span>
                <span className="text-white font-medium line-clamp-1">
                  {sampleMeals?.dinner || 'Deshi Murgi Bhuna & Sobji'}
                </span>
              </div>
            </div>
          </div>

          {/* Highlight Badge */}
          <div className="bg-amber-400/15 text-amber-200 p-2.5 rounded-xl border border-amber-400/30 text-xs font-semibold text-center flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>&quot;{highlightText}&quot;</span>
          </div>
        </div>

        {/* Export Footer */}
        <div className="pt-3 border-t border-emerald-500/30 flex items-center justify-between text-[11px] text-emerald-200/90 relative z-10">
          <span className="font-semibold">Free BD Household Planner</span>
          <span className="font-bold text-amber-300 truncate max-w-[200px]">
            {finalShareUrl.replace(/^https?:\/\//, '')}
          </span>
        </div>
      </div>

      {/* Sharing & Download Actions */}
      <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 max-w-lg mx-auto space-y-4 shadow-soft">
        <div className="flex items-center justify-between">
          <h4 className="font-extrabold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <Share2 className="w-4 h-4 text-emerald-600" />
            <span>{lang === 'bn' ? 'সোশ্যাল মিডিয়ায় শেয়ার ও সেভ করুন' : 'Share & Save Your Plan'}</span>
          </h4>
          {shareToast && (
            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-500/20 px-2.5 py-1 rounded-full animate-pulse shadow-xs">
              {shareToast}
            </span>
          )}
        </div>

        {/* Primary 1-Click Share Button */}
        <button
          onClick={handleNativeShare}
          disabled={downloading}
          className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-600 text-white font-extrabold text-sm flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg cursor-pointer transform active:scale-98"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>{downloading ? 'Preparing Card...' : (lang === 'bn' ? 'কার্ড ইমেজ ও লিংক সহ শেয়ার করুন (Share Plan)' : 'Share Plan (Card Image + Link)')}</span>
        </button>

        {/* Grid of Quick Action Channels */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            onClick={handleWhatsAppShare}
            disabled={downloading}
            className="py-2.5 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            title="Share directly to WhatsApp"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>WhatsApp</span>
          </button>

          <button
            onClick={handleFacebookShare}
            disabled={downloading}
            className="py-2.5 px-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            title="Share to Facebook"
          >
            <Facebook className="w-4 h-4 shrink-0" />
            <span>Facebook</span>
          </button>

          <button
            onClick={handleCopyImageOnly}
            disabled={downloading}
            className="py-2.5 px-2 rounded-xl bg-teal-800 hover:bg-teal-900 text-teal-100 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            title="Copy Image to Clipboard for Ctrl+V pasting"
          >
            <Copy className="w-4 h-4 shrink-0 text-amber-300" />
            <span>Copy Image</span>
          </button>

          <button
            onClick={handleDownload}
            disabled={downloading}
            className="py-2.5 px-2 rounded-xl bg-slate-900 hover:bg-slate-950 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            title="Download PNG card to device"
          >
            <Download className="w-4 h-4 shrink-0 text-amber-400" />
            <span>{downloading ? 'Saving...' : 'Save PNG'}</span>
          </button>
        </div>

        {/* Copy Link & Text button */}
        <div className="pt-1 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
            💡 {lang === 'bn' ? 'Facebook বা WhatsApp-এ সরাসরি পেস্ট (Ctrl+V) করলে ছবির কার্ড পেস্ট হবে।' : 'Pasting (Ctrl+V) in FB/WhatsApp chats pastes the card image directly!'}
          </span>
          <button
            onClick={handleCopyLink}
            className="py-1.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy Post Text'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
