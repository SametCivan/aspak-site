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
  var yol = function (p, u) { return (w.GOMULU && w.GOMULU[p]) || kok + 'film/' + p + (u || '.webp'); };   // tek dosyalık kopyada görüntüler sayfanın içindedir

  /* ---------- film ---------- */
  /* k: kare klasörü, u: karelerin avif hali de var, n: kare sayısı, m: makine sonu, s: su sonu, dur: filmin üstünde durmadığı aralıklar (sahne geçişleri), d: tambur camı, h: ardışık karelerin hareket ölçekleri, 36 tabanında (başındaki : sayısı haritanın dosyasını söyler: yok akis-1, bir akis-2, iki akis-3; son ikisinde her ara anın kendi ölçeği var),
     z: her karenin film zamanı (yoksa 0, 1, 2, ...): araya kare eklenince yalnız bu liste değişir; YOL, yazıların yerleri, dur, e, SU, BUHAR hep film zamanındadır. zg: her geçişte gelen sahnenin ek karelerinin zamanları (yoksa dur aralığının her tam sayısı); dosyaları ana karelerden sonra, geçiş sırasıyla gelir,
     v: bütün karelerin tam boy videosu, dosya başına bu kadar kare: v-0, v-1, ... Hareket ederken görünen film budur; geçişlerde gelen sahnelerin kareleri son dosyalardadır,
     vk: aynı videonun yarım boyu (u-0, u-1, ...), dosya başına bu kadar parça; bütün film 1,2 MB. Yavaş bağlantıda önce o iner,
     mini: bütün karelerin küçük kopyası (en, boy, kenar payı, sütun, satır): mini-0, mini-1, ... Önce her dördüncü kare, sonra aradakiler, sonra tek numaralılar. Yalnız video açamayan tarayıcıda iner,
     e: ürün adlarının yerleri, e0: onların ilk zamanı. Bu satırı film-kaynak/paketle.py yazar. */
  var SET = /*FILM*/{ l: { k: "y", u: 1, n: 289, g: 1, P: 64, v: 17, vk: 5, mini: [768, 432, 4, 4, 2], m: 110, s: 166, dur: [[103, 110], [166, 172]], z: [0,1,2,3,4,4.5,5,5.5,6,6.5,7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,12.5,13,13.5,14,14.5,15,15.5,16,16.5,17,17.5,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,33.5,34,34.5,35,35.5,36,36.5,37,37.5,38,38.5,39,39.5,40,40.5,41,41.5,42,42.5,43,43.5,44,44.5,45,45.5,46,46.5,47,47.5,48,48.5,49,49.5,50,50.5,51,51.5,52,52.5,53,53.5,54,54.5,55,55.5,56,56.5,57,57.5,58,58.5,59,59.5,60,60.5,61,61.5,62,62.5,63,63.5,64,64.5,65,65.5,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,82.5,83,83.5,84,84.5,85,85.5,86,86.5,87,87.5,88,88.5,89,89.5,90,90.5,91,91.5,92,92.5,93,93.5,94,94.5,95,95.5,96,96.5,97,97.5,98,98.5,99,99.5,100,100.5,101,101.5,102,102.5,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,172.5,173,173.5,174,174.5,175,175.5,176,176.5,177,177.5,178,178.5,179,179.5,180,180.5,181,181.5,182,182.5,183,183.5,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208], zg: [[103, 104, 105, 106, 107, 108, 109, 110], [166, 167, 168, 169, 170, 171, 172]], d: [0.65052, 0.28981, 0.14635, 0.28426], h: ":1p :4u :7m :a0 :5w :6j :76 :7t :8h :95 :9u :ak :bb :c7:c0 :cz :dx :ew :g2 :g1 :fh :ff :f3 :ep :e9 :dr :d8 :co :c4 :ca :ce :cf :cc :o0 :m0 :gd :jy :o4 :rq :u7 :vf :v6 :t3 :pg :kd :kf:kd :p3:p1 :tv:t4 :fr :ga :gs :h9 :ho :i2 :if :ip :iy :jp :k2 :jf :jg :jg :jd :j9 :j1 :is :ii :i8 :hw :hi :h1 :gj :es :ek :eb :dx :dk :d7 :cu :ch :c7 :by :bv :bt :br :br :cd :di :ek :ff :g1 :g9 :ge :gh :g5 :ff :eo :ec :dx :dh :cz :ch :bx :bc :b3 :bn :cl:c4 :df:cw :ed:dq :fe:en :gh:fq :hu:hb :jl:j2 :lh:l4:kt :n0:me:m0 :n7:mm:m4 :nv:na:mr :pp:p1:oe :r6:qf:p9 :ql:oq:nr :pi:o6:n7 :o8:my:m1 :m8:lj:kv:k9 :jy:jc:is:i9 :i2:hf:gu:ga :gm:g3:fl:f4 :es:ec:dy:dl :dd:cx:cj :cq:c5 :cs:cc :cs:bx:bx:bx ::44g:l9:1ub:m8:1d6:nn:14y:2sf ::4ci:q2:1xx:t7:1f9:zi:16v:2th ::4hl:x6:218:12a:1i6:1ej:19g:313 ::4ky:124:23j:19u:1kl:1r6:1c4:454 ::4wf:174:2ab:1g8:1pg:22g:1ge:558 ::5hg:1bg:2iz:1nq:1wk:2fi:1l9:68z ::61g:1hf:2rh:1wt:22g:2uf:1qo:7ew ::6rz:1pd:30t:280:286:388:1sb:82b ::7do:1ry:32x:280:26s:37e:1r9:7w8 ::6z5:1sp:2zq:28l:248:36x:1ph:7ou ::6iq:1tq:2tf:29e:21l:374:1rn:7ig ::5va:1up:2lz:27z:249:32z:1vd:6zg ::4zh:1bn:1v9:1n2:1cv:2cb:18x:5qj ::4bc:191:1ny:1ig:1dd:23u:19l:4z8 ::3ht:194:1jb:1e9:1dj:1vr:19q:47g ::2mg:194:1i5:1d4:1dm:1nd:19s:3bl ::1t0:193:1i3:1d0:1dk:1hc:19q:2fn ::1na:191:1hw:1cn:1de:1gy:19j:29u ::1mx:18s:1hk:1c3:1d2:1kk:199:2zb ::26k:183:1h4:1e2:1cn:1th:18u:3ss ::2z4:19c:1jd:1i9:1c4:21m:18d:4ke ::3mo:1bu:1rp:1m5:1dy:28v:17s:599 ::45e:1e1:1yd:1pn:1i1:2f5:19u:5tm ::4nr:1fh:231:1rx:1js:2jm:1am:69a ::4xk:1g4:25e:1t5:1k8:2ma:1af:6kn ::570:1fn:273:1sx:1js:2n1:19x:6qh ::5gu:1ej:25p:1rr:1ik:2lx:17s:6qj ::5l3:1cq:22f:1pm:1f8:2j4:15k:6kq ::5in:1ae:1x2:1ml:1cb:2eq:14n:69t ::59o:17z:1so:1jj:18k:29w:131:5vo ::4vl:15s:1mh:1ga:14h:24c:11f:5aq ::3v6:11q:1hf:18z:11s:1pw:yq:41c ::2vr:vf:176:10g:xr:1c3:vs:2wj ::23j:s2:y8:t8:uk:10c:sq:1yd ::1fp:p0:t0:pl:ra:s4:pq:1d8 ::117:lq:pd:m2:nx:ng:mm:yd ::rx:it:ln:jn:kg:kt:jd:ps ::o4:i7:jd:is:ib:ji:hi:ku ::kq:ip:do:az:cu:aq:c2:af ::9x:73:96:6l:8g:64:7r:5j ::52:2g:4e:1u:3r:16:34:1w ::1p:b:l:e:c:m:9:1q ::1r:e:n:h:g:k:e:1o ::1r:9:m:d:e:l:b:1r ::1t:c:p:d:h:l:e:1q ::1v:k:s:l:l:n:k:1q ::1y:u:x:w:s:x:t:1q ::24:16:12:18:13:19:15:1q 0 :33 :3p :47 :4m :4x :7t :7t :34 :4h :69 :8i:8j :58 :5z:5z :78:78 :a4:a4 :dp:dp:do :hw:hu:hw:hu :mj:mk:mj:mj:mk :rr:rr:rr:rs:rr:rr :wz:wz:wy:wy:wz:wz :11i:11i:11i:11i:11h:11i :14r:14q:14q:14q:14n:13f :12j:yt:y4:wl:u7:ry :oa:k6 :dm:d2 :c1:bf :9j :ew:dg :a6 :7v :6i :bh:at :bf:an :c8:bu :dg:d3 :ei:es :gv:gf :ji:jb:j2 :pp:on:ok :u0:tf:uh :13i:127:126 :1f6:12o:12h :19q:169:13p :1bn:17u:14h :1ci:1b1:17j :1wd:1ob:1eg:1ab :1qd:1fh:1al:182 :1ij:1f3:1ag:15n :1ip:1du:18a:13j :1f8:196:14z:144 :1l4:1f6:1br:18k :1up:1oz:1jn:1ep:1bt :1v6:1pn:1ki:1i9:1fd :1rj:1nc:1kb:1gn:1e1 :1gu:1d0:1ac:17m :1ed:1bl:1ak:16y:15d :1db:1be:195:16j :1b4:1am:1a9 :1f6:1e2:1d1 :1i7:1gp:1fi :1im:1gr:1i4 0 :p6:p6:p6 :mt:nd:o7 :pa:q3:r4 :zt:117:12u:158 :1ao:1ao:1b5:1bk:1bz :173:171:172:173:171 :xn:xm:xn:xn :pw:q0:q0 :k0:jy:jz :eu:ex:ew :oy:on:o6:nk :r6:qq:qf:q7 :106:107:106:107:106 :1c3:1cc:1bs:1c1:1be:1bs :wo:ws:wo:wd:vj :m7:m8:m8:m6 :p2:on:o8:nx :tl:ud:s1:ra:r8 :1cv:1cv:1cu:1cu:1cq:1ca :9d :9y :ae :am :l0 :it :ev :ea :e4 :dm :cv :c1 :au :9f :7q :6l :6f :68 :60 :5p :5e :50 :4l :45 :3m :33 :2h :1u 0 :6 :9 :b :h :s :17 :1r :2f :13h :14u :121 :uk :rn :wg :or:or:or", e0: 14, e: {"dual":[[405,542],[427,574],[449,610],[472,649],[496,692],[519,736],[541,780],[558,812],[564,822],[559,810],[545,777],[522,727],[491,666],[455,600],[415,537],[373,483],[328,448],[277,429],[214,419],[139,417],[51,423],[-50,437],[-163,458],[-288,484],[-425,515],[-577,549],[-746,586],[-939,624],[-1165,666],[-1446,716],[-1808,792],[-2291,916],[-2967,1127]],"supremo":[[460,539],[487,570],[515,605],[545,643],[576,684],[608,727],[640,768],[665,798],[681,807],[685,794],[679,762],[664,714],[642,655],[614,592],[582,531],[550,480],[517,446],[480,429],[433,419],[375,418],[306,424],[224,438],[131,458],[27,483],[-87,512],[-212,544],[-349,577],[-500,611],[-669,646],[-866,685],[-1100,738],[-1385,818],[-1736,943]],"neutr":[[498,537],[528,568],[561,602],[595,640],[632,680],[669,721],[707,761],[738,789],[759,797],[769,784],[768,752],[759,705],[741,648],[718,587],[693,528],[667,479],[642,446],[614,429],[577,420],[530,419],[473,425],[404,439],[323,458],[233,483],[133,511],[24,542],[-94,573],[-222,605],[-362,635],[-517,667],[-694,708],[-897,766],[-1130,854]],"soft":[[548,537],[583,567],[620,601],[660,637],[703,676],[748,716],[792,754],[830,780],[857,787],[874,775],[879,744],[876,699],[865,644],[848,585],[830,529],[811,482],[796,451],[779,435],[755,427],[721,427],[678,434],[624,447],[560,467],[485,491],[402,518],[311,547],[214,577],[111,605],[1,632],[-116,656],[-242,685],[-379,722],[-524,776]]} }, p: { k: "d", n: 99, m: 37, s: 59, dur: [[37, 39], [59, 64]], d: [0.42940, 0.31380, 0.19907, 0.11979], h: "bx bt ce ac cm el f7 fr gi hh kw fi g3 f9 14b eb gm qx 1b7 w7 rv 1pb 2bc 16g 2mq 2g6 1kj 1hy 2a6 1ub 32d 18w 26r n3 le kd ue 11m 17u 1aw 19y 12i 1am 1fo 1cm 17e 17a 14l 1jf 1ig 1ar 1fx 14z 1at 1lf 1gn 1lz 1bl 19x 1b6 1k7 174 14j 14r 19x 1q6 1mn 1fv 12u 100 152 1ai 19f 17o 1cc 1f7 or qf mj 98 j9 1as 1b1 vx h6 9h 9r e5 nz z5 mz dm et k7 nf od k0 8i 0" } }/*FILM*/;
  /* kaydırma payı -> kare. Yatay film: ünite, hortumlar, makinenin arkası, hortumun içi, ön yüz, açılan kapak, köpüklü su, çarşaf, havlular. Dikey film: makine, su, çarşaf, havlular. */
  var YOL = {
    l: [[0, 0], [0.0111, 0], [0.0575, 12], [0.1409, 26], [0.1983, 34], [0.2447, 42], [0.3021, 53], [0.3503, 62], [0.3707, 66], [0.3939, 74], [0.4198, 82], [0.4347, 84], [0.4523, 86], [0.4819, 88.25], [0.4875, 88.75], [0.5496, 98], [0.5765, 103], [0.6061, 110], [0.6219, 114], [0.6608, 126], [0.7127, 144], [0.759, 156], [0.798, 163], [0.8156, 166], [0.8508, 172], [0.8712, 175], [0.8971, 180], [0.9268, 189], [0.9518, 199], [0.9778, 208], [1, 208]],
    p: [[0, 0], [0.035, 0], [0.35, 37], [0.60, 59], [0.90, 98], [1, 98]]
  }, SU = { l: [148, 163], p: [42, 55] }, BUHAR = [13, 30];      // SU: "yedi adım" bölümünün arkasındaki su, BUHAR: dikey filmde açılıştaki buharın dağıldığı kareler
  var filmli = html.classList.contains('filmli');                  // sayfanın başındaki kısa betik karar verir (az hareket ve veri tasarrufunda kapalı)
  var film = $('.film'), acl = $('.acl'), ust = $('.ust-m'), altB = $('#alt-b');
  var fare = { x: 0, y: 0, hx: 0, hy: 0 };
  if (filmli && $('#film')) (function () {
    var cv = $('#film'), cx = cv.getContext('2d', { alpha: false }), karart = $('.karart'), dosya = location.protocol === 'file:' && !w.GOMULU;
    var aralik = function (el, y) { var v = el.getAttribute('data-' + y); return v ? v.split(',').map(Number) : null; };   // alt sayfalarda filmin yalnız bir parçası oynar: data-l="116,100"
    var ikili = function (e, y) { var v = e.getAttribute('data-' + y); return v ? v.split(',').map(Number) : null; };             // yazının göründüğü aralık: data-l yatay filmde, data-p dikey filmde (kaydırma payı)
    var parca = function (s, el) { return $$(s, el).map(function (e) { return { el: e, ad: e.getAttribute('data-n'), l: ikili(e, 'l'), p: ikili(e, 'p'), son: -1 }; }); };
    var bolumler = $$('[data-film]').map(function (el) {
      return { el: el, ad: el.getAttribute('data-film'), isik: +el.getAttribute('data-isik'), sis: +el.getAttribute('data-sis') || 0, l: aralik(el, 'l'), p: aralik(el, 'p'),
        yapisik: !!$('.film-y', el), sah: parca('.sah', el), etk: parca('.etk', el), ray: $('.ray i', el), adlar: parca('.serit li', el), kaydir: $('.kaydir', el), sonP: -1 };
    }), sonYn = 1;
    var yon = '', S = null, kare = [], bmp = {}, bekleyen = 0, afis = {}, W = 0, H = 0, simdi = 0, cizilen = -9, etkin = null, kayT = 0, ky = 0, ilk = 0, sonuncu = 0, uc = 0, acildi = false, yer = null;
    var sira = [], surer = 0, istenen = 0, harita = {}, olcek = [], Z = [], G = [], hizI = 0, hizZ = 0;           // Z: her dosyanın film zamanı, G: sahne geçişleri, hizI: saniyede geçilen kare, hizZ: saniyede geçilen film zamanı
    var mini = {}, mYer = [], mL = [], miniVar = false, net = true, gn = 1, otur = null;                                     // mini: küçük kopyanın yaprakları, mYer: her karenin oradaki sırası, mL: tersi, net: tam boy kareler mi gösteriliyor, gn: onların o andaki payı (geçiş yumuşak olsun diye 0-1 arası kayar), otur: filmin duracağı yer
    var vVar = false, vIs = null, vBas = [], vParca = [{}, {}], vb = {}, iki = false, alt = null;                                  // film videosu (aşağıda). vVar: kullanılıyor mu, vBas: her dosyanın ilk karesi, vParca: inen dosyalar, vb: açılmış kareler, iki: hareket ederken ayrı bir kaynak var mı (video ya da küçük kopya), alt: o an kullanılanı
    var yeri = function (t, L, n) {                                // t zamanının listedeki kesirli sırası: 12.25 = 12. karenin çeyrek adım sonrası
      var a = 0, b = (n || L.length) - 1, m; if (t <= L[0]) return 0; if (t >= L[b]) return b; while (b - a > 1) { m = (a + b) >> 1; if (L[m] <= t) a = m; else b = m; } return a + (t - L[a]) / (L[b] - L[a]);
    };
    var zamanla = function () {
      var i, no = S.n; Z = S.z ? S.z.slice() : []; for (i = Z.length; i < S.n; i++) Z.push(i);
      G = S.g ? S.dur.map(function (v, j) { var L = S.zg && S.zg[j], b = Math.round(yeri(v[1], Z, S.n)), g; if (!L) for (L = [], i = v[0]; i <= v[1]; i++) L.push(i); g = { a: v[0], b: Z[b + 1], i: b, once: Z[Math.round(yeri(v[0], Z, S.n)) - 1], no: no, n: L.length, z: L.concat(Z[b + 1]) }; no += L.length; return g; }) : [];      // b: gelen sahnenin tek başına kaldığı ilk kare
      G.forEach(function (g) { Z = Z.concat(g.z.slice(0, g.n)); });
    };

    var miniMi = function () { return !!S.mini && !dosya && !w.GOMULU; };
    var tekil = function (a) { return a === 'son' || yon === 'l' ? S.k + '/' + a : a + '-p'; };                                   // açılışın duran karesi, tambur döngüsü ve son kare
    var resimAl = function (a) { var y = yon, im = new Image(); im.onload = function () { if (y === yon) { afis[a] = im; cizilen = -9; } }; im.src = yol(tekil(a)); };
    var kur = function () {                                       // ekran oranına göre yatay ya da dikey film
      var y = w.innerWidth / w.innerHeight <= 0.85 ? 'p' : 'l';
      if (y !== yon) {
        yon = y; S = SET[y]; zamanla(); uc = Z[S.n - 1]; etkin = null; ilk = film ? 0 : uc; sonuncu = film ? uc : 0; var bas = [0, 0, 0]; olcek = S.h.split(' ').map(function (v) { var c = /^:*/.exec(v)[0].length, q = v.slice(c).split(':').map(function (t) { return parseInt(t, 36) / 1e4; }), o = { c: c, s: q, n: c > 1 ? q.length / 2 : q.length, b: bas[c] }; bas[c] += q.length; return o; });
        bolumler.forEach(function (b) { b.sonP = -1; b.sah.concat(b.etk).forEach(function (s) { s.son = -1; }); });
        if (!film) bolumler.forEach(function (b) { if (b[y]) { ilk = Math.min(ilk, b[y][0], b[y][1]); sonuncu = Math.max(sonuncu, b[y][0], b[y][1]); } });
        kare = []; sira = []; istenen = 0; Object.keys(harita).forEach(function (a) { if (harita[a].close) harita[a].close(); }); harita = {}; istendi = {}; otur = null; ara.sil(); Object.keys(bmp).forEach(function (k) { bmp[k].close && bmp[k].close(); }); bmp = {}; Object.keys(mini).forEach(kapat); mini = {}; miniVar = miniMi(); mL = []; [[0, 4], [2, 4], [1, 2]].forEach(function (q) { for (var i = q[0]; i < Z.length; i += q[1]) { mYer[i] = mL.length; mL.push(i); } }); vSil(); vVar = false; vBas = []; if (S.v) { for (var v = 0; v < S.n; v += S.v) vBas.push(v); G.forEach(function (g) { vBas.push(g.no); }); } iki = miniVar; net = !iki; gn = net ? 1 : 0;
        afis = {}; if (!ilk) resimAl('afis');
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

    /* yükleme: kareler sıkıştırılmış haliyle bellekte durur. Sayfa açılınca yalnız görünen kareyle filmin küçük kopyası iner (kopyası olmayan filmde seyrek kareler, sekizde bir); ziyaretçi fareyi ya da sayfayı oynatınca kalanı gelir, önce gittiği yerin çevresi */
    var avif = null, basla = function () {                        // avif aynı görüntüyü yarı boyda taşır; açamayan tarayıcı webp alır
      var y = yon, yukle = function () { videoBak(function () { if (y !== yon) return; if (film && !iki) donYukle(); iste(ilk, sonuncu); }); }; if (avif !== null || !S.u) return yukle(); var im = new Image(), bitti = function () { avif = im.width === 1; yukle(); }; im.onload = im.onerror = bitti;
      im.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAHgAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAQAAAAEAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAJm1kYXQSAAoIGAAGiAhoNCAyEBxHh4Xd0000wsbAAJA1jjc=';
    };
    var yaprak = function (o, j) { return 'akis-' + (o.c + 1) + (S.P && o.c ? '-' + Math.floor((o.b + j) / S.P) : ''); };      // hareket haritaları S.P kayıtlık dosyalara bölünür, gereken yer önce iner
    var iste = function (a, b) { if (a > b || istenen) return; istenen = 1;
      if (vVar) vBas.forEach(function (s, p) { var L = Z.slice(s, vBas[p + 1]), y = L[0], y2 = L[L.length - 1]; if (y2 >= a && y <= b) sira.push({ i: 'v-' + p, y: y, y2: y2, o: -60, v: 1 }); if (film && S.vk && !w.GOMULU && !(p % S.vk)) { L = Z.slice(s, vBas[p + S.vk]); sira.push({ i: 'u-' + p / S.vk, y: Math.min.apply(0, L), y2: Math.max.apply(0, L), o: -45, v: 2 }); } });      // videoda net kareler tek tek inmez, yalnız durulan yerinki istenir (durak)
      else Z.forEach(function (t, i) {                             // seyrekten sığa: on altıda bir, sekizde bir, ... en son araya eklenen kareler
        var u = t - a, q = i >= S.n ? 4 : u % 1 ? 5 : u % 2 ? 4 : u % 4 ? 3 : u % 8 ? 2 : u % 16 ? 1 : 0; if (u < 0 || t > b || (yavas && q > 3 && !miniVar)) return;
        sira.push({ i: i, y: t, o: iki ? (yavas && q > 3 ? 500 : 0) : i >= S.n ? 28 : Math.abs(t - simdi) < 3 ? -3e3 : q < 2 ? -999 * (2 - q) : 14 * (q - 2) });
      });
      var hv = {}; if (!yavas) olcek.forEach(function (o, n) { var y = Z[n]; if (y >= a && y < b) o.s.forEach(function (v, j) { var h = yaprak(o, j), e = hv[h]; if (v && !(e && (iki || Math.abs(e.y - y) < 20))) { hv[h] = e = { i: h, y: y, y2: y, o: iki ? -25 : 0 }; sira.push(e); } if (v && iki) { e.y = Math.min(e.y, y); e.y2 = Math.max(e.y2, y + 1); } }); });
      if (miniVar) { for (var m = 0, n = S.mini[3] * S.mini[4]; m * n < mL.length; m++) { var L = mL.slice(m * n, m * n + n).map(function (i) { return Z[i]; }).filter(function (t) { return t >= a && t <= b; }); if (L.length) sira.push({ i: 'mini-' + m, y: Math.min.apply(0, L), y2: Math.max.apply(0, L), o: mL[m * n] % 4 ? mL[m * n] % 2 ? -45 : -60 : -2e3, m: 1 }); } } if (film && iki) sira.push({ i: 'don', y: 0, o: -1.5e3 });
      if (b === uc) sira.push({ i: 'son', y: uc, o: uc - simdi < 2 ? -3e3 : 0 }); sonraki();
      if (!yavas) setTimeout(function () { if (!uyanik) { uyanik = 1; sonraki(); } }, 1000);
    };
    var uyanik = 0, istendi = {}, OLAY = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'], uyan = function (e) {
      if (uyanik > 1 || (e.type === 'pointermove' && !e.movementX && !e.movementY)) return; uyanik = 2; OLAY.forEach(function (o) { w.removeEventListener(o, uyan); }); sonraki(); ara.hazirla();      // tarayıcının sayfa açılırken gönderdiği hareketsiz olay sayılmaz
    };
    OLAY.forEach(function (o) { w.addEventListener(o, uyan, { passive: true }); });
    /* sıra: önce filmin duracağı kare ve küçük kopyanın ilk katı (videoda: yarım boyun hepsi, hızlı bağlantıda tam boy önce), sonra gidilen yerin ilerisi: tam boy video ya da küçük kopyanın kalanı 45-60 birim önde, hareket haritaları 25 birim önde (küçük kopya da onlarla düz akar), sonra tam kareler. Geride kalanlar iki kat uzak sayılır; hızlı giderken inene kadar geçilecek yer atlanır */
    var puan = function (s) {
      if (!iki) return s.o < 0 ? s.o : s.o + Math.abs(s.y - simdi);
      if (otur && s.y === otur.k && typeof s.i === 'number' && s.i < S.n && !(s.y < 1 && afis.afis)) return -9e3;
      var on = otur ? otur.k : simdi + gidis * yonu * Math.min(40, hizZ * (0.25 + enCok * 66 / bant)), u = s.y > on ? s.y - on : Math.min(0, (s.y2 || s.y) - on);      // yapraklar bir aralığı kapsar (y - y2): içindeyken uzaklık sıfırdır
      if (s.v && !uyanik) return Math.abs(u) < 12 ? -2e3 - s.v : 0; return (s.v > 1 && bant < 2000 ? -400 : s.o) + (u * gidis * yonu < 0 ? 2 : 1) * Math.abs(u);
    };
    var kac = function () { return vVar ? (bant < 400 || (bant < 900 && sira.some(function (s) { return s.v > 1; })) ? 1 : bant < 900 ? 2 : bant < 2000 ? 4 : 6) : bant < 600 ? 3 : bant < 1500 ? 5 : 8; };
    var enCok = 4, bant = ag && ag.downlink ? sinir(ag.downlink * 125, 100, 1250) : 600, acil = 0, yonu = 1, sonraki = function () {     // bant: ölçülen hız, KB/sn. enCok: aynı anda inen dosya; yavaş bağlantıda az tutulur ki istenen kare sıra beklemesin
      while (sira.length && performance.now() > Math.max(acil, mola)) {
        var en = 0, ep = 1e9; sira.forEach(function (s, j) { var p = puan(s); if (p < ep) { ep = p; en = j; } }); if (surer >= (iki ? enCok = kac() : 8) && ep > -9e3) return;
        if (ep >= [iki ? -1e3 : 0, yon === 'l' ? 60 : 16, 1e9][uyanik]) return;      // önce yalnız küçük kopya, sayfa durulunca yakındakiler, ziyaretçi kıpırdayınca hepsi
        var s = sira.splice(en, 1)[0], i = s.i; if (i === 'son') resimAl(i); else if (i === 'don') donYukle(); else if (typeof i === 'number' || !istendi[yon + i]) { istendi[yon + i] = 1; getir(i, yon, false, ep === -9e3, s); }
      }
    };
    var bozuk = 0, mola = 0, olcum = 0, getir = function (i, y, yedek, tez, s) {           // inmeyen dosya bir kez daha istenir, kare ise webp haliyle; üç avif karesi inmezse hepsi webp
      var hr = typeof i === 'string', mn = hr && i.slice(0, 5) === 'mini-', vd = hr && /^[uv]-/.test(i), t0 = performance.now(), u = yol(S.k + '/' + (hr ? i : ('00' + i).slice(-3)), vd || ((!hr || mn) && S.u && avif && !yedek) ? '.avif' : ''), kes = w.AbortController && new AbortController(), son_ = 0, zm = setTimeout(function () { if (kes) kes.abort(); bitti(null, 1); }, w.ZAMAN || 3e4), bitti = function (v, koptu) {
        if (son_) return; son_ = 1; clearTimeout(zm); surer--; if (tez) acil = 0;
        if (koptu && s && y === yon) { delete istendi[y + i]; sira.push(s); mola = performance.now() + 2000; setTimeout(sonraki, 2050); return; } if (!v && y === yon && !yedek) { if (!hr && avif && ++bozuk > 2) avif = false; getir(i, y, true, tez, s); return; } if (!v && vd && y === yon) videoBirak();
        if (v && v.size > 4e4) { bant += (v.size * (surer + 1) / Math.max(5, performance.now() - t0) - bant) * (olcum++ ? 0.3 : 0.7); }
        if (v && y === yon) { if (vd) vAl(i, v, y); else if (mn) { mini[i.slice(5)] = { v: v }; cizilen = -9; } else if (hr) haritala(v, y, i); else { kare[i] = v; if (Math.abs(Z[i] - simdi) < 9) cizilen = -9; } } sonraki();
      }; surer++; if (tez && !vVar) { acil = t0 + 2500; setTimeout(sonraki, 2600); }      // durulan kare inerken başka dosya istenmez (en çok 2,5 saniye)
      if (dosya) { var im = new Image(); im.onload = function () { bitti(im); }; im.onerror = function () { bitti(); }; im.src = u; }
      else fetch(u, { priority: tez || mn || vd ? 'high' : 'low', signal: kes ? kes.signal : undefined }).then(function (r) { return r.ok ? r.blob() : null; }).then(function (v) { bitti(v); }, function () { bitti(null, 1); });
    };
    var haritala = function (v, y, i) { w.createImageBitmap(v, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(function (b) { if (y !== yon) return b.close(); harita[i] = b; ara.al(i); }, function () { }); };

    /* film videosu: bütün kareler tam boyda, dosya başına S.v karelik kendi başına açılan AV1 parçalarında (v-0.avif: görüntü dizisi). Tek tek net kareler hızlı kaydırmaya yetişemiyordu: hem inmeleri uzun sürüyor hem de her biri ekran kartına geçerken sayfayı 6-15 ms bekletiyordu (Iris Xe'de ölçüldü).
       Videonun kareleri ekran kartında açılır (saniyede 250'den çok), sayfa beklemez. Bulunulan yerin ilerisi hep açık tutulur; geriye giderken parça baştan açılır, kareleri saklanır. Durunca o yerin tek net karesi üstüne gelir.
       Yarım boyu (u-0.avif) inmeyen tam boyun ve ona yetişemeyen çözücünün yerini tutar; tam boyu gelen kare yerinde değişir. İki boyun çözücüsü ayrıdır; geçişte gelen sahnenin parçası için de ayrı çözücü açılır, yoksa asıl film her seferinde parçasının başından yeniden açılırdı */
    var VA = [0, 1].map(function (k) { return { codec: 'av01.0.08M.10', codedWidth: k ? 960 : 1920, codedHeight: k ? 540 : 1080, optimizeForLatency: true }; }), coz = [], yolda = {}, vHata = 0, vMs = [4, 2], vYarim = 0, yen = 0.016, tut = [0, 0, -1, -1];      // coz: çözücüler (0 tam, 1 yarım, 2 ve 3 gelen sahnenin tamı ve yarımı), yolda: çözücüye verilen kareler, vMs: tam ve yarım boyda kare başına süre, vYarim: o ana kadar yarım boy açılır, yen: ekranın yenilenme süresi, tut: saklanan aralıklar
    var videoBak = function (son) {                               // tarayıcı bu videoyu açabiliyor mu
      var bitti = function () { vVar = !!(vIs && S.v); if (vVar) { iki = true; miniVar = net = false; gn = 0; } son(); }; if (!S.v || vIs !== null) return bitti();
      if (yavas || dosya || !w.VideoDecoder || !w.EncodedVideoChunk || (w.GOMULU && !w.GOMULU[S.k + '/v-0'])) { vIs = false; return bitti(); }
      var sor = function (e) { return w.VideoDecoder.isConfigSupported(Object.assign({}, VA[0], e)).then(function (r) { return !!r.supported; }).catch(function () { return false; }); };
      Promise.all([sor(), sor({ hardwareAcceleration: 'prefer-hardware' })]).then(function (r) { if (vIs !== null) return; vIs = r[0]; if (!r[1]) vMs = [16, 6]; bitti(); });      // ekran kartı bu videoyu açamıyorsa işlemci açar, o daha yavaştır
      setTimeout(function () { if (vIs === null) { vIs = false; bitti(); } }, 1500);                                                              // yanıt gelmezse film eski yoldan akar
    };
    var vKapat = function () { coz.forEach(function (C) { try { if (C) C.D.close(); } catch (e) { } }); coz = []; yolda = {}; };
    var vSil = function () { vKapat(); Object.keys(vb).forEach(function (j) { vb[j].close(); }); vb = {}; vParca = [{}, {}]; };
    var videoBirak = function () { if (!vVar) return; vIs = vVar = false; vSil(); iki = miniVar = miniMi(); if (!iki) { net = true; gn = 1; } sira = []; istenen = 0; iste(ilk, sonuncu); };      // açılamıyorsa film eskisi gibi tek tek karelerle akar
    var vAl = function (ad, v, y) {                               // dosyadaki karelerin yerleri: stsz kutusu boylarını, stco ilkinin yerini söyler
      v.arrayBuffer().then(function (b) {
        if (y !== yon || !vVar) return; var g = new DataView(b), bul = function (a) { for (var i = 0; g.getUint32(i) !== a;) i++; return i; }, s = bul(0x7374737a), q = g.getUint32(bul(0x7374636f) + 12), L = [], p = +ad.slice(2);
        for (var i = 0, n = g.getUint32(s + 12), k; i < n; i++, q += k) L.push(new Uint8Array(b, q, k = g.getUint32(s + 16 + 4 * i)));
        if (ad[0] === 'v') vParca[0][p] = L; else for (p *= S.vk; L.length; p++) vParca[1][p] = L.splice(0, (vBas[p + 1] || Z.length) - vBas[p]);
        vPencere(simdi, sonYn);
      }).catch(videoBirak);
    };
    var vkare = function (i) { return vb[i] || null; }, vP = function (i) { var p = vBas.length - 1; while (vBas[p] > i) p--; return p; };
    var vKur = function (m) {
      var k = m % 2, C = { p: -1, j: 0, n: 0, son: 0, dolu: false }; coz[m] = C;      // p, j: çözücünün geldiği parça ve kare, n: daha çıkmayan kareleri, son: son kareyi verdiği an
      C.D = new w.VideoDecoder({
        output: function (f) {
          var j = f.timestamp, t = performance.now(), s = yeri(simdi, Z, S.n); if (coz[m] !== C) return f.close(); C.n--;
          if (C.dolu && m < 2) vMs[k] += (Math.min(60, t - C.son) - vMs[k]) * 0.12; C.son = t; C.dolu = C.n > 2;                         // süre yalnız çözücü aralıksız çalışırken ölçülür
          if ((vb[j] && (k || !kucuk(vb[j]))) || !((j >= tut[0] && j <= tut[1]) || (j >= tut[2] && j <= tut[3]) || (j < S.n && Math.abs(j - s) < uzak(vkare, s)))) { f.close(); delete yolda[j]; }
          else w.createImageBitmap(f).then(function (b) { f.close(); if (coz[m] === C) delete yolda[j]; if (coz[m] !== C || (k && vb[j] && !vb[j].yarim)) return b.close(); vHata = 0; if (vb[j]) vb[j].close(); b.yarim = !!k; vb[j] = b; if (Math.abs(Z[j] - simdi) < 3) cizilen = -9; }, function () { f.close(); delete yolda[j]; if (++vHata > 3) videoBirak(); });
          vPencere(simdi, sonYn);
        },
        error: function (e) { if (coz[m] !== C) return; vKapat(); if (e.name !== 'QuotaExceededError' && ++vHata > 3) videoBirak(); }      // arka planda bekleyen çözücüyü tarayıcı geri alabilir: sonra yenisi kurulur
      });
      C.D.configure(VA[k]); return C;
    };
    var vPencere = function (t, yn) {
      if (vVar && coz.some(function (C) { return C && C.n && performance.now() - C.son > 1500; })) { vKapat(); if (++vHata > 1) videoBirak(); }      // yanıt vermeyen çözücü yenilenir, yine susarsa video bırakılır
      if (!vVar) return; var s = yeri(t, Z, S.n), i = Math.floor(s), n = Math.round(4 + sinir(hizI * Math.max(yn > 0 ? 0.06 : 0.1, yen * 3), 0, 10)), L = [], j, e = -1, u = 99;
      if (yn > 0) for (j = i; j <= Math.min(i + n, S.n - 1); j++) L.push(j); else for (j = Math.ceil(s); j >= Math.max(i - n, 0); j--) L.push(j);
      tut = yn > 0 ? [i - 2, i + 18, -1, -1] : [vBas[vP(Math.max(0, i - n))], i + 2, -1, -1];
      G.forEach(function (g) { if (yn > 0 ? t < g.a - 8 || t > g.b : t < g.once || t > g.b + 8) return; tut[2] = g.no; tut[3] = g.no + g.n - 1; for (j = 0; j < g.n; j++) L.push(g.no + j); });
      Object.keys(vb).forEach(function (j) { if (j < S.n && Math.abs(j - s) < u) { u = Math.abs(j - s); e = +j; } });      // en yakın kare hiç bırakılmaz: film çözücüden hızlı giderse o görünür
      Object.keys(vb).forEach(function (j) { if (+j === e || (j >= tut[0] && j <= tut[1]) || (j >= tut[2] && j <= tut[3])) return; vb[j].close(); delete vb[j]; });
      var varis = function (j, k) {                               // j karesi kaç ms sonra açılmış olur (çözücüde bekleyenler ve parçanın başından oraya kadar olanlar dahil)
        var p = vP(j), r = j - vBas[p] + 1, C = coz[j < S.n ? k : k + 2]; if (C) r += C.n - (C.p === p && C.j < r ? C.j : 0); return r * vMs[k];
      }, kalan = function (j) { return 40 + 1e3 * (j < S.n ? Math.abs(j - s) : 8) / Math.max(hizI, 1); };      // film oraya kaç ms sonra varır
      var boy = function (j) {                                    // karenin hangi boyu açılsın: 0 tam, 1 yarım, -1 ikisi de inmedi. Tam boy o ana yetişmeyecekse bir süre yarım boyla gidilir
        var p = vP(j), u = vParca[1][p]; if (!vParca[0][p]) return u ? 1 : -1;
        if (u && (hizI * vMs[0] > (vMs[0] > 10 ? 400 : 800) || varis(j, 0) > kalan(j))) vYarim = performance.now() + 700; return u && performance.now() < vYarim ? 1 : 0;
      }, yok = function (j) { return !yolda[j] && !vb[j] && boy(j) >= 0; }, yarim = function (j) { return !yolda[j] && vb[j] && vb[j].yarim && vParca[0][vP(j)] && performance.now() > vYarim; };      // önce hiç olmayan kareler, sonra yarım boyların yerine tam boylar
      var sec = function () {                                     // çözücü geride kaldıysa arayı kapatmaya çalışmaz, yetişeceği ilk kareden (çoğu zaman sonraki parçanın başından) sürdürür
        var j = L.find(yok), k, q; if (j === undefined || yn < 0 || j >= S.n || hizI < 20) return j; k = boy(j); if (varis(j, k) < kalan(j) + 60) return j;
        for (q = j + 1; q < S.n && q <= vBas[vP(j)] + S.v; q++) if (yok(q) && varis(q, boy(q)) < kalan(q)) return q; return j;
      };
      if (tut[2] < 0) [2, 3].forEach(function (m) { if (coz[m] && !coz[m].n) { coz[m].D.close(); coz[m] = null; } });
      try {
        for (;;) {
          var k = 0, p, m, q, C; j = sec(); if (j !== undefined) k = boy(j); else if ((j = L.find(yarim)) === undefined) break;
          p = vP(j); m = j < S.n ? k : k + 2; C = coz[m] || vKur(m); if (C.n >= sinir(Math.round(70 / vMs[k]), 3, 10)) break; if (C.p !== p || C.j > j - vBas[p]) { C.p = p; C.j = 0; } if (!vParca[k][p][C.j]) { vParca[k][p] = null; return; }
          q = vBas[p] + C.j; C.D.decode(new w.EncodedVideoChunk({ type: C.j ? 'delta' : 'key', timestamp: q, data: vParca[k][p][C.j] })); yolda[q] = 1; C.j++; if (!C.n++) C.son = performance.now();
        }
      } catch (x) { vKapat(); if (++vHata > 3) videoBirak(); }
    };
    var durak = function () {                                     // durulacak yerin net karesi istenir. Filmin ilk ve son karesinin kendi görüntüsü var
      if (!vVar) return; var i = Math.round(yeri(otur.k, Z, S.n)); sira = sira.filter(function (s) { return typeof s.i === 'string'; }); if (!kare[i] && !istendi[yon + i] && !(film && (otur.k < 1 || otur.k === uc))) sira.push({ i: i, y: Z[i], o: 0 });
    };

    /* çözme: konumun çevresindeki birkaç kare arka planda açılır, uzaktakiler bırakılır */
    var yuklu = function (i, yn, u) { for (; yn > 0 ? i <= u : i >= u; i += yn) if (kare[i]) return i; return -1; };
    var acik = function (i) { return bmp[i] && !bmp[i].bos ? bmp[i] : null; };
    var pencere = function (t, yn) { sonYn = yn;                  // hızlı kaydırmada her kare açılmaz: iki ya da dört karede bir, eşit aralıkla; görüntü o zaman da düzenli akar
      var k = yeri(t, Z, S.n), i = Math.floor(k), a = hizI < 130 ? 1 : hizI < 260 ? 2 : 4, L = [], j, q = a < 2 ? i : yn > 0 ? Math.ceil(k / a) * a : Math.floor(k / a) * a;
      if (a < 2) L = yn > 0 ? [i, i + 1, i + 2, i + 3, i + 4, i + 5, i - 1] : [i + 1, i, i - 1, i - 2, i - 3, i - 4, i + 2]; else for (j = 0; j < 6; j++) L.push(sinir(q + yn * a * j, 0, S.n - 1));
      if (!kare[i] || !kare[i + 1]) L.unshift(yuklu(i, -1, 0), yuklu(i + 1, 1, S.n - 1));
      G.forEach(function (g) { if (yn > 0 ? t < g.a - 7 || t > g.b : t < g.once || t > g.b + 7) return; var e = Math.floor(yeri(t, g.z)), q; for (j = 0; j < 4; j++) { q = yn > 0 ? e + j : e + 1 - j; if (q >= 0 && q < g.n) L.push(g.no + q); } });
      Object.keys(bmp).forEach(function (j) { if (Math.abs(j - k) > 8 && L.indexOf(+j) < 0) { bmp[j].close && bmp[j].close(); delete bmp[j]; } });
      L.forEach(function (j) {
        if (Z[j] < ilk || Z[j] > sonuncu || !kare[j] || bmp[j] || bekleyen > 2) return; var y = yon, yeri = bmp[j] = { bos: 1 }; bekleyen++;
        w.createImageBitmap(kare[j]).then(function (b) { bekleyen--; if (y !== yon || bmp[j] !== yeri) { b.close(); return; } bmp[j] = b; cizilen = -9; pencere(simdi, sonYn); }, function () { bekleyen--; if (bmp[j] !== yeri) return; delete bmp[j]; kare[j] = null; if (!istendi['x' + y + j]) { istendi['x' + y + j] = 1; if (++bozuk > 2) avif = false; getir(j, y, true); } });
      });
    };

    /* küçük kopya: tam kareler yetişmediyse çevredeki yapraklar açılır, kareleri ayrı ayrı kesilir; hepsi indiyse bırakılır */
    var kapat = function (m) { var L = mini[m].L; if (L) L.forEach(function (b) { b.close(); }); mini[m].L = null; };
    var minik = function (i) { var n = S.mini[3] * S.mini[4], j = mYer[i], m = mini[Math.floor(j / n)]; return m && m.L ? m.L[j % n] || null : null; };
    var gerek = function (t) {                                    // t anını çizmek için gereken kareler
      var s = yeri(t, Z, S.n), i = Math.floor(s), L = s > i ? [i, i + 1] : [i], g = gecis(t); if (g) { s = yeri(t, g.z); [Math.floor(s), Math.ceil(s)].forEach(function (q) { L.push(q < g.n ? g.no + q : g.i + 1); }); } return L;
    };
    var indi = function (t, u) { for (var n = Math.ceil(Math.abs(u) * 2), j = 0; j <= n; j++) if (!gerek(sinir(t + u * (n ? j / n : 0), ilk, sonuncu)).every(function (i) { return kare[i]; })) return false; return true; };      // t'den u kadar ileriye bütün kareler inmiş mi
    var acilan = 0, miniPencere = function (t, yn) {
      if (!miniVar) return; var L = [], n = S.mini[3] * S.mini[4], y = yon; if ((!net || gn < 1 || !indi(t, yn * 16))) [0, 5, 10, -3].forEach(function (u) { gerek(sinir(t + yn * u, ilk, sonuncu)).forEach(function (i) { [i & -4, i & -2, i].forEach(function (i) { i = Math.floor(mYer[i] / n); if (L.indexOf(i) < 0) L.push(i); }); }); });
      Object.keys(mini).forEach(function (m) { if (mini[m].L && L.indexOf(+m) < 0) kapat(m); });
      L.forEach(function (m) {
        var q = mini[m]; if (!q || q.L || q.acik || acilan > 1) return; q.acik = 1; acilan++; var a = S.mini[0], b = S.mini[1], p = S.mini[2], bit = function () { acilan--; q.acik = 0; };
        w.createImageBitmap(q.v).then(function (im) {
          var K = []; for (var j = 0; j < n; j++) K.push(w.createImageBitmap(im, j % S.mini[3] * (a + 2 * p) + p, Math.floor(j / S.mini[3]) * (b + 2 * p) + p, a, b));
          return Promise.all(K).then(function (K) { im.close(); bit(); if (y !== yon || mini[m] !== q) return K.forEach(function (b) { b.close(); }); q.L = K; cizilen = -9; miniPencere(simdi, sonYn); });
        }).catch(function () { bit(); delete mini[m]; });
      });
    };
    /* hangisi görünsün: gidilen yönde (ya da duracağı yere kadar) tam kareler indikçe film net akar, kesilecekse az önce küçük kopyaya döner; durunca net kare gelir gelmez belirir. Netleşme eşiği bulanıklaşma eşiğinden uzaktır ki görüntü bir net bir bulanık olmasın.
       Dönen değer net karelerin payı; ikisi de yakında yoksa -1 (son çizilen kalır) */
    var uzak = function (al, i) { for (var a = Math.floor(i), b = Math.ceil(i), j = 0; j < 13; j++) if (al(a - j) || al(b + j)) return j; return 99; };
    var pay = function (t, dt) {
      var i = yeri(t, Z, S.n), u = uzak(acik, i), q = vVar ? uzak(vkare, i) : 99, r = miniVar ? uzak(minik, i) : 99, m = Math.min(q, r), v = hizZ < 1.5 ? 0 : sonYn * Math.min(hizZ, 90), hazir = gerek(t).every(acik) || (hizI > 130 && u <= (hizI < 260 ? 2 : 4)), o;
      var ilerisi = function (sn) { var y = v * sn; return indi(t, otur && Math.abs(otur.k - t) < Math.abs(y) ? otur.k - t : y); };
      if (net ? !ilerisi(0.15) : hazir && ilerisi(0.5)) net = !net; gn = sinir(gn + (net ? dt / 0.2 : -dt / 0.1), 0, 1); alt = vVar ? vkare : minik; o = vkare(Math.round(i)); if (!net && o && !kucuk(o)) gn = 0;      // tam boy videonun karesi net karenin aynısı gibidir: hareket başlayınca doğrudan ona geçilir
      return Math.min(u, m) > 12 ? -1 : u > m + 1 ? gn = 0 : m > u + 1 ? 1 : gn;
    };

    /* iki kare arası: hareket haritası her noktanın nereye kaydığını söyler, ara görüntü buna göre üretilir; kareler üst üste binmez.
       akis-1: çift başına bir harita (dx, dy). akis-2: öndeki nesnenin (makine, hortum, kapak) hızlı kaydığı çiftler; yol birkaç ara ana bölünür ve üçüncü kutu o noktanın hangi karede göründüğünü söyler (0 ilk, 1 ikinci, ortası ikisi).
       akis-3: hortumun içi; duvar ve sıvı ayrı kaydığı için ilk ve ikinci kareyi ayrı haritalar okur, sıra ile ikişer kayıt */
    var yazilimMi = function (g) { var e = g.getExtension('WEBGL_debug_renderer_info'); return !!e && /swiftshader|llvmpipe|basic render/i.test(g.getParameter(e.UNMASKED_RENDERER_WEBGL)); };      // ekran kartı yoksa çizimi işlemci yapar
    var ara = (function () {
      var kayip = 0, c = null, g = null, pr = null, hal = 0, U = {}, dok = [], hr = {}, enb = 4096, kapali = yavas || dosya;          // hal: 0 çizici kurulmadı, 1 derleniyor, 2 hazır
      var doku = function (t, im, tek) { g.bindTexture(g.TEXTURE_2D, t); var b = tek ? g.LUMINANCE : g.RGBA; g.texImage2D(g.TEXTURE_2D, 0, b, b, g.UNSIGNED_BYTE, im); };
      var yeni = function () { var t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(function (p) { g.texParameteri(g.TEXTURE_2D, p[0], p[1]); }); return t; };
      var ac = function () {                                       // derlemeyi başlatır, bitmesini beklemez
        c = d.createElement('canvas'); g = c.getContext('webgl', { alpha: false, antialias: false, depth: false, failIfMajorPerformanceCaveat: true }); if (!g) return false;
        var golge = function (t, s) { var o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; }; pr = g.createProgram();
        g.attachShader(pr, golge(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
        g.attachShader(pr, golge(g.FRAGMENT_SHADER, '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n' +
          'uniform sampler2D A,B,h;uniform vec2 r,o;uniform vec4 x,y,z,X,Y;uniform float f,s,S,e,c;' +
          'float oku(vec4 t,vec2 u){return texture2D(h,t.xy+clamp(u,o,1.-o)*t.zw).r;}' +
          'vec2 git(vec4 x,vec4 y,float s,vec2 u){float j=1.;if(S>0.){vec2 m=u-vec2(.5,.46),k=(step(0.,m)*(1.-2.*o)+o-vec2(.5,.46))/(m+sign(m)*1e-5+1e-6);j=min(1.,min(k.x,k.y));u=vec2(.5,.46)+m*j;}vec2 v=(vec2(oku(x,u),oku(y,u))*255.-128.)/127.;return sign(v)*v*v*s/(j*j);}' +
          'float ic(vec2 p){vec2 q=min(p,1.-p);return smoothstep(-.004,.004,min(q.x,q.y));}' +
          'float pay(vec2 p,vec2 u){vec4 k=vec4(p,1.-p),t=smoothstep(0.,1.,k/(3.*max(vec4(u,1.-u)-k,0.)+5e-4));return min(min(t.x,t.y),min(t.z,t.w));}' +
          'vec2 hiz(vec2 u,vec2 d,float t){vec2 m=u-vec2(.5,.46);return S>0.?d*clamp(length(m)/max(.02,length(m-d*t)),.4,2.5):d;}' +
          'void main(){vec2 u=vec2(gl_FragCoord.x/r.x,1.-gl_FragCoord.y/r.y),d=git(x,y,s,u),g=u+hiz(u,d,f+c)*c;d=git(x,y,s,g);g=u+hiz(g,d,f+c)*c;d=git(x,y,s,g);g=u+hiz(g,d,f+c)*c;vec2 p=g-d*(f+c),D=d;' +
          'if(S>0.){D=git(X,Y,S,u);g=u+hiz(u,D,f+c-1.)*c;D=git(X,Y,S,g);g=u+hiz(g,D,f+c-1.)*c;D=git(X,Y,S,g);g=u+hiz(g,D,f+c-1.)*c;}vec2 q=g+D*(1.-f-c);vec3 a=texture2D(A,p).rgb,b=texture2D(B,q).rgb;' +
          'float k=mix(.5,e,smoothstep(.10,.40,length(a-b))),v=smoothstep(.5-k,.5+k,f),w=z.z>0.?oku(z,g):.5;v=max(smoothstep(.14,.42,w)*max(v*pay(q,u),1.-pay(p,u)),smoothstep(.58,.86,w));float m=(1.001-v)*ic(p),n=(v+.001)*ic(q);gl_FragColor=vec4(mix(a,b,n/(m+n+1e-5)),1.);}'));
        /* pay: karelerden biri ekran kenarında biterken ağırlığı, kaydığı yolun üç katı boyunca yavaşça azalır; yoksa bittiği yer ince bir çizgi gibi görünür;
           e küçükse iki karenin uyuşmadığı yerde karıştırmak yerine yakın olan, w biliniyorsa noktanın göründüğü kare seçilir; c: haritanın ölçüldüğü an ile çizilen an arasındaki fark (kenarlar kaymasın diye harita o kadar ötelenmiş yerden okunur);
           S>0 (hortumun içi): yaklaşan yüzey hızlanır, ortalama hız yerine o andaki hız kullanılır (hiz); ekranın dışında kalan yerin hareketi, merkezden uzaklığın karesiyle büyütülerek bulunur (j) */
        g.bindAttribLocation(pr, 0, 'a'); g.linkProgram(pr); hal = 1; c.addEventListener('webglcontextlost', function () { hal = 0; dok = []; hr = {}; if (++kayip > 3) { kapali = true; return; } Object.keys(harita).forEach(function (a) { if (!harita[a].close) { delete harita[a]; getir(a, yon, false); } }); }); return true;
      };
      var bitir = function () {
        if (!g.getProgramParameter(pr, g.LINK_STATUS)) return false; g.useProgram(pr);
        g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
        ['A', 'B', 'h', 'r', 'o', 'x', 'y', 'z', 'X', 'Y', 'f', 's', 'S', 'e', 'c'].forEach(function (n) { U[n] = g.getUniformLocation(pr, n); }); g.uniform1i(U.A, 0); g.uniform1i(U.B, 1); g.uniform1i(U.h, 2); g.pixelStorei(g.UNPACK_ALIGNMENT, 1);
        enb = g.getParameter(g.MAX_TEXTURE_SIZE); dok = [0, 0, 0, 0, 0, 1, 1, 1, 1].map(function (k) { return { t: yeni(), k: k }; }); hal = 2; return true;
      };
      /* çizici ilk fare hareketinde, en geç buhardan sonra arka planda derlenir ve bir kez boşa çizer. İlk kaydırmada derlenseydi film o anda donardı (dizüstünün Iris Xe kartında derleme 110 ms, ilk çizim 280 ms'ye kadar) */
      var hazirla = function () {
        if (hal || kapali) return; if (!ac()) { kapali = true; return; } var px = g.getExtension('KHR_parallel_shader_compile'), bak = function () {
          if (px && !g.getProgramParameter(pr, px.COMPLETION_STATUS_KHR)) return setTimeout(bak, 40); if (kapali || !bitir()) { kapali = true; return; }
          if (yazilimMi(g)) return; c.width = yon === 'l' ? 1920 : 720; c.height = yon === 'l' ? 1080 : 1280; g.viewport(0, 0, c.width, c.height); var t = yeni(); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, null); [0, 1, 2].forEach(function (i) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); });
          g.uniform2f(U.r, c.width, c.height); g.drawArrays(g.TRIANGLES, 0, 3); d.createElement('canvas').getContext('2d').drawImage(c, 0, 0, 1, 1);
          Object.keys(harita).forEach(function (a, n) { setTimeout(function () { al(a); }, 60 * n + 60); });      // inmiş hareket haritaları da sırayla ekran kartına geçer, ilk gereken anda beklenmez
        }; setTimeout(bak, px ? 40 : 600);
      };
      var al = function (ad) { var im = harita[ad]; if (hal < 2 || kapali || hr[ad] || !im || !im.close || Math.max(im.width, im.height) > enb) return; hr[ad] = yeni(); g.activeTexture(g.TEXTURE3); doku(hr[ad], im, true); harita[ad] = { width: im.width, height: im.height }; im.close(); };
      var yukle = function (im, i, koru) {                         // tam kareler için beş, küçük kopya için dört dokuluk bellek: aynı kare yeniden gönderilmez
        var k = kucuk(im) ? 1 : 0, q = dok.filter(function (t) { return t.im === im; })[0]; if (q) return q; q = dok.filter(function (t) { return t !== koru && t.k === k; }).sort(function (a, b) { return Math.abs((b.i === undefined ? 1e6 : b.i) - i) - Math.abs((a.i === undefined ? 1e6 : a.i) - i); })[0];
        g.activeTexture(g.TEXTURE3); doku(q.t, im); q.im = im; q.i = i; return q;
      };
      return {
        hazirla: hazirla, al: al,
        sil: function () { Object.keys(hr).forEach(function (a) { g.deleteTexture(hr[a]); }); dok.forEach(function (t) { t.im = t.i = undefined; }); hr = {}; },
        ciz: function (i, f, A, B, no) {                          // no: geçişte gelen sahnenin çifti, yoksa filmin i. çifti
          if (no === undefined) no = i; var o = olcek[no]; if (kapali || !o || !o.s[0]) return null; var q = o.c ? Math.min(o.n - 1, Math.floor(f * o.n)) : 0, j = o.c > 1 ? q * 2 : q, ad = yaprak(o, j), im = harita[ad]; if (!im) return null;                                  // ölçek 0: sahne değişiyor, iki kare yalnız karışır
          try {
            if (hal < 2) { hazirla(); return null; } if (g.isContextLost()) return null; if (Math.max(im.width, im.height) > enb) return null;
            if (c.width < A.width || (!kucuk(A) && c.width !== A.width) || c.height * A.width !== A.height * c.width) { c.width = A.width; c.height = A.height; g.viewport(0, 0, c.width, c.height); }
            if (!hr[ad]) { hr[ad] = yeni(); g.activeTexture(g.TEXTURE3); doku(hr[ad], im, true); harita[ad] = { width: im.width, height: im.height }; if (im.close) im.close(); im = harita[ad]; }   // ekran kartına geçen harita bellekte ikinci kez durmaz
            var a = yukle(A, i), b = yukle(B, i + 1, a), n = 8, t = o.c ? 3 : 2, kw = im.width / n / t, kh = yon === 'l' ? kw * 9 / 16 : kw * 16 / 9;
            var kutu = function (ad, j, q) { j = o.c ? (o.b + j) % (S.P || 1e9) : no; g.uniform4f(U[ad], (j % n * t + q) * kw / im.width, Math.floor(j / n) * kh / im.height, kw / im.width, kh / im.height); };
            g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, a.t); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, b.t); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, hr[ad]);
            g.uniform2f(U.r, c.width, c.height); g.uniform2f(U.o, 0.5 / kw, 0.5 / kh); g.uniform1f(U.f, f); g.uniform1f(U.s, o.s[j]); g.uniform1f(U.S, 0); g.uniform1f(U.e, 0.08); g.uniform1f(U.c, yon === 'l' ? (q + 0.5) / (o.c ? o.n : 1) - f : 0);
            kutu('x', j, 0); kutu('y', j, 1); if (o.c) kutu('z', j, 2); else g.uniform4f(U.z, 0, 0, 0, 0); if (o.c > 1) { g.uniform1f(U.S, o.s[j + 1]); kutu('X', j + 1, 0); kutu('Y', j + 1, 1); }
            g.drawArrays(g.TRIANGLES, 0, 3); return c;
          } catch (e) { kapali = true; return null; }
        }
      };
    })();

    var tam = function (o) { return yon === 'l' && o > 0.93 && o < 1 ? 1 : o; };                    // ekranla kare neredeyse aynı boydaysa küçültme yerine kenardan birkaç piksel taşar: görüntü pikseli pikseline, keskin kalır
    var kucuk = function (im) { return im.yarim || (miniVar && im.width === S.mini[0]); };          // yarım boy videonun ya da küçük kopyanın karesi
    var kapla = function (im, alfa, z) {
      var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height; if (kucuk(im)) { ih *= 1920 / iw; iw = 1920; }      // küçük kopya tam kareyle aynı yere oturur
      var o = tam(Math.max(W / iw * Math.max(z, 1), H / ih * z)), gw = iw * o, gh = ih * o, py = yon === 'p' ? 0 : 0.3;
      yer = { x: Math.round((W - gw) / 2), y: py ? Math.round((H - gh) * py) + ky : ky, w: gw, h: gh };
      cx.globalAlpha = alfa; cx.drawImage(im, yer.x, yer.y, gw, gh);
    };
    /* geçiş: iki sahne de kendi hareketini sürdürür, gelen sahne gidenin üstünde yavaşça belirir. Gelenin ilk kareleri filmin sonundaki numaralardadır (S.n, S.n + 1, ...) */
    var gecis = function (t) { return G.filter(function (g) { return t > g.once && t < g.b; })[0]; };
    var ikisi = function (A, B, f, g, z) { kapla(A, g * (1 - f) / (1 - g * f), z); kapla(B, g * f, z); };      // iki görüntünün f oranında karışımı, g görünürlükle
    var arasi = function (i, f, A, B, g, z, no) {                 // iki karenin arasındaki an. Küçük kopyada harita daha inmediyse ve görüntü çok kayıyorsa karıştırmak yerine yakın kare
      if (!A || !B || f < 0.004) return kapla(A && (f < 0.5 || !B) ? A : B || A, g, z); var m = ara.ciz(i, f, A, B, no), o = olcek[no === undefined ? i : no]; if (m) return kapla(m, g, z);
      if ((vVar || kucuk(A)) && o && o.s[0] > 0.006) kapla(f > 0.5 ? B : A, g, z); else ikisi(A, B, f, g, z);
    };
    var enYakin = function (al, s, a, b, fark) { for (var e = 99, c = null, i = a, v; i <= b; i++) if (Math.abs(i - s) < e && (v = al(i + fark))) { e = Math.abs(i - s); c = v; } return c; };      // aynı sahnenin eldeki en yakın karesi
    var sahne = function (k, al, g, z) {                          // k anını al'ın verdiği karelerle (tam boy ya da küçük kopya) çizer
      var s = yeri(k, Z, S.n), i = Math.floor(s), f = s - i, gc = gecis(k), A = al(i), B = Z[i] < sonuncu && !(gc && i === gc.i) ? al(i + 1) : null, a = A || (f > 0.5 ? B : null), w_ = gc ? yum(gc.once, gc.b, k) : 0, g1 = g * (1 - w_) / (1 - g * w_);
      if (!a) { var u = 0, o = S.n - 1; G.forEach(function (g) { if (i > g.i) u = Math.max(u, g.i + 1); else o = Math.min(o, g.i); }); a = enYakin(al, s, u, o, 0); if (!a) return false; kapla(a, g1, z); }
      else arasi(i, f, A || a, A ? B : null, g1, z);
      if (gc) { var e = yeri(k, gc.z), q = Math.floor(e), C = al(q < gc.n ? gc.no + q : gc.i + 1), D = al(q + 1 < gc.n ? gc.no + q + 1 : gc.i + 1); if (!C && !D) C = enYakin(al, e, 0, gc.n - 1, gc.no); if (C || D) arasi(i, e - q, C, D, g * w_, z, gc.no + q); }
      return true;
    };
    var ciz = function (k, dt) {                                  // k: film zamanı. Hareket ederken iki kare arasını üretir, durunca tek ve net karede kalır
      var z = yon === 'p' && k <= uc ? 1.014 - 0.114 * yum(S.s + 8, uc, k) : 1, bas = k < 1 && afis.afis, son = k > uc - 1 && k <= uc && afis.son, g = iki ? pay(k, k === 0 && bas ? 1 : dt) : Object.keys(bmp).some(acik) ? 1 : -1, var_ = false;
      if (!bas && !son && (g < 0 || (!acildi && g < 1 && Math.abs(k - acilis) < 1))) return false;      // hiç görüntü yoksa son çizilen kalır; alt sayfada, kaydırılana kadar, alttaki net afiş durur
      cx.imageSmoothingQuality = 'high'; ky = kayma(k); if (z < 1 || ky) { cx.globalAlpha = 1; cx.fillStyle = '#03070c'; cx.fillRect(0, 0, W, H); }
      if (g >= 0 && g < 1) var_ = sahne(k, alt, 1, z); if (g > 0) var_ = sahne(k, acik, var_ ? g : 1, z) || var_;
      if (bas) kapla(afis.afis, var_ ? 1 - k : 1, z);                                             // duran ilk ve son kare daha keskin
      if (son) kapla(afis.son, var_ ? sinir(k - (uc - 1), 0, 1) : 1, z);
      if (!acildi) { acildi = true; cv.style.visibility = 'visible'; }                               // ilk çizime kadar alttaki afiş görünür
      return true;
    };
    /* açılışta tambur döner: yalnız cam bölgesinin 32 karelik döngüsü */
    var don = { y: '', im: null }, donYukle = function () {
      var y = yon; if (!S.d || don.y === y || ilk > 0) return; don = { y: y, im: null }; var im = new Image(); im.onload = function () { if (don.y === y) { don.im = im; cizilen = -9; } }; im.src = yol(tekil('don'), S.u && avif ? '.avif' : '');
    };
    var alti = d.createElement('canvas'), ax = alti.getContext('2d');                                // tamburun altındaki temiz görüntü; beklerken yalnız cam bölgesi yeniden çizilir
    var donuyor = function (k) { return k < 1 && !!don.im && don.y === yon && !!afis.afis; };
    var dondur = function (k, t, taze) {
      if (!donuyor(k)) return; var D = S.d, im = afis.afis, o = tam(Math.max(W / im.naturalWidth, H / im.naturalHeight)) * (yon === 'p' ? 1.014 : 1), gw = im.naturalWidth * o, gh = im.naturalHeight * o, py = yon === 'p' ? 0 : 0.3;
      var i = Math.floor(t / 1000 * 24) % 32, sw = don.im.naturalWidth / 8, sh = don.im.naturalHeight / 4;
      var x = Math.round((W - gw) / 2) + D[0] * gw, y = Math.round((H - gh) * py) + ky + D[1] * gh, bx = Math.floor(x) - 1, by = Math.floor(y) - 1;
      if (taze) { alti.width = Math.ceil(D[2] * gw) + 3; alti.height = Math.ceil(D[3] * gh) + 3; ax.drawImage(cv, -bx, -by); } else { cx.globalAlpha = 1; cx.drawImage(alti, bx, by); }
      cx.globalAlpha = 1 - k; cx.drawImage(don.im, i % 8 * sw, Math.floor(i / 8) * sh, sw, sh, x, y, D[2] * gw, D[3] * gh);
    };

    /* noktaların arası kırıksız bir eğridir: film noktalarda birden hızlanıp yavaşlamaz ve hiç geri gitmez (Fritsch-Carlson) */
    var egim = function (N) {
      var n = N.length, h = [], m = [], e = [], i; for (i = 0; i < n - 1; i++) { h[i] = N[i + 1][0] - N[i][0]; m[i] = (N[i + 1][1] - N[i][1]) / h[i]; }
      e[0] = m[0]; e[n - 1] = m[n - 2]; for (i = 1; i < n - 1; i++) e[i] = m[i - 1] * m[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / m[i - 1] + (h[i] + 2 * h[i - 1]) / m[i]); return e;
    };
    var yoldan = function (p, N) {
      var e = N.e || (N.e = egim(N)); for (var i = 1; i < N.length; i++) if (p <= N[i][0]) { var a = N[i - 1], b = N[i], h = b[0] - a[0], s = (p - a[0]) / h, q = 1 - s; return (1 + 2 * s) * q * q * a[1] + s * q * q * h * e[i - 1] + s * s * (3 - 2 * s) * b[1] - s * s * q * h * e[i]; } return N[N.length - 1][1];
    };
    var hedef = function (b, p) {
      if (b[yon]) return b[yon][0] + (b[yon][1] - b[yon][0]) * p;
      return b.ad === 'film' ? sinir(yoldan(p, YOL[yon]), 0, uc) : SU[yon][0] + (SU[yon][1] - SU[yon][0]) * p;
    };
    var sahnele = function (b, p) {                               // yazılar kaydırdıkça sırayla gelir ve gider
      if (Math.abs(p - b.sonP) < 0.0002) return; b.sonP = p;
      b.sah.forEach(function (s) {
        var q = s[yon], g = !q ? 0 : q[0] ? yum(q[0], q[0] + 0.03, p) : 1, c = !q || q[1] > 1 ? 1 : 1 - yum(q[1] - 0.033, q[1], p), o = g * c; if (o === s.son) return; s.son = o;
        s.el.style.opacity = o.toFixed(3); s.el.style.visibility = o > 0.01 ? 'visible' : 'hidden';
        s.el.style.transform = 'translate3d(0,' + ((1 - c) * -36 + (1 - g) * 26).toFixed(1) + 'px,0)';
      });
      b.ray.style.transform = 'scaleX(' + p.toFixed(4) + ')'; if (b.kaydir) b.kaydir.style.opacity = p > 0.06 ? 0 : 1;
      var on = null; b.adlar.forEach(function (s) { if (s[yon] && p >= s[yon][0]) on = s; }); b.adlar.forEach(function (s) { s.el.classList.toggle('on', s === on); });
    };
    var etiketle = function (b, k) {                              // ürün adları hortumların yanında durur, kamerayla birlikte kayar (data-k: göründüğü kareler)
      var r = W / cv.clientWidth, cw = cv.clientWidth; if (yon !== 'l' || !yer) return;
      b.etk.forEach(function (e) {
        var P = S.e[e.ad], q = e.k = e.k || ikili(e.el, 'k'), o = yum(q[0], q[0] + 2.5, k) * (1 - yum(q[1] - 2.5, q[1], k));
        if (o > 0) {
          var j = sinir(k - S.e0, 0, P.length - 1), i = Math.min(Math.floor(j), P.length - 2), f = j - i, x = (yer.x + (P[i][0] + (P[i + 1][0] - P[i][0]) * f) / 1000 * yer.w) / r, y = (yer.y + (P[i][1] + (P[i + 1][1] - P[i][1]) * f) / 1000 * yer.h) / r;
          o *= yum(0, 0.03, x / cw) * (1 - yum(0.86, 0.9, x / cw)); if (o > 0) e.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
        }
        if (o !== e.son) { e.son = o; e.el.style.opacity = o.toFixed(3); e.el.style.visibility = o > 0.01 ? 'visible' : 'hidden'; }
      });
    };

    /* canlı buhar: ince bir sis katmanı, imleç aralar. Yalnız dikey filmde: bilgisayarda görüntüyü puslandırıyordu; sayfa dururken durmadan yenilendiği için de ilk kaydırmada Chrome görüntüyü 0,3 saniye bekletiyordu (Iris Xe'de ölçüldü, boş bir sayfada da aynısı oluyor) */
    var buhar = $('#buhar'), gl = null, U = {}, sis = 0;
    var sisKur = function () {                                    // derleme arka planda biter, sayfa beklemez
    var g; try { g = buhar.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' }); } catch (e) { g = null; }
    if (g) {
      var golge = function (t, s) { var o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; }, pr = g.createProgram(), px = g.getExtension('KHR_parallel_shader_compile');
      g.attachShader(pr, golge(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
      g.attachShader(pr, golge(g.FRAGMENT_SHADER, 'precision mediump float;uniform vec2 r,m;uniform float t,y;' +
        'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
        'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}' +
        'float b(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}' +
        'void main(){vec2 u=gl_FragCoord.xy/r;float k=r.x/r.y;vec2 p=vec2(u.x*k,u.y),d=p-vec2(m.x*k,m.y);float e=exp(-dot(d,d)*10.);p+=d*e*.9;' +
        'vec2 q=vec2(b(p*1.5+vec2(t*.05,-t*.03)),b(p*1.5+vec2(5.2-t*.03,1.3)));float f=b(p*vec2(1.7,2.5)+q*1.6+vec2(t*.07,-t*.05));' +
        'float g=smoothstep(.72,0.,u.y)*.95+.10;gl_FragColor=vec4(vec3(.60,.79,.90)*smoothstep(.31,.84,f)*g*y*(1.-e*.55),1.);}'));
      g.linkProgram(pr); (function bak() {
      if (px && !g.getProgramParameter(pr, px.COMPLETION_STATUS_KHR)) return setTimeout(bak, 40); gl = g; gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
      ['r', 'm', 't', 'y'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); }); buhar.style.opacity = 1; buhar.style.visibility = 'hidden'; sis = sonSis = 0;
      if (!yazilimMi(gl)) setTimeout(ara.hazirla, 120);
      })();
    }
    }, sisVakti = 0, sisBekle = function () { setTimeout(function () { sisVakti = 1; }, 1200); if (yon === 'l') setTimeout(ara.hazirla, 250); };      // yatay filmde buhar yok; çizici ilk kaydırmadan önce hazır olsun diye hemen kurulur
    if (film || bolumler.some(function (b) { return b.sis; })) { if (d.readyState === 'complete') sisBekle(); else w.addEventListener('load', sisBekle, { once: true }); }
    var sisle = function (t) {
      if (!gl) return; var a = Math.max(2, Math.round(w.innerWidth / 4)), b = Math.max(2, Math.round(Math.min(w.innerHeight, 1800) / 4)); if (buhar.width !== a || buhar.height !== b) { buhar.width = a; buhar.height = b; gl.viewport(0, 0, a, b); }
      gl.uniform2f(U.r, a, b); gl.uniform2f(U.m, 0.5 + fare.x * 0.5, 0.5 - fare.y * 0.5); gl.uniform1f(U.t, t / 1000 % 4000); gl.uniform1f(U.y, sis); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    /* takip: film kaydırmanın kendisini değil, ona yaylı bağlı bir noktayı izler (YAY saniye; telefonda parmağa yakın kalsın diye yarısı). Fare tekerleğinin basamakları böylece düz bir akışa döner; yazılar ve ilerleme çizgisi de aynı noktayı izler, hep birlikte kayar.
       Kaydırma durunca hedef, gidilen yöndeki ilk net kareye taşınır (sahne geçişindeyse geçişin sonuna). Kaydırma aynı yönde sürerse film geri gitmez, hedef onu geçene kadar bekler */
    var YAY = { l: 0.32, p: 0.16 }, acilis = -9, son = 0, sonSis = 0, vh = 0, sonTaban = null, sonOtur = null, sonP = 0, durma = 0, gidis = 1, pY = 0, pV = 0;
    var oturt = function (b, p, yn) {                              // -> durulacak yerin kaydırma payı ve film zamanı
      var ters = hedef(b, 1) < hedef(b, 0), ileri = yn > 0 !== ters, t = hedef(b, p), s = yeri(t, Z, S.n), k = Z[sinir(ileri ? Math.ceil(s - 0.25) : Math.floor(s + 0.25), 0, S.n - 1)], a = 0, c = 1, m, i;
      G.forEach(function (g) { if (k > g.once && k < g.b) k = ileri ? g.b : g.once; }); k = sinir(k, Math.min(hedef(b, 0), hedef(b, 1)), Math.max(hedef(b, 0), hedef(b, 1))); if (Math.abs(k - t) < 0.002) return { p: p, k: k, yn: yn };
      for (i = 0; i < 26; i++) { m = (a + c) / 2; if (hedef(b, m) < k !== ters) a = m; else c = m; } return { p: m, k: k, yn: yn };
    };
    var tik = function (t) {
      requestAnimationFrame(tik); if (d.hidden) return; var dt = Math.min(0.25, (t - son) / 1000); son = t; vh = w.innerHeight; yen += (dt - yen) * 0.1;
      var en = 0, sec = null, p = 0;
      bolumler.forEach(function (b) { var r = b.el.getBoundingClientRect(), g = Math.min(r.bottom, vh) - Math.max(r.top, 0); if (g > en) { en = g; sec = b; p = b.yapisik ? -r.top / Math.max(1, r.height - vh) : b.el === acl ? -r.top / r.height : (vh - r.top) / (vh + r.height); } });
      if (!sec) { etkin = null; return; }
      p = sinir(p, 0, 1); var atla = sec !== etkin || Math.abs(p - sonP) > 0.15, eski = simdi;                                       // menüden atlayınca ya da çubuk sürüklenince film de atlar
      if (sec !== etkin) { etkin = sec; karart.style.opacity = 1 - sec.isik; } if (Math.abs(p - sonP) > 1e-5) { gidis = p > sonP ? 1 : -1; sonP = p; durma = t; if (otur && (otur.yn !== gidis || (p - otur.p) * gidis >= 0)) otur = null; } else if (!otur && (atla || t - durma > 140)) otur = oturt(sec, p, gidis);
      var hp = otur ? otur.p : p, c = pY - hp, w0 = otur && yon === 'l' ? 9 : 2 / YAY[yon], v0 = pV + w0 * c, e = Math.exp(-w0 * dt);
      if (atla) { otur = oturt(sec, p, gidis); pY = otur.p; pV = 0; } else { pY = hp + (c + v0 * dt) * e; pV = (pV - w0 * v0 * dt) * e; if (Math.abs(pY - hp) > 0.12) { c = pY; pY = hp + (pY > hp ? 0.12 : -0.12); } if (otur && Math.abs(hedef(sec, pY) - otur.k) < 0.01 && Math.abs(pV) < 4e-4) { pY = hp; pV = 0; } }
      simdi = otur && pY === otur.p ? otur.k : hedef(sec, pY); if (sec.yapisik) sahnele(sec, pY);
      if (acilis < 0) acilis = simdi; yonu = hedef(sec, 1) < hedef(sec, 0) ? -1 : 1;
      if (!atla) { hizI += (Math.abs(yeri(simdi, Z, S.n) - yeri(eski, Z, S.n)) / Math.max(dt, 0.004) - hizI) * 0.4; hizZ += (Math.abs(simdi - eski) / Math.max(dt, 0.004) - hizZ) * 0.4; } else hizZ = 0;
      if (iki && otur && otur !== sonOtur && (!vVar || t - durma > 300)) { sonOtur = otur; durak(); sonraki(); }                       // duracağı yer belli oldu: o kare hemen istenir
      if (ince.matches) { fare.x += (fare.hx - fare.x) * (1 - Math.exp(-dt * 5)); fare.y += (fare.hy - fare.y) * (1 - Math.exp(-dt * 5)); }
      var taban = simdi, imza = taban + (donuyor(simdi) ? 100 + Math.floor(t / 1000 * 24) % 32 : 0);
      if (Math.abs(imza - cizilen) > 0.002 || (iki && gn !== +net && !(simdi === 0 && afis.afis))) {
        if (simdi === 0 && taban === sonTaban && cizilen > -9 && donuyor(simdi)) { dondur(simdi, t, false); cizilen = imza; }
        else { pencere(simdi, simdi >= eski ? 1 : -1); miniPencere(simdi, sonYn); vPencere(simdi, sonYn); if (ciz(simdi, dt)) { cizilen = imza; sonTaban = taban; dondur(simdi, t, true); if (sec.etk.length) etiketle(sec, simdi); } }
      }
      if (sisVakti === 1 && yon === 'p') { sisVakti = 2; sisKur(); }
      var hs = yon === 'l' ? 0 : sec.ad === 'film' ? (1 - yum(BUHAR[0], BUHAR[1], simdi)) * 0.62 + yum(uc - 15, uc, simdi) * 0.42 : sec.sis;
      sis += (hs - sis) * (1 - Math.exp(-dt * 6)); if (t - sonSis > 32 && (sis > 0.005 || hs)) { if (!sonSis) buhar.style.visibility = 'visible'; sonSis = t; sisle(t); } else if (sis <= 0.005 && !hs && sonSis) { sis = 0; sisle(t); sonSis = 0; buhar.style.visibility = 'hidden'; }   // buhar yokken katmanı da kapanır: ekran kartı boşuna harmanlamaz
    };
    /* filmde fare tekerleği: Chrome'un kendi yumuşak kaydırması, film oynarken her kaydırmanın başında ya da sonunda görüntüyü 0,3 saniye bekletiyor (Iris Xe'de, boş bir sayfada da ölçüldü); anlık adımlarda bekleme yok.
       Film ekrandayken sayfanın kendisi kıpırdamaz, görüntü de yazılar da yayı izler. Bu yüzden tekerleğin yolu toplanıp en sık 48 ms'de bir, anlık adımla verilir; yumuşaklığı film sağlar. Filmin başından ve sonundan ötesi tarayıcınındır */
    if (film && /Chrome\//.test(navigator.userAgent)) (function () {
      var birik = 0, son = -99, zm = 0, adim = function () {
        zm = 0; var enc = film.offsetHeight * 0.1, b = sinir(birik, -enc, enc); birik -= b; if (!b) return; son = performance.now(); w.scrollBy({ top: b, behavior: 'instant' }); if (Math.abs(birik) > 0.5) zm = setTimeout(adim, 48); else birik = 0;
      };
      film.addEventListener('wheel', function (e) {
        if (!e.cancelable || e.deltaMode || !e.deltaY || e.ctrlKey || e.shiftKey || e.altKey || e.metaKey || yon !== 'l' || !ince.matches || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        var r = film.getBoundingClientRect(), y = birik + e.deltaY - r.top; if (r.top > 0.5 || y < 0 || y > r.height - w.innerHeight) { if (zm) { clearTimeout(zm); adim(); clearTimeout(zm); zm = birik = 0; } return; }      // filmin dışına çıkan hareketi tarayıcı yapar
        e.preventDefault(); birik += e.deltaY; if (!zm) zm = setTimeout(adim, Math.max(0, 48 - performance.now() + son));
      }, { passive: false });
    })();

    cv.addEventListener('contextrestored', function () { cizilen = -9; });
    kur(); var rz = 0; w.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(kur, 120); });
    w.addEventListener('pointermove', function (e) { fare.hx = e.clientX / w.innerWidth * 2 - 1; fare.hy = e.clientY / w.innerHeight * 2 - 1; }, { passive: true });
    requestAnimationFrame(tik);
    html.setAttribute('data-film-hazir', '');
    w.__film = { kareler: function (a, b) { var c = 0; for (var i = a || 0; i <= (b || uc); i++) if (kare[i]) c++; return c; }, uc: function () { return uc; }, n: function () { return S.n; }, simdi: function () { return simdi; }, bekler: function () { return sira.length + surer; }, net: function () { return gn; }, kaynak: function () { var o = vb[Math.round(yeri(simdi, Z, S.n))]; return gn === 1 ? 'net' : !vVar ? 'kucuk' : o && o.yarim ? 'yarim' : 'video'; }, video: function () { return { var_: vVar, parca: Object.keys(vParca[0]).length, yarim: Object.keys(vParca[1]).length, bant: Math.round(bant), hiz: Math.round(hizI), coz: coz.map(function (C) { return C && [C.p, C.j, C.n]; }), acik: Object.keys(vb).length, ms: vMs.map(Math.round), hata: vHata }; } };
  })();

  /* üst menü zemini ve telefondaki alt düğmeler */
  var iletisim = $('#iletisim') || $('.kpn'), konum = function () {
    var fb = (film || acl) ? (film || acl).getBoundingClientRect().bottom : 240 - w.scrollY; ust.classList.toggle('dolu-m', film && filmli ? fb < w.innerHeight * 0.62 : w.scrollY > 40);      // filmin son düğmeleri menünün altından geçerken arkası kapalı olsun
    var r = iletisim && iletisim.getBoundingClientRect(); altB.classList.toggle('ac', fb < w.innerHeight * 0.4 && !(r && r.top < w.innerHeight * 0.7 && r.bottom > w.innerHeight * 0.3));
  };
  w.addEventListener('scroll', konum, { passive: true }); w.addEventListener('resize', konum); konum();

  /* menüler */
  var ab = $('.acilir-b'), ap = $('.acilir-p'), ac = function (v) { ab.setAttribute('aria-expanded', v); ap.hidden = !v; };
  $('.acilir').addEventListener('focusout', function (e) { if (e.relatedTarget && !this.contains(e.relatedTarget)) ac(false); });      // klavyeyle çıkınca kapanır
  ab.addEventListener('click', function (e) { ac(ap.hidden || (ince.matches && e.pointerType === 'mouse')); });
  if (ince.matches) { var at = 0, ak = $('.acilir'); ak.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(at); ac(true); }); ak.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'mouse') return; at = setTimeout(function () { ac(false); }, 160); }); }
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
      if (!az.matches && t - elle > 2600 && (!sonN || t - sonN.t > 90)) { var q = t / 1000 * 0.62; ekle(0.5 + 0.34 * Math.sin(q * 1.31), 0.52 + 0.24 * Math.sin(q * 2.17 + 0.6), t); }
      iz = iz.filter(function (i) { return t - i.t < KAL + SON; }); mc.clearRect(0, 0, 480, 360); var b = 150;
      iz.forEach(function (i) { mc.globalAlpha = 1 - yum(KAL, KAL + SON, t - i.t); mc.drawImage(fr, i.x * 480 - b / 2, i.y * 360 - b / 2, b, b); });
      c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, tv.width, tv.height); c.drawImage(ms, 0, 0, tv.width, tv.height); c.globalCompositeOperation = 'source-in'; c.drawImage(temiz, 0, 0, tv.width, tv.height);
    };
    var yer = function (e) { var r = kap.getBoundingClientRect(); elle = performance.now(); ekle((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, elle); };
    kap.addEventListener('pointermove', yer); kap.addEventListener('pointerdown', function (e) { sonN = null; yer(e); }); kap.addEventListener('pointerleave', function () { sonN = null; });
    if (!('IntersectionObserver' in w)) return;
    new IntersectionObserver(function (es) {
      gor = es[0].isIntersecting; if (!gor) return;
      if (!temiz) { var im = new Image(), k = kap.clientWidth * Math.min(w.devicePixelRatio || 1, 2) > 1000 ? '' : '-960'; im.onload = function () { tv.width = im.naturalWidth; tv.height = im.naturalHeight; temiz = im; }; im.src = yol('y/havlu-temiz' + k); }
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
    var ok = $$('.oklar button'), uclar = function () { if (s.closest('.su-var')) return; ok.forEach(function (o) { o.disabled = o.getAttribute('data-y') < 0 ? s.scrollLeft < 4 : s.scrollLeft > s.scrollWidth - s.clientWidth - 4; }); }; if (!ok.length) return;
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

  /* su: otel, referanslar ve tesis bölümlerinin denizi (js/deniz.js), geniş ekranda ve bölüme yaklaşınca iner */
  (function () {
    var b = $$('[data-su]'), ek = (($('script[src*="sinema.js"]') || {}).src || '').replace(/^[^?]*/, ''); if (!b.length || !('IntersectionObserver' in w) || w.innerWidth < 1001) return;
    var g = new IntersectionObserver(function (e) { if (!e.some(function (x) { return x.isIntersecting; })) return; g.disconnect(); var s = d.createElement('script'); s.src = kok + 'js/deniz.js' + ek; d.body.appendChild(s); }, { rootMargin: '1400px 0px' });
    b.forEach(function (x) { g.observe(x); });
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
        card.innerHTML = '<p>Sitemizin nasıl kullanıldığını anlamak için, izin verirseniz Google Analytics çerezlerini kullanıyoruz. Reddederseniz site aynı şekilde çalışır. <a href="' + kok + 'kvkk.html#cerez">Ayrıntılar</a></p>' +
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
