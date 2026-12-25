# Dirección — tres_cocos

**Metáfora maestra:** el coco es una caja cerrada con tres cosas dentro; cada paso abre una capa más, y al final la caja se cierra sola para volver a empezar.
**Estado:** propuesta. El dueño aprueba `storyboard.md` antes de construir `escenas.json`.

## Qué hace bien la referencia
Diez fotogramas abiertos a tamaño completo (`Referencias/antojos_tres_cocos/video.mp4`, 77 s).

| Segundo | Plano | Qué funciona | Qué hacemos nosotros |
|---|---|---|---|
| 1 y 14 | Olla cortada, frontal | Se ve dentro; barra «10 MIN» breve | Hierve cocos enteros: descartado. Mitades abiertas al vapor, con la cámara dentro de la olla |
| 7 | Tres hombres y un cofre «SECRETO» | Rompe la serie de comida | No se usa: no aporta a la receta |
| 22 | Licuadora frontal con cubos | Los cubos blancos se reconocen al instante | Cámara dentro del vaso; el agua se vuelve blanca alrededor |
| 30 | Bol frontal y coco cayendo | Textura húmeda de la pulpa | Bol visto desde arriba; cada ingrediente entra por un lado |
| 38 | Dos manos amasando desde arriba | El mejor plano: hay causa y contacto | Manos en los beats 01, 02, 04, 07 y 11 |
| 47 | Horno por dentro | Luz naranja y profundidad | Primer plano del borde dorándose, no la bandeja entera |
| 55 | Frasco con crema arriba y cuchara | Las dos capas se entienden solas | Vemos subir la capa, y la cuchara prueba que está firme |
| 64 | Coco con 1, 2 y 3 | Cierre claro | El coco se vuelve a cerrar y enlaza con el gancho |
| 73 | Aceite, leche y galletas juntos | Los tres productos en un cuadro | Mismo trío, con frasquito pequeño y cáscaras vacías |

Lo flojo de la referencia: casi todo es frontal, centrado, a la misma distancia y con la mitad de arriba vacía.

## Enfoque propio
- **Se diferencia de `codigo_seis_numeros`:** allí la historia la llevan caras y un celular, en planos de personas. Aquí no hay caras: la llevan la materia que cambia (cáscara, agua, crema, aceite) y unas manos que siempre son la causa.
- **La cámara se mete dentro de las cosas:** en la olla, en la licuadora y en el refrigerador. Ningún plano repite distancia y ángulo con el anterior (tabla de abajo).
- **Gancho, asombro:** detalle pegado al coco que cruje; en dos segundos ya hay aceite y leche.
- **Giro (beat 05), «no lo tires»:** la pantalla se parte en frío y cálido, y cada camino tiene su color.
- **Estrella (beat 09), alivio y premio:** medio segundo de calma y el aceite se abre paso desde el centro de la crema.
- **Cierre, calidez:** una mano moja una galleta en la leche; luego el coco se cierra solo.

### Color de los dos caminos
Azul frío = líquido (05 arriba, 08, 10). Ámbar cálido = pulpa (05 abajo, 06, 07). En el 09 el líquido se vuelve ámbar: nace el aceite.

### Alternancia de planos
| Beat | Distancia | Ángulo | Acción que manda |
|---|---|---|---|
| 01 | Detalle → general | Frontal | Partir |
| 02 | Medio → detalle extremo → medio | Frontal, a ras de los ojitos, desde arriba | Rodar, perforar, golpear |
| 03 | Medio → detalle extremo | Dentro de la olla, luego lateral | Despegar |
| 04 | Medio → medio | Dentro de la licuadora, luego contrapicado bajo el trapo | Girar, exprimir |
| 05 | General partido en dos | Dentro del refrigerador / lateral de la mesa | Separar |
| 06 | Medio | Desde arriba | Caer y mezclar |
| 07 | Detalle → detalle extremo | A ras de mesa, luego rasante a la bandeja | Aplastar, dorar |
| 08 | Medio → detalle | Desde dentro del refrigerador, luego a ras de la crema | Subir |
| 09 | Medio → detalle extremo → medio | Desde arriba, rasante, frontal | Burbujear, soltar |
| 10 | Medio, la cámara baja | Lateral, siguiendo el chorro | Servir |
| 11 | General lejano → detalle | Frontal alto → el del primer fotograma | Mojar, cerrar |

### Correcciones a la muestra
| Defecto | Solución |
|---|---|
| La galleta se parte sola | Dos manos la toman por los bordes en «ricas» y tiran en «galletas». Los dedos la tocan antes, durante y después; las migas salen de la rotura y caen a la mesa |
| Ola de leche plana | Se cambia el pico recortado por un chorro que entra, un anillo con cara interior en sombra y borde grueso con brillo, y gotas de tres tamaños. Mismo dibujo en 01 y 10 |
| Coco entero a mitades de golpe | Mismo zigzag en todo momento: grieta → rendija con carne blanca → las mitades giran hacia la cámara como un libro. Al menos 8 fotogramas intermedios, sin fundido ni cambio de dibujo escondido por el destello |
| Tercio inferior vacío | Se quita el degradado negro. La mesa llega iluminada hasta abajo, con canto de madera, trapo, cáscaras y hebras en primer término. Nada esencial por debajo de y = 1000 |

