const fs = require('fs');
const https = require('https');

// Check retail price commodity report post or get
const postData = 'search_type=1&from_date=2026-10-01&to_date=2026-10-07';

const options = {
  hostname: 'market.dam.gov.bd',
  port: 443,
  path: '/retail_price_commodity_report?L=E',
  method: 'GET',
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
  }
};

const req = https.request(options, (res) => {
  let body = '';
  res.on('data', (d) => { body += d; });
  res.on('end', () => {
    fs.writeFileSync('scripts/dam_retail_report.html', body);
    console.log('Saved dam_retail_report.html, size:', body.length);
    const tables = body.match(/<table[^>]*>([\s\S]*?)<\/table>/gi);
    console.log('Tables in retail report:', tables ? tables.length : 0);
  });
});

req.on('error', (e) => {
  console.error('Error:', e);
});

req.end();
