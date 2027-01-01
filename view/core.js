/* החשבון של האפליקציה, בלי מסכים. נבדק ב-tests/core.js */
(function (root) {
  'use strict';
  var DEF = { wishes: [], works: [{ id: 'amud', name: 'עמוד', plural: 'עמודים', lines: 42, price: 0, off: 0 }, { id: 'mezuza', name: 'מזוזה', plural: 'מזוזות', lines: 21, price: 0, off: 0 }], cur: 'amud', start: 1, showPay: false, plan: null, run: null, showTime: true, members: [], aim: null, sched: { mode: 'auto', blocks: [] }, auto: [], desk: false, goals: null, deskSet: null, prefs: null, rows: null, writer: '', tools: [], care: {}, buys: [], people: [], brain: null, turn: null, upTo: null, damp: null };
  var PARTS = [{ name: 'בבוקר', to: 720 }, { name: 'בצהריים', to: 960 }, { name: 'אחר הצהריים', to: 1200 }, { name: 'בערב', to: 1440 }];
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function key(d) { return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); }
  function date(k) { var p = k.split('-'); return new Date(+p[0], p[1] - 1, +p[2], 12); }
  function shift(k, n) { var d = date(k); d.setDate(d.getDate() + n); return key(d); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function kind(e) { return e.kind || 'amud'; }
  function conf(c) { var o = {}, k; for (k in DEF) o[k] = c && c[k] !== undefined && c[k] !== null ? c[k] : DEF[k]; o = JSON.parse(JSON.stringify(o)); if (!o.sched.days && o.plan && o.plan.days) o.sched.days = o.plan.days; if (!work(o, o.cur)) o.cur = o.works[0].id; return o; }
  function work(c, id) { return c.works.filter(function (w) { return w.id === id; })[0]; }
  /* כמה שורות נכתבו מסוג מסוים לפני יום מסוים (או בכלל) */
  function count(es, id, before) { return es.reduce(function (a, e) { return a + (kind(e) === id && (!before || e.day < before) ? e.lines : 0); }, 0); }
  function position(es, w) { var line = mod(count(es, w.id) + w.off, w.lines); return { line: line, left: w.lines - line }; }
  /* ---- עמודים שנשארו באמצע ----
     w.aside = [{ line: אחרי איזו שורה עצרו, day }]. w.off הוא תמיד של העמוד שכותבים עכשיו, ולכן המעבר בין עמודים רק מזיז אותו.
     w.moves = [{ day, d }]: בכמה הוא זז בכל יום, כדי שהמשכורת של חודשים קודמים לא תשתנה. כמו Store.off */
  function offAt(w, day) { return w.off - (day ? (w.moves || []).reduce(function (s, m) { return s + (m.day >= day ? m.d : 0); }, 0) : 0); }
  function asideSum(w) { return (w.aside || []).reduce(function (s, a) { return s + a.line; }, 0); }
  function asideKey(a) { return a.day + '|' + a.line; }
  function move(w, n, day) { if (!n) return; var a = (w.moves || []).slice(), l = a[a.length - 1]; w.off += n; if (l && l.day === day) a[a.length - 1] = { day: day, d: l.d + n }; else a.push({ day: day, d: n }); w.moves = a.filter(function (m) { return m.d; }).slice(-40); }
  /* key ריק: עמוד חדש. אחרת: חוזרים לעמוד הזה. מה שבאמצע עכשיו נשמר בצד. משנה את w */
  function turn(es, w, key, day) {
    var at = position(es, w).line, a = w.aside || [], to = key ? a.filter(function (x) { return asideKey(x) === key; })[0] : { line: 0 }; if (!to || !key && !at) return false;
    a = a.filter(function (x) { return x !== to; }); var left = at ? { line: at, day: day } : null; if (root.Tik && w.tik) root.Tik.turned(w, count(es, w.id) + w.off, at, key ? to : null, left); w.aside = left ? a.concat(left) : a; move(w, to.line - at, day); return true;
  }
  /* המשתמש אמר באיזו שורה הוא: כמה שורות נוספו מאז. more = יחידות שלמות נוספות שנכתבו בינתיים */
  function advance(es, w, p, more) { return mod(p - position(es, w).line, w.lines) + (more || 0) * w.lines; }
  /* תיקון המקום בלי להוסיף שורות */
  function relocate(es, w, p) { return w.off + mod(p, w.lines) - position(es, w).line; }
  function whole(c, w, day) { return Math.max(0, Math.floor((c + offAt(w, day)) / w.lines)); }
  function units(es, w, from, to) {
    var a = count(es, w.id, from), b = count(es, w.id, to), done = Math.max(0, whole(b, w, to) - whole(a, w, from));
    // by: 'line' המשכורת נצברת מכל שורה, 'unit' רק מעמוד שהושלם
    return { lines: b - a, done: done, exact: (b - a) / w.lines, full: done * w.price, part: (b - a) / w.lines * w.price, pay: w.by === 'unit' ? done * w.price : (b - a) / w.lines * w.price };
  }
  /* תקופת משכורת: מהיום start בחודש ועד היום שלפניו בחודש הבא */
  function period(k, start, step) {
    var d = date(k), m = d.getMonth() + (d.getDate() < start ? -1 : 0) + (step || 0);
    return { from: key(new Date(d.getFullYear(), m, start, 12)), to: key(new Date(d.getFullYear(), m + 1, start, 12)) };
  }
  function totals(es) { var t = {}; es.forEach(function (e) { if (e.lines) t[e.day] = (t[e.day] || 0) + e.lines; }); return t; }
  /* הדקה ביום. רישום שנוסף בדיעבד ליום אחר אין לו שעה, ולכן הוא נספר בסוף היום */
  function minute(e) { var d = new Date(e.at); return key(d) === e.day ? d.getHours() * 60 + d.getMinutes() : 1439; }
  function upTo(es, day, m) { return es.reduce(function (a, e) { return a + (e.day === day && minute(e) <= m ? e.lines : 0); }, 0); }
  function daysBefore(es, day, max, back) {
    var t = totals(es), lim = shift(day, -(back || 30));
    return Object.keys(t).filter(function (k) { return k < day && k >= lim; }).sort().reverse().slice(0, max);
  }
  function mean(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : 0; }
  /* היום מול יום אחר, עד השעה של הרישום האחרון. 45 דקות חסד, כי לא לוחצים על ההתראה בדיוק באותה דקה */
  function compare(es, day, ref) {
    var mine = es.filter(function (e) { return e.day === day && e.lines && minute(e) < 1439; });
    ref = ref || daysBefore(es, day, 1, 7)[0];
    if (!mine.length || !ref) return null;
    var m = Math.max.apply(null, mine.map(minute)), a = upTo(es, day, m), b = upTo(es, ref, Math.min(1438, m + 45));
    return { ref: ref, minute: m, now: a, was: b, diff: a - b, less: b - a >= 2 && a < b * 0.9 };
  }
  function parts(es, day) { var last = 0; return PARTS.map(function (p) { var all = upTo(es, day, p.to - 1), n = all - last; last = all; return n; }); }
  function first(es, day) { var a = es.filter(function (e) { return e.day === day && e.lines && minute(e) < 1439; }).map(minute); return a.length ? Math.min.apply(null, a) : -1; }
  /* מה הנתונים עצמם מספרים על הפער: התחלה מאוחרת, או חלק היום שבו נכתב הכי פחות */
  function explain(es, day, ref) {
    var a = first(es, day), b = first(es, ref);
    if (a >= 0 && b >= 0 && a - b >= 45) return { code: 'late', from: a, was: b };
    var x = parts(es, day), y = parts(es, ref), worst = 0, i;
    for (i = 1; i < 4; i++) if (y[i] - x[i] > y[worst] - x[worst]) worst = i;
    return y[worst] - x[worst] > 0 ? { code: 'part', part: worst, now: x[worst], was: y[worst] } : null;
  }
  function brief(es, today) {
    var d = daysBefore(es, today, 1, 4)[0]; if (!d) return null;
    var p = daysBefore(es, d, 1, 7)[0], t = totals(es); if (!p) return { day: d, n: t[d] };
    return { day: d, n: t[d], ref: p, was: t[p], less: t[p] - t[d] >= 2 && t[d] < t[p] * 0.9, explain: explain(es, d, p) };
  }
  function pick(list, day, extra) { var n = Math.round(Date.UTC(+day.slice(0, 4), day.slice(5, 7) - 1, +day.slice(8)) / 864e5) + (extra || 0); return list[mod(n, list.length)]; }
  /* חלק היום החזק, רק כשיש מספיק ימים כדי לומר משהו */
  function strongest(es, today) {
    var ds = daysBefore(es, today, 14); if (ds.length < 5) return null;
    var s = PARTS.map(function (_, i) { return mean(ds.map(function (d) { return parts(es, d)[i]; })); }), b = s.indexOf(Math.max.apply(null, s));
    return { part: b, avg: Math.round(s[b] * 10) / 10, days: ds.length };
  }
  /* מצב הרוח לפרגון: 'good' כשהגיע ליעד או לקצב הרגיל שלו עד השעה הזו */
  function mood(es, day, goal) {
    var n = totals(es)[day] || 0; if (!n) return 'none';
    if (goal && n >= goal) return 'good';
    var ds = daysBefore(es, day, 7), c = compare(es, day);
    if (!ds.length || !c) return goal ? 'hard' : 'good';
    var usual = mean(ds.map(function (d) { return upTo(es, d, Math.min(1438, c.minute + 45)); }));
    return c.now >= usual * 0.95 ? 'good' : 'hard';
  }
  /* ---- לוח עברי. אותו חישוב כמו ב-Quiet.java, ושינוי באחד מחייב שינוי בשני ---- */
  function num(k) { return Math.round(Date.UTC(+k.slice(0, 4), k.slice(5, 7) - 1, +k.slice(8)) / 864e5); }
  function unnum(n) { return new Date(n * 864e5).toISOString().slice(0, 10); }
  function elapsed(y) { var m = Math.floor((235 * y - 234) / 19), d = 29 * m + Math.floor((12084 + 13753 * m) / 25920); return mod(3 * (d + 1), 7) < 3 ? d + 1 : d; }
  function rosh(y) { var a = elapsed(y - 1), b = elapsed(y), c = elapsed(y + 1); return b - 1373427 - 719163 + (c - b === 356 ? 2 : b - a === 382 ? 1 : 0); }
  var years = {}, hebs = {};
  function year(y) {
    if (years[y]) return years[y];
    var a = rosh(y), n = rosh(y + 1) - a, leap = n > 380, l = n % 10;
    var m = [['tishri', 30], ['heshvan', l === 5 ? 30 : 29], ['kislev', l === 3 ? 29 : 30], ['tevet', 29], ['shvat', 30]].concat(leap ? [['adar1', 30]] : [], [['adar', 29], ['nisan', 30], ['iyar', 29], ['sivan', 30], ['tamuz', 29], ['av', 30], ['elul', 29]]);
    return years[y] = { from: a, leap: leap, months: m };
  }
  function hebn(n) {
    if (hebs[n]) return hebs[n];
    var y = 5730 + Math.floor(n * 400 / 146097), i = 0, d; while (rosh(y + 1) <= n) y++; while (rosh(y) > n) y--;
    var t = year(y); d = n - t.from + 1; while (d > t.months[i][1]) d -= t.months[i++][1];
    return hebs[n] = { y: y, m: t.months[i][0], d: d, len: t.months[i][1], leap: t.leap };
  }
  function heb(k) { return hebn(num(k)); }
  /* 0 יום רגיל, 1 חול המועד, 2 יום טוב. בלי שבת */
  function holy(n) {
    var h = hebn(n), d = h.d;
    if (h.m === 'tishri') return d === 1 || d === 2 || d === 10 || d === 15 || d === 22 ? 2 : d > 15 && d < 22 ? 1 : 0;
    if (h.m === 'nisan') return d === 15 || d === 21 ? 2 : d > 15 && d < 21 ? 1 : 0;
    return h.m === 'sivan' && d === 6 ? 2 : 0;
  }
  function holiday(k) {
    var n = num(k), h = hebn(n), d = h.d, w = mod(n + 4, 7), x = holy(n);
    if (x === 1) return 'חול המועד';
    if (h.m === 'tishri' && x) return d < 3 ? 'ראש השנה' : d === 10 ? 'יום כיפור' : d === 15 ? 'סוכות' : 'שמחת תורה';
    if (x) return h.m === 'nisan' ? d === 15 ? 'פסח' : 'שביעי של פסח' : 'שבועות';
    if (n >= chanuka(h.y) && n < chanuka(h.y) + 8) return 'חנוכה';
    if (h.m === 'shvat' && d === 15) return 'ט״ו בשבט'; if (h.m === 'adar' && d === 14) return 'פורים'; if (h.m === 'iyar' && d === 18) return 'ל״ג בעומר';
    if (h.m === 'av' && (d === 9 && w !== 6 || d === 10 && w === 0)) return 'תשעה באב';
    return d === 1 || d === 30 ? 'ראש חודש' : '';
  }
  function chanuka(y) { var t = year(y); return t.from + t.months[0][1] + t.months[1][1] + 24; }
  /* תחילת החודש שבו נמצא היום, ואורכו */
  function monthOf(k, hebrew) {
    if (hebrew) { var h = heb(k); return { from: shift(k, 1 - h.d), n: h.len }; }
    var d = date(k); return { from: k.slice(0, 8) + '01', n: new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() };
  }
  /* ---- כמה כותבים בכל יום ---- */
  var SEASONS = [{ id: 'pesach1', m: 'nisan', from: 1, to: 14 }, { id: 'pesach2', m: 'nisan', from: 22, to: 30 }, { id: 'sukkot1', m: 'tishri', from: 11, to: 14 }, { id: 'sukkot2', m: 'tishri', from: 23, to: 30 }, { id: 'av', m: 'av', from: 10, to: 30 }];
  function has(v) { return v !== undefined && v !== null; }
  /* t: סוג היום. s: בין הזמנים. n: כמה שורות תוכננו, 0 = לא כותבים, null = יום רגיל בלי מספר משלו. set: נקבע ביד */
  function slotn(c, n) {
    var q = c && c.sched && c.sched.days || {}, sat = mod(n + 4, 7) === 6, h = holy(n), next = holy(n + 1), x = sat ? next : h, i, a, v, s = '';
    if (x) return { t: x === 1 ? 'moed' : 'rest', s: '', n: 0, set: false };
    var t = sat ? 'motz' : mod(n + 4, 7) === 5 || next === 2 ? 'fri' : 'week', b = hebn(n);
    for (i = 0; i < SEASONS.length; i++) { a = q.s && q.s[SEASONS[i].id] || {}; if (b.m === SEASONS[i].m && b.d >= (a.from || SEASONS[i].from) && b.d <= (a.to || SEASONS[i].to)) { s = SEASONS[i].id; v = a[t]; break; } }
    if (q.on && has(q.on[unnum(n)])) v = q.on[unnum(n)];
    if (!has(v) && t !== 'week') v = q[t];
    return { t: t, s: s, n: has(v) ? v : t === 'motz' ? 0 : null, set: has(v) };
  }
  function slot(c, k) { return slotn(c, num(k)); }
  function rest(k, c) { return slot(c, k).n === 0; }
  /* ימי כתיבה מ-a ועד b, כולל שניהם */
  function workdays(a, b, c) { var n = 0, i, e = num(b); for (i = num(a); i <= e; i++) if (slotn(c, i).n !== 0) n++; return n; }
  /* שמירת היעד: כמה יחידות כבר גמורות, ומאיפה סופרים */
  function plan(es, w, total, done, to, today) { return { work: w.id, total: total, done: done, to: to, from: today, base: count(es, w.id) + w.off - position(es, w).line, line: position(es, w).line }; }
  function written(es, w, p, before) { return Math.max(0, Math.min(p.total * w.lines, p.done * w.lines + count(es, w.id, before) + w.off + asideSum(w) - p.base)); }
  /* הקצב בפועל: שורות ליום כתיבה רגיל בשבועיים האחרונים, בלי היום שעוד לא נגמר ובלי ימים שיש להם תכנון משלהם */
  function pace(es, w, today, c) {
    return rhythm(es, w, today, c).pace;
  }
  /* הקצב, וכמה הוא קופץ מיום ליום (sd). ימים אחרונים נחשבים יותר: אחרי שבועיים יום שווה חצי. eff: כמה ימים יש כאן בפועל */
  function rhythm(es, w, today, c) {
    var ds = {}, first = '', from = shift(today, -42), no = { pace: 0, sd: 0, eff: 0 };
    es.forEach(function (e) { if (kind(e) === w.id && e.lines && e.day < today) { ds[e.day] = (ds[e.day] || 0) + e.lines; if (!first || e.day < first) first = e.day; } });
    if (!first) return no; if (first > from) from = first;
    var n = [0, 0], g = [0, 0], g2 = 0, l = [0, 0], a = [], i, q, k, f, z = num(today), p, v = 0;
    for (i = num(from); i < z; i++) { q = slotn(c, i); k = ds[unnum(i)] || 0; f = Math.pow(.5, (z - i) / 14); if (q.n) { n[1]++; g[1] += f; l[1] += k * f; } else { if (q.n === null) { n[0]++; g[0] += f; g2 += f * f; a.push([k, f]); } l[0] += k * f; } }
    if (n[0] < 3) return n[0] + n[1] >= 3 ? { pace: (l[0] + l[1]) / (g[0] + g[1]), sd: 0, eff: 0 } : no;
    p = l[0] / g[0]; a.forEach(function (x) { v += x[1] * (x[0] - p) * (x[0] - p); }); return { pace: p, sd: Math.sqrt(v / g[0]), eff: g[0] * g[0] / g2, n: n[0] };
  }
  function status(es, w, p, today, c) {
    var all = p.total * w.lines, now = written(es, w, p), start = written(es, w, p, today), left = all - now, days = 0, free = 0, fixed = 0, i, q, t = num(today), z = num(p.to);
    for (i = t; i <= z; i++) { q = slotn(c, i).n; if (q === 0) continue; days++; if (q === null) free++; else fixed += q; }
    // מה שתוכנן לשישי, למוצאי שבת ולבין הזמנים יורד קודם, והשאר מתחלק בין הימים הרגילים
    var y = rhythm(es, w, today, c), s = { all: all, now: now, left: left, pct: Math.floor(now / all * 100), units: Math.max(0, Math.floor((now - asideSum(w)) / w.lines)), days: days, fixed: fixed, today: now - start, need: free ? Math.max(0, Math.ceil((all - start - fixed) / free)) : 0, pace: y.pace, end: '', gap: 0, early: '', late: '' };
    if (left > 0 && s.pace > 0) {
      var reach = function (v) { var r = left, j; if (!(v > 0)) return 0; for (j = t + 1; j < t + 6000; j++) { q = slotn(c, j).n; r -= q === null ? v : q; if (r <= 1e-6) return j; } return 0; };
      i = reach(s.pace); if (i) { s.end = unnum(i); s.gap = z - i; }
      // הטווח שבו הסיום צפוי ברוב המקרים: גם הימים קופצים, וגם הקצב עצמו ידוע רק בערך
      if (i && y.n >= 8 && y.sd > 0) { var h = Math.max(1, left / s.pace), e = 1.1 * Math.sqrt(y.sd * y.sd * (1 / h + 1 / y.eff) + s.pace * s.pace * .0225), lo = reach(s.pace + e), hi = reach(s.pace - e); if (lo && hi && hi > lo) { s.early = unnum(lo); s.late = unnum(hi); } }
    }
    s.state = left <= 0 ? 'done' : today > p.to || !days ? 'over' : !s.end ? 'new' : s.gap >= 0 ? 'ahead' : 'behind';
    return s;
  }
  /* היעד ליום רגיל: מה שהמשתמש קבע, או מה שיעד הספר דורש, או הממוצע הרגיל */
  function base(es, c, goal, today) {
    if (goal) return { n: goal, by: 'goal' };
    var w = c.plan && work(c, c.plan.work), s = w && status(es, w, c.plan, today, c); if (s && s.need && s.state !== 'done') return { n: s.need, by: 'plan' };
    var t = totals(es), ds = daysBefore(es, today, 14); return ds.length ? { n: Math.max(1, Math.round(mean(ds.map(function (d) { return t[d]; })))), by: 'avg' } : { n: 0, by: '' };
  }
  /* היעד של היום הזה: שישי, מוצאי שבת ובין הזמנים לפי התכנון שלהם */
  function target(es, c, goal, today) { var q = slot(c, today); return q.n === null ? base(es, c, goal, today) : { n: q.n, by: q.n || q.set ? 'day' : 'rest' }; }
  function targets(es, c, goal, from, to, today) { var b = base(es, c, goal, today).n, n = 0, i, z = num(to), q; for (i = num(from); i < z; i++) { q = slotn(c, i).n; n += q === null ? b : q; } return n; }
  /* חלוקת n שורות על הימים מ-from ועד to (לא כולל). ימים שיש להם תכנון משלהם יורדים קודם, והשאר על הימים הרגילים */
  function split(n, c, from, to) {
    var r = { days: 0, free: 0, fixed: 0, need: 0 }, i, q, z = num(to);
    for (i = num(from); i < z; i++) { q = slotn(c, i).n; if (q === 0) continue; r.days++; if (q === null) r.free++; else r.fixed += q; }
    r.need = r.free ? Math.max(0, Math.ceil((n - r.fixed) / r.free - 1e-9)) : 0; r.short = Math.max(0, Math.ceil(n - r.fixed - r.need * r.free - 1e-9)); return r;
  }
  /* כמה צריך לכתוב בחודש שלם כדי להרוויח סכום. כשמשלמים רק על מה שהושלם, מעגלים ליחידה שלמה */
  function earn(want, w, c, p) {
    if (!want || !w.price) return null; var u = want / w.price; if (w.by === 'unit') u = Math.ceil(u - 1e-9);
    var r = split(u * w.lines, c, p.from, p.to); r.units = u; r.lines = Math.ceil(u * w.lines - 1e-9); return r;
  }
  function income(es, c, from, to) { return c.works.reduce(function (a, w) { return a + units(es, w, from, to).pay; }, 0); }
  /* השבוע שנגמר בשבת האחרונה (או היום, אם היום שבת), מול השבוע שלפניו, והתכנון לשבוע שאחריו */
  function weekOf(es, c, goal, today) {
    var sat = shift(today, -((date(today).getDay() + 1) % 7)), from = shift(sat, -6), next = shift(sat, 1), t = totals(es), n = 0, k;
    for (k in t) if (k >= from && k <= sat) n++;
    return { from: from, sat: sat, next: next, lines: sum(es, from, next), days: n, was: sum(es, shift(from, -7), from), pay: income(es, c, from, next), plan: targets(es, c, goal, next, shift(next, 7), today) };
  }
  function sum(es, from, to) { var t = totals(es), n = 0, k; for (k in t) if (k >= from && k < to) n += t[k]; return n; }
  /* זמן כתיבה: נשמר כרישום מסוג time:<מה כותבים>, ובמקום שורות יש בו דקות */
  function isTime(e) { return String(e.kind || '').indexOf('time:') === 0; }
  /* דקות לשורה: לפי ימים שנמדדו בחודש האחרון, ואם אין, לפי מה שהמשתמש כתב */
  function speed(es, ts, w, today) {
    var lim = shift(today, -30), d = {}, m = 0, n = 0;
    ts.forEach(function (e) { if (e.kind === 'time:' + w.id && e.day >= lim) { d[e.day] = 1; m += e.lines; } });
    es.forEach(function (e) { if (kind(e) === w.id && d[e.day]) n += e.lines; });
    if (!m || !n) return w.mins || 0;
    // יום שבו שכחו לעצור את השעון או לרשום שורות לא מטה את הקצב, וימים אחרונים נחשבים יותר (חצי אחרי שבוע). לכל יום יש קצב משלו, ולכן יום ארוך לא מכריע לבדו
    var a = [], lines = {}, mins = {}; ts.forEach(function (e) { if (e.kind === 'time:' + w.id && e.day >= lim) mins[e.day] = (mins[e.day] || 0) + e.lines; }); es.forEach(function (e) { if (kind(e) === w.id && d[e.day]) lines[e.day] = (lines[e.day] || 0) + e.lines; });
    Object.keys(d).forEach(function (k) { if (mins[k] > 0 && lines[k] > 0) a.push({ m: mins[k], n: lines[k], v: mins[k] / lines[k], w: lines[k] / (1 + lines[k] / 5) * Math.pow(.5, (num(today) - num(k)) / 7) }); });
    if (a.length < 3) return m / n; var c = middle(a); m = n = 0; a.forEach(function (x) { if (x.v > c * 1.4 || x.v < c / 1.4) return; m += Math.log(x.v) * x.w; n += x.w; }); return n ? Math.exp(m / n) : c;
  }
  /* החציון לפי משקל */
  function middle(a) { a = a.slice().sort(function (x, y) { return x.v - y.v; }); var all = a.reduce(function (s, x) { return s + x.w; }, 0) / 2, i = 0, s = a[0].w; while (s < all && i < a.length - 1) s += a[++i].w; return a[i].v; }
  /* ---- הציון היומי, 0 עד 100. מודד כמה נכתב מול כמה מהיום כבר עבר, ולכן הוא יורד ככל שהזמן עובר בלי שורות ----
     הזמן שיש לכתיבה באותו יום, ברשימה של [מתי, עד מתי]: השעות שלו, ואם אין כאלה, יום רגיל. כתיבה שנקבעה מאוחר יותר מאריכה אותו */
  function hours(c, day) {
    var z = date(day).setHours(0, 0, 0, 0), t = slot(c, day).t, a = planned(c, day).map(function (b) { var m = function (x) { x = x.split(':'); return x[0] * 60 + +x[1]; }, f = m(b.from), e = m(b.to); return [z + f * 6e4, z + (e > f ? e : e + 1440) * 6e4]; }), r = c.run, l;
    if (!a.length) a = [t === 'motz' ? [z + 19 * 36e5, z + 24 * 36e5] : [z + 9 * 36e5, z + (t === 'fri' ? 14 : 22) * 36e5]];
    l = a.reduce(function (x, b) { return Math.max(x, b[1]); }, 0); if (r && r.end > l && r.end < z + 36 * 36e5) a.push([Math.max(l, r.at), r.end]);
    return a;
  }
  /* איזה חלק מהזמן הזה כבר עבר, 0 עד 1 */
  function gone(a, now) { var s = 0, p = 0; a.forEach(function (b) { s += b[1] - b[0]; p += Math.max(0, Math.min(now, b[1]) - b[0]); }); return s ? p / s : 1; }
  /* p: כמה מהיעד נכתב. t: כמה מהיום עבר. בתחילת היום מתחילים מ-70 ועולים עם השורות. בסוף היום 30% מהיעד ומטה הם 0, ורק יעד מלא הוא 100 */
  function mark(p, t) { if (p >= 1) return 100; var a = 70 + 30 * p, z = Math.max(0, p - .3) / .7 * 100; return Math.min(99, Math.max(0, Math.round(a + (z - a) * t * t))); }
  function grade(s) { return s >= 90 ? 'מצוין' : s >= 80 ? 'טוב מאוד' : s >= 65 ? 'טוב' : s >= 45 ? 'אפשר להשלים' : s >= 20 ? 'מפגר אחרי היעד' : 'רחוק מהיעד'; }
  /* ---- מתי סיימו ומתי התחילו ---- הלילה הוא עדיפות שנייה. סיום היעד עד 16:00 = 100, ב-19:00 = 90, ב-22:00 = 70, ומשם ממשיך לרדת.
     במוצאי שבת אי אפשר לכתוב ביום, ולכן שם השעה לא מורידה. h: שעה ביום, אחרי חצות 24 ומעלה */
  var LATE = [[16, 100], [19, 90], [22, 70], [24, 50], [28, 30]];
  function cap(day, t) {
    var h = (t - date(day).setHours(0, 0, 0, 0)) / 36e5, i; if (slot(null, day).t === 'motz' || h <= 16) return 100; for (i = 1; i < LATE.length; i++) if (h <= LATE[i][0]) return LATE[i - 1][1] + (LATE[i][1] - LATE[i - 1][1]) * (h - LATE[i - 1][0]) / (LATE[i][0] - LATE[i - 1][0]); return 30;
  }
  /* יוזמה: התחלה לפני 9 בבוקר מוסיפה עד 8 נקודות, וב-5:30 את כולן. רק אם באמת נכתב אז: לפחות שישית מהיעד עד 10 בבוקר */
  var PLUS = 8;
  function early(day, start, list, goal, now) {
    var z = date(day).setHours(0, 0, 0, 0), h = (start - z) / 36e5, n = 0; if (!start || h < 3 || h >= 9) return 0; list.forEach(function (x) { if (x[0] <= Math.min(now, z + 36e6)) n += x[1]; });
    return PLUS * Math.min(1, (9 - h) / 3.5) * Math.min(1, n / Math.max(1, goal / 6));
  }
  /* הציון ברגע now. list: [מתי, כמה שורות]. start: מתי התחילו לכתוב היום. one: כמה זמן לוקחת שורה.
     מי שהגיע ליעד מקבל לפי הרגע שבו הגיע, ושורות נוספות אחר כך לא מורידות. מי שעוד לא הגיע לא יכול לקבל יותר ממי שמסיים עכשיו */
  function point(list, day, goal, a, start, one, now) {
    var n = 0, was = 0, end = 0, l = list.filter(function (x) { return x[0] <= now && x[1] > 0; }).sort(function (x, y) { return x[0] - y[0]; }), plus, i; for (i = 0; i < l.length; i++) { n += l[i][1]; if (!end && n >= goal) end = Math.max(was, l[i][0] - (n - goal) * one); was = l[i][0]; }
    plus = early(day, start, l, goal, now); return end ? { v: Math.min(100, Math.round(cap(day, end) + plus)), end: end, plus: Math.round(plus) } : { v: Math.min(99, Math.round(Math.min(mark(n / goal, gone(a, now)), cap(day, now)) + (n ? plus : 0))), end: 0, plus: Math.round(plus) };
  }
  /* מתי התחילה הכתיבה הראשונה של היום, לפי השעון. 0 כשלא נמדד */
  function began(ts, c, day) { var t = ts.reduce(function (m, e) { return e.day === day && e.lines > 0 ? Math.min(m, e.at - e.lines * 6e4) : m; }, Infinity), r = c.run; if (r && !r.train && (r.day || key(new Date(r.at))) === day) t = Math.min(t, r.at); return t === Infinity ? 0 : t; }
  /* goal: היעד של היום. now: הרגע שבודקים. cut: רישומים מהרגע הזה והלאה לא נכנסים לקצב לשעה, כי הזמן או השורות שלהם עוד לא שלמים.
     הקצב לשעה (hour, ו-rate מול הרגיל) הוא למידע בלבד. null כשאין יעד, או כשהיום עוד לא התחיל ולא נכתב כלום */
  function score(es, ts, c, day, goal, now, cut) {
    var p, n = totals(es)[day] || 0, m = 0, got = 0, want = 0, old = function (e) { return e.day < day; }, in_ = function (e) { return e.day === day && (!cut || e.at < cut); }, a, b, r, t = gone(hours(c, day), now);
    if (!goal || !n && !t) return null; a = es.filter(old); b = ts.filter(old);
    c.works.forEach(function (w) {
      var q = ts.reduce(function (x, e) { return x + (in_(e) && e.kind === 'time:' + w.id ? e.lines : 0); }, 0), l = es.reduce(function (x, e) { return x + (in_(e) && kind(e) === w.id ? e.lines : 0); }, 0), u;
      if (!q || !l) return; m += q; got += l; u = speed(a, b, w, day); want += u ? q / u : 0; if (!u) want = NaN;
    });
    r = { n: n, goal: goal, done: Math.round(n / goal * 100), past: Math.round(t * 100), hour: m ? got / m * 60 : 0, rate: want > 0 ? Math.round(got / want * 100) : 0 };
    p = point(es.filter(function (e) { return e.day === day; }).map(function (e) { return [e.at, e.lines]; }), day, goal, hours(c, day), began(ts, c, day), (speed(es, ts, work(c, c.cur), day) || 5) * 6e4, now); r.score = p.v; r.end = p.end; r.plus = p.plus; r.name = grade(r.score); return r;
  }
  /* איך הציון נקבע, במשפט */
  function scoreSay(x) { var q = x.end ? new Date(x.end) : null; return (q ? 'הגעת ליעד ב-' + two(q.getHours()) + ':' + two(q.getMinutes()) + '. ' : '') + (x.plus ? 'התחלת מוקדם, וזה מוסיף ' + (x.plus === 1 ? 'נקודה' : x.plus + ' נקודות') + '. ' : '') + 'מי שמשלים את היעד עד 4 אחר הצהריים מקבל 100, ב-7 בערב 90 וב-10 בלילה 70. התחלה לפני 9 בבוקר מוסיפה עד ' + PLUS + ' נקודות. במוצאי שבת השעה לא מורידה.'; }
  /* הציון לאורך היום, לגרף. list: [מתי, כמה שורות]. מחזיר [מתי, ציון] מתחילת היום ועד עכשיו */
  function curve(list, c, day, goal, now, ts) {
    if (!goal) return []; var a = hours(c, day), from = list.reduce(function (x, y) { return Math.min(x, y[0]); }, Math.min.apply(null, a.map(function (b) { return b[0]; }))), o = [], i, n = 36, start = began(ts || [], c, day), at = function (t) { return [t, point(list, day, goal, a, start, 3e5, t).v]; };
    from = Math.max(date(day).setHours(0, 0, 0, 0), from - 6e4); if (now <= from) return []; for (i = 0; i <= n; i++) o.push(at(from + (now - from) * i / n)); return o;
  }
  /* הכתיבה האחרונה שהסתיימה: from = מתי התחילה. null כשהזמן שלה לא נרשם */
  function recap(es, ts, from) {
    if (!from) return null; var t = ts.filter(function (e) { return e.at >= from && key(new Date(e.at)) === e.day; }).sort(function (a, b) { return a.at - b.at; })[0], old = function (e) { return e.at < from; }, n, w, u; if (!t) return null;
    n = es.reduce(function (a, e) { return a + (e.at >= from && e.at <= t.at + 6e5 && key(new Date(e.at)) === e.day ? e.lines : 0); }, 0); w = { id: t.kind.slice(5) }; u = speed(es.filter(old), ts.filter(old), w, t.day);
    return { from: from, to: t.at, m: t.lines, n: n, avg: n ? t.lines * 6e4 / n : 0, usual: u * 6e4 };
  }
  /* יום שנמדד נספר לפי השעון, ויום בלי מדידה לפי השורות כפול הקצב */
  function minutes(es, ts, c, from, to, today) {
    var d = {}, r = { m: 0, est: false };
    ts.forEach(function (e) { if (e.day >= from && e.day < to) { d[e.day] = 1; r.m += e.lines; } });
    c.works.forEach(function (w) { var v = speed(es, ts, w, today); if (v) es.forEach(function (e) { if (kind(e) === w.id && e.day >= from && e.day < to && !d[e.day]) { r.m += e.lines * v; r.est = true; } }); });
    r.m = Math.round(r.m); return r;
  }
  /* שעות הכתיבה של יום אחד: מה שהוא קבע, או מה שנלמד מהשעון. בשבת רק במוצאי שבת */
  function planned(c, day) {
    var m = c.sched.mode, a = m === 'manual' ? c.sched.blocks : m === 'auto' ? c.auto : [], d = date(day).getDay(), q = slot(c, day);
    return q.t === 'rest' || q.t === 'moed' || q.set && !q.n ? [] : (a || []).filter(function (b) { return b.d.indexOf(d) >= 0 && (d !== 6 || b.from >= '16:00'); }).sort(function (x, y) { return x.from < y.from ? -1 : 1; });
  }
  /* מצב הכתיבה ברגע מסוים, אחרי שמורידים הפסקות. אותו חישוב כמו ב-Span.java.
     run: {at, end, dur: הסוף זז עם ההפסקות, off: מילישניות של הפסקות שנגמרו, pause: {at, until: הסוף המתוכנן, 0 = עד שחוזרים, free: הפסקה בלי הגבלת זמן}}
     כשהטאבלט סופר (desk), שעת הסיום לא עוצרת: מודיעים וממשיכים, ו-past הוא הסוף שעבר */
  function look(r, now) {
    if (!r) return null; if (r.desk && r.end) { var q = {}, k; for (k in r) q[k] = r[k]; q.desk = false; var x = look(q, now); if (!x.over) return x; q.end = 0; q.dur = false; q = look(q, now); q.past = x.end; return q; }
    var p = r.pause || null, dur = !!(r.dur && r.end), was = r.off || 0, t = r.end && !dur ? Math.min(now, r.end) : now, add = 0, on = false, end = r.end || 0;
    if (p) { on = true; add = Math.max(0, t - p.at); } // הפסקה נגמרת רק באישור
    if (dur && p) end += Math.max(add, p.until ? p.until - p.at : 0);
    var over = !!end && now >= end && !(on && dur); if (end && !on) t = Math.min(t, end);
    var off = was + add, done = Math.max(0, t - r.at - off), total = end ? Math.max(1, dur ? r.end - r.at - was : r.end - r.at - off) : 0;
    return { on: on && !over, wait: on && !over && !!p.until && p.until <= now, free: !!(p && p.free), until: p && p.until || 0, since: p ? p.at : 0, end: end, off: off, done: done, total: total, left: total ? Math.max(0, total - done) : 0, frac: total ? Math.min(1, done / total) : 0, over: over };
  }
  /* "עד שעה": שעה שכבר עברה היא של מחר, אבל רק אם זה בתוך 12 שעות */
  function until(hm, now) {
    var d = new Date(now), p = hm.split(':'); d.setHours(+p[0], +p[1], 0, 0);
    if (+d <= now) d.setDate(d.getDate() + 1); return +d - now <= 432e5 ? +d : 0;
  }
  /* משפט מספר t: כל צירוף של פתיחה והמשך מופיע פעם אחת לפני שמשהו חוזר. אותו חישוב כמו ב-Days.java */
  function say(two, t, n) {
    var a = two[0], b = two[1], r = mod(t, a.length), q = Math.floor(t / a.length);
    if (n < 3 && a[r].indexOf('{n}') >= 0) return '';
    return (a[r] + ' ' + b[mod(r + q, b.length)]).replace('{n}', n + ' שורות');
  }
  /* ---- יעד לשבוע ולחצי שבוע. השבוע מתחיל ביום ראשון. cut: כמה ימים בחצי הראשון. אותו חישוב כמו half ב-Days.java ---- */
  function half(k, cut) { var d = date(k).getDay(), sun = shift(k, -d); cut = cut === 4 ? 4 : 3; return d < cut ? { from: sun, to: shift(sun, cut), first: true } : { from: shift(sun, cut), to: shift(sun, 7), first: false }; }
  function goals(es, c, today) {
    var g = c.goals || {}, sun = shift(today, -date(today).getDay()), h = half(today, g.cut), one = function (n, from, to, first) {
      if (!n) return null; var done = sum(es, from, to), was = sum(es, from, today), x = split(Math.max(0, n - was), c, today, to);
      return { n: n, done: done, left: Math.max(0, n - done), days: x.days, need: x.need, short: n > done ? x.short : 0, from: from, to: to, first: first };
    };
    return { week: one(g.week, sun, shift(sun, 7)), half: one(g.half, h.from, h.to, h.first) };
  }
  /* הממוצע ליום כתיבה בשבועיים האחרונים, והיום החזק של החודש */
  function usual(es, today) { var t = totals(es), n = function (d) { return t[d]; }, a = daysBefore(es, today, 14), b = daysBefore(es, today, 40); return { avg: mean(a.map(n)), best: b.length > 4 ? Math.max.apply(null, b.map(n)) : 0 }; }
  /* ---- כמה שווה הכתיבה שפועלת עכשיו. אותו חישוב כמו ב-Worth.java ----
     price/lines של מה שכותבים, n: שורות שנרשמו מאז ההתחלה, counted: נספר שורה אחרי שורה, pace: דקות לשורה,
     done: מילישניות שנכתבו, left: מילישניות עד הסוף או -1, goal: שורות שנשארו להיום */
  function worthOf(price, per, n, counted, pace, done, left, goal) {
    var est = !counted && !n && pace > 0, got = est ? done / 6e4 / pace : n, more = left >= 0 && pace > 0 ? left / 6e4 / pace : Math.max(0, goal - (est ? got : 0)), one = per ? price / per : 0;
    return { got: got * one, more: more * one, lines: got, left: more, est: est };
  }
  function since(es, r, member) {
    if (member) return Math.max(0, es.reduce(function (a, e) { return a + (e.day >= r.day && kind(e) === r.work ? e.lines : 0); }, 0) - (r.base || 0));
    return es.reduce(function (a, e) { return a + (e.at >= r.at && e.day >= (r.day || '') && kind(e) === r.work ? e.lines : 0); }, 0);
  }
  /* null כשאין כתיבה, כשזה אימון או כשלא נקבע מחיר. goal: כמה שורות להיום, today: כמה כבר נכתבו היום */
  function worth(es, c, now, goal, member) {
    var r = c.run, l = look(r, now), w = r && work(c, r.work || c.cur); if (!l || l.over || r.train || !w || !w.price) return null;
    return worthOf(w.price, w.lines, since(es, { at: r.at, day: r.day || key(new Date(r.at)), base: r.base, work: w.id }, member), !!r.desk, r.pace || w.mins || 0, l.done, l.end ? l.left : -1, (goal || r.goal || 0) - (totals(es)[key(new Date(now))] || 0));
  }
  /* כמה נשאר לכתיבה שפועלת עכשיו: שורות וזמן.
     run.aim = { n: כמה שורות מתחילת הכתיבה, line: עד איזו שורה, b: כמה היו רשומות באותו יום כשהתחילו }. הזמן מחושב לפי הקצב, ולכן הוא הערכה.
     kind: aim עד שורה מסוימת, end עד שעה (כמה עוד ייכנסו), goal היעד של היום. blind: מכשיר שלא רואה את השורות. null כשאין מה לומר */
  function session(es, c, now, goal, member, blind) {
    var r = c.run, l = look(r, now), w = r && (work(c, r.work || c.cur) || c.works[0]), p, wrote, est, got, left, a, day; if (!l || l.over || r.train) return null;
    p = r.pace || w.mins || 0; a = r.aim; day = r.day || key(new Date(r.at));
    if (a) {
      wrote = blind ? -1 : member ? Math.max(0, es.reduce(function (s, e) { return s + (e.day >= day && kind(e) === w.id ? e.lines : 0); }, 0) - (a.b || 0)) : since(es, { at: r.at, day: day, work: w.id }, false);
      est = wrote < 0 || !r.desk && !wrote; got = est ? p ? Math.min(a.n - 1, Math.floor(l.done / 6e4 / p)) : 0 : wrote; left = Math.max(0, a.n - got);
      return { kind: 'aim', left: left, line: a.line, page: a.line === w.lines, est: est, ms: p ? left * p * 6e4 : 0, name: w.name };
    }
    if (l.end) return p ? { kind: 'end', left: Math.floor(l.left / 6e4 / p), ms: l.left, est: true, name: w.name } : null;
    left = blind ? 0 : (goal || 0) - (totals(es)[key(new Date(now))] || 0); return left > 0 ? { kind: 'goal', left: left, ms: p ? left * p * 6e4 : 0, est: false, name: w.name } : null;
  }
  /* כמה שורות מהמקום הנוכחי עד סוף שורה line. 0 כשהיא כבר נכתבה */
  function upLine(es, w, line) { return Math.max(0, Math.min(w.lines, line) - position(es, w).line); }
  root.Core = { turn: turn, offAt: offAt, asideSum: asideSum, asideKey: asideKey, session: session, upLine: upLine, score: score, scoreSay: scoreSay, mark: mark, cap: cap, curve: curve, hours: hours, gone: gone, half: half, goals: goals, usual: usual, worthOf: worthOf, worth: worth, since: since,  split: split, earn: earn, income: income, weekOf: weekOf, num: num, unnum: unnum, heb: heb, holy: holy, holiday: holiday, monthOf: monthOf, SEASONS: SEASONS, slot: slot, base: base, targets: targets, look: look, say: say, planned: planned, until: until, isTime: isTime, speed: speed, recap: recap, minutes: minutes, rest: rest, workdays: workdays, plan: plan, written: written, pace: pace, status: status, target: target, sum: sum, DEF: DEF, PARTS: PARTS, two: two, key: key, date: date, shift: shift, mod: mod, kind: kind, conf: conf, work: work, count: count, position: position, advance: advance, relocate: relocate, units: units, period: period, totals: totals, minute: minute, upTo: upTo, daysBefore: daysBefore, mean: mean, compare: compare, parts: parts, first: first, explain: explain, brief: brief, pick: pick, strongest: strongest, mood: mood };
})(typeof window === 'undefined' ? module.exports : window);
