"use client";

import { useEffect, useRef } from "react";
import { useMovimiento } from "@/lib/movimiento";
import { Lienzo, traerFoto } from "@/lienzo/lienzo";
import { vivir } from "@/lienzo/vida";
import { COCINA } from "./sombreador";

/** El orden en que los conoce el sombreador. */
const EFECTOS = ["parrilla", "horno", "olla", "listos"];
/** Lo que se mueve es humo, vapor y caldo: no hace falta más detalle que este. */
const DETALLE = 1.5;
/** Lo que tarda una tira en abrirse (`.tira`, en el CSS), y un poco más. */
const ABRIRSE = 900;

type Tira = { el: HTMLElement; foto: HTMLImageElement; efecto: string; brio: number; lista: boolean };

/** Dónde cae la foto entera, aunque la tira muestre un pedazo (lo que hace object-fit: cover). */
function cajaDe({ foto }: Tira) {
  const c = foto.getBoundingClientRect();
  const [x, y] = getComputedStyle(foto).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
  const escala = Math.max(c.width / foto.naturalWidth, c.height / foto.naturalHeight);
  const ancho = foto.naturalWidth * escala;
  const alto = foto.naturalHeight * escala;
  return { x: c.left + (c.width - ancho) * x, y: c.top + (c.height - alto) * y, ancho, alto };
}

/** Espera un momento libre. Pasarle una foto a la placa tarda, y no tiene que frenar a quien está bajando. */
const descanso = () =>
  new Promise<unknown>((sigue) => ("requestIdleCallback" in window ? requestIdleCallback(sigue, { timeout: 600 }) : setTimeout(sigue, 120)));

/**
 * Le da vida a las fotos que tiene al lado: abre la que se señala, el humo sube, el caldo se mece, la sal cae.
 * El lienzo va encima de las fotos y pinta solo lo que se mueve, nada más que en las tiras que están en pantalla.
 */
