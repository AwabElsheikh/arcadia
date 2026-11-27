/* ==========================================================================
   LOGIN: signs in, then confirms the account really is an admin.
   (Being logged in is not enough: the database must say role = 'admin'.)
   ========================================================================== */
(function (AD) {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const form = $('form'), errBox = $('err'), btn = $('go');
  let fails = 0, lockedUntil = 0;

  function showError(msg) { errBox.textContent = msg; errBox.classList.add('show'); }
  function clearError() { errBox.textContent = ''; errBox.classList.remove('show'); }
  function busy(on) {
    btn.disabled = on;
    btn.replaceChildren(on ? AD.h('span', { class: 'spinner' }) : document.createTextNode('Sign in'));
  }

  async function start() {
    let api;
    try { api = AD.initApi(); }
    catch (e) { showError(e.message); btn.disabled = true; return; }

    if (api.isDemo) $('demo-note').hidden = false;
    if (/reason=idle/.test(location.search)) AD.toast('info', 'You were signed out after a period of inactivity.');

    // Already signed in as admin? Go straight to the panel.
    try {
      if (await api.getSession() && await api.isAdmin()) { location.replace('index.html'); return; }
    } catch (e) { /* not signed in, show the form */ }

    form.addEventListener('submit', async (ev) => {
      ev.preventDefault(); clearError();
      const email = $('email').value.trim(), password = $('password').value;
      if (!/^\S+@\S+\.\S+$/.test(email)) return showError('Enter a valid email address.');
      if (!password) return showError('Enter your password.');
      const wait = Math.ceil((lockedUntil - Date.now()) / 1000);
      if (wait > 0) return showError(`Too many attempts. Try again in ${wait} seconds.`);

      busy(true);
      try {
        await api.signIn(email, password);
        if (!(await api.isAdmin())) {
          await api.signOut();
          throw Object.assign(new Error('not admin'), { friendly: 'This account is not an admin. Ask the site owner to give you access.' });
        }
        await api.log('login', 'users', api.currentUser().id, null);
        location.replace('index.html');
      } catch (e) {
        fails++;
        if (fails >= 5) { lockedUntil = Date.now() + 30000; fails = 0; }
        AD.reportError('login', e);
        const bad = e && (e.code === 'invalid_credentials' || /invalid login/i.test(String(e.message)));
        showError(e.friendly || (bad ? 'Wrong email or password.' : AD.friendlyError(e)));
        $('password').value = '';
        busy(false);
        $('password').focus();
      }
    });
  }
  start();
})(window.AD);
