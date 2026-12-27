/** Lo mínimo de WebGL para pintar un rectángulo con un sombreador propio. */
import { FORMATO_FIJO } from "@/datos/fotos";

const VERTICE = `#version 300 es
in vec2 a;
out vec2 uv;
void main() {
  uv = vec2(a.x, -a.y) * .5 + .5;
  gl_Position = vec4(a, 0., 1.);
}`;

const COMUN = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
float azar(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
// El ruido sale de una foto chica con números al azar: calcularlo en cada punto hacía muy largo el programa.
uniform sampler2D granos;
float ruido(vec2 p) {
  vec2 f = fract(p);
  return textureLod(granos, (floor(p) + f * f * (3. - 2. * f) + .5) / 256., 0.).r;
}
float luz(vec3 c) { return dot(c, vec3(.3, .59, .11)); }

/** Brasas que suben: "p" va en celdas, con la altura para arriba. */
float chispas(vec2 p, float alto, float t) {
  float s = 0.;
  for (int k = 0; k < 2; k++) {
    vec2 q = p * (k == 0 ? 1. : 1.7) + float(k) * 5.3;
    float col = floor(q.x), n = azar(vec2(col, 7.7 + float(k)));
    float ciclo = t / (1.5 + 1.9 * n) + n * 13., ed = fract(ciclo), va = azar(vec2(col, floor(ciclo)));
    vec2 lugar = vec2(.5 + (va - .5) * .6 + .16 * sin(ed * 8. + n * 30.), ed * (2. - ed) * alto * (.35 + .65 * va));
    float d = distance(vec2(q.x - col, p.y * (k == 0 ? 1. : 1.7)), lugar);
    s += step(.35, va) * (1. - ed) * (smoothstep(.075, .0, d) + .35 * exp(-d * 11.));
  }
  return s;
}

`;

/**
 * Espera a que la foto cargue y la trae descomprimida en segundo plano: así pasarla a la placa no traba la página.
 * Sale de lo que el navegador ya bajó, siempre que la dirección diga el formato (ver Foto.tsx). Si no, se usa como está.
 */
export async function traerFoto(foto: HTMLImageElement): Promise<TexImageSource> {
  await foto.decode();
  if (!foto.currentSrc.includes(FORMATO_FIJO)) return foto;
  try {
    return await createImageBitmap(await (await fetch(foto.currentSrc)).blob());
  } catch {
    return foto;
  }
}

export class Lienzo {
  private gl: WebGL2RenderingContext;
  private programa: WebGLProgram;
  private piezas: WebGLShader[];
  private lugares = new Map<string, WebGLUniformLocation | null>();
  private texturas = new Map<string, { unidad: number; textura: WebGLTexture }>();

  constructor(
    readonly canvas: HTMLCanvasElement,
    fragmento: string,
  ) {
    const gl = canvas.getContext("webgl2", {
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    if (!gl) throw new Error("Sin WebGL 2");
    this.gl = gl;

    this.programa = gl.createProgram()!;
    this.piezas = [
      [gl.VERTEX_SHADER, VERTICE],
      [gl.FRAGMENT_SHADER, COMUN + fragmento],
    ].map(([tipo, codigo]) => {
      const s = gl.createShader(tipo as number)!;
      gl.shaderSource(s, codigo as string);
      gl.compileShader(s);
      gl.attachShader(this.programa, s);
      return s;
    });
    gl.linkProgram(this.programa);
  }

  /** Espera a que la placa termine de preparar el sombreador, sin trabar la página. */
  async lista() {
    const { gl, programa } = this;
    const aparte = gl.getExtension("KHR_parallel_shader_compile");
    while (aparte && !gl.isContextLost() && !gl.getProgramParameter(programa, aparte.COMPLETION_STATUS_KHR))
      await new Promise((sigue) => setTimeout(sigue, 16));
    if (!gl.getProgramParameter(programa, gl.LINK_STATUS))
      throw new Error(this.piezas.map((s) => gl.getShaderInfoLog(s)).join("") || "Se perdió la placa");
    gl.useProgram(programa);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(programa, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    this.sembrar();
  }

  /** Los números al azar que lee `ruido`. Son siempre los mismos, y se repiten cada 256. */
  private sembrar() {
    const { gl } = this;
    const granos = new Uint8Array(256 * 256);
    for (let i = 0, n = 7; i < granos.length; i++) granos[i] = (n = (Math.imul(n, 1664525) + 1013904223) | 0) >>> 24;
    const t = { unidad: this.texturas.size, textura: gl.createTexture()! };
    this.texturas.set("granos", t);
    gl.activeTexture(gl.TEXTURE0 + t.unidad);
    gl.bindTexture(gl.TEXTURE_2D, t.textura);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, granos);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    this.entero("granos", t.unidad);
  }

  /** Ajusta el tamaño real del dibujo, sin pasarse de `maximo` píxeles. */
  tamanio(ancho: number, alto: number, escala: number, maximo = 3.2e6) {
    const e = Math.min(escala, Math.sqrt(maximo / (ancho * alto)));
    this.canvas.width = Math.round(ancho * e);
    this.canvas.height = Math.round(alto * e);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  private lugar(nombre: string) {
    if (!this.lugares.has(nombre)) this.lugares.set(nombre, this.gl.getUniformLocation(this.programa, nombre));
    return this.lugares.get(nombre)!;
  }

  dar(nombre: string, ...v: number[]) {
    const { gl } = this;
    const l = this.lugar(nombre);
    if (v.length === 1) gl.uniform1f(l, v[0]);
    else if (v.length === 2) gl.uniform2f(l, v[0], v[1]);
    else if (v.length === 3) gl.uniform3f(l, v[0], v[1], v[2]);
    else gl.uniform4f(l, v[0], v[1], v[2], v[3]);
  }

  entero(nombre: string, n: number) {
    this.gl.uniform1i(this.lugar(nombre), n);
  }

  /** `chica` arma además las copias reducidas, para poder leerla borrosa. */
  textura(nombre: string, fuente: TexImageSource, chica = true) {
    const { gl } = this;
    let t = this.texturas.get(nombre);
    if (!t) {
      t = { unidad: this.texturas.size, textura: gl.createTexture()! };
      this.texturas.set(nombre, t);
      gl.uniform1i(this.lugar(nombre), t.unidad);
    }
    gl.activeTexture(gl.TEXTURE0 + t.unidad);
    gl.bindTexture(gl.TEXTURE_2D, t.textura);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fuente);
    if (chica) gl.generateMipmap(gl.TEXTURE_2D);
    if (fuente instanceof ImageBitmap) fuente.close();
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, chica ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }

  /** Le dice al sombreador que lea con el nombre `como` una textura ya cargada. */
  usar(como: string, nombre: string) {
    this.gl.uniform1i(this.lugar(como), this.texturas.get(nombre)!.unidad);
  }

  dibujar() {
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 3);
  }

  limpiar() {
    this.gl.clear(this.gl.COLOR_BUFFER_BIT);
  }

  /** Dibuja solo en un rectángulo, medido desde arriba a la izquierda. */
  dibujarEn(x: number, y: number, ancho: number, alto: number) {
    const [a, b, c, d] = [x, this.canvas.height - y - alto, ancho, alto].map(Math.round);
    this.gl.viewport(a, b, c, d);
    this.dibujar();
  }

  /** Devuelve lo que ocupaba en la placa. */
  soltar() {
    this.texturas.forEach(({ textura }) => this.gl.deleteTexture(textura));
    this.gl.deleteProgram(this.programa);
  }
}
