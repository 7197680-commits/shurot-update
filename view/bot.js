/* העוזר: שיחה קצרה בעברית על הכתיבה. עובד בלי אינטרנט ובלי לשלוח כלום לשום מקום. הכול מחושב ממה שיש במכשיר,
   ולכן מכשיר צפייה מקבל תשובה רק על מה שהסופר הרשה לו לראות. הוא מזהה שאלות לפי מילים, ולא ממציא: כשהוא לא מבין הוא אומר את זה.
   answer(q, x) מחזיר { t: תשובה, go: [{ a, v, t }] כפתורים, more: [שאלות המשך], id }. נבדק ב-tests/bot.js
   x: { C, T, K, es, ts, now, goal, writer: זה הסופר עצמו, name, see: { now, lines, all, pay }, sess, look, avg: מילישניות לשורה בטאבלט, desk, last: הנושא הקודם } */
(function (root) {
  'use strict';
  var turn = 0;
  function pick(a) { return a[turn++ % a.length]; }
  function lines(n) { return n === 1 ? 'שורה אחת' : n === 2 ? 'שתי שורות' : n + ' שורות'; }
  function left(n) { return n === 1 ? 'נשארה שורה אחת' : 'נשארו ' + lines(n); }
  function dur(m) {
    m = Math.max(1, Math.round(m)); if (m < 60) return m === 1 ? 'דקה' : m === 2 ? 'שתי דקות' : m + ' דקות';
    var h = Math.floor(m / 60), r = m % 60; return (h === 1 ? 'שעה' : h === 2 ? 'שעתיים' : h + ' שעות') + (r === 30 ? ' וחצי' : r ? ' ו-' + (r === 1 ? 'דקה' : r + ' דקות') : '');
  }
  function money(n) { return '₪' + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ','); }
  function clean(q) { return ' ' + String(q).replace(/[\u0591-\u05C7]/g, '').replace(/[?!.,;:"'׳״()\-–]/g, ' ').replace(/\s+/g, ' ').trim() + ' '; }
  function hhmm(C, t) { var d = new Date(t); return C.two(d.getHours()) + ':' + C.two(d.getMinutes()); }

  /* מה שידוע עכשיו, פעם אחת לכל שאלה */
  function know(x) {
    var C = x.C, k = C.key(new Date(x.now)), w = C.work(x.K, x.K.run && x.K.run.work || x.K.cur) || C.work(x.K, x.K.cur), pos = C.position(x.es, w), r = x.K.run, l = x.look, live = !!(l && !l.over);
    var p = x.avg ? x.avg / 6e4 : C.speed(x.es, x.ts, w, k) || r && r.pace || 0;
    return { k: k, w: w, pos: pos, end: pos.line ? pos.left : w.lines, live: live, brk: live && l.on, l: l, p: p, n: C.totals(x.es)[k] || 0, who: x.writer ? '' : x.name || 'הסופר', of: function (d) { return C.totals(x.es)[d] || 0; } };
  }
  function near(m) { return 'בערך ' + dur(m >= 20 ? Math.round(m / 5) * 5 : m); }
  function say(x, t) { return x.talk ? [{ a: 'say', t: t }] : null; }
  function no(what) { return { t: 'את זה אני לא רואה במכשיר הזה. ' + what + ' אפשר לבקש מהסופר לפתוח את זה: בטלפון שלו, הגדרות, מכשירים.' }; }

  /* ---- התשובות ---- */
  function sessionText(x, f) {
    var s = x.sess, C = x.C; if (!s) return '';
    if (s.kind === 'aim') return s.left ? left(s.left) + ' עד ' + (s.page ? 'סוף ה' + s.name : 'שורה ' + s.line) + (s.ms ? ', ' + near(s.ms / 6e4) + '. זה יוצא ב-' + hhmm(C, x.now + s.ms) : '') + '.' : 'השורות של הכתיבה הזאת כבר נכתבו.';
    if (s.kind === 'end') return 'נשארו ' + dur(s.ms / 6e4) + ', עד ' + hhmm(C, f.l.end) + '. בקצב הזה נכנסות עוד ' + lines(s.left) + '.';
    return left(s.left) + ' ליעד של היום' + (s.ms ? ', ' + near(s.ms / 6e4) + ' של כתיבה' : '') + '.';
  }
  function status(x, f) {
    if (!x.see.now) return no('');
    var o = [], C = x.C;
    if (f.live) o.push((x.writer ? f.brk ? 'אתה בהפסקה עכשיו.' : 'אתה באמצע כתיבה, כבר ' + dur(f.l.done / 6e4) + '.' : f.who + (f.brk ? ' בהפסקה עכשיו.' : ' כותב עכשיו, כבר ' + dur(f.l.done / 6e4) + '.')), sessionText(x, f));
    else {
      var t = hhmm(C, x.now), b = C.planned(x.K, f.k).filter(function (y) { return y.to > t; })[0]; o.push(x.writer ? 'השעון לא פועל כרגע.' : f.who + ' לא כותב כרגע.');
      if (b) o.push('לפי השעות הרגילות, הכתיבה הבאה היום: ' + b.from + ' עד ' + b.to + '.');
    }
    if (x.see.lines && (!x.sess || x.sess.kind !== 'goal')) o.push('היום ' + (f.n ? 'נכתבו ' + lines(f.n) + (x.goal ? ' מתוך ' + x.goal : '') : 'עוד לא נרשמו שורות') + '.');
    return { t: o.filter(Boolean).join(' '), more: f.live ? ['מתי מסיימים?', x.writer ? 'איך הקצב שלי?' : 'אפשר להפריע לו?'] : ['כמה נכתב השבוע?', 'כמה זמן עד סוף העמוד?'] };
  }
  function finish(x, f) {
    if (!x.see.now) return no(''); if (!f.live) return x.writer ? toLine(x, f, 0) : status(x, f);
    if (f.brk) return { t: (x.writer ? 'אתה' : f.who) + ' בהפסקה' + (f.l.until > x.now ? ' עד ' + hhmm(x.C, f.l.until) : '') + ', ולכן השעון עומד. ' + sessionText(x, f) };
    var s = sessionText(x, f); return { t: s || 'עוד לא נקבע מתי מסיימים.', go: !s && x.writer ? [{ a: 'time', t: 'לקבוע' }] : null, more: ['כמה נכתב היום?', x.writer ? 'להפסיק עכשיו או להמשיך?' : 'אפשר להפריע לו?'] };
  }
  /* line = 0: עד סוף העמוד */
  function toLine(x, f, line) {
    if (!x.see.all) return x.sess ? { t: sessionText(x, f) } : no('');
    var C = x.C, w = f.w, page = !line || line === w.lines, n = page ? f.end : C.upLine(x.es, w, line), to = page ? 'סוף ה' + w.name : 'שורה ' + line;
    if (line > w.lines) return { t: 'ב' + w.name + ' יש ' + w.lines + ' שורות. אפשר לשאול על שורה עד ' + w.lines + '.' };
    if (!n) return { t: 'שורה ' + line + ' כבר כתובה. עכשיו עומדים אחרי שורה ' + f.pos.line + '.', more: ['כמה זמן עד סוף ה' + w.name + '?'] };
    var o = 'עד ' + to + ' יש ' + lines(n) + '.'; o += f.p ? ' בקצב ' + (x.writer ? 'שלך' : 'הרגיל') + ' זה ' + near(n * f.p) + (f.brk ? '' : ', ואם ממשיכים ברצף מגיעים ב-' + hhmm(C, x.now + n * f.p * 6e4)) + '.' : ' אחרי שתהיה כתיבה אחת עם השעון, אדע לומר גם כמה זמן זה.';
    return { t: o, go: x.writer ? [{ a: 'till', v: page ? '' : line, t: f.live ? 'לכתוב עד ' + to : 'להתחיל לכתוב עד ' + to }] : null };
  }
  function wrote(x, f, q) {
    if (!x.see.lines) return no(''); var C = x.C, sun = C.shift(f.k, -C.date(f.k).getDay()), y = C.shift(f.k, -1), a, m, i, days;
    if (/אתמול/.test(q)) { if (!x.see.all && f.of(y) === 0) return no(''); a = f.of(y); return { t: (a ? 'אתמול נכתבו ' + lines(a) + '.' : 'אתמול לא נרשמו שורות.') + (f.n ? ' היום כבר ' + f.n + '.' : ''), more: ['כמה נכתב השבוע?'] }; }
    if (/שבוע/.test(q)) { if (!x.see.all) return no(''); a = C.sum(x.es, sun, C.shift(sun, 7)); m = C.sum(x.es, C.shift(sun, -7), C.shift(f.k, -7)); i = C.goals(x.es, x.K, f.k).week; return { t: 'השבוע נכתבו ' + lines(a) + '.' + (m ? ' בשבוע שעבר, עד אותו יום: ' + m + '.' : '') + (i ? i.left ? ' ליעד השבועי ' + left(i.left) + '.' : ' והיעד השבועי הושג!' : ''), more: ['ומה עם החודש?'] }; }
    if (/חודש/.test(q)) { if (!x.see.all) return no(''); m = C.period(f.k, x.K.start); a = C.sum(x.es, m.from, m.to); return { t: 'החודש נכתבו ' + lines(a) + ', שהם ' + Math.round(a / f.w.lines * 10) / 10 + ' ' + f.w.plural + '.', more: x.see.pay ? ['כמה כסף נכנס החודש?'] : ['כמה נכתב השבוע?'] }; }
    days = C.daysBefore(x.es, f.k, 14); a = days.length ? C.mean(days.map(f.of)) : 0;
    return { t: (f.n ? 'היום נכתבו ' + lines(f.n) : 'היום עוד לא נרשמו שורות') + (x.goal ? f.n >= x.goal ? ', והיעד הושג!' : f.n ? ' מתוך ' + x.goal + ', כלומר ' + left(x.goal - f.n) + '.' : '. היעד: ' + x.goal + '.' : '.') + (a >= 1 && x.see.all ? ' יום רגיל אצל' + (x.writer ? 'ך' : 'ו') + ' הוא ' + Math.round(a) + '.' : ''), more: ['ואתמול?', 'כמה נכתב השבוע?'] };
  }
  function pace(x, f) {
    if (!x.see.all && !x.writer) return no(''); if (!f.p) return { t: 'עוד אין לי מדידה. אחרי כתיבה אחת עם השעון אדע לומר כמה זמן לוקחת שורה.' };
    var u = x.C.speed(x.es, x.ts, f.w, f.k), d = x.avg && u ? x.avg / 6e4 - u : 0, s = Math.round(f.p * 60), o = 'שורה לוקחת ' + (x.writer ? 'לך ' : 'לו ') + 'בערך ' + Math.floor(s / 60) + ':' + x.C.two(s % 60) + ' דקות, שהן ' + Math.max(1, Math.round(60 / f.p)) + ' שורות בשעה.';
    if (x.avg && u) o += Math.abs(d) < .15 ? ' זה הקצב הרגיל.' : d < 0 ? ' היום זה מהיר מהרגיל.' : ' היום זה קצת לאט מהרגיל, וגם זה בסדר. כתב יפה שווה יותר מעוד שורה.';
    return { t: o, more: ['איך להספיק יותר?', 'כמה זמן עד סוף ה' + f.w.name + '?'] };
  }
  function cash(x, f, q) {
    if (!x.see.pay) return no(''); if (!x.K.works.some(function (w) { return w.price; })) return { t: 'עוד לא נכתב מחיר. ברגע שכותבים כמה משלמים על ' + f.w.name + ', אוכל לחשב.' + (x.writer ? ' זה בטלפון: הגדרות, מה כותבים.' : '') };
    var C = x.C, m = C.period(f.k, x.K.start), a = C.income(x.es, x.K, f.k, C.shift(f.k, 1)), b = C.income(x.es, x.K, m.from, m.to), one = f.w.price / f.w.lines;
    return { t: /חודש/.test(q) ? 'החודש הצטברו ' + money(b) + '.' : 'היום נכנסו ' + money(a) + ', והחודש ' + money(b) + '.' + (one ? ' כל שורה שווה ' + money(one) + '.' : ''), more: ['כמה נכתב החודש?'] };
  }
  function goal(x, f) {
    if (!x.see.lines) return no(''); if (!x.goal) return { t: 'עוד לא נקבע יעד להיום.' + (x.writer ? ' בטאבלט נוגעים ב"שורות היום", ובטלפון: הגדרות, יעד יומי.' : '') };
    var n = x.goal - f.n; if (n <= 0) return { t: 'היעד של היום כבר הושג: ' + f.n + ' מתוך ' + x.goal + '. ' + pick(['יפה מאוד!', 'כל הכבוד!', 'אפשר לנשום.']) };
    var t = f.p ? n * f.p : 0, free = x.C.planned(x.K, f.k).reduce(function (s, b) { var c = hhmm(x.C, x.now), g = function (y) { return y.slice(0, 2) * 60 + +y.slice(3); }; return s + Math.max(0, g(b.to) - Math.max(g(b.from), g(c))); }, 0);
    return { t: left(n) + ' ליעד של ' + x.goal + (t ? ', ' + near(t) + ' של כתיבה' : '') + '.' + (t && free ? free >= t ? ' לפי השעות הרגילות של היום, זה נכנס.' : ' לפי השעות הרגילות של היום נשארו רק ' + dur(free) + ', אז צריך להוסיף קצת זמן או להוריד את היעד.' : ''), more: ['מתי מסיימים?'] };
  }
  function care(x) {
    if (!x.writer) return no(''); var a = x.K.tools || [], due, rest; if (!a.length) return { t: 'עוד אין תזכורות. אפשר להוסיף "להוסיף מים לדיו" כל שעתיים, ולראות את הזמן יורד על המסך.', go: [{ a: 'tools', t: 'להוסיף תזכורת' }] };
    due = x.T.due(x.K, x.es, x.ts, x.now); rest = a.filter(function (y) { return !due.some(function (z) { return z.id === y.id; }); }).slice(0, 4);
    return { t: (due.length ? 'הגיע הזמן: ' + due.map(function (y) { return y.name; }).join(', ') + '.' : 'הכול בסדר, אין משהו שהגיע זמנו.') + (rest.length ? '\n' + rest.map(function (y) { return y.name + ': ' + x.T.state(y, x.K, x.es, x.ts, x.now).text; }).join('\n') : ''), go: [{ a: 'tools', t: 'לפתוח את כלי הכתיבה' }] };
  }
  function book(x, f) {
    var p = x.K.plan, w = p && x.C.work(x.K, p.work), s; if (!w) return x.writer ? { t: 'עוד לא נקבע תאריך סיום לספר. קובעים בטלפון: הגדרות, תאריך סיום לספר.' } : no('');
    s = x.C.status(x.es, w, p, f.k, x.K); if (s.state === 'done') return { t: 'הכול נכתב. מזל טוב!' };
    return { t: 'נכתבו ' + s.units + ' ' + w.plural + ' מתוך ' + p.total + ', ' + s.pct + '%.' + (s.need ? ' כדי לסיים בזמן צריך ' + lines(s.need) + ' ביום רגיל.' : '') + (s.end ? ' בקצב הנוכחי הסיום יוצא ב-' + s.end.split('-').reverse().join('.') + (s.early && s.early !== s.late ? ', ובהערכה זהירה בין ' + s.early.split('-').reverse().join('.') + ' ל-' + s.late.split('-').reverse().join('.') : '') + '.' : '') };
  }
  function disturb(x, f) {
    if (!x.see.now) return no(''); if (!f.live) return { t: f.who + ' לא כותב כרגע, אז זה זמן טוב.' }; if (f.brk) return { t: f.who + ' בהפסקה עכשיו, אז זה בדיוק הזמן.' };
    var s = x.sess, soon = s && s.kind === 'aim' && s.left <= 3; return { t: soon ? 'עוד רגע: ' + left(s.left) + ' והוא מסיים. אם זה יכול לחכות, שווה לחכות.' : 'הוא באמצע כתיבה. אם זה לא דחוף, הודעה קצרה עדיפה: היא קופצת לו על המסך והוא עונה בין שורה לשורה.' + (s ? ' ' + sessionText(x, f) : ''), go: say(x, 'לכתוב לו הודעה') };
  }
  function tired(x, f) {
    if (!x.writer) return { t: 'כוס קפה ומילה טובה עושות הרבה. ' + (f.live && x.sess ? sessionText(x, f) : ''), go: say(x, 'לכתוב לו משהו טוב') };
    var m = x.K.brain && x.K.brain.rest, d = f.live ? f.l.done / 6e4 : 0, s = x.sess;
    return { t: (d ? 'אתה כותב כבר ' + dur(d) + '. ' : '') + (s && s.kind === 'aim' && s.left <= 3 ? left(s.left) + ' לסיום, ואז לקום עם ראש שקט.' : m && d >= m ? 'אצלך הקצב יורד אחרי ' + dur(m) + ', אז עכשיו הפסקה דווקא חוסכת זמן.' : pick(['עשר דקות הפסקה עכשיו עדיפות על חצי שעה של כתיבה עייפה.', 'קום, מים, כמה צעדים, ואז לחזור לשורה חדשה.', 'לסיים את השורה הזאת ולעצור. עייפות נכנסת קודם כול לאותיות.'])), go: f.live && !f.brk ? [{ a: 'brk', t: 'לצאת להפסקה' }] : null };
  }
  function better(x, f) {
    var s = x.writer && x.C.strongest(x.es, f.k), a = [];
    if (s && s.avg) a.push('השעות החזקות שלך הן ' + x.C.PARTS[s.part].name + ', ' + s.avg + ' שורות בממוצע. שווה לשמור אותן פנויות.');
    a.push('לכתוב עד סוף העמוד במקום עד שעה: כשרואים כמה שורות נשארו, קל יותר לא לקום באמצע.', 'להכין לפני שמתחילים: דיו, קולמוס, מים והקלף הבא. כל קימה באמצע עולה יותר מהדקה שלה.', 'לשים את הטלפון בצד. מה שחשוב קופץ ממילא על הטאבלט.', 'שתי ישיבות של שעה וחצי יוצאות בדרך כלל טוב יותר מישיבה אחת ארוכה.');
    return { t: pick(a), more: ['עוד טיפ', 'איך הקצב שלי?'] };
  }
  var HELP = [
    [/תזכור|להזכיר|טפטפת/, 'תזכורות נמצאות ב"כלי הכתיבה": בוחרים מה לעשות וכל כמה זמן. בטאבלט הן מופיעות על המסך הראשי עם זמן שיורד, ונגיעה אומרת "עשיתי".', 'tools'],
    [/עיגול/, 'לחיצה ארוכה על עיגול בטאבלט פותחת את הבחירה: כמה עיגולים, ומה יהיה בכל אחד.', ''],
    [/מטרונום|צליל|עוצמ|רעש|להשתיק/, 'בטאבלט: הגדרות, "צלילים, מילים ומטרונום". לכל צליל יש שם עוצמה משלו.', ''],
    [/הקלט|קולי|תמונה|ווטסאפ|וואטסאפ/, 'בטלפון: הגדרות, מכשירים, "להראות בטאבלט מי מתקשר". שם גם מאשרים פעם אחת את התיקייה של ווטסאפ, ואז אפשר לשמוע הקלטות בטאבלט.', ''],
    [/לחבר|חיבור|קוד|טאבלט/, 'בטלפון של הסופר: הגדרות, מכשירים, להוסיף מכשיר. משם יוצא קישור או קוד, ואפשר גם לחבר מקרוב בלי אינטרנט.', ''],
    [/עדכון|לעדכן|גרסה/, 'הגדרות, "עדכון האפליקציה". אם הטלפון של הסופר מעודכן, הוא מעדכן גם את המכשירים הקרובים.', ''],
    [/גיבוי|לגבות|יאבד|טלפון חדש/, 'בטלפון: הגדרות, "גיבוי ועדכון", לשמור גיבוי לקובץ. כדאי לשמור אותו ב-Drive או במייל.', ''],
    [/לתקן|טעות|לבטל|מחק/, 'בטאבלט יש למעלה חץ שמבטל את הלחיצה האחרונה. בטלפון: "רישומי היום", ונוגעים ברישום כדי לתקן או למחוק.', ''],
    [/הודעה|לכתוב לו|לשלוח/, 'כותבים בכפתור ההודעות, וזה קופץ בטאבלט ובטלפון.', 'say']
  ];
  /* שאלה הלכתית לא עונים כאן */
  var RULES = [
    ['rav', / (כשר|כשרה|פסול|פסולה|הלכה|הלכתי|הלכתית|נגיעה|נוגע|נוגעת|נוגעים|קוצו|תגין|תגים|מגיה|סת"ם) /, function () { return { t: 'את זה שואלים רב או מגיה, לא אותי. כדאי לצלם את המקום ולשלוח, ובינתיים לא לגעת באות.' }; }],
    ['bye', / (תודה|תודות|ביי|להתראות|לילה טוב|מעולה|אחלה) /, function (x) { return { t: pick(['בשמחה!', 'תמיד כאן.', 'בכיף.']) + (x.writer ? ' ' + pick(['בהצלחה בכתיבה.', 'שיהיה קל ויפה.']) : '') }; }],
    ['who', / (מי אתה|מה אתה|אתה רובוט|אתה בן אדם|אתה אמיתי|מה אתה יודע|מה אפשר לשאול|עזרה|איך קוראים לך) /, function (x) { return { t: 'אני העוזר של האפליקציה, תוכנה ולא בן אדם. אני רואה את השורות והזמנים שבמכשיר הזה, ויודע לומר כמה נשאר, מתי מסיימים, איך הקצב, ואיך עושים דברים באפליקציה. שום דבר ממה שנכתב כאן לא יוצא מהמכשיר.', more: starts(x) }; }],
    ['disturb', /להפריע|להתקשר|לדבר איתו|לקרוא לו|אפשר לגשת|הוא פנוי/, function (x, f) { return x.writer ? status(x, f) : disturb(x, f); }],
    ['tired', /עייף|כואב|אין לי כוח|אין כוח|נמאס|קשה לי|משעמם|להפסיק עכשיו|מיואש|לחוץ/, tired],
    ['tip', /טיפ|להספיק יותר|יותר מהר|להתרכז|ריכוז|עצה|להשתפר|מה כדאי|תייעץ|להתייעץ/, better],
    ['book', /הספר|מתי.*(הספר|הכול)|תאריך סיום/, book],
    ['cash', /כסף|להרוויח|הרווח|משכורת|שקל|נכנס|שווה/, cash],
    ['how', /^ (איך|איפה) (?!.*(קצב|הולך|אני עומד|הוא עומד))|למה אני לא (רואה|שומע)/, function (x, f, q) { var h = HELP.filter(function (y) { return y[0].test(q); })[0]; return h ? { t: h[1], go: h[2] && (h[2] === 'say' ? x.talk : x.writer) ? [{ a: h[2], t: 'לפתוח' }] : null } : null; }],
    ['care', /דיו|מים|קולמוס|קלפים|לקנות|יריעות נשאר|תזכור|להחליף/, care],
    ['line', /שורה \d+|סוף ה(עמוד|מזוזה|קלף)|לסיים את ה(עמוד|מזוזה)/, function (x, f, q) { var m = /שורה (\d+)/.exec(q); return toLine(x, f, m ? +m[1] : 0); }],
    ['pace', /קצב|לשורה|לשעה|מהיר|איטי|לוקח/, pace],
    ['goal', /יעד|אספיק|יספיק|להספיק|נספיק/, goal],
    ['finish', /מתי|כמה זמן|עד איזה שעה|מסיים|נגמר/, finish],
    ['left', /נשאר|עוד כמה/, function (x, f) { return x.sess && x.see.now ? finish(x, f) : goal(x, f); }],
    ['wrote', /כמה|אתמול|השבוע|החודש|היום/, wrote],
    ['status', /מה קורה|מה המצב|מה איתו|מה עם|הוא כותב|איך הולך|מה נשמע|מה שלומ|איך (אני|הוא) עומד|כותב עכשיו/, status],
    ['hi', / (שלום|היי|הי|אהלן|בוקר טוב|ערב טוב|צהריים טובים|שבוע טוב) /, function (x, f) { var s = x.see.now ? status(x, f) : { t: '' }; return { t: 'שלום' + (x.writer && x.name ? ' ' + x.name : '') + '! ' + s.t, more: starts(x) }; }]
  ];
  function starts(x) { return x.writer ? ['כמה זמן עד סוף העמוד?', 'איך הקצב שלי?', 'אספיק את היעד?', 'טיפ'] : ['מה קורה איתו?', 'מתי מסיימים?', 'אפשר להפריע לו?']; }
  function answer(text, x) {
    var q = clean(text), f = know(x), i, a, last; if (q.trim() === '') return { t: 'אפשר לכתוב שאלה, או לנגוע באחת מאלה.', more: starts(x) };
    // המשך של השאלה הקודמת: "ואתמול?", "ומה עם החודש?"
    if (/^ (ו?מה עם |ו)?(ה)?(אתמול|שבוע|חודש|יום) $/.test(q) || /^ ו?מה עם (אתמול|השבוע|החודש|היום) $/.test(q)) { last = x.last === 'cash' ? cash : wrote; a = last(x, f, q); a.id = last === cash ? 'cash' : 'wrote'; return a; }
    if (/^ (עוד|עוד אחד|עוד טיפ) $/.test(q)) { a = better(x, f); a.id = 'tip'; return a; }
    for (i = 0; i < RULES.length; i++) if (RULES[i][1].test(q)) { a = RULES[i][2](x, f, q); if (a) { a.id = RULES[i][0]; return a; } }
    return { t: pick(['לא הבנתי את השאלה. אני מבין בעיקר בשורות, בזמנים ובאפליקציה עצמה.', 'על זה אין לי תשובה טובה, ואני מעדיף לא להמציא. אפשר לנסות במילים אחרות.']), more: starts(x), id: 'none' };
  }

  /* ---- החלון. host: { ctx(): x, act(a, v), esc } ---- */
  var host, log = [], last = '', box, btn, open = false;
  function $(i) { return document.getElementById(i); }
  function draw() {
    var h = '', i, m = log[log.length - 1], e = host.esc; for (i = 0; i < log.length; i++) h += '<p class="' + (log[i].me ? 'me' : 'it') + '">' + e(log[i].t).replace(/\n/g, '<br>') + '</p>';
    if (m && m.go) h += '<div class="bgo">' + m.go.map(function (g, k) { return '<button type="button" data-go="' + k + '">' + e(g.t) + '</button>'; }).join('') + '</div>';
    if (m && m.more) h += '<div class="bask">' + m.more.map(function (t) { return '<button type="button" data-ask="1">' + e(t) + '</button>'; }).join('') + '</div>';
    $('botLog').innerHTML = h; $('botLog').scrollTop = $('botLog').scrollHeight;
  }
  function ask(t) {
    t = String(t).trim().slice(0, 200); if (!t) return; var x = host.ctx(), a; x.last = last; a = answer(t, x); last = a.id || last;
    log.push({ me: true, t: t }, a); log = log.slice(-40); draw();
  }
  function allow(on) { if (!on && open) show(false); if (!open) btn.hidden = !on; }
  function show(on) {
    open = on; box.hidden = !on; btn.hidden = on; if (!on) { $('botQ').blur(); return; }
    if (!log.length) { var x = host.ctx(); log.push({ t: 'שלום' + (x.writer && x.name ? ' ' + x.name : '') + '. אפשר לשאול אותי על הכתיבה, או איך עושים משהו באפליקציה.', more: starts(x) }); } draw();
  }
  function start(h) {
    host = h; btn = document.createElement('button'); btn.id = 'botBtn'; btn.type = 'button'; btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v13H12l-5 4v-4H4zM9.8 8.300a2.300 2.300 0 1 1 3.200 2.300q-1 .5-1 1.400M12 14.300h.01"/></svg><span>להתייעץ</span>'; btn.setAttribute('aria-label', 'להתייעץ עם העוזר');
    box = document.createElement('section'); box.id = 'bot'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'העוזר');
    box.innerHTML = '<div class="btop"><b>העוזר</b><button type="button" id="botX" aria-label="סגירה"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div id="botLog" aria-live="polite"></div><form id="botF"><input id="botQ" type="text" maxlength="200" autocomplete="off" placeholder="לשאול משהו" aria-label="השאלה"><button type="submit">לשאול</button></form>';
    (h.at || document.body).appendChild(btn); document.body.appendChild(box);
    btn.addEventListener('click', function (e) { e.stopPropagation(); show(true); });
    // הלחיצות נשארות בחלון ולא מגיעות למסך שמאחוריו
    box.addEventListener('click', function (e) {
      e.stopPropagation(); var b = e.target.closest('button'), g; if (!b) return; if (b.id === 'botX') return show(false); if (b.hasAttribute('data-ask')) return ask(b.textContent);
      if (b.hasAttribute('data-go')) { g = log[log.length - 1].go[+b.getAttribute('data-go')]; show(false); host.act(g.a, g.v); }
    });
    box.addEventListener('submit', function (e) { e.preventDefault(); e.stopPropagation(); var v = $('botQ').value; $('botQ').value = ''; ask(v); });
  }
  root.Bot = { answer: answer, start: start, allow: allow, close: function () { if (!open) return false; show(false); return true; }, show: show, ask: ask };
})(typeof window === 'undefined' ? module.exports : window);
