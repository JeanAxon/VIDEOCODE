# Dirección — cuenta_congelada_definitivo

Estilo elegido por el dueño: **El hijo en 3D** (Estudio 3D con rótulos 2D encima). El guion aprobado no se cambia.

**Idea visual:** cuando faltas, en la foto de la cartera queda un hueco con tu forma, y en la hoja del banco hay otro: el renglón vacío. Todo el video trata de llenar ese renglón a tiempo; al final, el hueco de la foto vuelves a ocuparlo tú.

**El renglón vacío, paso a paso:** etiqueta PARA: ____ (04) → renglón de tu hoja (05) → falta en otras hojas (07) → en blanco entre dos retratos (08) → MI HIJA (09) → vacío (10) → TU EX, tachado y corregido (11) → TU HIJO (12) → se llena (17).

## Enfoque propio

- **Diferencia con `cajero_no_entrego_dinero`:** aquel es un cajero plano visto de frente y por dentro, y sigue a los billetes. Aquí el cajero solo abre y cierra; llevan la historia la cara de un hijo y un hueco con la forma de su papá.
- **Diferencia con `policoria_dos_pupilas`:** aquel también tiene papá, hijo y una foto en la billetera, pero va acercando la cámara a un ojo para explicarlo, y la foto solo da un dato. Aquí la foto cambia: se vacía en el gancho y se completa en el cierre. El video alterna dos tiempos, contigo y sin ti, que se distinguen por la luz.
- **Diferencia con `cuenta_congelada` (el original):** aquel explicaba con un congelador. Aquí no hay hielo, frío, candados ni teléfono azul, y el dinero se guarda en una gaveta con etiqueta.
- **Qué se siente y qué plano lo cuenta:**
  - Gancho (01): confianza que se rompe. Detalle de la foto que se vacía y la cara del hijo girando hacia nosotros junto a la pantalla roja.
  - Giro (08): duda de verdad. Encuadre simétrico, de noche, con la pluma quieta en el aire.
  - Cierre (17): alivio. El mismo encuadre del primer fotograma, reparado.

### Personajes
Todos salen de la base `crearPersona` de la muestra elegida, con otros valores. Siempre actúan de cintura para arriba, detrás de una mesa, un mostrador o una ventana: esa base no camina ni se sienta.

| Quién | Ficha | Dónde |
|---|---|---|
| `hijo` | El de la muestra, sin cambios de cara ni ropa | 01, 02, 05, 12, 13, 15, 16, 17 |
| `papa` («tú») | El de la foto: canas, lentes, bigote, suéter verde | 05 a 08, 11, 14, 16, 17 |
| `pareja` | Mujer mayor, canas recogidas, blusa ciruela | 02, 17; retrato en 08 |
| `hermana` | Mujer joven, parecida al hijo | 13; retrato en 08 |
| `empleada` | Mujer adulta, chaqueta gris azulada, sin logotipo. Amable siempre: la traba es la cortina, no ella | 02, 03, 04, 06, 07, 09, 10, 11 |
| `vecino_a`, `vecino_b` | Dos mayores distintos, con cinta mostaza y cinta azul | 09 |
| `hija_a`, `hijos_b` (dos) | Variantes de pelo, piel y ropa | 09, 10 |
| `funcionario` | Variante del papá sin bigote, con otra ropa | 13 |

### Lugares
1. **Cajero y calle** (de la muestra): atardecer en 01 y 02. Falta la versión de mañana para 17.
2. **Ventanilla del banco** (nuevo): mostrador, timbre, pared de gavetas y cortina metálica. Con otro color y letrero es la oficina de QUEJAS (13).
3. **Mesa de casa** (nuevo, pequeño): mesa, silla, cajón y ventana. Mañana en 05, 07, 11, 16 y 17; noche con lámpara en 08; atardecer en 13 y 15.
4. **Sala** (`crearEscenarioSalaHogar3D`, ya existe): solo 14.
5. **Fachada con dos ventanas** (nuevo, pequeño): 09 y 10.

La ventanilla sale en diez beats. Para que no canse, cada vez se mira desde otro sitio: desde el timbre (02), desde detrás de la empleada (02), a ras del mostrador (03), hacia las gavetas (04), cenital (06, 07), de lado (09, 11), desde dentro de una gaveta (10) y con la cortina a medio cerrar (12).

### Piezas nuevas (se aprueban junto al storyboard)

Lista cerrada. Prioridad **A** = sin ella no se entiende la historia; **B** = sostiene un beat; **C** = se puede simplificar si falta tiempo.

