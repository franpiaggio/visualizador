# Órbita

[Abrir](https://franpiaggio.github.io/visualizador/tornasol/orbita/) · [Con las formas de la portada](https://franpiaggio.github.io/visualizador/tornasol/orbita/#7) · [Volver a Tornasol](../)

[<img src="cover.jpg" alt="Órbita, esferas oscuras envueltas en cintas de luz y unidas por hilos naranjas y lilas" width="100%">](https://franpiaggio.github.io/visualizador/tornasol/orbita/#7)

[Oleaje](../oleaje/) sigue de largo. Hasta el segundo 26 es la misma pieza, cuadro por cuadro. Ahí el vuelo frena, la cámara sube y el mar se curva de a poco hasta ser una esfera, que resulta un cruce más de una red sin fin de esferas unidas por hilos de luz. La caída sobre uno de esos hilos termina en la franja del principio. Corre sola, sin gestos. Dura 57 segundos y sigue en ciclo desde la franja, sin volver a la chispa. La pieza completa está en [`index.html`](index.html): un fragment shader en WebGL 2, una sola pasada, sin texturas. El sonido se genera en el navegador.

Los gestos, las teclas, el número de formas y los parámetros de la dirección son los de [Oleaje](../oleaje/).

## El recorrido

| Segundo | Qué pasa |
| --- | --- |
| 0 a 26 | Oleaje: hilo, cintas, mar y el arranque del vuelo hacia el sol. |
| 26 | El vuelo frena, las olas se aplanan y la cámara sube hasta mirar el suelo desde arriba. El pulso se apaga. |
| 30,5 | La cámara se aleja y el suelo se curva. A los cuatro segundos ya es una esfera envuelta en las mismas cintas. |
| 33 | Detrás aparece la red: esferas e hilos que ondulan como las cintas, en todas las direcciones. |
| 36,5 | La cámara se aleja cada vez más rápido por adentro de la red, hasta salir de ella. |
| 44 | Desde afuera, la red entera es otra esfera: miles de cruces. |
| 45 | Vuelve a entrar y cae sobre la franja, el hilo que une el mundo del mar con su vecina. |
| 55 | El hilo ya es la franja plana del principio, con la red todavía detrás. La pieza sigue como en el segundo 3,5 y la red se apaga sola en siete segundos. |

## Cómo se cierra el mar y cómo vuelve a la franja

1. **Del plano a la esfera.** Al llegar arriba, la cámara del mar mira el suelo plano desde una unidad de altura. `cosmos()` dibuja ese mismo suelo como una superficie de curvatura `curl`: con 0 es el plano y con 1 una esfera de radio uno. Las cintas son las del suelo, apoyadas sobre la superficie desde el punto que quedó bajo la cámara, así que con curvatura cero las dos imágenes coinciden y el fundido de 0,8 segundos no se nota. Después `curl` sube y el mundo se cierra.
2. **Red.** `net()` es la distancia a una red cúbica: una esfera en cada cruce, de tamaño distinto, y un hilo hacia cada vecina, con tres de cada diez ausentes. Los hilos ondulan con `curve()`, la misma curva de las cintas. Lejos del origen `warp()` tuerce todo, así no se lee como una grilla. La red llega hasta 9,5 cruces del origen: son unas 3.500 esferas, y de lejos el conjunto es otra esfera.
3. **Escala.** La cámara se aleja 22 veces y vuelve en escala logarítmica: cada segundo multiplica la distancia. La bruma se adapta a esa distancia. Lo que la cámara atraviesa en el camino no se dibuja.
4. **Esferas e hilos.** Cada esfera se pinta con `field()`, el mismo campo de cintas, proyectado de frente con otro giro. Los hilos abren el espectro a lo ancho con `band()`, igual que una cinta. La franja se dibuja aparte, como una banda que sigue exactamente la curva de la cinta plana.
5. **Caída exacta.** El final del recorrido de la cámara está calculado: queda a una unidad de la franja, mirándolo de frente, con el hilo en el ángulo de `FLOW`. Esa es la cámara del primer cuadro de la pieza, que mira el plano de las cintas desde una unidad de altura. Entre 2,4 y 1,25 unidades de distancia la cinta plana ocupa el lugar de la franja. La red queda detrás, sin fundirse.
6. **Ciclo.** La primera pasada va de 0 a `LOOP`. Las siguientes arrancan en `HOME`, el segundo 3,5, con la franja ya abierta. El sonido llega al final con los niveles de ese segundo.
