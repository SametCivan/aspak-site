/* Ekranda ölçme: canlı sayfayı önbelleksiz yeniden kurar, açılır açılmaz hızlı kaydırır; takılmaları ve hangi görüntünün (net / küçük kopya) çizildiğini yazar */
async function OLC(ayar) {
  var A = Object.assign({ betik: null, onbellek: 'no-store', basla: 300, adim: 130, ara: 70, n: 55, sure: 9000 }, ayar), H = await (await fetch('/index.html', { cache: 'no-store' })).text(), kod = null;
  if (A.betik) { kod = await (await fetch(A.betik, { cache: 'no-store' })).text(); if (A.degis) A.degis.forEach(function (q) { if (kod.indexOf(q[0]) < 0) throw new Error('bulunamadı: ' + q[0].slice(0, 40)); kod = kod.replace(q[0], q[1]); }); kod = kod.replace(/\w+\.currentScript&&\w+\.currentScript\.src\?\w+\.currentScript\.src\.replace\([^)]*\):""/, '"https://aspakbodrum.com/"').replace(/d\.currentScript && d\.currentScript\.src \? [^:]*: ''/, "'https://aspakbodrum.com/'"); }
  var on = function (A) {
    var f0 = window.fetch; window.fetch = function (u, o) { o = Object.assign({}, o || {}); if (A.onbellek) o.cache = A.onbellek; return f0.call(window, u, o); };
    var G = window.OLC_G = { ara: [], uzun: [], ornek: [], t0: performance.now(), basla: 0, bit: 0, son: 0, isler: [] };
    try { new PerformanceObserver(function (l) { l.getEntries().forEach(function (e) { G.uzun.push([Math.round(e.startTime - G.t0), Math.round(e.duration)]); }); }).observe({ entryTypes: ['longtask'] }); } catch (e) {}
    var once = 0, r = function (t) { if (once) G.ara.push([Math.round(t - G.t0), +(t - once).toFixed(1)]); once = t; var F = window.__film; if (F) G.ornek.push([Math.round(t - G.t0), +F.simdi().toFixed(2), F.net ? +F.net().toFixed(2) : 1]); if (!G.son) requestAnimationFrame(r); }; requestAnimationFrame(r);
    window.addEventListener('load', function () { G.yuk = Math.round(performance.now() - G.t0); setTimeout(function () {
      G.basla = Math.round(performance.now() - G.t0); var i = 0, el = document.querySelector('.film-y'), zm = setInterval(function () { if (i++ >= A.n) { clearInterval(zm); G.bit = Math.round(performance.now() - G.t0); return; } el.dispatchEvent(new WheelEvent('wheel', { deltaY: A.adim, bubbles: true, cancelable: true, clientX: innerWidth / 2, clientY: innerHeight / 2 })); }, A.ara);
    }, A.basla); });
    setTimeout(function () { G.son = 1; }, A.sure);
  };
  H = H.replace(/<head>/i, '<head><script>(' + on + ')(' + JSON.stringify(A) + ')<\/script>'); if (kod) H = H.replace(/<script[^>]*js\/sinema\.js[^>]*><\/script>/, function () { return '<script>' + kod.replace(/<\/script/g, '<\\/script') + '<\/script>'; });
  document.open(); document.write(H); document.close();
}
function OLC_OZET() {
  var G = window.OLC_G, k = G.ara.filter(function (q) { return q[1] > 45; }), O = G.ornek.filter(function (q) { return q[0] >= G.basla && q[0] <= G.bit + 400; }), bul = O.filter(function (q) { return q[2] < 0.5; }).length, yf = [], a = null;
  O.forEach(function (q) { var b = q[2] < 0.5; if (b && a === null) a = q; if (!b && a !== null) { yf.push([a[0], q[0] - a[0], a[1], q[1]]); a = null; } }); if (a !== null) yf.push([a[0], O[O.length - 1][0] - a[0], a[1], O[O.length - 1][1]]);
  return JSON.stringify({ yuklendi: G.yuk, kaydirma: [G.basla, G.bit], takilma: k, uzunIs: G.uzun, bulanikYuzde: O.length ? Math.round(100 * bul / O.length) : null, bulanikAralik: yf, sonFilm: O.length ? O[O.length - 1][1] : null, kareSn: O.length ? Math.round(O.length / (O[O.length - 1][0] - O[0][0]) * 1000) : 0, gorunur: document.visibilityState, dis: outerWidth });
}
