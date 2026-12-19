# Órbita

[Abrir](https://franpiaggio.github.io/visualizador/tornasol/orbita/) · [Con las formas de la portada](https://franpiaggio.github.io/visualizador/tornasol/orbita/#7) · [Volver a Tornasol](../)

[<img src="cover.jpg" alt="Órbita, esferas oscuras envueltas en cintas de luz y unidas por hilos naranjas y lilas" width="100%">](https://franpiaggio.github.io/visualizador/tornasol/orbita/#7)

[Oleaje](../oleaje/) sigue de largo. Hasta el segundo 50 es la misma pieza, cuadro por cuadro. Después no hay destello: el vuelo frena, la cámara sube y el mar se curva de a poco hasta ser una esfera, que resulta una entre nueve unidas por hilos de luz. La caída sobre uno de esos hilos termina en la franja del principio. Corre sola, sin gestos. Dura 80 segundos y sigue en ciclo desde la franja, sin volver a la chispa. La pieza completa está en [`index.html`](index.html): un fragment shader en WebGL 2, una sola pasada, sin texturas. El sonido se genera en el navegador.

Los gestos, las teclas, el número de formas y los parámetros de la dirección son los de [Oleaje](../oleaje/).

## El recorrido

| Segundo | Qué pasa |
| --- | --- |
| 0 a 50 | Oleaje: hilo, cintas, mar y vuelo hacia el sol. |
| 50 | El vuelo frena, las olas se aplanan y la cámara sube hasta mirar el suelo desde arriba. El pulso se apaga. |
| 54,5 | La cámara se aleja y el suelo se curva. A los cuatro segundos ya es una esfera envuelta en las mismas cintas. |
| 58 | Aparecen los hilos que salen de la esfera y las primeras vecinas. |
| 62 | Se ve el conjunto: nueve esferas, doce hilos y una estrella detrás. Un pulso de luz viaja por cada hilo. |
| 68 | La cámara cae sobre el hilo que une las dos primeras esferas y gira hasta dejarlo en el ángulo de la franja. |
| 78 | El hilo ya es la franja plana del principio. Desde acá la pieza sigue como en el segundo 3,5. |

## Cómo se cierra el mar y cómo vuelve a la franja

1. **Del plano a la esfera.** Al llegar arriba, la cámara del mar mira el suelo plano desde una unidad de altura. `cosmos()` dibuja ese mismo suelo como una superficie de curvatura `curl`: con 0 es el plano y con 1 una esfera de radio uno. Las cintas son las del suelo, apoyadas sobre la superficie desde el punto que quedó bajo la cámara, así que con curvatura cero las dos imágenes coinciden y el fundido de 0,8 segundos no se nota. Después `curl` sube y el mundo se cierra.
2. **Esferas.** Las otras ocho se cruzan con el rayo de forma directa y se pintan con `field()`, el mismo campo de cintas, proyectado de frente. No hay costuras ni polos.
3. **Hilos.** `threads()` busca, para cada hilo, el punto más cercano al rayo sobre un arco de seis tramos, y abre el espectro con esa distancia igual que una cinta. De lejos ningún hilo baja de un píxel y medio. Las esferas los tapan.
4. **Caída exacta.** El final del recorrido de la cámara está calculado: queda a una unidad del primer hilo, mirándolo de frente, con el hilo en el ángulo de `FLOW`. Esa es la cámara del primer cuadro de la pieza, que mira el plano de las cintas desde una unidad de altura. Entre 2,4 y 1,25 unidades de distancia el plano reemplaza a la escena.
5. **Ciclo.** La primera pasada va de 0 a `LOOP`. Las siguientes arrancan en `HOME`, el segundo 3,5, con la franja ya abierta. El sonido llega al final con los niveles de ese segundo.
