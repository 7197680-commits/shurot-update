/* כלי הכתיבה: מה קונים, ומה עושים כל כמה זמן. בלי מסכים. נבדק ב-tests/tools.js. אותו חשבון כמו ב-Kit.java
   conf.tools = [{ id, k: 'stock', name, w: סוג הכתיבה או '', per: כמה יחידות יוצאות מאחד, n: כמה היו בספירה, base: השורה שבה ספרו, low: ממתי להזכיר }
                 { id, k: 'care', name, every, u: 'h' שעות, 'w' שעות כתיבה, 'd' ימים }]
   בפריט קנייה גם: t: מתי לקחו אחד בפעמים האחרונות (רק כשלא יורד לבד), who: המוכר
   conf.buys = [{ i, x: הפריט, s: השם, d: יום, n: כמה, p: כמה שילמו בסך הכול, 0 = לא נרשם }], ולקניות ישנות שורה אחת לשנה: { y: '2026', p }
   conf.people = [{ id, k: 'seller' | 'buyer', name, tel, mail, ובקונה: w: מה הוא קונה, total: כמה הזמין, n: כמה היה מוכן בספירה, base: השורה שבה ספרו }]
   conf.care = { id: מתי נעשה לאחרונה. בקנייה: עד מתי לא להזכיר } */
