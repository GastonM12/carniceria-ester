import { Logo } from "./Logo";
import { Muro } from "./Muro";
import s from "./PaginaCorta.module.css";
import { Pintado } from "./Pintado";

type Props = {
  /** El título, en los pedazos en que se pinta. */
  titulo: string[];
  /** Una ventana con comida, si hace falta. */
  ventana?: React.ReactNode;
  children: React.ReactNode;
};

/** Una página de un solo mensaje, pintada en el frente del local: el título en la pared y lo demás en el zócalo. */
export function PaginaCorta({ titulo, ventana, children }: Props) {
  return (
    <main>
      <Muro hiladas={3} className={s.pagina}>
        <a className={s.logo} href="/" aria-label="Carnicería Ester, volver al inicio">
          <Logo />
        </a>
        <div className={s.pared} data-recorta>
          {ventana}
          <Pintado como="h1" className={s.titulo} partes={titulo} />
        </div>
        <div className={s.zocalo}>{children}</div>
      </Muro>
    </main>
  );
}
