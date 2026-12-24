# Dirección — policoria_dos_pupilas

Estilo elegido por el dueño: **El niño en 3D** (Estudio 3D con rótulos 2D). El texto del guion no se cambia.

**Idea central:** nadie había mirado ese ojo de cerca. El video se acerca cada vez más, y termina cuando el papá por fin se acerca también.

**Metáfora de la explicación:** el iris es una tela tensada en un bastidor redondo. La pupila verdadera es un agujero con un cordón alrededor: la luz lo aprieta y el agujero se cierra. La falsa es un agujero sin cordón: la luz llega y no se cierra.

## Enfoque propio

- **Diferencia con `cajero_no_entrego_dinero`:** aquel video lo llevan objetos planos de frente (cajero, calendario, papel) sobre fondo oscuro, y la persona casi no actúa. Este lo llevan dos caras, la del niño y la del papá, en lugares con luz de día. La distancia de la cámara cuenta la historia: lejos no se nota nada, cerca se ve todo.
- **Diferencia con `tres_comidas_al_dia`:** aquel usa planos generales con personajes pequeños y un objeto central. Este usa primeros planos, entra dentro de un ojo y mira desde los ojos del niño.
- **Qué se siente:**
  - Gancho (01): preocupación y luego asombro. Primer plano del ojo con el ceño apretado por el dolor.
  - Giro (12): al papá le cae encima lo que no vio. Primer plano de su cara, en silencio, y su mano buscando la del niño.
  - Cierre (13 y 14): alivio y cercanía. El papá se arrodilla a la altura del niño y su cara se refleja en ese ojo.
- **Objetos que vuelven:** el avión de juguete (01, 03, 11, 13, 14), la linterna (01, 07) y el gesto de taparse un ojo (06, 12).

### Personajes
| Quién | Ficha | Ojos | Actuación |
|---|---|---|---|
| Niño | `crearNino` de la muestra, con brazos y piernas que puedan cambiar de pose | Turquesa. **Dos pupilas siempre en su ojo izquierdo**, a la derecha de la pantalla visto de frente. El otro, normal | Dolor, asombro, juego, encogerse de hombros, risa |
| Papá | Misma construcción que el niño, con proporciones de adulto, para que parezcan familia. Camisa mostaza | Café, normales | Cansancio, distracción, concentración, culpa, ternura |
| Médico | Bata, gorro, mascarilla y guantes. Solo de espaldas, de perfil o sus manos | Fuera de foco | No se identifica a nadie. La mascarilla evita además animar la boca |

El niño es una recreación. El beat 02 lo dice en pantalla.

### Lugares
1. **Consultorio** (ya hecho en la muestra): beats 01, 02, 07, 08, 12. Se añade el escritorio con el bastidor: 05, 09, 10, 11.
2. **Baño con espejo** (nuevo y pequeño: pared de azulejo, marco y lámpara): 04, 06. **La cámara es el espejo**: el papá nos mira a nosotros. No hay que calcular ningún reflejo.
3. **Sala de la casa** (`crearEscenarioSalaHogar3D`): 03, 13, 14. En el 03, tarde y papá lejos; en el 13, mañana con sol y papá cerca.

### Piezas nuevas (a aprobar junto al storyboard)
1. **`tela`**: bastidor de madera sobre el escritorio, con tela del color del iris, 1 o 2 agujeros y cordón coral opcional en cada uno. Un solo número la abre o la cierra y arruga la tela alrededor. Detrás, una lámpara; delante, la mancha de luz que pasa. Turquesa = ojo del niño, café = ojo del papá, gris = otra persona con pupila falsa.
2. **`interior_ojo`**: cuarto redondo y oscuro, de textura suave como terciopelo, con un solo agujero por donde entra un haz de luz. Sin venas ni tejidos.
3. **`papa`** y **`medico`**, sobre la construcción del niño.
4. **`mano`** nueva: en la muestra los dedos parecían aros apilados. Dedos separados y alargados; la linterna se sujeta como un lápiz, con pulgar e índice visibles.
5. **`avion`**, **`cartel_letras`**, **`fotos`** y **`celular`**: piezas simples.
6. Ojo: añadir al globo de la muestra un aro coral que se encienda en el borde de cada pupila, una guía punteada y un reflejo donde se reconozca al papá. Suavizar el párpado inferior del niño.

