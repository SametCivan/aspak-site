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
  var SET = /*FILM*/{ l: { n: 117, m: 45, s: 73, d: [0.65052, 0.28981, 0.14635, 0.28426] }, p: { n: 99, m: 37, s: 59, d: [0.42940, 0.31380, 0.19907, 0.11979] } }/*FILM*/;   // n: kare sayısı, m: makine sonu, s: su sonu
  var filmli = html.classList.contains('filmli');                  // sayfanın başındaki kısa betik karar verir (az hareket ve veri tasarrufunda kapalı)
  var film = $('.film'), acl = $('.acl'), ust = $('.ust-m'), altB = $('#alt-b');
  var fare = { x: 0, y: 0, hx: 0, hy: 0 };
  if (filmli && $('#film')) (function () {
    var cv = $('#film'), cx = cv.getContext('2d', { alpha: false }), karart = $('.karart');
    var aralik = function (el, y) { var v = el.getAttribute('data-' + y); return v ? v.split(',').map(Number) : null; };   // alt sayfalarda filmin yalnız bir parçası oynar: data-l="116,100"
    var bolumler = (film ? [{ el: film, ad: 'film', isik: 1 }] : []).concat($$('[data-film]').map(function (el) { return { el: el, ad: el.getAttribute('data-film'), isik: +el.getAttribute('data-isik'), sis: +el.getAttribute('data-sis') || 0, l: aralik(el, 'l'), p: aralik(el, 'p') }; }));
    var sahneler = $$('.sah').map(function (el) { return { el: el, a: +el.getAttribute('data-a'), b: +el.getAttribute('data-b'), s: $$('.str > *', el), son: -1 }; });
    var ray = $('.ray i'), adlar = $$('.serit li'), kaydir = $('.kaydir');
    var yon = '', S = null, kare = [], hazir = [], bmp = {}, bekleyen = 0, afis = {}, W = 0, H = 0, simdi = 0, cizilen = -9, sonK = -1, etkin = null, sonP = -1, kayT = 0, ky = 0, ilk = 0, sonuncu = 0, acildi = false;

    var kur = function () {                                       // ekran oranına göre yatay ya da dikey film
      var y = w.innerWidth / w.innerHeight <= 0.85 ? 'p' : 'l';
      if (y !== yon) {
        yon = y; S = SET[y]; ilk = film ? 0 : S.n - 1; sonuncu = film ? S.n - 1 : 0;
        if (!film) bolumler.forEach(function (b) { if (b[y]) { ilk = Math.min(ilk, b[y][0], b[y][1]); sonuncu = Math.max(sonuncu, b[y][0], b[y][1]); } });
        kare = new Array(S.n); hazir = new Array(S.n); Object.keys(bmp).forEach(function (k) { bmp[k].close && bmp[k].close(); }); bmp = {};
        afis = {}; ['afis', 'son'].forEach(function (a) { if (a === 'afis' ? ilk > 0 : sonuncu < S.n - 1) return; var im = new Image(); im.onload = function () { afis[a] = im; cizilen = -9; }; im.src = yol(a + '-' + y); });
        if (d.readyState === 'complete') yukle(); else w.addEventListener('load', yukle, { once: true });
      }
      var r = Math.min(w.devicePixelRatio || 1, 2), bw = cv.clientWidth, bh = cv.clientHeight, k = Math.min(r, (y === 'l' ? 1920 : 1080) / bw);
      W = Math.round(bw * k); H = Math.round(bh * k); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } cizilen = -9;
      var m = getComputedStyle($('.afis')).transform; kayT = m !== 'none' && w.DOMMatrixReadOnly ? new DOMMatrixReadOnly(m).m42 * k : 0;   // CSS'teki yukarı kaydırma
    };
    var kayma = function (k) {                                    // kısa telefon ekranında makine ve havlular yazının üstünde kalsın
      if (!film) return kayT; if (yon !== 'p') return 0; var kisa = sinir((W / H - 0.47) / 0.15, 0, 1);
      return kayT * (1 - yum(1, 15, k)) - 0.12 * H * kisa * yum(S.s, S.s + 8, k) * (1 - yum(S.n - 16, S.n - 1, k));
    };
    var yukle = function () {                                     // önce seyrek kareler, sonra araları
      var y = yon, sira = [], var_ = {}; [16, 8, 4, 2, 1].forEach(function (a) { if (a === 1 && yavas) return; for (var i = ilk; i <= sonuncu; i += a) if (!var_[i]) { var_[i] = 1; sira.push(i); } });
      var surer = 0, sonraki = function () {
        while (surer < 8 && sira.length && y === yon) (function (i) {
          var im = new Image(); surer++; im.decoding = 'async';
          im.onload = function () { surer--; if (y === yon) { kare[i] = im; hazir[i] = 1; if (Math.abs(i - simdi) < 9) cizilen = -9; } sonraki(); };
          im.onerror = function () { surer--; sonraki(); };
          im.src = yol(y + '/' + ('00' + i).slice(-3));
        })(sira.shift());
        if (!sira.length && !surer && y === yon) donYukle();
      }; sonraki();
    };
    var yakin = function (i) { for (var j = 0; j < S.n; j++) { if (hazir[i - j]) return i - j; if (hazir[i + j]) return i + j; } return -1; };
    var pencere = function (k, yn) {                              // yakın kareleri önceden çöz, uzakları bırak
      if (!w.createImageBitmap) return;
      Object.keys(bmp).forEach(function (j) { if (j < k - 12 || j > k + 12) { bmp[j].close && bmp[j].close(); delete bmp[j]; } });
      for (var a = 0; a < 9 && bekleyen < 3; a++) (function (j) {
        if (j < 0 || j >= S.n || !hazir[j] || bmp[j]) return; var y = yon; bekleyen++; bmp[j] = { bos: 1 };
        w.createImageBitmap(kare[j]).then(function (b) { bekleyen--; if (y !== yon || !bmp[j]) { b.close(); return; } bmp[j] = b; }, function () { bekleyen--; delete bmp[j]; });
      })(Math.round(k) + a * yn);
    };
    var kapla = function (im, alfa, z) {
      var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, o = Math.max(W / iw * Math.max(z, 1), H / ih * z), gw = iw * o, gh = ih * o, py = yon === 'p' ? 0 : 0.3;
      cx.globalAlpha = alfa; cx.drawImage(im, (W - gw) / 2 + fare.x * W * 0.006, (H - gh) * py + fare.y * H * 0.006 * (py ? 1 : 0) + ky, gw, gh);
    };
    var resim = function (i) { return bmp[i] && !bmp[i].bos ? bmp[i] : kare[i]; };
    var ciz = function (k) {                                      // hareket ederken komşu kareye yumuşak geçer, durunca tek ve net karede kalır
      var i = Math.floor(k), f = k - i, a = yakin(f > 0.5 && !hazir[i] ? i + 1 : i), z = yon === 'p' ? 1.014 - 0.114 * yum(S.s + 8, S.n - 1, k) : 1.014;
      cx.imageSmoothingQuality = 'high'; if (a < 0 && !(k < 1 && afis.afis) && !(k > S.n - 2 && afis.son)) return false;
      ky = kayma(k); if (z < 1 || ky) { cx.globalAlpha = 1; cx.fillStyle = '#03070c'; cx.fillRect(0, 0, W, H); }
      if (a >= 0) kapla(resim(a), 1, z);
      if (f > 0.02 && a === i && hazir[i + 1]) kapla(resim(i + 1), f, z);
      if (k < 1 && afis.afis) kapla(afis.afis, a < 0 ? 1 : 1 - k, 1.014);                           // duran ilk ve son kare daha keskin
      if (k > S.n - 2 && afis.son) kapla(afis.son, a < 0 ? 1 : sinir(k - (S.n - 2), 0, 1), z);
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
    var ara = function (p, N) { for (var i = 1; i < N.length; i++) if (p <= N[i][0]) { var a = N[i - 1], b = N[i]; return a[1] + (b[1] - a[1]) * (p - a[0]) / (b[0] - a[0]); } return N[N.length - 1][1]; };
    var hedef = function (b, p) {
      var son = S.n - 1; if (b[yon]) return b[yon][0] + (b[yon][1] - b[yon][0]) * p;
      if (b.ad === 'film') return ara(p, [[0, 0], [0.035, 0], [0.35, S.m], [0.60, S.s], [0.90, son], [1, son]]);
      if (b.ad === 'su') return S.m + 5 + (S.s - S.m - 9) * p;
      if (b.ad === 'makine') return S.m * 0.52 * (1 - yum(0.12, 0.8, p));
      return S.s + 3 + (son - S.s) * 0.30 * p;                                                      // carsaf
    };
    var sahnele = function (p) {
      if (Math.abs(p - sonP) < 0.0002) return; sonP = p;
      sahneler.forEach(function (s) {
        var g = s.a ? yum(s.a, s.a + 0.045, p) : 1, c = s.b > 1 ? 1 : 1 - yum(s.b - 0.05, s.b, p), o = g * c; if (o === s.son) return; s.son = o;
        s.el.style.opacity = o.toFixed(3); s.el.style.visibility = o > 0.01 ? 'visible' : 'hidden';
        s.el.style.transform = 'translate3d(0,' + ((1 - c) * -36 + (1 - g) * 26).toFixed(1) + 'px,0)';
      });
      ray.style.transform = 'scaleX(' + p.toFixed(4) + ')'; kaydir.style.opacity = p > 0.9 ? 0 : 1;
      var on = 0; adlar.forEach(function (l, i) { if (p >= +l.getAttribute('data-p')) on = i; }); adlar.forEach(function (l, i) { l.classList.toggle('on', i === on); });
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

    var son = 0, sonSis = 0, vh = 0, sonTaban = null;
    var tik = function (t) {
      requestAnimationFrame(tik); if (d.hidden) return; var dt = Math.min(0.1, (t - son) / 1000); son = t; vh = w.innerHeight;
      var en = 0, sec = null, p = 0;
      bolumler.forEach(function (b) { var r = b.el.getBoundingClientRect(), g = Math.min(r.bottom, vh) - Math.max(r.top, 0); if (g > en) { en = g; sec = b; p = b.ad === 'film' ? -r.top / Math.max(1, r.height - vh) : b.el === acl ? -r.top / r.height : (vh - r.top) / (vh + r.height); } });
      if (!sec) { etkin = null; return; }
      p = sinir(p, 0, 1); if (sec.ad === 'film') sahnele(p);
      var hk = Math.round(hedef(sec, p)), atla = sec !== etkin; if (atla) { etkin = sec; karart.style.opacity = 1 - sec.isik; }
      var fk = Math.abs(hk - simdi); simdi = atla || fk > 40 ? hk : simdi + (hk - simdi) * (1 - Math.exp(-dt * (fk < 1.5 ? 20 : 10)));   // son adımda hızla tek kareye oturur
      if (Math.abs(hk - simdi) < 0.004) simdi = hk;
      if (ince.matches) { fare.x += (fare.hx - fare.x) * (1 - Math.exp(-dt * 5)); fare.y += (fare.hy - fare.y) * (1 - Math.exp(-dt * 5)); }
      var imza = simdi + fare.x * 3 + fare.y * 5 + (donuyor(simdi) ? 100 + Math.floor(t / 1000 * 24) % 32 : 0);
      var taban = simdi + fare.x * 3 + fare.y * 5;
      if (Math.abs(imza - cizilen) > 0.002) {
        if (simdi === 0 && taban === sonTaban && cizilen > -9 && donuyor(simdi)) { dondur(simdi, t, false); cizilen = imza; }
        else { pencere(simdi, hk >= simdi ? 1 : -1); if (ciz(simdi)) { cizilen = imza; sonTaban = taban; sonK = simdi; dondur(simdi, t, true); } }
      }
      var hs = sec.ad === 'film' ? (1 - yum(S.m * 0.35, S.m * 0.8, simdi)) * 0.62 + yum(S.n * 0.86, S.n - 1, simdi) * 0.42 : sec.sis || (sec.ad === 'makine' ? 0.5 : 0);
      sis += (hs - sis) * (1 - Math.exp(-dt * 6)); if (t - sonSis > 32 && (sis > 0.005 || hs)) { sonSis = t; sisle(t); } else if (sis <= 0.005 && !hs && sonSis) { sis = 0; sisle(t); sonSis = 0; }
    };
    cv.addEventListener('contextrestored', function () { cizilen = -9; });
    kur(); var rz = 0; w.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(kur, 120); });
    w.addEventListener('pointermove', function (e) { fare.hx = e.clientX / w.innerWidth * 2 - 1; fare.hy = e.clientY / w.innerHeight * 2 - 1; }, { passive: true });
    requestAnimationFrame(tik);
    html.setAttribute('data-film-hazir', '');
    w.__film = { kareler: function () { var c = 0; for (var i = 0; i < S.n; i++) if (hazir[i]) c++; return c + '/' + S.n; }, simdi: function () { return simdi; } };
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

  /* fotoğraf şeridi: fareyle sürüklenir */
  (function () {
    var s = $('.kareler'), b = null; if (!s) return;
    s.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; b = { x: e.clientX, l: s.scrollLeft, id: e.pointerId, t: 0 }; });
    w.addEventListener('pointermove', function (e) { if (!b) return; var dx = e.clientX - b.x; if (!b.t && Math.abs(dx) > 5) { b.t = 1; s.classList.add('tut'); } if (b.t) s.scrollLeft = b.l - dx; });
    w.addEventListener('pointerup', function () { if (b) { b = null; s.classList.remove('tut'); } });
    s.addEventListener('dragstart', function (e) { e.preventDefault(); });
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
    var oge = $$('.bas, .fark-t, .adim li, .uclu article, .kareler figure, .jenerik, .iki > *, .people li, .where > *, .ozet > div, .duvar li, .ilg li').filter(function (el) { return el.getBoundingClientRect().top > w.innerHeight; });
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
