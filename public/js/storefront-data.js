/* ==========================================================================
   ARCADIA STOREFRONT <-> DATABASE
   Loads the product list and the news articles from your Supabase database,
   so whatever you manage in /admin/ shows up on the public site.

   - READ-ONLY: it only sends GET requests with the public (anon) key. The
     database security rules (RLS) make sure visitors only ever receive
     products with status "active" and articles with status "published".
   - DAILY & WEEKLY ROTATION: automatically highlights one published DB article
     as Today's 24H Daily Drop and one as This Week's Spotlight across
     different categories, so all featured news stays editable in /admin/.
   - NO MISMATCHED FALLBACK IMAGES: if an item or article has no image_url
     in the database, it renders cleanly without forcing a generic photo.
   - SAFE FALLBACK: if Supabase is not configured, is unreachable or is paused,
     the built-in products and news inside index.html keep working as before.
   ========================================================================== */
(function () {
  'use strict';

  var cfg = window.ADMIN_CONFIG || {};
  if (!cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY) return;           // not configured: keep built-in content

  var API = String(cfg.SUPABASE_URL).replace(/\/+$/, '') + '/rest/v1/';
  var KEY = String(cfg.SUPABASE_ANON_KEY);
  var headers = { apikey: KEY, Accept: 'application/json' };
  if (/^eyJ/.test(KEY)) headers.Authorization = 'Bearer ' + KEY;       // legacy JWT anon keys; new publishable keys use apikey only

  /* ---------- tiny helpers ---------- */
  function get(path) {
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 7000);
    return fetch(API + path, { headers: headers, signal: ctrl ? ctrl.signal : undefined }).then(function (r) {
      clearTimeout(timer);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }
  // Text goes into innerHTML templates in index.html, so neutralise tag and quote characters
  function clean(s) { return String(s == null ? '' : s).replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function escapeHtml(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function safeImage(u) {
    u = String(u || '').trim();
    if (/^https?:\/\/[^\s"'<>`]+$/i.test(u)) return u;
    if (/^data:image\/[a-z+.-]+;base64,[A-Za-z0-9+/=]+$/i.test(u)) return u;
    if (u.indexOf('..') === -1 && /^[\w\-./ ]+\.(png|jpe?g|gif|webp|svg|avif)$/i.test(u)) return u;
    return '';
  }
  function safeLink(u) { u = String(u || '').trim(); return /^https?:\/\/[^\s"'<>`]+$/i.test(u) ? u : ''; }
  function toParagraphs(text) {
    return String(text || '').split(/\n{2,}/).map(function (p) { return p.trim(); }).filter(Boolean)
      .map(function (p) { return '<p>' + escapeHtml(p).replace(/\n/g, '<br>') + '</p>'; }).join('\n');
  }

  var PRODUCT_KEYS = { 'Gaming Gear & Tools': 'gear', 'Game DLCs & Passes': 'dlc', 'In-Game Skins': 'skins', 'Collector Figures': 'figures' };
  var NEWS_KEYS = { 'Game Updates & Big Titles': 'update', 'Esports & Tournaments': 'release', 'Tech & Hardware': 'hardware', 'Industry & Studios': 'community' };
  var DAILY_CAT_ORDER = ['hardware', 'update', 'release', 'community'];
  var WEEKLY_CAT_ORDER = ['community', 'hardware', 'update', 'release'];
  var SHORT_CAT = { hardware: 'HARDWARE', update: 'GAME UPDATE', release: 'ESPORTS', community: 'INDUSTRY' };
  function slug(s) { return String(s || 'other').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'other'; }

  /* ---------- show a soft "loading" state instead of flashing old content ---------- */
  var gridEl = document.getElementById('gameGrid'), newsEl = document.getElementById('newsGrid');
  function syncing(on) {
    [gridEl, newsEl].forEach(function (el) {
      if (!el) return;
      el.style.transition = 'opacity .25s';
      el.style.opacity = on ? '0.35' : '';
      el.style.pointerEvents = on ? 'none' : '';
    });
  }
  syncing(true);

  /* ---------- products ---------- */
  function loadProducts() {
    return get('products?select=*,product_categories(name),brands(name)&status=eq.active&order=id.asc').then(function (rows) {
      var original = games.slice(), byId = {}, gradByKey = {};
      original.forEach(function (g) { byId[g.id] = g; if (!gradByKey[g.category]) gradByKey[g.category] = g.grad; });
      var fallbackGrad = 'linear-gradient(135deg,#e8433f,#1c1208)';

      var mapped = rows.map(function (r) {
        var b = byId[r.id] || {};                                            // built-in extras (tags, gradient, specs) when the id matches
        var catName = r.product_categories ? r.product_categories.name : '';
        var key = PRODUCT_KEYS[catName] || slug(catName);
        var brandName = r.brands ? r.brands.name : '';
        var brand = (b.brand && brandName && b.brand.indexOf(brandName) === 0) ? b.brand : (brandName || b.brand || 'Armory');
        var img = safeImage(r.image_url);
        return Object.assign({}, b, {
          id: r.id,
          title: clean(r.title),
          category: key,
          genre: key,
          price: Number(r.price),
          old: r.old_price !== null && r.old_price !== undefined ? Number(r.old_price) : null,
          rating: Number(r.rating) || 0,
          brand: clean(brand),
          developer: clean(brandName || b.developer || ''),
          img: img,
          alts: (img && b.img === img) ? b.alts : [],
          fallback: '',
          grad: b.grad || gradByKey[key] || fallbackGrad,
          desc: clean(r.description || b.desc || ''),
          tags: b.tags || [clean(catName), clean(brandName)].filter(Boolean),
          stock: Number(r.stock)
        });
      });

      games.length = 0;
      Array.prototype.push.apply(games, mapped);
      syncCart();
      renderGrid();
      return mapped.length;
    });
  }

  /** Keep saved carts honest: refresh prices and names, drop items that are gone or sold out */
  function syncCart() {
    try {
      if (typeof cart === 'undefined' || !cart.length) return;
      var removed = 0;
      cart = cart.filter(function (c) {
        var g = games.find(function (x) { return x.id === c.id; });
        if (!g || g.stock <= 0) { removed++; return false; }
        c.title = g.title; c.price = g.price; c.old = g.old; c.img = g.img; c.fallback = g.fallback; c.grad = g.grad;
        return true;
      });
      saveCart(); renderCart();
      if (removed) showToast(removed + (removed === 1 ? ' item' : ' items') + ' in your cart are no longer available and were removed.');
    } catch (e) { /* cart is optional */ }
  }

  function pickFromCategory(list, cat, indexSeed, excludeId) {
    var pool = list.filter(function (a) { return a.category === cat && a.id !== excludeId; });
    if (!pool.length) pool = list.filter(function (a) { return a.id !== excludeId; });
    if (!pool.length) return null;
    var i = ((indexSeed % pool.length) + pool.length) % pool.length;
    return pool[i];
  }

  /* ---------- news ---------- */
  function loadNews() {
    return get('news_articles?select=*,news_categories(name),news_sources(name,url)&status=eq.published&order=published_at.desc').then(function (rows) {
      var oldBuiltIn = {};
      defaultNews.forEach(function (n) { oldBuiltIn[n.id] = true; });
      // Also drop static 70000+ / 80000+ fallback cards once live DB articles load, so every card is admin-editable
      var communityOnly = newsArticles.filter(function (a) {
        return !oldBuiltIn[a.id] && !(a.id >= 70000 && a.id < 90000);
      });

      var byId = {};
      defaultNews.forEach(function (n) { byId[n.id] = n; });

      var mapped = rows.map(function (r) {
        var b = byId[r.id] || {};
        var catName = r.news_categories ? r.news_categories.name : '';
        var src = r.news_sources || {};
        var img = safeImage(r.image_url);
        var minutes = Math.max(1, Math.round((Date.now() - new Date(r.published_at).getTime()) / 60000));
        return Object.assign({}, b, {
          id: r.id,
          title: clean(r.title),
          category: NEWS_KEYS[catName] || 'update',
          badge: clean((catName || 'Dispatch').toUpperCase()),
          sourceName: clean(src.name || b.sourceName || ''),
          sourceUrl: safeLink(src.url) || safeLink(b.sourceUrl),
          img: img,
          fallback: '',
          author: clean(src.name || b.author || 'Arcadia Newsroom'),
          minutesAgo: minutes,
          readTime: r.read_time ? r.read_time + ' min read' : (b.readTime || '3 min read'),
          snippet: clean(r.snippet || ''),
          content: toParagraphs(r.content),
          reactions: b.reactions
        });
      });

      // Tag one live DB article as Today's 24H Daily Drop & one as This Week's Spotlight across rotating categories
      var idx = typeof getCycleIndices === 'function' ? getCycleIndices() : { dayIndex: 0, weekIndex: 0 };
      var dCat = DAILY_CAT_ORDER[((idx.dayIndex % 4) + 4) % 4];
      var wCat = WEEKLY_CAT_ORDER[((idx.weekIndex % 4) + 4) % 4];

      var dailyPick = pickFromCategory(mapped, dCat, Math.floor(idx.dayIndex / 4), null);
      var weeklyPick = pickFromCategory(mapped, wCat, Math.floor(idx.weekIndex / 4), dailyPick ? dailyPick.id : null);

      var ordered = [];
      if (dailyPick) {
        dailyPick.badge = '⭐ 24H DROP · ' + (SHORT_CAT[dailyPick.category] || 'FEATURED');
        dailyPick.isDailyDrop = true;
        ordered.push(dailyPick);
      }
      if (weeklyPick) {
        weeklyPick.badge = '📅 WEEKLY · ' + (SHORT_CAT[weeklyPick.category] || 'SPOTLIGHT');
        weeklyPick.isWeeklySpotlight = true;
        ordered.push(weeklyPick);
      }
      mapped.forEach(function (a) {
        if ((!dailyPick || a.id !== dailyPick.id) && (!weeklyPick || a.id !== weeklyPick.id)) ordered.push(a);
      });

      defaultNews.length = 0;
      Array.prototype.push.apply(defaultNews, ordered);
      newsArticles = communityOnly.concat(ordered);
      if (typeof updateDailyCycle === 'function') updateDailyCycle(dailyPick, weeklyPick);
      renderNews();
      return mapped.length;
    });
  }

  /* ---------- run both, never break the page ---------- */
  window.ArcadiaRefreshNews = loadNews;
  Promise.all([
    loadProducts().catch(function (e) { console.warn('[Arcadia] Could not load products from the database, showing built-in list.', e.message); }),
    loadNews().catch(function (e) { console.warn('[Arcadia] Could not load news from the database, showing built-in news.', e.message); })
  ]).then(function () { syncing(false); }, function () { syncing(false); });
})();
