# Órbita

[Abrir](https://franpiaggio.github.io/visualizador/tornasol/orbita/) · [Con las formas de la portada](https://franpiaggio.github.io/visualizador/tornasol/orbita/#7) · [Volver a Tornasol](../)

[<img src="cover.jpg" alt="Órbita, esferas oscuras envueltas en cintas de luz y unidas por hilos naranjas y lilas" width="100%">](https://franpiaggio.github.io/visualizador/tornasol/orbita/#7)

[Oleaje](../oleaje/) sigue de largo. Hasta el segundo 26 es la misma pieza, cuadro por cuadro. Ahí el vuelo frena y la cámara sube. Visto desde arriba el suelo es plano, y un zoom fuerte lo aleja hasta ser un campo enorme de cintas. Recién entonces se curva: era una esfera, unida a otras por hilos de luz. La cámara viaja a una vecina y le hace el mismo zoom al revés, hasta que su superficie vuelve a ser el suelo plano. Corre sola, sin gestos. La primera pasada dura 51 segundos. Las siguientes arrancan en el segundo 12, con las cintas ya abiertas, y duran 39: cada vuelta es otro mar en otra esfera. Nada se funde ni se borra para cerrar el ciclo. La pieza completa está en [`index.html`](index.html): un fragment shader en WebGL 2, una sola pasada, sin texturas. El sonido se genera en el navegador.

Los gestos, las teclas, el número de formas y los parámetros de la dirección son los de [Oleaje](../oleaje/).

## El recorrido

| Segundo | Qué pasa |
| --- | --- |
| 0 a 26 | Oleaje: hilo, cintas, mar y el arranque del vuelo hacia el sol. |
| 26 | El vuelo frena, las olas se aplanan y la cámara sube hasta mirar el suelo desde arriba. El pulso se apaga. |
| 30,5 | Zoom fuerte sobre el suelo plano, visto desde arriba: en cuatro segundos la cámara se aleja doce veces y las cintas pasan a ser un campo entero. |
| 34,5 | El campo se curva y se cierra: era una esfera. Detrás aparecen las vecinas y los hilos, que ondulan como las cintas. |
| 40 | Zoom máximo: la esfera entre las otras, unida por hilos. Un pulso de luz viaja por cada uno. |
| 42 | La cámara viaja a una esfera vecina. |
| 44 | El mismo zoom al revés: la esfera crece, se aplana y vuelve a ser un campo de cintas, cada vez más cerca. |
| 51,5 | Queda el suelo plano visto desde arriba, igual que en el segundo 12. La pieza sigue desde ahí: se inclina sobre ese otro mar. |

## Cómo se cierra el mar y cómo cierra el ciclo

1. **Del plano a la esfera.** Al llegar arriba, la cámara del mar mira el suelo plano desde una unidad de altura. `cosmos()` dibuja ese mismo suelo como un mundo de curvatura `curl`: con 0 es el plano y con 1 una esfera de radio uno. Las cintas son las del suelo, apoyadas sobre la superficie desde el punto que quedó bajo la cámara, así que con curvatura cero las dos imágenes coinciden y el paso de una a otra, de 0,8 segundos, no se ve.
2. **El zoom fuerte.** Con el mundo todavía plano la cámara sube de 0,25 a 3 unidades en escala logarítmica. Recién después `curl` pasa a 1. Por eso primero se ve un campo de cintas cada vez más grande y después se entiende que es una esfera.
3. **Dos mundos.** Hay dos esferas con mar, `wa` y `wb`, en dos cruces vecinos de la red. La llegada a la segunda usa las mismas curvas que la salida de la primera, con el tiempo al revés. Su suelo está armado para que, al terminar el zoom, la imagen sea exactamente la del segundo 12: el plano de cintas visto desde una unidad de altura. Ahí el guion salta a ese segundo y nada cambia en pantalla.
4. **Red.** `net()` es la distancia a una red cúbica: una esfera en cada cruce, de tamaño distinto, y un hilo hacia cada vecina, con tres de cada diez ausentes. Los hilos ondulan con `curve()`, la misma curva de las cintas. Lejos de los dos mundos `warp()` tuerce todo. `cosmos()` la recorre con hasta 100 pasos y funde la distancia con el fondo. Lo que la cámara atraviesa en el viaje no se dibuja.
5. **Esferas e hilos.** Cada esfera se pinta con `field()`, el mismo campo de cintas, proyectado de frente con otro giro. Los hilos abren el espectro a lo ancho con `band()`, igual que una cinta.
