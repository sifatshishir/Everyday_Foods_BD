import { NextRequest, NextResponse } from 'next/server';

interface WhatToCookRequest {
  ingredients: string[];
  mealType?: 'breakfast' | 'lunch' | 'snack' | 'dinner';
  cookingStyle?: 'quick' | 'traditional' | 'healthy';
  lang?: 'bn' | 'en';
}

interface RecipeResult {
  id: string;
  name: string;
  nameBn: string;
  category: string;
  prepTimeMinutes: number;
  difficulty: 'Easy' | 'Medium' | 'Intermediate';
  estimatedCostBDT: number;
  matchedIngredients: string[];
  missingIngredients: string[];
  steps: string[];
  stepsBn: string[];
  chefTip: string;
  chefTipBn: string;
  youtubeUrl: string;
}

export async function POST(req: NextRequest) {
  try {
    const body: WhatToCookRequest = await req.json();
    const {
      ingredients = ['আলু (Potato)'],
      mealType = 'lunch',
      cookingStyle = 'quick',
      lang = 'bn'
    } = body;

    const isBn = lang === 'bn';
    const ingText = ingredients.join(', ');

    // 1. Fetch live web search snippets for these ingredients
    const snippets: string[] = [];
    const sourceLinks: { title: string; url: string }[] = [];
    const cleanQuery = ingredients.map(i => i.replace(/\(.*?\)/g, '').trim()).filter(Boolean).join(' ');
    const searchQuery = `${cleanQuery} recipe bangla how to cook step by step bangladeshi food`;

    try {
      const searchRes = await fetch(
        `https://html.duckduckgo.com/html/?q=${encodeURIComponent(searchQuery)}`,
        {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          },
        }
      );

      if (searchRes.ok) {
        const html = await searchRes.text();
        const itemRegex = /<div class="result__body">[\s\S]*?<a class="result__snippet[^"]*"[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi;
        let match;
        while ((match = itemRegex.exec(html)) !== null && snippets.length < 4) {
          const rawUrl = match[1];
          const rawSnippet = match[2]
            .replace(/<[^>]+>/g, '')
            .replace(/&#x27;/g, "'")
            .replace(/&quot;/g, '"')
            .replace(/&amp;/g, '&')
            .trim();

          let finalUrl = rawUrl;
          if (rawUrl.includes('uddg=')) {
            try {
              const parsed = new URL(rawUrl, 'https://duckduckgo.com');
              finalUrl = decodeURIComponent(parsed.searchParams.get('uddg') || rawUrl);
            } catch (e) {}
          }

          if (rawSnippet && rawSnippet.length > 20) {
            snippets.push(rawSnippet);
            if (finalUrl.startsWith('http')) {
              sourceLinks.push({
                title: finalUrl.replace(/^https?:\/\/(www\.)?/, '').split('/')[0],
                url: finalUrl
              });
            }
          }
        }
      }
    } catch (err) {
      console.warn('Recipe live search fetch error:', err);
    }

    // Normalize ingredients for checks
    const lowerIngs = ingredients.map(i => i.toLowerCase());
    const has = (key: string) => lowerIngs.some(i => i.includes(key));

    const hasPotato = has('আলু') || has('potato') || has('alu');
    const hasEgg = has('ডিম') || has('egg');
    const hasChicken = has('মুরগি') || has('chicken') || has('murgi');
    const hasBeef = has('গরু') || has('beef') || has('gorur');
    const hasMutton = has('খাসি') || has('mutton') || has('khashi');
    const hasFish = has('মাছ') || has('fish') || has('rui') || has('katla') || has('ilish') || has('pangas') || has('chingri') || has('pabda');
    const hasChingri = has('চিংড়ি') || has('prawn') || has('shrimp') || has('chingri');
    const hasDal = has('ডাল') || has('dal') || has('lentil') || has('masoor') || has('moong');
    const hasLau = has('লাউ') || has('lau') || has('gourd');
    const hasBegun = has('বেগুন') || has('begun') || has('eggplant') || has('brinjal');
    const hasShak = has('শাক') || has('shak') || has('spinach') || has('palong') || has('laal');
    const hasAtta = has('আটা') || has('ময়দা') || has('atta') || has('flour') || has('ruti');
    const hasRice = has('চাল') || has('ভাত') || has('rice') || has('chira') || has('muri');
    const hasTomato = has('টমেটো') || has('tomato');
    const hasOnion = has('পেঁয়াজ') || has('onion') || has('peyaj');

    const recipes: RecipeResult[] = [];

    // 1. POTATO-SPECIFIC RECIPES (Especially if potato is selected alone or with spices)
    if (hasPotato) {
      recipes.push({
        id: 'recipe-alu-bhorta',
        name: 'Mustard Oil Smoked Potato Mash (Alu Bhorta)',
        nameBn: 'খাঁটি সরিষার তেলে শুকনা মরিচে আলু ভর্তা',
        category: 'bhorta',
        prepTimeMinutes: 10,
        difficulty: 'Easy',
        estimatedCostBDT: 20,
        matchedIngredients: ['আলু (Potato)'],
        missingIngredients: ['সরিষার তেল', 'পেঁয়াজ', 'শুকনা মরিচ', 'লবণ'],
        steps: [
          'Boil 3-4 medium potatoes with skin until a fork slides in smoothly.',
          'Peel off the skins while still warm and mash thoroughly in a bowl.',
          'In a pan or directly over flame, roast dry red chilies until blackened and fragrant.',
          'Finely slice onions. In a plate, crush the roasted chilies with salt using fingertips, then mix in the raw onions.',
          'Drizzle generous pure mustard oil over the onion-chili mix, combine with the mashed potatoes and form smooth round bhorta balls.'
        ],
        stepsBn: [
          'ধাপ ১: ৩-৪টি মাঝারি আলু খোসাসহ নরম হওয়া পর্যন্ত ভালো করে সিদ্ধ করুন।',
          'ধাপ ২: গরম থাকতেই খোসা ছাড়িয়ে বাটিতে আলুগুলো ভালোভাবে চটকে নিন।',
          'ধাপ ৩: শুকনা মরিচ কড়াইয়ে বা সরাসরি আগুনে পোড়া পোড়া করে ভেজে নিন।',
          'ধাপ ৪: প্লেটে ভাজা শুকনা মরিচ ও লবণ হাত দিয়ে ডলে গুঁড়ো করে কুচানো পেঁয়াজের সাথে মেখে নিন।',
          'ধাপ ৫: পেঁয়াজ-মরিচের মিশ্রণে খাঁটি সরিষার তেল দিয়ে চটকানো আলুর সাথে ভালোভাবে মেখে গোল গোল ভর্তা তৈরি করুন।'
        ],
        chefTip: 'Roasting the dried chilies with a drop of mustard oil creates an irresistible smoky aroma that defines authentic Bengali bhorta.',
        chefTipBn: 'টিপ: শুকনা মরিচ সামান্য সরিষার তেলে ভাজলে পোড়া মরিচের সুবাস শতগুণ বেড়ে যায় এবং ভর্তা অনেকক্ষণ তাজা থাকে।',
        youtubeUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent('alu bhorta recipe bangla')}`
      });

      recipes.push({
        id: 'recipe-crispy-alu-bhaji',
        name: 'Crispy Thin Breakfast Alu Bhaji',
        nameBn: 'সকালের নাস্তায় মচমচে গোল ও ঝুরি আলু ভাজি',
        category: 'breakfast',
        prepTimeMinutes: 12,
        difficulty: 'Easy',
        estimatedCostBDT: 25,
        matchedIngredients: ['আলু (Potato)'],
        missingIngredients: ['তেল', 'পেঁয়াজ কুচি', 'কাঁচামরিচ', 'হলুদ গুঁড়া', 'লবণ'],
        steps: [
          'Wash peeled potatoes and slice into thin uniform matchsticks or circular discs.',
          'Soak in cold water for 5 minutes and drain completely to remove excess starch (makes it crispy).',
          'Heat oil in a wide pan, add sliced onions and slit green chilies.',
          'Add drained potatoes, salt, and pinch of turmeric. Fry on medium-high flame without lid.',
          'Toss occasionally for 8-10 minutes until edges turn golden brown and crisp.'
        ],
        stepsBn: [
          'ধাপ ১: আলু খোসা ছাড়িয়ে সমান পাতলা ঝুরি বা গোল চাকা করে কাটুন।',
          'ধাপ ২: ঠান্ডা পানিতে ৫ মিনিট ভিজিয়ে রেখে পানি ভালো করে ঝরিয়ে নিন (এতে আলু ভাজার সময় আঠালো হয় না)।',
          'ধাপ ৩: কড়াইতে তেল গরম করে পেঁয়াজ কুচি ও কাঁচামরিচ ফালি দিন।',
          'ধাপ ৪: আলু, পরিমাণমতো লবণ ও সামান্য হলুদ গুঁড়া দিয়ে কড়াই ছড়িয়ে দিন।',
          'ধাপ ৫: কোনো ঢাকনা না দিয়ে মাঝারি-উচ্চ আঁচে ৮-১০ মিনিট উল্টেপাল্টে সোনালী মচমচে করে ভাজুন।'
        ],
        chefTip: 'Never cover the pan with a lid while frying potatoes; keeping it uncovered lets steam escape so potatoes crisp up perfectly without turning soggy.',
        chefTipBn: 'টিপ: আলু ভাজার সময় কখনো ঢাকনা দেবেন না। ঢাকনা ছাড়া ভাজলে বাষ্প উড়ে গিয়ে আলু একদম মচমচে ও আস্ত থাকে।',
        youtubeUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent('alu bhaji recipe bangla')}`
      });

      recipes.push({
        id: 'recipe-spicy-alur-dom',
        name: 'Spicy Bengali Alur Dom (Potato Curry)',
        nameBn: 'জিরা ও ধনেপাতায় মাখামাখা আলুর দম',
        category: 'curry',
        prepTimeMinutes: 20,
        difficulty: 'Easy',
        estimatedCostBDT: 35,
        matchedIngredients: ['আলু (Potato)'],
        missingIngredients: ['আদা-রসুন বাটা', 'টমেটো/টক দই', 'জিরা গুঁড়া', 'গরম মসলা'],
        steps: [
          'Boil potatoes till 80% cooked, peel and prick all over with a fork.',
          'Shallow fry potatoes with turmeric and salt until golden crust forms.',
          'In hot oil, add cumin seeds, bay leaf, ginger paste, cumin powder, coriander powder, and tomato paste.',
          'Bhuna the spices with splash of water until oil floats on top.',
          'Add fried potatoes, toss in spices for 3 minutes, add 1 cup warm water, cover and simmer for 6 minutes until gravy clings to the potatoes.'
        ],
        stepsBn: [
          'ধাপ ১: আলু ৮০% সেদ্ধ করে খোসা ছাড়িয়ে কাঁটাচামচ দিয়ে গায়ে সামান্য ছিদ্র করে নিন।',
          'ধাপ ২: সামান্য হলুদ ও লবণ দিয়ে তেলে আলুর গায়ে লালচে সোনালী স্তর আসা পর্যন্ত ভেজে তুলুন।',
          'ধাপ ৩: তেলে তেজপাতা ও আস্ত জিরা ফোড়ন দিয়ে আদা বাটা, টমেটো কুচি, হলুদ, মরিচ ও ধনে গুঁড়া কষিয়ে নিন।',
          'ধাপ ৪: মসলা থেকে তেল ছেড়ে এলে ভাজা আলু দিয়ে ৩ মিনিট ভালো করে কষিয়ে নিন।',
          'ধাপ ৫: এক কাপ গরম পানি ও কাঁচামরিচ দিয়ে ঢেকে মাঝারি আঁচে ৬-৭ মিনিট রান্না করুন। ঝোল মাখামাখা হলে ধনেপাতা ছড়িয়ে নামিয়ে নিন।'
        ],
        chefTip: 'Pricking the potatoes with a fork allows the spicy tangy gravy to penetrate right to the center of each potato.',
        chefTipBn: 'টিপ: আলু কাঁটাচামচ দিয়ে সামান্য ফুটো করে নিলে মসলার রস ও টক-ঝাল স্বাদ আলুর একদম ভেতরে প্রবেশ করে।',
        youtubeUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent('alur dom recipe bangla')}`
      });
    }

    // 2. EGG COMBINATIONS
    if (hasEgg) {
      recipes.push({
        id: 'recipe-dim-kosa-bhuna',
        name: 'Rich Spiced Dim Bhuna with Caramelized Onion',
        nameBn: 'পেঁয়াজ বেরেস্তায় ডিম কষা ভুনা',
        category: 'curry',
        prepTimeMinutes: 15,
        difficulty: 'Easy',
        estimatedCostBDT: 50,
        matchedIngredients: ['ডিম (Eggs)'],
        missingIngredients: ['পেঁয়াজ', 'কাঁচামরিচ', 'হলুদ-মরিচ গুঁড়া', 'তেল'],
        steps: [
          'Boil eggs for 8-9 minutes, peel and make shallow slits on sides.',
          'Fry eggs with turmeric and salt in hot oil until bubbly golden outer skin forms.',
          'Add generous sliced onions to the oil and sauté until golden brown.',
          'Stir in ginger-garlic paste, turmeric, red chili powder, cumin, and a splash of warm water.',
          'Add the fried eggs, coat in thick gravy for 3 minutes, add split green chilies and finish with roasted cumin powder.'
        ],
        stepsBn: [
          'ধাপ ১: ডিম ৮-৯ মিনিট সেদ্ধ করে খোসা ছাড়িয়ে গায়ে হালকা চেরা দিন।',
          'ধাপ ২: গরম তেলে সামান্য হলুদ-লবণ মেখে ডিম সোনালী করে ভেজে তুলে রাখুন।',
          'ধাপ ৩: একই তেলে বেশি করে পেঁয়াজ কুচি নরম ও বাদামী করে ভাজুন।',
          'ধাপ ৪: আদা-রসুন বাটা, হলুদ, মরিচ ও জিরা গুঁড়া সামান্য পানি দিয়ে মসলা তেল ওঠা পর্যন্ত কষান।',
          'ধাপ ৫: ভাজা ডিম ও কাঁচামরিচ দিয়ে মাখামাখা করে ৩ মিনিট রান্না করে ভাজা জিরা গুঁড়া ছড়িয়ে নামিয়ে নিন।'
        ],
        chefTip: 'Frying the eggs until the skin forms blisters ensures the egg holds onto the rich caramelized onion gravy.',
        chefTipBn: 'টিপ: ডিমের গায়ে সামান্য চেরা দিয়ে কড়া করে ভাজলে ডিমের চামড়ায় খাঁজ তৈরি হয় এবং মসলার রস ভেতর পর্যন্ত ঢোকে।',
        youtubeUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent('dim bhuna recipe bangla')}`
      });
    }

    // 3. CHICKEN COMBINATIONS
    if (hasChicken) {
      recipes.push({
        id: 'recipe-deshi-murgi-jhol',
        name: 'Homestyle Bangladeshi Chicken Jhol Curry',
        nameBn: 'আলু দিয়ে খাঁটি বাঙালি মুরগির পাতলা ঝোল',
        category: 'curry',
        prepTimeMinutes: 30,
        difficulty: 'Easy',
        estimatedCostBDT: 180,
        matchedIngredients: ['মুরগির মাংস (Chicken)'],
        missingIngredients: ['আলু', 'পেঁয়াজ', 'আদা-রসুন', 'গরম মসলা'],
        steps: [
          'Marinate chicken pieces with turmeric, chili powder, and salt.',
          'In hot oil, fry potato halves until golden, set aside.',
          'Add whole cinnamon, cardamom, and onions; fry until translucent brown.',
          'Add ginger-garlic paste and powdered spices; bhuna until fragrant.',
          'Add chicken, sear on high flame for 8 minutes, add hot water and potatoes, cover and simmer for 15 minutes.'
        ],
        stepsBn: [
          'ধাপ ১: মাংস ধুয়ে সামান্য হলুদ, মরিচ গুঁড়া ও লবণ মেখে রাখুন।',
          'ধাপ ২: তেলে ডুমো ডুমো আলুর টুকরো সোনালী করে ভেজে তুলে রাখুন।',
          'ধাপ ৩: তেলে এলাচ, দারুচিনি ও পেঁয়াজ কুচি বাদামী করে ভাজুন। আদা-রসুন বাটা ও মসলা দিয়ে ভালো করে কষান।',
          'ধাপ ৪: মাংস দিয়ে উচ্চ আঁচে ৭-৮ মিনিট কষিয়ে মাংসের নিজস্ব পানি শুকিয়ে নিন।',
          'ধাপ ৫: ভাজা আলু ও গরম পানি দিয়ে ঢেকে মাঝারি আঁচে ১৫ মিনিট রান্না করুন।'
        ],
        chefTip: 'Always use hot boiling water for the gravy; cold water contracts the chicken proteins making meat tough.',
        chefTipBn: 'টিপ: ঝোলের জন্য ফুটন্ত গরম পানি ব্যবহার করলে মাংস নরম ও তুলতুলে থাকে।',
        youtubeUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent('chicken jhol recipe bangla')}`
      });
    }

    // 4. FISH COMBINATIONS
    if (hasFish) {
      recipes.push({
        id: 'recipe-macher-jhol',
        name: 'Fresh Bengali Fish Curry with Cumin & Coriander',
        nameBn: 'ধনেপাতা ও কাঁচামরিচে তাজা মাছের পাতলা ঝোল',
        category: 'fish',
        prepTimeMinutes: 20,
        difficulty: 'Easy',
        estimatedCostBDT: 120,
        matchedIngredients: ['মাছ (Fish)'],
        missingIngredients: ['টমেটো/আলু', 'হলুদ', 'সরিষার তেল', 'কাঁচামরিচ'],
        steps: [
          'Rub fish steaks with turmeric and salt, shallow fry in mustard oil for 2 mins per side.',
          'Temper oil with kalonji (nigella seeds) or whole cumin and green chilies.',
          'Add ginger paste, turmeric, cumin powder, and sliced tomatoes.',
          'Pour warm water, bring to a rolling boil, gently place the fried fish.',
          'Simmer for 5 minutes, garnish with fresh coriander.'
        ],
        stepsBn: [
          'ধাপ ১: মাছে হলুদ-লবণ মেখে সরিষার তেলে হালকা এপিঠ-ওপিঠ ২ মিনিট ভেজে নিন।',
          'ধাপ ২: তেলে কালোজিরা বা আস্ত জিরা ও কাঁচামরিচ ফোড়ন দিন।',
          'ধাপ ৩: আদা বাটা, হলুদ, জিরা গুঁড়া ও টমেটো কুচি কষিয়ে নিন।',
          'ধাপ ৪: ঝোলের পানি বলক এলে ভাজা মাছ সাবধানে ছেড়ে দিন।',
          'ধাপ ৫: ৫ মিনিট ফুটিয়ে ধনেপাতা কুচি ছড়িয়ে নামিয়ে নিন।'
        ],
        chefTip: 'Do not over-fry the fish; delicate freshwater fish retains sweetest flavor with light frying.',
        chefTipBn: 'টিপ: মিষ্টি পানির মাছ কড়া ভাজবেন না, হালকা ভাজলে মাছের প্রাকৃতিক মিষ্টি স্বাদ বজায় থাকে।',
        youtubeUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent('macher jhol recipe bangla')}`
      });
    }

    // 5. LENTIL (DAL) COMBINATIONS
    if (hasDal) {
      recipes.push({
        id: 'recipe-masoor-dal-bagar',
        name: 'Aromatic Garlic & Cumin Bagar Masoor Dal',
        nameBn: 'রসুন ও শুকনা মরিচ বাঘারে সুবাসিত মসুর ডাল',
        category: 'dal',
        prepTimeMinutes: 15,
        difficulty: 'Easy',
        estimatedCostBDT: 30,
        matchedIngredients: ['মসুর ডাল (Dal)'],
        missingIngredients: ['রসুন', 'পেঁয়াজ', 'শুকনা মরিচ', 'সরিষার তেল'],
        steps: [
          'Boil masoor dal with water, turmeric, salt, and green chili until completely soft.',
          'Whisk with a wooden dal ghotni until silky smooth.',
          'In a small pan, heat mustard oil and fry sliced garlic, onions, and red chilies till deep golden brown.',
          'Pour sizzling bagar into the dal pot and instantly cover with lid.'
        ],
        stepsBn: [
          'ধাপ ১: মসুর ডাল ধুয়ে হলুদ, লবণ ও কাঁচামরিচ দিয়ে সেদ্ধ বসান।',
          'ধাপ ২: ডাল নরম হয়ে গলে গেলে ডাল ঘুটনি দিয়ে মসৃণ করে ঘুটে নিন।',
          'ধাপ ৩: অন্য কড়াইতে সরিষার তেলে রসুন কুচি, পেঁয়াজ ও শুকনা মরিচ সোনালী করে বাঘার তৈরি করুন।',
          'ধাপ ৪: ফুটন্ত ডালে গরম বাঘার ঢেলে সাথে সাথে ঢাকনা দিয়ে ঢেকে দিন।'
        ],
        chefTip: 'Covering the pot immediately traps the roasted garlic aroma in the dal.',
        chefTipBn: 'টিপ: বাঘার ঢেলে সাথে সাথে ঢাকনা দিয়ে দিলে রসুনের পুরো সুবাস ডালে ছড়িয়ে পড়ে।',
        youtubeUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent('masoor dal recipe bangla')}`
      });
    }

    // 6. VEGETABLE / LAU / BEGUN / SHAK COMBINATIONS
    // 6. VEGETABLE / LAU / BEGUN / SHAK COMBINATIONS
    if (hasLau) {
      recipes.push({
        id: 'recipe-lau-chingri-sobji',
        name: 'Sweet Tender Lau Curry with Cumin Water',
        nameBn: 'জিরার পানিতে কচি লাউয়ের সুস্বাদু তরকারি / লাউ-চিংড়ি',
        category: 'vegetable',
        prepTimeMinutes: 18,
        difficulty: 'Easy',
        estimatedCostBDT: 40,
        matchedIngredients: ['লাউ (Bottle Gourd)'],
        missingIngredients: ['জিরা', 'কাঁচামরিচ', 'ধনেপাতা', 'হলুদ'],
        steps: [
          'Dice bottle gourd into thin matchsticks.',
          'Temper hot oil with whole cumin and green chilies.',
          'Add lau pieces, salt, and pinch of turmeric. Lau will release ample water.',
          'Cover and simmer on low heat for 12 mins until translucent and tender.',
          'Finish with chopped coriander leaves.'
        ],
        stepsBn: [
          'ধাপ ১: লাউ পাতলা টুকরো করে কেটে নিন।',
          'ধাপ ২: তেলে আস্ত জিরা ও কাঁচামরিচ ফোড়ন দিন।',
          'ধাপ ৩: লাউ, লবণ ও সামান্য হলুদ দিয়ে ভালো করে নেড়ে ঢেকে দিন।',
          'ধাপ ৪: কম আঁচে ১০-১২ মিনিট রান্না করুন যেন লাউ নরম হয়ে যায়।',
          'ধাপ ৫: নামানোর আগে ধনেপাতা ছড়িয়ে নামিয়ে নিন।'
        ],
        chefTip: 'Do not add extra water; cooking lau in its own moisture preserves sweet freshness.',
        chefTipBn: 'টিপ: লাউয়ে আলাদা পানি দেবেন না, লাউয়ের নিজস্ব পানিতে রান্না করলে স্বাদ মিষ্টি থাকে।',
        youtubeUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent('lau niramish recipe bangla')}`
      });
    }

    if (hasBegun) {
      recipes.push({
        id: 'recipe-pora-begun-bhorta',
        name: 'Smoky Fire-Roasted Eggplant Mash (Pora Begun Bhorta)',
        nameBn: 'সরিষার তেল ও পোড়া রসুনে বেগুন ভর্তা',
        category: 'bhorta',
        prepTimeMinutes: 15,
        difficulty: 'Easy',
        estimatedCostBDT: 25,
        matchedIngredients: ['বেগুন (Eggplant)'],
        missingIngredients: ['সরিষার তেল', 'রসুন', 'শুকনা মরিচ', 'পেঁয়াজ'],
        steps: [
          'Make shallow cuts on eggplant and insert whole garlic cloves inside.',
          'Roast directly on gas flame until outer skin is completely charred black.',
          'Peel off burnt skin under running water, mash flesh with fork.',
          'Crush roasted red chilies, chopped onions, salt, and mustard oil, then mix with mashed eggplant.'
        ],
        stepsBn: [
          'ধাপ ১: বেগুনের গায়ে চেরা দিয়ে ভেতরে কয়েক কোয়া কাঁচা রসুন ঢুকিয়ে দিন।',
          'ধাপ ২: চুলার আগুনে ঘুরিয়ে ঘুরিয়ে বেগুনের খোসা কালো ও নরম হওয়া পর্যন্ত পুড়িয়ে নিন।',
          'ধাপ ৩: পোড়া খোসা ছাড়িয়ে চামচ বা হাত দিয়ে চটকে নিন।',
          'ধাপ ৪: শুকনা মরিচ ভেজে পেঁয়াজ, লবণ ও খাঁটি সরিষার তেলে মেখে পোড়া বেগুনের সাথে মাখান।'
        ],
        chefTip: 'Inserting garlic cloves inside the eggplant before roasting imparts a deep roasted garlic fragrance throughout the pulp.',
        chefTipBn: 'টিপ: বেগুনের চেরায় রসুন ঢুকিয়ে পোড়ালে বেগুনের ভেতরের প্রতিটি অংশে পোড়া রসুনের অসাধারণ সুবাস তৈরি হয়।',
        youtubeUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent('pora begun bhorta recipe bangla')}`
      });
    }

    if (hasShak) {
      recipes.push({
        id: 'recipe-shak-bhaji',
        name: 'Crispy Garlic Leafy Greens (Shak Bhaji with Green Chili)',
        nameBn: 'রসুন ও শুকনা মরিচ বাঘারে লাল ও পালং শাক ভাজি',
        category: 'vegetable',
        prepTimeMinutes: 10,
        difficulty: 'Easy',
        estimatedCostBDT: 20,
        matchedIngredients: ['শাক (Shak)'],
        missingIngredients: ['রসুন কুচি', 'কাঁচামরিচ', 'সরিষার তেল', 'লবণ'],
        steps: [
          'Wash greens thoroughly in cold water 3 times to remove dirt, finely chop.',
          'In hot oil, sauté crushed garlic cloves and red chilies until aromatic golden.',
          'Add greens and salt, cook on high flame for 5-6 minutes uncovered to retain bright color.',
          'Serve with warm steamed rice.'
        ],
        stepsBn: [
          'ধাপ ১: শাক ভালো করে ৩ বার ধুয়ে পানি ঝরিয়ে মিহি কুচি করুন।',
          'ধাপ ২: গরম তেলে বেশি করে রসুন কুচি ও শুকনা মরিচ সোনালী করে ভাজুন।',
          'ধাপ ৩: শাক ও লবণ দিয়ে ঢাকনা ছাড়া উচ্চ আঁচে ৫-৬ মিনিট ভাজুন যেন পানি শুকিয়ে চকচকে সবুজ থাকে।',
          'ধাপ ৪: গরম ভাতের প্রথম পাতে পরিবেশন করুন।'
        ],
        chefTip: 'Never cover leafy greens with a lid while frying; keeping the pan open retains the bright appetizing green color.',
        chefTipBn: 'টিপ: শাক ভাজার সময় ঢাকনা দিলে শাকের রঙ ফ্যাকাসে হয়ে যায়। ঢাকনা ছাড়া ভাজলে শাকের রঙ টকটকে থাকে।',
        youtubeUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent('laal shak bhaji recipe bangla')}`
      });
    }

    // 7. RICE & LEFTOVER SPECIALS (খিচুড়ি / ফ্রাইড রাইস)
    if (hasRice) {
      recipes.push({
        id: 'recipe-dim-khichuri',
        name: 'Rainy Day Dim & Dal Khichuri',
        nameBn: 'বৃষ্টির দিনের ঝটপট ডিম ও মসুর ডালের ভুনা খিচুড়ি',
        category: 'rice',
        prepTimeMinutes: 20,
        difficulty: 'Easy',
        estimatedCostBDT: 65,
        matchedIngredients: ['ভাত / চাল (Rice)', 'ডিম (Eggs)'],
        missingIngredients: ['মসুর ডাল', 'পেঁয়াজ', 'তেজপাতা', 'হলুদ', 'কাঁচামরিচ'],
        steps: [
          'Wash rice and red lentils together, drain well.',
          'In a pot, heat oil with bay leaf, whole spices, sliced onions, and ginger paste.',
          'Add rice-lentils mix, turmeric, chili powder and fry for 3 minutes.',
          'Pour double warm water, cover and cook on low heat for 12 minutes until fluffy.',
          'Top with boiled/fried eggs and ghee.'
        ],
        stepsBn: [
          'ধাপ ১: চাল ও মসুর ডাল একসাথে ধুয়ে পানি ঝরিয়ে নিন।',
          'ধাপ ২: হাঁড়িতে তেল গরম করে তেজপাতা, পেঁয়াজ কুচি ও আদা বাটা ভাজুন।',
          'ধাপ ৩: চাল-ডালের মিশ্রণ, হলুদ ও মরিচ গুঁড়া দিয়ে ৩ মিনিট ভেজে নিন।',
          'ধাপ ৪: চালের দ্বিগুণ গরম পানি ও কাঁচামরিচ দিয়ে ঢেকে ১২ মিনিট দমে রাখুন।',
          'ধাপ ৫: ওপরে ডিম ভাজা ও এক চামচ ঘি দিয়ে গরম গরম পরিবেশন করুন।'
        ],
        chefTip: 'Dry roasting the rice and lentils in spiced oil before pouring hot water ensures grains remain separate and aromatic.',
        chefTipBn: 'টিপ: পানি দেওয়ার আগে মসলার তেলে চাল-ডাল ২ মিনিট ভালো করে ভেজে নিলে খিচুড়ি ঝরঝরে ও সুবাসিত হয়।',
        youtubeUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent('dim khichuri recipe bangla')}`
      });
    }

    // Fallback if no specific matched items (generate versatile everyday recipe)
    if (recipes.length === 0) {
      recipes.push({
        id: 'recipe-panchmishali-sobji',
        name: 'Panchmishali Mixed Vegetable & Lentil Medley',
        nameBn: 'পাঁচমিশালি সবজি ও ডাল ভাজি',
        category: 'vegetable',
        prepTimeMinutes: 15,
        difficulty: 'Easy',
        estimatedCostBDT: 35,
        matchedIngredients: ingredients,
        missingIngredients: ['হলুদ', 'মরিচ', 'তেল', 'লবণ'],
        steps: [
          'Chop all available ingredients into even bite-sized cubes.',
          'Heat oil, add cumin seeds, chopped onions, and slit green chilies.',
          'Add the ingredients with turmeric and salt, sauté on medium heat.',
          'Cover for 6 minutes, then uncover and fry until crispy on edges.'
        ],
        stepsBn: [
          'ধাপ ১: আপনার নির্বাচিত সব উপকরণ সমান ছোট কিউব করে কেটে নিন।',
          'ধাপ ২: কড়াইতে তেল গরম করে আস্ত জিরা, পেঁয়াজ ও কাঁচামরিচ ফোড়ন দিন।',
          'ধাপ ৩: কেটে রাখা উপকরণগুলো হলুদ ও লবণ দিয়ে ভালো করে মিশিয়ে নিন।',
          'ধাপ ৪: ঢাকনা দিয়ে ৫-৬ মিনিট অল্প আঁচে সেদ্ধ হতে দিন, এরপর ঢাকনা খুলে সামান্য কড়া করে ভেজে নামিয়ে নিন।'
        ],
        chefTip: 'Cutting ingredients into uniform size ensures all pieces cook evenly at the exact same time.',
        chefTipBn: 'টিপ: সব উপকরণ একই সাইজে কাটলে সবগুলো একসাথে সঠিকভাবে রান্না হয়।',
        youtubeUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent('panchmishali sobji recipe bangla')}`
      });
    }

    // Generate dynamic AI search insight
    let aiInsight = '';
    if (snippets.length > 0) {
      aiInsight = snippets.slice(0, 2).join(' ');
    } else {
      aiInsight = isBn
        ? `আপনার নির্বাচিত ${ingredients.slice(0, 4).join(', ')} দিয়ে পুষ্টিকর ও সাশ্রয়ী খাবার তৈরির উপায় নিচে দেওয়া হলো।`
        : `Here are easy and nutritious household recipe instructions using ${ingredients.slice(0, 4).join(', ')}.`;
    }

    return NextResponse.json({
      success: true,
      mealType,
      ingredientsReceived: ingredients,
      recipes,
      liveSearchSnippets: snippets,
      sourceLinks,
      aiSummary: aiInsight
    });
  } catch (error) {
    console.error('What to cook API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate recipe ideas' },
      { status: 500 }
    );
  }
}
