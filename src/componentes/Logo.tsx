import { CARNICERIA, ESTER, LEMA, VACA } from "@/datos/logo";

const INICIO = VACA[0][0].join(" ");
const CARA = VACA.slice(1)
  .map((tramo) => `C${tramo.map((p) => p.join(" ")).join(" ")}`)
  .join("");

/** Disco con la media cabeza calada, tal cual el manual. Centro (0,0), radio 100. */
const DISCO_CALADO = `M${INICIO}${CARA}A100 100 0 1 0 ${INICIO}Z`;

const letras = [...CARNICERIA, ...ESTER, ...LEMA].map((l, i) => <path key={i} d={l.d} />);

/** El logo del manual sobre una etiqueta redonda del color de la cal. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="-108 -108 216 216" className={className} aria-hidden="true">
      <circle r={107.5} fill="var(--cal)" />
      <path d={DISCO_CALADO} fill="var(--brasa)" />
      <g fill="var(--cal)">{letras}</g>
    </svg>
  );
}

/** El logo como sol: el disco con las letras caladas, para que por ahí se vea el cielo. */
export function Sol({ className, conLogo }: { className?: string; conLogo?: boolean }) {
  return (
    <svg viewBox="-100 -100 200 200" className={className} data-sol>
      {conLogo ? <path d={DISCO_CALADO + [...CARNICERIA, ...ESTER, ...LEMA].map((l) => l.d).join("")} fillRule="evenodd" /> : <circle r={100} />}
    </svg>
  );
}
