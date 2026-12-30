import { CARNICERIA, ESTER, LEMA, VACA } from "@/datos/logo";
import { mezcla } from "@/lib/cuentas";
import { Lienzo, traerFoto } from "@/lienzo/lienzo";
import { CAMPO } from "./sombreador";

export type Punto = { x: number; y: number };
export type Disco = { x: number; y: number; r: number };
type Caja = { x: number; y: number; ancho: number; alto: number };

/** La vaca de la derecha: hacia ella va la cámara. */
const DESTINO = 0.884;
/** Cuánto avanza la cámara por el campo, además de acercar la foto. */
const AVANZA = 0.95;
/** El pecho de esa vaca en la foto: su parte más oscura, por donde entra la cámara al final. */
const PECHO = { x: 0.896, y: 0.562 };
/** A qué distancia del horizonte pisa, que es lo que dice cuánto se mueve (VACAS y HZ, en el sombreador). */
const HORIZONTE = 0.515;
const LEJOS = 0.168;
/** Cuánto ocupa lo oscuro del pecho, en partes de la foto. */
const SOMBRA = { ancho: 0.07, alto: 0.09 };

export type Momento = {
  sol: Disco;
  /** Cuánto se lee el logo calado en el sol: 1 entero, 0 nada. */
  letras: number;
  /** 0 de día, 1 con el sol en el horizonte, 2 de noche. */
  hora: number;
  /** Por dónde va la cámara: 0 donde empieza, 1 donde se pone el sol. */
  camara: number;
  /** Cuánto se ven los rayos del sol alrededor de la vaca. */
  rayos: number;
  /** Por dónde va la bandada: 0 todavía no entró, 1 ya se fue. */
  aves: number;
  /** Cuánto se encendió el resplandor del horizonte. */
  mecha: number;
  /** Cuánto se prendió la frase. */
  fuego: number;
  /** Cuántas veces se agrandó la imagen al meterse la cámara en la vaca. */
  zoom: number;
  /** En qué lugar de la pantalla está el punto en el que se mete. */
  lugar: Punto;
  /** Cuánto cubre ya la sombra de la vaca. */
  sombra: number;
  /** Cuánto se ve ya lo que sigue: 0 nada, 1 todo. */
  pasa: number;
};

/** Lo que se mueve solo, sin que nadie baje. */
export type Ambiente = {
  /** Segundos. */
  t: number;
  /** De 0 a 1. */
  viento: number;
  /** Cuánto se corrió la cámara al costado. */
  costado: number;
  /** 1 mientras amanece, 0 de tarde. */
  alba: number;
};

/** Lo que el logo le saca al disco: la media cabeza y las letras. */
function calado(lado: number) {
  const lienzo = document.createElement("canvas");
  lienzo.width = lienzo.height = lado;
  const x = lienzo.getContext("2d")!;
  x.fillRect(0, 0, lado, lado);
  x.setTransform(lado / 200, 0, 0, lado / 200, lado / 2, lado / 2);
  x.fillStyle = "#fff";
  const [[inicio], ...tramos] = VACA;
  const cara = tramos.map((t) => `C${t.map((p) => p.join(" ")).join(" ")}`).join("");
  const fin = tramos.at(-1)!.at(-1)!;
  // Del lado del borde se pasa de largo, para que no quede una línea finita.
  x.fill(new Path2D(`M${inicio.join(" ")}${cara}L-140 ${fin[1] + 40}L-140 ${inicio[1] - 40}Z`));
  for (const l of [...CARNICERIA, ...ESTER, ...LEMA]) x.fill(new Path2D(l.d));
  return lienzo;
}

/** Copia un texto de la página a un lienzo, letra por letra y en su lugar. */
function copiar(texto: HTMLElement, caja: Caja, escala: number) {
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.ceil(caja.ancho * escala);
  lienzo.height = Math.ceil(caja.alto * escala);
  const x = lienzo.getContext("2d")!;
  x.fillRect(0, 0, lienzo.width, lienzo.height);
  x.scale(escala, escala);
  x.fillStyle = "#fff";
  const { fontWeight, fontSize, fontFamily } = getComputedStyle(texto);
  x.font = `${fontWeight} ${fontSize} ${fontFamily}`;
  const { fontBoundingBoxAscent: sube, fontBoundingBoxDescent: baja } = x.measureText("a");
  const origen = texto.getBoundingClientRect();
  const letra = document.createRange();
  const recorrido = document.createTreeWalker(texto, NodeFilter.SHOW_TEXT);
  for (let n = recorrido.nextNode(); n; n = recorrido.nextNode()) {
    for (let i = 0; i < n.textContent!.length; i++) {
      letra.setStart(n, i);
      letra.setEnd(n, i + 1);
      const r = letra.getBoundingClientRect();
      x.fillText(n.textContent![i], r.left - origen.left + AIRE, r.top - origen.top + AIRE + (r.height * sube) / (sube + baja));
    }
  }
  return lienzo;
}
/** Lugar libre alrededor de la frase, para las llamas. */
const AIRE = 48;

