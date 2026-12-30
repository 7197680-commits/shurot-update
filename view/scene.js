/* פס הציור שבראש המסך: ספר תורה פתוח, והעמוד שמתמלא לפי המקום האמיתי. הכול עומד במקום, כדי שהגלילה תהיה חלקה */
(function () {
  'use strict';
  window.Scene = {
    html: function () { return '<svg viewBox="0 98 390 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="scene.webp" xlink:href="scene.webp" width="390" height="322"/><g id="col" transform="matrix(.323 -.078 .1649 .3304 164.9 150.6)"></g></svg>'; },
    fill: function (line, total) {
      var h = 168 / total, s = '', i, x, k;
      for (i = 0; i < line; i++) for (x = 100, k = i * 7; x > 4; k++) { var w = Math.min(x, 9 + (k * 37 % 13)); s += '<rect x="' + (x - w + 1.6) + '" y="' + (i * h + h * .2).toFixed(1) + '" width="' + (w - 1.6) + '" height="' + (h * .56).toFixed(1) + '"/>'; x -= w; }
      if (line < total) s += '<rect class="here" x="-3" y="' + (line * h).toFixed(1) + '" width="106" height="' + Math.max(h, 5).toFixed(1) + '" rx="2"/>';
      return s;
    },
    /* הבזק של פחות מחצי שנייה. המסך כבר מוכן מתחתיו, ואפשר ללחוץ מיד */
    intro: function () { var c = document.getElementById('intro'); c.className = 'gone'; setTimeout(function () { c.style.display = 'none'; }, 450); }
  };
})();
