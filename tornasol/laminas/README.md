# Láminas

[Abrir](https://franpiaggio.github.io/visualizador/tornasol/laminas/) · [Volver a Tornasol](../)

Cincuenta estudios de luz en shader 2D, en ocho familias. Son composiciones propias: cada familia explora una técnica, con otra paleta, otra semilla y otros parámetros en cada lámina. Se mueven apenas. El tiempo solo entra como un vaivén chico, así que respiran pero no cambian de composición.

Todo está en [`index.html`](index.html): un solo fragment shader en WebGL 2, sin texturas, y una tabla con las cincuenta láminas.

| Familia | Láminas | Qué es |
| --- | --- | --- |
| Brasa | 1 a 6 | Lomas blandas en capas con una luz adentro. Las de atrás quedan encendidas y las de adelante son siluetas. |
| Prisma | 7 a 13 | Hojas de luz que se abren en arco iris, con estrías finas, una mancha cálida fuera de foco y un destello. |
| Aurora | 14 a 19 | Trazos largos y borrosos, fríos de un lado y cálidos del otro, con grano de película. |
| Trama | 20 a 25 | Un volumen de luz dibujado con puntos, con los colores corridos. Gruesos en el centro, polvo en el borde. |
| Cometa | 26 a 31 | Una estela blanca con panza cálida y filas de discos desenfocados. |
| Seda | 32 a 38 | Cintas anchas y lustrosas de color pleno, con pliegues oscuros y un filo tornasolado. |
| Bruma | 39 a 44 | Barridos anchos de un solo color, con un borde neto y un acento cálido. |
| Destello | 45 a 50 | Lomas oscuras en capas hasta el horizonte, con filos de luz y destellos sobre las crestas. |

## Cómo se recorre

El índice muestra las cincuenta miniaturas agrupadas por familia, con un botón por familia para saltar. Las miniaturas se dibujan una vez con el mismo shader y quedan quietas.

Al tocar una lámina se abre a pantalla completa. Flechas, deslizar o los botones pasan a la anterior y a la siguiente. Escape, la cruz o el botón atrás vuelven al índice. El número de lámina va en la dirección, como en `#27`, así que cada una tiene su enlace.

En vertical la composición gira para usar el lado largo. Las dos familias con horizonte, Brasa y Destello, se quedan derechas.

## Sumar una lámina

Cada fila de `plates` es una lámina: familia, semilla, tres colores, los dos juegos de parámetros `iP` e `iQ` y el grano. El comentario de cada familia en el shader dice qué significa cada parámetro. Para sumar una alcanza con agregar una fila.
