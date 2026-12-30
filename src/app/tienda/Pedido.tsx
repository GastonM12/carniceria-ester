"use client";

import { useEffect, useRef, useState } from "react";
import { decir, pesos, restar, sumar } from "@/lib/cantidades";
import { useMovimiento } from "@/lib/movimiento";
import type { Producto } from "@/lib/reos";
import { Papel, type Renglon } from "./Papel";
import s from "./tienda.module.css";

export type Grupo = { id: string; titulo: string; productos: Producto[] };

type Props = { grupos: Grupo[]; recibe: boolean; minimo: number };

/** Donde queda guardado lo anotado, por si la persona vuelve a la página principal. Solo productos y cantidades. */
const CLAVE = "pedido";
/** Lo que tarda en tacharse un renglón antes de irse del papel. */
const TACHAR = 650;

/** La pizarra con los precios y, al lado, el papel. En el celular el papel asoma abajo y se abre al tocarlo. */
export function Pedido({ grupos, recibe, minimo }: Props) {
  const movimiento = useMovimiento();
  // En el orden en que se eligieron. Con cantidad 0, el renglón se está tachando.
  const [renglones, setRenglones] = useState<Renglon[]>([]);
  const [aviso, setAviso] = useState("");
  const leido = useRef(false);

  useEffect(() => {
    const productos = new Map(grupos.flatMap((g) => g.productos).map((p) => [p.id, p]));
    try {
      const guardado: [string, number][] = JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
      // Los precios son los de hoy, y lo que ya no está en REOS se va de la lista.
      const siguen = guardado.flatMap(([id, cantidad]) => {
        const producto = productos.get(id);
        return producto && cantidad > 0 ? [{ producto, cantidad }] : [];
      });
      if (siguen.length) setRenglones(siguen);
    } catch {}
  }, [grupos]);

  useEffect(() => {
    // La primera vez todavía no se leyó lo guardado: no hay que pisarlo.
    if (!leido.current) {
      leido.current = true;
      return;
    }
    try {
      localStorage.setItem(CLAVE, JSON.stringify(renglones.filter((r) => r.cantidad).map((r) => [r.producto.id, r.cantidad])));
    } catch {}
  }, [renglones]);

  const cuanto = (id: string) => renglones.find((r) => r.producto.id === id)?.cantidad ?? 0;

  function anotar(producto: Producto, cantidad: number) {
    setAviso(cantidad ? `Anotado: ${decir(producto.unidad, cantidad)} de ${producto.nombre}` : `Tachado: ${producto.nombre}`);
    setRenglones((hay) =>
      hay.some((r) => r.producto.id === producto.id)
        ? hay.map((r) => (r.producto.id === producto.id ? { producto, cantidad } : r))
        : [...hay, { producto, cantidad }],
    );
    if (!cantidad) setTimeout(() => setRenglones((hay) => hay.filter((r) => r.cantidad)), movimiento ? TACHAR : 0);
  }

  return (
    <>
      <nav className={s.rubros} aria-label="Qué hay">
        <ul>
          {grupos.map((g) => (
            <li key={g.id}>
              <a href={`#${g.id}`}>{g.titulo}</a>
            </li>
          ))}
        </ul>
      </nav>
      <div className={s.tablero}>
        <div className={s.pizarra}>
          {grupos.map((g) => (
            <section key={g.id} id={g.id} aria-labelledby={`t-${g.id}`}>
              <h2 id={`t-${g.id}`}>{g.titulo}</h2>
              <ul>
                {g.productos.map((p) => {
                  const hay = cuanto(p.id);
                  return (
                    <li key={p.id} data-anotado={hay > 0 || undefined}>
                      <span className={s.nombre}>{p.nombre}</span>
                      {p.precio && (
                        <span className={s.precio}>
                          <strong>{pesos(p.precio)}</strong> {p.unidad === "kilo" ? "el kilo" : "cada uno"}
                        </span>
                      )}
                      <span className={s.cuanto}>
                        {hay > 0 && (
                          <>
                            <button
                              type="button"
                              className={s.menos}
                              aria-label={`Menos ${p.nombre}`}
                              onClick={(e) => {
                                const queda = restar(p.unidad, hay);
                                // Al llegar a cero este botón desaparece: el teclado sigue en el de agregar.
                                if (!queda) (e.currentTarget.parentElement!.lastElementChild as HTMLElement).focus();
                                anotar(p, queda);
                              }}
                            >
                              −
                            </button>
                            <span>{decir(p.unidad, hay)}</span>
                          </>
                        )}
                        <button
                          key="mas"
                          type="button"
                          className={hay ? s.mas : s.agregar}
                          aria-label={hay ? `Más ${p.nombre}` : `Agregar ${p.nombre}`}
                          onClick={() => anotar(p, sumar(p.unidad, hay))}
                        >
                          {hay ? "+" : "Agregar"}
                        </button>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
        <Papel renglones={renglones} recibe={recibe} minimo={minimo} alTerminar={() => setRenglones([])} />
      </div>
      <p className={s.oculto} role="status">
        {aviso}
      </p>
    </>
  );
}
