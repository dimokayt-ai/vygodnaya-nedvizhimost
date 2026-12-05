/* Liquid Glass капли: ambient-капание сверху вниз, не привязано к скроллу.
   Chromium — настоящее преломление (backdrop-filter: url(#…)); Safari/Firefox —
   фрост-фолбэк движка (честная деградация). reduced-motion — капель нет. */
import { createGlass } from './liquid-glass.js';

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  var layer = document.createElement('div');
  layer.className = 'drips';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);

  var live = 0;

  function spawn() {
    if (document.hidden || live >= 6) return;
    var d = document.createElement('span');
    d.className = 'drop';
    var size = 22 + Math.random() * 14;
    d.style.width = size.toFixed(1) + 'px';
    d.style.height = (size * 1.3).toFixed(1) + 'px';
    d.style.left = (3 + Math.random() * 93).toFixed(1) + 'vw';
    layer.appendChild(d);
    live++;

    var glass = createGlass(d, {
      mode: 'backdrop',
      fit: true,
      clip: true,
      radius: size * 0.55,
      refraction: 14,
      bezel: 0.75,
      curvature: 3,
      chroma: 0.16,
      specular: 0.75,
      specularWidth: 1.5,
      fallback: 'blur(7px) saturate(1.35)'
    });

    var born = performance.now();
    var fall = 2600 + Math.random() * 1600;
    var phase = Math.random() * 6.28;

    (function step(now) {
      if (!d.isConnected) return;
      var t = Math.min((now - born) / fall, 1);
      var x = Math.sin(t * Math.PI * 2 + phase) * 7;
      d.style.transform = 'translate(' + x.toFixed(1) + 'px, ' + (-44 + t * (innerHeight + 88)).toFixed(1) + 'px) scaleY(' + (1.12 - Math.min(t, 0.2) * 0.18).toFixed(3) + ')';
      d.style.opacity = t > 0.9 ? (1 - (t - 0.9) / 0.1).toFixed(2) : '1';
      if (t < 1) { requestAnimationFrame(step); }
      else {
        glass.destroy();
        d.remove();
        live--;
      }
    })(born);
  }

  function loop() {
    spawn();
    if (Math.random() < 0.4) setTimeout(spawn, 600 + Math.random() * 700);
    setTimeout(loop, 1400 + Math.random() * 1400);
  }

  setTimeout(loop, 700);
}