/** Los elementos de la página que dicen dónde va cada cosa. */
export type Marcas = { foto: Element; llegada: Element; frase: HTMLElement; sol: Element };

export class Escena {
  private lienzo: Lienzo;
  private escala = 1;
  private calidad = 1;
  private cajas: [Caja, Caja] = [{ x: 0, y: 0, ancho: 1, alto: 1 }, { x: 0, y: 0, ancho: 1, alto: 1 }];
  ancho = 0;
  alto = 0;
  /** El pecho de la vaca en la pantalla, y cuánto hay que agrandarlo para que la llene. */
  pecho = { x: 0, y: 0, llena: 1 };

  private constructor(
    private canvas: HTMLCanvasElement,
    private marcas: Marcas,
  ) {
    this.lienzo = new Lienzo(canvas, CAMPO);
  }

  static async crear(canvas: HTMLCanvasElement, marcas: Marcas, foto: HTMLImageElement) {
    const escena = new Escena(canvas, marcas);
    const [traida] = await Promise.all([traerFoto(foto), escena.lienzo.lista(), document.fonts.ready]);
    escena.lienzo.textura("foto", traida);
    return escena;
  }

  /** Lee dónde puso el CSS cada cosa. */
  medir() {
    const { foto, llegada, frase, sol } = this.marcas;
    const marco = this.canvas.getBoundingClientRect();
    const cajaDe = (e: Element, aire = 0): Caja => {
      const c = e.getBoundingClientRect();
      return { x: c.left - marco.left - aire, y: c.top - marco.top - aire, ancho: c.width + aire * 2, alto: c.height + aire * 2 };
    };
    this.ancho = marco.width;
    this.alto = marco.height;
    const campo = cajaDe(llegada);
    this.cajas = [cajaDe(foto), campo];
    const cerca = 1 - AVANZA * LEJOS;
    this.pecho = {
      x: campo.x + campo.ancho * (DESTINO + (PECHO.x - DESTINO) / cerca),
      y: campo.y + campo.alto * (HORIZONTE + (PECHO.y - HORIZONTE) / cerca),
      llena: 1.15 * Math.max(marco.width / (campo.ancho * SOMBRA.ancho), marco.height / (campo.alto * SOMBRA.alto)),
    };
    this.lienzo.tamanio(marco.width, marco.height, Math.min(devicePixelRatio, 2) * this.calidad);
    const e = (this.escala = this.canvas.width / marco.width);
    this.lienzo.textura("logo", calado(Math.min(1600, Math.ceil(sol.getBoundingClientRect().width * e))));
    this.lienzo.dar("tam", this.canvas.width, this.canvas.height);

    const renglones = cajaDe(frase, AIRE);
    this.lienzo.textura("frase", copiar(frase, renglones, Math.min(e * 3, 2048 / renglones.ancho)));
    this.lienzo.dar("marco", renglones.x * e, renglones.y * e, renglones.ancho * e, renglones.alto * e);
  }

  soltar() {
    this.lienzo.soltar();
  }

  /** Para los aparatos a los que les cuesta: el mismo dibujo con menos puntos. */
  aliviar() {
    if (this.calidad < 0.6) return;
    this.calidad *= 0.78;
    this.medir();
  }

  pintar(m: Momento, { t, viento, costado, alba }: Ambiente) {
    const { lienzo, escala: e } = this;
    const [a, b] = this.cajas;
    const { camara: c } = m;
    const ancho = a.ancho * (b.ancho / a.ancho) ** c;
    // La foto se corre a la par que se agranda, así el movimiento es uno solo.
    const va = Math.abs(b.ancho - a.ancho) > 1 ? (ancho - a.ancho) / (b.ancho - a.ancho) : c;
    lienzo.dar("caja", mezcla(a.x, b.x, va) * e, mezcla(a.y, b.y, va) * e, ancho * e, ((ancho * a.alto) / a.ancho) * e);
    lienzo.dar("camara", c * AVANZA, mezcla(0.6, DESTINO, c), costado);
    lienzo.dar("sol", m.sol.x * e, m.sol.y * e, m.sol.r * e);
    // La vaca se corre con la cámara, y el punto se corre con ella.
    const corrida = (costado * LEJOS * b.ancho) / (1 - AVANZA * LEJOS);
    lienzo.dar("foco", (this.pecho.x - corrida) * e, this.pecho.y * e, m.sombra);
    lienzo.dar("zoom", (m.lugar.x - corrida / m.zoom) * e, m.lugar.y * e, m.zoom, m.pasa);
    for (const k of ["letras", "hora", "rayos", "aves", "mecha", "fuego"] as const) lienzo.dar(k, m[k]);
    lienzo.dar("t", t);
    lienzo.dar("viento", viento);
    lienzo.dar("alba", alba);
    lienzo.dibujar();
  }
}
