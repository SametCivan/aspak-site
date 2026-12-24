/* Ekranda ölçme 2: canlı sayfayı önbelleksiz kurar (isterse yeni betikle), açılır açılmaz kaydırır; takılma, bulanık görüntü, donan görüntü ve kare başına iş süresi */
async function OLC(ayar) {
  var A = Object.assign({ betik: null, video: null, onbellek: 'no-store', basla: 300, adim: 130, ara: 70, n: 55, geri: 0, sure: 9000 }, ayar), H = await (await fetch('/index.html', { cache: 'no-store' })).text(), kod = null;
  if (A.betik) { kod = await (await fetch(A.betik, { cache: 'no-store' })).text(); (A.soguk ? [['gl_FragColor=vec4(mix(a,b,n/(m+n+1e-5)),1.);', 'gl_FragColor=vec4(mix(a,b,n/(m+n+1e-5))+' + (Math.random() * 1e-5).toFixed(9) + ',1.);']] : []).concat(A.degis || []).forEach(function (q) { if (kod.indexOf(q[0]) < 0) throw new Error('bulunamadı: ' + q[0].slice(0, 40)); kod = kod.replace(q[0], q[1]); }); var k0 = kod; kod = kod.replace(/d\.currentScript && d\.currentScript\.src \? [^:]*: ''/, "'https://aspakbodrum.com/'"); if (k0 === kod) throw new Error('kok bulunamadı'); }
  var on = function (A) {
    var f0 = window.fetch; window.fetch = function (u, o) { o = Object.assign({}, o || {}); if (A.onbellek) o.cache = A.onbellek; if (A.video && /film\/y\/[uv]-\d+\.avif$/.test(u)) u = A.video + u.split('/').pop(); return f0.call(window, u, o); };
    var G = window.OLC_G = { ara: [], uzun: [], ornek: [], is: [], ciz: [], t0: performance.now(), basla: 0, bit: 0, son: 0 }, kim = new WeakMap(), no = 0, raf = window.requestAnimationFrame.bind(window), simdiki = null;
    window.requestAnimationFrame = function (c) { return raf(function (t) { var a = performance.now(); simdiki = null; c(t); var s = performance.now() - a; if (simdiki) G.is.push([Math.round(a - G.t0), +s.toFixed(1)]); }); };
    var d0 = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (im) { if (this.canvas.id === 'film') { if (!kim.has(im)) kim.set(im, ++no); simdiki = [im.width || im.naturalWidth, im.getContext ? 'ara' + performance.now() : kim.get(im)]; G.ciz.push([Math.round(performance.now() - G.t0), simdiki[0], simdiki[1], window.__film ? +window.__film.simdi().toFixed(2) : 0]); } return d0.apply(this, arguments); };
    try { new PerformanceObserver(function (l) { l.getEntries().forEach(function (e) { G.uzun.push([Math.round(e.startTime - G.t0), Math.round(e.duration)]); }); }).observe({ entryTypes: ['longtask'] }); } catch (e) {}
    var once = 0, r = function (t) { if (once) G.ara.push([Math.round(t - G.t0), +(t - once).toFixed(1)]); once = t; var F = window.__film; if (F) G.ornek.push([Math.round(t - G.t0), +F.simdi().toFixed(2), F.kaynak ? (F.kaynak() === 'kucuk' ? 0 : 1) : F.net()]); if (!G.son) raf(r); }; raf(r);
    window.addEventListener('load', function () { G.yuk = Math.round(performance.now() - G.t0); setTimeout(function () {
      G.basla = Math.round(performance.now() - G.t0); var i = 0, el = document.querySelector('.film-y'), zm = setInterval(function () { if (i++ >= A.n + A.geri) { clearInterval(zm); G.bit = Math.round(performance.now() - G.t0); return; } el.dispatchEvent(new WheelEvent('wheel', { deltaY: i > A.n ? -A.adim : A.adim, bubbles: true, cancelable: true, clientX: innerWidth / 2, clientY: innerHeight / 2 })); }, A.ara);
    }, A.basla); });
    setTimeout(function () { G.son = 1; }, A.sure);
  };
  H = H.replace(/<head>/i, '<head><script>(' + on + ')(' + JSON.stringify(A) + ')<\/script>'); if (kod) H = H.replace(/<script[^>]*js\/sinema\.js[^>]*><\/script>/, function () { return '<script>' + kod.replace(/<\/script/g, '<\\/script') + '<\/script>'; });
  document.open(); document.write(H); document.close();
}
function OLC_OZET() {
  var G = window.OLC_G, son = G.bit + 400, ic = function (q) { return q[0] >= G.basla && q[0] <= son; }, k = G.ara.filter(function (q) { return q[1] > 40; }), O = G.ornek.filter(ic), bul = O.filter(function (q) { return q[2] < 0.5; }).length, S = G.is.filter(ic).map(function (q) { return q[1]; }).sort(function (a, b) { return a - b; }), yz = function (p) { return S.length ? S[Math.min(S.length - 1, Math.floor(S.length * p))] : null; };
  var D = [], a = null; G.ciz.filter(ic).forEach(function (q) { if (!a || a[2] !== q[2]) { if (a && a.son - a[0] > 60 && Math.abs(a.f - a[3]) > 0.4) D.push([a[0], a.son - a[0], +Math.abs(a.f - a[3]).toFixed(1)]); a = q.slice(); } a.son = q[0]; a.f = q[3]; });
  var fark = 0; G.ciz.filter(ic).forEach(function (q, i, L) { if (i && L[i - 1][2] !== q[2]) fark++; });
  return JSON.stringify({ yuklendi: G.yuk, kaydirma: [G.basla, G.bit], takilma40: k, uzunIs: G.uzun, bulanikYuzde: O.length ? Math.round(100 * bul / O.length) : null, donanGoruntu: D, yeniGoruntuSn: Math.round(fark / ((son - G.basla) / 1000)), isMs: { orta: yz(0.5), yuzde95: yz(0.95), en: yz(1) }, sonFilm: O.length ? O[O.length - 1][1] : null, kareSn: O.length ? Math.round(O.length / (O[O.length - 1][0] - O[0][0]) * 1000) : 0, video: window.__film && __film.video ? __film.video() : null, gorunur: document.visibilityState, dis: outerWidth });
}
