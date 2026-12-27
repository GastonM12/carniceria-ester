/**
 * Lo que se mueve en las fotos de la cocina. Pinta solo eso, encima de la foto y con el mismo tono:
 * lo demás queda transparente.
 */
export const COCINA = `
uniform sampler2D foto;
uniform vec2 lugar, tam;   // la tira en el lienzo: dónde empieza y cuánto mide
uniform vec4 caja;         // dónde cae la foto entera
uniform float t, fuerza, brio;
uniform int cual;
float hilos;               // el vapor de este punto, que usan las cuatro

vec3 lee(vec2 p) { return texture(foto, p).rgb; }

float nudos(vec2 p) {
  float s = 0., a = .5;
  for (int i = 0; i < 4; i++) {
    s += a * ruido(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 17.3;
    a *= .5;
  }
  return s;
}

/** Vapor: hilos que suben, se enroscan y se deshacen. "p" va en altos de foto. */
float vapor(vec2 p, float sube) {
  vec2 q = vec2(p.x, p.y + t * sube);
  float gira = nudos(q * vec2(3.1, 1.7) + vec2(4.7, t * sube * .7));
  float f = nudos(q * vec2(5.2, 2.1) + vec2(gira * 2.6, gira * 1.1 - t * sube * .5));
  return smoothstep(.44, .80, f);
}

float ovalo(vec2 p, vec2 c, vec2 r) { return smoothstep(1., .35, length((p - c) / r)); }

/** Lee la foto corriéndose hacia "va" todo el tiempo: dos copias que se turnan, para que no se note el salto. */
vec3 fluye(vec2 p, vec2 va, float ritmo) {
  float a = fract(t * ritmo), b = fract(t * ritmo + .5);
  return mix(lee(p - va * (b - .5) / ritmo), lee(p - va * (a - .5) / ritmo), 1. - abs(2. * a - 1.));
}

vec4 parrilla(vec2 p, vec2 q) {
  vec3 c = vec3(0.);
  float tapa = 0.;
  // El humo de la foto sube por su columna.
  float alto = smoothstep(.60, .14, p.y);
  float eje = mix(.575, .70, alto) + .016 * sin(p.y * 11. + t * 1.3);
  float humo = smoothstep(1., .30, abs(p.x - eje) / mix(.10, .20, alto)) * smoothstep(.63, .52, p.y) * smoothstep(.0, .14, p.y);
  if (humo > 0.) {
    vec2 va = vec2((ruido(vec2(p.x * 7., p.y * 5. + t * .5)) - .5) * .06, -.075);
    c = fluye(p, va, .46);
    float mas = hilos * (.20 + .16 * brio);
    c = mix(c, vec3(.74, .77, .80), mas * smoothstep(.0, .6, humo));
    tapa = humo;
  }
  // Las llamas: las del fondo y las del costado.
  float fondo = ovalo(p, vec2(.695, .225), vec2(.10, .185)), llama = max(fondo, ovalo(p, vec2(.845, .50), vec2(.085, .13)));
  if (llama > 0.) {
    // La del costado se mueve menos: atrás está la rejilla, y tiene que quedar derecha.
    vec2 z = p + mix(.16, 1., step(.001, fondo)) * vec2((ruido(vec2(p.x * 15., p.y * 11. + t * 3.1)) - .5) * .036, (ruido(vec2(p.x * 21., p.y * 9. + t * 4.2)) - .38) * .062);
    vec3 f = lee(z);
    f *= 1. + smoothstep(.10, .45, f.r - f.b) * (.55 + .4 * brio) * (ruido(vec2(t * 6., p.y * 7.)) - .3);
    c = mix(c, f, mix(1., llama, step(.001, tapa)));
    tapa = max(tapa, llama);
  }
  // Las brasas de abajo respiran.
  if (p.y > .68) {
    vec3 f = lee(p);
    float brasa = smoothstep(.16, .42, f.r - f.b) * smoothstep(.68, .76, p.y);
    float late = ruido(vec2(p.x * 7. + t * .23, p.y * 9. - t * .5)) * .7 + ruido(vec2(p.x * 19., p.y * 16. - t * 1.6)) * .3;
    c = mix(c, f * (.72 + (1.15 + .5 * brio) * late), brasa);
    tapa = max(tapa, brasa);
  }
  vec3 suma = vec3(1.2, .50, .14) * chispas(vec2(q.x * 15., (.96 - p.y) * 15.), 13., t * .85) * (.75 + .6 * brio) * smoothstep(.02, .3, p.y);
  return vec4(c * tapa + suma, tapa);
}

/** El vapor de lo que está caliente, en una zona. */
vec4 conVapor(vec4 abajo, float zona, float cuanto) {
  float v = hilos * zona * cuanto * (.8 + .5 * brio);
  return vec4(vec3(.93, .90, .86) * v + abajo.rgb * (1. - v), v + abajo.a * (1. - v));
}

vec4 horno(vec2 p, vec2 q) {
  // El jugo brilla en la costra: solo los puntos más claros que lo que tienen alrededor.
  vec3 f = lee(p);
  float brillo = smoothstep(.07, .26, luz(f) - luz(textureLod(foto, p, 3.5).rgb)) * smoothstep(.36, .46, p.y) * smoothstep(.86, .76, p.y);
  float chispea = ruido(vec2(q.x * 44. + t * 1.1, q.y * 58. - t * .8)) * ruido(vec2(q.x * 8. - t * .5, q.y * 6. + t * .4));
  vec4 o = vec4(vec3(1., .90, .74) * brillo * chispea * chispea * 2.6 * (1. + brio), 0.);
  return conVapor(o, smoothstep(.70, .38, p.y) * smoothstep(-.02, .14, p.y) * smoothstep(1.04, .74, p.x) * smoothstep(-.05, .16, p.x), .56);
}

vec4 olla(vec2 p, vec2 q) {
  // El caldo se mece, y con él lo que flota.
  float caldo = smoothstep(.385, .345, length(q - vec2(.62, .27)));
  vec4 o = vec4(0.);
  if (caldo > 0.) {
    vec2 onda = vec2(sin(q.y * 17. + t * 1.15) + .6 * sin(q.x * 25. - t * .8), cos(q.x * 15. - t * .95) + .6 * sin(q.y * 27. + t * 1.3));
    o = vec4(lee(p + onda * caldo * (.0021 + .0010 * brio) * vec2(1.5, 1.)), 1.) * smoothstep(0., .3, caldo);
    // Una luz que pasea por la superficie
    o.rgb += vec3(.62, .50, .42) * pow(ruido(q * vec2(9., 13.) + onda * .22 + t * .18), 5.) * .30 * caldo * o.a * smoothstep(.5, .25, luz(o.rgb));
  }
  return conVapor(o, smoothstep(.66, .32, p.y) * smoothstep(.22, .48, p.x), .50);
}

/** Sal que cae, por pizcas. */
float sal(vec2 q, float grano) {
  vec2 z = q / grano;
  float col = floor(z.x), n = azar(vec2(col, 3.7)), ciclo = t * (.62 + .5 * n) + n * 21., ed = fract(ciclo), va = azar(vec2(col, floor(ciclo)));
  float pizca = smoothstep(.25, .7, sin(t * .85 + n * .8));
  float hasta = .60 + .30 * azar(vec2(col, floor(ciclo) + 9.));
  float y = mix(-.05, hasta, ed * (.35 + .65 * ed)), d = length(vec2(z.x - col - .5 - (va - .5) * .5, (q.y - y) / grano * .33));
  return step(.92 - .55 * pizca - .2 * brio, va) * smoothstep(.13 + .10 * va, .02, d) * smoothstep(1., .93, ed);
}

vec4 listos(vec2 p, vec2 q) {
  float zona = smoothstep(.55, .62, p.x) * smoothstep(.93, .86, p.x);
  vec4 o = vec4(vec3(1., .97, .90) * (sal(q, .0135) + .8 * sal(q + vec2(.31, 0.), .0095)) * zona * .9, 0.);
  return conVapor(o, smoothstep(.86, .56, p.y) * smoothstep(.04, .30, p.y) * smoothstep(.52, .66, p.x) * smoothstep(1., .86, p.x), .36);
}

void main() {
  vec2 p = (lugar + uv * tam - caja.xy) / caja.zw;
  vec2 q = vec2(p.x * caja.z / caja.w, p.y);
  hilos = vapor(cual == 0 ? q * vec2(1.15, .9) : q, cual == 0 ? .16 : cual == 1 ? .08 : cual == 2 ? .075 : .085);
  vec4 c = cual == 0 ? parrilla(p, q) : cual == 1 ? horno(p, q) : cual == 2 ? olla(p, q) : listos(p, q);
  color = clamp(c, 0., 1.) * fuerza;
}`;
