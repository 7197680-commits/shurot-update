/* התיקון בתוך האפליקציה: באיזה עמוד בתורה, איזו שורה ואילו מילים. הטקסט ב-torah.js. נבדק ב-tests/tikkun.js
   המקום נשמר בכתיבה עצמה: w.tik = {p: העמוד, u: כמה עמודים שלמים נכתבו כשקבעו אותו, n: לאיזה עמוד עוברים אחריו, כשחזרו להשלים עמוד ישן}.
   משם הוא מתקדם לבד עם השורות, ולכן לא צריך לסמן כלום. ב-aside נשמר p, העמוד שחיכה להשלמה */
(function (root) {
  'use strict';
  var R = root.TORAH, L = 42, MAXP = 245, FULL = 30.4, PG = {}, SPM = null, NT = null, IX = null;
  if (!R && typeof require === 'function') R = require('./torah.js').TORAH;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function gem(n) { var o = '', i, v = [[200, 'ר'], [100, 'ק']], t = 'צפעסנמלכי'; v.forEach(function (x) { if (n >= x[0]) { o += x[1]; n -= x[0]; } }); if (n === 15 || n === 16) o += n === 15 ? 'טו' : 'טז'; else { for (i = 0; i < 9; i++) if (n >= 90 - i * 10) { o += t[i]; n -= 90 - i * 10; } if (n) o += 'אבגדהוזחט'[n - 1]; } return o.length > 1 ? o.slice(0, -1) + '״' + o.slice(-1) : o + '׳'; }
  /* ---- הטקסט ---- */
  function parse(s) { var two = s[0] === '=', open = s.slice(-1) === '.', a; if (two) s = s.slice(1); if (open) s = s.slice(0, -1); a = s.split('|').map(function (x) { return x ? x.split(' ') : []; }); return { two: two, open: open, segs: a, blank: !s.replace(/\|/g, '') }; }
  function page(p) { return PG[p] = PG[p] || R.p[p - 1].split('\n').map(parse); }
  function line(p, l) { return R && p >= 1 && p <= MAXP && l >= 1 && l <= L ? page(p)[l - 1] : null; }
  function words(p, l) { var x = line(p, l); return x ? [].concat.apply([], x.segs) : []; }
  function text(p, l) { var x = line(p, l); return x ? x.segs.map(function (s) { return s.join(' '); }).join('   ').trim() : ''; }
  /* כמה השורה שווה לעומת שורה מלאה: 1 = מלאה, 0.5 = חצי שורה, 0 = שורה ריקה. שורה שנמתחת לכל הרוחב היא תמיד 1 */
  function weight(p, l) {
    var x = line(p, l), w = 0; if (!x) return 1; if (x.blank) return 0; if (!x.two && !x.open && x.segs.length === 1) return 1;
    x.segs.forEach(function (s) { s.forEach(function (t, i) { w += i ? .4 : 0; for (var j = 0; j < t.length; j++) w += 'וזיןנג'.indexOf(t[j]) >= 0 ? .6 : 1; }); }); w = w / FULL; return w > .88 ? 1 : Math.round(w * 100) / 100;
  }
  function size(k) { return k === 0 ? 'שורה ריקה' : k >= .88 ? '' : k >= .62 ? 'שורה קצרה' : k >= .38 ? 'חצי שורה' : 'שורה קצרה מאוד'; }
  function parsha(p, l) { var i = R.par.length - 1; while (i > 0 && (R.par[i][1] > p || R.par[i][1] === p && R.par[i][2] > l)) i--; return R.par[i][0]; }
  function note(p, l) { if (!NT) { NT = {}; R.note.forEach(function (x) { NT[x[0] + ':' + x[1]] = x[2]; }); } return NT[p + ':' + l] || ''; }
  function sp(p, l, w) { if (!SPM) { SPM = {}; R.sp.forEach(function (x) { SPM[x[0] + ':' + x[1] + ':' + x[2]] = x[3]; }); } return SPM[p + ':' + l + ':' + w] || ''; }
  /* מוצא מקום לפי מילים שמקלידים. מחזיר [{p, l}] של השורה שבה מתחילות המילים */
  function find(q, max) {
    var out = [], i, at, n, s; q = String(q).replace(/[\u05be]/g, ' ').replace(/[^א-ת ]/g, '').replace(/\s+/g, ' ').trim(); if (q.replace(/ /g, '').length < 2) return out;
    if (!IX) { IX = { t: ' ', s: [] }; for (i = 1; i <= MAXP; i++) for (n = 1; n <= L; n++) { s = words(i, n).join(' '); if (s) { IX.s.push([IX.t.length, i, n]); IX.t += s + ' '; } } }
    for (at = IX.t.indexOf(' ' + q); at >= 0 && out.length < (max || 12); at = IX.t.indexOf(' ' + q, at + 1)) { var a = 0, b = IX.s.length - 1, m; while (a < b) { m = Math.ceil((a + b) / 2); if (IX.s[m][0] <= at + 1) a = m; else b = m - 1; } out.push({ p: IX.s[a][1], l: IX.s[a][2] }); }
    return out;
  }
  /* ---- המקום בכתיבה. total: כל השורות שנספרו בכתיבה הזאת, כולל w.off ---- */
  function fits(w) { return !!R && !!w && w.lines === L; }
  function clampP(p) { return Math.max(1, Math.min(MAXP, p)); }
  function pageAt(w, total) { var t = w && w.tik, d; if (!fits(w) || !t) return 0; d = Math.floor(total / L) - t.u; return clampP(d === 0 ? t.p : d < 0 ? t.p + d : (t.n || t.p + 1) + d - 1); }
  /* השורה הבאה לכתיבה אחרי total שורות */
  function at(w, total) { var p = pageAt(w, total); return p ? { p: p, l: ((total % L) + L) % L + 1 } : null; }
  function put(w, total, p) { w.tik = { p: clampP(p), u: Math.floor(total / L) }; }
  /* עוברים עמוד באמצע. total: לפני המעבר, at: השורה שעמדו בה, to: העמוד שחוזרים להשלים (null = עמוד חדש), left: הרישום של מה שנשאר בצד */
  function turned(w, total, at, to, left) {
    var now = pageAt(w, total), fresh = now && pageAt(w, at ? total + L : total); if (!now) return; if (left) left.p = now;
    if (!to) w.tik = { p: fresh, u: Math.floor(total / L) }; else if (to.p) w.tik = { p: to.p, u: Math.floor(total / L), n: fresh }; else w.tik = null;
  }
  function k(w, total) { var x = at(w, total); return x ? weight(x.p, x.l) : 1; }
  /* ---- העמוד המצויר, לפי אותו עימוד של התיקון. מידות ב-em: רוחב העמוד 23.43 ---- */
  var W = 23.43, GAP = .36, ADV = { 'א': .855, 'ב': .795, 'ג': .546, 'ד': .9, 'ה': .877, 'ו': .373, 'ז': .379, 'ח': .831, 'ט': .899, 'י': .38, 'כ': .78, 'ל': .89, 'מ': .861, 'נ': .486, 'ס': .894, 'ע': .743, 'פ': .686, 'צ': .712, 'ק': .811, 'ר': .723, 'ש': 1.021, 'ת': .936, 'ך': .722, 'ם': .89, 'ן': .388, 'ף': .712, 'ץ': .707, '׆': .486 }, WIDE = { 'ד': 1.223, 'ה': 1.191, 'ל': 1.146, 'ר': 1.122, 'ת': 1.227 }, SZ = { B: 1.4, S: .62 };
  function width(w, s) { var x = 0; for (var i = 0; i < w.length; i++) x += (ADV[w[i]] || .8) * (SZ[s[i]] || 1); return x; }
  function wordW(p) { return p === 78 ? W * 1.36 : W; }
  function f3(x) { return x.toFixed(3); }
  /* קטע אחד. right: כמה מהקצה הימני. to: למתוח לרוחב הזה. sx: לצמצם */
  function seg(p, l, ws, right, to, sx, r) {
    var s = ws.map(function (w) { return sp(p, l, w); }), n = ws.map(function (w, i) { return width(w, s[i]); }), t = n.reduce(function (a, b) { return a + b; }, 0), g = ws.length - 1, wide = {}, i, j, c, e, gap = GAP, o = '';
    if (to) {
      for (i = ws.length - 1; i >= 0; i--) if (ws[i].indexOf('יהוה') < 0 && !s[i]) for (j = ws[i].length - 1; j >= 0; j--) { c = ws[i][j]; if (WIDE[c]) { e = WIDE[c] - ADV[c]; if (t + e + g * .42 <= to) { wide[i + ':' + j] = 1; t += e; } } }
      if (g) { sx = Math.min(1.06, (to - g * GAP) / t); gap = (to - t * sx) / g / sx; } else { sx = Math.min(1.25, to / t); gap = 0; }
    } else { sx = sx || 1; gap = GAP / sx; }
    ws.forEach(function (w, i) {
      var h = ''; for (j = 0; j < w.length; j++) { c = w[j]; e = s[i][j]; h += c === '׆' ? '<u class="nun">נ</u>' : e === 'B' || e === 'S' || e === 'D' ? '<u class="' + e + '">' + c + '</u>' : wide[i + ':' + j] ? '<u class="w">' + c + '</u>' : c; }
      o += '<i' + (i < g ? ' style="margin-left:' + f3(gap) + 'em"' : '') + (r ? ' data-w="' + (r.n++) + '"' : '') + '>' + h + '</i>';
    });
    return '<span style="right:' + f3(right) + 'em;transform:scaleX(' + f3(sx) + ')">' + o + '</span>';
  }
  function nat(p, l, ws, sx) { return ws.reduce(function (a, w) { return a + width(w, sp(p, l, w)); }, 0) * sx + Math.max(0, ws.length - 1) * GAP; }
  function draw(p, l) {
    var x = line(p, l), w = wordW(p), S, nx, sx, t, ws, o = '', r = { n: 0 }; if (!x || x.blank) return ''; S = x.segs.filter(function (s) { return s.length; }); nx = line(p, l + 1);
    if (x.two) return seg(p, l, S[0], 0, w * .415, 0, r) + (S[1] ? seg(p, l, S[1], w * .585, w * .415, 0, r) : '');
    if (S.length === 1) { if (x.segs.length > 1 || x.open && !(nx && nx.blank)) { t = nat(p, l, S[0], 1); return seg(p, l, S[0], 0, 0, Math.max(.7, Math.min(1, (w - 4.6) / t)), r); } return seg(p, l, S[0], 0, w, 0, r); }
    t = S.reduce(function (a, s) { return a + nat(p, l, s, 1) - (s.length - 1) * GAP; }, 0); sx = Math.min(1, (w - 3.9 * (S.length - 1) - S.reduce(function (a, s) { return a + (s.length - 1) * GAP; }, 0)) / t); ws = S.map(function (s) { return nat(p, l, s, sx); });
    o = seg(p, l, S[0], 0, 0, sx, r); if (S.length === 3) o += seg(p, l, S[1], ws[0] + (w - ws[0] - ws[1] - ws[2]) / 2, 0, sx, r); return o + seg(p, l, S[S.length - 1], w - ws[ws.length - 1], 0, sx, r);
  }
  /* שורה אחת לתצוגה. הגודל נקבע ב-fit לפי הרוחב שיש */
  function one(p, l) { return '<div class="tkl" data-em="' + wordW(p) + '" aria-label="' + esc(text(p, l) || 'שורה ריקה') + '">' + (draw(p, l) || '<em>שורה ריקה, לא כותבים בה</em>') + '</div>'; }
  /* עמוד שלם. cur: השורה שכותבים עכשיו. sel: שורה שנגעו בה */
  function sheet(p, cur, sel) {
    var o = '<div class="tkp" data-em="' + wordW(p) + '">', l, n; for (l = 1; l <= L; l++) { n = note(p, l); o += '<button class="' + (l === cur ? 'now' : cur && l < cur ? 'was' : '') + (l === sel ? ' sel' : '') + '" data-a="tline" data-v="' + l + '" aria-label="שורה ' + l + ': ' + esc(text(p, l) || 'ריקה') + '"><b>' + l + '</b><span class="tkl">' + (draw(p, l) || '') + '</span>' + (n ? '<small>' + esc(n) + '</small>' : '') + '</button>'; } return o + '</div>';
  }
  /* גודל הכתב לפי הרוחב של כל עמוד או שורה בתוך el */
  function fit(el) { [].forEach.call(el.querySelectorAll('[data-em]'), function (b) { var c = b.classList.contains('tkp') ? b.querySelector('.tkl') : b, w = c.clientWidth; if (w) b.style.setProperty('--tk', (w / +b.getAttribute('data-em')).toFixed(2) + 'px'); }); }
  function title(x) { return 'עמוד ' + gem(x.p) + ', שורה ' + x.l; }
  /* ---- החלון המשותף לטאבלט ולטלפון. v: {p: העמוד שרואים, sel, q, list} ---- */
  function first(p) { var i; for (i = 0; i < L; i++) if (!page(p)[i].blank) return words(p, i + 1).slice(0, 4).join(' '); return ''; }
  function view(v, cur) {
    var here = cur && cur.p === v.p, i, o = '<div class="tkh"><button data-a="tpage" data-v="-1"' + (v.p === 1 ? ' disabled' : '') + ' aria-label="העמוד הקודם">‹</button><div><h2>עמוד ' + gem(v.p) + '</h2><p>' + esc(parsha(v.p, v.sel || (here ? cur.l : L))) + (here ? ' · אתה בשורה ' + cur.l : ' · מתחיל ב"' + esc(first(v.p)) + '"') + '</p></div><button data-a="tpage" data-v="1"' + (v.p === MAXP ? ' disabled' : '') + ' aria-label="העמוד הבא">›</button></div>';
    if (v.sel) o += '<div class="tkok" role="status"><p>' + (line(v.p, v.sel).blank ? 'שורה ' + v.sel + ' ריקה. בוחרים שורה אחרת.' : 'שורה ' + v.sel + ': <b>' + esc(words(v.p, v.sel).slice(0, 5).join(' ')) + '</b>') + '</p>' + (line(v.p, v.sel).blank ? '' : '<button class="btn main" data-a="tset">זו השורה שאני כותב עכשיו</button>') + '<button class="btn" data-a="tline" data-v="0">ביטול</button></div>';
    o += '<div class="tkf"><input type="text" id="tq" class="say" autocomplete="off" maxlength="60" placeholder="לחפש לפי מילים מהשורה" aria-label="לחפש לפי מילים מהשורה" value="' + esc(v.q || '') + '"><button class="btn" data-a="tfind">חיפוש</button><select id="tpar" aria-label="לעבור לפרשה"><option value="">לפי פרשה</option>'; for (i = 0; i < R.par.length; i++) o += '<option value="' + i + '">' + esc(R.par[i][0]) + '</option>'; o += '</select></div>';
    if (v.list) o += v.list.length ? '<div class="tkr">' + v.list.map(function (x) { return '<button class="btn" data-a="tgo" data-v="' + x.p + ':' + x.l + '"><b>' + title(x) + '</b> <small>' + esc(words(x.p, x.l).join(' ')) + '</small></button>'; }).join('') + '</div>' : '<p>לא נמצא. כותבים שתיים או שלוש מילים ברצף, בכתיב של ספר תורה.</p>';
    return o + (cur ? '' : '<p><b>נוגעים בשורה שכותבים עכשיו, ומשם זה מתקדם לבד.</b></p>') + sheet(v.p, here ? cur.l : 0, v.sel) + '<p class="tkn">הטקסט נבדק אות באות מול שני מקורות, אבל הוא לא במקום תיקון מודפס ומוגה. הכתב: יענקי שוורץ, בית יוסף.</p>';
  }
  /* כל הכפתורים של החלון. h: {sheet(html), get(): {w, total}, set(p, l), close} */
  function wire(A, h) {
    var v = null; function cur() { var g = h.get(); return at(g.w, g.total); }
    function show(keep) { h.sheet(view(v, cur())); var box = document.querySelector('#sheet .box'), t; if (!box) return; box.classList.add('tkbox'); fit(box); $('tpar').onchange = function () { var x = R.par[+this.value]; if (this.value !== '' && x) { v.p = x[1]; v.sel = x[2]; v.list = null; show(); } }; $('tq').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); A.tfind(); } }; if (!keep) { t = box.querySelector('.tkp .sel') || box.querySelector('.tkp .now'); if (t) t.scrollIntoView({ block: 'center' }); else box.scrollTop = 0; } }
    function $(i) { return document.getElementById(i); }
    A.tikkun = function () { var c = cur(); v = { p: c ? c.p : 1, sel: 0, q: '', list: null }; show(); };
    A.tpage = function (d) { v.p = clampP(v.p + +d); v.sel = 0; v.list = null; show(); };
    A.tline = function (l) { v.sel = +l; show(true); }; A.tgo = function (x) { x = x.split(':'); v.p = +x[0]; v.sel = +x[1]; v.list = null; show(); };
    A.tfind = function () { v.q = $('tq').value; v.list = find(v.q); if (v.list.length === 1) return A.tgo(v.list[0].p + ':' + v.list[0].l); show(true); };
    A.tset = function () { h.set(v.p, v.sel); };
  }
  root.Tik = { on: !!R, fits: fits, line: line, words: words, text: text, weight: weight, size: size, parsha: parsha, note: note, find: find, pageAt: pageAt, at: at, put: put, turned: turned, k: k, one: one, sheet: sheet, fit: fit, gem: gem, title: title, view: view, wire: wire, L: L, MAXP: MAXP };
})(typeof window === 'undefined' ? module.exports : window);
