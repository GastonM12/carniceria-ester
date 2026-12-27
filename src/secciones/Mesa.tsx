import { Pintado } from "@/componentes/Pintado";
import { MEDIOS_DE_PAGO, PUEBLOS } from "@/datos/negocio";
import s from "./Mesa.module.css";

const enSerie = (cosas: readonly string[], y: string) => `${cosas.slice(0, -1).join(", ")} ${y} ${cosas.at(-1)}`;
const pagos = MEDIOS_DE_PAGO.map((m, i) => (i === 0 || m === "Mercado Pago" ? m : m.toLowerCase()));

const SERVICIOS = [
  { titulo: "Encargalo con tiempo", texto: "El día que lo necesitás te está esperando." },
  { titulo: "Pasalo a buscar o te lo llevamos", texto: `${enSerie([...PUEBLOS, "la zona rural"], "y")}.` },
  { titulo: "Pagalo como quieras", texto: `${enSerie(pagos, "o")}.` },
];

/** Cómo trabajan, pintado en la misma pared. */
export function Mesa() {
  return (
    <section className={s.mesa} aria-labelledby="titulo-mesa">
      <Pintado id="titulo-mesa" className={s.titulo} partes={["Vos poné", "la mesa."]} />
      <ul className={s.servicios}>
        {SERVICIOS.map((x, i) => (
          <li key={x.titulo} className="pintado" data-pinta="">
            <div className="pincelada" style={{ "--i": i } as React.CSSProperties}>
              <h3>{x.titulo}</h3>
              <p>{x.texto}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
