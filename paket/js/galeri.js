/* Galeri: fotoğrafa basınca büyük hali açılır; oklarla ve klavyeyle gezilir, Esc ile kapanır.
   Tarayıcı diyalog desteklemiyorsa bağlantı fotoğrafın kendisini açar. */
(function () {
  'use strict';
  var root = document.getElementById('ust');
  var lb = root && root.querySelector('.lb');
  if (!lb || typeof lb.showModal !== 'function') return;
  var items = Array.prototype.slice.call(root.querySelectorAll('.gal-b'));
  var img = lb.querySelector('img'), cap = lb.querySelector('figcaption'), cur = 0;

  var show = function (i) {
    cur = (i + items.length) % items.length;
    var a = items[cur], small = a.querySelector('img');
    /* Ekrana uygun boyuttaki dosya seçilir (telefonda küçük, geniş ekranda özgün fotoğraf) */
    img.removeAttribute('srcset');
    if (small && small.srcset) { img.sizes = '92vw'; img.srcset = small.srcset; }
    img.src = a.getAttribute('href');
    img.alt = small ? small.alt : '';
    img.width = small ? small.width : 0;
    cap.textContent = a.getAttribute('data-cap') || '';
  };
  var close = function () { if (lb.open) lb.close(); };

  items.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      show(i);
      lb.showModal();
      document.documentElement.classList.add('lb-open');
    });
  });
  lb.addEventListener('close', function () {
    document.documentElement.classList.remove('lb-open');
    if (items[cur]) items[cur].focus();
  });
  lb.querySelector('.lb-x').addEventListener('click', close);
  lb.querySelector('.lb-p').addEventListener('click', function () { show(cur - 1); });
  lb.querySelector('.lb-n').addEventListener('click', function () { show(cur + 1); });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1); }
  });
  /* Fotoğrafın dışındaki koyu alana basınca kapanır */
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-f')) close(); });
})();
