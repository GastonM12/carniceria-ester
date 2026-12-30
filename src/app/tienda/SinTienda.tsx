import { PaginaCorta } from "@/componentes/PaginaCorta";
import { Ventana } from "@/componentes/Ventana";
import { enlaceMapa, enlaceTelefono, enlaceWhatsApp, NEGOCIO, SALUDO } from "@/datos/negocio";
import { ANCHO_VENTANA, type Plato } from "@/datos/platos";
import s from "./SinTienda.module.css";

/** Si REOS no contesta no hay lista para mostrar: el pedido sigue por WhatsApp. */
export function SinTienda({ nombre, plato }: { nombre?: string; plato: Plato }) {
  const whatsapp = enlaceWhatsApp(nombre ? `Hola Carnicería Ester, quiero pedir ${nombre}.` : SALUDO);
  return (
    <PaginaCorta
      titulo={["Hacé tu", "pedido por", "WhatsApp"]}
      ventana={<Ventana plato={plato} sizes={`(max-aspect-ratio: 1/1) 74vw, ${ANCHO_VENTANA}`} primera className={s.ventana} />}
    >
      <p>
        {nombre && (
          <>
            Elegiste <strong>{nombre}</strong>.{" "}
          </>
        )}
        Tocá el botón y se abre el chat con el mensaje ya escrito. Contanos cuánto querés y si lo pasás a buscar o te lo
        llevamos.
      </p>
      <div>
        <a className="boton claro" href={whatsapp ?? "/#cocina"}>
          {whatsapp ? "Pedir por WhatsApp" : "Volver a los cortes"}
        </a>
        {NEGOCIO.telefono && (
          <a className="enlace" href={enlaceTelefono()!}>
            Llamar al {NEGOCIO.telefono}
          </a>
        )}
        <a className="enlace" href={enlaceMapa()} target="_blank" rel="noreferrer">
          Cómo llegar
        </a>
      </div>
    </PaginaCorta>
  );
}
