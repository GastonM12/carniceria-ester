import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PaginaCorta } from "@/componentes/PaginaCorta";
import { Ventana } from "@/componentes/Ventana";
import { cortePorId, PARA } from "@/datos/cortes";
import { enlaceMapa, enlaceWhatsApp } from "@/datos/negocio";
import { ANCHO_VENTANA, CARTA, PLATOS } from "@/datos/platos";
import { TIENDA } from "@/datos/tienda";
import { RECIBIR_PLATO } from "@/lib/paso";
import s from "./tienda.module.css";

export const metadata: Metadata = {
  title: "Comprar online | Carnicería Ester",
  description: "La tienda online de Carnicería Ester, en Moisés Ville.",
  alternates: { canonical: "/tienda" },
  robots: { index: false },
};

/** Qué vinieron a buscar, dicho para que entre en "vas a poder pedir…", y el plato que le toca. */
function loElegido(corte: string, categoria: string) {
  const uno = cortePorId(corte);
  if (uno) return { nombre: uno.nombre.toLowerCase(), plato: PLATOS[corte] };
  if (categoria === "listos") return { nombre: "milanesas y hamburguesas caseras", plato: PLATOS.nalga };
  const para = Object.entries(PARA).find(([fuego]) => fuego === categoria)?.[1];
  return { nombre: para && `cortes para ${para}`, plato: CARTA.find((g) => g.fuego === categoria)?.plato ?? PLATOS.asado };
}

/** Recibe los botones de compra hasta que esté la tienda. Después, manda directo para allá. */
export default async function Tienda({ searchParams }: PageProps<"/tienda">) {
  if (TIENDA.direccion) redirect(TIENDA.direccion);

  const datos = await searchParams;
  const { nombre, plato } = loElegido(String(datos[TIENDA.parametros.corte]), String(datos[TIENDA.parametros.categoria]));
  const whatsapp = enlaceWhatsApp(`Hola Carnicería Ester, quiero pedir ${nombre ?? "carne"}.`);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: RECIBIR_PLATO }} />
      <PaginaCorta
        titulo={["La tienda", "online está", "en camino"]}
        ventana={<Ventana plato={plato} sizes={`(max-aspect-ratio: 1/1) 74vw, ${ANCHO_VENTANA}`} primera className={s.ventana} />}
      >
        <p>
          Muy pronto vas a poder pedir {nombre ? <strong>{nombre}</strong> : "tus cortes"} desde acá. Mientras tanto, te
          esperamos en el mostrador: martes a domingo, a la mañana y a la tarde.
        </p>
        <div>
          <a className="boton claro" href={whatsapp ?? "/#cocina"}>
            {whatsapp ? "Pedir por WhatsApp" : "Volver a los cortes"}
          </a>
          <a className="enlace" href={enlaceMapa()} target="_blank" rel="noreferrer">
            Cómo llegar
          </a>
        </div>
      </PaginaCorta>
    </>
  );
}
