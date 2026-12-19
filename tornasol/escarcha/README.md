# Escarcha

[Abrir](https://franpiaggio.github.io/visualizador/tornasol/escarcha/) · [Con las formas de la portada](https://franpiaggio.github.io/visualizador/tornasol/escarcha/#7) · [Volver a Tornasol](../)

[<img src="cover.jpg" alt="Escarcha, las cintas de luz vistas a través de facetas de cristal" width="100%">](https://franpiaggio.github.io/visualizador/tornasol/escarcha/#7)

Empieza en el degradado de siempre, sin hilo ni chispa. A los 4 segundos la escarcha nace sobre la cinta más brillante y se extiende de a poco: las cintas pasan a verse a través de facetas que giran y destellan como una gema. Al final el cristal se quiebra y queda otra vez el degradado, así que el final empalma con el principio. Corre sola, sin gestos. Dura 52 segundos. La pieza completa está en [`index.html`](index.html): un fragment shader en WebGL 2, una sola pasada, sin texturas. El sonido se genera en el navegador.

| Gesto o tecla | Acción |
| --- | --- |
| Tocar | El primer toque activa el sonido. Los siguientes lo apagan o lo prenden. El navegador no deja sonar sin un gesto. |
| `Espacio` | Pausar o reanudar. |
| `←` y `→` | Saltar a la etapa anterior o a la siguiente. |
| `M` | Silenciar. |

Cada carga elige las formas al azar entre mil. Para repetir unas, agregá su número al final de la dirección, como en `#7`. Para cambiar el ritmo del guion, agregá `?ritmo=` antes del número, como en `?ritmo=1.5`.

## El recorrido

| Segundo | Qué pasa |
| --- | --- |
| 0 | El degradado original: cuatro cintas, polvo y grano. |
| 4 | La escarcha nace sobre la cinta principal y se extiende. Cada faceta tarda un par de segundos en formarse: primero apenas quiebra la imagen y después la separa. |
| 16,5 | Toda la pantalla es cristal, ya con aristas y destellos. Las facetas giran, cada una a su velocidad. |
| 22 | Cada faceta se parte en otras más chicas. |
| 29 | La red se acerca y gira cada vez más rápido. Los destellos se aceleran con el pulso. |
| 42 | Rotura. Las aristas se abren, la luz se cuela por los bordes y cada esquirla se achica hasta desaparecer. |
| 50 | Queda el degradado, igual que al empezar. |

## Cómo se arma el cristal

1. **Facetas.** `facets()` es un Voronoi: devuelve la distancia a la arista más cercana, el número de celda y su centro. Se llama dos veces, una para las facetas grandes y otra para las chicas.
2. **Refracción.** Una faceta congelada no cambia la luz: cambia desde dónde se la mira. Gira, agranda y corre las coordenadas con las que se dibujan las cintas, y abre más el espectro. Cada una usa valores propios, sacados de su número de celda.
3. **Giro y destellos.** Cada faceta tiene una inclinación que gira con el tiempo. Cuando queda de frente a la luz, lo que se ve adentro se enciende. El pulso solo late en esos destellos, sin mover nada.
4. **Escarcha.** Cada faceta tiene una demora propia: menor cerca del centro y menor todavía si su centro cae sobre la cinta principal. Cuando le llega el turno, su refracción crece de cero a uno sin saltos. Las aristas y los destellos aparecen recién al final.
5. **Rotura.** Cada esquirla es la parte de la celda que queda a más de cierta distancia de las aristas. Esa distancia crece hasta que no queda nada. En el hueco se ve el degradado sin refractar.

Las cintas, el polvo y el grano son los de [Hilo](../hilo/), con el espectro siempre abierto.

## Llevarlo a Shadertoy

El bloque `scene` de `index.html` usa la firma `mainImage` y solo necesita `iResolution` e `iTime`. Pegalo en la pestaña **Image**. Ahí `SEED` vale cero, el ritmo es 1 y no hay sonido.
