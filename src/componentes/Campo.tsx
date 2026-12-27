import s from "./Campo.module.css";
import { Foto } from "./Foto";
import { Sol } from "./Logo";

/**
 * El campo quieto: cielo, sol y la foto encima, multiplicada, para que las vacas tapen al sol.
 * Es lo primero que se ve, y lo único cuando la página no se mueve.
 */
export function Campo({ hora, conLogo, primera }: { hora: "tarde" | "ocaso"; conLogo?: boolean; primera?: boolean }) {
  return (
    <div className={s.campo} data-hora={hora} data-campo data-recorta aria-hidden="true">
      <div className={s.cielo} data-recorta>
        <Sol className={s.sol} conLogo={conLogo} />
      </div>
      <Foto
        id="campo"
        alt=""
        className={s.foto}
        data-foto=""
        sizes="(max-aspect-ratio: 1/1) 84vh, 130vw"
        anchos={[900, 1200, 1600, 2000, 2560]}
        animada
        loading={primera ? "eager" : "lazy"}
        fetchPriority={primera ? "high" : undefined}
      />
    </div>
  );
}

/** Las mismas medidas del campo a la hora del ocaso, sin dibujo: hasta ahí lleva el lienzo a la foto y al sol. */
export const Llegada = ({ className }: { className?: string }) => (
  <div className={`${s.campo} ${s.medida} ${className}`} data-hora="ocaso" aria-hidden="true">
    <i className={s.foto} data-llegada />
    <i className={s.sol} data-poniente />
  </div>
);
