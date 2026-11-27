/* BARTEXBUD - interakcje: menu, hero, reveal, lightbox, mapa */
(function () {
  document.documentElement.classList.add('js');

  /* --- menu mobilne --- */
  var nav = document.querySelector('.nav');
  var burger = document.querySelector('.burger');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); });
    });
  }

  /* --- pasek górny: przezroczysty -> lity --- */
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle('solid', window.scrollY > 40);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* --- hero: przenikanie kadrów --- */
  var slides = document.querySelectorAll('.hero-bg .sl');
  if (slides.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var i = 0;
    setInterval(function () {
      i = (i + 1) % slides.length;
      // nowy kadr wjeżdża NA WIERZCHU poprzedniego, żeby przenikanie nie odsłoniło ciemnego tła.
      // Wartości tylko 1 i 2 - rosnący licznik po kilku zmianach przebijał tekst hero.
      for (var j = 0; j < slides.length; j++) slides[j].style.zIndex = '1';
      slides[i].style.zIndex = '2';
      slides[i].classList.add('on');
      setTimeout(function () {
        for (var k = 0; k < slides.length; k++) {
          if (k !== i) slides[k].classList.remove('on');
        }
      }, 1700);
    }, 6500);
  }

  /* --- hero poza ekranem: wstrzymaj najazd, żeby nie mielić GPU w tle --- */
  var hero = document.querySelector('.hero');
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (w) {
      hero.classList.toggle('poza', !w[0].isIntersecting);
    }, { threshold: 0 }).observe(hero);
  }

  /* --- reveal na scroll (z bezpiecznikiem) --- */
  var rv = document.querySelectorAll('.rv');
  if (rv.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
      rv.forEach(function (el) { io.observe(el); });
    }
    // bezpiecznik: gdyby obserwator nie zadziałał (karta w tle, stara przeglądarka)
    setTimeout(function () { rv.forEach(function (el) { el.classList.add('in'); }); }, 2200);
  }


  /* --- pas ze zdjęciem: tło widoczne tylko w pobliżu ekranu --- */
  var stk = document.querySelectorAll('.stopklatka');
  if (stk.length) {
    if ('IntersectionObserver' in window) {
      var ioS = new IntersectionObserver(function (w) {
        w.forEach(function (e) { e.target.classList.toggle('widac', e.isIntersecting); });
      }, { rootMargin: '120px 0px 120px 0px' });
      stk.forEach(function (el) { ioS.observe(el); });
    } else {
      stk.forEach(function (el) { el.classList.add('widac'); });
    }
  }

  /* --- mapa dojazdu: łączymy się z Google dopiero, gdy ktoś tego chce --- */
  var mapa = document.querySelector('[data-mapa-po-kliknieciu]');
  if (mapa) {
    var mBtn = mapa.querySelector('.mapa-btn');
    var mRam = mapa.querySelector('iframe');
    if (mBtn && mRam) {
      mBtn.addEventListener('click', function () {
        mRam.src = mRam.dataset.src;
        mapa.classList.add('otwarta');
      });
    }
  }

  /* --- lightbox galerii --- */
  var figs = Array.prototype.slice.call(document.querySelectorAll('[data-lb] figure'));
  if (figs.length) {
    var box = document.createElement('div');
    box.className = 'lb';
    box.hidden = true;
    box.innerHTML = '<button class="x" aria-label="Zamknij">✕</button>' +
      '<button class="pv" aria-label="Poprzednie">‹</button>' +
      '<img alt="" decoding="async">' +
      '<button class="nx" aria-label="Następne">›</button>' +
      '<p class="cap"></p>';
    document.body.appendChild(box);
    var bimg = box.querySelector('img'), bcap = box.querySelector('.cap'), cur = 0;

    function show(n) {
      cur = (n + figs.length) % figs.length;
      var f = figs[cur], im = f.querySelector('img');
      bimg.src = im.getAttribute('src');
      bimg.alt = im.getAttribute('alt') || '';
      var cap = f.querySelector('figcaption');
      if (cap) {
        var sm = cap.querySelector('small');
        var tytul = (cap.firstChild ? cap.firstChild.textContent : cap.textContent).trim();
        bcap.textContent = sm ? tytul + ' · ' + sm.textContent.trim() : tytul;
      } else {
        bcap.textContent = im.getAttribute('alt') || '';
      }
      box.hidden = false;
      document.body.style.overflow = 'hidden';
    }
    function hide() { box.hidden = true; document.body.style.overflow = ''; }

    figs.forEach(function (f, n) {
      f.setAttribute('tabindex', '0');
      f.setAttribute('role', 'button');
      f.addEventListener('click', function () { show(n); });
      f.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(n); }
      });
    });
    box.querySelector('.x').addEventListener('click', hide);
    box.querySelector('.pv').addEventListener('click', function (e) { e.stopPropagation(); show(cur - 1); });
    box.querySelector('.nx').addEventListener('click', function (e) { e.stopPropagation(); show(cur + 1); });
    box.addEventListener('click', function (e) { if (e.target === box) hide(); });
    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') hide();
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
  }
})();

// LICZNIK WAŻNOŚCI DEMA (K. 09.08: pełne odliczanie dni/godzin/minut/sekund).
// Element wstrzykuje multipage TYLKO w dema. Nie wita klienta przy wejściu - wjeżdża
// po zejściu z pierwszego ekranu i chowa się po powrocie na górę.
(function () {
  var el = document.querySelector('.demo-wazne');
  if (!el || !el.getAttribute('data-do')) return;
  var koniec = new Date(el.getAttribute('data-do') + 'T23:59:59');
  if (isNaN(koniec)) return;
  var txt = el.querySelector('.dw-txt') || el;
  var dwa = function (n) { return (n < 10 ? '0' : '') + n; };

  var cykl = parseInt(el.getAttribute('data-cykl') || '0', 10);   // dni; 0 = brak wznowienia
  function tyka() {
    var teraz = new Date(), ms = koniec - teraz;
    // po wygaśnięciu licznik rusza od nowa (K. 10.08) - dema i tak zostają, a odliczanie
    // ma dawać klientowi realne poczucie, że sprawa ma termin.
    while (ms <= 0 && cykl > 0) {
      koniec = new Date(koniec.getTime() + cykl * 86400000);
      ms = koniec - teraz;
    }
    if (ms <= 0) { txt.innerHTML = 'Wersja pokazowa wygasła'; el.classList.add('is-koniec'); return false; }
    var s = Math.floor(ms / 1000), d = Math.floor(s / 86400);
    var g = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sek = s % 60;
    var zegar = dwa(g) + ':' + dwa(m) + ':' + dwa(sek);
    txt.innerHTML = d > 0
      ? 'Wersja pokazowa · <b>' + d + ' dni</b> <span class="dw-zeg">' + zegar + '</span>'
      : 'Wersja pokazowa · <b class="dw-pilne">' + zegar + '</b>';
    el.classList.toggle('is-pilne', d === 0);
    return true;
  }
  if (tyka() !== false) setInterval(tyka, 1000);
  el.hidden = false;

  var tick = false;
  function stan() {
    el.classList.toggle('is-on', (window.scrollY || 0) > window.innerHeight * 0.55);
    tick = false;
  }
  window.addEventListener('scroll', function () {
    if (tick) return; tick = true; requestAnimationFrame(stan);
  }, { passive: true });
  stan();
})();
