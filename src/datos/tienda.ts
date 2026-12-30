import type { Fuego } from "./cortes";

/** Con qué nombre está publicada la carnicería en REOS (menú "Enlace de Tienda Online"). De ahí salen los productos. */
export const COMERCIO_REOS = "carniceria-ester";

/** Con `true` se ven los precios de REOS, lo que suma cada renglón y el total. Con `false` no salen del servidor. */
export const MOSTRAR_PRECIOS: boolean = false;

export type Pedido = { categoria: Fuego | "listos" } | { corte: string };

/** Todos los botones de compra salen de acá: /tienda, /tienda?categoria=parrilla o /tienda?corte=vacio */
export function enlaceTienda(pedido?: Pedido) {
  if (!pedido) return "/tienda";
  const [clave, valor] = "corte" in pedido ? ["corte", pedido.corte] : ["categoria", pedido.categoria];
  return `/tienda?${clave}=${encodeURIComponent(valor)}`;
}

/** Cómo se llama en REOS cada corte de la página, cuando no se llama igual. Se busca la palabra en el nombre del producto. */
export const EN_REOS: Record<string, string[]> = {
  asado: ["asado de tira", "costilla"],
  "bife-angosto": ["bife de chorizo"],
  "bife-ancho": ["bife ancho", "ojo de bife"],
};

/** Lo que también va con cada manera de cocinar, además de los cortes de cortes.ts. */
export const TAMBIEN: Record<string, string[]> = {
  parrilla: ["chorizo", "morcilla", "chinchulines", "mollejas", "pechito", "bondiola"],
  horno: ["pata y muslo"],
  listos: ["milanesas", "hamburguesas"],
};
