"use client";

import { useRef } from "react";
import { Sol } from "@/componentes/Logo";
import { enlaceMapa, enlaceTelefono, enlaceWhatsApp, NEGOCIO, SALUDO, type Turno } from "@/datos/negocio";
import { enlaceTienda } from "@/datos/tienda";
import { BAJADA_EN_CSS, useAvance } from "@/lib/avance";
import { suave, tramo } from "@/lib/cuentas";
import { useMovimiento } from "@/lib/movimiento";
import s from "./Frente.module.css";

const { direccion, facebook, instagram, localidad, provincia, telefono, turnoManana, turnoTarde } = NEGOCIO;

const horas = ({ desde, hasta }: Turno) => `de ${desde} a ${hasta}`;
const cuando = turnoManana && turnoTarde ? `${horas(turnoManana)} y ${horas(turnoTarde)}` : "a la mañana y a la tarde";

const CONTACTOS = [
  { texto: "WhatsApp", href: enlaceWhatsApp(SALUDO) },
  { texto: telefono, href: enlaceTelefono() },
  { texto: "Instagram", href: instagram && `https://www.instagram.com/${instagram}` },
  { texto: "Facebook", href: facebook && `https://www.facebook.com/${facebook}` },
].filter((c) => c.href);

/** El sol vuelve a salir, ahora pintado en la pared: sube desde el zócalo y termina siendo el logo. */
export function Frente() {
  const caja = useRef<HTMLElement>(null);
  const disco = useRef<HTMLDivElement>(null);

  // Lo hacen los estilos: esto es de respaldo.
  useAvance(
    caja,
    useMovimiento() && !BAJADA_EN_CSS,
    ({ arriba, largo, alto }) => (alto - arriba) / largo,
    (p) => {
      disco.current!.style.setProperty("--sube", suave(tramo(p, 0, 0.76)).toFixed(4));
      (disco.current!.lastElementChild as SVGElement).style.setProperty("--letras", tramo(p, 0.66, 0.95).toFixed(4));
    },
  );

  return (
    <section className={s.frente} aria-labelledby="titulo-contacto" ref={caja}>
      <span id="contacto" className={s.marca} />
      <div className={s.escena}>
        <div className={s.pared} data-logo-grande data-recorta>
          <div className={s.disco} ref={disco} aria-hidden="true">
            <Sol conLogo />
            <Sol className={s.lleno} />
          </div>
        </div>
        <div className={s.zocalo} data-compra>
          <div>
            <h2 id="titulo-contacto">
              Te esperamos <br />
              de martes a domingo.
            </h2>
            <p>
              {direccion ? `${direccion}, ${localidad}, ${provincia}.` : `En ${localidad}, ${provincia}.`} Abrimos {cuando}.
            </p>
          </div>
          <div className={s.acciones}>
            <a className="boton claro" href={enlaceTienda()}>
              Comprar online
            </a>
            <a className="enlace" href={enlaceMapa()} target="_blank" rel="noreferrer">
              Cómo llegar
            </a>
            {CONTACTOS.map((c) => (
              <a key={c.texto} className="enlace" href={c.href!} target={c.href!.startsWith("tel:") ? undefined : "_blank"} rel="noreferrer">
                {c.texto}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
