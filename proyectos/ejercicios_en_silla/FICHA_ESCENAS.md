# Ficha de escenas — ejercicios_en_silla

**Estado:** tres arreglos y animación hechos y vistos en fotos seguidas (cuatro vueltas de 48, gráfica local autorizada solo para fotos). Después, a petición del dueño, se agrandó el maniquí en arranque, marcha y cierre (solo encuadre, dos vueltas de fotos; respaldo `20261226_113607_598_antes_de_agrandar`). Falta el clip en movimiento. Sin render. Respaldo previo: `20261226_110143_272_antes_de_animar`.

## Archivos
- `utileria/esqueleto.js`: ángulos → huesos, brazos y cámara (usa `three` para vectores y giros; por eso el navegador abre con gráfica).
- `utileria/cuerpo.js`: dibujo del maniquí (copia ampliada de la muestra, que no se tocó).
- `utileria/movimiento.js`: toda la ronda en función del segundo global: gestos, zonas rojas y cámaras. **Aquí se ajusta casi todo.**
- `utileria/escena.js`: rótulos, contador y aviso. `beats/beat_0N.js`: solo textos y repeticiones de cada parte.
- `proyecto.json`: se añadieron `fps`, `resolucion` y `beats` (103, 225, 225, 225, 225 y 96 fotogramas).

## Cómo funciona
- Postura por lado: `rodilla` 0..1, `extension` 0..1, `tobillo` -1 (punta lejos) a 1 (hacia ti). Brazos: `alza` 0..1, iguales los dos.
- Zonas por lado: cadera (tiñe el pantalón), muslo, pantorrilla y hombro, cada una con su intensidad.
- La luz cambia de lado con la cámara: la vista izquierda es el espejo de la derecha. Solo cambia en los cortes de cámara.
- La respiración da 9 vueltas exactas en el video, para que el final enlace.

## Cámaras ajustadas frente a `direccion.md`
| Cámara | Giro | Escala | Motivo |
|---|---|---|---|
| A (arranque y cierre) | 40° | 1,00 (antes 0,80) | maniquí un 25 % más grande; zapato estirado a 81 px del borde, cabeza a unos 84 px del título (en 1080) |
| M (marcha) | 40° | 0,90 (antes 0,80) | tope que deja el aviso: cabeza a unos 54 px de «Cadera y muslos» y suela a unos 60 px del aviso (en 1080) |
| MI (marcha, repetición 4) | -40° | 0,90 | la marcha desde su lado izquierdo; cuerpo centrado, para que la cabeza no se acerque al contador |
| AI (cierre, rodilla izquierda) | -40° | 1,00 | el cierre desde su lado izquierdo, a la altura de A y centrado como MI; así no repite la imagen del arranque |
| D / I | ±57,3° | 1,0 | es la de la muestra |
| PI / PD | ∓65° | 0,97 | silla entera y pie estirado: unos 77 px libres a cada lado (en 1080) |
| B | 20° | 0,66 | más de frente; en cruz las manos quedan a unos 103 px de los lados |

De A a M: 2,95–3,65, antes de que el aviso se vea entero. El aviso bajó 6 px (`top` 1019 en `index.html`; termina en y≈1668 de 1920, límite 1670).

Otros cambios: muslo en punta y talón casi apagado (0,07) para que mande la pantorrilla; «hacia ti» llega a unos 18°.

## Animación (en `movimiento.js` y `esqueleto.js`)
- `talon`: el talón se despega antes que la punta; al bajar llega primero la punta. Si la suela atravesara el suelo, `pierna()` sube el muslo lo justo.
- `porMano`: los brazos avanzan por distancia recorrida; la mano va a unos 2,2 m/s al subir y 1,7 al bajar, pareja.
- `pareja`: curva de velocidad casi constante para brazos y tobillos; el tobillo se interpola en radianes.
- `suelta`: dedos abiertos de 26,40–26,66 a 33,24–33,52. La palma mira al frente desde el inicio del arco; si no, queda en sombra.
- El cajón que acota el cuerpo (`cuerpo.js`) deja 13 cm alrededor de la mano, y 30 cm más para la sombra del suelo. Si se queda corto, corta los dedos en línea recta.

## Tiempos que mandan (sustituyen a la partitura de `direccion.md`; el código es la fuente)
| Tramo | Segundos (sube → baja) |
|---|---|
| Marcha | 3,62–4,34 → 4,42–5,20 · 5,25–5,97 → 6,05–6,95 · 7,00–7,72 → 7,80–8,70 · 8,75–9,47 → 9,55–10,45 |
| Cortes de la marcha | M → MI en **8,733** (fotograma 262, entre las repeticiones 3 y 4) · MI → D en **10,933** (fotograma 328, con el cambio de rótulo); pies apoyados en los dos. Ya no hay giro de cámara de 10,45 a 11,05 |
| Extensión | der. 11,10–12,25 → 12,65–14,60 · izq. 14,80–15,85 → 16,15–17,75 |
| Pie izquierdo | sube 18,52–19,22 · **1** en 19,60 (lejos 19,60–20,25, hacia ti 21,00–21,45) · **2** en 21,45 · baja 22,20–22,92 |
| Corte | **22,933** (fotograma 688), con los dos pies apoyados |
| Pie derecho | sube 22,96–23,68 · **3** en 23,70 · **4** en 24,64 · baja 25,55–26,50 |
| Brazos | **1** 26,65–27,85 → 28,20–29,85 · **2** 30,00–31,20 → 31,55–33,20 |
| Cierre | cortes B → AI en **33,433** (fotograma 1003, con «OTRA RONDA») y AI → A en **36,233** (fotograma 1087, pie izquierdo ya apoyado); sin acercamiento de cámara · rodilla izquierda 34,48–35,20 → 35,30–36,22 · rodilla derecha desde 36,26 |

## Medido
- Rodilla en alto (marcha, cierre y arranque): muslo a 35° sobre la horizontal, antes 24,6° (`pierna()` en `esqueleto.js`, -0,61 rad). Mismos tiempos; pico de 96°/s al subir y 75-89°/s al bajar. Respaldo `20261226_114030_478_antes_de_subir_rodilla`.
- Ninguna subida de marcha o extensión baja de 0,7 s y ninguna bajada es más rápida que su subida.
- Tobillo: 5,6° por fotograma como máximo. La suela no atraviesa el suelo y nunca hay dos pies en el aire.
- El final es igual al inicio en postura, músculo y cámara. Los dedos no entran en el asiento más que en el agarre aprobado (1,4 mm).

## Mirar en el clip
0. 36,233: la vuelta a A dura solo 12 fotogramas antes de que el video se repita; comprobar que no se sienta como un salto. Respaldo previo: `antes_de_cierre_izquierda`; fotos en `salida/ejercicios_en_silla/fotos/cierre_izq/`.
1. 26,75–27,00, 29,55–29,80 y 32,90–33,15: la palma gira rápido junto al muslo.
2. 20,95–21,50: que la punta venga hacia el cuerpo con «hacia ti» (tiempo estimado por la energía de la voz).
