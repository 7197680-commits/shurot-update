/* דף הצפייה בדפדפן, למי שאין לו את האפליקציה. מחליף את Native של אנדרואיד: אותם מסכים, ורק מה ש-lines_view מחזיר לקוד האישי.
   הקוד נמצא אחרי ה-# בקישור, ולכן הוא לא נשלח לשרת שמחזיק את הדף. הערכים בסוגריים כפולים מוחלפים ב-build.js */
(function () {
  'use strict';
  var URL_ = 'https://hrzlicmxhoswiobkupnl.supabase.co', KEY = 'sb_publishable_xM134oFR77dSm_3XiGFAig_Php2355f', PAGE = 'https://7197680-commits.github.io/shurot-update/', DAY = 864e5, view = null, web = 'load', synced = 0, busy = false, gen = 0, since = 0, inbox = [];
  var get = function (k, d) { try { var v = localStorage.getItem('view.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  var put = function (k, v) { try { if (v === null) localStorage.removeItem('view.' + k); else localStorage.setItem('view.' + k, JSON.stringify(v)); } catch (e) { /* גלישה פרטית: עובד בלי לזכור */ } };
  var clean = function (s) { s = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return /^[A-Z2-9]{12}$/.test(s) ? s : ''; };
  var code = clean(location.hash.slice(1)) || clean(get('code', '')), sent = [];
  var tell = function (e, d) { if (window.onNative) window.onNative(e, d || ''); };
  var later = function (e, d) { setTimeout(function () { tell(e, d); }, 0); };
  function use(c) {
    if (c !== get('code', '')) put('sent', null); // הודעות של קישור אחר לא מוצגות כאן
    code = c; view = null; web = 'load'; synced = since = 0; inbox = []; gen++; busy = false; put('code', c || null); sent = get('sent', []).filter(function (m) { return m.at > Date.now() - DAY; });
    try { history.replaceState(null, '', location.pathname + location.search + (c ? '#' + c : '')); } catch (e) { /* קובץ מקומי */ }
  }
  function call(fn, body) {
    var stop = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (stop) stop.abort(); }, 15000);
    return fetch(URL_ + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify(body), signal: stop ? stop.signal : undefined, referrerPolicy: 'no-referrer' })
      .then(function (r) { if (!r.ok) throw new Error('status ' + r.status); return r.json(); }).then(function (x) { clearTimeout(t); return x; }, function (e) { clearTimeout(t); throw e; });
  }
  function ask(c, end) { return call('lines_view', { p_code: c, p_rev: end || !view ? -1 : view.rev, p_end: end || null, p_run: end ? view && view.conf.run ? view.conf.run.at : 0 : null }); }
  /* שומר תשובה. מחזיר את השגיאה, אם יש */
  function take(v) {
    if (v.error) { view = null; web = 'gone'; inbox = []; since = 0; return v.error; }
    if (!v.same) view = v; web = 'ok'; synced = Date.now(); return '';
  }
  function sync() {
    if (!code || busy) return; busy = true; var g = gen;
    ask(code).then(function (v) { if (g !== gen) return; busy = false; take(v); tell('sync', ''); }, function () { if (g !== gen) return; busy = false; if (!view) web = 'off'; tell('sync', 'offline'); });
  }
  function msgs() { return inbox.concat(sent).filter(function (m) { return m.at > Date.now() - DAY; }).sort(function (a, b) { return a.at - b.at; }); }
  var none = function () {}, N = {
    state: function () {
      var v = view || {}, c = v.conf || null;
      return JSON.stringify({
        web: web, app: /Android/i.test(navigator.userAgent) && code ? 'intent://join/' + code + '#Intent;scheme=shurot;package=il.shurot.ktiva;S.browser_fallback_url=' + encodeURIComponent(PAGE) + ';end' : '',
        ready: !!code, member: !!code, viewer: true, asker: false, me: v.name || '', p: v.p || {}, conf: c, entries: v.entries || [], goal: v.goal || 0, msgs: msgs(), synced: synced, font: get('font', 100), unit: get('unit', 'page'),
        times: [], amounts: [1, 2, 3, 5, 7, 10], durs: [30, 60, 90], brk: 10, whys: {}, pend: {}, words: 0, daily: 0, code: '', shabbat: true, canNotify: true, widget: true, watch: true, coin: true, calHeb: true, tones: {}, relay: '', light: true, ver: 0, hostApp: 0, upd: null
      });
    },
    set: function (j) { var o = JSON.parse(j); ['font', 'unit'].forEach(function (k) { if (k in o) put(k, o[k]); }); },
    sync: sync, takeOpen: function () { return ''; }, met: function () { return synced; }, guess: function () { return 0; },
    join: function (c) {
      c = clean(c); if (!c) return later('group', 'no_group'); view = null;
      ask(c).then(function (v) { if (v.error) return tell('group', v.error); use(c); take(v); tell('group', ''); }, function () { tell('group', 'offline'); });
    },
    leave: function () { use(''); },
    end: function (t) { var g = gen; ask(code, Math.round(t)).then(function (v) { if (g !== gen) return; var e = take(v); tell('end', e || v.refused ? 'refused' : ''); }, function () { tell('end', 'offline'); }); },
    msgs: function () {
      var g = gen; if (!code) return;
      call('lines_msgs', { p_code: code, p_since: since }).then(function (a) {
        if (g !== gen) return; a.forEach(function (m) { if (m.id <= since) return; since = m.id; inbox.push({ id: m.id, who: m.who, body: m.body, at: m.at, mine: false }); }); tell('msgs', JSON.stringify(inbox));
      }, none);
    },
    say: function (text) {
      var g = gen, at = Date.now(); call('lines_say', { p_code: code, p_who: '', p_body: text, p_at: at, p_own: false }).then(function (r) {
        if (g !== gen) return; if (r.error) return tell('said', r.error); sent.push({ id: at, who: '', body: text, at: at, mine: true }); put('sent', sent); tell('said', '');
      }, function () { tell('said', 'offline'); });
    }
  };
  // פעולות של הטלפון בלבד. המסך של מכשיר צופה לא מציע אותן, וגם אם ייקראו לא יקרה כלום
  ['askPermission', 'add', 'edit', 'remove', 'start', 'startFor', 'more', 'pause', 'longer', 'resume', 'save', 'answer', 'minutes', 'nearStop', 'pin', 'share'].forEach(function (k) { N[k] = none; });
  window.Native = N; use(code);
  setInterval(function () { if (!document.hidden) sync(); }, 10000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) sync(); });
  window.addEventListener('online', sync);
  window.addEventListener('hashchange', function () { var c = clean(location.hash.slice(1)); if (c && c !== code) { use(c); tell('sync', ''); sync(); } });
  setTimeout(sync, 0);
})();
