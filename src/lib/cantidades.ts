export type Unidad = "kilo" | "unidad";

/** Por kilo se suma de a medios, como se pide en el mostrador; abajo del medio, un cuarto. */
const KILOS = [0, 0.25, 0.5, 0.75, 1, 1.5, 2, 2.5, 3];
const PRIMERO = 1;
const TOPE = { kilo: 30, unidad: 50 };
const PARTES: Record<string, string> = { 0.25: "¼", 0.5: "½", 0.75: "¾" };

export function sumar(unidad: Unidad, hay: number) {
  if (!hay) return PRIMERO;
  const paso = unidad === "kilo" ? (KILOS.find((k) => k > hay) ?? hay + 1) : hay + 1;
  return Math.min(paso, TOPE[unidad]);
}

export function restar(unidad: Unidad, hay: number) {
  if (unidad === "unidad" || hay > 3) return hay - 1;
  return Math.max(...KILOS.filter((k) => k < hay));
}

/** "½ kilo", "1½ kilos", "2 unidades". */
export function decir(unidad: Unidad, cuanto: number) {
  const entero = Math.floor(cuanto);
  const numero = `${entero || ""}${PARTES[cuanto - entero] ?? ""}`;
  return `${numero} ${cuanto > 1 ? { kilo: "kilos", unidad: "unidades" }[unidad] : unidad}`;
}

/** Con punto de miles. A mano, para que el servidor y cualquier navegador lo escriban igual. */
export const pesos = (n: number) => `$${String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ".")}`;
