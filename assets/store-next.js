// Store pages: https://963-app.com/s/<slug>
// /s/<slug> has no file, so GitHub Pages serves /404.html, which loads this script and assets/store.css
// (the "is-store" branch in its <head>). The page mirrors the app's store page
// (lib/features/stores/widgets/store_view.dart in the 963 app repo) for people without the app:
// cover, logo, name, Verified and governorate, small cards, search, sort, category chips, Featured,
// listing groups, store info, contact buttons and "Get the 963 app".
// Data: the 963 Supabase REST API with the public key (the same values as assets/forms.js), read only.
// Every text from the database goes in with textContent / attributes, never innerHTML.
(function () {
  'use strict';

  var SUPABASE_URL = 'https://dphxtxoqbdkdffvwylhi.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_jrvguGprMOfc_y-PUZTp3g_q28TwIH6'; // same public key as assets/forms.js
  var PKG = 'com.l7techs.app963';
  var PLAY = 'https://play.google.com/store/apps/details?id=' + PKG;
  var APP_STORE = 'https://apps.apple.com/app/id6833439652';
  var TZ = 'Asia/Damascus';

  var params = new URLSearchParams(location.search);
  var LOCAL_HOST = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  // Local testing only: ?api=local on localhost reads the local backend URL and key from localStorage
  // (store_api_url, store_api_key). Ignored anywhere else.
  if (LOCAL_HOST && params.get('api') === 'local') {
    try {
      SUPABASE_URL = localStorage.getItem('store_api_url') || 'http://127.0.0.1:55421';
      SUPABASE_ANON_KEY = localStorage.getItem('store_api_key') || SUPABASE_ANON_KEY;
    } catch (e) { /* storage blocked */ }
  }

  var m = location.pathname.match(/^\/s\/([a-z0-9-]+)\/?$/i);
  if (!m) return;
  var SLUG = m[1].toLowerCase();
  var FROM_QR = params.get('src') === 'qr';

  var ua = navigator.userAgent || '';
  var isAndroid = /Android/i.test(ua);
  var isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  // ───────────────────────── Strings ─────────────────────────

  var T = {
    ar: {
      dir: 'rtl', other: 'English', otherLang: 'en',
      verified: 'موثّق', ratingNew: 'متجر جديد', openNow: 'مفتوح الآن', closedNow: 'مغلق الآن',
      closesAt: 'يغلق {t}', seeHours: 'أوقات الدوام', listings: 'الإعلانات', about: 'نبذة', readMore: 'اقرأ المزيد',
      search: 'ابحث في هذا المتجر', sortTitle: 'ترتيب حسب', sortRecommended: 'المقترح', sortNewest: 'الأحدث',
      sortLow: 'السعر: من الأقل', sortHigh: 'السعر: من الأعلى', noResults: 'لا نتائج مطابقة',
      empty: 'لا توجد إعلانات في هذا المتجر بعد', featured: 'المميز', more: 'المزيد', info: 'معلومات المتجر',
      hours: 'أوقات الدوام', closedDay: 'مغلق', map: 'افتح الموقع في خرائط Google', instagram: 'إنستغرام',
      facebook: 'فيسبوك', call: 'اتصال', whatsapp: 'واتساب', share: 'مشاركة', copied: 'تم نسخ الرابط',
      openApp: 'افتح في التطبيق', getTitle: 'حمّل تطبيق 963', getBody: 'تابع هذا المتجر وتواصل مع آلاف البائعين في سوريا. مجاناً.',
      getLink: 'كل طرق التحميل', aboutSite: 'عن 963', notFound: 'هذا المتجر غير متاح',
      notFoundBody: 'ربما تغيّر الرابط أو أن المتجر غير ظاهر حالياً. تصفّح آلاف الإعلانات في تطبيق 963.',
      error: 'تعذّر تحميل المتجر. تحقق من اتصالك وحاول مرة أخرى.', retry: 'إعادة المحاولة', loading: 'جارٍ التحميل…',
      sold: 'مُباع', rented: 'مؤجَّر', forRent: 'للإيجار', forSale: 'للبيع', negotiable: 'قابل للتفاوض', syp: 'ل.س',
      per: { hour: '/ ساعة', day: '/ يوم', week: '/ أسبوع', month: '/ شهر', year: '/ سنة', job: '/ العمل' },
      greeting: 'مرحبًا، شاهدت متجرك {name} على 963', shareText: '{name} على 963',
      days: { sat: 'السبت', sun: 'الأحد', mon: 'الاثنين', tue: 'الثلاثاء', wed: 'الأربعاء', thu: 'الخميس', fri: 'الجمعة' },
      gov: { 'Damascus': 'دمشق', 'Rif Dimashq': 'ريف دمشق', 'Aleppo': 'حلب', 'Homs': 'حمص', 'Hama': 'حماة', 'Latakia': 'اللاذقية',
        'Tartus': 'طرطوس', 'Idlib': 'إدلب', 'Daraa': 'درعا', 'As-Suwayda': 'السويداء', 'Quneitra': 'القنيطرة',
        'Deir ez-Zor': 'دير الزور', 'Raqqa': 'الرقة', 'Al-Hasakah': 'الحسكة' },
      reviews: function (n) { return n === 1 ? 'تقييم واحد' : n === 2 ? 'تقييمان' : n % 100 >= 3 && n % 100 <= 10 ? n + ' تقييمات' : n % 100 >= 11 ? n + ' تقييمًا' : n + ' تقييم'; },
      results: function (n) { return n === 1 ? 'نتيجة واحدة' : n === 2 ? 'نتيجتان' : n % 100 >= 3 && n % 100 <= 10 ? n + ' نتائج' : n + ' نتيجة'; },
      sep: '، ', num: 'ar-u-nu-latn'
    },
    en: {
      dir: 'ltr', other: 'العربية', otherLang: 'ar',
      verified: 'Verified', ratingNew: 'New store', openNow: 'Open now', closedNow: 'Closed now',
      closesAt: 'Closes {t}', seeHours: 'See hours', listings: 'Listings', about: 'About', readMore: 'Read more',
      search: 'Search this store', sortTitle: 'Sort by', sortRecommended: 'Recommended', sortNewest: 'Newest',
      sortLow: 'Price: low to high', sortHigh: 'Price: high to low', noResults: 'Nothing matches your search',
      empty: 'This store has no listings yet', featured: 'Featured', more: 'More', info: 'Store info',
      hours: 'Opening hours', closedDay: 'Closed', map: 'Open in Google Maps', instagram: 'Instagram',
      facebook: 'Facebook', call: 'Call', whatsapp: 'WhatsApp', share: 'Share', copied: 'Link copied',
      openApp: 'Open in the app', getTitle: 'Get the 963 app', getBody: 'Follow this store and reach thousands of sellers across Syria. Free.',
      getLink: 'All download options', aboutSite: 'About 963', notFound: 'This store isn’t available',
      notFoundBody: 'The link may have changed, or the store isn’t showing right now. Browse thousands of listings in the 963 app.',
      error: 'Couldn’t load the store. Check your connection and try again.', retry: 'Try again', loading: 'Loading…',
      sold: 'Sold', rented: 'Rented out', forRent: 'For rent', forSale: 'For sale', negotiable: 'Negotiable', syp: 'SYP',
      per: { hour: '/ hour', day: '/ day', week: '/ week', month: '/ month', year: '/ year', job: '/ job' },
      greeting: 'Hello, I saw your store {name} on 963', shareText: '{name} on 963',
      days: { sat: 'Saturday', sun: 'Sunday', mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday' },
      gov: {},
      reviews: function (n) { return n === 1 ? '1 review' : n + ' reviews'; },
      results: function (n) { return n === 1 ? '1 result' : n + ' results'; },
      sep: ', ', num: 'en-US'
    }
  };
  var DAYS = ['sat', 'sun', 'mon', 'tue', 'wed', 'thu', 'fri'];

  function storeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function storeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

  // Arabic first; ?lang=en or the language chosen on the website (963-lang) switches to English.
  var lang = params.get('lang') === 'en' || params.get('lang') === 'ar' ? params.get('lang')
    : (storeGet('963-lang') === 'en' ? 'en' : 'ar');
  var t = T[lang];

  // ───────────────────────── State ─────────────────────────

  var state = {
    store: null, rating: null, cats: [], items: [], appCats: {},
    query: '', sort: 'recommended', groups: [], active: null
  };
  var el = {}; // live nodes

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
    info: '<path d="M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>',
    search: '<path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>',
    close: '<path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>',
    sort: '<path d="M16 17.01V10h-2v7.01h-3L15 21l4-3.99h-3zM9 3L5 6.99h3V14h2V6.99h3L9 3z"/>',
    pin: '<path d="M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z"/>',
    share: '<path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11A2.99 2.99 0 0 0 21 5a3 3 0 1 0-5.91.7L8.04 9.81A2.99 2.99 0 0 0 3 12a3 3 0 0 0 5.04 2.19l7.12 4.16c-.05.21-.08.43-.08.65A2.92 2.92 0 1 0 18 16.08z"/>',
    phone: '<path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1C10.61 21 3 13.39 3 4c0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>',
    wa: '<path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.04 21.5h-.01a9.43 9.43 0 0 1-4.8-1.31l-.35-.21-3.57.94.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.01c0-5.2 4.24-9.44 9.45-9.44 2.52 0 4.9.99 6.68 2.77a9.38 9.38 0 0 1 2.76 6.68c0 5.21-4.24 9.44-9.45 9.44zm8.04-17.47A11.3 11.3 0 0 0 12.04.7C5.77.7.67 5.8.67 12.06c0 2 .52 3.96 1.52 5.68L.57 23.65l6.04-1.58a11.33 11.33 0 0 0 5.43 1.38h.01c6.26 0 11.36-5.1 11.36-11.36 0-3.04-1.18-5.89-3.33-8.04z"/>',
    map: '<path d="M20.5 3l-.16.03L15 5.1 9 3 3.36 4.9c-.21.07-.36.25-.36.48V20.5c0 .28.22.5.5.5l.16-.03L9 18.9l6 2.1 5.64-1.9c.21-.07.36-.25.36-.48V3.5c0-.28-.22-.5-.5-.5zM15 19l-6-2.11V5l6 2.11V19z"/>',
    ig: '<path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.72 3.72 0 0 1-1.38-.9 3.72 3.72 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16zM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.3-1.46.72-2.12 1.38A5.88 5.88 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.38 2.12a5.88 5.88 0 0 0 2.13 1.39c.76.29 1.64.5 2.91.55C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.88 5.88 0 0 0 2.12-1.38 5.88 5.88 0 0 0 1.39-2.13c.29-.76.5-1.64.55-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.88 5.88 0 0 0-1.38-2.12A5.88 5.88 0 0 0 19.86.63C19.1.33 18.22.13 16.95.07 15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.41-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z"/>',
    fb: '<path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07z"/>',
    store: '<path d="M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z"/>',
    chev: '<path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>',
    open: '<path d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/>',
    play: '<path fill="#34A853" d="M3.6 2.3 13.4 12 3.6 21.7a1 1 0 0 1-.6-.9V3.2c0-.4.2-.7.6-.9z"/><path fill="#FBBC04" d="m16.8 8.6 3.6 2.1c.9.5.9 1.8 0 2.4l-3.6 2.1-3.4-3.2z"/><path fill="#4285F4" d="M3.6 21.7 13.4 12l3.4 3.2L5.2 22c-.6.3-1.2.2-1.6-.3z"/><path fill="#EA4335" d="M3.6 2.3c.4-.5 1-.6 1.6-.3l11.6 6.6-3.4 3.4z"/>',
    apple: '<path d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-2.99-.79-1.54.02-2.96.9-3.75 2.27-1.6 2.78-.41 6.89 1.15 9.14.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.24-.02 2.02-1.12 2.77-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.39-.92-2.41-3.66zM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.02.61-2.67 1.37-.58.67-1.1 1.76-.96 2.8 1.02.08 2.06-.52 2.69-1.28z"/>'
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
  function img(url, alt, cls) {
    var src = safeUrl(url);
    var n = h('img', { class: cls, alt: alt || '', loading: 'lazy', decoding: 'async' });
    if (src) n.src = src; else n.classList.add('ph');
    n.addEventListener('error', function () { n.removeAttribute('src'); n.classList.add('ph'); });
    return n;
  }

  // Width ÷ height of the cover, from its file name (cover_r1250_… = 1.25), as in the app
  // (lib/features/stores/models/store.dart). Null when the name has none.
  function coverAspect(url) {
    var m = /\/cover_r(\d{2,5})_[^/]*$/.exec(url || '');
    return m ? validAspect(m[1] / 1000) : null;
  }
  function validAspect(r) { return r >= 0.2 && r <= 5 ? r : null; }

  function pick(ar, en) {
    ar = (ar || '').trim(); en = (en || '').trim();
    return lang === 'ar' ? (ar || en) : (en || ar);
  }
  function storeName() { var a = state.store.approved || {}; return pick(a.name_ar, a.name_en); }
  function govLabel(g) { return (t.gov && t.gov[g]) || g || ''; }
  function number(n) { return new Intl.NumberFormat(t.num, { maximumFractionDigits: 0 }).format(n); }
  function isClosed(x) { return x.status === 'sold' || x.status === 'rented'; }

  // "$9,200", "1,375,000 ل.س", "$30 / day" (the app's Formatters.price, compact on cards).
  function price(x) {
    if (x.price == null) return '';
    var v = Number(x.price);
    var n = v >= 1000000
      ? new Intl.NumberFormat(t.num, { notation: 'compact', maximumFractionDigits: 1 }).format(v)
      : number(v);
    var money = x.currency === 'SYP' ? n + ' ' + t.syp : '⁦$' + n + '⁩';
    var unit = x.price_unit && t.per[x.price_unit];
    return unit ? money + ' ' + unit : money;
  }

  // ───────────────────────── Opening hours (Damascus time) ─────────────────────────

  function toMin(s) {
    var mm = /^(\d{1,2}):(\d{2})$/.exec(s || '');
    if (!mm) return null;
    var hh = +mm[1], mi = +mm[2];
    return hh > 24 || mi > 59 ? null : hh * 60 + mi;
  }
  function hhmm(min) {
    min = ((min % 1440) + 1440) % 1440;
    return String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0');
  }
  // {"sat":[["09:00","21:00"]],"fri":[]} → { sat: [[540, 1260]], fri: [] }; a missing day isn't shown.
  function parseHours(json) {
    var out = {};
    if (!json || typeof json !== 'object') return out;
    DAYS.forEach(function (d) {
      if (!Array.isArray(json[d])) return;
      out[d] = json[d].map(function (p) {
        if (!Array.isArray(p) || p.length !== 2) return null;
        var o = toMin(p[0]), c = toMin(p[1]);
        if (o == null || c == null) return null;
        return [o, c <= o ? c + 1440 : c];
      }).filter(Boolean);
    });
    return out;
  }
  function damascusNow() {
    var parts = {};
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
        .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    } catch (e) {
      var d = new Date();
      parts = { weekday: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()], hour: d.getHours(), minute: d.getMinutes() };
    }
    var day = String(parts.weekday).slice(0, 3).toLowerCase();
    var i = DAYS.indexOf(day);
    return { day: day, yesterday: DAYS[(i + 6) % 7], min: (+parts.hour % 24) * 60 + (+parts.minute) };
  }
  // { open: true|false|null, period }
  function openState(hours) {
    var now = damascusNow();
    var today = hours[now.day], y = hours[now.yesterday];
    if (!today && !y) return { open: null };
    var i, p;
    for (i = 0; today && i < today.length; i++) { p = today[i]; if (now.min >= p[0] && now.min < p[1]) return { open: true, period: p }; }
    for (i = 0; y && i < y.length; i++) { p = y[i]; if (p[1] > 1440 && now.min < p[1] - 1440) return { open: true, period: p }; }
    return { open: false };
  }

  // ───────────────────────── Data ─────────────────────────

  function api(path) {
    return fetch(SUPABASE_URL + '/rest/v1/' + path, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY, Accept: 'application/json' }
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }
  // A random id for this browser, kept in localStorage, so repeat visits count as one visitor. Not tied to anyone.
  function visitorId() {
    try {
      var v = localStorage.getItem('963_vid');
      if (v && /^[0-9a-f-]{36}$/i.test(v)) return v;
      v = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
        : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
            var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
      localStorage.setItem('963_vid', v);
      return v;
    } catch (e) { return null; }
  }

  // What brought the visitor: the store's QR, a utm_source, the app whose in-app browser this is, or the site
  // that linked here. Kept for the tab (sessionStorage), so moving between the store and its listings keeps it.
  function referrerOf() {
    if (FROM_QR) return 'qr';
    var key = '963_ref_' + SLUG;
    try { var kept = sessionStorage.getItem(key); if (kept) return kept; } catch (e) { /* ignore */ }
    var utm = (params.get('utm_source') || '').toLowerCase();
    var ua = navigator.userAgent || '';
    var host = '';
    try { host = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : ''; } catch (e) { /* ignore */ }
    var all = utm + ' ' + host;
    var ref =
      /whatsapp|wa\.me/.test(all) || /WhatsApp/i.test(ua) ? 'whatsapp'
      : /instagram/.test(all) || /Instagram/i.test(ua) ? 'instagram'
      : /facebook|(^|\.)fb\.(com|me)|messenger/.test(all) || /FBAN|FBAV|FB_IAB|FBIOS/i.test(ua) ? 'facebook'
      : /telegram|(^|\.)t\.me/.test(all) || /Telegram/i.test(ua) ? 'telegram'
      : /tiktok/.test(all) || /musical_ly|TikTok|BytedanceWebview/i.test(ua) ? 'tiktok'
      : /(^|\.)google\./.test(host) || utm === 'google' ? 'google'
      : host && host !== location.hostname && host !== 'www.' + location.hostname ? 'other'
      : utm ? 'other'
      : 'direct';
    try { sessionStorage.setItem(key, ref); } catch (e) { /* ignore */ }
    return ref;
  }

  // Counts a view / QR scan / call / WhatsApp tap / share, with where it came from (source, referrer) and the
  // browser's visitor id (track_store_event, 20261211000005 in the app repo). Never breaks the page.
  function track(type) {
    return; // test copy: counts nothing
    if (!state.store) return;
    try {
      fetch(SUPABASE_URL + '/rest/v1/rpc/track_store_event', {
        method: 'POST',
        keepalive: true,
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_store_id: state.store.id, p_type: type, p_source: 'web', p_referrer: referrerOf(), p_visitor: visitorId() })
      }).catch(function () {});
    } catch (e) { /* ignore */ }
  }

  var LISTING_COLUMNS = 'id,vertical,category,listing_type,title_ar,title_en,price,currency,price_unit,negotiable,' +
    'governorate,city,images,make_model,year,status,is_featured,created_at,approved_at,store_category_id,store_pin_order';

  function load() {
    var slug = encodeURIComponent(SLUG);
    return api('store_pages?select=id,slug,governorate,address,lat,lng,hours,phone,whatsapp,instagram,facebook,approved,store_live&slug=eq.' + slug + '&limit=1')
      .then(function (rows) {
        var s = rows && rows[0];
        if (!s || s.store_live !== true || !s.approved) return null;
        state.store = s;
        if (params.get('cover') === 'none') s.approved.cover_url = null;
        if (params.get('cover') === 'broken') s.approved.cover_url = location.origin + '/assets/cover_r1250_missing.jpg';
        state.hours = parseHours(s.hours);
        var id = encodeURIComponent(s.id);
        return Promise.all([
          // The owner's live listings (approved and not expired, or recently sold / rented), newest first.
          api('listings?select=' + LISTING_COLUMNS + '&owner_id=eq.' + id + '&is_live=eq.true&order=approved_at.desc.nullslast&limit=200'),
          api('store_categories?select=id,name_ar,name_en,sort_order&store_id=eq.' + id + '&order=sort_order.asc,created_at.asc'),
          api('profiles?select=rating_avg,rating_count,is_verified&id=eq.' + id).catch(function () { return []; })
        ]).then(function (r) {
          state.items = r[0] || [];
          state.cats = r[1] || [];
          state.rating = (r[2] && r[2][0]) || null;
          if (state.cats.length) return true;
          // No store categories: group by the app categories.
          var verticals = {};
          state.items.forEach(function (x) { verticals[x.vertical] = 1; });
          var list = Object.keys(verticals);
          if (!list.length) return true;
          return api('categories?select=vertical,slug,name_ar,name_en&vertical=in.(' + list.map(encodeURIComponent).join(',') + ')')
            .then(function (rows) {
              (rows || []).forEach(function (c) { state.appCats[c.vertical + '/' + c.slug] = c; });
              return true;
            }).catch(function () { return true; });
        });
      });
  }

  // ───────────────────────── Groups, search and sort ─────────────────────────

  function buildGroups() {
    var items = state.items;
    function open(a, b) { return (isClosed(a) ? 1 : 0) - (isClosed(b) ? 1 : 0); }
    function stable(list) { return list.map(function (x, i) { return [x, i]; }).sort(function (a, b) { return open(a[0], b[0]) || a[1] - b[1]; }).map(function (p) { return p[0]; }); }
    if (state.cats.length) {
      var ids = {};
      var groups = state.cats.map(function (c) {
        ids[c.id] = 1;
        return { id: 'c-' + c.id, title: pick(c.name_ar, c.name_en), items: stable(items.filter(function (x) { return x.store_category_id === c.id; })) };
      }).filter(function (g) { return g.items.length; });
      var rest = stable(items.filter(function (x) { return !ids[x.store_category_id]; }));
      if (rest.length) groups.push({ id: 'more', title: t.more, items: rest });
      return groups;
    }
    var by = {}, order = [];
    items.forEach(function (x) {
      var k = x.vertical + '/' + x.category;
      if (!by[k]) { by[k] = []; order.push(k); }
      by[k].push(x);
    });
    order.sort(function (a, b) { return by[b].length - by[a].length; });
    return order.map(function (k, i) {
      var c = state.appCats[k];
      return { id: 'a-' + i, title: c ? pick(c.name_ar, c.name_en) : k.split('/')[1].replace(/_/g, ' '), items: stable(by[k]) };
    });
  }

  function filtered() {
    var q = state.query.trim().toLowerCase();
    var out = state.items.filter(function (x) {
      if (!q) return true;
      return [x.title_ar, x.title_en, x.make_model].some(function (s) { return (s || '').toLowerCase().indexOf(q) >= 0; });
    });
    function stamp(x) { return Date.parse(x.approved_at || x.created_at) || 0; }
    // Mixed currencies: dollars before pounds, then by amount.
    function byPrice(a, b) {
      var ca = a.currency === 'SYP' ? 1 : 0, cb = b.currency === 'SYP' ? 1 : 0;
      return ca !== cb ? ca - cb : (Number(a.price) || 0) - (Number(b.price) || 0);
    }
    if (state.sort === 'newest') out.sort(function (a, b) { return stamp(b) - stamp(a); });
    else if (state.sort === 'low') out.sort(byPrice);
    else if (state.sort === 'high') out.sort(function (a, b) {
      var ca = a.currency === 'SYP' ? 1 : 0, cb = b.currency === 'SYP' ? 1 : 0;
      return ca !== cb ? ca - cb : (Number(b.price) || 0) - (Number(a.price) || 0);
    });
    return out;
  }

  // ───────────────────────── Pieces ─────────────────────────

  function priceNode(x) {
    if (isClosed(x)) return h('span', { class: 'st-badge', text: x.status === 'rented' ? t.rented : t.sold });
    return h('span', { class: 'st-price', text: price(x) });
  }

  function specs(x) {
    var parts = [];
    if (x.year) parts.push(String(x.year));
    if (x.listing_type === 'rent') parts.push(t.forRent);
    if (x.negotiable && !isClosed(x)) parts.push(t.negotiable);
    return parts.join(' · ');
  }

  function wideTile(x) {
    var title = pick(x.title_ar, x.title_en);
    var place = (x.city || '').trim() || govLabel(x.governorate);
    var sp = specs(x);
    var images = Array.isArray(x.images) ? x.images : [];
    return h('a', { class: 'st-tile' + (isClosed(x) ? ' closed' : ''), href: '/listing/' + encodeURIComponent(x.id) },
      h('div', { class: 'st-tile-text' },
        h('bdi', { class: 'st-tile-title', text: title }),
        sp ? h('div', { class: 'st-tile-specs', text: sp }) : null,
        place ? h('div', { class: 'st-tile-place' }, icon('place'), h('bdi', { text: place })) : null,
        priceNode(x)
      ),
      h('div', { class: 'st-tile-img' }, img(images[0], title), x.is_featured ? h('span', { class: 'st-prem', title: t.featured }, icon('star')) : null)
    );
  }

  function groupCard(items) {
    return h('div', { class: 'st-card' }, items.map(wideTile));
  }

  function pinnedStrip(items) {
    var rows = items.length > 2 ? 2 : 1;
    return h('section', { class: 'st-section st-featured' },
      h('h2', { class: 'st-h' }, icon('pin', 'gold'), t.featured),
      h('div', { class: 'st-pins rows-' + rows }, items.map(function (x) {
        var title = pick(x.title_ar, x.title_en);
        var images = Array.isArray(x.images) ? x.images : [];
        return h('a', { class: 'st-pin', href: '/listing/' + encodeURIComponent(x.id) },
          h('div', { class: 'st-pin-img' }, img(images[0], title)),
          h('div', { class: 'st-pin-text' }, h('bdi', { class: 'st-pin-title', text: title }), priceNode(x))
        );
      }))
    );
  }

  function glassCard(iconName, title, text, onClick, dot) {
    var tag = onClick ? 'button' : 'div';
    return h(tag, { class: 'st-glass st-stat', type: onClick ? 'button' : null, onclick: onClick || null },
      h('span', { class: 'st-stat-title' }, dot ? h('i', { class: 'st-dot ' + dot }) : icon(iconName), title),
      h('span', { class: 'st-stat-value', text: text })
    );
  }

  function scrollToNode(node, extra) {
    if (!node) return;
    var bar = el.bar ? el.bar.offsetHeight : 0;
    var y = node.getBoundingClientRect().top + window.scrollY - bar - (extra || 0) - 6;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  }

  function showAbout() {
    var text = pick(state.store.approved.description_ar, state.store.approved.description_en);
    var d = h('dialog', { class: 'st-dialog', 'aria-label': t.about },
      h('div', { class: 'st-dialog-handle' }),
      h('h3', { text: storeName() }),
      h('p', { text: text }),
      h('form', { method: 'dialog' }, h('button', { class: 'st-btn st-btn-soft', text: lang === 'ar' ? 'إغلاق' : 'Close' }))
    );
    d.addEventListener('close', function () { d.remove(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    document.body.appendChild(d);
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }

  function toast(msg) {
    var n = h('div', { class: 'st-toast', role: 'status', text: msg });
    document.body.appendChild(n);
    setTimeout(function () { n.classList.add('out'); }, 1800);
    setTimeout(function () { n.remove(); }, 2300);
  }

  function share() {
    var url = location.origin + '/s/' + SLUG;
    var text = fmt(t.shareText, 'name', storeName());
    track('share');
    if (navigator.share) {
      navigator.share({ title: storeName(), text: text, url: url }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(function () { toast(t.copied); }, function () {});
    }
  }

  function intlPhone(p) {
    var d = String(p || '').replace(/[^0-9]/g, '');
    return d.charAt(0) === '0' ? '963' + d.slice(1) : d;
  }
  function socialUrl(v, host) {
    v = String(v || '').trim();
    if (/^https?:\/\//i.test(v)) return safeUrl(v);
    return 'https://' + host + '/' + encodeURIComponent(v.replace(/^@/, '').replace(/^\/+/, ''));
  }

  function androidIntent(fallback) {
    return 'intent://' + location.host + '/s/' + SLUG + (FROM_QR ? '?src=qr' : '') +
      '#Intent;scheme=https;package=' + PKG + ';S.browser_fallback_url=' + encodeURIComponent(fallback) + ';end';
  }
  function playUrl() { return PLAY + '&referrer=' + encodeURIComponent('utm_source=store&utm_medium=web&utm_content=' + SLUG); }

  function storeButtons() {
    return h('div', { class: 'st-get-btns' },
      isAndroid && state.store ? h('a', { class: 'st-btn st-btn-gold', href: androidIntent(playUrl()) }, icon('open'), t.openApp) : null,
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
      storeButtons(),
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

  // ───────────────────────── Page ─────────────────────────

  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = t.dir;
  }

  function render() {
    applyLang();
    var root = document.getElementById('st-root');
    if (root) root.remove();
    root = h('div', { id: 'st-root', class: 'st' });
    document.body.appendChild(root);
    el = { root: root };
    if (!state.store) return renderMissing(root);

    var s = state.store, a = s.approved || {};
    var name = storeName();
    document.title = name + ' · 963';
    var live = state.items.filter(function (x) { return !isClosed(x); }).length;
    var os = openState(state.hours);
    var about = pick(a.description_ar, a.description_en);
    var rating = state.rating;
    var verified = !!rating && rating.is_verified === true; // a store no longer needs a verified owner

    // Cover (fixed behind the page, drifts slower than the page).
    el.photo = img(a.cover_url, '', 'st-cover-photo');
    el.cover = h('div', { class: 'st-cover', 'aria-hidden': 'true' }, el.photo, h('div', { class: 'st-cover-shade' }));

    // Top bar
    el.barTitle = h('div', { class: 'st-bar-title' }, img(a.logo_url, '', 'st-bar-logo'), h('bdi', { text: name }));
    el.bar = h('header', { class: 'st-bar' },
      h('a', { class: 'st-round st-home', href: lang === 'ar' ? '/ar/' : '/', 'aria-label': '963' }, h('img', { src: '/assets/logo.png', alt: '963' })),
      el.barTitle,
      h('div', { class: 'st-bar-actions' },
        langButton(),
        h('button', { class: 'st-round', type: 'button', 'aria-label': t.share, title: t.share, onclick: share }, icon('share'))
      )
    );

    // Hero
    var chips = h('div', { class: 'st-chips' },
      verified ? h('span', { class: 'st-glass st-chip' }, icon('verified'), t.verified) : null,
      s.governorate ? h('span', { class: 'st-glass st-chip' }, icon('place'), govLabel(s.governorate)) : null
    );
    var count = rating ? +rating.rating_count || 0 : 0;
    var cards = h('div', { class: 'st-stats' },
      rating ? glassCard('star', count ? t.reviews(count) : t.ratingNew, count ? '★ ' + (+rating.rating_avg).toFixed(1) : '—') : null,
      os.open == null ? null : glassCard('clock', os.open ? t.openNow : t.closedNow,
        os.open && os.period ? fmt(t.closesAt, 't', '⁦' + hhmm(os.period[1]) + '⁩') : t.seeHours,
        function () { scrollToNode(el.info); }, os.open ? 'on' : 'off'),
      glassCard('box', t.listings, number(live)),
      about ? glassCard('info', t.about, t.readMore, showAbout) : null
    );
    var hero = el.hero = h('section', { class: 'st-hero' },
      h('div', { class: 'st-id' },
        h('div', { class: 'st-logo' }, a.logo_url ? img(a.logo_url, name) : icon('store')),
        h('div', { class: 'st-id-text' }, h('h1', { dir: /^[^A-Za-z\u0590-\u08ff]*[\u0590-\u08ff]/.test(name) ? 'rtl' : 'ltr' }, h('bdi', { text: name })), chips)
      ),
      cards
    );

    // Sheet: search and sort, chips, listings, info, get the app
    el.search = h('input', {
      type: 'search', class: 'st-search-input', placeholder: t.search, 'aria-label': t.search, enterkeyhint: 'search', value: state.query
    });
    el.search.value = state.query;
    el.clear = h('button', { type: 'button', class: 'st-search-clear', 'aria-label': lang === 'ar' ? 'مسح' : 'Clear', hidden: !state.query }, icon('close'));
    el.search.addEventListener('input', function () { state.query = el.search.value; el.clear.hidden = !state.query; renderList(); });
    el.clear.addEventListener('click', function () { state.query = ''; el.search.value = ''; el.clear.hidden = true; el.search.focus(); renderList(); });
    el.sort = h('select', { class: 'st-sort-select', 'aria-label': t.sortTitle },
      [['recommended', t.sortRecommended], ['newest', t.sortNewest], ['low', t.sortLow], ['high', t.sortHigh]].map(function (o) {
        return h('option', { value: o[0], selected: state.sort === o[0] }, o[1]);
      })
    );
    el.sort.value = state.sort;
    el.sortWrap = h('label', { class: 'st-sort' + (state.sort !== 'recommended' ? ' on' : '') }, icon('sort'),
      h('span', { class: 'st-sort-label', text: state.sort === 'recommended' ? t.sortTitle : el.sort.options[el.sort.selectedIndex].text }), el.sort);
    el.sort.addEventListener('change', function () {
      state.sort = el.sort.value;
      el.sortWrap.classList.toggle('on', state.sort !== 'recommended');
      el.sortWrap.querySelector('.st-sort-label').textContent = state.sort === 'recommended' ? t.sortTitle : el.sort.options[el.sort.selectedIndex].text;
      renderList();
    });

    el.tabs = h('nav', { class: 'st-tabs', 'aria-label': lang === 'ar' ? 'الأقسام' : 'Categories' });
    el.list = h('div', { class: 'st-list' });
    el.info = infoSection();

    var sheet = h('main', { class: 'st-sheet' },
      h('div', { class: 'st-sheet-top' },
        h('div', { class: 'st-handle' }),
        h('div', { class: 'st-tools' },
          h('div', { class: 'st-search' }, icon('search'), el.search, el.clear),
          el.sortWrap
        )
      ),
      el.tabs,
      el.list,
      el.info,
      getTheApp()
    );

    // Contact bar
    var phone = s.phone, wa = s.whatsapp || s.phone;
    var contact = phone || wa ? h('div', { class: 'st-contact' }, h('div', { class: 'st-contact-in' },
      phone ? h('a', { class: 'st-btn st-btn-line', href: 'tel:' + String(phone).replace(/[^0-9+]/g, ''), onclick: function () { track('call'); } }, icon('phone'), t.call) : null,
      wa ? h('a', {
        class: 'st-btn st-btn-wa', target: '_blank', rel: 'noopener',
        href: 'https://wa.me/' + intlPhone(wa) + '?text=' + encodeURIComponent(fmt(t.greeting, 'name', name)),
        onclick: function () { track('whatsapp'); }
      }, icon('wa'), t.whatsapp) : null
    )) : null;
    if (contact) root.classList.add('has-contact');

    add(root, [el.cover, el.bar, hero, sheet, contact]);
    sizeCover(a.cover_url);
    renderList();
    onScroll();
  }

  // The header takes the cover photo's shape and the sheet starts where the photo ends, as in the app
  // (_coverSize in store_view.dart; the sizes are under "Cover in its own shape" in store.css). A photo with no
  // ratio in its file name is measured once it loads. No photo, or one that fails: the fixed-height green cover.
  function sizeCover(url) {
    var photo = el.photo;
    if (!photo.getAttribute('src')) return;
    var ratio = params.get('cover') === 'measure' ? null : params.has('ar') ? +params.get('ar') : coverAspect(url);
    if (ratio) fitCover(photo, ratio);
    else photo.addEventListener('load', function () { fitCover(photo, validAspect(photo.naturalWidth / photo.naturalHeight)); });
    photo.addEventListener('error', function () {
      if (photo !== el.photo) return;
      el.root.classList.remove('fit', 'compact');
      onScroll();
    });
  }

  function fitCover(photo, ratio) {
    if (!ratio || photo !== el.photo || el.root.classList.contains('fit')) return;
    // Blurred copies: a mirror under the photo (behind the sheet's round corners), and the sides on wide screens.
    el.cover.insertBefore(h('div', { class: 'st-cover-blur' }, img(photo.src, '', 'st-cover-side'), img(photo.src, '', 'st-cover-mirror')), photo);
    el.root.style.setProperty('--st-ar', ratio);
    el.root.classList.add('fit');
    fitHero();
    onScroll();
  }

  // The smaller logo, name and cards when the full ones don't fit on the photo (16:9 on a phone).
  function fitHero() {
    if (!el.hero || !el.root.classList.contains('fit')) return;
    el.root.classList.remove('compact');
    if (el.hero.offsetHeight > el.photo.offsetHeight + 1) el.root.classList.add('compact');
  }
  window.addEventListener('resize', function () { fitHero(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHero);

  function renderList() {
    var searching = state.query.trim() !== '' || state.sort !== 'recommended';
    state.groups = searching ? [] : buildGroups();
    var list = el.list, tabs = el.tabs;
    list.textContent = '';
    tabs.textContent = '';
    el.chips = {};

    if (state.groups.length > 1) {
      tabs.hidden = false;
      var row = h('div', { class: 'st-tabs-row' });
      state.groups.forEach(function (g) {
        var b = h('button', { type: 'button', class: 'st-tab', text: g.title, onclick: function () {
          setActive(g.id);
          scrollToNode(g.node, tabs.offsetHeight);
        } });
        el.chips[g.id] = b;
        row.appendChild(b);
      });
      tabs.appendChild(row);
    } else {
      tabs.hidden = true;
    }

    if (searching) {
      var results = filtered();
      var sortName = { newest: t.sortNewest, low: t.sortLow, high: t.sortHigh }[state.sort];
      list.appendChild(h('p', { class: 'st-count', text: (results.length ? t.results(results.length) : t.noResults) + (sortName ? ' · ' + sortName : '') }));
      if (results.length) list.appendChild(h('div', { class: 'st-section' }, groupCard(results)));
      else list.appendChild(h('div', { class: 'st-empty' }, icon('search'), h('span', { text: t.noResults })));
      state.active = null;
      return;
    }

    var pinned = state.items.filter(function (x) { return x.store_pin_order != null; })
      .sort(function (a, b) { return a.store_pin_order - b.store_pin_order; });
    if (pinned.length) list.appendChild(pinnedStrip(pinned));
    if (!state.items.length) list.appendChild(h('div', { class: 'st-empty' }, icon('box'), h('span', { text: t.empty })));
    state.groups.forEach(function (g) {
      g.node = h('section', { class: 'st-section', id: 'g-' + g.id },
        h('h2', { class: 'st-h' }, h('bdi', { text: g.title }), h('span', { class: 'st-h-count', text: number(g.items.length) })),
        groupCard(g.items)
      );
      list.appendChild(g.node);
    });
    state.active = null;
    onScroll();
  }

  function infoSection() {
    var s = state.store;
    var addrParts = [String(s.address || '').trim(), govLabel(s.governorate)].filter(Boolean);
    var today = damascusNow().day;
    var hasHours = Object.keys(state.hours).length > 0;
    var lat = Number(s.lat), lng = Number(s.lng);
    var hasMap = s.lat != null && s.lng != null && isFinite(lat) && isFinite(lng);
    var ig = s.instagram && socialUrl(s.instagram, 'www.instagram.com');
    var fb = s.facebook && socialUrl(s.facebook, 'www.facebook.com');

    return h('section', { class: 'st-section st-info', id: 'info' },
      h('h2', { class: 'st-h' }, t.info),
      h('div', { class: 'st-card st-info-card' },
        h('div', { class: 'st-info-row' }, icon('place', 'prim'), h('span', { class: 'st-info-text' }, addrParts.map(function (x, i) { return [i ? t.sep : null, h('bdi', { text: x })]; }))),
        hasMap ? h('a', {
          class: 'st-map', target: '_blank', rel: 'noopener',
          href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(lat + ',' + lng)
        }, h('span', { class: 'st-map-art', 'aria-hidden': 'true' }, h('span', { class: 'st-map-pin' }, icon('place'))), h('span', { class: 'st-map-label' }, icon('map'), t.map)) : null,
        hasHours ? h('div', { class: 'st-hours' },
          h('div', { class: 'st-info-row st-hours-h' }, icon('clock', 'prim'), h('strong', { text: t.hours })),
          h('dl', null, DAYS.filter(function (d) { return state.hours[d]; }).map(function (d) {
            var ps = state.hours[d];
            return h('div', { class: 'st-day' + (d === today ? ' today' : '') + (ps.length ? '' : ' shut') },
              h('dt', { text: t.days[d] }),
              h('dd', { text: ps.length ? ps.map(function (p) { return '⁦' + hhmm(p[0]) + '–' + hhmm(p[1]) + '⁩'; }).join(t.sep) : t.closedDay })
            );
          }))
        ) : null,
        ig || fb ? h('div', { class: 'st-social' },
          ig ? h('a', { class: 'st-pill', href: ig, target: '_blank', rel: 'noopener' }, icon('ig'), t.instagram) : null,
          fb ? h('a', { class: 'st-pill', href: fb, target: '_blank', rel: 'noopener' }, icon('fb'), t.facebook) : null
        ) : null
      )
    );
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
      storeButtons(),
      h('div', { class: 'st-get-links' },
        h('a', { href: '/get?stay', text: t.getLink }), ' · ',
        h('a', { href: lang === 'ar' ? '/ar/' : '/' }, mark(t.aboutSite))
      )
    ));
  }

  // ───────────────────────── Scrolling ─────────────────────────

  function setActive(id) {
    if (id === state.active) return;
    state.active = id;
    for (var k in el.chips) el.chips[k].classList.toggle('on', k === id);
    var chip = el.chips[id];
    var row = chip && chip.parentNode;
    if (row && row.scrollWidth > row.clientWidth) {
      var target = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2;
      row.scrollTo({ left: target, behavior: 'smooth' });
    }
  }

  var ticking = false;
  function onScroll() {
    if (!el.bar) return;
    var y = window.scrollY;
    if (el.cover) el.cover.style.transform = 'translate3d(0,' + (-Math.max(0, y) * 0.55).toFixed(1) + 'px,0)';
    var heroBottom = !el.cover ? 200 : el.root.classList.contains('fit') ? el.photo.offsetHeight - 88 : el.cover.offsetHeight * 0.62;
    el.root.classList.toggle('solid', y > heroBottom);
    if (!state.groups.length || !el.chips) return;
    var line = el.bar.offsetHeight + (el.tabs.hidden ? 0 : el.tabs.offsetHeight) + 12;
    var active = state.groups[0].id;
    state.groups.forEach(function (g) {
      if (g.node && g.node.getBoundingClientRect().top <= line) active = g.id;
    });
    setActive(active);
  }
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; onScroll(); });
  }, { passive: true });

  // ───────────────────────── Android: open in the app ─────────────────────────

  // With the app installed, App Links open it before this page loads. When the link was opened inside
  // another app's browser, try the app once; if it isn't installed the browser comes back here (?web=1)
  // instead of going to Google Play, so people can browse the store on the web.
  function tryApp() {
    return false; // test copy: stays on the web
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
      // Count the visit unless the app is about to open (it counts its own).
      setTimeout(function () {
        if (document.visibilityState === 'hidden') return;
        track('view');
        if (FROM_QR) track('qr_scan');
      }, triedApp ? 1500 : 0);
    }).catch(function () {
      var root = document.getElementById('st-root');
      if (root) root.remove();
      root = h('div', { id: 'st-root', class: 'st' });
      document.body.appendChild(root);
      state.store = null;
      renderMissing(root, true);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
