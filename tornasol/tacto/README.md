# Tacto

[Tocar las láminas](https://franpiaggio.github.io/visualizador/tornasol/tacto/) · [Volver a Tornasol](../)

Las cincuenta láminas de [Láminas](../laminas/), para tocar. Son el mismo shader 2D y las mismas composiciones, en las mismas ocho familias, con una cosa más: responden al dedo. No tiene sonido.

## Qué hace el dedo

- **Arrastrar** estira la lámina desde donde se la agarra. Cuanto más lejos va el dedo, menos cede, y donde se estira la luz sube un poco.
- **Soltar** la devuelve a su lugar como una cuerda, con poca vibración. Vuelve exactamente a donde estaba.
- **Apoyar** el dedo sin moverlo la hincha un poco ahí.
- **Un toque** suelta una onda que se abre y se apaga en un par de segundos, y muestra los controles.
- Con varios dedos se la agarra de varios lugares a la vez, hasta cuatro.

El grano y el polvo no se estiran: son la película, y lo que se mueve es la luz.

## Cómo se recorre

- El índice muestra las cincuenta miniaturas por familia. Tocar una la abre a pantalla completa.
- La plantilla se cambia con las flechas de abajo o con las del teclado. Deslizar ya no la cambia, porque el dedo ahora juega con la lámina.
- Los círculos, o arriba y abajo en el teclado, cambian el color entre los de su familia.
- La dirección guarda la lámina y el color: `#27` o `#27-3`.
- Escape, el botón de cerrar o atrás vuelven al índice.

## Cómo está hecho

Antes de pintar, el shader corre cada punto de la pantalla según lo que hace el dedo, y recién ahí busca qué hay en la lámina.

| Uniforme | Qué lleva |
| --- | --- |
| `iPull[4]` | Un agarre por fila: dónde se agarró (x, y) y cuánto se tiró (x, y). Arrastra la lámina con una campana de radio 0,3. |
| `iPress` | Cuánto está apoyado cada uno de los cuatro dedos, de 0 a 1. |
| `iRing[3]` | Una onda por fila: centro (x, y), radio y fuerza. |

Las medidas van con el centro de la pantalla en cero y el lado corto midiendo uno.

La física corre en la página, no en el shader: mientras el dedo está apoyado, el agarre lo sigue sin saltar; al soltar, es un resorte con poca vibración. El tirón está limitado a 0,24 lados cortos, porque más que eso la lámina se pliega sobre sí misma.

Con `prefers-reduced-motion` las láminas no se mueven solas, pero siguen respondiendo al dedo.
