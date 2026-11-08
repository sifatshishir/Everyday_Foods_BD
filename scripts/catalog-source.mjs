/**
 * Source data for the food catalog. `npm run build:catalog` turns this into
 * src/data/catalog.json. Edit here, not in the JSON.
 *
 * FAO line:   code|Bangla name|subcategory|flags
 * Extra line: id|English name|Bangla name|subcategory|flags
 *
 * Flags (space separated):
 *   H            cooked/prepared food — kept for nutrition, hidden from the shopping list
 *   p:priceId    price comes from this id (TCB daily list or estimate)
 *   s:5-7        in season months (wraps, e.g. 11-2)
 *   o:kb,ss      where to buy (overrides the category default)
 *   g:guideId    links to the detailed guide page
 *   a:x/y/z      extra search aliases
 *   f:faoCode    (extras) nutrition taken from this similar FAO food
 *   r:Sylhet     regional item
 *   B            branded/packaged — price differs by brand
 *   id:slug      custom id
 *   en:Name      display name override (FAO lines)
 */

// Outlet codes → full ids (see OUTLETS in build-catalog.mjs)
// kb kacha bazar · lg local grocery · ss super shop · on online · bf butcher/fish shop
// ht haat · tcb TCB truck/family card · sp specialty (sweet shop, pharmacy, import shop)

export const CATEGORIES = [
  // id, English, Bangla, emoji, default outlets, cheapest outlet
  ['rice_grains', 'Rice, flour & grains', 'চাল, আটা ও শস্য', '🌾', 'lg,kb,ss,on', 'lg'],
  ['pulses', 'Dal & pulses', 'ডাল ও শুঁটি', '🫘', 'lg,kb,ss,on,tcb', 'lg'],
  ['vegetables', 'Vegetables', 'সবজি', '🥬', 'kb,ht,ss,on', 'kb'],
  ['leafy_greens', 'Leafy greens (shak)', 'শাক', '🌿', 'kb,ht', 'kb'],
  ['roots_tubers', 'Potato, kochu & roots', 'আলু, কচু ও মূল', '🥔', 'kb,ht,ss,on', 'kb'],
  ['fish', 'Fish & seafood', 'মাছ ও সামুদ্রিক খাবার', '🐟', 'kb,bf,ss,on', 'kb'],
  ['dry_fish', 'Dry fish (shutki)', 'শুঁটকি', '🐠', 'kb,sp,on', 'kb'],
  ['meat', 'Meat', 'মাংস', '🥩', 'bf,kb,ss,on', 'bf'],
  ['poultry', 'Chicken, duck & birds', 'মুরগি, হাঁস ও পাখি', '🍗', 'kb,bf,ss,on', 'kb'],
  ['eggs', 'Eggs', 'ডিম', '🥚', 'lg,kb,ss,on', 'lg'],
  ['dairy', 'Milk & dairy', 'দুধ ও দুগ্ধজাত', '🥛', 'lg,ss,on', 'lg'],
  ['fruits', 'Fruits', 'ফল', '🥭', 'kb,ss,on', 'kb'],
  ['nuts_seeds', 'Nuts & seeds', 'বাদাম ও বীজ', '🥜', 'lg,ss,on', 'lg'],
  ['spices', 'Spices & herbs', 'মসলা ও ভেষজ', '🌶️', 'lg,kb,ss,on', 'kb'],
  ['oils_fats', 'Oil, ghee & fats', 'তেল, ঘি ও চর্বি', '🫒', 'lg,ss,on,tcb', 'lg'],
  ['sweeteners', 'Sugar, gur, salt & honey', 'চিনি, গুড়, লবণ ও মধু', '🍯', 'lg,ss,on,kb', 'lg'],
  ['bakery_snacks', 'Bakery & snacks', 'বেকারি ও নাস্তা', '🍞', 'lg,ss,on', 'lg'],
  ['sweets', 'Sweets (mishti)', 'মিষ্টি', '🍮', 'sp,ss,on', 'sp'],
  ['beverages', 'Tea, coffee & drinks', 'চা, কফি ও পানীয়', '☕', 'lg,ss,on', 'lg'],
  ['packaged', 'Packaged & ready foods', 'প্যাকেটজাত খাবার', '🥫', 'lg,ss,on', 'lg'],
  ['baby_food', 'Baby food', 'শিশুখাদ্য', '🍼', 'ss,on,sp', 'ss'],
  ['prepared', 'Cooked dishes (nutrition only)', 'রান্না করা খাবার (পুষ্টি তথ্য)', '🍛', 'kb', 'kb'],
];

export const SUBCATEGORIES = {
  rice: ['Rice', 'চাল'], flour: ['Atta, maida & suji', 'আটা, ময়দা ও সুজি'], flattened: ['Chira, muri & khoi', 'চিড়া, মুড়ি ও খই'],
  millet: ['Millet, corn & other grains', 'কাউন, ভুট্টা ও অন্যান্য শস্য'], noodles: ['Semai & noodles', 'সেমাই ও নুডলস'],
  dal: ['Split dal', 'ডাল'], whole_pulse: ['Whole pulses & beans', 'আস্ত ডাল ও দানা'],
  gourd: ['Gourds', 'লাউ-কুমড়া জাতীয়'], winter_veg: ['Winter vegetables', 'শীতের সবজি'], summer_veg: ['Summer & monsoon vegetables', 'গ্রীষ্ম-বর্ষার সবজি'],
  everyday_veg: ['Everyday vegetables', 'নিত্যদিনের সবজি'], beans: ['Beans & pods', 'শিম ও বরবটি'], onion_garlic: ['Onion, garlic & chilli', 'পেঁয়াজ, রসুন ও মরিচ'],
  shak: ['Shak', 'শাক'], potato: ['Potato & sweet potato', 'আলু ও মিষ্টি আলু'], kochu: ['Kochu & yam', 'কচু ও মেটে আলু'],
  carp: ['Rui, katla & carp', 'রুই, কাতলা ও কার্প'], river: ['River & beel fish', 'নদী ও বিলের মাছ'], small_fish: ['Small fish', 'ছোট মাছ'],
  catfish: ['Catfish & live fish', 'শিং, মাগুর, কই ও জিওল মাছ'], hilsa: ['Hilsa', 'ইলিশ'], sea_fish: ['Sea fish', 'সামুদ্রিক মাছ'],
  farmed: ['Farmed fish', 'চাষের মাছ'], prawn: ['Prawn, shrimp & crab', 'চিংড়ি ও কাঁকড়া'], shellfish: ['Shellfish & others', 'ঝিনুক, শামুক ও অন্যান্য'],
  shutki: ['Shutki', 'শুঁটকি'],
  beef: ['Beef & buffalo', 'গরু ও মহিষ'], goat: ['Goat & sheep', 'খাসি ও ভেড়া'], offal: ['Liver & offal', 'কলিজা ও অন্যান্য'], other_meat: ['Other meat', 'অন্যান্য মাংস'],
  chicken: ['Chicken', 'মুরগি'], duck: ['Duck, pigeon & birds', 'হাঁস, কবুতর ও পাখি'],
  egg: ['Eggs', 'ডিম'],
  milk: ['Milk', 'দুধ'], milk_powder: ['Milk powder', 'গুঁড়া দুধ'], doi: ['Doi, paneer & butter', 'দই, পনির ও মাখন'],
  seasonal_fruit: ['Seasonal deshi fruits', 'মৌসুমি দেশি ফল'], everyday_fruit: ['Everyday fruits', 'সারা বছরের ফল'], imported_fruit: ['Imported fruits', 'আমদানি করা ফল'],
  nuts: ['Nuts', 'বাদাম'], seeds: ['Seeds', 'বীজ'], coconut: ['Coconut', 'নারিকেল'],
  whole_spice: ['Whole spices', 'গোটা মসলা'], ground_spice: ['Ground spices & masala', 'গুঁড়া মসলা'], herbs: ['Fresh herbs', 'তাজা ভেষজ'],
  oil: ['Cooking oil', 'রান্নার তেল'], ghee: ['Ghee, butter & fats', 'ঘি, মাখন ও চর্বি'],
  sugar: ['Sugar & gur', 'চিনি ও গুড়'], salt: ['Salt', 'লবণ'], honey: ['Honey', 'মধু'],
  bread: ['Bread & bun', 'পাউরুটি ও বনরুটি'], biscuit: ['Biscuits & cake', 'বিস্কুট ও কেক'], snack: ['Chanachur & snacks', 'চানাচুর ও নাস্তা'],
  mishti: ['Mishti', 'মিষ্টি'], doi_sweet: ['Doi & pitha', 'দই ও পিঠা'],
  tea_coffee: ['Tea & coffee', 'চা ও কফি'], drinks: ['Juice & drinks', 'জুস ও পানীয়'],
  ready: ['Instant & ready food', 'ইনস্ট্যান্ট খাবার'], sauce: ['Sauce, pickle & jam', 'সস, আচার ও জ্যাম'], baking: ['Baking & cooking aids', 'বেকিং ও রান্নার উপকরণ'],
  baby: ['Baby food', 'শিশুখাদ্য'], cooked: ['Cooked', 'রান্না করা'],
};

