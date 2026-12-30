"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { enlaceWhatsApp } from "@/datos/negocio";
import { MOSTRAR_PRECIOS } from "@/datos/tienda";
import { decir, pesos } from "@/lib/cantidades";
import { useMedia } from "@/lib/movimiento";
import type { Producto } from "@/lib/reos";
import { mandarPedido } from "./acciones";
import s from "./Papel.module.css";

export type Renglon = { producto: Producto; cantidad: number };

type Props = {
  renglones: Renglon[];
  recibe: boolean;
  minimo: number;
  alTerminar: () => void;
};

/** Con menos renglones que estos, el resto del papel queda rayado y en blanco. */
const RAYAS = 5;

const cuesta = ({ producto, cantidad }: Renglon) => (producto.precio ?? 0) * cantidad;

/** El papel del pedido: se va escribiendo con lapicera a medida que se elige, y al final se manda a REOS. */
export function Papel({ renglones, recibe, minimo, alTerminar }: Props) {
  const papel = useRef<HTMLElement>(null);
  const formulario = useRef<HTMLFormElement>(null);
  const [paso, setPaso] = useState<"lista" | "datos" | "listo">("lista");
  const [abierto, setAbierto] = useState(false);
  const [entrega, setEntrega] = useState("retiro");
  const [error, setError] = useState("");
  const [hecho, setHecho] = useState({ nombre: "", numero: 0, mensaje: "" });
  const [mandando, mandar] = useTransition();
  const angosta = useMedia("(max-width: 999px)");

  const anotados = renglones.filter((r) => r.cantidad);
  const total = anotados.reduce((suma, r) => suma + cuesta(r), 0);
  const falta = minimo - total;
  const ultimo = anotados.at(-1);
  const tapa = abierto && angosta;

  // Abierto en el celular ocupa toda la pantalla: lo de atrás no se mueve ni se puede tocar.
  useEffect(() => {
    if (!tapa) return;
    const atras = [papel.current!.previousElementSibling, ...document.querySelectorAll("main > :first-child, main > nav")];
    const cerrar = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    atras.forEach((n) => n?.setAttribute("inert", ""));
    document.documentElement.style.overflow = "hidden";
    addEventListener("keydown", cerrar);
    return () => {
      atras.forEach((n) => n?.removeAttribute("inert"));
      document.documentElement.style.overflow = "";
      removeEventListener("keydown", cerrar);
    };
  }, [tapa]);

  /** El pedido escrito para WhatsApp, con los datos que ya se hayan completado. */
  function mensaje(numero?: number) {
    const datos = formulario.current && new FormData(formulario.current);
    const dato = (clave: string) => String(datos?.get(clave) ?? "").trim();
    return [
      numero ? `Hola Carnicería Ester, hice el pedido Nº ${numero} en la página:` : "Hola Carnicería Ester, quiero hacer este pedido:",
      ...anotados.map((r) => `- ${decir(r.producto.unidad, r.cantidad)} de ${r.producto.nombre}${MOSTRAR_PRECIOS ? ` (${pesos(cuesta(r))})` : ""}`),
      ...(MOSTRAR_PRECIOS ? [`Total aproximado: ${pesos(total)}`] : []),
      ...(dato("nombre") ? [`A nombre de ${dato("nombre")}.`] : []),
      ...(entrega === "delivery" && dato("domicilio") ? [`Para llevar a ${dato("domicilio")}.`] : []),
      ...(dato("notas") ? [dato("notas")] : []),
    ].join("\n");
  }

  const irA = (cual: typeof paso) => {
    setPaso(cual);
    setError("");
    papel.current!.querySelector("[data-hoja]")!.scrollTop = 0;
  };

  function confirmar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (mandando) return;
    const datos = new FormData(e.currentTarget);
    const dato = (clave: string) => String(datos.get(clave) ?? "");
    setError("");
    mandar(async () => {
      const respuesta = await mandarPedido({
        nombre: dato("nombre"),
        telefono: dato("telefono"),
        entrega,
        domicilio: dato("domicilio"),
        pago: dato("pago"),
        notas: dato("notas"),
        items: anotados.map((r) => ({ id: r.producto.id, cantidad: r.cantidad })),
      }).catch(() => ({ error: "Se cortó la conexión y no sabemos si el pedido llegó. Mandalo por WhatsApp: ya está escrito." }));
      if ("error" in respuesta) {
        setError(respuesta.error);
        return;
      }
      setHecho({ nombre: dato("nombre").trim(), numero: respuesta.numero, mensaje: mensaje(respuesta.numero) });
      irA("listo");
      alTerminar();
    });
  }

  /** El mensaje se arma al tocarlo, con lo que esté escrito en ese momento. */
  const porWhatsApp = (clase: string, texto: string) => (
    <a
      className={clase}
      href={enlaceWhatsApp(mensaje())!}
      target="_blank"
      rel="noreferrer"
      onClick={(e) => (e.currentTarget.href = enlaceWhatsApp(mensaje())!)}
    >
      {texto}
    </a>
  );

  return (
    <aside className={s.papel} data-abierto={tapa || undefined} aria-label="Tu pedido" ref={papel}>
      <button type="button" className={s.asoma} aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
        {/* Lo último que se anotó, para que se vea escribir aunque el papel esté cerrado. */}
        <span className={s.ultimo} key={ultimo && !abierto ? ultimo.producto.id + ultimo.cantidad : ""}>
          {abierto || !ultimo ? "Tu pedido" : `${decir(ultimo.producto.unidad, ultimo.cantidad)} de ${ultimo.producto.nombre}`}
        </span>
        <span className={s.ver}>{abierto ? "Seguir eligiendo" : `Ver mi lista${anotados.length ? ` (${anotados.length})` : ""}`}</span>
      </button>

      <div className={s.hoja} data-hoja>
        {paso === "listo" ? (
          <div className={s.listo}>
            <p className={s.sello}>Recibido</p>
            <h2>¡Gracias, {hecho.nombre}!</h2>
            <p>
              Tu pedido es el <strong>Nº {hecho.numero}</strong> y ya está en la carnicería.
            </p>
            <a className="enlace" href={enlaceWhatsApp(hecho.mensaje)!} target="_blank" rel="noreferrer">
              Avisar también por WhatsApp
            </a>
            <button
              type="button"
              className="enlace"
              onClick={() => {
                irA("lista");
                setAbierto(false);
              }}
            >
              Hacer otro pedido
            </button>
          </div>
        ) : (
          <>
            <div hidden={paso !== "lista"}>
              <h2>Mi pedido</h2>
              <ul className={s.renglones}>
                {renglones.map((r) => (
                  <li key={r.producto.id} data-tachado={!r.cantidad || undefined}>
                    <span className={s.que}>
                      <span key={r.cantidad || "tachado"}>
                        {r.cantidad ? `${decir(r.producto.unidad, r.cantidad)} de ` : ""}
                        {r.producto.nombre}
                      </span>
                    </span>
                    {MOSTRAR_PRECIOS && r.cantidad > 0 && <span key={r.cantidad}>{pesos(cuesta(r))}</span>}
                  </li>
                ))}
                {Array.from({ length: Math.max(0, RAYAS - renglones.length) }, (_, i) => (
                  <li key={i} aria-hidden="true" />
                ))}
              </ul>
              {anotados.length ? (
                <>
                  {MOSTRAR_PRECIOS ? (
                    <>
                      <p className={s.total}>
                        Total <strong key={total}>{pesos(total)}</strong>
                      </p>
                      <p className={s.nota}>Es aproximado: el total justo sale de la balanza.</p>
                    </>
                  ) : (
                    <p className={s.nota}>El precio se confirma en la carnicería.</p>
                  )}
                  {recibe && falta > 0 && <p className={s.nota}>El pedido mínimo es de {pesos(minimo)}: te faltan {pesos(falta)}.</p>}
                  {recibe ? (
                    <button type="button" className="boton" disabled={falta > 0} onClick={() => irA("datos")}>
                      Hacer el pedido
                    </button>
                  ) : (
                    porWhatsApp("boton", "Pedir por WhatsApp")
                  )}
                </>
              ) : (
                <p className={s.nota}>Todavía no anotaste nada. Tocá “Agregar” en lo que quieras llevar.</p>
              )}
            </div>

            {recibe && (
              <form ref={formulario} hidden={paso !== "datos"} onSubmit={confirmar}>
                <h2>¿Para quién es?</h2>
                <label>
                  Tu nombre
                  <input name="nombre" autoComplete="name" required minLength={2} maxLength={100} />
                </label>
                <label>
                  Tu teléfono, con característica
                  <input
                    name="telefono"
                    type="tel"
                    autoComplete="tel"
                    required
                    maxLength={25}
                    onChange={(e) => {
                      const numeros = e.target.value.replace(/\D/g, "").length;
                      e.target.setCustomValidity(numeros >= 8 && numeros <= 15 ? "" : "Escribí el número completo, con la característica.");
                    }}
                  />
                </label>
                <fieldset>
                  <legend>¿Cómo lo recibís?</legend>
                  {[
                    ["retiro", "Lo paso a buscar"],
                    ["delivery", "Me lo llevan"],
                  ].map(([valor, texto]) => (
                    <label key={valor}>
                      <input type="radio" name="entrega" value={valor} checked={entrega === valor} onChange={() => setEntrega(valor)} />
                      {texto}
                    </label>
                  ))}
                </fieldset>
                {entrega === "delivery" && (
                  <label>
                    Dirección y pueblo
                    <input name="domicilio" autoComplete="street-address" required minLength={5} maxLength={255} />
                  </label>
                )}
                <fieldset>
                  <legend>¿Cómo pagás?</legend>
                  {[
                    ["efectivo", "Efectivo"],
                    ["transferencia", "Transferencia"],
                    ["acordar", "Lo arreglamos después"],
                  ].map(([valor, texto]) => (
                    <label key={valor}>
                      <input type="radio" name="pago" value={valor} defaultChecked={valor === "efectivo"} />
                      {texto}
                    </label>
                  ))}
                </fieldset>
                <label>
                  ¿Algo más? (si querés)
                  <input name="notas" maxLength={500} placeholder="El vacío, en dos pedazos" />
                </label>
                {MOSTRAR_PRECIOS && (
                  <p className={s.total}>
                    Total <strong>{pesos(total)}</strong>
                  </p>
                )}
                <div role="alert">{error && <p className={s.error}>{error}</p>}</div>
                <button type="submit" className="boton" disabled={mandando || !anotados.length}>
                  {mandando ? "Mandando…" : "Mandar el pedido"}
                </button>
                <div className={s.pie}>
                  <button type="button" className="enlace" onClick={() => irA("lista")}>
                    Volver a la lista
                  </button>
                  {porWhatsApp("enlace", "Mandarlo por WhatsApp")}
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