| # | Pieza | Qué es | Beats | Prioridad | Tanda |
|---|---|---|---|---|---|
| 1 | Manos con poses | Partir de `policoria_dos_pupilas/utileria/mano.js`, que ya trae relajada, abierta, copa, lápiz y placa. Copiarla a este proyecto y ajustarla al hijo | todos | A | 1 |
| 2 | `hoja` con `renglon` | Papel grande con un único hueco. Estados: vacío, TU EX, tachado, TU HIJO, QUIEN TÚ ELIJAS, liso (sin renglón). La tinta aparece siguiendo la pluma | 05 a 08, 11, 12, 17 | A | 1 |
| 3 | `gaveta` con `etiqueta` | Pared de gavetas; una se abre. PARA: vacío o MI HIJA. Frente de cristal para el 10 | 04, 09, 10, 15 | A | 1 |
| 4 | Ventanilla | Mostrador, `timbre` y sello. En la tanda 3 se añaden la `cortina` y el letrero QUEJAS | 02 a 04, 06, 07, 09 a 13 | A | 1 |
| 5 | Base de mujer | Peinado recogido y suelto, cara sin barba. De ella salen `empleada`, `pareja`, `hermana` e `hija_a` | 02 a 13, 17 | A | 1 |
| 6 | `papa` de cuerpo presente | El de la foto, con las poses que ahora le faltan. Separar canas, lentes y bigote para poder combinarlos | 05 a 08, 11, 14, 16, 17 | A | 1 |
| 7 | Mesa de casa | Con luz de mañana, noche y atardecer | 05, 07, 08, 11, 13, 15 a 17 | A | 1 |
| 8 | `billetes` | Fajo de billetes inventados, sin país, con cinta de color | 04, 05, 09, 10, 14 | A | 1 |
| 9 | Luz roja y giro de cara | La pantalla tiñe la foto; el hijo gira la cabeza hacia nosotros | 01 | A | 1 |
| 10 | `calendario` | Hojas que se desprenden | 03, 15 | B | 1 |
| 11 | `acta`, `identificacion`, `sobre` | Papeles con un título grande y líneas simuladas | 02, 03, 07, 09 | B | 1 |
| 12 | `retrato` | Portarretrato que cambia de foto; también con hueco de papel | 08, 11 | A | 2 |
| 13 | `anillos` | Tres, uno rueda | 08 | A | 2 |
| 14 | `celular` mostaza | Casilla, SIN RESULTADOS y ENVIAR | 06, 17 | B | 2 |
| 15 | `carpeta` ámbar | Se abre, se cierra y tiene elástico | 07, 13, 16 | B | 2 |
| 16 | `torre` de carpetas | Crece y se pliega | 10, 17 | B | 2 |
| 17 | `fachada` gemela | Dos ventanas con hojas; vecinos y sus hijos como variantes | 09, 10 | B | 2 |
| 18 | `lata`, `sombra`, `resplandor` | Lata de galletas, sombra en la pared, luz naranja con humo de la librería | 14 | B | 3 |
| 19 | `copiadora` | Caja con una barra de luz | 13 | C (puede ser una foto con el celular) | 3 |
| 20 | `carrito` y `archivo_estado` | Carrito gris y mueble con letrero | 15 | C (la gaveta puede volverse gris y cambiar de letrero) | 3 |
| 21 | `hoja_bancos` y `cajon` | Papel liso y cajón de la mesa | 16 | C | 3 |

Todo vive en la carpeta del proyecto. Nada toca `libreria/` ni `motor/`.

### Tandas (máximo 6 beats)

| Tanda | Beats | Por qué así |
|---|---|---|
| 1 | 01 a 05 | Gancho y las piezas que se repiten. Si aquí no convencen las manos, el papá o la ventanilla, se corrige antes de seguir |
| 2 | 06 a 11 | El dilema y el caso de los vecinos |
| 3 | 12 a 17 | Trabas, lata, dinero olvidado y cierre. El último plano reutiliza el primero |

Styleframes de la tanda 1: 01 (fotograma 0, foto con hueco y cara final), 02 con el timbre, 04 con la etiqueta y 05 con el papá en la mesa. El encuadre simétrico del 08 conviene enseñarlo al empezar la tanda 2: es el que busca comentarios.

## Alternativas

| Frase | Idea A | Idea B | Idea C | Elegida y por qué |
|---|---|---|---|---|
| "Tú ya no estás y la pantalla no le entrega nada" (gancho) | La pantalla en rojo a pantalla completa | La silueta de papá se desvanece en la calle, junto al hijo | Papá se borra de la foto; la luz roja de la pantalla cae sobre el hueco y une las dos malas noticias | C: el cambio llega en el segundo 3,1 y el rojo en el 3,7, justo donde se iba la gente. La B parece un fantasma |
| "Lo guarda hasta saber a quién se lo tiene que entregar" | Una caja fuerte que se cierra | Un reloj de arena junto al dinero | Una gaveta cuya etiqueta dice PARA: y nada más | C: enseña el problema exacto y se convierte en el renglón del beat siguiente. La A sugiere que el banco se lo queda |
| "Unos escriben a su pareja… Otros escriben a sus hijos" (giro) | Una balanza con los dos | Pareja e hijos sentados a cada lado, mirándote | Dos retratos iguales, la pluma en el aire y un tercer anillo que rueda hasta el centro | C: ningún lado pesa más y nadie queda como interesado. La A siempre se inclina hacia alguien y la B convierte la duda en pelea |
| "Sus hijos tienen que demostrar quién hereda antes de tocar un billete" | Una fila larga en una oficina | Un laberinto de pasillos | Una torre de carpetas que les tapa la cara y, desde dentro de la gaveta, la mano que choca con el cristal | C: se siente lo cerca que está el dinero. La A necesita mucha gente y se ha visto mil veces |
| "Un nombre escrito hoy les puede ahorrar meses de trámites" (cierre) | Un abrazo en la mesa | Hojas de calendario que vuelven a su sitio | La torre se pliega y volvemos al fotograma 0, de mañana, con papá en el lugar del hueco | C: contesta al gancho y enlaza con el principio si el video se repite |

