# Ficha de escenas — pasta_dientes_como_se_hace

## Estado
- Tanda 1 (beats 1–4): aprobada por el dueño, con retoque t8.
- Tanda 2 (beats 5–8): construida; falta que la vea el dueño. Fotos en `fotos/tanda2`.
- Tanda 3 (beats 9–12): construida, vueltas gastadas. Fotos en `salida/<id>/fotos/tanda3` (hoja_1 a hoja_6). Falta que la vea el dueño. Sin juez de piezas, `ritmo` ni `auditar:visual`. 10 piezas nuevas en `piezas.json`.
- Beat 8: arreglado el espejo del remate (mango, reflejo y sin tapar la cara). Para que cupiera, la cámara de ese plano ahora se aleja en vez de acercarse.

- Tanda 4 (beats 13–15): construida y mirada en fotos. Fotos en `fotos/tanda4`; inicio y fin de los 15 beats en `fotos/continuidad`. Falta que la vea el dueño. 10 piezas nuevas en `piezas.json`, sin juez.

## Qué queda a la vista (beats 1–4)
- Yemas al borde de la piedra; rayitas en el fleco; borde de tinta algo dentado en patillas; jabalí poco claro cuando sale cortado; rayado de sombra en rodilla (03:4.4) y brazo (04:6.2).

## Archivos
- `utileria/mundo.js`: `mundo()` construye todo una vez. `m.lugar('bosque'|'boca')` apaga lo opcional; llamarlo primero en cada fotograma. `m.camara(t, planos, fin, sacude)`, `m.subtitulo(beat, t)`, `m.rotulo` (época), `m.tumbar`, `m.polvareda`, `m.cristal(k|null, t)`, `m.haciaCamara`.
- `palabra(beat, 'texto', n)`: segundo real de la palabra. Nunca escribir segundos a mano para una acción.
- `utileria/protagonista.js`: `crearProtagonista`. `agregarTraje(nombre, grupo, pernera)` + `vestir(nombre)`; `afeitar('larga'|'recortada'|'corta')`; `collar` va aparte de la ropa y no se apaga.
  - `posar({ patas, der, izq })`: `der` e `izq.libre` = `{ tipo: 'indice'|'pinza'|'yemas'|'puño', punta, cabeza: true, dedos, palma, codo }`; con `cabeza: true` todo va en unidades de la cabeza (boca: `[0, -0.25, 0.30]`). `yemas`: pulgar e índice se tocan en el punto (la mejor para apretar algo pequeño). Sin `pierna` no hay carne en la mano.
- `utileria/actuaciones.js`: `GESTOS` y `mezclar(a, b, k)`.
- `utileria/diente_gigante.js`: `diente.poner({ hoyo, podrido, mancha })`; `boca.ponerTapon`, `ponerFibras`, `ponerDedo`, `ponerAire`. Faltan los estados surcos y capa brillante (beats 6, 13 y 14).
- `utileria/bosque_rio.js`: `acomodar('sentado'|'cenital'|'giro', t, camara, { arenaK, moscaT })`.
- `utileria/craneo.js`: calavera, nervio y vidrio de la muestra. `utileria/tinta.js`: `sinTinta`, `plano`.
- Retoque t8: `piedraMano()` es la piedra de la mano (tamaño real, sin `scale`) y `piedraAfilada` queda para el primer plano. `crearFleco` y `crearTirante` forman el traje de piel. `bigotes[x].montar(gesto)` lleva el bigote por delante del labio en las tres barbas; `posar` ya lo llama. `GESTOS.grito.arriba` = 0,20: más alto, el labio se sube a la nariz.

## Tanda 2 (beats 5–8): archivos nuevos
- `utileria/epocas.js`: `epocas()` envuelve `m.lugar` y restaura todo al salir. `e.entrar(lugar, traje, { pie, giro, en })`, `e.boca()`, `e.llevar(objeto)`, `e.dientes('amarillo'|'blanco'|'negro', k, desde)`, `e.hilera(gesto, tapon)`, `e.hollin`, `e.enYema`, `e.soplo` / `soplo2` (`poner`, `cortina`), `e.migas`.
  - `actuar(p, o)`: como `posar`, pero cada mano admite `{ a, b, k }` y hay `cachetes: 0..1`. `empuñar(i, punto, eje, palma)` para mangos; `alinear(objeto, punto, eje)` coloca el objeto. De pie: `patas: DE_PIE`.
  - Trajes: `lino` (sentado), `lino_pie`, `toga`; `trajeToga(tela, borde, paño)` para otros.
- `utileria/patio_egipcio.js`, `utileria/terraza_romana.js` (con `traerVecinos()`), `utileria/boca_aspera.js` (surcos reales), `utileria/laminas.js`.
- Los beats 5–8 llevan `perezoso: true`: sin eso la página tarda más de 30 s en abrir y `fotos` falla.

