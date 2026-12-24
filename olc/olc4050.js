/* 4050'li laptopta ekranda ölçüm. OLC_AYAR(no, T): deneme ayarı; L2_OZET(): gerçek tekerlek denemesinin özeti */
function OLC_AYAR(no, T) {
  var yeni = { betik: T + 'v17/js/sinema.js', video: T + 'v16/v/', soguk: 1 }, eski = { betik: T + 'v14b/sinema.js', soguk: 1 };
  var gunluk = 'window.L2=[];(function f(t){L2.push([t,scrollY,window.__film?__film.simdi():0,window.__film&&__film.kaynak?__film.kaynak():0]);requestAnimationFrame(f)})(performance.now());';
  var kalp = '(function(){var e=document.createElement("i"),n=0;e.style.cssText="position:fixed;right:0;bottom:0;width:2px;height:2px;z-index:99;background:#03070c;will-change:transform";document.body.appendChild(e);(function f(){e.style.transform="translateX("+(n^=1)+"px)";requestAnimationFrame(f)})()})();';
  var on = function (k) { return [['(function () {', k + '\n(function () {']]; };
  return [
    Object.assign({}, eski),                                                        // 0: canlı sürüm, ilk ziyaret, hemen hızlı kaydırma
    Object.assign({}, yeni),                                                        // 1: yeni sürüm, aynısı
    Object.assign({}, yeni, { n: 45, geri: 40, ara: 50 }),                          // 2: ileri geri
    Object.assign({}, yeni, { adim: 220, ara: 50, n: 34 }),                         // 3: çok hızlı
    Object.assign({}, yeni, { n: 0, sure: 60000, degis: on(gunluk) }),              // 4: gerçek tekerlek, filmden çıkış ve dönüş
    Object.assign({}, yeni, { n: 0, sure: 60000, degis: on(gunluk + kalp) }),       // 5: aynısı, köşede sürekli kıpırdayan 2 piksellik nokta
    Object.assign({}, eski, { n: 0, sure: 60000, degis: on(gunluk) })               // 6: canlı sürüm, gerçek tekerlek
  ][no];
}
function L2_OZET() {
  var o = [], u = [], k = {}, i, d; for (i = 1; i < L2.length; i++) { d = L2[i][0] - L2[i - 1][0]; u.push(d); k[L2[i][3]] = (k[L2[i][3]] || 0) + 1; if (d > 45) o.push([Math.round(L2[i - 1][0] - L2[0][0]), Math.round(d), Math.round(L2[i - 1][1]), Math.round(L2[i][1]), +L2[i - 1][2].toFixed(1), +L2[i][2].toFixed(1)]); }
  u.sort(function (a, b) { return a - b; }); return JSON.stringify({ yenileme: +u[u.length >> 1].toFixed(1), kare: u.length, bosluk: o, kaynak: k, video: window.__film && __film.video ? __film.video() : 0 });
}
function OLC_BILGI() { var g = document.createElement('canvas').getContext('webgl'), e = g && g.getExtension('WEBGL_debug_renderer_info'); return [outerWidth + 'x' + outerHeight, 'konum ' + screenX, 'ic ' + innerWidth + 'x' + innerHeight, 'dpr ' + devicePixelRatio, document.visibilityState, e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'webgl yok', navigator.userAgent.replace(/.*(Chrome\/[\d.]+).*?(Edg\/[\d.]+)?$/, '$1 $2')].join(', '); }
