import { Fragment } from "react";

type Props = {
  /** El texto, en los pedazos en que lo pinta el pincel: uno por pincelada. */
  partes: string[];
  como?: "h1" | "h2" | "p";
  id?: string;
  className?: string;
};

/** Un título pintado en la pared. */
export function Pintado({ partes, como: Marca = "h2", id, className = "" }: Props) {
  return (
    <Marca id={id} className={`pintado ${className}`} data-pinta="">
      {partes.map((parte, i) => (
        <Fragment key={parte}>
          {i > 0 && " "}
          <span className="pincelada" style={{ "--i": i } as React.CSSProperties}>
            {parte}
          </span>
        </Fragment>
      ))}
    </Marca>
  );
}
