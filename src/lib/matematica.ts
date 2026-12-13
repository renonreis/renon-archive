export const TAU = Math.PI * 2;

export const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));

/** Interpolação suave (smoothstep) de 0 a 1 entre `a` e `b`. */
export function suave(a: number, b: number, x: number) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Ruído determinístico: a mesma semente dá sempre o mesmo valor entre 0 e 1. */
export function ruido(semente: number) {
  const s = Math.sin(semente) * 43758.5453;
  return s - Math.floor(s);
}
