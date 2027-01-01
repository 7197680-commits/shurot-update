/* המוח: לומד מתי הסופר כותב הכי טוב, ומה מאט אותו. חישוב בלבד, בלי מסכים. נבדק ב-tests/brain.js.
   הרעיון: כל קטע כתיבה הוא מדידה אחת של הקצב. מודל אחד מפרק את כולן יחד לגורמים (שעה, רצף, שינה, חום, דיו, דופק…),
   כדי שלא נייחס לשעה מה שבעצם שייך לשינה. לכל גורם יש עוצמה משלו שנלמדת מהנתונים: גורם שלא משפיע נדחק לאפס.
   לכל יום יש גם סטייה משלו, ולכן עשרים שורות באותו בוקר לא נחשבות לעשרים הוכחות על השינה של אותו לילה.
   B = מה שהטלפון אסף (Body.java): { 'YYYY-MM-DD': { s: {a, z, m, d, r, w} שינה (מתי נרדם, מתי קם, דקות), st: צעדים, hr: [24], sr: [24] עומס, wx: {t, h, c: [24]}, rows: [[כתיבה, שניות, לפי השעון, דקה ביום]], rw: מה כתב }, _care: { id: [מתי נעשה] }, _mind: מה הוא חוקר (asks.js), _wish: מה חסר לו }. eye בתוך היום: מה שהמצלמה מדדה על כל שורה [[סוף, התחלה, כיוון המצלמה, מדידות (eye-more.js)]]. התשובות לשאלות: q: {מזהה: [מתי, ערך 0 עד 1]} בתוך היום */
