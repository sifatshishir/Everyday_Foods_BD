const https = require('https');
https.get('https://market.dam.gov.bd/damweb/PublicPortal/MarketDisplayFullScreen.php', (res) => {
  let data = '';
  res.on('data', d => data += d);
  res.on('end', () => {
    const m = data.match(/<table[^>]*id=["']example["'][^>]*>([\s\S]*?)<\/table>/i);
    if (m) {
      console.log('Example table inner length:', m[1].length);
      console.log('Sample rows:', m[1].slice(0, 1000).replace(/\s+/g, ' '));
    } else {
      console.log('Table with id="example" not found');
    }
  });
});
