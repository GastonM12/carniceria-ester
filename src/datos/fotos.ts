/**
 * Fotos de uso libre de Unsplash. Son de muestra: cuando haya fotos propias del local, se cambian acá
 * y se actualizan solas en toda la página.
 */
type Foto = {
  /** Nombre del archivo en Unsplash. */
  archivo: string;
  /** Ancho dividido alto. */
  proporcion: number;
  /** Color y recorte que se le piden al servidor, para que la foto ya venga con el tono de la página. */
  retoque?: string;
};

const PARED = "1531685250784-7569952593d2";
/** Las fotos de la cocina, apenas menos coloridas y con más contraste. */
const TONO = "&sat=-12&con=4";

export const FOTOS = {
  /** El campo del principio. La hora y el sol se pintan encima: ver campo/escena.ts. */
  campo: { archivo: "1498191923457-88552caeccb3", proporcion: 1.5 },
  /**
   * La pared blanca donde va pintado todo lo demás. Empieza y termina en una junta, para poder repetirla.
   * Va dos veces: en negativo (blanco donde hay sombra), que es la que se usa, y entera para los navegadores viejos.
   */
  relieve: { archivo: PARED, proporcion: 1.579, retoque: "&con=26&bri=3&duotone=000000,ffffff&invert=true&rect=0,0.1469,0.9999,0.844" },
  pared: { archivo: PARED, proporcion: 1.579, retoque: "&con=26&bri=3&duotone=3a2418,ffffff&rect=0,0.1469,0.9999,0.844" },
  /** Las cuatro de "¿Qué cocinás hoy?". */
  fuego: { archivo: "1709433420549-06e96379c2b9", proporcion: 0.667, retoque: TONO },
  horno: { archivo: "1608877906479-96f265ab5aab", proporcion: 0.75, retoque: TONO },
  olla: { archivo: "1689860892307-7db54ab276ba", proporcion: 0.667, retoque: TONO },
  milanesa: { archivo: "1641145723321-689e26a97784", proporcion: 1.42, retoque: TONO },
  /** Los platos redondos de los cortes. */
  costillar: { archivo: "1679711246825-1f2bd51b16d0", proporcion: 1.5 },
  fileteado: { archivo: "1594041680534-e8c8cdebd659", proporcion: 1.5 },
  brasas: { archivo: "1558030137-a56c1b004fa3", proporcion: 1.5 },
  sarten: { archivo: "1615937657715-bc7b4b7962c1", proporcion: 1.5 },
  manteca: { archivo: "1606374894242-19110fdbd56c", proporcion: 1.5 },
  ajo: { archivo: "1605209660425-28a0afbbed8b", proporcion: 1.5 },
  papas: { archivo: "1608877907149-a206d75ba011", proporcion: 1.5 },
  jugoso: { archivo: "1628497622763-36456bb4d56b", proporcion: 1.5 },
  tomillo: { archivo: "1546964124-0cce460f38ef", proporcion: 1.5 },
  cacerola: { archivo: "1603185730021-ddc0c8097059", proporcion: 1.5 },
  tuco: { archivo: "1716298774503-c9f98e5363df", proporcion: 1.5 },
  guiso: { archivo: "1664741662725-bd131742b7b7", proporcion: 1.5 },
} satisfies Record<string, Foto>;

export type IdFoto = keyof typeof FOTOS;

/** Un cuadrado de la foto: qué punto se mira (en %) y cuánto se lo acerca. */
export type Recorte = { x: number; y: number; cerca: number };

/** El recorte se pide hecho, así viaja solo la parte que se ve. */
function cuadrado(id: IdFoto, ancho: number, { x, y, cerca }: Recorte) {
  const alto = 0.9999 / cerca;
  const largo = alto / FOTOS[id].proporcion;
  const rect = [(x / 100) * (1 - largo), (y / 100) * (1 - alto), largo, alto].map((n) => n.toFixed(4));
  return `&h=${ancho}&fit=crop&rect=${rect.join(",")}`;
}

/** "auto=format" elige el mejor formato para cada navegador; esto pide uno por su nombre. */
export const FORMATO_FIJO = "fm=avif";

export function urlFoto(id: IdFoto, ancho: number, calidad = 68, recorte?: Recorte) {
  const { archivo, retoque = "" }: Foto = FOTOS[id];
  return `https://images.unsplash.com/photo-${archivo}?w=${ancho}&q=${calidad}&auto=format${retoque}${recorte ? cuadrado(id, ancho, recorte) : ""}`;
}

export const srcSet = (id: IdFoto, anchos: readonly number[], calidad?: number, recorte?: Recorte) =>
  anchos.map((a) => `${urlFoto(id, a, calidad, recorte)} ${a}w`).join(", ");