## Reglas que no se negocian al construir

- **Dignidad:** nadie muere en pantalla. La ausencia se cuenta con un hueco de papel, una silla o una ventana entornada. Sin calaveras, cruces, ataúdes, lazos negros ni bromas.
- **Beat 08, mismo peso:** retratos del mismo tamaño, a la misma distancia del centro, con la misma luz y el mismo color de rótulo. Cada uno tiene unos 2,5 s de plano propio. Papá no sonríe más a uno que a otro, no inclina la pluma y no escribe.
- **Cortes del 08:** se entra y se sale con corte seco. De la carpeta cerrada en la mañana (07) a la noche; y de la noche a una fachada a pleno sol (09). Ningún otro corte del video cambia tanto de luz.
- **Beat 03:** la luz verde solo dice que la tarjeta sigue activa. No se ve a nadie sacando dinero con ella.
- **Beat 09:** la hija cobra en ventanilla con dos papeles y sin plazos en pantalla: no se promete rapidez.
- **Beats 01 y 17:** el cajero no rechaza la tarjeta por falta de beneficiario, sino por el bloqueo. En el cierre es papá, vivo, quien usa la suya. El hijo no la toca.
- **Beat 15:** el rótulo lleva PUEDE. ESTADO es un letrero sencillo, sin escudo ni bandera.
- **Beat 14:** la sombra no lleva arma ni toca a nadie. El fuego es resplandor y humo; sube en 0,3 s o más, sin destellos.
- Sin marcas, países, banderas ni billetes reales. En papeles y etiquetas solo se lee lo que importa; el resto son líneas.

### Composición (corrige lo visto en la muestra)

| Problema en la muestra | Regla |
|---|---|
| El rótulo tapa el pelo | Rótulo entre 64 y 236 px desde arriba. En primeros planos con rótulo, el pelo empieza por debajo de 250 px. Si no cabe, se aleja la cámara; no se achica el rótulo |
| Mano vacía rígida | Dedos curvados y separados, muñeca un poco caída y el pulgar suelto. La palma se abre dedo a dedo en 0,4 s |
| Subtítulo sobre la muñeca | Subtítulo entre 872 y 960 px. Manos, tarjeta, foto y renglón quedan entre 340 y 856 px |
| En el fotograma 0 casi no se ve la cara | Cámara más de lado: cara de tres cuartos, tarjeta, pantalla y foto en el mismo cuadro |
| La tarjeta ya estaba dentro y reaparece en la mano | En el primer plano solo la acerca; no la mete hasta teclear la clave |

- Rótulos de 64 a 72 px, máximo dos líneas y cinco palabras, texto oscuro sobre ámbar. Lo escrito en objetos que se nombran (renglón, etiqueta, celular): 56 px o más.
- Una sola cosa protagonista por plano. En los papeles, un título y un renglón: nunca listas.
- El rojo se reserva para la pantalla del cajero; el ámbar, para lo que hay que mirar.

## Storyboard por palabra

«Seg» es el segundo dentro del beat, medido en la voz. El ancla es la palabra exacta (`#2` = segunda vez que aparece). Plano: PG general, PM medio, PP primer plano, PD detalle, PR reacción, POV desde dentro de algo, OTS sobre el hombro. «=» sigue en el mismo plano.

### beat_01 · confianza → golpe
atardecer · cajero · empieza en 0:00 · dura 6.1 s

| Seg | Ancla | Plano | Qué pasa | Cámara | Rótulo |
|---|---|---|---|---|---|
| 0.0 | `Tu` | OTS | Fotograma 0: el hijo, de tres cuartos y sonriendo, acerca tu tarjeta dorada al cajero. Se leen CAJERO e INSERTA TU TARJETA; en la repisa, la cartera abierta con la foto de los dos | Sobre el hombro, más de lado que en la muestra para que se vea la cara; avance lento | TU HIJO |
| 1.1 | `con` | PP | Desde el cajero: nos enseña la tarjeta, con cara de «esto es fácil» | Frontal, a la altura de los ojos | TU TARJETA |
| 2.1 | `clave` | = | Baja la mirada y teclea: cuatro luces cálidas le suben por la cara, una por tecla | Se acerca un poco | Y TU CLAVE |
| 2.9 | `Tú` | PD | La foto de la cartera: papá e hijo juntos, enteros | Cenital, quieta | — |
| 3.1 | `ya` | = | Papá se vuelve un hueco de papel crema con su forma. El hijo queda solo | Quieta: el cambio es lo único que se mueve | — |
| 3.7 | `y#2` | = | Segundo 3,7: una luz roja, que viene de la pantalla, cae sobre la foto y sobre el pulgar del hijo | Sube hacia el cajero | — |
| 4.3 | `pantalla` | OTS | El mismo encuadre del fotograma 0, pero la pantalla está en rojo: NO DISPONIBLE | Igual que al empezar, más cerca | — |
| 5.0 | `entrega` | = | Gira la cara hacia nosotros: las cejas caen y abre la palma vacía sobre la bandeja, donde no salió nada | Entra a su cara; la pantalla sigue a un lado | NO LE DA NADA |

