/* ==========================================================================
   ARCADIA PUBLIC FORMS <-> DATABASE
   Saves the Contact page messages and the Newsletter signups into your
   Supabase database, so they show up in the admin panel (Messages, Subscribers).

   - Visitors may only ADD rows. The database security rules (RLS) do not let
     the public key read, change or delete anything in these tables.
   - Spam protection: a hidden "honeypot" field that bots fill in, a short
     cooldown per browser, and length limits that match the database.
     (For heavy spam, add Cloudflare Turnstile later.)
   - If Supabase is not configured, forms.enabled() is false and the pages keep
     their old demo behaviour.
   ========================================================================== */
(function () {
  'use strict';

  var LIMITS = { name: 100, email: 120, subject: 150, message: 4000 };
  var COOLDOWN = { contact: 30, newsletter: 8 };                       // seconds between sends from one browser
  var EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function config() {
    var c = window.ADMIN_CONFIG || {};
    return (c.SUPABASE_URL && c.SUPABASE_ANON_KEY) ? c : null;
  }
  function fail(message) { var e = new Error(message); e.friendly = message; return e; }

  function cooldownLeft(kind) {
    try {
      var last = Number(localStorage.getItem('arcadia_last_' + kind)) || 0;
      var left = COOLDOWN[kind] - Math.floor((Date.now() - last) / 1000);
      return left > 0 ? left : 0;
    } catch (e) { return 0; }
  }
  function stamp(kind) { try { localStorage.setItem('arcadia_last_' + kind, String(Date.now())); } catch (e) { /* storage blocked */ } }

  /** One INSERT request. "return=minimal" means we never need permission to read the row back. */
  function post(table, body) {
    var c = config(), key = String(c.SUPABASE_ANON_KEY);
    var headers = { apikey: key, 'Content-Type': 'application/json', Prefer: 'return=minimal' };
    if (/^eyJ/.test(key)) headers.Authorization = 'Bearer ' + key;     // legacy JWT keys; publishable keys use apikey only
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 10000);
    return fetch(String(c.SUPABASE_URL).replace(/\/+$/, '') + '/rest/v1/' + table, {
      method: 'POST', headers: headers, body: JSON.stringify(body), signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      clearTimeout(timer);
      if (r.ok) return { ok: true };
      return r.json().catch(function () { return {}; }).then(function (j) {
        var e = new Error(j.message || ('HTTP ' + r.status));
        e.status = r.status; e.code = j.code; throw e;
      });
    }, function (err) { clearTimeout(timer); throw err; });
  }
  function friendly(e) {
    if (e && e.friendly) return e.friendly;
    var m = String((e && e.message) || '');
    if ((e && e.name === 'AbortError') || /failed to fetch|networkerror|load failed/i.test(m)) return "Can't reach the server. Check your connection and try again.";
    if (e && e.status === 429) return 'Too many requests. Please wait a moment and try again.';
    return "Sorry, we couldn't send that right now. Please try again in a moment.";
  }
  function wrap(promise) { return promise.catch(function (e) { throw fail(friendly(e)); }); }

  window.ArcadiaForms = {
    enabled: function () { return !!config(); },

    /** data: {name, email, subject, message, honeypot} */
    submitContact: function (data) {
      var name = String(data.name || '').trim() || 'Anonymous';
      var email = String(data.email || '').trim(), subject = String(data.subject || '').trim(), message = String(data.message || '').trim();
      if (data.honeypot) return Promise.resolve({ ok: true, ignored: true });          // a bot: pretend it worked, store nothing
      if (!EMAIL_OK.test(email) || email.length > LIMITS.email) return Promise.reject(fail('Please enter a valid email address.'));
      if (!subject) return Promise.reject(fail('Please choose a subject.'));
      if (!message) return Promise.reject(fail('Please write your message.'));
      if (message.length > LIMITS.message) return Promise.reject(fail('Your message is too long (maximum ' + LIMITS.message + ' characters).'));
      var wait = cooldownLeft('contact');
      if (wait) return Promise.reject(fail('Please wait ' + wait + ' seconds before sending another message.'));
      return wrap(post('contact_messages', {
        name: name.slice(0, LIMITS.name), email: email, subject: subject.slice(0, LIMITS.subject), message: message
      })).then(function (r) { stamp('contact'); return r; });
    },

    /** Resolves {ok:true, duplicate:boolean}; an address that is already subscribed counts as success */
    subscribe: function (email, honeypot) {
      email = String(email || '').trim().toLowerCase();
      if (honeypot) return Promise.resolve({ ok: true, ignored: true });
      if (!EMAIL_OK.test(email) || email.length > LIMITS.email) return Promise.reject(fail('Enter a valid email address'));
      var wait = cooldownLeft('newsletter');
      if (wait) return Promise.reject(fail('Please wait ' + wait + ' seconds and try again.'));
      return post('newsletter_subscribers', { email: email }).then(function () {
        stamp('newsletter'); return { ok: true, duplicate: false };
      }, function (e) {
        if (e && (e.status === 409 || e.code === '23505')) { stamp('newsletter'); return { ok: true, duplicate: true }; }
        throw fail(friendly(e));
      });
    }
  };
})();
