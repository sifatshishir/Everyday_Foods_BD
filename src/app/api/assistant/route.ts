import { NextRequest, NextResponse } from 'next/server';

interface SearchResultLink {
  title: string;
  url: string;
  snippet?: string;
}

interface VideoResult {
  title: string;
  url: string;
}

export async function POST(req: NextRequest) {
  try {
    const { query, lang } = await req.json();
    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    const isBn = lang === 'bn';
    const trimmed = query.trim().toLowerCase();

    // 1. Conversational greetings handling
    if (
      trimmed === 'how are you' ||
      trimmed === 'how are you?' ||
      trimmed === 'how ar you' ||
      trimmed === 'how r u' ||
      trimmed === 'hi' ||
      trimmed === 'hello' ||
      trimmed === 'hey' ||
      trimmed === 'কেমন আছেন' ||
      trimmed === 'কেমন আছেন?'
    ) {
      const greetingReply = isBn
        ? 'আমি ভালো আছি, ধন্যবাদ! আমি আপনার দৈনন্দিন খাবারের পরিকল্পনা, বাজার তালিকা, রেসিপি বা পুষ্টি নিয়ে কীভাবে সাহায্য করতে পারি?'
        : "I'm doing well, thank you! How can I help you today with everyday food planning, budget, recipes, or nutrition?";
      return NextResponse.json({ 
        answer: greetingReply, 
        links: [],
        videos: []
      });
    }

    // 2. Fetch live web search results & links
    const links: SearchResultLink[] = [];
    const snippets: string[] = [];

    try {
      const searchRes = await fetch(
        `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`,
        {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          },
        }
      );

      if (searchRes.ok) {
        const html = await searchRes.text();

        // Extract snippets & links
        const regex = /<a [^>]*class="result__snippet[^"]*"[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi;
        const linkRegex = /<a [^>]*class="result__url"[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi;
        const titleRegex = /<a [^>]*class="result__title"[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi;

        // General result items
        const itemRegex = /<div class="result__body">[\s\S]*?<a class="result__snippet[^"]*"[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi;
        let match;
        while ((match = itemRegex.exec(html)) !== null) {
          const rawUrl = match[1];
          const rawSnippet = match[2]
            .replace(/<[^>]+>/g, '')
            .replace(/&#x27;/g, "'")
            .replace(/&quot;/g, '"')
            .replace(/&amp;/g, '&')
            .trim();

          // Extract real target URL from DDG redirect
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
              links.push({
                title: finalUrl.replace(/^https?:\/\/(www\.)?/, '').split('/')[0],
                url: finalUrl,
                snippet: rawSnippet
              });
            }
          }
        }
      }
    } catch (err) {
      console.warn('Web search fetch error:', err);
    }

    // 3. YouTube videos / tutorial suggestions
    const videos: VideoResult[] = [
      {
        title: isBn ? `YouTube-এ "${query}" সম্পর্কিত ভিডিও দেখুন` : `Watch YouTube videos for "${query}"`,
        url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query + ' bangladesh food')}`
      }
    ];

    let finalAnswer = '';

    if (snippets.length > 0) {
      finalAnswer = snippets.slice(0, 4).join('\n\n');
    } else {
      if (trimmed.includes('broiler') || trimmed.includes('ব্রয়লার')) {
        finalAnswer = isBn
          ? 'ব্রয়লার মুরগি দৈনন্দিন পারিবারিক খাবারের জন্য সম্পূর্ণ নিরাপদ এবং সবচেয়ে সাশ্রয়ী প্রোটিন উৎস (কেজি প্রতি প্রায় ১৮০ টাকা)। স্বাস্থ্যগত দিক থেকে চামড়া ছাড়িয়ে এবং কম তেলে রান্না করলে এটি পরিবারের সবার জন্য অত্যন্ত পুষ্টিকর।'
          : 'Broiler chicken is safe and the most economical source of animal protein (~৳180/kg). Preparing it by trimming fat and removing skin makes it healthy for the entire family.';
      } else if (trimmed.includes('fish') || trimmed.includes('মাছ')) {
        finalAnswer = isBn
          ? '৪ জনের পরিবারের জন্য মাঝারি আকারের রুই মাছ (১.৫ থেকে ২.৫ কেজি) সবচেয়ে উপযোগী। এতে কাঁটা কম এবং ওমেগা-৩ ফ্যাটি এসিড বেশি থাকে। আর বাজেট খুব সীমিত থাকলে তেলাপিয়া বা পাঙ্গাস (৳১৭০/কেজি) দারুণ বিকল্প।'
          : 'For a family of 4, medium-sized Rui fish (1.5–2.5kg) offers the best combination of Omega-3s, minimal bones, and affordable pricing.';
      } else {
        finalAnswer = isBn
          ? `${query} সম্পর্কিত তথ্য অনুযায়ী: সুষম খাবারের জন্য প্রোটিন, শাকসবজি ও শর্করার সঠিক অনুপাত বজায় রাখা জরুরি। স্থানীয় বাজারের তাজা খাবার সবসময় বেশি পুষ্টিকর ও সাশ্রয়ী।`
          : `Based on your search for "${query}": A balanced everyday routine should maintain a healthy ratio of protein, vegetable fiber, and whole grains.`;
      }
    }

    return NextResponse.json({
      answer: finalAnswer,
      links: links.slice(0, 3),
      videos: videos
    });
  } catch (error) {
    console.error('Assistant API error:', error);
    return NextResponse.json(
      { answer: 'Could not fetch search results at the moment. Please try again.', links: [], videos: [] },
      { status: 500 }
    );
  }
}