### beat_02 · duda → respuesta
atardecer · cajero; luego banco · empieza en 0:06 · dura 7.0 s

| Seg | Ancla | Plano | Qué pasa | Cámara | Rótulo |
|---|---|---|---|---|---|
| 0.0 | `Casi` | PP | El hijo mira la pantalla roja, luego a nosotros, y levanta los hombros: ¿cómo lo supo el banco? | Frontal, cerca | — |
| 1.2 | `quién` | PM | Banco. La empleada ordena billetes tranquila; en primer término, un timbre de mostrador que nadie toca | A la altura del timbre | ¿QUIÉN LE AVISA? |
| 2.3 | `banco` | = | Ella mira el timbre quieto y vuelve a lo suyo: todavía no sabe nada | Quieta | — |
| 3.6 | `tu` | OTS | Entran por un lado el hijo y su mamá, juntos | Desde detrás de la empleada | TU FAMILIA |
| 4.5 | `acta` | = | El hijo pone el acta en el mostrador y toca el timbre. La empleada levanta la cara | Baja hacia el papel | CON EL ACTA |
| 5.4 | `veces` | PD | Por la ranura del correo cae un sobre junto al acta | Rasante sobre el mostrador | — |
| 6.1 | `oficial` | = | Queda a la vista el sello del sobre: AVISO OFICIAL | Se detiene | O UN AVISO OFICIAL |

### beat_03 · calma engañosa → corte
banco · empieza en 0:13 · dura 7.3 s

| Seg | Ancla | Plano | Qué pasa | Cámara | Rótulo |
|---|---|---|---|---|---|
| 0.0 | `Por` | PD | Un calendario de hojas en el mostrador, y a su lado tu tarjeta con una luz verde encendida | Rasante | — |
| 0.9 | `bloqueo` | = | Se desprende la primera hoja. La luz sigue verde | Quieta | NO SIEMPRE ES EL MISMO DÍA |
| 1.9 | `llega` | = | La segunda y la tercera vuelan hacia nosotros y tapan casi todo el cuadro; al pasar, la luz sigue verde | Quieta | — |
| 3.5 | `Pero` | PR | La empleada lee el acta: baja los ojos por el papel | Cerca de su cara | — |
| 4.5 | `entera` | = | Levanta la vista con respeto, no con dureza, y baja el sello | Quieta | EL BANCO SE ENTERA |
| 5.4 | `sirven` | PD | Golpe del sello: el dorado de tu tarjeta se vuelve gris y la luz verde se apaga | Macro de la tarjeta | TU TARJETA YA NO SIRVE |
| 6.6 | `clave` | PD | El teclado del cajero se apaga fila por fila | Cenital | NI TU CLAVE |

### beat_04 · alivio
banco · empieza en 0:20 · dura 5.8 s

| Seg | Ancla | Plano | Qué pasa | Cámara | Rótulo |
|---|---|---|---|---|---|
| 0.0 | `El` | PM | La empleada tiene en las manos tus billetes, atados con una cinta ámbar | Frontal, a la altura del mostrador | — |
| 0.5 | `no` | = | Niega con la cabeza y los aparta de su lado | Los sigue | EL BANCO NO SE LO QUEDA |
| 1.5 | `dinero` | = | Detrás de ella se abre una gaveta, en una pared de gavetas iguales | Avanza hacia la gaveta | — |
| 2.7 | `guarda` | PD | Los billetes entran y la gaveta se cierra con suavidad | De frente a la gaveta | LO GUARDA |
| 3.9 | `quién` | PP | La etiqueta de la gaveta llena el cuadro: PARA: y un renglón vacío | Entra a la etiqueta | — |
| 4.8 | `entregar` | = | Un dedo recorre el hueco del renglón: no hay nada escrito | Se detiene en el hueco | ¿A QUIÉN? |

### beat_05 · descubrimiento
mañana · mesa de casa · empieza en 0:26 · dura 6.6 s

