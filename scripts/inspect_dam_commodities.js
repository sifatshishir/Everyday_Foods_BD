const fs = require('fs');
const html = fs.readFileSync('scripts/dam_commodity.html', 'utf8');

// Find select Commodity_id[]
const selectMatch = html.match(/<select[^>]*name=["']?Commodity_id\[\]["']?[^>]*>([\s\S]*?)<\/select>/i);
if (selectMatch) {
  const options = selectMatch[1].match(/<option[^>]*value=["']?([^"'>]*)["']?[^>]*>([\s\S]*?)<\/option>/gi);
  console.log('Total Commodity options:', options.length);
  const commodities = options.slice(0, 30).map(opt => {
    const val = (opt.match(/value=["']?([^"'>]*)["']?/i) || [])[1];
    const text = opt.replace(/<[^>]*>/g, '').trim();
    return { val, text };
  });
  console.log('Sample commodities:', commodities);
}