export function FotosVivas({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const abierta = useRef(-1);
  const alAbrir = useRef<() => void>(null);
  const movimiento = useMovimiento();

  // Se abre cuando se mueve el mouse, y no con ":hover": si no, se abrirían solas al pasar por abajo mientras se baja.
  useEffect(() => {
    const caja = ref.current!.parentElement!;
    const enlaces = [...caja.querySelectorAll("li")];
    const abrir = (cual: number) => {
      if (cual === abierta.current) return;
      abierta.current = cual;
      caja.toggleAttribute("data-abierta", cual >= 0);
      if (cual >= 0) caja.style.setProperty("--abierta", `${cual}`);
      alAbrir.current?.();
    };
    const senalar = (e: Event) => {
      if ((e as PointerEvent).pointerType !== "touch") abrir(enlaces.indexOf((e.target as Element).closest("li")!));
    };
    const cerrar = () => abrir(-1);
    const gestos = { pointermove: senalar, focusin: senalar, pointerleave: cerrar, focusout: cerrar };
    for (const [gesto, f] of Object.entries(gestos)) caja.addEventListener(gesto, f);
    return () => {
      for (const [gesto, f] of Object.entries(gestos)) caja.removeEventListener(gesto, f);
    };
  }, []);

  useEffect(() => {
    if (!movimiento) return;
    const canvas = ref.current!;
    let vigente = true;
    let lienzo: Lienzo | null = null;
    let escala = 1;
    let calidad = 1;
    let quieto = 0;
    const tiras = [...canvas.parentElement!.querySelectorAll<HTMLElement>("[data-foto]")].map(
      (el): Tira => ({ el, foto: el.querySelector("img")!, efecto: el.dataset.foto!, brio: 0, lista: false }),
    );

    const medir = () => {
      if (!lienzo) return;
      const { clientWidth: ancho, clientHeight: alto } = canvas;
      lienzo.tamanio(ancho, alto, Math.min(devicePixelRatio, DETALLE) * calidad, 2.4e6);
      vida.apuro = true;
    };

    const pintar = (ensayo = false) => {
      // Mientras la escena del principio la tapa, no hace falta.
      if (!lienzo || (!ensayo && document.querySelector("#inicio[data-tapa]"))) return;
      const marco = canvas.getBoundingClientRect();
      const medio = innerHeight * 0.5;
      // Medido en la pantalla: mientras la cámara entra, la sección todavía se está agrandando.
      escala = canvas.width / marco.width;
      lienzo.limpiar();
      lienzo.dar("t", vida.t);
      lienzo.dar("fuerza", vida.fuerza);
      tiras.forEach((tira, i) => {
        const c = tira.el.getBoundingClientRect();
        if (!tira.lista || (!ensayo && (c.bottom < 0 || c.top > innerHeight))) return;
        // La que está abierta, o en el celular la que está en el medio de la pantalla, se anima más.
        const activa = abierta.current >= 0 ? abierta.current === i : innerWidth < 768 && c.top < medio && c.bottom > medio;
        tira.brio += (Number(activa) - tira.brio) * 0.06;
        // Se ve hasta donde empieza la de al lado, que le pasa por encima.
        const otra = tiras[i + 1]?.el.getBoundingClientRect().left ?? 0;
        const ancho = Math.min(c.right, marco.right, otra > c.left ? otra : Infinity) - c.left;
        const f = cajaDe(tira);
        lienzo!.usar("foto", tira.efecto);
        lienzo!.entero("cual", EFECTOS.indexOf(tira.efecto));
        lienzo!.dar("brio", tira.brio);
        lienzo!.dar("lugar", (c.left - marco.left) * escala, (c.top - marco.top) * escala);
        lienzo!.dar("tam", ancho * escala, c.height * escala);
        lienzo!.dar("caja", (f.x - marco.left) * escala, (f.y - marco.top) * escala, f.ancho * escala, f.alto * escala);
        lienzo!.dibujarEn((c.left - marco.left) * escala, (c.top - marco.top) * escala, ancho * escala, c.height * escala);
      });
      // Mientras las tiras se corren hay que seguirles el paso.
      vida.apuro = performance.now() < quieto;
    };
    const vida = vivir(pintar, () => {
      if (calidad < 0.6) return;
      calidad *= 0.75;
      medir();
    });
    alAbrir.current = () => {
      quieto = performance.now() + ABRIRSE;
      vida.apuro = true;
    };

    const empezar = async () => {
      try {
        const nuevo = new Lienzo(canvas, COCINA);
        await nuevo.lista();
        if (!vigente) return nuevo.soltar();
        lienzo = nuevo;
        medir();
        let turno: Promise<unknown> = Promise.resolve();
        for (const tira of tiras) {
          if (!tira.efecto) continue;
          traerFoto(tira.foto)
            .then(async (foto) => {
              // De a una por vez, y se ensaya enseguida: la primera vez que la placa la dibuja también tarda.
              await (turno = turno.then(descanso));
              if (!vigente || lienzo !== nuevo) return;
              nuevo.textura(tira.efecto, foto, tira.efecto === "horno");
              tira.lista = true;
              pintar(true);
            })
            .catch(() => {});
        }
      } catch {
        lienzo = null;
      }
    };

    // Se prepara con tiempo, cuando la sección todavía está lejos, y se mueve solo mientras está en la pantalla.
    const cerca = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        cerca.disconnect();
        empezar();
      },
      { rootMargin: "125% 0px" },
    );
    cerca.observe(canvas);
    const vista = new IntersectionObserver(([e]) => (e.isIntersecting ? vida.empezar() : vida.parar()));
    vista.observe(canvas);
    const tamanio = new ResizeObserver(medir);
    tamanio.observe(canvas);

    const perder = (e: Event) => {
      e.preventDefault();
      lienzo = null;
      tiras.forEach((x) => (x.lista = false));
    };
    canvas.addEventListener("webglcontextlost", perder);
    canvas.addEventListener("webglcontextrestored", empezar);

    return () => {
      vigente = false;
      alAbrir.current = null;
      vida.parar();
      cerca.disconnect();
      vista.disconnect();
      tamanio.disconnect();
      lienzo?.limpiar();
      lienzo?.soltar();
      canvas.removeEventListener("webglcontextlost", perder);
      canvas.removeEventListener("webglcontextrestored", empezar);
    };
  }, [movimiento]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