## Pinos (pedido del dueño)
Láminas pintadas con una sola línea por piso que giran hacia la cámara. Cerca: línea oscura; medios: fina y pálida, y menos árboles para que no asomen dobles detrás; lejos: sin línea. Vistos limpios en 01:0.5, 01:2.4, 01:5.6, 02:4.36 y en series con la cámara en movimiento (01:2.0–3.6 y 04:4.9–5.8); no se ha visto en video.
Cuidado: lo que lleva `sinTinta` no tapa las líneas de lo que tiene detrás.

## Qué queda a la vista (beats 5–8)
- Carbón y corteza (08:3.7): los puños tapan casi todo el carbón.
- Vecinos (08:3.0): costura visible en la caída de la toga, a la cintura (va partida para que puedan agacharse).
- Granos (06:1.6): muchas líneas de faceta. Polvo de concha (06:7.1): lomas muy redondas.

## Tanda 3 (beats 9–12): archivos nuevos
- `utileria/cuarto_aseo.js`: `aseo()` → `a.entrar({ giro, en, luz })` (tirantes, barba corta, todo lo suelto apagado), `a.actuar(o)` (como `actuar`, y mueve las mangas), `a.L(punto)` (cuarto → coordenadas de sus manos, sin giro), `a.dir(v)` (dirección de la cabeza). `a.c`: `poner(objeto)`, `acomodar(cam)` después de `m.camara`, `agua(si)`, `traerSuegra()`, `traerPintor()`. Para el azulejo del 13: `a.c.pared` (papel) y `a.c.zocalo`. Otro traje: `p.agregarTraje` y `p.vestir` después de `a.entrar`; `crearMangas(p, color, hasta)`.
- `utileria/aseo_objetos.js`: `orientar(objeto, punto, Y, Z)`; `PASTA` y `SUEGRA` son los colores fijos.
  - `crearCepillo(mango, cerdas, usado)`: cerdas a +Z, cabeza en y 0,156. El de él es el de hueso (sin argumentos); el de la suegra, `crearCepillo(SUEGRA, '#f6ecd0', 0.4)`.
  - `crearFrasco()`: base en el origen, `nivel(0..1)`. Sitio fijo: `SITIO` en `beats/beat_10.js`.
  - `crearTuboMetal(banda, relleno)`: el suyo es `('#58b3a4', PASTA)`; `poner({ aprieta, en, cristal })`, boquilla en y `BOQUILLA`, `tapa.visible` (nunca vista en fotos). `crearChorizo(color).salir(k, camino)`.
  - También `crearCrema`, `crearRayos`, cuenco, cuchara, botella, jarabe, lata y paleta.
- `utileria/frasco_por_dentro.js`: el frasco desde dentro, en x = 60.

## Qué queda a la vista (beats 9–12)
- Dentro del frasco (11:2.2–3.5): los subtítulos caen sobre las cerdas, y la punta del mango morado atraviesa el vidrio.
- Glicerina (10:2.9): la mano tapa el cuello de la botella. Pasta en 10:3.9: los grumos casi no se ven. Tubo (12:2.1): la mano tapa la cola.
- 12:7.2: el cepillo de la suegra queda cortado por el borde y sin mano a la vista. Polvo del bigote (09:6.9): parecen gotas sueltas.

## Tanda 4 (beats 13–15): archivos nuevos
- `utileria/siglo_veinte.js`: `veinte()` → `v.entrar({ en, k, luz, ropa, t })` (k 0 papel … 1 azulejo con foco y pijama), `v.actuar`, `v.marco.pegar(cam)` (espejo = cámara). También `crearBote` y `crearPerlitas`.
- `utileria/fluor.js`: `fluor()` → `F.entrar()`; todo cuelga del diente sano (x = −PASO). `F.capa.poner(k)`, `F.bolitas[i].apagar(k)`, `F.tizas`, `F.perlas`, `F.placas`, `F.gota`, `F.polvo`, `F.destello`. El diente malo conserva su hoyo a propósito: el flúor no repara.
- `utileria/campamento.js`: `campamento()` → `K.entrar()`, luego `m.camara` y `K.acomodar(t)`; `K.tienda.abrir(k)`, `K.dormir(...)`, `K.humo(t)`; `enCuerpo(p)` pasa puntos del mundo al cuerpo.
- Cambios mínimos en lo compartido: `cuarto_aseo.js` expone `crearSuegra`, `c.lampara`, `c.cuadro` y `a.mangas`; `epocas.js` exporta `crearSoplo`.
- El beat 15 toma sus tres primeras cámaras de `planos` del beat 1: si cambian allí, cambian aquí.

## Qué queda a la vista (beats 13–15)
- Las bolitas de flúor de la cara de delante quedan en parte bajo el subtítulo (13:6.5, 14:6.8).
- La mano izquierda tapa la cola del tubo (13:4.6) y la derecha pasa por la boca de él, cortada por arriba.
- Pliegues de la tienda con líneas juntas cerca de la punta al abrirla (15:5.4).
- En el alivio (15:3.7) la pierna de carne apenas asoma por la izquierda.

