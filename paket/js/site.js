/* Aspak Bodrum: menü, teklif formu, kapak makinesi ve sade belirme hareketleri (IntersectionObserver ve CSS). */
(function () {
  'use strict';
  var root = document.getElementById('ust');
  if (!root) return;
  var $ = function (sel, el) { return (el || root).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || root).querySelectorAll(sel)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Menü çubuğu kaydırınca hafif gölge alır; telefonda alttaki hızlı işlem çubuğu kapaktan sonra görünür */
  var top = $('.top'), dock = $('#dock'), dockHide = false, bar = $('.prog span'), barRaf = 0;
  /* Sayfa ilerleme çizgisi: aşağı indikçe soldan sağa dolar */
  var drawBar = function () {
    barRaf = 0;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0).toFixed(4) + ')';
  };
  var onScroll = function () {
    var y = window.scrollY;
    if (bar && !barRaf) barRaf = window.requestAnimationFrame(drawBar);
    if (top) top.classList.toggle('solid', y > 40);
    if (dock) dock.classList.toggle('on', y > window.innerHeight * 0.7 && !dockHide);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  if (dock && 'IntersectionObserver' in window) {
    var seen = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { seen[en.target.id || 'ftr'] = en.isIntersecting; });
      dockHide = Object.keys(seen).some(function (k) { return seen[k]; });
      onScroll();
    }, { rootMargin: '0px 0px -25% 0px' });
    [$('#iletisim'), $('.ftr')].forEach(function (el) { if (el) io.observe(el); });
  }
  onScroll();

  /* Telefon menüsü: bağlantıya basınca ve Esc ile kapanır, açıkken sayfa kaymaz */
  var mnav = $('.mnav');
  if (mnav) {
    mnav.addEventListener('click', function (e) { if (e.target.closest('a')) mnav.removeAttribute('open'); });
    mnav.addEventListener('toggle', function () { document.documentElement.classList.toggle('mnav-open', mnav.open); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mnav.open) mnav.removeAttribute('open'); });
    /* Klavyeyle menünün dışına çıkılırsa menü kapanır, odak görünmeyen bir yerde kalmaz */
    mnav.addEventListener('focusout', function (e) { if (mnav.open && e.relatedTarget && !mnav.contains(e.relatedTarget)) mnav.removeAttribute('open'); });
  }

  /* Üst menüdeki Hizmetler paneli: fareyle üzerine gelince ya da tıklayınca açılır;
     dışarı tıklayınca, fare uzaklaşınca, Esc ile ya da odak çıkınca kapanır */
  var pd = $('.pnav-d');
  if (pd) {
    var pb = $('.pnav-b', pd), pT = 0;
    var fare = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)');
    var pAc = function (ac) { clearTimeout(pT); pd.classList.toggle('on', ac); pb.setAttribute('aria-expanded', ac ? 'true' : 'false'); };
    pd.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && fare && fare.matches) pAc(true); });
    pd.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && pd.classList.contains('on')) { clearTimeout(pT); pT = setTimeout(function () { if (!pd.contains(document.activeElement) || document.activeElement === pb) pAc(false); }, 180); } });
    /* Fareyle üzerine gelince zaten açılır; tıklama onu kapatmasın. Klavye ve dokunmada aç/kapa yapar. */
    pb.addEventListener('click', function (e) { if (e.detail > 0 && fare && fare.matches) pAc(true); else pAc(!pd.classList.contains('on')); });
    document.addEventListener('click', function (e) { if (pd.classList.contains('on') && !pd.contains(e.target)) pAc(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pd.classList.contains('on')) { pAc(false); pb.focus(); } });
    pd.addEventListener('focusout', function (e) { if (e.relatedTarget && !pd.contains(e.relatedTarget)) pAc(false); });
  }

  /* Kurumsal teklif formu: talep teklif.php ile info@ adresine e-posta olarak gider.
     Gönderilemezse aynı bilgiler WhatsApp'ta hazır mesaj olarak iletilebilir. */
  var form = $('.form');
  if (form) {
    var son = $('.form-son', form), sonH = $('.form-son-h', form), sonT = $('.form-son-t', form), sonWa = $('.form-son-wa', form);
    var gonder = $('button[type="submit"]', form), gonderYazi = gonder ? gonder.textContent : '';
    var mesaj = function () {
      var lines = ['Merhaba, kurumsal teklif ve ön değerlendirme talebim var.'];
      $$('input, select', form).forEach(function (el) {
        if (!el.name || el.type === 'checkbox' || el.name === 'web') return;
        var val = el.tagName === 'SELECT' ? (el.selectedIndex > 0 ? el.options[el.selectedIndex].text : '') : el.value.trim();
        if (!val) return;
        var lab = form.querySelector('label[for="' + el.id + '"]');
        lines.push((lab ? lab.childNodes[0].textContent.trim() : el.name) + ': ' + val);
      });
      return 'https://wa.me/905306429403?text=' + encodeURIComponent(lines.join('\n'));
    };
    var goster = function (ok) {
      sonWa.href = mesaj();
      if (ok) {
        sonH.textContent = 'Talebiniz alındı.';
        sonT.textContent = 'Ekibimiz en kısa sürede sizi arayacak. İsterseniz aynı bilgileri WhatsApp’tan da iletebilirsiniz.';
        form.classList.add('form-tamam');
      } else {
        sonH.textContent = 'Talebiniz şu an e-postayla iletilemedi.';
        sonT.textContent = 'Aşağıdaki düğmeyle bilgilerinizi WhatsApp’tan gönderebilir ya da 0530 642 94 03 numarasından bizi arayabilirsiniz.';
      }
      son.classList.toggle('form-son-hata', !ok);
      son.hidden = false;
      son.focus();
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      /* Yalnızca boşluk yazılmış zorunlu alan boş sayılır */
      var bad = null;
      $$('input[required]', form).forEach(function (el) {
        if (el.type !== 'checkbox' && !el.value.trim()) { el.value = ''; if (!bad) bad = el; }
      });
      if (bad) { bad.reportValidity(); return; }
      if (gonder.disabled) return;
      gonder.disabled = true;
      gonder.textContent = 'Gönderiliyor…';
      son.hidden = true;
      var bitti = false, sure = setTimeout(function () { if (!bitti) { bitti = true; gonder.disabled = false; gonder.textContent = gonderYazi; goster(false); } }, 15000);
      fetch('teklif.php', { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
        .then(function (r) { return r.ok ? r.json() : { ok: false }; })
        .catch(function () { return { ok: false }; })
        .then(function (d) {
          if (bitti) return;
          bitti = true; clearTimeout(sure);
          gonder.disabled = false; gonder.textContent = gonderYazi;
          goster(!!(d && d.ok));
        });
    });
  }

  /* Kapaktaki çamaşır makinesi: kendiliğinden çalışmaz, makineye basınca kapağı açılıp su dökülür */
  var mkEl = $('#makine');
  if (mkEl && window.AspakMakine) {
    try { window.AspakMakine.init(mkEl, { autoplay: false, loop: false }); } catch (err) { /* makine yüklenemezse sayfa yine çalışır */ }
  }

  /* Yerelde (klasörden açınca) "./" bağlantıları klasör listesini açmasın: index.html'e gider */
  if (location.protocol === 'file:') {
    $$('a[href^="./"]', document).forEach(function (a) { a.setAttribute('href', a.getAttribute('href').replace(/^\.\//, 'index.html')); });
  }

  /* Ana sayfada logoya basınca sayfa başına kayar; adres çubuğu temiz kalır */
  if ($('.hero')) {
    $$('.logo, .ftr-logo').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        if (location.hash && window.history && history.replaceState) history.replaceState(null, '', location.pathname + location.search);
        if (a.classList.contains('ftr-logo') && $('.logo')) $('.logo').focus({ preventScroll: true });
      });
    });
  }

  /* Çerez izni: Google Analytics yalnızca "Kabul et" denirse yüklenir. Kimlik boşken bildirim hiç çıkmaz.
     Tercih yalnızca bu tarayıcıda, bir yıl saklanır; alt şeritteki "Çerez tercihleri" ile değiştirilir. */
  var GA_ID = 'G-4G066MGCX5';
  if (GA_ID) {
    var CK = 'aspak-cerez', cBar = null;
    var oku = function () {
      try { var v = JSON.parse(localStorage.getItem(CK) || 'null'); return v && Date.now() - v.t < 365 * 864e5 ? v.c : null; } catch (err) { return null; }
    };
    var gaYukle = function () {
      if (window.gtag) { window.gtag('consent', 'update', { analytics_storage: 'granted' }); return; }
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
      window.gtag('js', new Date());
      window.gtag('config', GA_ID);
      var sc = document.createElement('script');
      sc.async = true;
      sc.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
      document.head.appendChild(sc);
    };
    /* Reddedilirse daha önce bırakılmış Analytics çerezleri de silinir */
    var gaSil = function () {
      if (window.gtag) window.gtag('consent', 'update', { analytics_storage: 'denied' });
      var host = location.hostname.replace(/^www\./, '');
      var gecmis = new Date(0).toUTCString();
      document.cookie.split(';').forEach(function (c) {
        var n = c.split('=')[0].trim();
        if (!/^_ga/.test(n)) return;
        ['', '; domain=' + host, '; domain=.' + host].forEach(function (d) { document.cookie = n + '=; expires=' + gecmis + '; path=/' + d; });
      });
    };
    var karar = function (c) {
      try { localStorage.setItem(CK, JSON.stringify({ c: c, t: Date.now() })); } catch (err) { /* kaydedilemezse bir sonraki ziyarette yine sorulur */ }
      cBar.hidden = true;
      if (c === 'evet') gaYukle(); else gaSil();
    };
    var cAc = function (odak) {
      if (!cBar) {
        cBar = document.createElement('div');
        cBar.className = 'cerez';
        cBar.setAttribute('role', 'region');
        cBar.setAttribute('aria-label', 'Çerez tercihi');
        cBar.innerHTML = '<p>Sitemizin nasıl kullanıldığını anlamak için, izin verirseniz Google Analytics çerezlerini kullanıyoruz. Reddederseniz site aynı şekilde çalışır. <a href="kvkk.html#cerez">Ayrıntılar</a></p>' +
          '<div class="cerez-b"><button type="button" class="btn btn-n" data-c="hayir">Reddet</button><button type="button" class="btn btn-n" data-c="evet">Kabul et</button></div>';
        cBar.addEventListener('click', function (e) { var b = e.target.closest('button[data-c]'); if (b) karar(b.getAttribute('data-c')); });
        root.appendChild(cBar);
      }
      cBar.hidden = false;
      if (odak) cBar.querySelector('button').focus();
    };
    var secim = oku();
    if (secim === 'evet') gaYukle(); else if (secim !== 'hayir') cAc(false);
    $$('.cerez-ac').forEach(function (b) { b.hidden = false; b.addEventListener('click', function () { cAc(true); }); });
  }

  /* Bölümler kısa bir kaymayla belirir. Kapak girişi CSS ile yapılır (hareket.css).
     Hareket azaltma açıksa sayfa sabit kalır; ilk ekranda görünenler hiç gizlenmez. */
  if (reduce || !('IntersectionObserver' in window)) return;
  root.classList.add('gs');
  var all = $$('.refs .wrap > *, .head > *, .svc-ph, .svc > li, .flow > li, .plan, .pj-h, .pj > li, .sis, .gal > li, .mach > li, .qual-l > *, .qual-r > *, .nd-ph, .nd-t > *, .tc-t > *, .tc-l > li, .sss-h > *, .faq details, .cta-l > *, .form, .kisi-a, .kisi-t > *, .ftr-g > *');
  var vh = window.innerHeight * 0.94;
  var items = all.filter(function (el) {
    return !all.some(function (o) { return o !== el && o.contains(el); }) && el.getBoundingClientRect().top > vh;
  });
  var bitir = function (el) { el.classList.remove('rv', 'rv-0', 'rv-hemen', 'in'); el.style.transitionDelay = ''; };
  var hemen = function (el) { obs.unobserve(el); el.classList.add('rv-hemen', 'in'); bitir(el); };
  var obs = new IntersectionObserver(function (entries) {
    var k = 0;
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      obs.unobserve(el);
      el.style.transitionDelay = Math.min(k++, 6) * 50 + 'ms';
      el.classList.add('in');
      /* Belirme bitince öğe kendi stillerine döner */
      setTimeout(function () { bitir(el); }, 1000);
    });
    /* Menüden aşağıdaki bir bölüme atlanınca, geride kalanlar beklemeden görünür olur */
    items.forEach(function (el) { if (el.classList.contains('rv') && !el.classList.contains('in') && el.getBoundingClientRect().bottom < 0) hemen(el); });
  }, { rootMargin: '0px 0px -6% 0px' });
  items.forEach(function (el) {
    /* Teklif formu bağlantı hedefidir: kaydırılırsa bağlantının indiği yer şaşar, o yüzden yalnızca belirir */
    el.classList.add('rv');
    if (el.id === 'teklif') el.classList.add('rv-0');
    obs.observe(el);
  });
  /* Klavye odağı henüz belirmemiş bir öğeye gelirse o öğe hemen görünür olur */
  root.addEventListener('focusin', function (e) {
    items.forEach(function (el) { if (el.classList.contains('rv') && el.contains(e.target)) hemen(el); });
  });
})();
