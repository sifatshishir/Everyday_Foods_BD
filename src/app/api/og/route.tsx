import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const members = searchParams.get('members') || '4';
    const budget = searchParams.get('budget') || '5000';
    const days = searchParams.get('days') || '7';
    const protein = searchParams.get('protein') || 'balanced';

    const numMembers = Math.max(1, parseInt(members, 10) || 4);
    const numBudget = parseInt(budget, 10) || 5000;
    const numDays = Math.max(1, parseInt(days, 10) || 7);
    const dailyPerPerson = Math.round(numBudget / (numMembers * numDays));

    const title = numMembers === 1
      ? `১ জনের ${numDays} দিনের ডায়েট ও বাজেট প্ল্যান`
      : `${numMembers} সদস্যের পরিবারের ${numDays} দিনের খাদ্য বাজেট`;

    const subtitle = `বাজেট ৳${numBudget.toLocaleString()} • প্রতিদিন প্রতিজন মাত্র ৳${dailyPerPerson}`;

    let dietBadge = 'সুষম বাঙালি খাবার';
    if (protein === 'weight_loss_diabetic') dietBadge = 'ডায়াবেটিস ও ওজন নিয়ন্ত্রণ ডায়েট';
    if (protein === 'high_protein_fitness') dietBadge = 'হাই-প্রোটিন জিম ও ফিটনেস ডায়েট';
    if (protein === 'fish_heavy') dietBadge = 'দেশি মাছ স্পেশাল ডায়েট';
    if (protein === 'chicken_eggs') dietBadge = 'সাশ্রয়ী মুরগি ও ডিম প্ল্যান';
    if (protein === 'vegetarian') dietBadge = 'নিরামিষ ও শাকসবজি ডায়েট';

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            background: 'linear-gradient(135deg, #022c22 0%, #064e3b 35%, #134e4a 70%, #0f172a 100%)',
            padding: '50px 60px',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            color: '#ffffff',
            border: '6px solid rgba(52, 211, 153, 0.4)',
          }}
        >
          {/* Top Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div
                style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '16px',
                  backgroundColor: '#f59e0b',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '32px',
                }}
              >
                🌾
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '26px', fontWeight: 900, color: '#ffffff' }}>Everyday Food BD</span>
                  <span
                    style={{
                      fontSize: '14px',
                      fontWeight: 700,
                      backgroundColor: 'rgba(16, 185, 129, 0.25)',
                      color: '#6ee7b7',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      border: '1px solid rgba(52, 211, 153, 0.4)',
                    }}
                  >
                    🇧🇩 Bangladesh
                  </span>
                </div>
                <span style={{ fontSize: '15px', color: '#a7f3d0' }}>
                  পারিবারিক খাবার রুটিন ও বাজেট প্ল্যানার
                </span>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: 'rgba(245, 158, 11, 0.2)',
                color: '#fde68a',
                padding: '8px 20px',
                borderRadius: '999px',
                border: '1px solid rgba(245, 158, 11, 0.4)',
                fontSize: '16px',
                fontWeight: 800,
              }}
            >
              {dietBadge}
            </div>
          </div>

          {/* Main Title & Stats Banner */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', margin: '20px 0' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '38px', fontWeight: 900, color: '#ffffff', letterSpacing: '-0.5px' }}>
                {title}
              </span>
              <span style={{ fontSize: '20px', fontWeight: 600, color: '#a7f3d0' }}>
                {subtitle}
              </span>
            </div>

            {/* 3 Metrics Cards */}
            <div style={{ display: 'flex', gap: '20px', width: '100%' }}>
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '18px 20px',
                  backgroundColor: 'rgba(6, 78, 59, 0.75)',
                  borderRadius: '20px',
                  border: '1px solid rgba(52, 211, 153, 0.35)',
                }}
              >
                <span style={{ fontSize: '14px', fontWeight: 800, color: '#6ee7b7', textTransform: 'uppercase' }}>
                  👨‍👩‍👧‍👦 Family Size
                </span>
                <span style={{ fontSize: '32px', fontWeight: 900, color: '#ffffff', marginTop: '4px' }}>
                  {numMembers} Members
                </span>
              </div>

              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '18px 20px',
                  backgroundColor: 'rgba(6, 78, 59, 0.75)',
                  borderRadius: '20px',
                  border: '1px solid rgba(245, 158, 11, 0.4)',
                }}
              >
                <span style={{ fontSize: '14px', fontWeight: 800, color: '#fde68a', textTransform: 'uppercase' }}>
                  💰 Total Budget
                </span>
                <span style={{ fontSize: '32px', fontWeight: 900, color: '#fbbf24', marginTop: '4px' }}>
                  ৳{numBudget.toLocaleString()}
                </span>
              </div>

              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '18px 20px',
                  backgroundColor: 'rgba(6, 78, 59, 0.75)',
                  borderRadius: '20px',
                  border: '1px solid rgba(52, 211, 153, 0.35)',
                }}
              >
                <span style={{ fontSize: '14px', fontWeight: 800, color: '#5eead4', textTransform: 'uppercase' }}>
                  🗓️ Daily / Person
                </span>
                <span style={{ fontSize: '32px', fontWeight: 900, color: '#ffffff', marginTop: '4px' }}>
                  ৳{dailyPerPerson}/day
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Footer Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: '20px',
              borderTop: '1px solid rgba(52, 211, 153, 0.3)',
            }}
          >
            <span style={{ fontSize: '15px', fontWeight: 700, color: '#6ee7b7' }}>
              ✨ Zero Food Waste • 100% Seasonal Bangladeshi Ingredients
            </span>
            <span style={{ fontSize: '16px', fontWeight: 800, color: '#fbbf24' }}>
              everydayfoodbd.vercel.app
            </span>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (e: any) {
    return new Response(`Failed to generate OpenGraph image: ${e.message}`, { status: 500 });
  }
}
