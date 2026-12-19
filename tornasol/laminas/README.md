# Láminas

[Abrir](https://franpiaggio.github.io/visualizador/tornasol/laminas/) · [Volver a Tornasol](../)

Cincuenta estudios de luz en shader 2D, en ocho familias. Son composiciones propias: cada familia explora una técnica, con otra paleta, otra semilla y otros parámetros en cada lámina. Se mueven apenas. El tiempo solo entra como un vaivén chico, así que respiran pero no cambian de composición.

Todo está en [`index.html`](index.html): un solo fragment shader en WebGL 2, sin texturas, y una tabla con las cincuenta láminas. Todas pasan por la misma terminación, pensada para que queden limpias: aberración de lente hacia los bordes y un grano de película fino y parejo, que apenas mueve la luz y deja el negro sin tocar.

| Familia | Láminas | Qué es |
| --- | --- | --- |
| Brasa | 1 a 6 | Nueve capas de lomas de arena con una luz adentro. Las de atrás quedan encendidas, con las ondas de la arena a la vista. Las de adelante son siluetas fuera de foco con el filo tibio. |
| Prisma | 7 a 13 | Hojas de luz hechas de filamentos, abiertas en arco iris, con nudos de brillo, manchas cálidas fuera de foco, chispas y un destello. |
| Aurora | 14 a 19 | Trazos largos y fibrosos, fríos de un lado y cálidos del otro, con halo, una fuga de luz, rayas y grano de película. |
| Trama | 20 a 25 | Un volumen de luz dibujado con puntos en dos tamaños, con los colores corridos. Nítidos en el centro y fuera de foco hacia las puntas. En el borde sigue una trama fina que se pierde. |
| Cometa | 26 a 31 | Una estela blanca hecha de hebras, con panza cálida, rocío de partículas y filas de discos desenfocados. |
| Seda | 32 a 38 | Dos cintas anchas que se tuercen y se cruzan, con lustre, los hilos de la tela a la vista, sombra de una sobre la otra y un borde abierto en arco iris. |
| Bruma | 39 a 44 | Barridos anchos de un solo color, con velos, un borde neto y un acento cálido con halo. |
| Destello | 45 a 50 | Diez capas de lomas oscuras hasta el horizonte, con filos de luz cortados, cadenas de chispas sobre las crestas y destellos de seis puntas. |

## Cómo se recorre

El índice muestra las cincuenta miniaturas agrupadas por familia, con un botón por familia para saltar. Las miniaturas se dibujan una vez con el mismo shader y quedan quietas.

Al tocar una lámina se abre a pantalla completa. Flechas, deslizar o los botones pasan a la anterior y a la siguiente. Escape, la cruz o el botón atrás vuelven al índice. El número de lámina va en la dirección, como en `#27`, así que cada una tiene su enlace.

En vertical la composición gira para usar el lado largo. Las dos familias con horizonte, Brasa y Destello, se quedan derechas.

## Sumar una lámina

Cada fila de `plates` es una lámina: familia, semilla, tres colores, los dos juegos de parámetros `iP` e `iQ` y el grano. El comentario de cada familia en el shader dice qué significa cada parámetro. Para sumar una alcanza con agregar una fila.
