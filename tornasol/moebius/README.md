# Möbius

[Abrir](https://franpiaggio.github.io/visualizador/tornasol/moebius/) · [Ir al pliegue](https://franpiaggio.github.io/visualizador/tornasol/moebius/?desde=38#7) · [Volver a Tornasol](../)

[<img src="cover.jpg" alt="Una chispa recorre el borde de una cinta de luz azul y naranja entre los mundos de Órbita" width="100%">](https://franpiaggio.github.io/visualizador/tornasol/moebius/?desde=41#7)

El vuelo empieza como en [Órbita](../orbita/). La cámara se aleja del mar hasta que se ve la media vuelta de la cinta. Seguí la chispa que aparece en el segundo 39. Cuatro segundos después vuelve a pasar por el mismo lugar del anillo, pero por el borde de enfrente. Le lleva otros cuatro llegar al punto de partida. Es un solo borde.

## Recorrido

| Segundos | Imagen y sonido |
| --- | --- |
| 0 a 26 | Un hilo blanco se abre en colores. El plano se inclina, se levantan las olas y el pulso se acelera. |
| 26 a 38 | El vuelo frena y la cámara sube. El mar se curva y aparecen los mundos del fondo. |
| 39 a 43 | La chispa recorre la primera mitad del borde. Suenan ocho notas. |
| 43 a 47 | La chispa completa el recorrido. Las ocho notas vuelven en orden inverso. |
| 47 a 55,5 | La cámara baja sobre otra parte de la misma cinta. El mar ocupa de nuevo la pantalla. |

La primera pasada dura 55,5 segundos. Las siguientes vuelven al segundo 12, con las cintas ya abiertas, y duran 43,5 segundos. El tiempo de las ondas sigue avanzando.

## Controles

Un toque enciende o apaga el sonido. En el teclado, **Espacio** pausa, **←** y **→** saltan entre momentos del recorrido y **M** controla el sonido. Si el dispositivo tiene activada la opción de reducir movimiento, la imagen queda en pausa hasta que toques la pantalla o pulses Espacio.

Con `?desde=38` podés empezar en el segundo 38. El número en `#7` elige las formas de la portada. También funcionan los [parámetros de Tornasol](../#variantes).

En navegadores sin WebGL 2 se reproduce [una grabación](recorrido.mp4) con la semilla 7 en horizontal. Conserva el sonido, las teclas, el ritmo y el segundo de inicio. La paleta y las formas están fijas. Los navegadores que dibujan la escena en tiempo real no descargan el video.

## La cinta en el shader

La versión en tiempo real está completa en [index.html](index.html). El bloque `scene` es un fragment shader de una pasada, sin texturas, que se puede pegar en **Image** de Shadertoy. La página genera el sonido con Web Audio.

La sección transversal gira un ángulo `h(a) = a/2 + TWIST · sin(a)`. El seno concentra el giro cerca del pliegue. Al sumar una vuelta a `a`, el ángulo de la sección gana exactamente media vuelta. Por eso un punto con coordenada transversal `v` llega a `−v` y la curva `rimPoint` necesita dos vueltas para cerrarse.

En cada paso del rayo, `section` mide la distancia a un segmento de esa sección y calcula la velocidad con que el rayo se acerca a la superficie. Esto permite atravesar los tramos casi de canto sin perder el pliegue. En primer plano se ve el mismo campo de luz de Órbita. De lejos, `silk` ajusta el ancho de los hilos al tamaño de un píxel e invierte el orden de las franjas al cruzar la unión.
