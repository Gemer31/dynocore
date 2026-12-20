// Декоративная 3D-калибровочная карта главного экрана. Загружается лениво (вместе с three) из HeroCalibrationMap.astro.
import {
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  Float32BufferAttribute,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshLambertMaterial,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer
} from 'three';
import { COLS, D, H, ROWS, W, clamp01, shape } from './hero-map-shape';

const COUNT = COLS * ROWS;
const WALL_H = 5.2; // высота стен и оси Z (TQ)
const SIGMA = 1.5; // ширина «колокола» курсора (~4 ячейки)
const BASE_YAW = -0.5;
const SWAY_AMP = (25 * Math.PI) / 180;
const SWAY_PERIOD = 30; // секунд на полный цикл
const CTA_BOOST = 0.18; // насколько карта выше в «калибровке»
const CTA_TWEEN_MS = 600;
const COLOR_REF = H; // высота, соответствующая золотому концу шкалы
const INK = '#080B10';

// Приглушённая шкала высоты из палитры сайта: сталь -> синий -> светло-синий -> золото
const RAMP: [number, Color][] = [
  [0, new Color('#1E3A5F')],
  [0.38, new Color('#2F80ED')],
  [0.66, new Color('#8FB8F0')],
  [1, new Color('#C8A96A')]
];

const ramp = (hn: number, out: Color) => {
  const x = clamp01(hn);
  let i = 1;
  while (i < RAMP.length - 1 && x > RAMP[i][0]) i++;
  const [a, ca] = RAMP[i - 1];
  const [b, cb] = RAMP[i];
  return out.copy(ca).lerp(cb, (x - a) / (b - a));
};

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

type Dispose = () => void;