Todo vive en la carpeta del proyecto. Nada toca `libreria/` ni `motor/`.

## Alternativas

| Frase | Idea A | Idea B | Idea C | Elegida y por qué |
|---|---|---|---|---|
| "Los médicos le encuentran dos pupilas en el mismo ojo" (gancho) | Empezar en la camilla y llegar al ojo al final, como la muestra | Empezar dentro del ojo ya con dos pupilas, con el ceño apretado, y retroceder hasta descubrir al niño con dolor | Empezar con la cara de susto del médico | B: las dos pupilas están en el primer fotograma y el dolor también. La A tardaba unos 5 s en enseñarlas |
| "tienes un músculo con forma de anillo" | Marcar el anillo sobre el iris de dibujo | La capucha del niño se cierra al tirar del cordón | Tela en un bastidor con un cordón alrededor del agujero | C: se ve qué aprieta y qué se cierra, y sirve igual para dos agujeros y para el falso. La B es simpática, pero no permite dos agujeros. Se remata con el ojo real |
| "la otra pupila se encogerá un poco" | Pantalla partida con los dos ojos | La cámara es el espejo y no se mueve: mano sobre un ojo, el otro llena el cuadro con una guía punteada | Dibujo con flechas del ojo al cerebro | B: es lo que verá quien haga la prueba, y la guía permite notar un cambio pequeño sin exagerarlo. Ajuste aprobado por el dueño: la cámara se acerca en «Destápalo» y ya está quieta cuando la pupila cambia |
| "Son agujeros en la parte de color sin un anillo que los cierre" | Letrero con la definición | Un ojo gris cuya segunda pupila no reacciona | Dos agujeros iguales en la tela; llega la luz, uno se cierra y el otro no | C, precedida por el ojo de B: primero engaña y luego se descubre la trampa |
| "Al niño sí le encontraron menos vista en ese ojo" (giro) | Una cifra de agudeza visual | El niño se tapa el ojo sano y vemos el cartel como él: las letras pequeñas borrosas | El médico niega con la cabeza | B: repite el gesto del espejo, ahora con peso, y se siente desde dentro |
| "A veces un ojo raro no duele y por eso nadie lo revisa" (cierre) | Consultorio del oculista | El niño ríe; nos acercamos a su ojo y se refleja el papá mirándolo | Letrero con el consejo | B: la voz dice «nadie» y la imagen muestra que ahora sí hay alguien. Empalma con el primer fotograma |

## Rigor (no negociable al construir)

- En el ojo del niño **un solo valor** mueve las dos pupilas. Nunca van por separado, y el dibujo del celular del beat 08 es otro ojo, rotulado MITO antes de moverse y luego tachado.
- Beat 11: el niño ve siempre un solo avión. Solo se duplica la lámpara vista a través de la tela falsa.
- La pupila falsa nunca aparece en el niño: siempre en tela u ojo **gris**, de otra persona. Su agujero falso no cambia de tamaño con la luz.
- Beat 06: el ojo destapado se encoge **poco** (de 15 a 20 % de diámetro). Durante los segundos tapado puede abrirse un poco; al destapar, se cierra.
- Beat 08: la frase dice «en los casos descritos». No añadir «siempre».
- Beat 12: solo se emborronan las filas pequeñas; el niño ve menos con ese ojo, no está ciego.
- Beat 10: enfermedad, golpe y cirugía ocurren en la tela, nunca en un ojo.
- La luz sube en 0,3 s o más: sin destellos.
- Subtítulos con contorno oscuro en todo el video, sin pisar bocas, manos ni las letras del cartel.

## Storyboard por palabra

Cada fila se ancla a una palabra del guion (`#2` = segunda vez que aparece). Plano: PG general, PM medio, PP primer plano, PD detalle, PR reacción, POV desde los ojos de alguien, OTS sobre el hombro. «=» sigue en el mismo plano.

