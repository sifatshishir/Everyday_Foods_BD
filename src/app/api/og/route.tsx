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
    const market = searchParams.get('market') || 'kacha_bazar';

    const numMembers = Math.max(1, parseInt(members, 10) || 4);
    const numBudget = parseInt(budget, 10) || 5000;
    const numDays = Math.max(1, parseInt(days, 10) || 7);
    const dailyPerPerson = Math.round(numBudget / (numMembers * numDays));

    // Use only ASCII/English — Bengali breaks edge runtime font rendering
    const planType = numMembers === 1 ? 'Personal Diet Plan' : `Family of ${numMembers} Plan`;
    const title = `${numDays}-Day ${planType}`;
    const budgetLine = `Budget: BDT ${numBudget.toLocaleString()} (BDT ${dailyPerPerson}/person/day)`;

    let dietLabel = 'Balanced Bangladeshi Diet';
    if (protein === 'weight_loss_diabetic') dietLabel = 'Diabetic & Weight Loss Diet';
    else if (protein === 'high_protein_fitness') dietLabel = 'High-Protein Gym & Fitness';
    else if (protein === 'fish_heavy') dietLabel = 'Deshi Fish Special Diet';
    else if (protein === 'chicken_eggs') dietLabel = 'Budget Chicken & Eggs Plan';
    else if (protein === 'vegetarian') dietLabel = 'Vegetarian & Greens Diet';

    let marketLabel = 'Kacha Bazar';
    if (market === 'shwapno') marketLabel = 'Shwapno Supershop';
    else if (market === 'meena_bazar') marketLabel = 'Meena Bazar';
    else if (market === 'unimart') marketLabel = 'Unimart';

    const meals = [
      { emoji: 'Breakfast', meal: 'Egg Parota & Tea / Ruti-Bhaji' },
      { emoji: 'Lunch', meal: 'Fresh Fish Curry + Shak + Dal' },
      { emoji: 'Evening', meal: 'Local Guava / Doi & Muri' },
      { emoji: 'Dinner', meal: 'Chicken Bhuna + Mixed Vegetables' },
    ];

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            background: 'linear-gradient(135deg, #022c22 0%, #064e3b 40%, #134e4a 75%, #0f172a 100%)',
            padding: '48px 56px',
            fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
            color: '#ffffff',
            position: 'relative',
          }}
        >
          {/* Decorative ambient circles */}
          <div style={{
            position: 'absolute', top: '-60px', right: '-60px',
            width: '300px', height: '300px',
            borderRadius: '50%',
            background: 'rgba(52,211,153,0.12)',
            display: 'flex',
          }} />
          <div style={{
            position: 'absolute', bottom: '-40px', left: '-40px',
            width: '220px', height: '220px',
            borderRadius: '50%',
            background: 'rgba(245,158,11,0.10)',
            display: 'flex',
          }} />

          {/* Top Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                width: '56px', height: '56px', borderRadius: '16px',
                backgroundColor: '#f59e0b',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '30px', fontWeight: 900,
              }}>
                BD
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '28px', fontWeight: 900, color: '#ffffff', letterSpacing: '-0.5px' }}>
                  Everyday Food BD
                </span>
                <span style={{ fontSize: '14px', color: '#6ee7b7', fontWeight: 600 }}>
                  Bangladeshi Household Meal & Budget Planner
                </span>
              </div>
            </div>

            <div style={{
              display: 'flex',
              backgroundColor: 'rgba(245,158,11,0.2)',
              color: '#fde68a',
              padding: '10px 22px',
              borderRadius: '999px',
              border: '1.5px solid rgba(245,158,11,0.5)',
              fontSize: '15px',
              fontWeight: 800,
            }}>
              {dietLabel}
            </div>
          </div>

          {/* Main Title */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', margin: '24px 0 12px' }}>
            <span style={{ fontSize: '46px', fontWeight: 900, color: '#ffffff', letterSpacing: '-1px', lineHeight: 1.1 }}>
              {title}
            </span>
            <span style={{ fontSize: '22px', fontWeight: 700, color: '#a7f3d0' }}>
              {budgetLine}
            </span>
          </div>

          {/* Metrics Row */}
          <div style={{ display: 'flex', gap: '16px', width: '100%', margin: '4px 0 20px' }}>
            {[
              { label: 'Family Size', value: `${numMembers} Person${numMembers > 1 ? 's' : ''}`, color: '#6ee7b7', border: 'rgba(52,211,153,0.35)' },
              { label: 'Total Budget', value: `BDT ${numBudget.toLocaleString()}`, color: '#fbbf24', border: 'rgba(245,158,11,0.4)' },
              { label: 'Daily / Person', value: `BDT ${dailyPerPerson}`, color: '#5eead4', border: 'rgba(52,211,153,0.35)' },
              { label: 'Market', value: marketLabel, color: '#c4b5fd', border: 'rgba(167,139,250,0.35)' },
            ].map((m) => (
              <div key={m.label} style={{
                flex: 1, display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                padding: '14px 10px',
                backgroundColor: 'rgba(6,78,59,0.7)',
                borderRadius: '16px',
                border: `1.5px solid ${m.border}`,
              }}>
                <span style={{ fontSize: '12px', fontWeight: 800, color: m.color, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {m.label}
                </span>
                <span style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', marginTop: '4px', textAlign: 'center' }}>
                  {m.value}
                </span>
              </div>
            ))}
          </div>

          {/* Sample Meals Row */}
          <div style={{
            display: 'flex', gap: '12px',
            backgroundColor: 'rgba(0,0,0,0.3)',
            borderRadius: '16px',
            padding: '14px 18px',
            border: '1px solid rgba(52,211,153,0.2)',
            marginBottom: '20px',
          }}>
            {meals.map((m) => (
              <div key={m.emoji} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span style={{ fontSize: '12px', fontWeight: 800, color: '#34d399', textTransform: 'uppercase' }}>
                  {m.emoji}
                </span>
                <span style={{ fontSize: '13px', color: '#e2e8f0', fontWeight: 500, lineHeight: 1.3 }}>
                  {m.meal}
                </span>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            paddingTop: '16px',
            borderTop: '1px solid rgba(52,211,153,0.25)',
          }}>
            <span style={{ fontSize: '15px', fontWeight: 700, color: '#6ee7b7' }}>
              100% Free • No Login • Made for Bangladesh
            </span>
            <div style={{
              display: 'flex',
              backgroundColor: 'rgba(245,158,11,0.15)',
              padding: '6px 16px',
              borderRadius: '8px',
              border: '1px solid rgba(245,158,11,0.3)',
            }}>
              <span style={{ fontSize: '16px', fontWeight: 900, color: '#fbbf24' }}>
                everyday-foods-bd.vercel.app
              </span>
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (e: any) {
    // Return a solid-colored fallback instead of crashing
    return new ImageResponse(
      (
        <div style={{
          width: '100%', height: '100%', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          background: 'linear-gradient(135deg, #022c22, #064e3b)',
          color: '#ffffff', fontSize: '40px', fontWeight: 900,
          fontFamily: 'system-ui',
        }}>
          Everyday Food BD — everyday-foods-bd.vercel.app
        </div>
      ),
      { width: 1200, height: 630 }
    );
  }
}
