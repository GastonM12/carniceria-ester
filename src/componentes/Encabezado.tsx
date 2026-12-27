"use client";

import { useEffect, useState } from "react";
import { enlaceTienda } from "@/datos/tienda";
import { alMover } from "@/lib/avance";
import s from "./Encabezado.module.css";
import { Logo } from "./Logo";

const ENLACES = [
  { texto: "Quiénes somos", href: "#quienes-somos" },
  { texto: "Qué cocinar", href: "#cocina" },
  { texto: "Dónde estamos", href: "#contacto" },
];

/**
 * El botón de comprar acompaña toda la página y se esconde cuando ya hay otro a la vista.
 * El logo chico no está cuando el grande hace de sol. Después se corre mientras se baja, para no tapar los títulos.
 */
export function Encabezado() {
  const [sobra, setSobra] = useState(true);
  const [bajando, setBajando] = useState(false);
  const [grande, setGrande] = useState(true);

  useEffect(() => {
    let antes = scrollY;
    return alMover((y, alto) => {
      if (y < alto * 0.4) setBajando(false);
      else if (Math.abs(y - antes) < 6) return;
      else setBajando(y > antes);
      antes = y;
    });
  }, []);

  useEffect(() => {
    /** Avisa si en la pantalla hay alguno de los elementos con esa marca. */
    const mirar = (marca: string, avisar: (hay: boolean) => void) => {
      const aLaVista = new Set<Element>();
      const vista = new IntersectionObserver((entradas) => {
        for (const e of entradas) aLaVista[e.isIntersecting ? "add" : "delete"](e.target);
        avisar(aLaVista.size > 0);
      });
      document.querySelectorAll(marca).forEach((e) => vista.observe(e));
      return vista;
    };
    const vistas = [mirar("[data-compra]", setSobra), mirar("[data-logo-grande]", setGrande)];
    return () => vistas.forEach((v) => v.disconnect());
  }, []);

  return (
    <header className={s.encabezado}>
      <a
        className={s.logo}
        data-escondido={bajando || grande || undefined}
        href="#inicio"
        aria-label="Carnicería Ester, ir al principio"
      >
        <Logo />
      </a>
      <nav className={s.enlaces} aria-label="Partes de la página">
        {ENLACES.map((e) => (
          <a key={e.href} href={e.href}>
            {e.texto}
          </a>
        ))}
      </nav>
      <a className={`boton ${s.comprar}`} href={enlaceTienda()} data-sobra={sobra || undefined}>
        Comprar online
      </a>
    </header>
  );
}
