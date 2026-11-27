/* ==========================================================================
   API / DATABASE LAYER
   One interface, two back-ends:
     - makeSupabase(): talks to your real Supabase (Postgres) database.
     - makeDemo():     fake data kept in your browser tab, for trying the panel.
   Every call either returns data or throws an error that AD.friendlyError()
   turns into a readable message. All writes are enforced by the database
   security rules (RLS) in supabase_schema.sql, not by this file.
   ========================================================================== */
window.AD = window.AD || {};
(function (AD) {
  'use strict';
  const cfg = window.ADMIN_CONFIG || {};

  /* ---------- readable error messages ---------- */
  const FRIENDLY = {
    '23503': "This record is still used by other data, so it can't be deleted (or the chosen related item doesn't exist).",
    '23505': 'A record with the same unique value already exists.',
    '23514': 'A value is outside the allowed range (check price, stock, rating or status).',
    '23502': 'A required value is missing.',
    '22P02': 'A value has the wrong format.',
    '42501': "You don't have permission to do that. Only admins can change this data.",
    'PGRST116': 'Nothing was changed. The record may not exist, or you may not have permission.',
    'PGRST301': 'Your session has expired. Please sign in again.',
    'PGRST303': 'Your session has expired. Please sign in again.'
  };
  AD.friendlyError = (err) => {
    if (!err) return 'Something went wrong.';
    if (err.friendly) return err.friendly;
    const msg = String(err.message || err);
    if (FRIENDLY[err.code]) return FRIENDLY[err.code];
    if (/jwt|token.*expired/i.test(msg)) return FRIENDLY.PGRST301;
    if (/failed to fetch|networkerror|load failed/i.test(msg)) return 'Cannot reach the database. Check your internet connection.';
    return msg.length > 160 ? msg.slice(0, 157) + '...' : msg;
  };
  AD.isAuthError = (err) => !!err && (err.code === 'PGRST301' || err.code === 'PGRST303' || /jwt.*expired|invalid jwt|not authenticated/i.test(String(err.message || '')) || err.status === 401);

  const selectString = (res) => '*' + (res.embeds || []).map(e => `,${e.rel}(${e.cols.join(',')})`).join('');
  // remove characters that have special meaning inside a PostgREST filter string
  const cleanTerm = (s) => String(s).replace(/[,()"\\*%]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  /* ======================================================================
     REAL BACK-END: Supabase
     ====================================================================== */
  AD.makeSupabase = function (clientOverride, initialUser) {
    const sb = clientOverride || window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
    });
    let user = initialUser || null;

    const run = async (promise, context) => {
      const r = await promise;
      if (r.error) { AD.reportError(context, r.error); throw r.error; }
      return r;
    };

    function applyFilters(q, res, o) {
      if (o.search) {
        const t = cleanTerm(o.search);
        if (t && res.searchCols && res.searchCols.length) q = q.or(res.searchCols.map(c => `${c}.ilike.*${t}*`).join(','));
      }
      for (const [k, v] of Object.entries(o.filters || {})) {
        if (v === '' || v === null || v === undefined) continue;
        const f = (res.filters || []).find(x => x.key === k) || {};
        q = q.eq(k, f.bool ? v === 'true' : (f.lookup ? Number(v) : v));
      }
      if (res.dateFilter) {
        if (o.from) q = q.gte(res.dateFilter.col, o.from + 'T00:00:00');
        if (o.to) q = q.lte(res.dateFilter.col, o.to + 'T23:59:59');
      }
      return q;
    }

    const api = {
      isDemo: false,
      client: sb,
      currentUser: () => user,

      async getSession() {
        const { data } = await sb.auth.getSession();
        const s = data && data.session;
        user = s ? { id: s.user.id, email: s.user.email } : null;
        return user;
      },
      async signIn(email, password) {
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        user = { id: data.user.id, email: data.user.email };
        return user;
      },
      async signOut() { try { await sb.auth.signOut(); } finally { user = null; } },
      onSignedOut(cb) { sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT') cb(); }); },
      async isAdmin() {
        const { data, error } = await sb.rpc('is_admin');
        if (error) throw error;
        return data === true;
      },

      /** One page of rows + the total count (for pagination) */
      async list(res, o) {
        o = o || {};
        const pageSize = o.pageSize || cfg.PAGE_SIZE || 10, page = o.page || 1;
        const sort = o.sort || res.defaultSort || { col: 'id', asc: true };
        let q = sb.from(res.table).select(selectString(res), { count: 'exact' });
        q = applyFilters(q, res, o).order(sort.col, { ascending: sort.asc });
        if (sort.col !== 'id') q = q.order('id', { ascending: false });
        q = q.range((page - 1) * pageSize, page * pageSize - 1);
        const { data, count } = await run(q, 'list ' + res.table);
        return { rows: data || [], total: count || 0 };
      },
      /** Every row matching the filters (for CSV export), up to 10,000 */
      async getAll(res, o) {
        o = o || {};
        const sort = o.sort || res.defaultSort || { col: 'id', asc: true };
        const out = [];
        for (let i = 0; i < 10; i++) {
          let q = sb.from(res.table).select(selectString(res));
          q = applyFilters(q, res, o).order(sort.col, { ascending: sort.asc }).range(i * 1000, i * 1000 + 999);
          const { data } = await run(q, 'export ' + res.table);
          out.push(...(data || []));
          if (!data || data.length < 1000) break;
        }
        return out;
      },
      async create(res, values) {
        const { data } = await run(sb.from(res.table).insert(values).select(selectString(res)).single(), 'create ' + res.table);
        return data;
      },
      async update(res, id, values) {
        const { data } = await run(sb.from(res.table).update(values).eq('id', id).select(selectString(res)).single(), 'update ' + res.table);
        return data;
      },
      async remove(res, id) {
        const { data } = await run(sb.from(res.table).delete().eq('id', id).select('id'), 'delete ' + res.table);
        if (!data || !data.length) { const e = new Error('Nothing was deleted'); e.code = 'PGRST116'; throw e; }
        return true;
      },
      /** id + name pairs for dropdowns */
      async lookup(table) {
        const { data } = await run(sb.from(table).select('id,name').order('name').limit(1000), 'lookup ' + table);
        return data || [];
      },
      async dashboard() {
        const { data } = await run(sb.rpc('admin_dashboard'), 'dashboard');
        return data;
      },
      /** Write one line to the activity log. Never blocks the user if it fails. */
      async log(action, table, recordId, details) {
        if (!user) return;
        try {
          await run(sb.from('audit_log').insert({
            actor_id: user.id, actor_email: user.email, action, table_name: table,
            record_id: recordId === null || recordId === undefined ? null : String(recordId),
            details: details || null
          }), 'audit log');
        } catch (e) { /* already recorded in AD.errors */ }
      },
      async listLog(o) {
        o = o || {};
        const pageSize = o.pageSize || 25, page = o.page || 1;
        const { data, count } = await run(sb.from('audit_log').select('*', { count: 'exact' })
          .order('created_at', { ascending: false }).range((page - 1) * pageSize, page * pageSize - 1), 'audit list');
        return { rows: data || [], total: count || 0 };
      }
    };
    return api;
  };

  /* ======================================================================
     DEMO BACK-END: fake data in sessionStorage (cleared when the tab closes)
     ====================================================================== */
  AD.makeDemo = function () {
    const KEY = 'arcadia_demo_db_v1', SKEY = 'arcadia_demo_session';
    const DEMO_USER = { id: 'demo-admin', email: 'admin@arcadia.local' };
    let db;
    try { const s = sessionStorage.getItem(KEY); db = s ? JSON.parse(s) : null; } catch (e) { db = null; }
    if (!db) db = AD.buildDemoData();
    const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* storage full or blocked */ } };
    const copy = (x) => JSON.parse(JSON.stringify(x));
    const fail = (code, message) => { const e = new Error(message); e.code = code; throw e; };

    const RESTRICT = {
      product_categories: [['products', 'category_id']], brands: [['products', 'brand_id']],
      news_categories: [['news_articles', 'news_category_id']], news_sources: [['news_articles', 'source_id']]
    };
    const UNIQUE = { product_categories: 'name', brands: 'name', news_categories: 'name', news_sources: 'name', newsletter_subscribers: 'email' };

    function withEmbeds(res, row) {
      const r = copy(row);
      (res.embeds || []).forEach(e => {
        const parent = db[e.table].find(p => String(p.id) === String(row[e.fk]));
        r[e.rel] = parent ? Object.fromEntries(e.cols.map(c => [c, parent[c]])) : null;
      });
      return r;
    }
    function filtered(res, o) {
      let rows = db[res.table].slice();
      if (o.search) {
        const t = String(o.search).toLowerCase().trim();
        rows = rows.filter(r => (res.searchCols || []).some(c => String(r[c] ?? '').toLowerCase().includes(t)));
      }
      for (const [k, v] of Object.entries(o.filters || {})) {
        if (v === '' || v === null || v === undefined) continue;
        rows = rows.filter(r => String(r[k]) === String(v));
      }
      if (res.dateFilter) {
        const c = res.dateFilter.col;
        if (o.from) rows = rows.filter(r => new Date(r[c]) >= new Date(o.from + 'T00:00:00'));
        if (o.to) rows = rows.filter(r => new Date(r[c]) <= new Date(o.to + 'T23:59:59'));
      }
      const s = o.sort || res.defaultSort || { col: 'id', asc: true };
      rows.sort((a, b) => {
        let x = a[s.col], y = b[s.col];
        if (x === y) return 0;
        if (x === null || x === undefined) return 1;
        if (y === null || y === undefined) return -1;
        const cmp = (typeof x === 'number' && typeof y === 'number') ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
        return s.asc ? cmp : -cmp;
      });
      return rows;
    }
    function checkRules(res, row) {
      (res.fields || []).forEach(f => {
        const v = row[f.key];
        if (f.type === 'number' && v !== null && v !== undefined && v !== '') {
          if (f.minValue !== undefined && v < f.minValue) fail('23514', 'check constraint violated: ' + f.key);
          if (f.maxValue !== undefined && v > f.maxValue) fail('23514', 'check constraint violated: ' + f.key);
        }
      });
      const u = UNIQUE[res.table];
      if (u && db[res.table].some(r => r.id !== row.id && String(r[u]).toLowerCase() === String(row[u]).toLowerCase())) fail('23505', 'duplicate key value violates unique constraint');
    }
    const nextId = (t) => db[t].reduce((m, r) => Math.max(m, Number(r.id) || 0), 0) + 1;

    const api = {
      isDemo: true,
      currentUser: () => (sessionStorage.getItem(SKEY) ? DEMO_USER : null),
      async getSession() { await sleep(80); return sessionStorage.getItem(SKEY) ? DEMO_USER : null; },
      async signIn(email, password) {
        await sleep(350);
        if (String(email).trim().toLowerCase() === DEMO_USER.email && password === 'arcadia123') {
          sessionStorage.setItem(SKEY, '1'); return DEMO_USER;
        }
        const e = new Error('Invalid login credentials'); e.code = 'invalid_credentials'; throw e;
      },
      async signOut() { sessionStorage.removeItem(SKEY); },
      onSignedOut() { },
      async isAdmin() { return !!sessionStorage.getItem(SKEY); },

      async list(res, o) {
        o = o || {}; await sleep(220);
        const pageSize = o.pageSize || cfg.PAGE_SIZE || 10, page = o.page || 1;
        const rows = filtered(res, o);
        return { rows: rows.slice((page - 1) * pageSize, page * pageSize).map(r => withEmbeds(res, r)), total: rows.length };
      },
      async getAll(res, o) { await sleep(150); return filtered(res, o || {}).map(r => withEmbeds(res, r)); },
      async create(res, values) {
        await sleep(350);
        const row = Object.assign({}, res.defaults || {}, values);
        if (res.table !== 'users') row.id = nextId(res.table);
        const now = new Date().toISOString();
        const sample = db[res.table][0] || {};
        ['created_at', 'subscribed_at', 'order_date', 'published_at'].forEach(c => { if (c in sample && !row[c]) row[c] = now; });
        checkRules(res, row);
        db[res.table].unshift(row); save();
        return withEmbeds(res, row);
      },
      async update(res, id, values) {
        await sleep(300);
        const i = db[res.table].findIndex(r => String(r.id) === String(id));
        if (i < 0) fail('PGRST116', 'not found');
        const next = Object.assign({}, db[res.table][i], values);
        checkRules(res, next);
        db[res.table][i] = next; save();
        return withEmbeds(res, next);
      },
      async remove(res, id) {
        await sleep(300);
        const used = (RESTRICT[res.table] || []).some(([t, col]) => db[t].some(r => String(r[col]) === String(id)));
        if (used) fail('23503', 'violates foreign key constraint');
        const before = db[res.table].length;
        db[res.table] = db[res.table].filter(r => String(r.id) !== String(id)); save();
        if (db[res.table].length === before) fail('PGRST116', 'not found');
        return true;
      },
      async lookup(table) { await sleep(60); return db[table].map(r => ({ id: r.id, name: r.name })).sort((a, b) => a.name.localeCompare(b.name)); },
      async dashboard() {
        await sleep(300);
        const T = cfg.LOW_STOCK_THRESHOLD || 5, d = db, by = {};
        d.orders.forEach(o => { by[o.status] = (by[o.status] || 0) + 1; });
        const low = d.products.filter(p => p.status === 'active' && p.stock <= T).sort((a, b) => a.stock - b.stock);
        return {
          products_total: d.products.length, products_active: d.products.filter(p => p.status === 'active').length,
          products_draft: d.products.filter(p => p.status === 'draft').length, low_stock: low.length,
          articles_published: d.news_articles.filter(a => a.status === 'published').length,
          articles_draft: d.news_articles.filter(a => a.status === 'draft').length,
          orders_total: d.orders.length, orders_pending: d.orders.filter(o => o.status === 'pending').length,
          revenue: d.orders.filter(o => ['paid', 'shipped', 'completed'].includes(o.status)).reduce((s, o) => s + Number(o.total_amount), 0),
          users_total: d.users.length, subscribers_active: d.newsletter_subscribers.filter(s => s.is_active).length,
          messages_unread: d.contact_messages.filter(m => !m.is_read).length,
          orders_by_status: by, low_stock_items: low.slice(0, 6).map(p => ({ id: p.id, title: p.title, stock: p.stock }))
        };
      },
      async log(action, table, recordId, details) {
        db.audit_log.unshift({
          id: nextId('audit_log'), actor_id: DEMO_USER.id, actor_email: DEMO_USER.email, action, table_name: table,
          record_id: recordId === null || recordId === undefined ? null : String(recordId), details: details || null,
          created_at: new Date().toISOString()
        });
        db.audit_log = db.audit_log.slice(0, 500); save();
      },
      async listLog(o) {
        o = o || {}; await sleep(150);
        const pageSize = o.pageSize || 25, page = o.page || 1;
        return { rows: db.audit_log.slice((page - 1) * pageSize, page * pageSize), total: db.audit_log.length };
      },
      resetDemo() { sessionStorage.removeItem(KEY); db = AD.buildDemoData(); save(); }
    };
    return api;
  };

  /** Pick the right back-end from config.js */
  AD.initApi = function () {
    if (cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY) {
      if (!window.supabase || !window.supabase.createClient) throw new Error('The Supabase library failed to load.');
      AD.api = AD.makeSupabase();
    } else {
      AD.api = AD.makeDemo();
    }
    return AD.api;
  };
})(window.AD);