| Seg | Ancla | Plano | Qué pasa | Cámara | Rótulo |
|---|---|---|---|---|---|
| 0.0 | `Para` | PD | El hueco de la etiqueta se vuelve el renglón de tu hoja del banco, sobre la mesa. Vacío | Retrocede desde el hueco | — |
| 0.9 | `renglón` | = | La luz de la mañana cruza la hoja y marca el hueco | Rasante | ESTE RENGLÓN |
| 1.8 | `dejaste` | PR | Tú, vivo y en casa: te bajas los lentes para ver mejor y levantas las cejas | Desde la hoja hacia tu cara | — |
| 2.9 | `Se` | PD | Sobre el renglón se levanta la palabra BENEFICIARIO en relieve | De frente a la hoja | — |
| 4.6 | `persona` | PM | Al otro lado de la mesa está tu hijo | Desde tu lado de la mesa | LA PERSONA QUE COBRA |
| 5.0 | `cobra` | = | Los billetes de la cinta ámbar salen del renglón y llegan a su mano, la misma que quedó vacía | Sigue los billetes | — |
| 5.6 | `tú` | = | La luz pasa a atardecer. En tu lado de la mesa, la silla con tu suéter verde y tus lentes doblados | Se abre hasta incluir la silla | — |

### beat_06 · ganas de buscar → tropiezo → solución
mañana · mesa; luego banco · empieza en 0:32 · dura 8.7 s

| Seg | Ancla | Plano | Qué pasa | Cámara | Rótulo |
|---|---|---|---|---|---|
| 0.0 | `Abre` | OTS | Tu pulgar enciende un celular de funda mostaza | Sobre tu hombro | — |
| 0.8 | `app` | = | Se abre la app, lisa y sin marca: solo una casilla de búsqueda enorme | Avanza al celular | ABRE TU APP |
| 2.2 | `busca` | PD | La casilla llena el cuadro y se escribe BENEFICIARIO, letra por letra | Frontal al celular; quieta, para leer | — |
| 3.0 | `beneficiario` | = | La palabra completa llena el ancho del celular | Quieta | — |
| 4.5 | `veces` | = | La casilla se vacía y sale SIN RESULTADOS | Quieta | — |
| 4.9 | `aparece` | = | El celular baja y detrás aparece tu cara, con el ceño junto | Quieta: cambia el foco del celular a la cara | — |
| 6.0 | `Entonces` | PM | Corte al banco: tu mano toca el timbre y la empleada te sonríe | De lado, tú y ella | PREGUNTA EN VENTANILLA |
| 7.7 | `pide` | PD | Ella gira la hoja sobre el mostrador hasta que queda derecha para ti: ahí está el renglón | Cenital; la hoja da media vuelta | PIDE VERLA |

### beat_07 · contratiempo → orden
banco; luego mesa · empieza en 0:41 · dura 7.9 s

| Seg | Ancla | Plano | Qué pasa | Cámara | Rótulo |
|---|---|---|---|---|---|
| 0.0 | `Quizá` | PM | La empleada te muestra otra hoja y, con pena, pasa la mano por donde iría el renglón | Desde tu lado | — |
| 1.4 | `casilla` | = | Ahí solo hay papel liso: esta hoja no tiene renglón | Baja a la hoja | ¿Y SI NO EXISTE? |
| 1.8 | `porque` | PD | Tres hojas de tres bancos caen sobre el mostrador | Cenital | — |
| 2.5 | `igual` | = | Se encienden los renglones: una lo tiene arriba, otra abajo y la tercera no lo tiene | Recorre las tres | CADA BANCO ES DISTINTO |
| 4.2 | `Entonces` | PR | Levantas un dedo: te queda una pregunta | Cerca de tu cara | ¿QUÉ PAPELES PEDIRÍAN? |
| 5.1 | `papeles` | PD | Mesa de casa. El acta cae en una carpeta ámbar abierta | Rasante a la carpeta | — |
| 5.6 | `pedirían` | = | Cae encima la identificación | Quieta | — |
| 6.8 | `déjalos` | = | Tu mano cierra la carpeta | Quieta | DÉJALOS JUNTOS |
| 7.1 | `juntos` | = | El elástico da un chasquido y la carpeta queda cerrada: fin de este tema | Quieta | — |

### beat_08 · dilema
noche · mesa con una lámpara · empieza en 0:49 · dura 7.3 s

| Seg | Ancla | Plano | Qué pasa | Cámara | Rótulo |
|---|---|---|---|---|---|
| 0.0 | `Unos` | PM | Corte seco a la noche. Tú en el centro, con la pluma en alto; delante, el renglón vacío. A cada lado, un portarretrato del mismo tamaño, a la misma distancia y con la misma luz | Frontal y simétrica | ¿PAREJA O HIJOS? |
| 1.1 | `pareja` | PD | Portarretrato de tu pareja: los dos de jóvenes | Lateral hacia la izquierda | PAREJA |
| 2.0 | `toda` | = | La misma foto, los dos ya con canas. Delante, dos anillos juntos | Quieta | — |
| 3.5 | `Otros` | PD | Portarretrato de tus hijos: los dos de niños | Lateral hacia la derecha, misma distancia y velocidad | HIJOS |
| 4.9 | `hijos` | = | La misma foto, los dos ya adultos | Quieta | — |
| 5.7 | `pareja#2` | = | Un tercer anillo entra rodando por la mesa y pasa por delante | Sigue al anillo | — |
| 6.0 | `se` | PM | Vuelve el encuadre simétrico: el anillo se detiene justo en el centro. Miras un retrato, luego el otro | La misma del principio | ¿PAREJA O HIJOS? |
| 6.5 | `casar` | = | Nos miras a nosotros con la pluma sobre el renglón. No escribes nada | Quieta hasta el corte | — |

