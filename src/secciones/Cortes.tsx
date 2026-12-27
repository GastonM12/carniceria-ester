"use client";

import { useEffect, useRef, useState } from "react";
import { Pintado } from "@/componentes/Pintado";
import { traerPlatos, Ventana } from "@/componentes/Ventana";
import { cortePorId } from "@/datos/cortes";
import { ANCHO_VENTANA, CARTA, PLATOS } from "@/datos/platos";
import { enlaceTienda } from "@/datos/tienda";
import { llevarPlato } from "@/lib/paso";
import s from "./Cortes.module.css";

/** Para el que ya sabe qué quiere: la lista de cortes pintada en la pared. Cada nombre lleva a la tienda con ese corte. */
export function Cortes() {
  const [mira, setMira] = useState("asado");
  const hueco = useRef<HTMLDivElement>(null);
  const corte = cortePorId(mira)!;

  /** Solo cuando se mueve el mouse: al bajar, los nombres pasan por abajo del que está quieto y eso no cuenta. */
  const senalar = (e: React.PointerEvent) => {
    const id = (e.target as Element).closest<HTMLElement>("[data-corte]")?.dataset.corte;
    if (id) setMira(id);
  };

  // Con mouse, los platos se empiezan a traer tres pantallas antes de llegar. Donde la ventana grande no se ve, no se piden.
  useEffect(() => {
    if (!matchMedia("(hover: hover)").matches) return;
    const vista = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        vista.disconnect();
        traerPlatos(new Set(Object.values(PLATOS)), ANCHO_VENTANA);
      },
      { rootMargin: "300% 0px" },
    );
    vista.observe(hueco.current!);
    return () => vista.disconnect();
  }, []);

  return (
    <section id="cortes" className={s.cortes} data-recorta aria-labelledby="titulo-cortes">
      <div className={s.lado}>
        <Pintado id="titulo-cortes" className={s.titulo} partes={["¿Ya sabés", "qué corte", "querés?"]} />
        <Pintado como="p" className={s.bajada} partes={["Tocalo y te llevamos a comprarlo."]} />
        <div className={s.carta} onPointerMove={senalar} onPointerDown={senalar}>
          {CARTA.map((g) => (
            <div key={g.fuego} className={s.grupo}>
              <Ventana plato={g.plato} className={s.media} sizes="(max-width: 767px) 50vw, 31rem" />
              <h3>{g.titulo}</h3>
              <ul className="pintado" data-pinta="">
                {g.cortes.map((c, i) => (
                  <li key={c.id}>
                    <a
                      href={enlaceTienda({ corte: c.id })}
                      data-corte={c.id}
                      onFocus={() => setMira(c.id)}
                      onClick={(e) => llevarPlato(e.currentTarget, PLATOS[c.id].foto)}
                    >
                      <span className="pincelada" style={{ "--i": i } as React.CSSProperties}>
                        <span>{c.nombre}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className={s.hueco} ref={hueco}>
        <Ventana plato={PLATOS[mira]} sizes={ANCHO_VENTANA} />
        <p className={s.consejo} key={mira}>
          <strong>{corte.nombre}</strong>
          {corte.consejo}
        </p>
      </div>
    </section>
  );
}
