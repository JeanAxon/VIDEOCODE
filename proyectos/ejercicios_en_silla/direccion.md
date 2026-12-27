# Dirección — ejercicios_en_silla

**Metáfora maestra:** ninguna simbólica; el cuerpo es la explicación. Un maniquí hace la ronda contigo y el rojo dice qué trabaja.
**No cambia:** maniquí, silla, acabado, fondo, guion ni tiempos de voz. Solo ángulos, cámara, zonas encendidas y texto.

## Enfoque propio
- **Frente a la muestra `maniqui_silla`:** allí una pierna repite un gesto con cámara fija y cuenta segundos. Aquí trabajan las dos piernas y los brazos, cada ejercicio tiene la vista desde la que mejor se entiende y se cuentan **repeticiones**.
- **Qué se siente:** gancho, «esto sí puedo hacerlo» (abre con la rodilla ya subiendo). Giro, amplitud (la cámara se aleja y los brazos llenan el cuadro). Cierre, calma y ganas de repetir (pausa breve, «OTRA RONDA» y la marcha vuelve a empezar).
- **Piezas nuevas (del mismo maniquí):** pierna izquierda móvil; cadera, tobillos, hombros y codos móviles; zonas encendidas de cadera y muslo, pantorrilla y hombro, en ambos lados.

## Alternativas
| Frase | Idea A | Idea B | Idea C | Elegida y por qué |
|---|---|---|---|---|
| "Tus piernas pueden trabajar" | sentado quieto y luego se mueve | rodilla ya subiendo en el primer fotograma y después se estira la otra pierna | detalle del muslo encendido | B: hay movimiento desde el fotograma 0 y enlaza con el final |
| "baja despacio sin dejarla caer" | texto «despacio» solo | la bajada dura 1,75 s frente a 1,15 s de subida y el rojo no se apaga hasta apoyar | cámara lenta | B: se copia con el cuerpo, sin truco |
| "sube los brazos por los lados" | misma cámara lateral | frente puro | tres cuartos casi frontal y más lejos | C: de lado el brazo cercano viene hacia la cámara; de frente las manos se salen por los bordes |
| "repite la ronda" | flecha circular | el maniquí vuelve a marchar y corta con la rodilla a medio subir | descanso inmóvil | B: el propio bucle es la repetición |

## Convenciones para quien anima
- Segundos **globales** del video (36,633 s; 1099 fotogramas a 30 fps). Derecha e izquierda son **del maniquí**; la derecha es la cercana en la muestra.
- Los inicios de beat y de voz salen de `audio_tiempos.json`. Los segundos **por palabra** (marcados ≈) son un reparto por sílabas: esa fuente no trae palabras. Compararlos con el audio al animar; si una palabra se desvía más de 0,15 s, mover su gesto sin cambiar el orden ni invadir el siguiente.
- Curva: la `suave` de la muestra. El músculo se enciende 0,14 s antes del gesto, sigue al esfuerzo y se apaga al apoyar.
- **Postura base (P0):** cadera 90°, rodillas 90°, tobillos 0°, pies planos. Tronco vertical (0 a 3° adelante), 8 cm o más separado del respaldo, sin balanceo. Hombros bajos, codos 15°, manos a los lados del asiento.
- **Gestos:**
  - *Rodilla arriba:* cadera 90→115°, rodilla 90→115° (espinilla vertical), tobillo 0°.
  - *Pierna estirada:* rodilla 90→5°, cadera 90→93°.
  - *Punta lejos / hacia ti:* tobillo a 35° de extensión / a 15° de flexión; rodilla y cadera quietas.
  - *Brazos arriba:* hombro separado de 10 a 165° en el plano lateral, codo 15→5°, palmas al frente, clavícula sube 5° como máximo.

## Cámaras
Giro: 0° = de frente, 90° = perfil derecho, negativo = lado izquierdo. Escala 1 = tamaño de la muestra. Son valores de partida: se ajustan en las fotos fijas hasta cumplir el margen.

