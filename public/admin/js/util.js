/* ==========================================================================
   UTILITIES: DOM builder (XSS-safe), icons, toasts, dialogs, formatting, CSV
   Everything shown on screen is created with textContent, never with raw HTML
   built from database values, so stored data cannot inject scripts.
   ========================================================================== */
window.AD = window.AD || {};
(function (AD) {
  'use strict';

  /** Tiny DOM builder: h('div', {class:'x', onclick:fn}, 'text', childNode) */
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;            // ONLY for static icon markup
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    const add = (c) => {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) c.forEach(add);
      else el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
    };
    kids.forEach(add);
    return el;
  }
  AD.h = h;

  /* ---------- icons (Feather-style strokes, static trusted markup) ---------- */
  const P = {
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
    box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"/>',
    tag: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><path d="M7 7h.01"/>',
    layers: '<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>',
    news: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8M15 18h-5M10 6h8v4h-8V6z"/>',
    folder: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    mail: '<path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M22 6l-10 7L2 6"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    db: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/>',
    refresh: '<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
    menu: '<path d="M3 12h18M3 6h18M3 18h18"/>',
    left: '<path d="M15 18l-6-6 6-6"/>',
    right: '<path d="M9 18l6-6-6-6"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    toggle: '<rect x="1" y="5" width="22" height="14" rx="7"/><circle cx="16" cy="12" r="3"/>',
    trend: '<path d="M23 6l-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'
  };
  AD.icon = (name, size) => h('span', {
    class: 'ico', 'aria-hidden': 'true',
    html: `<svg viewBox="0 0 24 24" width="${size || 18}" height="${size || 18}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[name] || ''}</svg>`
  });

  /* ---------- formatting ---------- */
  AD.fmtMoney = (n) => (n === null || n === undefined || n === '') ? '-' : 'Rp ' + Math.round(Number(n)).toLocaleString('id-ID');
  AD.fmtNum = (n) => Number(n || 0).toLocaleString('en-US');
  AD.fmtDate = (v) => {
    if (!v) return '-';
    const d = new Date(v); if (isNaN(d)) return '-';
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };
  AD.fmtDateTime = (v) => {
    if (!v) return '-';
    const d = new Date(v); if (isNaN(d)) return '-';
    return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };
  AD.toLocalInput = (v) => {               // ISO -> value for <input type=datetime-local>
    if (!v) return '';
    const d = new Date(v); if (isNaN(d)) return '';
    const p = (x) => String(x).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  };
  AD.truncate = (s, n) => { s = String(s ?? ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  /** Image path as seen from /admin/: site-relative paths need ../ in front */
  AD.imgSrc = (u) => {
    u = String(u || '').trim();
    if (!u) return '';
    if (/^(https?:|data:image\/|\/\/)/i.test(u)) return u;
    if (u.startsWith('/')) return u;
    return '../' + u.replace(/^\.\//, '');
  };
  AD.debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  /* ---------- toasts ---------- */
  AD.toast = (type, message, ms) => {
    const box = document.getElementById('toasts'); if (!box) return;
    const icon = type === 'success' ? 'check' : type === 'error' ? 'alert' : 'info';
    const t = h('div', { class: 'toast ' + type, role: type === 'error' ? 'alert' : 'status' },
      AD.icon(icon, 18), h('span', { class: 'toast-msg' }, message),
      h('button', { class: 'toast-x', 'aria-label': 'Dismiss', onclick: () => t.remove() }, AD.icon('x', 14)));
    box.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 250); }, ms || (type === 'error' ? 6000 : 3500));
  };

  /* ---------- modal / drawer shell ---------- */
  AD.openLayer = (node, kind) => {
    const root = document.getElementById('layers');
    const lastFocus = document.activeElement;
    const back = h('div', { class: 'backdrop ' + (kind || 'modal') }, node);
    const close = () => {
      back.remove(); document.removeEventListener('keydown', onKey);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { close(); if (node._onClose) node._onClose(); }
      if (e.key === 'Tab') {                                    // basic focus trap
        const f = [...node.querySelectorAll('button,[href],input,select,textarea')].filter(x => !x.disabled && x.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    back.addEventListener('mousedown', (e) => { if (e.target === back) { close(); if (node._onClose) node._onClose(); } });
    document.addEventListener('keydown', onKey);
    root.appendChild(back);
    const focusable = node.querySelector('input:not([readonly]):not([disabled]),select:not([disabled]),textarea:not([readonly]),button.btn-primary,button');
    if (focusable) setTimeout(() => focusable.focus(), 30);
    return close;
  };

  /** Confirmation dialog -> Promise<boolean> */
  AD.confirm = ({ title, message, confirmText, danger }) => new Promise((resolve) => {
    let close;
    const done = (v) => { close(); resolve(v); };
    const box = h('div', { class: 'dialog', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'dlg-title' },
      h('div', { class: 'dialog-ico ' + (danger ? 'danger' : '') }, AD.icon(danger ? 'trash' : 'alert', 22)),
      h('h3', { id: 'dlg-title' }, title),
      h('p', { class: 'muted' }, message),
      h('div', { class: 'dialog-actions' },
        h('button', { class: 'btn btn-ghost', onclick: () => done(false) }, 'Cancel'),
        h('button', { class: 'btn ' + (danger ? 'btn-danger' : 'btn-primary'), id: 'dlg-ok', onclick: () => done(true) }, confirmText || 'Confirm')));
    box._onClose = () => resolve(false);
    close = AD.openLayer(box, 'modal');
  });

  /* ---------- CSV export (with spreadsheet-formula protection) ---------- */
  AD.flatten = (row) => {
    const out = {};
    for (const [k, v] of Object.entries(row || {})) {
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        for (const [k2, v2] of Object.entries(v)) out[k + '_' + k2] = v2;
      } else out[k] = Array.isArray(v) ? JSON.stringify(v) : v;
    }
    return out;
  };
  AD.toCSV = (rows) => {
    const flat = rows.map(AD.flatten);
    const cols = [...new Set(flat.flatMap(r => Object.keys(r)))];
    const cell = (v) => {
      if (v === null || v === undefined) return '';
      let s = String(v);
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;                  // stops Excel formula injection
      return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    return '\uFEFF' + [cols.join(',')].concat(flat.map(r => cols.map(c => cell(r[c])).join(','))).join('\r\n');
  };
  AD.download = (filename, text, mime) => {
    const url = URL.createObjectURL(new Blob([text], { type: mime || 'text/csv;charset=utf-8' }));
    const a = h('a', { href: url, download: filename });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  /* ---------- session error list (shown in the Inspector) ---------- */
  AD.errors = [];
  AD.reportError = (context, err) => {
    AD.errors.unshift({ at: new Date().toISOString(), context, code: (err && err.code) || '', message: (err && err.message) || String(err) });
    if (AD.errors.length > 100) AD.errors.pop();
  };
})(window.AD);
