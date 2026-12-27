export const entre = (n: number) => Math.min(1, Math.max(0, n));
/** Qué parte del tramo que va de `a` a `b` ya pasó. */
export const tramo = (p: number, a: number, b: number) => entre((p - a) / (b - a));
export const suave = (p: number) => p * p * (3 - 2 * p);
export const mezcla = (a: number, b: number, p: number) => a + (b - a) * p;
