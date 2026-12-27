import type { Fuego } from "./cortes";

/**
 * La tienda online (REOS). Todos los botones de compra de la página salen de acá:
 * cuando esté la dirección, se escribe en este archivo y van directo a la tienda.
 */
export const TIENDA = {
  /** Mientras sea null, los botones llevan a la página propia /tienda. */
  direccion: null as string | null,
  /** Con qué nombre recibe la tienda cada dato: …?categoria=parrilla o …?corte=vacio */
  parametros: { categoria: "categoria", corte: "corte" },
};

export type Pedido = { categoria: Fuego | "listos" } | { corte: string };

export function enlaceTienda(pedido?: Pedido) {
  const base = TIENDA.direccion ?? "/tienda";
  if (!pedido) return base;
  const { parametros } = TIENDA;
  const [clave, valor] =
    "corte" in pedido ? [parametros.corte, pedido.corte] : [parametros.categoria, pedido.categoria];
  return `${base}${base.includes("?") ? "&" : "?"}${clave}=${encodeURIComponent(valor)}`;
}
