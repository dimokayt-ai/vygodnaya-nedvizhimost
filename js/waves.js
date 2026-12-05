
import * as THREE from 'three';
import { positionLocal, color, uniform, float, vec2, vec3, mix, smoothstep, normalize, mx_noise_float, mx_fractal_noise_float } from 'three/tsl';

/* Живой фон сайта: мягкие волны в палитре Дона.
   Фолбэк честный: без WebGPU/WebGL или при reduced-motion остаётся спокойная бумага. */
async function siteWaves() {
  const canvas = document.getElementById('site-waves');
  if (!canvas || matchMedia('(prefers-reduced-motion: reduce)').matches) return false;

  const renderer = new THREE.WebGPURenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  await renderer.init();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf4efe7);
  scene.fog = new THREE.Fog(0xf4efe7, 13, 30);

  const camera = new THREE.PerspectiveCamera(44, innerWidth / innerHeight, 0.1, 80);
  camera.position.set(0, 3.2, 14.5);
  camera.lookAt(0, 0.3, 0);

  const sun = new THREE.DirectionalLight(0xffe7c4, 3.0);
  sun.position.set(-10, 4.4, 7);
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xf4efe7, 0x4a3a2c, 0.65));
  const lift = new THREE.DirectionalLight(0xe6e0d2, 0.5);
  lift.position.set(8, 2.6, 9);
  scene.add(lift);

  const uTime = uniform(14);
  const uScroll = uniform(0);
  let scrollTarget = 0;
  const height = (x, y, t) => {
    const drift = vec2(t.mul(0.09), t.mul(0.06));
    const base = mx_fractal_noise_float(vec2(x, y).mul(0.07).add(drift), 2, 2.0, 0.5).mul(1.25);
    const mid = mx_noise_float(vec2(x.mul(0.75).sub(y.mul(0.3)), y.mul(0.7)).add(drift.mul(1.6))).mul(0.24);
    const churn = mx_noise_float(vec2(x.mul(1.5).add(y.mul(0.4)), y.mul(1.3)).add(drift.mul(2.4))).mul(0.6).mul(uScroll);
    return base.add(mid).add(churn);
  };

  const geo = new THREE.PlaneGeometry(72, 38, 280, 160);
  const eps = 0.16;
  const x = positionLocal.x, y = positionLocal.y;
  const h = height(x, y, uTime);
  const hx2 = height(x.add(eps), y, uTime);
  const hy2 = height(x, y.add(eps), uTime);
  const dx = hx2.sub(h).div(eps), dy = hy2.sub(h).div(eps);

  const mat = new THREE.MeshStandardNodeMaterial({ roughness: 0.94, metalness: 0 });
  mat.positionNode = positionLocal.add(vec3(0, 0, h));
  mat.normalNode = normalize(vec3(dx.negate(), dy.negate(), float(1)));
  const shade = smoothstep(float(-1.0), float(1.1), h);
  const sand = mix(mix(color(0x8f5f42), color(0xc7996e), shade), color(0xe9cda6), smoothstep(float(0.7), float(1.3), h));
  mat.colorNode = sand;

  const sea = new THREE.Mesh(geo, mat);
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -1.2;
  scene.add(sea);

  let last = performance.now();
  let acc = 0;
  const tick = () => {
    const now = performance.now();
    acc += Math.min((now - last) / 1000, 0.1);
    last = now;
    if (acc < 1 / 30) return; /* морю хватает 30 к/с — вдвое меньше работы GPU */
    uTime.value += acc;
    acc = 0;
    uScroll.value += (scrollTarget - uScroll.value) * 0.08;
    sea.position.y = -1.2 + Math.sin(uTime.value * 0.5) * 0.3 + uScroll.value * 1.25;
    renderer.render(scene, camera);
  };

  document.addEventListener('visibilitychange', () => {
    renderer.setAnimationLoop(document.hidden ? null : tick);
    if (!document.hidden) last = performance.now();
  });

  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight, false);
  });

  const setScroll = () => { scrollTarget = Math.min(scrollY / (innerHeight * 1.15), 1); };
  setScroll();
  addEventListener('scroll', setScroll, { passive: true });

  renderer.setAnimationLoop(tick);
  document.documentElement.classList.add('has-waves');
  window.__wavesReady = true;
  return true;
}

siteWaves().catch((e) => { console.warn('Живой фон не запустился, остаётся бумага:', e && e.message ? e.message : e); });

