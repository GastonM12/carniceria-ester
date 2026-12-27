"use client";

import { useSyncExternalStore } from "react";

/** Donde se recuerda lo que eligió la persona: "si" o "no". */
export const CLAVE_MOVIMIENTO = "movimiento";
export const MOVIMIENTO_LIBRE = "(prefers-reduced-motion: no-preference)";

const oyentes = new Set<() => void>();

const leer = () => {
  // El código llegó tan tarde que la página ya se mostró quieta: se la deja así.
  if (document.documentElement.hasAttribute("data-quieta")) return false;
  let elegido: string | null = null;
  try {
    elegido = localStorage.getItem(CLAVE_MOVIMIENTO);
  } catch {}
  return elegido ? elegido === "si" : matchMedia(MOVIMIENTO_LIBRE).matches;
};

export function elegirMovimiento(quiere: boolean) {
  try {
    localStorage.setItem(CLAVE_MOVIMIENTO, quiere ? "si" : "no");
  } catch {}
  document.documentElement.removeAttribute("data-quieta");
  document.documentElement.toggleAttribute("data-anim", quiere);
  oyentes.forEach((f) => f());
}

/** ¿La página se mueve? Lo decide el aparato, salvo que la persona haya elegido otra cosa. */
export const useMovimiento = () =>
  useSyncExternalStore(
    (avisar) => {
      document.documentElement.setAttribute("data-lista", "");
      const media = matchMedia(MOVIMIENTO_LIBRE);
      const cambio = () => {
        document.documentElement.toggleAttribute("data-anim", leer());
        avisar();
      };
      oyentes.add(avisar);
      media.addEventListener("change", cambio);
      return () => {
        oyentes.delete(avisar);
        media.removeEventListener("change", cambio);
      };
    },
    leer,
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
