/* ==========================================================================
   ARCADIA ADMIN: APPLICATION
   Sections: 1 boot + auth guard | 2 shell (sidebar, router) | 3 dashboard
             4 table view (search, filters, sort, pagination, row actions)
             5 add/edit drawer | 6 inspector (raw data, activity log, errors)
   ========================================================================== */
(function (AD) {
  'use strict';
  const { h, icon, toast } = AD;
  const cfg = window.ADMIN_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const LOW = cfg.LOW_STOCK_THRESHOLD || 5;

  let api = null, user = null, renderToken = 0;
  const view = $('view'), appEl = $('app');
  const unreadBadges = [];

  /* ======================================================================
     1. BOOT + AUTH GUARD
     ====================================================================== */
  function toLogin(reason) { location.replace('login.html' + (reason ? '?reason=' + reason : '')); }

  function fatal(err) {
    $('boot').hidden = true; appEl.hidden = false;
    const setup = err && (err.code === '42883' || err.code === 'PGRST202' || err.code === '42P01' || err.code === 'PGRST205');
    view.replaceChildren(h('div', { class: 'card', style: { maxWidth: '640px', margin: '40px auto' } },
      h('h3', null, icon('alert', 20), setup ? 'The database is not set up yet' : 'Could not start the admin panel'),
      h('p', { class: 'muted' }, setup
        ? 'Run the file supabase_schema.sql once in the Supabase SQL editor, then reload this page.'
        : AD.friendlyError(err)),
      h('button', { class: 'btn btn-primary', onclick: () => location.reload() }, 'Try again')));
  }

  /** Any failed request lands here: expired session -> login, otherwise a toast */
  function handleError(err, context) {
    AD.reportError(context || 'request', err);
    if (AD.isAuthError(err)) { toLogin('expired'); return; }
    toast('error', AD.friendlyError(err));
  }

  async function boot() {
    try {
      api = AD.initApi();
      user = await api.getSession();
      if (!user || !(await api.isAdmin())) { await (api.signOut && user ? api.signOut() : null); return toLogin(); }
    } catch (e) {
      AD.reportError('boot', e);
      if (AD.isAuthError(e)) return toLogin('expired');
      return fatal(e);
    }
    api.onSignedOut(() => toLogin());
    buildShell();
    startIdleTimer();
    $('boot').hidden = true; appEl.hidden = false;
    window.addEventListener('hashchange', route);
    route();
  }

  /** Sign out automatically after a period with no mouse, keyboard or touch use */
  function startIdleTimer() {
    const ms = (cfg.IDLE_LOGOUT_MINUTES || 30) * 60000;
    let t;
    const reset = () => { clearTimeout(t); t = setTimeout(async () => { try { await api.signOut(); } finally { toLogin('idle'); } }, ms); };
    ['mousemove', 'keydown', 'click', 'touchstart', 'scroll'].forEach(ev => window.addEventListener(ev, reset, { passive: true }));
    reset();
  }

  /* ======================================================================
     2. SHELL: sidebar, top bar, router
     ====================================================================== */
  function buildShell() {
    const groups = [{ title: 'Overview', items: [{ key: 'dashboard', label: 'Dashboard', icon: 'grid' }] }];
    AD.resources.forEach(r => {
      let g = groups.find(x => x.title === r.group);
      if (!g) { g = { title: r.group, items: [] }; groups.push(g); }
      g.items.push({ key: r.key, label: r.label, icon: r.icon });
    });
    groups.push({ title: 'System', items: [{ key: 'inspector', label: 'Database inspector', icon: 'db' }] });

    const side = $('sidebar');
    side.replaceChildren(
      h('div', { class: 'brand' }, h('span', { class: 'brand-mark' }), h('span', { class: 'brand-name' }, 'ARCADIA')),
      ...groups.map(g => h('div', { class: 'nav-group' },
        h('div', { class: 'nav-title' }, g.title),
        ...g.items.map(i => {
          const link = h('a', { class: 'nav-link', href: '#/' + i.key, 'data-key': i.key, title: i.label },
            icon(i.icon, 19), h('span', { class: 'nav-label' }, i.label));
          if (i.key === 'contact_messages') {
            const c = h('span', { class: 'nav-count', hidden: true }, '0'); unreadBadges.push(c); link.appendChild(c);
          }
          return link;
        }))),
      h('div', { class: 'sidebar-foot' },
        h('a', { class: 'nav-link', href: '../index.html', target: '_blank', rel: 'noopener', title: 'Open the live website' },
          icon('link', 19), h('span', { class: 'nav-label' }, 'View website')),
        h('button', { class: 'btn btn-ghost btn-sm collapse', style: { width: '100%', marginTop: '8px' }, 'aria-label': 'Collapse sidebar', onclick: toggleCollapse },
          icon('left', 16), h('span', { class: 'collapse-label' }, 'Collapse'))));

    if (localStorage.getItem('arcadia_admin_nav') === 'collapsed') appEl.classList.add('collapsed');
    $('menu-btn').replaceChildren(icon('menu', 20));
    $('menu-btn').onclick = () => appEl.classList.toggle('nav-open');
    $('scrim').onclick = () => appEl.classList.remove('nav-open');
    $('user-chip').replaceChildren(icon('shield', 15), h('span', { class: 't' }, user.email));
    $('demo-chip').hidden = !api.isDemo;
    const out = $('logout-btn');
    out.replaceChildren(icon('logout', 16), document.createTextNode(' Sign out'));
    out.onclick = async () => { await api.signOut(); toLogin(); };
  }
  function toggleCollapse() {
    appEl.classList.toggle('collapsed');
    try { localStorage.setItem('arcadia_admin_nav', appEl.classList.contains('collapsed') ? 'collapsed' : 'open'); } catch (e) { /* ignore */ }
  }
  function setUnread(n) {
    unreadBadges.forEach(b => { b.textContent = n > 99 ? '99+' : n; b.hidden = !n; });
  }

  function route() {
    const key = (location.hash.replace(/^#\/?/, '') || 'dashboard').split('?')[0];
    appEl.classList.remove('nav-open');
    document.querySelectorAll('.nav-link[data-key]').forEach(a => {
      const on = a.dataset.key === key;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    renderToken++;
    window.scrollTo(0, 0);
    if (key === 'dashboard') { $('page-title').textContent = 'Dashboard'; return renderDashboard(renderToken); }
    if (key === 'inspector') { $('page-title').textContent = 'Database inspector'; return renderInspector(renderToken); }
    const res = AD.resourceMap[key];
    if (res) { $('page-title').textContent = res.label; return renderResource(res, renderToken); }
    $('page-title').textContent = 'Not found';
    view.replaceChildren(h('div', { class: 'empty' }, icon('alert', 30), h('p', null, 'That page does not exist.'),
      h('a', { class: 'btn', href: '#/dashboard' }, 'Go to dashboard')));
  }

  /* ---------- shared bits ---------- */
  const BADGE = { active: 'green', published: 'green', paid: 'green', completed: 'green', read: 'green', draft: 'amber', pending: 'amber', unread: 'amber', shipped: 'blue', cancelled: 'red', admin: 'purple' };
  const badge = (text, cls) => h('span', { class: 'badge ' + (cls !== undefined ? cls : (BADGE[String(text).toLowerCase()] || '')) + (/\d/.test(String(text)) ? ' nocap' : '') }, text);

  function skeletonRows(cols, rows) {
    return h('div', { class: 'table-wrap', 'aria-busy': 'true', 'aria-label': 'Loading' },
      h('table', { class: 'data' },
        h('tbody', null, Array.from({ length: rows }, () => h('tr', null,
          Array.from({ length: cols }, (_, i) => h('td', null, h('span', { class: 'skel', style: { height: '14px', width: (i === 0 ? '40px' : (50 + (i * 17) % 40) + '%') } }))))))));
  }
  function errorCard(err, retry) {
    return h('div', { class: 'card', style: { textAlign: 'center' } },
      h('div', { class: 'empty' }, icon('alert', 30), h('p', null, AD.friendlyError(err))),
      h('button', { class: 'btn', onclick: retry }, icon('refresh', 16), 'Try again'));
  }

  /* ======================================================================
     3. DASHBOARD
     ====================================================================== */
  async function renderDashboard(token) {
    const kpiHost = h('div', { class: 'grid-kpi' }, Array.from({ length: 8 }, () =>
      h('div', { class: 'card kpi' }, h('span', { class: 'skel', style: { width: '44px', height: '44px', borderRadius: '11px' } }),
        h('div', { style: { flex: 1 } }, h('span', { class: 'skel', style: { height: '24px', width: '60%', marginBottom: '8px' } }), h('span', { class: 'skel', style: { height: '12px', width: '80%' } })))));
    const lower = h('div', { class: 'grid-2' });
    const refresh = () => renderDashboard(++renderToken);
    view.replaceChildren(
      h('div', { class: 'page-head' }, h('div', null, h('h2', null, 'Overview'), h('p', null, 'Live numbers from your database.')),
        h('button', { class: 'btn', onclick: refresh }, icon('refresh', 16), 'Refresh')),
      kpiHost, lower);
    try {
      const [d, log] = await Promise.all([api.dashboard(), api.listLog({ pageSize: 8 })]);
      if (token !== renderToken) return;
      setUnread(Number(d.messages_unread) || 0);
      const kpi = (label, value, sub, ic, color, href) => h(href ? 'a' : 'div', { class: 'card kpi', href },
        h('div', { class: 'kpi-ico ' + color }, icon(ic, 22)),
        h('div', null, h('div', { class: 'kpi-num' + (String(value).length > 9 ? ' sm' : '') }, value), h('div', { class: 'kpi-label' }, label), sub && h('div', { class: 'kpi-sub' }, sub)));
      kpiHost.replaceChildren(
        kpi('Products', AD.fmtNum(d.products_total), `${d.products_active} active, ${d.products_draft} draft`, 'box', '', '#/products'),
        kpi('Low stock', AD.fmtNum(d.low_stock), `${LOW} units or fewer`, 'alert', d.low_stock > 0 ? 'red' : 'green', '#/products'),
        kpi('Orders', AD.fmtNum(d.orders_total), `${d.orders_pending} pending`, 'cart', 'blue', '#/orders'),
        kpi('Revenue', AD.fmtMoney(d.revenue), 'Paid, shipped and completed', 'trend', 'green', '#/orders'),
        kpi('Users', AD.fmtNum(d.users_total), null, 'users', 'purple', '#/users'),
        kpi('Newsletter', AD.fmtNum(d.subscribers_active), 'active subscribers', 'mail', 'teal', '#/newsletter_subscribers'),
        kpi('Unread messages', AD.fmtNum(d.messages_unread), null, 'inbox', d.messages_unread > 0 ? 'red' : 'green', '#/contact_messages'),
        kpi('News articles', AD.fmtNum(d.articles_published), `${d.articles_draft} drafts`, 'news', '', '#/news_articles'));

      const statuses = ['pending', 'paid', 'shipped', 'completed', 'cancelled'];
      const by = d.orders_by_status || {};
      const max = Math.max(1, ...statuses.map(s => Number(by[s]) || 0));
      const colors = { pending: 'var(--amber)', paid: 'var(--green)', shipped: 'var(--blue)', completed: 'var(--teal)', cancelled: 'var(--red)' };
      const low = d.low_stock_items || [];
      lower.replaceChildren(
        h('div', { class: 'card' }, h('h3', null, icon('cart', 18), 'Orders by status'),
          statuses.map(s => h('div', { class: 'bar-row' }, h('span', null, s.charAt(0).toUpperCase() + s.slice(1)),
            h('div', { class: 'bar-track' }, h('div', { class: 'bar-fill', style: { width: ((Number(by[s]) || 0) / max * 100) + '%', background: colors[s] } })),
            h('strong', null, String(by[s] || 0))))),
        h('div', { class: 'card' }, h('h3', null, icon('alert', 18), 'Low-stock alerts'),
          low.length ? low.map(p => h('div', { class: 'list-row' }, h('div', { class: 'grow' }, h('div', null, p.title)), badge(p.stock + ' left', p.stock === 0 ? 'red' : 'amber'),
            h('a', { class: 'btn btn-sm', href: '#/products' }, 'Manage')))
            : h('div', { class: 'empty' }, icon('check', 28), h('p', null, 'All products are well stocked.'))),
        h('div', { class: 'card', style: { gridColumn: '1 / -1' } }, h('h3', null, icon('clock', 18), 'Recent admin activity',
          h('a', { href: '#/inspector', style: { marginLeft: 'auto', fontSize: '13px' } }, 'See all')),
          log.rows.length ? log.rows.map(l => h('div', { class: 'list-row' },
            badge(l.action, l.action === 'delete' ? 'red' : l.action === 'create' ? 'green' : l.action === 'update' ? 'blue' : ''),
            h('div', { class: 'grow' }, h('div', null, `${l.table_name}${l.record_id ? ' #' + l.record_id : ''}`), h('div', { class: 'muted', style: { fontSize: '12px' } }, l.actor_email || '')),
            h('span', { class: 'muted', style: { fontSize: '12px' } }, AD.fmtDateTime(l.created_at))))
            : h('div', { class: 'empty' }, h('p', null, 'No activity yet.'))));
    } catch (e) {
      if (token !== renderToken) return;
      handleError(e, 'dashboard');
      kpiHost.replaceChildren(); lower.replaceChildren(errorCard(e, refresh));
    }
  }

  /* ======================================================================
     4. TABLE VIEW (one generic implementation for every resource)
     ====================================================================== */
  const lookupCache = {};
  async function getLookup(table) {
    if (!lookupCache[table]) lookupCache[table] = await api.lookup(table);
    return lookupCache[table];
  }

  function cellNode(col, row) {
    const v = col.get ? col.get(row) : row[col.key];
    switch (col.type) {
      case 'image': {
        const src = AD.imgSrc(v);
        if (!src) return h('span', { class: 'thumb empty-thumb' }, icon('box', 18));
        const img = h('img', { class: 'thumb', src, alt: '', loading: 'lazy' });
        img.addEventListener('error', () => img.replaceWith(h('span', { class: 'thumb empty-thumb', title: 'Image not found' }, icon('alert', 18))));
        return img;
      }
      case 'money': return AD.fmtMoney(v);
      case 'date': return AD.fmtDate(v);
      case 'number': return AD.fmtNum(v);
      case 'orderno': return '#' + v;
      case 'stock': return Number(v) <= LOW ? badge(`${v} left`, Number(v) === 0 ? 'red' : 'amber') : AD.fmtNum(v);
      case 'badge': return badge(v);
      case 'activeflag': return badge(v ? 'active' : 'unsubscribed', v ? 'green' : '');
      case 'readflag': return badge(v ? 'read' : 'unread', v ? 'green' : 'amber');
      default: {
        const s = v === null || v === undefined || v === '' ? '-' : String(v);
        const out = col.clamp ? AD.truncate(s, col.clamp) : s;
        return s !== out ? h('span', { title: s }, out) : out;
      }
    }
  }

  function renderResource(res, token) {
    const st = { page: 1, pageSize: cfg.PAGE_SIZE || 10, search: '', filters: {}, from: '', to: '', sort: Object.assign({}, res.defaultSort) };
    const tableHost = h('div'), pagerHost = h('div');
    const subtitle = h('p', null, 'Loading...');
    const canCreate = res.canCreate !== false;

    /* ----- toolbar ----- */
    const searchInput = h('input', { class: 'input', type: 'search', placeholder: res.searchHint || `Search ${res.label.toLowerCase()}...`, 'aria-label': 'Search' });
    searchInput.addEventListener('input', AD.debounce(() => { st.search = searchInput.value.trim(); st.page = 1; load(); }, 300));
    const filterEls = [];
    (res.filters || []).forEach(f => {
      const sel = h('select', { class: 'input', 'aria-label': f.label }, h('option', { value: '' }, f.label));
      const fill = (opts) => opts.forEach(o => sel.appendChild(h('option', { value: String(o.value) }, o.label)));
      if (f.lookup) getLookup(f.lookup).then(rows => { if (token === renderToken) fill(rows.map(r => ({ value: r.id, label: r.name }))); }).catch(e => handleError(e, 'filter lookup'));
      else fill(f.options);
      sel.addEventListener('change', () => { st.filters[f.key] = sel.value; st.page = 1; load(); });
      filterEls.push(sel);
    });
    let fromEl = null, toEl = null;
    if (res.dateFilter) {
      fromEl = h('input', { class: 'input', type: 'date', 'aria-label': res.dateFilter.label + ' from' });
      toEl = h('input', { class: 'input', type: 'date', 'aria-label': res.dateFilter.label + ' to' });
      fromEl.addEventListener('change', () => { st.from = fromEl.value; st.page = 1; load(); });
      toEl.addEventListener('change', () => { st.to = toEl.value; st.page = 1; load(); });
    }
    const clearBtn = h('button', { class: 'btn btn-ghost btn-sm', onclick: () => {
      st.search = ''; st.filters = {}; st.from = ''; st.to = ''; st.page = 1;
      searchInput.value = ''; filterEls.forEach(s => { s.value = ''; }); if (fromEl) { fromEl.value = ''; toEl.value = ''; }
      load();
    } }, icon('x', 14), 'Clear');
    const toolbar = h('div', { class: 'toolbar' },
      h('div', { class: 'search' }, icon('search', 16), searchInput),
      ...filterEls,
      res.dateFilter && h('span', { class: 'date-wrap' }, res.dateFilter.label, fromEl, '-', toEl),
      clearBtn);

    view.replaceChildren(
      h('div', { class: 'page-head' },
        h('div', null, h('h2', null, res.label), subtitle),
        h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
          h('button', { class: 'btn', id: 'btn-export', onclick: exportCsv }, icon('download', 16), 'Export CSV'),
          canCreate && h('button', { class: 'btn btn-primary', id: 'btn-add', onclick: () => openForm(res, null, load) }, icon('plus', 16), `Add ${res.singular}`))),
      toolbar, tableHost, pagerHost);

    /* ----- data loading ----- */
    const colCount = res.columns.length + 1;
    async function load() {
      tableHost.replaceChildren(skeletonRows(colCount, Math.min(st.pageSize, 8)));
      try {
        const { rows, total } = await api.list(res, st);
        if (token !== renderToken) return;
        const pages = Math.max(1, Math.ceil(total / st.pageSize));
        if (st.page > pages) { st.page = pages; return load(); }      // e.g. deleted the last row of the last page
        subtitle.textContent = `${AD.fmtNum(total)} ${total === 1 ? res.singular : res.label.toLowerCase()}`;
        renderTable(rows);
        renderPager(total, pages);
      } catch (e) {
        if (token !== renderToken) return;
        handleError(e, 'list ' + res.table);
        tableHost.replaceChildren(errorCard(e, load)); pagerHost.replaceChildren();
      }
    }

    function renderTable(rows) {
      if (!rows.length) {
        const filtering = st.search || st.from || st.to || Object.values(st.filters).some(Boolean);
        tableHost.replaceChildren(h('div', { class: 'table-wrap' }, h('div', { class: 'empty' }, icon('search', 30),
          h('p', null, filtering ? `No ${res.label.toLowerCase()} match your search or filters.` : `No ${res.label.toLowerCase()} yet.`),
          filtering ? h('button', { class: 'btn btn-sm', onclick: () => clearBtn.click() }, 'Clear filters')
            : (canCreate ? h('button', { class: 'btn btn-primary btn-sm', onclick: () => openForm(res, null, load) }, `Add ${res.singular}`) : null))));
        return;
      }
      const head = h('tr', null,
        res.columns.map(c => {
          if (!c.sort) return h('th', { scope: 'col' }, c.label);
          const on = st.sort.col === c.sort;
          return h('th', { scope: 'col', 'aria-sort': on ? (st.sort.asc ? 'ascending' : 'descending') : 'none' },
            h('button', { onclick: () => { st.sort = { col: c.sort, asc: on ? !st.sort.asc : true }; st.page = 1; load(); } },
              c.label, on ? (st.sort.asc ? ' ▲' : ' ▼') : ''));
        }),
        h('th', { scope: 'col', style: { textAlign: 'right' } }, 'Actions'));
      const body = rows.map(row => {
        const isSelf = res.table === 'users' && user && String(row.id) === String(user.id);
        const name = row.title || row.name || row.full_name || row.subject || row.email || '#' + row.id;
        const actions = h('div', { class: 'actions' },
          h('button', { class: 'icon-btn', title: res.editLabel || 'Edit', 'aria-label': `${res.editLabel || 'Edit'} ${name}`, onclick: () => openForm(res, row, load) }, icon('edit', 17)),
          res.toggle && h('button', { class: 'icon-btn', title: toggleLabel(res, row), 'aria-label': `${toggleLabel(res, row)}: ${name}`, onclick: (ev) => doToggle(res, row, ev.currentTarget) }, icon('toggle', 17)),
          h('button', { class: 'icon-btn danger', title: isSelf ? "You can't delete yourself" : 'Delete', 'aria-label': `Delete ${name}`, disabled: isSelf, onclick: () => doDelete(res, row, name) }, icon('trash', 17)));
        return h('tr', null,
          res.columns.map(c => h('td', { class: (c.type === 'strong' ? 'strong ' : '') + (['money', 'number', 'stock', 'orderno'].includes(c.type) ? 'num' : '') }, cellNode(c, row))),
          h('td', null, actions));
      });
      tableHost.replaceChildren(h('div', { class: 'table-wrap' }, h('table', { class: 'data' }, h('thead', null, head), h('tbody', null, body))));
    }

    function renderPager(total, pages) {
      if (!total) { pagerHost.replaceChildren(); return; }
      const from = (st.page - 1) * st.pageSize + 1, to = Math.min(total, st.page * st.pageSize);
      const go = (p) => { st.page = Math.min(Math.max(1, p), pages); load(); };
      const nums = [];
      for (let p = 1; p <= pages; p++) if (p === 1 || p === pages || Math.abs(p - st.page) <= 1) nums.push(p);
      const btns = [];
      nums.forEach((p, i) => {
        if (i && p - nums[i - 1] > 1) btns.push(h('span', { class: 'muted' }, '...'));
        btns.push(h('button', { class: 'page-btn' + (p === st.page ? ' on' : ''), 'aria-label': 'Page ' + p, 'aria-current': p === st.page ? 'page' : null, onclick: () => go(p) }, String(p)));
      });
      const sizeSel = h('select', { class: 'input', 'aria-label': 'Rows per page', style: { minWidth: '0', padding: '5px 24px 5px 8px' } },
        [10, 25, 50].map(n => h('option', { value: n, selected: n === st.pageSize }, n + ' / page')));
      sizeSel.addEventListener('change', () => { st.pageSize = Number(sizeSel.value); st.page = 1; load(); });
      pagerHost.replaceChildren(h('div', { class: 'pager' },
        h('span', null, `Showing ${from}-${to} of ${AD.fmtNum(total)}`),
        h('div', { class: 'pager-btns' }, sizeSel,
          h('button', { class: 'page-btn', 'aria-label': 'Previous page', disabled: st.page <= 1, onclick: () => go(st.page - 1) }, icon('left', 16)),
          btns,
          h('button', { class: 'page-btn', 'aria-label': 'Next page', disabled: st.page >= pages, onclick: () => go(st.page + 1) }, icon('right', 16)))));
    }

    /* ----- row actions ----- */
    function toggleLabel(r, row) {
      const t = r.toggle, i = t.cycle.findIndex(v => v === row[t.field]);
      const next = t.cycle[(i + 1) % t.cycle.length];
      return t.labels[String(next)];
    }
    async function doToggle(r, row, btn) {
      const t = r.toggle, i = t.cycle.findIndex(v => v === row[t.field]);
      const next = t.cycle[(i + 1) % t.cycle.length];
      btn.disabled = true;
      try {
        await api.update(r, row.id, { [t.field]: next });
        api.log('update', r.table, row.id, { [t.field]: next });
        toast('success', `${cap(r.singular)} updated.`);
        if (r.key === 'contact_messages') refreshUnread();
        load();
      } catch (e) { handleError(e, 'toggle ' + r.table); btn.disabled = false; }
    }
    async function doDelete(r, row, name) {
      const ok = await AD.confirm({
        title: `Delete this ${r.singular}?`, danger: true, confirmText: 'Delete',
        message: `"${AD.truncate(name, 70)}" will be permanently removed. This cannot be undone.` + (r.deleteNote ? ' ' + r.deleteNote : '')
      });
      if (!ok) return;
      try {
        await api.remove(r, row.id);
        api.log('delete', r.table, row.id, { name: AD.truncate(name, 80) });
        toast('success', `${r.singular.charAt(0).toUpperCase() + r.singular.slice(1)} deleted.`);
        if (r.key === 'contact_messages') refreshUnread();
        load();
      } catch (e) { handleError(e, 'delete ' + r.table); }
    }
    async function exportCsv() {
      const btn = $('btn-export'); btn.disabled = true;
      try {
        const rows = await api.getAll(res, st);
        if (!rows.length) { toast('info', 'Nothing to export with the current filters.'); return; }
        const d = new Date(), p = (n) => String(n).padStart(2, '0');
        AD.download(`arcadia-${res.table}-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}.csv`, AD.toCSV(rows));
        api.log('export', res.table, null, { rows: rows.length });
        toast('success', `Exported ${rows.length} ${rows.length === 1 ? res.singular : res.label.toLowerCase()}.`);
      } catch (e) { handleError(e, 'export ' + res.table); } finally { btn.disabled = false; }
    }
    load();
  }

  async function refreshUnread() {
    try { const d = await api.dashboard(); setUnread(Number(d.messages_unread) || 0); } catch (e) { /* badge is optional */ }
  }

  /* ======================================================================
     5. ADD / EDIT DRAWER (one generic form for every resource)
     ====================================================================== */
  const IMG_OK = /^(https?:\/\/\S+|data:image\/\S+|[\w\-./ ]+\.(png|jpe?g|gif|webp|svg|avif))$/i;
  const URL_OK = /^https?:\/\/\S+$/i;
  const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  async function openForm(res, row, onSaved) {
    const editing = !!row;
    const base = editing ? row : Object.assign({}, res.defaults);
    const fields = res.fields;
    const isSelf = res.table === 'users' && editing && user && String(row.id) === String(user.id);
    const controls = {}, wrappers = {};

    // load dropdown data first so the form opens fully populated
    const tables = [...new Set(fields.filter(f => f.lookup).map(f => f.lookup))];
    try { await Promise.all(tables.map(getLookup)); } catch (e) { return handleError(e, 'form lookup'); }

    const grid = h('div', { class: 'form-grid' });
    fields.forEach(f => {
      const id = `f-${res.key}-${f.key}`;
      const raw = f.get ? f.get(base) : base[f.key];
      let el;
      if (f.type === 'textarea') {
        el = h('textarea', { class: 'input', id, rows: f.rows || 4 }); el.value = raw ?? '';
      } else if (f.type === 'select' || f.type === 'bool') {
        el = h('select', { class: 'input', id, style: { width: '100%' } });
        if (f.type === 'select' && !editing && f.required) el.appendChild(h('option', { value: '' }, 'Choose...'));
        if (f.type === 'select' && !editing && !f.required) el.appendChild(h('option', { value: '' }, 'None'));
        const opts = f.lookup ? getLookupSync(f.lookup).map(r => ({ value: r.id, label: r.name })) : f.options;
        opts.forEach(o => el.appendChild(h('option', { value: String(o.value) }, o.label)));
        el.value = raw === null || raw === undefined ? '' : String(raw);
      } else if (f.type === 'datetime') {
        el = h('input', { class: 'input', id, type: 'datetime-local' });
        el.value = AD.toLocalInput(raw || (editing ? '' : new Date().toISOString()));
      } else if (f.type === 'number') {
        el = h('input', { class: 'input', id, type: 'number', step: f.step || 'any', min: f.minValue, max: f.maxValue, inputmode: 'decimal' });
        el.value = raw ?? '';
      } else {
        el = h('input', { class: 'input', id, type: f.type === 'email' ? 'email' : 'text', maxlength: f.max, autocomplete: 'off' });
        el.value = raw ?? '';
      }
      if (f.readonly || (f.selfLock && isSelf)) { el.disabled = f.type === 'select' || f.type === 'bool'; el.readOnly = true; }
      controls[f.key] = el;

      const err = h('div', { class: 'err', id: id + '-err', role: 'alert' });
      const wrap = h('div', { class: 'field' + (f.wide ? ' wide' : ''), },
        h('label', { for: id }, f.label, f.required && !f.readonly ? h('span', { class: 'req', 'aria-hidden': 'true' }, '*') : null), el);
      if (f.type === 'image') {
        const img = h('img', { alt: 'Image preview' }), hint = h('span', { class: 'hint' }, 'Preview appears here');
        const prev = h('div', { class: 'preview' }, img, hint);
        const upd = () => {
          const src = AD.imgSrc(el.value);
          if (!src || !IMG_OK.test(el.value.trim())) { img.removeAttribute('src'); img.style.visibility = 'hidden'; hint.textContent = el.value.trim() ? 'Not a valid image address' : 'No image'; return; }
          img.style.visibility = 'visible'; img.src = src; hint.textContent = 'Preview';
        };
        img.addEventListener('error', () => { img.style.visibility = 'hidden'; hint.textContent = 'Image could not be loaded'; });
        el.addEventListener('input', AD.debounce(upd, 250)); upd();
        wrap.appendChild(prev);
      }
      const helpText = (f.selfLock && isSelf) ? "You can't change your own role." : f.help;
      if (helpText) wrap.appendChild(h('div', { class: 'help' }, helpText));
      wrap.appendChild(err);
      wrappers[f.key] = { wrap, err };
      grid.appendChild(wrap);
    });

    const saveBtn = h('button', { class: 'btn btn-primary', type: 'submit', form: 'res-form' }, editing ? (res.editLabel === 'View' ? 'Save status' : 'Save changes') : `Add ${res.singular}`);
    const cancelBtn = h('button', { class: 'btn btn-ghost', type: 'button' }, 'Cancel');
    const form = h('form', { id: 'res-form', novalidate: true }, grid);
    const title = editing ? (res.editLabel === 'View' ? `${res.singular.charAt(0).toUpperCase() + res.singular.slice(1)} details` : `Edit ${res.singular}`) : `Add ${res.singular}`;
    const panel = h('div', { class: 'drawer-panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('div', { class: 'drawer-head' }, h('h3', null, title.charAt(0).toUpperCase() + title.slice(1)),
        h('button', { class: 'icon-btn', 'aria-label': 'Close', type: 'button', onclick: () => close() }, icon('x', 18))),
      h('div', { class: 'drawer-body' }, form),
      h('div', { class: 'drawer-foot' }, cancelBtn, saveBtn));
    const close = AD.openLayer(panel, 'drawer');
    cancelBtn.onclick = () => close();

    /** Validate every field; returns {values, errors} */
    function collect() {
      const values = {}, errors = {};
      fields.forEach(f => {
        if (f.readonly || (f.selfLock && isSelf)) return;
        const el = controls[f.key];
        let v = typeof el.value === 'string' ? el.value.trim() : el.value;
        const empty = v === '';
        if (empty) {
          if (f.required) { errors[f.key] = 'This field is required.'; return; }
          values[f.key] = f.nullable || f.type === 'select' || f.type === 'datetime' ? null : '';
          if (f.type === 'bool') values[f.key] = null;
          return;
        }
        if (f.type === 'number') {
          const n = Number(v);
          if (!Number.isFinite(n)) { errors[f.key] = 'Enter a number.'; return; }
          if (f.integer && !Number.isInteger(n)) { errors[f.key] = 'Use a whole number.'; return; }
          if (f.minValue !== undefined && n < f.minValue) { errors[f.key] = `Must be ${f.minValue} or more.`; return; }
          if (f.maxValue !== undefined && n > f.maxValue) { errors[f.key] = `Must be ${f.maxValue} or less.`; return; }
          values[f.key] = n; return;
        }
        if (f.type === 'select') { values[f.key] = f.numeric ? Number(v) : v; return; }
        if (f.type === 'bool') { values[f.key] = v === 'true'; return; }
        if (f.type === 'datetime') {
          const d = new Date(v);
          if (isNaN(d)) { errors[f.key] = 'Enter a valid date and time.'; return; }
          values[f.key] = d.toISOString(); return;
        }
        if (f.min && v.length < f.min) { errors[f.key] = `Use at least ${f.min} characters.`; return; }
        const maxLen = f.max || f.maxLength;
        if (maxLen && v.length > maxLen) { errors[f.key] = `Use at most ${maxLen} characters (now ${v.length}).`; return; }
        if (f.type === 'email' && !EMAIL_OK.test(v)) { errors[f.key] = 'Enter a valid email address.'; return; }
        if (f.type === 'url' && !URL_OK.test(v)) { errors[f.key] = 'Use a full address starting with http:// or https://'; return; }
        if (f.type === 'image' && !IMG_OK.test(v)) { errors[f.key] = 'Use https://... or a site path like assets/images/photo.jpg'; return; }
        values[f.key] = v;
      });
      return { values, errors };
    }

    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const { values, errors } = collect();
      Object.entries(wrappers).forEach(([k, w]) => { w.err.textContent = errors[k] || ''; w.wrap.classList.toggle('invalid', !!errors[k]); });
      const bad = Object.keys(errors)[0];
      if (bad) { controls[bad].focus(); toast('error', 'Please fix the highlighted fields.'); return; }

      saveBtn.disabled = true; cancelBtn.disabled = true;
      const label = saveBtn.textContent;
      saveBtn.replaceChildren(h('span', { class: 'spinner' }), ' Saving...');
      try {
        let saved;
        if (editing) saved = await api.update(res, row.id, values);
        else saved = await api.create(res, values);
        api.log(editing ? 'update' : 'create', res.table, saved && saved.id !== undefined ? saved.id : (row && row.id), summarize(res, row, values));
        toast('success', editing ? `${cap(res.singular)} updated.` : `${cap(res.singular)} added.`);
        if (res.key === 'contact_messages') refreshUnread();
        close();
        if (onSaved) onSaved();
      } catch (e) {
        handleError(e, (editing ? 'update ' : 'create ') + res.table);
        saveBtn.disabled = false; cancelBtn.disabled = false; saveBtn.textContent = label;
      }
    });
  }
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  function getLookupSync(table) { return lookupCache[table] || []; }
  /** Short description of what changed, stored in the activity log (long text is not copied) */
  function summarize(res, oldRow, values) {
    const out = {};
    Object.entries(values).forEach(([k, v]) => {
      const f = res.fields.find(x => x.key === k);
      if (oldRow && String(oldRow[k] ?? '') === String(v ?? '')) return;
      out[k] = (f && f.type === 'textarea') ? '(text changed)' : (typeof v === 'string' ? AD.truncate(v, 80) : v);
    });
    return out;
  }

  /* ======================================================================
     6. INSPECTOR: raw records, activity log, session errors
     ====================================================================== */
  function renderInspector(token) {
    let tab = 'raw', rawKey = 'products', logPage = 1;
    const body = h('div');
    const tabsEl = h('div', { class: 'tabs', role: 'tablist' });
    const draw = () => {
      tabsEl.replaceChildren(...[['raw', 'Raw data'], ['log', 'Activity log'], ['err', `Session errors (${AD.errors.length})`]].map(([k, l]) =>
        h('button', { class: 'tab' + (tab === k ? ' on' : ''), role: 'tab', 'aria-selected': String(tab === k), onclick: () => { tab = k; draw(); } }, l)));
      if (tab === 'raw') drawRaw(); else if (tab === 'log') drawLog(); else drawErr();
    };

    async function drawRaw() {
      const res = AD.resourceMap[rawKey];
      const sel = h('select', { class: 'input', 'aria-label': 'Table' },
        AD.resources.map(r => h('option', { value: r.key, selected: r.key === rawKey }, r.table)));
      sel.addEventListener('change', () => { rawKey = sel.value; drawRaw(); });
      const pre = h('pre', { class: 'json', tabindex: '0', 'aria-label': 'Raw JSON' }, 'Loading...');
      const count = h('span', { class: 'muted' }, '');
      let rows = [];
      const copy = async () => {
        try { await navigator.clipboard.writeText(JSON.stringify(rows, null, 2)); toast('success', 'JSON copied.'); }
        catch (e) { toast('error', 'Could not copy. Select the text and press Ctrl+C.'); }
      };
      const exp = async () => {
        try {
          const all = await api.getAll(res, {});
          if (!all.length) return toast('info', 'This table is empty.');
          AD.download(`arcadia-${res.table}-raw.csv`, AD.toCSV(all));
          api.log('export', res.table, null, { rows: all.length, source: 'inspector' });
          toast('success', `Exported ${all.length} rows.`);
        } catch (e) { handleError(e, 'inspector export'); }
      };
      body.replaceChildren(
        h('div', { class: 'toolbar' }, sel, count, h('div', { class: 'spacer' }),
          h('button', { class: 'btn btn-sm', onclick: drawRaw }, icon('refresh', 15), 'Refresh'),
          h('button', { class: 'btn btn-sm', onclick: copy }, icon('copy', 15), 'Copy JSON'),
          h('button', { class: 'btn btn-sm', onclick: exp }, icon('download', 15), 'Export CSV')), pre);
      try {
        const r = await api.list(res, { page: 1, pageSize: 50 });
        if (token !== renderToken || tab !== 'raw') return;
        rows = r.rows;
        count.textContent = `Showing ${r.rows.length} of ${AD.fmtNum(r.total)} rows`;
        pre.textContent = r.rows.length ? JSON.stringify(r.rows, null, 2) : '[]   (no rows)';
      } catch (e) { handleError(e, 'inspector'); pre.textContent = 'Could not load: ' + AD.friendlyError(e); }
    }

    async function drawLog() {
      body.replaceChildren(skeletonRows(5, 6));
      try {
        const r = await api.listLog({ page: logPage, pageSize: 25 });
        if (token !== renderToken || tab !== 'log') return;
        const pages = Math.max(1, Math.ceil(r.total / 25));
        const exp = async () => {
          try {
            const all = await api.listLog({ page: 1, pageSize: 1000 });
            AD.download('arcadia-activity-log.csv', AD.toCSV(all.rows));
            toast('success', `Exported ${all.rows.length} log entries.`);
          } catch (e) { handleError(e, 'log export'); }
        };
        body.replaceChildren(
          h('div', { class: 'toolbar' }, h('span', { class: 'muted' }, `${AD.fmtNum(r.total)} entries. Every create, edit, delete, export and sign-in is recorded here.`),
            h('div', { class: 'spacer' }), h('button', { class: 'btn btn-sm', onclick: exp }, icon('download', 15), 'Export CSV')),
          r.rows.length ? h('div', { class: 'table-wrap' }, h('table', { class: 'data' },
            h('thead', null, h('tr', null, ['When', 'Admin', 'Action', 'Table', 'Record', 'Details'].map(x => h('th', { scope: 'col' }, x)))),
            h('tbody', null, r.rows.map(l => h('tr', null,
              h('td', null, AD.fmtDateTime(l.created_at)), h('td', null, l.actor_email || '-'),
              h('td', null, badge(l.action, l.action === 'delete' ? 'red' : l.action === 'create' ? 'green' : l.action === 'update' ? 'blue' : '')),
              h('td', null, l.table_name), h('td', null, l.record_id || '-'),
              h('td', { title: l.details ? JSON.stringify(l.details) : '' }, l.details ? AD.truncate(JSON.stringify(l.details), 70) : '-'))))))
            : h('div', { class: 'empty' }, h('p', null, 'No activity recorded yet.')),
          h('div', { class: 'pager' }, h('span', null, `Page ${logPage} of ${pages}`),
            h('div', { class: 'pager-btns' },
              h('button', { class: 'page-btn', 'aria-label': 'Previous page', disabled: logPage <= 1, onclick: () => { logPage--; drawLog(); } }, icon('left', 16)),
              h('button', { class: 'page-btn', 'aria-label': 'Next page', disabled: logPage >= pages, onclick: () => { logPage++; drawLog(); } }, icon('right', 16)))));
      } catch (e) { handleError(e, 'log'); body.replaceChildren(errorCard(e, drawLog)); }
    }

    function drawErr() {
      body.replaceChildren(h('div', { class: 'card' },
        h('div', { class: 'toolbar' }, h('span', { class: 'muted' }, 'Database and login errors from this browser session (cleared when you close the tab).'),
          h('div', { class: 'spacer' }), h('button', { class: 'btn btn-sm', onclick: () => { AD.errors.length = 0; draw(); } }, 'Clear')),
        AD.errors.length ? AD.errors.map(e => h('div', { class: 'err-row' },
          h('div', null, h('strong', null, e.context), ' ', e.code && h('code', null, e.code)),
          h('div', null, e.message), h('div', { class: 'muted', style: { fontSize: '12px' } }, AD.fmtDateTime(e.at))))
          : h('div', { class: 'empty' }, icon('check', 28), h('p', null, 'No errors this session.'))));
    }

    view.replaceChildren(
      h('div', { class: 'page-head' }, h('div', null, h('h2', null, 'Database inspector'),
        h('p', null, 'Look at the raw records, see who changed what, and download your data.'))),
      tabsEl, body);
    draw();
  }

  boot();
})(window.AD);
