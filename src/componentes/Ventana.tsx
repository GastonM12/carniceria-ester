"use client";

import { useRef, useState } from "react";
import { srcSet } from "@/datos/fotos";
import type { Plato } from "@/datos/platos";
import { BAJADA_EN_CSS, useAvance } from "@/lib/avance";
import { useMovimiento } from "@/lib/movimiento";
import { Foto } from "./Foto";
import s from "./Ventana.module.css";

const ANCHOS = [400, 600, 900, 1200];
const CALIDAD = 55;

type Props = {
  plato: Plato;
  sizes: string;
  /** Está en la primera pantalla: la foto se pide enseguida. */
  primera?: boolean;
  className?: string;
};

/**
 * Un hueco redondo en la pared, por donde se ve la comida del otro lado.
 * Se abre como un tajo, y cada vez que cambia el plato el anterior se corta en dos y se va.
 */
export function Ventana({ plato, sizes, primera, className = "" }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const adentro = useRef<HTMLDivElement>(null);
  const fondo = useRef<HTMLDivElement>(null);
  // De atrás para adelante: el que llega y, hasta que termine de irse, el anterior.
  const [platos, setPlatos] = useState([plato]);
  const [listos, setListos] = useState<string[]>([]);
  if (platos[0] !== plato) setPlatos([plato, platos.find((p) => listos.includes(p.foto) && p.foto !== plato.foto) ?? platos[0]]);
  const [nuevo, viejo] = platos;

  // Lo de adentro está más lejos que la pared: al bajar se corre menos. Lo hacen los estilos: esto es de respaldo.
  useAvance(
    caja,
    useMovimiento() && !BAJADA_EN_CSS,
    ({ arriba, largo, alto }) => (alto - arriba) / (alto + largo),
    (p) => {
      for (const pieza of [adentro.current!, fondo.current!]) pieza.style.setProperty("--pasa", p.toFixed(4));
    },
  );

  const irse = () => setPlatos((hay) => hay.slice(0, 1));

  /** Se espera a que esté descomprimida: si no, el corte arranca trabado. */
  const llego = async (foto: string, img: HTMLImageElement) => {
    await img.decode().catch(() => {});
    setListos((l) => (l.includes(foto) ? l : [...l, foto]));
  };

  // La pared le puede avisar que se abra antes de que React llegue hasta acá.
  return (
    <div className={`${s.ventana} ${className}`} data-pinta="" data-ventana={listos.includes(nuevo.foto) ? nuevo.foto : ""} aria-hidden="true" ref={caja} suppressHydrationWarning>
      <div className={s.adentro} ref={adentro}>
        <div className={s.fondo} ref={fondo}>
          {platos.map((p) => {
            const seVa = p === viejo && listos.includes(nuevo.foto);
            return (
              <div key={p.foto} className={s.plato} data-viejo={p === viejo || undefined} data-corta={seVa || undefined} onAnimationEnd={seVa ? irse : undefined}>
                {[s.arriba, s.abajo].map((mitad) => (
                  <span key={mitad} className={mitad}>
                    <Foto
                      id={p.foto}
                      recorte={p.recorte}
                      alt=""
                      sizes={sizes}
                      anchos={ANCHOS}
                      calidad={CALIDAD}
                      {...(primera && { loading: "eager", decoding: "sync", fetchPriority: "high" })}
                      onLoad={mitad === s.arriba ? (e) => llego(p.foto, e.currentTarget) : undefined}
                    />
                  </span>
                ))}
              </div>
            );
          })}
        </div>
        {viejo && listos.includes(nuevo.foto) && <i key={nuevo.foto} className={s.filo} />}
      </div>
    </div>
  );
}

/**
 * Los va trayendo antes de que hagan falta, así después cambian al instante.
 * Solo mientras la página está quieta: si llegaban durante la bajada, la frenaban.
 */
export async function traerPlatos(platos: Iterable<Plato>, sizes: string) {
  const faltan = [...platos];
  let bajo = 0;
  const bajando = () => void (bajo = performance.now());
  bajando();
  addEventListener("scroll", bajando, { passive: true });
  const traer = async () => {
    while (faltan.length) {
      if (performance.now() - bajo < 200) {
        await new Promise((sigue) => setTimeout(sigue, 80));
        continue;
      }
      const { foto, recorte } = faltan.shift()!;
      const img = new Image();
      img.fetchPriority = "low";
      img.sizes = sizes;
      img.srcset = srcSet(foto, ANCHOS, CALIDAD, recorte);
      await new Promise((sigue) => (img.onload = img.onerror = sigue));
    }
  };
  await Promise.all(Array.from({ length: 6 }, traer));
  removeEventListener("scroll", bajando);
}
