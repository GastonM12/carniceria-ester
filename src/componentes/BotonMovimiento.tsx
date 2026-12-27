"use client";

import type { MouseEvent } from "react";
import { elegirMovimiento, useMovimiento } from "@/lib/movimiento";

/** Para el que prefiere la página quieta (o la quiere en movimiento y su aparato la frena). */
export function BotonMovimiento({ className = "" }: { className?: string }) {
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
    <button type="button" className={`enlace ${className}`} onClick={cambiar}>
      {movimiento ? "Dejar la página quieta" : "Poner la página en movimiento"}
    </button>
  );
}
