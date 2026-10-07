const fs = require('fs');
const html = fs.readFileSync('scripts/dam_commodity.html', 'utf8');
console.log('HTML length:', html.length);
const selects = html.match(/<select[^>]*>([\s\S]*?)<\/select>/gi);
if (selects) {
  console.log('Select count:', selects.length);
  selects.forEach((s, idx) => {
    const nameMatch = s.match(/name=["']?([^"'\s>]+)/i);
    const options = (s.match(/<option/gi) || []).length;
    console.log(`Select ${idx}: name=${nameMatch ? nameMatch[1] : 'unknown'}, options=${options}`);
  });
}

// Check retail price table
const retailHtml = fs.readFileSync('scripts/dam_commodity.html', 'utf8');
const tables = retailHtml.match(/<table[^>]*>([\s\S]*?)<\/table>/gi);
console.log('Tables found:', tables ? tables.length : 0);
if (tables) {
  tables.forEach((t, idx) => {
    console.log(`Table ${idx}: length=${t.length}, preview=${t.slice(0, 200).replace(/\s+/g, ' ')}`);
  });
}
