# Ficha de escenas — tres_cocos

Estado: 11 de 11 beats dibujados; tanda 3 con sus dos rondas gastadas. Falta el visto bueno del dueño.
Fotos: `salida/tres_cocos/fotos/tanda1_final`, `tanda2_final`, `tanda3_final` (hoja_1..4) y `tanda3_pasos_r1` (hoja_1..3: último y primer fotograma de cada beat, antes de arreglar los arranques del 02 y del 04).
Planos: `utileria/planos_b01_b04.js`, `planos_b05_b08.js`, `planos_b09_b11.js`. Tiempos siempre con `v.s('palabra')`; si se repite en el beat, `v.s('y#2')`.

## Piezas
| Archivo | Qué da |
|---|---|
| `base.js` | `DEFS`, `palabra`, `tramos`, `campana`, `tiembla`, `camara`, `fondo`, `mesa`, `rotulo`, manos (`pon`, `deLado`, `deArriba`, `abraza`, `puntoDe`), `vapor`, `destello`, `astillas` |
| `piezas.js` | De la muestra: `COCO`, `MITADES`, `MARTILLO`, `aceite`, `chorro`, `HEROE`, `PILA`, `galleta`. Nuevas: `mitadLibro`, `mediaPieza`, `leche`, `chorroLeche`, `anilloLeche` |
| `recetas.js` | `ladoTrapo`, `nudoTrapo`, `COCO_VACIA`, `chorroAgua`, `vaso`, `pulpa`, `cruda`, `dora`, `BANDEJA`, `PALMA`, `bolArriba`, ingredientes, `nevera`, `hornoDentro`, `bandeja`, `CUCHARA_PERFIL`, `BLOQUE_CREMA`, `HUEVO` |
| `proceso.js` | `COCO_CARA`, `CLAVO`, `trapoAbajo`, `ollaDentro`, `aroMinutos`, `CASCARA_VACIA`, `CARNE_ENTERA`, `CUCHARA`, `cubo`, `licuadoraDentro`, `frascoCapas`, `sacoColar` |
| `aceite_real.js` | `DEFS_ACEITE`, `cremaRasante`, `burbuja`, `claroAceite(a, t, brillo)`, `perlas` (beat 09) |
- `frascoCapas({ nivel, crema, firmeza, cae })`: el mismo frasco de 04, 05, 08 y 10. Vistas en foto: `crema`, `firmeza`, `motas` (crema que sube) y `hueco`.
- `leche({ nivel, vierte })`: jarra con chorro y corona. Es la del beat 10.
- Frasquito de aceite: escala 0,43 junto a la jarra a 0,96 (60 % de su altura). Repetir en 10 y 11.
- Partir algo con las manos: `mediaPieza(id, lado, …)` va en el mismo grupo que su mano.

## Luz, color y cámara
- Luz arriba a la izquierda; resplandor cálido detrás del protagonista. Fondo verde noche, mesa verde, canto de madera.
- Azul `#BDEBF0` = agua y líquido; ámbar `#F5BE45` y naranja `#F0A04B` = aceite y galletas; rótulo neutro `#F7F5EF`. Rayas del trapo `#3E8FA0`.
- `camara({ x, y, z })`: (x, y) queda en el punto (360, 520) de la pantalla. La comida debe acabar antes de y = 865: ahí empieza el subtítulo.
- El degradado negro del pie se quita en `index.html`, sin tocar `libreria/`.

## Manos
- Sirven las de `personajes2d` (`antebrazo`), con las funciones de `cajero_billete_falso/manos.js` adaptadas en `base.js`. No hace falta dibujar otra.
- `COCINERA`: manga coral, siempre la misma. Escala 2,7 a 3,1. `pon` afina el contorno y lo pasa de negro a café.
- Pinza (galleta, clavo, cuchara): `abraza(...)`. Puño (retorcer): `agarre: 'puno'` con capas `atras` y `delante`. Sacudir: `deArriba`.
- Palma abierta: `PALMA` (`recetas.js`), dibujada aparte; toca en su (0,0). Mojar (11): `deArriba` con `codoX: 190`.

## Continuidad
- 02 acaba en vapor y 03 empieza en él. 03 acaba con la carne en el aire y 04 empieza con cubos cayendo.
- 04 acaba con el saco y el frasco a media leche; 05 abre ese trapo. 05 acaba con la pulpa suelta y 06 la recibe en el bol.
- 06 sigue 0,3 s dentro del 07 para que la lista completa se lea (unos 1,3 s).
- 08 a 09: el trozo de la cuchara cae en la olla. 09 a 10: misma toma (`mesaAceite`), el chorro y el rótulo de ⅓ siguen. 10 a 11: corte a la mesa.
- **Primer fotograma = último del beat 11:** `dibujarGancho(0)` (`planos_b01_b04.js`). Coco en (360, 545), cámara (360, 500) zoom 1,14, giro −3°. Comprobado: con `efectos: false` da el mismo dibujo.
- El 11 recorre el gancho al revés (`vuelve`) y queda quieto en `dibujarGancho(0)` desde 5,5 s. Comparado al píxel: solo cambia el subtítulo.

## Sonidos evidentes (beat · palabra · acción)
- 01: 0,2 s golpe de martillo · coco crujido al abrirse · aceite chorro fino · leche chorro espeso · galletas crujido
- 02: tres cocos que ruedan y chocan · maduros agua que se agita · Sácales dos golpes de clavo · agua chorro en vaso · martillo golpe sordo en tela y crujido · final vapor
- 03: vapor burbujeo bajo y vapor · despega raspado · cuchara chasquido
- 04: Licúalo cubos que caen · cuatro cuatro chorros de agua · agua motor de licuadora · trapo exprimir y chorro
- 05: Ahora tela que se abre · pulpa caída blanda · 06: huevo, azúcar, maicena y mantequilla caen; al final, cuchara que mezcla
- 07: aplástalas aplaste blando · horno zumbido · doren chisporroteo suave
- 08: mañana puerta del refrigerador · quedó y firme toque de cuchara en la crema
- 09: Ponla tres caídas en metal · fuego clic de perilla y llama que baja · revolver cuchara en olla · burbujea seis reventones gordos (hasta 4,4 s) · Entonces silencio · suelta brillo suave · aceite chorro fino en botella (sigue 0,2 s en el 10)
- 10: es chorro espeso que llena la jarra · Bébela vidrio en la balda · dos y tres paso de luz
- 11: Tres a cocos tres caídas huecas de cáscara · recetas tres toques · país chapuzón · segundo «y» goteo · coco cierre · casa martillo que se levanta (sin golpe)

## Qué no funcionó
- Agua hacia la cámara (02): plástica y con lectura de cara. Se cambió por coco inclinado y vaso (`aguaACamara` ya no se usa).
- Trapo que baja de frente: parecía una falda. Ahora es un hatillo con nudo que se abre a los lados; a medio abrir (4,88 s) recuerda un poco a una concha.
- Bol del 06: visto desde arriba puede parecer un plato hondo.
- Contorno negro de las manos a escala 3: demasiado grueso.
- Remolino con anillos muy separados: parecía crema apilada.
- Motas del 08: parecían garbanzos y luego arroz. Quitadas: sube la capa y el líquido se aclara (`aclara`).
- Aceite del 09: los pliegues marcados parecían vetas de madera, y los granitos grandes, piedras.
