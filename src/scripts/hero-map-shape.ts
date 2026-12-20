// Геометрия калибровочной карты главного экрана. Без зависимостей: используется и в 3D-сцене, и для SVG-заглушки.

export const COLS = 24;
export const ROWS = 16;
export const W = 8; // X: нагрузка (%), вдоль переднего края
export const D = 5.6; // Y: обороты (rpm), вглубь
export const H = 4; // масштаб высоты карты

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const bump = (u: number, v: number, cu: number, cv: number, su: number, sv: number) =>
  Math.exp(-((u - cu) ** 2) / su - ((v - cv) ** 2) / sv);

/**
 * Карта момента: u — нагрузка (0..1), v — обороты от холостых (0, спереди) к максимуму (1, сзади).
 * Ровный низ у холостых, пологий подъём, главный гребень сзади левее правого угла, спад к правому краю.
 */
export const shape = (u: number, v: number, t = 0) => {
  const rpmRamp = Math.pow(smoothstep(0.1, 0.75, v), 1.1);
  const loadRamp = (0.35 + 0.65 * smoothstep(0, 0.7, u)) * (1 - 0.6 * smoothstep(0.78, 1, u));
  const ridge = 0.36 * bump(u, v, 0.62, 0.88, 0.07, 0.1);
  // несколько «опорных точек» реальной таблицы: небольшие плавные неровности
  const wobble =
    0.04 * bump(u, v, 0.2, 0.55, 0.02, 0.03) -
    0.035 * bump(u, v, 0.42, 0.4, 0.02, 0.025) +
    0.03 * bump(u, v, 0.84, 0.62, 0.015, 0.03);
  return 0.05 + 0.62 * rpmRamp * loadRamp + ridge + wobble + 0.012 * Math.sin(t * 0.8 + u * 3 + v * 2);
};
