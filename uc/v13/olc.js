/* akıcılık ölçümü: OLC.hepsi() */
window.OLC = (function () {
  var L = [], ac = false, son = 0, hedef = null; (function don(z) { requestAnimationFrame(don); if (ac && son) hedef.push(Math.round((z - son) * 10) / 10); son = z; })(0);
  var bekle = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var topla = async function (is) { hedef = []; ac = true; await is(); ac = false; var h = hedef.slice(1), s = h.slice().sort(function (a, b) { return a - b; }); return { kare: h.length, orta: s[s.length >> 1], enUzun: s[s.length - 1], ust25: h.filter(function (x) { return x > 25; }).length, ust45: h.filter(function (x) { return x > 45; }).length, ust150: h.filter(function (x) { return x > 150; }).length }; };
  var git = function (id, ek) { var r = document.getElementById(id).getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (ek || 0), behavior: 'instant' }); };
  var fare = async function (el, ms) { var t0 = performance.now(), r = el.getBoundingClientRect(); while (performance.now() - t0 < ms) { var a = (performance.now() - t0) / ms; el.dispatchEvent(new PointerEvent('pointermove', { clientX: r.left + r.width * (.05 + .9 * a), clientY: 200 + 300 * Math.abs(Math.sin(a * 6)), pointerType: 'mouse', bubbles: true })); await bekle(16); } };
  return { topla: topla, git: git, bekle: bekle, hepsi: async function () {
    var S = { hidden: document.hidden, pencere: [outerWidth, outerHeight, innerWidth, innerHeight, screenX, screenY, devicePixelRatio] }, k; window.__sonuc = S;
    for (var id of ['kisaca', 'referanslar', 'tesis']) { git(id); await bekle(4800); k = document.getElementById(id); k = k.matches('[data-su]') ? k : k.querySelector('[data-su]'); var c = k.querySelector('canvas.su-t'); S[id] = { tuval: c ? [c.width, c.height, c.style.visibility] : null, durgun: await topla(function () { return bekle(2500); }), fareli: await topla(function () { return fare(k, 3000); }) }; await bekle(300); }
    S.kay = []; git('kisaca', -300); await bekle(2500); for (var i = 0; i < 14; i++) { var y = i < 7 ? 520 : -520; S.kay.push(await topla(async function () { scrollBy({ top: y, behavior: 'smooth' }); await bekle(1150); })); await bekle(500); }
    S.bitti = 1; return S; } };
})();