| Cámara | Giro | Escala | Para qué | Debe caber (lienzo 1080×1920) |
|---|---|---|---|---|
| **M** marcha | 40° | 0,85 | ver los dos muslos | cuerpo y silla enteros entre y=560 y y=1490; debajo queda libre la franja del aviso |
| **D** derecha | 55° (la de la muestra) | 1,0 | pierna derecha estirada | zapato a 70 px o más del borde |
| **I** izquierda | −55° (espejo de D) | 1,0 | pierna izquierda estirada, sin que la tape la derecha | igual que D |
| **PI / PD** pie | −65° / 65°, 5° de altura | 1,15 | arco del tobillo y pantorrilla | de la cadera a la punta con 70 px libres; solo puede recortarse el respaldo |
| **B** brazos | 35° | 0,72 | manos en alto y brazos en cruz | manos entre y=560 y el suelo, a 60 px o más de los lados |

- Deslizamientos suaves: M→D 10,50–11,00 · I→PI 17,75–18,45 · PD→B 25,93–26,95 · B→M 33,15–34,15.
- **Solo dos cortes**, siempre con los dos pies en P0, para que el cuerpo no salte: 14,70 (D→I) y 23,45 (PI→PD). Fuera de esto, cámara quieta.

## Partitura
Subida → pausa → bajada. La bajada siempre dura más.

| Beat | Segundos | Movimiento | Zona roja | Cámara | Contador |
|---|---|---|---|---|---|
| **01** 0,00–3,43 | 0,00–0,375 → 0,475–1,45 | rodilla derecha: empieza al 50 % y subiendo; baja | cadera y muslo der. | M | — |
| | 1,50–2,35 → 2,50–3,40 | pierna izquierda se estira y baja; termina en P0 | muslo izq. | M | — |
| **02** 3,43–10,93 | 3,50–4,15 → 4,25–5,20 | rodilla derecha | cadera y muslo der. | M | **1** en 3,50 |
| | 5,25–5,90 → 6,00–6,95 | rodilla izquierda | cadera y muslo izq. | M | **2** en 5,25 |
| | 7,00–7,65 → 7,75–8,70 | rodilla derecha | cadera y muslo der. | M | **3** en 7,00 |
| | 8,75–9,40 → 9,50–10,45 | rodilla izquierda; P0 | cadera y muslo izq. | M, luego a D | **4** en 8,75 |
| **03** 10,93–18,43 | 11,00–12,15 → 12,85–14,60 | pierna derecha se estira y baja; P0 | muslo der. | D | **1** en 11,00 |
| | 14,80–15,85 → 16,15–17,75 | pierna izquierda se estira y baja; P0 | muslo izq. | I, luego a PI | **2** en 14,80 |
| **04** 18,43–25,93 | 18,45–19,30 | pierna izquierda se estira y se queda arriba | muslo izq. tenue | PI | — |
| | lejos 19,80–20,45 · hacia ti 21,10–21,65 | tobillo izquierdo, siguiendo la voz | pantorrilla izq. | PI | **1** en 19,80 |
| | lejos 21,65–22,10 · hacia ti 22,10–22,55 | tobillo izquierdo | pantorrilla izq. | PI | **2** en 21,65 |
| | 22,55–23,45 | izquierda baja; P0 | se apaga | PI | 2 |
| | 23,45–24,10 | pierna derecha se estira | muslo der. tenue | PD | 2 |
| | lejos 24,10–24,52 · hacia ti 24,52–24,95 | tobillo derecho | pantorrilla der. | PD | **3** en 24,10 |
| | lejos 24,95–25,37 · hacia ti 25,37–25,80 | tobillo derecho | pantorrilla der. | PD | **4** en 24,95 |
| **05** 25,93–33,43 | 25,80–26,65 | derecha baja (cruza el cambio de beat); P0 | se apaga | a B | — |
| | 26,65–28,05 → 28,25–30,00 | dos brazos por los lados | hombros | B | **1** en 26,65 |
| | 30,00–31,25 → 31,45–33,05 | dos brazos; manos de vuelta a la silla | hombros | B | **2** en 30,00 |
| **06** 33,43–36,63 | 33,05–34,35 | P0, quieto; entra «OTRA RONDA» en 33,43 | apagada | a M | — |
| | 34,35–35,10 → 35,20–36,20 | rodilla izquierda, en «repite» ≈34,37 | cadera y muslo izq. | M | — |
| | 36,258–36,633 | rodilla derecha sube hasta el 50 % (subida completa de 0,75 s) | cadera y muslo der. | M | — |

