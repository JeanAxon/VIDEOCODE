# Ficha de escenas — cajero_billete_falso

Las 52 tomas (beats 1-13) están animadas y con efectos desde el 2026-12-24. La crítica visual ya está aplicada. Falta que el dueño vea el resultado antes del render.
## Dónde está cada cosa
- Tomas: `utileria/planos_bXX_bYY.js`. Cada una: `{ n, titulo, foto, en, svg(t, v) }`. `foto` es el instante del fotograma aprobado: **el dibujo en ese instante no se cambia**; se anima antes y después.
- Personas (`elenco.js`): `senor cajera gerente vendedor tecnica tendero encargada amigo`.
- Poses (`poses.js`): `reposo muestra porLosBordes pinza alPecho tiendeCerca recibe empuja cruza ajustaLentes senala alOido…`; se unen con `pasar(a, b, p)`. `colocar` mueve a la persona para que su mano caiga en un punto; `manoEn` dice dónde quedó.
- Manos sueltas (`manos.js`): `abraza deLado deAbajo`. Piezas (`piezas.js`): `billeteK papel bolsa cajonDentro multa barrotes hojaPropia renglones fajoBueno emblema numeroBillete`.
- Lugares (`lugares.js`): `fachada vestibulo trasVentanilla vidrio vidrioAbierto mostrador mesaArriba gerencia escritorio tienda quejas placaFaro`.
- Tirón del billete: `tiron(t, corre, abre, op)` y `fondoTiron`, exportados de `planos_b01_b02.js`. La 21 es la 5 al revés (`corre` = 34·abre + 300·va + 340·fuera). La 29 es el tirón con el tendero; la 44 es la versión buena: coge el recibo, tira de él y solo entonces suelta el billete.
## Tiempo
- `v.s('palabra')` da el segundo dentro de la toma (`'que#3'` = tercera vez en el beat). `sv` suave, `golpe` con rebote, `ida(t, a, b, c, d)` va y vuelve.
- Orden que funcionó: entrada corta (0-0,4 s), gesto en la palabra, y una segunda reacción después de `foto` (mirar a cámara, bajar la cabeza, cerrar la boca).
## Luz y cámara
- Noche en la calle: `calleNoche` + `farol` + `brillo`. Banco: azul frío, fondo `borroso(…, 6)` en primeros planos. Papeles: `mesaArriba` + `calido`. Versión imaginada del banco (15): velo azul `#2D5BD0` al 38 %.
- El motor ya añade una cámara en mano suave; no cuenta como animación. Movimientos propios con `cam(svg, zoom, x, y)`.
- Acercar a una persona: cambiar `c.e` y recalcular `c.y` para que la coronilla no se mueva (`y = altoCabeza + alto * e`).
- Caras, manos y textos por encima de `y = 860`.
## Sonido
- Va en `guion.json` → `beats[].sfx` (`nombre`, `enSeg` desde el inicio del beat, `volumenDb`, `clase`). Solo se tocó ese campo; voz y texto intactos.
- Límite del perfil: 1 a 3 por beat, 20 a 30 en todo el video, el mismo como mucho 4 veces y en no más de 3 beats. Hay 32.
- Usados: metal_abanico (sale el billete), sello_goma (FALSO), barrido_papel (tirón), impacto_suave (cae la bolsa), puerta_boveda (cierra la gaveta), pagina_voltea (hoja), vidrio_toque (faro), tachon_marcador (tacha), latido_grave (gerente), whoosh_corto (vuelta al banco), odometro_rodar (cifras), encaje_pvc (el billete cae en su caja), brillo_cristal_01 (sonrisa, en el silencio), succion_vacio (rebobinado), obturador_01 ×2 (fotos), barrido_papel por 2.ª vez (tienda), clank_metal (barrotes). La sonrisa del tendero se apaga sin efecto, a propósito.
- Beats 9-13: rasgado_ticket (se despega FALSO), vidrio_toque ×2 (faro a contraluz y faros unidos: es el sonido del faro), impacto_madera_01 (cajón), sello_goma (RECIBIDO), barrido_papel (toma el recibo), pluma_firma (firma del NO), vidrio_notificacion («visto»), obturador_01 (foto del amigo).
- Al abrir beat (cuenta como «corte con efecto» si `enSeg` ≤ 0,25): whoosh_aire_02 (b2, se aleja la fachada), pagina_pasar_01 (b7, entran las dos mitades), papel_01 (b8, el tendero agarra), interruptor_01 (b10, luz del cuarto), ui_abrir_01 (b13, entra el mensaje). Beats 3, 5, 9, 11 y 12 abren sin efecto, a propósito.
- La mezcla baja cada efecto unos 4 dB, y otros 1,5 (impacto) o 4,5 (lo demás) si hay voz. Volumen de partida: impactos de −7 a −13; papel y movimiento de −3 a −4. Los del banco `banco_cc0` suenan unos 10 dB más bajos.
- Restar a `enSeg` lo que tarda el golpe del archivo (puerta_boveda 0,13 s; pagina_voltea 0,18 s; barrido_papel 0,12 s).
## Continuidad
- El sello FALSO está en las tomas 3, 4 y 5; en la 8, 13, 15 y 16 el billete va sin sello, como en los fotogramas aprobados.
- Él: billete en la mano izquierda de la pantalla. Empleada: ventanilla 2, siempre amable. Gerente: brazos cruzados y corbata naranja.
- Revisado en las tres láminas: misma ropa, K7 480 215 el falso, F2 716 904 el bueno (36 y 52), R5 093 … los del amigo, y el mismo faro.
- La 37 acaba acercándose al cajón y la 38 empieza dentro. La 52 acaba con el «100» a la altura del «100» de la toma 1.
- El beat 4 acaba con él mirando a cámara, boca cerrada y el billete algo más bajo; el 5 entra con el billete a cuadro completo.
## Declaraciones para el juez de dirección
- Mide `actor('nombre', …)` hasta 1,6 s después de la palabra, aunque ya haya otra toma. Si en esa toma el objeto se ve sin marcar, da «textos apagados»: marcar todo cajero, banco o persona nombrados que se vean (2, 19 y 24).
- Exige el 60 % de la caja dentro del cuadro. Si algo es mayor que el cuadro se marca la parte que se ve: `papel({ marca: 'billete' })` = etiqueta del número (17), `fachada({ acera: false })` + `ACERA` (7), `actorCabeza` = cabeza de quien está de espaldas (9 y 48). Nada de esto cambia un píxel.
- `contraste` ignora los textos dentro de `data-vc-ambiente` (lo que pone `txtDecorado`), igual que `auditar:visual`, y dice cuántos.
## Qué no funcionó
- Bajar una mano de la cara al reposo en línea recta: el brazo se dobla ante el pecho. Pasar por `muestra(l)` con la mano medio cerrada (`cierre: 0.5, abre: 0`; abierta parece un saludo). Ver toma 12.
- Abrir los dedos con `abre` mientras la mano tiene `objeto`: la pinza lo limita a 0,25. Quitar el objeto (`objeto: undefined`). Ver toma 6.
- Bajar el antebrazo sin girar `mano.dir`: la muñeca pasa de 35°. Girar las dos cosas a la vez. Ver toma 16.
- Objetos esperando quietos a medio cuadro (la bolsa de la 8): empiezan fuera y entran en su palabra.
- `caminar` de frente (guinada ±38) en las fases 0,15-0,35: las dos manos se juntan ante el vientre. Empezar en ≈ 0,4. Ver toma 25.
- Para que alguien se detenga hay que parar a la vez la fase de `caminar` y su posición. Ver toma 26.
- `parpadea` cierra el ojo 0,075 s antes y después: dejar 0,1 s libres alrededor de `foto`.
- Pasar de `golpe` a un fondo que se desliza: su rebote enseña el borde; usar `Math.min(1, golpe(…))`.
- La ceja es una sola para los dos lados: «levanta una ceja» se hizo subiendo ambas un instante.

