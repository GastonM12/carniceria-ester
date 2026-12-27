/**
 * El plato del corte elegido viaja desde la lista hasta la página de la tienda.
 * Lo mueve el navegador ("view-transition-name: plato", en globals.css); acá se le dice cuál es.
 */
const CLAVE = "plato";

/** Se llama al tocar un corte. Viaja solo si su plato está a la vista: en el celular, casi siempre hay otro del grupo. */
export function llevarPlato(enlace: Element, foto: string) {
  const ventana = [...enlace.closest("section")!.querySelectorAll(`[data-ventana="${foto}"]`)].find((v) => {
    const caja = v.getBoundingClientRect();
    return caja.width > 0 && caja.bottom > 0 && caja.top < innerHeight;
  });
  document.querySelector("[data-viaja]")?.removeAttribute("data-viaja");
  ventana?.setAttribute("data-viaja", "");
  try {
    if (ventana) sessionStorage.setItem(CLAVE, "1");
    else sessionStorage.removeItem(CLAVE);
  } catch {}
}

/** Corre en la tienda antes de pintar: si viene un plato en camino, su ventana ya lo espera abierta. */
export const RECIBIR_PLATO = `try{if(sessionStorage.getItem("${CLAVE}")){sessionStorage.removeItem("${CLAVE}");
if("onpagereveal" in window&&document.documentElement.hasAttribute("data-anim"))document.documentElement.setAttribute("data-trae","")}}catch(e){}`;