Además, el frasquito de aceite se reduce a un 60 % de la altura de la jarra en 01, 10 y 11: en la muestra parece rendir tanto como la leche y el dato verificado es ⅓ de taza. En el gancho saltan astillas y copos de coco, no agua: el agua se guarda para el 02.

### Rótulos
Máximo dos a la vez (en el 06 se acumulan en el borde del bol), 34 px o más, fondo sólido, entre y = 150 y 330 o al lado de la pieza, nunca encima de la comida. «Aceite», «Leche» y «Galletas» se quedan en el gancho. Los subtítulos siguen en su franja: las piezas se colocan por encima de ella.

## Piezas nuevas
| Pieza | Beats | Nota de construcción |
|---|---|---|
| `frasco_capas` | 04, 05, 08, 10 | Un frasco de vidrio con nivel, altura de crema y firmeza como valores |
| `olla` | 03, 09 | De lado con rejilla y vapor (03); boca vista desde arriba (09). La llama azul va incluida |
| `licuadora` | 04 | Solo vaso, cuchillas y tapa, visto por dentro; sin base |
| `trapo` | 02, 04, 05 | Envuelve el coco, cuelga como colador y se retuerce |
| `masa_coco` | 04, 05, 06, 07 | Una mancha con hebras: pulpa suelta → masa → bolita → disco crudo |
| `cuchara` | 03, 08, 09 | La misma de metal |
| `cavidad` | 05, 07, 08, 10 | Un hueco con rejillas: azul es refrigerador, naranja es horno |
| `ingredientes` | 06 | Huevo, bloque de mantequilla y montoncito blanco (azúcar y maicena cambian el grano) |
| `crema_aceite` | 09 | La propia de este video: disco de crema que burbujea, se abre y deja aceite con granitos |

Variantes baratas de lo ya dibujado: `clavo` (dos trazos), `carne_coco` (la mitad de la muestra sin cáscara), cubos blancos y bol (la boca de `olla` con otro color).
**Reutilizado de la muestra:** coco, grieta, corte, mitades, martillo, aceite, jarra de leche, chorro, galletas, palmas, mesa y etiquetas.
**Manos:** no se dibujan de cero. Hay manos en detalle en `cajero_billete_falso/manos.js` (según el inventario); falta comprobar al construir que sirven para partir, exprimir y aplastar.
**Orden de construcción:** `crema_aceite`, `frasco_capas` y `masa_coco` primero. Si no abren el apetito, el video no funciona.

## Alternativas
| Frase | Idea A | Idea B | Idea C | Elegida y por qué |
|---|---|---|---|---|
| "Con un coco puedes hacer aceite y leche" | Los tres productos esperan y el coco cae entre ellos | El martillo lo abre y todo sale de dentro | La cámara entra por un ojito y los encuentra | B: es la muestra elegida por el dueño y hay golpe en 0,2 s |
| "Sácales el agua" | Agua cayendo a un vaso, de lado | Los tres ojitos como una cara; entra el clavo y sale un chorro hacia la cámara | Corte del coco con el nivel bajando | B: parece una cara sorprendida y cae justo en el tramo de 4 a 11 s |
| "Ahora tienes dos cosas" | Dos flechas desde el colador | Frasco y pulpa a los lados de la mesa | La pantalla se parte: refrigerador azul arriba, mesa cálida abajo | C: llena el formato vertical y muestra que ocurren a la vez |
| "Entonces suelta el aceite" | El aceite sube en un corte lateral de la olla | Gotas doradas que salen de la crema | Todo se calma y se abre un claro dorado desde el centro, como un ojo | C: la pausa crea expectativa y el cambio de blanco a oro se lee sin sonido |
| "cómo preparan el coco en tu casa" | Los tres productos quietos | Un mapa con cocos | Las mitades vuelven, encierran los productos y el martillo se levanta | C: es el gancho al revés y permite repetir sin corte |

## Ritmo de los primeros 11 segundos
El golpe cae en 0,2 s y el coco se abre en 0,44 s. Los tres productos se ven antes de los 2 s. De 4 a 11 s hay cuatro sorpresas: cocos que ruedan, la «cara» que echa agua, el trapo que se abre como flor y el vapor que tapa la pantalla. Ese vapor es también la transición al beat 03.

## Seguridad y método
- Orden visible: clavo, agua, trapo, martillo, vapor. Nunca hay un coco entero en la olla ni cerca del fuego.
- Licuadora con tapa y a media altura; el agua echa vapor suave, no hierve.
- En el horno, la bandeja va en la rejilla del medio. En el 09, llama baja y cuchara siempre en movimiento hasta «Entonces», cuando se levanta un instante.
- No aparece ningún frasco grande de aceite.

## Enlace del final con el principio
El último fotograma copia el primero de `beat_01`: mismo encuadre (coco en 360, 545; zoom 1,14), giro de −3°, martillo en su posición de t = 0, misma luz y mismo fondo. Se construye con la misma función evaluada en t = 0, no a ojo. Los rótulos del cierre desaparecen antes de «casa».

## Crítica visual
Pendiente: se llena con las escenas construidas, antes de enseñar los fotogramas al dueño.
