import type { Metadata } from "next";
import { Logo } from "@/componentes/Logo";
import { Muro } from "@/componentes/Muro";
import { Pintado } from "@/componentes/Pintado";
import { Ventana } from "@/componentes/Ventana";
import { cortePorId, CORTES, PARA } from "@/datos/cortes";
import { enlaceWhatsApp } from "@/datos/negocio";
import { ANCHO_VENTANA, CARTA, PLATOS } from "@/datos/platos";
import { EN_REOS, TAMBIEN } from "@/datos/tienda";
import { RECIBIR_PLATO } from "@/lib/paso";
import { leerTienda, type Producto } from "@/lib/reos";
import { lapicera } from "../fuentes";
import { Pedido, type Grupo } from "./Pedido";
import { SinTienda } from "./SinTienda";
import s from "./tienda.module.css";

export const metadata: Metadata = {
  title: "Comprar online | Carnicería Ester",
  description: "Armá tu pedido a Carnicería Ester, en Moisés Ville: cortes, milanesas caseras y todo para el asado.",
  alternates: { canonical: "/tienda" },
  robots: { index: false },
};

const llano = (texto: string) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/**
 * Los productos que tienen alguna de esas palabras. Primero los que empiezan así ("Lomo" antes que "Milanesas de Lomo")
 * y, entre esos, en el orden de las palabras.
 */
function buscar(productos: Producto[], palabras: string[], soloAlPrincipio = false) {
  const lugar = (p: Producto) => {
    const nombre = ` ${llano(p.nombre)} `;
    const lugares = palabras.map((w) => nombre.indexOf(` ${llano(w)} `));
    const primera = lugares.indexOf(0);
    if (primera >= 0) return primera;
    return lugares.some((i) => i > 0) ? palabras.length : -1;
  };
  return productos
    .map((p) => ({ p, l: lugar(p) }))
    .filter(({ l }) => (l >= 0 && (!soloAlPrincipio || l < palabras.length)))
    .sort((a, b) => a.l - b.l)
    .map(({ p }) => p);
}

const comoSeLlama = (corte: string) => EN_REOS[corte] ?? [cortePorId(corte)!.nombre];

/** Qué vinieron a buscar desde la página principal, dicho para que entre en "quiero pedir…", y el plato que le toca. */
function loElegido(corte: string, categoria: string, productos: Producto[]) {
  const uno = cortePorId(corte);
  if (uno) {
    return { titulo: uno.nombre, nombre: uno.nombre.toLowerCase(), plato: PLATOS[corte], hay: buscar(productos, comoSeLlama(corte)) };
  }
  const extras = TAMBIEN[categoria] ?? [];
  if (categoria === "listos") {
    return {
      titulo: "Milanesas caseras",
      nombre: "milanesas y hamburguesas caseras",
      plato: PLATOS.nalga,
      hay: buscar(productos, extras, true),
    };
  }
  const para = Object.entries(PARA).find(([fuego]) => fuego === categoria)?.[1];
  if (!para) return { plato: PLATOS.asado, hay: [] };
  const cortes = CORTES.filter((c) => c.fuegos.some((f) => f === categoria)).flatMap((c) => comoSeLlama(c.id));
  return {
    titulo: `Para ${para}`,
    nombre: `cortes para ${para}`,
    plato: CARTA.find((g) => g.fuego === categoria)!.plato,
    hay: buscar(productos, [...cortes, ...extras], true),
  };
}

/** La tienda: los productos de REOS en una pizarra, y un papel donde se va anotando el pedido. */
export default async function Tienda({ searchParams }: PageProps<"/tienda">) {
  const [datos, tienda] = await Promise.all([searchParams, leerTienda()]);
  const elegido = loElegido(String(datos.corte), String(datos.categoria), tienda?.productos ?? []);
  const recibir = <script dangerouslySetInnerHTML={{ __html: RECIBIR_PLATO }} />;

  if (!tienda) {
    return (
      <>
        {recibir}
        <SinTienda nombre={elegido.nombre} plato={elegido.plato} />
      </>
    );
  }

  const grupos: Grupo[] = tienda.rubros.map((rubro) => ({
    id: llano(rubro).replace(/[^a-z0-9]+/g, "-"),
    titulo: rubro,
    productos: tienda.productos.filter((p) => p.rubro === rubro),
  }));
  if (elegido.titulo && elegido.hay.length) grupos.unshift({ id: "elegido", titulo: elegido.titulo, productos: elegido.hay });
  const preguntar = enlaceWhatsApp(`Hola Carnicería Ester, ¿tienen ${elegido.nombre}?`);

  return (
    <>
      {recibir}
      <main className={lapicera.variable}>
        <Muro hiladas={2} className={s.frente}>
          <a className={s.logo} href="/" aria-label="Carnicería Ester, volver al inicio">
            <Logo />
          </a>
          <div className={s.pared} data-recorta>
            <div>
              <Pintado como="h1" className={s.titulo} partes={["Armá tu", "pedido"]} />
              <p>
                {elegido.titulo && !elegido.hay.length ? (
                  <>
                    Hoy no hay <strong>{elegido.nombre}</strong> en la lista.{" "}
                    {preguntar && (
                      <a href={preguntar} target="_blank" rel="noreferrer">
                        Preguntanos por WhatsApp
                      </a>
                    )}
                  </>
                ) : (
                  "Tocá lo que querés y lo vamos anotando en el papel."
                )}
              </p>
            </div>
            <Ventana plato={elegido.plato} sizes={`(max-aspect-ratio: 1/1) 74vw, ${ANCHO_VENTANA}`} primera className={s.ventana} />
          </div>
        </Muro>
        <Pedido grupos={grupos} recibe={tienda.recibe} minimo={tienda.minimo} />
      </main>
    </>
  );
}
