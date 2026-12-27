"use client";

import { useEffect, type RefObject } from "react";
import { entre } from "./cuentas";

/**
 * El navegador sabe atar un movimiento a la bajada: lo hacen los estilos ("animation-timeline") en la placa, sin frenar nada.
 * A los que todavía no saben los mueve el código, con `useAvance`.
 */
export const BAJADA_EN_CSS = typeof CSS !== "undefined" && CSS.supports("animation-timeline: view()");

/**
 * Un solo lazo para toda la página. Cada escena dice cuánto avanzó según dónde está en la pantalla
 * y recibe ese número (0 a 1) suavizado. Cuando nada se mueve, el lazo se apaga.
 */
type Lugar = { /** Del borde de arriba de la pantalla al de la escena, en píxeles. */ arriba: number; largo: number; alto: number };

type Escena = {
  el: HTMLElement;
  calcular: (l: Lugar) => number;
  pintar: (p: number) => void;
  desde: number;
  largo: number;
  valor: number;
};

const escenas = new Set<Escena>();
const oyentes = new Set<(y: number, alto: number) => void>();
let cuadro = 0;
let antes = 0;
let alto = 0;
/** Cuánto tarda la escena en alcanzar al dedo, en milésimas. */
const DEMORA = 80;

const meta = (e: Escena, y: number) => entre(e.calcular({ arriba: e.desde - y, largo: e.largo, alto }));

function medir() {
  const y = scrollY;
  alto = innerHeight;
  for (const e of escenas) {
    const caja = e.el.getBoundingClientRect();
    e.desde = caja.top + y;
    e.largo = caja.height;
  }
  despertar();
}

function paso(ahora: number) {
  cuadro = 0;
  const pasaron = Math.min(100, Math.max(8, ahora - antes));
  antes = ahora;
  const acerca = 1 - Math.exp(-pasaron / DEMORA);
  let sigue = false;
  // Se lee una sola vez y antes de escribir nada: si no, el navegador recalcula la página en cada escena.
  const y = scrollY;
  oyentes.forEach((f) => f(y, alto));
  for (const e of escenas) {
    const m = meta(e, y);
    const falta = m - e.valor;
    if (falta === 0) continue;
    e.valor = Math.abs(falta) < 0.0008 ? m : e.valor + falta * acerca;
    e.pintar(e.valor);
    sigue ||= e.valor !== m;
  }
  if (sigue) despertar();
}

function despertar() {
  cuadro ||= requestAnimationFrame(paso);
}

let tamanio: ResizeObserver | undefined;

function conectar() {
  if (tamanio) return;
  alto = innerHeight;
  tamanio = new ResizeObserver(medir);
  tamanio.observe(document.body);
  addEventListener("scroll", despertar, { passive: true });
  addEventListener("resize", medir);
}

function soltar() {
  if (escenas.size + oyentes.size > 0) return;
  tamanio?.disconnect();
  tamanio = undefined;
  removeEventListener("scroll", despertar);
  removeEventListener("resize", medir);
  cancelAnimationFrame(cuadro);
  cuadro = 0;
}

/** Avisa en cada cuadro en que la página se movió: por dónde va y el alto de la pantalla. Pedirlos de nuevo la frenaría. */
export function alMover(f: (y: number, alto: number) => void) {
  oyentes.add(f);
  conectar();
  despertar();
  return () => {
    oyentes.delete(f);
    soltar();
  };
}

/** Le pasa a `pintar` cuánto avanzó la escena, en cada cuadro en que cambia. */
export function useAvance(
  ref: RefObject<HTMLElement | null>,
  prendido: boolean,
  calcular: Escena["calcular"],
  pintar: Escena["pintar"],
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !prendido) return;
    const caja = el.getBoundingClientRect();
    const escena: Escena = { el, calcular, pintar, desde: caja.top + scrollY, largo: caja.height, valor: 0 };
    escenas.add(escena);
    conectar();
    escena.valor = meta(escena, scrollY);
    pintar(escena.valor);
    return () => {
      escenas.delete(escena);
      soltar();
    };
    // calcular y pintar son funciones fijas de cada escena
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, prendido]);
}