## Corrección tras el juez ciego (10 piezas graves)
Respaldo previo: `.snapshots/20261226_213802_184_antes_piezas_graves`. Fotos en `fotos/j1`, `j2`, `j3`. Falta que un juez nuevo las vuelva a juzgar.
- `fluor.js`: `crearTiza` es una barra con un extremo entero y otro roto; `F.polvo.poner(t, t0, origen)` son motas finas; las bolitas llevan una «F» (`letraF`): tras `m.camara` hay que llamar `F.mirar(cam)`.
- Beat 14: dos tizas frotan y luego quedan en montón sobre el diente (`NT`). Beat 6: surcos estrechos, cámara más alta, y los granos se quedan al final de su surco.
- `epocas.js`: con `cachetes` el bigote solo sale hacia delante; el hollín son tiznajos desparejos.
- `campamento.js`: la manta es una tela a cuadros que cae por los lados; la palma de la suegra se lee abierta.
- `rocaPartida(sem, color)` (`boca_aspera.js`): piedra de caras grandes sin líneas de malla; la usan los granos y las brasas.
- La túnica de piel se ciñó al pecho (beats 1 a 4, ya aprobados: cambia unos milímetros).

## Segunda corrección de piezas (6 graves y las que «parecían otra cosa»)
Respaldo previo: `.snapshots/20261226_220201_300_antes_piezas_2`. Fotos en `fotos/k1`, `k2`, `k3`. Falta que las juzgue un juez nuevo.
- Afecta a los beats 1 a 4, ya aprobados: túnica de piel con cuerda y cintura recogida, tela por debajo del tronco, y pierna de carne con corte de jamón (`protagonista.js`). `posar` admite `pierna.P`, la dirección de la palma.
- `crearCerdas({ tono, usado, filas, columnas, semilla, sucio, alto })`: mechones en una malla, con normales de bloque para que la tinta no los ennegrezca. Dentro del frasco, 21 × 9 finos; en la mano, 9 × 4.
- `crearTuboMetal`: opaco, con etiqueta pintada (muela = pasta, pincelada = pintura). `cristal` es una ventana pintada, tampoco transparenta. `medidaTubo(y)` da su medio ancho y fondo. No recibe sombra: salía escalonada.
- `crearChorroPolvo().poner(t, de, a, sale, w)`: el polvo de la lata. Botella con nivel de líquido.
- `epocas.js`: `regazo(mat, borde)` es la falda egipcia, de una pieza. `patio_egipcio.js`: pirámides que ya no se cortan, cáscaras y pómez nuevas.
- `terraza_romana.js`: brasas, carbón y corteza nuevos. `fluor.js`: tizas gruesas de colores, perlas y capa más clara. `campamento.js`: la manta baja hasta el suelo por delante; `K.humo` son volutas.
- Queda a la vista: 05:4.6, las medias cáscaras se amontonan junto a la pómez; 10:2.9, el colmillo del collar cae justo encima del corcho; 12:6.25, las puntas del cepillo morado se ven punteadas; 15:5.4, líneas juntas en los pliegues de la tienda.

## Tercera corrección de piezas (3 graves y las que «parecían otra cosa»)
Respaldo previo: `.snapshots/20261226_223721_529_antes_piezas_3`. Fotos en `fotos/m1`, `m2a`, `m2b`. Falta que las juzgue un juez nuevo.
- `crearCerdas({ tono, usado, alto, suelto })`: bloque blanco cortado a ras con mechones pintados, igual en todos los cepillos; `suelto` es la versión de muy cerca (frasco). Ya no hay `filas`, `columnas`, `semilla` ni `sucio`. En el frasco los cepillos se ven de perfil y la comida va medio hundida (`hunde`).
- Beat 3: la brea sale de una bola en una mano y se estira en diagonal en cuatro hilos hasta los dedos de la otra; manos y cámara suben unos 10 cm (beat ya aprobado por el dueño: enseñárselo).
- Beats 12 y 13: el tubo se agarra con `empuñar` y pose `vaso`. En el 12 el cepillo de la suegra llega en diagonal. `crearPincel` es el pincel del pintor.
- `epocas.js`: dientes de abajo cuadrados solo con `e.hilera`; franja roja en la toga. Corteza y carbón con placas irregulares (`placas`). Tizas más finas y largas, con el extremo entero hacia la cámara.
- Pedir más de 5 o 6 beats en una sola orden de `fotos` puede dar «page.goto: Timeout»: partir en dos.
- Sin arreglo desde el dibujo: `pino`, `tapon_brea`, `granos_asperos`, `surcos`, `cachetes`, `lata_polvo`, `capa_brillante`, `polvo_perlado`, `tienda_campana` y `suegra_dormida` las describió bien el juez, pero con palabras que no coinciden con `acepta`.

## Pendiente
Ver en video los beats 5 a 15 (solo hay fotos sueltas). Aprobación del dueño de las tandas 2, 3 y 4, juez de piezas, `ritmo`, `auditar:visual`, crítica visual en `direccion.md`.
- `ver_beats.png` sale con el primer cuadro de los beats 1 y 3 en negro; en `fotos` esos momentos (01:0.5, 03:0.6) salen bien. `capturaSegura: true` ya está en `proyecto.json`: mirar aun así el arranque del MP4.
