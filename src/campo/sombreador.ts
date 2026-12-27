/**
 * Lo que pinta el campo, punto por punto. La foto es siempre la misma: el cielo se vuelve a pintar según la hora,
 * y las vacas y el pasto quedan adelante del sol. El sol es el disco del logo.
 */
export const CAMPO = `
uniform sampler2D foto, logo, frase;
uniform vec2 tam;      // el dibujo, en píxeles
uniform vec4 caja;     // dónde cae la foto: x, y, ancho y alto
uniform vec4 marco;    // dónde cae la frase que se prende fuego
uniform vec3 sol;      // centro y radio
uniform vec3 camara;   // cuánto avanzó, hacia qué punto de la foto va, y cuánto se corrió al costado
uniform float letras, hora, alba, corte, rayos, aves, mecha, fuego, t, viento;

const float HZ = .515;                 // el horizonte en la foto
const vec2 CLARO = vec2(.87, .92);     // cuánta luz tiene el cielo arriba y abajo
// Las vacas: centro, medio ancho, dónde empiezan y dónde pisan. De eso sale a qué distancia está cada una.
const vec4 VACAS[4] = vec4[4](
  vec4(.170, .099, .455, .556), vec4(.4445, .037, .470, .583),
  vec4(.600, .073, .414, .628), vec4(.884, .053, .441, .683));

/**
 * De la pantalla a la foto. Al avanzar la cámara, lo cercano crece más que lo lejano; al correrse, se mueve más.
 * Devuelve el punto del campo (xy) y el de la vaca que lo tapa (zw), y en \`tapa\` cuánto lo tapa.
 */
vec4 enFoto(vec2 p, out float tapa) {
  vec2 fuga = vec2(camara.y, HZ), q = p - fuga;
  vec2 s = q / (1. + camara.x * max(q.y, 0.)) + fuga, vaca = p;
  s.x += camara.z * max(s.y - HZ, 0.);
  tapa = 0.;
  for (int i = 0; i < 4; i++) {
    vec4 v = VACAS[i];
    float lejos = v.w - HZ;
    vec2 c = q * (1. - camara.x * lejos) + fuga;
    c.x += camara.z * lejos;
    float esta = smoothstep(v.y + .012, v.y, abs(c.x - v.x)) * smoothstep(v.z - .014, v.z, c.y) * smoothstep(v.w + .004, v.w, c.y);
    if (esta > tapa) { tapa = esta; vaca = c; }
    // Donde la vaca estaba en la foto, el campo sigue con lo que hay al costado.
    float dx = s.x - v.x;
    if (abs(dx) < v.y && s.y > v.z && s.y < v.w) s.x = v.x + (dx < 0. ? -1. : 1.) * (2. * v.y - abs(dx));
  }
  return vec4(s, vaca);
}

/** La línea del campo: a la derecha sube una loma. */
float loma(float x) { return HZ + .002 - .007 * smoothstep(.3, .5, x) - .021 * smoothstep(.70, .97, x); }

// El cielo de arriba (0) al horizonte (1): con el sol bajo, a la mañana o a la tarde, y de noche.
vec3 bajo(float y) {
  vec3 a = mix(vec3(.43, .26, .31), vec3(.50, .45, .48), alba);
  vec3 b = mix(vec3(.84, .39, .25), vec3(.90, .68, .56), alba);
  vec3 c = mix(vec3(1., .65, .31), vec3(1., .84, .64), alba);
  return y < .55 ? mix(a, b, y / .55) : mix(b, c, (y - .55) / .45);
}
vec3 noche(float y) { return mix(vec3(.047, .043, .050), vec3(.085, .066, .058), y) + vec3(.17, .03, .0) * pow(y, 5.); }

float estrellas(vec2 p, float celda) {
  vec2 q = p / (tam.y * celda), i = floor(q), f = fract(q) - .5;
  vec2 lugar = (vec2(azar(i), azar(i + 7.3)) - .5) * .8;
  float titila = .72 + .28 * sin(t * (1.2 + 2.6 * azar(i + 1.7)) + 40. * azar(i + 5.1));
  return pow(azar(i + 3.1), 6.) * titila * smoothstep(.05, .0, length(f - lugar));
}
/** La Cruz del Sur, con sus cinco estrellas en su lugar. */
float cruz(vec2 p) {
  const vec3 E[5] = vec3[5](vec3(0., 0., .9), vec3(2.09, 1.63, .62), vec3(-2.08, 2.56, 1.), vec3(1.21, 3.28, .4), vec3(.52, 5.98, 1.15));
  float s = 0.;
  for (int i = 0; i < 5; i++) {
    float d = distance(p, E[i].xy), b = E[i].z * (.86 + .14 * sin(t * 1.7 + float(i) * 2.4));
    s += b * (smoothstep(.13 * b, 0., d) + .10 * exp(-d * 4.5));
  }
  return s;
}

/** Una bandada chica que cruza por delante del sol y se pierde a lo lejos. */
float bandada(vec2 px) {
  bool parada = tam.y > tam.x;
  float u = tam.y * .0135 * mix(1.15, .45, aves), a = 0.;
  vec2 lugar = tam * mix(vec2(1.13, parada ? .50 : .57), parada ? vec2(-.12, .34) : vec2(.60, .06), aves) + vec2(0., sin(aves * 9.) * u);
  if (abs(px.x - lugar.x) > u * 17. || abs(px.y - lugar.y) > u * 9.) return 0.;
  for (int i = 0; i < 8; i++) {
    float n = float(i), e = u * (.72 + .5 * azar(vec2(n, 3.7)));
    vec2 q = vec2(n * 3.1 - 11., (mod(n, 2.) - .5) * 3.2 + 6. * (azar(vec2(n, 9.1)) - .5)) + vec2(sin(t * .7 + n * 1.9), cos(t * .9 + n * 2.7)) * .55;
    q = (px - lugar - q * u) / e;
    float x = abs(q.x);
    if (x > 1. || abs(q.y) > 1.) continue;
    float aleteo = sin(t * (6.2 + 1.8 * azar(vec2(n, 5.3))) + n * 1.8) * (.55 + .45 * sin(t * .8 + n));
    float ala = -(.34 + .5 * aleteo) * x * (1.7 - x) + .30 * x * x;
    a = max(a, smoothstep(1.1, -.6, (abs(q.y - ala) - .10 * (1.05 - x)) * e));
  }
  return a;
}

/** Luciérnagas sobre el pasto. */
float luciernagas(vec2 p, float celda) {
  vec2 q = p / (tam.y * celda), i = floor(q);
  float n = azar(i + 2.2);
  if (n < .52) return 0.;
  vec2 lugar = .5 + .3 * vec2(sin(t * .5 * n + n * 50.), cos(t * .7 * n + n * 90.));
  float d = distance(fract(q), lugar), late = pow(max(0., sin(t * (.6 + n) + n * 70.)), 5.);
  return late * (smoothstep(.035, 0., d) + .22 * exp(-d * 15.));
}

/** Cuánto cielo se ve desde un punto: lo tapan la vaca de la derecha y el campo. */
float libre(vec2 px) {
  vec2 fuga = vec2(camara.y, HZ), p = (px - caja.xy) / caja.zw;
  p = fuga + (p - fuga) * (1. - camara.x * (VACAS[3].w - HZ));
  return smoothstep(.30, .62, luz(textureLod(foto, p, 3.).rgb)) * (1. - smoothstep(HZ - .004, HZ + .012, p.y));
}

/** El color de algo que arde, de tibio (0) a blanco (1). */
vec3 ardor(float c) { return vec3(1.25, .50, .13) * smoothstep(0., .45, c) + vec3(.5, .62, .42) * smoothstep(.35, 1., c); }

void main() {
  vec2 px = uv * tam;
  float raya = caja.y + caja.w * loma((px.x - caja.x) / caja.z);

  // El corte: la escena se abre por el horizonte.
  float filo = -1e4;
  if (corte > 0.) {
    float d = px.y - raya;
    if (abs(d) < corte) { color = vec4(0.); return; }
    filo = corte - abs(d);
    px.y += d < 0. ? corte : -corte;
  }

  float tapa;
  vec4 donde = enFoto((px - caja.xy) / caja.zw, tapa);
  vec2 p = donde.xy;
  // El viento mueve el pasto en rachas. Lo oscuro (las vacas, sus patas) se queda quieto.
  float racha = 0.;
  if (viento > 0. && p.y > HZ + .035) {
    float puntas = smoothstep(.035, .2, p.y - HZ) * smoothstep(.03, .13, luz(textureLod(foto, p, 2.).rgb));
    racha = ruido(vec2(p.x * 4. - t * .5, p.y * 6. + t * .08));
    racha *= racha * puntas * viento;
    p.x += racha * (sin(t * 2.1 + p.x * 55. + 6.3 * ruido(p * vec2(70., 34.))) * .0024 - .0012);
  }
  // Las nubes de la foto se van corriendo; más arriba, más rápido.
  vec2 nube = vec2(p.x - .07 * sin(t * .016) * smoothstep(.42, .30, p.y), max(p.y, .004));
  vec3 f = texture(foto, nube).rgb;
  f = mix(f, textureLod(foto, vec2(p.x, .05), 6.).rgb, smoothstep(.07, 0., p.y));
  if (tapa > 0.) {
    f = mix(f, texture(foto, donde.zw).rgb, tapa);
    p = mix(p, donde.zw, tapa);
  }

  float y = clamp(px.y / raya, 0., 1.);
  float T = luz(f) / mix(CLARO.x, CLARO.y, smoothstep(0., HZ, p.y));
  float cielo = smoothstep(.22, .86, T) * (1. - smoothstep(HZ + .013, HZ + .033, p.y));
  float dia = max(0., 1. - hora), cerca = min(hora, 1.) * (2. - max(hora, 1.)), oscuro = max(0., hora - 1.);
  float d = distance(px, sol.xy), r = max(sol.z, 1.);

  // Lo que está sobre la tierra: la luz rasante enciende las puntas del pasto del lado del sol
  vec3 tierra = f * mix(mix(vec3(1.), mix(vec3(.84, .50, .34), vec3(.92, .74, .64), alba), min(hora, 1.)), vec3(.060, .046, .044), oscuro);
  tierra *= 1. + racha * 1.1 * (1. - oscuro) + 1.5 * cerca * (1. - alba) * exp(-max(d - r, 0.) / (r * 1.5));
  tierra *= mix(1., .3, smoothstep(.62, 1., px.y / tam.y));

  // El cielo
  float nubes = mix(1., T, mix(.95, .4, oscuro)) + (1. - alba) * cerca * smoothstep(.985, 1.07, T) * .22;
  vec3 c = mix(bajo(y), noche(y), oscuro) * nubes;
  c = mix(c, f, dia * dia * (3. - 2. * dia));
  if (oscuro > .3) {
    float ve = smoothstep(.3, 1., oscuro) * (1. - y * y);
    c += (estrellas(px, .034) + .7 * estrellas(px + 91., .021)) * ve;
    float alto = min(tam.y * .15, tam.x * .24) / 6.;
    vec2 q = (px - tam * vec2(.80, .12)) / alto;
    c += vec3(1., .96, .9) * cruz(vec2(q.x * .94 + q.y * .34, q.y * .94 - q.x * .34)) * ve;
  }

  // El sol, con el logo calado
  vec3 rojo = mix(mix(vec3(.737, .176, .094), vec3(.96, .27, .075), min(hora, 1.)), vec3(.74, .13, .04), oscuro);
  vec3 dorado = mix(vec3(1., .50, .20), rojo, min(hora, 1.));
  c += dorado * exp(-max(d - r, 0.) / (r * mix(.5, 1.25, min(hora, 1.)))) * (.05 * dia + .42 * cerca) * mix(1., .6, alba);
  if (d < r + 1.) {
    vec3 cuerpo = rojo * mix(1.08, .96, smoothstep(-r, r, px.y - sol.y)) * mix(1., clamp(T, .8, 1.12), .6);
    cuerpo = mix(cuerpo, c, smoothstep(.72, 1., y) * mix(.08, .30, min(hora, 1.)));
    float hueco = 0.;
    if (letras > 0.) {
      vec2 q = (px - sol.xy) / (r * 2.) + .5;
      // Las letras se derriten: se ablandan, y el calor las va corriendo para arriba.
      float queda = 1. - letras;
      q.y += queda * .10 * ruido(vec2(q.x * 9., q.y * 3. + t * .4));
      hueco = textureLod(logo, q, max(queda * 6.5, log2(float(textureSize(logo, 0).x) / (r * 2.)))).r;
      hueco *= smoothstep(.1, .9, letras + (ruido(q * 6.) - .5) * .22 * queda);
    }
    c = mix(c, cuerpo, smoothstep(r + .8, r - .8, d) * (1. - hueco));
  }
  if (aves > 0. && aves < 1.) c = mix(c, vec3(.13, .055, .045), bandada(px) * .92);

  vec3 todo = mix(tierra, c, cielo) + rojo * exp(-d / (r * 1.5)) * .1 * cerca;

  // Los rayos: la luz del sol que pasa por los costados de la vaca.
  if (rayos > 0.) {
    vec2 paso = (sol.xy - px) / 14.;
    vec2 va = px + paso * azar(uv * 91.7);
    float suma = 0.;
    for (int i = 0; i < 14; i++) {
      suma += libre(va) * (.12 + smoothstep(r * 1.12, r * .7, distance(va, sol.xy)));
      va += paso;
    }
    suma /= 14.;
    // El disco queda limpio, con el rojo de la marca: los rayos se ven afuera y sobre lo oscuro.
    todo += vec3(1., .42, .15) * suma * suma * 2.7 * rayos * exp(-d / (r * 2.4)) * mix(1., .34 * smoothstep(r * .98, r * 1.25, d), cielo);
  }

  // Lo que pasa de noche
  if (oscuro > .2) {
    float e = (px.y - raya) / tam.y;
    // Las vacas tapan la luz que viene de atrás.
    float atras = e < 0. ? mix(1., cielo, smoothstep(-.001, -.006, e)) : 1.;
    atras *= 1. - tapa * smoothstep(.17, .09, luz(textureLod(foto, p, 2.).rgb));
    float abre = clamp(corte / (tam.y * .03), 0., 1.);
    // La mecha: arranca donde se escondió el sol y corre por el horizonte para el otro lado.
    float punta = mix(sol.x, -.12 * tam.x, mecha), prendida = smoothstep(0., .02, mecha);
    float paso = smoothstep(-.004, .012, (px.x - punta) / tam.x) * smoothstep(0., .1, mecha * 2.5 - (px.x - sol.x) / tam.x);
    float tiembla = .75 + .5 * ruido(vec2(px.x / tam.y * 14., t * 2.4));
    todo += vec3(1., .36, .10) * (exp(-abs(e) / .0055) + .16 * exp(-abs(e) / .035)) * paso * prendida * tiembla * atras * (1. - abre);
    todo += vec3(1., .78, .45) * exp(-abs(e) / .0016) * paso * prendida * atras * (1. - abre);
    if (mecha > 0. && mecha < 1.) {
      vec2 h = vec2((px.x - punta) / tam.y, e);
      float cola = exp(-length(h * vec2(h.x > 0. ? .45 : 1.5, 1.)) / .022);
      todo += vec3(1.3, .62, .22) * cola * prendida * smoothstep(1., .85, mecha) * mix(.2, 1., atras);
      todo += vec3(1.3, .74, .32) * chispas(vec2(h.x * 34., -e * 34. + 1.2), 5., t) * exp(-abs(h.x) * 11.) * prendida;
    }
    float brasas = max(paso * smoothstep(.15, .8, mecha) * .8, abre);
    if (brasas > 0. && e < .01 && e > -.42) todo += vec3(1.2, .52, .16) * chispas(vec2(px.x / tam.y * 17., -e * 17.), 7., t) * brasas;
    if (e > .03) todo += vec3(.80, .92, .28) * (luciernagas(px, .115) + .7 * luciernagas(px + 57., .072)) * smoothstep(.35, 1., oscuro) * smoothstep(.03, .09, e);

    // La frase que se prende fuego
    vec2 q = (px - marco.xy) / marco.zw;
    if (fuego > 0. && all(greaterThan(q, vec2(0.))) && all(lessThan(q, vec2(1.)))) {
      float grano = ruido(px / tam.y * 26.) * .6 + ruido(px / tam.y * 70.) * .4;
      // El fuego viene de la mecha: entra por abajo y por la derecha.
      float frente = fuego * 1.75 - ((1. - q.x) * .55 + (1. - q.y) * .45 + grano * .42);
      float quema = smoothstep(0., .05, frente), fresco = smoothstep(.03, .5, frente);
      vec2 aire = vec2(ruido(vec2(px.x / tam.y * 30., px.y / tam.y * 16. + t * 2.6)) - .5, 0.) * .05;
      float letra = texture(frase, q).r;
      float llama = textureLod(frase, q + vec2(aire.x * .12, .035), 2.6).r * ruido(vec2(px.x / tam.y * 42., px.y / tam.y * 20. + t * 3.4));
      vec2 m = 16. / vec2(textureSize(frase, 0));
      float halo = (textureLod(frase, q + m, 4.8).r + textureLod(frase, q - m, 4.8).r + textureLod(frase, q + vec2(m.x, -m.y), 4.8).r + textureLod(frase, q - vec2(m.x, -m.y), 4.8).r) * .25;
      float calor = quema * (1. - fresco) + .10 * quema * tiembla;
      vec3 tinta = mix(ardor(.35 + .65 * (1. - fresco)), vec3(.953, .929, .890), fresco);
      todo = mix(todo, tinta, letra * quema);
      todo += ardor(.55) * llama * llama * 2.4 * calor * (1. - letra);
      todo += vec3(1., .36, .09) * halo * (.55 * calor + .10 * quema);
    }
  }

  // El borde del corte, al rojo
  float abierto = clamp(corte / (tam.y * .03), 0., 1.);
  todo += vec3(.95, .33, .09) * .62 * exp(filo / (tam.y * .02)) * abierto;
  todo = mix(todo, vec3(1., .60, .30), exp(filo / (tam.y * .0016)) * abierto);
  color = vec4(todo + (azar(uv * tam) - .5) * .02, 1.);
}`;
