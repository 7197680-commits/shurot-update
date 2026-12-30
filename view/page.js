/* הדף החודשי: מצויר על קנבס בגודל A4, ומשם להדפסה או לשליחה. o מוכן מראש ב-app.js, וכאן רק מציירים */
window.Page = (function () {
  'use strict';
  var W = 1654, H = 2339, M = 120, INK = '#0F2148', SOFT = '#4B5A7C', BLUE = '#1B4FD8', LINE = '#D9E2F2', SKY = '#EEF3FB', GOLD = '#D08A14';
  function draw(o) {
    var c = document.createElement('canvas'), g = c.getContext('2d'), y = 0; c.width = W; c.height = H; g.direction = 'rtl'; g.textBaseline = 'alphabetic';
    function font(size, weight) { g.font = weight + ' ' + size + 'px Heebo, sans-serif'; }
    /* מקטין טקסט ארוך עד שהוא נכנס לרוחב */
    function text(s, x, yy, size, weight, color, align, max) { font(size, weight); while (max && size > 20 && g.measureText(s).width > max) font(--size, weight); g.fillStyle = color; g.textAlign = align || 'right'; g.fillText(s, x, yy); }
    function box(x, yy, w, h, r, color) { g.fillStyle = color; g.beginPath(); g.moveTo(x + r, yy); g.arcTo(x + w, yy, x + w, yy + h, r); g.arcTo(x + w, yy + h, x, yy + h, r); g.arcTo(x, yy + h, x, yy, r); g.arcTo(x, yy, x + w, yy, r); g.fill(); }
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); box(0, 0, W, 26, 0, BLUE);
    y = 150; text('סיכום כתיבה', W - M, y, 78, 800, INK); text(o.month, W - M, y + 66, 42, 600, BLUE, 'right', 900); text(o.hebrew, W - M, y + 118, 32, 400, SOFT, 'right', 900);
    if (o.from) { text('הסופר', M, y - 34, 28, 400, SOFT, 'left'); text(o.from, M, y + 10, 40, 700, INK, 'left', 460); }
    if (o.to) { text('לכבוד', M, y + 66, 28, 400, SOFT, 'left'); text(o.to, M, y + 110, 40, 700, INK, 'left', 460); }
    y = 320; var n = o.tiles.length, gap = 24, tw = (W - 2 * M - gap * (n - 1)) / n;
    o.tiles.forEach(function (t, i) { var x = W - M - tw * (i + 1) - gap * i; box(x, y, tw, 170, 28, SKY); text(t[0], x + tw / 2, y + 88, 68, 800, INK, 'center', tw - 40); text(t[1], x + tw / 2, y + 138, 30, 400, SOFT, 'center', tw - 40); });
    y += 250;
    /* מה נכתב, שורה לכל סוג. עמודות: שם, שורות, כמות, ובמחירים גם מחיר וסכום */
    var cols = o.pay ? [0, .27, .45, .66, .83] : [0, .45, .75], heads = o.pay ? ['מה נכתב', 'שורות', 'כמות', 'מחיר', 'סכום'] : ['מה נכתב', 'שורות', 'כמות'], full = W - 2 * M;
    function row(a, size, weight, color) { a.forEach(function (s, i) { text(s, W - M - 20 - cols[i] * full, y, size, weight, color, 'right', ((cols[i + 1] || 1) - cols[i]) * full - 30); }); }
    row(heads, 28, 600, SOFT); y += 22; g.fillStyle = INK; g.fillRect(M, y, full, 3); y += 52;
    o.works.forEach(function (a) { row(a, 36, 500, INK); y += 24; g.fillStyle = LINE; g.fillRect(M, y, full, 2); y += 50; });
    if (o.pay) { box(M, y - 24, full, 92, 22, INK); text('סך הכל', W - M - 30, y + 36, 40, 700, '#fff'); text(o.pay, M + 30, y + 38, 48, 800, '#fff', 'left'); y += 106; }
    if (o.book) { y += 34; text('הספר כולו', W - M, y, 36, 700, INK); text(o.book.text, M, y, 32, 400, SOFT, 'left', full - 260); y += 24; box(M, y, full, 22, 11, LINE); var bw = Math.max(22, full * o.book.part); box(W - M - bw, y, bw, 22, 11, GOLD); y += 70; }
    if (o.days && o.days.length) {
      y += 22; text('ימי הכתיבה', W - M, y, 36, 700, INK); y += 26;
      var half = Math.ceil(o.days.length / 2), cw = (full - 60) / 2, dh = Math.min(60, (H - 130 - y) / half), fs = Math.min(29, dh * .58);
      o.days.forEach(function (d, i) { var col = i < half ? 0 : 1, r = i - col * half, x = W - M - col * (cw + 60), yy = y + r * dh; if (r % 2 === 0) box(x - cw, yy, cw, dh, 10, SKY); var b = yy + dh * .68; text(d[0], x - 18, b, fs, 500, INK, 'right', cw * .4); text(d[1], x - cw * .44, b, fs, 400, SOFT, 'right', cw * .28); text(d[2], x - cw + 18, b, fs, 700, INK, 'left', cw * .25); });
    }
    text(o.foot, W / 2, H - 56, 25, 400, SOFT, 'center', full); return c;
  }
  /* הגופן חייב להיות טעון לפני הציור, אחרת יוצא גופן אחר */
  function make(o) { return Promise.all([400, 500, 600, 700, 800].map(function (w) { return document.fonts.load(w + ' 40px Heebo', 'אב1₪'); })).then(function () { return draw(o); }); }
  return { make: make };
})();