- Un rostro que asoma mientras algo se abre: abrir primero del todo y subir la cara después (toma 38).
- Un brazo que se balancea al andar y cruza el vientre: darle su propia fase, solo hacia atrás (toma 39).
- Alejar la cámara sumando dos traslados: el sujeto se sale del cuadro. Anclar el zoom en él (toma 40).
## Pendiente
- 2026-12-24: aplicadas las seis observaciones de la crítica (6, 8, 20, 27, 36 y 50); los fotogramas `foto` de las tomas tocadas salen idénticos al píxel (la 24, solo remarcada, varía 1 nivel de 255 por redondeo).
- Verde: `juez:direccion`, `auditar:visual`, `partitura`, y sonido en `qa` (22,8 por minuto, 61,5 %).
- 2026-12-24, retoques aprobados por el dueño: toma 20 (filas vecinas en `VECINA`, y él coge el billete por la esquina sin número) y toma 37 (resplandor con degradado). Los `styleframes/` 20a, 20b y 37 quedan anteriores a esto. `contraste` en verde: 0 fallos.
- 2026-12-24, toma 37 (daba 4 destellos en 1 s): ya no alterna con cortes; día → noche → día → noche con tres fundidos de 0,32 s, `foto` idéntica al píxel. Falta repetir `ritmo` y, con el render nuevo, `auditoria_flashes`.
- `proyecto.json` lleva `modoCine`; falta repetir `qa` (brillo, contraste y saturación).
- Sin correr tras estos cambios: `ritmo` y mezcla. Los 32 efectos están sin escuchar.

## Capturas (desde la raíz del repositorio)
- `node proyectos/cajero_billete_falso/utileria/capturas.mjs --tomas=17-24` → 4 instantes por toma a tamaño completo en `salida/cajero_billete_falso/tandas/capturas/`.
- `… --tomas=17 --tira=1` → todos los fotogramas en pequeño; es la forma de ver poses intermedias. La última fila puede repetir el fotograma final.
- `… --tomas=1-52 --fijos=<carpeta>` → el instante `foto` de cada toma, para comparar con `styleframes/` (difieren unos píxeles de borde por el redondeo a fotograma).
- `node proyectos/cajero_billete_falso/utileria/medir_brazos.mjs 17,18` → codos y muñecas; manda lo que se ve.
- `npm run ver:beats -- --proyecto=cajero_billete_falso --beats=5..8` sobrescribe `ver_beats.png`: copiarla a `salida/cajero_billete_falso/tandas/tanda_N.png`.
