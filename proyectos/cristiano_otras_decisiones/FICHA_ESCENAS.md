# Ficha de escenas · cristiano_otras_decisiones (beats 01-15)

## Cómo está montado
- `escenas.json` (`escenas/2`) lista los planos; cada plano se dibuja en `utileria/planos.js` y se corta 0,04 s antes de su palabra.
- `banco/index.html` muestra las piezas sueltas: hojas `poses`, `siluetas`, `objetos`, `lugares`.
## Utilería
| Qué | Cómo se llama |
|---|---|
| Personaje | `cuerpo.js` · `jugador({equipo, cara, pose, giroCabeza, parpado, numero, piernas, tinta, retrato})` |
| Caras aprobadas | `cabezas.js` (copia intacta): `seria seguro grito pensativo espejo espaldas` y `silueta` (nunca Cristiano) |
| Camisetas | `equipo`: `portugal madrid juventus united city neutra` · `camisetaColgada(equipo)` en percha |
| Poses | `POSES.cruzados/jarras/jarrasEspaldas/atras(r)` · `alcanza(lado, base, jugador, [x, y])` lleva la mano a un punto · cada brazo admite su `base` y `agarra: -1/1` (mano cerrada sobre un borde) · `pasoEspaldas(f)` · `celebraEspaldas(p, golpe)` · brazos por ángulos `{a, c, s1, s2, mano}` |
| Mano común | `manos.js` · `mano(tipo, marco, tinta, {pulgar, unas, brazo, oscura})` → `{borde, piel, forma}` · tipos `abierta apoyada posada cintura agarra suelta` · (0,0) = muñeca, `marco(u, v)` la lleva al cuadro; para un primer plano (beat 07) basta un `marco` que escale. En una pose: `mano` (las dos) o `tipo` `hacia: -1` (pulgar por fuera) y `tam` (agrandarla, 1,2-1,3 al alzar un trofeo) en cada brazo |
| Trazo | `trazo.js` · tonos de piel, `curva relleno borde pincel` (lo usan cuerpo y manos) |
| Ponerlo en cuadro | `puesta.js` · `pon(o, x, yOjos, escala)` · `dePie(o, x, ySuelas, escala, salto, sombra, filtro)` |
| Trofeos | `trofeos.js` · sólidos `copa(luz) balonOro(grados, eje) pedestal trofeoBalon` (la copa hueca es la silueta de la sólida; el balón es una esfera 3D proyectada que rueda sobre `eje`; el Balón de Oro lleva siempre su pedestal plateado y se agarra por él) · huecos `copaHueca balonHueco` |
| Rótulos | `rotulos.js` · `quiza paso dato placa marcador selloRumor sinPruebas` |
| Lugares | `lugares.js` · `campo(horizonte, 'noche'/'oro', luz)` `campoBorroso cespedArriba tunel vestuario boca cajon barrido` · `cajon(cx, ySuelas, ancho, número, luz)` es el podio macizo (sustituye a `escalon`) |
| Papeles | `papeles.js` · `mesa carpeta(abre) diario(abre)` |

## Luz y mundos
- PASÓ: noche azul, trofeos sólidos, filo frío (`puFiloAzul`). QUIZÁ: cielo dorado, trofeos huecos punteados, rótulo QUIZÁ, filo dorado (`conFilo`). Las tres señales van siempre juntas.
- Sombra de la cara a la izquierda del cuadro. El 10 y los compañeros van con `puSombra` y `puContraluz`, siempre de espaldas.
- La sombra del suelo queda fuera del filtro; si no, le sale filo.

## Cámara y espacio
- Rótulo en y 60-240 (sello RUMOR hasta 285). Subtítulo en y 872-960: nada que haya que leer por debajo de y 840.
- Cara: primer plano escala 0,62-0,84; medio 0,34-0,42. Cuerpo entero solo de espaldas.
- Cabeza casi de frente o de espaldas, con giro de 4° como máximo y sin deformarla.

## Continuidad
- Beat 1 Portugal · viñetas Madrid y City · beat 2 Portugal · beat 3 Madrid · beat 4 Juventus · beat 5 Madrid.
- RUMOR ocupa el mismo sitio y tamaño en los cuatro planos del beat 4. SIN PRUEBAS entra debajo con «probado» y ya no se mueve hasta el final; el diario pasa por detrás.

