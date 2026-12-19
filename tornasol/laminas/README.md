# Láminas

[Abrir](https://franpiaggio.github.io/visualizador/tornasol/laminas/) · [Volver a Tornasol](../)

Cincuenta estudios de luz en shader 2D, en ocho familias. Son composiciones propias: cada familia explora una técnica, con otra paleta, otra semilla y otros parámetros en cada lámina. Se mueven apenas. El tiempo solo entra como un vaivén chico, así que respiran pero no cambian de composición.

Todo está en [`index.html`](index.html): un solo fragment shader en WebGL 2, sin texturas, y una tabla con las cincuenta láminas. Las formas salen de curvas suaves y caídas de luz, sin ruido. La terminación es la misma para todas: hombro y pie de película, un grano fino de un píxel que pesa en los medios tonos y casi no toca el negro, y un polvo escaso que solo se ve donde hay luz.

| Familia | Láminas | Qué es |
| --- | --- | --- |
| Brasa | 1 a 6 | Siete lomas en capas con una luz adentro, en el valle. No se ve la luz sino lo que enciende: las caras de las lomas de atrás. Las de adelante son siluetas con el filo tibio. |
| Prisma | 7 a 13 | Velos de luz fría que siguen un mismo flujo, anchos unos y casi hilos otros. Contra el borde firme cada uno se abre en un arco iris angosto. Llevan hebras finas, algunos tramos se entibian y un velo cruza a los demás. |
| Aurora | 14 a 19 | Trazos de luz fuera de foco: un arco frío largo con un hilo claro por dentro, una mancha caliente contra él y unos ecos chicos alrededor. |
| Trama | 20 a 25 | Una franja de luz dibujada con puntos: gordos donde hay más luz, mínimos donde se apaga, nítidos en el foco y blandos hacia las puntas. Hacia los bordes cada punto separa sus colores. |
| Cometa | 26 a 31 | Una estela blanca con un flanco tibio. Del otro lado se deshace en discos fuera de foco, cada vez más chicos y más tenues. |
| Seda | 32 a 38 | Cintas de raso de color pleno, cada una en su flujo: un borde firme que se irisa, el otro que se pierde y un lustre que aparece donde la cinta toma cierto rumbo. |
| Bruma | 39 a 44 | Un solo color: la luz se junta contra un cauce oscuro y se pierde lejos de él. Un foco casi blanco, un acento tibio en su borde y un filo a lo lejos. |
| Destello | 45 a 50 | Diez olas oscuras hasta el horizonte. La luz cae en medialunas sobre la ladera que mira hacia ella, con el filo encendido, un reflejo tibio al pie y destellos de lente en las crestas. |

## Cómo se recorre

El índice muestra las cincuenta miniaturas agrupadas por familia, con un botón por familia para saltar. Las miniaturas se dibujan una vez con el mismo shader y quedan quietas.

Al tocar una lámina se abre a pantalla completa. Flechas, deslizar o los botones pasan a la anterior y a la siguiente. Escape, la cruz o el botón atrás vuelven al índice. El número de lámina va en la dirección, como en `#27`, así que cada una tiene su enlace.

En vertical la composición gira para usar el lado largo. Las dos familias con horizonte, Brasa y Destello, se quedan derechas.

## Sumar una lámina

Cada fila de `plates` es una lámina: familia, semilla, tres colores, los dos juegos de parámetros `iP` e `iQ` y la terminación, que es cuánto grano y cuánto polvo. El comentario de cada familia en el shader dice qué significa cada parámetro. Para sumar una alcanza con agregar una fila.
