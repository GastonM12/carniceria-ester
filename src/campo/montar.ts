import { Escena, type Disco, type Marcas } from "./escena";

/** Dónde puso el CSS a un disco, medido desde el marco de la escena. */
export function discoDe(marco: Element, e: Element): Disco {
  const m = marco.getBoundingClientRect();
  const c = e.getBoundingClientRect();
  return { x: c.left - m.left + c.width / 2, y: c.top - m.top + c.height / 2, r: c.width / 2 };
}

/**
 * Cuando la foto termina de cargar, el lienzo la toma en el mismo lugar y sigue él.
 * Sin WebGL, o si la foto no carga, queda la foto quieta.
 * `acomodar` se llama al empezar, cuando el lienzo está listo y cada vez que cambia la pantalla. Sin lienzo recibe null.
 * `antes` se llama con todo listo, justo antes del cambio, y puede hacerlo esperar.
 */
export function montar(
  marco: HTMLElement,
  marcas: Marcas,
  acomodar: (escena: Escena | null) => void,
  antes: () => Promise<unknown> | undefined,
) {
  const lienzo = marco.querySelector("canvas")!;
  const foto = marco.querySelector("img")!;
  let escena: Escena | null = null;
  let vigente = true;

  const medir = () => {
    escena?.medir();
    acomodar(escena);
  };
  const rendirse = () => {
    if (!vigente) return;
    escena = null;
    marco.removeAttribute("data-viva");
    acomodar(null);
  };
  const empezar = async () => {
    try {
      const nueva = await Escena.crear(lienzo, marcas, foto);
      if (vigente) await antes();
      if (!vigente) return nueva.soltar();
      escena = nueva;
      medir();
      marco.setAttribute("data-viva", "");
    } catch {
      rendirse();
    }
  };
  // Los celulares a veces le sacan la placa a la página cuando queda atrás, y se la devuelven al volver.
  const perder = (e: Event) => {
    e.preventDefault();
    rendirse();
  };
  const tamanio = new ResizeObserver(medir);
  tamanio.observe(marco);
  lienzo.addEventListener("webglcontextlost", perder);
  lienzo.addEventListener("webglcontextrestored", empezar);
  empezar();

  return () => {
    vigente = false;
    escena?.soltar();
    tamanio.disconnect();
    lienzo.removeEventListener("webglcontextlost", perder);
    lienzo.removeEventListener("webglcontextrestored", empezar);
    marco.removeAttribute("data-viva");
  };
}
