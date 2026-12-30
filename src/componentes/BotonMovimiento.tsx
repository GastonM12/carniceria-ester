"use client";

import type { MouseEvent } from "react";
import { elegirMovimiento, useMovimiento } from "@/lib/movimiento";

/** Quita las animaciones, o las vuelve a poner. */
export function BotonMovimiento({ className = "enlace" }: { className?: string }) {
  const movimiento = useMovimiento();

  const cambiar = ({ currentTarget: boton }: MouseEvent<HTMLButtonElement>) => {
    const antes = boton.getBoundingClientRect().top;
    elegirMovimiento(!movimiento);
    // La página cambia de largo: se acomoda para que el botón quede donde estaba.
    requestAnimationFrame(() => {
      if (boton.offsetParent) scrollBy({ top: boton.getBoundingClientRect().top - antes, behavior: "instant" });
    });
  };

  return (
    <button type="button" className={className} onClick={cambiar}>
      {movimiento ? "Quitar animaciones" : "Poner animaciones"}
    </button>
  );
}
