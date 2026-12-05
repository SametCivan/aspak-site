/* Aspak Bodrum: menü, teklif formu ve hareketler (GSAP + ScrollTrigger + Lenis). */
(function () {
  'use strict';
  var root = document.getElementById('ust');
  if (!root) return;
  var $ = function (sel, el) { return (el || root).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || root).querySelectorAll(sel)); };

  /* Menü: kaydırınca lacivert olur */
  var hdr = $('.hdr');
  var onScroll = function () { if (hdr) hdr.classList.toggle('solid', window.scrollY > 60); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Kurumsal teklif formu: bilgileri WhatsApp mesajı olarak hazırlar */
  var form = $('.form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var lines = ['Merhaba, kurumsal teklif ve ön değerlendirme talebim var.'];
    $$('input, select', form).forEach(function (el) {
      if (!el.name || el.type === 'checkbox') return;
      var val = el.tagName === 'SELECT' ? (el.selectedIndex > 0 ? el.options[el.selectedIndex].text : '') : el.value.trim();
      if (!val) return;
      var lab = form.querySelector('label[for="' + el.id + '"]');
      lines.push((lab ? lab.childNodes[0].textContent.trim() : el.name) + ': ' + val);
    });
    window.open('https://wa.me/905306429403?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  });

  /* Hareketler: hareket azaltma açıksa ya da kütüphane yüklenmediyse sayfa sabit kalır */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);
  root.classList.add('gs');

  /* Yumuşak kaydırma */
  if (window.Lenis) {
    var lenis = new window.Lenis({ duration: 1.15, anchors: { offset: -72 }, autoRaf: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* Metni kelimelere böler; her kelime kendi maskesinin içinden yukarı kayar */
  function split(el) {
    var words = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var w = document.createElement('span'); w.className = 'w';
            var i = document.createElement('span'); i.className = 'wi'; i.textContent = part;
            w.appendChild(i); frag.appendChild(w); words.push(i);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(el);
    return words;
  }

  /* Sayfa ilerleme çizgisi */
  var bar = $('.prog span');
  if (bar) gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  /* 1. Kapak: fotoğraf çerçeveden açılır, başlık kelime kelime gelir, kaydırınca derinlik */
  var hero = $('.hero');
  if (hero) {
    var bg = $('.hero-bg', hero), heroIn = $('.hero-in', hero);
    var h1 = split($('.h1', hero));
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .fromTo(bg, { clipPath: 'inset(16% 12% 16% 12%)', scale: 1.3 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1.06, duration: 1.9 })
      .from(h1, { yPercent: 115, duration: 1.2, stagger: 0.07 }, 0.4)
      .from($$('.hero-e, .hero-p, .hero-btns', hero), { y: 26, autoAlpha: 0, duration: 1, stagger: 0.12 }, 0.75);
    gsap.to(bg, { yPercent: 16, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to(heroIn, { y: -100, autoAlpha: 0.1, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* 2. Çamaşırın yolculuğu (sabitlenen bölüm; aşağıdaki tetikleyicilerden önce kurulmalı) */
  var surec = $('#surec');
  var mm = gsap.matchMedia();
  if (surec) {
    mm.add('(min-width: 1024px) and (min-height: 640px)', function () {
      var ol = $('.steps', surec);
      var wrapEl = ol.parentNode;
      var track = document.createElement('div'); track.className = 'jr-track';
      var rail = document.createElement('div'); rail.className = 'jr-rail'; rail.setAttribute('aria-hidden', 'true');
      rail.innerHTML = '<span class="jr-fill"></span><span class="jr-dot"></span>';
      wrapEl.insertBefore(track, ol);
      track.appendChild(rail);
      track.appendChild(ol);
      surec.classList.add('jr');
      var fill = $('.jr-fill', rail), dot = $('.jr-dot', rail);
      var stations = $$('.step:not(.step-cta)', ol);
      var pos = [], dist = 0;
      var measure = function () {
        pos = stations.map(function (li) { return li.offsetLeft + 7; });
        var left = wrapEl.getBoundingClientRect().left + parseFloat(getComputedStyle(wrapEl).paddingLeft);
        dist = Math.max(0, track.scrollWidth - (window.innerWidth - 2 * left));
      };
      measure();
      var state = { p: 0 };
      var draw = function () {
        var head = pos[0] + state.p * (pos[pos.length - 1] - pos[0]);
        fill.style.width = head + 'px';
        dot.style.transform = 'translateX(' + head + 'px)';
        stations.forEach(function (li, i) { li.classList.toggle('on', pos[i] <= head + 1); });
      };
      var tl = gsap.timeline({
        scrollTrigger: {
          trigger: surec, start: 'top top', pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true,
          end: function () { return '+=' + Math.max(dist * 1.3, window.innerHeight); },
          onRefreshInit: measure
        }
      });
      tl.to(track, { x: function () { return -dist; }, ease: 'none' }, 0)
        .to(state, { p: 1, ease: 'none', onUpdate: draw }, 0);
      draw();
      return function () {
        surec.classList.remove('jr');
        stations.forEach(function (li) { li.classList.remove('on'); });
        wrapEl.insertBefore(ol, track);
        track.remove();
      };
    });
    mm.add('(max-width: 1023px), (max-height: 639px)', function () {
      gsap.from($$('.steps > li', surec), { y: 50, autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: 0.1,
        scrollTrigger: { trigger: $('.steps', surec), start: 'top 85%' } });
    });
  }

  /* 3. Başlıklar kelime kelime açılır */
  $$('.h2, .intro-h, .omur-h, .cta-h, .giant-k, .since-h').forEach(function (h) {
    gsap.from(split(h), { yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: 0.05,
      scrollTrigger: { trigger: h, start: 'top 88%' } });
  });

  /* 4. "1987'den bu yana" yazısı kaydırdıkça yana akar */
  var sinceH = $('.since-h');
  if (sinceH) gsap.fromTo(sinceH, { xPercent: 5 }, { xPercent: -5, ease: 'none',
    scrollTrigger: { trigger: $('.since'), start: 'top bottom', end: 'bottom top', scrub: true } });

  /* 5. Metin blokları ve kartlar sırayla belirir */
  var all = $$('.sec-head .eyebrow, .sec-head .sec-p, .intro-b, .rows > li, .rows-foot, .why-items > li, .band-top .eyebrow, .band-p, .omur-head .eyebrow, .omur-p, .pillars > li, .since .eyebrow, .since-b, .hyg-txt, .hyg-fig figcaption, .refs-head p, .logos > li, .part-h, .partners > div, .faq, .cta-l p, .cta-l .pill, .form, .ftr-c')
    .filter(function (el) { return !el.closest('#surec'); });
  var items = all.filter(function (el) { return !all.some(function (o) { return o !== el && o.contains(el); }); });
  gsap.set(items, { y: 40, autoAlpha: 0 });
  ScrollTrigger.batch(items, { start: 'top 90%', once: true, onEnter: function (b) {
    gsap.to(b, { y: 0, autoAlpha: 1, duration: 1, ease: 'power3.out', stagger: 0.08, overwrite: true });
  } });

  /* 6. Makineler sırayla girer */
  var mach = $('.mach');
  if (mach) gsap.from($$('.mach > li', mach), { y: 90, autoAlpha: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12,
    scrollTrigger: { trigger: mach, start: 'top 80%' } });

  /* 7. Fotoğraflar kaydırınca büyür, büyük fotoğraf çerçeveden açılır */
  $$('.zoom img, .bigfig img').forEach(function (img) {
    gsap.fromTo(img, { '--zs': 1.25 }, { '--zs': 1, ease: 'none',
      scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'center center', scrub: true } });
  });
  var big = $('.bigfig');
  if (big) gsap.fromTo(big, { clipPath: 'inset(10% 12% 10% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
    scrollTrigger: { trigger: big, start: 'top bottom', end: 'center center', scrub: true } });

  /* 8. Yıkama makinesi kapağı, kaydırdıkça tambur gibi döner */
  var seal = $('.seal-i');
  if (seal) gsap.to(seal, { rotation: 200, ease: 'none',
    scrollTrigger: { trigger: $('.seal'), start: 'top bottom', end: 'bottom top', scrub: true } });

  /* Fotoğraflar ve yazı tipi yüklenince ölçüleri yenile */
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