**Bucle:** la subida de 0,75 s empieza en 36,258 y termina en 0,375 del video siguiente. Cámara M, luz, zona y postura son iguales al final y al inicio; no repetir el mismo fotograma dos veces.

## Texto en pantalla
Solo los textos aprobados por el dueño, tal cual. Ningún otro rótulo ni subtítulo. Tipografía y sitio de la muestra: título de 96 px arriba a la izquierda (hasta dos líneas), zona de 54 px debajo y círculo a la derecha, todo por encima de y=560.

| Segundos | Título | Zona |
|---|---|---|
| 0,00–3,43 | 4 EJERCICIOS EN SILLA (ancho completo, visible desde el fotograma 0) | — |
| 3,43–10,93 | MARCHA | Cadera y muslos |
| 10,93–18,43 | ESTIRA LA PIERNA | Muslo |
| 18,43–25,93 | PUNTA Y TALÓN | Pantorrilla |
| 25,93–33,43 | BRAZOS ARRIBA | Hombros |
| 33,43–36,63 | OTRA RONDA | — |

- **Aviso, en la marcha:** «PARA SI HAY DOLOR, / MAREO O FALTA DE AIRE», de 3,60 a 10,45 (6,85 s). Dos líneas de 68 px, blanco y negrita, «PARA» en el coral de la muestra, bajo la silla: entre y=1510 y y=1670 y entre x=60 y x=950. Entra en 0,2 s y queda fijo. Convive con título, zona y contador sin tapar al maniquí; más abajo podrían cubrirlo los botones de la plataforma.
- **Contador:** el mismo círculo, con el número y debajo «DE 4» o «DE 2» en lugar de «SEG». El número cambia **al empezar** cada repetición, sin rebote, y el aro avanza con ella. Oculto en los beats 01 y 06 y hasta la primera repetición de 04 y 05. En la extensión es una repetición por pierna: 1 derecha, 2 izquierda.

## Ritmo
- Primeros 3 s: rodilla y rojo (0,00), la rodilla baja (0,475), la otra pierna se estira y se enciende (1,50) y baja (2,50).
- La espera más larga sin un gesto, número, cámara o texto nuevo es de unos 1,75 s (la bajada lenta), con la pierna o los brazos en movimiento.
- Sin partículas, flechas, destellos ni temblores.

## Fotos fijas para el dueño, antes de animar
0,00 · 5,90 (marcha con aviso) · 12,40 · 16,00 · 20,50 · 21,65 · 24,52 · 27,35 (brazos en cruz) · 28,15 (manos en alto) · 35,15 (OTRA RONDA) · 36,60 (comparar con 0,00).

## Crítica visual
Pendiente: se hace con las fotos fijas delante, abiertas a tamaño completo. Mirar primero:
1. Brazos: que el hombro no se deforme al subir y que las manos no toquen el texto.
2. Pierna izquierda: que en M se vea su muslo encendido y que en I y PI no la tape la derecha.
3. Tobillo: que las dos posiciones se distingan solo con la imagen.
4. Aviso: que se lea de un vistazo y no toque los pies ni las patas de la silla.
