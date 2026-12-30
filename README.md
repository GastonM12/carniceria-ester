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
| `whatsapp` | `"549XXXXXXXXXX"` (código de país y área, sin 0 ni 15) | Final y tienda |
| `telefono` | como se lee | Final |
| `instagram`, `facebook` | solo el usuario, sin `@` | Final |
| `sitio` | dirección web definitiva | Buscadores y vista previa al compartir |

## La tienda (REOS)

`/tienda` muestra los productos que están en REOS y un papel donde se va anotando el pedido. Al
confirmarlo entra en REOS como cualquier pedido online. Nada se carga acá: nombres, precios y rubros se cambian en REOS.

- El comercio se elige con `COMERCIO_REOS`, en `src/datos/tienda.ts`. Es el nombre público, no una clave.
- Por ahora no se ven los precios. Se prenden con `MOSTRAR_PRECIOS`, en `src/datos/tienda.ts`.
- Un cambio en REOS aparece solo, en un minuto más o menos. Lo que no tiene precio no se muestra.
- El precio del pedido lo pone REOS al recibirlo: la página manda solo productos y cantidades.
- Si REOS se cae queda la última lista. Si nunca contestó, o si falla al mandar, se ofrece hacer el pedido por WhatsApp
  ya escrito. El motivo sale en el registro del servidor, en una línea que empieza con `REOS:`.
- REOS acepta hasta 10 pedidos cada 15 minutos desde una misma dirección, y los de la página salen todos del servidor.
- Los botones de la página principal llegan con lo elegido (`?categoria=parrilla`, `?corte=vacio`) y eso va primero.
  Si un corte se llama distinto en REOS, se anota en `EN_REOS`, en `src/datos/tienda.ts`.
- Para probar sin mandar pedidos de verdad: `REOS_API_URL` con la dirección de otro servidor.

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
| `Inicio` | El campo: el logo sale como un sol, cruza, se esconde, y la cámara se mete en la vaca hasta salir en la cocina |
| `Cocina` | "¿Qué cocinás hoy?": las cuatro fotos que llevan a la tienda |
| `Cortes` | La lista de los 19 cortes pintada en la pared; cada nombre lleva a la tienda |
| `Mesa` | "Vos poné la mesa": encargos, entrega y formas de pago |
| `Frente` | El logo vuelve a salir, pintado en la pared, y están los datos |

El menú es `src/componentes/Menu.tsx`: una fila en la computadora y, con menos ancho, el frente del local a pantalla
completa. La tienda está en `src/app/tienda/`: `Pedido` es la pizarra de precios y `Papel`, la lista escrita a mano. Lo que va pintado en la pared usa `Pintado`, que lo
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
- La página arranca siempre en movimiento, aunque el aparato tenga las animaciones apagadas. Se quitan con el botón que
  está en el menú y al final, y la página se acuerda de lo elegido.
- Si algo no carga o la pantalla es muy baja, se ve lo mismo como una página común.

## Para que siga andando fluida

Lo que más traba una página es obligar al navegador a volver a dibujar cosas grandes en cada cuadro. Por eso:

- Solo se animan posición, giro, tamaño (`transform`, `translate`) y transparencia (`opacity`).
- Nada de desenfoques, mezclas (`mix-blend-mode`) ni sombras difuminadas en lo que se mueve o tiene algo moviéndose abajo.
  Las sombras del árbol son imágenes ya desenfocadas, y las de las ventanas son degradés.
- Lo que cambia en cada cuadro no se guarda en variables que hereden los elementos de adentro.
- Las medidas de la pantalla se leen una vez y antes de escribir: `alMover` y `useAvance` ya las pasan.
- Los platos de la lista de cortes se traen solo mientras la página está quieta (`traerPlatos`, en `Ventana.tsx`):
  si llegan durante la bajada, la frenan.
