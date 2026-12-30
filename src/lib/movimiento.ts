"use client";

import { useSyncExternalStore } from "react";

/** Donde se recuerda lo que eligió la persona: "si" o "no". Lo lee el arranque, en `layout.tsx`. */
const CLAVE = "movimiento";

const oyentes = new Set<() => void>();

export function elegirMovimiento(quiere: boolean) {
  try {
    localStorage.setItem(CLAVE, quiere ? "si" : "no");
  } catch {}
  document.documentElement.removeAttribute("data-quieta");
  document.documentElement.toggleAttribute("data-anim", quiere);
  oyentes.forEach((f) => f());
}

/** ¿La página se mueve? Arranca siempre en movimiento, salvo que la persona haya elegido dejarla quieta. */
export const useMovimiento = () =>
  useSyncExternalStore(
    (avisar) => {
      document.documentElement.setAttribute("data-lista", "");
      oyentes.add(avisar);
      return () => {
        oyentes.delete(avisar);
      };
    },
    () => document.documentElement.hasAttribute("data-anim"),
    () => false,
  );

/** Si la pantalla cumple una condición de CSS, por ejemplo "(min-height: 520px)". */
export const useMedia = (consulta: string) =>
  useSyncExternalStore(
    (avisar) => {
      const media = matchMedia(consulta);
      media.addEventListener("change", avisar);
      return () => media.removeEventListener("change", avisar);
    },
    () => matchMedia(consulta).matches,
    () => false,
  );
