"use server";

import { direccionReos } from "@/lib/reos";

export type Envio = {
  nombre: string;
  telefono: string;
  entrega: string;
  domicilio: string;
  pago: string;
  notas: string;
  items: { id: string; cantidad: number }[];
};

export type Respuesta = { numero: number } | { error: string };

const SIN_CONFIRMAR =
  "No pudimos confirmar que el pedido haya llegado. Para no repetirlo, mandalo por WhatsApp: ya está escrito.";

/** Anota el pedido en REOS. El precio no viaja: lo pone REOS, con lo que vale en ese momento. */
export async function mandarPedido(envio: Envio): Promise<Respuesta> {
  const texto = (v: unknown) => String(v ?? "").trim();
  try {
    const respuesta = await fetch(direccionReos("crear"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        cliente_nombre: texto(envio.nombre),
        cliente_telefono: texto(envio.telefono),
        tipo_entrega: envio.entrega === "delivery" ? "delivery" : "retiro",
        cliente_direccion: envio.entrega === "delivery" ? texto(envio.domicilio) : undefined,
        metodo_pago: texto(envio.pago),
        notas: texto(envio.notas) || undefined,
        items: envio.items.map((i) => ({ producto_id: texto(i.id), cantidad: Number(i.cantidad) })),
      }),
    });
    if (respuesta.status === 429) return { error: "Entraron muchos pedidos juntos. Mandalo por WhatsApp: ya está escrito." };
    const datos = await respuesta.json();
    // Los avisos de REOS están escritos para el cliente: le dicen qué corregir.
    if ([400, 404, 422].includes(respuesta.status) && datos.error) return { error: String(datos.error) };
    if (!respuesta.ok || !datos.numero_pedido) throw new Error(`contestó ${respuesta.status} al crear un pedido`);
    return { numero: Number(datos.numero_pedido) };
  } catch (error) {
    console.error(`REOS: ${error instanceof Error ? error.message : error}`);
    return { error: SIN_CONFIRMAR };
  }
}
