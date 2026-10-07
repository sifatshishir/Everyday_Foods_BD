const https = require('https');
const query = encodeURIComponent('hilsa ilish dinner recipe bangla how to cook step by step bangladeshi');

https.get('https://html.duckduckgo.com/html/?q=' + query, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, (res) => {
  let data = '';
  res.on('data', d => data += d);
  res.on('end', () => {
    console.log('Length:', data.length);
    const m = data.match(/<a class="result__snippet[^"]*"[^>]*>(.*?)<\/a>/gi);
    console.log('Snippets count:', m ? m.length : 0);
    if (m) {
      m.slice(0, 5).forEach((s, i) => console.log(i, s.replace(/<[^>]+>/g, '').slice(0, 150)));
    }
  });
});
