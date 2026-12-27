# Carnicería Ester

Página de presentación de la carnicería. Hecha con Next.js y React.

## Verla en la computadora

```
npm install
npm run ver
```

Se abre en http://localhost:3000, igual que como va a andar publicada. Para verla en el celular, con los dos aparatos en
el mismo wifi, abrir en el celular `http://` seguido de la IP de la computadora y `:3000`.

Para cambiar cosas y verlas al instante está `npm run dev`. Ese modo es bastante más lento: si la página parece trabada,
mirarla con `npm run ver` antes de sacar conclusiones. Con poca batería y sin enchufar, Chrome baja todas las páginas a
la mitad de cuadros.

## Completar los datos del negocio

Todo está en `src/datos/negocio.ts`. Lo que dice `null` no se muestra; al completarlo aparece solo.

| Dato | Cómo se escribe | Dónde aparece |
| --- | --- | --- |
| `historia` | una o dos frases, hasta unas 25 palabras | A continuación de "Somos una carnicería de familia…" |
| `direccion` | `"Calle 123"` | Final, mapa y buscadores |
| `turnoManana`, `turnoTarde` | `{ desde: "8:00", hasta: "12:30" }` | Final y buscadores |
| `whatsapp` | `"549XXXXXXXXXX"` (código de país y área, sin 0 ni 15) | Final y página de la tienda |
| `telefono` | como se lee | Final |
| `instagram`, `facebook` | solo el usuario, sin `@` | Final |
| `sitio` | dirección web definitiva | Buscadores y vista previa al compartir |

## Conectar la tienda online (REOS)

Todos los botones de compra salen de `src/datos/tienda.ts`. Mientras `direccion` sea `null` llevan a la página
provisoria `/tienda`. Al escribir ahí la dirección de la tienda van directo, con lo que la persona eligió:

- una forma de cocinar: `?categoria=parrilla`, `horno`, `olla` o `listos` (milanesas, hamburguesas…)
- un corte: `?corte=vacio`, con el `id` de cada corte de `src/datos/cortes.ts`

Si la tienda usa otros nombres para esos dos datos, se cambian en `parametros`, en el mismo archivo.

## Cambiar las fotos

Están todas en `src/datos/fotos.ts`. Hoy son fotos libres de Unsplash, de muestra, y se cargan desde ahí. Lo ideal es
cambiarlas por fotos propias de la carne, del local y de la familia.

- Qué plato acompaña a cada corte, y qué parte de la foto se ve, está en `src/datos/platos.ts`.
- Las cuatro de "¿Qué cocinás hoy?" se mueven: el humo, el fuego y el vapor están hechos a medida de cada foto. Al
  cambiar una, agregarle `quieta: true` en `src/secciones/Cocina.tsx`: queda la foto nueva, sin el efecto.
- La del campo es especial: el sol pasa por atrás de las vacas, que están medidas una por una en
  `src/campo/sombreador.ts`. No conviene cambiarla sin rehacer esas medidas.
- La pared blanca se repite hacia abajo. Si se cambia, tiene que empezar y terminar en una junta de los ladrillos. Se usa
  en negativo (`relieve`): la foto dice dónde hay sombra, y la página la pone arriba de la pared lisa y de las letras.
- La imagen que se ve al compartir el enlace es `src/app/opengraph-image.jpg` (1200 × 630).

## Cambiar los textos

Cada parte de la página es un archivo de `src/secciones/`, en este orden:

| Archivo | Qué es |
| --- | --- |
| `Inicio` | El campo: el logo sale como un sol, cruza, se esconde, y la noche se abre con un corte |
| `Cocina` | "¿Qué cocinás hoy?": las cuatro fotos que llevan a la tienda |
| `Cortes` | La lista de los 19 cortes pintada en la pared; cada nombre lleva a la tienda |
| `Mesa` | "Vos poné la mesa": encargos, entrega y formas de pago |
| `Frente` | El logo vuelve a salir, pintado en la pared, y están los datos |

La página de la tienda en camino es `src/app/tienda/page.tsx`. Lo que va pintado en la pared usa `Pintado`, que lo
escribe de a pedazos, como con un pincel.

Los nombres de los cortes y los consejos de cocción están en `src/datos/cortes.ts`.

## Cómo está armada

- `src/campo/` pinta el cielo, el sol y la noche sobre la foto. Las medidas (dónde va el sol, a qué altura queda el
  horizonte) salen de `src/componentes/Campo.module.css`.
- `src/cocina/` le da vida a las cuatro fotos. `src/lienzo/` es lo que comparten las dos: la placa de video y el reloj.
- `src/lib/avance.ts` le dice a cada escena cuánto se bajó. Los tiempos del inicio están en `cuadro`, en `Inicio.tsx`.
- En la pared, lo que se corre al bajar (el amanecer, las sombras del árbol, la comida de las ventanas, el logo del final)
  está atado a la bajada en los estilos, con `animation-timeline`: lo mueve la placa de video sola. Para los navegadores
  que no lo tienen queda el código de respaldo, en los mismos archivos.
- De una página a la otra se pasa con un corte. Lo hace el navegador: está en `globals.css` ("tajo") y en
  `src/lib/paso.ts`, que lleva el plato elegido hasta la tienda. En los navegadores que no lo tienen, cambia normal.
- Los teléfonos que cubre están en `browserslist`, en `package.json`: desde 2021 en adelante, y iPhone con iOS 15.4.
- Si el aparato pide menos movimiento, algo no carga o la pantalla es muy baja, se ve lo mismo como una página
  común, con una invitación arriba para verla en movimiento. Al final hay un botón para cambiarlo cuando se quiera, y
  la página se acuerda de lo elegido.
  En Windows ese pedido sale de Configuración > Accesibilidad > Efectos visuales > Efectos de animación.

## Para que siga andando fluida

Lo que más traba una página es obligar al navegador a volver a dibujar cosas grandes en cada cuadro. Por eso:

- Solo se animan posición, giro, tamaño (`transform`, `translate`) y transparencia (`opacity`).
- Nada de desenfoques, mezclas (`mix-blend-mode`) ni sombras difuminadas en lo que se mueve o tiene algo moviéndose abajo.
  Las sombras del árbol son imágenes ya desenfocadas, y las de las ventanas son degradés.
- Lo que cambia en cada cuadro no se guarda en variables que hereden los elementos de adentro.
- Las medidas de la pantalla se leen una vez y antes de escribir: `alMover` y `useAvance` ya las pasan.
- Los platos de la lista de cortes se traen solo mientras la página está quieta (`traerPlatos`, en `Ventana.tsx`):
  si llegan durante la bajada, la frenan.