### beat_09 · comparación → alivio
mañana · fachada; luego banco · empieza en 0:56 · dura 7.9 s

| Seg | Ancla | Plano | Qué pasa | Cámara | Rótulo |
|---|---|---|---|---|---|
| 0.0 | `Dos` | PG | Corte seco a pleno sol: una fachada con dos ventanas gemelas y un vecino asomado en cada una | General, simétrica | DOS VECINOS |
| 1.5 | `mismo` | = | Los dos levantan a la vez un fajo idéntico: uno con cinta mostaza, otro con cinta azul | Avanza | LO MISMO AHORRADO |
| 2.7 | `mismo#2` | PD | Dos gavetas vecinas en el mismo banco se tragan los dos fajos a la vez | De frente a la pared de gavetas | EL MISMO BANCO |
| 4.4 | `hija` | PM | La hija del primero llega a la ventanilla. Detrás, la etiqueta de la gaveta mostaza: PARA: MI HIJA | De lado, con la etiqueta en cuadro | — |
| 5.4 | `acta` | = | Pone el acta en el mostrador | Baja con su mano | — |
| 6.1 | `identificación` | = | Pone al lado su identificación | Quieta | ACTA + IDENTIFICACIÓN |
| 7.1 | `cobró` | PP | Se abre la gaveta mostaza y ella recibe el fajo. Respira y sonríe | Sube del fajo a su cara | COBRÓ |

### beat_10 · inquietud → impotencia
banco y fachada; luego banco · empieza en 1:04 · dura 7.6 s

| Seg | Ancla | Plano | Qué pasa | Cámara | Rótulo |
|---|---|---|---|---|---|
| 0.0 | `Mira` | PD | La gaveta de al lado, la de cinta azul | Se desliza desde la mostaza | — |
| 1.3 | `vacío` | = | Se enciende su etiqueta: PARA: y el renglón vacío | Entra a la etiqueta | QUEDÓ VACÍO |
| 2.7 | `otro` | PM | La ventana del segundo vecino: ya no está. Quedan su taza y su planta, y las hojas de la ventana se entornan | Frontal | — |
| 3.9 | `Sus` | PM | Sus dos hijos en la ventanilla. Les ponen delante una carpeta gruesa | Desde la ventanilla | — |
| 4.8 | `demostrar` | = | Cae otra carpeta, y otra: la torre les llega a la barbilla | Quieta: crece la torre | DEMOSTRAR QUIÉN HEREDA |
| 5.5 | `hereda` | = | Última carpeta: solo se les ven los ojos, que se buscan entre sí | Quieta | — |
| 6.4 | `tocar` | POV | Desde dentro de la gaveta: los billetes delante de nosotros y una mano que se estira y choca con el cristal | Fija, dentro de la gaveta | NI UN BILLETE |

### beat_11 · incomodidad → control
mañana · mesa; luego banco · empieza en 1:12 · dura 6.6 s

| Seg | Ancla | Plano | Qué pasa | Cámara | Rótulo |
|---|---|---|---|---|---|
| 0.0 | `Quizá` | PD | Una hoja amarillenta sale de debajo de otras | Rasante | — |
| 1.0 | `escrita` | = | Tu mano aparta el polvo: en el renglón, con tinta vieja, dice TU EX | Entra al renglón | ¿QUIÉN SIGUE AHÍ? |
| 2.3 | `alguien` | PD | Un retrato antiguo sobre la mesa; quien estaba en la foto ya es un hueco de papel crema, como el tuyo en la cartera | Lateral hasta el retrato | — |
| 3.7 | `Pide` | PM | En la ventanilla empujas la hoja hacia la empleada, decidido | De lado | PIDE EL CAMBIO |
| 4.6 | `cobre` | PD | La pluma tacha TU EX con un solo trazo | Macro del renglón | — |
| 5.1 | `persona` | = | Debajo, con tinta nueva, se escribe QUIEN TÚ ELIJAS | Sigue la punta de la pluma | — |

### beat_12 · rabia contenida → firmeza
atardecer · banco · empieza en 1:18 · dura 7.4 s