### beat_01 · preocupación → asombro
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Llevas` | PP | Fotograma 0: su ojo izquierdo con las dos pupilas llena el cuadro, el ceño aprieta. Rótulo DOS PUPILAS | Retrocede sin pausa |
| `hijo` | = | Aparece la cara con dolor y luego el cuerpo encogido en la camilla, con el avión al lado | Sigue hasta plano medio |
| `cólico` | PM | Se abraza el costado y cierra los ojos; se enciende el riñón de la radiografía | Pequeño avance |
| `médicos` | = | Entra la mano con la linterna; el niño abre los ojos, boca en «o» | Baja a su altura |
| `encuentran` | PP | De vuelta al ojo: parpadea aquí, antes de que se nombre el hallazgo | Avanza hacia el ojo |
| `dos` | = | Ojo bien abierto hasta el final: la luz cierra las dos pupilas a la vez, siempre a la vista. Rótulo DOS PUPILAS | Sigue hasta el ojo |

### beat_02 · ternura
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Eso` | PM | El papá se sienta junto al niño y le pasa el brazo. Rótulo pequeño: CASO MÉDICO PUBLICADO · RECREACIÓN | Lateral lento |
| `niño` | PD | El papá abre la billetera: foto del niño con un pastel de nueve velas | Cenital, baja a la foto |
| `papá` | PR | Cara del papá: mira la foto y luego de reojo a su hijo | Fija, cerca |
| `ojo` | PD | Despliega otra foto: de bebé, con el ojo izquierdo más oscuro que el otro | Entra al ojo de la foto |
| `nació` | = | Su pulgar se detiene junto a ese ojo | Se detiene |

### beat_03 · normalidad que engaña
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Él` | PG | Sala de la casa, tiempo atrás. El papá en primer término; el niño lejos, jugando. Desde ahí el ojo solo parece más oscuro | Desde detrás del papá |
| `color` | PR | El papá ladea la cabeza y se encoge de hombros | Fija |
| `niño` | PM | El niño hace volar el avión, feliz | Sigue al avión |
| `nunca` | = | Detrás, el papá sale de cuadro sin acercarse | La cámara deja al papá y va hacia el niño |
| `oculista` | PP | La cámara llega adonde él no llegó: no era otro color, eran dos pupilas | Termina en el ojo |

### beat_04 · curiosidad
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Mírate` | PM | Baño. La cámara es el espejo: el papá se inclina hacia nosotros | Fija, él se acerca |
| `punto` | PP | Su ojo café, normal, con el punto negro al centro | Avanza recto |
| `Casi` | = | El negro crece hasta llenar el cuadro | Cruza la pupila sin corte |
| `agujero` | PG | Dentro del ojo: cuarto oscuro y un solo hueco redondo por donde se ve el baño | Sale hacia atrás y gira |
| `luz` | = | Entra un haz y pinta una mancha en la pared del fondo | Sigue el haz |

### beat_05 · descubrimiento
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Alrededor` | PM | El hueco redondo pasa a ser el agujero de la tela café en su bastidor, sobre el escritorio | Corte por forma: mismo tamaño y lugar |
| `músculo` | PD | Un cordón coral asoma en el borde del agujero | Media vuelta alrededor |
| `anillo` | = | El cordón da la vuelta completa: es un anillo | Termina la vuelta |
| `luz` | = | Sube la lámpara: el cordón se aprieta y la tela se arruga | De lado: se ven agujero y mancha de luz |
| `aprieta` | = | El haz se adelgaza y la mancha se encoge | Fija |
| `agujero#2` | PP | El ojo real del papá: el aro coral se enciende y la pupila se cierra | Avance corto |

### beat_06 · juego, «hazlo tú»
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Haz` | PM | El papá enciende la luz del espejo y nos mira | Fija: es el espejo |
| `tápate` | = | Se cubre un ojo con la palma ahuecada. El otro sigue abierto | Avanza hasta los dos ojos |
| `segundos` | PP | Mitad mano, mitad ojo. Se apagan tres puntos de cuenta. La pupila visible se abre un poco y una guía punteada marca su tamaño | Quieta durante la cuenta |
| `Destápalo` | PD | La mano baja y la luz llega al ojo que estaba tapado. La guía sigue ajustada a la pupila del otro ojo, que aún no cambia | Se acerca al ojo que **nunca se tapó** y se detiene en «luz», antes de que su pupila cambie |
| `otra` | = | La pupila del ojo que nunca se tapó se encoge y deja hueco hasta la guía | **Quieta**: solo se mueve la pupila |
| `poco` | PR | Él levanta las cejas y sonríe: funciona | Retrocede |

### beat_07 · expectación → asombro
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Los` | OTS | Sobre el hombro del médico, que está **a la derecha** y de espaldas: el niño espera, mirando la linterna | Desliza por el hombro |
| `ojo` | PP | La luz cruza su cara y llega al ojo izquierdo | Sigue la luz |
| `dos` | PD | Las dos pupilas se cierran a la vez, cada una con su aro coral | Fija para que se vea |
| `rareza` | PR | A la derecha, el médico baja la linterna y se queda quieto; a la izquierda, el papá se asoma detrás del niño | Retrocede |
| `policoria` | = | Rótulo POLICORIA VERDADERA; el niño mira a uno y a otro | Fija |

