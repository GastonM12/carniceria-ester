import { FotosVivas } from "@/cocina/FotosVivas";
import { Foto } from "@/componentes/Foto";
import type { Fuego } from "@/datos/cortes";
import type { IdFoto } from "@/datos/fotos";
import { enlaceTienda } from "@/datos/tienda";
import s from "./Cocina.module.css";

type Tira = {
  categoria: Fuego | "listos";
  nombre: string;
  detalle: string;
  foto: IdFoto;
  /** Qué punto de la foto queda en el medio, y cuánto se la agranda. */
  x: number;
  y: number;
  ancho: number;
  /** Sin humo ni vapor: están hechos a medida de cada foto. Al cambiar una, va `quieta: true`. */
  quieta?: boolean;
};

const TIRAS: Tira[] = [
  { categoria: "parrilla", nombre: "Parrilla", detalle: "Asado, vacío, matambre", foto: "fuego", x: 0.56, y: 0.62, ancho: 58 },
  { categoria: "horno", nombre: "Horno", detalle: "Tapa de asado, colita, peceto", foto: "horno", x: 0.46, y: 0.5, ancho: 50 },
  { categoria: "olla", nombre: "Olla", detalle: "Osobuco, falda, paleta", foto: "olla", x: 0.7, y: 0.18, ancho: 60 },
  { categoria: "listos", nombre: "Milanesas", detalle: "Caseras, y hamburguesas", foto: "milanesa", x: 0.7, y: 0.75, ancho: 86 },
];

const ANCHOS = [640, 960, 1200, 1440, 1900];

/**
 * Cuatro fotos, cuatro maneras de cocinar. Cada una lleva a la tienda con esa categoría.
 * Van en tres capas: las fotos, lo que se mueve en ellas y, arriba de todo, los nombres.
 */
export function Cocina() {
  return (
    <section id="cocina" className={s.lugar} aria-labelledby="titulo-cocina">
      <div className={s.cocina}>
        <header className={s.cabeza}>
          <h2 id="titulo-cocina" className="sube">
            ¿Qué cocinás hoy?
          </h2>
          <p className="sube">Tocá una foto y te llevamos a la tienda.</p>
        </header>
        <div className={s.mesada} data-recorta>
          <div className={s.fotos}>
            {TIRAS.map((t, k) => (
              <div
                key={t.categoria}
                className={s.foto}
                data-foto={t.quieta ? "" : t.categoria}
                data-recorta
                style={{ "--k": k, "--x": t.x, "--y": t.y, "--ancho": t.ancho } as React.CSSProperties}
              >
                <Foto id={t.foto} alt="" sizes={`(max-width: 767px) 70vw, ${Math.min(t.ancho, 75)}vw`} anchos={ANCHOS} animada />
              </div>
            ))}
          </div>
          <FotosVivas className={s.vivas} />
          <ul className={s.tiras}>
            {TIRAS.map((t, k) => (
              <li key={t.categoria} className={s.tira} style={{ "--k": k } as React.CSSProperties}>
                <a href={enlaceTienda({ categoria: t.categoria })}>
                  <strong>{t.nombre}</strong>
                  <span>{t.detalle}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
