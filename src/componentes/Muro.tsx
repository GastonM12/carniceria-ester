"use client";

import { useEffect, useRef } from "react";
import { urlFoto } from "@/datos/fotos";
import { BAJADA_EN_CSS, useAvance } from "@/lib/avance";
import { useMovimiento } from "@/lib/movimiento";
import cerca from "./hojas-cerca.webp";
import lejos from "./hojas-lejos.webp";
import s from "./Muro.module.css";

type Props = {
  children: React.ReactNode;
  /** Cuántas veces se repite la foto hacia abajo. Las que sobran no se ven. */
  hiladas?: number;
  /** Arranca de noche y se ilumina a medida que entra en la pantalla. */
  amanece?: boolean;
  className?: string;
};

const CALIDAD = 62;
const foto = (id: "relieve" | "pared", ancho: number) => `url("${urlFoto(id, ancho, CALIDAD)}")`;

/** De transparente a noche cerrada, pasando por el naranja de la primera luz. Es chiquita y se estira: así no ocupa lugar en la placa. */
const NOCHE =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQgAAAAgCAYAAADufuYQAAABu0lEQVR42u3UzSsfABzH8Td+8zjECGm0SBSlrUSJ6OdhD21a/RxI8/DrJ4ftsF3mwoWDg3KQCyel3Jwc1g6SIg9NiVYz8/TzvDZ/An/FavX+1vv4vX16wT+4YYhdqiewGyL+8B2JZxGSv/eSehAh/biDjGgXj857yL7sI+coQt5JP/nRbh6f91J4EebJVR/F0TAl93+lJ91U/Ozg2X6Imr231O29Jrjzhhfbr2jbfkloq5XOjWZ6NlvoX2/m/XoTH9eCfF5tZGi1gZGVBsa+1DKxUM3U3FNmpiuZnSxnfryUhdESFoeK+DpYyPKnAtY+5PNtII/dcA4/urLYb8/ioC2TX88zOAqmc1ybxmnVQ6KVKZyVJXFRnMhlQQLXuQ+4yQzwOzWOPwkx/A3EcGv2P4ZACISZQAiEmUAIhJlACISZQAiEmUAIhJlACISZQAiEQJhACIRAmEAIhECYQAiEQJgJhECYCYRAmAmEQJgJhECYCYRAmAmEQJgJhEAIhAmEQAiECYRACIQJhEAIhJlACISZQAiEmUAIhJlACISZQAiEmUAIhJlACIRDM4EQCIEwgRAIgTCBEAiBMLsDsh59EqMBwowAAAAASUVORK5CYII=";

/**
 * La pared blanca del local, armada en capas, de abajo hacia arriba: la pared lisa, lo que lleva la clase "pintado",
 * el relieve de los ladrillos y la sombra del árbol. El relieve es una sola lámina transparente que va arriba de todo:
 * así la pintura parece hecha en la pared, y mientras las letras se pintan no hay que volver a dibujar los ladrillos.
 */
export function Muro({ children, hiladas = 5, amanece, className = "" }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const hojas = useRef<HTMLDivElement>(null);
  const noche = useRef<HTMLImageElement>(null);
  const movimiento = useMovimiento();

  // La luz entra mientras la pared sube, y las sombras se corren a medida que pasa la mañana. Lo hacen los estilos: esto es de respaldo.
  const respaldo = movimiento && !BAJADA_EN_CSS;
  useAvance(
    caja,
    respaldo && !!amanece,
    ({ arriba, alto }) => (alto * 0.98 - arriba) / (alto * 0.9),
    (p) => {
      noche.current!.style.setProperty("--luz", p.toFixed(4));
      noche.current!.hidden = p === 1;
    },
  );
  useAvance(
    caja,
    respaldo,
    ({ arriba, largo, alto }) => (alto - arriba) / (alto + largo),
    (p) => hojas.current?.style.setProperty("--dia", p.toFixed(4)),
  );

  // Lejos de la pantalla la pared no pide la foto ni ocupa lugar en la placa.
  useEffect(() => {
    if (!amanece) return;
    const vista = new IntersectionObserver(([e]) => caja.current?.toggleAttribute("data-cerca", e.isIntersecting), {
      rootMargin: "150% 0px",
    });
    vista.observe(caja.current!);
    return () => vista.disconnect();
  }, [amanece]);

  // Cada texto se pinta una sola vez, cuando ya está a la vista.
  useEffect(() => {
    if (!movimiento) return;
    const textos = caja.current!.querySelectorAll("[data-pinta]");
    const vista = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-visto", "");
          vista.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -14% 0px" },
    );
    textos.forEach((t) => vista.observe(t));
    return () => {
      vista.disconnect();
      textos.forEach((t) => t.removeAttribute("data-visto"));
    };
  }, [movimiento]);

  const fotos = { "--chica": foto("relieve", 1600), "--grande": foto("relieve", 2200), "--entera": foto("pared", 1600) };

  return (
    <div className={`${s.muro} ${className}`} ref={caja} data-cerca={amanece ? undefined : ""}>
      {children}
      <div className={s.relieve} style={fotos as React.CSSProperties} aria-hidden="true">
        <div>
          {Array.from({ length: hiladas }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      </div>
      <div className={s.luz} aria-hidden="true">
        <div className={s.aire}>
          <div className={s.hojas} ref={hojas}>
            {[cerca, lejos].map(({ src }) => (
              <img key={src} src={src} alt="" className={s.rama} loading="lazy" />
            ))}
          </div>
          {amanece && <img src={NOCHE} alt="" className={s.noche} ref={noche} />}
        </div>
      </div>
    </div>
  );
}