### beat_08 · mito y corrección
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Por` | PD | El celular del papá: un video con un ojo dibujado, que no es el del niño. Rótulo MITO desde el inicio, con las pupilas quietas | Sobre su mano |
| `cada` | = | Se mueve primero una pupila, luego la otra | Avance corto |
| `cuenta` | = | Un trazo rojo lo tacha y el celular baja | Descubre al niño detrás |
| `casos` | PP | El ojo del niño, real, detrás del celular | Avanza |
| `abren` | PD | Tela turquesa con dos cordones: baja la luz y los dos agujeros se abren | Fija, de frente |
| `juntas` | = | Sube la luz y los dos se cierran al mismo tiempo | Fija |

### beat_09 · sospecha → trampa descubierta
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Pero` | PP | Otro ojo, **gris**, de otra persona, con pelo rizado canoso y suéter frambuesa para que no se confunda con el papá: también parece tener dos pupilas | Avanza |
| `simple` | PM | Tela gris con dos agujeros iguales a la vista | Corte por forma |
| `engañan` | = | La cámara va de un agujero al otro: idénticos | Lateral corto |
| `agujeros` | = | Se enciende la lámpara: uno se cierra | De lado |
| `sin` | PD | El otro sigue igual de abierto. Rótulo SIN ANILLO | Va al borde liso, sin cordón |
| `cierre` | = | La luz se cuela por ahí y deja dos manchas: una pequeña y una grande | Sigue el haz |

### beat_10 · recorrido claro, sin susto
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Algunas` | PM | Fila de telas grises en el escritorio. La primera es pequeña y lleva una pulsera de recién nacido | Viaje lateral |
| `nacen` | = | La lámpara muestra que ya venía con el agujero | Se detiene |
| `falsos` | = | La luz pasa de largo: el agujero no se cierra | Avance corto |
| `otras` | PD | La segunda está entera y centrada. El rótulo DE NACIMIENTO ya se fue | Llega a ella al empezar «A otras» |
| `enfermedad` | = | El tejido se adelgaza hasta abrirse. Etiqueta ENFERMEDAD | Cerca del tejido |
| `golpe` | PM | Una pelota de goma da en la tercera y deja un hueco. Etiqueta GOLPE | Acompaña el rebote |
| `cirugía` | PD | Unas tijeras pequeñas dan un corte en la cuarta. Etiqueta CIRUGÍA | Termina el viaje |

### beat_11 · duda → alivio → molestia
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Uno` | OTS | Sobre el hombro del niño: el papá levanta un solo avión, con cara de duda | Desliza por el hombro |
| `doble` | = | El papá alza dos dedos de la otra mano: ¿ves dos? | Avance corto |
| `Pero` | POV | Desde los ojos del niño: un solo avión, nítido. **Nunca se duplica** | A su altura |
| `pasaba` | PM | El niño niega con la cabeza, levanta un dedo y ríe | De frente |
| `falsos` | POV | A través de la tela gris. Rótulo PUPILA FALSA | Atraviesa el agujero sin cordón |
| `deslumbramiento` | = | La lámpara se desborda en un halo que crece despacio | Fija |
| `doble#2` | = | La lámpara se ve doble | Fija |

