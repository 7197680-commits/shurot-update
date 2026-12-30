/* הצד הסקרן של האלגוריתם: על מה לשאול את הסופר, מתי ולמה. חישוב בלבד, בלי מסכים. נבדק ב-tests/asks.js.
   הוא לא שואל הכול כל יום. הוא מחזיק כמה השערות ביחד, שואל עליהן עד שיש תשובה, מפסיק לשאול על מה שלא משפיע, ועובר להשערה הבאה.
   השאלות של כל יום לא תלויות במהירות של אותו יום, כדי שהתשובות לא יהיו מוטות. רק כשיום יוצא חריג הוא שואל מה היה שונה,
   והתשובה לזה פותחת השערה חדשה אבל לא נספרת כהוכחה.
   כל שאלה: id, n: שם, q: השאלה, o: [תשובה, ערך 0 עד 1], w: כמה סביר שזה משפיע, y: למה הוא שואל, x: איך אומרים את הממצא,
   s: על הכתיבה שהסתיימה (בלי s: על כל היום), from: משפיע רק מהשעה הזאת, on: מה בנתונים מעלה את החשד, can: מה אפשר לנסות [בלי, עם], eat: לא שואלים בצום */
(function (root) {
  'use strict';
  var C = root.Core || module.require('./core.js').Core, NO = [['לא', 0], ['כן', 1]], BIT = [['לא', 0], ['קצת', .5], ['הרבה', 1]];
  var LIST = [
    { id: 'coffee', n: 'קפה או תה', s: 1, eat: 1, w: .8, q: 'שתית קפה או תה לפני הכתיבה?', o: NO, y: 'זה יכול לעזור לריכוז, וזה לא עובד אצל כולם אותו דבר.', x: 'כשאתה שותה קפה או תה לפני הכתיבה', on: { sleep: 'השינה משפיעה על הקצב שלך. אולי קפה מכסה על זה.' }, can: ['לכתוב פעם אחת בלי קפה לפני', 'לשתות קפה או תה לפני הכתיבה'] },
    { id: 'stops', n: 'הפרעות באמצע', s: 1, w: .9, q: 'הפסיקו אותך באמצע הכתיבה?', o: BIT, y: 'אחרי כל הפסקה לוקח זמן לחזור לקצב.', x: 'כשמפסיקים אותך הרבה', on: { wild: 'יש אצלך ימים מהירים ואיטיים בלי הסבר. אולי אלה ההפרעות.' } },
    { id: 'noise', n: 'רעש מסביב', s: 1, w: .7, q: 'היה רעש מסביב?', o: [['שקט', 0], ['קצת', .5], ['הרבה', 1]], y: 'רעש יכול להאט, גם כשלא שמים לב אליו.', x: 'כשיש רעש מסביב', on: { wild: 'יש אצלך ימים מהירים ואיטיים בלי הסבר. אולי זה הרעש.' } },
    { id: 'hand', n: 'עייפות ביד', s: 1, w: .7, q: 'היד כאבה או התעייפה?', o: BIT, y: 'יד עייפה כותבת לאט יותר, וזה סימן שצריך הפסקה.', x: 'כשהיד עייפה', on: { tired: 'הקצב שלך יורד אחרי זמן ברצף. אולי זו היד.' } },
    { id: 'eyes', n: 'עייפות בעיניים', s: 1, w: .5, q: 'העיניים התעייפו?', o: BIT, y: 'עיניים עייפות מאטות, ולפעמים מספיק להחליף תאורה.', x: 'כשהעיניים עייפות', on: { tired: 'הקצב שלך יורד אחרי זמן ברצף. אולי אלה העיניים.', evening: 'בערב אתה כותב לאט יותר. אולי אלה העיניים.' } },
    { id: 'back', n: 'גב או צוואר', s: 1, w: .5, q: 'הגב או הצוואר הציקו?', o: BIT, y: 'ישיבה לא נוחה מורגשת קודם כול בקצב.', x: 'כשהגב או הצוואר מציקים', on: { tired: 'הקצב שלך יורד אחרי זמן ברצף. אולי זו הישיבה.' } },
    { id: 'meal', n: 'אוכל לפני הכתיבה', s: 1, eat: 1, w: .6, q: 'מה אכלת לפני הכתיבה?', o: [['לא אכלתי', 0], ['משהו קל', .5], ['ארוחה מלאה', 1]], y: 'גם רעב וגם ארוחה כבדה יכולים להאט.', x: 'אחרי ארוחה מלאה', on: { noon: 'אחר הצהריים אתה כותב לאט יותר. אולי זו הארוחה.' } },
    { id: 'nap', n: 'מנוחת צהריים', from: 14, w: .6, q: 'נחת היום בצהריים?', o: NO, y: 'מנוחה קצרה יכולה להחזיר את הקצב לשאר היום.', x: 'אחרי מנוחת צהריים', on: { noon: 'אחר הצהריים אתה כותב לאט יותר. אולי מנוחה תעזור.', sleep: 'השינה משפיעה על הקצב שלך. אולי גם מנוחה בצהריים.' }, can: [null, 'לנוח קצת בצהריים'] },
    { id: 'mood', n: 'ראש פנוי', w: .8, q: 'עם איזה ראש אתה היום?', o: [['טרוד', 0], ['רגיל', .5], ['רגוע', 1]], y: 'ראש טרוד מאט גם כשהיד בסדר.', x: 'כשהראש רגוע', on: { wild: 'יש אצלך ימים מהירים ואיטיים בלי הסבר. אולי זה מה שבראש.' } },
    { id: 'well', n: 'איך הגוף מרגיש', w: .6, q: 'איך אתה מרגיש היום בגוף?', o: [['חלש', 0], ['בסדר', .5], ['מצוין', 1]], y: 'השעון מודד דופק ושינה, אבל לא איך מרגישים.', x: 'כשאתה מרגיש מצוין' },
    { id: 'rush', n: 'לחץ לסיים', w: .6, q: 'יש היום לחץ לסיים משהו?', o: BIT, y: 'לחץ יכול לזרז, ויכול גם להפריע.', x: 'כשיש לחץ לסיים' },
    { id: 'busy', n: 'סידורים באותו יום', w: .5, q: 'כמה סידורים יש לך היום חוץ מהכתיבה?', o: [['מעט', 0], ['רגיל', .5], ['הרבה', 1]], y: 'יום מלא סידורים יכול לשבור את הרצף.', x: 'ביום עם הרבה סידורים' },
    { id: 'nib', n: 'מצב הקולמוס', s: 1, w: .7, q: 'איך היה הקולמוס?', o: [['חד וטוב', 0], ['בסדר', .5], ['שחוק', 1]], y: 'כך נדע מתי משתלם לעצור ולחדד.', x: 'כשהקולמוס שחוק' },
    { id: 'klaf', n: 'הקלף', s: 1, w: .6, q: 'איך היה הקלף לכתיבה?', o: [['נוח', 0], ['רגיל', .5], ['קשה', 1]], y: 'אולי שווה לקנות דווקא מסוג מסוים.', x: 'כשהקלף קשה לכתיבה' },
    { id: 'flow', n: 'זרימת הדיו', s: 1, w: .6, q: 'איך זרם הדיו?', o: [['טוב', 0], ['ככה', .5], ['נתקע', 1]], y: 'אני יודע כמה הדיו טרי, אבל לא איך הוא זורם.', x: 'כשהדיו נתקע' },
    { id: 'text', n: 'קושי הקטע', s: 1, w: .5, q: 'הקטע שכתבת דרש הרבה ריכוז?', o: BIT, y: 'כדי לא להאשים את השעה כשפשוט היה קטע קשה.', x: 'בקטע שדורש הרבה ריכוז' },
    { id: 'fix', n: 'תיקונים', s: 1, w: .6, q: 'היו הרבה תיקונים?', o: BIT, y: 'תיקונים לוקחים זמן, וזה לא אומר שכתבת לאט.', x: 'כשיש הרבה תיקונים' },
    { id: 'sound', n: 'שיעור או ניגונים ברקע', s: 1, w: .5, q: 'שמעת שיעור או ניגונים בזמן הכתיבה?', o: NO, y: 'יש מי שזה עוזר לו, ויש מי שזה מפזר אותו.', x: 'כשאתה שומע משהו ברקע', can: ['לכתוב פעם אחת בשקט', 'לשים ניגון שקט ברקע'] },
    { id: 'phone', n: 'הטלפון ליד השולחן', s: 1, w: .6, q: 'הטלפון היה לידך והסתכלת בו?', o: BIT, y: 'גם הצצה קצרה יכולה לקטוע את הרצף.', x: 'כשאתה מסתכל הרבה בטלפון', can: ['להשאיר את הטלפון רחוק מהשולחן', null] },
    { id: 'light', n: 'אור מנורה', s: 1, w: .5, q: 'באיזה אור כתבת?', o: [['אור יום', 0], ['גם וגם', .5], ['מנורה', 1]], y: 'אור חלש מעייף את העיניים.', x: 'באור מנורה', on: { evening: 'בערב אתה כותב לאט יותר. אולי זה האור.' } },
    { id: 'air', n: 'אוויר בחדר', s: 1, w: .4, q: 'היה אוויר טוב בחדר?', o: [['מחניק', 0], ['בסדר', .5], ['נעים', 1]], y: 'אני יודע מה מזג האוויר בחוץ, אבל לא מה קורה אצלך בחדר.', x: 'כשהאוויר בחדר נעים' },
    { id: 'place', n: 'מקום אחר', s: 1, w: .4, q: 'כתבת במקום הרגיל שלך?', o: [['כן', 0], ['במקום אחר', 1]], y: 'אולי יש מקום שבו אתה כותב טוב יותר.', x: 'כשאתה כותב במקום אחר' },
    { id: 'water', n: 'שתיית מים', s: 1, eat: 1, w: .4, q: 'שתית מים בזמן הכתיבה?', o: NO, y: 'קל לשכוח לשתות כשמרוכזים.', x: 'כשאתה שותה מים בזמן הכתיבה', on: { tired: 'הקצב שלך יורד אחרי זמן ברצף. אולי חסרה שתייה.' }, can: [null, 'לשים בקבוק מים ליד השולחן'] },
    { id: 'walk', n: 'הליכה או התעמלות', w: .4, q: 'הלכת או התעמלת היום לפני הכתיבה?', o: NO, y: 'תנועה לפני ישיבה ארוכה יכולה לעזור ליד ולגב.', x: 'ביום שיש בו הליכה לפני הכתיבה', can: [null, 'לצאת להליכה קצרה לפני הכתיבה'] },
    { id: 'mikve', n: 'טבילה לפני הכתיבה', w: .4, q: 'טבלת היום לפני הכתיבה?', o: NO, y: 'אולי זה משפיע גם על היישוב הדעת ועל הקצב.', x: 'ביום שטבלת לפני הכתיבה' }
  ];
  var BY = {}, DAILY = 3, AT_ONCE = 4; LIST.forEach(function (x) { BY[x.id] = x; });
  function mind(B) { var m = B && B._mind || {}; return { off: !!m.off, own: m.own || [], mute: m.mute || {}, want: m.want || {}, told: m.told || {}, tried: m.tried || {}, pass: m.pass || {}, seen: m.seen || '', next: m.next || [], exp: m.exp || null }; }
  /* שאלה לפי מזהה. מה שהסופר הוסיף בעצמו הופך לשאלת כן או לא על היום */
  function find(M, id) {
    if (BY[id]) return BY[id]; var x = M.own.filter(function (y) { return y.id === id; })[0];
    return x && { id: x.id, n: x.n, own: true, w: 1, q: 'היום היה: ' + x.n + '?', o: NO, y: 'ביקשת שאבדוק אם זה משפיע.', x: 'ביום שבו היה: ' + x.n + ',' };
  }
  function every(M) { return LIST.concat(M.own.map(function (x) { return find(M, x.id); })); }
  /* כמה ימים נענו, ומתי לאחרונה. הערכים: כמה בצד הנמוך וכמה בגבוה */
  function told(B, id) { var o = { days: 0, last: '', lo: 0, hi: 0 }; Object.keys(B).forEach(function (k) { var a = k.charAt(0) !== '_' && B[k].q && B[k].q[id]; if (!a) return; o.days++; if (k > o.last) o.last = k; if (a[1] < .4) o.lo++; else if (a[1] > .6) o.hi++; }); return o; }
  function fast(k) {
    var h = C.heb(k), w = C.date(k).getDay(), y; if (h.m === 'adar' && (h.d === 13 && w !== 6 || h.d === 11 && w === 4)) return true; if (w === 6) return h.m === 'tevet' && h.d === 10;
    y = w === 0 ? C.heb(C.shift(k, -1)) : null; return [h, y].some(function (d) { return d && (d.m === 'tishri' && d.d === 3 || d.m === 'tevet' && d.d === 10 || d.m === 'tamuz' && d.d === 17 || d.m === 'av' && d.d === 9); });
  }
  /* מה בנתונים מעורר חשד */
  function signs(R) {
    var o = {}, h; if (!R || !R.ready) return o; function by(id) { return R.list.filter(function (x) { return x.id === id; })[0] || {}; } function seen(x) { return x.say === 'sure' || x.say === 'maybe'; }
    if (R.rest || seen(by('into')) && by('into').pct < 0) o.tired = 1; h = by('hour'); if (seen(h)) { if (h.a >= 13 && h.a <= 17) o.noon = 1; if (h.a >= 19) o.evening = 1; } if (seen(by('sleep')) && by('sleep').pct > 0) o.sleep = 1; if (R.M.t2 > .003) o.wild = 1; return o;
  }
  /* מצב של השערה: new עוד לא נשאלה, open בבדיקה, none נבדקה ולא משפיעה, known התגלתה */
  function state(R, id) { var t = told(R.B, id), r = (R.list || []).filter(function (x) { return x.id === id; })[0]; t.say = !t.days ? 'new' : r && r.say === 'sure' && t.days >= 20 ? 'known' : r && r.say === 'none' ? 'none' : 'open'; return t; }
  function why(x, G) { for (var k in x.on || {}) if (G[k]) return x.on[k]; return x.y; }
  /* מה לשאול עכשיו, מהחשוב ביותר. o: {end: מתי הסתיימה הכתיבה האחרונה, או 0, any: גם מה שעוד לא הגיע זמנו (להתראה הבאה)} */
  function next(R, o) {
    var B = R.B, M = mind(B), k = R.today, G = signs(R), d = B[k] && B[k].q || {}, pass = M.pass[k] || [], used = Object.keys(d).length + pass.length, all, open, hour = new Date(R.now).getHours(), dry = fast(k) || o.any && (fast(C.shift(k, 1)) || fast(C.shift(k, 2)));
    if (M.off || !o.any && used >= DAILY) return [];
    all = every(M).filter(function (x) { return !M.mute[x.id]; }).map(function (x) { return { x: x, t: state(R, x.id) }; }).filter(function (y) { return y.t.say !== 'none'; }); open = all.filter(function (y) { return y.t.say === 'open'; }).length;
    return all.filter(function (y) {
      var x = y.x; if (!o.any && (d[x.id] || pass.indexOf(x.id) >= 0) || x.eat && dry) return false; if (y.t.say === 'new' && open >= AT_ONCE && !M.want[x.id] && !x.own) return false;
      return o.any || (x.s ? o.end && R.now - o.end < 3 * 36e5 : !x.from || hour >= x.from + 1);
    }).map(function (y) {
      var x = y.x, ago = y.t.last ? Math.round((C.date(k) - C.date(y.t.last)) / 864e5) : 0, hot = why(x, G) !== x.y, s = x.w * (hot ? 1.8 : 1);
      if (y.t.say === 'open') s = (s + .8) * Math.min(1.6, .5 + ago / 2.5); if (y.t.say === 'known') s *= .5 * Math.min(1, ago / 4); if (M.want[x.id] || x.own) s += .8; return { x: x, s: s, why: why(x, G), days: y.t.days };
    }).sort(function (a, b) { return b.s - a.s; });
  }
  /* יום שיצא מהיר או איטי הרבה מהצפוי, בלי הסבר. שואלים פעם אחת, רק על היומיים האחרונים */
  function odd(R) {
    var M = mind(R.B), best = null; if (!R.ready || M.off || R.days < 10) return null;
    R.over.forEach(function (d) { if (d.day >= R.today || d.day < C.shift(R.today, -3) || d.day <= M.seen) return; if (Math.abs(d.m) > 1.7 * d.sd && Math.abs(d.pct) >= 8 && (!best || d.day > best.day)) best = d; });
    if (!best) return null; var G = signs(R); return { day: best.day, pct: best.pct, pick: every(M).filter(function (x) { return !M.mute[x.id] && state(R, x.id).say !== 'none'; }).sort(function (a, b) { return b.w * (why(b, G) !== b.y ? 1.8 : 1) - a.w * (why(a, G) !== a.y ? 1.8 : 1); }).slice(0, 7) };
  }
  /* ממצא חדש מהתשובות, שעוד לא סופר לו */
  function news(R) { var M = mind(R.B); return (R.list || []).filter(function (r) { return r.ask && r.say === 'sure' && !M.told[r.id]; })[0] || null; }
  /* כשהתשובה תמיד אותו דבר אי אפשר לדעת אם זה משפיע. מציעים לנסות פעם אחרת. רק דברים קטנים שאין בהם נזק */
  function trial(R) {
    var M = mind(R.B), out = null; if (M.off || M.exp && M.exp.day >= R.today) return null;
    LIST.forEach(function (x) { if (out || !x.can || M.mute[x.id] || M.tried[x.id] || x.eat && fast(C.shift(R.today, 1))) return; var t = told(R.B, x.id); if (t.days < 7) return; if (t.lo < 2 && x.can[0]) out = { x: x, to: 0, days: t.days, same: t.hi }; else if (t.hi < 2 && x.can[1]) out = { x: x, to: 1, days: t.days, same: t.lo }; }); return out;
  }
  root.Asks = { LIST: LIST, DAILY: DAILY, mind: mind, find: find, every: every, told: told, state: state, next: next, odd: odd, news: news, trial: trial, fast: fast };
})(typeof window === 'undefined' ? module.exports : window);
