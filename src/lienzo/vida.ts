/** Si nadie toca nada, a los tantos segundos todo se calma y la página deja de gastar batería. */
const CALMA = 45;
/** Unos 30 cuadros por segundo alcanzan para el viento, las nubes y el humo. */
const CADA = 31;

/**
 * Llama a `pintar` mientras haya vida, con los segundos que pasaron y la fuerza (0 a 1).
 * Al calmarse no se corta de golpe: el tiempo se va frenando. Con cualquier movimiento de la persona arranca de nuevo.
 */
export function vivir(pintar: () => void, alCostar?: () => void) {
  let cuadro = 0;
  let prendida = false;
  let antes = 0;
  let pinto = 0;
  let toco = 0;
  let demora = 16;
  let lentos = 0;

  const paso = (ahora: number) => {
    cuadro = 0;
    const pasaron = Math.min(100, ahora - antes);
    antes = ahora;
    demora += (pasaron - demora) * 0.06;
    // Si el aparato no llega a dibujar a tiempo, se le alivia el trabajo.
    if (demora > 27 && ++lentos > 20) {
      lentos = -40;
      demora = 16;
      alCostar?.();
    }
    const activo = ahora - toco < CALMA * 1000;
    vida.fuerza = Math.max(0, Math.min(1, vida.fuerza + (activo ? pasaron / 1400 : -pasaron / 3500)));
    vida.t += (pasaron / 1000) * vida.fuerza;
    if (vida.apuro || ahora - pinto >= CADA) {
      pinto = ahora;
      pintar();
    }
    if (activo || vida.fuerza > 0) seguir();
  };
  const seguir = () => {
    if (prendida) cuadro ||= requestAnimationFrame(paso);
  };
  const tocar = () => {
    toco = performance.now();
    if (!cuadro) antes = toco;
    seguir();
  };
  const GESTOS = ["scroll", "pointermove", "pointerdown", "keydown"] as const;

  const vida = {
    t: 0,
    fuerza: 0,
    /** Mientras algo se mueve rápido, se pintan todos los cuadros. */
    apuro: false,
    /** Lo llama quien haya pintado por su cuenta, para no pintar dos veces. */
    pintado: () => void (pinto = performance.now()),
    empezar() {
      if (prendida) return;
      prendida = true;
      demora = 16;
      for (const g of GESTOS) addEventListener(g, tocar, { passive: true });
      tocar();
    },
    parar() {
      prendida = false;
      cancelAnimationFrame(cuadro);
      cuadro = 0;
      for (const g of GESTOS) removeEventListener(g, tocar);
    },
  };
  return vida;
}