(function (root) {
  'use strict';
  var C = root.Core || module.require('./core.js').Core, H = 36e5, MAX = 20, BUYS = 30, PEOPLE = 10;
  var UNIT = { h: ['שעה', 'שעתיים', 'שעות'], w: ['שעת כתיבה', 'שעתיים של כתיבה', 'שעות כתיבה'], d: ['יום', 'יומיים', 'ימים'] };
  function amount(n, u) { return n === 1 ? UNIT[u][0] : n === 2 ? UNIT[u][1] : n + ' ' + UNIT[u][2]; }
  function ago(n, u) { if (u === 'h' && n >= 48) { u = 'd'; n = Math.floor(n / 24); } return (n > 1 ? 'עברו ' : u === 'd' ? 'עבר ' : 'עברה ') + amount(n, u); }
  function dayNo(t) { return Math.floor((t - new Date(t).getTimezoneOffset() * 6e4) / 864e5); }
  /* המקום הכולל בסוג הכתיבה הזה, בשורות */
  function total(es, w) { return C.count(es, w.id) + w.off; }
  /* כמה קלף יצא לשימוש, בשורות: גם עמוד שנשאר באמצע כבר תפס את שלו */
  function used(es, w) { return total(es, w) + (w.aside || []).length * w.lines; }
  /* כמה נשארו. מה שכבר התחילו לכתוב עליו נחשב כאילו יצא */
  function left(n, base, now, unit) { return Math.max(0, n - Math.max(0, Math.ceil(now / unit) - Math.ceil(base / unit))); }
  /* כמה מילישניות נכתבו מאז t. times: רישומי הזמן, l: הכתיבה שפועלת עכשיו */
  function spent(times, t, run, l, now) {
    var a = times.reduce(function (s, e) { return s + Math.max(0, e.at - Math.max(t, e.at - e.lines * 6e4)); }, 0);
    return a + (run && l && !l.over && !run.train ? Math.max(0, Math.min(l.done, now - t)) : 0);
  }
  /* כמה עבר, ביחידה של התזכורת. -1: עוד לא סומן אף פעם */
  function passed(x, last, times, run, now) { return !last ? -1 : x.u === 'd' ? dayNo(now) - dayNo(last) : (x.u === 'w' ? spent(times, last, run, C.look(run, now), now) : now - last) / H; }
  /* באיזה יום ייגמרו n שורות, לפי הקצב בפועל ובלי ימים שלא כותבים בהם. '' כשעוד אין קצב, או כשזה רחוק משנה */
  function ends(n, es, w, K, today) { var p = C.pace(es, w, today, K), k = today, i; if (!p) return ''; for (i = 0; i < 366 && n > 1e-6; i++) { k = C.shift(k, 1); if (!C.rest(k, K)) n -= p; } return n > 1e-6 ? '' : k; }
  /* מתי לא יהיה מה לקחת: אחרי שגם מה שבאמצע נגמר. דברים שמורידים ביד: לפי הזמן שעבר בין לקיחה ללקיחה */
  function until(x, n, K, es, now) {
    var w = x.w && C.work(K, x.w), t = x.t || [], today = C.key(new Date(now)), u, g, k;
    if (!n) return ''; if (w) { u = w.lines * x.per; return ends(n * u + C.mod(-used(es, w), u), es, w, K, today); }
    if (x.w || t.length < 2) return ''; g = (t[t.length - 1] - t[0]) / (t.length - 1); if (g < 864e5) return '';
    k = C.key(new Date(Math.max(now, t[t.length - 1] + (n + 1) * g))); return k > C.shift(today, 366) ? '' : k;
  }
  function away(k, now) { return Math.round((C.date(k) - C.date(C.key(new Date(now)))) / 864e5); }
  /* "כשבועיים" */
  function about(d) { return d < 2 ? 'יום' : d === 2 ? 'יומיים' : d < 7 ? d + ' ימים' : d < 11 ? 'כשבוע' : d < 18 ? 'כשבועיים' : d < 25 ? 'כשלושה שבועות' : d < 46 ? 'כחודש' : d < 76 ? 'כחודשיים' : 'כ-' + Math.round(d / 30.4) + ' חודשים'; }

  /* תזכורת שלא קופצת באמצע כתיבה (מים לדיו): אומרים אותה לפני שמתחילים, ובאמצע רק אם הקצב יורד. x.calm: מה שנבחר, ובלי בחירה לפי השם. כמו Kit.calm */
  function calm(x) { return x.k === 'care' && x.u !== 'd' && (x.calm === undefined ? /(^|\s)ה?מים(\s|$)/.test(x.name) : !!x.calm); }
  /* כמה זמן הוא כותב בדרך כלל ברצף, במילישניות: האמצעי מבין הכתיבות של 30 הימים האחרונים שהתחילו בערך בשעה הזאת. 0 = עוד לא יודעים. כמו Kit.usual */
  function usual(times, now) {
    var hr = function (t) { var d = new Date(t); return d.getHours() * 60 + d.getMinutes(); }, a = times.filter(function (e) { return e.lines >= 10 && e.at <= now && now - e.at < 30 * 864e5; }), h = hr(now),
      b = a.filter(function (e) { var x = Math.abs(hr(e.at - e.lines * 6e4) - h); return Math.min(x, 1440 - x) <= 120; }), c = (b.length >= 3 ? b : a).map(function (e) { return e.lines; }).sort(function (x, y) { return x - y; });
    return c.length < 3 ? 0 : c[Math.floor(c.length / 2)] * 6e4;
  }
  /* עוד לא הגיע הזמן, אבל הוא יגיע באמצע כתיבה של ahead מילישניות. מה שמילאו ממש עכשיו לא נחשב. כמו Kit.soon */
  function soon(x, passed, ahead) { return calm(x) && passed >= x.every / 4 && passed < x.every && passed + ahead / H >= x.every; }

  /* המצב של פריט אחד: { due, text, left | passed } */
  function state(x, K, es, times, now) {
    var last = (K.care || {})[x.id] || 0, w, n, end, p, more;
    if (x.k === 'stock') {
      w = x.w && C.work(K, x.w); n = w ? left(x.n, x.base, used(es, w), w.lines * x.per) : x.n; end = until(x, n, K, es, now);
      return { left: n, end: end, in: end ? about(away(end, now)) : '', low: n <= x.low, due: n <= x.low && now >= last, text: (n ? n === 1 ? 'נשאר אחד' : 'נשארו ' + n : 'לא נשאר כלום') + (end ? '. ייגמר בעוד ' + about(away(end, now)) : '') };
    }
    p = passed(x, last, times, K.run, now); more = Math.max(1, Math.ceil(x.every - p));
    return { passed: p, due: p < 0 || p >= x.every, text: p < 0 ? 'עוד לא סומן' : p >= x.every ? ago(Math.max(1, Math.floor(p)), x.u) : 'בעוד ' + amount(more, x.u) };
  }
  /* מה צריך לפני הכתיבה: קודם מה שעושים, ואחריו מה שקונים */
  function due(K, es, times, now, ahead) { // ahead: כמה זמן עומדים לכתוב
    var a = (K.tools || []).map(function (x) { var s = state(x, K, es, times, now), sn = !!ahead && x.k === 'care' && soon(x, s.passed, ahead); return { x: x, s: s, soon: sn, calm: calm(x), id: x.id, k: x.k, name: x.k === 'stock' ? 'לקנות ' + x.name : x.name, text: x.k === 'stock' ? s.text : sn ? 'ייגמר באמצע הכתיבה. אם עושים עכשיו, לא צריך לעצור' : s.text + (s.passed < 0 ? '' : '. עושים כל ' + amount(x.every, x.u)) }; }).filter(function (y) { return y.s.due || y.soon; });
    return a.filter(function (y) { return y.k === 'care'; }).concat(a.filter(function (y) { return y.k === 'stock'; }));
  }

  /* ---- שינויים. כולם מקבלים עותק של ההגדרות ומשנים אותו ---- */
  function find(c, id) { return (c.tools || []).filter(function (x) { return x.id === id; })[0]; }
  function put(c, x) { var a = c.tools || []; c.tools = find(c, x.id) ? a.map(function (y) { return y.id === x.id ? x : y; }) : a.concat(x).slice(0, MAX); }
  function mark(c, id, t) { c.care = c.care || {}; c.care[id] = t; }
  /* ספירה חדשה: מעכשיו יש n */
  function count(c, es, id, n) { var x = find(c, id), w; if (!x) return; w = x.w && C.work(c, x.w); x.n = Math.max(0, Math.min(9999, n)); x.base = w ? used(es, w) : 0; mark(c, id, 0); }
  function bought(c, es, id, n) { var x = find(c, id), w; if (!x) return; w = x.w && C.work(c, x.w); count(c, es, id, (w ? left(x.n, x.base, used(es, w), w.lines * x.per) : x.n) + n); }
  /* לקחו אחד, בפריט שלא יורד לבד */
  function take(c, es, id, now) { var x = find(c, id); if (!x || x.n < 1) return; bought(c, es, id, -1); x.t = (x.t || []).concat(now).slice(-5); }
  /* ---- קניות וכסף ---- */
  function log(c, id, n, p, day) {
    var x = find(c, id), a = c.buys = (c.buys || []).concat({ i: uid(), x: id, s: x ? x.name : '', d: day, n: n, p: p || 0 }), old, y;
    while (a.filter(function (b) { return !b.y; }).length > BUYS) {
      old = a.filter(function (b) { return !b.y; }).sort(function (q, r) { return q.d < r.d ? -1 : q.d > r.d ? 1 : 0; })[0]; a.splice(a.indexOf(old), 1); if (!old.p) continue;
      y = a.filter(function (b) { return b.y === old.d.slice(0, 4); })[0]; if (y) y.p += old.p; else a.unshift({ y: old.d.slice(0, 4), p: old.p });
    }
  }
  function paid(c, from, to) { return (c.buys || []).reduce(function (s, b) { return s + (!b.y && b.d >= from && b.d < to ? b.p : 0); }, 0); }
  function year(c, y) { return (c.buys || []).reduce(function (s, b) { return s + ((b.y || b.d.slice(0, 4)) === y ? b.p : 0); }, 0); }
  function lastBuy(c, id) { return (c.buys || []).filter(function (b) { return b.x === id; }).pop(); }
  /* ---- קונים ומוכרים ---- */
  function person(c, id) { return (c.people || []).filter(function (p) { return p.id === id; })[0]; }
  function people(c, k) { return (c.people || []).filter(function (p) { return p.k === k; }); }
  function save(c, p) { var a = c.people || []; c.people = person(c, p.id) ? a.map(function (y) { return y.id === p.id ? p : y; }) : a.concat(p).slice(0, PEOPLE); }
  function forget(c, id) { c.people = c.people.filter(function (p) { return p.id !== id; }); (c.tools || []).forEach(function (x) { if (x.who === id) delete x.who; }); }
  /* כמה מוכן לקונה. n: ספירה חדשה, מעכשיו מוכנים n */
  function ready4(p, K, es) { var w = C.work(K, p.w), d; if (!w) return null; d = Math.max(0, p.n + Math.floor(total(es, w) / w.lines) - Math.floor(p.base / w.lines)); return { w: w, done: p.total ? Math.min(d, p.total) : d, line: p.total && d >= p.total ? 0 : C.position(es, w).line, all: !!p.total && d >= p.total }; }
  function made(c, es, p, n) { var w = C.work(c, p.w); p.n = n; p.base = w ? total(es, w) : 0; }
  function finish(p, K, es, today) { var r = ready4(p, K, es); return !r || !p.total || r.all ? '' : ends((p.total - r.done) * r.w.lines - r.line - C.asideSum(r.w), es, r.w, K, today); }
  function sayBuyer(p, K, es, end) {
    var r = ready4(p, K, es); if (!r) return '';
    return 'שלום ' + p.name + ',\n' + (r.all ? 'הכול כתוב: ' + p.total + ' ' + r.w.plural + '.' : 'עדכון על ה' + r.w.plural + ': ' + (r.done ? 'כבר כתבתי ' + r.done + (p.total ? ' מתוך ' + p.total : '') + '.' : 'עוד אין אחד שלם' + (p.total ? ', מתוך ' + p.total : '') + '.') + (r.line ? '\nעכשיו אני באמצע עוד ' + r.w.name + ', בשורה ' + r.line + ' מתוך ' + r.w.lines + '.' : '')) + (end ? '\nלפי הקצב שלי אסיים בערך ב' + end + '.' : '') + '\nיום טוב!';
  }
  function saySeller(p, x, n) { return 'שלום' + (p ? ' ' + p.name : '') + ',\nאני רוצה להזמין ' + x.name + ': ' + (n === 1 ? 'יחידה אחת' : n + ' יחידות') + '.\nיש במלאי? כמה זה יעלה, ומתי אפשר לקבל?\nיום טוב!'; }
  /* המספר כמו שווטסאפ צריך: 972501234567. '' כשהוא לא תקין */
  function tel(v) { var plus = /^\s*(\+|00)/.test(v), d = String(v).replace(/\D/g, '').replace(/^00/, ''); if (!plus && d.charAt(0) === '0') d = '972' + d.slice(1); if (d.indexOf('9720') === 0) d = '972' + d.slice(4); return (d.indexOf('972') === 0 ? /^972\d{8,9}$/ : plus ? /^\d{8,15}$/ : /^$a/).test(d) ? d : ''; }
  function drop(c, id) { c.tools = c.tools.filter(function (x) { return x.id !== id; }); if (c.care) delete c.care[id]; }
  function uid() { return 't' + Date.now().toString(36).slice(-5) + Math.floor(Math.random() * 1296).toString(36); }
  /* רשימת ההצעות: קלף לכל סוג כתיבה, ואחריו מה שלא יורד לבד */
  function ready(K) {
    return K.works.map(function (w) { var per = w.per || (w.id === 'amud' ? 4 : 1); return { key: 'w:' + w.id, note: 'יורד לבד לפי מה שכתבת', x: { k: 'stock', name: per > 1 ? 'יריעות ל' + w.plural : 'קלפים ל' + w.plural, w: w.id, per: per, n: 0, base: 0, low: per > 1 ? 1 : 3 } }; }).concat([
      { key: 'pens', note: 'מורידים בלחיצה כשלוקחים חדש', x: { k: 'stock', name: 'קולמוסים', w: '', per: 1, n: 0, base: 0, low: 2 } },
      { key: 'inks', note: 'מורידים בלחיצה כשפותחים חדש', x: { k: 'stock', name: 'בקבוקי דיו', w: '', per: 1, n: 0, base: 0, low: 1 } },
      { key: 'water', note: 'כל שעתיים, לפני שהדיו מתייבש', x: { k: 'care', name: 'להוסיף מים לדיו', every: 2, u: 'h' } },
      { key: 'drop', note: 'כל כמה שעות', x: { k: 'care', name: 'להחליף דיו בטפטפת', every: 4, u: 'h' } },
      { key: 'open', note: 'כל כמה ימים, שלא יתייבש. תזכורת לכל סוג דיו', x: { k: 'care', name: 'לפתוח את הדיו', every: 7, u: 'd' } },
      { key: 'other', note: 'כל דבר שעושים כל כמה זמן', x: { k: 'care', name: '', every: 7, u: 'd' } }]);
  }
  /* ---- מעבר לעמוד הבא כשהזמן ארוך מהעמוד, והשלמה בפעם אחרת ----
     o: { per: מילישניות לשורה, 0 = לא ידוע, ahead: כמה עומדים לכתוב, 0 = לא ידוע, sure: הוא קבע את הזמן, now, end: עמוד נגמר עכשיו }
     conf.turn = { off: לא להציע, at: מתי ענה לאחרונה, day: היום שבו אמר "לא עכשיו" על השלמה }. מחזיר null או { t, p, b: [[מה לבחור, טקסט]] }, והראשון הוא המומלץ */
  function long(ms) { var m = Math.max(5, Math.round(ms / 3e5) * 5), h = Math.floor(m / 60); return m < 60 ? m + ' דקות' : (h === 1 ? 'שעה' : h === 2 ? 'שעתיים' : h + ' שעות') + (m % 60 ? ' ו-' + m % 60 + ' דקות' : ''); }
  function some(n) { return n === 1 ? 'שורה אחת' : n + ' שורות'; }
  function freshOne(w) { return w.id === 'amud' ? 'עמוד חדש' : w.id === 'mezuza' ? 'מזוזה חדשה' : w.name + ' מההתחלה'; }
  function wait(w, a, per) { var n = w.lines - a.line; return 'שורה ' + a.line + ' (עוד ' + some(n) + (per ? ', בערך ' + long(n * per) : '') + ')'; }
  function turn(K, es, w, o) {
    var q = K.turn || {}, p = C.position(es, w), per = o.per || 0, today = C.key(new Date(o.now)), a = w.aside || [], need = p.left * per, full = w.lines * per, ahead = o.ahead || H, lim, slack = per / 2, b, back = [], short;
    if (!o.end && (q.off || o.now - (q.at || 0) < 6e5)) return null;
    // כתיבה ארוכה מעמוד שלם תיקטע בכל מקרה, ולכן שם שואלים רק כשנשארה פחות משעה
    lim = full >= ahead ? ahead : H; short = !o.end && p.line > 0 && per > 0 && full > need && need < lim - slack;
    // עמוד מתאים להשלמה: לא ייגמר באמצע, או שייגמר בערך כשהכתיבה נגמרת. מה שמחכה יומיים מוצע בכל מקרה
    a.forEach(function (x) { var n = (w.lines - x.line) * per; if (!p.line || !per || n >= ahead - slack || ahead - n <= Math.max(9e5, 2 * per) || !short && x.day <= C.shift(today, -2)) back.push(x); });
    if (!short && (!back.length || p.line && q.day === today)) return null;
    b = back.slice().sort(function (x, y) { return x.day < y.day ? -1 : x.day > y.day ? 1 : 0; }).slice(0, 3).map(function (x) { return [C.asideKey(x), 'להשלים מ' + wait(w, x, per)]; });
    if (!p.line) return { t: o.end ? 'ה' + w.name + ' הושלם' + (w.id === 'mezuza' ? 'ה' : '') : 'מה כותבים עכשיו?', p: a.length === 1 ? 'יש ' + w.name + ' להשלמה.' : 'יש ' + a.length + ' שמחכים להשלמה.', b: b.concat([['stay', 'להתחיל ' + freshOne(w)]]) };
    if (short) return { t: 'ה' + w.name + (w.id === 'mezuza' ? ' תיגמר' : ' ייגמר') + ' באמצע הכתיבה', p: 'נשארו ' + some(p.left) + ', בערך ' + long(need) + '. ' + (!o.ahead ? '' : o.sure ? 'הכתיבה תהיה בערך ' + long(ahead) + '. ' : 'בדרך כלל אתה כותב עכשיו בערך ' + long(ahead) + '. ') + 'אפשר לעבור הלאה, ואזכיר לך להשלים בזמן אחר.', b: b.concat([['new', 'לעבור ל' + freshOne(w)], ['stay', 'להמשיך משורה ' + p.line + ' בכל זאת']]) };
    return { t: 'זמן טוב להשלים', p: 'עכשיו אתה בשורה ' + p.line + '. מה שבאמצע יישמר, ותוכל לחזור אליו.', b: b.concat([['stay', 'לא עכשיו, להמשיך משורה ' + p.line]]) };
  }
  /* הרשימה המלאה, לבחירה בכל זמן */
  function pages(es, w, per) { var p = C.position(es, w); return { p: (p.line ? 'עכשיו אתה בשורה ' + p.line + ' מתוך ' + w.lines + '.' : 'עכשיו אתה בתחילת ה' + w.name + '.') + ((w.aside || []).length ? '' : ' אין כרגע מה להשלים.'), b: (w.aside || []).map(function (x) { return [C.asideKey(x), 'לחזור ל' + wait(w, x, per)]; }).concat(p.line ? [['new', 'לעבור ל' + freshOne(w) + ', ולהשלים אחר כך']] : []) }; }
  /* מבצע את הבחירה על עותק של ההגדרות */
  function choose(c, es, id, v, now) { var w = C.work(c, id), day = C.key(new Date(now)), q = c.turn || {}, ok = v !== 'stay' && C.turn(es, w, v === 'new' ? '' : v, day); c.turn = { at: now, day: v === 'stay' ? day : q.day || '' }; if (q.off) c.turn.off = true; return ok; }
  function chose(w, v, was) { return v === 'new' ? 'עברת ל' + freshOne(w) + '. שורה ' + was + ' נשמרה להשלמה' : 'ממשיכים משורה ' + v.split('|')[1]; }

  root.Tools = { turn: turn, pages: pages, choose: choose, chose: chose, used: used, calm: calm, usual: usual, soon: soon, state: state, due: due, left: left, spent: spent, passed: passed, amount: amount, find: find, put: put, mark: mark, count: count, bought: bought, drop: drop, id: uid, take: take, log: log, paid: paid, year: year, lastBuy: lastBuy, person: person, people: people, save: save, forget: forget, ready4: ready4, made: made, finish: finish, sayBuyer: sayBuyer, saySeller: saySeller, tel: tel, about: about, PEOPLE: PEOPLE, ready: ready, MAX: MAX, WEEK: 7 * 864e5 };
})(typeof window === 'undefined' ? module.exports : window);
