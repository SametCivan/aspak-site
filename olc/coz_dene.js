/* video dilimini açma hızı ve renk farkı: COZ(adres kökü, dilimler, donanım) */
async function COZ(kok, D, hw, tur) {
  var R = [], K = {};
  for (var a of D) { var b = new Uint8Array(await (await fetch(kok + ('00' + a).slice(-3) + '.ivf')).arrayBuffer()), dv = new DataView(b.buffer), p = 32, C = []; while (p < b.length) { var n = dv.getUint32(p, true); C.push(b.subarray(p + 12, p + 12 + n)); p += 12 + n; } K[a] = C; }
  var cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080; var cx = cv.getContext('2d', { alpha: false }), hata = '';
  var cik = null, dec = new VideoDecoder({ output: function (f) { cik(f); }, error: function (e) { hata = e.message; } });
  dec.configure({ codec: tur || 'av01.0.08M.08', codedWidth: 1920, codedHeight: 1080, hardwareAcceleration: hw, optimizeForLatency: true });
  for (var t = 0; t < 2; t++) for (var a of D) {
    var t0 = performance.now(), ilk = 0, say = 0, bm = [], sure = [], bic = '', son = [];
    cik = function (f) { if (!say) { ilk = performance.now() - t0; bic = f.format + ' ' + f.colorSpace.matrix + ' ' + f.colorSpace.transfer + ' ' + f.colorSpace.fullRange; } say++; var t1 = performance.now(); bm.push(createImageBitmap(f).then(function (im) { sure.push(performance.now() - t1); f.close(); son.push(im); })); };
    K[a].forEach(function (c, i) { dec.decode(new EncodedVideoChunk({ type: i ? 'delta' : 'key', timestamp: i * 1000, data: c })); });
    await dec.flush(); var td = performance.now() - t0; await Promise.all(bm); var tb = performance.now() - t0, t2 = performance.now(); son.forEach(function (im) { cx.drawImage(im, 0, 0); }); cx.getImageData(0, 0, 1, 1); var tc = performance.now() - t2; son.forEach(function (im) { im.close(); });
    sure.sort(function (a, b) { return a - b; }); R.push({ dilim: a, tur: t, kare: say, ilk: Math.round(ilk), coz: Math.round(td), bitmapli: Math.round(tb), bmOrta: +(sure[sure.length >> 1] || 0).toFixed(1), ciz: Math.round(tc), bic: bic });
  }
  dec.close(); return JSON.stringify({ hw: hw, hata: hata, R: R });
}
