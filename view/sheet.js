/* חלון אחד לשני המסכים. לחיצה בתוך חלון בונה אותו מחדש, ולכן כאן שומרים איפה גללו, מה היה מסומן ומה הוקלד. בלי זה כל לחיצה מקפיצה למעלה */
(function () {
  'use strict';
  function head(b) { var h = b && b.querySelector('h2'); return h ? h.textContent.replace(/[\d:.,%]+/g, '#') : ''; }
  window.Sheet = {
    put: function (el, html) {
      var old = !el.hidden && el.firstElementChild, was = head(old), top = old ? old.scrollTop : 0, f = document.activeElement, fa = old && f && old.contains(f) ? [f.id, f.getAttribute('data-a'), f.getAttribute('data-v')] : null, typed = {}, box, x;
      if (old && el._html === html && !old.querySelector('input,textarea,select')) return;
      if (old) [].forEach.call(old.querySelectorAll('input[type=time],#code'), function (i) { if (i.id && i.value !== i.defaultValue) typed[i.id] = [i.defaultValue, i.value]; });
      el._html = html; el.innerHTML = '<div class="box" role="dialog" aria-modal="true">' + html + '</div>'; el.hidden = false; box = el.firstElementChild;
      if (!old || head(box) !== was) return; box.style.animation = 'none'; box.scrollTop = top;
      for (x in typed) { f = document.getElementById(x); if (f && f.defaultValue === typed[x][0]) f.value = typed[x][1]; }
      if (fa) [].some.call(box.querySelectorAll('button,input,select'), function (b) { if (fa[0] ? b.id !== fa[0] : !fa[1] || b.getAttribute('data-a') !== fa[1] || b.getAttribute('data-v') !== fa[2]) return false; if (b.type !== 'text') b.focus({ preventScroll: true }); return true; });
    }
  };
})();