| Seg | Ancla | Plano | Qué pasa | Cámara | Rótulo |
|---|---|---|---|---|---|
| 0.0 | `A` | PD | La hoja del hijo, con el renglón lleno: TU HIJO | De frente | — |
| 1.2 | `bien` | = | Se dibuja un visto bueno al lado | Quieta | BIEN ESCRITO |
| 2.2 | `así` | PM | La cortina metálica de la ventanilla empieza a bajar delante de él | Desde su lado | Y AUN ASÍ PONEN TRABAS |
| 2.6 | `trabas` | = | Golpe seco: se queda a medio cerrar | Quieta | — |
| 3.8 | `Diles` | PP | La cara del hijo: cejas juntas, va a protestar | Frontal, cerca | — |
| 4.7 | `no` | = | Suelta el aire, afloja la cara y baja la mano | Quieta | SIN DISCUTIR |
| 5.6 | `pidan` | PD | Por debajo de la cortina desliza una hoja en blanco y una pluma | Rasante al mostrador | PIDE LA RESPUESTA |
| 6.6 | `escrito#2` | = | La hoja vuelve escrita y con un sello | Quieta | POR ESCRITO |

### beat_13 · respaldo
atardecer · oficina de quejas; luego mesa · empieza en 1:26 · dura 7.2 s

| Seg | Ancla | Plano | Qué pasa | Cámara | Rótulo |
|---|---|---|---|---|---|
| 0.0 | `Con` | OTS | El hijo y su hermana llevan la hoja sellada | Detrás de ellos, avanza | — |
| 1.0 | `acudir` | = | Llegan a otra ventanilla, clara y abierta: QUEJAS | Sube al letrero | — |
| 2.2 | `atiende` | PM | El funcionario se ajusta los lentes y lee la hoja con atención | Desde el mostrador | LA AUTORIDAD DE QUEJAS |
| 3.4 | `bancos` | = | Asiente y le pone su sello: recibida | Quieta | — |
| 4.6 | `guarden` | PD | Mesa de casa: una fotocopiadora pequeña. La barra de luz recorre la hoja | Cenital | GUARDEN COPIA |
| 5.4 | `cada` | = | Sale una copia y otra barrida de luz recorre el siguiente papel | Quieta | — |
| 6.2 | `entreguen` | = | Las copias caen en la carpeta ámbar | Baja a la carpeta | — |

### beat_14 · picardía → susto
tarde y noche · sala · empieza en 1:33 · dura 7.0 s

| Seg | Ancla | Plano | Qué pasa | Cámara | Rótulo |
|---|---|---|---|---|---|
| 0.0 | `Tal` | PM | Tú, con sonrisa pícara, abrazas una lata de galletas | Frontal | — |
| 1.7 | `sacas` | = | Metes a presión todos los billetes en la lata | Baja a la lata | ¿MEJOR LO SACO TODO? |
| 2.5 | `guardas` | PD | La lata entra bajo el cojín del sofá y le das dos palmaditas | Rasante al sofá | — |
| 3.4 | `Pero` | PG | La sala de noche, vacía y en silencio | General, quieta | EN TU CASA… |
| 4.4 | `robo` | = | La puerta se abre: una sombra larga cruza la pared y tapa el sofá | Quieta: se mueve la sombra | UN ROBO |
| 5.0 | `incendio` | PD | Otra posibilidad: la misma lata, y un resplandor naranja que crece con humo | Avanza a la lata | UN INCENDIO |
| 5.9 | `llevar` | = | El humo pasa y la lata queda abierta y vacía | Quieta | SE LO LLEVA COMPLETO |

### beat_15 · inquietud lenta
atardecer · casa y banco · empieza en 1:40 · dura 7.1 s

| Seg | Ancla | Plano | Qué pasa | Cámara | Rótulo |
|---|---|---|---|---|---|
| 0.0 | `Falta` | PG | Una pared enorme de gavetas, todas con luz menos una | General, avanza hacia la apagada | — |
| 1.3 | `nadie` | PM | El hijo, en casa, revisa la cartera: abre un bolsillo y no hay nada | Frontal | NADIE LO SABE |
| 2.1 | `cuenta` | = | Cierra la cartera y levanta los hombros: no sabe que esa cuenta existe | Quieta | — |
| 3.3 | `El` | PD | La gaveta apagada, de cerca, con la cinta ámbar asomando | De frente | — |
| 4.3 | `olvidado` | = | El polvo la cubre y la cinta pierde el color | Quieta | OLVIDADO POR AÑOS |
| 4.9 | `años` | = | Hojas de calendario pasan volando por delante | Quieta | — |
| 5.4 | `terminar` | PM | Un carrito gris se lleva la gaveta | Sigue al carrito | — |
| 6.3 | `estado` | = | Entra en un archivo gris con un letrero sencillo: ESTADO | Se detiene | PUEDE TERMINAR EN EL ESTADO |

### beat_16 · orden y confianza
mañana · mesa · empieza en 1:47 · dura 7.3 s

