/* הלחות בשולחן: מה נרשם ממד הלחות, המינימום והמקסימום של היום, ומה זה עושה לקצב. משותף לטאבלט ולטלפון. חישוב וטקסט בלבד. נבדק ב-tests/damp.js
   conf.damp: { r: [[מתי, עכשיו, מינימום, מקסימום]] } באחוזים, null = לא נרשם. conf.brain.hum: מה שהטלפון למד { say, days, lo, hi, pct, mins } */
(function (root) {
  'use strict';
  var KEEP = 700, LOW = 5, TOP = 99;
  function ok(x) { return typeof x === 'number' && isFinite(x); }
  function list(K) { return K && K.damp && Array.isArray(K.damp.r) ? K.damp.r : []; }
  function start(t) { return new Date(t).setHours(0, 0, 0, 0); }
  /* היום שבו t: {now, at, lo, hi, n} או null */
  function day(K, t) {
    var a = start(t), b = new Date(a); b.setDate(b.getDate() + 1); b = +b; var v = [], x = null, l = list(K).filter(function (r) { return r[0] >= a && r[0] < b; });
    l.forEach(function (r) { v = v.concat(r.slice(1, 4).filter(ok)); if (ok(r[1]) && (!x || r[0] >= x[0])) x = r; }); return v.length ? { now: x ? x[1] : null, at: x ? x[0] : 0, lo: Math.min.apply(null, v), hi: Math.max.apply(null, v), n: l.length } : null;
  }
  /* f: {now, lo, hi}. מחזיר מה לא הגיוני, או '' */
  function wrong(f, K, t) {
    var all = [f.now, f.lo, f.hi].filter(ok), was; if (!all.length) return 'כותבים לפחות מספר אחד'; if (all.some(function (x) { return x < LOW || x > TOP || x % 1; })) return 'צריך מספרים שלמים בין ' + LOW + ' ל-' + TOP;
    if (ok(f.lo) && ok(f.hi) && f.lo > f.hi || ok(f.now) && (ok(f.lo) && f.lo > f.now || ok(f.hi) && f.hi < f.now)) return 'המינימום צריך להיות הכי נמוך, והמקסימום הכי גבוה';
    was = day(K, t); if (ok(f.now) && was && was.at && t - was.at < 2 * 36e5 && Math.abs(f.now - was.now) >= 25 && !f.sure) return '?'; return '';
  }
  function add(c, f, t) { var r = list(c).concat([[t, ok(f.now) ? f.now : null, ok(f.lo) ? f.lo : null, ok(f.hi) ? f.hi : null]]).sort(function (a, b) { return a[0] - b[0]; }); c.damp = Object.assign({}, c.damp, { r: r.slice(-KEEP) }); }
  function drop(c, t) { c.damp = Object.assign({}, c.damp, { r: list(c).filter(function (r) { return r[0] !== t; }) }); }
  /* כמה ימים כבר נרשמו */
  function days(K) { var o = {}; list(K).forEach(function (r) { if (ok(r[1])) o[start(r[0])] = 1; }); return Object.keys(o).length; }
  function out(h, x) { return !!h && ok(h.lo) && (h.say === 'sure' || h.say === 'maybe') && ok(x) && (x < h.lo || x > h.hi); }
  /* כמה אחוז לאט יותר, כשיודעים כמה מהר יותר במקום הטוב */
  function slow(p) { return Math.round(p / (100 + p) * 100); }
  /* מה שנמצא עד עכשיו, במשפט */
  function found(h, n) {
    if (!h || h.say === 'few' || !h.say) return 'כדי לדעת כמה הלחות משפיעה עליך צריך לפחות 10 ימי כתיבה עם רישום, בלחויות שונות.' + (n ? ' ' + (n === 1 ? 'נרשם יום אחד' : 'נרשמו ' + n + ' ימים') + '.' : ''); if (h.say === 'none') return 'נבדק, ולא רואים שהלחות משנה לך את הקצב.';
    var s = h.say === 'maybe' ? 'מסתמן ש' : '', m = h.mins ? ' בשבועיים האחרונים זה עלה לך בערך ' + h.mins + ' דקות, לפי ההערכה.' : '';
    return ok(h.lo) ? s + 'הכי טוב לך בין ' + h.lo + '% ל-' + h.hi + '% לחות. הרחק מהטווח אתה כותב בערך ' + slow(h.pct) + '% לאט יותר.' + m : s + 'ככל שהלחות ' + (h.pct > 0 ? 'גבוהה' : 'נמוכה') + ' יותר אתה כותב מהר יותר, עד ' + Math.abs(h.pct) + '% בין הקצוות שנמדדו.';
  }
  /* מהטלפון לטאבלט: רק המסקנה */
  function learned(R) { var x = R && R.ready && R.list.filter(function (r) { return r.id === 'room'; })[0], l; if (!x || !x.days) return null; l = (R.lost && R.lost.list || []).filter(function (y) { return y.id === 'room'; })[0]; var o = { say: x.say, days: x.days, pct: x.pct || 0 }; if (x.best) { o.lo = Math.round(x.best[0]); o.hi = Math.round(x.best[1]); } if (l) o.mins = l.mins; return o; }
  root.Damp = { list: list, day: day, wrong: wrong, add: add, drop: drop, days: days, out: out, slow: slow, found: found, learned: learned };
})(typeof window === 'undefined' ? module.exports : window);
