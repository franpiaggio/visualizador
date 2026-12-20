# Celajes

[Ver los celajes](https://franpiaggio.github.io/visualizador/tornasol/celajes/) · [Volver a Tornasol](../)

Veinticuatro cielos de aerógrafo en un solo fragment shader 2D, en WebGL 2, sin texturas y sin sonido. Son seis familias de cuatro plantillas, y cada plantilla puede llevar cualquiera de ocho colores. Se mueven apenas: las nubes respiran, las cortinas se mecen y la brillantina titila, pero la composición no cambia.

Las composiciones son propias. Lo que tienen en común es el oficio: tinta lisa, bordes que se rompen en puntos, grano de papel y brillantina.

## Familias

| Familia | Qué es | Láminas |
| --- | --- | --- |
| Nimbo | Nubes de copos con la base recta. La luz les da de un lado y el horizonte les tiñe la panza. | 1 a 4 |
| Arco | Arcos iris de compás: rojo afuera, violeta adentro, un segundo arco tenue y niebla al pie. | 5 a 8 |
| Boreal | Cortinas de rayos que cuelgan de un punto de fuga lejano. | 9 a 12 |
| Vía | Una banda de polvo claro cruza la noche, con vetas oscuras. | 13 a 16 |
| Rayos | Un abanico de luz sale de un foco escondido: bajo el horizonte, fuera de cuadro o detrás de una nube. | 17 a 20 |
| Sierras | Lomas en capas que se aclaran con la distancia y se pierden en la bruma de su valle. | 21 a 24 |

## Colores

Ocho, cada uno con tres tintas. El número es el que va en la dirección.

| # | Nombre | Cenit | Medio | Horizonte |
| --- | --- | --- | --- | --- |
| 1 | Ocaso | `#123a9c` | `#3f7fe0` | `#ff7a2e` |
| 2 | Noche | `#070b24` | `#1c3f9e` | `#7fb6ff` |
| 3 | Rosa | `#3b2a8f` | `#f07ab0` | `#ffd08a` |
| 4 | Menta | `#0a4a5c` | `#3fc7a6` | `#fff0b8` |
| 5 | Brasa | `#3d0a1c` | `#e2452a` | `#ffc247` |
| 6 | Lila | `#1c1466` | `#8c7bf0` | `#ffb3d1` |
| 7 | Alba | `#2f6fd6` | `#9cc7f5` | `#ffe1a6` |
| 8 | Tinta | `#05070d` | `#15324a` | `#7de0c3` |

## Cómo se recorre

- El índice muestra las veinticuatro miniaturas por familia. Tocar una la abre a pantalla completa.
- A los costados, con las flechas, deslizando o con los botones, cambia la plantilla. Cada paso cambia también de familia, y la plantilla entra con su color propio.
- Los círculos de abajo, o arriba y abajo, cambian el color sin tocar la composición.
- La dirección guarda la lámina y el color: `#7` es la lámina 7 con su color propio y `#7-3` es la misma con el color 3.
- Escape, el botón de cerrar o atrás vuelven al índice.

## Cómo está hecho

- **Tinta, no luz.** Los colores entran en gamma y se mezclan así, como pigmento. No hay curva de película.
- **Aerógrafo.** `spray()` rompe cada mezcla en puntos justo donde va por la mitad, con el grano del píxel. Los bordes de las nubes y de las sierras son eso. En los degradados anchos del cielo va a media fuerza, con `veil()`.
- **Grano de papel.** Es quieto: sale de la posición del píxel, en dos tamaños, y no cambia con el tiempo. Aclara y oscurece la tinta y deja motas de color hasta en lo oscuro.
- **Brillantina.** `glitter()` siembra puntos blancos y de color en tres tamaños. Cada familia decide dónde se juntan: bajo las nubes, sobre el arco, en la banda de polvo.
- **Estrellas.** Unas pocas, con destello en cruz, en lugares que salen de la semilla.
- **Nubes.** Cada nube son diez esferas en tres pisos, unidas con una unión suave. El relieve es el de la esfera que queda adelante en cada punto, más un rizo de ruido.

Cada lámina es una fila de datos: familia, semilla, color propio, `iP`, `iQ` y terminación (grano, brillantina).

| Familia | `iP` | `iQ` |
| --- | --- | --- |
| Nimbo | x, y de la base, medio ancho, alto | ángulo de la luz, nubes de más, altura del medio del cielo, bruma |
| Arco | x, y de la cima, radio, ancho de la banda | altura del medio del cielo, noche, franjas de adentro, niebla al pie |
| Boreal | x, y de la fuga, cuánto baja la orilla, largo de los rayos | amplitud del pliegue, pliegues, cortinas, resplandor del horizonte |
| Vía | ángulo, curvatura, ancho, corrimiento | vetas, centro, estrellas, resplandor del horizonte |
| Rayos | x, y del foco, dirección, apertura | altura del medio del cielo, cantidad de rayos, nube tapando el foco, bruma |
| Sierras | altura de la loma lejana, aspereza, frecuencia, capas | altura del medio del cielo, bruma, noche, x del resplandor |

Si el equipo no llega a 40 cuadros por segundo, la página baja sola la resolución interna. Con `prefers-reduced-motion` las láminas quedan quietas.
