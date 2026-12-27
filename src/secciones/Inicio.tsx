"use client";

import { useEffect, useRef } from "react";
import type { Disco, Escena, Momento } from "@/campo/escena";
import { discoDe, montar } from "@/campo/montar";
import { BotonMovimiento } from "@/componentes/BotonMovimiento";
import { Campo, Llegada } from "@/componentes/Campo";
import { NEGOCIO } from "@/datos/negocio";
import { enlaceTienda } from "@/datos/tienda";
import { useAvance } from "@/lib/avance";
import { entre, mezcla, suave, tramo } from "@/lib/cuentas";
import { useMedia, useMovimiento } from "@/lib/movimiento";
import { vivir } from "@/lienzo/vida";
import s from "./Inicio.module.css";

/** Lo que tarda el lienzo en aparecer sobre la foto (`.lienzo`, en el CSS). El sol sale recién después. */
const FUNDIDO = 400;

const PUEBLO = [
  ["Pueblo", "chico,"],
  ["asado", "grande."],
];

/** Cada palabra sube desde atrás de su renglón, una después de la otra. */
const pueblo = PUEBLO.map((renglon, i) => (
  <span key={i} className={s.renglon} data-recorta>
    {renglon.map((palabra, j) => (
      <span key={palabra} className={s.palabra}>
        {j > 0 && " "}
        <span style={{ "--i": i * 2 + j } as React.CSSProperties}>{palabra}</span>
      </span>
    ))}{" "}
  </span>
));

/**
 * Un día entero en el campo. El logo es el sol: sale en la esquina izquierda, cruza el cielo perdiendo las letras y se
 * esconde atrás de la vaca de la derecha. De noche, la última luz corre por el horizonte, prende la frase
 * y se abre como un corte sobre "¿Qué cocinás hoy?".
 */
