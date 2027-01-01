/* השער של הדף לסופרים. האפליקציה עצמה מוצפנת (index.bin, desk.bin), והמפתח מגיע מהענן רק למכשיר שאושר (cloud/lock.sql).
   המפתח נשמר בדפדפן באופן שאי אפשר להוציא ממנו, ולכן העתקת הקישור או הקבצים לא פותחת כלום. הערכים בסוגריים כפולים מוחלפים ב-sofer-build.js */
(function () {
  'use strict';
  var URL_ = 'https://hrzlicmxhoswiobkupnl.supabase.co', KEY = 'sb_publishable_xM134oFR77dSm_3XiGFAig_Php2355f', BIN = 'index.bin?mycqh8pk', DAY = 864e5, AWAY = 14 * DAY, $ = function (i) { return document.getElementById(i); };
  function hex(b) { return [].map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function bytes(s) { var b = atob(s), a = new Uint8Array(b.length), i; for (i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function store(mode, f) {
    return new Promise(function (ok, no) {
      var o = indexedDB.open('sofer-lock', 1); o.onupgradeneeded = function () { o.result.createObjectStore('k'); }; o.onerror = function () { no(o.error); };
      o.onsuccess = function () { var d = o.result, t = d.transaction('k', mode), q = f(t.objectStore('k')); t.oncomplete = function () { d.close(); ok(q.result); }; t.onerror = t.onabort = function () { d.close(); no(t.error); }; };
    });
  }
  function load() { return store('readonly', function (s) { return s.get('me'); }); }
  function keep(r) { return store('readwrite', function (s) { return s.put(r, 'me'); }); }
  function call(fn, body) {
    var stop = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (stop) stop.abort(); }, 12000);
    return fetch(URL_ + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify(body), signal: stop ? stop.signal : undefined, referrerPolicy: 'no-referrer' })
      .then(function (r) { if (!r.ok) throw new Error('status ' + r.status); return r.json(); }).then(function (x) { clearTimeout(t); return x; }, function (e) { clearTimeout(t); throw e; });
  }
  function device() {
    var u = navigator.userAgent, os = /iPad/.test(u) || /Macintosh/.test(u) && navigator.maxTouchPoints > 1 ? 'אייפד' : /iPhone/.test(u) ? 'אייפון' : /Android/.test(u) ? /Mobile/.test(u) ? 'טלפון אנדרואיד' : 'טאבלט אנדרואיד' : /Windows/.test(u) ? 'מחשב' : /Macintosh/.test(u) ? 'מק' : 'מכשיר';
    return os + ', ' + (/Edg/.test(u) ? 'אדג׳' : /SamsungBrowser/.test(u) ? 'דפדפן סמסונג' : /Firefox|FxiOS/.test(u) ? 'פיירפוקס' : /Chrome|CriOS/.test(u) ? 'כרום' : /Safari/.test(u) ? 'ספארי' : 'דפדפן');
  }
  /* תשובה טובה מהענן: שומרים את המפתח כך שגם הדף עצמו לא יכול לקרוא אותו, רק להשתמש בו */
  function accept(secret, r) { return crypto.subtle.importKey('raw', bytes(r.key), 'AES-GCM', false, ['decrypt']).then(function (k) { var me = { secret: secret, key: k, group: r.group, name: r.name, ok: Date.now() }; return keep(me).then(function () { return me; }); }); }
  function refuse(me, why) { return keep({ secret: me.secret, why: why }); }

  function run(me, checked) {
    return fetch(BIN).then(function (r) { if (!r.ok) throw new Error('bin'); return r.arrayBuffer(); }).then(function (b) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(b, 0, 12) }, me.key, new Uint8Array(b, 12)); }).then(function (b) {
      window.LIC = { group: me.group, name: me.name }; var h = new TextDecoder().decode(b); watch(me, checked); document.open(); document.write(h); document.close();
    });
  }
  /* גם כשהדף נשאר פתוח: מי שנחסם או שהמכשיר שלו הוסר, הדף ננעל */
  function watch(me, checked) {
    var last = Date.now(), check = function () { last = Date.now(); call('lic_open', { p_secret: me.secret }).then(function (r) { if (!r.error) return accept(me.secret, r); return refuse(me, r.error).then(function () { location.reload(); }); }).catch(function () {}); };
    if (!checked) check(); setInterval(function () { if (!document.hidden && Date.now() - last > 6e5) check(); }, 30000);
  }

  /* ---- המסכים ---- */
  var SAY = { none: 'הקוד לא מוכר. בודקים שהעתקת את כולו.', bad: 'משהו לא הסתדר. מרעננים את הדף ומנסים שוב.', blocked: 'הגישה הזו נסגרה. כדי לפתוח אותה פונים למי שנתן לך את הקישור.', expired: 'התוקף של הגישה הסתיים. כדי לחדש אותה פונים למי שנתן לך את הקישור.', gone: 'המכשיר הזה הוסר מהרשימה. כדי לחבר אותו שוב צריך את הקישור האישי.', off: 'אין חיבור לאינטרנט. מתחברים ומנסים שוב.', away: 'עברו יותר מ-14 ימים בלי אינטרנט. מתחברים לרשת פעם אחת, והכול נפתח שוב. מה שרשמת שמור.', old: 'הדפדפן הזה ישן מדי, או שזו גלישה פרטית. פותחים את הקישור בכרום, באדג׳ או בספארי רגיל.' };
  function say(t) { $('e').textContent = t || ''; }
  function screen(why, form) { $('wait').hidden = true; $('box').hidden = false; $('form').hidden = !form; $('again').hidden = form; $('h').textContent = form && !why ? 'הכניסה האישית שלך' : why === 'off' || why === 'away' ? 'צריך אינטרנט לרגע' : why === 'old' ? 'הדפדפן לא מתאים' : why === 'bad' ? 'צריך לנסות שוב' : 'הגישה סגורה'; $('p').hidden = !!why; say(SAY[why]); $('save').hidden = !rows().length; }
  function code() { var m = /[#&]k=([^&]*)/.exec(location.hash), v = m ? m[1] : ''; try { v = decodeURIComponent(v); } catch (e) { v = ''; } return tidy(v); }
  function tidy(v) { return String(v).toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function enter(me) {
    var c = tidy($('c').value), b = $('go'), secret = me && me.secret || hex(crypto.getRandomValues(new Uint8Array(32))); if (c.length !== 12) return say('בקוד יש 12 אותיות ומספרים');
    b.disabled = true; say('רגע, בודק…');
    // שומרים קודם, כדי שאם התשובה תלך לאיבוד אותו מכשיר לא ייספר פעמיים
    keep({ secret: secret, why: 'new' }).then(function () { return call('lic_enter', { p_code: c, p_secret: secret, p_name: device() }); }).then(function (r) {
      if (r.error) { b.disabled = false; return say(r.error === 'full' ? 'הקוד כבר פעיל ב-' + r.max + ' מכשירים, וזה המקסימום. כדי להחליף מכשיר פונים למי שנתן לך את הקישור.' : SAY[r.error] || SAY.bad); }
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
      return accept(secret, r).then(function () { history.replaceState(null, '', location.pathname); location.reload(); });
    }).catch(function (e) { b.disabled = false; say(e && /status|fetch|abort|network/i.test(e.name + e.message) ? SAY.off : SAY.old); });
  }
  /* הרישומים הם של הסופר. גם כשהגישה סגורה הוא יכול לקחת אותם */
  function saved(k, d) { try { return JSON.parse(localStorage.getItem('sofer.' + k)) || d; } catch (e) { return d; } }
  function rows() { return saved('entries', []).filter(function (e) { return !e.deleted; }); }
  function backup() {
    var m = saved('main', {}), a = document.createElement('a'), c = Object.assign({}, m.conf); ['members', 'run', 'ended', 'push', 'wishes'].forEach(function (k) { delete c[k]; });
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'shurot-ktiva', v: 1, at: Date.now(), entries: rows().map(function (e) { return { id: e.id, day: e.day, at: e.at, lines: e.lines, device: e.device, deleted: false, updated: e.updated, kind: e.kind }; }), conf: c, goal: m.goal || 0 })], { type: 'application/json' })); a.download = 'גיבוי-מעקב-שורות.json'; document.body.appendChild(a); a.click(); a.remove();
  }

  $('again').onclick = function () { location.reload(); }; $('save').onclick = backup;
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
  if (!window.indexedDB || !window.crypto || !crypto.subtle || !window.TextDecoder) return screen('old', false);
  load().then(function (me) {
    $('form').onsubmit = function (ev) { ev.preventDefault(); enter(me); }; $('c').value = code().replace(/(.{4})(?=.)/g, '$1-');
    if (!me || me.why === 'new') return screen('', true);
    var age = Date.now() - (me.ok || 0), fresh = me.key && age < DAY && age > -DAY;
    if (me.key && location.hash.indexOf('k=') > 0) history.replaceState(null, '', location.pathname);
    if (fresh) return run(me);
    return call('lic_open', { p_secret: me.secret }).then(function (r) { if (!r.error) return accept(me.secret, r); return refuse(me, r.error).then(function () { screen(r.error, true); return null; }); }, function () {
      if (me.key && age < AWAY && age > -DAY) return me; screen(me.key ? 'away' : 'off', false); return null;
    }).then(function (x) { return x && run(x, Date.now() - x.ok < 6e4); });
  }).catch(function (e) {
    // האפליקציה לא נפתחה: המפתח הוחלף, או שהקובץ לא ירד. הבדיקה הבאה מול הענן מביאה מפתח חדש
    load().then(function (me) { if (me && me.key && e && e.name === 'OperationError') { me.ok = 1; return keep(me); } }).catch(function () {}).then(function () { screen(e && /bin|fetch|network/i.test(e.message) ? 'off' : e && e.name === 'OperationError' ? 'bad' : 'old', false); });
  });
})();
