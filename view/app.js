(function () {
  'use strict';
  var N = window.Native, C = window.Core, G2 = window.Tools, X = window.TEXTS, S, K, tab = 'today', shown = null, step = 0, refDay = '', span = 'week', inv = 'sheet', hour = -1, monthWork = '', busy = '', err = '', failed = false, timer, onSave, last = '', drawn = {}, said = { key: '', t: '' }, near = null, host = '', held = 0, holdT, cals = { m: {} }, phase = '', setIn = '', find = '', lastMsgs = null, raw = '';
  var VIEW = 'https://7197680-commits.github.io/shurot-update/view/#';
  var KIND = { week: 'יום רגיל', fri: 'שישי וערב חג', motz: 'מוצאי שבת' }, SEASON = { pesach1: 'בין הזמנים לפני פסח', pesach2: 'בין הזמנים אחרי פסח', sukkot1: 'בין הזמנים לפני סוכות', sukkot2: 'בין הזמנים אחרי סוכות', av: 'בין הזמנים אב' };
  var HM = { tishri: 'תשרי', heshvan: 'חשוון', kislev: 'כסלו', tevet: 'טבת', shvat: 'שבט', adar1: 'אדר א׳', adar: 'אדר', nisan: 'ניסן', iyar: 'אייר', sivan: 'סיוון', tamuz: 'תמוז', av: 'אב', elul: 'אלול' };
  var PERM = [['now', 'מתי הוא כותב', 'אם הוא כותב עכשיו, ומתי הוא מסיים היום'], ['end', 'לשנות את שעת הסיום', 'להקדים או להאריך כשהוא כותב'], ['today', 'השורות של היום', 'כמה נכתב היום וכמה נשאר לסוף העמוד, בלי השעות'], ['month', 'מה נכתב החודש', 'עמודים ומזוזות שהושלמו'], ['msg', 'לכתוב לך הודעה', 'קופצת בטאבלט ובטלפון שלך. הוא יראה גם הודעות שלך'], ['book', 'איפה הספר עומד', 'כמה נכתב, ומתי הוא יסתיים'], ['pay', 'המשכורת', 'המחיר ומה שהצטבר החודש']];
  var $ = function (id) { return document.getElementById(id); };
  var DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'], LET = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
  var SHORT = ['בוקר', 'צהריים', 'אחה״צ', 'ערב'];
  var MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
  var I = {
    ink: '<path d="M9 4h6M10 4v4l-4 5v5a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-5l-4-5V4M6 14h12"/>', cart: '<path d="M3 4h2l2.500 11h10L20 7H6.200"/><circle cx="9" cy="19" r="1.500"/><circle cx="16" cy="19" r="1.500"/>',
    today: '<path d="M20 4C12 4 7 9 6 15l-2 5M6 16c7 1 12-2 14-12M11 20h9"/>',
    compare: '<path d="M3 17l5-6 4 3 8-9M3 21h18"/>', month: '<path d="M5 20v-6M10 20V9M15 20v-8M20 20V5"/>',
    settings: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>',
    chat: '<path d="M4 5h16v11H10l-4 4v-4H4z"/>', bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', save: '<path d="M12 3v11M7 10l5 5 5-5M4 20h16"/>', pen: '<path d="M4 20l1-5L16 4l4 4L9 19z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    bt: '<path d="M7 7l10 10-5 4V3l5 4L7 17"/>', phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', right: '<path d="M9 5l7 7-7 7"/>', left: '<path d="M15 5l-7 7 7 7"/>',
    coin: '<ellipse cx="12" cy="6.500" rx="7" ry="3"/><path d="M5 6.500V12c0 1.700 3.100 3 7 3s7-1.300 7-3V6.500M5 12v5.500c0 1.700 3.100 3 7 3s7-1.300 7-3V12"/>',
    down: '<path d="M4 7l6 6 3-3 7 7M20 11v6h-6"/>', up: '<path d="M4 17l6-6 3 3 7-7M20 13V7h-6"/>', tip: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.500c1 1 1 1.500 1 2.500h6c0-1 0-1.500 1-2.500A6 6 0 0 0 12 3z"/>', heart: '<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>'
  };
  function icon(n) { return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' + I[n] + '</svg>'; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function now() { return C.key(new Date()); }
  function lines(n) { return n === 1 ? 'שורה אחת' : n + ' שורות'; }
  function units(w, n) { return n !== 1 ? n + ' ' + esc(w.plural) : w.id === 'amud' ? 'עמוד אחד' : w.id === 'mezuza' ? 'מזוזה אחת' : '1 ' + esc(w.name); }
  function money(n) { return '₪' + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ','); }
  function one(n) { return String(Math.round(n * 10) / 10); }
  /* כמה נשאר, ביחידות שכל אחד בחר: עמודים, יריעות או שורות */
  function pages(w, t) { return t === 1 ? units(w, 1) : t < 1 ? 'פחות מ' + (w.id === 'mezuza' ? 'מזוזה אחת' : w.id === 'amud' ? 'עמוד אחד' : esc(w.name) + ' 1') : t + ' ' + esc(w.plural); }
  function amount(w, n) {
    n = Math.max(0, n); if (S.unit === 'line') return lines(Math.ceil(n)); var t = Math.round(n / w.lines * 10) / 10, q = per(w), a, b;
    if (S.unit !== 'sheet' || !q || t < q) return pages(w, t);
    a = Math.floor(t / q); b = Math.round((t - a * q) * 10) / 10; return (a === 1 ? 'יריעה אחת' : a + ' יריעות') + (b ? b === 1 ? ' ועמוד אחד' : ' ו-' + b + ' עמודים' : '');
  }
  function unitSeg() { return '<div class="seg in" role="group" aria-label="באיזו מידה להראות כמה נשאר">' + [['page', 'עמודים'], ['sheet', 'יריעות'], ['line', 'שורות']].map(function (x) { return '<button data-a="unit" data-v="' + x[0] + '" aria-pressed="' + (S.unit === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
  function hm(m) { return C.two(Math.floor(m / 60)) + ':' + C.two(m % 60); }
  function clock(t) { var d = new Date(t); return hm(d.getHours() * 60 + d.getMinutes()); }
  function name(k) {
    if (k === now()) return 'היום'; if (k === C.shift(now(), -1)) return 'אתמול';
    var d = C.date(k); return 'יום ' + DAYS[d.getDay()] + ', ' + d.getDate() + ' ב' + MONTHS[d.getMonth()];
  }
  function shortName(k) { return k === now() ? 'היום' : k === C.shift(now(), -1) ? 'אתמול' : 'יום ' + DAYS[C.date(k).getDay()] + (k < C.shift(now(), -6) ? ' ' + C.date(k).getDate() + '.' + (C.date(k).getMonth() + 1) : ''); }
  /* אותיות עבריות למספר: 15 הוא ט״ו, 787 הוא תשפ״ז */
  function gem(n) {
    var o = ''; while (n >= 400) { o += 'ת'; n -= 400; } if (n >= 100) { o += 'קרש'[Math.floor(n / 100) - 1]; n %= 100; }
    if (n === 15 || n === 16) o += n === 15 ? 'טו' : 'טז'; else o += (n >= 10 ? 'יכלמנסעפצ'[Math.floor(n / 10) - 1] : '') + (n % 10 ? 'אבגדהוזחט'[n % 10 - 1] : '');
    return o.length > 1 ? o.slice(0, -1) + '״' + o.slice(-1) : o + '׳';
  }
  function hmName(h) { return h.m === 'adar' && h.leap ? 'אדר ב׳' : HM[h.m]; }
  function hebrew(k) { var h = C.heb(k); return gem(h.d) + ' ב' + hmName(h); }
  function parse(s) { S = JSON.parse(s); if (S.light) S.focus = false; K = C.conf(S.conf); S.time = S.entries.filter(C.isTime); S.entries = S.entries.filter(function (e) { return !C.isTime(e); }); spot(); }
  /* מכשיר שרואה רק את השורות של היום מקבל בהרשאות (at) את המקום בעמוד בתחילת היום, וסופר משם. S.spot: האם המקום ידוע */
  function spot() {
    var p = S.p || {}, a = p.at, w = cur(); S.spot = !S.member || !!(p.month || p.book || p.pay); if (S.spot) return;
    if (a && a.w === w.id && a.d >= C.shift(now(), -1)) { w.off = a.n - C.count(S.entries, w.id, a.d); S.spot = true; }
  }
  function load() { parse(raw = N.state()); if (S.asker && !S.viewer) { var n = C.base(S.entries, K, S.goal, now()).n; if (n !== S.daily) { S.daily = n; N.set(JSON.stringify({ daily: n })); } } }
  function cur() { return C.work(K, K.cur); }
  function pay() { return !S.viewer || K.showPay; }

  /* ---- היום ---- */
  function entriesOf(k) {
    var a = S.entries.concat(S.viewer ? [] : S.time).filter(function (e) { return e.day === k; }).sort(function (x, y) { return y.at - x.at; });
    if (!a.length) return '';
    return '<div class="list">' + a.map(function (e) {
      var t = C.isTime(e), w = C.work(K, t ? e.kind.slice(5) : C.kind(e));
      return '<button class="item" data-a="edit" data-v="' + esc(e.id) + '"><span class="g"><b>' + (t ? 'זמן כתיבה: ' + dur(e.lines) : lines(e.lines)) + '</b><small>' + clock(e.at) + (w && K.works.length > 1 ? ' · ' + esc(w.name) : '') + (e.device ? ' · <bdi>' + esc(e.device) + '</bdi>' : '') + '</small></span>' + icon('left') + '</button>';
    }).join('') + '</div>';
  }
  function syncText() {
    if (!S.code && !S.member) return '';
    if (S.member && failed) return (S.near ? 'הטלפון של הסופר לא קרוב, או שהאפליקציה שלו סגורה' : 'אין חיבור כרגע') + (S.synced ? '. עודכן לאחרונה ב-' + clock(S.synced) : '');
    if (failed || S.pending) return failed ? 'אין חיבור לענן כרגע. הכל שמור, ויישלח כשיהיה' : 'שולח לענן…';
    return S.synced ? 'מסונכרן, עודכן ב-' + clock(S.synced) : 'מסנכרן…';
  }
  function works() {
    return '<div class="chips tight" role="group" aria-label="מה כותבים עכשיו">' + K.works.map(function (w) { return '<button class="chip' + (w.id === K.cur ? ' sel' : '') + '" aria-pressed="' + (w.id === K.cur) + '" data-a="cur" data-v="' + esc(w.id) + '">' + esc(w.name) + '</button>'; }).join('') + '</div>';
  }
  function reasonText(r) { return r ? (r.c === 'other' ? r.t : (X.reasons[r.c] || {}).name || '') : ''; }
  function tipFor(k, r, ex) {
    var c = r && X.reasons[r.c] ? r.c : ex && ex.code === 'late' ? 'late' : '';
    return C.pick(c ? X.reasons[c].tips : X.general, k);
  }
  function tipBox(t) { return '<p class="tip">' + icon('tip') + '<span><b>טיפ לחיסכון בזמן</b>' + esc(t) + '</span></p>'; }
  function why(ex) {
    if (!ex) return '';
    if (ex.code === 'late') return 'הרישום הראשון היה ב-' + hm(ex.from) + ', וביום שלפניו ב-' + hm(ex.was) + '.';
    return 'רוב הפער היה ' + C.PARTS[ex.part].name + ': ' + ex.now + ' מול ' + ex.was + '.';
  }
  function insight(full) {
    var k = now(), c = C.compare(S.entries, k), r = (S.whys || {})[k];
    if (!c) return '';
    var o = '<section class="page note-' + (c.less ? 'less' : 'more') + '"><div class="row top"><span class="badge">' + icon(c.less ? 'down' : 'up') + '</span><div class="g"><b class="t">' + (c.diff === 0 ? 'אותו הספק כמו ' + shortName(c.ref) : lines(Math.abs(c.diff)) + (c.diff < 0 ? ' פחות' : ' יותר') + ' מ' + shortName(c.ref)) + '</b><p>עד ' + hm(c.minute) + ' נכתבו היום ' + c.now + '. ' + (c.ref === C.shift(k, -1) ? 'אתמול' : 'ב' + shortName(c.ref)) + ' עד אותה שעה: ' + c.was + '.</p></div></div>';
    if (c.less && !S.viewer) {
      if (r) o += '<p class="reason">הסיבה שרשמת: <b>' + esc(reasonText(r)) + '</b> <button class="link" data-a="why">לשנות</button></p>' + tipBox(tipFor(k, r));
      else o += '<button class="btn main" data-a="why">מה עיכב היום?</button>';
    }
    if (!full) o += '<button class="btn" data-a="tab" data-v="compare">לראות בגרף</button>';
    return o + '</section>';
  }
  function yesterday() {
    if (S.viewer) return '';
    var b = C.brief(S.entries, now()); if (!b || !b.ref) return '';
    var r = (S.whys || {})[b.day], d = b.n - b.was;
    var o = '<section class="page"><b class="t">' + (b.day === C.shift(now(), -1) ? 'אתמול' : 'ב' + shortName(b.day)) + ': ' + lines(b.n) + '</b><p>' + (d === 0 ? 'כמו ביום הכתיבה שלפניו.' : lines(Math.abs(d)) + (d < 0 ? ' פחות' : ' יותר') + ' מיום הכתיבה שלפניו.') + (b.less ? ' ' + why(b.explain) : d > 0 ? ' יפה מאוד.' : '') + '</p>';
    if (b.less) o += (r ? '<p class="reason">הסיבה שרשמת: <b>' + esc(reasonText(r)) + '</b></p>' : '<button class="btn" data-a="why" data-v="' + b.day + '">לרשום מה עיכב</button>') + tipBox(tipFor(b.day, r, b.explain));
    return o + '</section>';
  }
  /* משפט עידוד: מתחלף בכל פתיחה, אחרי כל רישום ובלחיצה. המונה נשמר, ולכן אין חזרות */
  function fresh(role) {
    if (role === 'writer') { var y = clear(); if (y) return y; }
    var k = now(), n = C.totals(S.entries)[k] || 0, two = X.say[role][C.mood(S.entries, k, goalOf(k))], t = '', i;
    for (i = 0; i < 200 && !t; i++) t = C.say(two, S.words = (S.words || 0) + 1, n);
    N.set(JSON.stringify({ words: S.words })); return t;
  }
  /* עידוד עם עובדה ברורה: מה הכי קרוב עכשיו, או כמה שווה וכמה זמן לוקחת עוד שורה. בכל לחיצה נושא אחר */
  var whys = [];
  function clear() {
    var X = window.Cheer, w = cur(), k = now(), x = X.about(C, S.entries, K, k, C.target(S.entries, K, S.goal, k).n, C.speed(S.entries, S.time, w, k), w), a; if (!S.spot) x.o.page = -1; a = X.ORDER.filter(function (q) { return x.o[q] > 0 && x.o[q] <= 12; }).sort(function (p, q) { return x.o[p] - x.o[q]; }).concat(x.more); var i = S.words = (S.words || 0) + 1, q, t;
    if (!C.totals(S.entries)[k] || !a.length || i % (a.length + 1) === a.length) return ''; N.set(JSON.stringify({ words: i }));
    q = a[i % (a.length + 1)]; t = X.next(q, x.o[q] || 1, x.v(q), Math.floor(i / (a.length + 1)), whys).slice(0, 2); return (K.writer && i % 2 ? K.writer + ', ' : '') + t.join(' ');
  }
  /* היעד של יום מסוים: שישי, מוצאי שבת ובין הזמנים לפי מה שתוכנן להם */
  function goalOf(k) { var q = C.slot(K, k); return q.n === null ? S.goal : q.n; }
  function praise() {
    var k = now(), key = k + S.viewer + C.mood(S.entries, k, goalOf(k)) + S.entries.filter(function (e) { return e.day === k; }).length + '/' + (C.totals(S.entries)[k] || 0);
    if (said.key !== key) said = { key: key, t: fresh(S.viewer ? 'viewer' : 'writer') };
    return said.t;
  }
  function cheerCard() {
    return '<section class="page praise"><span class="badge">' + icon('heart') + '</span><p id="praise">' + esc(praise()) + '</p>' + (S.viewer ? '<button class="btn main" data-a="cheer">לשלוח לו מילה טובה</button>' : '') + '<button class="link" data-a="another">משפט אחר</button>' + (N.speak ? '<button class="link" data-a="hear">לשמוע בקול</button>' : '') + '</section>';
  }
  /* עידוד לבית: עוד כמה שורות הוא מסיים את העמוד או את היעד, ולמה כדאי לתת לו להמשיך */
  function homeCard() {
    if (!S.viewer || S.hint === false || S.member && !S.p.today) return '';
    var r = live(), k = now(), w = r && C.work(K, r.work) || cur(), n = C.totals(S.entries)[k] || 0, q = C.position(S.entries, w), known = S.spot && (w.id === K.cur || !S.member || S.p.month || S.p.book || S.p.pay), x; if (r && r.train) return '';
    x = window.Cheer.home(window.TEXTS.home, n, S.member ? goalOf(k) : wantNow(), !known ? -1 : q.line ? q.left : n ? 0 : w.lines, !!r && !look().on, w.name, r && r.desk && r.pace || 0); if (!x) return '';
    return '<section class="page home"><span class="badge">' + icon('heart') + '</span><div class="g"><b class="t">' + esc(x[0]) + '</b><p>' + (x[1] ? '<b>' + x[1] + '</b> ' : '') + esc(x[2]) + '</p>' + (r && !r.desk ? '<p class="note">לפי הרישום האחרון שלו</p>' : '') + '</div></section>';
  }
  function hintRow() { return '<div class="list" style="margin-top:14px">' + sw('hint', 'לראות כמה נשאר לו', 'עוד כמה שורות הוא מסיים את העמוד או את היעד, עם מילה טובה לבית. כאן ובהתראה', S.hint !== false) + '</div>'; }
  /* זיכרון קטן של המסך עצמו: מה פתוח ואיזו הודעה כבר נקראה. לא מסתנכרן */
  function keep(k, v) { try { if (v === undefined) return window.localStorage.getItem(k) || ''; window.localStorage.setItem(k, v); } catch (e) { } return ''; }
  var folds = {}, seen = +keep('seen') || 0; keep('folds').split(',').forEach(function (k) { if (k) folds[k] = true; });
  function unread() { return (S.msgs || []).filter(function (m) { return !m.mine && m.at > seen; }).length; }
  /* כרטיס שנפתח בנגיעה. כשהוא סגור התוכן שלו לא מחושב ולא מצויר */
  function fold(id, title, note, body) {
    var on = !!folds[id];
    return '<section class="fold' + (on ? ' on' : '') + '"><button data-a="fold" data-v="' + id + '" aria-expanded="' + on + '"><span class="g"><b>' + title + '</b>' + (note ? '<small>' + note + '</small>' : '') + '</span>' + icon('left') + '</button>' + (on ? '<div class="in">' + body() + '</div>' : '') + '</section>';
  }
  function head() {
    var d = new Date(), h = hebrew(now()), x = C.holiday(now()), q = C.slot(K, now()), n = unread();
    return '<div class="top2"><div class="g"><h1>יום ' + DAYS[d.getDay()] + '</h1><p class="date">' + h + ' ' + gem(C.heb(now()).y % 1000) + ' · ' + d.getDate() + ' ב' + MONTHS[d.getMonth()] + '</p>' + (x || q.s ? '<p class="date"><b>' + (x || SEASON[q.s]) + '</b></p>' : '') + '</div>' +
      (talk() && !S.member ? '<button class="ib chat" data-a="msgs" aria-label="הודעות' + (n ? ', ' + n + ' חדשות' : '') + '">' + icon('chat') + (n ? '<em>' + n + '</em>' : '') + '</button>' : '') + (S.web || S.site || !S.ready ? '' : '<button class="ib chat upd' + (newer() ? ' new' : '') + '" data-a="updsheet" aria-label="עדכון האפליקציה' + (newer() ? ', יש גרסה חדשה' : '') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M5 20h14"/></svg></button>') + '</div>';
  }
  function newer() { return S.hostApp > S.ver || !!(S.upd && S.upd.code > S.ver); }
  /* המילים של השורה הבאה, מתוך התיקון */
  function tikLine() {
    var w = cur(), x; if (!TK.fits(w)) return ''; x = TK.at(w, C.count(S.entries, w.id) + w.off); if (!x) return S.viewer ? '' : '<button class="line" data-a="tikkun"><span class="g"><b>באיזה עמוד בתורה אתה?</b><small>בוחרים פעם אחת, והמילים של השורה יופיעו כאן</small></span>' + icon('left') + '</button>';
    var k = TK.weight(x.p, x.l), t = TK.size(k), n = TK.note(x.p, x.l); var g = tikAim(), m = tikMany();
    return '<div class="tikbox many"><button data-a="tikkun" aria-label="לפתוח את העמוד השלם"><small><b>' + TK.title(x) + '</b> · ' + esc(TK.parsha(x.p, x.l)) + (t ? ' · <em>' + t + '</em>' : '') + (n ? ' · <em>' + esc(n) + '</em>' : '') + '</small>' + TK.ahead(w, tikTotal(w), m < 3 ? m : m - 1, g, m > 2) + '</button><div class="tikgo"><button data-a="tikkun">' + (g ? 'עד <b>' + (g.p === x.p ? '' : 'עמוד ' + TK.gem(g.p) + ', ') + 'שורה ' + g.l + '</b>. ' + (g.n === 1 ? 'נשארה שורה אחת' : 'נשארו ' + g.n + ' שורות') : S.viewer ? 'לפתוח את העמוד' : 'לבחור עד איזו שורה להגיע') + '</button><div class="tikn" role="group" aria-label="כמה שורות לראות"><button data-a="tikn" data-v="-1" aria-label="פחות שורות"' + (m <= 1 ? ' disabled' : '') + '>−</button><span>' + lines(m) + '</span><button data-a="tikn" data-v="1" aria-label="יותר שורות"' + (m >= 42 ? ' disabled' : '') + '>+</button></div></div></div>';
  }
  function tikTotal(w) { return C.count(S.entries, w.id) + w.off; }
  function tikMany() { return Math.max(1, Math.min(42, +keep('tik3') || 3)); }
  /* השורה שרוצים להגיע אליה: מה שנבחר בעמוד, ואם לא נבחר, מה שנשאר מהיעד של היום */
  function tikAim() { var w = cur(); if (!TK.fits(w)) return null; return TK.aim(w, tikTotal(w), K.upTo, C.slot(K, now()).t === 'moed' ? 0 : wantNow() - (C.totals(S.entries)[now()] || 0)); }
  /* כמה כתבתי וכמה נשאר: הדבר הראשון שרואים */
  function hero() {
    var k = now(), n = C.totals(S.entries)[k] || 0, w = cur(), p = C.position(S.entries, w), q = C.slot(K, k), moed = q.t === 'moed', G = moed ? 0 : wantNow(), left = Math.max(0, G - n), m = C.period(k, K.start), day = 0, mon = 0, priced = false, x = scoreNow(), o;
    var by = q.set && G === q.n ? q.s ? ', לפי התכנון לבין הזמנים' : q.t === 'fri' ? ', לפי התכנון ליום שישי' : q.t === 'motz' ? ', לפי התכנון למוצאי שבת' : '' : '';
    o = '<section class="page hero">' + (K.works.length > 1 && !live() ? works() : '') + '<div class="pair' + (x ? ' three' : '') + '"><div><span>' + (S.viewer ? 'נכתבו היום' : 'כתבתי היום') + '</span><b>' + n + '</b></div>' + (G ? '<div class="' + (left ? 'left' : 'full') + '"><span>' + (left ? 'נשאר להיום' : 'היעד הושג') + '</span><b>' + (left || (n > G ? '\u200e+' + (n - G) : '✓')) + '</b></div>' : '') + scoreBox(x) + '</div>';
    if (G) { var pc = Math.min(100, Math.round(n / G * 100)); o += '<div class="meter" role="img" aria-label="' + pc + ' אחוז מהיעד של היום"><i style="width:' + Math.max(1, pc) + '%"></i></div><p class="goal">מתוך ' + lines(G) + ' להיום' + by + '</p>' + scoreLine(x); }
    else o += '<p class="goal">' + (moed ? 'חול המועד. היום לא כותבים' : q.set && q.n === 0 ? 'היום לא תוכננה כתיבה' : 'עוד לא נקבע יעד להיום') + '</p>' + (moed || q.set || S.viewer ? '' : '<button class="btn" data-a="goal">לקבוע יעד יומי</button>');
    var spot = '<span class="g"><b>' + (p.line ? 'שורה ' + p.line + ' מתוך ' + w.lines : 'בתחילת ה' + esc(w.name)) + '</b><small>' + (p.line ? 'נשארו ' + p.left + ' לסוף ה' + esc(w.name) : w.lines + ' שורות לכתוב') + '</small></span>';
    o += S.viewer ? '<div class="line">' + spot + '</div>' : '<button class="line" data-a="where" aria-label="לעדכן באיזו שורה אני עכשיו">' + spot + icon('pen') + '</button>' + ((w.aside || []).length ? '<button class="line" data-a="pages"><span class="g"><b>' + (w.aside.length === 1 ? 'שורה ' + w.aside[0].line + ' מחכה להשלמה' : w.aside.length + ' ' + esc(w.plural) + ' מחכים להשלמה') + '</b><small>לחזור ולהשלים</small></span>' + icon('left') + '</button>' : '');
    o += tikLine();
    if (pay() && !live()) { K.works.forEach(function (x) { if (!x.price) return; priced = true; day += C.units(S.entries, x, k, C.shift(k, 1)).pay; mon += C.units(S.entries, x, m.from, m.to).pay; }); if (priced) o += '<div class="cash"><span>נכנס היום<b>' + money(day) + '</b></span><span>נכנס החודש<b>' + money(mon) + '</b></span></div>'; }
    return o + '</section>';
  }
  /* הציון היומי. כתיבה שעוד רצה, או שעוד לא ענו כמה נכתב בה, לא נכנסת לקצב */
  function scoreNow() {
    var r = live(), p = S.pend, cut = r ? r.at : p && p.slot ? p.long ? p.run || p.slot : p.slot : 0;
    return C.score(S.entries, S.viewer && !K.showTime ? [] : S.time, K, now(), wantNow(), Date.now(), cut);
  }
  /* הציון לצד "כתבתי" ו"נשאר", כדי שכפתור הכתיבה יישאר במסך הראשון. נגיעה מסבירה איך הוא מחושב */
  function scoreBox(x) { return x ? '<button data-a="score" aria-label="הציון של היום ' + x.score + ' מתוך 100, ' + x.name + '. איך הוא מחושב"><span>הציון היומי</span><b>' + x.score + '</b></button>' : ''; }
  function scoreLine(x) { return x ? '<p class="goal hourly">עברו ' + x.past + '% מהיום' + (x.hour ? ' · ' + lines(Math.round(x.hour)) + ' לשעה' + (x.rate ? ' (' + x.rate + '% מהרגיל)' : '') : '') + '</p>' : ''; }
  function today() {
    var o = '';
    if (S.asker && !S.canNotify) o += '<div class="warn"><b>ההתראות חסומות במכשיר הזה.</b> בלי אישור, השאלה לא תקפוץ.<button class="btn main" data-a="perm">לאשר התראות</button></div>';
    // בזמן כתיבה השעון ראשון. בלי כתיבה: המספרים, התחלה, ורישום בנגיעה אחת
    if (live()) o += clockBtn() + homeCard() + coinCard() + hero() + (S.viewer ? '' : updCard() + toolsCard());
    else o += hero() + homeCard() + (S.viewer ? '' : updCard()) + clockBtn() + (S.viewer ? '' : toolsCard()) + askCard() + (BR && BR.ready ? brainCard() : '') + coinCard() + (S.viewer ? '' : recapCard());
    if (!S.viewer) o += '<div class="two solo"><button class="btn" data-a="rec">לרשום שורות ביד</button><button class="btn" data-a="day" data-v="' + now() + '">רישומי היום</button></div><div class="two solo"><button class="btn" data-a="tools">כלי כתיבה</button><button class="btn" data-a="buyers">עדכון לקונה</button></div>';
    return o + cheerCard() + planFold() + (insight() || yesterday()) + (BR && BR.ready ? '' : brainCard());
  }

  /* רישום בנגיעה אחת, בלי לפתוח חלון. כשהטאבלט סופר לבד, או כשיש שאלה פתוחה על הכתיבה האחרונה, אין צורך בו */
  function quick() {
    if (S.viewer || live() || rowsOf() || S.pend && S.pend.slot) return '';
    return '<div class="quick"><b id="quickT">כתבתי עכשיו</b><div role="group" aria-labelledby="quickT">' + S.amounts.map(function (a) { return '<button data-a="add" data-v="' + a + '" aria-label="הוספת ' + lines(a) + '">\u200e+' + a + '</button>'; }).join('') + '</div></div>';
  }
  /* סיום הספר במסך הבית: שורה אחת, והפרטים נפתחים בנגיעה */
  function planFold() {
    var q = planOf(), s = q && q.s; if (!q || s.state === 'over') return planCard(false);
    return fold('goalbook', 'סיום הספר: ' + s.pct + '%', s.state === 'done' ? 'הכל נכתב. מזל טוב!' : s.end ? 'בקצב הזה: ' + long(s.end) : 'עד ' + long(q.p.to), function () { return planCard(false); });
  }

  /* שישי ומוצאי שבת הקרובים */
  function weekend() {
    var k = now(), d = C.date(k).getDay(), sat = C.shift(k, 6 - d), fri = C.shift(sat, -1), f = C.slot(K, fri), m = C.slot(K, sat), no = function (q) { return q.t === 'rest' || q.t === 'moed'; };
    return { fri: fri >= k && !no(f) ? fri : '', sat: !no(m) ? sat : '', f: f, m: m };
  }
  function weekendCard() {
    var x = weekend(); if (!x.fri && !x.sat) return '';
    var t = function (q) { return q.set ? q.n ? lines(q.n) : 'לא כותבים' : 'עוד לא תוכנן'; };
    return '<section class="page"><b class="t">מה התכנון לסוף השבוע?</b><div class="calc">' + (x.fri ? '<div><b class="s">' + t(x.f) + '</b><span>ביום שישי</span></div>' : '') + (x.sat ? '<div><b class="s">' + t(x.m) + '</b><span>במוצאי שבת</span></div>' : '') + '</div><button class="btn" data-a="weekend">לתכנן שישי ומוצאי שבת</button></section>';
  }

  /* ---- השוואה ---- */
  function chart(k, ref, days) {
    var W = Math.min(560, window.innerWidth) - 70, H = 214, L = 30, B = 26, T = 12;
    var mins = S.entries.filter(function (e) { return (e.day === k || e.day === ref || days.indexOf(e.day) >= 0) && e.lines; }).map(C.minute).filter(function (m) { return m < 1439; });
    var h0 = Math.floor(Math.min.apply(null, mins.concat(480)) / 60), h1 = Math.min(24, Math.ceil(Math.max.apply(null, mins.concat(1200)) / 60));
    var cm = C.compare(S.entries, k), end = cm ? cm.minute : -1;
    var avg = function (m) { return C.mean(days.map(function (d) { return C.upTo(S.entries, d, m); })); };
    var top = Math.max(5, C.upTo(S.entries, k, 1439), ref ? C.upTo(S.entries, ref, 1439) : 0, avg(1439)), st = [1, 2, 5, 10, 20, 50, 100, 200, 500].filter(function (s) { return top / s <= 4; })[0] || 1000; top = Math.ceil(top / st) * st;
    var x = function (m) { return L + (m - h0 * 60) / ((h1 - h0) * 60) * (W - L - 8); }, y = function (v) { return T + (1 - v / top) * (H - T - B); };
    var path = function (f, to) { var s = '', m, v; for (m = h0 * 60; m <= to; m += 5) { v = f(m); s += (s ? 'L' : 'M') + x(m).toFixed(1) + ' ' + y(v).toFixed(1); } return s; };
    var o = '<svg id="chart" data-h0="' + h0 + '" data-h1="' + h1 + '" data-l="' + L + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="שורות מצטברות לפי שעה. הנתונים מופיעים גם בטבלה שמתחת"><g class="grid">', v, h, every = h1 - h0 > 12 ? 4 : 2;
    for (v = 0; v <= top; v += st) o += '<line x1="' + L + '" x2="' + (W - 4) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (L - 7) + '" y="' + (y(v) + 5) + '" text-anchor="end">' + v + '</text>';
    for (h = Math.ceil(h0 / every) * every; h <= h1; h += every) o += '<text x="' + x(h * 60) + '" y="' + (H - 5) + '" text-anchor="middle">' + h + '</text>';
    o += '</g>';
    if (days.length > 1) o += '<path class="avg" d="' + path(avg, Math.min(1438, h1 * 60)) + '"/>';
    if (ref) o += '<path class="ref" d="' + path(function (m) { return C.upTo(S.entries, ref, m); }, Math.min(1438, h1 * 60)) + '"/>';
    if (end >= 0) { var d = path(function (m) { return C.upTo(S.entries, k, m); }, end) + 'L' + x(end) + ' ' + y(cm.now); o += '<path class="wash" d="' + d + 'L' + x(end) + ' ' + y(0) + 'L' + L + ' ' + y(0) + 'Z"/><path class="me" d="' + d + '"/><circle class="dot" cx="' + x(end) + '" cy="' + y(cm.now) + '" r="6"/>'; }
    if (hour >= h0 && hour <= h1) o += '<line class="cross" x1="' + x(hour * 60) + '" x2="' + x(hour * 60) + '" y1="' + T + '" y2="' + (H - B) + '"/>';
    return o + '</svg>';
  }
  function compare() {
    var k = now(), days = C.daysBefore(S.entries, k, 7), o = '<h1>ההתקדמות</h1>' + goalsCard() + (!S.viewer && new Date().getDay() >= 4 ? weekendCard() : '') + progress() + '<h2>היום מול ימים אחרים</h2>', sun = C.shift(k, -C.date(k).getDay()), m = C.period(k, K.start);
    o += days.length ? versus(k, days) : '<p class="empty">ההשוואה תתחיל מחר, אחרי יום אחד של רישומים. כאן יופיעו קו של היום וקו של אתמול, לפי אותן שעות.</p>';
    o += '<h2>עוד נתונים</h2>';
    if (!S.viewer || K.showTime) o += fold('time', 'זמן כתיבה', 'כמה זמן נכתב וכמה נשאר', timeCard);
    o += fold('plan', 'סיום הספר', planOf() ? 'עד ' + long(K.plan.to) : 'עוד לא נקבע תאריך', function () { return planCard(true); });
    if (S.entries.length) o += fold('yield', 'עמודים ויריעות', 'השבוע, שבוע שעבר והחודש', function () { return yields([['השבוע', sun, C.shift(sun, 7)], ['שבוע שעבר', C.shift(sun, -7), sun], ['החודש', m.from, m.to]]) || '<p class="empty">עוד לא נכתב בשבועיים האחרונים.</p>'; });
    if (days.length) o += fold('parts', 'לפי חלקי היום', 'בוקר, צהריים, אחר הצהריים וערב', function () { return partsTable(k, days); });
    if (rowsCard()) o += fold('rows', 'השורות מהטאבלט', 'הזמן של כל שורה היום', rowsCard);
    return o;
  }
  function refOf(days) { return days.indexOf(refDay) >= 0 ? refDay : days[0]; }
  function versus(k, days) {
    var ref = refOf(days), o = '<div class="chips">' + days.slice(0, 5).map(function (d) { return '<button class="chip' + (d === ref ? ' sel' : '') + '" aria-pressed="' + (d === ref) + '" data-a="ref" data-v="' + d + '">' + shortName(d) + '</button>'; }).join('') + '</div>';
    var cm = C.compare(S.entries, k, ref), m = hour >= 0 ? hour * 60 : cm ? cm.minute : 1439, slack = hour < 0 && cm ? Math.min(1438, m + 45) : m, avg = C.mean(days.map(function (d) { return C.upTo(S.entries, d, slack); }));
    return o + '<section class="page"><b class="t">שורות מצטברות לפי שעה</b><div class="legend"><span class="k me">היום <b>' + C.upTo(S.entries, k, m) + '</b></span><span class="k ref">' + shortName(ref) + ' <b>' + C.upTo(S.entries, ref, slack) + '</b></span>' + (days.length > 1 ? '<span class="k avg">ממוצע <b>' + one(avg) + '</b></span>' : '') + '</div><p class="note">' + (hour < 0 ? cm ? 'עד הרישום האחרון של היום, ' + hm(m) + '. נגיעה בגרף מראה שעה אחרת.' : 'עוד אין רישום היום. נגיעה בגרף מראה שעה מסוימת.' : 'עד השעה ' + hm(hour * 60)) + '</p>' + chart(k, ref, days) + '</section>' + insight(true) + (S.viewer ? '' : yesterday());
  }
  function partsTable(k, days) {
    var ref = refOf(days), a = C.parts(S.entries, k), b = C.parts(S.entries, ref), g = C.PARTS.map(function (_, i) { return C.mean(days.map(function (d) { return C.parts(S.entries, d)[i]; })); }), s = S.viewer ? null : C.strongest(S.entries, k);
    return '<table class="tbl in"><thead><tr><th></th><th>היום</th><th>' + shortName(ref) + '</th><th>ממוצע</th></tr></thead><tbody>' + C.PARTS.map(function (p, i) { return '<tr><th>' + ['עד 12:00', '12:00 עד 16:00', '16:00 עד 20:00', 'אחרי 20:00'][i] + '</th><td><b>' + a[i] + '</b></td><td>' + b[i] + '</td><td>' + one(g[i]) + '</td></tr>'; }).join('') + '</tbody></table>' +
      (s && s.avg ? '<p class="note">השעות החזקות שלך: ב-' + s.days + ' ימי הכתיבה האחרונים נכתב הכי הרבה <b>' + C.PARTS[s.part].name + '</b>, ' + s.avg + ' שורות בממוצע. כדאי לשמור את השעות האלה פנויות לכתיבה.</p>' : '');
  }
  /* ---- התקדמות בצבעים ---- */
  /* עמודים ויריעות במקום שורות, לפי מה שנכתב הכי הרבה בתקופה */
  function mainWork(from, to) {
    var best = cur(), most = 0; K.works.forEach(function (w) { var n = C.units(S.entries, w, from, to).lines; if (n > most) { most = n; best = w; } }); return best;
  }
  function inUnits(w, n) { var u = one(n / w.lines); return u === '1' ? w.id === 'amud' ? 'עמוד אחד' : '1 ' + esc(w.name) : u + ' ' + esc(w.plural); }
  function ring(cls, label, n, goal, w) {
    var q = per(w), r = 38, c = 2 * Math.PI * r, p = goal ? Math.min(1, n / goal) : 0;
    return '<div class="ring ' + cls + '"><svg viewBox="0 0 92 92" aria-hidden="true"><circle class="tr" cx="46" cy="46" r="' + r + '"/>' + (p ? '<circle class="fl" cx="46" cy="46" r="' + r + '" stroke-dasharray="' + (p * c).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 46 46)"/>' : '') + '<text x="46" y="54" text-anchor="middle">' + one(n / w.lines) + '</text></svg><b>' + label + '</b><span>' + (goal ? n >= goal ? 'היעד הושלם' : 'מתוך ' + inUnits(w, goal) : esc(w.plural)) + '</span>' + (q ? '<span class="sh">' + one(n / w.lines / q) + ' יריעות</span>' : '') + '</div>';
  }
  function progress() {
    var k = now(), t = C.totals(S.entries), g = C.target(S.entries, K, S.goal, k), bs = C.base(S.entries, K, S.goal, k), sun = C.shift(k, -C.date(k).getDay()), m = C.period(k, K.start), days, i, o;
    var sums = [t[k] || 0, C.sum(S.entries, sun, C.shift(sun, 7)), C.sum(S.entries, m.from, m.to)];
    var w = mainWork(m.from, m.to);
    o = '<section class="page"><div class="rings">' + ring('c0', 'היום', sums[0], g.n, w) + ring('c1', 'השבוע', sums[1], C.targets(S.entries, K, S.goal, sun, C.shift(sun, 7), k), w) + ring('c2', 'החודש', sums[2], C.targets(S.entries, K, S.goal, m.from, m.to, k), w) + '</div><p class="note">' + (g.by === 'day' ? 'להיום תוכננו ' + inUnits(w, g.n) + '. ' : '') + (bs.by === 'goal' ? 'לפי היעד שקבעת, ' : bs.by === 'plan' ? 'לפי מה שצריך כדי לסיים בזמן, ' : bs.by ? 'לפי הממוצע הרגיל, ' : 'היעד יופיע אחרי יום כתיבה אחד.') + (bs.n ? inUnits(w, bs.n) + ' ביום כתיבה רגיל.' : '') + '</p></section>';
    var tabs = [['day', 'היום'], ['week', 'השבוע'], ['mon', 'החודש']];
    o += '<div class="seg" style="margin-top:16px" role="group" aria-label="תקופה">' + tabs.map(function (x) { return '<button data-a="span" data-v="' + x[0] + '" aria-pressed="' + (x[0] === span) + '">' + x[1] + '</button>'; }).join('') + '</div>';
    if (span === 'day') days = [k]; else for (days = [], i = span === 'week' ? sun : m.from; i < (span === 'week' ? C.shift(sun, 7) : m.to); i = C.shift(i, 1)) days.push(i);
    var ps = days.map(function (d) { return C.parts(S.entries, d); }), tot = ps.map(function (p) { return p[0] + p[1] + p[2] + p[3]; }), sum = tot.reduce(function (a, b) { return a + b; }, 0), by = [0, 1, 2, 3].map(function (x) { return ps.reduce(function (a, p) { return a + p[x]; }, 0); });
    var max = Math.max.apply(null, (span === 'day' ? by : tot).concat(1)), bars;
    if (span === 'day') bars = by.map(function (v, x) { return '<div class="bar"><em>' + (v || '') + '</em><u class="c' + x + '" style="height:' + Math.round(v / max * 112) + 'px"></u>' + SHORT[x] + '</div>'; }).join('');
    else bars = days.map(function (d, x) {
      var mon = span === 'mon', n = C.date(d).getDate();
      return '<button data-a="day" data-v="' + d + '" aria-label="' + name(d) + ', ' + lines(tot[x]) + '"' + (d > k ? ' disabled' : '') + '>' + (mon ? '' : '<em>' + (tot[x] || '') + '</em>') + '<span class="stack">' + [3, 2, 1, 0].map(function (q) { return ps[x][q] ? '<u class="c' + q + '" style="height:' + Math.max(2, Math.round(ps[x][q] / max * 112)) + 'px"></u>' : ''; }).join('') + '</span><small' + (d === k ? ' class="on"' : '') + '>' + (mon ? n % 5 === 0 || n === 1 ? n : '&nbsp;' : LET[x]) + '</small></button>';
    }).join('');
    o += '<section class="page" style="margin-top:12px"><b class="t">' + lines(sum) + ' ' + tabs.filter(function (x) { return x[0] === span; })[0][1] + '</b><div class="legend parts">' + SHORT.map(function (s, x) { return '<span class="c' + x + '">' + s + ' <b>' + by[x] + '</b></span>'; }).join('') + '</div><div class="bars ' + span + '">' + bars + '</div>' + (span === 'mon' ? '<p class="note">כל עמודה היא יום. נגיעה בעמודה פותחת אותו.</p>' : '') + '</section>';
    return o;
  }
  /* ---- יעד לשבוע ולחצי שבוע ---- */
  function goalsCard() {
    var x = C.goals(S.entries, K, now()), row = function (cls, title, g) {
      var p = Math.floor(g.done / g.n * 100);
      return '<div class="aim ' + cls + '"><div class="row"><b>' + title + '</b><span class="pct">' + p + '%</span></div><div class="meter" role="img" aria-label="' + p + ' אחוז"><i style="width:' + Math.max(1, Math.min(100, p)) + '%"></i></div><p>' + (g.left ? g.done + ' מתוך ' + g.n + '. נשארו ' + lines(g.left) + (g.need ? ', ' + lines(g.need) + ' ביום רגיל' : g.short ? ', ואין מספיק ימי כתיבה' : '') : 'הושג! ' + g.done + ' מתוך ' + g.n) + '.</p></div>';
    };
    if (!x.week && !x.half) return S.viewer ? '' : '<button class="btn" data-a="goals">לקבוע יעד לשבוע ולחצי שבוע</button>';
    return '<section class="page"><b class="t">היעדים שלך</b>' + (x.half ? row('c0', 'חצי השבוע, עד יום ' + DAYS[C.date(C.shift(x.half.to, -1)).getDay()], x.half) : '') + (x.week ? row('c1', 'כל השבוע', x.week) : '') + (S.viewer ? '' : '<button class="btn" data-a="goals">לשנות את היעדים</button>') + '</section>';
  }
  /* ---- זמן כתיבה ---- */
  function dur(m) {
    m = Math.round(m); if (m < 60) return m === 1 ? 'דקה' : m + ' דקות';
    if (m >= 6000) return String(Math.round(m / 60)).replace(/\B(?=(\d{3})+$)/g, ',') + ' שעות';
    var h = Math.floor(m / 60), r = m % 60; return (h === 1 ? 'שעה' : h === 2 ? 'שעתיים' : h + ' שעות') + (r ? ' ו-' + (r === 1 ? 'דקה' : r + ' דקות') : '');
  }
  /* הערכה לא מתיימרת לדייק: 5 דקות, ומעל עשר שעות שעות שלמות */
  function about(m) { return 'בערך ' + dur(m >= 600 ? Math.round(m / 60) * 60 : Math.max(5, Math.round(m / 5) * 5)); }
  function look() { return C.look(K.run, Date.now()); }
  function live() { var l = look(); return l && !l.over ? K.run : null; }
  function running() { var l = look(); return l ? Math.floor(l.done / 6e4) : -1; }
  /* שעון חול. המילוי והמספרים מתעדכנים כל שנייה ב-flow, בלי לצייר את המסך מחדש */
  function glass(l) {
    return '<div class="hour' + (l.on ? ' rest' : '') + '"><svg viewBox="0 0 80 112" aria-hidden="true"><defs><clipPath id="gc"><path d="M17 12H63C63 37 47 45 43.500 56C47 67 63 75 63 100H17C17 75 33 67 36.500 56C33 45 17 37 17 12Z"/></clipPath></defs><path class="gl" d="M17 12H63C63 37 47 45 43.500 56C47 67 63 75 63 100H17C17 75 33 67 36.500 56C33 45 17 37 17 12Z"/><g clip-path="url(#gc)"><g id="sTop"><path class="sa" d="M10 0Q40 7 70 0V60H10Z"/></g><rect class="gl" x="10" y="56" width="60" height="50"/><g id="sBot"><path class="sa" d="M8 6Q40 -12 72 6V60H8Z"/></g>' + (l.on ? '' : '<path class="st" d="M40 52V102"/>') + '</g><path class="fr" d="M17 12H63C63 37 47 45 43.500 56C47 67 63 75 63 100H17C17 75 33 67 36.500 56C33 45 17 37 17 12Z"/><rect class="cap" x="10" y="4" width="60" height="9" rx="4"/><rect class="cap" x="10" y="99" width="60" height="9" rx="4"/></svg><div class="g"><b id="gLeft"></b><span id="gWord"></span></div></div>' + (l.end || l.until ? '<div class="meter run' + (l.on ? ' rest' : '') + '" aria-hidden="true"><i id="gBar"></i></div>' : '');
  }
  function mmss(t) { t = Math.max(0, Math.round(t / 1000)); var h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60; return (h ? h + ':' + C.two(m) : m) + ':' + C.two(t % 60); }
  function flow() {
    coins(); rowTick();
    var l = look(), p = !l || l.over ? 'off' : (l.on ? 'rest' + l.until + l.wait : 'on' + l.end); if (phase && phase !== p && $('sheet').hidden) { phase = p; render(); return; } phase = p;
    if (!l || l.over || !$('gLeft')) return;
    var f = l.wait ? 1 : l.on && l.until ? (Date.now() - l.since) / Math.max(1, l.until - l.since) : l.end ? l.frac : l.done % 36e5 / 36e5;
    $('sTop').setAttribute('transform', 'translate(0 ' + (17 + 35 * f).toFixed(1) + ')'); $('sBot').setAttribute('transform', 'translate(0 ' + (103 - 32 * f).toFixed(1) + ')');
    $('gLeft').textContent = mmss(l.wait ? Date.now() - l.until : l.on ? l.until ? l.until - Date.now() : Date.now() - l.since : l.end ? l.left : l.done);
    $('gWord').textContent = l.wait ? 'מאז שההפסקה נגמרה' : l.on ? l.until ? 'עד סוף ההפסקה' : 'בהפסקה מהכתיבה' : l.end ? 'נשאר לכתוב' : 'כבר נכתב';
    if ($('gBar')) $('gBar').style.width = Math.max(1, Math.min(100, f * 100)).toFixed(2) + '%';
  }
  /* כמה כסף שווה הכתיבה שפועלת עכשיו: כמה כבר נכנס, וכמה עוד צפוי */
  /* כשכותבים בטאבלט, היעד שנקבע שם הוא הקובע */
  function wantNow() { var x = rowsOf(), r = live(); return r && r.desk && x && x.want || goalOf(now()) || S.daily || 0; }
  function coinCard() {
    var r = live(); if (!r || r.train || S.member && !S.p.pay || !pay()) return '';
    var w = C.work(K, r.work) || cur(); if (!w.price) return S.viewer ? '' : '<section class="page coin"><span class="badge">' + icon('coin') + '</span><b class="t">כמה שווה הכתיבה הזאת?</b><p>כותבים כמה משלמים על ' + esc(w.name) + ', ורואים כאן' + (S.site ? '' : ' ובהתראה') + ' כמה נכנס תוך כדי כתיבה.</p><button class="btn main" data-a="work" data-v="' + esc(w.id) + '">לכתוב מחיר</button></section>';
    var x = C.worth(S.entries, K, Date.now(), wantNow(), !!S.member), all; if (!x) return ''; all = x.got + x.more;
    return '<section class="page coin"><span class="badge">' + icon('coin') + '</span><b class="t">הכתיבה הזאת שווה</b><p class="sum" id="cAll">' + money(all) + '</p><div class="meter coins" role="img" aria-label="' + (all ? Math.round(x.got / all * 100) : 0) + ' אחוז כבר נכנסו"><i id="cBar" style="width:' + (all ? x.got / all * 100 : 0).toFixed(1) + '%"></i></div><div class="split"><span><b id="cGot">' + money(x.got) + '</b>' + (x.est ? 'נכנסו, בערך' : 'כבר נכנסו') + '</span><span><b id="cMore">' + money(Math.round(all) - Math.round(x.got)) + '</b>עוד צפוי להיכנס</span></div>' + (x.more ? '' : '<p class="note">כשיש יעד להיום או שעת סיום, רואים כאן גם כמה עוד צפוי.</p>') + (x.est ? '<p class="note">לפי הקצב הרגיל. ברגע שנרשמות שורות, החשבון נעשה מדויק.</p>' : '') + '</section>';
  }
  function coins() {
    if (!$('cAll')) return; var x = C.worth(S.entries, K, Date.now(), wantNow(), !!S.member); if (!x) return; var all = x.got + x.more;
    $('cAll').textContent = money(all); $('cGot').textContent = money(x.got); $('cMore').textContent = money(Math.round(all) - Math.round(x.got)); $('cBar').style.width = (all ? x.got / all * 100 : 0).toFixed(1) + '%';
  }
  /* מה שקורה בטאבלט: השורה שבאמצע, והזמנים של היום */
  function rowsOf() { var x = K.rows; return x && x.day === now() ? x : null; }
  function rowLeft(x) { return x.phase === 'line' ? x.goal * 1000 - ((x.hold || Date.now()) - x.at) : x.phase === 'gap' ? x.gap * 1000 - ((x.hold || Date.now()) - x.at) : null; }
  function rowNow(x) { return '<div class="rowlive"><b id="rLeft"></b><span>' + (x.hold ? 'בהפסקה, ' : '') + (x.phase === 'gap' ? 'התארגנות לשורה ' : 'שורה ') + (x.n + 1) + (x.want > x.n ? ' מתוך ' + x.want : '') + '</span></div>'; }
  /* השורה שבאמצע בטאבלט, בתוך כרטיס הכתיבה */
  function rowLine() { var x = rowsOf(), r = live(); return x && !S.member && r && r.desk && !!r.train === !!x.train && rowLeft(x) !== null ? rowNow(x) : ''; }
  function rowsCard() {
    var x = rowsOf(), r = live(), on; if (!x || S.member) return ''; on = r && r.desk && !!r.train === !!x.train && rowLeft(x) !== null; if (!on && !(x.l || []).length) return '';
    var l = (x.l || []).slice(-5).reverse(), a = (x.l || []).map(function (y) { return y[1]; }), avg = C.mean(a), o = '<section class="page"><b class="t">' + (x.train ? 'אימון בטאבלט' : 'בטאבלט הכתיבה') + '</b>';
    if (on) o += rowNow(x);
    if (x.say && Date.now() - x.say.at < 6e5) o += '<p><b>' + esc(x.say.t) + '</b></p>';
    if (l.length) o += '<p class="note">' + (a.length === 1 ? 'שורה אחת' : lines(a.length)) + ' היום, ' + mmss(x.avg ? x.avg[0] : avg * 1000) + ' לשורה בממוצע' + (x.avg ? ', ' + esc(x.avg[1]) : '') + '.</p><div class="rows">' + l.map(function (y, i) { return '<span><small>' + hm(y[3]) + '</small><b>' + mmss(y[1] * 1000) + '</b></span>'; }).join('') + '</div>' + (a.length > 5 ? '<button class="btn plain" data-a="allrows">כל השורות של היום</button>' : '');
    return o + '</section>';
  }
  function rowTick() { var x = rowsOf(), t = x && $('rLeft') ? rowLeft(x) : null; if (t === null) return; $('rLeft').textContent = (t < 0 ? '+' : '') + mmss(Math.abs(t)); $('rLeft').className = t < 0 ? 'over' : ''; }
  /* יש גרסה חדשה */
  function updCard() { return S.upd && S.upd.code > S.ver ? '<section class="page"><b class="t">יש גרסה חדשה לאפליקציה</b>' + (S.upd.notes ? '<p>' + esc(S.upd.notes) + '</p>' : '') + '<button class="btn main" data-a="update" data-v="net">לעדכן עכשיו</button></section>' : ''; }
  /* כמה נשאר לכתיבה הזאת: שורות וזמן. גם אצל מי שצופה, לפי מה שמותר לו */
  function sess() { return C.session(S.entries, K, Date.now(), goalOf(now()), S.member, S.member && !(S.p.today || S.p.month || S.p.book || S.p.pay)); }
  function aimName(w, line) { return line === w.lines ? 'סוף ה' + w.name : 'שורה ' + line; }
  function sessLine() {
    var x = sess(), a; if (!x) return ''; if (x.kind === 'aim' && !x.left) return '<p><b>השורות עד ' + esc(x.page ? 'סוף ה' + x.name : 'שורה ' + x.line) + ' כבר נכתבו.</b></p>';
    a = x.kind === 'aim' ? (x.left === 1 ? 'שורה נשארה עד ' : 'שורות נשארו עד ') + (x.page ? 'סוף ה' + x.name : 'שורה ' + x.line) : x.kind === 'end' ? 'שורות עוד ייכנסו, בערך' : x.left === 1 ? 'שורה נשארה ליעד של היום' : 'שורות נשארו ליעד של היום';
    return '<div class="calc sess"><div><b>' + x.left + '</b><span>' + esc(a) + '</span></div>' + (x.ms ? '<div><b class="s">' + dur(Math.max(1, Math.round(x.ms / 6e4))) + '</b><span>' + (x.kind === 'end' ? 'נשארו בכתיבה' : 'נשאר, בערך' + (look().on ? '' : '. עד ' + clock(Date.now() + x.ms))) + '</span></div>' : '') + '</div>';
  }
  function clockBtn() {
    if (S.viewer) return K.showTime ? nowCard() : '';
    var r = live(), l = look();
    if (!r) return pendCard() + '<button class="btn clock" data-a="run" data-hold="quick">' + icon('clock') + '<span>מתחיל לכתוב</span></button>' + quick() + '<div class="two"><button class="btn" data-a="timer">לכתוב עם טיימר</button><button class="btn" data-a="train">מצב אימון</button></div>';
    var o = '<section class="page running' + (l.on ? ' rest' : '') + (r.train ? ' train' : '') + '"><b class="t">' + (r.train ? 'אימון. ' : '') + (l.wait ? 'ההפסקה נגמרה. ממשיכים?' : l.free && l.on ? 'הפסקה בלי הגבלת זמן' : l.on ? l.until ? 'הפסקה עד ' + clock(l.until) : 'מארגנים משהו מהצד' : l.end ? 'כותבים עד ' + clock(l.end) : r.aim ? 'כותבים עד ' + esc(aimName(C.work(K, r.work) || cur(), r.aim.line)) : 'השעון פועל') + '</b>' + glass(l) + rowLine() + sessLine();
    if (l.on) o += '<p>' + (l.wait ? 'השעון עומד, והוא ימשיך רק כשתלחץ.' : l.until ? 'מותר להשתמש בטלפון. הזמן הזה לא נספר ככתיבה, והשעון ימשיך רק כשתלחץ.' : 'הזמן הזה לא נספר ככתיבה, עד שחוזרים.') + '</p><button class="btn main" data-a="resume">חוזרים לכתוב</button><div class="two">' + (l.until ? '<button class="btn" data-a="longer" data-v="5">עוד 5 דקות הפסקה</button>' : '') + '<button class="btn" data-a="stop">סיימתי לכתוב</button></div><button class="btn plain" data-a="runmore">עוד אפשרויות</button>';
    else o += (r.train ? '<p class="note">הכול עובד רגיל, רק שהשורות והזמן לא נספרים.</p>' : '') + (l.off >= 6e4 ? '<p class="note">הפסקות עד עכשיו: ' + dur(l.off / 6e4) + ', והן לא נספרות.</p>' : '') + (r.end && r.by ? '<p class="reason">שעת הסיום שונתה מהמכשיר: <b>' + esc(r.by) + '</b></p>' : '') +
      '<button class="btn main" data-a="stop">סיימתי לכתוב</button><div class="two"><button class="btn" data-a="brk">הפסקה</button><button class="btn" data-a="runmore">שעת סיום ועוד</button></div>';
    return o + '</section>';
  }
  /* סיכום הכתיבה שהסתיימה, בשלוש השעות שאחריה. לא חשוב באיזה מכשיר סיימו */
  function recapCard() {
    var r = live() || S.pend && S.pend.slot ? null : C.recap(S.entries, S.time, S.conf && S.conf.ended), x; if (!r || Date.now() - r.to > 108e5) return ''; x = r.usual && r.n ? Math.round((r.avg - r.usual) / 1000) : null;
    var z = K.rows && K.rows.last, own = z && z[0] === r.from && z[1] === r.n; // נכתב כולו בטאבלט: הממוצע לפי מה שנבחר שם
    return '<section class="page recap"><b class="t">הכתיבה האחרונה</b><p>מ-' + clock(r.from) + ' עד ' + clock(r.to) + '</p><div class="tri">' + [[r.n, r.n === 1 ? 'שורה' : 'שורות'], [r.m < 60 ? r.m : hm(r.m), r.m < 60 ? 'דקות' : 'שעות']].concat(r.n ? [[mmss(own ? z[2] : r.avg), 'לשורה']] : []).map(function (y) { return '<div><b>' + y[0] + '</b><span>' + y[1] + '</span></div>'; }).join('') + '</div>' + (x === null || !r.usual ? '' : '<p>' + (Math.abs(x) < 5 ? 'זה הקצב הרגיל שלך.' : x < 0 ? 'כל שורה הייתה מהירה ב-' + mmss(-x * 1000) + ' מהרגיל.' : 'כל שורה לקחה ' + mmss(x * 1000) + ' יותר מהרגיל.') + '</p>') + '</section>';
  }
  /* השאלה שנשארה אחרי שהטיימר נגמר */
  function pendCard() {
    var p = S.pend; if (!p || !p.slot || Date.now() - p.slot > 3456e5) return '';
    if (p.long) return '<section class="page"><b class="t">כמה דקות כתבת באמת?</b><p>השעון פעל ' + dur(p.m) + ', עד ' + clock(p.slot) + '. אולי הוא נשכח דלוק, ולכן הזמן עוד לא נרשם.</p><button class="btn main" data-a="minutes">לכתוב כמה דקות</button><button class="btn" data-a="nominutes">לא לרשום</button></section>';
    return '<section class="page"><b class="t">כתבת ' + dur(p.m) + ', עד ' + clock(p.slot) + '. כמה שורות?</b>' + (p.n ? '<p>לפי הממוצע שלך בזמן כזה: ' + lines(p.n) + '.</p><button class="btn main" data-a="answer" data-v="' + p.n + '">כן, ' + lines(p.n) + '</button>' : '<p>אחרי כמה פעמים עם הטיימר, המספר יוצע כאן לבד.</p>') + '<div class="two"><button class="btn" data-a="answerother">מספר אחר</button><button class="btn" data-a="answer" data-v="0">לא לרשום</button></div></section>';
  }
  /* אצל מי שצופה: כותב עכשיו או לא, ומתי מסיים */
  function who() { return esc(String((S.member ? S.p && S.p.w : K.writer) || '').trim() || 'הסופר'); }
  function nowCard() {
    var r = live(), l = look(), t = C.two(new Date().getHours()) + ':' + C.two(new Date().getMinutes()), next = C.planned(K, now()).filter(function (b) { return b.to > t; }), can = !S.member || S.p.end, o;
    if (r) {
      var after = next.filter(function (b) { return l.end ? b.from > clock(l.end) : b.from > t; });
      o = '<section class="page running' + (l.on ? ' rest' : '') + '"><b class="t">' + who() + ' ' + (l.on ? 'בהפסקה' + (l.until && !l.wait ? ' עד ' + clock(l.until) : '') : r.train ? 'באימון עכשיו' : 'כותב עכשיו') + '</b>' + (l.end && !l.on ? '<p class="until">עד ' + clock(l.end) + '</p>' : '') + glass(l) + sessLine() + (l.on ? '<p>אחר כך הוא ממשיך לכתוב.</p>' : l.end ? '' : '<p>התחיל ב-' + clock(r.at) + (r.aim ? '' : ', ועוד לא קבע מתי לסיים') + '.</p>') + (after.length ? '<p class="note">אחר כך הוא כותב בדרך כלל גם ' + after.map(range).join(' וגם ') + '.</p>' : '');
      if (can && !l.on) o += r.end ? '<div class="two"><button class="btn" data-a="more" data-v="-30">חצי שעה קודם</button><button class="btn" data-a="more" data-v="-15">רבע שעה קודם</button><button class="btn" data-a="more" data-v="15">עוד רבע שעה</button><button class="btn" data-a="timer">שעה אחרת</button></div>' : '<button class="btn" data-a="timer">לקבוע מתי הוא מסיים</button>';
      return o + '</section>';
    }
    return '<section class="page"><b class="t">' + who() + ' לא כותב כרגע</b><p>' + (next.length ? (K.sched.mode === 'manual' ? 'היום הוא מתכנן לכתוב ' : 'ביום כזה הוא כותב בדרך כלל ') + next.map(range).join(' וגם ') + '. מסיים ב-' + next[next.length - 1].to + '.' : 'אין היום עוד שעות כתיבה מתוכננות.') + '</p></section>';
  }
  function range(b) { return '<bdi>' + b.from + '</bdi> עד <bdi>' + b.to + '</bdi>'; }
  /* מכשיר עם הרשאות: מסך אחד, ורק מה שבחרו בשבילו */
  function memberView() {
    if (S.web && S.web !== 'ok') return webWait();
    var p = S.p, o = '', k = now(), n = C.totals(S.entries)[k] || 0, any = PERM.some(function (x) { return p[x[0]]; });
    if (!any) o += '<section class="page"><b class="t">' + (S.me ? 'עוד לא נבחר מה רואים כאן' : 'המכשיר הזה כבר לא מחובר') + '</b><p>' + (S.me ? 'הסופר בוחר את זה בטלפון שלו, במסך ההגדרות.' : 'אפשר לבקש מהסופר קוד חדש.') + '</p></section>';
    if (p.now) o += nowCard();
    o += homeCard(); if (p.now) o += coinCard();
    if (p.today) o += '<section class="page"><div class="big"><b>' + n + '</b><span>' + (n === 1 ? 'שורה היום' : 'שורות היום') + '</span></div>' + (goalOf(k) ? '<p class="goal">' + (n >= goalOf(k) ? 'היעד של ' + goalOf(k) + ' הושג' : 'עוד ' + (goalOf(k) - n) + ' ליעד של ' + goalOf(k)) + '</p>' : '') + '</section>';
    if (p.book) o += planOf() ? planCard(true) : '<section class="page"><b class="t">הספר</b><p>עוד לא נקבע תאריך סיום. כשהסופר יקבע אותו, יופיע כאן כמה נכתב וכמה נשאר.</p></section>';
    if (p.month || p.pay) {
      var m = C.period(k, K.start), sum = 0, list = K.works.filter(function (w) { var u = C.units(S.entries, w, m.from, m.to); sum += u.pay; return u.lines > 0; });
      if (p.month) o += '<section class="page"><b class="t">מה נכתב החודש</b><p class="note">' + periodName(m) + '</p>' + (list.length ? list.map(function (w) { var u = C.units(S.entries, w, m.from, m.to), q = C.position(S.entries, w); return '<div class="stock"><p class="stockn"><b>' + units(w, u.done) + '</b>' + (q.line ? '<span>ועוד אחד בעבודה: ' + q.line + ' מתוך ' + w.lines + ' שורות</span>' : '') + '</p>' + shelf(w, u, true) + '</div>'; }).join('') : '<p>עוד לא נרשמו שורות החודש.</p>') + '</section>';
      if (p.pay) o += '<section class="page pay"><b class="t">המשכורת שהצטברה</b><p class="sum">' + money(sum) + '</p></section>';
    }
    o += msgCard();
    if (p.today) o += cheerCard();
    o += '<p class="note" style="margin-top:18px">' + syncText() + '</p>' + (S.widget || !p.now ? '' : '<button class="btn" data-a="pin">להוסיף למסך הבית מתי הוא מסיים</button>');
    if (p.now && !S.web) o += watchRow(); if (p.today && !S.web) o += hintRow();
    if (S.app) o += '<a class="btn" style="text-align:center;text-decoration:none" href="' + esc(S.app) + '">יש לי את האפליקציה. לפתוח בה</a>';
    return o + fontSeg() + nightSeg() + near2() + '<button class="btn" data-a="leave">לנתק את המכשיר הזה</button>';
  }
  /* דף הצפייה בדפדפן (site/web.js), עד שמגיעים נתונים */
  function webWait() {
    if (S.web === 'load') return '<section class="page"><b class="t">רגע, טוען…</b></section>';
    if (S.web === 'off') return '<section class="page"><b class="t">אין חיבור לאינטרנט</b><p>הדף ינסה שוב לבד כל כמה שניות.</p></section>';
    return '<section class="page"><b class="t">הקישור הזה לא פעיל</b><p>אם קיבלת אותו ממש עכשיו, מחכים דקה והדף ייפתח לבד. אם לא, אפשר לבקש מהסופר קישור חדש.</p></section><button class="btn" data-a="join">להקליד קוד</button>';
  }
  /* מכשיר שכבר מחובר, ורוצים שיתעדכן גם בלי אינטרנט */
  function near2() { return S.viewer && !S.web ? '<h2>עדכון גם בלי אינטרנט</h2>' + ways('nearfind', '').replace(/, בלי קוד/g, '') : ''; }
  /* הודעות בין המכשירים: מהיממה האחרונה, החדשה למעלה */
  function talk() { return S.member ? S.p.msg === undefined ? S.p.now : S.p.msg : !!S.code; }
  function oneMsg(m) { return '<div class="msg"><small>' + (m.mine ? 'ממך' : esc(m.who || 'הודעה')) + ', ' + clock(m.at) + (m.wait ? ' · מחכה לחיבור' : '') + '</small><p>' + esc(m.body) + '</p></div>'; }
  function msgCard() {
    if (!talk()) return ''; var a = (S.msgs || []).slice().reverse();
    return '<section class="page"><b class="t">הודעות</b>' + (a.length ? a.slice(0, 2).map(oneMsg).join('') : '<p class="note">' + (S.member ? 'אפשר לכתוב לסופר. זה קופץ אצלו בטאבלט ובטלפון.' : 'מה שכותבים כאן מגיע לטאבלט ולמכשירים שמותר להם לכתוב לך.') + '</p>') + '<button class="btn" data-a="say">לכתוב הודעה</button>' + (a.length > 2 ? '<button class="btn plain" data-a="msgs">כל ההודעות מהיממה האחרונה</button>' : '') + '</section>';
  }
  function watchRow() { return '<div class="list" style="margin-top:14px">' + sw('watch', 'הטיימר מתחיל כאן לבד', 'ברגע שהוא מתחיל לכתוב, הטיימר רץ למעלה בהתראות ובאייקון שעל מסך הבית') + '</div>' + (S.watch && !S.canNotify ? '<button class="btn main" data-a="perm">לאשר התראות, כדי שזה יעבוד</button>' : ''); }
  function nightSeg() { var m = keep('night'); return '<h2>תצוגת לילה</h2><div class="seg in" role="group" aria-label="תצוגת לילה">' + [['', 'כבויה'], ['eve', 'בערב'], ['on', 'תמיד']].map(function (x) { return '<button data-a="night" data-v="' + x[0] + '" aria-pressed="' + (m === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div><p class="note">רקע כהה שלא מסנוור. "בערב" הוא מ-20:00 עד 6:00.</p>'; }
  function fontSeg() { return '<h2>גודל הכתב</h2><div class="seg in" role="group" aria-label="גודל הכתב">' + [[88, 'קטן'], [100, 'רגיל'], [116, 'גדול'], [134, 'ענק']].map(function (x) { return '<button data-a="font" data-v="' + x[0] + '" aria-pressed="' + (S.font === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
  function timeCard() {
    if (S.viewer && !K.showTime) return '';
    var k = now(), w = cur(), v = C.speed(S.entries, S.time, w, k), f = function (a, b) { return C.minutes(S.entries, S.time, K, a, b, k); }, d = f(k, C.shift(k, 1)), sun = C.shift(k, -C.date(k).getDay()), m = C.period(k, K.start), a = f(sun, C.shift(sun, 7)), b = f(m.from, m.to), on = Math.max(0, running());
    var o = '<section class="page"><b class="t">זמן כתיבה</b>', n = C.totals(S.entries)[k] || 0, g = C.target(S.entries, K, S.goal, k), left = Math.max(0, g.n - n), p = C.position(S.entries, w), q = planOf();
    if (!v && !d.m && !b.m && !on) return S.viewer ? '' : o + '<p>מפעילים את השעון כשמתחילים ועוצרים בסוף. אחרי הפעם הראשונה יופיע כאן כמה זמן כתבת וכמה נשאר.</p><button class="btn" data-a="work" data-v="' + esc(w.id) + '">לכתוב כמה דקות לוקחת שורה</button></section>';
    var ab = function (x) { return x.est ? about(x.m) : dur(x.m); };
    o += '<div class="calc"><div><b class="s">' + ab({ m: d.m + on, est: d.est }) + '</b><span>נכתבו היום</span></div><div><b class="s">' + (!v || !g.n ? '–' : left ? about(left * v) : 'הושלם') + '</b><span>נשארו היום</span></div></div>';
    var row = function (t, x) { return '<tr><th>' + t + '</th><td><b>' + x + '</b></td></tr>'; };
    o += '<table class="tbl in"><tbody>' + row('השבוע', ab(a)) + row('החודש', ab(b)) + (v ? row('נשאר עד סוף ה' + esc(w.name), about(p.left * v)) : '');
    if (q) { var u = C.speed(S.entries, S.time, q.w, k); if (u && q.s.left) o += row('נשאר עד סיום הספר', about(q.s.left * u)); }
    o += '</tbody></table>' + (v ? '<p class="note">לפי ' + one(v) + ' דקות לשורה' + (S.time.some(function (e) { return e.kind === 'time:' + w.id; }) ? ', כמו שנמדד בשעון.' : ', כמו שנכתב בהגדרות.') + '</p>' : '');
    return o + '</section>';
  }
  /* ---- סיום הספר ---- */
  function long(k) { var d = C.date(k); return hebrew(k) + ', ' + d.getDate() + ' ב' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }
  function span2(n) { return n === 1 ? 'יום אחד' : n === 2 ? 'יומיים' : n < 60 ? n + ' ימים' : Math.round(n / 30) + ' חודשים'; }
  function planOf() { var w = K.plan && C.work(K, K.plan.work); return w ? { p: K.plan, w: w, s: C.status(S.entries, w, K.plan, now(), K) } : null; }
  function planCard(full) {
    var q = planOf(); if (!q) return S.viewer ? '' : '<section class="page"><b class="t">מתי רוצים לסיים את הספר?</b><p>קובעים תאריך, וכאן תראה כמה נכתב, כמה צריך ביום, ואם אתה בקצב.</p><button class="btn main" data-a="plan">לקבוע תאריך סיום</button></section>';
    var s = q.s, w = q.w, p = q.p, good = s.state === 'ahead' || s.state === 'done', o;
    var msg = s.state === 'done' ? 'הכל נכתב. מזל טוב!' : s.state === 'over' ? 'התאריך עבר, ונשארו ' + amount(w, s.left) + '. אפשר לקבוע תאריך חדש.' : s.state === 'new' ? 'אחרי שלושה ימי כתיבה יופיע כאן גם מתי הקצב הנוכחי מוביל לסיום.' : s.state === 'ahead' ? s.gap ? 'בקצב הנוכחי הסיום יהיה ב-' + long(s.end) + ', ' + span2(s.gap) + ' לפני הזמן.' : 'בקצב הנוכחי הסיום יהיה בדיוק בתאריך.' : 'בקצב הנוכחי הסיום יהיה ב-' + long(s.end) + ', ' + span2(-s.gap) + ' אחרי התאריך.';
    o = '<section class="page plan ' + (good ? 'ok' : s.state === 'new' ? '' : 'late') + '"><div class="row"><b class="t">סיום עד ' + long(p.to) + '</b><span class="pct">' + s.pct + '%</span></div><div class="meter" role="img" aria-label="' + s.pct + ' אחוז נכתבו"><i style="width:' + Math.max(1, s.pct) + '%"></i></div>' +
      '<p>' + units(w, s.units) + ' מתוך ' + p.total + '. נשארו <b>' + amount(w, s.left) + '</b>.</p>' + (s.left ? unitSeg() : '');
    if (s.days && s.left) o += '<div class="calc"><div><b>' + s.need + '</b><span>שורות ביום רגיל כדי להספיק</span></div><div><b>' + (s.pace ? one(s.pace) : '–') + '</b><span>הקצב שלך ביום</span></div></div>';
    o += '<p class="state">' + icon(good ? 'up' : s.state === 'new' ? 'tip' : 'down') + '<span>' + msg + '</span></p>';
    if (s.early && s.early !== s.late) o += '<p class="note">זו הערכה. לפי כמה שהימים שלך משתנים, הסיום צפוי בין ' + long(s.early) + ' ל-' + long(s.late) + '.</p>';
    if (full) o += (now() > p.from ? planChart(q) : '') + '<p class="note">נשארו ' + s.days + ' ימי כתיבה, בלי שבתות, ימים טובים וחול המועד.' + (s.fixed ? ' מה שתכננת לשישי, למוצאי שבת ולבין הזמנים כבר ירד מהחשבון.' : '') + '</p>' + (S.viewer ? '' : '<button class="btn" data-a="plan">לשנות את התאריך או את הכמות</button>');
    else o += '<button class="btn" data-a="tab" data-v="compare">לראות את הדרך לסיום</button>';
    return o + '</section>';
  }
  function planChart(q) {
    var W = Math.min(560, window.innerWidth) - 70, H = 190, p = q.p, w = q.w, all = q.s.all, a = +C.date(p.from), b = Math.max(+C.date(p.to), +C.date(now())), L = 42;
    var y0 = C.written(S.entries, w, p, p.from) / all * 100, base = Math.floor(y0 / 25) * 25, x = function (k) { return L + (C.date(k) - a) / (b - a) * (W - L - 8); }, y = function (v) { return 12 + (100 - v) / (100 - base) * (H - 42); };
    var o = '<svg class="pc" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="אחוז שנכתב לעומת הקו שמוביל לתאריך הסיום"><g class="grid">', v, k, d = '', n = Math.max(1, Math.round((C.date(now()) - a) / 864e5 / 60));
    for (v = base; v <= 100; v += base >= 50 ? 10 : 25) o += '<line x1="' + L + '" x2="' + (W - 4) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (L - 6) + '" y="' + (y(v) + 5) + '" text-anchor="end">' + v + '%</text>';
    o += '<text x="' + L + '" y="' + (H - 6) + '" text-anchor="start">' + C.date(p.from).getDate() + '.' + (C.date(p.from).getMonth() + 1) + '</text><text x="' + (W - 6) + '" y="' + (H - 6) + '" text-anchor="end">' + C.date(p.to).getDate() + '.' + (C.date(p.to).getMonth() + 1) + '</text></g><path class="goal" d="M' + x(p.from) + ' ' + y(y0) + 'L' + x(p.to) + ' ' + y(100) + '"/>';
    for (k = p.from; k < now(); k = C.shift(k, n)) d += (d ? 'L' : 'M') + x(k).toFixed(1) + ' ' + y(C.written(S.entries, w, p, k) / all * 100).toFixed(1);
    v = q.s.now / all * 100; d += 'L' + x(now()).toFixed(1) + ' ' + y(v).toFixed(1);
    return o + '<path class="fill" d="' + d + 'L' + x(now()) + ' ' + y(base) + 'L' + x(p.from) + ' ' + y(base) + 'Z"/><path class="real" d="' + d + '"/><circle cx="' + x(now()) + '" cy="' + y(v) + '" r="6"/></svg><div class="legend"><span class="k real">מה שנכתב</span><span class="k avg">הקו לתאריך</span></div>';
  }

  /* ---- החודש ---- */
  function periodName(p) { var a = C.date(p.from), b = C.date(C.shift(p.to, -1)); return K.start === 1 ? MONTHS[a.getMonth()] + ' ' + a.getFullYear() : a.getDate() + ' ב' + MONTHS[a.getMonth()] + ' עד ' + b.getDate() + ' ב' + MONTHS[b.getMonth()]; }
  /* לוח קלף בתלת־ממד: פאה עליונה, חזית וצד. cols = כמה מכל עמודה כתוב (0 עד 1), מימין לשמאל */
  function slab(x, y, w, d, h, cols, n) {
    var ax = .955, ay = -.2, bx = .4, by = .62, X = function (a, b) { return (x + a * ax + b * bx).toFixed(1); }, Y = function (a, b, z) { return (y + a * ay + b * by + (z || 0)).toFixed(1); };
    var pt = function (l) { return l.map(function (q) { return X(q[0], q[1]) + ',' + Y(q[0], q[1], q[2]); }).join(' '); }, o = '', cw = w / n, c, l, rows = d > 70 ? 11 : 9;
    o += '<polygon class="sd" points="' + pt([[0, d, h], [w, d, h], [w, 0, h], [w + 9, 6, h + 5], [w + 9, d + 9, h + 5], [6, d + 9, h + 5]]) + '"/><polygon class="ff" points="' + pt([[0, d], [w, d], [w, d, h], [0, d, h]]) + '"/><polygon class="fs" points="' + pt([[0, 0], [0, d], [0, d, h], [0, 0, h]]) + '"/><polygon class="ft" points="' + pt([[0, 0], [w, 0], [w, d], [0, d]]) + '"/>';
    o += '<g transform="matrix(' + [ax, ay, bx, by, x, y].join(' ') + ')">';
    for (c = 0; c < n; c++) {
      var x0 = w - (c + 1) * cw + cw * .13, ww = cw * .74, f = cols[c] || 0, full = Math.ceil(f * rows);
      for (l = 0; l < rows; l++) { var yy = d * .11 + l * d * .78 / rows, on = l < full, sh = on && (l * 3 + c) % 4 === 1 ? ww * .08 : 0; o += '<rect class="' + (on ? 'ik' : 'ru') + '" x="' + (x0 + sh).toFixed(1) + '" y="' + yy.toFixed(1) + '" width="' + (ww - sh).toFixed(1) + '" height="' + (on ? d * .78 / rows * .52 : .8).toFixed(1) + '"/>'; }
    }
    return o + '</g>';
  }
  function per(w) { return w.per || (w.id === 'amud' ? 4 : 0); }
  function sheets(w, n) { var q = per(w), a = Math.floor(n / q), b = n % q; return (a === 1 ? 'יריעה אחת' : a + ' יריעות') + (b ? b === 1 ? ' ועמודה אחת' : ' ו-' + b + ' עמודות' : ''); }
  function shelf(w, u, current) {
    var p = C.position(S.entries, w), part = current ? p.line / w.lines : 0, o = '', i, n = u.done, q = per(w), W = 320, H;
    if (!n && !part) return '';
    if (q && inv === 'sheet') {
      // יריעה שלמה מגולגלת, והיריעה שעוד לא הושלמה פתוחה
      var full = Math.min(40, Math.floor(n / q)), rest = [], c, rows, across = full > 9 ? 4 : full > 4 ? 3 : 2, rw = W / across, rh = rw * .55, dy = rh * .8;
      for (c = 0; c < n % q; c++) rest.push(1); if (part) rest.push(part);
      rows = Math.ceil(full / across); H = full ? (rows - 1) * dy + rh : 0;
      for (i = 0; i < full; i++) o += '<image href="roll.webp" xlink:href="roll.webp" x="' + (W - (i % across + 1) * rw).toFixed(1) + '" y="' + (Math.floor(i / across) * dy).toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + rh.toFixed(1) + '"/>';
      if (rest.length) { o += slab(14, H + 52, 244, 92, 4, rest, q); H += 126; }
    } else {
      var a = [], row = 6, rows; for (i = 0; i < Math.min(n, 48); i++) a.push(1); if (part) a.push(part);
      rows = Math.ceil(a.length / row); H = rows * 52 + 24;
      a.forEach(function (v, k) { o += slab(W - 62 - (k % row) * 51, 16 + Math.floor(k / row) * 52, 36, 58, 6, [v], 1); });
    }
    return '<svg class="inv" viewBox="0 0 ' + W + ' ' + Math.round(H) + '" aria-hidden="true">' + o + '</svg>' + (n > 48 && inv !== 'sheet' ? '<p class="note">ועוד ' + (n - 48) + '</p>' : '');
  }
  /* הספק: אותן שורות גם בעמודים וגם ביריעות. rows: [שם, מיום, עד יום] */
  function yields(rows) {
    var all = rows.map(function (r) { var days = r[3] ? Math.max(r[3], Math.round((C.date(r[2] > C.shift(now(), 1) ? C.shift(now(), 1) : r[2]) - C.date(r[1])) / 864e5)) / r[3] : 1; return [r[0], K.works.map(function (w) { return C.units(S.entries, w, r[1], r[2]).lines / days; })]; });
    return K.works.map(function (w, i) {
      if (!all.some(function (r) { return r[1][i]; })) return ''; var q = per(w);
      return '<table class="tbl"><caption>הספק ' + (w.id === 'amud' ? 'בעמודים וביריעות' : 'ב' + esc(w.plural)) + '</caption><thead><tr><th></th><th>שורות</th><th>' + esc(w.plural) + '</th>' + (q ? '<th>יריעות</th>' : '') + '</tr></thead><tbody>' + all.map(function (r) { var n = r[1][i], u = n / w.lines; return '<tr><th>' + r[0] + '</th><td>' + Math.round(n) + '</td><td><b>' + one(u) + '</b></td>' + (q ? '<td><b>' + one(u / q) + '</b></td>' : '') + '</tr>'; }).join('') + '</tbody></table>';
    }).join('');
  }
  function month() {
    var p = C.period(now(), K.start, step), t = C.totals(S.entries), money$ = 0, any = false, o;
    var used = K.works.filter(function (w) { return C.units(S.entries, w, p.from, p.to).lines > 0; }), list = used.length ? used : [cur()];
    list.forEach(function (w) { money$ += C.units(S.entries, w, p.from, p.to).pay; if (w.price) any = true; });
    o = '<div class="row"><button class="ib" data-a="month" data-v="-1" aria-label="החודש הקודם">' + icon('right') + '</button><h1 class="mid">' + periodName(p) + '</h1><button class="ib" data-a="month" data-v="1" aria-label="החודש הבא"' + (step >= 0 ? ' disabled style="opacity:.25"' : '') + '>' + icon('left') + '</button></div>';
    var stock = function () { return '<section class="page"><b class="t">המלאי שנוצר החודש</b>' + (list.some(per) ? '<div class="seg in" role="group" aria-label="תצוגת המלאי"><button data-a="inv" data-v="sheet" aria-pressed="' + (inv === 'sheet') + '">יריעות</button><button data-a="inv" data-v="col" aria-pressed="' + (inv === 'col') + '">עמודות</button></div>' : '') + list.map(function (w) {
      var u = C.units(S.entries, w, p.from, p.to), pos = C.position(S.entries, w);
      return '<div class="stock"><p class="stockn"><b>' + units(w, u.done) + '</b> ' + (u.done !== 1 ? 'הושלמו' : w.id === 'amud' ? 'הושלם' : w.id === 'mezuza' ? 'הושלמה' : 'עד הסוף') + (per(w) && inv === 'sheet' && u.done ? '<span class="yr">' + sheets(w, u.done) + '</span>' : '') + (step === 0 && pos.line ? '<span>ועוד אחד בעבודה: ' + pos.line + ' מתוך ' + w.lines + ' שורות</span>' : '') + '</p>' + shelf(w, u, step === 0) + '</div>';
    }).join('') + '</section>'; };
    if (pay()) {
      o += '<section class="page pay"><b class="t">' + (step === 0 ? 'המשכורת שהצטברה' : 'המשכורת של החודש') + '</b>';
      if (any) {
        o += '<p class="sum">' + money(money$) + '</p><p>' + list.map(function (w) { var u = C.units(S.entries, w, p.from, p.to); return (w.by === 'unit' ? units(w, u.done) : lines(u.lines) + ' שהם ' + one(u.exact) + ' ' + esc(w.plural)) + (w.price ? ' × ' + money(w.price) : ', בלי מחיר עדיין'); }).join('<br>') + '</p>';
        var line = list[0].by !== 'unit', full = list.reduce(function (a, w) { return a + C.units(S.entries, w, p.from, p.to).full; }, 0);
        if (!S.viewer) o += '<div class="seg in" role="group" aria-label="איך לחשב את המשכורת"><button data-a="payby" data-v="line" aria-pressed="' + line + '">לפי שורות</button><button data-a="payby" data-v="unit" aria-pressed="' + !line + '">רק מה שהושלם</button></div>';
        if (line) o += '<p class="note">מתוך זה, על מה שכבר הושלם: ' + money(full) + '.</p>';
        var days = Object.keys(t).filter(function (k) { return k >= p.from && k < p.to; }).length;
        if (step === 0 && days >= 5) {
          var passed = Math.round((C.date(now()) - C.date(p.from)) / 864e5) + 1, all = Math.round((C.date(p.to) - C.date(p.from)) / 864e5), est = list.map(function (w) { return { w: w, n: Math.round(C.units(S.entries, w, p.from, p.to).exact / passed * all * (w.by === 'unit' ? 1 : 10)) / (w.by === 'unit' ? 1 : 10) }; });
          o += '<p class="note">הערכה: אם הקצב יישאר כזה, החודש ייגמר בערך עם ' + est.map(function (e) { return units(e.w, e.n); }).join(' ועוד ') + ', כלומר ' + money(est.reduce(function (a, e) { return a + e.n * e.w.price; }, 0)) + '.</p>';
        }
        o += '<p class="note">' + (line ? 'כל שורה מוסיפה את החלק שלה, גם לפני שהעמוד נגמר.' : 'נספר רק מה שהושלם. מה שעוד באמצע ייכנס לחודש שבו יסתיים.') + '</p>';
      } else o += '<p>כדי לחשב משכורת צריך לדעת כמה משלמים.</p><button class="btn main" data-a="work" data-v="' + esc(list[0].id) + '">לכתוב כמה משלמים על ' + esc(list[0].name) + '</button>';
      o += '</section>' + aims(money$, p, list);
    }
    o += '<h2>לוח שנה</h2>' + calendar('m') + '<h2>עוד נתונים</h2>' + fold('stock', 'המלאי שנוצר החודש', list.map(function (w) { var u = C.units(S.entries, w, p.from, p.to); return units(w, u.done) + (per(w) && u.done >= per(w) ? ', ' + sheets(w, u.done) : ''); }).join(' ועוד '), stock) + fold('months', 'חודש מול חודש', 'ששת החודשים האחרונים', months);
    var ks = Object.keys(t).filter(function (k) { return k >= p.from && k < p.to; }).sort().reverse(), total = ks.reduce(function (a, k) { return a + t[k]; }, 0);
    o += fold('days', 'ימי הכתיבה', ks.length ? ks.length + ' ימים, ' + lines(total) : 'אין רישומים בחודש הזה', function () { return !ks.length ? '<p class="empty">אין רישומים בחודש הזה.</p>' : '<div class="stats"><div class="stat"><b>' + total + '</b><span>שורות בחודש</span></div><div class="stat"><b>' + ks.length + '</b><span>ימי כתיבה</span></div><div class="stat"><b>' + one(total / ks.length) + '</b><span>ממוצע ליום כתיבה</span></div><div class="stat"><b>' + Math.max.apply(null, ks.map(function (k) { return t[k]; })) + '</b><span>היום החזק ביותר</span></div></div>' + yields([[step === 0 ? 'החודש' : 'כל החודש', p.from, p.to]].concat(ks.length ? [['ממוצע לשבוע', p.from, p.to, 7]] : [])) + '<div class="list" style="margin-top:14px">' + ks.map(function (k) { return '<button class="item" data-a="day" data-v="' + k + '"><span class="g"><b>' + lines(t[k]) + '</b><small>' + name(k) + ' · ' + hebrew(k) + '</small></span>' + icon('left') + '</button>'; }).join('') + '</div>'; });
    return o + '<h2>פעולות</h2><button class="btn" data-a="missing">להוסיף שורות ליום אחר</button>' + (S.viewer ? '' : '<button class="btn" data-a="week">סיכום השבוע האחרון</button>') + (ks.length && !S.viewer ? '<button class="btn" data-a="page">דף חודשי להדפסה או לשליחה</button>' : '') + (S.entries.length ? '<button class="btn" data-a="export">לשמור הכל כקובץ לאקסל</button>' : '');
  }
  /* מה שנכנס לדף החודשי */
  function pageData() {
    var p = C.period(now(), K.start, step), z = C.shift(p.to, -1), a = C.heb(p.from), b = C.heb(z), t = C.totals(S.entries), ks = Object.keys(t).filter(function (k) { return k >= p.from && k < p.to; }).sort(), b1 = K.plan && C.work(K, K.plan.work), sum = 0, all = 0;
    ks.forEach(function (k) { all += t[k]; });
    var used = K.works.filter(function (w) { return C.units(S.entries, w, p.from, p.to).lines > 0; }), show = S.pagePay && used.some(function (w) { return w.price; });
    var rows = used.map(function (w) { var u = C.units(S.entries, w, p.from, p.to), n = w.by === 'unit' ? u.done : u.exact; sum += u.pay; return [w.plural, String(u.lines), one(n) + ' ' + w.plural].concat(show ? [w.price ? money(w.price) : '', w.price ? money(u.pay) : ''] : []); });
    var o = { month: periodName(p), hebrew: gem(a.d) + ' ב' + hmName(a) + ' עד ' + gem(b.d) + ' ב' + hmName(b) + ' ' + gem(b.y % 1000), from: S.pageFrom, to: S.pageTo, pay: show ? money(sum) : '', works: rows,
      tiles: used.slice(0, 2).map(function (w) { return [one(C.units(S.entries, w, p.from, p.to).exact), w.plural]; }).concat([[String(all), 'שורות'], [String(ks.length), 'ימי כתיבה']]),
      days: S.pageDays ? ks.map(function (k) { var d = C.date(k); return [(d.getDay() === 6 ? 'מוצ״ש' : 'יום ' + LET[d.getDay()]) + ' ' + d.getDate() + '.' + (d.getMonth() + 1), hebrew(k), lines(t[k])]; }) : null };
    // המצב בסוף החודש שבדף, ולא המצב היום
    if (b1 && K.plan.total) { var w = C.written(S.entries, b1, K.plan, p.to); o.book = { part: Math.min(1, w / (K.plan.total * b1.lines)), text: one(w / b1.lines) + ' מתוך ' + K.plan.total + ' ' + b1.plural + ', ' + Math.floor(w / (K.plan.total * b1.lines) * 100) + '%' }; }
    var d0 = C.date(now()); o.foot = 'הופק ב-' + d0.getDate() + ' ב' + MONTHS[d0.getMonth()] + ' ' + d0.getFullYear() + ', באפליקציית מעקב שורות'; return o;
  }
  /* כמה רוצים להרוויח, כמה הבית צריך וכמה עמודים, וכמה אחוזים כבר נעשו מכל אחד */
  function aims(sum, p, list) {
    if (S.viewer) return ''; var a = K.aim || {}, w = cur(), done = C.units(S.entries, w, p.from, p.to).lines, o = '', wrote = C.units(S.entries, w, now(), C.shift(now(), 1)).lines;
    if (!a.want && !a.home && !a.units) return step ? '' : '<section class="page"><b class="t">כמה רוצים להרוויח החודש?</b><p>כותבים סכום, ורואים כמה שורות צריך ביום וכמה יריעות בחודש כדי להגיע אליו.</p><button class="btn main" data-a="aim">לכתוב כמה אני רוצה להרוויח</button></section>';
    var row = function (cls, title, have, all, text, left) {
      var pct = Math.floor(have / all * 100 + 1e-9), rest = left ? amount(w, left) + daily(C.split(left + wrote, K, now(), p.to)) : '';
      return '<div class="aim ' + cls + '"><div class="row"><b>' + title + '</b><span class="pct">' + pct + '%</span></div><div class="meter" role="img" aria-label="' + pct + ' אחוז"><i style="width:' + Math.max(1, Math.min(100, pct)) + '%"></i></div><p>' + (have >= all ? 'הושג! ' + text : text + (step === 0 ? '. נשארו ' + (cls === 'c2' ? rest : money(all - have) + (rest ? ', שהם ' + rest : '')) : '')) + '.</p></div>';
    }, by = function (all) { return w.price ? (all - sum) / w.price * w.lines : 0; };
    if (a.want && !step) o += w.price ? '<b class="s1">כדי להרוויח ' + money(a.want) + ' בחודש שלם</b>' + earnBox(a.want, w, p) : '<p>כדי לחשב כמה לכתוב צריך לדעת כמה משלמים על ' + esc(w.name) + '.</p>';
    if (a.want) o += row('c0', 'מה שאני רוצה להרוויח', sum, a.want, money(sum) + ' מתוך ' + money(a.want), by(a.want));
    if (a.home) o += row('c1', 'מה שצריך להכניס לבית', sum, a.home, money(sum) + ' מתוך ' + money(a.home), by(a.home));
    if (a.units) o += row('c2', esc(w.plural) + ' לכתוב', done / w.lines, a.units, one(done / w.lines) + ' מתוך ' + a.units, a.units * w.lines - done);
    return '<section class="page"><b class="t">היעד לחודש</b>' + (step ? '' : unitSeg()) + o + '<button class="btn" data-a="aim">לשנות את היעד</button></section>';
  }
  function daily(r) { return r.free ? ', ' + (r.need ? lines(r.need) + ' בכל יום רגיל עד סוף החודש' : 'וזה כבר נכנס בימים שתכננת') : r.short ? ', ואין מספיק ימי כתיבה עד סוף החודש' : ''; }
  /* כמה שורות ביום וכמה יריעות בחודש צריך בשביל סכום. price: כשהמחיר עוד רק מוקלד */
  function earnBox(want, w, p, form) {
    var r = C.earn(want, w, K, p), q = per(w); if (!r) return '';
    var o = '<div class="calc two"><div><b>' + (r.free ? r.need : '–') + '</b><span>שורות ביום רגיל</span></div><div><b>' + one(q ? r.units / q : r.units) + '</b><span>' + (q ? 'יריעות בחודש' : esc(w.plural) + ' בחודש') + '</span></div></div><p class="note">' + (q ? units(w, +one(r.units)) + ', ' : '') + lines(r.lines) + ' ב-' + r.days + ' ימי כתיבה' + (r.fixed ? '. מתוכן ' + r.fixed + ' בימים שתכננת להם מספר משלהם' : '') + '. ' + (r.short ? 'אין בחודש הזה מספיק ימי כתיבה לסכום הזה.' : 'בלי שבתות, חגים וימים שלא כותבים בהם.') + '</p>';
    if (!form && r.need && r.need <= 2000) o += S.goal === r.need ? '<p class="note"><b>זה גם היעד היומי שלך.</b></p>' : '<button class="btn" data-a="setgoal" data-v="' + r.need + '">לקבוע ' + lines(r.need) + ' כיעד היומי</button>';
    return o;
  }
  /* ---- לוח שנה, עברי ולועזי יחד. id: m במסך החודש, pk לבחירת תאריך ---- */
  function calendar(id) {
    var c = cals[id], h = S.calHeb, k = now(); if (!c.at) c.at = c.sel || k;
    var m = C.monthOf(c.at, h), a = C.heb(m.from), z = C.shift(m.from, m.n - 1), b = C.heb(z), d1 = C.date(m.from), d2 = C.date(z), t = C.totals(S.entries), i, x = '', seen = [], o;
    var ht = h || a.m === b.m ? hmName(a) + ' ' + gem(a.y % 1000) : hmName(a) + '–' + hmName(b) + ' ' + gem(b.y % 1000), gt = (d1.getMonth() === d2.getMonth() ? '' : MONTHS[d1.getMonth()] + (d1.getFullYear() === d2.getFullYear() ? '' : ' ' + d1.getFullYear()) + '–') + MONTHS[d2.getMonth()] + ' ' + d2.getFullYear();
    o = '<div class="row"><button type="button" class="ib" data-a="calgo" data-v="' + id + '|-1" aria-label="החודש הקודם">' + icon('right') + '</button><div class="ctitle"><b>' + (h ? ht : gt) + '</b><small>' + (h ? gt : ht) + '</small></div><button type="button" class="ib" data-a="calgo" data-v="' + id + '|1" aria-label="החודש הבא">' + icon('left') + '</button></div><div class="cal"><i>' + LET.join('</i><i>') + '</i>';
    for (i = 0; i < d1.getDay(); i++) x += '<span></span>';
    for (i = 0; i < m.n; i++) {
      var d = C.shift(m.from, i), q = C.slot(K, d), hb = C.heb(d), hol = C.holiday(d), n = t[d], plan = d >= k && q.set && q.n ? q.n : 0, cls = q.t === 'rest' || q.t === 'motz' ? 'off' : q.t === 'moed' ? 'moed' : q.s ? 'bein' : '', dis = c.min && d < c.min || c.max && d > c.max;
      if (hol && !seen.some(function (y) { return y.n === hol; })) seen.push({ n: hol, d: d });
      x += '<button type="button" class="' + cls + (d === k ? ' tod' : '') + (d === c.sel ? ' sel' : '') + (hol ? ' hol' : '') + '" data-a="calday" data-v="' + id + '|' + d + '"' + (dis ? ' disabled' : '') + ' aria-label="' + name(d) + ', ' + hebrew(d) + (hol ? ', ' + hol : '') + (n ? ', נכתבו ' + lines(n) : plan ? ', תוכננו ' + lines(plan) : '') + '"><b>' + (h ? gem(hb.d) : C.date(d).getDate()) + '</b><small>' + (h ? C.date(d).getDate() : gem(hb.d)) + '</small>' + (id === 'm' ? '<em class="' + (n ? '' : plan ? 'pl' : 'no') + '">' + (n || plan || '&nbsp;') + '</em>' : '') + '</button>';
    }
    o += x + '</div>' + (seen.length ? '<p class="note">' + seen.map(function (y) { return y.n + ': ' + (h ? gem(C.heb(y.d).d) : C.date(y.d).getDate()); }).join(' · ') + '</p>' : '');
    if (id !== 'm') return o;
    return '<section class="page" style="margin-top:0"><div class="seg in" style="margin:0 0 10px" role="group" aria-label="סוג הלוח"><button data-a="calheb" data-v="1" aria-pressed="' + h + '">חודש עברי</button><button data-a="calheb" data-v="" aria-pressed="' + !h + '">חודש לועזי</button></div>' + o + '<p class="note">מספר כחול הוא מה שנכתב, ומספר במסגרת הוא מה שתוכנן.' + (S.viewer ? '' : ' נגיעה ביום שעוד לא הגיע פותחת תכנון.') + '</p></section>';
  }
  function picker(id, o) { cals.pk = o; return '<input type="hidden" id="' + id + '" value="' + (o.sel || '') + '"><div id="pk" data-for="' + id + '">' + calendar('pk') + '</div><p class="picked" id="picked">' + picked(o.sel) + '</p>'; }
  function picked(k) { return k ? 'נבחר: ' + long(k) : 'נוגעים ביום כדי לבחור'; }
  function months() {
    var w = C.work(K, monthWork) || cur(), i, a = [], max = 1;
    for (i = -5; i <= 0; i++) { var p = C.period(now(), K.start, i); a.push({ i: i, p: p, u: C.units(S.entries, w, p.from, p.to) }); }
    a.forEach(function (m) { max = Math.max(max, m.u.done); });
    var o = '<p class="note">' + esc(w.plural) + ' בכל חודש</p>';
    if (K.works.length > 1) o += '<div class="chips">' + K.works.map(function (x) { return '<button class="chip' + (x.id === w.id ? ' sel' : '') + '" aria-pressed="' + (x.id === w.id) + '" data-a="mwork" data-v="' + esc(x.id) + '">' + esc(x.plural) + '</button>'; }).join('') + '</div>';
    o += '<section class="page" style="margin-top:6px"><div class="bars">' + a.map(function (m) { return '<button data-a="goto" data-v="' + m.i + '" class="' + (m.u.done ? '' : 'zero ') + (m.i === step ? 'today' : '') + '" aria-label="' + periodName(m.p) + ', ' + units(w, m.u.done) + '"><em>' + (m.u.done || '') + '</em><u style="height:' + Math.round(m.u.done / max * 112) + 'px"></u>' + MONTHS[C.date(m.p.from).getMonth()].slice(0, 3) + '׳</button>'; }).join('') + '</div>';
    if (pay() && w.price) o += '<table class="tbl in"><thead><tr><th>חודש</th><th>' + esc(w.plural) + '</th><th>משכורת</th></tr></thead><tbody>' + a.slice().reverse().filter(function (m) { return m.u.lines || !m.i; }).map(function (m) { return '<tr><th>' + periodName(m.p) + '</th><td>' + m.u.done + '</td><td><b>' + money(m.u.pay) + '</b></td></tr>'; }).join('') + '</tbody></table>';
    return o + '</section>';
  }

  /* ---- הגדרות ---- */
  function sw(k, title, note, on) { if (k === 'focus' && S.light) return ''; /* בגרסה הקלה אין אישור לכסות את המסך */ return '<button type="button" class="sw" role="switch" aria-checked="' + !!(on === undefined ? S[k] : on) + '" data-a="sw" data-v="' + k + '"><span><b>' + title + '</b><small>' + note + '</small></span><i></i></button>'; }
  function code4(c) { return c.replace(/(.{4})(?=.)/g, '$1-'); }
  function codeText() { return code4(S.code); }
  function what(p) { return PERM.filter(function (x) { return p[x[0]]; }).map(function (x) { return x[1]; }).join(', ') || 'לא רואה כלום'; }
  function group() {
    if (S.member) return '';
    var o = '';
    if (!S.viewer) {
      o += '<p class="note">כל מכשיר מקבל קוד משלו, ורואה רק מה שבחרת בשבילו.</p>';
      if (K.members.length) o += '<div class="list">' + K.members.map(function (m) { return '<button class="item" data-a="dev" data-v="' + m.c + '">' + icon('phone') + '<span class="g pad"><b>' + esc(m.name) + '</b><small class="wrap">' + what(m.p) + '</small></span>' + icon('left') + '</button>'; }).join('') + '</div>';
      o += '<button class="btn main" data-a="adddev">להוסיף מכשיר</button>';
    }
    if (S.site) return o + '<h2>הקוד האישי שלך</h2><p class="note">' + syncText() + '</p><button class="btn" data-a="mycode">לראות את הקוד ולשמור אותו</button>';
    if ((S.wdPaired || S.btPaired) && !S.viewer) o += '<div class="list" style="margin-top:14px">' + sw('stay', 'להישאר זמין לטאבלט', 'המכשירים שחוברו מקרוב מתעדכנים גם כשהאפליקציה כאן סגורה. צורך קצת יותר סוללה') + '</div>';
    if (S.wdPaired && !S.viewer) o += '<div class="list" style="margin-top:14px">' + sw('wdHost', 'וויפי דיירקט', 'מכשירים שחוברו כך מתעדכנים בלי אינטרנט') + '</div>';
    if (S.code) return o + '<p class="note">' + syncText() + '</p>' + near2() + '<button class="btn" data-a="leave">לנתק את המכשיר הזה</button>';
    return o + '<button class="btn" data-a="join">להתחבר למכשיר אחר</button>' + (err ? '<p class="err">' + err + '</p>' : '');
  }
  function toggle(k, t, n, on) { return '<button type="button" class="sw" role="switch" aria-checked="' + !!on + '" data-a="flip" data-p="' + k + '"><span><b>' + t + '</b>' + (n ? '<small>' + n + '</small>' : '') + '</span><i></i></button>'; }
  function dayNames(d) { return d.length === 7 ? 'כל יום' : d.join() === '0,1,2,3,4' ? 'ראשון עד חמישי' : d.join() === '0,1,2,3,4,5' ? 'ראשון עד שישי' : d.join() === '6' ? 'מוצאי שבת' : 'יום ' + d.map(function (x) { return x === 6 ? 'מוצאי שבת' : DAYS[x]; }).join(', '); }
  function writing() {
    if (S.viewer) return '';
    var m = K.sched.mode, a = m === 'manual' ? K.sched.blocks : K.auto, o = '<h2>שעות הכתיבה שלך</h2><div class="seg in" role="group" aria-label="איך נקבעות השעות">' + [['auto', 'לפי ההרגל'], ['manual', 'אני קובע'], ['off', 'בלי']].map(function (x) { return '<button data-a="mode" data-v="' + x[0] + '" aria-pressed="' + (x[0] === m) + '">' + x[1] + '</button>'; }).join('') + '</div>';
    if (m === 'off') o += '<p class="note">' + (S.site ? 'לא מחשבים לפי שעות.' : 'לא תהיה תזכורת להתחיל לכתוב.') + '</p>';
    else {
      o += '<p class="note">' + (S.site ? m === 'manual' || a.length ? 'לפי השעות האלה מחושב כמה עוד נשאר לכתוב היום.' : 'אחרי שלושה ימי כתיבה עם השעון, יופיעו כאן השעות שבהן אתה כותב בדרך כלל.' : m === 'manual' ? 'לפני כל קטע תקפוץ תזכורת, ובלחיצה אחת הטיימר יפעל עד סופו.' : a.length ? 'את השעות האלה האפליקציה למדה מהשעון. לפניהן תקפוץ תזכורת עם טיימר מוכן.' : 'אחרי שלושה ימי כתיבה עם השעון, האפליקציה תדע מתי אתה כותב בדרך כלל ותזכיר לך להתחיל.') + '</p>';
      if (a.length) o += '<div class="list">' + a.map(function (b, i) { var t = '<span class="g"><b>' + range(b) + '</b><small>' + dayNames(b.d) + '</small></span>'; return m === 'manual' ? '<button class="item" data-a="block" data-v="' + i + '">' + t + icon('left') + '</button>' : '<div class="item">' + t + '</div>'; }).join('') + '</div>';
      if (m === 'manual') o += '<button class="btn" data-a="block" data-v="">להוסיף שעות כתיבה</button>'; else if (a.length) o += '<button class="btn" data-a="copy">לשנות את השעות בעצמי</button>';
      if (!S.site) o += '<button class="btn" data-a="lead">תזכורת ' + (S.lead ? dur(S.lead) + ' לפני הכתיבה, עם מספר השורות שעוד תספיק' : 'בדיוק בזמן הכתיבה') + '. לשנות</button><button class="btn" data-a="late">' + (S.late ? 'אם לא התחלתי, להזכיר שוב אחרי ' + dur(S.late) : 'בלי תזכורת אם לא התחלתי') + '. לשנות</button>';
      if (!S.asker) o += '<p class="note">התזכורות מגיעות רק לטלפון שבו מופעל "לשאול אותי כמה כתבתי".</p>';
    }
    o += '<h2>כמה כותבים בכל יום</h2><p class="note">בשבת, ביום טוב ובחול המועד לא כותבים' + (S.site ? '' : ', ולא מגיעות תזכורות') + '.</p><div class="list">' + row2('goal', '', KIND.week, S.goal ? lines(S.goal) : 'לא נקבע') + ['fri', 'motz'].map(function (t) { return row2('quota', t, KIND[t], quotaText((K.sched.days || {})[t], t === 'motz' ? 'לא נקבע, ולכן לא נספר' : 'כמו יום רגיל')); }).join('') + '</div><h2>בין הזמנים</h2><div class="list">' + C.SEASONS.map(function (x) { var a = ((K.sched.days || {}).s || {})[x.id] || {}; return row2('season', x.id, SEASON[x.id].replace('בין הזמנים ', '').replace(/^אב$/, 'בין הזמנים אב'), quotaText(a.week, 'כמו יום רגיל') + ', ' + gem(a.from || x.from) + ' עד ' + gem(a.to || x.to) + ' ב' + HM[x.m]); }).join('') + '</div>';
    return o + (S.site ? '' : focusSet());
  }
  function shortcuts() {
    var o = '<h2>הזמנים בתפריט של האייקון</h2><p class="note">לחיצה ארוכה על האייקון של האפליקציה פותחת תפריט עם הזמנים האלה. באמצע הכתיבה יש בו הפסקה וסיום.</p><div class="nums durs">' + S.durs.map(function (m, i) { return '<button data-a="durset" data-v="' + i + '">' + dur(m) + '</button>'; }).join('') + '</div><div class="list" style="margin-top:10px">' + sw('tapMenu', 'התפריט גם בכפתור הקטן', 'נגיעה בכפתור שעל מסך הבית תפתח את התפריט במקום להתחיל מיד. בכפתור כזה אנדרואיד לא מאפשר לחיצה ארוכה') + '</div>';
    if (S.tileOk) o += '<h2>כפתור בווילון</h2><p class="note">' + (S.tile ? 'הכפתור נמצא בווילון. נגיעה מתחילה ומסיימת, ולחיצה ארוכה פותחת את הטיימר.' : 'מושכים את המסך מלמעלה ונוגעים. לחיצה ארוכה פותחת את הטיימר.') + '</p>' + (S.tile ? '' : '<button class="btn main" data-a="tile">להוסיף לווילון</button>');
    return o;
  }
  function focusSet() {
    var o = '<h2>בזמן הכתיבה</h2><div class="list">' + sw('quiet', 'מצב שקט', 'הטלפון משתתק כשמתחילים, וחוזר למה שהיה כשמסיימים') + sw('focus', 'מצב ריכוז', 'אפשר להשתמש בטלפון ' + (S.grace === 1 ? 'דקה' : S.grace + ' דקות') + ', ואז מופיע מסך שמחזיר לכתיבה. שיחות לא נחסמות, ולכן האפליקציה מבקשת לדעת מתי יש שיחה') + '</div>' + permits();
    if (S.focus) o += '<button class="btn" data-a="grace">כמה דקות מותר: ' + S.grace + '. לשנות</button>';
    return o;
  }
  function row2(a, v, t, n) { return '<button class="item" data-a="' + a + '" data-v="' + v + '"><span class="g"><b>' + t + '</b><small class="wrap">' + n + '</small></span>' + icon('left') + '</button>'; }
  function quotaText(v, none) { return v === undefined || v === null ? none : v ? lines(v) : 'לא כותבים'; }
  function cardSet() {
    if (!S.nfc) return '';
    return '<h2>כתיבה עם רב-קו</h2><p class="note">' + (S.card ? 'הכרטיס מחובר. מניחים עליו את הטלפון כשהמסך דולק ופתוח, והכתיבה מתחילה. מרימים, והיא נגמרת. אחר כך המסך יכול להיכבות.' : 'משאירים רב-קו ישן על השולחן. מניחים עליו את הטלפון והכתיבה מתחילה, מרימים והיא נגמרת.') + '</p>' + (S.card ? '<button class="btn" data-a="cardmin">' + (S.cardMin ? 'בהנחה מתחיל טיימר של ' + dur(S.cardMin) : 'בהנחה השעון פועל בלי זמן קבוע') + '. לשנות</button><div class="two"><button class="btn" data-a="card">להחליף כרטיס</button><button class="btn bad" data-a="cardoff">לנתק</button></div>' : '<button class="btn main" data-a="card">לחבר כרטיס</button>');
  }
  function permits() { return (S.quiet && !S.canQuiet ? '<button class="btn main" data-a="okquiet">לאשר לאפליקציה להשתיק</button>' : '') + (S.focus && !S.canFocus ? '<button class="btn main" data-a="okfocus">לאשר את מסך הריכוז</button>' : ''); }
  /* ---- כלי כתיבה: מה נשאר, מה נגמר ומה עושים לפני שמתחילים ---- */
  function toolState(x) { return G2.state(x, K, S.entries, S.time, Date.now()); }
  var ahead = 0; // לפני שמתחילים: כמה זמן הוא כותב בדרך כלל, כדי שמים לדיו לא ייגמרו באמצע
  function dueNow() { return S.viewer ? [] : G2.due(K, S.entries, S.time, Date.now(), starting ? ahead : 0); }
  function dueRows(a, from) {
    return a.map(function (y) { return '<div class="due"><span class="badge">' + icon(y.k === 'stock' ? 'cart' : 'ink') + '</span><span class="g"><b>' + esc(y.name) + '</b><small>' + y.text + '</small></span>' + (y.k === 'care' ? '<button class="chip add" data-a="tooldone" data-v="' + y.id + from + '">עשיתי</button>' : '<button class="chip add" data-a="toolbuy" data-v="' + y.id + from + '">קניתי</button>') + '</div>' + (y.k === 'stock' ? '<button class="link" data-a="toolwait" data-v="' + y.id + from + '">כבר הזמנתי</button><button class="link" data-a="order" data-v="' + y.id + from + '">להזמין מהמוכר</button>' : ''); }).join('');
  }
  function toolsCard() { var a = dueNow(); return a.length ? '<section class="page tools"><b class="t">' + (live() ? 'הגיע הזמן' : 'לפני שמתחילים לכתוב') + '</b>' + dueRows(a, '') + '</section>' : ''; }
  function toolList() {
    var a = K.tools || [], g = function (k, t) { var l = a.filter(function (x) { return x.k === k; }); return l.length ? '<div class="lb">' + t + '</div><div class="list">' + l.map(function (x) { var q = toolState(x); return '<button class="item' + (k === 'stock' ? q.low : q.due) + '" data-a="tool" data-v="' + x.id + '"><span class="g"><b>' + esc(x.name) + '</b><small class="wrap">' + q.text + '</small></span>' + icon('left') + '</button>'; }).join('').replace(/itemtrue/g, 'item low').replace(/itemfalse/g, 'item') + '</div>' : ''; };
    return '<p class="note">' + (a.length ? 'מה שהגיע זמנו קופץ ברגע שמתחילים לכתוב, לפני שהשעון רץ.' : 'רושמים כאן כמה קלפים קנית, ומה עושים כל כמה זמן. לפני הכתיבה יקפוץ מה צריך להחליף, לפתוח או לקנות.') + '</p>' + g('stock', 'מה נשאר') + g('care', 'תזכורות') + ((K.buys || []).length ? '<button class="btn" data-a="buys">כמה הוצאתי</button>' : '') + (a.length < G2.MAX ? '<button class="btn' + (a.length ? '' : ' main') + '" data-a="tooladd">להוסיף</button>' : '<p class="note">יש כאן כבר ' + G2.MAX + ' פריטים. כדי להוסיף, מוחקים אחד.</p>');
  }
  /* לפני שהשעון מתחיל. go: מה עושים כשמוכנים */
  var starting = null;
  /* העמוד ייגמר באמצע: עוברים לבא ומשלימים בזמן אחר. החשבון ב-Tools.turn */
  var turning = null;
  function turnRows(b) { return b.map(function (x, i) { return '<button class="btn' + (i ? '' : ' main') + '" data-a="turn" data-v="' + esc(x[0]) + '">' + esc(x[1]) + '</button>'; }).join(''); }
  function turnWork() { var r = live(); return r && C.work(K, r.work) || cur(); }
  function askTurn(go, ms) {
    if (S.viewer || live()) return false; var w = cur(), x = G2.turn(K, S.entries, w, { per: C.speed(S.entries, S.time, w, now()) * 6e4, ahead: ms || G2.usual(S.time, Date.now()), sure: !!ms, now: Date.now() }); if (!x) return false;
    sheet('<h2>' + esc(x.t) + '</h2><p class="note">' + esc(x.p) + '</p>' + turnRows(x.b) + '<button class="btn plain" data-a="close">ביטול</button>'); turning = go; return true;
  }
  function before(go, ms, fixed) { if (!fixed && askTurn(go, ms)) return; ahead = ms || G2.usual(S.time, Date.now()); starting = go; if (live() || !dueNow().length) { starting = null; return go(); } gate(); }
  function gate() {
    var a = dueNow(), care = a.filter(function (y) { return y.k === 'care'; }).length; if (!a.length) return A.toolgo();
    sheet('<h2>רגע לפני שמתחילים</h2><p class="note">השעון עוד לא רץ.</p>' + dueRows(a, '|gate') + '<button class="btn main" data-a="toolgo" data-v="' + (care ? 'all' : '') + '">' + (care ? care > 1 ? 'עשיתי הכול, להתחיל לכתוב' : 'עשיתי, להתחיל לכתוב' : 'להתחיל לכתוב') + '</button>' + (care ? '<button class="btn" data-a="toolgo" data-v="">להתחיל בלי, ולהזכיר בפעם הבאה</button>' : '') + '<button class="btn plain" data-a="close">ביטול</button>');
  }
  /* ---- השעות הטובות: האלגוריתם שב-web/brain.js. הלימוד רץ אחרי שהמסך כבר מוצג, ורק כשיש חדש ---- */
  var Q = window.Asks, Z = window.Brain, BR = null, brKey = '', brWait = 0, brVer = 0, brAt = 0, wr = null, wrSay = '';
  var CITY = [['32.7497|35.0986', 'רכסים'], ['32.7940|34.9896', 'חיפה'], ['31.7683|35.2137', 'ירושלים'], ['32.0840|34.8350', 'בני ברק'], ['31.7100|34.9900', 'בית שמש'], ['31.9310|35.0420', 'מודיעין עילית'], ['31.6960|35.1220', 'ביתר עילית'], ['32.4700|34.9700', 'חריש'], ['31.8040|34.6550', 'אשדוד'], ['32.0950|34.9560', 'אלעד'], ['32.0840|34.8878', 'פתח תקווה'], ['32.3215|34.8532', 'נתניה'], ['32.9646|35.4960', 'צפת'], ['32.7922|35.5312', 'טבריה'], ['31.2520|34.7915', 'באר שבע'], ['31.4230|34.5950', 'נתיבות'], ['31.5240|34.5960', 'שדרות'], ['31.6100|34.7640', 'קריית גת'], ['32.6100|35.2890', 'עפולה']];
  var FN = { hour: 'השעה ביום', into: 'כמה זמן ברצף', done: 'כמה כתבת כבר באותו יום', sleep: 'כמה ישנת', debt: 'חוסר שינה מצטבר', deep: 'שינה עמוקה', heat: 'חום בחוץ', damp: 'לחות בחוץ', room: 'הלחות בשולחן', swing: 'כמה הלחות בשולחן משתנה ביום', cloud: 'עננים', ink: 'טריות הדיו בטפטפת', open: 'מתי נפתח הדיו', pulse: 'דופק', stress: 'עומס', steps: 'הליכה ביום הקודם', day: 'היום בשבוע', ang: 'זווית היד', py: 'מיקום הקלף', skew: 'הקלף ישר או עקום', lt: 'כמה אור יש', sh: 'מאיפה בא האור', ik: 'כהות הדיו', hs: 'מרחק היד מהקלף' };
  function mineOnly() { return !S.viewer && !S.member && !!N.body; }
  function think() {
    if (!mineOnly() || !S.ready) return; var e = S.entries[S.entries.length - 1], t = S.time[S.time.length - 1], key = [now(), new Date().getHours(), S.entries.length, S.time.length, e && e.at, e && e.lines, t && t.at, JSON.stringify(K.care), window.Damp.list(K).length, JSON.stringify(K.works.map(function (w) { return w.id; })), K.cur, brVer, S.askAt].join();
    if (key === brKey || brWait || live() && BR && Date.now() - brAt < 9e5) return;
    brWait = setTimeout(function () { brWait = 0; brKey = key; brAt = Date.now(); BR = Z.learn(S.entries, S.time, K, JSON.parse(N.body()), Date.now()); tipSave(); queue(); wishSave(); if ($('sheet').hidden) render(); }, BR ? 50 : 500);
  }
  /* הזמן להפסקה עובר להגדרות המשותפות, כדי שגם הטאבלט יזכיר. רק מספר הדקות, בלי נתוני הגוף */
  function tipSave() {
    var o = K.brain || {}, r = BR && BR.rest, n = { rest: r && !o.off ? r.at : 0, drop: r ? r.drop : 0 }, h = window.Damp.learned(BR), news = JSON.stringify(h) !== JSON.stringify(o.hum || null); if (o.off) n.off = true; if (h) n.hum = h;
    if (S.asker && BR.ready && news) { if (o.rest && n.rest && Math.abs(o.rest - n.rest) < 10) { n.rest = o.rest; n.drop = o.drop; } return saveConf(function (c) { c.brain = n; }); }
    if (!S.asker || !BR.ready || !K.brain && !r || (o.rest || 0) === n.rest || o.rest && n.rest && Math.abs(o.rest - n.rest) < 10) return; saveConf(function (c) { c.brain = n; });
  }
  function hh(h) { return C.two(h) + ':00'; }
  function pace2(p) { return p >= 2 ? p + '% מהר מהרגיל' : p <= -2 ? -p + '% לאט מהרגיל' : 'בקצב הרגיל שלך'; }
  function planRows(p) { return '<div class="best">' + p.blocks.map(function (b) { return '<div><b><bdi>' + hm(b.a) + '</bdi> עד <bdi>' + hm(b.b % 1440) + '</bdi></b><span>' + lines(b.lines) + '</span><small class="' + (b.pct >= 2 ? 'up' : '') + '">' + pace2(b.pct) + '</small></div>'; }).join('') + '</div>'; }
  /* התוכנית להיום. כשהיעד הושלם או שאין יותר שעות היום: ליום הכתיבה הבא */
  function bestPlan() {
    var k = now(), done = C.totals(S.entries)[k] || 0, w = C.slot(K, k).n === 0 ? 0 : Math.max(0, wantNow() - done), i, p, g;
    for (i = 0; i < 8; i++, k = C.shift(k, 1)) { g = i ? C.target(S.entries, K, S.goal, k).n || S.daily : w; if (!g) continue; p = Z.plan(BR, k, g); if (p.blocks.length) return { k: k, p: p, want: g }; } return null;
  }
  function whyText(x) { var q = Q.find(Q.mind(BR.B), x.id), a = q && q.o.filter(function (y) { return y[1] === x.v; })[0]; if (q) return esc(q.n) + (a ? ': ' + a[0] : '') + ' <bdi>' + (x.pct > 0 ? '+' : '−') + Math.abs(x.pct) + '%</bdi>'; var v = x.v, how = (x.pct > 0 ? '+' : '−') + Math.abs(x.pct) + '%'; return (x.id === 'sleep' ? 'ישנת ' + dur(v * 60) : x.id === 'debt' ? 'חוסר שינה מהלילות הקודמים' : x.id === 'deep' ? 'שינה עמוקה' : x.id === 'steps' ? v + ' צעדים אתמול' : x.id === 'day' ? 'יום ' + DAYS[v] : x.id === 'heat' ? v + ' מעלות בחוץ' : x.id === 'damp' ? v + '% לחות' : x.id === 'cloud' ? 'עננים' : 'הדיו נפתח לפני ' + dayN(v)) + ' <bdi>' + how + '</bdi>'; }
  function dayN(d) { d = Math.round(d); return d < 1 ? 'פחות מיום' : d === 1 ? 'יום' : d === 2 ? 'יומיים' : d + ' ימים'; }
  function learnText() { var d = BR ? BR.days : 0; return 'האלגוריתם לומד: ' + d + ' מתוך ' + Z.NEED + ' ימי כתיבה עם השעון.'; }
  /* ---- השאלות: האלגוריתם מחליט לבד מה לבדוק (web/asks.js). כרטיס אחד בכל פעם ---- */
  function mindSave(f) { var B = JSON.parse(N.body()), m = B._mind || {}; f(m); N.mind(JSON.stringify(m)); if (BR) BR.B._mind = m; queue(); }
  function lastEnd() { var t = S.time[S.time.length - 1]; return t && t.day === now() ? t.at : 0; }
  /* מה שחסר לאלגוריתם נשמר בטלפון ובגיבוי, ולפיו יודעים מה להוסיף בגרסה הבאה. first: מתי זה חסר לראשונה */
  function wishSave() {
    if (!BR || !N.wish || !BR.wish) return; var was = BR.B._wish || {}, old = {}, l; (was.list || []).forEach(function (x) { old[x.id] = x.first; }); l = BR.wish.map(function (x) { return Object.assign({}, x, { first: old[x.id] || now() }); });
    if (was.at === now() && JSON.stringify(was.list) === JSON.stringify(l)) return; BR.B._wish = { at: now(), ver: S.ver, rows: BR.cam.rows, days: BR.days, test: BR.test || null, list: l }; N.wish(JSON.stringify(BR.B._wish));
  }
  /* מה המצלמה לימדה */
  var HN = { dip: 'טבילות בשורה', dl: 'כמה זמן לוקחת כל טבילה', stop: 'עצירות ארוכות', mx: 'ההפסקה הכי ארוכה בשורה', bk: 'חזרות אחורה בתוך השורה', sx: 'תנועות יד הלוך ושוב', sy: 'תנועות יד למעלה ולמטה', st: 'רגעים שהיד עומדת במקום', cv: 'טבילות בקצב לא אחיד', h2: 'החצי השני של השורה מול הראשון', gp: 'הזמן עד השורה הבאה', mv: 'הזזות של הקלף', fx: 'תיקונים בשורות קודמות', as: 'כמה זווית היד משתנה בשורה', th: 'כמות הדיו בשורה', en: 'עד איפה השורה מגיעה' }, UNIT = { dl: ' שנ׳', mx: ' שנ׳', gp: ' שנ׳', sx: ' בדקה', sy: ' בדקה', as: '°' };
  function habit(r) {
    var u = UNIT[r.id] || '', v = function (x) { return '<bdi>' + (r.id === 'th' || r.id === 'en' ? Math.round(x * 100) + '%' : Math.round(x * 10) / 10) + '</bdi>' + u; }; if (r.say === 'few') return 'עוד אוסף נתונים' + (r.days ? ': ' + dayN(r.days) + ' עד עכשיו' : ''); if (r.a === r.b) return 'כמעט תמיד ' + v(r.mid);
    return 'בדרך כלל ' + v(r.mid) + '. ' + (r.say === 'none' ? 'לא רואים קשר ברור למהירות' : 'שורה עם ' + v(r.b) + ' ' + (r.pct < 0 ? 'איטית' : 'מהירה') + ' ב-' + Math.abs(r.pct) + '% משורה עם ' + v(r.a));
  }
  function camSet() {
    if (!BR || !BR.cam) return ''; var o = '<h2>מה המצלמה לומדת</h2>', l = (BR.habits || []).slice().sort(function (a, b) { var k = { sure: 0, maybe: 1, none: 2, few: 3 }; return k[a.say] - k[b.say] || Math.abs(b.pct || 0) - Math.abs(a.pct || 0); });
    if (!BR.cam.rows) return o + '<p class="note">כשהמצלמה שמעל הקלף עובדת, נמדדים בכל שורה גם זווית היד, מיקום הקלף, האור, הדיו, הטבילות, החזרות והעצירות. הנתונים עוברים מהטאבלט לטלפון כששניהם קרובים.</p>';
    return o + '<p class="note">נמדדו ' + lines(BR.cam.rows) + ' ב-' + dayN(BR.cam.days) + '. זווית היד, הקלף, האור והדיו נמצאים ברשימה "מה משפיע עליך". כאן מה שהיד עושה בשורות מהירות ובשורות איטיות, בהשוואה בתוך אותו יום.</p><div class="list facts">' + l.map(function (r) { return '<div class="item ' + r.say + '"><span class="g"><b>' + HN[r.id] + '</b><small class="wrap">' + habit(r) + '</small></span><em>' + { sure: 'ברור', maybe: 'מסתמן', none: 'אין', few: 'לומד' }[r.say] + '</em></div>'; }).join('') + '</div>';
  }
  /* מה חסר לו. do: דבר שאפשר לעשות כבר עכשיו. בלי do: מחכה לגרסה הבאה */
  function wishText(x) {
    switch (x.id) {
      case 'rows': return ['הזמן של כל שורה', 'כותבים עם הטאבלט, ואז נמדדת כל שורה בנפרד', 1]; case 'sleep': return ['שינה ודופק', 'מחברים שעון חכם, כאן למטה', 1]; case 'wx': return ['מזג האוויר', 'בוחרים עיר, כאן למטה', 1]; case 'ink': return ['מתי הוחלף הדיו', 'מוסיפים תזכורת דיו בכלי הכתיבה, ומסמנים כשמחליפים', 1];
      case 'cam': return ['עוד ימים עם המצלמה', (x.n ? 'יש ' + dayN(x.n) + '. ' : '') + 'צריך לפחות עשרה ימים כדי לדעת מה משפיע', 1]; case 'ang': return ['זווית היד', 'ב-' + x.n + '% מהשורות הזרוע לא נראית. בכיוון המצלמה משאירים יותר מקום מתחת לשורה', 1]; case 'hand': return ['היד לא נראית ברור', 'ב-' + x.n + '% מהשורות היא כמעט בצבע של הקלף. תאורה מהצד או שרוול כהה עוזרים', 1];
      case 'hidden': return ['שורות שהמצלמה ראתה רק חלק מהן', x.n + '% מהשורות. בודקים שהטלפון לא נכבה ולא זז', 1]; case 'slow': return ['יותר תמונות בשנייה', 'טלפון המצלמה איטי. סוגרים בו אפליקציות אחרות', 1]; case 'same_ang': return ['זוויות יד שונות', 'הזווית כמעט לא משתנה, ולכן אי אפשר לדעת אם אחרת עדיפה. אפשר לנסות יום אחד לשבת קצת אחרת', 1]; case 'same_py': return ['מיקום אחר של הקלף', 'הקלף תמיד באותו גובה. אפשר לנסות יום אחד להעלות או להוריד אותו', 1]; case 'same_lt': return ['תאורה אחרת', 'האור כמעט תמיד אותו דבר. אפשר לנסות יום אחד מנורה חזקה יותר', 1];
      case 'days': return ['הסבר לימים חריגים', (x.n >= 4 ? 'יש הבדל של כ-' + x.n + '% בין ימים בלי סיבה ידועה' : 'יש ימים בלי סיבה ידועה') + (x.days && x.days.length ? ', למשל ' + name(x.days[0][0]) + ' (' + Math.abs(x.days[0][1]) + '% ' + (x.days[0][1] > 0 ? 'מהר' : 'לאט') + ' יותר)' : '')]; case 'letters': return ['אילו אותיות יש בכל שורה', 'שורות באותו יום שונות זו מזו בכ-' + x.n + '%. ייתכן שזה הנוסח עצמו: תגים, אותיות רחבות ושמות']; case 'nib': return ['מצב הקולמוס', 'מתי חותכים אותו, וכמה הקו מתעבה מאז']; case 'fast': return ['התנועה של כל קו באות', 'המצלמה רואה כ-3 תמונות בשנייה, וקו נכתב מהר יותר'];
    } return null;
  }
  function wishSet() {
    var l = (BR && BR.wish || []).map(wishText).filter(Boolean), item = function (x) { return '<div class="item"><span class="g"><b>' + x[0] + '</b><small class="wrap">' + x[1] + '</small></span></div>'; }, a = l.filter(function (x) { return x[2]; }), b = l.filter(function (x) { return !x[2]; }); if (!l.length) return '';
    return '<h2>מה עוד יכול לעזור לי</h2>' + (a.length ? '<h3 class="gap">אפשר כבר עכשיו</h3><div class="list">' + a.map(item).join('') + '</div>' : '') + (b.length ? '<h3 class="gap">לגרסה הבאה</h3><div class="list">' + b.map(item).join('') + '</div>' : '') + '<p class="note">הרשימה והמדידות נשמרות בטלפון, וגם בקובץ הגיבוי. לפני העדכון הבא שומרים גיבוי ושולחים אותו למי שמעדכן את האפליקציה. שים לב: בקובץ יש גם את השורות, השינה והכסף שלך.</p><button class="btn" data-a="backup">לשמור קובץ לעדכון הבא</button>';
  }
  /* השאלות הבאות נשמרות גם לטלפון, כדי שישאל בהתראה כשהכתיבה מסתיימת והאפליקציה סגורה */
  function queue() {
    if (!BR || !N.mind) return; var m = BR.B._mind || {}, a = m.off ? [] : Q.next(BR, { any: true }).filter(function (y) { return !y.x.from; }), l = a.slice(0, 7).map(function (y) { return { id: y.x.id, q: y.x.q, o: y.x.o, y: y.why }; });
    if (JSON.stringify(m.next || []) === JSON.stringify(l)) return; m.next = l; BR.B._mind = m; N.mind(JSON.stringify(m));
  }
  function chipsOf(x) { return '<div class="chips asks">' + x.o.map(function (a) { return '<button class="chip" data-a="askset" data-v="' + esc(x.id) + '|' + a[1] + '">' + a[0] + '</button>'; }).join('') + '</div>'; }
  function askNow() { BR.now = Date.now(); BR.today = now(); return Q.next(BR, { end: lastEnd() })[0]; }
  function askCard() {
    if (!mineOnly() || !BR || !N.mind || live()) return ''; var r, x, M = Q.mind(BR.B), o = '<section class="page asker"><b class="t">'; if (M.off) return '';
    if (r = Q.news(BR)) return o + 'גיליתי משהו</b><p>' + found(r) + '.</p><p class="note">מצאתי את זה מהתשובות שלך ב-' + dayN(r.days) + '. מעכשיו זה נכנס לחישוב.</p><button class="btn" data-a="asktold" data-v="' + esc(r.id) + '">הבנתי</button></section>';
    if (M.exp && M.exp.day === now() && (x = Q.find(M, M.exp.id)) && x.can) o = '<section class="page asker"><b class="t">הניסיון של היום</b><p>' + x.can[M.exp.to] + '.</p></section>' + o;
    else M.exp = null;
    if (r = Q.odd(BR)) return o + (r.day === C.shift(now(), -1) ? 'אתמול' : 'ב' + name(r.day)) + ' כתבת ' + Math.abs(r.pct) + '% ' + (r.pct > 0 ? 'מהר' : 'לאט') + ' מהצפוי</b><p>אין לי הסבר לזה. מה היה שונה?</p><div class="chips asks">' + r.pick.map(function (y) { return '<button class="chip" data-a="askodd" data-v="' + r.day + '|' + esc(y.id) + '">' + esc(y.n) + '</button>'; }).join('') + '<button class="chip" data-a="askown" data-v="' + r.day + '">משהו אחר</button><button class="chip" data-a="askodd" data-v="' + r.day + '|">שום דבר מיוחד</button></div></section>';
    if (r = Q.trial(BR)) return o + 'רוצה לנסות משהו?</b><p>' + esc(r.x.n) + ': ענית אותו דבר ' + (r.same === r.days ? 'בכל ' + r.days + ' הימים ששאלתי' : 'כמעט בכל פעם ששאלתי') + ', ולכן אני לא יכול לדעת אם זה משפיע עליך. ההצעה ליום הכתיבה הבא: ' + r.x.can[r.to] + '.</p><div class="two"><button class="btn main" data-a="asktry" data-v="' + r.x.id + '|' + r.to + '">כן, ננסה</button><button class="btn" data-a="asktry" data-v="' + r.x.id + '|">לא</button></div></section>';
    r = askNow(); if (!r) return M.exp ? o.slice(0, o.lastIndexOf('<section')) : '';
    return o + esc(r.x.q) + '</b><p class="note">' + esc(r.why) + '</p>' + chipsOf(r.x) + '<div class="two"><button class="btn plain" data-a="askpass" data-v="' + esc(r.x.id) + '">לא עכשיו</button><button class="btn plain" data-a="askmute" data-v="' + esc(r.x.id) + '">לא לשאול שוב</button></div></section>';
  }
  function found(r) { var x = Q.find(Q.mind(BR.B), r.id); return esc(x.x) + ' אתה כותב ' + Math.abs(r.pct) + '% ' + (r.pct > 0 ? 'מהר' : 'לאט') + ' יותר'; }
  function factName(r) { var x = r.ask && Q.find(Q.mind(BR.B), r.id); return x ? esc(x.n) : FN[r.id]; }
  function askSet() {
    if (!BR || !N.mind) return ''; var M = Q.mind(BR.B), d = (BR.B[now()] || {}).q || {}, l = Object.keys(d).map(function (i) { var x = Q.find(M, i), a = x && x.o.filter(function (y) { return y[1] === d[i][1]; })[0]; return x && a ? row2('askedit', i, esc(x.n), 'ענית היום: ' + a[0]) : ''; }).join(''), mute = Object.keys(M.mute).map(function (i) { return Q.find(M, i); }).filter(Boolean), open = Q.every(M).filter(function (x) { var t = Q.state(BR, x.id); return !M.mute[x.id] && t.say === 'open'; });
    return '<h2>מה אני בודק עכשיו</h2><p class="note">אני חושב לבד על דברים שיכולים לעזור או להפריע, ושואל עליהם עד ' + Q.DAILY + ' שאלות ביום, בנגיעה אחת. כשמשהו לא משפיע אני מפסיק לשאול ועובר לדבר הבא.</p><div class="list"><button type="button" class="sw" role="switch" aria-checked="' + !M.off + '" data-a="askonoff"><span><b>לשאול אותי שאלות</b><small>במסך הראשי, ובהתראה כשמסיימים לכתוב</small></span><i></i></button></div>' +
      (open.length ? '<div class="whys">' + open.map(function (x) { return '<span>' + esc(x.n) + ' · ' + dayN(Q.told(BR.B, x.id).days) + '</span>'; }).join('') + '</div>' : '') + (l ? '<div class="list" style="margin-top:12px">' + l + '</div>' : '') + '<button class="btn" data-a="askown" data-v="">להוסיף משהו שכדאי לבדוק</button>' +
      (M.own.length ? '<h3 class="gap">דברים שהוספת</h3><div class="list">' + M.own.map(function (x) { return row2('askowned', esc(x.id), esc(x.n), Q.told(BR.B, x.id).days ? 'נענה ב-' + dayN(Q.told(BR.B, x.id).days) : 'עוד לא נשאל'); }).join('') + '</div>' : '') + (mute.length ? '<h3 class="gap">לא שואל על זה</h3><div class="chips">' + mute.map(function (x) { return '<button class="chip" data-a="askback" data-v="' + esc(x.id) + '">' + esc(x.n) + ' · לחזור לשאול</button>'; }).join('') + '</div>' : '');
  }
  function brainCard() {
    if (!mineOnly() || !BR || live()) return ''; var x, o = '<section class="page brain"><b class="t">';
    if (!BR.ready) return o + 'השעות הטובות שלך</b><p>' + learnText() + ' אחר כך יופיעו כאן השעות שבהן אתה כותב הכי טוב.</p>' + (S.wristOn ? '' : '<button class="btn" data-a="setin" data-v="brain">לחבר שעון חכם</button>') + '</section>';
    x = bestPlan(); if (!x) return ''; return o + 'הכי כדאי לכתוב ' + (x.k === now() ? 'היום' : x.k === C.shift(now(), 1) ? 'מחר' : 'ב' + name(x.k)) + '</b>' + planRows(x.p) + '<button class="btn" data-a="setin" data-v="brain">למה דווקא אז</button></section>';
  }
  /* יש אמצע טוב: אומרים טווח, וכמה לאט יותר בקצה הרחוק */
  function bestText(r) {
    var n = function (x) { return Math.round(x * (r.id === 'py' ? 100 : 1)); }, u = { heat: ' מעלות', damp: '%', room: '%', ang: ' מעלות', py: '%' }[r.id], w = { heat: 'כשבחוץ', damp: 'כשהלחות בחוץ', room: 'כשהלחות בשולחן', ang: 'כשהזרוע', py: 'כשהשורה בגובה' }[r.id];
    return 'הכי טוב לך ' + w + ' <bdi>' + n(r.best[0]) + '</bdi> עד <bdi>' + n(r.best[1]) + '</bdi>' + u + '. ב-<bdi>' + n(r.a) + '</bdi>' + u + ' אתה כותב ' + window.Damp.slow(r.pct) + '% לאט יותר';
  }
  function factor(r) {
    var a = r.a, b = r.b, p = Math.abs(r.pct), how = p + '% ' + (r.pct > 0 ? 'מהר' : 'לאט') + ' יותר';
    if (r.say === 'few' && r.ask) return r.days < 8 ? dayN(r.days) + ' של תשובות עד עכשיו' : 'צריך עוד ימים, או תשובות שונות זו מזו';
    if (r.say === 'few') return ['sleep', 'debt', 'deep', 'pulse', 'stress', 'steps'].indexOf(r.id) >= 0 && !S.wristOn ? 'צריך לחבר את השעון החכם' : ['heat', 'damp', 'cloud'].indexOf(r.id) >= 0 && !S.place ? 'צריך לבחור עיר' : (r.id === 'room' || r.id === 'swing') && !r.days ? 'רושמים את הלחות ממד לחות, כאן למטה או בטאבלט' : (r.id === 'ink' || r.id === 'open') && !r.days ? 'צריך תזכורת דיו בכלי הכתיבה, ולסמן כשמחליפים' : 'עוד אוסף נתונים' + (r.days ? ': ' + dayN(r.days) + ' עד עכשיו' : '');
    if (r.say === 'none') return 'נבדק, ולא רואים השפעה ברורה';
    if (r.ask) return found(r);
    if (r.best) return bestText(r);
    switch (r.id) {
      case 'hour': return 'ב-' + hh(b) + ' אתה כותב ' + how + ' מאשר ב-' + hh(a);
      case 'into': return 'אחרי ' + dur(Math.round(b / 5) * 5) + ' ברצף אתה כותב ' + how + ' מאשר בהתחלה';
      case 'done': return 'אחרי ' + dur(Math.round(b * 4) * 15) + ' של כתיבה באותו יום אתה כותב ' + how;
      case 'sleep': return 'אחרי לילה של ' + dur(b * 60) + ' אתה כותב ' + how + ' מאשר אחרי ' + dur(a * 60);
      case 'debt': return 'אחרי כמה לילות קצרים ברצף אתה כותב ' + how;
      case 'deep': return 'אחרי לילה עם יותר שינה עמוקה אתה כותב ' + how;
      case 'heat': return 'כשבחוץ ' + b + ' מעלות אתה כותב ' + how + ' מאשר ב-' + a + ' מעלות';
      case 'damp': return 'בלחות של ' + b + '% אתה כותב ' + how + ' מאשר ב-' + a + '%';
      case 'room': return 'כשהלחות בשולחן ' + Math.round(b) + '% אתה כותב ' + how + ' מאשר ב-' + Math.round(a) + '%';
      case 'swing': return 'ביום שהלחות בשולחן קופצת ב-' + Math.round(b) + '% אתה כותב ' + how + ' מאשר ביום יציב';
      case 'cloud': return 'ביום מעונן אתה כותב ' + how + ' מאשר ביום בהיר';
      case 'ink': return 'כשהדיו ' + dur(Math.max(15, Math.round(b * 4) * 15)) + ' בטפטפת אתה כותב ' + how + ' מאשר כשהוא טרי';
      case 'open': return dayN(b) + ' אחרי שהדיו נפתח אתה כותב ' + how + ' מאשר בהתחלה';
      case 'pulse': return 'כשהדופק סביב ' + b + ' אתה כותב ' + how + ' מאשר סביב ' + a;
      case 'stress': return 'כשהעומס בשעון גבוה אתה כותב ' + how;
      case 'steps': return 'אחרי יום עם הרבה הליכה אתה כותב ' + how;
      case 'ang': return 'כשהזרוע ב-' + Math.round(b) + ' מעלות לשורה אתה כותב ' + how + ' מאשר ב-' + Math.round(a) + ' (90 זה ישר מלמטה)';
      case 'py': return 'כשהשורה נמוכה יותר על השולחן, קרוב אליך, אתה כותב ' + how;
      case 'skew': return 'כשהקלף מסובב לצד אחד אתה כותב ' + how + ' מאשר לצד השני';
      case 'lt': return 'כשיש יותר אור על הקלף אתה כותב ' + how;
      case 'sh': return 'כשהאור בא יותר מימין אתה כותב ' + how + ' מאשר משמאל';
      case 'ik': return 'כשהדיו כהה יותר אתה כותב ' + how;
      case 'hs': return 'כשהיד מכסה יותר מהקלף אתה כותב ' + how;
      case 'day': return 'ביום ' + DAYS[b] + ' אתה כותב ' + how + ' מאשר ביום ' + DAYS[a];
    }
  }
  var WHY = { none: 'אין בלוטוס במכשיר הזה.', off: 'הבלוטוס כבוי. מדליקים אותו ומנסים שוב.', perm: 'צריך לאשר לאפליקציה גישה למכשירים קרובים.', far: 'השעון לא ענה. מקרבים אותו לטלפון ומנסים שוב.', other: 'המכשיר הזה לא מדבר בשפה של Da Fit. בוחרים מכשיר אחר.', empty: 'השעון ענה, אבל עוד אין בו נתונים. לובשים אותו לילה אחד ומנסים שוב.' };
  function wristBox() {
    if (!S.wristOn) return '<p class="note">משם מגיעים השינה, הדופק, הצעדים והעומס. האפליקציה רק קוראת מהשעון, ולא משנה בו כלום. Da Fit נשארת מותקנת ומחוברת כרגיל.</p><button class="btn main" data-a="wristfind">לחבר את השעון</button>';
    var d = BR && BR.B && BR.B[now()] || {}, l = [d.s && 'ישנת ' + dur(d.s.m), d.st && d.st + ' צעדים', d.hr && Math.max.apply(null, d.hr) > 0 && 'דופק נמדד היום'].filter(Boolean);
    return '<div class="list"><div class="item"><span class="g"><b>' + (esc(S.wrist) || 'השעון שלך') + '</b><small class="wrap">' + (wrSay || (S.wristWhy ? WHY[S.wristWhy] : S.wristAt ? 'עודכן ' + name(C.key(new Date(S.wristAt))) + ', ' + clock(S.wristAt) + (S.wristBat >= 0 ? ' · סוללה ' + S.wristBat + '%' : '') : 'עוד לא התקבלו נתונים')) + '</small></span></div></div>' + (l.length ? '<p class="note">היום: ' + l.join(' · ') + '</p>' : '') + '<div class="two"><button class="btn" data-a="wristsync">לעדכן עכשיו</button><button class="btn" data-a="wristoff">לנתק</button></div><p class="note">כדי שיהיה דופק לאורך היום, מפעילים ב-Da Fit מדידת דופק אוטומטית.</p>';
  }
  /* ---- לאן הולכות הדקות, ומה אפשר לעשות ---- */
  var DO = { room: 'לנסות להביא את החדר לטווח הטוב לפני שמתחילים: מזגן או ייבוש כשלח, כלי עם מים כשיבש. לשמור גם על הקלף.', sleep: 'ביום שאחרי לילה קצר, להתחיל בשעה הטובה שלך ולקצר את הרצפים.', debt: 'כמה לילות קצרים מצטברים. שווה לילה אחד מוקדם לפני יום כתיבה גדול.', ink: 'להחליף את הדיו בטפטפת לפני שמתחילים, ולא כשהוא כבר כבד.', into: 'לקום לחמש או עשר דקות לפני שהקצב יורד.', coffee: 'לנסות את מה שעבד: לשתות לפני שמתחילים.', stops: 'לבחור שעה שבה פחות מפסיקים אותך, ולהודיע בבית עד מתי.', noise: 'לכתוב בשעה השקטה, או לסגור דלת.', hand: 'לעצור לדקה בסוף כל כמה שורות ולפתוח את היד. אם כואב, עוצרים.', eyes: 'לקרב אור, ולהביט רחוק בסוף כל עמודה.', back: 'לבדוק את גובה הכיסא והשולחן.', nib: 'לחדד לפני הכתיבה, ולא באמצע.', klaf: 'לשים לב מאיזה סוג הקלף, ולקנות מהנוח.', flow: 'לנגב את הקולמוס ולבדוק אם הדיו הסמיך.', phone: 'להשאיר את הטלפון בחדר אחר עד סוף העמוד.', light: 'לכתוב יותר באור יום, או להחליף מנורה.', air: 'לפתוח חלון לפני שמתחילים.', fix: 'אין מה למהר. לבדוק את הקולמוס והישיבה כשיש כמה תיקונים ברצף.', water: 'לשים בקבוק ליד השולחן.', nap: 'לנוח קצת בצהריים ביום שכותבים בו גם בערב.', walk: 'לצאת להליכה קצרה לפני הכתיבה.' };
  function lostSet() {
    var l = BR.lost || { list: [] }, fb = (BR.B._mind || {}).fb || {}, o = '<h2>מה מאט אותך, ומה אפשר לעשות</h2>'; if (!l.list.length) return o + '<p class="note">' + (l.mins < 120 ? 'צריך לפחות שעתיים של כתיבה בשבועיים האחרונים.' : 'בשבועיים האחרונים לא נמצא משהו ברור שמאט אותך. זה סימן טוב.') + '</p>';
    return o + '<div class="list facts">' + l.list.map(function (x) { var f = fb[x.id]; return '<div class="item"><span class="g"><b>' + factName(x) + ': בערך ' + dur(x.mins) + '</b><small class="wrap">' + (DO[x.id] || 'שווה לנסות פעם אחרת ולהשוות.') + '</small><span class="chips">' + [['yes', 'נכון'], ['no', 'לא נראה לי']].map(function (y) { return '<button class="chip' + (f && f.v === y[0] ? ' sel' : '') + '" aria-pressed="' + !!(f && f.v === y[0]) + '" data-a="brainfb" data-v="' + esc(x.id) + '|' + y[0] + '">' + y[1] + '</button>'; }).join('') + '</span></span></div>'; }).join('') + '</div><p class="note">מתוך ' + dur(l.mins) + ' של כתיבה בשבועיים האחרונים, מול יום רגיל שלך. זו הערכה ולא מדידה, וחלק מהדברים חופפים, לכן לא מחברים אותם.</p>';
  }
  function coachSet() {
    var a = BR.coach || [], t = a.filter(function (x) { return x.k === 'try'; }), r = a.filter(function (x) { return x.k === 'run'; }), y = t.filter(function (x) { return x.fb === 'yes'; }).length, n = t.filter(function (x) { return x.fb === 'no' || x.fb === 'wrong'; }).length; if (!a.length) return '<h2>המאמן בטאבלט</h2><p class="note">כשהקצב יורד באמצע כתיבה, הטאבלט אומר ממה זה כנראה בא ונותן טיפ. מה שקרה עובר לכאן כשהמכשירים קרובים.</p>';
    return '<h2>המאמן בטאבלט</h2><p class="note">' + (r.length === 1 ? 'כתיבה אחת נבדקה' : r.length + ' כתיבות נבדקו') + '. הקצב ירד ' + (t.length === 1 ? 'פעם אחת' : t.length + ' פעמים') + (y + n ? '. אמרת שהטיפ עזר ' + y + ' פעמים, ושלא ' + n : '') + '. הפרטים נכנסים לקובץ לעדכון הבא.</p>';
  }
  /* הלחות בשולחן: אותו רישום כמו בטאבלט */
  function dampSet() {
    var D = window.Damp, x = D.day(K, Date.now()); return '<h2>הלחות בשולחן</h2>' + (x ? '<section class="page"><b class="t">' + (x.now === null ? '' : 'עכשיו <bdi>' + x.now + '%</bdi>. ') + 'היום בין <bdi>' + x.lo + '%</bdi> ל-<bdi>' + x.hi + '%</bdi></b></section>' : '') + '<p class="note">' + esc(D.found(D.learned(BR), D.days(K))) + ' צריך מד לחות על השולחן: הטלפון והטאבלט לא מודדים לחות.</p><button class="btn" data-a="dampin">לרשום לחות</button>';
  }
  function brainSet() {
    var o = '', R = BR, x, b, h, max, min, w = (S.place || '').split('|')[2];
    if (R && R.ready) {
      x = bestPlan(); b = Z.body(R, now());
      if (Z.type(now(), K)) o += '<h2>איך היום הזה</h2><section class="page"><b class="t">' + (Math.abs(b.pct) < 2 || !b.sure ? 'צפוי קצב רגיל' : 'צפוי קצב ' + (b.pct > 0 ? 'טוב' : 'איטי') + ' יותר, בערך ב-' + Math.abs(b.pct) + '%') + '</b>' + (b.why.length ? '<div class="whys">' + b.why.map(function (y) { return '<span>' + whyText(y) + '</span>'; }).join('') + '</div>' : '<p class="note">לא רואים היום משהו שמשנה את הקצב.</p>') + '</section>';
      if (x) o += '<h2>מתי לכתוב ' + (x.k === now() ? 'היום' : 'ב' + name(x.k)) + '</h2><section class="page">' + planRows(x.p) + '<p class="note">' + (x.p.short ? 'בשעות שאתה רגיל לכתוב בהן נכנסות בערך ' + lines(x.p.lines) + ', והיעד הוא ' + x.want + '.' : 'ככה מגיעים ל-' + lines(x.want) + (x.k === now() ? ' שנשארו להיום.' : '.')) + '</p></section>';
      o += lostSet();
      o += '<button class="btn" data-a="brainset">לקבל תזכורת בשעות האלה, כל שבוע</button>';
      h = R.free.week.map(function (q) { return { h: q, p: Z.percent(Z.profile(R.M, q).m) }; }); max = Math.max.apply(null, h.map(function (q) { return q.p; }).concat(1)); min = Math.min.apply(null, h.map(function (q) { return q.p; }).concat(-1));
      if (h.length > 1) { var t = Z.tryHour(R); o += '<h2>הקצב לפי שעה</h2><section class="page"><div class="hrs" role="img" aria-label="' + h.map(function (q) { return hh(q.h) + ' ' + q.p + ' אחוז'; }).join(', ') + '">' + h.map(function (q) { return '<div' + (q.p === max ? ' class="top"' : '') + '><em><bdi>' + (q.p > 0 ? '+' : q.p < 0 ? '−' : '') + Math.abs(q.p) + '%</bdi></em><u style="height:' + Math.round(8 + (q.p - min) / (max - min) * 84) + 'px"></u><small>' + q.h + '</small></div>'; }).join('') + '</div><p class="note">כמה מהר או לאט מהממוצע שלך, אחרי שמורידים את ההשפעה של שינה, עייפות ומזג אוויר.' + (t ? ' שווה לנסות פעם גם ב-' + hh(t) + ': עוד כמעט לא כתבת אז.' : '') + '</p></section>'; }
      o += '<h2>מתי לקום להפסקה</h2><section class="page"><b class="t">' + (R.rest ? 'אחרי ' + dur(R.rest.at) + ' ברצף' : 'עוד לא רואים ירידה ברורה') + '</b><p class="note">' + (R.rest ? 'שם הקצב כבר ירד בערך ב-' + R.rest.drop + '%. אחרי ' + dur(R.rest.top) + ' הוא יורד ב-' + R.rest.end + '%. בחישוב נכללו גם עשר דקות של הפסקה.' : 'ברצפים שכתבת עד עכשיו הקצב נשאר יציב, או שעוד אין מספיק כתיבות ארוכות.') + '</p></section>' + (R.rest ? '<div class="list" style="margin-top:12px"><button type="button" class="sw" role="switch" aria-checked="' + !(K.brain && K.brain.off) + '" data-a="braintip"><span><b>להזכיר לי לקום</b><small>בטלפון, ובטאבלט בסוף השורה</small></span><i></i></button></div>' : '');
      o += '<h2>מה משפיע עליך</h2><div class="list facts">' + R.list.filter(function (r) { return r.say !== 'few'; }).concat(R.list.filter(function (r) { return r.say === 'few'; })).map(function (r) { return '<div class="item ' + r.say + '"><span class="g"><b>' + factName(r) + '</b><small class="wrap">' + factor(r) + '</small></span><em>' + { sure: 'ברור', maybe: 'מסתמן', none: 'אין', few: 'לומד' }[r.say] + '</em></div>'; }).join('') + '</div><p class="note">אלה קשרים שנמצאו בכתיבה שלך, ולא הוכחה לסיבה. המדידה היא של המהירות בלבד: את יופי הכתב האלגוריתם לא רואה.</p>';
      o += '<h2>כמה אפשר לסמוך על זה</h2><p class="note">למד מ-' + R.days + ' ימי כתיבה. ' + (R.test ? 'בבדיקה על ' + dayN(R.test.days) + ' שהוא לא ראה, הניחוש שלו טעה בממוצע ב-' + R.test.err + '%. ניחוש לפי הממוצע בלבד טעה ב-' + R.test.plain + '%.' + (R.test.err > R.test.plain * .98 ? ' כרגע הוא עוד לא מדייק יותר מהממוצע, ולכן כדאי לקחת את ההמלצות בעירבון מוגבל.' : '') : 'אחרי 14 ימים הוא יבדוק את עצמו ויראה כאן כמה הוא מדייק.') + '</p>';
    } else o += '<h2>השעות הטובות שלי</h2><p class="note">' + learnText() + ' מפעילים את שעון הכתיבה באפליקציה או את הטאבלט, וממשיכים כרגיל. מה שמחברים כאן כבר מתחיל להיאסף.</p>';
    return o + dampSet() + (BR ? coachSet() : '') + camSet() + wishSet() + askSet() + '<h2>השעון החכם</h2>' + wristBox() + '<h2>מזג האוויר</h2><p class="note">' + (w ? 'לפי ' + esc(w) + (S.wxAt ? ', עודכן ' + clock(S.wxAt) : ', עוד לא התקבל') + '.' : 'בוחרים עיר, והחום, הלחות והעננים נכנסים לחישוב. לא בודקים איפה אתה.') + '</p><button class="btn" data-a="city">' + (w ? 'להחליף עיר' : 'לבחור עיר') + '</button><h2>איפה המידע נשמר</h2><p class="note">השינה, הדופק, הצעדים, התשובות שלך ומה שהמצלמה מדדה נשמרים רק בטלפון הזה, ובקובץ הגיבוי שאתה שומר. הם לא עולים לענן, ולא עוברים למכשירים שצופים. המצלמה שומרת מספרים בלבד, בלי תמונות.</p>';
  }
  function wristList() { if (!wr) return; var l = wr.list.slice().sort(function (a, b) { return b.ok - a.ok; }); sheet('<h2>איזה מהם השעון שלך?</h2><p class="note">' + (wr.on ? 'מחפש… השעון צריך להיות קרוב לטלפון.' : l.length ? '' : 'לא נמצא שעון. מקרבים אותו, בודקים שהוא לא מחובר לטלפון אחר, ומחפשים שוב.') + '</p>' + (l.length ? '<div class="list">' + l.map(function (x) { return row2('wristpick', esc(x.a), esc(x.n) || 'שעון בלי שם', x.ok ? 'שעון Da Fit' : 'לא בטוח שזה שעון'); }).join('') + '</div>' : '') + (wr.on ? '' : '<button class="btn main" data-a="wristfind">לחפש שוב</button>') + '<button class="btn plain" data-a="wriststop">ביטול</button>'); }

  /* אחרי כל פעולה חוזרים למקום שממנו באו */
  function toolBack(from) { if (from === 'gate' && starting) return gate(); if (from === 'list') return A.tools(); close(); render(); }
  function toolForm(x, isNew, inks) {
    var stock = x.k === 'stock', w = stock && x.w && C.work(K, x.w), pick = function (list, v) { return '<div class="chips days" id="cut">' + list.map(function (y) { return '<button type="button" class="chip' + (y[0] === v ? ' sel' : '') + '" aria-pressed="' + (y[0] === v) + '" data-a="cut" data-v="' + y[0] + '">' + y[1] + '</button>'; }).join('') + '</div>'; }, f = function (i, t, v) { return '<label class="lb">' + t + '<input id="' + i + '" inputmode="numeric" maxlength="4" value="' + v + '"></label>'; };
    ask({
      title: isNew ? stock ? 'כמה יש לך?' : 'תזכורת חדשה' : 'שינוי', words: true, len: inks ? 90 : 30, calm: true, value: inks ? '' : x.name, head: inks ? 'אילו סוגי דיו יש לך' : stock ? 'שם' : 'מה צריך לעשות',
      note: inks ? 'כותבים את השמות עם פסיק ביניהם. כל דיו מקבל תזכורת משלו. אפשר גם להשאיר ריק.' : w ? 'סופרים רק נקיים, בלי זה שבאמצע. כל ' + (x.per > 1 ? 'יריעה' : esc(w.name)) + ' שמתחילים מורידה אחד.' : '',
      fields: stock ? (isNew ? f('n1', 'כמה יש עכשיו', '') : '') + (w && w.id !== 'mezuza' ? f('n3', 'כמה ' + esc(w.plural) + ' יוצאים מאחד', x.per) : '') + f('n2', 'להזכיר לקנות כשנשארו', x.low)
        : f('n2', 'כל כמה', x.every) + pick([['h', 'שעות'], ['w', 'שעות כתיבה'], ['d', 'ימים']], x.u) + (isNew ? '<button type="button" class="sw" role="switch" aria-checked="true" data-a="flip" id="fresh" style="margin-top:12px"><span><b>עשיתי את זה היום</b><small>אם לא, זה יקפוץ כבר בכתיבה הבאה</small></span><i></i></button>' : ''),
      save: function (v) {
        var n1 = $('n1') ? num($('n1').value.trim(), 0, 9999) : 0, n2 = num($('n2').value.trim(), stock ? 0 : 1, 999), n3 = $('n3') ? num($('n3').value.trim(), 1, 99) : x.per, u = !stock && $('cut').querySelector('.sel'), fresh = $('fresh') && $('fresh').getAttribute('aria-checked') === 'true', names;
        v = v.replace(/\s+/g, ' ').trim(); if (!v && !inks) return bad('כותבים שם'); if (n1 === null) return bad('כותבים כמה יש עכשיו'); if (n2 === null) return bad(stock ? 'כותבים ממתי להזכיר, למשל 3' : 'כותבים כל כמה, למשל 4'); if (n3 === null) return bad('כותבים כמה יוצאים מאחד');
        names = inks && v ? v.split(',').map(function (y) { return y.trim(); }).filter(Boolean).map(function (y) { return ('לפתוח דיו ' + y.replace(/^דיו\s+/, '')).slice(0, 30); }) : [v || x.name]; if ((K.tools || []).length + (isNew ? names.length : 0) > G2.MAX) return bad('אפשר עד ' + G2.MAX + ' פריטים');
        close(); saveConf(function (c) {
          names.forEach(function (name, i) {
            var y = isNew ? JSON.parse(JSON.stringify(x)) : G2.find(c, x.id), old; if (!y) return; if (isNew) y.id = G2.id() + i; y.name = name;
            if (stock) { y.low = n2; if (!isNew && y.per !== n3) { old = toolState(x).left; y.per = n3; G2.put(c, y); G2.count(c, S.entries, y.id, old); } else y.per = n3; } else { y.every = n2; y.u = u ? u.getAttribute('data-v') : x.u; }
            if (isNew) { G2.put(c, y); if (stock) G2.count(c, S.entries, y.id, n1); else G2.mark(c, y.id, fresh ? Date.now() : 0); }
          });
        }); toast('נשמר'); A.tools();
      }
    });
  }
  /* ---- הודעות מוכנות למוכר ולקונה. האפליקציה רק פותחת את ווטסאפ או את המייל, והוא שולח ---- */
  var out = null;
  function dayShort(k) { return C.date(k).getDate() + ' ב' + MONTHS[C.date(k).getMonth()]; }
  function reach(p) { return [p.tel && 'ווטסאפ', p.mail && 'מייל'].filter(Boolean).join(', ') || 'בלי טלפון ובלי מייל'; }
  function howFar(p) { var r = G2.ready4(p, K, S.entries); return r ? esc(r.w.plural) + ': ' + r.done + (p.total ? ' מתוך ' + p.total : '') : 'סוג הכתיבה נמחק'; }
  function peopleList() {
    var a = K.people || [];
    return '<p class="note">' + (a.length ? 'נוגעים בשם כדי לשנות.' : 'שומרים כאן את המוכר של הקלפים ואת הקונים, ושולחים להם הודעה מוכנה בווטסאפ או במייל.') + '</p>' + (a.length ? '<div class="list">' + a.map(function (p) { return row2('person', p.id, esc(p.name), (p.k === 'buyer' ? 'קונה · ' + howFar(p) : 'מוכר') + ' · ' + reach(p)); }).join('') + '</div>' : '') + (a.length < G2.PEOPLE ? '<div class="two"><button class="btn" data-a="personnew" data-v="buyer">קונה חדש</button><button class="btn" data-a="personnew" data-v="seller">מוכר חדש</button></div>' : '<p class="note">יש כאן כבר ' + G2.PEOPLE + ' שמות. כדי להוסיף, מוחקים אחד.</p>');
  }
  function compose() {
    var p = G2.person(K, out.id), buyer = out.k === 'buyer', x = !buyer && G2.find(K, out.x), r = buyer && p && G2.ready4(p, K, S.entries), end = r && G2.finish(p, K, S.entries, now());
    if (buyer ? !p : !x) return close(); if (buyer && !r) { personForm(p); return bad('סוג הכתיבה של הקונה הזה נמחק. בוחרים סוג אחר ושומרים'); }
    sheet('<h2>' + (buyer ? 'עדכון ל' : p ? 'הזמנה מ' : 'הזמנה') + (p ? esc(p.name) : '') + '</h2>' + (buyer ? '<div class="calc"><div><b>' + r.done + (p.total ? '<small> מתוך ' + p.total + '</small>' : '') + '</b><span>מוכן (' + esc(r.w.plural) + ')</span></div></div><button class="link" data-a="outn">המספר לא נכון? לתקן</button>' + (end ? '<button class="sw" role="switch" aria-checked="' + !!out.end + '" data-a="outend"><span><b>לכתוב גם מתי אסיים</b><small>בערך ב' + long(end) + '</small></span><i></i></button>' : '') : '') +
      '<label class="lb" for="msg">ההודעה. אפשר לשנות</label><textarea id="msg" rows="' + (out.end ? 9 : 6) + '" maxlength="900">' + esc(buyer ? G2.sayBuyer(p, K, S.entries, out.end && end ? long(end) : '') : G2.saySeller(p, x, out.n)) + '</textarea><p class="err" id="e" role="alert"></p>' +
      '<div class="two"><button class="btn main" data-a="send" data-v="wa">ווטסאפ</button><button class="btn main" data-a="send" data-v="mail">מייל</button></div><p class="note">ההודעה נפתחת מוכנה, ואתה לוחץ על שליחה.' + (p && p.tel && p.mail ? '' : !p || !p.tel && !p.mail ? ' את מי ששולחים לו בוחרים שם.' : ' ' + (p.tel ? 'במייל' : 'בווטסאפ') + ' בוחרים שם למי, כי ' + (p.tel ? 'הכתובת לא שמורה.' : 'המספר לא שמור.')) + '</p>' +
      '<button class="link" data-a="send" data-v="else">לשלוח בדרך אחרת</button>' + (p ? '<button class="link" data-a="person" data-v="' + p.id + '|out">לשנות פרטים</button>' : '') + '<button class="link" data-a="' + (buyer ? 'personnew" data-v="buyer">קונה נוסף' : p ? 'pick">מוכר אחר' : 'picknew">לשמור את המוכר לפעם הבאה') + '</button><button class="btn plain" data-a="close">סגירה</button>');
  }
  function personForm(p, isNew) {
    var buyer = p.k === 'buyer', r = buyer && G2.ready4(p, K, S.entries), f = function (i, t, v, m) { return '<label class="lb">' + t + '<input id="' + i + '" ' + m + ' value="' + esc(v) + '"></label>'; }, was = r ? r.done : 0, back = out;
    if (isNew && (K.people || []).length >= G2.PEOPLE) return toast('יש כבר ' + G2.PEOPLE + ' שמות. מוחקים אחד בהגדרות, כלי כתיבה');
    ask({
      title: isNew ? buyer ? 'קונה חדש' : 'מוכר חדש' : buyer ? 'פרטי הקונה' : 'פרטי המוכר', words: true, len: 30, calm: !isNew, value: p.name, head: 'שם',
      fields: f('tel', 'טלפון לווטסאפ', p.tel, 'type="tel" dir="ltr" maxlength="18" autocomplete="off"') + f('mail', 'מייל', p.mail, 'type="email" dir="ltr" maxlength="80" autocomplete="off"') + (buyer ? (K.works.length > 1 ? '<div class="lb">מה הוא קונה</div><div class="chips days" id="cut">' + K.works.map(function (w) { return '<button type="button" class="chip' + (w.id === p.w ? ' sel' : '') + '" aria-pressed="' + (w.id === p.w) + '" data-a="cut" data-v="' + esc(w.id) + '">' + esc(w.plural) + '</button>'; }).join('') + '</div>' : '') + '<div class="two">' + f('n1', 'כמה הזמין', p.total || '', 'inputmode="numeric" maxlength="4"') + f('n2', 'כמה כבר מוכן', was, 'inputmode="numeric" maxlength="4"') + '</div>' : ''),
      extra: isNew ? '' : '<button class="btn bad" data-a="persondel" data-v="' + p.id + '">למחוק</button>',
      save: function (v) {
        var t = $('tel').value.trim(), m = $('mail').value.trim(), y = JSON.parse(JSON.stringify(p)), all = 0, n = 0, w = $('cut') && $('cut').querySelector('.sel');
        v = v.replace(/\s+/g, ' ').trim(); if (!v) return bad('כותבים שם'); if (t && !G2.tel(t)) return bad('מספר הטלפון לא נראה נכון. למשל 050-1234567'); if (m && !/^[^\s@,;?&]+@[^\s@,;?&]+\.[^\s@,;?&]+$/.test(m)) return bad('כתובת המייל לא נראית נכונה');
        if (buyer) { all = $('n1').value.trim() ? num($('n1').value.trim(), 0, 9999) : 0; n = $('n2').value.trim() ? num($('n2').value.trim(), 0, 9999) : 0; if (all === null || n === null) return bad('כותבים מספרים בלבד'); if (all && n > all) return bad('מוכנים יותר ממה שהוא הזמין?'); w = w ? w.getAttribute('data-v') : C.work(K, p.w) ? p.w : K.cur; }
        y.name = v; y.tel = t; y.mail = m; if (isNew) y.id = G2.id(); close();
        saveConf(function (c) { if (buyer) { y.total = all; if (isNew || w !== p.w || n !== was) { y.w = w; G2.made(c, S.entries, y, n); } } G2.save(c, y); if (back && back.k === 'seller') { var x = G2.find(c, back.x); if (x) x.who = y.id; } });
        toast('נשמר'); if (back) { back.id = y.id; out = back; compose(); } else if (isNew && buyer) A.tellbuyer(y.id);
      }
    });
  }
  function settings() {
    var g = groups(), o = '<h1>הגדרות</h1>', q = find.trim();
    if (setIn && g[setIn]) return '<div class="row back"><button class="ib" data-a="setback" aria-label="חזרה לכל ההגדרות">' + icon('right') + '</button><h1 class="mid">' + GROUPS.filter(function (x) { return x[0] === setIn; })[0][1] + '</h1><span class="ib"></span></div>' + g[setIn];
    o += '<div class="find"><input id="find" type="search" autocomplete="off" placeholder="חיפוש בהגדרות" aria-label="חיפוש בהגדרות"></div>';
    if (q) { var r = search(g, q); return o + (r.length ? '<div class="list">' + r.map(function (x) { return row2('setin', x.g + '|' + x.i, x.t, x.n); }).join('') + '</div>' : '<p class="empty">לא נמצאה הגדרה כזאת. אפשר לנסות מילה אחרת.</p>'); }
    return o + '<div class="list grp">' + GROUPS.filter(function (x) { return g[x[0]]; }).map(function (x) { return '<button class="item" data-a="setin" data-v="' + x[0] + '"><span class="badge">' + icon(x[3]) + '</span><span class="g"><b>' + x[1] + '</b><small class="wrap">' + (S.site && SITE[x[0]] || x[2]) + '</small></span>' + icon('left') + '</button>'; }).join('') + '</div><p class="note">' + (S.site ? syncText() : 'גרסה ' + S.ver + (S.code ? '. ' + syncText() : '')) + '</p>';
  }
  var SITE = { write: 'מה כותבים, שעות וימים', devs: 'הקוד שלך, מסך כתיבה, ומי רואה', look: 'גודל הכתב ותצוגת לילה', safe: 'שמירה לקובץ ושחזור' };
  var GROUPS = [['brain', 'השעות הטובות שלי', 'מתי כדאי לכתוב, מה משפיע, שעון חכם ומזג אוויר', 'tip'], ['write', 'כתיבה', 'מה כותבים, שעות, ימים, מצב שקט וריכוז', 'today'], ['tools', 'כלי כתיבה', 'קלפים שנגמרים, דיו, ותזכורות לפני הכתיבה', 'ink'], ['money', 'כסף ויעדים', 'משכורת, יעד יומי ושבועי, סיום הספר', 'coin'], ['alerts', 'התראות', 'מתי לשאול, סיכומים וצלילים', 'bell'], ['devs', 'מכשירים', 'הטאבלט, מי רואה, שיחות והודעות', 'phone'], ['look', 'תצוגה וקיצורים', 'גודל הכתב, כפתורים ומסך הבית', 'eye'], ['safe', 'גיבוי ועדכון', 'שמירה לקובץ וגרסה חדשה', 'save']];
  /* כל כותרת בהגדרות היא תוצאה אפשרית. מחפשים גם בכותרת וגם בטקסט שמתחתיה */
  function parts2(h) { return h.split('<h2>').slice(1).map(function (x) { var i = x.indexOf('</h2>'); return { t: x.slice(0, i), b: x.slice(i + 5).replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ') }; }); }
  function search(g, q) {
    var top = [], more = []; GROUPS.forEach(function (x) { if (g[x[0]]) parts2(g[x[0]]).forEach(function (p, i) { var r = { g: x[0], i: i, t: p.t, n: x[1] }; if (p.t.indexOf(q) >= 0) top.push(r); else if ((x[1] + ' ' + p.b).indexOf(q) >= 0) more.push(r); }); }); return top.concat(more).slice(0, 12);
  }
  function groups() {
    var g = {}, v = S.viewer;
    g.write = '<h2>מה כותבים</h2><div class="list">' + K.works.map(function (w) { return '<button class="item" data-a="work" data-v="' + esc(w.id) + '"><span class="g"><b>' + esc(w.name) + '</b><small>' + lines(w.lines) + (pay() ? w.price ? ' · ' + money(w.price) + ' ליחידה' : ' · עוד בלי מחיר' : '') + '</small></span>' + icon('left') + '</button>'; }).join('') + '</div><button class="btn" data-a="work" data-v="">להוסיף סוג אחר</button>' + writing() + (v ? '' : cardSet() + '<h2>השם שלך</h2><button class="btn" data-a="writer">' + (K.writer ? esc(K.writer) + '. לשנות' : 'לכתוב את השם, והעידוד יפנה אליך בשם') + '</button>');
    if (mineOnly()) g.brain = brainSet();
    if (!v) g.tools = '<h2>כלי הכתיבה שלי</h2>' + toolList() + '<h2>קונים ומוכרים</h2>' + peopleList();
    g.money = '<h2>יעד יומי</h2><button class="btn" data-a="goal">' + (S.goal ? lines(S.goal) + ' ביום רגיל. לשנות' : 'לקבוע יעד יומי') + '</button>' + (v ? '' : '<h2>יעד לשבוע ולחצי שבוע</h2><button class="btn" data-a="goals">' + (K.goals && K.goals.week ? lines(K.goals.week) + ' בשבוע. לשנות' : 'לקבוע יעד') + '</button><h2>כמה רוצים להרוויח בחודש</h2><button class="btn" data-a="aim">' + (K.aim && K.aim.want ? money(K.aim.want) + '. לשנות' : 'לכתוב סכום') + '</button>') +
      '<h2>תאריך סיום לספר</h2><button class="btn" data-a="plan">' + (planOf() ? 'עד ' + long(K.plan.to) + '. לשנות' : 'לקבוע תאריך סיום') + '</button><h2>חודש המשכורת</h2><button class="btn" data-a="start0">מתחיל ב-' + K.start + ' בחודש. לשנות</button>' +
      (v ? '' : (S.site ? '' : '<h2>כסף תוך כדי כתיבה</h2><div class="list">' + sw('coin', 'להראות בהתראה כמה נכנס', 'כמה שווה הכתיבה, כמה כבר נכנס וכמה צפוי. מי שמסתכל בטלפון שלך יראה את הסכום') + '</div>') + '<h2>מה רואים במכשיר צפייה</h2><div class="list">' + sw('showPay', 'להראות משכורת במכשיר צפייה עם הקוד שלך', 'למכשירים אחרים בוחרים בנפרד, ברשימת המכשירים', K.showPay) + sw('showTime', 'להראות זמן כתיבה במכשיר צפייה עם הקוד שלך', 'כמה זמן נכתב, כמה נשאר, ומתי הוא כותב עכשיו', K.showTime) + '</div>');
    g.alerts = '<h2>התראות במכשיר הזה</h2><div class="list">' + sw('asker', 'לשאול אותי כמה כתבתי', 'מפעילים רק בטלפון שנמצא לידך בזמן הכתיבה') + (S.asker ? sw('brief', 'סיכום בבוקר', 'כמה הספקת ביום הקודם, מה עיכב, וטיפ אחד') + sw('recap', 'סיכום בסוף היום', 'כמה שורות כתבת היום, ומילה טובה') + sw('week', 'סיכום במוצאי שבת', 'כמה נכתב השבוע, כמה הרווחת, ומה התכנון') : '') + sw('shabbat', 'שקט בשבת וביום טוב', 'מ-40 דקות לפני השקיעה ועד 75 דקות אחרי השקיעה שבסוף היום. בחול המועד תמיד שקט') + '</div>';
    if (S.asker) {
      g.alerts += '<h2>באילו שעות לשאול</h2><div class="chips">' + S.times.map(function (t) { return '<button class="chip" data-a="deltime" data-v="' + t + '" aria-label="הסרת השעה ' + t + '">' + t + icon('x') + '</button>'; }).join('') + '<button class="chip add" data-a="addtime">להוסיף שעה</button></div>';
      if (S.next) { var x = new Date(S.next); g.alerts += '<p class="note">ההתראה הבאה: ' + (C.key(x) === now() ? 'היום' : name(C.key(x))) + ' ב-' + clock(S.next) + '</p>'; }
      if (S.brief || S.recap || S.week) g.alerts += '<h2>שעות הסיכומים</h2><div class="list">' + (S.brief ? row2('brieftime', '', 'סיכום הבוקר', S.briefTime) : '') + (S.recap ? row2('recaptime', '', 'סיכום היום', S.recapTime) : '') + (S.week ? row2('weektime', '', 'סיכום השבוע', 'מוצאי שבת, ' + S.weekTime) : '') + '</div>';
      g.alerts += '<h2>צליל לכל התראה</h2><div class="list">' + ALERTS.map(function (x) { return row2('alert', x[0], x[1], toneName((S.tones || {})[x[0]])); }).join('') + '</div><h2>בדיקת ההתראות</h2>' + (S.canNotify ? '<button class="btn" data-a="test">להקפיץ התראה עכשיו</button>' : '<button class="btn main" data-a="perm">לאשר התראות</button>') + (S.battery ? '' : '<p class="note" style="margin-top:14px">יש טלפונים שעוצרים אפליקציות כדי לחסוך סוללה, ואז ההתראה מאחרת.</p><button class="btn" data-a="battery">לא לעצור את האפליקציה הזו</button>');
    }
    g.devs = '<h2>המכשירים שרואים</h2>' + group() + (v && K.showTime ? '<h2>כשהסופר כותב</h2>' + watchRow() + hintRow() : '') + (v || S.site ? '' : relaySet()) + (S.member ? '' : '<h2>מסך כתיבה לטאבלט</h2><p class="note">ספירה לאחור לכל שורה, מטרונום, והודעות באותיות גדולות. מפעילים רק במכשיר שעומד מולך בזמן הכתיבה.</p><button class="btn" data-a="opendesk">להפוך את המכשיר הזה למסך כתיבה</button>') + (S.member || !S.canEye ? '' : '<h2>מצלמה מעל הקלף</h2><p class="note">טלפון נוסף שעומד מעל הקלף רואה מתי נגמרה שורה, ומעדכן את טאבלט הכתיבה בבלוטוס. מפעילים בטלפון שיהיה המצלמה.</p><button class="btn" data-a="openeye">להפוך את המכשיר הזה למצלמה</button>') + (S.site ? '' : '<h2>תפקיד המכשיר</h2><div class="list">' + sw('viewer', 'זה מכשיר לצפייה', 'מראה משפטי פרגון במקום כפתורי הכתיבה') + '</div>');
    g.look = fontSeg() + nightSeg() + (v ? '' : '<h2>המספרים שעל הכפתורים</h2><div class="nums">' + S.amounts.map(function (a, i) { return '<button data-a="amount" data-v="' + i + '" aria-label="שינוי הכפתור ' + a + '">' + a + '</button>'; }).join('') + '</div><p class="note">לוחצים על מספר כדי להחליף אותו.</p>') + (S.site ? '' : 
      '<h2>כפתור במסך הבית של הטלפון</h2><p class="note">' + (S.widget ? 'הכפתור נמצא במסך הבית.' : 'אייקון קטן: נגיעה מתחילה ומסיימת, ועוד נגיעה מיד אחרי ההתחלה פותחת את הטיימר.') + '</p>' + (S.widget ? '' : '<button class="btn main" data-a="pin">להוסיף את הכפתור</button>') + (v ? '' : shortcuts()));
    if (!S.member) g.safe = '<h2>גיבוי</h2><p class="note">' + (S.backedAt ? 'גיבוי אחרון: ' + name(C.key(new Date(S.backedAt))) + ', ' + clock(S.backedAt) + '.' : 'עוד לא נשמר גיבוי.') + ' כל השורות, הזמנים וההגדרות נשמרים בקובץ אחד. כדאי ' + (S.site ? '' : 'לשמור אותו ב-Drive או ') + ' לשלוח למייל, כדי שיישאר גם אם הטלפון יאבד.</p><button class="btn" data-a="backup">לשמור גיבוי לקובץ</button><button class="btn" data-a="restorepick">לשחזר מגיבוי</button>';
    if (S.site) { delete g.alerts; return g; }
    g.safe = (g.safe || '') + '<h2>עדכון האפליקציה</h2><div class="updbox">' + updBox() + '</div>'; g.devs = pushBox() + g.devs; return g;
  }
  var ALERTS = [['ask', 'כמה שורות כתבת?'], ['begin', 'הגיע הזמן לכתוב'], ['time', 'סוף הפסקה ושינוי שעה'], ['msg', 'הודעה ממכשיר אחר'], ['aim', 'הגעת ליעד'], ['brief', 'סיכום הבוקר'], ['recap', 'סיכום סוף היום'], ['week', 'סיכום השבוע']],
    TONES = [['', 'הצליל הרגיל של הטלפון'], ['bell', 'פעמון'], ['glass', 'זכוכית'], ['wood', 'עץ'], ['flute', 'חליל'], ['alarm', 'חד וחזק'], ['none', 'בלי צליל']];
  function toneName(t) { return (TONES.filter(function (x) { return x[0] === (t || ''); })[0] || TONES[0])[1]; }
  /* הקלטות של ווטסאפ נמצאות בתיקייה שלו, ובשביל לקרוא אותה צריך אישור אחד */
  function voiceSet(m) { return m !== 'msgs' && m !== 'all' ? '' : S.voice ? '<p>הקלטות מווטסאפ: מאושר. בטאבלט יופיע "לשמוע".</p>' : '<p><b>לשמוע הקלטות של ווטסאפ בטאבלט:</b> מאשרים פעם אחת. נפתחת התיקייה של ווטסאפ, לוחצים למטה על "שימוש בתיקייה הזו" ואז על "אישור".</p><button class="btn main" data-a="voicedir">לאשר הקלטות ותמונות</button>'; }
  function relaySet() {
    var m = S.relay || ''; if (S.light || !S.wdPaired && !S.btPaired && !m) return ''; var need = (m || S.music) && !S.canPhone;
    return '<h2>להראות בטאבלט מי מתקשר</h2><p class="note">כמו בשעון חכם: השם של מי שמתקשר וההודעות שהגיעו קופצים בטאבלט הכתיבה. זה עובר רק מקרוב, לא נשמר ולא עולה לאינטרנט.</p><div class="seg in" role="group" aria-label="מה להראות בטאבלט">' + [['', 'כלום'], ['calls', 'שיחות'], ['msgs', 'הודעות'], ['all', 'הכול']].map(function (x) { return '<button data-a="relay" data-v="' + x[0] + '" aria-pressed="' + (m === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div><div class="list">' + sw('music', 'נגן המוזיקה בטאבלט', 'הטאבלט מראה מה מתנגן כאן, ואפשר להחליף שיר ולעצור משם') + '</div>' + (need ? '<div class="warn"><b>חסר עוד אישור אחד.</b> במסך שנפתח מוצאים את "מי מתקשר והודעות, בטאבלט הכתיבה" ומפעילים.<button class="btn main" data-a="okphone">לאשר</button><p>אם כתוב שם "הגדרה מוגבלת": פותחים את פרטי האפליקציה, לוחצים על שלוש הנקודות למעלה, בוחרים "אפשר הגדרות מוגבלות", וחוזרים לכאן.</p><button class="btn" data-a="appinfo">לפרטי האפליקציה</button></div>' : m ? '<div class="' + (S.relayWhy === 'sleep' ? 'warn' : 'page') + '"><p>' + (S.relayWhy === 'sleep' ? 'הטלפון עוד לא התחיל להעביר התראות. מכבים את האישור, מדליקים אותו שוב, וחוזרים לכאן.' : S.asked ? 'הטאבלט מחובר, והכול פועל.' : 'הטאבלט לא שאל בדקה האחרונה. פותחים בו את מסך הכתיבה, ובודקים שגם בו מותקנת גרסה ' + S.ver + '.') + '</p>' + (S.relayWhy === 'sleep' ? '<button class="btn main" data-a="okphone">לפתוח את האישור</button>' : '') + (m !== 'msgs' ? S.canAnswer ? '<p>אפשר לענות ולנתק מהטאבלט. מדברים דרך הטלפון, או דרך רמקול בלוטוס שמחובר אליו.</p>' + (S.canShow ? '' : '<p><b>לענות גם לשיחות ווטסאפ:</b> צריך לאשר "הצגה מעל אפליקציות אחרות".</p><button class="btn main" data-a="okshow">לאשר שיחות ווטסאפ</button>') : '<p><b>לענות לשיחות מהטאבלט:</b> צריך לאשר פעם אחת.</p><button class="btn main" data-a="okanswer">לאשר לענות מהטאבלט</button>' : '') + voiceSet(m) + '<button class="btn" data-a="relaytest">לשלוח הודעת ניסיון לטאבלט</button></div>' : '');
  }
  /* ---- עדכון האפליקציה ---- */
  var upd = '', UPD = { allowpush: 'הגיע עדכון. מאשרים לאפליקציה להתקין עדכונים, והוא ימשיך לבד.', saved: 'העדכון נשמר בהורדות. פותחים שם את הקובץ "מעקב-שורות-גרסה" ומתקינים.', old: 'במכשיר הזה מעדכנים את הגרסה הקלה רק מהקישור.', flavor: 'בטלפון השני מותקנת הגרסה הקלה. מחברים אותו לרגע לאינטרנט, ולוחצים שם שוב על "לדחוף עדכון".', same: 'זו הגרסה החדשה ביותר.', offline: 'אין כרגע חיבור לאינטרנט.', none: 'עוד לא פורסם עדכון באינטרנט.', near: 'הטלפון השני לא קרוב, או שהאפליקציה שלו סגורה.', bad: 'הקובץ לא עבר את הבדיקה, ולכן לא הותקן.', allow: 'מאשרים לאפליקציה להתקין עדכונים, חוזרים לכאן ולוחצים שוב.', ready: 'הקובץ מוכן. מאשרים את ההתקנה בחלון שנפתח.', fail: 'העדכון לא הצליח. אפשר לנסות שוב.', page: 'מורידים את הגרסה הקלה מהדף שנפתח, ומתקינים מעל הקיימת.' };
  function updDraw() { var a = document.querySelectorAll('.updbox'); [].forEach.call(a, function (b) { b.innerHTML = updBox(); }); return a.length; }
  function updBox() {
    var near = S.hostApp > S.ver, net = S.upd && S.upd.code > S.ver;
    return '<p class="note">' + (upd || 'מותקנת כאן גרסה ' + S.ver + '.' + (near ? ' במכשיר השני יש גרסה ' + S.hostApp + '.' : net ? ' יש גרסה חדשה, ' + S.upd.code + '.' : '')) + '</p>' + (net ? '<button class="btn main" data-a="update" data-v="net">לעדכן מהאינטרנט</button>' : '') + (near ? '<button class="btn main" data-a="update" data-v="near">לעדכן מהמכשיר השני, בלי אינטרנט</button>' : '') + (net ? '' : '<button class="btn" data-a="update" data-v="check">לבדוק אם יש עדכון</button>') + (S.light ? '' : '<button class="btn" data-a="updpick">לעדכן מקובץ שכבר בטלפון</button>');
  }
  /* ---- לדחוף את הגרסה שכאן למכשיר מחובר, בלי אינטרנט ---- */
  var PUSH = { busy: 'כותבים שם עכשיו. יותקן כשהכתיבה תסתיים', allow: 'מחכה לאישור במכשיר השני: להתקין עדכונים. רק בפעם הראשונה', ready: 'הגיע למכשיר השני, ומותקן. אם קופצת שם שאלה, מאשרים', saved: 'הגיע למכשיר השני. פותחים שם את ההורדות ומתקינים', old: 'את המכשיר הזה אפשר לעדכן רק מהקישור', bad: 'הקובץ לא עבר את הבדיקה', near: 'החיבור נפל. מנסה שוב לבד', fail: 'לא הצליח. אפשר לבטל ולדחוף שוב', flavor: 'שם מותקנת הגרסה המלאה וכאן הקלה. מתחברים לרגע לאינטרנט ודוחפים שוב' };
  function pushSay(m) { return m.wait ? /^\d+$/.test(m.st) ? 'עובר עכשיו, ' + m.st + '%' : m.st && !(m.far && m.st === 'near') ? PUSH[m.st] || '' : m.far ? 'יעבור לבד כשהמכשיר יהיה קרוב והאפליקציה בו פתוחה' : 'מתחיל תוך כמה שניות' : m.ver >= S.ver ? 'מעודכן, גרסה ' + m.ver : 'מותקנת שם גרסה ' + m.ver + ', וכאן ' + S.ver; }
  function pushBox() {
    var a = S.mates || [], p = S.conf && S.conf.push, far = K.members.length || S.code; if (S.member || S.viewer || S.desk || !a.length && !S.btPaired && !S.wdPaired && !far) return '';
    return '<h2>ניהול המכשירים</h2><p class="note">הטלפון הזה מנהל את הטאבלט ואת שאר המכשירים. מכשיר קרוב מקבל את העדכון ישר מכאן, גם בלי אינטרנט. מכשיר רחוק מוריד אותו מהאינטרנט, אחרי שהגרסה פורסמה.</p><div class="list">' + sw('autopush', 'לעדכן את כולם לבד', 'כשהטלפון הזה מתעדכן, כל המכשירים מתעדכנים אחריו. באמצע כתיבה זה מחכה לסוף') + '</div><button class="btn main" data-a="pushall">לעדכן עכשיו את כל המכשירים</button>' + (p && p.v >= S.ver ? '<p class="note">ההוראה לעבור לגרסה ' + p.v + ' נשלחה ב-' + clock(p.t) + ', ' + name(C.key(new Date(p.t))) + '.</p>' : '') + (K.writer ? '' : '<button class="btn" data-a="writer">לכתוב את השם שלך, כדי שיופיע אצל כולם</button>') + (a.length ? a.map(function (m) { return '<section class="page"><b class="t">' + esc(m.n || 'מכשיר מחובר') + '</b><p role="status">' + pushSay(m) + '</p>' + (m.wait ? '<button class="btn" data-a="unpush" data-v="' + esc(m.id) + '">לבטל</button>' : m.ver < S.ver ? '<button class="btn main" data-a="push" data-v="' + esc(m.id) + '">לדחוף עדכון</button>' : '') + '</section>'; }).join('') : '<p class="note">מכשיר שמחובר מקרוב יופיע כאן אחרי שמותקנת בו גרסה 21 ומעלה, והוא דיבר פעם אחת עם הטלפון הזה.</p>');
  }
  function welcome() {
    if (S.site) return '<div class="welcome"><h1>כמה שורות כתבת היום?</h1><p style="margin-top:8px">כאן רושמים את השורות, מודדים את זמן הכתיבה, ורואים כמה נשאר לסיום הספר וכמה הרווחת. בלי להתקין כלום.</p><button class="btn main" data-a="start" data-v="1">להתחיל</button><button class="btn" data-a="join">כבר יש לי קוד</button><button class="btn plain" data-a="restorepick">לשחזר מגיבוי</button><p class="note">מה שתרשום הוא שלך בלבד. עותק נשמר בענן תחת קוד אישי שרק אתה מקבל.</p></div>';
    if (S.web) return '<div class="welcome"><h1>מתי הסופר כותב?</h1><p style="margin-top:8px">כאן רואים את זה בלי להתקין כלום. פותחים את הקישור שהסופר שלח, או מקלידים את הקוד.</p><button class="btn main" data-a="join">להקליד קוד</button></div>';
    return '<div class="welcome"><h1>כמה שורות כתבת היום?</h1><p style="margin-top:8px">האפליקציה שואלת אותך כמה פעמים ביום, אתה לוחץ על מספר, והסך היומי מצטבר לבד.</p><h2>מה המכשיר הזה?</h2>' +
      '<button class="pick" data-a="start" data-v="1"><b>הטלפון שלידי בזמן הכתיבה</b><span>כאן יקפצו ההתראות עם הכפתורים</span></button>' +
      '<button class="pick" data-a="start" data-v="0"><b>מכשיר לצפייה</b><span>בלי התראות. מחברים אותו עם הקוד מהטלפון הראשון</span></button>' +
      '<button class="pick" data-a="opendesk"><b>טאבלט שעומד מול הסופר</b><span>מסך כתיבה גדול: ספירה לכל שורה, מטרונום והודעות</span></button>' + (S.canEye ? '<button class="pick" data-a="openeye"><b>מצלמה מעל הקלף</b><span>טלפון שרואה מתי נגמרה שורה, ומעדכן את הטאבלט</span></button>' : '') + '<button class="btn plain" data-a="restorepick">טלפון חדש? לשחזר מגיבוי</button></div>';
  }
  function put(id, h) { if (drawn[id] !== h) { drawn[id] = h; $(id).innerHTML = h; } }
  /* מחליף רק את הכרטיסים שהשתנו, כדי שהגלילה והלחיצות לא ייתקעו באמצע */
  function patch(id, h) {
    if (drawn[id] === h) return; drawn[id] = h; var box = $(id), d = document.createElement('div'), old = drawn[id + '/'] || [], kids, src, a = 0, z = 0, i, end; d.innerHTML = h; kids = [].slice.call(d.children); src = kids.map(function (k) { return k.outerHTML; });
    if (box.children.length !== old.length) { box.innerHTML = ''; old = []; }
    while (a < old.length && a < src.length && old[a] === src[a]) a++;
    while (z < old.length - a && z < src.length - a && old[old.length - 1 - z] === src[src.length - 1 - z]) z++;
    if (old.length === src.length) { for (i = a; i < src.length - z; i++) if (old[i] !== src[i]) box.replaceChild(kids[i], box.children[i]); }
    else { for (i = old.length - z - 1; i >= a; i--) box.removeChild(box.children[i]); end = box.children[a] || null; for (i = a; i < src.length - z; i++) box.insertBefore(kids[i], end); }
    drawn[id + '/'] = src;
  }
  /* תצוגת לילה: '' תמיד בהירה, 'eve' מ-20:00 עד 6:00, 'on' תמיד כהה. נשמר במכשיר הזה בלבד */
  var dark = null;
  function dusk() {
    var m = keep('night'), h = new Date().getHours(), on = m === 'on' || m === 'eve' && (h >= 20 || h < 6); if (on === dark) return; dark = on;
    document.documentElement.setAttribute('data-night', on ? '1' : '0'); if (N.night) N.night(on);
  }
  function render() {
    document.documentElement.style.setProperty('--z', (S.font || 100) / 100); dusk(); document.body.className = 'in-' + tab;
    var y = window.pageYOffset, home = S.ready && tab === 'today';
    $('nav').style.display = S.ready && !S.member ? '' : 'none'; if (S.member) { tab = 'today'; home = S.ready; }
    put('head', home ? head() : ''); $('scene').style.display = home && (!S.member || S.p.book || S.p.month) ? '' : 'none';
    if (S.ready) { var w = cur(), p = C.position(S.entries, w); put('scene', window.Scene.html(S.viewer)); var f = w.id + p.line + '/' + w.lines; if (drawn.col !== f || !$('col').firstChild) { drawn.col = f; $('col').innerHTML = window.Scene.fill(p.line, w.lines); } }
    patch('view', !S.ready ? welcome() : home ? S.member ? memberView() : today() : tab === 'compare' ? compare() : tab === 'month' ? month() : settings());
    put('nav', [['today', 'היום'], ['compare', 'התקדמות'], ['month', 'החודש'], ['settings', 'הגדרות']].map(function (t) { return '<button data-a="tab" data-v="' + t[0] + '"' + (tab === t[0] ? ' aria-current="page"' : '') + '>' + icon(t[0]) + t[1] + '</button>'; }).join(''));
    if (window.pageYOffset !== y) window.scrollTo(0, y); flow(); think(); TK.fit($('view')); if (window.Bot) window.Bot.allow(!!S.ready && !(S.web && S.web !== 'ok') && (!S.member || !!S.me && !!(S.p.now || S.p.today || S.p.month || S.p.book || S.p.pay)));
  }
  function refresh() { load(); render(); if (shown) day(shown); }

  /* ---- חלונות ---- */
  function sheet(html) { $('toast').className = ''; window.Sheet.put($('sheet'), html); }
  function close() { $('sheet').hidden = true; $('sheet').innerHTML = ''; shown = null; onSave = null; }
  function day(k) {
    shown = k;
    sheet('<h2>' + name(k) + '</h2><p class="note">' + hebrew(k) + ' · ' + lines(C.totals(S.entries)[k] || 0) + '</p>' + (entriesOf(k) || '<p class="empty">אין רישומים ביום הזה.</p>') + '<button class="btn main" data-a="other" data-v="' + k + '">להוסיף שורות ליום הזה</button><button class="btn" data-a="close">סגירה</button>');
  }
  function ask(o) {
    shown = null;
    sheet('<h2>' + o.title + '</h2>' + (o.note ? '<p class="note">' + o.note + '</p>' : '') + '<form novalidate>' + (o.date ? picker('d', { sel: o.date, max: now() }) : '') + (o.top || '') + (o.head ? '<label class="lb" for="f">' + o.head + '</label>' : '') +
      '<input id="f" type="' + (o.type || 'text') + '"' + (o.type ? '' : o.code ? ' autocapitalize="characters" autocomplete="off" dir="ltr"' : o.words ? ' maxlength="' + (o.len || 60) + '"' : ' inputmode="numeric" pattern="[0-9]*" maxlength="' + (o.max || 4) + '" autocomplete="off"') + ' value="' + esc(o.value || '') + '" aria-label="' + o.title + '">' + (o.fields || '') + '<div id="live"></div><p class="err" id="e" role="alert"></p><button class="btn main" type="submit" id="ok">' + (o.ok || 'שמירה') + '</button></form>' + (o.extra || '') + '<button class="btn" data-a="close">ביטול</button>');
    onSave = o.save; if (o.calm || o.date) return; $('f').focus(); if ($('f').select && !o.type) $('f').select();
  }
  function num(v, min, max) { return /^\d{1,6}$/.test(v) && +v >= min && +v <= (max || 2000) ? +v : null; }
  function bad(t) { $('e').textContent = t; return false; }
  function toast(t, undo) {
    clearTimeout(timer); $('toast').innerHTML = '<span></span>' + (undo ? '<button>ביטול</button>' : '');
    $('toast').firstChild.textContent = t; $('toast').className = 'show';
    if (undo) $('toast').lastChild.onclick = function () { undo(); $('toast').className = ''; refresh(); };
    timer = setTimeout(function () { $('toast').className = ''; }, undo ? 6000 : 3500);
  }
  function add(k, n, text) {
    var had = {}; S.entries.forEach(function (e) { had[e.id] = 1; });
    N.add(k, n, K.cur); refresh();
    var e = S.entries.filter(function (x) { return !had[x.id]; })[0];
    toast(text || 'נרשם: ' + lines(n), e && function () { N.remove(e.id, true); });
  }
  function set(o) { N.set(JSON.stringify(o)); refresh(); }
  function tillBtns() {
    var r = live(), w = r && C.work(K, r.work) || cur(), n = C.upLine(S.entries, w, w.lines), v = C.speed(S.entries, S.time, w, now()); if (r && r.aim && r.aim.line === w.lines) n = 0;
    return (n ? '<button type="button" class="btn" data-a="till">עד סוף ה' + esc(w.name) + '<small class="sub">' + lines(n) + (v ? ', ' + about(n * v) : '') + '</small></button>' : '') + '<button type="button" class="btn" data-a="tillask">עד שורה מסוימת</button>';
  }
  function switches() { return '<div class="list" style="margin-top:14px">' + sw('quiet', 'מצב שקט', '') + sw('focus', 'מצב ריכוז', '') + '</div>'; }
  function devForm(m, isNew) {
    ask({
      title: isNew ? 'מכשיר חדש' : esc(m.name), words: true, calm: !!m.name, value: m.name, head: 'איך לקרוא לו', ok: isNew ? 'להמשיך לחיבור' : 'שמירה',
      fields: '<div class="lb">מה הוא רואה</div><div class="list perms">' + PERM.map(function (x) { return toggle(x[0], x[1], x[2], m.p[x[0]]); }).join('') + '</div>',
      extra: isNew ? '' : '<button class="btn" data-a="hand" data-v="' + m.c + '">לשלוח שוב את הקישור, או לחבר מקרוב</button><button class="btn bad" data-a="deldev" data-v="' + m.c + '">להסיר את המכשיר</button>',
      save: function (v) {
        if (!v) return bad('כותבים שם, למשל: הבית'); var q = {}, all = document.querySelectorAll('.perms .sw'), i;
        for (i = 0; i < all.length; i++) if (all[i].getAttribute('aria-checked') === 'true') q[all[i].getAttribute('data-p')] = true;
        if (q.end) q.now = true;
        close(); saveConf(function (c) { if (isNew) c.members.push({ c: m.c, name: v, p: q }); else c.members.forEach(function (x) { if (x.c === m.c) { x.name = v; x.p = q; } }); });
        if (!isNew) return toast('נשמר. המכשיר יתעדכן כשיתחבר'); if (!S.code) { busy = 'member'; N.createGroup(); } A.hand(m.c);
      }
    });
  }
  function newCode() { var a = new Uint8Array(12), o = '', i; crypto.getRandomValues(a); for (i = 0; i < 12; i++) o += 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[a[i] % 32]; return o; }
  /* חיבור מקרוב, בלי קוד: בלוטוס או וויפי דיירקט */
  var WAY = { bt: 'בלוטוס', wd: 'וויפי דיירקט' };
  function ways(act, c) { return S.web || S.site ? '' : (S.wd ? '<button type="button" class="btn" data-a="' + act + '" data-v="wd|' + c + '">לחבר בוויפי דיירקט, בלי קוד</button>' : '') + '<button type="button" class="btn" data-a="' + act + '" data-v="bt|' + c + '">לחבר בבלוטוס, בלי קוד</button>'; }
  function nearErr(d, way) {
    return d === 'perm' ? (way === 'wd' ? 'צריך לאשר את ההרשאה כדי למצוא מכשירים קרובים. בחלק מהמכשירים היא נקראת "מיקום", והאפליקציה לא בודקת איפה אתה.' : 'בלי אישור לבלוטוס אי אפשר לחבר ככה. אפשר עם הקוד.') : d === 'none' ? 'אין ' + WAY[way] + ' במכשיר הזה. אפשר לחבר בדרך אחרת.' : d === 'wifi' ? 'הוויפי כבוי. מדליקים אותו וחוזרים לכאן. לא צריך להתחבר לשום רשת.' : d === 'place' ? 'במכשיר הזה צריך להדליק גם את המיקום, רק לזמן החיפוש.' : d === 'busy' ? 'הוויפי של המכשיר תפוס כרגע. מכבים ומדליקים אותו, ומנסים שוב.' : 'צריך להדליק בלוטוס ולאשר';
  }
  function fixBtn(d) { return d === 'wifi' ? '<button class="btn main" data-a="wifion">להגדרות הוויפי</button>' : d === 'place' ? '<button class="btn main" data-a="placeon">להגדרות המיקום</button>' : ''; }
  function nearList() {
    var w = WAY[near.way];
    sheet('<h2>חיבור ב' + w + '</h2><p class="note">בטלפון של הסופר: הגדרות, מכשירים, להוסיף מכשיר או לבחור מכשיר קיים, ואז "לחבר ב' + w + '". אחר כך בוחרים כאן את הטלפון שלו.</p>' + (near.list.length ? '<div class="list">' + near.list.map(function (d) { return '<button class="item" data-a="nearjoin" data-v="' + esc(d.a) + '"' + (near.busy ? ' disabled' : '') + '>' + icon('phone') + '<span class="g pad"><b>' + (near.busy === d.a ? 'מתחבר…' : esc(d.n)) + '</b></span>' + icon('left') + '</button>'; }).join('') + '</div>' : '') +
      '<p class="note">' + (near.busy ? near.way === 'wd' ? 'בטלפון של הסופר קופצת בקשת חיבור, ומאשרים אותה שם. זה יכול לקחת דקה.' : 'אם מופיעה בקשת זיווג, מאשרים אותה בשני הטלפונים.' : near.on ? 'מחפש מכשירים קרובים…' : near.list.length || near.err ? '' : 'לא נמצא מכשיר קרוב.') + '</p><p class="err" id="e" role="alert">' + (near.err || '') + '</p>' + fixBtn(near.why) + (near.on || near.busy ? '' : '<button class="btn main" data-a="nearfind" data-v="' + near.way + '|">לחפש שוב</button>') + '<button class="btn" data-a="nearclose">סגירה</button>');
  }
  /* התכנון נשמר גם ליד תאריך הסיום, כדי שמי שרואה רק את הספר יקבל אותו חשבון */
  /* רק מה שהשתנה, כדי לא להחזיר אחורה משהו שהגיע בינתיים ממכשיר אחר */
  function saveConf(f) { var c = JSON.parse(JSON.stringify(K)), o = {}, k; f(c); if (c.plan && c.sched.days) c.plan.days = c.sched.days; for (k in c) if (JSON.stringify(c[k]) !== JSON.stringify(K[k])) o[k] = c[k]; set({ conf: o }); }

  /* באיזו שורה אני: מחשב לבד כמה נכתב מהפעם הקודמת וכמה נשאר */
  function where() {
    var w = cur(), p = C.position(S.entries, w), fresh = !C.count(S.entries, w.id) && !w.off, more = 0;
    ask({
      title: 'באיזו שורה אתה עכשיו?', max: 3, ok: 'לרשום', note: 'השורה האחרונה שסיימת ב' + esc(w.name) + ', מ-1 עד ' + w.lines + '.', top: K.works.length > 1 ? works().replace(/data-a="cur"/g, 'data-a="curwhere"') : '',
      extra: '<button class="btn" data-a="fix">' + (fresh ? 'התחלתי לפני כן, רק לסמן את המקום' : 'רק לתקן את המקום, בלי להוסיף שורות') + '</button>' + (TK.fits(w) ? '<button class="btn" data-a="tikkun">לבחור לפי המילים בתיקון</button>' : '') + '<button class="btn" data-a="pages">לעבור הלאה ולהשלים אחר כך</button>',
      save: function (v) {
        var n = num(v, 1, w.lines); if (!n) return bad('ב' + w.name + ' יש ' + w.lines + ' שורות. צריך מספר בין 1 ל-' + w.lines);
        var d = C.advance(S.entries, w, n, more); if (!d) return bad('זה המקום שכבר רשום. אם נכתבו מאז עוד ' + w.plural + ', מוסיפים אותם למעלה');
        if (d > 2000) return bad('זה יותר מדי שורות לרישום אחד');
        close(); add(now(), d, 'נרשמו ' + lines(d) + (n < w.lines ? '. נשארו ' + (w.lines - n) : '. הגעת לסוף ה' + w.name));
      }
    });
    function live() {
      var n = num($('f').value.trim(), 1, w.lines); $('e').textContent = '';
      if (!n) { $('live').innerHTML = '<p class="note">' + (fresh ? 'עוד לא נרשם מקום.' : 'המקום הרשום: ' + (p.line ? 'שורה ' + p.line : 'תחילת ' + esc(w.name))) + '</p>'; $('ok').textContent = 'לרשום'; return; }
      var d = C.advance(S.entries, w, n, more), ends = Math.floor((p.line + d) / w.lines);
      $('live').innerHTML = '<div class="calc"><div><b>' + d + '</b><span>נכתבו מאז</span></div><div><b>' + (w.lines - n) + '</b><span>נשארו לכתוב</span></div></div><p class="note">' + (p.line ? 'משורה ' + p.line : 'מתחילת ה' + esc(w.name)) + ' ועד שורה ' + n + (ends ? '. בדרך הסתיימו: ' + units(w, ends) : '') + '.</p>' +
        '<div class="steps"><span>נכתבו עוד ' + esc(w.plural) + ' באמצע?</span><button type="button" data-m="-1" aria-label="פחות">−</button><b>' + more + '</b><button type="button" data-m="1" aria-label="יותר">+</button></div>';
      $('ok').textContent = d ? 'לרשום ' + lines(d) : 'לרשום';
    }
    $('f').oninput = live; $('live').onclick = function (e) { var m = e.target.getAttribute('data-m'); if (m) { more = Math.max(0, Math.min(20, more + +m)); live(); } }; live();
  }

  var TK = window.Tik, tops = {};
  var A = {
    turn: function (v) {
      var go = turning, w = turnWork(), was = C.position(S.entries, w).line, z = JSON.parse(JSON.stringify({ off: w.off, aside: w.aside || [], moves: w.moves || [], tik: w.tik || null })), ok; turning = null; close();
      if (v !== 'stay' && live() && live().aim) N.aim(0, 0); saveConf(function (c) { ok = G2.choose(c, S.entries, w.id, v, Date.now()); }); if (go) before(go, 0, true);
      if (ok) toast(G2.chose(w, v, was), function () { saveConf(function (c) { var x = C.work(c, w.id); x.off = z.off; x.aside = z.aside; x.moves = z.moves; x.tik = z.tik; }); });
    },
    pages: function () { var w = turnWork(), x = G2.pages(S.entries, w, C.speed(S.entries, S.time, w, now()) * 6e4), off = !!(K.turn && K.turn.off); turning = null; close(); sheet('<h2>' + esc(w.plural) + ' להשלמה</h2><p class="note">' + esc(x.p) + '</p>' + turnRows(x.b) + '<div class="list"><button type="button" class="sw" role="switch" aria-checked="' + !off + '" data-a="turnoff"><span><b>להציע לי לעבור</b><small>לפני כתיבה, כשלא נשארו מספיק שורות</small></span><i></i></button></div><button class="btn plain" data-a="close">סגירה</button>'); },
    turnoff: function () { saveConf(function (c) { c.turn = c.turn || {}; c.turn.off = !c.turn.off; }); A.pages(); },
    askset: function (v) { var a = v.split('|'), x = Q.find(Q.mind(BR.B), a[0]), k = now(); if (!x) return; N.reply(k, a[0], x.s ? lastEnd() || Date.now() : Date.now(), +a[1]); close(); brVer++; (BR.B[k] = BR.B[k] || {}).q = Object.assign({}, BR.B[k].q); BR.B[k].q[a[0]] = [Date.now(), +a[1]]; render(); toast('תודה, נכנס לחישוב', function () { N.reply(k, a[0], 0, -1); delete BR.B[k].q[a[0]]; brVer++; }); },
    askedit: function (i) { var x = Q.find(Q.mind(BR.B), i); sheet('<h2>' + esc(x.q) + '</h2>' + chipsOf(x) + '<button class="btn plain" data-a="close">סגירה</button>'); },
    askpass: function (i) { mindSave(function (m) { var k = now(), p = {}; p[k] = (m.pass && m.pass[k] || []).concat(i); m.pass = p; }); render(); },
    askmute: function (i) { mindSave(function (m) { (m.mute = m.mute || {})[i] = 1; }); render(); toast('לא אשאל על זה יותר', function () { A.askback(i); }); },
    askback: function (i) { mindSave(function (m) { if (m.mute) delete m.mute[i]; }); render(); },
    asktold: function (i) { mindSave(function (m) { (m.told = m.told || {})[i] = 1; }); render(); },
    askonoff: function () { mindSave(function (m) { m.off = !m.off; }); render(); },
    askodd: function (v) { var a = v.split('|'); mindSave(function (m) { m.seen = a[0]; if (a[1]) { (m.want = m.want || {})[a[1]] = 1; } }); render(); toast(a[1] ? 'מעכשיו אני בודק את זה' : 'בסדר, ממשיך לעקוב'); },
    asktry: function (v) { var a = v.split('|'), k = now(), i; for (i = 0; i < 9; i++) { k = C.shift(k, 1); if (Z.type(k, K)) break; } mindSave(function (m) { (m.tried = m.tried || {})[a[0]] = 1; if (a[1] !== '') m.exp = { id: a[0], to: +a[1], day: k }; }); render(); toast(a[1] === '' ? 'בסדר' : 'אזכיר לך ' + (k === C.shift(now(), 1) ? 'מחר' : 'ב' + name(k))); },
    askown: function (day) { ask({ title: 'מה כדאי לבדוק?', note: 'כותבים במילה או שתיים, למשל: מזגן, אורחים בבית, כתיבה בעמידה. מעכשיו אשאל אם זה היה באותו יום, ואבדוק אם זה משפיע.', words: true, len: 30, head: 'מה זה', save: function (v) { v = v.replace(/\s+/g, ' ').trim(); if (v.length < 2) return bad('צריך לכתוב מה לבדוק'); var M = Q.mind(BR.B); if (M.own.length >= 8) return bad('אפשר להוסיף עד שמונה דברים. מוחקים אחד ומנסים שוב'); if (Q.every(M).some(function (x) { return x.n === v; })) return bad('את זה אני כבר בודק'); mindSave(function (m) { (m.own = m.own || []).push({ id: 'o' + Date.now(), n: v }); if (day) m.seen = day; }); close(); render(); toast('מעכשיו אני בודק את זה'); } }); },
    askowned: function (i) { var x = Q.find(Q.mind(BR.B), i); sheet('<h2>' + esc(x.n) + '</h2><p>אם מוחקים, אפסיק לשאול על זה ולהכניס את זה לחישוב.</p><button class="btn main" data-a="askdel" data-v="' + esc(i) + '">למחוק</button><button class="btn" data-a="close">להשאיר</button>'); },
    askdel: function (i) { mindSave(function (m) { m.own = (m.own || []).filter(function (x) { return x.id !== i; }); }); close(); brVer++; render(); },
    wristfind: function () { wr = { list: [], on: true }; wristList(); N.wristFind(); },
    wriststop: function () { wr = null; N.wristStop(); close(); },
    wristpick: function (a) { var x = wr && wr.list.filter(function (y) { return y.a === a; })[0]; if (!x) return; wr = null; close(); wrSay = 'קורא מהשעון… זה לוקח עד דקה.'; N.wristPick(x.a, x.n); refresh(); },
    wristsync: function () { wrSay = 'קורא מהשעון… זה לוקח עד דקה.'; render(); N.wristSync(); },
    wristoff: function () { sheet('<h2>לנתק את השעון?</h2><p>מה שכבר נאסף יישאר, ופשוט לא יגיע מידע חדש.</p><button class="btn main" data-a="wristgone">לנתק</button><button class="btn" data-a="close">ביטול</button>'); },
    wristgone: function () { wrSay = ''; N.wristPick('', ''); close(); refresh(); },
    city: function () { var w = S.place || ''; sheet('<h2>באיזו עיר אתה כותב?</h2><div class="chips days">' + CITY.map(function (c) { return '<button class="chip' + (w === c.join('|') ? ' sel' : '') + '" data-a="cityset" data-v="' + c.join('|') + '">' + c[1] + '</button>'; }).join('') + '</div>' + (w ? '<button class="btn" data-a="cityset" data-v="">בלי מזג אוויר</button>' : '') + '<button class="btn plain" data-a="close">סגירה</button>'); },
    cityset: function (v) { close(); N.place(v); refresh(); },
    dampin: function () {
      var D = window.Damp, sure = '', f = function (i, t) { return '<label class="lb">' + t + '<input id="' + i + '" inputmode="numeric" maxlength="2"></label>'; }, g = function (i) { var v = $(i).value.replace(/\D/g, ''); return v ? +v : null; };
      ask({ title: 'כמה לחות מראה המד?', note: 'באחוזים. מינימום ומקסימום רק אם המד זוכר אותם, ורק של היום.', max: 2, fields: f('dlo', 'המינימום, לא חובה') + f('dhi', 'המקסימום, לא חובה'), save: function (v) {
        v = String(v).replace(/\D/g, ''); var t = Date.now(), x = { now: v ? +v : null, lo: g('dlo'), hi: g('dhi') }, e; var key = JSON.stringify(x); x.sure = sure === key; e = D.wrong(x, K, t); if (e === '?') { sure = key; return bad('זה רחוק ממה שנרשם לפני פחות משעתיים. אם זה נכון, לוחצים שוב על שמירה'); } if (e) return bad(e); close(); saveConf(function (c) { D.add(c, x, t); }); toast('נרשם'); } });
    },
    braintip: function () { saveConf(function (c) { var o = !(c.brain && c.brain.off); c.brain = { rest: o || !BR.rest ? 0 : BR.rest.at, drop: BR.rest ? BR.rest.drop : 0 }; if (o) c.brain.off = true; if (K.brain && K.brain.hum) c.brain.hum = K.brain.hum; }); },
    brainwant: function () { var g = C.base(S.entries, K, S.goal, now()).n, q = K.sched.days || {}; return { week: g, fri: q.fri === undefined || q.fri === null ? g : q.fri, motz: q.motz || 0 }; },
    brainfb: function (v) { v = v.split('|'); mindSave(function (m) { m.fb = m.fb || {}; m.fb[v[0]] = { v: v[1], d: now() }; }); render(); toast('תודה, נרשם'); },
    brainset: function () { var b = Z.blocks(BR, A.brainwant()); if (!b.length) return toast('עוד אין מספיק שעות כדי להציע'); sheet('<h2>להזכיר לכתוב בשעות האלה?</h2><div class="list">' + b.map(function (x) { return '<div class="item"><span class="g"><b>' + range(x) + '</b><small>' + dayNames(x.d) + '</small></span></div>'; }).join('') + '</div><p class="note">הן יחליפו את שעות הכתיבה שמוגדרות עכשיו. תמיד אפשר לשנות בהגדרות, כתיבה.</p><button class="btn main" data-a="brainok">כן, להזכיר</button><button class="btn" data-a="close">ביטול</button>'); },
    brainok: function () { var was = JSON.parse(JSON.stringify(K.sched)), b = Z.blocks(BR, A.brainwant()); close(); saveConf(function (c) { c.sched.mode = 'manual'; c.sched.blocks = b; }); toast('התזכורות נקבעו', function () { saveConf(function (c) { c.sched = was; }); }); },
    tools: function () { starting = null; sheet('<h2>כלי הכתיבה שלי</h2>' + toolList() + '<button class="btn plain" data-a="close">סגירה</button>'); },
    tooladd: function () { sheet('<h2>מה להוסיף?</h2><div class="list">' + G2.ready(K).map(function (r) { return row2('toolnew', esc(r.key), r.x.name ? esc(r.x.name) : 'תזכורת אחרת', r.note); }).join('') + '</div><button class="btn plain" data-a="tools">חזרה</button>'); },
    toolnew: function (k) { var r = G2.ready(K).filter(function (y) { return y.key === k; })[0]; toolForm(r.x, true, k === 'open'); },
    tooledit: function (i) { var x = G2.find(K, i); if (x) toolForm(x); },
    tool: function (i) {
      var x = G2.find(K, i), q; if (!x) return; q = toolState(x);
      sheet('<h2>' + esc(x.name) + '</h2>' + (x.k === 'stock' ? '<div class="calc"><div><b>' + q.left + '</b><span>נשארו</span></div>' + (q.end ? '<div><b class="s">' + q.in + '</b><span>עד שייגמר</span></div>' : '') + '</div><p class="note">' + (q.end ? 'לפי הקצב שלך, זה ייגמר בערך ב' + long(q.end) + '. ' : x.w || !q.left ? '' : 'אחרי שתלחץ כמה פעמים "לקחתי אחד", אדע לומר מתי ייגמר. ') + 'תזכורת לקנות כשנשארו ' + x.low + '.</p><button class="btn main" data-a="toolbuy" data-v="' + i + '|list">קניתי עוד</button><button class="btn" data-a="order" data-v="' + i + '|list">להזמין מהמוכר</button>' + (x.w ? '' : '<button class="btn" data-a="tooluse" data-v="' + i + '"' + (q.left ? '' : ' disabled') + '>לקחתי אחד</button>') + '<button class="btn" data-a="toolfix" data-v="' + i + '">לתקן כמה נשאר</button>'
        : '<p>עושים כל ' + G2.amount(x.every, x.u) + '. ' + q.text + '.</p><button class="btn main" data-a="tooldone" data-v="' + i + '|list">עשיתי עכשיו</button>') + '<button class="btn" data-a="tooledit" data-v="' + i + '">לשנות</button><button class="btn bad" data-a="tooldel" data-v="' + i + '">למחוק</button><button class="btn plain" data-a="tools">חזרה</button>');
    },
    tooldone: function (v) { var p = v.split('|'); saveConf(function (c) { G2.mark(c, p[0], Date.now()); }); toolBack(p[1]); toast('נרשם'); },
    toolwait: function (v) { var p = v.split('|'); saveConf(function (c) { G2.mark(c, p[0], Date.now() + G2.WEEK); }); toolBack(p[1]); toast('בסדר, אזכיר בעוד שבוע'); },
    toolbuy: function (v) { var p = v.split('|'), x = G2.find(K, p[0]), go = starting; if (!x) return; ask({ title: 'כמה קנית?', note: esc(x.name) + '. ' + toolState(x).text + '.', value: '', head: 'כמה', fields: '<label class="lb">כמה שילמת בסך הכול? לא חובה<input id="pay" inputmode="numeric" maxlength="6"></label>', save: function (n) { var y = $('pay').value.trim(), m = y ? num(y, 0, 999999) : 0; n = num(n, 1, 2000); if (!n) return bad('כותבים מספר, למשל 10'); if (m === null) return bad('כותבים את המחיר במספר שלם, בלי אגורות'); close(); starting = go; saveConf(function (c) { G2.bought(c, S.entries, p[0], n); G2.log(c, p[0], n, m, now()); }); toolBack(p[1]); toast('נרשם. עכשיו יש ' + toolState(G2.find(K, p[0])).left); } }); },
    tooluse: function (i) { saveConf(function (c) { G2.take(c, S.entries, i, Date.now()); }); A.tool(i); },
    toolfix: function (i) { var x = G2.find(K, i); ask({ title: 'כמה נשאר באמת?', note: x.w ? 'סופרים רק נקיים, בלי זה שבאמצע.' : '', value: toolState(x).left, save: function (n) { n = num(n, 0, 9999); if (n === null) return bad('כותבים מספר'); close(); saveConf(function (c) { G2.count(c, S.entries, i, n); }); A.tool(i); toast('תוקן'); } }); },
    tooldel: function (i) { var x = G2.find(K, i), t = (K.care || {})[i]; saveConf(function (c) { G2.drop(c, i); }); A.tools(); toast('נמחק: ' + x.name, function () { saveConf(function (c) { G2.put(c, x); if (t) G2.mark(c, i, t); }); close(); }); },
    /* כמה הוצאתי */
    buys: function () {
      var a = (K.buys || []).filter(function (b) { return !b.y; }).reverse(), p = C.period(now(), K.start), y = now().slice(0, 4), miss = a.filter(function (b) { return !b.p; }).length;
      sheet('<h2>כמה הוצאתי</h2><div class="calc"><div><b class="s">' + money(G2.paid(K, p.from, p.to)) + '</b><span>החודש</span></div><div><b class="s">' + money(G2.year(K, y)) + '</b><span>בשנת ' + y + '</span></div></div>' + (miss ? '<p class="note">' + (miss === 1 ? 'קנייה אחת רשומה' : miss + ' קניות רשומות') + ' בלי מחיר. נוגעים בה כדי להשלים.</p>' : '') + (a.length ? '<div class="list" style="margin-top:14px">' + a.map(function (b) { return row2('buy', b.i, esc(b.s) + ' · ' + b.n, dayShort(b.d) + ' · ' + (b.p ? money(b.p) + (b.n > 1 ? ', ₪' + one(b.p / b.n) + ' לאחד' : '') : 'בלי מחיר')); }).join('') + '</div>' : '<p class="note">אין קניות רשומות.</p>') + '<button class="btn plain" data-a="tools">חזרה</button>');
    },
    buy: function (i) {
      var b = K.buys.filter(function (x) { return x.i === i; })[0]; if (!b) return;
      ask({ title: 'כמה שילמת?', max: 6, calm: !!b.p, note: esc(b.s) + ', ' + b.n + '. ' + long(b.d) + '. המחיר הוא על הכול ביחד.', value: b.p || '', extra: '<button class="btn bad" data-a="buydel" data-v="' + i + '">למחוק את הקנייה מההוצאות</button>', save: function (v) { v = num(v, 0, 999999); if (v === null) return bad('כותבים מספר שלם, בלי אגורות'); close(); saveConf(function (c) { c.buys.forEach(function (x) { if (x.i === i) x.p = v; }); }); A.buys(); toast('נשמר'); } });
    },
    buydel: function (i) { var was = K.buys; saveConf(function (c) { c.buys = c.buys.filter(function (x) { return x.i !== i; }); }); A.buys(); toast('נמחק מההוצאות. המלאי לא השתנה', function () { saveConf(function (c) { c.buys = was; }); A.buys(); }); },
    /* הודעה למוכר */
    order: function (v) {
      var p = v.split('|'), x = G2.find(K, p[0]), b = x && G2.lastBuy(K, p[0]); if (!x) return;
      ask({ title: 'כמה להזמין?', ok: 'להמשך', note: esc(x.name) + '. ' + toolState(x).text + '.', value: b ? b.n : '', save: function (n) { n = num(n, 1, 2000); if (!n) return bad('כותבים מספר, למשל 10'); close(); out = { k: 'seller', x: x.id, n: n, id: G2.person(K, x.who) ? x.who : '', from: p[1] }; if (!out.id && G2.people(K, 'seller').length) return A.pick(); compose(); } });
    },
    pick: function () { if (out) sheet('<h2>ממי להזמין?</h2><div class="list" style="margin-top:14px">' + G2.people(K, 'seller').map(function (p) { return row2('picked', p.id, esc(p.name), reach(p)); }).join('') + '</div><button class="btn" data-a="picknew">מוכר חדש</button><button class="btn plain" data-a="picked" data-v="">לבחור אחר כך, בווטסאפ או במייל</button>'); },
    picked: function (i) { out.id = i; if (i) saveConf(function (c) { var x = G2.find(c, out.x); if (x) x.who = i; }); compose(); },
    picknew: function () { personForm({ k: 'seller', name: '', tel: '', mail: '' }, true); },
    /* הודעה לקונה */
    buyers: function () { var a = G2.people(K, 'buyer'); if (!a.length) return A.personnew('buyer'); if (a.length === 1) return A.tellbuyer(a[0].id); sheet('<h2>את מי לעדכן?</h2><div class="list" style="margin-top:14px">' + a.map(function (p) { return row2('tellbuyer', p.id, esc(p.name), howFar(p)); }).join('') + '</div>' + (K.people.length < G2.PEOPLE ? '<button class="btn" data-a="personnew" data-v="buyer">קונה חדש</button>' : '') + '<button class="btn plain" data-a="close">סגירה</button>'); },
    tellbuyer: function (i) { out = { k: 'buyer', id: i }; compose(); },
    outend: function () { out.end = !out.end; compose(); },
    outn: function () { var p = G2.person(K, out.id), r = G2.ready4(p, K, S.entries); ask({ title: 'כמה מוכן באמת?', note: 'רק שלמים. מכאן זה ממשיך לעלות לבד לפי מה שאתה כותב.', value: String(r.done), save: function (n) { n = num(n, 0, p.total || 9999); if (n === null) return bad(p.total ? 'כותבים מספר עד ' + p.total : 'כותבים מספר'); close(); saveConf(function (c) { G2.made(c, S.entries, G2.person(c, p.id), n); }); compose(); } }); },
    send: function (how) {
      var t = $('msg').value.trim(), p = G2.person(K, out.id), x; if (!t) return bad('ההודעה ריקה');
      if (how === 'else') N.share(t); else N.send(how, p ? how === 'wa' ? G2.tel(p.tel) : p.mail : '', out.k === 'buyer' ? 'עדכון: כמה כבר כתוב' : 'הזמנה: ' + G2.find(K, out.x).name, t);
      if (out.k === 'seller' && (x = G2.find(K, out.x))) sheet('<h2>שלחת את ההזמנה?</h2><p class="note">' + esc(x.name) + ', ' + out.n + '. כשזה יגיע, לוחצים "קניתי".</p><button class="btn main" data-a="toolwait" data-v="' + x.id + '|' + (out.from || '') + '">כן, להזכיר בעוד שבוע</button><button class="btn" data-a="notsent">עוד לא</button>');
    },
    notsent: function () { toolBack(out && out.from); },
    personnew: function (k) { out = null; personForm(k === 'buyer' ? { k: k, name: '', tel: '', mail: '', w: K.cur, total: 0, n: 0, base: 0 } : { k: k, name: '', tel: '', mail: '' }, true); },
    person: function (v) { var q = v.split('|'), p = G2.person(K, q[0]); if (!q[1]) out = null; if (p) personForm(p); },
    persondel: function (i) { var a = K.people, b = K.tools, p = G2.person(K, i); out = null; saveConf(function (c) { G2.forget(c, i); }); close(); toast('נמחק: ' + p.name, function () { saveConf(function (c) { c.people = a; c.tools = b; }); }); },
    toolgo: function (v) { var go = starting, a = dueNow(); starting = null; if (v === 'all') saveConf(function (c) { a.forEach(function (y) { if (y.k === 'care') G2.mark(c, y.id, Date.now()); }); }); close(); if (go) go(); },
    score: function () {
      var x = scoreNow(); if (!x) return; var row = function (t, v) { return '<tr><th>' + t + '</th><td><b>' + v + '</b></td></tr>'; };
      sheet('<h2>הציון של היום: ' + x.score + ', ' + x.name + '</h2><table class="tbl in"><tbody>' + row('נכתבו מתוך היעד', x.n + ' מתוך ' + x.goal) + row('אחוז מהיעד', x.done + '%') + row('כמה מהיום עבר', x.past + '%') + (x.hour ? row('שורות לשעה', one(x.hour)) : '') + (x.rate ? row('הקצב מול הרגיל', x.rate + '%') : '') + '</tbody></table><p>' + C.scoreSay(x) + ' עד שמשלימים, כל שורה מעלה את הציון, וזמן שעובר בלי שורות מוריד אותו לאט.</p><button class="btn main" data-a="close">הבנתי</button>');
    },
    fold: function (v) { folds[v] = !folds[v]; keep('folds', Object.keys(folds).filter(function (k) { return folds[k]; }).join(',')); render(); },
    setin: function (v) { var x = v.split('|'), h; if (tab === 'settings' && !setIn && !find) tops.set = window.pageYOffset; tab = 'settings'; setIn = x[0]; find = ''; render(); h = x[1] && $('view').querySelectorAll('h2')[+x[1]]; window.scrollTo(0, h ? Math.max(0, h.getBoundingClientRect().top + window.pageYOffset - 16) : 0); if (h) h.className = 'here'; },
    setback: function () { setIn = find = ''; render(); window.scrollTo(0, tops.set || 0); }, // חוזרים למקום ברשימה, לא לראש הדף
    rec: function () { sheet('<h2>כמה שורות כתבת עכשיו?</h2><p class="note">' + (rowsOf() ? 'מה שנכתב מול הטאבלט כבר נספר לבד.' : 'נגיעה במספר רושמת אותו.') + '</p><div class="nums">' + S.amounts.map(function (a) { return '<button data-a="add" data-v="' + a + '" aria-label="הוספת ' + lines(a) + '">' + a + '</button>'; }).join('') + '</div><button class="btn" data-a="other" data-v="' + now() + '">מספר אחר</button><button class="btn" data-a="where">לפי השורה שבה אני עומד</button><button class="btn plain" data-a="close">סגירה</button>'); },
    runmore: function () { var r = live(), l = look(); if (!r) return; sheet('<h2>שעת סיום ועוד</h2>' + (r.end && !l.on ? '<button class="btn" data-a="more" data-v="15">עוד רבע שעה</button>' : '') + (l.on ? l.free ? '' : '<button class="btn" data-a="pause" data-v="-1">הפסקה בלי הגבלת זמן</button>' : '<button class="btn" data-a="timer">' + (r.end ? 'לשנות את שעת הסיום' : 'עד סוף ה' + esc((C.work(K, r.work) || cur()).name) + ', עד שורה או עד שעה') + '</button>') + '<button class="btn" data-a="wifi">לחבר מכשיר מקרוב</button><button class="btn plain" data-a="close">סגירה</button>'); },
    tab: function (v) { var same = tab === v && !setIn && !find; if (!setIn && !find) tops[tab] = window.pageYOffset; setIn = find = ''; tops.set = 0; tab = v; err = ''; hour = -1; if (v === 'month') step = 0; render(); window.scrollTo(0, same ? 0 : tops[v] || 0); }, // כל לשונית נפתחת איפה שעזבו אותה. נגיעה שנייה באותה לשונית עולה לראש
    add: function (v) { close(); add(now(), +v); }, where: where,
    cur: function (v) { saveConf(function (c) { c.cur = v; }); }, curwhere: function (v) { saveConf(function (c) { c.cur = v; }); where(); },
    fix: function () { var w = cur(), n = num($('f').value.trim(), 1, w.lines); if (!n) return bad('כותבים למעלה את מספר השורה, מ-1 עד ' + w.lines); var old = w.off, tik = w.tik || null, off = C.relocate(S.entries, w, n); close(); saveConf(function (c) { var x = C.work(c, w.id); x.off = off; if (tik && n === w.lines) TK.put(x, C.count(S.entries, w.id) + off, TK.pageAt(w, C.count(S.entries, w.id) + w.off) + 1); }); toast('המקום עודכן לשורה ' + n, function () { saveConf(function (c) { var x = C.work(c, w.id); x.off = old; x.tik = tik; }); }); },
    train: function () { sheet('<h2>מצב אימון</h2><p>השעון, ההפסקות וההתראות עובדים רגיל. בסוף לא נרשם כלום: לא שורות, לא זמן ולא משכורת.</p><button class="btn main" data-a="train2">להתחיל אימון</button><button class="btn" data-a="close">ביטול</button>'); },
    train2: function () { close(); N.train(); refresh(); toast('אימון. בהצלחה!'); },
    allrows: function () { var x = rowsOf(); if (!x) return; sheet('<h2>השורות של היום</h2><table class="tbl in"><thead><tr><th>שעה</th><th>זמן</th><th></th></tr></thead><tbody>' + x.l.slice().reverse().map(function (y) { return '<tr><th>' + hm(y[3]) + '</th><td><b>' + mmss(y[1] * 1000) + '</b></td><td>' + (y[2] ? 'לפי השעון' : '') + '</td></tr>'; }).join('') + '</tbody></table><button class="btn" data-a="close">סגירה</button>'); },
    writer: function () { ask({ title: 'איך קוראים לך?', words: true, len: 20, value: K.writer, note: 'השם מופיע בכל המכשירים, למשל "' + (K.writer ? esc(K.writer) : 'יעקב') + ' כותב עכשיו", וגם העידוד פונה אליך בו.', save: function (v) { v = v.trim().slice(0, 20); close(); saveConf(function (c) { c.writer = v; }); said.key = ''; toast(v ? 'שלום, ' + v : 'השם הוסר'); } }); },
    goals: function () {
      var g = K.goals || {}, seg = '<div class="lb">איפה השבוע נחצה</div><div class="chips days" id="cut">' + [[3, 'אחרי יום שלישי'], [4, 'אחרי יום רביעי']].map(function (x) { var on = (g.cut === 4 ? 4 : 3) === x[0]; return '<button type="button" class="chip' + (on ? ' sel' : '') + '" aria-pressed="' + on + '" data-a="cut" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
      ask({ title: 'יעד לשבוע ולחצי שבוע', note: 'השבוע מתחיל ביום ראשון. 0 מבטל את היעד.', head: 'שורות בשבוע', value: g.week || '', fields: '<label class="lb">שורות בחצי שבוע<input id="p2" inputmode="numeric" maxlength="4" value="' + (g.half || '') + '"></label>' + seg,
        save: function (v) {
          var a = num(v || '0', 0), b = num($('p2').value.trim() || '0', 0), c = $('cut').querySelector('.sel'); if (a === null || b === null) return bad('צריך מספרים בין 0 ל-2000');
          c = c ? +c.getAttribute('data-v') : 3; close(); saveConf(function (k) { k.goals = a || b ? { week: a, half: b, cut: c } : null; }); toast('היעדים נשמרו');
        } });
    },
    cut: function (v, b) { [].forEach.call($('cut').children, function (x) { var on = x === b; x.className = 'chip' + (on ? ' sel' : ''); x.setAttribute('aria-pressed', on); }); },
    alert: function (k) { sheet('<h2>' + ALERTS.filter(function (x) { return x[0] === k; })[0][1] + '</h2><p class="note">נגיעה משמיעה את הצליל ובוחרת אותו.</p>' + TONES.map(function (x) { return '<button class="btn' + (((S.tones || {})[k] || '') === x[0] ? ' main' : '') + '" data-a="tone" data-v="' + k + '|' + x[0] + '">' + x[1] + '</button>'; }).join('') + '<button class="btn plain" data-a="close">סגירה</button>'); },
    tone: function (v) { var k = v.split('|')[0], t = v.split('|')[1], o = {}; Object.keys(S.tones || {}).forEach(function (x) { o[x] = S.tones[x]; }); if (t) o[k] = t; else delete o[k]; N.tone(t); set({ tones: o }); A.alert(k); },
    relay: function (v) { set({ relay: v }); if (v && !S.canPhone) toast('עכשיו מאשרים בטלפון, כאן למטה'); }, okphone: function () { N.allowPhone(); }, okanswer: function () { N.allowAnswer(); }, okshow: function () { N.allowShow(); }, relaytest: function () { N.relayTest(); toast('נשלחה הודעת ניסיון. היא אמורה לקפוץ בטאבלט תוך כמה שניות'); }, appinfo: function () { N.appInfo(); },
    update: function (v) { upd = v === 'check' ? 'בודק…' : 'מוריד…'; if (!updDraw()) toast(upd); N.update(v); }, updsheet: function () { upd = ''; close(); sheet('<h2>עדכון האפליקציה</h2><div class="updbox">' + updBox() + '</div><button class="btn plain" data-a="close">סגירה</button>'); if (!newer()) A.update('check'); }, updpick: function () { N.updatePick(); }, push: function (id) { toast('רגע, מכין את העדכון…'); N.push(id, true); }, pushall: function () { toast('רגע, שולח לכל המכשירים…'); N.pushAll(); }, unpush: function (id) { N.push(id, false); },
    run: function () { close(); before(function () { N.start(0); refresh(); toast('השעון פועל. בהצלחה!'); }); },
    /* תפריט שנפתח מתוך הכפתור */
    quick: function (v, b) {
      var q = b.getBoundingClientRect(); close();
      $('sheet').innerHTML = '<div class="pop" role="menu" style="bottom:' + Math.max(12, window.innerHeight - q.top + 8) + 'px">' + S.durs.map(function (m) { return '<button role="menuitem" data-a="dur" data-v="' + m + '">' + dur(m) + '</button>'; }).join('') + '<button role="menuitem" data-a="run">בלי זמן קבוע</button><button role="menuitem" data-a="timer">זמן אחר…</button></div>'; $('sheet').hidden = false;
      var p = $('sheet').firstChild; if (p.offsetHeight + 20 > q.top) { p.style.bottom = ''; p.style.top = Math.min(q.bottom + 8, window.innerHeight - p.offsetHeight - 12) + 'px'; }
    },
    brk: function () {
      sheet('<h2>איזו הפסקה?</h2><p class="note">הזמן לא נספר ככתיבה. השעון ימשיך רק כשתלחץ.</p><button class="pick" data-a="pause" data-v="0"><b>מארגן משהו מהצד</b><span>עדיין עובדים, רק לא כותבים. נמשך עד שחוזרים</span></button><div class="pick"><b>הפסקה עם הטלפון</b><span>הטלפון פתוח לזמן שבחרת. בסוף הוא מזכיר לך לחזור</span><div class="nums durs">' + [5, 10, 15, 20, 30].map(function (m) { return '<button data-a="pause" data-v="' + m + '">' + dur(m) + '</button>'; }).join('') + '<button data-a="pauseother">זמן אחר</button></div></div><button class="pick" data-a="pause" data-v="-1"><b>הפסקה בלי הגבלת זמן</b><span>בלי תזכורות, עד שתלחץ שחזרת</span></button><button class="btn" data-a="close">ביטול</button>');
    },
    pause: function (m) { close(); if (+m > 0 && +m !== S.brk) N.set(JSON.stringify({ brk: +m })); N.pause(+m); refresh(); toast(+m > 0 ? 'הפסקה של ' + dur(+m) : 'הכתיבה בהפסקה'); },
    pauseother: function () { ask({ title: 'כמה דקות הפסקה?', value: S.brk, save: function (v) { var n = num(v, 1, 180); if (!n) return bad('צריך מספר בין 1 ל-180'); A.pause(n); } }); },
    resume: function () { N.resume(); refresh(); toast('ממשיכים לכתוב'); }, longer: function (m) { N.longer(+m); refresh(); },
    unit: function (v) { set({ unit: v }); }, font: function (v) { set({ font: +v }); }, night: function (v) { keep('night', v); render(); },
    payby: function (v) { saveConf(function (c) { c.works.forEach(function (w) { w.by = v; }); }); },
    aim: function () {
      var a = K.aim || {}, w = cur();
      ask({
        title: 'היעד לחודש', note: 'ממלאים מה שרוצים, ומשאירים ריק את השאר.', max: 6, head: 'כמה אני רוצה להרוויח, בשקלים', value: a.want || '',
        top: '<label class="lb">כמה משלמים על ' + esc(w.name) + ', בשקלים<input id="p4" inputmode="numeric" maxlength="6" value="' + (w.price || '') + '"></label>',
        fields: '<div id="earn"></div><label class="lb">כמה צריך להכניס לבית, בשקלים<input id="p2" inputmode="numeric" maxlength="6" value="' + (a.home || '') + '"></label><label class="lb">כמה ' + esc(w.plural) + ' לכתוב<input id="p3" inputmode="numeric" maxlength="4" value="' + (a.units || '') + '"></label>',
        save: function (v) {
          var g = function (x) { return num(x.replace(/,/g, '') || '0', 0, 999999); }, x = g(v), y = g($('p2').value.trim()), z = g($('p3').value.trim()), pr = g($('p4').value.trim()); if (x === null || y === null || z === null || pr === null) return bad('כותבים מספרים שלמים בלבד');
          close(); saveConf(function (c) { c.aim = x || y || z ? { want: x, home: y, units: z } : null; C.work(c, w.id).price = pr; }); if ((x || y) && !pr) toast('כדי לחשב אחוזים צריך גם לכתוב כמה משלמים על ' + cur().name);
        }
      });
      var live = function () { var x = +$('f').value.replace(/\D/g, ''), pr = +$('p4').value.replace(/\D/g, ''), t = {}; for (var k in w) t[k] = w[k]; t.price = pr; $('earn').innerHTML = earnBox(x, t, C.period(now(), K.start), true); };
      $('f').oninput = $('p4').oninput = live; live();
    },
    setgoal: function (n) { var old = S.goal; set({ goal: +n }); toast('היעד היומי: ' + lines(+n), function () { N.set(JSON.stringify({ goal: old })); }); },
    /* סיכום השבוע */
    week: function () {
      var g = C.weekOf(S.entries, K, S.goal, now()), t = C.totals(S.entries), bs = C.base(S.entries, K, S.goal, now()).n, d = Math.abs(g.lines - g.was), i, k, q, a = '', b = '', tm = C.minutes(S.entries, S.time, K, g.from, g.next, now());
      for (i = 0; i < 7; i++) {
        k = C.shift(g.from, i); if (t[k]) a += '<tr><td>' + DAYS[i] + '</td><td>' + hebrew(k) + '</td><td>' + lines(t[k]) + '</td></tr>';
        k = C.shift(g.next, i); q = C.slot(K, k); b += '<tr><td>' + (i === 6 && q.t === 'motz' ? 'מוצאי שבת' : DAYS[i]) + '</td><td>' + (C.holiday(k) || hebrew(k)) + '</td><td>' + (q.n === 0 ? 'לא כותבים' : lines(q.n === null ? bs : q.n)) + '</td></tr>';
      }
      sheet('<h2>סיכום השבוע</h2><p class="note">' + hebrew(g.from) + ' עד ' + hebrew(g.sat) + '</p><div class="calc"><div><b>' + g.lines + '</b><span>שורות</span></div>' + (pay() && g.pay ? '<div><b class="s">' + money(g.pay) + '</b><span>הרווחת</span></div>' : '') + (tm.m ? '<div><b class="s">' + hm(tm.m) + '</b><span>שעות כתיבה</span></div>' : '') + '</div>' +
        (g.was ? '<p>' + (g.lines === g.was ? 'בדיוק כמו בשבוע שלפניו.' : lines(d) + (g.lines > g.was ? ' יותר' : ' פחות') + ' מהשבוע שלפניו.') + '</p>' : '') + (a ? '<table class="wk">' + a + '</table>' : '<p class="empty">לא נרשמו שורות בשבוע הזה.</p>') + yields([['השבוע', g.from, g.next], ['שבוע לפניו', C.shift(g.from, -7), g.from]]) +
        (S.viewer ? '' : '<h2>התכנון ל' + (g.next <= now() ? 'שבוע הזה' : 'שבוע הבא') + ': ' + lines(g.plan) + '</h2><table class="wk">' + b + '</table>') + '<button class="btn main" data-a="close">סגירה</button>');
    },
    weektime: function () { ask({ title: 'באיזו שעה לסכם את השבוע?', note: 'במוצאי שבת. אם אז חג או חול המועד, הסיכום יגיע בערב הראשון שאחריהם.', type: 'time', value: S.weekTime, save: function (v) { if (!/^\d\d:\d\d$/.test(v)) return bad('צריך לבחור שעה'); if (v < '18:00') return bad('בוחרים שעה בערב, אחרי צאת השבת'); close(); set({ weekTime: v }); } }); },
    /* הדף החודשי */
    page: function () {
      sheet('<h2>דף חודשי</h2><p class="note">' + periodName(C.period(now(), K.start, step)) + '. ככה הוא ייראה:</p><div id="pv" class="pv"></div><label class="lb">השם שלך<input id="g1" maxlength="40" value="' + esc(S.pageFrom || '') + '"></label><label class="lb">למי הדף (לא חובה)<input id="g2" maxlength="40" value="' + esc(S.pageTo || '') + '"></label><div class="list" style="margin-top:14px">' + toggle('pagePay', 'להראות מחירים וסכום', 'כבוי: רואים רק מה נכתב', S.pagePay) + toggle('pageDays', 'להראות כל יום בנפרד', '', S.pageDays) + '</div><button class="btn main" data-a="pageout" data-v="send">לשלוח</button><button class="btn" data-a="pageout" data-v="print">להדפיס</button><button class="btn" data-a="close">סגירה</button>');
      $('g1').onchange = $('g2').onchange = A.pageview; $('sheet').querySelector('.list').onclick = function () { setTimeout(A.pageview, 0); }; A.pageview();
    },
    pageview: function () {
      var on = function (k) { return document.querySelector('[data-p=' + k + ']').getAttribute('aria-checked') === 'true'; };
      N.set(JSON.stringify({ pageFrom: $('g1').value.trim(), pageTo: $('g2').value.trim(), pagePay: on('pagePay'), pageDays: on('pageDays') })); load();
      return window.Page.make(pageData()).then(function (c) { if ($('pv')) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'תצוגה של הדף'); $('pv').innerHTML = ''; $('pv').appendChild(c); } return c; });
    },
    pageout: function (how) { A.pageview().then(function (c) { N.page(c.toDataURL('image/jpeg', .92).split(',')[1], 'סיכום כתיבה ' + periodName(C.period(now(), K.start, step)), how === 'print'); }); },
    calgo: function (v) { var id = v.split('|')[0], d = +v.split('|')[1], c = cals[id], m = C.monthOf(c.at, S.calHeb); c.at = C.shift(m.from, d > 0 ? m.n : -1); if (id === 'm') render(); else $('pk').innerHTML = calendar('pk'); },
    calheb: function (v) { set({ calHeb: !!v }); },
    calday: function (v) {
      var id = v.split('|')[0], k = v.split('|')[1], c = cals[id]; if (id === 'm') return k > now() ? S.viewer ? undefined : A.planday(k) : day(k);
      c.sel = c.at = k; $($('pk').getAttribute('data-for')).value = k; $('pk').innerHTML = calendar('pk'); $('picked').textContent = picked(k); if ($('e')) $('e').textContent = '';
    },
    days: function (f) { saveConf(function (c) { var d = c.sched.days = c.sched.days || {}, k; d.on = d.on || {}; f(d); for (k in d.on) if (k < now() || d.on[k] === null) delete d.on[k]; }); },
    planday: function (k) {
      var q = C.slot(K, k); if (q.t === 'rest' || q.t === 'moed') return toast((C.holiday(k) || 'שבת') + '. לא כותבים');
      ask({ title: 'כמה לכתוב ' + (q.t === 'motz' ? 'במוצאי שבת' : 'ביום הזה') + '?', note: name(k) + ', ' + hebrew(k) + '. 0 אומר שלא כותבים, וריק מחזיר לרגיל.', value: q.set ? String(q.n) : '', save: function (v) { var n = v === '' ? null : num(v, 0); if (v !== '' && n === null) return bad('צריך מספר בין 0 ל-2000'); close(); A.days(function (d) { d.on[k] = n; }); toast(n === null ? 'חזר לרגיל' : n ? 'תוכננו ' + lines(n) : 'נרשם שלא כותבים'); } });
    },
    weekend: function () {
      var x = weekend(), two = x.fri && x.sat, one = x.fri ? 'fri' : 'motz', val = function (q) { return q.set ? String(q.n) : ''; }; if (!x.fri && !x.sat) return toast('בסוף השבוע הזה לא כותבים');
      ask({
        title: 'כמה לכתוב בסוף השבוע?', note: '0 אומר שלא כותבים.', head: x.fri ? 'שורות ביום שישי' : 'שורות במוצאי שבת', value: val(x.fri ? x.f : x.m),
        fields: (two ? '<label class="lb">שורות במוצאי שבת<input id="p2" inputmode="numeric" maxlength="4" value="' + val(x.m) + '"></label>' : '') + '<div class="list always" style="margin-top:14px">' + toggle('all', 'ככה בכל שבוע', 'אם לא, זה רק לסוף השבוע הזה', !(K.sched.days || {}).fri && !(K.sched.days || {}).motz) + '</div>',
        save: function (v) {
          var a = v === '' ? null : num(v, 0), w = two ? $('p2').value.trim() : '', b = w === '' ? null : num(w, 0), all = document.querySelector('.always .sw').getAttribute('aria-checked') === 'true'; if (v !== '' && a === null || w !== '' && b === null) return bad('צריך מספרים בין 0 ל-2000');
          close(); A.days(function (d) { var put = function (t, k, n) { if (all) { d[t] = n; d.on[k] = null; } else d.on[k] = n; }; put(one, x.fri || x.sat, a); if (two) put('motz', x.sat, b); }); toast('התכנון נשמר');
        }
      });
    },
    quota: function (t) { var v = (K.sched.days || {})[t]; ask({ title: 'כמה שורות ב' + (t === 'fri' ? 'שישי ובערב חג' : 'מוצאי שבת') + '?', note: '0 אומר שלא כותבים. ' + (t === 'fri' ? 'ריק אומר כמו ביום רגיל.' : 'ריק אומר שזה לא נכנס לחשבון.'), value: v || v === 0 ? String(v) : '', save: function (x) { var n = x === '' ? null : num(x, 0); if (x !== '' && n === null) return bad('צריך מספר בין 0 ל-2000'); close(); A.days(function (d) { d[t] = n; }); } }); },
    season: function (id) {
      var x = C.SEASONS.filter(function (y) { return y.id === id; })[0], a = ((K.sched.days || {}).s || {})[id] || {}, val = function (v) { return v || v === 0 ? String(v) : ''; }, f = function (i, l, v) { return '<label class="lb">' + l + '<input id="' + i + '" inputmode="numeric" maxlength="4" value="' + val(v) + '"></label>'; };
      var sel = function (i, l, v) { var o = '', n; for (n = 1; n <= 30; n++) o += '<option value="' + n + '"' + (n === v ? ' selected' : '') + '>' + gem(n) + '</option>'; return '<label class="lb">' + l + '<select id="' + i + '">' + o + '</select></label>'; };
      ask({
        title: SEASON[id], note: 'כמה שורות ביום. 0 אומר שלא כותבים, וריק אומר כמו בשאר השנה.', head: 'ביום רגיל', value: val(a.week), fields: f('p2', 'ביום שישי ובערב חג', a.fri) + f('p3', 'במוצאי שבת', a.motz) + '<div class="two">' + sel('p4', 'מתחיל ב' + HM[x.m], a.from || x.from) + sel('p5', 'נגמר ב' + HM[x.m], a.to || x.to) + '</div>',
        save: function (v) {
          var g = [v, $('p2').value.trim(), $('p3').value.trim()].map(function (y) { return y === '' ? null : num(y, 0) === null ? NaN : +y; }), p = +$('p4').value, q = +$('p5').value; if (g.some(function (y) { return y !== y; })) return bad('צריך מספרים בין 0 ל-2000'); if (q < p) return bad('הסוף צריך להיות אחרי ההתחלה');
          close(); A.days(function (d) { d.s = d.s || {}; d.s[id] = { week: g[0], fri: g[1], motz: g[2], from: p, to: q }; }); toast('נשמר');
        }
      });
    },
    lead: function () { ask({ title: 'כמה דקות לפני להזכיר?', note: '0 אומר בדיוק בשעת הכתיבה.', value: String(S.lead), save: function (v) { var n = num(v, 0, 180); if (n === null) return bad('צריך מספר בין 0 ל-180'); close(); set({ lead: n }); } }); },
    late: function () { ask({ title: 'אחרי כמה דקות להזכיר שוב?', note: 'אם הגיעה השעה ועוד לא התחלת לכתוב. 0 מבטל.', value: String(S.late), save: function (v) { var n = num(v, 0, 180); if (n === null) return bad('צריך מספר בין 0 ל-180'); close(); set({ late: n }); } }); },
    durset: function (i) { ask({ title: 'כמה דקות?', value: S.durs[+i], save: function (v) { var n = num(v, 1, 720), a = S.durs.slice(); if (!n) return bad('צריך מספר בין 1 ל-720'); a[+i] = n; close(); set({ durs: a.sort(function (x, y) { return x - y; }) }); } }); },
    card: function () { sheet('<h2>לחבר כרטיס</h2><p id="cardt">מצמידים את גב הטלפון לרב-קו, ומחכים רגע.</p><button class="btn" data-a="cardx">ביטול</button>'); N.cardLearn(); }, cardx: function () { N.cardStop(); close(); },
    cardoff: function () { N.cardForget(); refresh(); toast('הכרטיס נותק'); }, nfcon: function () { close(); N.nfcOn(); },
    cardmin: function () { ask({ title: 'כמה זמן לכתוב כשמניחים?', note: 'בדקות. 0 אומר בלי זמן קבוע, עד שמרימים.', value: String(S.cardMin), save: function (v) { var n = num(v, 0, 720); if (n === null) return bad('צריך מספר בין 0 ל-720'); close(); set({ cardMin: n }); } }); },
    /* לכתוב עד סוף העמוד, או עד שורה מסוימת */
    till: function (v) {
      var r = live(), w = r && C.work(K, r.work) || cur(), line = +v || w.lines, n = C.upLine(S.entries, w, line), go = function (k) { N.aim(k, line); refresh(); toast('כותבים עד ' + aimName(w, line)); }; if (!n) return $('e') ? bad('שורה ' + line + ' כבר כתובה') : toast('שורה ' + line + ' כבר כתובה'); close();
      if (!r) return before(function () { N.start(0); go(n); }, 0, true); if (look().on) N.resume(); go(n + C.since(S.entries, { at: r.at, day: r.day || C.key(new Date(r.at)), work: w.id }, false));
    },
    tillask: function () {
      var r = live(), w = r && C.work(K, r.work) || cur(), at = C.position(S.entries, w).line, v = C.speed(S.entries, S.time, w, now()), say = function () { var n = num($('f').value.trim(), 1, w.lines), k = n && C.upLine(S.entries, w, n); $('e').textContent = ''; $('live').innerHTML = k ? '<p class="note">' + lines(k) + (v ? ', ' + about(k * v) + '. עד ' + clock(Date.now() + k * v * 6e4) : '') + '</p>' : ''; };
      ask({ title: 'עד איזו שורה לכתוב?', note: (at ? 'עכשיו אתה אחרי שורה ' + at + '.' : 'עכשיו אתה בתחילת ה' + esc(w.name) + '.') + ' ב' + esc(w.name) + ' יש ' + w.lines + ' שורות.', value: String(Math.min(w.lines, Math.floor(at / 5) * 5 + 10)), ok: r ? 'לכתוב עד השורה הזאת' : 'להתחיל לכתוב', save: function (x) { var n = num(x, 1, w.lines); if (!n) return bad('כותבים מספר שורה, מ-1 עד ' + w.lines); A.till(n); } });
      $('f').oninput = say; say();
    },
    timer: function () {
      var r = live(), plan = C.planned(K, now()).map(function (b) { return C.until(b.to, Date.now()); }).filter(function (t) { return t && (!r || t !== r.end) && t - Date.now() > 6e5; })[0], go = function (t) { close(); if (r) A.end(t); else before(function () { N.start(t); refresh(); toast('בהצלחה! כותבים עד ' + clock(t)); }, t - Date.now()); };
      if (S.viewer && !r) return toast(who() + ' לא כותב כרגע');
      ask({
        title: r ? S.viewer ? 'מתי הוא מסיים?' : 'עד מתי כותבים?' : 'כמה זמן לכתוב?', type: 'time', head: r && (r.end || S.viewer) ? 'שעת הסיום' : 'או עד שעה מסוימת', value: clock(r && look().end || Date.now() + 36e5), ok: r ? 'לשנות' : 'לכתוב עד השעה הזו',
        top: S.viewer || r && r.train ? '' : tillBtns() + (r && r.end ? '' :
        '<div class="nums durs">' + [[30, 'חצי שעה'], [45, '45 דקות'], [60, 'שעה'], [90, 'שעה וחצי'], [120, 'שעתיים'], [180, '3 שעות']].filter(function (x) { return S.durs.indexOf(x[0]) < 0; }).concat(S.durs.map(function (m) { return [m, dur(m)]; })).sort(function (x, y) { return x[0] - y[0]; }).slice(0, 9).map(function (x) { return '<button type="button" data-a="dur" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' + (plan ? '<button type="button" class="btn" data-a="untilt" data-v="' + plan + '">עד ' + clock(plan) + (K.sched.mode === 'manual' ? ', כמו שתכננת' : ', כמו בדרך כלל') + '</button>' : '')),
        fields: S.viewer ? '' : switches(),
        save: function (v) { var t = /^\d\d:\d\d$/.test(v) && C.until(v, Date.now()); if (!t) return bad('צריך שעה ב-12 השעות הקרובות'); go(t); }
      });
    },
    dur: function (m) { if (live()) return A.untilt(Date.now() + m * 6e4 - look().done); close(); before(function () { N.startFor(+m); refresh(); toast('בהצלחה! כותבים עד ' + clock(Date.now() + m * 6e4)); }, m * 6e4); }, untilt: function (t) { close(); if (live()) return A.end(Math.max(Date.now(), +t)); before(function () { N.start(+t); refresh(); toast('בהצלחה! כותבים עד ' + clock(+t)); }, +t - Date.now()); },
    more: function (m) { var r = live(); if (!r) return; if (S.viewer) return A.end(Math.max(Date.now(), (r.end || Date.now()) + m * 6e4)); N.more(+m); refresh(); toast(live() ? 'מסיימים ב-' + clock(look().end) : 'הכתיבה הסתיימה'); },
    end: function (t) { N.end(t); if (S.member) toast('שולח…'); else { refresh(); toast(live() ? 'מסיימים ב-' + clock(t) : 'הכתיבה הסתיימה'); } },
    minutes: function () { ask({ title: 'כמה דקות כתבת באמת?', note: 'לא יותר מ-1200 דקות.', save: function (v) { var n = num(v, 1, 1200); if (!n) return bad('צריך מספר בין 1 ל-1200'); close(); N.minutes(n); refresh(); toast('נרשם: ' + dur(n)); } }); },
    nominutes: function () { N.minutes(0); refresh(); toast('בסדר, הזמן לא נרשם'); },
    answer: function (n) { N.answer(+n); refresh(); toast(+n ? 'נרשם: ' + lines(+n) : 'בסדר, לא נרשם'); },
    answerother: function () { ask({ title: 'כמה שורות?', note: 'ב' + dur(S.pend.m) + ' שהסתיימו ב-' + clock(S.pend.slot), value: S.pend.n || '', save: function (v) { var n = num(v, 1); if (!n) return bad('צריך מספר בין 1 ל-2000'); close(); A.answer(n); } }); },
    stop: function () {
      if (live() && live().train) { N.save(0, 0); refresh(); return toast('האימון נגמר. לא נרשם כלום'); }
      if (!K.run) return refresh(); var r = K.run, m = running(), g = r.desk ? 0 : r.aim ? r.aim.n : N.guess(m, Date.now(), r.work), own = !!r.desk || !!r.aim;
      var w = C.work(K, r.work) || cur(), store = function (line) {
        var d = num($('f').value.trim(), 1, 1200), n = num($('p2').value.trim() || '0', 0); if (!d) return bad('צריך מספר דקות בין 1 ל-1200'); if (n === null) return bad('שורות: מספר בין 0 ל-2000');
        close(); N.save(d, line ? 0 : n); refresh(); if (line) { if (w.id !== K.cur) A.cur(w.id); where(); } else toast('נרשם: ' + dur(d) + (n ? ', ' + lines(n) : ''));
      };
      ask({
        title: 'סיימת לכתוב?', note: m > 300 && !r.end ? 'השעון פעל ' + dur(m) + '. אם שכחת לעצור, כותבים כאן את המספר הנכון.' : r.desk ? 'השורות כבר נרשמו בטאבלט. כאן מוסיפים רק שורות שלא נספרו בו.' : r.aim ? 'קבעת לכתוב ' + lines(r.aim.n) + ', עד ' + esc(aimName(C.work(K, r.work) || cur(), r.aim.line)) + '. אם עצרת קודם, מתקנים כאן.' : g ? 'השורות כאן הן לפי הממוצע שלך בזמן כזה. אפשר לתקן.' : look().off >= 6e4 ? 'בלי ההפסקות: ' + dur(look().off / 6e4) + '. אפשר לתקן.' : 'אפשר לתקן, למשל אם הייתה הפסקה.', head: 'כמה דקות', value: Math.min(Math.max(m, 1), 1200), ok: 'לסיים ולשמור',
        fields: '<label class="lb">כמה שורות<input id="p2" inputmode="numeric" maxlength="4" value="' + (g || '') + '"></label>', save: function () { store(); },
        extra: '<button class="btn" data-a="stopwhere">לרשום לפי השורה שבה אני עומד</button><button class="btn bad" data-a="nostop">לעצור בלי לשמור</button>'
      });
      A.stopwhere = function () { store(true); };
      $('p2').oninput = function () { own = true; }; $('f').oninput = function () { var d = num($('f').value.trim(), 1, 1200); if (!own && d) $('p2').value = N.guess(d, Date.now(), r.work) || ''; };
    },
    say: function () {
      ask({ title: 'הודעה חדשה', words: true, len: 300, note: S.member ? 'ההודעה תקפוץ אצל הסופר, בטאבלט ובטלפון.' : 'ההודעה תגיע לכל המכשירים שלך, ולמי שמותר לו לכתוב לך.', ok: 'לשלוח', save: function (v) { if (!v) return bad('כותבים כאן את ההודעה'); $('ok').disabled = true; $('ok').textContent = 'שולח…'; N.say(v); } });
    },
    msgs: function () { var a = (S.msgs || []).slice().reverse(); a.forEach(function (m) { seen = Math.max(seen, m.at); }); keep('seen', seen); sheet('<h2>הודעות</h2>' + (a.length ? '<p class="note">מהיממה האחרונה</p>' + a.map(oneMsg).join('') : '<p class="note">אין הודעות מהיממה האחרונה. מה שכותבים כאן מגיע לטאבלט ולמכשירים שמותר להם לכתוב לך.</p>') + '<button class="btn main" data-a="say">לכתוב הודעה</button><button class="btn" data-a="close">סגירה</button>'); },
    nostop: function () { close(); N.save(0, 0); refresh(); toast('השעון נעצר, והזמן לא נרשם'); },
    mode: function (v) { saveConf(function (c) { c.sched.mode = v; }); },
    copy: function () { saveConf(function (c) { c.sched.mode = 'manual'; c.sched.blocks = c.auto; }); },
    block: function (i) {
      var b = i === '' ? { d: [0, 1, 2, 3, 4], from: '09:00', to: '11:00' } : K.sched.blocks[+i];
      ask({
        title: i === '' ? 'שעות כתיבה' : 'שינוי השעות', type: 'time', head: 'מתחילים ב', value: b.from, fields: '<label class="lb">מסיימים ב<input id="p2" type="time" value="' + b.to + '"></label><div class="lb">באילו ימים</div><div class="chips days">' + [0, 1, 2, 3, 4, 5, 6].map(function (d) { var on = b.d.indexOf(d) >= 0; return '<button type="button" class="chip' + (on ? ' sel' : '') + '" aria-pressed="' + on + '" data-a="pickday" data-p="' + d + '" aria-label="' + (d === 6 ? 'מוצאי שבת' : 'יום ' + DAYS[d]) + '">' + (d === 6 ? 'מוצ״ש' : LET[d]) + '</button>'; }).join('') + '</div>',
        extra: i === '' ? '' : '<button class="btn bad" data-a="delblock" data-v="' + i + '">להסיר</button>',
        save: function (v) {
          var t = $('p2').value, d = [].filter.call(document.querySelectorAll('.days .sel'), Boolean).map(function (x) { return +x.getAttribute('data-p'); });
          if (!/^\d\d:\d\d$/.test(v) || !/^\d\d:\d\d$/.test(t) || t <= v) return bad('שעת הסיום צריכה להיות אחרי ההתחלה'); if (!d.length) return bad('בוחרים לפחות יום אחד'); if (d.indexOf(6) >= 0 && v < '16:00') return bad('מוצאי שבת מתחיל בערב. לשעות מוקדמות מוסיפים קטע נפרד');
          close(); saveConf(function (c) { var n = { d: d, from: v, to: t }; if (i === '') c.sched.blocks.push(n); else c.sched.blocks[+i] = n; c.sched.blocks.sort(function (x, y) { return x.from < y.from ? -1 : 1; }); });
        }
      });
    },
    delblock: function (i) { close(); saveConf(function (c) { c.sched.blocks.splice(+i, 1); }); },
    pickday: function (v, b) { var on = b.className.indexOf('sel') < 0; b.className = 'chip' + (on ? ' sel' : ''); b.setAttribute('aria-pressed', on); },
    flip: function (v, b) { b.setAttribute('aria-checked', b.getAttribute('aria-checked') !== 'true'); },
    grace: function () { ask({ title: 'כמה דקות מותר בטלפון?', note: 'אחרי עשר דקות בלי הטלפון, הזמן מתחדש.', value: S.grace, save: function (v) { var n = num(v, 1, 30); if (!n) return bad('צריך מספר בין 1 ל-30'); close(); set({ grace: n }); } }); },
    voicedir: function () { N.clipFolder(); },
    okquiet: function () { N.allowQuiet(); }, okfocus: function () { N.allowFocus(); }, tile: function () { N.addTile(); },
    adddev: function () { sheet('<h2>של מי המכשיר?</h2><p class="note">אחר כך אפשר לשנות בדיוק מה הוא רואה.</p>' + [['home', 'הבית', 'אם אתה כותב עכשיו, מתי אתה מסיים, וגם לשנות את השעה'], ['buyer', 'הקונה', 'איפה הספר עומד ומה נכתב החודש, בלי שעות'], ['other', 'מישהו אחר', 'אני אבחר מה הוא רואה'], ['mine', 'עוד מכשיר שלי', 'רואה הכול, וגם רושם ומתקן']].map(function (x) { return '<button class="pick" data-a="newdev" data-v="' + x[0] + '"><b>' + x[1] + '</b><span>' + x[2] + '</span></button>'; }).join('') + '<button class="btn" data-a="close">ביטול</button>'); },
    newdev: function (v) {
      if (v === 'mine') { if (S.code) return A.hand(S.code); close(); busy = 'mine'; toast('רגע, מתחבר…'); return N.createGroup(); }
      if (K.members.length >= 20) return toast('אפשר עד 20 מכשירים'); devForm({ c: newCode(), name: v === 'home' ? 'הבית' : v === 'buyer' ? 'הקונה' : '', p: v === 'home' ? { now: true, end: true, today: true } : v === 'buyer' ? { month: true, book: true } : {} }, true);
    },
    dev: function (c) { var m = K.members.filter(function (x) { return x.c === c; })[0]; if (m) devForm(m); },
    deldev: function (c) { close(); saveConf(function (k) { k.members = k.members.filter(function (x) { return x.c !== c; }); }); toast('המכשיר הוסר, והוא לא יראה יותר כלום'); },
    hand: function (c) { sheet('<h2>לחבר את המכשיר</h2><p class="note">' + (c ? c === S.code ? S.site ? 'פותחים בו את אותו קישור, לוחצים "כבר יש לי קוד", ומקלידים. הקוד הזה נותן גישה להכול, ולכן הוא רק למכשיר שלך.' : 'מתקינים בו את האפליקציה, בוחרים "מכשיר לצפייה", ומקלידים את הקוד. הקוד הזה נותן גישה להכול, ולכן הוא רק למכשיר שלך.' : 'שולחים קישור. הוא פותח דף אינטרנט שמראה רק מה שבחרת, בלי להתקין כלום, וגם באייפון ובמחשב. מי שיש לו את האפליקציה יכול להקליד בה את הקוד.' : 'אין אינטרנט כרגע, ולכן מחברים מקרוב. המכשיר שיחובר יראה הכול ויוכל גם לרשום.') + '</p>' + (c ? '<div class="code">' + code4(c) + '</div><button class="btn main" data-a="share" data-v="' + c + '">' + (c === S.code ? 'לשלוח את הקוד' : 'לשלוח קישור') + '</button>' : '') + ways('nearhost', c) + '<button class="btn" data-a="close">סגירה</button>'); },
    /* אפשר לחבר בכל שלב, גם באמצע כתיבה או הפסקה */
    wifi: function () { sheet('<h2>איזה מכשיר לחבר?</h2><p class="note">החיבור לא עוצר את השעון, וגם לא את ההפסקה.</p>' + K.members.map(function (m) { return '<button class="pick" data-a="hand" data-v="' + m.c + '"><b>' + esc(m.name) + '</b><span>' + what(m.p) + '</span></button>'; }).join('') + '<button class="pick" data-a="newdev" data-v="mine"><b>מכשיר שלי או טאבלט הכתיבה</b><span>רואה הכול, וגם רושם ומתקן</span></button><button class="btn" data-a="adddev">מכשיר חדש של מישהו אחר</button><button class="btn" data-a="close">סגירה</button>'); },
    nearhost: function (v) { host = v; v = v.split('|'); sheet('<h2>רגע, מכין את החיבור</h2><p class="note">אם קופצת בקשה, מאשרים אותה.</p><button class="btn" data-a="nearoff">ביטול</button>'); N.nearHost(v[0], v[1]); },
    nearfind: function (v) { v = v.split('|')[0]; near = { way: v, list: near && near.way === v ? near.list : [], on: true }; nearList(); N.nearFind(v); },
    nearjoin: function (a) { near.busy = a; near.err = near.why = ''; near.on = false; busy = 'near'; nearList(); N.nearJoin(near.way, a); },
    nearclose: function () { near = null; busy = ''; N.nearStop(); close(); },
    nearoff: function () { host = ''; N.nearStop(); close(); }, wifion: function () { N.wifiOn(); }, placeon: function () { N.placeOn(); },
    inv: function (v) { inv = v; render(); },
    span: function (v) { span = v; render(); },
    plan: function () {
      var q = planOf(), w = q ? q.w : cur(), was = K.plan, f = function (i, l, v) { return '<label class="lb">' + l + '<input id="' + i + '" value="' + esc(v) + '" inputmode="numeric" maxlength="4"></label>'; };
      ask({
        title: 'מתי רוצים לסיים?', note: 'הספירה היא של ' + esc(w.plural) + ', ' + w.lines + ' שורות כל אחד.', value: q ? q.p.total : w.id === 'amud' ? 245 : '', head: 'כמה ' + esc(w.plural) + ' יש בסך הכל',
        fields: f('p2', 'כמה ' + esc(w.plural) + ' שלמים כבר גמורים', q ? q.s.units : C.position(S.entries, w).line ? '' : 0) + '<div class="lb">עד איזה תאריך</div>' + picker('p3', { sel: q ? q.p.to : '', min: C.shift(now(), 1) }),
        extra: was ? '<button class="btn bad" data-a="noplan">לבטל את תאריך הסיום</button>' : '',
        save: function (v) {
          var n = num(v, 1, 5000), d = num($('p2').value.trim() || '0', 0, 5000), to = $('p3').value;
          if (!n) return bad('כמה ' + w.plural + ' יש בסך הכל?'); if (d === null || d >= n) return bad('מה שכבר גמור צריך להיות פחות מ-' + n);
          if (!/^\d{4}-\d\d-\d\d$/.test(to) || to <= now()) return bad('צריך תאריך אחרי היום'); if (!C.workdays(now(), to, K) || to > C.shift(now(), 5500)) return bad('התאריך הזה רחוק מדי');
          close(); saveConf(function (c) {
            // שינוי תאריך בלבד שומר את הדרך שכבר נעשתה
            if (q && d === q.s.units) { c.plan.total = n; c.plan.to = to; } else c.plan = C.plan(S.entries, w, n, d, to, now());
          }); toast('נקבע. צריך ' + lines(planOf().s.need) + ' ביום כתיבה רגיל');
        }
      });
    },
    noplan: function () { var was = K.plan; close(); saveConf(function (c) { c.plan = null; }); toast('תאריך הסיום בוטל', function () { saveConf(function (c) { c.plan = was; }); }); },
    ref: function (v) { refDay = v; render(); }, mwork: function (v) { monthWork = v; render(); }, goto: function (v) { step = +v; render(); },
    month: function (v) { step = Math.min(0, step + +v); render(); },
    why: function (k) {
      k = k || now(); shown = null;
      sheet('<h2>מה עיכב ' + (k === now() ? 'היום' : k === C.shift(now(), -1) ? 'אתמול' : 'ב' + shortName(k)) + '?</h2><p class="note">התשובה נשארת רק בטלפון הזה, ומופיעה בסיכום של הבוקר יחד עם טיפ.</p><div class="reasons">' + Object.keys(X.reasons).map(function (c) { return '<button class="btn" data-a="because" data-v="' + k + '|' + c + '">' + X.reasons[c].name + '</button>'; }).join('') + '<button class="btn" data-a="because" data-v="' + k + '|other">משהו אחר</button></div><button class="btn plain" data-a="close">לא עכשיו</button>');
    },
    because: function (v) {
      var k = v.split('|')[0], c = v.split('|')[1], save = function (r) { var y = {}, lim = C.shift(now(), -60); Object.keys(S.whys || {}).forEach(function (d) { if (d >= lim) y[d] = S.whys[d]; }); y[k] = r; close(); set({ whys: y }); toast('נרשם. הטיפ מחכה לך כאן, וגם בסיכום של הבוקר'); };
      if (c === 'other') ask({ title: 'מה עיכב?', words: true, save: function (t) { if (!t) return bad('כותבים כאן כמה מילים'); save({ c: 'other', t: t }); } }); else save({ c: c });
    },
    cheer: function () { N.share(fresh('writer')); },
    hear: function () {
      var t = $('praise') && $('praise').textContent; if (!t) return; N.speak(t, 1);
      setTimeout(function () { if (N.voice && N.voice() === 2) toast('בטלפון הזה אין קול עברי. מתקינים "Speech Services by Google" ומורידים בו עברית'); }, 2500);
    },
    another: function () { said.key = ''; render(); },
    pin: function () { N.pin(); },
    work: function (id) {
      var w = C.work(K, id) || { name: '', plural: '', lines: '', price: 0 }, f = function (i, l, v, m) { return '<label class="lb">' + l + '<input id="' + i + '" value="' + esc(v) + '"' + (m ? ' inputmode="numeric" maxlength="6"' : ' maxlength="20"') + '></label>'; };
      ask({
        title: id ? esc(w.name) : 'סוג חדש', words: true, value: w.name, note: 'שם, ואחריו כמה שורות יש בכל אחד. למשל: מגילה, מגילות, 28.',
        fields: f('w2', 'ברבים', w.plural) + f('w3', 'כמה שורות', w.lines, 1) + f('w5', 'כמה דקות לוקחת שורה (לא חובה)', w.mins || '', 1) + (pay() ? f('w4', 'כמה משלמים על כל אחד, בשקלים', w.price || '', 1) : ''),
        extra: id && K.works.length > 1 && !C.count(S.entries, id) && !(K.plan && K.plan.work === id) ? '<button class="btn bad" data-a="delwork" data-v="' + esc(id) + '">להסיר מהרשימה</button>' : '',
        save: function (v) {
          var pl = $('w2').value.trim(), n = num($('w3').value.trim(), 1, 500), pr = $('w4') ? num($('w4').value.trim().replace(/,/g, '') || '0', 0, 999999) : w.price;
          if (!v || !pl) return bad('צריך שם ביחיד וברבים'); if (!n) return bad('כמה שורות? מספר בין 1 ל-500'); if (pr === null) return bad('המחיר צריך להיות מספר שלם');
          var mi = $('w5').value.trim().replace(',', '.'); if (mi && !(/^\d{1,3}(\.\d+)?$/.test(mi) && +mi > 0)) return bad('דקות לשורה: מספר כמו 4 או 4.5');
          close(); saveConf(function (c) {
            var x = C.work(c, id); if (!x) { x = { id: 'w' + Date.now().toString(36), off: 0 }; c.works.push(x); }
            else if (x.lines !== n) { var line = Math.min(C.position(S.entries, x).line, n - 1); var pl0 = c.plan && c.plan.work === id && C.status(S.entries, x, c.plan, now(), K).units; x.off = C.mod(line - C.count(S.entries, id), n); x.lines = n; x.aside = []; x.moves = []; x.tik = null; if (c.plan && c.plan.work === id) c.plan = C.plan(S.entries, x, c.plan.total, pl0, c.plan.to, now()); }
            x.name = v; x.plural = pl; x.lines = n; x.price = pr; x.mins = +mi || 0;
          });
        }
      });
    },
    delwork: function (id) { close(); saveConf(function (c) { c.works = c.works.filter(function (w) { return w.id !== id; }); if (c.cur === id) c.cur = c.works[0].id; }); },
    start0: function () { ask({ title: 'באיזה יום מתחיל חודש המשכורת?', note: 'מ-1 עד 28. למשל 10, אם המשכורת היא מהעשירי עד התשיעי.', value: K.start, save: function (v) { var n = num(v, 1, 28); if (!n) return bad('צריך מספר בין 1 ל-28'); close(); saveConf(function (c) { c.start = n; }); } }); },
    other: function (k) { ask({ title: 'כמה שורות?', note: name(k) + (K.works.length > 1 ? ', ' + esc(cur().name) : ''), save: function (v) { var n = num(v, 1); if (!n) return bad('צריך מספר בין 1 ל-2000'); close(); add(k, n); } }); },
    missing: function () { ask({ title: 'שורות ליום אחר', note: K.works.length > 1 ? 'יירשם ל' + esc(cur().name) + '.' : '', date: now(), save: function (v) { var n = num(v, 1), k = $('d').value; if (!/^\d{4}-\d\d-\d\d$/.test(k) || k > now()) return bad('צריך תאריך של היום או מוקדם יותר'); if (!n) return bad('צריך מספר בין 1 ל-2000'); close(); add(k, n); } }); },
    edit: function (id) {
      var e = S.entries.concat(S.time).filter(function (x) { return x.id === id; })[0]; if (!e || S.member) return; var t = C.isTime(e), top = t ? 1200 : 2000;
      ask({ title: t ? 'תיקון זמן הכתיבה' : 'תיקון הרישום', note: name(e.day) + ', ' + clock(e.at), head: t ? 'כמה דקות' : '', value: e.lines, extra: '<button class="btn bad" data-a="del" data-v="' + esc(id) + '">מחיקה</button>', save: function (v) { var n = num(v, 1, top); if (!n) return bad('צריך מספר בין 1 ל-' + top); N.edit(id, n); close(); refresh(); } });
    },
    del: function (id) { N.remove(id, true); close(); refresh(); toast('הרישום נמחק', function () { N.remove(id, false); }); },
    day: day, close: close,
    export: function () { N.export(); },
    backup: function () { N.backup(); }, restorepick: function () { N.restorePick(); }, restore: function () { close(); toast('משחזר…'); N.restore(); },
    sw: function (k) { if (k === 'showPay' || k === 'showTime') return saveConf(function (c) { c[k] = !c[k]; }); var o = {}; o[k] = !S[k]; set(o); [].forEach.call(document.querySelectorAll('#sheet .sw[data-v="' + k + '"]'), function (b) { b.setAttribute('aria-checked', !!S[k]); }); if (k === 'quiet' && S.quiet && !S.canQuiet) N.allowQuiet(); if (k === 'focus' && S.focus && !S.canFocus) N.allowFocus(); if ((k === 'asker' && S.asker || k === 'watch' && S.watch) && !S.canNotify) N.askPermission(); },
    perm: function () { N.askPermission(); }, battery: function () { N.battery(); },
    test: function () { N.test(); toast('ההתראה קפצה. מה שתלחץ בה יירשם באמת'); },
    deltime: function (t) { if (S.times.length === 1) return toast('צריך להישאר לפחות שעה אחת'); var old = S.times; set({ times: old.filter(function (x) { return x !== t; }) }); toast('השעה ' + t + ' הוסרה', function () { N.set(JSON.stringify({ times: old })); }); },
    addtime: function () { ask({ title: 'באיזו שעה לשאול?', type: 'time', save: function (v) { if (!/^\d\d:\d\d$/.test(v)) return bad('צריך לבחור שעה'); close(); if (S.times.indexOf(v) < 0) set({ times: S.times.concat(v).sort() }); } }); },
    brieftime: function () { ask({ title: 'באיזו שעה לשלוח את הסיכום?', type: 'time', value: S.briefTime, save: function (v) { if (!/^\d\d:\d\d$/.test(v)) return bad('צריך לבחור שעה'); close(); set({ briefTime: v }); } }); },
    recaptime: function () { ask({ title: 'באיזו שעה לסכם את היום?', type: 'time', value: S.recapTime, save: function (v) { if (!/^\d\d:\d\d$/.test(v)) return bad('צריך לבחור שעה'); close(); set({ recapTime: v }); } }); },
    amount: function (i) { ask({ title: 'איזה מספר יהיה בכפתור?', value: S.amounts[i], save: function (v) { var n = num(v, 1), a = S.amounts.slice(); if (!n) return bad('צריך מספר בין 1 ל-2000'); a[i] = n; close(); set({ amounts: a }); } }); },
    goal: function () { ask({ title: 'כמה שורות ביום רגיל?', note: 'היעד משותף לכל המכשירים. 0 מבטל אותו.', value: S.goal, save: function (v) { var n = num(v, 0); if (n === null) return bad('צריך מספר בין 0 ל-2000'); close(); set({ goal: n }); } }); },
    openeye: function () { N.eyeMode(true); },
    opendesk: function () { N.set('{"desk":true,"ready":true,"viewer":false,"asker":false}'); N.open('desk.html'); },
    mycode: function () { sheet('<h2>הקוד האישי שלך</h2><p>שומרים אותו במקום בטוח. אם הדפדפן נמחק או שמחליפים מכשיר, פותחים את אותו קישור, לוחצים "כבר יש לי קוד", והכול חוזר.</p><div class="code">' + code4(S.code) + '</div><p class="note">מי שיש לו את הקוד רואה ומשנה הכול, ולכן לא נותנים אותו לאף אחד.</p><button class="btn main" data-a="share" data-v="' + S.code + '">לשלוח לעצמי</button><button class="btn" data-a="close">שמרתי, להמשיך</button><p class="note">כדאי להוסיף את הדף למסך הבית, מהתפריט של הדפדפן. אז הוא נפתח כמו אפליקציה.</p>'); },
    start: function (v) { if (S.site) { set({ ready: true }); return A.mycode(); } set({ ready: true, asker: v === '1', viewer: v !== '1' }); if (v === '1') N.askPermission(); else { N.askPermission(); tab = 'settings'; render(); A.join(); } },
    join: function () { ask({ title: 'מה הקוד?', note: S.site ? 'הקוד האישי שקיבלת בפעם הראשונה. הוא מופיע גם במכשיר השני: הגדרות, מכשירים.' : 'הקוד מופיע בטלפון של הסופר: הגדרות, מכשירים.', code: true, ok: 'חיבור', extra: ways('nearfind', ''), save: function (v) { v = v.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (v.length !== 12) return bad('בקוד יש 12 אותיות ומספרים'); bad('רגע, מתחבר…'); busy = 'join'; N.join(v); } }); },
    /* קישור רק לקוד אישי. הקוד המלא נותן גישה להכול, ולכן הוא לא נכנס לקישור */
    share: function (c) { N.share(c === S.code ? 'הקוד לאפליקציה "מעקב שורות": ' + code4(c) : 'הקישור למעקב הכתיבה: ' + VIEW + c + '\nהוא נפתח מיד, גם בלי האפליקציה. הקישור אישי, ולא מעבירים אותו הלאה.\nלמי שיש את האפליקציה, הקוד הוא: ' + code4(c)); },
    /* הגיעו מקישור צפייה, והאפליקציה מותקנת */
    linkjoin: function (c) { set({ ready: true, asker: false, viewer: true }); toast('רגע, מתחבר…'); busy = 'link'; N.join(c); },
    leave: function () { sheet('<h2>לנתק את המכשיר הזה?</h2><p class="note">השורות שכבר כאן יישארו, אבל הוא לא יתעדכן יותר. כדי לחבר אותו שוב צריך קוד' + (S.code ? ': <bdi>' + codeText() + '</bdi>' : ' מהסופר.') + '</p><button class="btn bad" data-a="leave2">לנתק</button><button class="btn" data-a="close">ביטול</button>'); },
    leave2: function () { N.leave(); close(); refresh(); }
  };
  /* התיקון: אותו חלון כמו בטאבלט */
  A.tikn = function (v) { var m = tikMany(), n = +v > 0 ? (m < 3 ? m + 1 : m < 5 ? 5 : m + 5) : (m <= 3 ? m - 1 : m <= 5 ? 3 : m - 5); keep('tik3', Math.max(1, Math.min(42, n))); render(); };
  TK.wire(A, { sheet: function (h) { shown = null; sheet(h + '<button class="btn plain" data-a="close">סגירה</button>'); }, get: function () { var w = cur(); var g = tikAim(), v = g && C.speed(S.entries, S.time, w, now()); return { w: w, total: tikTotal(w), to: g, say: v ? about(g.n * v) : '' }; }, may: function () { return !S.viewer; }, upto: function (p, l) { saveConf(function (c) { c.upTo = p ? { w: cur().id, p: p, l: l } : null; }); toast(p ? 'סומן: עד ' + TK.title({ p: p, l: l }) : 'חזרנו ליעד של היום'); }, set: function (p, l) {
    var w = cur(), z = JSON.parse(JSON.stringify({ off: w.off, tik: w.tik || null })); if (S.viewer) return toast('את המקום קובעים בטלפון של הסופר'); close(); saveConf(function (c) { var y = C.work(c, w.id); y.off = C.relocate(S.entries, y, l - 1); TK.put(y, C.count(S.entries, y.id) + y.off, p); });
    toast('עכשיו: ' + TK.title({ p: p, l: l }), function () { saveConf(function (c) { var y = C.work(c, w.id); y.off = z.off; y.tik = z.tik; }); });
  } });
  function hit(e) { var b = e.target.closest && e.target.closest('[data-a]'); if (b && !b.disabled) { if (held && Date.now() - held < 900) { held = 0; return true; } A[b.getAttribute('data-a')](b.getAttribute('data-v'), b); return true; } }
  function scrub(e) {
    var c = e.target.closest && e.target.closest('#chart'); if (!c) return;
    var r = c.getBoundingClientRect(), t = e.touches ? e.touches[0] : e, vb = c.viewBox.baseVal.width, l = +c.getAttribute('data-l'), h0 = +c.getAttribute('data-h0'), h1 = +c.getAttribute('data-h1');
    var h = Math.round(h0 + ((t.clientX - r.left) / r.width * vb - l) / (vb - l - 8) * (h1 - h0)); h = Math.max(h0, Math.min(h1, h));
    if (h !== hour) { hour = h; render(); }
  }
  document.addEventListener('click', function (e) { if (e.target === $('sheet')) return close(); if (!hit(e)) scrub(e); });
  document.addEventListener('touchstart', scrub, { passive: true });
  /* לחיצה ארוכה על כפתור הכתיבה פותחת את הטיימר */
  document.addEventListener('touchstart', function (e) { var b = e.target.closest && e.target.closest('[data-hold]'); clearTimeout(holdT); if (b) holdT = setTimeout(function () { held = Date.now(); if (navigator.vibrate) navigator.vibrate(15); A[b.getAttribute('data-hold')]('', b); }, 450); }, { passive: true });
  ['touchend', 'touchmove', 'touchcancel'].forEach(function (n) { document.addEventListener(n, function () { clearTimeout(holdT); if (held) held = Date.now(); }, { passive: true }); });
  document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('[data-hold]')) e.preventDefault(); });
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.tagName === 'rect') { e.preventDefault(); hit(e); } if (e.key === 'Escape' && !$('sheet').hidden) close(); });
  document.addEventListener('input', function (e) { if (e.target.id === 'find') { find = e.target.value; render(); } });
  document.addEventListener('submit', function (e) { e.preventDefault(); if (onSave) onSave($('f').value.trim()); });
  window.Bot.start({ esc: esc, act: function (a, v) { var f = { till: A.till, time: A.timer, tools: A.tools, brk: A.brk, say: A.say }[a]; if (f) f(a === 'till' ? v : undefined); }, ctx: function () {
    var own = !S.member, p = S.p || {}, all = own || p.month || p.book || p.pay; return { C: C, T: window.Tools, K: K, es: S.entries, ts: S.time, now: Date.now(), goal: own || p.today ? goalOf(now()) : 0, writer: own && !S.viewer, name: String((S.member ? p.w : K.writer) || '').trim(), see: { now: own || p.now, lines: own || p.today || all, all: all, pay: own || p.pay }, sess: sess(), look: look(), talk: talk(), avg: 0 };
  } });
  window.goBack = function () { if (window.Bot.close()) return true; if (!$('sheet').hidden) { close(); return true; } if (S.ready && tab === 'settings' && (setIn || find)) { A.setback(); return true; } if (S.ready && tab !== 'today') { A.tab('today'); return true; } return false; };
  function wanted() {
    var w = N.takeOpen(), c = /^join:([A-Z2-9]{12})$/.exec(w || '');
    if (c) { if (S.member || S.code || S.ready && !S.viewer) toast(S.member || S.viewer ? 'המכשיר הזה כבר מחובר' : 'זה הטלפון של הסופר. הקישור מיועד למי שצופה'); else sheet('<h2>להתחבר לסופר?</h2><p>המכשיר הזה יהיה מכשיר לצפייה, ויראה מה שהסופר בחר בשבילו.</p><button class="btn main" data-a="linkjoin" data-v="' + c[1] + '">להתחבר</button><button class="btn" data-a="close">ביטול</button>'); return true; }
    if (!w || !S.ready) return; tab = w === 'week' || w === 'month' ? 'month' : 'today'; step = 0; render(); window.scrollTo(0, 0); if (w === 'month') return true; if (w === 'week') A.week(); else if (w === 'timer') A.timer(); else if (!S.viewer) A.why(); return true; }
  window.onNative = function (ev, d) {
    if (ev === 'card') {
      if (d === 'ok') { close(); refresh(); return toast('הכרטיס חובר. מרימים, ומניחים שוב כדי להתחיל לכתוב'); }
      if (d === 'none') { close(); return toast('אין בטלפון הזה קורא כרטיסים'); }
      if (d === 'off') return sheet('<h2>קורא הכרטיסים כבוי</h2><p class="note">מדליקים את NFC בהגדרות הטלפון, וחוזרים לכאן.</p><button class="btn main" data-a="nfcon">להגדרות</button><button class="btn" data-a="close">ביטול</button>');
      if ($('cardt')) $('cardt').textContent = d === 'again' ? 'נקלט. עכשיו מרימים, ומצמידים שוב.' : 'המספר של הכרטיס הזה מתחלף בכל פעם, ולכן הוא לא מתאים. נסה כרטיס אחר, או הצמד שוב.'; return;
    }
    if (ev === 'toast') return toast(d);
    if (ev === 'folder') { refresh(); return d ? sheet('<h2>זו לא התיקייה של ווטסאפ</h2><p>כשהמסך נפתח הוא כבר עומד במקום הנכון, בתיקייה Media. לא נכנסים לתיקייה אחרת, ורק לוחצים למטה על "שימוש בתיקייה הזו".</p><button class="btn main" data-a="voicedir">לנסות שוב</button><button class="btn" data-a="close">סגירה</button>') : toast('מאושר. עכשיו אפשר לשמוע הקלטות בטאבלט'); }
    if (ev === 'wrist') { d = JSON.parse(d); if (wr) { wr.list = wr.list.filter(function (x) { if (x.a === d.a) { d.ok = d.ok || x.ok; d.n = d.n || x.n; } return x.a !== d.a; }).concat(d); wristList(); } return; }
    if (ev === 'wristend') { if (wr) { wr.on = false; wristList(); } return; }
    if (ev === 'wrists') { wrSay = ''; brVer++; load(); render(); return tab === 'settings' && setIn === 'brain' ? toast(d === 'ok' ? 'הנתונים מהשעון התקבלו' : WHY[d] || 'לא הצליח. מנסים שוב') : undefined; }
    if (ev === 'weather') { brVer++; load(); render(); return d ? toast('מזג האוויר לא התקבל. ננסה שוב כשיהיה אינטרנט') : undefined; }
    if (ev === 'nearfail' && (wr || wrSay)) { wr = null; wrSay = ''; render(); return sheet('<h2>השעון עוד לא חובר</h2><p>' + (WHY[d] || nearErr(d, 'bt')) + '</p>' + fixBtn(d) + '<button class="btn" data-a="wristfind">לנסות שוב</button><button class="btn plain" data-a="close">סגירה</button>'); }
    if (ev === 'updating') { upd = /^\d+$/.test(d) ? 'מוריד… ' + d + '%' : UPD[d] || ''; if (d === 'found') { load(); render(); } if (!updDraw() && upd) toast(upd); return; }
    if (ev === 'pushed') { refresh(); return d ? toast(d === 'flavor' ? 'במכשיר השני מותקנת הגרסה המלאה וכאן הקלה. מתחברים לרגע לאינטרנט, ולוחצים שוב' : 'לא הצליח. מנסים שוב') : undefined; }
    if (ev === 'backed') { refresh(); return toast(d ? 'הגיבוי לא נשמר. מנסים תיקייה אחרת' : 'הגיבוי נשמר'); }
    if (ev === 'restored') { refresh(); return toast(d ? 'השחזור לא הצליח. שום דבר לא השתנה' : S.ready ? 'השחזור הסתיים' : 'השחזור הסתיים. עכשיו בוחרים מה המכשיר הזה'); }
    if (ev === 'backup') {
      if (d === 'bad' || d === 'fail') return sheet('<h2>' + (d === 'bad' ? 'זה לא קובץ גיבוי' : 'הקובץ לא נפתח') + '</h2><p class="note">' + (d === 'bad' ? 'צריך קובץ שנשמר מכאן. השם שלו מתחיל ב"גיבוי-מעקב-שורות".' : 'אפשר לנסות להעתיק אותו קודם לתיקיית ההורדות.') + '</p><button class="btn main" data-a="restorepick">לבחור קובץ אחר</button><button class="btn" data-a="close">סגירה</button>');
      d = JSON.parse(d); return sheet('<h2>לשחזר מהגיבוי?</h2><p>הגיבוי נשמר ' + name(C.key(new Date(d.at))) + ', ' + clock(d.at) + '.' + (d.from ? ' יש בו ' + lines(d.lines) + (d.from === d.to ? ', מ' + name(d.from) : ', מ' + name(d.from) + ' עד ' + name(d.to)) + '.' : ' אין בו שורות.') + '</p><p class="note">' + (d.miss ? 'במכשיר הזה חסרות ' + lines(d.miss) + ', והן יתווספו.' : 'כל השורות שבו כבר נמצאות כאן.') + ' שום דבר לא נמחק, ושורות שמחקת כאן לא חוזרות.</p><button class="btn main" data-a="restore">לשחזר</button><button class="btn" data-a="close">ביטול</button>');
    }
    if (ev === 'msgs') { var same = d === lastMsgs && !(S.msgs || []).some(function (m) { return m.wait; }); lastMsgs = d; if (same) return; } // בלי לקרוא את כל הנתונים כל כמה שניות
    if (ev === 'near') { d = JSON.parse(d); if (near && d.n) { near.list = near.list.filter(function (x) { return x.a !== d.a; }).concat(d); nearList(); } return; }
    if (ev === 'said') {
      if (!d || d === 'later') { close(); refresh(); return toast(d ? 'ההודעה נשמרה, ותעבור ברגע שיהיה חיבור' : 'ההודעה נשלחה'); }
      if ($('ok') && $('e')) { $('ok').disabled = false; $('ok').textContent = 'לשלוח שוב'; bad(d === 'refused' ? 'הסופר לא אישר הודעות מהמכשיר הזה' : d === 'too_many' ? 'נשלחו הרבה הודעות. אפשר לנסות שוב בעוד דקה' : 'ההודעה לא נשלחה. מנסים שוב'); } return;
    }
    if (ev === 'nearend') { if (near) { near.on = false; nearList(); } return; }
    if (ev === 'nearfail') {
      if (near) { near.on = false; near.why = d; near.err = nearErr(d, near.way); return nearList(); }
      if (host) sheet('<h2>עוד לא מחובר</h2><p>' + nearErr(d, host.slice(0, 2)) + '</p>' + fixBtn(d) + '<button class="btn" data-a="nearhost" data-v="' + host + '">לנסות שוב</button><button class="btn" data-a="nearoff">סגירה</button>');
      return;
    }
    if (ev === 'nearhost') {
      if (!host) return; load(); var hw = WAY[host.slice(0, 2)];
      return sheet('<h2>ממתין למכשיר השני</h2><p>במכשיר השני פותחים את האפליקציה, בוחרים "מכשיר לצפייה", ואז "לחבר ב' + hw + '". בטאבלט הכתיבה זה בהגדרות.</p>' + (d ? '<p>שם המכשיר שיופיע שם: <b><bdi>' + esc(d) + '</bdi></b></p>' : '') + '<p class="note">יש שלוש דקות. כשתקפוץ כאן בקשת חיבור, מאשרים אותה.</p><button class="btn" data-a="nearoff">ביטול</button>');
    }
    if (ev === 'paired') { host = ''; close(); refresh(); return toast('המכשיר חובר: ' + d); }
    if (ev === 'tilehelp') return sheet('<h2>להוסיף לווילון</h2><p>מושכים את המסך מלמעלה פעמיים, לוחצים על העיפרון, וגוררים את "להתחיל לכתוב" למעלה.</p><button class="btn" data-a="close">הבנתי</button>');
    if (ev === 'end') { toast(d === 'refused' ? 'אי אפשר לשנות עכשיו. אולי הוא כבר סיים' : d ? 'לא הצלחתי להגיע לטלפון שלו. נסה שוב עוד רגע' : 'שעת הסיום עודכנה'); failed = d === 'offline'; return refresh(); }
    if (ev === 'group') {
      var was = busy; busy = '';
      var m = !d ? '' : d === 'offline' ? 'אין חיבור לאינטרנט, או שהענן לא עונה. נסה שוב עוד רגע.' : d === 'no_group' ? 'הקוד הזה לא מוכר. בדוק שוב את האותיות.' : d === 'near' ? 'החיבור לא הצליח. בודקים שהטלפון של הסופר קרוב, ושנלחץ שם אותו סוג חיבור.' : d === 'other' ? 'המכשיר הזה כבר מחובר לטלפון אחר. קודם מנתקים אותו בהגדרות.' : d === 'closed' ? 'בטלפון של הסופר צריך קודם ללחוץ על אותו סוג חיבור.' : 'החיבור לא הצליח. נסה שוב.';
      if (was === 'member') { load(); render(); return m ? toast('אין אינטרנט כרגע. בקוד אפשר יהיה להתחבר כשיהיה, ומקרוב אפשר כבר עכשיו') : undefined; }
      if (was === 'mine') { refresh(); return d === 'offline' ? A.hand('') : m ? toast(m) : A.hand(S.code); }
      if (was === 'near') { if (m) { if (near) { near.busy = ''; near.err = m; nearList(); } return; } near = null; close(); tab = 'today'; }
      if (was === 'link') { close(); if (m) { set({ ready: false }); return toast(m); } tab = 'today'; }
      else if (was === 'join') { if (m) { if ($('e')) bad(m); return; } close(); tab = 'today'; } else err = m;
      if (!m) { failed = false; toast('המכשיר מחובר'); }
      return refresh();
    }
    if (ev === 'sync') failed = !!d && d !== 'no_group';
    var s = N.state(); // מציירים מחדש רק כשמשהו השתנה, ולא בזמן הקלדה
    if (s !== last || ev === 'sync') { last = s; parse(s); render(); if (shown) day(shown); }
    wanted();
  };
  setInterval(function () { if ((K.run || S.member) && $('sheet').hidden && !document.hidden) render(); }, 10000);
  setInterval(flow, 1000); setInterval(dusk, 60000);
  setInterval(function () { if (talk()) N.msgs(0); }, 6000);
  load(); last = raw; render(); if (wanted()) $('intro').style.display = 'none'; else window.Scene.intro();
})();