## Marcas para los controles
- `data-vc-rostro` sale solo en las caras de frente. `retrato: true` (el actor «cristiano» es la cabeza) solo en los tres primeros planos: 01 cara, 03 busto y 04 cara. Las viñetas se miden por su marco. En los demás planos se mide el cuerpo entero o el podio entero.
- `piezas.json` compara con `salida/<id>/referencia_piezas.mp4`, tres fotos de `Referencias/cristiano_rostro/` a 1 s cada una (solo para comparar).

## Qué no funcionó
- Brazo en alto que seguía hasta la axila: al doblarse asomaba un pico bajo la manga. `BRAZO.arriba` empieza justo dentro de la manga.
- Brazos en alto con la base `abajo`: rompen la axila. Usar base `arriba`; con `abajo`, abducción máxima de 66°.
- Brazos cruzados: la mano de delante va sobre el otro brazo (`posada`); la otra asoma tras el antebrazo y mete los dedos bajo el brazo.
- Botas de espaldas con tacos o en dos piezas: parecían pezuñas o garras. `BOTA_ATRAS` es una sola silueta lisa, suela recta, sin tacos; no añadir detalle.
## Reglas de 01-05 que siguen en pie (resumidas)
- El subtítulo del 04 pone «…» desde `proyecto.js`; el pelo de `cabezas.js` es definitivo. `index.html` deja visible el SVG para `piezas`.
- Césped en y 620, suelas en y 836-838. Pies siempre apoyados al festejar. Manos en la cintura con pulgar oculto; brazos cruzados bajo el pecho; al agarrar un trofeo, `pulgar: false`.
- Podio entero y suelas sobre la tapa del cajón; en el 05 el hueco de la fila queda libre bajo la copa.
- 03 podio: el acercamiento a la cara es exponencial y lleva `estela` (desenfoque solo mientras viaja); con la grada nítida la auditoría lo contaba como destellos.
- 05: la copa descansa en la mano `sostiene` (`manos.js`), con `recta: 'plomo'`; `contacto` repite base y manos sin filo azul.
## Beats 06-10 (`planos_06_10.js`)
- Piezas: `vitrina`, `bota/botaHueca`, `liga/ligaHueca`, `pelota`, `columna/basa` (nada flota), `tunelDoble`, `manoCerca`, `perchaCerca`, poses `remate` y `trote`.
- 07 y 09 comparten encuadre: en 07 la mano no llega a la celeste; en 09 la agarra. SEGÚN ÉL va de «Él» a «pero»; «Él» es la única del beat, el corte cae en su palabra.
- 07: brazo en horizontal con `sisa: true` (sin ella cuelga un pico bajo la axila). La marca de rostro entra cuando el barrido descubre la cara.
- 08: 18 balones exactos en la red; el tubo pasa de 18 a 23. 10: la celeste colgada va sin número, porque el City ganó sin él.
- 2021-22 (08) y 2022 (10) salen del storyboard; la voz no los dice.
## Beats 11-15 (`planos_11_15.js`)
- Sentado de frente: `ponSentado` (la capa de piernas no lleva marca de rostro), encuadre de muslos arriba; de cuerpo entero parecía de pie.
- Sentado de espaldas: `bancaAtras` primero y encima `cadera` + tronco, apoyados en la tabla con sombra; antes de la banca, `piernasEspaldas` recortadas: medias y botas asoman bajo la tabla. Con la tabla por delante parecía de pie tras una mesa.
- 12: `b12camiseta`, la gris en percha y «TÚ» en la tela. El actor conserva el nombre `manos_camiseta`, el aprobado para ese beat. Dos intentos con manos en primera persona fallaron: no volver a ponerlas.
- 08 y 09: `bota/botaHueca` es un trofeo inclinado en su soporte; plana sobre la peana parecía un zapato.
- El haz se llama `luz_foco` en `escenas.json`: `foco` es palabra reservada del esquema. `estadio` = torres o focos, `perchas` (11) = la suya, `tunel` = las salidas, `mano` = la mano sin antebrazo: el juez pide el 60 % de la caja en cuadro.
- `penumbra` + `haz`: ids distintos por plano. `sinNumero` depende del dibujo de `camisetaColgada`.
- 14: el corte es `Él#2` («el» y «Él» son la misma ancla); cara `seria` con párpados bajos. 15: ningún trofeo se apoya en otro; los sólidos salen antes del cielo dorado.
## Sonido
- Tres efectos por beat como máximo, uno al corte en 10 de 15 beats; ningún efecto en más de 3 beats. 13 y 14 llevan uno solo, muy bajo.
- `sonidos.json`: efectos por beat, todos del banco. La mezcla solo lee los de `guion.json` (`sfx`): hay que pasarlos allí. Faltan en el banco público de estadio y patada de balón.
