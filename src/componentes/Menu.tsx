"use client";

import { useEffect, useRef, useState } from "react";
import { enlaceWhatsApp, NEGOCIO, SALUDO } from "@/datos/negocio";
import { enlaceTienda } from "@/datos/tienda";
import { BotonMovimiento } from "./BotonMovimiento";
import { Logo } from "./Logo";
import s from "./Menu.module.css";
import { Muro } from "./Muro";

const PARTES = [
  { texto: "Quiénes somos", href: "#quienes-somos" },
  { texto: "Qué cocinar", href: "#cocina" },
  { texto: "Dónde estamos", href: "#contacto" },
];

const whatsapp = enlaceWhatsApp(SALUDO);

/**
 * En la computadora es una fila. Con menos ancho, el punto rojo del botón crece como el sol del logo hasta llenar
 * la pantalla, y aparece el frente del local con las partes de la página pintadas en la pared.
 */
export function Menu() {
  const [estado, setEstado] = useState<"cerrado" | "abierto" | "saliendo">("cerrado");
  const menu = useRef<HTMLElement>(null);
  const abierto = estado === "abierto";

  const cerrar = () => setEstado(document.documentElement.hasAttribute("data-anim") ? "saliendo" : "cerrado");

  useEffect(() => {
    if (!abierto) return;
    const nodo = menu.current!;
    const hoja = nodo.querySelector("#menu")!;
    const afuera = (e: Event) => {
      if (!nodo.contains(e.target as Node)) cerrar();
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      cerrar();
      nodo.querySelector("button")!.focus();
    };
    /** La página de abajo no se mueve mientras el menú está abierto. Si igual se movió, el menú se cierra. */
    const frenar = (e: Event) => {
      if (hoja.scrollHeight <= hoja.clientHeight) e.preventDefault();
    };
    document.addEventListener("focusin", afuera);
    document.addEventListener("keydown", tecla);
    addEventListener("scroll", cerrar, { passive: true });
    hoja.addEventListener("wheel", frenar, { passive: false });
    hoja.addEventListener("touchmove", frenar, { passive: false });
    return () => {
      document.removeEventListener("focusin", afuera);
      document.removeEventListener("keydown", tecla);
      removeEventListener("scroll", cerrar);
      hoja.removeEventListener("wheel", frenar);
      hoja.removeEventListener("touchmove", frenar);
    };
  }, [abierto]);

  return (
    <nav className={s.menu} aria-label="Partes de la página" ref={menu}>
      <ul className={s.fila}>
        {PARTES.map((p) => (
          <li key={p.href}>
            <a href={p.href}>{p.texto}</a>
          </li>
        ))}
        <li>
          <BotonMovimiento className={s.quitar} />
        </li>
      </ul>

      <button
        type="button"
        className={s.abrir}
        aria-expanded={abierto}
        aria-controls="menu"
        onClick={() => (abierto ? cerrar() : setEstado("abierto"))}
      >
        {abierto ? "Cerrar" : "Menú"}
      </button>
      {estado !== "cerrado" && (
        <div
          id="menu"
          className={s.hoja}
          data-saliendo={estado === "saliendo" || undefined}
          onAnimationEnd={(e) => {
            if (estado === "saliendo" && e.target === e.currentTarget) setEstado("cerrado");
          }}
        >
          <Muro hiladas={3} className={s.frente}>
            <a className={s.logo} href="#inicio" aria-label="Ir al principio" onClick={cerrar}>
              <Logo />
            </a>
            <ul className={s.partes}>
              {PARTES.map((p, i) => (
                <li key={p.href} className="pintado" data-pinta="">
                  <a className="pincelada" href={p.href} style={{ "--i": i } as React.CSSProperties} onClick={cerrar}>
                    {p.texto}
                  </a>
                </li>
              ))}
            </ul>
            <div className={s.zocalo}>
              <p>
                {NEGOCIO.direccion && `${NEGOCIO.direccion}, `}
                {NEGOCIO.localidad}. Martes a domingo.
              </p>
              <a className="boton claro" href={enlaceTienda()}>
                Comprar online
              </a>
              <div>
                {whatsapp && (
                  <a className="enlace" href={whatsapp} target="_blank" rel="noreferrer">
                    WhatsApp
                  </a>
                )}
                <span onClick={cerrar}>
                  <BotonMovimiento />
                </span>
              </div>
            </div>
          </Muro>
        </div>
      )}
    </nav>
  );
}