/** FAO/INFOODS Bangladesh foods (code | Bangla | subcategory | flags). Unlisted codes are skipped. */
export const FAO_LINES = `
01_0001|যব|millet|a:barley/jao
01_0034|মিষ্টি বিস্কুট|biscuit|o:lg,ss,on a:biscuit
01_0002|বনরুটি|bread|a:bun/bonruti
01_0003|পাউরুটি|bread|a:bread/pauruti
01_0004|ভুট্টার আটা|flour|a:corn flour
01_0005|শুকনা ভুট্টা|millet|a:maize/corn
01_0006|কাউন|millet|a:foxtail millet
01_0007|চিনা|millet|a:proso millet/cheena
01_0008|বাজরা|millet|a:pearl millet
01_0035|খিচুড়ি|cooked|H
01_0036|সাদা পোলাও|cooked|H
01_0009|পপকর্ন|snack|a:popcorn
01_0010|চিড়া|flattened|g:muri_chira a:chira/flattened rice id:chira
01_0011|ভেজানো চিড়া|cooked|H
01_0012|চাল, বিআর-২৮ (সিদ্ধ, মাঝারি)|rice|p:rice-boro-medium a:br28/atash/medium rice/paijam id:rice-br28
01_0037|ভাত (বিআর-২৮)|cooked|H a:bhat
01_0013|চাল, বিআর-১১ (সিদ্ধ)|rice|p:rice-coarse a:br11/mota chal
01_0014|চাল, বিআর-১৬ (সিদ্ধ)|rice|p:rice-coarse
01_0015|চাল, বিআর-২৬ (সিদ্ধ)|rice|p:rice-boro-medium
01_0016|চাল, বিআর-৩ (সিদ্ধ)|rice|p:rice-coarse
01_0017|চাল, ব্রি ধান-৩০ (সিদ্ধ)|rice|p:rice-boro-medium
01_0018|চাল, ব্রি ধান-৪০ (সিদ্ধ)|rice|p:rice-boro-medium
01_0019|চালের কুঁড়া|cooked|H a:rice bran
01_0020|ঢেঁকিছাঁটা লাল চাল|rice|o:kb,ss,on,sp a:brown rice/dheki chata
01_0038|ঢেঁকিছাঁটা চালের ভাত|cooked|H
01_0021|লাল চাল (কলে ছাঁটা)|rice|o:lg,ss,on a:brown rice/lal chal
01_0039|লাল চালের ভাত|cooked|H
01_0022|খই|flattened|a:khoi/popped rice id:khoi
01_0023|মুড়ি|flattened|g:muri_chira a:muri/puffed rice id:muri
01_0024|সুগন্ধি চাল (চিনিগুড়া/কালিজিরা)|rice|p:rice-aromatic-polao a:polao chal/chinigura/kalijira/aromatic rice id:rice-aromatic
01_0040|সুগন্ধি চালের ভাত|cooked|H
01_0025|সরু চাল (মিনিকেট/নাজিরশাইল)|rice|p:rice-aman-fine g:miniket_rice a:miniket/nazirshail/fine rice/chikon chal id:rice-fine
01_0041|সাদা ভাত|cooked|H a:bhat/rice
01_0042|রুটি|cooked|H a:ruti/roti/chapati
01_0026|সুজি|flour|a:suji/semolina id:suji
01_0027|জোয়ার|millet|a:sorghum
01_0028|কচি ভুট্টা|millet|s:6-10 a:sweet corn
01_0029|সেমাই|noodles|a:vermicelli/semai/shemai id:semai
01_0043|সেদ্ধ সেমাই|cooked|H
01_0030|লাল আটা|flour|g:lal_atta p:flour-atta-loose a:whole wheat atta/brown atta id:atta-brown
01_0031|সাদা আটা (প্যাকেট)|flour|p:flour-atta a:atta/wheat flour id:atta
01_0032|ময়দা|flour|p:flour-maida-loose a:maida/refined flour id:maida
01_0033|গম|millet|a:wheat/gom
02_0001|ছোলার ডাল|dal|a:chana dal/cholar dal id:chana-dal
02_0002|ছোলা|whole_pulse|p:dal-chana g:chola_chickpeas a:chickpea/chola/boot id:chola
02_0012|সেদ্ধ ছোলা|cooked|H
02_0003|মাষকলাই ডাল (খোসা ছাড়া)|dal|a:urad dal/mashkalai
02_0004|মাষকলাই ডাল|dal|a:mashkalai/biuli dal id:mashkalai-dal
02_0005|মুগ ডাল|dal|p:dal-moong g:moong_dal a:moong/mung dal id:moong-dal
02_0013|সেদ্ধ মুগ ডাল|cooked|H
02_0006|আস্ত মুগ|whole_pulse|a:whole moong/mungkalai p:dal-moong-whole
02_0007|খেসারি ডাল|dal|a:khesari/grass pea id:khesari-dal
02_0014|সেদ্ধ খেসারি ডাল|cooked|H
02_0008|মসুর ডাল (দেশি)|dal|p:dal-masoor-desi g:masoor_dal a:masoor/mosur/lentil/red lentil id:masoor-dal
02_0015|রান্না মসুর ডাল|cooked|H a:dal
02_0009|শুকনা মটর|whole_pulse|a:dried peas/motor/matar id:motor-dried
02_0016|সেদ্ধ মটর|cooked|H
02_0010|অড়হর ডাল|dal|a:arhar/toor dal
02_0011|সয়াবিন দানা|whole_pulse|a:soybean
03_0001|ডাটা|everyday_veg|a:data/amaranth stem id:data
03_0002|শিম (লাল ফুল)|beans|s:11-2
03_0003|শিম|beans|s:11-2 a:shim/flat bean/beans id:shim p:veg-shim
03_0004|বিট|winter_veg|s:11-2 a:beetroot id:beetroot
03_0005|বেগুন|everyday_veg|p:eggplant-begun g:begun a:brinjal/eggplant/begun id:brinjal
03_0033|সেদ্ধ বেগুন|cooked|H
03_0006|মাখন শিম|beans|s:11-2 a:broad beans
03_0007|বাঁধাকপি|winter_veg|s:11-2 a:cabbage/badhakopi id:cabbage p:veg-cabbage
03_0034|সেদ্ধ বাঁধাকপি|cooked|H
03_0008|গাজর|winter_veg|s:11-3 a:carrot/gajor id:carrot p:veg-carrot
03_0035|সেদ্ধ গাজর|cooked|H
03_0009|ফুলকপি|winter_veg|s:11-2 a:cauliflower/fulkopi id:cauliflower p:veg-cauliflower
03_0036|সেদ্ধ ফুলকপি|cooked|H
03_0010|কাঁচা মরিচ|onion_garlic|p:green-chili a:green chilli/kacha morich id:green-chili
03_0011|বরবটি|beans|s:4-10 a:yardlong bean/borboti/cowpea id:borboti
03_0037|সেদ্ধ বরবটি|cooked|H
03_0012|শসা|everyday_veg|p:cucumber a:cucumber/shosha id:cucumber
03_0013|সজনে ডাটা|summer_veg|s:2-4 a:drumstick/sajna id:sajna
03_0014|রসুন|onion_garlic|p:garlic-local a:garlic/roshun id:garlic
03_0015|চালকুমড়া|gourd|a:ash gourd/chalkumra id:chalkumra
03_0016|করলা|gourd|p:bitter-gourd-korola g:korola a:bitter gourd/korola/uchche id:korola
03_0047|সেদ্ধ করলা|cooked|H
03_0048|করলা ভাজি|cooked|H
03_0017|লাউ|gourd|p:lau-bottle-gourd g:lau_gourd a:bottle gourd/lau/kodu id:lau
03_0018|পটল|gourd|p:pointed-gourd-potol g:potol s:3-10 a:pointed gourd/potol id:potol
03_0038|সেদ্ধ পটল|cooked|H
03_0019|ঝিঙা|gourd|s:4-9 a:ridge gourd/jhinga id:jhinga
03_0020|চিচিঙ্গা|gourd|s:4-9 a:snake gourd/chichinga id:chichinga p:veg-snake-gourd
03_0021|ধুন্দুল|gourd|s:4-9 a:sponge gourd/dhundul id:dhundul
03_0022|কাঁকরোল|gourd|s:5-9 a:teasle gourd/kakrol id:kakrol
03_0039|সেদ্ধ কাঁকরোল|cooked|H
03_0023|ঢেঁড়স|summer_veg|g:dherosh s:3-10 a:okra/ladies finger/dherosh id:dherosh
03_0040|সেদ্ধ ঢেঁড়স|cooked|H
03_0046|ঢেঁড়স-টমেটো ভুনা|cooked|H
03_0024|পেঁয়াজ (দেশি)|onion_garlic|p:onion-local a:onion/peyaj/piaj id:onion
03_0025|কাঁচা পেঁপে|everyday_veg|a:green papaya/kacha pepe id:papaya-green p:veg-papaya-green
03_0041|সেদ্ধ কাঁচা পেঁপে|cooked|H
03_0026|মটরশুঁটি|winter_veg|s:12-2 a:green peas/motorshuti id:motorshuti
03_0027|কাঁচকলা|everyday_veg|a:green banana/plantain/kachkola id:kachkola p:veg-kachkola
03_0042|সেদ্ধ কাঁচকলা|cooked|H
03_0028|মিষ্টি কুমড়া|gourd|a:pumpkin/mishti kumra id:mishti-kumra p:veg-pumpkin
03_0043|সেদ্ধ মিষ্টি কুমড়া|cooked|H
03_0029|মুলা|winter_veg|s:11-2 a:radish/mula id:mula
03_0044|সেদ্ধ মুলা|cooked|H
03_0030|কাঁচা টমেটো|winter_veg|s:11-2 a:green tomato id:tomato-green
03_0031|টমেটো|winter_veg|s:11-3 a:tomato id:tomato p:veg-tomato
03_0045|সেদ্ধ টমেটো|cooked|H
03_0032|শালগম|winter_veg|s:12-2 a:turnip id:shalgom
04_0001|বকফুল শাক|shak|a:agathi
04_0002|মালঞ্চ শাক|shak|a:alligator weed
04_0003|কাঁটা নটে শাক|shak
04_0004|লাল শাক|shak|p:shak-laal-palong g:laal_palong_shak a:red amaranth/lal shak id:lal-shak
04_0032|সেদ্ধ লাল শাক|cooked|H
04_0005|সবুজ ডাটা শাক|shak|a:green amaranth/data shak id:data-shak
04_0033|সেদ্ধ ডাটা শাক|cooked|H
04_0006|চুকাই শাক|shak|a:dock leaves
04_0007|বিট শাক|shak|s:11-2
04_0008|বাটবাইট্টা শাক|shak
04_0009|করলা শাক|shak
04_0010|লাউ শাক|shak|a:lau shak/bottle gourd leaves id:lau-shak
04_0011|সাবরাং|shak|r:Chittagong Hill Tracts
04_0012|শিমুল আলু শাক|shak|a:cassava leaves
04_0013|কালো কচু শাক|shak
04_0014|সবুজ কচু শাক|shak|a:kochu shak id:kochu-shak
04_0015|বরবটি পাতা|shak
04_0016|ডিমা শাক|shak|r:Chittagong Hill Tracts
04_0017|সজনে পাতা|shak|a:moringa leaves/sajna pata id:sajna-pata
04_0018|ঢেঁকি শাক|shak|a:fiddlehead fern
04_0019|মেথি শাক|shak|s:11-2 a:fenugreek leaves id:methi-shak
04_0020|পুঁই শাক|shak|g:pui_shak a:malabar spinach/pui id:pui-shak p:shak-pui
04_0036|সেদ্ধ পুঁই শাক|cooked|H
04_0021|পাট শাক|shak|s:3-6 a:jute leaves/pat shak id:pat-shak
04_0022|মিষ্টি কুমড়া শাক|shak|id:kumra-shak
04_0023|মুলা শাক|shak|s:11-2 a:radish leaves id:mula-shak
04_0024|নটে শাক|shak
04_0034|সেদ্ধ নটে শাক|cooked|H
04_0025|পালং শাক|shak|s:11-2 a:spinach/palong id:palong-shak
04_0035|সেদ্ধ পালং শাক|cooked|H
04_0026|মিষ্টি আলু শাক|shak
04_0027|মিষ্টি আলু শাক (এসপি-৪)|cooked|H
04_0028|মিষ্টি আলু শাক (এসপি-৭)|cooked|H
04_0029|মিষ্টি আলু শাক (এসপি-৮)|cooked|H
04_0030|কলমি শাক|shak|a:water spinach/kolmi id:kolmi-shak
04_0031|হেলেঞ্চা শাক|shak|a:watercress/helencha id:helencha-shak
05_0001|কচুর মুখী|kochu|s:5-10 a:taro/kochur mukhi id:kochur-mukhi
05_0011|সেদ্ধ কচুর মুখী|cooked|H
05_0002|দুধ কচু|kochu
05_0017|সেদ্ধ দুধ কচু|cooked|H
05_0003|ওল কচু|kochu|a:elephant foot yam/ol id:ol-kochu
05_0018|সেদ্ধ ওল কচু|cooked|H
05_0004|মানকচু|kochu|a:giant taro id:mankochu
05_0019|সেদ্ধ মানকচু|cooked|H
05_0005|আলু (ডায়মন্ড)|potato|p:potato-regular g:alu_potato a:potato/alu/gol alu id:potato
05_0012|সেদ্ধ আলু|cooked|H
05_0021|আলু ভর্তা|cooked|H a:alu bhorta
05_0006|মিষ্টি আলু (কমলা সুন্দরী)|potato|s:11-3 a:sweet potato
05_0016|সেদ্ধ মিষ্টি আলু (কমলা)|cooked|H
05_0007|মিষ্টি আলু (হলদে)|potato|s:11-3
05_0013|সেদ্ধ মিষ্টি আলু (হলদে)|cooked|H
05_0008|মিষ্টি আলু (লাল খোসা)|potato|s:11-3 a:sweet potato/mishti alu id:sweet-potato
05_0015|সেদ্ধ মিষ্টি আলু (লাল খোসা)|cooked|H
05_0009|মিষ্টি আলু (সাদা)|potato|s:11-3
05_0014|সেদ্ধ মিষ্টি আলু (সাদা)|cooked|H
05_0010|মেটে আলু / বন আলু|kochu|a:yam
05_0020|সেদ্ধ মেটে আলু|cooked|H
06_0001|সূর্যমুখী বীজ|seeds|a:sunflower seeds
06_0002|কাজু বাদাম|nuts|a:cashew/kaju id:cashew
06_0003|চিলগোজা|nuts|o:ss,on,sp a:pine nut
06_0004|নারিকেলের দুধ|coconut|a:coconut milk id:coconut-milk
06_0005|শুকনা নারিকেল|coconut|a:desiccated coconut
06_0006|নারিকেল|coconut|o:kb,lg,ss,on a:coconut/narkel id:coconut
06_0007|চিনাবাদাম|nuts|g:peanuts a:peanut/china badam id:peanut
06_0008|কাঁঠালের বিচি|seeds|o:kb s:5-8 a:jackfruit seed
06_0009|তিসি|seeds|a:flaxseed/linseed
06_0010|শুকনা পদ্ম বীজ|seeds|o:sp,on a:lotus seed/makhana
06_0011|কাঁচা পদ্ম বীজ|seeds|o:kb s:7-9
06_0012|সরিষা দানা|seeds|a:mustard seed/shorisha id:mustard-seed
06_0013|পেস্তা বাদাম|nuts|o:ss,on,sp a:pistachio
06_0014|মিষ্টি কুমড়ার বিচি|seeds|a:pumpkin seed
06_0015|তিল|seeds|a:sesame/til id:sesame
06_0016|আখরোট|nuts|o:ss,on,sp a:walnut
07_0001|তেজপাতা|whole_spice|p:spice-bay-leaf a:bay leaf id:bay-leaf
07_0002|এলাচ|whole_spice|p:spice-cardamom a:cardamom/elach id:cardamom
07_0003|শুকনা মরিচ|whole_spice|p:chili-dry-local a:dry chilli/red chilli/morich id:chili-dry
07_0004|দারুচিনি|whole_spice|p:spice-cinnamon a:cinnamon id:cinnamon
07_0005|লবঙ্গ|whole_spice|p:spice-clove a:clove/lobongo id:clove
07_0006|ধনেপাতা|herbs|o:kb,ss a:coriander leaves/dhonepata id:coriander-leaves
07_0007|ধনিয়া|whole_spice|p:spice-coriander a:coriander seed/dhonia id:coriander-seed
07_0008|জিরা|whole_spice|p:spice-cumin a:cumin/jira id:cumin
07_0009|মৌরি|whole_spice|a:fennel/mouri id:fennel
07_0010|মেথি|whole_spice|a:fenugreek seed/methi id:methi-seed
07_0011|আদা (দেশি)|herbs|p:ginger-local a:ginger/ada id:ginger
07_0012|থানকুনি পাতা|herbs|o:kb a:pennywort/thankuni
07_0013|লেমনগ্রাস|herbs|o:kb,ss
07_0014|লেবুর খোসা|herbs|o:kb
07_0015|জয়ত্রী|whole_spice|a:mace/joyotri
07_0016|জায়ফল|whole_spice|a:nutmeg/joyfol id:nutmeg
07_0017|গোলমরিচ|whole_spice|a:black pepper/golmorich id:black-pepper
07_0018|পোস্তদানা|whole_spice|a:poppy seed/posto id:posto
07_0019|পুদিনা পাতা|herbs|o:kb,ss a:mint/pudina id:mint
07_0020|হলুদ (দেশি)|ground_spice|p:turmeric-local a:turmeric/holud id:turmeric
08_0001|আপেল (খোসা ছাড়া)|cooked|H
08_0002|আপেল|imported_fruit|g:apple_grapes a:apple id:apple p:fruit-apple
08_0003|নাশপাতি|imported_fruit|a:pear/nashpati
08_0004|সাগর কলা|everyday_fruit|p:fruit-banana-shobri g:banana a:banana/kola/sagor kola id:banana
08_0005|ডেউয়া / মাদার|seasonal_fruit|s:6-8
08_0006|নোনা আতা|seasonal_fruit|s:8-10
08_0007|কামরাঙা|seasonal_fruit|g:starfruit_kamranga s:9-12 a:starfruit/kamranga id:kamranga
08_0008|আতা|seasonal_fruit|s:8-10 a:custard apple/ata
08_0009|খেজুর (শুকনা)|imported_fruit|p:fruit-dates g:dates_khejur a:dates/khejur/khorma id:dates
08_0010|তাজা খেজুর|seasonal_fruit|s:6-7 id:dates-fresh
08_0011|কদবেল|seasonal_fruit|s:9-11 a:elephant apple/kodbel
08_0012|আমলকী|seasonal_fruit|g:amloki s:10-1 a:amla/amloki id:amloki
08_0013|ডুমুর|seasonal_fruit|s:4-7 a:fig
08_0014|আঙুর|imported_fruit|g:apple_grapes a:grapes/angur id:grapes
08_0015|পেয়ারা|everyday_fruit|p:fruit-guava-peara g:guava a:guava/peyara id:guava
08_0016|আমড়া|seasonal_fruit|g:hog_plum_amra s:8-11 a:hog plum/amra id:amra
08_0017|কাঁঠাল|seasonal_fruit|g:jackfruit s:5-8 a:jackfruit/kathal id:jackfruit
08_0018|কালোজাম|seasonal_fruit|g:blackberry_jam s:5-6 a:java plum/jam/kalojam id:kalojam
08_0019|জামরুল|seasonal_fruit|s:4-6 a:jamrul/wax apple
08_0020|গোলাপজাম|seasonal_fruit|s:4-6
08_0021|বরই|seasonal_fruit|g:boroi_jujube s:1-3 a:jujube/boroi/kul id:boroi
08_0022|কাগজি লেবু|everyday_fruit|p:lemon a:lemon/lime/lebu id:lemon
08_0023|মুসাম্বি|imported_fruit|a:sweet lime
08_0024|লিচু|seasonal_fruit|g:lychee s:5-6 a:litchi/lychee/lichu id:lychee
08_0025|আম (ফজলি)|seasonal_fruit|g:mango s:6-8 a:mango/aam/fazli id:mango-fazli
08_0026|আম (ল্যাংড়া)|seasonal_fruit|g:mango s:6-7 a:mango/aam/langra id:mango-langra
08_0027|ফুটি|seasonal_fruit|s:4-6 a:melon/futi
08_0028|ডেওয়া|seasonal_fruit|s:6-8 a:monkey jack/dewa
08_0029|বাঙ্গি|seasonal_fruit|s:4-6 a:muskmelon/bangi
08_0030|কমলার রস|drinks|a:orange juice
08_0031|কমলা|imported_fruit|s:11-2 a:orange/komola id:orange
08_0032|মাল্টা|everyday_fruit|g:malta_orange a:malta id:malta p:fruit-malta
08_0033|তালের শাঁস|seasonal_fruit|s:4-5 a:palm fruit/taler shash
08_0034|পাকা তাল|seasonal_fruit|s:8-9 a:palmyra/tal
08_0035|পাকা পেঁপে|everyday_fruit|p:fruit-papaya-pepe g:paka_pepe a:papaya/pepe id:papaya
08_0036|বিলাতি গাব|seasonal_fruit|s:7-9
08_0037|আনারস (জলডুগি)|seasonal_fruit|g:pineapple s:4-8 a:pineapple/anaros
08_0038|আনারস|seasonal_fruit|g:pineapple s:4-8 a:pineapple id:pineapple
08_0039|ডালিম / বেদানা|imported_fruit|g:pomegranate_dalim a:pomegranate/dalim/bedana id:pomegranate
08_0040|জাম্বুরা|seasonal_fruit|s:8-10 a:pomelo/jambura/batabi lebu id:jambura
08_0041|তেঁতুল|seasonal_fruit|a:tamarind/tetul id:tamarind
08_0042|তরমুজ|seasonal_fruit|g:watermelon s:3-5 a:watermelon/tormuj id:watermelon
08_0043|বেল|seasonal_fruit|g:wood_apple_bel s:3-5 a:wood apple/bel id:bel
09_0001|ফ্যাসা শুঁটকি|shutki|a:fesha shutki
09_0002|ফ্যাসা মাছ|river|a:fesha
09_0003|উলুয়া মাছ|sea_fish
09_0004|তেলি ফ্যাসা|river
09_0005|সরপুঁটি|carp|a:sarputi/olive barb id:sarputi
09_0006|সরপুঁটি (কাঁটা ছাড়া)|cooked|H
09_0007|পুঁটি মাছ|small_fish|a:puti/punti id:puti
09_0008|পুঁটি (কাঁটা ছাড়া)|cooked|H
09_0009|বাটা মাছ|carp|a:bata id:bata
09_0010|বোয়াল মাছ|river|a:boal/wallago id:boal
09_0011|ফলি মাছ|river|a:foli/featherback
09_0012|কালিবাউশ|carp|a:kalibaus/calbasu id:kalibaus
09_0013|বাচা মাছ|river|a:bacha
09_0014|পাবদা মাছ|river|g:pabda a:pabda id:pabda
09_0015|কাতলা মাছ|carp|p:fish-katla g:katla_fish a:katla/catla id:katla
09_0016|চান্দা মাছ|small_fish|a:chanda id:chanda
09_0017|দেশি কই|catfish|a:koi/climbing perch id:koi
09_0018|থাই কই|farmed|a:thai koi id:thai-koi
09_0019|চিতল মাছ|river|a:chital id:chital
09_0020|কমন কার্প|carp|a:common carp id:common-carp
09_0021|পোয়া মাছ|sea_fish|a:poa id:poa
09_0022|টেংরা মাছ|small_fish|a:tengra id:tengra
09_0072|মাছের কোফতা|cooked|H
09_0023|মাছের গাদা (রুই/কাতলা/মৃগেল)|cooked|H
09_0024|মাছের পেটি (রুই/কাতলা/মৃগেল)|cooked|H
09_0025|কাচকি মাছ|small_fish|p:fish-small-mola-kachki g:kaski_mola a:kachki id:kachki
09_0071|কাচকি মাছ ভাজা|cooked|H
09_0026|কাজলি মাছ|small_fish|a:kajoli
09_0027|গুলশা মাছ|small_fish|a:gulsha
09_0028|গুইজ্জা আইড়|river
09_0029|ভেটকি শুঁটকি|shutki
09_0030|ভেটকি মাছ|sea_fish|a:bhetki/barramundi id:bhetki
09_0031|বেলে মাছ|river|a:bele/goby id:bele
09_0032|খলিশা মাছ|small_fish|a:kholisha
09_0033|ইলিশ মাছ|hilsa|p:fish-ilish-medium g:ilish s:7-10 a:hilsa/ilish/ilish mach id:hilsa
09_0034|চাপিলা মাছ|small_fish|a:chapila id:chapila
09_0035|লাক্ষা মাছ|sea_fish|a:lakkha/threadfin id:lakkha
09_0036|সুরমা মাছ|sea_fish|a:surma/king mackerel id:surma
09_0037|গনিয়া মাছ|carp
09_0038|আইড় মাছ|river|a:ayre/aair id:aair
09_0039|চম্পা মাছ|sea_fish
09_0040|ফুলচেলা মাছ|small_fish|a:chela
09_0041|চেলা শুঁটকি|shutki
09_0042|নারকেলি চেলা|small_fish
09_0043|মলা মাছ|small_fish|p:fish-small-mola-kachki g:kaski_mola a:mola id:mola
09_0044|মৃগেল মাছ|carp|a:mrigel/mrigal id:mrigel
09_0045|পারশে মাছ|river|a:parshe id:parshe
09_0046|ঝিনুক|shellfish|a:mussel/clam
09_0047|পাঙাশ মাছ|farmed|p:fish-pangas g:pangas_tilapia a:pangas id:pangas
09_0048|মেনি মাছ|small_fish|a:meni/nandus
09_0049|কালো রূপচাঁদা|sea_fish|a:black pomfret
09_0050|চাইনিজ রূপচাঁদা|farmed
09_0051|রূপচাঁদা শুঁটকি|shutki
09_0052|রূপচাঁদা মাছ|sea_fish|a:pomfret/rupchanda id:rupchanda
09_0053|বার্মা নদীর চিংড়ি|prawn
09_0054|গলদা চিংড়ি|prawn|g:chingri a:golda/giant prawn/lobster id:golda-chingri
09_0055|বাগদা চিংড়ি|prawn|g:chingri a:bagda/tiger prawn id:bagda-chingri
09_0056|নদীর চিংড়ি|prawn|g:chingri a:chingri/shrimp id:chingri
09_0057|সাদা চিংড়ি|prawn
09_0058|বর্ষার নদীর চিংড়ি|prawn
09_0059|নদীর রুই|carp
09_0060|রুই মাছ|carp|p:fish-rui-medium g:rui_fish a:rui/rohu id:rui
09_0061|হরিনা চিংড়ি|prawn|a:horina chingri
09_0062|সিলভার কার্প|carp|a:silver carp id:silver-carp
09_0063|কাকিলা মাছ|small_fish|a:kakila
09_0064|টাকি মাছ|catfish|a:taki/spotted snakehead id:taki
09_0065|শিং মাছ|catfish|g:shing_magur a:shing id:shing
09_0066|তাতকিনি মাছ|river
09_0067|শোল মাছ|catfish|a:shol/snakehead id:shol
09_0068|তেলাপিয়া মাছ|farmed|p:fish-tilapia g:pangas_tilapia a:tilapia/telapia id:tilapia
09_0069|টুনা মাছ|sea_fish|a:tuna id:tuna
09_0070|মাগুর মাছ|catfish|g:shing_magur a:magur id:magur
10_0016|হাঁড়ি কাবাব (গরু)|cooked|H
10_0001|গরুর কলিজা|offal|g:beef_liver a:beef liver/kolija id:beef-liver
10_0002|গরুর মাংস (চর্বি ছাড়া)|beef|p:beef-meat a:lean beef id:beef-lean
10_0003|গরুর মাংস|beef|p:beef-meat g:beef a:beef/gorur mangsho id:beef
10_0004|গরুর কিমা|beef|o:bf,ss,on a:beef mince/keema id:beef-mince
10_0005|মহিষের মাংস|beef|a:buffalo id:buffalo
10_0006|মুরগির বুকের মাংস|chicken|o:bf,ss,on a:chicken breast id:chicken-breast
10_0007|মুরগির রানের মাংস|chicken|o:bf,ss,on a:chicken leg/thigh id:chicken-leg
10_0008|মুরগির কলিজা|offal|o:kb,bf a:chicken liver id:chicken-liver
10_0009|হাঁসের মাংস|duck|g:duck_meat s:11-2 a:duck/hash id:duck
10_0010|ব্যাঙের পা|other_meat|H
10_0011|খাসির মাংস|goat|p:mutton-meat g:mutton a:mutton/goat/khashi id:mutton
10_0012|ভেড়ার মাংস|goat|a:lamb/sheep/vera id:lamb
10_0013|ভেড়ার কলিজা|offal
10_0014|কবুতরের মাংস|duck|o:kb,ht a:pigeon/kobutor id:pigeon
10_0015|শূকরের মাংস|other_meat|H
11_0001|ফার্মের মুরগির ডিম|egg|p:egg-farm-red g:eggs a:egg/dim/farm egg id:egg
11_0005|সেদ্ধ ডিম (ফার্ম)|cooked|H
11_0002|দেশি মুরগির ডিম|egg|o:kb,lg,ht a:deshi egg id:egg-deshi
11_0006|সেদ্ধ দেশি ডিম|cooked|H
11_0003|ডিমের কুসুম|cooked|H
11_0004|হাঁসের ডিম|egg|p:egg-duck g:deshi_duck_eggs a:duck egg/hasher dim id:egg-duck
11_0007|সেদ্ধ হাঁসের ডিম|cooked|H
12_0001|ঘোল / মাঠা|doi|a:buttermilk/matha/ghol id:matha
12_0002|পনির / ছানা|doi|a:paneer/chhana/cottage cheese id:paneer
12_0003|মিষ্টি দই|doi_sweet|g:tok_mishti_doi o:sp,ss,on a:mishti doi/sweet yogurt id:mishti-doi
12_0004|মহিষের দুধ|milk|o:kb,sp
12_0005|ননীবিহীন গুঁড়া দুধ|milk_powder|B a:skimmed milk powder
12_0006|গুঁড়া দুধ (ননীযুক্ত)|milk_powder|p:milk-powder-dano B a:milk powder/gura dudh/dano/diploma/marks id:milk-powder
12_0007|ননী তোলা দুধ|milk|o:ss,on a:skim milk
12_0008|গরুর দুধ (তরল)|milk|p:milk-liquid-cow g:cow_milk o:kb,lg,ss,on a:milk/dudh/cow milk/liquid milk id:milk
12_0009|কনডেন্সড মিল্ক|milk|B a:condensed milk id:condensed-milk
12_0010|ছাগলের দুধ|milk|o:kb,ht
12_0013|পায়েস|cooked|H a:payesh/kheer
13_0001|মাখন|ghee|B a:butter id:butter
13_0002|তুলাবীজের তেল|cooked|H
13_0003|কড লিভার তেল|cooked|H
13_0004|গাওয়া ঘি|ghee|a:ghee id:ghee
13_0005|ডালডা / বনস্পতি|ghee|B a:dalda/vanaspati id:dalda
13_0006|মার্জারিন|ghee|B
13_0007|মেয়োনিজ|sauce|B a:mayonnaise
13_0008|সরিষার তেল|oil|p:oil-mustard-pure g:mustard_oil a:mustard oil/shorishar tel id:mustard-oil
13_0009|পাম তেল|oil|p:oil-palm-loose a:palm oil id:palm-oil
13_0010|চিনাবাদাম তেল|oil|o:ss,on
13_0011|তিলের তেল|oil|o:ss,on,sp
13_0012|সয়াবিন তেল (বোতল)|oil|p:oil-soybean-bottled B a:soybean oil/soyabean tel/teer/rupchanda/fresh id:soybean-oil
14_0001|ডাবের পানি|drinks|g:green_coconut_dab o:kb a:coconut water/dab id:coconut-water
14_0002|দুধ কফি|cooked|H
14_0003|কফি পাউডার|tea_coffee|B a:coffee/nescafe id:coffee
14_0004|কোমল পানীয়|drinks|B a:soft drink/cola/soda
14_0005|সয়া দুধ|drinks|o:ss,on
14_0006|আখের রস|drinks|o:kb s:3-6 a:sugarcane juice
14_0007|দুধ চা|cooked|H id:tea-milk a:milk tea/cha
14_0008|লাল চা|cooked|H id:tea-plain a:tea/rong cha
14_0009|চা পাতা|tea_coffee|B a:tea leaves/cha pata/ispahani/seylon id:tea-leaves
15_0001|বেকিং পাউডার|baking|B
15_0002|পান পাতা|herbs|o:kb a:betel leaf/pan id:pan-pata
15_0003|মধু|honey|o:lg,ss,on,sp a:honey/modhu id:honey
15_0004|আখের গুড়|sugar|o:kb,lg,ss,on a:gur/jaggery id:gur
15_0005|খেজুরের গুড়|sugar|o:kb,ss,on s:12-2 a:date gur/khejur gur/patali id:khejur-gur
15_0006|নলেন গুড় (ঝোলা)|sugar|o:kb,ss,on s:12-1 a:nolen gur/jhola gur
15_0007|লবণ|salt|p:salt-iodized B a:salt/lobon id:salt
15_0008|চিনি|sugar|p:sugar a:sugar/chini id:sugar
`;