(function (root) {
  'use strict';
  var C = root.Core || module.require('./core.js').Core, Q = root.Asks || module.require('./asks.js').Asks, MIN = 6e4, H = 36e5, DAY = 864e5, BACK = 150, GAP = 5;
  function med(a) { if (!a.length) return null; a = a.slice().sort(function (x, y) { return x - y; }); return a[Math.floor(a.length / 2)]; }
  function pct(a, q) { a = a.slice().sort(function (x, y) { return x - y; }); return a[Math.min(a.length - 1, Math.max(0, Math.round(q * (a.length - 1))))]; }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ok(v) { return typeof v === 'number' && isFinite(v); }
  function mid(k) { var p = k.split('-'); return +new Date(+p[0], p[1] - 1, +p[2]); }

  /* ---- מדידות ----
     מדידה: { day, work, y: לוגריתם של שורות לשעה, w: משקל (רבעי שעה), m: דקות, pts: [{t, into: דקות ברצף, done: דקות שנכתבו היום}] } */
  function fromRows(day, r, work, eye) {
    var base = mid(day), typical = med(r.filter(function (x) { return !x[2] && x[1] > 0; }).map(function (x) { return x[1]; })), out = [], streak = 0, done = 0, last = -1e9, cur = null;
    if (!typical) return out;
    function flush() { if (cur && cur.n >= 2 && cur.sec >= 240) out.push({ day: day, run: cur.run, work: work, y: Math.log(cur.n * 3600 / cur.sec), w: Math.min(3, cur.sec / 900), m: cur.sec / 60, pts: [{ t: cur.a + (cur.b - cur.a) / 2, into: cur.into + (cur.b - cur.a) / 2 / MIN, done: cur.done + cur.sec / 120, cam: seenIn(eye, cur.a, cur.b) }] }); cur = null; }
    r.slice().sort(function (a, b) { return a[3] - b[3]; }).forEach(function (x) {
      var end = base + x[3] * MIN, m = x[1] / 60, start = end - m * MIN;
      if (start - last > GAP * MIN) { flush(); streak = start; }
      // שורה שהשעון סגר, או שהתארכה פי שלושה (קם באמצע), לא מלמדת על הקצב. הזמן שלה כן נספר ברצף
      if (!x[2] && x[1] < typical * 3 && x[1] > typical * .3) {
        if (cur && end - cur.a > 20 * MIN) flush();
        if (!cur) cur = { a: start, b: end, n: 0, sec: 0, into: Math.max(0, start - streak) / MIN, done: done, run: streak }; cur.n++; cur.sec += x[1]; cur.b = end;
      }
      done += m; last = end;
    });
    flush(); return out;
  }
  /* בלי זמנים של כל שורה: השורות שנרשמו מול הזמן שנמדד. רישום שהגיע אחרי שתי כתיבות מתחלק בין שתיהן */
  function fromClock(day, es, ts, work) {
    var ss = ts.filter(function (e) { return e.kind === 'time:' + work && e.lines >= 5 && C.key(new Date(e.at)) === day; }).map(function (e) { return { a: e.at - e.lines * MIN, b: e.at, m: e.lines, n: 0 }; }).sort(function (x, y) { return x.a - y.a; }), out = [], done = 0, last = -1e9, streak = 0, held = [];
    if (!ss.length) return out;
    es.forEach(function (e) {
      if (C.kind(e) !== work || !e.lines || C.key(new Date(e.at)) !== day) return; var i, best = null;
      for (i = 0; i < ss.length; i++) if (e.at >= ss[i].a - 5 * MIN && e.at <= ss[i].b + 10 * MIN) { best = ss[i]; break; }
      if (!best) for (i = ss.length - 1; i >= 0; i--) if (ss[i].b <= e.at && e.at - ss[i].b < 6 * H) { best = ss[i]; break; }
      if (best) best.n += e.lines;
    });
    ss.forEach(function (s) {
      if (s.a - last > GAP * MIN) streak = s.a; var pts = [], q = Math.max(1, Math.round(s.m / 20)), i, x;
      for (i = 0; i < q; i++) { x = (i + .5) / q * s.m; pts.push({ t: s.a + x * MIN, into: (s.a - streak) / MIN + x, done: done + x }); }
      done += s.m; last = s.b; held.push({ m: s.m, pts: pts }); if (!s.n) return;
      var m = held.reduce(function (a, h) { return a + h.m; }, 0), p = [].concat.apply([], held.map(function (h) { return h.pts; })); held = [];
      if (s.n >= 2 && m >= 10) out.push({ day: day, run: s.a, work: work, y: Math.log(s.n * 60 / m), w: Math.min(4, m / 15), m: m, pts: p });
    });
    return out;
  }
  /* ---- המצלמה ----
     מה שמתאר איך הוא יושב, איפה הקלף ומה האור נכנס לחישוב כגורם רגיל. מה שהיד עושה (טבילות, חזרות, עצירות) הוא חלק מהמהירות עצמה:
     אם הוא היה נכנס לחישוב הוא היה בולע את ההשפעה של השעה ושל השינה. לכן הוא נבדק בנפרד, ב-habits */
  var CAMS = ['ang', 'py', 'skew', 'lt', 'sh', 'ik', 'hs'], FIXED = ['py', 'lt', 'hs'];
  function films(B, from, to) {
    var by = {}, all = [], g = {}, base = {}; Object.keys(B).sort().forEach(function (k) { if (k < from || k > to || k.charAt(0) === '_' || !B[k].eye) return; B[k].eye.forEach(function (r) { var f = r[3]; if (!f || !(f.ob >= .5) || !(r[0] > r[1])) return; r = { day: k, u: r[0], sec: (r[0] - r[1]) / 1000, s: r[2], f: Object.assign({}, f) }; all.push(r); (by[k] = by[k] || []).push(r); }); });
    // הגובה, האור והגודל תלויים באיפה המצלמה עומדת: אחרי שהזיזו אותה משווים לחציון של אותו מקום
    FIXED.forEach(function (q) { g = {}; all.forEach(function (r) { if (ok(r.f[q])) (g[r.s] = g[r.s] || []).push(r.f[q]); }); base = med(all.map(function (r) { return r.f[q]; }).filter(ok)); Object.keys(g).forEach(function (k) { g[k] = med(g[k]); }); all.forEach(function (r) { if (ok(r.f[q])) r.f[q] += base - g[r.s]; }); });
    return { all: all, by: by };
  }
  function seenIn(eye, a, b) {
    var o = null; (eye || []).forEach(function (r) { if (r.u <= a || r.u > b + 90000) return; CAMS.forEach(function (q) { if (!ok(r.f[q])) return; o = o || {}; (o[q] = o[q] || []).push(r.f[q]); }); }); if (o) Object.keys(o).forEach(function (q) { o[q] = o[q].reduce(function (x, y) { return x + y; }, 0) / o[q].length; }); return o;
  }
  function observe(es, ts, K, B, today, F) {
    var from = C.shift(today, -BACK), days = {}, byE = {}, byT = {}, out = [], g = {};
    es.forEach(function (e) { if (e.day >= from && e.day <= today) { (byE[e.day] = byE[e.day] || []).push(e); days[e.day] = 1; } });
    ts.forEach(function (e) { if (e.day >= from && e.day <= today) { (byT[e.day] = byT[e.day] || []).push(e); days[e.day] = 1; } });
    Object.keys(B).forEach(function (k) { if (k >= from && k <= today && B[k].rows) days[k] = 1; });
    Object.keys(days).sort().forEach(function (k) {
      var r = B[k] && B[k].rows, a = r && r.length >= 3 ? fromRows(k, r, B[k].rw || K.cur, F && F.by[k]) : [];
      if (!a.length) K.works.forEach(function (w) { a = a.concat(fromClock(k, byE[k] || [], byT[k] || [], w.id)); });
      out = out.concat(a);
    });
    // קצב רחוק פי שניים וחצי מהרגיל הוא כמעט תמיד רישום חסר, ולא כתיבה
    out.forEach(function (o) { (g[o.work] = g[o.work] || []).push(o.y); }); Object.keys(g).forEach(function (k) { g[k] = med(g[k]); });
    return out.filter(function (o) { return Math.abs(o.y - g[o.work]) < Math.log(2.5); });
  }

  /* ---- מה ידוע על רגע מסוים ---- */
  function inks(K, B) {
    var o = { drip: [], open: [] }; (K.tools || []).forEach(function (x) {
      if (x.k !== 'care' || !/דיו/.test(x.name)) return; var a = ((B._care || {})[x.id] || []).concat((K.care || {})[x.id] || []).filter(function (t) { return t > 0; }); o[x.u === 'd' ? 'open' : 'drip'] = o[x.u === 'd' ? 'open' : 'drip'].concat(a);
    }); return o;
  }
  function since(a, t, max) { var b = 0; a.forEach(function (x) { if (x <= t && x > b) b = x; }); return b && t - b < max ? (t - b) / H : null; }
  /* ---- הלחות בשולחן ---- הוא רושם אותה ממד לחות (conf.damp.r: [[מתי, עכשיו, מינימום, מקסימום]], null = לא נרשם).
     בין שתי קריאות שקרובות עד GAPH שעות: קו ישר. אחרת הקריאה הקרובה, עד NEARH שעות ממנה. רחוק יותר: לא ידוע, ולא מנחשים */
  var GAPH = 6, NEARH = 3;
  function room(l, t) {
    var a = null, b = null, x; l.forEach(function (r) { if (!ok(r[1])) return; if (r[0] <= t) { if (!a || r[0] > a[0]) a = r; } else if (!b || r[0] < b[0]) b = r; });
    if (a && b && b[0] - a[0] <= GAPH * H && C.key(new Date(a[0])) === C.key(new Date(b[0]))) return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]);
    x = a && (!b || t - a[0] <= b[0] - t) ? a : b; return x && Math.abs(t - x[0]) <= NEARH * H ? x[1] : null;
  }
  /* מינימום ומקסימום של יום אחד, מכל מה שנרשם בו. null כשאין */
  function span(l, k) { var v = []; l.forEach(function (r) { if (C.key(new Date(r[0])) === k) v = v.concat(r.slice(1, 4).filter(ok)); }); return v.length ? { lo: Math.min.apply(null, v), hi: Math.max.apply(null, v), n: v.length } : null; }
  function dampOf(K) { return K && K.damp && Array.isArray(K.damp.r) ? K.damp.r : []; }
  function env(K, B, now) {
    var days = Object.keys(B).filter(function (k) { return k.charAt(0) !== '_'; }), pull = function (f) { return days.map(function (k) { return f(B[k]); }).filter(ok); }, wake = pull(function (d) { return d.s ? new Date(d.s.z).getHours() + new Date(d.s.z).getMinutes() / 60 : null; });
    var per = []; days.forEach(function (k) { (B[k].hr || []).forEach(function (x, h) { if (x > 0) (per[h] = per[h] || []).push(x); }); }); per = per.map(function (a) { return a.length >= 5 ? med(a) : null; });
    return { per: per, hum: dampOf(K), K: K, B: B, now: now, ink: inks(K, B), sleep: med(pull(function (d) { return d.s ? d.s.m / 60 : null; })), steps: med(pull(function (d) { return d.st || null; })), pulse: med([].concat.apply([], days.map(function (k) { return (B[k].hr || []).slice(8, 22).filter(function (x) { return x > 0; }); }))), stress: med([].concat.apply([], days.map(function (k) { return (B[k].sr || []).filter(function (x) { return x > 0; }); }))), wake: ok(med(wake)) ? med(wake) : null, asks: asked(B, now) };
  }
  /* שאלות שנענו בשלושה ימים לפחות נכנסות לחישוב כגורמים רגילים */
  function asked(B, now) { var m = Q.mind(B), W = {}, from = C.shift(C.key(new Date(now)), -BACK); Object.keys(B).forEach(function (k) { if (k >= from && k.charAt(0) !== '_') W[k] = B[k]; }); return Q.every(m).filter(function (x) { return Q.told(W, x.id).days >= 3; }); }
  /* כמה שעות שינה חסרו בממוצע בשני הלילות שלפני הלילה האחרון, מול הרגיל שלו. הלילה האחרון עצמו כבר נספר לבד */
  function debt(E, k) { var n = 0, m = 0, i, d; if (!ok(E.sleep)) return null; for (i = 1; i < 3; i++) { d = E.B[C.shift(k, -i)]; if (d && d.s && d.s.m) { n++; m += Math.max(0, E.sleep - d.s.m / 60); } } return n === 2 ? m / 2 : null; }
  function lookAt(E, p) {
    var t = p.t, d = new Date(t), k = C.key(d), h = d.getHours(), b = E.B[k] || {}, y = E.B[C.shift(k, -1)] || {}, s = b.s && t >= b.s.z ? b.s : y.s && t - y.s.z < 26 * H ? y.s : null, x = b.wx || {}, v = { hour: h + d.getMinutes() / 60, into: p.into, done: p.done / 60, day: C.date(k).getDay(), ago: (E.now - t) / DAY };
    if (s) { v.sleep = s.m / 60; v.wake = (t - s.z) / H; if (s.m) v.deep = (s.d || 0) / s.m; }
    if (x.t) { v.heat = x.t[h]; v.damp = x.h && x.h[h]; v.cloud = x.c && x.c[h]; }
    if (E.hum.length) { v.room = room(E.hum, t); x = E.spans = E.spans || {}; if (x[k] === undefined) x[k] = span(E.hum, k); if (x[k] && x[k].n > 1) v.swing = x[k].hi - x[k].lo; }
    v.ink = since(E.ink.drip, t, 14 * DAY); v.open = since(E.ink.open, t, 60 * DAY); if (ok(v.open)) v.open /= 24;
    if (b.hr && b.hr[h] > 0) { v.pulse = b.hr[h]; if (ok(E.per[h])) v.beat = b.hr[h] - E.per[h]; }
    v.debt = debt(E, s === y.s ? C.shift(k, -1) : k); if (b.sr && b.sr[h] > 0) v.stress = b.sr[h]; if (y.st) v.steps = y.st;
    if (p.cam) CAMS.forEach(function (q) { if (ok(p.cam[q])) v[q] = p.cam[q]; });
    if (E.asks.length) { var z = E.B[C.shift(k, 1)] || {}; E.asks.forEach(function (q) { var a = b.q && b.q[q.id]; if (q.s) { if (!a || a[0] + 10 * MIN < t) a = z.q && z.q[q.id]; if (!a || a[0] + 10 * MIN < t || a[0] - t > 5 * H) return; } else if (!a || q.from && h < q.from) return; v[q.id] = a[1]; }); }
    return v;
  }
  /* ---- הגורמים ---- כל אחד: מאיזה ערך, ואיך הוא נכנס לחישוב. null: אין מדידה, ואז אין לו השפעה */
  var BUMPS = [5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25];
  var FIX = [
    { id: 'hour', n: 11, f: function (v) { var h = v.hour < 4 ? v.hour + 24 : v.hour; return BUMPS.map(function (c) { return Math.exp(-(h - c) * (h - c) / 5); }); } },
    { id: 'into', n: 3, f: function (v) { var x = Math.min(v.into, 240) / 60; return [x, Math.max(0, x - .75), Math.max(0, x - 1.5)]; } },
    { id: 'done', n: 2, f: function (v) { var x = Math.min(v.done, 9) / 3; return [x, Math.max(0, x - 1)]; } },
    { id: 'sleep', n: 2, day: true, f: function (v, E) { if (!ok(v.sleep)) return null; var x = clamp(v.sleep - E.sleep, -3.5, 3.5) / 1.5; return [Math.min(0, x), Math.max(0, x)]; } },
    { id: 'debt', n: 1, day: true, f: function (v) { return ok(v.debt) ? [Math.min(v.debt, 3)] : null; } },
    { id: 'deep', n: 1, day: true, f: function (v) { return ok(v.deep) ? [clamp(v.deep, 0, .6) * 5] : null; } },
    { id: 'wake', n: 2, f: function (v) { if (!ok(v.wake)) return null; var x = clamp(v.wake, 0, 18) / 6; return [x, Math.max(0, x - 1.7)]; } },
    { id: 'heat', n: 2, f: function (v) { if (!ok(v.heat)) return null; var x = (v.heat - 21) / 8; return [x, x * x]; } },
    { id: 'damp', n: 2, f: function (v) { if (!ok(v.damp)) return null; var x = (v.damp - 60) / 20; return [x, x * x]; } },
    { id: 'room', n: 2, need: 10, wide: 8, f: function (v) { if (!ok(v.room)) return null; var x = (v.room - 50) / 15; return [x, x * x]; } },
    { id: 'swing', n: 1, day: true, need: 12, wide: 6, f: function (v) { return ok(v.swing) ? [Math.min(v.swing, 50) / 20] : null; } },
    { id: 'cloud', n: 1, f: function (v) { return ok(v.cloud) ? [(v.cloud - 40) / 40] : null; } },
    { id: 'ink', n: 1, f: function (v) { return ok(v.ink) ? [Math.log(1 + v.ink)] : null; } },
    { id: 'open', n: 1, day: true, f: function (v) { return ok(v.open) ? [Math.min(v.open, 30) / 7] : null; } },
    { id: 'pulse', n: 1, f: function (v, E) { return ok(v.beat) ? [clamp(v.beat, -30, 30) / 10] : ok(v.pulse) ? [clamp(v.pulse - E.pulse, -30, 30) / 10] : null; } },
    { id: 'stress', n: 1, f: function (v, E) { return ok(v.stress) ? [clamp(v.stress - E.stress, -40, 40) / 15] : null; } },
    { id: 'steps', n: 1, day: true, f: function (v, E) { return ok(v.steps) ? [clamp(v.steps - E.steps, -8000, 8000) / 4000] : null; } },
    { id: 'day', n: 7, day: true, f: function (v) { return [0, 1, 2, 3, 4, 5, 6].map(function (i) { return i === v.day ? 1 : 0; }); } },
    { id: 'trend', n: 1, day: true, f: function (v) { return [-Math.max(0, v.ago) / 30]; } }
  ];
  /* גורמי המצלמה: מול החציון שלו, ובסולם שלו. לזווית ולגובה יכול להיות אמצע טוב, ולכן גם ריבוע */
  var SCALE = { ang: 12, py: .2, skew: 2, lt: 30, sh: 12, ik: .08, hs: 5 };
  function camera(q, m) { var two = q === 'ang' || q === 'py'; return { id: q, n: two ? 2 : 1, day: true, cam: true, f: function (v) { if (!ok(v[q])) return null; var x = clamp((v[q] - m) / SCALE[q], -3, 3); return two ? [x, x * x] : [x]; } }; }
  /* רק מה שנמדד בחמישה ימים לפחות ובאמת השתנה */
  function cams(obs) { return CAMS.map(function (q) { var ds = {}, a = []; obs.forEach(function (o) { var c = o.pts[0].cam; if (c && ok(c[q])) { ds[o.day] = 1; a.push(c[q]); } }); return Object.keys(ds).length >= NEED && pct(a, .9) - pct(a, .1) > SCALE[q] * .15 ? camera(q, med(a)) : null; }).filter(Boolean); }
  var G, P; function use(l) { G = l; P = 0; G.forEach(function (g) { g.at = P; P += g.n; }); }
  /* הגורמים הקבועים ועוד מה שהוא שאל עליו */
  function shape(E) { use(FIX.concat(E.cams || [], E.asks.map(function (q) { return { id: q.id, n: 1, day: !q.s, ask: true, f: function (v) { return ok(v[q.id]) ? [v[q.id]] : null; } }; }))); }
  use(FIX);
  function group(id) { return G.filter(function (g) { return g.id === id; })[0]; }
  /* שורת המספרים של רגע אחד. NaN = לא נמדד */
  function row(v, E) { var x = []; G.forEach(function (g) { var a = g.f(v, E), i; for (i = 0; i < g.n; i++) x.push(a ? a[i] : NaN); }); return x; }

  /* ---- הלימוד ---- */
  function invert(A) { // מטריצה סימטרית וחיובית, בשיטת חולצקי
    var n = A.length, L = [], I = [], i, j, k, s; for (i = 0; i < n; i++) { L.push(new Float64Array(n)); I.push(new Float64Array(n)); }
    for (i = 0; i < n; i++) for (j = 0; j <= i; j++) { s = A[i][j]; for (k = 0; k < j; k++) s -= L[i][k] * L[j][k]; L[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-12)) : s / L[j][j]; }
    var R = []; for (i = 0; i < n; i++) R.push(new Float64Array(n)); // ההופכי של L
    for (i = 0; i < n; i++) { R[i][i] = 1 / L[i][i]; for (j = 0; j < i; j++) { s = 0; for (k = j; k < i; k++) s -= L[i][k] * R[k][j]; R[i][j] = s / L[i][i]; } }
    for (i = 0; i < n; i++) for (j = 0; j <= i; j++) { s = 0; for (k = i; k < n; k++) s += R[k][i] * R[k][j]; I[i][j] = I[j][i] = s; } return I;
  }
  var ASK = .0064; // תשובה לשאלה: מצפים מראש להשפעה של עד 8% בערך. זה גודל קבוע, כי ממספר אחד אי אפשר ללמוד כמה הוא חזק
  /* לימוד בשני סיבובים: אחרי הראשון, מדידה שרחוקה מאוד ממה שצפוי (קם באמצע, שורות שלא נרשמו) מקבלת פחות משקל, וכך טעות רישום לא נראית כמו השפעה */
  function fit(obs, E) {
    var M = solve(obs, E), it, n = 0, o2; for (it = 0; it < 2; it++) {
      var ds = {}, r = obs.map(function (o) { var m = 0; o.pts.forEach(function (q) { m += effect(M, lookAt(E, q)).m / o.pts.length; }); return o.y - M.base[o.work] - m; }), s; n = 0;
      obs.forEach(function (o, i) { (ds[o.day] = ds[o.day] || []).push(r[i]); }); Object.keys(ds).forEach(function (k) { ds[k] = ds[k].length > 2 ? med(ds[k]) : 0; });
      r = r.map(function (x, i) { return (x - ds[obs[i].day]) * Math.sqrt(obs[i].w); }); s = 1.4826 * med(r.map(Math.abs)); if (!(s > 0)) return M;
      o2 = obs.map(function (o, i) { var z = Math.abs(r[i]) / s; if (z <= CUT) return o; n++; return Object.assign({}, o, { w: o.w * (CUT / z) * (CUT / z) }); }); if (!n) return M; M = solve(o2, E);
    } return M;
  }
  var CUT = 3, CURVED = ['heat', 'damp', 'room', 'ang', 'py'], QS = 9.4, QM = 4.9; // הרפים של Q: אותה חומרה כמו 2.6 ו-1.7 של גורם רגיל, כשבודקים שני מספרים יחד
  /* שלוש שכבות של רעש: היום, הכתיבה והקטע. כתיבה שלמה יכולה לצאת טובה או חלשה בלי סיבה ידועה, ואז ששת הקטעים שלה הם לא שש הוכחות.
     lay מסדר את המדידות לפי יום וכתיבה. nest מחשב כמה כל כתיבה שווה (o) ואת הסכומים של היום, לפי הסטיות s2, u2, t2 */
  function lay(obs, X, y) {
    var ds = {}, D = []; obs.forEach(function (o, q) {
      var d = ds[o.day], r, j; if (!d) D.push(d = ds[o.day] = { runs: {}, l: [] }); r = d.runs[o.run || 0]; if (!r) d.l.push(r = d.runs[o.run || 0] = { w: 0, y: 0, x: new Float64Array(P) });
      r.w += o.w; r.y += o.w * y[q]; for (j = 0; j < P; j++) r.x[j] += o.w * X[q][j]; }); return D;
  }
  function nest(D, s2, u2, t2) {
    D.forEach(function (d) { var j; d.w = d.y = 0; d.x = new Float64Array(P); d.l.forEach(function (r) { r.c = 1 / (s2 / u2 + r.w); r.o = 1 - r.w * r.c; d.w += r.o * r.w; d.y += r.o * r.y; for (j = 0; j < P; j++) d.x[j] += r.o * r.x[j]; }); d.c = 1 / (s2 / t2 + d.w); });
  }
  function solve(obs, E) {
    var works = {}, X, y = [], i, j, k, it, n = obs.length, mean = new Float64Array(P), sw = new Float64Array(P);
    obs.forEach(function (o) { var w = works[o.work] = works[o.work] || { s: 0, w: 0 }; w.s += o.y * o.w; w.w += o.w; });
    Object.keys(works).forEach(function (q) { works[q] = works[q].s / works[q].w; });
    X = obs.map(function (o) { var a = new Float64Array(P), c = new Float64Array(P); o.pts.forEach(function (p) { row(lookAt(E, p), E).forEach(function (v, q) { if (v === v) { a[q] += v; c[q]++; } }); }); for (j = 0; j < P; j++) a[j] = c[j] ? a[j] / c[j] : NaN; y.push(o.y - works[o.work]); return a; });
    for (i = 0; i < n; i++) for (j = 0; j < P; j++) if (X[i][j] === X[i][j]) { mean[j] += X[i][j] * obs[i].w; sw[j] += obs[i].w; }
    for (j = 0; j < P; j++) mean[j] = sw[j] ? mean[j] / sw[j] : 0;
    X.forEach(function (a) { for (j = 0; j < P; j++) a[j] = a[j] === a[j] ? a[j] - mean[j] : 0; });
    var D = lay(obs, X, y), R1 = D.reduce(function (a, d) { return a + d.l.length; }, 0);
    var XX = [], Xy = new Float64Array(P), yy = 0; for (j = 0; j < P; j++) XX.push(new Float64Array(P));
    for (i = 0; i < n; i++) { yy += obs[i].w * y[i] * y[i]; for (j = 0; j < P; j++) { var wx = obs[i].w * X[i][j]; if (!wx) continue; Xy[j] += wx * y[i]; for (k = 0; k <= j; k++) XX[j][k] += wx * X[i][k]; } }
    for (j = 0; j < P; j++) for (k = 0; k < j; k++) XX[k][j] = XX[j][k];
    var s2 = .02, t2 = .005, u2 = .003, g2 = G.map(function (g) { return g.ask ? ASK : .004; }), S, mu, A, b, was;
    for (it = 0; it < 80; it++) {
      was = s2 + t2 + u2 + g2.reduce(function (a, v) { return a + v; }, 0); A = XX.map(function (r) { return Float64Array.from(r); }); b = Float64Array.from(Xy);
      nest(D, s2, u2, t2); D.forEach(function (d) { var cut = function (x, y, c) { for (j = 0; j < P; j++) { if (!x[j]) continue; b[j] -= x[j] * y * c; for (k = 0; k < P; k++) A[j][k] -= x[j] * x[k] * c; } }; d.l.forEach(function (r) { cut(r.x, r.y, r.c); }); cut(d.x, d.y, d.c); });
      for (j = 0; j < P; j++) for (k = 0; k < P; k++) A[j][k] /= s2; G.forEach(function (g, q) { for (j = 0; j < g.n; j++) A[g.at + j][g.at + j] += 1 / g2[q]; });
      S = invert(A); mu = S.map(function (r) { var a = 0; for (k = 0; k < P; k++) a += r[k] * b[k]; return a / s2; });
      // העוצמה של כל גורם, של הסטייה היומית ושל הרעש, מתוך מה שנמצא
      G.forEach(function (g, q) { var a = 0; for (j = g.at; j < g.at + g.n; j++) a += mu[j] * mu[j] + S[j][j]; g2[q] = g.ask ? ASK : (a + 2 * .0004) / (g.n + 3); });
      var e = yy, tt = 0, uu = 0, quad = function (x) { var v = 0, a; for (j = 0; j < P; j++) { if (!x[j]) continue; a = 0; for (k = 0; k < P; k++) a += S[j][k] * x[k]; v += a * x[j]; } return v; }, left = function (x, y) { for (j = 0; j < P; j++) y -= x[j] * mu[j]; return y; }; for (j = 0; j < P; j++) e -= Xy[j] * mu[j];
      D.forEach(function (d) {
        var u = left(d.x, d.y) * d.c, v = s2 * d.c; e -= u * d.y; tt += u * u + v + quad(d.x) * d.c * d.c;
        d.l.forEach(function (r) { var q = left(r.x, r.y), f = (q - r.w * u) * r.c; e -= q * r.c * r.y; uu += f * f + s2 * r.c + r.w * r.w * r.c * r.c * v + quad(r.x) * r.c * r.c; });
      });
      s2 = (Math.max(0, e) + 2 * .004) / (n + 2); t2 = (tt + 2 * .002) / (D.length + 3); u2 = (uu + 2 * .001) / (R1 + 3); if (Math.abs(was - s2 - t2 - u2 - g2.reduce(function (a, v) { return a + v; }, 0)) < 1e-6) break;
    }
    return { mu: mu, S: S, mean: mean, base: works, s2: s2, t2: t2, u2: u2, g2: g2, days: D.length, n: n, E: E };
  }
  /* ההשפעה של הגורמים ids (או כולם) ברגע מסוים, מול היום הממוצע שלו. {m, sd} בלוגריתם */
  function effect(M, v, ids) { return measure(M, vec(M, v, ids)); }
  function vec(M, v, ids) { var x = row(v, M.E), o = new Float64Array(P), j; G.forEach(function (g) { if (!ids || ids.indexOf(g.id) >= 0) for (j = g.at; j < g.at + g.n; j++) if (x[j] === x[j]) o[j] = x[j] - M.mean[j]; }); return o; }
  function measure(M, x) { var m = 0, q = 0, j, k; for (j = 0; j < P; j++) { if (!x[j]) continue; m += x[j] * M.mu[j]; for (k = 0; k < P; k++) if (x[k]) q += x[j] * x[k] * M.S[j][k]; } return { m: m, sd: Math.sqrt(Math.max(0, q)) }; }
  function diff(M, a, b, ids) { var x = vec(M, a, ids), y = vec(M, b, ids), j; for (j = 0; j < P; j++) x[j] -= y[j]; return measure(M, x); }
  function percent(m) { return Math.round((Math.exp(m) - 1) * 100); }

  /* ---- מה למדנו ---- */
  var NEED = 5;
  function learn(es, ts, K, B, now) {
    B = B || {}; var today = C.key(new Date(now)), F = films(B, C.shift(today, -BACK), today), obs = observe(es, ts, K, B, today, F), days = {}, E = env(K, B, now), M; obs.forEach(function (o) { days[o.day] = 1; });
    var R = { coach: coached(B), days: Object.keys(days).length, need: NEED, obs: obs.length, ready: false, K: K, B: B, E: E, now: now, today: today, cam: { rows: F.all.length, days: Object.keys(F.by).length }, film: F }; R.habits = habits(F); R.wish = wish(R); if (R.days < NEED || obs.length < 8) return R;
    E.cams = cams(obs); shape(E); R.G = G; M = R.M = fit(obs, E); R.ready = true; R.over = over(M, obs); R.free = free(obs); R.rest = rest(M, obs, K); R.test = test(obs, E); R.list = factors(M, obs, R); R.lost = lost(M, obs, R); R.wish = wish(R); return R;
  }
  /* כמה כל יום יצא מעל או מתחת למה שהיה צפוי, אחרי כל הגורמים הידועים */
  function over(M, obs) {
    var ds = {}; obs.forEach(function (o) { var m = 0, d = ds[o.day] = ds[o.day] || { r: 0, w: 0, s: {} }; d.s[o.run] = (d.s[o.run] || 0) + o.w; o.pts.forEach(function (q) { m += effect(M, lookAt(M.E, q)).m / o.pts.length; }); d.r += o.w * (o.y - M.base[o.work] - m); d.w += o.w; });
    return Object.keys(ds).sort().map(function (k) { var d = ds[k], m = d.r / d.w, z = Object.keys(d.s).reduce(function (a, q) { return a + d.s[q] * d.s[q]; }, 0) / d.w / d.w; return { day: k, m: m, sd: Math.sqrt(M.t2 + M.u2 * z + M.s2 / d.w), pct: percent(m) }; });
  }
  /* באילו שעות הוא כותב בכל סוג יום. רק מה שכבר קרה ביומיים שונים לפחות נחשב לשעה אפשרית */
  function type(k, K) { var q = C.slot(K, k); return q.n === 0 && q.set || q.t === 'rest' || q.t === 'moed' ? '' : q.t; }
  function free(obs) {
    var o = { week: {}, fri: {}, motz: {} }, r = {}; obs.forEach(function (x) { var t = C.slot(null, x.day).t; if (!o[t]) return; x.pts.forEach(function (p) { var h = new Date(p.t).getHours(); (o[t][h] = o[t][h] || {})[x.day] = 1; }); });
    ['week', 'fri', 'motz'].forEach(function (t) { r[t] = Object.keys(o[t]).map(Number).filter(function (h) { return Object.keys(o[t][h]).length >= 2; }).sort(function (a, b) { return a - b; }); });
    if (!r.fri.length) r.fri = r.week.filter(function (h) { return h >= 6 && h < 13; }); if (!r.motz.length) r.motz = r.week.filter(function (h) { return h >= 21; }); return r;
  }
  /* מתי כדאי לקום: האורך שנותן הכי הרבה שורות, כשסופרים גם את ההפסקה עצמה. {at: דקות, drop: כמה אחוזים איטי אז} או null */
  function rest(M, obs, K) {
    var a = [].concat.apply([], obs.map(function (o) { return o.pts.map(function (p) { return p.into; }); })), top = Math.min(240, pct(a, .97)), f = function (x) { return { into: x, done: 0, hour: 12, day: 0, ago: 0 }; }, late, sum = 0, best = 0, at = 0, x, avg, b = 10; if (top < 45) return null;
    late = diff(M, f(top), f(10), ['into']); if (late.m > -.04 || late.m > -1.6 * late.sd) return null;
    for (x = 0; x < top; x += 5) { sum += Math.exp(effect(M, f(x + 2.5), ['into']).m) * 5; if (x + 5 < 30) continue; avg = sum / (x + 5 + b); if (avg > best) { best = avg; at = x + 5; } }
    return at >= top - 5 ? null : { at: Math.round(at / 5) * 5, drop: -percent(diff(M, f(at), f(10), ['into']).m), top: Math.round(top), end: -percent(late.m) };
  }
  /* הבדיקה העצמית: לומדים בלי הימים האחרונים, ומנחשים אותם. err: הטעות באחוזים, plain: הטעות של ניחוש לפי הממוצע */
  function test(obs, E) {
    var ds = [], a, b, M, e = 0, p = 0, w = 0; obs.forEach(function (o) { if (ds.indexOf(o.day) < 0) ds.push(o.day); }); if (ds.length < 14) return null;
    var cut = ds[Math.floor(ds.length * .7)]; a = obs.filter(function (o) { return o.day < cut; }); b = obs.filter(function (o) { return o.day >= cut; }); M = fit(a, E);
    b.forEach(function (o) { if (!ok(M.base[o.work])) return; var m = 0; o.pts.forEach(function (q) { m += effect(M, lookAt(E, q)).m / o.pts.length; }); e += o.w * Math.abs(o.y - M.base[o.work] - m); p += o.w * Math.abs(o.y - M.base[o.work]); w += o.w; });
    return w ? { err: Math.round(e / w * 1000) / 10, plain: Math.round(p / w * 1000) / 10, days: ds.length - Math.floor(ds.length * .7) } : null;
  }
  /* ---- גורם שיכול להיות לו אמצע טוב (חום, לחות, זווית) ----
     השוואה בין שני הקצוות לא מספיקה: כששניהם איטיים באותה מידה לא רואים כלום. לכן קודם בודקים אם הגורם משפיע בכלל (שני הפרשים מהאמצע יחד, Q),
     ורק אחר כך את הצורה: אמצע טוב נטען רק כשהעקומה יורדת משני הצדדים ברור (2), והשיא נמצא בתוך מה שבאמת נמדד גם כשמזיזים אותה בגבולות הטעות.
     השיא ממוצע ומכווץ, ולכן הגודל לא מנופח. מחזיר { q, d, a, b, best: [מ, עד] או null } */
  var DRAW = [[0, 0]]; (function () { for (var i = 1; i < 160; i++) { var u = (i * .6180339887) % 1, r = Math.sqrt(-2 * Math.log(1 - i / 160)); DRAW.push([r * Math.cos(6.2832 * u), r * Math.sin(6.2832 * u)]); } })();
  function bend(M, id, vals) {
    var g = group(id), base = { hour: 12, into: 20, done: 1, day: 0, ago: 0 }, at = function (x) { var v = Object.assign({}, base); v[id] = x; return v; }, D = function (x, y) { return diff(M, at(x), at(y), [id]); }, lo = pct(vals, .1), hi = pct(vals, .9), c = med(vals), i = g.at, p = D(lo, c), q = D(hi, c), r = D(hi, lo), cov = (p.sd * p.sd + q.sd * q.sd - r.sd * r.sd) / 2, det = p.sd * p.sd * q.sd * q.sd - cov * cov, o = { a: lo, b: hi, d: r, best: null }, e, f, x, n = 0, l1, l2, l3, k, top, grid = [], in_;
    o.q = det > 1e-14 ? (p.m * p.m * q.sd * q.sd - 2 * p.m * q.m * cov + q.m * q.m * p.sd * p.sd) / det : Math.pow(Math.abs(r.m) / (r.sd || 1), 2);
    e = M.mu[i]; f = M.mu[i + 1]; if (!(f < 0) || -f / Math.sqrt(M.S[i + 1][i + 1]) < 2) return o;
    for (k = 0; k <= 40; k++) { x = lo + (hi - lo) * k / 40; grid.push([x, D(x, c).m]); } top = grid.reduce(function (a, b) { return b[1] > a[1] ? b : a; }); if (top[0] <= pct(vals, .15) || top[0] >= pct(vals, .85)) return o;
    x = g.f(at(lo), M.E)[0]; in_ = g.f(at(hi), M.E)[0]; l1 = Math.sqrt(M.S[i][i]); l2 = M.S[i][i + 1] / l1; l3 = Math.sqrt(Math.max(0, M.S[i + 1][i + 1] - l2 * l2));
    DRAW.forEach(function (z) { var a = e + l1 * z[0], b = f + l2 * z[0] + l3 * z[1], v = -a / 2 / b; if (b < 0 && v > x && v < in_) n++; }); if (n < DRAW.length * .8) return o;
    in_ = grid.filter(function (y) { return y[1] >= top[1] - .02; }); o.best = [in_[0][0], in_[in_.length - 1][0]]; o.b = top[0]; o.a = D(lo, top[0]).m < D(hi, top[0]).m ? lo : hi; o.d = D(o.b, o.a); return o;
  }
  /* כל גורם: כמה הוא משנה בין הקצוות שבאמת נמדדו אצלו.
     say: sure = ברור, maybe = מסתמן, none = נבדק ולא נראית השפעה, few = חסרות מדידות */
  function factors(M, obs, R) {
    var all = [], out = [], base = { hour: 12, into: 20, done: 1, day: 0, ago: 0 }; obs.forEach(function (o) { var p = o.pts[Math.floor(o.pts.length / 2)], v = lookAt(M.E, p); v.k = o.day; all.push(v); });
    ['hour', 'into', 'done', 'sleep', 'debt', 'deep', 'heat', 'room', 'swing', 'damp', 'cloud', 'ink', 'open', 'pulse', 'stress', 'steps', 'day'].concat((M.E.cams || []).map(function (g) { return g.id; })).forEach(function (id) {
      var h = {}, a, x, y, d, vals, k, r = { id: id }, hrs, c; all.forEach(function (v) { if (ok(v[id])) h[v.k] = 1; }); r.days = Object.keys(h).length; vals = all.map(function (v) { return v[id]; }).filter(ok);
      if (id === 'hour') { hrs = R.free.week.map(function (q) { return { h: q, e: profile(M, q) }; }).sort(function (p, q) { return q.e.m - p.e.m; }); if (hrs.length < 2) return out.push(Object.assign(r, { say: 'few' })); r.a = hrs[hrs.length - 1].h; r.b = hrs[0].h; d = diff(M, hour(M, r.b), hour(M, r.a), ['hour', 'wake']); }
      else if (id === 'day') { a = [0, 1, 2, 3, 4, 5, 6].filter(function (q) { var z = {}; all.forEach(function (v) { if (v.day === q) z[v.k] = 1; }); return Object.keys(z).length >= 3; }).map(function (q) { return { q: q, m: effect(M, Object.assign({}, base, { day: q }), ['day']).m }; }).sort(function (p, q) { return q.m - p.m; }); if (a.length < 2) return out.push(Object.assign(r, { say: 'few' })); r.a = a[a.length - 1].q; r.b = a[0].q; d = diff(M, Object.assign({}, base, { day: r.b }), Object.assign({}, base, { day: r.a }), ['day']); }
      else {
        if (!vals.length) return out.push(Object.assign(r, { say: 'few', days: 0 })); r.a = pct(vals, .1); r.b = pct(vals, .9); if (id === 'into') r.a = Math.min(r.a, 10);
        x = Object.assign({}, base); y = Object.assign({}, base); x[id] = r.a; y[id] = r.b; d = diff(M, y, x, [id]);
        if (CURVED.indexOf(id) >= 0) { c = bend(M, id, vals); r.q = c.q; r.a = c.a; r.b = c.b; d = c.d; if (c.best) r.best = c.best; r.wide = pct(vals, .9) - pct(vals, .1); }
      }
      k = Math.abs(d.m) / (d.sd || 1); if (r.q !== undefined) k = r.q > QS ? Math.max(1.7, Math.min(k, 9)) : r.q > QM && k >= 1.7 ? Math.min(k, 2.5) : 0; if (r.q > QS && Math.abs(d.m) / (d.sd || 1) < 1.7) k = 0; r.pct = percent(d.m); r.z = k; r.say = r.days < (group(id).need || (group(id).day ? 10 : NEED)) || r.a === r.b || pct(vals.length ? vals : [0], .9) - pct(vals.length ? vals : [0], .1) < (group(id).wide || 0) ? 'few' : Math.abs(r.pct) < 2 ? 'none' : k >= 2.6 ? 'sure' : k >= 1.7 ? 'maybe' : 'none'; out.push(r);
    });
    M.E.asks.forEach(function (q) { // תשובות: כן מול לא. צריך לפחות שלושה ימים מכל צד
      var lo = {}, hi = {}, any = {}, d, r = { id: q.id, ask: true, a: 0, b: 1 }, l, u; all.forEach(function (v) { if (!ok(v[q.id])) return; any[v.k] = 1; if (v[q.id] < .4) lo[v.k] = 1; else if (v[q.id] > .6) hi[v.k] = 1; }); r.days = Object.keys(any).length; l = Object.keys(lo).length; u = Object.keys(hi).length;
      var x = Object.assign({}, base), y = Object.assign({}, base); x[q.id] = 0; y[q.id] = 1; d = diff(M, y, x, [q.id]); d.sd = Math.max(d.sd, spread(M, obs, q.id)); r.pct = percent(d.m); r.z = Math.abs(d.m) / (d.sd || 1);
      r.say = r.days < 8 || l < 3 || u < 3 ? 'few' : Math.abs(r.pct) >= 2 && r.z >= 2.8 ? 'sure' : Math.abs(r.pct) >= 2 && r.z >= 1.9 ? 'maybe' : r.z < 1.9 && r.days >= 12 && (Math.abs(d.m) + d.sd < .08 || r.days >= 45) ? 'none' : 'few'; out.push(r); // 'אין' רק כשנמדד מספיק מדויק
    });
    var rank = { sure: 0, maybe: 1, none: 2, few: 3 }; return out.sort(function (p, q) { return rank[p.say] - rank[q.say] || Math.abs(q.pct || 0) - Math.abs(p.pct || 0); });
  }
  /* ---- כמה דקות זה עולה ----
     בשבועיים האחרונים, מול מצב רגיל שנקבע מראש ולא מול היום הכי טוב: שינה רגילה שלו, דיו של שעה, הזמן להפסקה, תשובה "לא". רק מה שנמצא ברור או מסתמן. זו הערכה ולא מדידה */
  function lost(M, obs, R) {
    var from = C.shift(R.today, -14), E = M.E, ref = { sleep: E.sleep, debt: 0, ink: 1, into: R.rest ? Math.min(R.rest.at, 60) : 60 }, all = 0, o = []; obs.forEach(function (x) { if (x.day > from) all += x.m; }); if (all < 120) return { mins: Math.round(all), list: [] };
    R.list.forEach(function (r) {
      var id = r.id, q = E.asks.filter(function (y) { return y.id === id; })[0], m = 0, good; if (r.say !== 'sure' && r.say !== 'maybe') return; if (q) good = r.pct > 0 ? 1 : 0; else if (r.best) good = r.best; else if (ref[id] === undefined || !ok(ref[id])) return; else good = ref[id];
      obs.forEach(function (x) { if (x.day <= from) return; x.pts.forEach(function (p) { var v = lookAt(E, p), w, e; if (!ok(v[id]) || r.best && v[id] >= good[0] && v[id] <= good[1] || !r.best && !q && (id === 'sleep' ? v[id] >= good : v[id] <= good)) return; w = Object.assign({}, v); w[id] = r.best ? clamp(v[id], good[0], good[1]) : good; e = diff(M, v, w, [id]).m; if (e < 0) m += x.m / x.pts.length * (1 - Math.exp(e)); }); }); if (m >= 5) o.push({ id: id, mins: Math.round(m / 5) * 5, say: r.say, ask: !!q });
    });
    return { mins: Math.round(all), list: o.sort(function (a, b) { return b.mins - a.mins; }).slice(0, 4) };
  }
  /* מה שהמאמן בטאבלט רשם: [{k: 'try' או 'run'...}] */
  function coached(B) { var o = []; Object.keys(B).sort().forEach(function (k) { if (k.charAt(0) !== '_') (B[k].eye || []).forEach(function (r) { if (r[3] && r[3].co) o.push(Object.assign({ day: k }, r[3].co)); }); }); return o; }
  /* ---- מה היד עושה בשורות מהירות ואיטיות ----
     משווים כל שורה רק לשורות אחרות מאותו יום, וכל יום הוא מדידה אחת. pct: כמה הזמן של השורה שונה בין מעט להרבה (שלילי = איטי יותר) */
  var HABIT = ['dip', 'dl', 'stop', 'mx', 'bk', 'sx', 'sy', 'st', 'cv', 'h2', 'gp', 'mv', 'fx', 'as', 'th', 'en'];
  function habits(F) {
    var t = med(F.all.map(function (r) { return r.sec; })), rows = F.all.filter(function (r) { return r.sec > t * .3 && r.sec < t * 3; }); if (!rows.length) return [];
    return HABIT.map(function (q) {
      var ds = {}, a = [], D, n = 0, xx = 0, xy = 0, b, m = 0, r = { id: q }, lo, hi; rows.forEach(function (x) { if (!ok(x.f[q])) return; (ds[x.day] = ds[x.day] || []).push([x.f[q], -Math.log(x.sec)]); a.push(x.f[q]); }); D = Object.keys(ds).filter(function (k) { return ds[k].length >= 3; }); r.days = D.length; r.n = a.length;
      if (D.length < NEED || a.length < 40) return Object.assign(r, { say: 'few' }); r.a = pct(a, .1); r.b = pct(a, .9); r.mid = med(a); if (r.a === r.b) return Object.assign(r, { say: 'none', pct: 0 });
      D.forEach(function (k) { var l = ds[k], mx = 0, my = 0; l.forEach(function (p) { mx += p[0] / l.length; my += p[1] / l.length; }); ds[k] = l.map(function (p) { return [p[0] - mx, p[1] - my]; }); ds[k].forEach(function (p) { xx += p[0] * p[0]; xy += p[0] * p[1]; n++; }); }); if (!xx) return Object.assign(r, { say: 'none', pct: 0 }); b = xy / xx;
      D.forEach(function (k) { var s = 0; ds[k].forEach(function (p) { s += p[0] * (p[1] - b * p[0]); }); m += s * s; }); lo = Math.sqrt(m * D.length / (D.length - 1)) / xx; hi = b * (r.b - r.a); r.pct = percent(hi); r.z = Math.abs(b) / (lo || 1e-9);
      r.say = Math.abs(r.pct) < 3 ? 'none' : r.z >= 3.8 && D.length >= 8 ? 'sure' : r.z >= 2.8 ? 'maybe' : 'none'; return r;
    });
  }
  /* ---- מה חסר לו ---- רשימה שנשמרת בטלפון ובגיבוי, כדי שבגרסה הבאה יוסיפו בדיוק את מה שעוזר. id, n: כמה, w: חשיבות */
  function wish(R) {
    var o = [], B = R.B, F = R.film, n = F.all.length, D = Object.keys(B).filter(function (k) { return k.charAt(0) !== '_' && k >= C.shift(R.today, -45); }), has = function (f) { return D.filter(function (k) { return f(B[k]); }).length; }, add = function (id, w, x) { o.push(Object.assign({ id: id, w: w }, x)); }, part = function (f) { return n ? F.all.filter(f).length / n : 0; }, day, ds, every = 0, dim = 0;
    Object.keys(B).forEach(function (k) { if (k.charAt(0) !== '_') (B[k].eye || []).forEach(function (r) { if (r[3] && r[3].co) return; every++; if (r[3] && !(r[3].ob >= .5)) dim++; }); });
    if (has(function (d) { return d.rows; }) < NEED) add('rows', 9); if (has(function (d) { return d.s; }) < NEED) add('sleep', 8); if (has(function (d) { return d.wx; }) < NEED) add('wx', 5); if (!R.E.ink.drip.length && !R.E.ink.open.length) add('ink', 5);
    if (R.cam.days < 10) add('cam', 7, { n: R.cam.days }); else {
      ['ang', 'py', 'lt'].forEach(function (q) { var a = F.all.map(function (r) { return r.f[q]; }).filter(ok); if (a.length > 40 && pct(a, .9) - pct(a, .1) < SCALE[q] * .4) add('same_' + q, 3); });
    }
    if (n >= 20) { if (part(function (r) { return !ok(r.f.ang); }) > .5) add('ang', 7, { n: Math.round(part(function (r) { return !ok(r.f.ang); }) * 100) }); if (part(function (r) { return r.f.hq < .85; }) > .3) add('hand', 6, { n: Math.round(part(function (r) { return r.f.hq < .85; }) * 100) }); if (med(F.all.map(function (r) { return r.f.hz || 0; })) < 2) add('slow', 5); }
    if (every >= 20 && dim / every > .3) add('hidden', 6, { n: Math.round(dim / every * 100) });
    if (R.ready) { // כמה מההבדלים בין הימים ובין השורות עוד בלי הסבר, ובאילו ימים
      day = percent(Math.sqrt(R.M.t2)); ds = R.over.filter(function (d) { return Math.abs(d.pct) >= 6 && Math.abs(d.m) > 1.6 * d.sd; }).sort(function (a, b) { return Math.abs(b.m) - Math.abs(a.m); }).slice(0, 8).map(function (d) { return [d.day, d.pct]; });
      if (day >= 4 || ds.length) add('days', 8, { n: day, days: ds }); if (percent(Math.sqrt(R.M.s2)) >= 8) add('letters', 6, { n: percent(Math.sqrt(R.M.s2)) });
    }
    if (n >= 20) { add('nib', 4); add('fast', 3); } return o.sort(function (a, b) { return b.w - a.w; });
  }
  /* כמה לא בטוחה ההשפעה של תשובה אחת, כשכל יום שנענה נחשב למדידה אחת ולא לכמה: בכתיבה אחת יש גם דברים שעוד לא שאלנו עליהם */
  function spread(M, obs, id) {
    var ds = {}, a, n, mx = 0, my = 0, sxx = 0, sxy = 0, e = 0, b; obs.forEach(function (o) { var m = 0, x = null; o.pts.forEach(function (p) { var v = lookAt(M.E, p); if (ok(v[id])) x = v[id]; delete v[id]; m += effect(M, v).m / o.pts.length; }); if (x === null) return; var d = ds[o.day] = ds[o.day] || { x: x, r: 0, w: 0 }; d.r += o.w * (o.y - M.base[o.work] - m); d.w += o.w; });
    a = Object.keys(ds).map(function (k) { return { x: ds[k].x, r: ds[k].r / ds[k].w }; }); n = a.length; if (n < 4) return 1; a.forEach(function (d) { mx += d.x / n; my += d.r / n; }); a.forEach(function (d) { sxx += (d.x - mx) * (d.x - mx); sxy += (d.x - mx) * (d.r - my); }); if (!sxx) return 1; b = sxy / sxx; a.forEach(function (d) { var q = d.r - my - b * (d.x - mx); e += q * q; }); return Math.sqrt(e / (n - 2) / sxx);
  }
  /* שעה ביום רגיל: גם השעה עצמה וגם כמה זמן עבר מאז שהוא קם בדרך כלל */
  function hour(M, h) { var v = { hour: h + .5, into: 0, done: 0, day: 0, ago: 0 }; if (ok(M.E.wake) && h + .5 >= M.E.wake) v.wake = h + .5 - M.E.wake; return v; }
  function profile(M, h) { return effect(M, hour(M, h), ['hour', 'wake']); }

  /* ---- ההמלצה ---- */
  /* היום מול יום ממוצע: שינה, צעדים, היום בשבוע ומזג האוויר. why: מה תרם, מהגדול לקטן */
  function body(R, k) {
    use(R.G);
    var M = R.M, h = R.free[type(k, R.K) || 'week'] || [], noon = mid(k) + (h.length ? h[Math.floor(h.length / 2)] : 12) * H, v = lookAt(R.E, { t: k === R.today ? Math.max(noon, R.now) : noon, into: 0, done: 0 }), ids = ['sleep', 'debt', 'deep', 'steps', 'day', 'heat', 'damp', 'room', 'cloud', 'open'].concat(R.E.asks.filter(function (q) { return !q.s; }).map(function (q) { return q.id; })), e = effect(M, v, ids);
    return { pct: percent(e.m), sure: Math.abs(e.m) > 1.3 * e.sd, v: v, why: ids.map(function (id) { var x = effect(M, v, [id]); return { id: id, pct: percent(x.m), z: Math.abs(x.m) / (x.sd || 1), v: v[id] }; }).filter(function (x) { return Math.abs(x.pct) >= 2 && x.z > 1.3; }).sort(function (a, b) { return Math.abs(b.pct) - Math.abs(a.pct); }) };
  }
  /* הקטעים הטובים ביום מסוים, בשביל want שורות. usual: יום רגיל כללי, בלי הנתונים של היום עצמו (לתזכורות הקבועות) */
  function plan(R, k, want, o) {
    use(R.G); o = o || {}; var M = R.M, K = R.K, t = o.type || type(k, K), hrs = t && R.free[t] || [], work = o.work || K.cur, base = M.base[work], from = mid(k), start = k === R.today && !o.usual ? Math.max(0, Math.ceil((R.now - from) / MIN / 15) * 15) : 0, len = R.rest ? clamp(R.rest.at, 45, 120) : 90, gap = 10, picks = [], got = 0, tries = [len, 60, 30], out;
    if (!ok(base)) base = M.base[Object.keys(M.base)[0]]; if (!hrs.length || !(want > 0)) return { blocks: [], lines: 0, short: want > 0 };
    function can(m) { return hrs.indexOf(Math.floor(m / 60)) >= 0; }
    function at(m, into, done) { var v = o.usual ? hour(M, m / 60 - .5) : lookAt(R.E, { t: from + m * MIN, into: into, done: done }); v.into = into; v.done = done / 60; if (o.usual) return effect(M, v, ['hour', 'wake', 'into', 'done']); if (!ok(v.wake) && ok(M.E.wake) && m / 60 >= M.E.wake) v.wake = m / 60 - M.E.wake; if (ok(v.ink) && k !== R.today) v.ink = null; v.pulse = v.stress = null; return effect(M, v); }
    function block(a, l) { var m, s = 0, z = 0, n = 0, c = 0; for (m = a; m < a + l; m += 15) { if (!can(m)) return null; var e = at(m + 7.5, m - a + 7.5, 60); s += e.m; z += e.m - .5 * e.sd; n += Math.exp(base + e.m) / 4; c++; } return { a: a, b: a + l, score: z / c, m: s / c, lines: n }; }
    tries.forEach(function (l) {
      while (got < want && picks.length < 6) {
        var best = null, a, b; for (a = Math.ceil(start / 30) * 30; a + l <= 1440; a += 30) { if (picks.some(function (p) { return a < p.b + gap && a + l + gap > p.a; })) continue; b = block(a, l); if (b && (!best || b.score > best.score + 1e-9)) best = b; }
        if (!best) return; if (got + best.lines > want) { a = Math.max(30, Math.ceil((want - got) / best.lines * l / 15) * 15); if (a < l) best = shorter(best, a); } picks.push(best); got += best.lines;
      }
    });
    function shorter(b, l) { var x = block(b.a, l), y = block(b.b - l, l); return x.score >= y.score ? x : y; }
    out = picks.sort(function (a, b) { return a.a - b.a; }).map(function (p) { return { a: p.a, b: p.b, lines: Math.max(1, Math.round(p.lines)), pct: percent(p.m) }; });
    return { blocks: out, lines: Math.round(got), short: got < want * .98 };
  }
  /* שעה שכמעט לא נוסתה, ליד שעות טובות: שווה לבדוק פעם אחת */
  function tryHour(R) {
    use(R.G); var a = R.free.week, best = null; if (a.length < 3) return null; [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22].forEach(function (h) { if (a.indexOf(h) >= 0 || a.indexOf(h - 1) < 0 && a.indexOf(h + 1) < 0) return; var e = profile(R.M, h), s = e.m + e.sd; if (e.m > 0 && (!best || s > best.s)) best = { h: h, s: s }; }); return best && best.h;
  }
  /* שעות קבועות לתזכורות, לפי יום רגיל */
  function blocks(R, want) {
    var f = function (m) { return C.two(Math.floor(m / 60)) + ':' + C.two(m % 60); }, o = []; [['week', [0, 1, 2, 3, 4], want.week], ['fri', [5], want.fri], ['motz', [6], want.motz]].forEach(function (x) { if (x[2] > 0) plan(R, R.today, x[2], { usual: true, type: x[0] }).blocks.forEach(function (b) { o.push({ d: x[1], from: f(b.a), to: f(Math.min(1439, b.b)) }); }); }); return o.sort(function (a, b) { return a.from < b.from ? -1 : 1; });
  }
  root.Brain = { learn: learn, plan: plan, body: body, profile: profile, blocks: blocks, tryHour: tryHour, percent: percent, observe: observe, films: films, room: room, span: span, bend: bend, CAMS: CAMS, type: type, NEED: NEED };
})(typeof window === 'undefined' ? module.exports : window);
