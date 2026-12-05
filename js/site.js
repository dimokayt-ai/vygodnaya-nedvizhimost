/* Интро и один скролл-акцент. Занавес: бренд, линейка, подъём — около 1,35 с. Кап 2 с даже без GSAP. */
(function () {
  var veil = document.getElementById('intro');
  var armed = veil && document.documentElement.classList.contains('intro-arm');

  /* Карточка героя стартует от края страницы и приезжает в центр по 3D */
  var heroPanel = document.querySelector('.hero__text');
  function heroArrival(tl) {
    if (!window.gsap) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var vars = {
      x: function () { return -(heroPanel.getBoundingClientRect().left + heroPanel.offsetWidth); },
      rotationY: -16, transformPerspective: 1400, transformOrigin: 'right center',
      duration: 0.9, ease: 'power3.out', clearProps: 'transform'
    };
    if (tl) tl.from(heroPanel, vars, '-=0.35');
    else gsap.from(heroPanel, Object.assign({ delay: 0.1 }, vars));
  }
  if (!armed) { window.addEventListener('DOMContentLoaded', function () { heroArrival(null); }); return; }

  var done = false;
  function finish() {
    if (done) return;
    done = true;
    if (veil && veil.parentNode) veil.parentNode.removeChild(veil);
  }
  function plainOpen() {
    veil.style.transition = 'opacity 300ms ease-out';
    veil.style.opacity = '0';
    setTimeout(finish, 320);
  }
  var failsafe = setTimeout(function () {
    if (done) return;
    if (window.gsap) {
      gsap.killTweensOf([veil, '.intro__brand', '.intro__rule', heroPanel]);
      gsap.set(heroPanel, { clearProps: 'all' });
    }
    plainOpen();
  }, 3000);

  function play() {
    if (done) return;
    if (!window.gsap) { plainOpen(); return; }
    var tl = gsap.timeline({ defaults: { ease: 'power2.out' }, onComplete: finish });
    tl.from('.intro__brand', { opacity: 0, y: 14, duration: 0.4 })
      .from('.intro__rule', { scaleX: 0, duration: 0.45, ease: 'power2.inOut' }, '-=0.2')
      .to(veil, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.55, ease: 'power3.inOut' }, '-=0.15');
    heroArrival(tl);
  }
  /* Реальная загрузка: шрифты + window load + волны; кап 1с */
  function wavesReady() {
    if (window.__wavesReady) return Promise.resolve();
    return new Promise(function (r) {
      var n = 0;
      var iv = setInterval(function () { if (window.__wavesReady || ++n > 10) { clearInterval(iv); r(); } }, 100);
    });
  }
  function realLoad() {
    var win = document.readyState === 'complete' ? Promise.resolve() : new Promise(function (r) { window.addEventListener('load', r, { once: true }); });
    return Promise.all([document.fonts ? document.fonts.ready : Promise.resolve(), win, wavesReady()]);
  }
  Promise.race([realLoad(), new Promise(function (r) { setTimeout(r, 1000); })]).then(play);

  /* Панели секций всплывают один раз — единственный скролл-акцент страницы */
  window.addEventListener('DOMContentLoaded', function () {
    if (!window.gsap || !window.ScrollTrigger) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    var panels = '.services .container, .steps .container, .lots .container, .districts .container, .about .container, .faq .container';
    gsap.set(panels, { opacity: 0, y: 24 });
    ScrollTrigger.batch(panels, {
      start: 'top 88%', once: true,
      onEnter: function (batch) { gsap.to(batch, { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out', stagger: 0.12, overwrite: true }); }
    });
  });
})();


/* Стеклянные капли при прокрутке: появляются от скорости скролла, стекают вниз.
   Только transform и opacity; максимум 7 капель; reduced-motion — выключено. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var layer = document.createElement('div');
  layer.className = 'drips';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);

  var lastY = scrollY, lastT = performance.now(), cooldown = 0;

  function spawn() {
    var d = document.createElement('span');
    d.className = 'drop';
    var size = 16 + Math.random() * 15;
    d.style.width = size.toFixed(1) + 'px';
    d.style.height = (size * 1.28).toFixed(1) + 'px';
    d.style.left = (3 + Math.random() * 93).toFixed(1) + 'vw';
    layer.appendChild(d);
    var born = performance.now();
    var fall = 900 + Math.random() * 900;
    (function step(now) {
      var t = (now - born) / fall;
      if (t >= 1) { d.remove(); return; }
      var y = -38 + t * (innerHeight + 76);
      d.style.transform = 'translateY(' + y.toFixed(1) + 'px) scaleY(' + (1.16 - Math.min(t, 0.25) * 0.26).toFixed(3) + ')';
      d.style.opacity = t > 0.88 ? (1 - (t - 0.88) / 0.12).toFixed(2) : '1';
      requestAnimationFrame(step);
    })(born);
  }

  addEventListener('scroll', function () {
    var now = performance.now();
    var v = Math.abs(scrollY - lastY) / Math.min(Math.max(now - lastT, 16), 60);
    lastY = scrollY;
    lastT = now;
    if (v > 0.35 && now > cooldown && layer.childElementCount < 11) {
      cooldown = now + 70;
      spawn();
      if (v > 0.9) setTimeout(spawn, 110);
    }
  }, { passive: true });
})();

/* Маска телефона и честные демо-формы */
document.querySelectorAll('input[type="tel"]').forEach(function (input) {
  input.addEventListener('input', function () {
    var d = input.value.replace(/\D/g, '');
    if (!d) { input.value = ''; return; }
    if (d[0] === '8') { d = '7' + d.slice(1); }
    if (d[0] !== '7') { d = '7' + d; }
    d = d.slice(0, 11);
    var out = '+7';
    if (d.length > 1) { out += ' (' + d.slice(1, 4); }
    if (d.length >= 5) { out += ') ' + d.slice(4, 7); }
    if (d.length >= 8) { out += '-' + d.slice(7, 9); }
    if (d.length >= 10) { out += '-' + d.slice(9, 11); }
    input.value = out;
  });
});

document.querySelectorAll('form[data-endpoint]').forEach(function (form) {
  var tel = form.querySelector('input[type="tel"]');
  var help = form.querySelector('.form__help');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var digits = tel.value.replace(/\D/g, '');
    var ok = digits.length === 11;
    tel.toggleAttribute('aria-invalid', !ok);
    tel.setAttribute('aria-describedby', 'help-note');
    help.id = help.id || 'help-note';
    if (!ok) {
      help.textContent = 'Проверьте номер: нужно 11 цифр, например +7 (900) 123-45-67.';
      tel.focus();
      return;
    }
    help.textContent = 'Ничего не отправлено: это демо-страница, форма не подключена к серверу.';
  });
});

window.hallmarkSlots = function (map) {
  for (var k in map) {
    var s = document.querySelector('[data-slot="' + k + '"]');
    if (!s) continue;
    var v = map[k], src = typeof v === 'string' ? v : v.src;
    var im = new Image();
    im.src = src;
    im.alt = (typeof v === 'object' && v.alt) || s.dataset.alt || '';
    s.querySelectorAll(':scope > img').forEach(function (o) { o.remove(); });
    s.prepend(im);
  }
};
document.querySelectorAll('[data-slot] img').forEach(function (i) {
  if (i.complete && !i.naturalWidth) i.remove();
  else i.addEventListener('error', function () { i.remove(); }, { once: true });
});

