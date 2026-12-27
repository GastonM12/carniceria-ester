import { CORTES, type Fuego } from "./cortes";
import type { IdFoto, Recorte } from "./fotos";

/** Una foto servida en redondo. */
export type Plato = { foto: IdFoto; recorte: Recorte };

const plato = (foto: IdFoto, x = 50, y = 50, cerca = 1): Plato => ({ foto, recorte: { x, y, cerca } });

const PAPAS = plato("papas");
const MILANESA = plato("milanesa", 92, 94, 1.5);
const CACEROLA = plato("cacerola", 10, 45, 1.5);
const TUCO = plato("tuco", 47, 52, 1.4);
const GUISO = plato("guiso", 45, 50, 1.28);

/** Lo que mide la ventana grande de la lista (--d en Cortes.module.css). La tienda pide la misma foto, así ya la tiene. */
export const ANCHO_VENTANA = "min(50vw, 88vh)";

/** Cómo llega a la mesa cada corte. */
export const PLATOS: Record<string, Plato> = {
  asado: plato("costillar", 45, 45, 1.05),
  vacio: plato("fileteado"),
  matambre: plato("brasas"),
  "bife-ancho": plato("sarten", 28, 52, 1.35),
  "bife-angosto": plato("manteca", 45, 40, 1.1),
  lomo: plato("ajo", 55),
  "tapa-de-asado": PAPAS,
  cuadril: plato("jugoso", 45, 45, 1.1),
  "colita-de-cuadril": plato("tomillo"),
  nalga: MILANESA,
  "bola-de-lomo": MILANESA,
  peceto: TUCO,
  cuadrada: CACEROLA,
  paleta: GUISO,
  aguja: CACEROLA,
  falda: GUISO,
  pecho: PAPAS,
  osobuco: TUCO,
  cogote: GUISO,
};

/** Los cortes, ordenados por la manera de cocinarlos que mejor les va. El primero le pone la foto al grupo. */
export const CARTA = (
  [
    ["parrilla", "A la parrilla", "asado"],
    ["sarten", "A la sartén", "bife-ancho"],
    ["horno", "Al horno", "tapa-de-asado"],
    ["olla", "A la olla", "osobuco"],
  ] satisfies [Fuego, string, string][]
).map(([fuego, titulo, foto]) => ({
  fuego,
  titulo,
  plato: PLATOS[foto],
  cortes: CORTES.filter((c) => c.fuegos[0] === fuego),
}));