/**
 * Everyday Bangladeshi foods that are not in the FAO table.
 * id | English | Bangla | subcategory | flags   (f: = nutrition from a similar FAO food)
 */
export const EXTRA_LINES = `
rice-aromatic-polao-packet|Aromatic rice (packet)|সুগন্ধি চাল (প্যাকেট)|rice|p:rice-aromatic-polao-packet f:01_0024 B a:chinigura packet/polao rice packet
rice-coarse-swarna|Coarse rice (Swarna / China IRRI)|মোটা চাল (স্বর্ণা/চায়না ইরি)|rice|p:rice-coarse f:01_0025 a:mota chal/coarse rice/swarna
rice-kalijira|Kalijira rice|কালিজিরা চাল|rice|f:01_0024 a:kalijira
rice-atop|Atop rice (sunned, for pitha/payesh)|আতপ চাল|rice|f:01_0025 a:atop chal
rice-binni|Binni / sticky rice|বিন্নি চাল|rice|f:01_0025 o:kb,ss,on a:binni/sticky rice
flour-maida-packet|Maida (packet)|ময়দা (প্যাকেট)|flour|p:flour-maida-packet f:01_0032 B a:maida packet
flour-rice|Rice flour (chaler gura)|চালের গুঁড়া|flour|f:01_0025 a:rice flour/chaler gura
flour-besan|Besan (gram flour)|বেসন|flour|f:02_0001 a:besan/gram flour
oats|Oats|ওটস|millet|B o:ss,on a:oats
noodles-instant|Instant noodles|ইনস্ট্যান্ট নুডলস|noodles|B a:noodles/maggi/mr noodles
pasta|Pasta / macaroni|পাস্তা / ম্যাকারনি|noodles|B o:ss,on,lg a:pasta/macaroni
cornflakes|Cornflakes|কর্নফ্লেক্স|ready|B o:ss,on a:cornflakes/cereal
dal-masoor-imported|Masoor dal (bold grain, imported)|মসুর ডাল (মোটা দানা)|dal|p:dal-masoor-imported f:02_0008 a:masoor/mosur/bold lentil
dal-masoor-medium|Masoor dal (medium grain)|মসুর ডাল (মাঝারি দানা)|dal|p:dal-masoor-medium f:02_0008 a:masoor/mosur
dal-anchor|Anchor dal (yellow split pea)|অ্যাংকর ডাল|dal|p:dal-anchor f:02_0009 a:anchor dal/motor dal
dal-motor|Motor dal (split pea)|মটর ডাল|dal|f:02_0009 a:motor dal/split pea
rajma|Kidney beans (rajma)|রাজমা|whole_pulse|f:02_0011 o:ss,on a:rajma/kidney beans
veg-kachur-loti|Kochur loti|কচুর লতি|everyday_veg|f:04_0014 s:4-9 a:kochur loti/taro stolon
veg-mocha|Banana flower (mocha)|কলার মোচা|everyday_veg|f:03_0027 o:kb a:mocha/banana flower
veg-thor|Banana stem (thor)|কলার থোড়|everyday_veg|f:03_0027 o:kb a:thor
veg-capsicum|Capsicum|ক্যাপসিকাম|winter_veg|f:03_0010 o:kb,ss,on s:11-3 a:capsicum/bell pepper
veg-broccoli|Broccoli|ব্রকলি|winter_veg|f:03_0009 o:kb,ss,on s:11-2 a:broccoli
veg-lettuce|Lettuce|লেটুস|winter_veg|f:04_0025 o:kb,ss,on s:11-2 a:lettuce
veg-kohlrabi|Olkopi (kohlrabi)|ওলকপি|winter_veg|f:03_0032 s:11-2 a:olkopi/kohlrabi
veg-sheem-bichi|Shim bichi (bean seeds)|শিমের বিচি|beans|f:03_0003 s:12-2 a:shimer bichi
veg-jhinge-kumro-phul|Pumpkin flower|কুমড়া ফুল|summer_veg|f:04_0022 o:kb a:kumro phul
veg-chalta|Chalta (elephant apple, sour)|চালতা|seasonal_fruit|f:08_0011 s:9-11 a:chalta
veg-mushroom|Mushroom|মাশরুম|everyday_veg|f:03_0007 o:kb,ss,on a:mushroom
veg-baby-corn|Baby corn|বেবি কর্ন|everyday_veg|f:01_0028 o:ss,on
veg-shatkora|Shatkora|সাতকরা|herbs|f:08_0022 r:Sylhet a:shatkora
veg-kachu-shak-bhaji|Kochu shak (stem & leaf)|কচু শাক (ডাটা সহ)|shak|f:04_0014 a:kochu shak
veg-onion-imported|Onion (imported)|পেঁয়াজ (আমদানি)|onion_garlic|p:onion-imported f:03_0024 a:indian onion/imported onion
veg-garlic-imported|Garlic (imported)|রসুন (আমদানি)|onion_garlic|p:garlic-imported f:03_0014 a:china roshun/imported garlic
veg-spring-onion|Spring onion (peyaj koli)|পেঁয়াজ কলি|onion_garlic|f:03_0024 s:12-2 a:peyaj koli/spring onion
ginger-imported|Ginger (imported)|আদা (আমদানি)|herbs|p:ginger-imported f:07_0011 a:china ada
chili-dry-imported|Dry chilli (imported)|শুকনা মরিচ (আমদানি)|whole_spice|p:chili-dry-imported f:07_0003
turmeric-imported|Turmeric (imported)|হলুদ (আমদানি)|ground_spice|p:turmeric-imported f:07_0020
spice-chili-powder|Chilli powder|মরিচ গুঁড়া|ground_spice|f:07_0003 B a:morich gura/chilli powder/radhuni/pran
spice-turmeric-powder|Turmeric powder|হলুদ গুঁড়া|ground_spice|p:spice-turmeric-powder f:07_0020 B a:holud gura
spice-cumin-powder|Cumin powder|জিরা গুঁড়া|ground_spice|f:07_0008 B a:jira gura
spice-coriander-powder|Coriander powder|ধনিয়া গুঁড়া|ground_spice|f:07_0007 B a:dhonia gura
spice-garam-masala|Garam masala|গরম মসলা|ground_spice|f:07_0004 B a:garam moshla
spice-meat-masala|Meat / biryani masala|মাংস ও বিরিয়ানি মসলা|ground_spice|B a:meat masala/biryani masala
spice-panch-phoron|Panch phoron|পাঁচফোড়ন|whole_spice|f:07_0009 a:panch phoron/five spice
spice-kalojira|Kalojira (nigella)|কালোজিরা|whole_spice|f:07_0010 a:kalojira/nigella/black seed
spice-shahi-jira|Shahi jira|শাহী জিরা|whole_spice|f:07_0008
spice-star-anise|Star anise|তারা মৌরি|whole_spice|f:07_0009 o:lg,ss,on
spice-big-cardamom|Black cardamom|বড় এলাচ|whole_spice|f:07_0002
spice-ajwain|Ajwain (joan)|জোয়ান|whole_spice|f:07_0009
spice-mustard-paste|Kasundi / mustard sauce|কাসুন্দি|sauce|f:06_0012 B a:kashundi
fish-shing-farmed|Shing (farmed)|চাষের শিং মাছ|farmed|f:09_0065 a:shing
fish-koral|Koral (barramundi)|কোরাল মাছ|sea_fish|f:09_0030 a:koral/sea bass
fish-loitta|Loitta (Bombay duck)|লইট্টা মাছ|sea_fish|f:09_0039 a:loitta/bombay duck
fish-chhuri|Chhuri (ribbonfish)|ছুরি মাছ|sea_fish|f:09_0039 a:chhuri/ribbon fish
fish-kakra|Crab|কাঁকড়া|prawn|f:09_0055 o:kb,bf,sp a:crab/kakra
fish-squid|Squid|স্কুইড|shellfish|f:09_0055 o:ss,on,sp
fish-shrimp-small|Small shrimp (gura chingri)|গুড়া চিংড়ি|prawn|f:09_0056 a:gura chingri/small shrimp
fish-mola-dhela|Dhela|ঢেলা মাছ|small_fish|f:09_0043
fish-baim|Baim (eel)|বাইম মাছ|river|f:09_0064 a:baim/eel
fish-gojar|Gojar|গজার মাছ|catfish|f:09_0067 a:gojar
fish-rita|Rita|রিঠা মাছ|river|f:09_0038 a:rita
fish-kalbaush-farmed|Grass carp|গ্রাস কার্প|carp|f:09_0020 a:grass carp
fish-bighead|Bighead carp|বিগহেড কার্প|carp|f:09_0062 a:bighead
fish-shoil|Shoil (giant snakehead)|শাল মাছ|catfish|f:09_0067
fish-batashi|Batashi|বাতাসি মাছ|small_fish|f:09_0022 a:batashi
fish-kholshe|Kholshe|খলসে মাছ|small_fish|f:09_0032
fish-darkina|Darkina|দারকিনা মাছ|small_fish|f:09_0043 a:darkina
fish-chingri-chapda|Chapda chingri|চাপড়া চিংড়ি|prawn|f:09_0056
fish-tuna-canned|Canned tuna|টিনজাত টুনা|ready|f:09_0069 B o:ss,on
fish-ilish-small|Hilsa (small, 300–500 g)|ছোট ইলিশ (৩০০–৫০০ গ্রাম)|hilsa|f:09_0033 s:7-10 a:small hilsa/choto ilish
fish-ilish-large|Hilsa (large, 1 kg+)|বড় ইলিশ (১ কেজির বেশি)|hilsa|f:09_0033 s:7-10 a:big hilsa/padma ilish
shutki-loitta|Loitta shutki|লইট্টা শুঁটকি|shutki|f:09_0051 a:loitta shutki
shutki-chhuri|Chhuri shutki|ছুরি শুঁটকি|shutki|p:shutki-chhuri f:09_0051 a:churi shutki
shutki-chingri|Chingri shutki|চিংড়ি শুঁটকি|shutki|f:09_0051 a:shrimp shutki
shutki-mola|Mola / kachki shutki|মলা / কাচকি শুঁটকি|shutki|f:09_0041
shutki-shidol|Shidol (fermented puti)|সিদল|shutki|f:09_0041 r:Sylhet / Mymensingh a:shidol/hidol
shutki-nona-ilish|Nona ilish (salted hilsa)|নোনা ইলিশ|shutki|f:09_0033 r:Chittagong
chicken-broiler|Broiler chicken|ব্রয়লার মুরগি|chicken|p:chicken-broiler f:10_0007 g:chicken a:broiler/murgi/chicken
chicken-sonali|Sonali chicken|সোনালী মুরগি|chicken|p:chicken-sonali f:10_0007 g:chicken a:sonali/pakistani murgi
chicken-deshi|Deshi chicken|দেশি মুরগি|chicken|p:chicken-deshi f:10_0007 g:chicken a:deshi murgi/local chicken
chicken-layer|Layer chicken (culled hen)|লেয়ার মুরগি|chicken|f:10_0007 a:layer murgi
chicken-cut|Chicken (cut & cleaned, packet)|কাটা মুরগি (প্যাকেট)|chicken|f:10_0006 o:ss,on a:frozen chicken/kazi/bengal meat
chicken-quail|Quail|কোয়েল পাখি|duck|f:10_0014 o:kb,ht a:quail/koel
chicken-turkey|Turkey|টার্কি|duck|f:10_0006 o:bf,ht,on
beef-bone-in|Beef (bone-in)|হাড়সহ গরুর মাংস|beef|p:beef-meat f:10_0003 a:beef with bone
beef-bot|Bot / tripe|বট / ভুঁড়ি|offal|f:10_0001 o:bf,kb a:bot/vuri/tripe
beef-paya|Paya (trotters)|পায়া|offal|o:bf,kb a:paya/nalli
goat-kolija|Goat liver|খাসির কলিজা|offal|f:10_0013 o:bf,kb a:khashir kolija
meat-sausage|Sausage & nuggets (frozen)|সসেজ ও নাগেটস|ready|B o:ss,on a:sausage/nuggets/frozen food
egg-quail|Quail egg|কোয়েলের ডিম|egg|f:11_0002 o:kb,ss,on a:quail egg
egg-deshi-duck|Deshi duck egg|দেশি হাঁসের ডিম|egg|f:11_0004 o:kb,ht
milk-uht|UHT / packet milk (Milk Vita, Aarong, Pran)|প্যাকেট দুধ|milk|f:12_0008 B o:lg,ss,on a:packet milk/milk vita/aarong/pran milk
milk-powder-diploma|Milk powder (Diploma, 1 kg)|গুঁড়া দুধ (ডিপ্লোমা)|milk_powder|p:milk-powder-diploma f:12_0006 B a:diploma
milk-powder-fresh|Milk powder (Fresh, 1 kg)|গুঁড়া দুধ (ফ্রেশ)|milk_powder|p:milk-powder-fresh f:12_0006 B a:fresh milk powder
milk-powder-marks|Milk powder (Marks, 1 kg)|গুঁড়া দুধ (মার্কস)|milk_powder|p:milk-powder-marks f:12_0006 B a:marks
doi-tok|Tok doi (plain yogurt)|টক দই|doi|f:12_0001 o:sp,lg,ss,on a:plain yogurt/tok doi
cheese|Cheese|চিজ|doi|f:12_0002 B o:ss,on a:cheese
lassi|Lassi / borhani|লাচ্ছি / বোরহানি|drinks|f:12_0001 o:sp,ss a:lassi/borhani
fruit-dragon|Dragon fruit|ড্রাগন ফল|everyday_fruit|g:dragon_fruit o:kb,ss,on a:dragon fruit
fruit-olive|Olive (jolpai)|জলপাই|seasonal_fruit|g:olive_jolpai f:08_0016 s:10-1 a:olive/jolpai
fruit-green-coconut|Green coconut (dab)|ডাব|everyday_fruit|g:green_coconut_dab f:14_0001 o:kb a:dab/green coconut
fruit-banana-champa|Champa / chini champa banana|চাম্পা কলা|everyday_fruit|f:08_0004 a:champa kola
fruit-banana-sobri|Sobri banana|সবরি কলা|everyday_fruit|f:08_0004 a:sobri kola
fruit-strawberry|Strawberry|স্ট্রবেরি|imported_fruit|f:08_0013 o:kb,ss,on s:12-3 a:strawberry
fruit-kiwi|Kiwi|কিউই|imported_fruit|o:ss,on
fruit-avocado|Avocado|অ্যাভোকাডো|imported_fruit|o:ss,on,sp
fruit-sofeda|Sapodilla (sofeda)|সফেদা|seasonal_fruit|f:08_0008 s:3-6 a:sofeda/sapodilla
fruit-lotkon|Lotkon (burmese grape)|লটকন|seasonal_fruit|f:08_0019 s:6-8 a:lotkon
fruit-ata-jam|Kalojam (large)|বড় কালোজাম|seasonal_fruit|f:08_0018 s:5-6
fruit-mango-himsagar|Mango (Himsagar / Khirsapat)|আম (হিমসাগর/খিরসাপাত)|seasonal_fruit|g:mango f:08_0026 s:5-6 a:himsagar/khirsapat/mango
fruit-mango-amrapali|Mango (Amrapali)|আম (আম্রপালি)|seasonal_fruit|g:mango f:08_0025 s:6-7 a:amrapali
fruit-mango-haribhanga|Mango (Haribhanga)|আম (হাড়িভাঙ্গা)|seasonal_fruit|g:mango f:08_0025 s:6-7 r:Rangpur a:haribhanga
fruit-mango-green|Green mango (kacha aam)|কাঁচা আম|seasonal_fruit|f:08_0025 s:3-5 a:kacha aam/green mango
fruit-dates-premium|Dates (Ajwa / Medjool / premium)|খেজুর (আজওয়া/মেডজুল)|imported_fruit|f:08_0009 o:ss,on,sp a:ajwa/medjool/mariam
nuts-almond|Almond|কাঠবাদাম|nuts|o:ss,on,sp,lg a:almond/kathbadam
nuts-raisin|Raisin (kismis)|কিসমিস|nuts|f:08_0014 a:raisin/kismis
seeds-chia|Chia seeds|চিয়া বীজ|seeds|o:ss,on
oil-soybean-loose|Soybean oil (loose)|সয়াবিন তেল (খোলা)|oil|p:oil-soybean-loose f:13_0012 o:lg,kb,tcb a:loose soybean oil/khola tel
oil-soybean-5l|Soybean oil (5 L bottle)|সয়াবিন তেল (৫ লিটার)|oil|p:oil-soybean-5l f:13_0012 B a:5 litre oil
oil-super-palm-loose|Super palm oil (loose)|সুপার পাম তেল (খোলা)|oil|p:oil-super-palm-loose f:13_0009 o:lg,kb
oil-rice-bran|Rice bran oil|রাইস ব্রান তেল|oil|p:oil-rice-bran f:13_0012 B a:rice bran oil
oil-olive|Olive oil|অলিভ অয়েল|oil|f:13_0011 B o:ss,on a:olive oil
oil-sunflower|Sunflower oil|সানফ্লাওয়ার তেল|oil|f:13_0012 B o:ss,on
sugar-packet|Sugar (packet)|চিনি (প্যাকেট)|sugar|f:15_0008 B a:packet chini
sugar-brown|Brown sugar / lal chini|লাল চিনি|sugar|f:15_0004 a:lal chini/brown sugar
salt-rock|Rock / black salt (bit lobon)|বিট লবণ|salt|f:15_0007 a:bit lobon/black salt
bread-sliced|Sliced bread (packet)|পাউরুটি (প্যাকেট)|bread|f:01_0003 B a:bread/sliced bread
bread-paratha-frozen|Frozen paratha|ফ্রোজেন পরোটা|ready|f:01_0032 B o:ss,on a:frozen paratha
biscuit-salted|Salted / cream biscuit|নোনতা ও ক্রিম বিস্কুট|biscuit|f:01_0034 B a:biscuit/cream biscuit
cake-rusk|Cake rusk / toast biscuit|কেক রাস্ক / টোস্ট|biscuit|f:01_0003 B a:toast/rusk
cake-pound|Pound cake|পাউন্ড কেক|biscuit|f:01_0034 B
snack-chanachur|Chanachur|চানাচুর|snack|f:06_0007 B a:chanachur/bombay mix
snack-chips|Potato chips|আলুর চিপস|snack|B a:chips
snack-dalmut|Dalmut|ডালমুট|snack|f:02_0001 B
snack-pitha|Pitha (bhapa / chitoi / puli)|পিঠা (ভাপা/চিতই/পুলি)|doi_sweet|f:01_0025 o:kb,sp s:11-2 a:pitha/bhapa pitha/chitoi
snack-singara|Singara / samosa|সিঙ্গারা / সমুচা|snack|o:sp,lg a:singara/samosa
snack-puri|Puri / piyaju / beguni|পুরি / পেঁয়াজু / বেগুনি|snack|o:sp,lg a:piyaju/beguni/puri
sweets-roshogolla|Roshogolla|রসগোল্লা|mishti|f:12_0002 a:rasgulla/roshogolla
sweets-chomchom|Chomchom|চমচম|mishti|f:12_0002 a:chomchom/porabarir chomchom
sweets-kalojam|Kalojam (sweet)|কালোজাম মিষ্টি|mishti|f:12_0002 a:kalojam
sweets-sandesh|Sandesh|সন্দেশ|mishti|f:12_0002 a:sandesh
sweets-rasmalai|Rasmalai|রসমালাই|mishti|f:12_0002 a:rasmalai
sweets-jilapi|Jilapi|জিলাপি|mishti|f:15_0008 a:jilapi/jalebi
sweets-laddu|Laddu|লাড্ডু|mishti|f:02_0001 a:laddu
sweets-halwa|Halwa (suji / gajor)|হালুয়া|doi_sweet|f:01_0026 a:halua/halwa
sweets-firni|Firni / payesh|ফিরনি / পায়েস|doi_sweet|f:12_0013 a:firni/payesh
sweets-ice-cream|Ice cream|আইসক্রিম|doi_sweet|B o:lg,ss,on a:ice cream/igloo/polar
tea-green|Green tea|গ্রিন টি|tea_coffee|B o:ss,on,lg
drinks-juice|Packaged juice (mango / orange)|প্যাকেট জুস|drinks|f:08_0030 B a:juice/frooto/pran juice
drinks-water|Bottled water|বোতলের পানি|drinks|B a:mineral water/mum/kinley
drinks-energy|Energy drink|এনার্জি ড্রিংক|drinks|B
drinks-horlicks|Health drink powder (Horlicks etc.)|হরলিক্স জাতীয় পানীয়|drinks|B o:lg,ss,on,sp a:horlicks/complan
ready-soup|Instant soup|ইনস্ট্যান্ট স্যুপ|ready|B o:ss,on,lg
ready-khichuri-mix|Khichuri / haleem mix|খিচুড়ি ও হালিম মিক্স|ready|B a:haleem mix/khichuri mix
ready-firni-mix|Firni / pudding mix|ফিরনি ও পুডিং মিক্স|ready|B
sauce-tomato|Tomato sauce / ketchup|টমেটো সস|sauce|f:03_0031 B a:ketchup/tomato sauce
sauce-soya|Soy sauce|সয়া সস|sauce|B o:ss,on,lg
sauce-pickle|Achar (mango / olive / chalta pickle)|আচার|sauce|B a:achar/pickle
sauce-jam|Jam & jelly|জ্যাম ও জেলি|sauce|B a:jam/jelly
baking-vinegar|Vinegar|সিরকা / ভিনেগার|baking|B
baking-cornflour|Cornflour|কর্নফ্লাওয়ার|baking|f:01_0004 B
baking-yeast|Yeast|ইস্ট|baking|B o:ss,on
baking-food-colour|Kewra / rose water|কেওড়া ও গোলাপজল|baking|B a:kewra/rose water
baby-formula|Infant formula|শিশুর ফর্মুলা দুধ|baby|B a:formula/lactogen/nan
baby-cereal|Baby cereal (Cerelac etc.)|শিশুর সিরিয়াল|baby|B a:cerelac/baby cereal
baby-suji|Suji / khichuri for babies|শিশুর সুজি ও খিচুড়ি|baby|f:01_0026 o:lg,ss,on
`;