/** Монтирует карту в `root`. Бросает ошибку, если WebGL недоступен (SVG-заглушка остаётся). */
export function mountHeroMap(root: HTMLElement): Dispose {
  const view = root.querySelector<HTMLElement>('[data-hero-map-view]');
  if (!view) throw new Error('hero-map: view not found');

  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  view.insertBefore(renderer.domElement, view.firstChild);

  const labelsEl = document.createElement('div');
  labelsEl.className = 'hero-map__labels';
  view.append(labelsEl);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cta = document.querySelector<HTMLElement>('[data-hero-map-cta]');

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 4 / 3, 0.1, 100);
  // Мягкий свет: грани читаются, но контраст низкий
  scene.add(new AmbientLight(0xffffff, 1.6));
  const sun = new DirectionalLight(0xffffff, 1.9);
  sun.position.set(-4, 7, 5);
  scene.add(sun);

  const disposables: { dispose(): void }[] = [];
  const track = <T extends { dispose(): void }>(o: T) => (disposables.push(o), o);

  // Статические данные вершин
  const xs = new Float32Array(COUNT);
  const zs = new Float32Array(COUNT);
  const us = new Float32Array(COUNT);
  const vs = new Float32Array(COUNT);
  const lift = new Float32Array(COUNT);
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const n = j * COLS + i;
      us[n] = i / (COLS - 1);
      vs[n] = j / (ROWS - 1);
      xs[n] = (us[n] - 0.5) * W;
      zs[n] = D / 2 - vs[n] * D; // v растёт вглубь
    }
  }

  const positions = new BufferAttribute(new Float32Array(COUNT * 3), 3);
  const faceColors = new BufferAttribute(new Float32Array(COUNT * 3), 3);
  positions.setUsage(DynamicDrawUsage);
  faceColors.setUsage(DynamicDrawUsage);

  const edges: number[] = [];
  const tris: number[] = [];
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const a = j * COLS + i;
      if (i < COLS - 1) edges.push(a, a + 1);
      if (j < ROWS - 1) edges.push(a, a + COLS);
      if (i < COLS - 1 && j < ROWS - 1) tris.push(a, a + 1, a + COLS, a + 1, a + COLS + 1, a + COLS);
    }
  }

  const faceGeo = track(new BufferGeometry());
  faceGeo.setAttribute('position', positions);
  faceGeo.setAttribute('color', faceColors);
  faceGeo.setIndex(tris);
  const lineGeo = track(new BufferGeometry());
  lineGeo.setAttribute('position', positions);
  lineGeo.setIndex(edges);

  // Поверхность почти непрозрачная и пишет глубину: стены просвечивают слабо, линии сетки сверху
  const faceMat = track(
    new MeshLambertMaterial({
      vertexColors: true,
      flatShading: true,
      transparent: true,
      opacity: 0.88,
      polygonOffset: true,
      polygonOffsetFactor: 2,
      polygonOffsetUnits: 2
    })
  );
  const lineMat = track(new LineBasicMaterial({ color: INK, transparent: true, opacity: 0.6 }));
  const mesh = new Mesh(faceGeo, faceMat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  const lines = new LineSegments(lineGeo, lineMat);
  lines.frustumCulled = false;
  lines.renderOrder = 2;
  scene.add(mesh, lines);

  // Пол, задняя и правая стены + оси
  const segments = (pts: number[], color: string, opacity: number, order: number) => {
    const geo = track(new BufferGeometry());
    geo.setAttribute('position', new Float32BufferAttribute(pts, 3));
    const mat = track(new LineBasicMaterial({ color, transparent: true, opacity }));
    const obj = new LineSegments(geo, mat);
    obj.renderOrder = order;
    scene.add(obj);
  };
  const NX = 8;
  const NZ = 6;
  const NY = 4;
  const grid: number[] = [];
  for (let i = 0; i <= NX; i++) {
    const x = -W / 2 + (W * i) / NX;
    grid.push(x, 0, -D / 2, x, 0, D / 2, x, 0, -D / 2, x, WALL_H, -D / 2);
  }
  for (let j = 0; j <= NZ; j++) {
    const z = -D / 2 + (D * j) / NZ;
    grid.push(-W / 2, 0, z, W / 2, 0, z, W / 2, 0, z, W / 2, WALL_H, z);
  }
  for (let k = 1; k <= NY; k++) {
    const y = (WALL_H * k) / NY;
    grid.push(-W / 2, y, -D / 2, W / 2, y, -D / 2, W / 2, y, -D / 2, W / 2, y, D / 2);
  }
  segments(grid, '#E5E7EB', 0.07, 0);

  // Оси из дальнего угла (сзади справа): X — вдоль заднего края, Y — вдоль правого, Z — вверх
  const AX = 0.9; // выступ осей за поверхность
  const ZTOP = WALL_H + 0.7; // выше пика карты
  const TICK = 0.16;
  const axes: number[] = [
    W / 2, 0, -D / 2, -W / 2 - AX, 0, -D / 2, // X
    W / 2, 0, -D / 2, W / 2, 0, D / 2 + AX, // Y
    W / 2, 0, -D / 2, W / 2, ZTOP, -D / 2 // Z
  ];
  for (let i = 1; i <= 6; i++) {
    const x = W / 2 - (W * i) / 6;
    axes.push(x, 0, -D / 2, x, 0, -D / 2 - TICK);
    const z = -D / 2 + (D * i) / 6;
    axes.push(W / 2, 0, z, W / 2 + TICK, 0, z);
  }
  for (let i = 1; i <= 5; i++) {
    const y = (ZTOP * i) / 5;
    axes.push(W / 2, y, -D / 2, W / 2 + TICK, y, -D / 2);
  }
  segments(axes, '#B6BDC9', 0.9, 3);

  // HTML-подписи концов осей (проецируются из 3D, без цифр)
  const axisLabels = [
    { text: '%', pos: new Vector3(-W / 2 - AX - 0.45, 0, -D / 2) },
    { text: 'rpm', pos: new Vector3(W / 2, 0, D / 2 + AX + 0.5) },
    { text: 'TQ', pos: new Vector3(W / 2 + 0.7, ZTOP + 0.1, -D / 2) }
  ].map((a) => {
    const el = document.createElement('span');
    el.className = 'hero-map__axis';
    el.textContent = a.text;
    labelsEl.append(el);
    return { ...a, el };
  });

  // HEX-метки у курсора (пул из 5; срок жизни считается по времени кадра)
  const pool = Array.from({ length: 5 }, () => {
    const el = document.createElement('span');
    el.className = 'hero-map__hex';
    labelsEl.append(el);
    return { el, on: false, busy: false, offAt: 0, freeAt: 0 };
  });

  // Состояние
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  const ndc = new Vector2();
  const raycaster = new Raycaster();
  const hit = new Vector3();
  const tmp = new Color();
  const proj = new Vector3();
  const labelPos = new Vector3();
  let k = 0; // 0 — сток, 1 — калибровка (чуть выше + золото)
  let kFrom = 0;
  let kTo = 0;
  let kStart = 0;
  let inside = false;
  let swayPhase = 0;
  let swayWeight = 1;
  let hasHit = false;
  let act = 0;
  let labelClock = 0;
  let width = 1;
  let height = 1;
  let ready = false;
  let onScreen = true;
  let raf = 0;
  let last = 0;

  const resize = () => {
    width = view.clientWidth || 1;
    height = view.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const toScreen = (v: Vector3) => {
    proj.copy(v).project(camera);
    return { x: ((proj.x + 1) / 2) * width, y: ((1 - proj.y) / 2) * height };
  };

  const spawnLabel = (now: number) => {
    const slot = pool.find((l) => !l.busy);
    if (!slot) return;
    const gi = Math.round((hit.x / W + 0.5) * (COLS - 1)) + Math.round((Math.random() - 0.5) * 6);
    const gj = Math.round((0.5 - hit.z / D) * (ROWS - 1)) + Math.round((Math.random() - 0.5) * 4);
    const n = Math.min(ROWS - 1, Math.max(0, gj)) * COLS + Math.min(COLS - 1, Math.max(0, gi));
    const p = toScreen(labelPos.set(xs[n], positions.getY(n), zs[n]));
    const value = (Math.round(positions.getY(n) * 3000) + n * 37) & 0xffff;
    slot.busy = true;
    slot.on = true;
    slot.offAt = now + 900;
    slot.freeAt = now + 1300;
    slot.el.textContent = `0x${value.toString(16).toUpperCase().padStart(4, '0')}`;
    slot.el.style.transform = `translate(${p.x + 8}px, ${p.y - 18}px)`;
    slot.el.classList.add('is-on');
  };

  const clearLabels = () => {
    pool.forEach((l) => {
      l.on = false;
      l.busy = false;
      l.el.classList.remove('is-on');
    });
  };

  /** Один шаг сцены. `now` — мс (performance.now), `dt` — секунды. */
  const update = (dt: number, now: number) => {
    const still = reduced.matches;
    const t = still ? 0 : now / 1000;

    const follow = 1 - Math.exp(-dt * 3);
    tilt.x += (tilt.tx - tilt.x) * follow;
    tilt.y += (tilt.ty - tilt.y) * follow;
    // Простой облёт: фаза идёт всегда (без рестарта), вклад гасится, пока курсор над картой
    if (!still) swayPhase += (dt * Math.PI * 2) / SWAY_PERIOD;
    swayWeight += ((inside ? 0 : 1) - swayWeight) * (1 - Math.exp(-dt * 3));
    const yaw = BASE_YAW + Math.sin(swayPhase) * SWAY_AMP * swayWeight + tilt.x * 0.16;
    camera.position.set(Math.sin(yaw) * 19, 11 + tilt.y * 1.2, Math.cos(yaw) * 19);
    camera.lookAt(0, 2.3, 0);
    camera.updateMatrixWorld();

    k = still ? kTo : kFrom + (kTo - kFrom) * easeInOut(clamp01((now - kStart) / CTA_TWEEN_MS));
    const scale = H * (1 + CTA_BOOST * k);
    const ease = 1 - Math.exp(-dt * 5);

    // Курсор считается по поверхности прошлого кадра
    hasHit = false;
    if (inside) {
      raycaster.setFromCamera(ndc, camera);
      faceGeo.computeBoundingSphere();
      const res = raycaster.intersectObject(mesh)[0];
      if (res) {
        hit.copy(res.point);
        hasHit = true;
      }
    }
    act += ((hasHit ? 1 : 0) - act) * (1 - Math.exp(-dt * 5));

    for (let n = 0; n < COUNT; n++) {
      const dx = xs[n] - hit.x;
      const dz = zs[n] - hit.z;
      const w = act * Math.exp(-(dx * dx + dz * dz) / (2 * SIGMA * SIGMA));
      lift[n] += (w * 0.55 - lift[n]) * ease;

      const h = shape(us[n], vs[n], t) * scale + lift[n];
      positions.setXYZ(n, xs[n], h, zs[n]);

      // Цвет всегда по высоте; выше карта (CTA) — больше площади доходит до золота
      ramp(h / COLOR_REF, tmp);
      faceColors.setXYZ(n, tmp.r, tmp.g, tmp.b);
    }
    positions.needsUpdate = true;
    faceColors.needsUpdate = true;

    // HEX-метки
    pool.forEach((l) => {
      if (l.on && now >= l.offAt) {
        l.on = false;
        l.el.classList.remove('is-on');
      }
      if (l.busy && now >= l.freeAt) l.busy = false;
    });
    if (hasHit && act > 0.5) {
      labelClock += dt;
      if (labelClock >= 0.22) {
        labelClock = 0;
        spawnLabel(now);
      }
    }

    axisLabels.forEach((a) => {
      const p = toScreen(a.pos);
      a.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
    });
    renderer.render(scene, camera);

    if (!ready) {
      ready = true;
      root.dataset.state = 'ready';
    }
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    update(dt, now);
  };

  /** Статичный кадр (prefers-reduced-motion): без облёта, курсора и твинов. */
  const renderStill = () => {
    if (!onScreen || document.hidden || !reduced.matches) return;
    inside = false;
    tilt.tx = tilt.ty = tilt.x = tilt.y = 0;
    act = 0;
    swayPhase = 0;
    swayWeight = 1;
    lift.fill(0);
    clearLabels();
    update(0.016, performance.now());
  };

  // Рендер идёт, только пока карта на экране и вкладка активна
  const sync = () => {
    const animate = onScreen && !document.hidden && !reduced.matches;
    if (animate && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    } else if (!animate && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    if (!animate) renderStill();
  };

  const setCalibrated = (on: boolean) => {
    kFrom = k;
    kTo = on ? 1 : 0;
    kStart = performance.now();
    if (!raf) renderStill();
  };
  const ctaOn = () => setCalibrated(true);
  const ctaOff = () => setCalibrated(false);

  // Курсор: только мышь/перо; на тач-устройствах работает один облёт
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || reduced.matches) return;
    const r = view.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
    ndc.set(nx, ny);
    tilt.tx = nx;
    tilt.ty = ny;
    inside = true;
  };
  const onLeave = () => {
    inside = false;
    tilt.tx = 0;
    tilt.ty = 0;
  };

  const onContextLost = (e: Event) => {
    e.preventDefault();
    root.dataset.state = 'fallback';
    dispose();
  };

  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  });
  const ro = new ResizeObserver(() => {
    resize();
    if (!raf) renderStill();
  });
  const onPageHide = (e: PageTransitionEvent) => {
    if (!e.persisted) dispose();
  };

  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    raf = 0;
    io.disconnect();
    ro.disconnect();
    root.removeEventListener('pointermove', onMove);
    root.removeEventListener('pointerleave', onLeave);
    cta?.removeEventListener('pointerenter', ctaOn);
    cta?.removeEventListener('pointerleave', ctaOff);
    cta?.removeEventListener('focus', ctaOn);
    cta?.removeEventListener('blur', ctaOff);
    document.removeEventListener('visibilitychange', sync);
    reduced.removeEventListener('change', sync);
    window.removeEventListener('pagehide', onPageHide);
    renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
    disposables.forEach((d) => d.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
    labelsEl.remove();
  }

  root.addEventListener('pointermove', onMove);
  root.addEventListener('pointerleave', onLeave);
  cta?.addEventListener('pointerenter', ctaOn);
  cta?.addEventListener('pointerleave', ctaOff);
  cta?.addEventListener('focus', ctaOn);
  cta?.addEventListener('blur', ctaOff);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  window.addEventListener('pagehide', onPageHide);
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  io.observe(root);
  ro.observe(view);
  resize();
  sync();

  return dispose;
}
