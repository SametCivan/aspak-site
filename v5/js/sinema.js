/* Aspak Bodrum: kaydırdıkça ilerleyen film arka planı, buhar katmanı, havlu temizleme, menüler, sorular,
   galeri, teklif formu (teklif.php) ve çerez izni. Bütün sayfalar bu dosyayı kullanır. Dış kütüphane yok. */
(function () {
  'use strict';
  var d = document, html = d.documentElement, w = window;
  var $ = function (s, el) { return (el || d).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); };
  var onizleme = html.hasAttribute('data-onizleme');
  var az = w.matchMedia('(prefers-reduced-motion: reduce)'), ince = w.matchMedia('(hover: hover) and (pointer: fine)');
  var sinir = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  var yum = function (a, b, x) { x = sinir((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  var ag = navigator.connection, yavas = !!(ag && /2g|3g/.test(ag.effectiveType || ''));   // yavaş bağlantıda karelerin yarısı yüklenir
  var kok = d.currentScript && d.currentScript.src ? d.currentScript.src.replace(/js\/[^\/]*$/, '') : '';
  var yol = function (p) { return (w.GOMULU && w.GOMULU[p]) || kok + 'film/' + p + '.webp'; };   // tek dosyalık kopyada görüntüler sayfanın içindedir

  /* ---------- film ---------- */
  /* k: kare klasörü, n: kare sayısı, m: makine sonu, s: su sonu, f: dozaj sahnesinin ilk karesi, g: dozajın tam adım sayısı (f = n ise dozaj sahnesi hareketsizdir), y: yarım adımla çizilen aralıklar,
     z: makinenin kapağı hızla dönerken araya giren yarım kareler (16.5 = 016h.webp) ve zh: onların ölçekleri, d: tambur camı, h: çiftlerin hareket ölçekleri, e: ürün etiketlerinin yerleri */
  var SET = /*FILM*/{ l: { k: "g", n: 201, m: 45, s: 73, f: 117, g: 64, y: [[5,15],[50,60]], d: [0.65052, 0.28981, 0.14635, 0.28426], h: "35 39 3f 3w 4i 56 5u 6i 74 7o 84 8g 8n 8o 8l 8d 8s 94 9c ai gx qk 11p 1cr 1bh xu p0 i2 df b8 by cu e5 hn kh ns s6 s9 10g t2 t4 u3 w4 we vd 13b 18o ys 12e 13y 14j 19q 14l 1cl 132 1g4 199 12l 1m2 159 17w 1lx 15r 13v 13p 16s 19b 17a 1ie 13t 1b8 131 120 127 14s 13n 12p 1bl 1s7 1ux 1yd 1qk 20b 129 v8 12s 1g4 1jo 11k 12m tl 1b3 1r4 yz k9 gx jm ea f8 lp a1 cr es fv ga bx fh d2 cd 8u 6y 7q 7a 7n 6n 3c 0 1y 5j 8m b8 dp 7p 86 8k 8w 95 9c 9h 9k 9k 9h 9c 94 8t 8f 7y 7p 7y 87 8f 8l hl hv hu hk gz g4 ey ef do ch de ez hv ks ni q0 s9 u8 w9 x6 xh x5 vz tv vi 11q yr nb ef bw ju ow mr f8 et 91 at ck gh jp lx mq mp mr mo m5 ld kg jb hf fe df bo ah 9e f5 9o 3f", e: {"dual":[[476,1123],[475,1107],[471,1064],[464,1003],[454,932],[439,860],[419,797],[394,748],[367,694],[337,636],[303,577],[263,520],[213,472],[147,440],[55,432],[-81,458],[-261,509],[-486,582],[-745,670],[-996,757],[-1157,813],[-1192,830],[-927,770],[-504,662],[-217,588],[-138,584],[-180,643],[-103,696],[103,700],[287,683],[403,667],[457,658],[464,657]],"supremo":[[604,1061],[604,1046],[604,1006],[602,949],[598,883],[591,817],[581,761],[566,718],[551,671],[534,621],[514,570],[488,519],[451,474],[396,442],[315,434],[195,459],[39,510],[-152,582],[-370,666],[-586,749],[-750,805],[-853,832],[-719,788],[-396,689],[-147,616],[-67,612],[-77,666],[33,709],[236,704],[400,684],[497,666],[542,657],[548,656]],"neutr":[[686,1022],[687,1008],[688,970],[689,915],[689,853],[688,791],[684,738],[676,699],[670,657],[663,613],[655,566],[640,519],[615,476],[571,444],[500,436],[391,461],[249,512],[80,583],[-112,665],[-304,745],[-464,802],[-598,835],[-548,804],[-302,714],[-84,643],[-5,638],[10,688],[141,720],[336,708],[482,685],[566,667],[604,657],[609,656]],"soft":[[781,979],[782,966],[786,930],[790,879],[796,821],[800,763],[804,715],[805,680],[810,644],[817,606],[824,566],[828,525],[821,485],[795,454],[738,446],[644,472],[519,523],[373,592],[212,672],[49,749],[-96,806],[-248,848],[-287,838],[-144,761],[24,694],[101,686],[148,726],[300,741],[476,717],[594,689],[659,669],[687,659],[690,658]],"vana":[[978,736],[981,723],[989,690],[1001,642],[1017,588],[1036,532],[1056,485],[1077,450],[1108,412],[1149,371],[1199,325],[1253,272],[1302,215],[1331,163],[1321,134],[1261,144],[1170,180],[1067,229],[964,279],[872,318],[799,335],[725,323],[635,297],[565,281],[558,294],[604,335],[707,403],[820,467],[879,506],[900,526],[905,536],[905,540],[905,540]]}, z: [16, 27], zh: "4d 4g 4j 4m 4p 4s 55 5m 7i 9m c0 em hf kb n3 pp qa lq ih fq dr bl" }, p: { k: "d", n: 99, m: 37, s: 59, f: 99, g: 54, y: [], d: [0.42940, 0.31380, 0.19907, 0.11979], h: "bx bt ce ac cm el f7 fr gi hh kw fi g3 f9 14b eb gm qx 1b7 w7 rv 1pb 2bc 16g 2mq 2g6 1kj 1hy 2a6 1ub 32d 18w 26r n3 le kd ue 11m 17u 1aw 19y 12i 1am 1fo 1cm 17e 17a 14l 1jf 1ig 1ar 1fx 14z 1at 1lf 1gn 1lz 1bl 19x 1b6 1k7 174 14j 14r 19x 1q6 1mn 1fv 12u 100 152 1ai 19f 17o 1cc 1f7 or qf mj 98 j9 1as 1b1 vx h6 9h 9r e5 nz z5 mz dm et k7 nf od k0 8i 0", e: {} } }/*FILM*/;
  var filmli = html.classList.contains('filmli');                  // sayfanın başındaki kısa betik karar verir (az hareket ve veri tasarrufunda kapalı)
  var film = $('.film'), acl = $('.acl'), ust = $('.ust-m'), altB = $('#alt-b');
  var fare = { x: 0, y: 0, hx: 0, hy: 0 };
  if (filmli && $('#film')) (function () {
    var cv = $('#film'), cx = cv.getContext('2d', { alpha: false }), karart = $('.karart'), dosya = location.protocol === 'file:';
    var aralik = function (el, y) { var v = el.getAttribute('data-' + y); return v ? v.split(',').map(Number) : null; };   // alt sayfalarda filmin yalnız bir parçası oynar: data-l="116,100"
    var parca = function (s, el) { return $$(s, el).map(function (e) { return { el: e, ad: e.getAttribute('data-n'), a: +e.getAttribute('data-a'), b: +e.getAttribute('data-b'), son: -1 }; }); };
    var bolumler = $$('[data-film]').map(function (el) {
      return { el: el, ad: el.getAttribute('data-film'), isik: +el.getAttribute('data-isik'), sis: +el.getAttribute('data-sis') || 0, l: aralik(el, 'l'), p: aralik(el, 'p'),
        yapisik: !!$('.film-y', el), sah: parca('.sah', el), etk: parca('.etk', el), ray: $('.ray i', el), adlar: $$('.serit li', el), kaydir: $('.kaydir', el), sonP: -1 };
    }), sonYn = 1, dozaj = bolumler.filter(function (b) { return b.ad === 'dozaj'; })[0];
    var yon = '', S = null, kare = [], bmp = {}, bekleyen = 0, afis = {}, W = 0, H = 0, simdi = 0, cizilen = -9, etkin = null, kayT = 0, ky = 0, ilk = 0, sonuncu = 0, uc = 0, acildi = false, yer = null;
    var sira = [], surer = 0, istenen = {}, harita = {}, olcek = [], olcekZ = [];

    var kur = function () {                                       // ekran oranına göre yatay ya da dikey film
      var y = w.innerWidth / w.innerHeight <= 0.85 ? 'p' : 'l';
      if (y !== yon) {
        yon = y; S = SET[y]; uc = S.f - 1; ilk = film ? 0 : uc; sonuncu = film ? uc : 0; var coz36 = function (v) { return parseInt(v, 36) / 1e4; }; olcek = S.h.split(' ').map(coz36); olcekZ = S.z ? S.zh.split(' ').map(coz36) : [];
        if (!film) bolumler.forEach(function (b) { if (b[y]) { ilk = Math.min(ilk, b[y][0], b[y][1]); sonuncu = Math.max(sonuncu, b[y][0], b[y][1]); } });
        kare = []; sira = []; istenen = {}; harita = {}; ara.sil(); Object.keys(bmp).forEach(function (k) { bmp[k].close && bmp[k].close(); }); bmp = {};
        afis = {}; ['afis', 'son'].forEach(function (a) { if (a === 'afis' ? ilk > 0 : sonuncu < uc) return; var im = new Image(); im.onload = function () { if (y === yon) { afis[a] = im; cizilen = -9; } }; im.src = yol(a === 'son' ? S.k + '/son' : 'afis-' + y); });
        if (d.readyState === 'complete') basla(); else w.addEventListener('load', basla, { once: true });
      }
      var r = Math.min(w.devicePixelRatio || 1, 2), bw = cv.clientWidth, bh = cv.clientHeight, k = Math.min(r, (y === 'l' ? 1920 : 1080) / bw);
      W = Math.round(bw * k); H = Math.round(bh * k); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } cizilen = -9;
      var m = getComputedStyle($('.afis')).transform; kayT = m !== 'none' && w.DOMMatrixReadOnly ? new DOMMatrixReadOnly(m).m42 * k : 0;   // CSS'teki yukarı kaydırma
    };
    var kayma = function (k) {                                    // kısa telefon ekranında makine ve havlular yazının üstünde kalsın
      if (!film) return kayT; if (yon !== 'p' || k > uc) return 0; var kisa = sinir((W / H - 0.47) / 0.15, 0, 1);
      return kayT * (1 - yum(1, 15, k)) - 0.12 * H * kisa * yum(S.s, S.s + 8, k) * (1 - yum(uc - 15, uc, k));
    };

    /* yükleme: kareler sıkıştırılmış haliyle bellekte durur; önce seyrek olanlar gelir, sonra araları */
    var basla = function () { iste(ilk, sonuncu); if (film) donYukle(); };
    var iste = function (a, b, one) { if (a > b) return;
      if (istenen[a]) { if (one) { var onde = function (i) { return i === 'akis-2' || i >= S.f ? 1 : 0; }; sira.sort(function (x, y) { return onde(y) - onde(x); }); } return; } istenen[a] = 1; var i, L = [], var_ = {};
      [16, 8, 4, 2, 1].forEach(function (s) { if (s === 1 && yavas) return; for (i = a; i <= b; i += s) if (!var_[i]) { var_[i] = 1; L.push(i); } });
      if (!yavas) { L.splice(Math.ceil(L.length / 2), 0, a >= S.f ? 'akis-2' : 'akis-1'); if (S.z && a < S.z[1] && b > S.z[0]) { L.push('akis-3'); for (i = Math.max(a, S.z[0]); i < Math.min(b, S.z[1]); i++) L.push(i + 0.5); } } sira = one ? L.concat(sira) : sira.concat(L); sonraki();
    };
    var sonraki = function () { while (surer < 8 && sira.length) getir(sira.shift(), yon); };
    var getir = function (i, y) {
      var u = yol(S.k + '/' + (typeof i === 'string' ? i : ('00' + Math.floor(i)).slice(-3) + (i % 1 ? 'h' : ''))), bitti = function (v) {
        surer--; if (v && y === yon) { if (typeof i === 'string') haritala(i, v, y); else { kare[i] = v; if (Math.abs(i - simdi) < 9) cizilen = -9; } } sonraki();
      }; surer++;
      if (dosya) { var im = new Image(); im.onload = function () { bitti(im); }; im.onerror = function () { bitti(); }; im.src = u; }
      else fetch(u, { priority: 'low' }).then(function (r) { return r.ok ? r.blob() : null; }).then(bitti, function () { bitti(); });
    };
    var haritala = function (ad, v, y) { w.createImageBitmap(v, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(function (b) { if (y === yon) harita[ad] = b; }, function () { }); };

    /* çözme: konumun çevresindeki birkaç kare arka planda açılır, uzaktakiler bırakılır */
    var sinirlar = function (k) { return k > uc + 0.5 ? [S.f, S.n - 1] : [ilk, Math.min(sonuncu, uc)]; };
    var yuklu = function (i, yn, u) { for (; yn > 0 ? i <= u : i >= u; i += yn) if (kare[i]) return i; return -1; };
    var acik = function (i) { return bmp[i] && !bmp[i].bos ? bmp[i] : null; };
    var pencere = function (k, yn) { sonYn = yn;
      var A = sinirlar(k), i = Math.floor(k), L = yn > 0 ? [i, i + 1, i + 0.5, i + 1.5, i + 2, i + 3, i + 2.5, i + 4, i + 5, i + 3.5, i - 1] : [i + 1, i, i + 0.5, i - 0.5, i - 1, i - 2, i - 1.5, i - 3, i - 4, i - 2.5, i + 2];
      if (!kare[i] || !kare[i + 1]) L.unshift(yuklu(i, -1, A[0]), yuklu(i + 1, 1, A[1]));
      Object.keys(bmp).forEach(function (j) { if (Math.abs(j - k) > (j % 1 ? 4 : 8) && L.indexOf(+j) < 0) { bmp[j].close && bmp[j].close(); delete bmp[j]; } });
      L.forEach(function (j) {
        if (j < A[0] || j > A[1] || !kare[j] || bmp[j] || bekleyen > 2) return; var y = yon, yeri = bmp[j] = { bos: 1 }; bekleyen++;
        w.createImageBitmap(kare[j]).then(function (b) { bekleyen--; if (y !== yon || bmp[j] !== yeri) { b.close(); return; } bmp[j] = b; if (Math.abs(j - simdi) < 2) cizilen = -9; pencere(simdi, sonYn); }, function () { bekleyen--; delete bmp[j]; kare[j] = null; });
      });
    };

    /* iki kare arası: hareket haritası her noktanın nereye kaydığını söyler, ara görüntü buna göre üretilir; kareler üst üste binmez */
    var ara = (function () {
      var c = null, g = null, U = {}, dok = [], hr = {}, hrIm = {}, kapali = yavas || dosya;
      var doku = function (t, im, tek) { g.bindTexture(g.TEXTURE_2D, t); var b = tek ? g.LUMINANCE : g.RGBA; g.texImage2D(g.TEXTURE_2D, 0, b, b, g.UNSIGNED_BYTE, im); };
      var yeni = function () { var t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(function (p) { g.texParameteri(g.TEXTURE_2D, p[0], p[1]); }); return t; };
      var ac = function () {
        c = d.createElement('canvas'); g = c.getContext('webgl', { alpha: false, antialias: false, depth: false, failIfMajorPerformanceCaveat: true }); if (!g) return false;
        var golge = function (t, s) { var o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; }, pr = g.createProgram();
        g.attachShader(pr, golge(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
        g.attachShader(pr, golge(g.FRAGMENT_SHADER, '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n' +
          'uniform sampler2D A,B,h;uniform vec2 r,o;uniform vec4 x,y;uniform float f,s,e;' +
          'float oku(vec4 t,vec2 u){float v=(texture2D(h,t.xy+clamp(u,o,1.-o)*t.zw).r*255.-128.)/127.;return sign(v)*v*v*s;}' +
          'float ic(vec2 p){vec2 q=min(p,1.-p);return smoothstep(-.004,.004,min(q.x,q.y));}' +
          'void main(){vec2 u=vec2(gl_FragCoord.x/r.x,1.-gl_FragCoord.y/r.y),d=vec2(oku(x,u),oku(y,u)),p=u-d*f,q=u+d*(1.-f);vec3 a=texture2D(A,p).rgb,b=texture2D(B,q).rgb;' +
          'float k=mix(.5,e,smoothstep(.10,.40,length(a-b))),v=smoothstep(.5-k,.5+k,f),m=(1.001-v)*ic(p),n=(v+.001)*ic(q);gl_FragColor=vec4(mix(a,b,n/(m+n+1e-5)),1.);}'));   // e küçükse iki karenin uyuşmadığı yerde (örtülen kısımlar) karıştırmak yerine yakın olan seçilir
        g.bindAttribLocation(pr, 0, 'a'); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return false; g.useProgram(pr);
        g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
        ['A', 'B', 'h', 'r', 'o', 'x', 'y', 'f', 's', 'e'].forEach(function (n) { U[n] = g.getUniformLocation(pr, n); }); g.uniform1i(U.A, 0); g.uniform1i(U.B, 1); g.uniform1i(U.h, 2); g.pixelStorei(g.UNPACK_ALIGNMENT, 1);
        dok = [{ t: yeni() }, { t: yeni() }, { t: yeni() }]; c.addEventListener('webglcontextlost', function () { kapali = true; }); return true;
      };
      var yukle = function (im, i, koru) {                         // üç dokuluk küçük bellek: aynı kare yeniden gönderilmez
        var q = dok.filter(function (t) { return t.im === im; })[0]; if (q) return q; q = dok.filter(function (t) { return t !== koru; }).sort(function (a, b) { return Math.abs((b.i === undefined ? 1e6 : b.i) - i) - Math.abs((a.i === undefined ? 1e6 : a.i) - i); })[0];
        g.activeTexture(g.TEXTURE3); doku(q.t, im); q.im = im; q.i = i; return q;
      };
      return {
        sil: function () { dok.forEach(function (t) { t.im = t.i = undefined; }); hrIm = {}; },
        ciz: function (i, f, A, B, yr) {                            // yr: çiftin bir ucu yarım kare
          var pm = i >= S.f, ad = pm ? 'akis-2' : yr ? 'akis-3' : 'akis-1', im = harita[ad], j = pm ? i - S.f : yr ? (i - S.z[0]) * 2 : i, o = yr ? olcekZ[j] : olcek[i], n = yr ? 4 : 8; if (kapali || !im || !o) return null;
          try {
            if (!g && !ac()) { kapali = true; return null; }
            if (c.width !== A.width || c.height !== A.height) { c.width = A.width; c.height = A.height; g.viewport(0, 0, c.width, c.height); }
            if (hrIm[ad] !== im) { g.activeTexture(g.TEXTURE3); doku(hr[ad] = hr[ad] || yeni(), im, true); hrIm[ad] = im; }
            var a = yukle(A, i), b = yukle(B, i + (yr ? 0.5 : 1), a), kw = im.width / n / 2, kh = yon === 'l' ? kw * 9 / 16 : kw * 16 / 9, sx = j % n * 2, sy = Math.floor(j / n);
            g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, a.t); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, b.t); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, hr[ad]);
            g.uniform2f(U.r, c.width, c.height); g.uniform2f(U.o, 0.5 / kw, 0.5 / kh); g.uniform1f(U.f, f); g.uniform1f(U.s, o); g.uniform1f(U.e, pm ? 0.5 : 0.08);
            g.uniform4f(U.x, sx * kw / im.width, sy * kh / im.height, kw / im.width, kh / im.height); g.uniform4f(U.y, (sx + 1) * kw / im.width, sy * kh / im.height, kw / im.width, kh / im.height);
            g.drawArrays(g.TRIANGLES, 0, 3); return c;
          } catch (e) { kapali = true; return null; }
        }
      };
    })();

    var kapla = function (im, alfa, z) {
      var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, o = Math.max(W / iw * Math.max(z, 1), H / ih * z), gw = iw * o, gh = ih * o, py = yon === 'p' ? 0 : 0.3;
      yer = { x: (W - gw) / 2 + fare.x * W * 0.006, y: (H - gh) * py + fare.y * H * 0.006 * (py ? 1 : 0) + ky, w: gw, h: gh };
      cx.globalAlpha = alfa; cx.drawImage(im, yer.x, yer.y, gw, gh);
    };
    var ciz = function (k) {                                      // hareket ederken iki kare arasını üretir, durunca tek ve net karede kalır
      var L = sinirlar(k), i = Math.floor(k), f = k - i, A = acik(i), B = i < L[1] ? acik(i + 1) : null, C = B && harita['akis-3'] ? acik(i + 0.5) : null, z = yon === 'p' && k <= uc ? 1.014 - 0.114 * yum(S.s + 8, uc, k) : 1.014, a = A || (f > 0.5 ? B : null), bas = k < 1 && afis.afis, son = k > uc - 1 && k <= uc && afis.son;
      if (!a) { var en = 99; Object.keys(bmp).forEach(function (j) { if (j >= L[0] && j <= L[1] && acik(j) && Math.abs(j - k) < en) { en = Math.abs(j - k); a = acik(j); } }); }
      cx.imageSmoothingQuality = 'high'; ky = kayma(k); if (z < 1 || ky || !a) { if (!a && !bas && !son && !acildi) return false; cx.globalAlpha = 1; cx.fillStyle = '#03070c'; cx.fillRect(0, 0, W, H); }
      if (A && B && f > 0.004) { var m = C && (f < 0.5 ? ara.ciz(i, f * 2, A, C, true) : ara.ciz(i + 0.5, f * 2 - 1, C, B, true)) || ara.ciz(i, f, A, B); kapla(m || A, 1, z); if (!m) kapla(B, f, z); }
      else if (a) kapla(a, 1, z);
      if (bas) kapla(afis.afis, a ? 1 - k : 1, 1.014);                                                // duran ilk ve son kare daha keskin
      if (son) kapla(afis.son, a ? sinir(k - (uc - 1), 0, 1) : 1, z);
      if (!acildi) { acildi = true; cv.style.visibility = 'visible'; }                               // ilk çizime kadar alttaki afiş görünür
      return true;
    };
    /* açılışta tambur döner: yalnız cam bölgesinin 32 karelik döngüsü */
    var don = { y: '', im: null }, donYukle = function () {
      var y = yon; if (!S.d || don.y === y || ilk > 0) return; don = { y: y, im: null }; var im = new Image(); im.onload = function () { if (don.y === y) { don.im = im; cizilen = -9; } }; im.src = yol('don-' + y);
    };
    var alti = d.createElement('canvas'), ax = alti.getContext('2d');                                // tamburun altındaki temiz görüntü; beklerken yalnız cam bölgesi yeniden çizilir
    var donuyor = function (k) { return k < 1 && !!don.im && don.y === yon && !!afis.afis; };
    var dondur = function (k, t, taze) {
      if (!donuyor(k)) return; var D = S.d, im = afis.afis, o = Math.max(W / im.naturalWidth, H / im.naturalHeight) * 1.014, gw = im.naturalWidth * o, gh = im.naturalHeight * o, py = yon === 'p' ? 0 : 0.3;
      var i = Math.floor(t / 1000 * 24) % 32, sw = don.im.naturalWidth / 8, sh = don.im.naturalHeight / 4;
      var x = (W - gw) / 2 + fare.x * W * 0.006 + D[0] * gw, y = (H - gh) * py + fare.y * H * 0.006 * (py ? 1 : 0) + ky + D[1] * gh, bx = Math.floor(x) - 1, by = Math.floor(y) - 1;
      if (taze) { alti.width = Math.ceil(D[2] * gw) + 3; alti.height = Math.ceil(D[3] * gh) + 3; ax.drawImage(cv, -bx, -by); } else { cx.globalAlpha = 1; cx.drawImage(alti, bx, by); }
      cx.globalAlpha = 1 - k; cx.drawImage(don.im, i % 8 * sw, Math.floor(i / 8) * sh, sw, sh, x, y, D[2] * gw, D[3] * gh);
    };

    var dozSira = function (t) { var k = t * ((S.g || S.n - S.f) - 1), j = k; (S.y || []).forEach(function (a) { j += sinir(k - a[0], 0, a[1] - a[0]); }); return j; };         // sahne zamanı (0-1) -> kaçıncı kare
    var dozKonum = function (j) { (S.y || []).forEach(function (a) { j -= sinir((j - a[0]) / 2, 0, a[1] - a[0]); }); return j; };                                                // kaçıncı kare -> tam adımla konum
    var yoldan = function (p, N) { for (var i = 1; i < N.length; i++) if (p <= N[i][0]) { var a = N[i - 1], b = N[i]; return a[1] + (b[1] - a[1]) * (p - a[0]) / (b[0] - a[0]); } return N[N.length - 1][1]; };
    var hedef = function (b, p) {
      if (b[yon]) return b[yon][0] + (b[yon][1] - b[yon][0]) * p;
      if (b.ad === 'film') return yoldan(p, [[0, 0], [0.035, 0], [0.35, S.m], [0.60, S.s], [0.90, uc], [1, uc]]);
      if (b.ad === 'dozaj') return S.f + dozSira(yoldan(p, [[0, 0], [0.04, 0.02], [0.21, 0.20], [0.54, 0.50], [0.75, 0.77], [0.95, 1], [1, 1]]));
      return S.m + 5 + (S.s - S.m - 9) * p;                                                           // su
    };
    var sahnele = function (b, p) {                               // yazılar kaydırdıkça sırayla gelir ve gider
      if (Math.abs(p - b.sonP) < 0.0002) return; b.sonP = p;
      b.sah.forEach(function (s) {
        var g = s.a ? yum(s.a, s.a + 0.045, p) : 1, c = s.b > 1 ? 1 : 1 - yum(s.b - 0.05, s.b, p), o = g * c; if (o === s.son) return; s.son = o;
        s.el.style.opacity = o.toFixed(3); s.el.style.visibility = o > 0.01 ? 'visible' : 'hidden';
        s.el.style.transform = 'translate3d(0,' + ((1 - c) * -36 + (1 - g) * 26).toFixed(1) + 'px,0)';
      });
      b.ray.style.transform = 'scaleX(' + p.toFixed(4) + ')'; if (b.kaydir) b.kaydir.style.opacity = p > 0.06 ? 0 : 1;
      var on = 0; b.adlar.forEach(function (l, i) { if (p >= +l.getAttribute('data-p')) on = i; }); b.adlar.forEach(function (l, i) { l.classList.toggle('on', i === on); });
    };
    var etiketle = function (b, k) {                              // ürün adları hortumların yanında durur, kamerayla birlikte kayar; telefonda altta liste olur
      var N = (S.g || S.n - S.f) - 1, j = dozKonum(sinir(k - S.f, 0, S.n - 1 - S.f)), t = j / N, r = W / cv.clientWidth, cw = cv.clientWidth;
      b.etk.forEach(function (e) {
        var o = yum(e.a, e.a + 0.045, t) * (1 - yum(e.b - 0.05, e.b, t)), P = S.e[e.ad];
        if (yon === 'l' && P && yer) {
          var i = Math.min(Math.floor(j / 2), P.length - 2), f = (j - 2 * i) / (i === P.length - 2 ? N - 2 * i : 2), x = (yer.x + (P[i][0] + (P[i + 1][0] - P[i][0]) * f) / 1000 * yer.w) / r, y = (yer.y + (P[i][1] + (P[i + 1][1] - P[i][1]) * f) / 1000 * yer.h) / r;
          o *= yum(0, 0.03, x / cw) * (1 - yum(0.86, 0.9, x / cw)); if (o > 0) e.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
        } else e.el.style.transform = '';
        if (o !== e.son) { e.son = o; e.el.style.opacity = o.toFixed(3); e.el.style.visibility = o > 0.01 ? 'visible' : 'hidden'; }
      });
    };

    /* canlı buhar: ince bir sis katmanı, imleç aralar */
    var buhar = $('#buhar'), gl = null, U = {}, sis = 0;
    var sisKur = function () {
    try { gl = buhar.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' }); } catch (e) { gl = null; }
    if (gl) {
      var golge = function (t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
      gl.attachShader(pr, golge(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
      gl.attachShader(pr, golge(gl.FRAGMENT_SHADER, 'precision mediump float;uniform vec2 r,m;uniform float t,y;' +
        'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
        'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}' +
        'float b(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}' +
        'void main(){vec2 u=gl_FragCoord.xy/r;float k=r.x/r.y;vec2 p=vec2(u.x*k,u.y),d=p-vec2(m.x*k,m.y);float e=exp(-dot(d,d)*10.);p+=d*e*.9;' +
        'vec2 q=vec2(b(p*1.5+vec2(t*.05,-t*.03)),b(p*1.5+vec2(5.2-t*.03,1.3)));float f=b(p*vec2(1.7,2.5)+q*1.6+vec2(t*.07,-t*.05));' +
        'float g=smoothstep(.72,0.,u.y)*.95+.10;gl_FragColor=vec4(vec3(.60,.79,.90)*smoothstep(.31,.84,f)*g*y*(1.-e*.55),1.);}'));
      gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
      ['r', 'm', 't', 'y'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); }); buhar.style.opacity = 1; sis = 0;
    }
    }, sisBekle = function () { setTimeout(sisKur, 1200); };
    if (film || bolumler.some(function (b) { return b.sis; })) { if (d.readyState === 'complete') sisBekle(); else w.addEventListener('load', sisBekle, { once: true }); }
    var sisle = function (t) {
      if (!gl) return; var a = Math.max(2, Math.round(w.innerWidth / 4)), b = Math.max(2, Math.round(Math.min(w.innerHeight, 1800) / 4)); if (buhar.width !== a || buhar.height !== b) { buhar.width = a; buhar.height = b; gl.viewport(0, 0, a, b); }
      gl.uniform2f(U.r, a, b); gl.uniform2f(U.m, 0.5 + fare.x * 0.5, 0.5 - fare.y * 0.5); gl.uniform1f(U.t, t / 1000 % 4000); gl.uniform1f(U.y, sis); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    var son = 0, sonSis = 0, vh = 0, sonTaban = null, sonH = 0, durma = 0, gidis = 1;
    var netKare = function (k) { [[S.m, S.m + 2], [S.s, S.s + 5]].forEach(function (a) { if (k >= a[0] && k <= a[1]) k = gidis > 0 ? a[1] + 1 : a[0] - 1; }); return k; };      // iki sahnenin iç içe geçtiği karelerde durulmaz
    var tik = function (t) {
      requestAnimationFrame(tik); if (d.hidden) return; var dt = Math.min(0.1, (t - son) / 1000); son = t; vh = w.innerHeight;
      var en = 0, sec = null, p = 0;
      bolumler.forEach(function (b) { if (b === dozaj && S.n === S.f) return; var r = b.el.getBoundingClientRect(), g = Math.min(r.bottom, vh) - Math.max(r.top, 0); if (g > en) { en = g; sec = b; p = b.yapisik ? -r.top / Math.max(1, r.height - vh) : b.el === acl ? -r.top / r.height : (vh - r.top) / (vh + r.height); } });
      if (!sec) { etkin = null; return; }
      p = sinir(p, 0, 1); if (sec.yapisik) sahnele(sec, p);
      var h = hedef(sec, p); if (Math.abs(h - sonH) > 0.002) { gidis = h > sonH ? 1 : -1; sonH = h; durma = t; }   // kaydırma sürerken film de akar; durunca gittiği yöndeki net kareye yumuşakça oturur
      var hk = t - durma > 110 ? netKare(gidis > 0 ? Math.ceil(h - 0.25) : Math.floor(h + 0.25)) : h, atla = sec !== etkin; if (atla) { if (sec === dozaj) iste(S.f, S.n - 1, true); etkin = sec; karart.style.opacity = 1 - sec.isik; hk = netKare(Math.round(h)); }
      var fk = Math.abs(hk - simdi); simdi = atla || fk > 40 ? hk : simdi + (hk - simdi) * (1 - Math.exp(-dt * (hk !== h ? 9 : 11)));
      if (Math.abs(hk - simdi) < 0.004) simdi = hk;
      if (ince.matches) { fare.x += (fare.hx - fare.x) * (1 - Math.exp(-dt * 5)); fare.y += (fare.hy - fare.y) * (1 - Math.exp(-dt * 5)); }
      var taban = simdi + fare.x * 3 + fare.y * 5, imza = taban + (donuyor(simdi) ? 100 + Math.floor(t / 1000 * 24) % 32 : 0);
      if (Math.abs(imza - cizilen) > 0.002) {
        if (simdi === 0 && taban === sonTaban && cizilen > -9 && donuyor(simdi)) { dondur(simdi, t, false); cizilen = imza; }
        else { pencere(simdi, hk >= simdi ? 1 : -1); if (ciz(simdi)) { cizilen = imza; sonTaban = taban; dondur(simdi, t, true); if (sec.etk.length) etiketle(sec, simdi); } }
      }
      var hs = sec.ad === 'film' ? (1 - yum(S.m * 0.35, S.m * 0.8, simdi)) * 0.62 + yum(uc - 15, uc, simdi) * 0.42 : sec.sis;
      sis += (hs - sis) * (1 - Math.exp(-dt * 6)); if (t - sonSis > 32 && (sis > 0.005 || hs)) { sonSis = t; sisle(t); } else if (sis <= 0.005 && !hs && sonSis) { sis = 0; sisle(t); sonSis = 0; }
    };
    if (dozaj && 'IntersectionObserver' in w) { var yk = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { yk.disconnect(); iste(S.f, S.n - 1); } }, { rootMargin: '250% 0px' }); yk.observe(dozaj.el); }   // dozaj kareleri yaklaşınca yüklenir
    cv.addEventListener('contextrestored', function () { cizilen = -9; });
    kur(); var rz = 0; w.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(kur, 120); });
    w.addEventListener('pointermove', function (e) { fare.hx = e.clientX / w.innerWidth * 2 - 1; fare.hy = e.clientY / w.innerHeight * 2 - 1; }, { passive: true });
    requestAnimationFrame(tik);
    html.setAttribute('data-film-hazir', '');
    w.__film = { kareler: function (a, b) { var c = 0; for (var i = a || 0; i <= (b || uc); i++) if (kare[i]) c++; return c; }, uc: function () { return uc; }, n: function () { return S.n; }, simdi: function () { return simdi; }, bekler: function () { return sira.length + surer; } };
  })();

  /* üst menü zemini ve telefondaki alt düğmeler */
  var iletisim = $('#iletisim') || $('.kpn'), konum = function () {
    var fb = (film || acl) ? (film || acl).getBoundingClientRect().bottom : 240 - w.scrollY; ust.classList.toggle('dolu-m', film && filmli ? fb < 120 : w.scrollY > 40);
    var r = iletisim && iletisim.getBoundingClientRect(); altB.classList.toggle('ac', fb < w.innerHeight * 0.4 && !(r && r.top < w.innerHeight * 0.7 && r.bottom > w.innerHeight * 0.3));
  };
  w.addEventListener('scroll', konum, { passive: true }); w.addEventListener('resize', konum); konum();

  /* menüler */
  var ab = $('.acilir-b'), ap = $('.acilir-p'), ac = function (v) { ab.setAttribute('aria-expanded', v); ap.hidden = !v; };
  ab.addEventListener('click', function () { ac(ap.hidden); });
  if (ince.matches) { var at = 0, ak = $('.acilir'); ak.addEventListener('pointerenter', function () { clearTimeout(at); ac(true); }); ak.addEventListener('pointerleave', function () { at = setTimeout(function () { ac(false); }, 160); }); }
  d.addEventListener('click', function (e) { if (!e.target.closest('.acilir') || e.target.closest('.acilir-p a')) ac(false); });
  var bg = $('.burger'), ck = $('#cekmece'), cekmece = function (v) { bg.setAttribute('aria-expanded', v); ck.hidden = !v; d.body.style.overflow = v ? 'hidden' : ''; };
  bg.addEventListener('click', function () { cekmece(ck.hidden); });
  ck.addEventListener('click', function (e) { if (e.target.closest('a')) cekmece(false); });
  d.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if (!ck.hidden) { cekmece(false); bg.focus(); } if (!ap.hidden) { ac(false); ab.focus(); } });
  w.matchMedia('(min-width: 1001px)').addEventListener('change', function (e) { if (e.matches) cekmece(false); });

  /* kullanılmış havluların üstünden temizi çıkar: sürülen yer birkaç saniye temiz kalır */
  if ($('.fark-k')) (function () {
    var kap = $('.fark-k'), tv = $('#temizle'), c = tv.getContext('2d'), ms = d.createElement('canvas'), mc = ms.getContext('2d'), fr = d.createElement('canvas'), fc = fr.getContext('2d');
    var temiz = null, iz = [], gor = false, raf = 0, elle = 0, sonN = null, KAL = 5200, SON = 2600;
    ms.width = 480; ms.height = 360; fr.width = fr.height = 128; var g = fc.createRadialGradient(64, 64, 8, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(0,0,0,.86)'); g.addColorStop(1, 'rgba(0,0,0,0)'); fc.fillStyle = g; fc.fillRect(0, 0, 128, 128);
    var ekle = function (x, y, t) { var n = sonN && t - sonN.t < 240 ? Math.min(14, Math.ceil(Math.hypot(x - sonN.x, y - sonN.y) / 0.03)) : 1; for (var i = 1; i <= n; i++) iz.push({ x: sonN && n > 1 ? sonN.x + (x - sonN.x) * i / n : x, y: sonN && n > 1 ? sonN.y + (y - sonN.y) * i / n : y, t: t }); sonN = { x: x, y: y, t: t }; if (iz.length > 700) iz.splice(0, iz.length - 700); };
    var ciz = function (t) {
      raf = 0; if (!gor) return; raf = requestAnimationFrame(ciz); if (!temiz) return;
      if (!az.matches && t - elle > 2600) { var q = t / 1000 * 0.62; ekle(0.5 + 0.34 * Math.sin(q * 1.31), 0.52 + 0.24 * Math.sin(q * 2.17 + 0.6), t); }
      iz = iz.filter(function (i) { return t - i.t < KAL + SON; }); mc.clearRect(0, 0, 480, 360); var b = 150;
      iz.forEach(function (i) { mc.globalAlpha = 1 - yum(KAL, KAL + SON, t - i.t); mc.drawImage(fr, i.x * 480 - b / 2, i.y * 360 - b / 2, b, b); });
      c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, tv.width, tv.height); c.drawImage(ms, 0, 0, tv.width, tv.height); c.globalCompositeOperation = 'source-in'; c.drawImage(temiz, 0, 0, tv.width, tv.height);
    };
    var yer = function (e) { var r = kap.getBoundingClientRect(); elle = performance.now(); ekle((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, elle); };
    kap.addEventListener('pointermove', yer); kap.addEventListener('pointerdown', function (e) { sonN = null; yer(e); }); kap.addEventListener('pointerleave', function () { sonN = null; });
    if (!('IntersectionObserver' in w)) return;
    new IntersectionObserver(function (es) {
      gor = es[0].isIntersecting; if (!gor) return;
      if (!temiz) { var im = new Image(), k = kap.clientWidth * Math.min(w.devicePixelRatio || 1, 2) > 1000 ? '' : '-960'; im.onload = function () { tv.width = im.naturalWidth; tv.height = im.naturalHeight; temiz = im; }; im.src = yol('temiz' + k); }
      if (!raf) raf = requestAnimationFrame(ciz);
    }, { rootMargin: '200px 0px' }).observe(kap);
  })();

  /* fotoğraf şeridi: fareyle sürüklenir, yanındaki oklarla ilerler */
  (function () {
    var s = $('.kareler'), b = null; if (!s) return;
    s.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; b = { x: e.clientX, l: s.scrollLeft, id: e.pointerId, t: 0 }; });
    w.addEventListener('pointermove', function (e) { if (!b) return; var dx = e.clientX - b.x; if (!b.t && Math.abs(dx) > 5) { b.t = 1; s.classList.add('tut'); } if (b.t) s.scrollLeft = b.l - dx; });
    w.addEventListener('pointerup', function () { if (b) { b = null; s.classList.remove('tut'); } });
    s.addEventListener('dragstart', function (e) { e.preventDefault(); });
    var ok = $$('.oklar button'), uclar = function () { ok.forEach(function (o) { o.disabled = o.getAttribute('data-y') < 0 ? s.scrollLeft < 4 : s.scrollLeft > s.scrollWidth - s.clientWidth - 4; }); }; if (!ok.length) return;
    ok.forEach(function (o) { o.addEventListener('click', function () { s.scrollBy({ left: o.getAttribute('data-y') * s.clientWidth * 0.6, behavior: az.matches ? 'auto' : 'smooth' }); }); });
    s.addEventListener('scroll', uclar, { passive: true }); w.addEventListener('resize', uclar); uclar();
  })();

  /* galeri: fotoğrafa basınca büyük hali açılır; oklar, klavye ve parmakla gezilir, Esc ile kapanır.
     Tarayıcı diyalog desteklemiyorsa bağlantı fotoğrafın kendisini açar. */
  (function () {
    var lb = $('.lb'); if (!lb || typeof lb.showModal !== 'function') return;
    var oge = $$('.duvar a'), im = $('img', lb), yazi = $('figcaption', lb), kac = 0, bx = null;
    var goster = function (i) {
      kac = (i + oge.length) % oge.length; var a = oge[kac], k = $('img', a);
      im.removeAttribute('srcset'); im.sizes = '94vw'; im.srcset = k.srcset; im.src = a.getAttribute('href'); im.alt = k.alt;
      im.width = +k.getAttribute('width'); im.height = +k.getAttribute('height'); yazi.textContent = a.getAttribute('data-cap');
    };
    oge.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); goster(i); lb.showModal(); html.classList.add('lb-acik'); }); });
    lb.addEventListener('close', function () { html.classList.remove('lb-acik'); oge[kac].focus({ preventScroll: true }); oge[kac].scrollIntoView({ block: 'nearest' }); });
    lb.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { var v = b.getAttribute('data-y'); if (v) goster(kac + +v); else lb.close(); } else if (e.target !== im) lb.close(); });
    lb.addEventListener('keydown', function (e) { var v = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (v) { e.preventDefault(); goster(kac + v); } });
    lb.addEventListener('pointerdown', function (e) { bx = e.pointerType === 'touch' ? e.clientX : null; });
    lb.addEventListener('pointerup', function (e) { if (bx === null) return; var f = e.clientX - bx; bx = null; if (Math.abs(f) > 45) goster(kac + (f < 0 ? 1 : -1)); });
  })();

  /* sorular */
  $$('.q button').forEach(function (b) { var a = d.getElementById(b.getAttribute('aria-controls')); b.addEventListener('click', function () { var v = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', v); a.classList.toggle('ac', v); }); });

  /* kaydırınca kısa belirme: yalnızca ilk ekranın altındakiler */
  if (!az.matches && 'IntersectionObserver' in w) {
    var oge = $$('.bas, .fark-t, .adim li, .uclu article, .kareler figure, .iki:not(.kisa) > *, .kisa > div, .people li, .where > *, .ozet > div, .hizmet li, .duvar li, .ilg li').filter(function (el) { return el.getBoundingClientRect().top > w.innerHeight; });
    var bitir = function (el) { el.classList.remove('rv', 'in'); el.style.transitionDelay = ''; };
    var goz = new IntersectionObserver(function (es) { var k = 0; es.forEach(function (e) { if (!e.isIntersecting && e.boundingClientRect.bottom > 0) return; var el = e.target; goz.unobserve(el); el.style.transitionDelay = Math.min(k++, 6) * 70 + 'ms'; el.classList.add('in'); setTimeout(function () { bitir(el); }, 1500); }); }, { rootMargin: '0px 0px -6% 0px' });
    oge.forEach(function (el) { el.classList.add('rv'); goz.observe(el); });
    d.addEventListener('focusin', function (e) { oge.forEach(function (el) { if (el.contains(e.target)) { goz.unobserve(el); bitir(el); } }); });
  }

  /* Kurumsal teklif formu: talep teklif.php ile info@ adresine e-posta olarak gider.
     Gönderilemezse aynı bilgiler WhatsApp'ta hazır mesaj olarak iletilebilir. */
  var form = $('.form');
  if (form) {
    var son = $('.form-son', form), sonH = $('.form-son-h', form), sonT = $('.form-son-t', form), sonWa = $('.form-son-wa', form);
    var send = $('button[type="submit"]', form), sendText = send.textContent;
    var waLink = function () {
      var lines = ['Merhaba, kurumsal teklif ve ön değerlendirme talebim var.'];
      $$('input, select', form).forEach(function (el) {
        if (!el.name || el.type === 'checkbox' || el.name === 'web') return;
        var val = el.tagName === 'SELECT' ? (el.selectedIndex > 0 ? el.options[el.selectedIndex].text : '') : el.value.trim();
        if (!val) return;
        lines.push(el.closest('label').childNodes[0].textContent.trim() + ': ' + val);
      });
      return 'https://wa.me/905306429403?text=' + encodeURIComponent(lines.join('\n'));
    };
    var show = function (ok, h, t) {
      sonWa.href = waLink();
      sonH.textContent = h || (ok ? 'Talebiniz alındı.' : 'Talebiniz şu an e-postayla iletilemedi.');
      sonT.textContent = t || (ok
        ? 'Ekibimiz en kısa sürede sizi arayacak. İsterseniz aynı bilgileri WhatsApp’tan da iletebilirsiniz.'
        : 'Aşağıdaki düğmeyle bilgilerinizi WhatsApp’tan gönderebilir ya da 0530 642 94 03 numarasından bizi arayabilirsiniz.');
      son.classList.toggle('hata', !ok); son.hidden = false; son.focus();
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      $$('input[required]', form).forEach(function (el) { if (el.type !== 'checkbox' && !el.value.trim()) { el.value = ''; if (!bad) bad = el; } });
      if (bad) { bad.reportValidity(); return; }
      if (send.disabled) return;
      if (onizleme) { show(true, 'Bu bir önizleme, form gönderilmedi.', 'Canlı sitede talep e-postayla ekibinize ulaşır.'); return; }
      send.disabled = true; send.textContent = 'Gönderiliyor…'; son.hidden = true;
      var over = false;
      var finish = function (ok) { if (over) return; over = true; clearTimeout(timer); send.disabled = false; send.textContent = sendText; show(ok); };
      var timer = setTimeout(function () { finish(false); }, 15000);
      fetch('teklif.php', { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) { return r.ok ? r.json() : { ok: false }; })
        .then(function (res) { finish(!!(res && res.ok)); })
        .catch(function () { finish(false); });
    });
  }

  /* Yerelde (klasörden açınca) "./" bağlantıları index.html'e gider */
  if (location.protocol === 'file:') $$('a[href^="./"]').forEach(function (a) { a.setAttribute('href', 'index.html' + a.getAttribute('href').slice(2)); });
  if (film) $$('.logo').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault(); cekmece(false);
      window.scrollTo({ top: 0, behavior: az.matches ? 'auto' : 'smooth' });
      if (location.hash && history.replaceState) history.replaceState(null, '', location.pathname + location.search);
    });
  });

  /* Çerez izni: Google Analytics yalnızca "Kabul et" denirse yüklenir; tercih bu tarayıcıda bir yıl saklanır */
  var GA_ID = onizleme ? '' : 'G-4G066MGCX5';
  if (GA_ID) {
    var CK = 'aspak-cerez', card = null;
    var read = function () { try { var v = JSON.parse(localStorage.getItem(CK) || 'null'); return v && Date.now() - v.t < 365 * 864e5 ? v.c : null; } catch (err) { return null; } };
    var gaLoad = function () {
      if (window.gtag) { window.gtag('consent', 'update', { analytics_storage: 'granted' }); return; }
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
      window.gtag('js', new Date()); window.gtag('config', GA_ID);
      var s = d.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID; d.head.appendChild(s);
    };
    var gaClear = function () {
      if (window.gtag) window.gtag('consent', 'update', { analytics_storage: 'denied' });
      var host = location.hostname.replace(/^www\./, ''), past = new Date(0).toUTCString();
      d.cookie.split(';').forEach(function (c) {
        var n = c.split('=')[0].trim(); if (!/^_ga/.test(n)) return;
        ['', '; domain=' + host, '; domain=.' + host].forEach(function (dm) { d.cookie = n + '=; expires=' + past + '; path=/' + dm; });
      });
    };
    var decide = function (c) {
      try { localStorage.setItem(CK, JSON.stringify({ c: c, t: Date.now() })); } catch (err) { /* kaydedilemezse yine sorulur */ }
      card.hidden = true; if (c === 'evet') gaLoad(); else gaClear();
    };
    var ask = function (focus) {
      if (!card) {
        card = d.createElement('div'); card.className = 'cerez';
        card.setAttribute('role', 'region'); card.setAttribute('aria-label', 'Çerez tercihi');
        card.innerHTML = '<p>Sitemizin nasıl kullanıldığını anlamak için, izin verirseniz Google Analytics çerezlerini kullanıyoruz. Reddederseniz site aynı şekilde çalışır. <a href="kvkk.html#cerez">Ayrıntılar</a></p>' +
          '<div class="cerez-b"><button type="button" class="btn btn-c" data-c="hayir">Reddet</button><button type="button" class="btn btn-c" data-c="evet">Kabul et</button></div>';
        card.addEventListener('click', function (e) { var b = e.target.closest('button[data-c]'); if (b) decide(b.getAttribute('data-c')); });
        d.body.appendChild(card);
      }
      card.hidden = false; if (focus) $('button', card).focus();
    };
    var choice = read();
    if (choice === 'evet') gaLoad(); else if (choice !== 'hayir') ask(false);
    $$('.cerez-ac').forEach(function (b) { b.hidden = false; b.addEventListener('click', function () { ask(true); }); });
  }
})();
