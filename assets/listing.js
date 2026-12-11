// Listing pages: https://963-app.com/listing/<id> (and /listing/?id=<id>)
// /listing/<id> has no file, so GitHub Pages serves /404.html; /listing/?id= is served by /listing/index.html.
// Both load this script with assets/store.css and assets/listing.css (the "is-store is-web-listing" branch in
// their <head>). The page mirrors the app's listing details screen
// (lib/features/listings/screens/listing_details_screen.dart in the 963 app repo) for people without the app:
// photos, price, title, place, description, details, seller (with a link to their store page), more from the
// seller, call / WhatsApp, and "Get the 963 app". Store pages link every listing here.
// Data: the 963 Supabase REST API with the public key (the same values as assets/forms.js and store.js), read only.
// Every text from the database goes in with textContent / attributes, never innerHTML.
(function () {
  'use strict';

  var SUPABASE_URL = 'https://dphxtxoqbdkdffvwylhi.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_jrvguGprMOfc_y-PUZTp3g_q28TwIH6'; // same public key as assets/forms.js
  var PKG = 'com.l7techs.app963';
  var PLAY = 'https://play.google.com/store/apps/details?id=' + PKG;
  var APP_STORE = 'https://apps.apple.com/app/id6833439652';

  var params = new URLSearchParams(location.search);
  var LOCAL_HOST = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  // Local testing only, as in store.js: ?api=local on localhost reads the backend URL and key from localStorage.
  if (LOCAL_HOST && params.get('api') === 'local') {
    try {
      SUPABASE_URL = localStorage.getItem('store_api_url') || 'http://127.0.0.1:55421';
      SUPABASE_ANON_KEY = localStorage.getItem('store_api_key') || SUPABASE_ANON_KEY;
    } catch (e) { /* storage blocked */ }
  }

  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  var m = location.pathname.match(/^\/listing\/([0-9a-fA-F-]{36})\/?$/);
  var q = params.get('id');
  var ID = m && UUID.test(m[1]) ? m[1].toLowerCase() : (q && UUID.test(q) ? q.toLowerCase() : null);
  if (!ID) return;

  var ua = navigator.userAgent || '';
  var isAndroid = /Android/i.test(ua);

  // ───────────────────────── Strings ─────────────────────────

  var T = {
    ar: {
      dir: 'rtl', other: 'English', otherLang: 'en', num: 'ar-u-nu-latn', sep: '، ',
      sale: 'للبيع', rent: 'للإيجار', service: 'خدمة', negotiable: 'قابل للتفاوض', featured: 'مميّز',
      withOperator: 'مع سائق / مشغّل', delivery: 'توصيل إلى الموقع', deliveryGoods: 'يوجد توصيل',
      description: 'الوصف', details: 'التفاصيل', info: 'معلومات الإعلان', category: 'الفئة', section: 'القسم',
      listingType: 'نوع الإعلان', makeModel: 'الماركة والموديل', year: 'سنة الصنع', priceUnit: 'السعر لكل',
      governorate: 'المحافظة', city: 'المدينة / المنطقة', listedDate: 'تاريخ النشر', views: 'المشاهدات',
      yes: 'نعم', no: 'لا', map: 'افتح الموقع في خرائط Google', seller: 'صاحب الإعلان', verified: 'موثّق',
      visitStore: 'زيارة المتجر', fromStore: 'من متجر', moreFrom: 'المزيد من هذا البائع', moreStore: 'المزيد من هذا المتجر',
      call: 'اتصال', whatsapp: 'واتساب', share: 'مشاركة', copied: 'تم نسخ الرابط', noPhone: 'لم يضف صاحب الإعلان رقم هاتف.',
      chatInApp: 'راسله من التطبيق', openApp: 'افتح في التطبيق', back: 'رجوع',
      getTitle: 'حمّل تطبيق 963', getBody: 'آلاف الإعلانات من سيارات وعقارات وأغراض وآليات وخدمات في سوريا. مجاناً.',
      getLink: 'كل طرق التحميل', aboutSite: 'عن 963', notFound: 'هذا الإعلان لم يعد متاحاً',
      notFoundBody: 'ربما بيع أو انتهت مدته أو حذفه صاحبه. تصفّح آلاف الإعلانات في تطبيق 963.',
      error: 'تعذّر تحميل الإعلان. تحقق من اتصالك وحاول مرة أخرى.', retry: 'إعادة المحاولة', loading: 'جارٍ التحميل…',
      sold: 'مُباع', rented: 'مؤجَّر', soldNotice: 'تم بيع هذا الإعلان', rentedNotice: 'تم تأجير هذا الإعلان', syp: 'ل.س',
      per: { hour: '/ ساعة', day: '/ يوم', week: '/ أسبوع', month: '/ شهر', year: '/ سنة', job: '/ العمل' },
      units: { total: 'سعر إجمالي', hour: 'ساعة', day: 'يوم', week: 'أسبوع', month: 'شهر', year: 'سنة', job: 'عمل كامل' },
      sections: { cars: 'سيارات', real_estate: 'عقارات', marketplace: 'سوق', equipment: 'آليات', services: 'خدمات' },
      onlyIn: 'مكتوب باللغة {lang} فقط', langAr: 'العربية', langEn: 'الإنجليزية',
      waText: 'مرحباً، هل «{title}» ما زال متاحاً؟ (⁦963⁩)', photo: 'صورة {i} من {n}',
      prev: 'الصورة السابقة', next: 'الصورة التالية', close: 'إغلاق',
      reviews: function (n) { return n === 1 ? 'تقييم واحد' : n === 2 ? 'تقييمان' : n % 100 >= 3 && n % 100 <= 10 ? n + ' تقييمات' : n % 100 >= 11 ? n + ' تقييمًا' : n + ' تقييم'; },
      gov: { 'Damascus': 'دمشق', 'Rif Dimashq': 'ريف دمشق', 'Aleppo': 'حلب', 'Homs': 'حمص', 'Hama': 'حماة', 'Latakia': 'اللاذقية',
        'Tartus': 'طرطوس', 'Idlib': 'إدلب', 'Daraa': 'درعا', 'As-Suwayda': 'السويداء', 'Quneitra': 'القنيطرة',
        'Deir ez-Zor': 'دير الزور', 'Raqqa': 'الرقة', 'Al-Hasakah': 'الحسكة' }
    },
    en: {
      dir: 'ltr', other: 'العربية', otherLang: 'ar', num: 'en-US', sep: ', ',
      sale: 'For sale', rent: 'For rent', service: 'Service', negotiable: 'Negotiable', featured: 'Featured',
      withOperator: 'With operator', delivery: 'Delivery to site', deliveryGoods: 'Delivery available',
      description: 'Description', details: 'Details', info: 'Listing info', category: 'Category', section: 'Section',
      listingType: 'Listing type', makeModel: 'Make & model', year: 'Year', priceUnit: 'Price per',
      governorate: 'Governorate', city: 'City / area', listedDate: 'Listed on', views: 'Views',
      yes: 'Yes', no: 'No', map: 'Open in Google Maps', seller: 'Listed by', verified: 'Verified',
      visitStore: 'Visit store', fromStore: 'From', moreFrom: 'More from this seller', moreStore: 'More from this store',
      call: 'Call', whatsapp: 'WhatsApp', share: 'Share', copied: 'Link copied', noPhone: 'The owner hasn’t added a phone number.',
      chatInApp: 'Message in the app', openApp: 'Open in the app', back: 'Back',
      getTitle: 'Get the 963 app', getBody: 'Thousands of cars, homes, goods, equipment and services across Syria. Free.',
      getLink: 'All download options', aboutSite: 'About 963', notFound: 'This listing is no longer available',
      notFoundBody: 'It may have been sold, expired or removed by its owner. Browse thousands of listings in the 963 app.',
      error: 'Couldn’t load the listing. Check your connection and try again.', retry: 'Try again', loading: 'Loading…',
      sold: 'Sold', rented: 'Rented out', soldNotice: 'This item has been sold', rentedNotice: 'This has been rented out', syp: 'SYP',
      per: { hour: '/ hour', day: '/ day', week: '/ week', month: '/ month', year: '/ year', job: '/ job' },
      units: { total: 'Total price', hour: 'Hour', day: 'Day', week: 'Week', month: 'Month', year: 'Year', job: 'Job' },
      sections: { cars: 'Cars', real_estate: 'Real estate', marketplace: 'Marketplace', equipment: 'Equipment', services: 'Services' },
      onlyIn: 'Written in {lang} only', langAr: 'Arabic', langEn: 'English',
      waText: 'Hi, is "{title}" still available? (963)', photo: 'Photo {i} of {n}',
      prev: 'Previous photo', next: 'Next photo', close: 'Close',
      reviews: function (n) { return n === 1 ? '1 review' : n + ' reviews'; },
      gov: {}
    }
  };

  // Section fields (listings.attrs), as lib/features/sections/specs/*_fields.dart in the app.
  // [key, label ar, label en, kind, unit ar, unit en, options {value: [ar, en]}]
  var YESNO = 'yesno', NUM = 'num', TEXT = 'text', CHOICE = 'choice', MULTI = 'multi', CAT = 'catalog';
  var COLORS = { white: ['أبيض', 'White'], black: ['أسود', 'Black'], silver: ['فضي', 'Silver'], grey: ['رمادي', 'Grey'],
    red: ['أحمر', 'Red'], blue: ['أزرق', 'Blue'], green: ['أخضر', 'Green'], beige: ['بيج', 'Beige'], brown: ['بني', 'Brown'],
    gold: ['ذهبي', 'Gold'], other: ['لون آخر', 'Other color'] };
  var FIELDS = {
    cars: [
      ['make', 'الماركة', 'Make', CAT], ['model', 'الموديل', 'Model', CAT],
      ['mileage_km', 'الممشى', 'Mileage', NUM, 'كم', 'km'],
      ['fuel', 'الوقود', 'Fuel', CHOICE, null, null, { petrol: ['بنزين', 'Petrol'], diesel: ['مازوت', 'Diesel'], hybrid: ['هايبرد', 'Hybrid'], electric: ['كهرباء', 'Electric'], gas: ['غاز', 'Gas'] }],
      ['transmission', 'الجير', 'Transmission', CHOICE, null, null, { automatic: ['أوتوماتيك', 'Automatic'], manual: ['عادي', 'Manual'] }],
      ['condition', 'الحالة', 'Condition', CHOICE, null, null, { 'new': ['جديدة (زيرو)', 'New'], used: ['مستعملة', 'Used'] }],
      ['body_color', 'اللون', 'Color', CHOICE, null, null, COLORS],
      ['engine_cc', 'سعة المحرك', 'Engine size', NUM, 'سي سي', 'cc'],
      ['cylinders', 'عدد السلندرات', 'Cylinders', NUM],
      ['drive', 'نوع الدفع', 'Drive', CHOICE, null, null, { fwd: ['دفع أمامي', 'Front-wheel drive'], rwd: ['دفع خلفي', 'Rear-wheel drive'], awd: ['دفع رباعي', '4x4 / AWD'] }],
      ['customs_cleared', 'مجمركة', 'Customs cleared', YESNO],
      ['import_country', 'مستوردة من', 'Imported from', TEXT]
    ],
    real_estate: [
      ['area_m2', 'المساحة', 'Area', NUM, 'م²', 'm²'],
      ['rooms', 'عدد الغرف', 'Rooms', NUM], ['bathrooms', 'عدد الحمامات', 'Bathrooms', NUM], ['floor', 'الطابق', 'Floor', NUM],
      ['furnished', 'الفرش', 'Furnishing', CHOICE, null, null, { yes: ['مفروش', 'Furnished'], no: ['غير مفروش', 'Unfurnished'], partly: ['مفروش جزئياً', 'Partly furnished'], 'true': ['مفروش', 'Furnished'], 'false': ['غير مفروش', 'Unfurnished'] }],
      ['ownership', 'نوع الملكية', 'Title deed', CHOICE, null, null, { green_deed: ['طابو أخضر', 'Green deed (Tabu)'], court_ruling: ['حكم محكمة', 'Court ruling'], notary: ['وكالة كاتب بالعدل', 'Notary agency'], agricultural: ['طابو زراعي', 'Agricultural deed'], other: ['غير ذلك', 'Other'] }],
      ['facing', 'الاتجاه', 'Facing', CHOICE, null, null, { north: ['شمالي', 'North'], south: ['قبلي', 'South'], east: ['شرقي', 'East'], west: ['غربي', 'West'], north_east: ['شمالي شرقي', 'North-east'], north_west: ['شمالي غربي', 'North-west'], south_east: ['قبلي شرقي', 'South-east'], south_west: ['قبلي غربي', 'South-west'] }],
      ['building_age_years', 'عمر البناء', 'Building age', NUM, 'سنة', 'yrs'],
      ['listed_by', 'المعلن', 'Listed by', CHOICE, null, null, { owner: ['المالك', 'Owner'], broker: ['مكتب عقاري', 'Real estate office'] }],
      ['amenities', 'المزايا', 'Amenities', MULTI, null, null, { elevator: ['مصعد', 'Elevator'], parking: ['كراج', 'Parking'], balcony: ['بلكون', 'Balcony'], garden: ['حديقة', 'Garden'], solar_power: ['طاقة شمسية', 'Solar power'], central_heating: ['تدفئة مركزية', 'Central heating'], generator: ['مولدة', 'Generator'] }]
    ],
    equipment: [
      ['tonnage', 'الحمولة', 'Tonnage', NUM, 'طن', 't'], ['bucket_m3', 'سعة الكبشة', 'Bucket capacity', NUM, 'م³', 'm³'],
      ['reach_m', 'طول الذراع', 'Reach', NUM, 'م', 'm'], ['power_kva', 'الاستطاعة', 'Power', NUM, 'ك.ف.أ', 'kVA'],
      ['hours_used', 'ساعات العمل', 'Hours used', NUM, 'ساعة', 'h']
    ],
    marketplace: [
      ['condition', 'الحالة', 'Condition', CHOICE, null, null, { 'new': ['جديد', 'New'], like_new: ['شبه جديد', 'Like new'], used: ['مستعمل', 'Used'] }],
      ['brand', 'الماركة', 'Brand', TEXT], ['warranty', 'عليه كفالة', 'Under warranty', YESNO]
    ],
    services: [
      ['experience_years', 'سنوات الخبرة', 'Experience', NUM, 'سنة', 'yrs'],
      ['service_areas', 'مناطق العمل', 'Areas served', MULTI, null, null, 'gov'],
      ['team_size', 'عدد فريق العمل', 'Team size', NUM],
      ['emergency_service', 'خدمة طوارئ على مدار الساعة', '24/7 emergency service', YESNO],
      ['warranty_on_work', 'كفالة على الشغل', 'Warranty on the work', YESNO]
    ]
  };

  function storeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function storeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

  // Arabic first; ?lang=en or the language chosen on the website (963-lang) switches to English.
  var lang = params.get('lang') === 'en' || params.get('lang') === 'ar' ? params.get('lang')
    : (storeGet('963-lang') === 'en' ? 'en' : 'ar');
  var t = T[lang];

  var state = { x: null, owner: null, store: null, category: null, make: null, model: null, more: [], contentLang: null, page: 0 };
  var el = {};

  // ───────────────────────── Helpers ─────────────────────────

  function h(tag, attrs) {
    var n = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        var v = attrs[k];
        if (v == null || v === false) continue;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
        else n.setAttribute(k, v === true ? '' : v);
      }
    }
    for (var i = 2; i < arguments.length; i++) add(n, arguments[i]);
    return n;
  }
  function add(n, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(n, x); }); return; }
    n.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  }
  function fmt(s, k, v) { return s.replace('{' + k + '}', v); }
  // "963" in the brand font (Lexend Bold, as on the app icon); the rest stays text.
  function mark(s) {
    return String(s).split(/(963)/).map(function (p) { return p === '963' ? h('span', { class: 'st-963', text: '963' }) : p; });
  }

  // Constant SVG icons (no data inside).
  var ICONS = {
    verified: '<path d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"/>',
    place: '<path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/>',
    star: '<path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>',
    clock: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7V7z"/>',
    box: '<path d="M20 2H4c-1 0-2 .9-2 2v3.01c0 .72.43 1.34 1 1.69V20c0 1.1 1.1 2 2 2h14c.9 0 2-.9 2-2V8.7c.57-.35 1-.97 1-1.69V4c0-1.1-1-2-2-2zm-5 12H9v-2h6v2zm5-7H4V4l16-.02V7z"/>',
    share: '<path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11A2.99 2.99 0 0 0 21 5a3 3 0 1 0-5.91.7L8.04 9.81A2.99 2.99 0 0 0 3 12a3 3 0 0 0 5.04 2.19l7.12 4.16c-.05.21-.08.43-.08.65A2.92 2.92 0 1 0 18 16.08z"/>',
    phone: '<path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1C10.61 21 3 13.39 3 4c0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>',
    wa: '<path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.470-1.76-1.65-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.870.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.04 21.5h-.01a9.43 9.43 0 0 1-4.8-1.31l-.35-.21-3.57.94.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.01c0-5.2 4.24-9.44 9.45-9.44 2.52 0 4.9.99 6.68 2.77a9.38 9.38 0 0 1 2.76 6.68c0 5.21-4.24 9.44-9.45 9.44zm8.04-17.47A11.3 11.3 0 0 0 12.04.7C5.77.7.67 5.8.67 12.06c0 2 .52 3.96 1.52 5.68L.57 23.65l6.04-1.58a11.33 11.33 0 0 0 5.43 1.38h.01c6.26 0 11.36-5.1 11.36-11.36 0-3.04-1.18-5.89-3.33-8.04z"/>',
    map: '<path d="M20.5 3l-.16.03L15 5.1 9 3 3.36 4.9c-.21.07-.36.25-.36.48V20.5c0 .28.22.5.5.5l.16-.03L9 18.9l6 2.1 5.64-1.9c.21-.07.36-.25.36-.48V3.5c0-.28-.22-.5-.5-.5zM15 19l-6-2.11V5l6 2.11V19z"/>',
    store: '<path d="M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z"/>',
    person: '<path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>',
    chev: '<path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>',
    back: '<path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>',
    close: '<path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>',
    check: '<path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>',
    chat: '<path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>',
    open: '<path d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/>',
    play: '<path fill="#34A853" d="M3.6 2.3 13.4 12 3.6 21.7a1 1 0 0 1-.6-.9V3.2c0-.4.2-.7.6-.9z"/><path fill="#FBBC04" d="m16.8 8.6 3.6 2.1c.9.5.9 1.8 0 2.4l-3.6 2.1-3.4-3.2z"/><path fill="#4285F4" d="M3.6 21.7 13.4 12l3.4 3.2L5.2 22c-.6.3-1.2.2-1.6-.3z"/><path fill="#EA4335" d="M3.6 2.3c.4-.5 1-.6 1.6-.3l11.6 6.6-3.4 3.4z"/>',
    apple: '<path d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.320-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-2.99-.79-1.54.02-2.96.9-3.75 2.27-1.6 2.78-.41 6.89 1.15 9.14.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.24-.02 2.02-1.12 2.77-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.39-.92-2.41-3.66zM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.02.61-2.67 1.37-.58.67-1.1 1.76-.96 2.8 1.02.08 2.060-.52 2.69-1.28z"/>'
  };
  function icon(name, cls) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('class', 'ic' + (cls ? ' ' + cls : ''));
    s.innerHTML = ICONS[name]; // constant markup above
    return s;
  }

  // Only http(s) URLs from the database are used as links or images.
  function safeUrl(u) {
    if (typeof u !== 'string' || !u) return null;
    try {
      var x = new URL(u, location.href);
      return x.protocol === 'https:' || x.protocol === 'http:' ? x.href : null;
    } catch (e) { return null; }
  }
  function img(url, alt, cls, eager) {
    var src = safeUrl(url);
    var n = h('img', { class: cls, alt: alt || '', loading: eager ? 'eager' : 'lazy', decoding: 'async' });
    if (src) n.src = src; else n.classList.add('ph');
    n.addEventListener('error', function () { n.removeAttribute('src'); n.classList.add('ph'); });
    return n;
  }

  function pick(ar, en) {
    ar = (ar || '').trim(); en = (en || '').trim();
    return lang === 'ar' ? (ar || en) : (en || ar);
  }
  // Title / description in the language chosen with the Arabic / English switch, else the page language.
  function contentPick(ar, en) {
    var cl = state.contentLang || lang;
    ar = (ar || '').trim(); en = (en || '').trim();
    return cl === 'ar' ? (ar || en) : (en || ar);
  }
  function govLabel(g) { return (t.gov && t.gov[g]) || g || ''; }
  function number(n) { return new Intl.NumberFormat(t.num, { maximumFractionDigits: 2 }).format(n); }
  function isClosed(x) { return x.status === 'sold' || x.status === 'rented'; }
  function images(x) { return (Array.isArray(x.images) ? x.images : []).filter(function (u) { return safeUrl(u); }); }

  // "$9,200", "1,375,000 ل.س", "$30 / day" (the app's Formatters.price). Full numbers on the details page.
  function price(x, compact) {
    if (x.price == null) return '';
    var v = Number(x.price);
    var n = compact && v >= 1000000
      ? new Intl.NumberFormat(t.num, { notation: 'compact', maximumFractionDigits: 1 }).format(v)
      : new Intl.NumberFormat(t.num, { maximumFractionDigits: 0 }).format(v);
    var money = x.currency === 'SYP' ? n + ' ' + t.syp : '⁦$' + n + '⁩';
    var unit = x.price_unit && t.per[x.price_unit];
    return unit ? money + ' ' + unit : money;
  }
  function dateText(s) {
    var d = new Date(s);
    if (isNaN(d)) return '';
    return new Intl.DateTimeFormat(t.num, { year: 'numeric', month: 'long', day: 'numeric' }).format(d);
  }
  function timeAgo(s) {
    var d = Date.parse(s);
    if (!d || !window.Intl || !Intl.RelativeTimeFormat) return '';
    var sec = Math.round((d - Date.now()) / 1000);
    var rtf = new Intl.RelativeTimeFormat(t.num, { numeric: 'auto' });
    var steps = [[60, 'second'], [60, 'minute'], [24, 'hour'], [30, 'day'], [12, 'month'], [Infinity, 'year']];
    for (var i = 0; i < steps.length; i++) {
      if (Math.abs(sec) < steps[i][0]) return rtf.format(sec, steps[i][1]);
      sec = Math.round(sec / steps[i][0]);
    }
    return '';
  }
  function place(x) {
    var city = (x.city || '').trim();
    var gov = govLabel(x.governorate);
    return city && city !== x.governorate && city !== gov ? city + t.sep + gov : gov;
  }

  // ───────────────────────── Data ─────────────────────────

  function headers() { return { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY, Accept: 'application/json' }; }
  function api(path) {
    return fetch(SUPABASE_URL + '/rest/v1/' + path, { headers: headers() }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }
  function soft(p) { return p.catch(function () { return []; }); }
  // Counts a view / call / WhatsApp tap / share like the app (track_listing_event). Never breaks the page.
  function track(type) {
    if (!state.x) return;
    try {
      fetch(SUPABASE_URL + '/rest/v1/rpc/track_listing_event', {
        method: 'POST', keepalive: true,
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_listing_id: state.x.id, p_type: type })
      }).catch(function () {});
    } catch (e) { /* ignore */ }
  }

  var COLUMNS = 'id,owner_id,vertical,category,listing_type,languages,title_ar,title_en,description_ar,description_en,' +
    'price,currency,price_unit,negotiable,governorate,city,lat,lng,images,contact_phone,contact_whatsapp,with_operator,' +
    'delivery_available,make_model,year,attrs,status,is_featured,created_at,approved_at,views_count,expires_at';
  var TILE_COLUMNS = 'id,vertical,listing_type,title_ar,title_en,price,currency,price_unit,negotiable,governorate,city,images,year,status,is_featured';

  function load() {
    // RLS returns only live listings to the public key (approved and not expired, or recently sold / rented).
    return api('listings?select=' + COLUMNS + '&id=eq.' + ID + '&is_live=eq.true&limit=1').then(function (rows) {
      var x = rows && rows[0];
      if (!x) return false;
      state.x = x;
      var owner = encodeURIComponent(x.owner_id);
      var attrs = x.attrs && typeof x.attrs === 'object' ? x.attrs : {};
      var jobs = [
        soft(api('profiles?select=id,full_name,avatar_url,business_name,account_type,is_verified,rating_avg,rating_count&id=eq.' + owner)),
        soft(api('store_pages?select=slug,approved,store_live&id=eq.' + owner + '&limit=1')),
        soft(api('categories?select=name_ar,name_en&vertical=eq.' + encodeURIComponent(x.vertical) + '&slug=eq.' + encodeURIComponent(x.category))),
        soft(api('listings?select=' + TILE_COLUMNS + '&owner_id=eq.' + owner + '&id=neq.' + ID + '&is_live=eq.true&order=approved_at.desc.nullslast&limit=7')),
        x.vertical === 'cars' && typeof attrs.make === 'string' && attrs.make
          ? soft(api('car_makes?select=name_ar,name_en&slug=eq.' + encodeURIComponent(attrs.make))) : Promise.resolve([]),
        x.vertical === 'cars' && typeof attrs.make === 'string' && typeof attrs.model === 'string' && attrs.model
          ? soft(api('car_models?select=name_ar,name_en&make_slug=eq.' + encodeURIComponent(attrs.make) + '&slug=eq.' + encodeURIComponent(attrs.model))) : Promise.resolve([])
      ];
      return Promise.all(jobs).then(function (r) {
        state.owner = r[0][0] || null;
        var s = r[1][0];
        state.store = s && s.store_live === true && s.approved ? s : null;
        state.category = r[2][0] || null;
        state.more = r[3] || [];
        state.make = r[4][0] || null;
        state.model = r[5][0] || null;
        return true;
      });
    });
  }

  // ───────────────────────── Pieces ─────────────────────────

  function pill(text, iconName, cls) {
    return h('span', { class: 'ls-pill' + (cls ? ' ' + cls : '') }, iconName ? icon(iconName) : null, h('bdi', { text: text }));
  }

  function fieldValue(f, v) {
    var kind = f[3];
    if (v == null || v === '') return null;
    if (kind === YESNO) return typeof v === 'boolean' ? (v ? t.yes : t.no) : null;
    if (kind === NUM) {
      if (typeof v !== 'number' || !isFinite(v)) return null;
      var u = lang === 'ar' ? f[4] : f[5];
      return number(v) + (u ? ' ' + u : '');
    }
    if (kind === TEXT) return typeof v === 'string' && v.trim() ? v.trim() : null;
    if (kind === CAT) {
      var c = f[0] === 'make' ? state.make : state.model;
      if (c) return pick(c.name_ar, c.name_en);
      return typeof v === 'string' && v !== 'other' ? v.replace(/_/g, ' ').replace(/\b\w/g, function (s) { return s.toUpperCase(); }) : null;
    }
    if (kind === CHOICE) {
      var o = f[6][String(v)];
      return o ? o[lang === 'ar' ? 0 : 1] : (typeof v === 'string' ? v : null);
    }
    if (kind === MULTI) {
      if (!Array.isArray(v) || !v.length) return null;
      return v.map(function (s) {
        if (f[6] === 'gov') return govLabel(s);
        var o = f[6][s];
        return o ? o[lang === 'ar' ? 0 : 1] : String(s);
      });
    }
    return null;
  }

  function row(label, value, iconName) {
    return h('div', { class: 'ls-row' },
      iconName ? icon(iconName, 'prim') : null,
      h('span', { class: 'ls-row-label', text: label }),
      h('bdi', { class: 'ls-row-value', text: value })
    );
  }

  function detailsCard(x) {
    var attrs = x.attrs && typeof x.attrs === 'object' ? x.attrs : {};
    var rows = [];
    (FIELDS[x.vertical] || []).forEach(function (f) {
      var v = fieldValue(f, attrs[f[0]]);
      if (v == null) return;
      var label = lang === 'ar' ? f[1] : f[2];
      if (Array.isArray(v)) {
        rows.push(h('div', { class: 'ls-row ls-row-multi' },
          h('span', { class: 'ls-row-label', text: label }),
          h('div', { class: 'ls-tags' }, v.map(function (s) { return h('span', { class: 'ls-tag' }, icon('check'), h('bdi', { text: s })); }))
        ));
      } else {
        rows.push(row(label, v));
      }
    });
    if (!rows.length) return null;
    return h('section', { class: 'ls-block' }, h('h2', { class: 'ls-h', text: t.details }), h('div', { class: 'st-card ls-rows' }, rows));
  }

  function infoCard(x) {
    var rows = [];
    var cat = state.category ? pick(state.category.name_ar, state.category.name_en) : (x.category || '').replace(/_/g, ' ');
    rows.push(row(t.section, t.sections[x.vertical] || x.vertical));
    if (cat) rows.push(row(t.category, cat));
    rows.push(row(t.listingType, t[x.listing_type] || x.listing_type));
    if ((x.make_model || '').trim()) rows.push(row(t.makeModel, x.make_model.trim()));
    if (x.year) rows.push(row(t.year, String(x.year)));
    if (x.price_unit && x.price_unit !== 'total' && t.units[x.price_unit]) rows.push(row(t.priceUnit, t.units[x.price_unit]));
    if (x.vertical === 'equipment') rows.push(row(t.withOperator, x.with_operator ? t.yes : t.no));
    if (x.vertical === 'equipment' || x.vertical === 'marketplace') rows.push(row(x.vertical === 'equipment' ? t.delivery : t.deliveryGoods, x.delivery_available ? t.yes : t.no));
    rows.push(row(t.governorate, govLabel(x.governorate)));
    var city = (x.city || '').trim();
    if (city && city !== x.governorate && city !== govLabel(x.governorate)) rows.push(row(t.city, city));
    var listed = dateText(x.approved_at || x.created_at);
    if (listed) rows.push(row(t.listedDate, listed));
    if (x.views_count != null) rows.push(row(t.views, number(+x.views_count || 0)));
    return h('section', { class: 'ls-block' }, h('h2', { class: 'ls-h', text: t.info }), h('div', { class: 'st-card ls-rows' }, rows));
  }

  function mapLink(x) {
    var lat = Number(x.lat), lng = Number(x.lng);
    if (x.lat == null || x.lng == null || !isFinite(lat) || !isFinite(lng)) return null;
    return h('a', {
      class: 'st-map ls-map', target: '_blank', rel: 'noopener',
      href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(lat + ',' + lng)
    }, h('span', { class: 'st-map-art', 'aria-hidden': 'true' }, h('span', { class: 'st-map-pin' }, icon('place'))), h('span', { class: 'st-map-label' }, icon('map'), t.map));
  }

  function sellerCard() {
    var o = state.owner, s = state.store;
    if (!o && !s) return null;
    // A store shows its approved name and logo, as on its store page; otherwise the public profile.
    var a = s && s.approved && typeof s.approved === 'object' ? s.approved : null;
    var name = (a && pick(a.name_ar, a.name_en)) || (o ? ((o.business_name || '').trim() || (o.full_name || '').trim()) : '');
    var pic = a ? a.logo_url : (o && o.avatar_url);
    var count = o ? +o.rating_count || 0 : 0;
    var avatar = h('div', { class: 'ls-avatar' }, safeUrl(pic) ? img(pic, '') : icon(s ? 'store' : 'person'));
    var body = h('div', { class: 'ls-seller-text' },
      h('span', { class: 'ls-seller-label', text: s ? t.fromStore : t.seller }),
      h('strong', null, h('bdi', { text: name || '963' }), o && o.is_verified ? h('span', { class: 'ls-verified', title: t.verified }, icon('verified')) : null),
      count ? h('span', { class: 'ls-seller-rating' }, icon('star'), (+o.rating_avg).toFixed(1) + ' · ' + t.reviews(count)) : null
    );
    if (s) {
      return h('a', { class: 'st-card ls-seller is-link', href: '/s/' + encodeURIComponent(s.slug) + (lang === 'en' ? '?lang=en' : '') },
        avatar, body, h('span', { class: 'ls-seller-go' }, t.visitStore, icon('chev', 'flip')));
    }
    return h('div', { class: 'st-card ls-seller' }, avatar, body);
  }

  function tile(x) {
    var title = pick(x.title_ar, x.title_en);
    var pics = images(x);
    var p = place(x);
    return h('a', { class: 'st-tile' + (isClosed(x) ? ' closed' : ''), href: '/listing/' + encodeURIComponent(x.id) + (lang === 'en' ? '?lang=en' : '') },
      h('div', { class: 'st-tile-text' },
        h('bdi', { class: 'st-tile-title', text: title }),
        p ? h('div', { class: 'st-tile-place' }, icon('place'), h('bdi', { text: p })) : null,
        isClosed(x) ? h('span', { class: 'st-badge', text: x.status === 'rented' ? t.rented : t.sold }) : h('span', { class: 'st-price', text: price(x, true) })
      ),
      h('div', { class: 'st-tile-img' }, img(pics[0], title), x.is_featured ? h('span', { class: 'st-prem', title: t.featured }, icon('star')) : null)
    );
  }

  function moreSection() {
    if (!state.more.length) return null;
    var list = state.more.slice(0, 6);
    return h('section', { class: 'ls-block' },
      h('h2', { class: 'ls-h' }, h('bdi', { text: state.store ? t.moreStore : t.moreFrom }),
        state.store ? h('a', { class: 'ls-h-link', href: '/s/' + encodeURIComponent(state.store.slug) + (lang === 'en' ? '?lang=en' : '') }, t.visitStore, icon('chev', 'flip')) : null),
      h('div', { class: 'st-card' }, list.map(tile))
    );
  }

  // ── Photos: swipeable strip with a counter, dots and arrows; tap opens a full-screen viewer. ──
  function gallery(x) {
    var pics = images(x);
    var title = pick(x.title_ar, x.title_en);
    state.page = 0; // a re-render (language switch) starts at the first photo
    var strip = h('div', { class: 'ls-strip', tabindex: '0', 'aria-label': title });
    if (!pics.length) strip.appendChild(h('div', { class: 'ls-slide ls-empty' }, icon('box')));
    pics.forEach(function (u, i) {
      // The whole photo over a blurred copy of itself (no cropping, like the app).
      var slide = h('button', { type: 'button', class: 'ls-slide', 'aria-label': fmt(fmt(t.photo, 'i', i + 1), 'n', pics.length), onclick: function () { viewer(pics, i); } },
        h('span', { class: 'ls-slide-bg', style: 'background-image:url("' + safeUrl(u).replace(/"/g, '%22') + '")' }),
        img(u, i ? '' : title, 'ls-slide-img', i === 0));
      strip.appendChild(slide);
    });
    var counter = pics.length > 1 ? h('span', { class: 'ls-counter', 'aria-hidden': 'true', text: '1/' + pics.length }) : null;
    var dots = pics.length > 1 ? h('div', { class: 'ls-dots', 'aria-hidden': 'true' }, pics.map(function (_, i) { return h('i', { class: i ? '' : 'on' }); })) : null;
    function go(d) {
      var w = strip.clientWidth;
      var dir = getComputedStyle(strip).direction === 'rtl' ? -1 : 1;
      strip.scrollBy({ left: d * w * dir, behavior: 'smooth' });
    }
    // Thumbnails under the photo (shown in the sheet, like the app's _Thumbnails): tap to jump, the current one is outlined.
    el.thumbs = pics.length > 1 ? h('div', { class: 'ls-thumbs' }, pics.map(function (u, i) {
      return h('button', { type: 'button', class: 'ls-thumb' + (i ? '' : ' on'), 'aria-label': fmt(fmt(t.photo, 'i', i + 1), 'n', pics.length),
        'aria-current': i ? null : 'true', onclick: function () { goTo(i); } }, img(u, ''));
    })) : null;
    function goTo(i) {
      var dir = getComputedStyle(strip).direction === 'rtl' ? -1 : 1;
      strip.scrollTo({ left: i * strip.clientWidth * dir, behavior: 'smooth' });
    }
    var arrows = pics.length > 1 ? [
      h('button', { type: 'button', class: 'ls-arrow prev', 'aria-label': t.prev, onclick: function () { go(-1); } }, icon('chev')),
      h('button', { type: 'button', class: 'ls-arrow next', 'aria-label': t.next, onclick: function () { go(1); } }, icon('chev', 'flip'))
    ] : null;
    strip.addEventListener('scroll', function () {
      var i = Math.round(Math.abs(strip.scrollLeft) / Math.max(1, strip.clientWidth));
      if (i === state.page) return;
      state.page = i;
      if (counter) counter.textContent = (i + 1) + '/' + pics.length;
      if (dots) Array.prototype.forEach.call(dots.children, function (d, k) { d.className = k === i ? 'on' : ''; });
      if (el.thumbs) {
        Array.prototype.forEach.call(el.thumbs.children, function (b, k) {
          b.classList.toggle('on', k === i);
          if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
        });
        // Keep the current thumbnail in view inside its row (never scrolls the page).
        var b = el.thumbs.children[i], row = el.thumbs;
        if (b && row.scrollWidth > row.clientWidth) {
          row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
        }
      }
    }, { passive: true });
    strip.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); go((e.key === 'ArrowRight') === (t.dir === 'ltr') ? 1 : -1); }
    });
    return h('div', { class: 'ls-gallery' + (isClosed(x) ? ' closed' : '') }, strip,
      isClosed(x) ? h('span', { class: 'ls-closed-badge', text: x.status === 'rented' ? t.rented : t.sold }) : null,
      arrows, counter, dots);
  }

  function viewer(pics, start) {
    var strip = h('div', { class: 'ls-view-strip' }, pics.map(function (u) { return h('div', { class: 'ls-view-slide' }, img(u, '', null, true)); }));
    var d = h('dialog', { class: 'ls-viewer', 'aria-label': pick(state.x.title_ar, state.x.title_en) },
      h('button', { type: 'button', class: 'st-round ls-view-close', 'aria-label': t.close, onclick: function () { d.close(); } }, icon('close')),
      strip);
    d.addEventListener('close', function () { d.remove(); });
    document.body.appendChild(d);
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    requestAnimationFrame(function () {
      var dir = getComputedStyle(strip).direction === 'rtl' ? -1 : 1;
      strip.scrollLeft = start * strip.clientWidth * dir;
    });
  }

  function toast(msg) {
    var n = h('div', { class: 'st-toast', role: 'status', text: msg });
    document.body.appendChild(n);
    setTimeout(function () { n.classList.add('out'); }, 1800);
    setTimeout(function () { n.remove(); }, 2300);
  }

  function share() {
    var x = state.x;
    var url = location.origin + '/listing/' + x.id;
    var title = pick(x.title_ar, x.title_en);
    track('share');
    if (navigator.share) {
      navigator.share({ title: title, text: title + ' · ' + price(x) + ' · 963', url: url }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(function () { toast(t.copied); }, function () {});
    }
  }

  function intlPhone(p) {
    var d = String(p || '').replace(/[^0-9]/g, '');
    return d.charAt(0) === '0' ? '963' + d.slice(1) : d;
  }

  function androidIntent(fallback) {
    return 'intent://' + location.host + '/listing/' + ID + '#Intent;scheme=https;package=' + PKG +
      ';S.browser_fallback_url=' + encodeURIComponent(fallback) + ';end';
  }
  function playUrl() { return PLAY + '&referrer=' + encodeURIComponent('listing=' + ID); }

  function storeButtons(withOpen) {
    return h('div', { class: 'st-get-btns' },
      withOpen && isAndroid ? h('a', { class: 'st-btn st-btn-gold', href: androidIntent(playUrl()) }, icon('open'), t.openApp) : null,
      h('a', { class: 'st-btn st-btn-store', href: playUrl() }, icon('play', 'raw'), h('span', null, h('small', { text: lang === 'ar' ? 'حمّله من' : 'Get it on' }), 'Google Play')),
      h('a', { class: 'st-btn st-btn-store', href: APP_STORE }, icon('apple'), h('span', null, h('small', { text: lang === 'ar' ? 'حمّله من' : 'Download on the' }), 'App Store'))
    );
  }

  function getTheApp() {
    return h('footer', { class: 'st-get' },
      h('div', { class: 'pattern', 'aria-hidden': 'true' }),
      h('img', { class: 'st-get-logo', src: '/assets/logo.png', alt: '963', width: 64, height: 64 }),
      h('h2', null, mark(t.getTitle)),
      h('p', { text: t.getBody }),
      storeButtons(true),
      h('div', { class: 'st-get-links' },
        h('a', { href: '/get?stay', text: t.getLink }), ' · ',
        h('a', { href: lang === 'ar' ? '/ar/' : '/' }, mark(t.aboutSite))
      )
    );
  }

  function langButton() {
    return h('button', { class: 'st-round st-lang', type: 'button', lang: t.otherLang, onclick: function () {
      var y = window.scrollY;
      lang = t.otherLang; t = T[lang]; storeSet('963-lang', lang); render();
      window.scrollTo(0, y);
    } }, t.other === 'English' ? 'EN' : 'ع');
  }

  // Back to the page this was opened from on this site (a store page), else the store or the home page.
  function backButton() {
    var ref = '';
    try { ref = document.referrer && new URL(document.referrer).origin === location.origin ? document.referrer : ''; } catch (e) { /* ignore */ }
    var href = state.store ? '/s/' + encodeURIComponent(state.store.slug) : (lang === 'ar' ? '/ar/' : '/');
    return h('a', { class: 'st-round', href: href, 'aria-label': t.back, title: t.back, onclick: function (e) {
      if (ref && history.length > 1) { e.preventDefault(); history.back(); }
    } }, icon('back', 'flip-rtl'));
  }

  // ───────────────────────── Page ─────────────────────────

  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = t.dir;
  }

  function render() {
    applyLang();
    var root = document.getElementById('st-root');
    if (root) root.remove();
    root = h('div', { id: 'st-root', class: 'st ls' });
    document.body.appendChild(root);
    el = { root: root };
    if (!state.x) return renderMissing(root);

    var x = state.x;
    var langs = Array.isArray(x.languages) ? x.languages : ['ar'];
    var both = langs.indexOf('ar') >= 0 && langs.indexOf('en') >= 0;
    var title = contentPick(x.title_ar, x.title_en);
    var description = contentPick(x.description_ar, x.description_en);
    document.title = pick(x.title_ar, x.title_en) + ' · 963';
    var pics = images(x);

    el.bar = h('header', { class: 'st-bar' },
      backButton(),
      h('div', { class: 'st-bar-title' }, h('bdi', { text: pick(x.title_ar, x.title_en) })),
      h('div', { class: 'st-bar-actions' },
        langButton(),
        h('button', { class: 'st-round', type: 'button', 'aria-label': t.share, title: t.share, onclick: share }, icon('share'))
      )
    );

    var pills = h('div', { class: 'ls-pills' },
      x.is_featured ? pill(t.featured, 'star', 'gold') : null,
      pill(t[x.listing_type] || x.listing_type, null, 'type'),
      state.category ? pill(pick(state.category.name_ar, state.category.name_en)) : null,
      x.with_operator && x.vertical === 'equipment' ? pill(t.withOperator) : null,
      x.delivery_available && (x.vertical === 'equipment' || x.vertical === 'marketplace') ? pill(x.vertical === 'equipment' ? t.delivery : t.deliveryGoods) : null,
      x.negotiable && !isClosed(x) ? pill(t.negotiable, null, 'soft') : null
    );

    var langSwitch = null;
    if (both) {
      var cl = state.contentLang || lang;
      langSwitch = h('div', { class: 'ls-seg', role: 'group' }, [['ar', 'العربية'], ['en', 'English']].map(function (o) {
        return h('button', { type: 'button', class: cl === o[0] ? 'on' : '', 'aria-pressed': cl === o[0] ? 'true' : 'false', lang: o[0], onclick: function () {
          state.contentLang = o[0]; var y = window.scrollY; render(); window.scrollTo(0, y);
        } }, o[1]);
      }));
    } else if (langs.indexOf(lang) < 0) {
      langSwitch = h('p', { class: 'ls-note', text: fmt(t.onlyIn, 'lang', langs[0] === 'en' ? t.langEn : t.langAr) });
    }

    var when = timeAgo(x.approved_at || x.created_at);
    var galleryNode = gallery(x); // also makes el.thumbs
    var head = h('section', { class: 'ls-head' },
      el.thumbs,
      isClosed(x) ? h('div', { class: 'ls-closed' }, icon('clock'), x.status === 'rented' ? t.rentedNotice : t.soldNotice) : null,
      pills,
      h('div', { class: 'ls-price' + (isClosed(x) ? ' closed' : ''), text: price(x) }),
      h('h1', { class: 'ls-title' }, h('bdi', { text: title })),
      h('div', { class: 'ls-meta' },
        h('span', { class: 'ls-place' }, icon('place'), h('bdi', { text: place(x) })),
        when ? h('span', { class: 'ls-when', text: when }) : null
      ),
      langSwitch
    );

    var desc = h('section', { class: 'ls-block' },
      h('h2', { class: 'ls-h', text: t.description }),
      h('div', { class: 'st-card ls-desc' }, h('p', { dir: 'auto', text: description || '—' }))
    );

    var main = h('main', { class: 'ls-sheet' },
      head,
      desc,
      detailsCard(x),
      infoCard(x),
      mapLink(x) ? h('section', { class: 'ls-block' }, mapLink(x)) : null,
      h('section', { class: 'ls-block' }, sellerCard()),
      moreSection(),
      getTheApp()
    );

    // Contact bar: only on listings buyers can act on (as the app).
    var contact = null;
    if (x.status === 'approved') {
      var phone = x.contact_phone, wa = x.contact_whatsapp || x.contact_phone;
      var waText = fmt(t.waText, 'title', pick(x.title_ar, x.title_en));
      contact = h('div', { class: 'st-contact' }, h('div', { class: 'st-contact-in' },
        phone ? h('a', { class: 'st-btn st-btn-line', href: 'tel:' + String(phone).replace(/[^0-9+]/g, ''), onclick: function () { track('call'); } }, icon('phone'), t.call) : null,
        wa ? h('a', {
          class: 'st-btn st-btn-wa', target: '_blank', rel: 'noopener',
          href: 'https://wa.me/' + intlPhone(wa) + '?text=' + encodeURIComponent(waText),
          onclick: function () { track('whatsapp'); }
        }, icon('wa'), t.whatsapp) : null,
        !phone && !wa ? h('span', { class: 'ls-nophone', text: t.noPhone }) : null
      ));
      root.classList.add('has-contact');
    }

    add(root, [el.bar, galleryNode, main, contact]);
    root.classList.toggle('no-photos', !pics.length);
    onScroll();
  }

  function renderMissing(root, isError) {
    document.title = (isError ? '963' : t.notFound + ' · 963');
    root.classList.add('st-missing');
    add(root, h('div', { class: 'st-missing-box' },
      h('div', { class: 'pattern', 'aria-hidden': 'true' }),
      h('div', { class: 'st-missing-top' }, langButton()),
      h('img', { class: 'st-missing-logo', src: '/assets/logo.png', alt: '963', width: 104, height: 104 }),
      h('h1', { text: isError ? t.error : t.notFound }),
      h('p', { text: isError ? '' : t.notFoundBody }),
      isError ? h('button', { class: 'st-btn st-btn-gold', type: 'button', onclick: function () { location.reload(); } }, t.retry) : null,
      storeButtons(false),
      h('div', { class: 'st-get-links' },
        h('a', { href: '/get?stay', text: t.getLink }), ' · ',
        h('a', { href: lang === 'ar' ? '/ar/' : '/' }, mark(t.aboutSite))
      )
    ));
  }

  // The bar turns solid once the photos are scrolled past.
  var ticking = false;
  function onScroll() {
    if (!el.bar) return;
    var g = el.root.querySelector('.ls-gallery');
    var limit = g ? g.offsetHeight - el.bar.offsetHeight - 10 : 0;
    el.root.classList.toggle('solid', window.scrollY > limit);
  }
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; onScroll(); });
  }, { passive: true });

  // ───────────────────────── Android: open in the app ─────────────────────────

  // With the app installed, App Links open it before this page loads. When a shared link was opened inside another
  // app's browser (WhatsApp, Facebook), try the app once; if it isn't installed the browser comes back here
  // (?web=1) and shows the listing, never Google Play. Not when coming from this site (a store page): people
  // browsing the web stay on the web.
  function fromThisSite() {
    try { return !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) { return false; }
  }
  function tryApp() {
    if (!isAndroid || params.has('web') || fromThisSite()) return false;
    var back = new URL(location.href);
    back.searchParams.set('web', '1');
    try { location.replace(androidIntent(back.href)); } catch (e) { return false; }
    return true;
  }
  if (params.has('web')) {
    var clean = new URL(location.href);
    clean.searchParams.delete('web');
    try { history.replaceState(null, '', clean.pathname + clean.search + clean.hash); } catch (e) { /* ignore */ }
  }

  // ───────────────────────── Start ─────────────────────────

  function start() {
    applyLang();
    var loading = h('div', { id: 'st-root', class: 'st st-loading', 'aria-busy': 'true' },
      h('div', { class: 'st-spinner', role: 'status', 'aria-label': t.loading }));
    document.body.appendChild(loading);

    load().then(function (ok) {
      render();
      if (!ok) return;
      var triedApp = tryApp();
      // Count the view unless the app is about to open (it counts its own).
      setTimeout(function () {
        if (document.visibilityState === 'hidden') return;
        track('view');
      }, triedApp ? 1500 : 0);
    }).catch(function () {
      var root = document.getElementById('st-root');
      if (root) root.remove();
      root = h('div', { id: 'st-root', class: 'st' });
      document.body.appendChild(root);
      state.x = null;
      renderMissing(root, true);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
