import { COMERCIO_REOS, MOSTRAR_PRECIOS } from "@/datos/tienda";
import type { Unidad } from "./cantidades";

/** Se puede cambiar para probar sin tocar el REOS de verdad. */
const SERVIDOR = process.env.REOS_API_URL?.trim() || "https://api.reos.ar";

export const direccionReos = (que: "catalogo" | "crear") => `${SERVIDOR}/api/publico/pedidos/${COMERCIO_REOS}/${que}`;

export type Producto = { id: string; nombre: string; rubro: string; unidad: Unidad; /** Solo si se muestran los precios. */ precio?: number };

export type Tienda = {
  productos: Producto[];
  /** Los rubros, en el orden de REOS. */
  rubros: string[];
  /** Si REOS está recibiendo pedidos. Si no, la lista se manda por WhatsApp. */
  recibe: boolean;
  /** Sin precios a la vista queda en 0: si no se llega, lo avisa REOS al mandar. */
  minimo: number;
};

/**
 * Los productos, como están en REOS. Se pregunta como mucho una vez por minuto; si REOS se cae queda lo último que mandó.
 * Si nunca contestó devuelve null, y la página ofrece pedir por WhatsApp.
 */
export async function leerTienda(): Promise<Tienda | null> {
  try {
    const respuesta = await fetch(direccionReos("catalogo"), { next: { revalidate: 60 }, signal: AbortSignal.timeout(8000) });
    if (!respuesta.ok) throw new Error(`contestó con error ${respuesta.status}`);
    const { productos, categorias, comercio } = await respuesta.json();
    const lista = (productos as Record<string, unknown>[]).flatMap(leerProducto);
    if (!lista.length) throw new Error("no mandó ningún producto con precio");
    const conProductos = new Set(lista.map((p) => p.rubro));
    const ordenados = (categorias as { nombre: string }[]).map((c) => c.nombre).filter((r) => conProductos.has(r));
    return {
      productos: lista.sort((a, b) => a.nombre.localeCompare(b.nombre, "es")),
      rubros: [...new Set([...ordenados, ...conProductos])],
      recibe: comercio?.pedidos_online_habilitado === true,
      minimo: MOSTRAR_PRECIOS ? Number(comercio?.monto_minimo_pedido) || 0 : 0,
    };
  } catch (error) {
    console.error(`REOS: ${error instanceof Error ? error.message : error}`);
    return null;
  }
}

/** Toma solo lo que se muestra. Lo que no tiene precio se saltea: en REOS el pedido entraría a cero pesos. */
function leerProducto(p: Record<string, unknown>): Producto[] {
  const nombre = String(p.nombre ?? "").trim();
  const precio = Number(p.precio_por_kg);
  if (!p.id || !nombre || !(precio > 0) || p.activo === false) return [];
  return [
    {
      id: String(p.id),
      nombre: nombre[0].toUpperCase() + nombre.slice(1),
      rubro: String(p.categoria ?? "").trim() || "Otros",
      unidad: p.unidad === "kg" ? "kilo" : "unidad",
      ...(MOSTRAR_PRECIOS && { precio }),
    },
  ];
}