export function Inicio() {
  const caja = useRef<HTMLElement>(null);
  const pintar = useRef<(p: number) => void>(null);
  const avance = useRef(0);
  const movimiento = useMovimiento();
  const alcanza = useMedia("(min-height: 520px)");
  const vive = movimiento && alcanza;

  useEffect(() => {
    if (!vive) return;
    const nodo = caja.current!;
    const el = <T extends Element = HTMLElement>(nombre: string) => nodo.querySelector<T>(`[data-${nombre}]`)!;
    const escenario = el("escenario");
    const [portada, segunda, tinta, claro, relato, fuego] = ["portada", "segunda", "tinta", "claro", "relato", "fuego"].map((n) => el(n));
    const disco = el<SVGElement>("sol");
    let escena: Escena | null = null;
    let desde: Disco = { x: 0, y: 0, r: 1 };
    let hasta: Disco = desde;
    let momento: Momento | null = null;
    /** 1 cuando el sol recién asoma, 0 cuando ya llegó a su lugar. */
    let alba = 0;
    let mira = 0;
    let costado = 0;

    const vida = vivir(
      () => {
        if (!escena || !momento) return;
        if (!vida.apuro) return dibujar();
        seguirAlSol();
        cuadro(avance.current);
      },
      () => escena?.aliviar(),
    );
    /** Mientras sale, el sol se mueve por CSS: el lienzo lo copia. */
    const seguirAlSol = () => {
      const [sale] = disco.getAnimations();
      vida.apuro = !!escena && sale?.playState === "running";
      alba = vida.apuro ? (1 - (sale.effect!.getComputedTiming().progress ?? 1)) ** 2 : 0;
      desde = discoDe(escenario, disco);
    };
    /** Está todo listo: que salga el sol. Si ya venía saliendo, el lienzo espera a que llegue. */
    const amanecer = () => {
      const [sale] = disco.getAnimations();
      if (!sale) return;
      const espera = Number(sale.effect!.getTiming().delay);
      if (avance.current > 0.01) sale.finish();
      else if (Number(sale.currentTime) < espera) sale.currentTime = espera - FUNDIDO;
      else return sale.finished.catch(() => {});
    };
    const dibujar = () => {
      costado += (mira + 0.014 * Math.sin(vida.t * 0.32) - costado) * 0.09;
      escena!.pintar(momento!, { t: vida.t, viento: vida.fuerza, costado: costado * vida.fuerza, alba });
      vida.pintado();
    };

    /** Muestra un texto entre dos momentos: sube apenas al entrar y al irse. */
    const texto = (e: HTMLElement, p: number, entra: number, sale: number) => {
      const viene = suave(tramo(p, entra, entra + 0.06));
      const va = suave(tramo(p, sale, sale + 0.05));
      e.style.opacity = `${viene * (1 - va)}`;
      e.style.transform = `translate3d(0, ${(1 - viene) * 2.2 - va * 1.8}rem, 0)`;
    };

    const cuadro = (p: number) => {
      avance.current = p;
      const { clientWidth: ancho, clientHeight: alto } = escenario;
      const cruza = suave(tramo(p, 0.035, 0.47));
      const cae = tramo(p, 0.5, 0.71);
      const sol = {
        x: mezcla(desde.x, hasta.x, cruza),
        // Primero sube un poco más y después baja: el arco de un día.
        y: mezcla(desde.y, hasta.y, cruza) - Math.sin(Math.PI * cruza) * alto * (ancho > alto ? 0.15 : 0.03) + cae * suave(cae) * hasta.r * 1.95,
        r: mezcla(desde.r, hasta.r, cruza),
      };
      const seFue = tramo(p, 0.015, 0.09);
      portada.style.opacity = `${1 - seFue}`;
      // Una vez que se apagó sale de la pantalla, y el encabezado se entera de que le toca mostrar su botón.
      portada.style.transform = seFue === 1 ? "translateY(100vh)" : "";
      for (const e of [tinta, claro]) {
        e.style.setProperty("--entra", tramo(p, 0.11, 0.23).toFixed(3));
        e.style.opacity = `${1 - suave(tramo(p, 0.5, 0.56))}`;
      }
      texto(relato, p, 0.25, 0.51);
      // El título claro solo existe mientras el sol lo pisa.
      const pisa = p > 0.1 && p < 0.57;
      claro.parentElement!.style.visibility = pisa ? "" : "hidden";
      if (pisa) claro.parentElement!.style.clipPath = `circle(${sol.r}px at ${sol.x}px ${sol.y}px)`;

      const abre = tramo(p, 0.9, 1) ** 1.7;
      if (escena) {
        momento = {
          sol,
          letras: 1 - tramo(p, 0.02, 0.19),
          hora: Math.max(alba * 0.95, tramo(p, 0.12, 0.48)) + tramo(p, 0.55, 0.79),
          camara: suave(tramo(p, 0.06, 0.5)),
          rayos: suave(tramo(p, 0.36, 0.5)) * (1 - suave(tramo(p, 0.62, 0.71))),
          aves: tramo(p, 0.3, 0.6),
          mecha: tramo(p, 0.695, 0.8),
          fuego: tramo(p, 0.735, 0.86),
          corte: abre * (alto * 0.68 + 90),
        };
        dibujar();
        fuego.style.opacity = "0";
      } else {
        claro.style.opacity = "0";
        texto(fuego, p, 0.72, 0.9);
      }
      // Mientras no hay lienzo, el sol se apaga, oscurece y la escena se desvanece.
      disco.style.opacity = escena ? "" : `${1 - tramo(p, 0.02, 0.2)}`;
      segunda.style.background = escena ? "" : `rgb(20 17 15 / ${tramo(p, 0.55, 0.7)})`;
      escenario.style.opacity = escena ? "" : `${1 - abre}`;
      nodo.toggleAttribute("data-tapa", p < 0.9);
      nodo.toggleAttribute("data-abre", p > 0.95);
      nodo.toggleAttribute("data-abierta", p > 0.999);
      if (escena && p < 0.999) vida.empezar();
      else vida.parar();
    };
    pintar.current = cuadro;

    /** Con el mouse se mira apenas para los costados. */
    const mirar = (e: PointerEvent) => {
      if (e.pointerType === "mouse") mira = (e.clientX / innerWidth - 0.5) * 0.1;
    };
    addEventListener("pointermove", mirar, { passive: true });

    /** Con el teclado se puede llegar a un botón que la escena todavía tapa, o que ya se fue: se va hasta donde se ve. */
    const mostrar = ({ target }: FocusEvent) => {
      const e = target as Element;
      const abajo = nodo.nextElementSibling!;
      if (!e.matches(":focus-visible")) return;
      if (portada.contains(e) && avance.current > 0.015) requestAnimationFrame(() => scrollTo({ top: 0 }));
      if (abajo.contains(e) && avance.current < 1) requestAnimationFrame(() => abajo.scrollIntoView());
    };
    document.addEventListener("focusin", mostrar);

    const marcas = { foto: el("foto"), llegada: el("llegada"), frase: fuego, sol: disco };
    const acomodar = (e: Escena | null) => {
      escena = e;
      seguirAlSol();
      hasta = discoDe(escenario, el("poniente"));
      cuadro(avance.current);
    };
    const desmontar = montar(escenario, marcas, acomodar, amanecer);

    return () => {
      removeEventListener("pointermove", mirar);
      document.removeEventListener("focusin", mostrar);
      desmontar();
      vida.parar();
      pintar.current = null;
      for (const a of ["data-tapa", "data-abre", "data-abierta"]) nodo.removeAttribute(a);
      for (const e of [escenario, disco, portada, segunda, tinta, claro, claro.parentElement!, relato, fuego]) e.removeAttribute("style");
    };
  }, [vive]);

  useAvance(
    caja,
    vive,
    ({ arriba, largo }) => entre(-arriba / (largo - caja.current!.firstElementChild!.clientHeight)),
    (p) => pintar.current?.(p),
  );

  return (
    <section id="inicio" className={s.inicio} ref={caja}>
      <div className={s.escenario} data-escenario data-recorta>
        <div className={s.hoja}>
          <Campo hora="tarde" conLogo primera />
          <canvas className={s.lienzo} data-lienzo aria-hidden="true" />
          <BotonMovimiento className={s.invita} />
          <div className={s.portada} data-portada>
            <h1>
              <span data-recorta>
                <span>El buen asado </span>
              </span>
              <span data-recorta>
                <span>tiene nombre propio.</span>
              </span>
            </h1>
            <div>
              <p>Cortes frescos, milanesas caseras y todo para el asado, en Moisés Ville.</p>
              <a className="boton" href={enlaceTienda()} data-compra>
                Comprar online
              </a>
            </div>
          </div>
        </div>
        <div className={`${s.hoja} ${s.segunda}`} data-segunda>
          <Campo hora="ocaso" />
          <Llegada className={s.llegada} />
          <h2 className={s.titulo} data-tinta>
            {pueblo}
          </h2>
          <div className={s.capa} aria-hidden="true">
            <p className={s.titulo} data-claro>
              {pueblo}
            </p>
          </div>
          <p className={s.relato} data-relato>
            Somos una carnicería de familia, en plena cuenca lechera. Elegimos cada corte, te contamos cómo cocinarlo y, si lo
            encargaste, te está esperando.{NEGOCIO.historia && ` ${NEGOCIO.historia}`}
          </p>
          <p className={`${s.titulo} ${s.fuego}`} data-fuego>
            Cuando baja el sol, <br />
            se prende el fuego.
          </p>
        </div>
      </div>
      <span id="quienes-somos" className={s.marca} />
      <i className={s.tarde} data-logo-grande />
    </section>
  );
}