| Seg | Ancla | Plano | Qué pasa | Cámara | Rótulo |
|---|---|---|---|---|---|
| 0.0 | `Haz` | PD | Una hoja limpia cae en la mesa y tu pluma se apoya | Cenital | HAZ UNA HOJA |
| 1.1 | `nombre` | = | Escribes BANCO 1 | Entra de golpe al primer trazo | — |
| 2.0 | `donde` | = | Escribes BANCO 2 | Sigue la pluma | — |
| 3.5 | `No` | PR | La pluma va a escribir algo más: te frenas y niegas con el dedo | Desde la hoja hacia tu cara | — |
| 4.4 | `claves` | = | Tapas con la palma los cuatro puntos que ibas a escribir | Baja a tu mano | SIN TUS CLAVES |
| 5.3 | `dile` | PM | Te inclinas hacia tu hijo, que se acerca a escuchar | De lado, los dos en cuadro | DILE A ALGUIEN |
| 5.9 | `dónde` | PD | Guardas la hoja en la carpeta ámbar y la carpeta en un cajón | Sigue la carpeta | DÓNDE LA GUARDAS |
| 6.4 | `guardas` | = | El cajón queda entreabierto y tu hijo apoya la mano en él: ya sabe dónde | Quieta | — |

### beat_17 · cercanía
mañana · mesa; luego cajero de día · empieza en 1:54 · dura 8.1 s

| Seg | Ancla | Plano | Qué pasa | Cámara | Rótulo |
|---|---|---|---|---|---|
| 0.0 | `Mándaselo` | PM | En la mesa: tocas ENVIAR en el celular mostaza | Desde el celular a tu cara | MÁNDASELO |
| 1.0 | `hijos` | = | A tu lado vibra el celular de tu hijo. Tu pareja se asoma por el otro lado | Se abre hasta que caben los tres | — |
| 2.8 | `revisen` | PD | Tres manos alrededor de la hoja; el renglón sigue vacío | Cenital, baja | REVÍSENLO JUNTOS |
| 4.9 | `nombre` | = | La pluma escribe en el hueco: QUIEN TÚ ELIJAS | Entra al renglón | UN NOMBRE, HOY |
| 6.0 | `puede` | PM | Detrás de la hoja, la torre de carpetas del vecino se pliega como un acordeón | Sube de la hoja a la torre | — |
| 6.6 | `meses` | OTS | El encuadre del fotograma 0, ahora de mañana: el hijo en el cajero y tú vivo, a su lado, donde estaba el hueco. Es tu mano la que lleva tu tarjeta | La misma del principio | MENOS TRÁMITES |
| 7.1 | `trámites` | = | En la repisa, la cartera abierta: la foto vuelve a tenerlos a los dos. Le pones la mano en el hombro | Baja un poco hasta incluir la foto | — |

## Ritmo

Revisado con los tiempos reales de la voz (122,8 s). Es una revisión del plan, no de la imagen:

- 17 beats con 3 o 4 planos cada uno.
- Ninguna espera de más de 2,2 s entre dos acciones.
- Beat 01: cuatro acciones después del fotograma 0 antes del segundo 3,2, y la luz roja en el 3,7.
- Cuatro planos duran más de 3 s: calendario (03), celular (06), hoja de bancos (16) y renglón final (17). La compuerta de ritmo solo cuenta cambios grandes de imagen, y un trazo de pluma no lo es. Por eso llevan dentro uno grande: las hojas tapan el cuadro (03), el celular baja y aparece la cara (06) y la cámara entra de golpe al papel (16 y 17).

`npm run partitura` y `juez:direccion` solo leen proyectos de Laboratorio 2D (`escenas/2`), así que no miden este video. Lo que sí lo medirá, con las escenas hechas, es `npm run ritmo -- --proyecto=cuenta_congelada_definitivo`.

## Crítica visual

Revisión de los 79 fotogramas clave, antes de enseñarlos al dueño.

| Fotograma | Qué está flojo | Qué cambié |
|---|---|---|
| 01a, 01b, 01e | De la muestra: el rótulo tapaba el pelo, la mano vacía se veía rígida y el subtítulo pisaba la muñeca | Encuadre por alturas con el pelo bajo el rótulo, mano nueva con dedos relajados y tarjeta por encima del subtítulo |
| 06a, 06b, 06c | Los dedos atravesaban el celular y los lentes tapaban la pantalla | Pose de mano propia para el celular y cámara del otro lado de la cara |
| 08a, 08b, 08e | Retratos cortados, papá demasiado oscuro y un brillo blanco en la mesa | Retratos juntos y simétricos, más luz en la cara y mesa sin barniz |
| 09d, 13a | El pantalón atravesaba el borde del suéter y la hija quedaba de espaldas | Piernas más finas en la cadera y la hija de perfil, con la etiqueta MI HIJA a la vista |
| 11d, 16a, 17d | La mano que escribe tapaba el final del nombre | Al terminar de escribir, la mano se aparta y se lee completo |
| 14c, 14d | La sombra llenaba el cuadro y el humo no se veía | Sombra más pequeña detrás del sofá; humo más oscuro sobre el resplandor |
| 16c | Papá e hijo quedaban nariz con nariz | Los separé y giré menos las cabezas |
