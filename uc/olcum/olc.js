/* akıcılık ölçümü. OLC.hepsi(): sonuç window.__sonuc'ta; OLC.baslat()/bitir(ad): dışarıdan verilen gerçek tekerlek için */
window.OLC = (function () {
  var ac = false, son = 0, h = [], yer = []; (function don(z) { requestAnimationFrame(don); if (ac && son) { h.push(Math.round((z - son) * 10) / 10); if (z - son > 45) yer.push([Math.round(z - son), Math.round(scrollY), h.length]); } son = z; })(0);
  var bekle = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var baslat = function () { h = []; yer = []; ac = true; }, bitir = function () { ac = false; var a = h.slice(1), s = a.slice().sort(function (x, y) { return x - y; }); return { kare: a.length, orta: s[s.length >> 1], enUzun: s[s.length - 1], ust25: a.filter(function (x) { return x > 25; }).length, ust45: yer.slice(0, 8), son: Math.round(scrollY) }; };
  var topla = async function (is) { baslat(); await is(); return bitir(); };
  var su = function (id) { var k = document.getElementById(id); return k.matches('[data-su]') ? k : k.querySelector('[data-su]'); };
  var git = function (id, ek) { var r = document.getElementById(id).getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (ek || 0), behavior: 'instant' }); return Math.round(scrollY); };
  var fare = async function (el, ms) { var t0 = performance.now(), r = el.getBoundingClientRect(), a; while (performance.now() - t0 < ms) { a = (performance.now() - t0) / ms; el.dispatchEvent(new PointerEvent('pointermove', { clientX: r.left + r.width * (.05 + .9 * a), clientY: 300 + 300 * Math.abs(Math.sin(a * 6)), pointerType: 'mouse', bubbles: true })); await bekle(16); } };
  var g = document.createElement('canvas').getContext('webgl'), e = g && g.getExtension('WEBGL_debug_renderer_info');
  return { baslat: baslat, bitir: bitir, git: git, filmSon: function (ek) { var f = document.querySelector('.film'); scrollTo({ top: f.offsetTop + f.offsetHeight - innerHeight + (ek || 0), behavior: 'instant' }); return Math.round(scrollY); },
    kalp: function () { var i = document.createElement('i'), n = 0; i.style.cssText = 'position:fixed;right:0;bottom:0;width:2px;height:2px;z-index:99;background:#03070c;will-change:transform'; document.body.appendChild(i); (function f() { i.style.transform = 'translateX(' + (n ^= 1) + 'px)'; requestAnimationFrame(f); })(); return 1; },
    hepsi: async function () {
      var S = { gorunur: document.visibilityState, pencere: [outerWidth, outerHeight, innerWidth, innerHeight, screenX, screenY, devicePixelRatio], kart: e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'webgl yok' }; window.__sonuc = S;
      for (var id of ['kisaca', 'referanslar', 'tesis']) { git(id); await bekle(5200); var c = su(id).querySelector('canvas.su-t'), b = c ? c.width : 0; S[id] = { durgun: await topla(function () { return bekle(2500); }), fareli: await topla(function () { return fare(su(id), 3000); }) }; c = su(id).querySelector('canvas.su-t'); S[id].tuval = c ? [b, c.width, c.height] : 'yok'; await bekle(300); }
      S.kay = []; git('kisaca', -300); await bekle(2500); for (var i = 0; i < 14; i++) { var y = i < 7 ? 520 : -520; S.kay.push(await topla(async function () { scrollBy({ top: y, behavior: 'smooth' }); await bekle(1150); })); await bekle(500); }
      S.bitti = 1; return S; } };
})();