### beat_12 · el golpe emocional
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Al` | PM | El niño se tapa el ojo sano, con el gesto del espejo, ante el cartel de letras | De lado |
| `menos` | POV | Con el ojo de las dos pupilas: las tres filas pequeñas se ven borrosas desde esta palabra; las grandes siguen nítidas | Se acerca poco: la E queda entera |
| `Pero` | PR | El niño, en primer término, baja la mano y se encoge de hombros | Fija |
| `quejado` | = | El foco pasa al papá, detrás: se le cae la sonrisa, entiende | Avanza despacio hasta su cara |
| `nadie` | = | Baja la mirada | Quieta |
| `revisar` | PD | Su mano busca la del niño y la aprieta | Baja a las manos |

### beat_13 · cercanía
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Mira` | PG | La misma sala del beat 03, ahora con sol. El papá cruza la distancia que antes no cruzó | Desde el mismo sitio que en el 03 |
| `hijos` | = | Se arrodilla a la altura del niño, que deja el avión | Baja con él |
| `luz` | PP | El sol de la ventana en la cara: se ven los dos ojos juntos | Avanza |
| `oculista` | PM | Se levantan de la mano y van a una puerta con el letrero OCULISTA | Los sigue por detrás |
| `distinta` | PP | Comparación en la misma cara: un ojo con una pupila, el otro con dos, los dos enteros en cuadro | De frente, sin ir de un ojo al otro |
| `quejen` | = | El niño sonríe, tranquilo. Los dos ojos siguen enteros hasta el final; el primer plano del ojo se reserva para el 14 | Avance corto |

### beat_14 · calidez
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Mándale` | POV | En el sofá, desde los ojos del papá: el celular en sus manos y su dedo envía este video en un chat | Desde sus ojos, mirando hacia abajo |
| `niño` | PM | El niño se le sube encima con el avión; el papá suelta el celular | Retrocede |
| `ojo` | PP | El niño ríe a cámara: no le duele nada | Avanza |
| `nadie` | = | Su ojo llena el cuadro y en el brillo se refleja el papá, reconocible, que lo mira | Sigue avanzando |
| `revisa` | = | Las dos pupilas se cierran juntas. Queda igual que el primer fotograma | Se detiene y empalma |

## Crítica visual

Hecha mirando fotogramas fijos: `ver_beats.png` (5 momentos por beat), `arreglos.png` y `arreglos_2.png` (antes y después de cada ronda). No juzga el movimiento ni lo que ocurre entre esos momentos.

### Ya corregido

| Fotograma | Qué estaba flojo | Qué se cambió |
|---|---|---|
| beat 14, «nadie lo» | en el ojo se reflejaba una figura negra sin cara: parecía un extraño y no el papá que por fin mira | se le ven la cara y la camisa mostaza; se reconoce al papá |
| beat 14, «Mándale esto» | el chat estaba vacío: no se sabía qué se mandaba | se ve la imagen del ojo con dos pupilas y «Mira esto» |
| beat 7, «policoria verdadera» | el niño tapaba media cara del papá y tenía los ojos entrecerrados justo al leerse el nombre de su rareza | el papá se ve entero, con su asombro, y el niño tiene los ojos abiertos |
| beat 12, «menos vista» | el subtítulo caía encima de una fila de letras del cartel | el cartel sube y todas las filas quedan libres |
| beat 12, «menos vista» | las filas pequeñas del cartel se leían nítidas: veíamos bien justo cuando la voz dice que él ve menos, y el giro perdía su imagen | las tres filas pequeñas están borrosas y las grandes nítidas: ve menos, no está ciego |
| beat 9, «Pero también hay» | el ojo gris es «de otra persona», pero llevaba camisa amarilla, pelo oscuro y cejas como los del papá: parecía que él tenía la pupila falsa | pelo rizado y cejas canosas, suéter frambuesa: ya es claramente otra persona |
| beat 1, «en el mismo ojo» | el párpado bajaba sobre las dos pupilas mientras se leía DOS PUPILAS: el hallazgo se escondía al nombrarlo | el ojo está bien abierto y las dos pupilas se ven enteras, ya cerradas por la luz |
| beat 13, «una se ve distinta» | se veía un solo ojo, cortado por el borde: no había con qué comparar | la cara entera de frente, con un ojo de una pupila y otro de dos; se nota la diferencia de un vistazo |
| beat 10, «A otras les aparecen» | el centro quedaba vacío y seguía el rótulo DE NACIMIENTO cuando la voz ya hablaba de otras causas | la segunda tela, entera, llena el centro y el rótulo ya no está |

### Pendiente (menor, no frena el render)

| Fotograma | Qué está flojo | Qué cambié |
|---|---|---|
| beat 9, «Pero también hay» (1.er momento) | el subtítulo pisa la boca de la persona canosa | Nada todavía. Propuesta: subir un poco el encuadre de la cara |
| beat 1, «Llevas a tu hijo» (1.er momento) | el rótulo DOS PUPILAS toca la boca apretada del niño, que es parte del gesto de dolor | Nada todavía. Propuesta: separar el rótulo de la boca |
