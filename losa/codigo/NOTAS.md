# dune.glsl

[Abrir](https://franpiaggio.github.io/visualizador/losa/codigo/) · [Las capas](https://franpiaggio.github.io/visualizador/losa/codigo/#34) · [El shader](dune.glsl) · [Losa, la pieza original](../NOTAS.md) · [Volver al proyecto](../../)

[<img src="cover.jpg" alt="El desierto de pilares con los colores de las normales, la tormenta al fondo y el código del shader en la esquina" width="100%">](https://franpiaggio.github.io/visualizador/losa/codigo/)

Losa con su propio código en pantalla. Abajo a la derecha sube el fragmento que dibuja lo que se está viendo, con algunos valores en vivo. En la duna, la persona y los pilares, una línea fina marca en la imagen de qué habla el código y le pone nombre. Cuando llega la tormenta, la imagen se abre por capas y después se vuelve a armar.

El shader es el de [Losa](../), sin cambios. Está copiado en [`dune.glsl`](dune.glsl). `iTime` es el segundo del guion. Lo que se ve en pantalla son extractos: los mismos nombres y números, con menos casos.

| Gesto o tecla | Acción |
| --- | --- |
| Arrastrar | Mirar alrededor. Al soltar, la cámara vuelve a su lugar. |
| Toque o `M` | Activar o apagar el sonido. |
| `Espacio` | Pausar o reanudar. |
| `C` | Sacar o poner el código y las capas. |
| `←` y `→` | Saltar entre las doce partes. |
| `#34` en la dirección | Empezar en ese segundo del guion. |
| `?codigo=0` | Abrir sin el código. |

## Las capas

| Segundo del guion | Capa | Qué muestra |
| --- | --- | --- |
| 35 | steps | Cuántos pasos dio cada rayo. Lo más claro costó más. Al lado, la escena cortada de costado y un rayo que avanza. |
| 37,5 | distance | Líneas a igual distancia de los pilares y de los huecos, y el relieve del muro de polvo. |
| 39 | normals | Hacia dónde mira cada superficie. |
| 40,6 | occlusion | Cuánto aire hay alrededor de cada punto. |
| 41,9 | albedo | El material sin luz. |
| 43,1 | light | La luz sin material. |
| 44,6 | air | El cielo, la bruma y la tormenta, sin las superficies. |
| 46 | | Todo junto: la imagen terminada. |

El comienzo va un 36 % más rápido que en Losa, la salida por el hueco casi al doble y las capas pasan más lento. La vuelta dura un poco menos de dos minutos.

## Cómo está hecho

1. **Las capas.** Un segundo programa usa la misma escena y muestra un resultado intermedio. Qué capa le toca a cada píxel depende de a qué distancia pegó su rayo. En la primera depende de cuántos pasos dio.
2. **La línea del barrido.** Se dibuja al final, donde la distancia guardada en cada píxel cruza la del barrido. Por eso también recorre las siluetas.
3. **El corte.** Es `map()` sobre un plano vertical que pasa por la cámara. El radio de cada círculo es la distancia que devuelve en ese paso.
4. **El texto.** Es texto común de la página. En cada cuadro solo se mueve y cambia de opacidad, así el navegador no tiene que volver a acomodar nada.
5. **Sin tirones.** Antes de mostrar la imagen se dibuja, en chico, un cuadro de cada momento que usa un programa distinto, para que la placa los prepare durante la carga. La resolución se queda en un valor que la placa resuelve con margen.

## Llevarlo a otra pieza

Las piezas de Hormigón comparten las funciones base (`map`, `march`, `normalAt`, `occ`, `shade`, `trace`, `camera`, `grade`) y la tabla de la cámara. En [`index.html`](index.html) hay que copiar los estilos, el `<aside>`, los programas de las capas y el bloque `codigo`, y escribir dos cosas nuevas:

- **El bloque `guion`:** qué capas pasan, en qué segundo, qué fragmentos se muestran y, si hace falta, a qué punto de la escena apuntan y con qué nombre.
- **El bloque `capas`:** cómo se saca cada resultado intermedio en esa escena.
