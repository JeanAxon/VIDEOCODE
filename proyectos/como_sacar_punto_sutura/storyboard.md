# Storyboard — `como_sacar_punto_sutura`

**Estilo:** `anatomico_3d` (`3d_procedural` + `3d_con_rotulos_2d`).
**Estado:** Pendiente de aprobación del dueño antes de construir la escena 3D.

---

## Tabla maestra de aprobación (13 beats)

| Beat | Frase | Qué se ve | Por qué explica | Piezas |
|---|---|---|---|---|
| 01 | "Cortar un punto de tu rodilla donde no toca arrastra bacterias bajo tu piel." | Macro 3D en corte transversal de piel de rodilla: una tijera corta arriba del lazo azul, el hilo se jala y arrastra un rastro verde-ámbar de bacterias dentro del túnel rosado bajo la piel. | Muestra físicamente la amenaza en los primeros 3 segundos: cortar mal convierte el hilo en un vehículo de infección hacia adentro. | `piel_corte`, `lazo_azul`, `tijera_iris`, `bacterias`, `rotulo_bacterias` |
| 02 | "Cada punto forma un lazo con la mitad afuera juntando suciedad. Pero la mitad de abajo queda limpia bajo tu piel." | Corte transversal centrado en un solo lazo azul: se ilumina en ámbar la mitad externa expuesta con polvo y bacterias, y luego en cian limpio la mitad sumergida en la dermis. | Divide el lazo en dos zonas opuestas (sucia afuera, limpia adentro) para que toda la técnica posterior sea obvia. | `piel_corte`, `lazo_azul`, `bacterias`, `rotulo_externo`, `rotulo_interno` |
| 03 | "Casi nadie sabe el riesgo de cortar arriba y jalar del nudo. Entonces la mitad sucia cruza por dentro de tu herida cerrada." | La tijera corta en la zona alta del lazo y la pinza tira del nudo; la cámara sigue cómo el tramo contaminado con bacterias entra y atraviesa todo el túnel interno de la herida cerrada, teñido en alerta naranja. | Demuestra paso a paso la causa mecánica de la contaminación subcutánea al cortar en el lugar intuitivo pero incorrecto. | `piel_corte`, `lazo_azul`, `tijera_iris`, `pinza_adson`, `bacterias`, `rotulo_error` |
| 04 | "Antes de cortar la enfermera ablanda las costras con suero estéril. Jalar un nudo pegado a sangre seca desgarra tu piel nueva." | Plano 3/4 sobre la superficie de la piel: costras oscuras pegadas al nudo se humedecen con gotas translúcidas de suero estéril hasta soltarse; un destello comparativo muestra cómo jalar en seco levanta y microdesgarra el borde rosado recién cerrado. | Justifica la limpieza previa con suero como protección física del tejido nuevo y no como simple higiene estética. | `piel_corte`, `costras`, `gotero_suero`, `lazo_azul`, `pinza_adson`, `rotulo_suero` |
| 05 | "Luego levanta el nudo hasta asomar un poco de hilo limpio. Justo debajo del nudo hace un solo corte pegado a tu piel." | Macro en corte transversal: la pinza eleva suavemente el nudo 2 mm hasta revelar el cuello de hilo azul limpio; la tijera entra rasante a la epidermis y hace un único corte limpio justo debajo del nudo (`1 CORTE ✓`). | Enseña el punto exacto del corte y por qué elevar primero el nudo expone la zona estéril del hilo. | `piel_corte`, `lazo_azul`, `pinza_adson`, `tijera_iris`, `rotulo_un_corte` |
| 06 | "Casi nadie sabe el daño de cortar ambos lados del nudo. Un trozo queda atrapado adentro y tu cuerpo lo ataca como invasor." | La tijera marca y corta ambos lados del nudo (`2 CORTES ✗`): el nudo sale pero el arco inferior azul se hunde atrapado en la dermis; células inmunes blancas llegan a rodearlo formando un halo rojo inflamatorio. | Hace visible el riesgo oculto del doble corte (cuerpo extraño retenido y reacción inmune/granuloma). | `piel_corte`, `lazo_azul`, `tijera_iris`, `celulas_inmunes`, `rotulo_dos_cortes`, `rotulo_invasor` |
| 07 | "En tu familia seguro creen que jalan hacia afuera pero cruzan hacia la cicatriz. Así la parte sucia queda afuera y los bordes nunca se abren." | Plano oblicuo-cenital sobre la herida: una flecha roja jalando hacia afuera separa peligrosamente los bordes; se tacha y gira a una flecha verde cruzando sobre la cicatriz mientras la pinza desliza el hilo limpio hacia afuera dejando las bacterias afuera y los bordes juntos. | Corrige la intuición equivocada de jalar hacia afuera mostrando el efecto directo sobre la tensión de los bordes. | `piel_corte`, `lazo_azul`, `pinza_adson`, `flecha_traccion`, `bacterias`, `rotulo_direccion` |
| 08 | "En tu rodilla usan hilo azul o negro que tu cuerpo no disuelve. Resiste mucha tensión y se distingue claro frente a los puntos internos." | Plano medio de la rodilla flexionándose con sutura azul/negra que aguanta firme la tensión; el corte transversal se hace translúcido en profundidad mostrando puntos internos pálidos absorbibles frente al azul vivo de superficie. | Explica por qué ese hilo debe retirarse y por qué tiene ese color llamativo en una articulación de alta tensión. | `rodilla_completa`, `piel_corte`, `lazo_azul`, `puntos_internos`, `rotulo_no_absorbible`, `rotulo_internos` |
| 09 | "A las dos semanas tu herida apenas tiene veinte por ciento de fuerza. Casi nadie conoce por qué sacan un punto sí y otro no." | Vista 3/4 de la rodilla con fila de 6 puntos y una barra de resistencia que se detiene en `20%` (`2 SEMANAS`); la pinza retira los puntos alternados (#1, #3, #5) dejando #2, #4 y #6 sosteniendo la cicatriz. | Conecta la cifra clínica (`20%`) con el retiro alternado para que el espectador entienda la lógica de seguridad. | `rodilla_completa`, `fila_puntos`, `pinza_adson`, `barra_fuerza`, `rotulo_2_semanas`, `rotulo_20_pct`, `rotulo_alternado` |
| 10 | "Así comprueban que tu piel aguanta firme antes de quitar el resto. Entonces pegan tiras adhesivas que debes dejar caer solas sin arrancarlas." | La rodilla hace una leve flexión probando que los bordes se mantienen sellados; salen los puntos restantes (#2, #4, #6) y se colocan 4 tiras adhesivas cruzando la cicatriz con un aviso claro de dejarlas caer solas sin jalar. | Explica la prueba de estabilidad y el rol protector de los Steri-Strips en los días posteriores al retiro. | `rodilla_completa`, `fila_puntos`, `tiras_adhesivas`, `rotulo_tiras`, `rotulo_no_arrancar` |
| 11 | "En tu cara salen en cinco días y en tus brazos en diez. Pero en tu rodilla esperan hasta catorce días porque se dobla diario." | Silueta anatómica 3D con focos secuenciales y rótulos: `CARA · 5 DÍAS`, `BRAZOS · 10 DÍAS`, y zoom final a `RODILLA · 14 DÍAS` mientras la articulación se dobla repetidamente mostrando el estiramiento de la piel. | Aterriza los plazos reales por zona vinculándolos a la mecánica diaria de flexión de la rodilla. | `silueta_zonas`, `rodilla_completa`, `rotulo_5_dias`, `rotulo_10_dias`, `rotulo_14_dias` |
| 12 | "Sacarlos antes abre la herida y dejarlos de más marca vías de tren. Si alguna vez tuviste puntos seguro recuerdas esa espera tan incómoda." | Vista cenital dividida sobre la piel: a la izquierda (`ANTES`) los bordes se abren en dehiscencia; a la derecha (`DE MÁS`) los puntos dejan cicatrices paralelas tipo vías de tren; cierra con plano cercano de la rodilla con puntos en espera. | Contrasta ambos extremos (muy pronto vs. muy tarde) con metáfora visual directa y cierra con empatía hacia quien llevó puntos. | `piel_corte`, `fila_puntos`, `marcas_tren`, `rotulo_antes`, `rotulo_vias_tren` |
| 13 | "Consulta rápido si notas calor creciente pus o bordes que se abren. Mándaselo a quien tenga puntos para que vea cómo cuidan su rodilla." | Plano medio de la rodilla iluminando secuencialmente tres signos de alarma (`CALOR`, `PUS`, `BORDES ABIERTOS`) sobre la piel; transición limpia a la rodilla sana protegida con tiras adhesivas y alejamiento suave de cámara cerrando el bloque anatómico. | Entrega señales de alarma accionables y cierra en positivo invitando a compartir información útil y segura. | `rodilla_completa`, `senales_alerta`, `tiras_adhesivas`, `rotulo_calor`, `rotulo_pus`, `rotulo_bordes` |

---

## Storyboard por palabra (ritmo 1 acción cada 1,5–2,3 s)

### Beat 01 — El corte que infecta (~5.5 s)
| Palabra / ancla | Qué pasa en pantalla | Escala / cámara | Rótulo 2D |
|---|---|---|---|
| «Cortar un punto» | Aparece el corte transversal 3D de la piel de rodilla con el lazo azul; `tijera_iris` cierra sus hojas sobre la parte alta del hilo. | Macro lateral (corte transversal) | — |
| «donde no toca» | Destello naranja de error en el corte alto; el extremo superior del hilo se suelta con `bacterias` verde-ámbar adheridas. | Ligero zoom de entrada (5 %) | `CORTE INCORRECTO` |
| «arrastra bacterias bajo tu piel» | El hilo se desliza hacia el túnel rosado arrastrando el rastro brillante de bacterias dentro de la dermis. | Paneo suave siguiendo el túnel | `BACTERIAS` |

### Beat 02 — Un solo lazo (~7.8 s)
| Palabra / ancla | Qué pasa en pantalla | Escala / cámara | Rótulo 2D |
|---|---|---|---|
| «Cada punto forma un lazo» | La toma retrocede levemente al corte transversal limpio; el lazo azul completo se dibuja en anillo cerrado a través de la piel. | Macro lateral centrado | — |
| «la mitad afuera juntando suciedad» | Un halo ámbar resalta la mitad superior del hilo sobre la epidermis mientras aparecen partículas de polvo y `bacterias`. | Enfoque parte superior | `MITAD EXTERNA · SUCIA` |
| «la mitad de abajo queda limpia» | La luz cambia a cian sobre la mitad sumergida en la dermis, completamente lisa y libre de partículas. | Enfoque parte inferior subcutánea | `MITAD INTERNA · LIMPIA` |

### Beat 03 — El error común (~8.2 s)
| Palabra / ancla | Qué pasa en pantalla | Escala / cámara | Rótulo 2D |
|---|---|---|---|
| «cortar arriba» | Desde el lazo anterior, `tijera_iris` vuelve a cortar en el arco superior contaminado. | Macro lateral | `ERROR ✗` |
| «y jalar del nudo» | `pinza_adson` sujeta el nudo y empieza a tirar hacia arriba y hacia el costado equivocado. | Ligero acercamiento al nudo | — |
| «la mitad sucia cruza por dentro» | El tramo ámbar con bacterias entra por el orificio y recorre todo el túnel interno dejando partículas atrás. | Seguimiento del túnel subcutáneo | `CONTAMINACIÓN` |
| «de tu herida cerrada» | La línea interna de la herida se ilumina brevemente en rojo-ámbar marcando el riesgo de infección profunda. | Retroceso corto para ver el túnel | — |

### Beat 04 — Ablandar las costras primero (~8.3 s)
| Palabra / ancla | Qué pasa en pantalla | Escala / cámara | Rótulo 2D |
|---|---|---|---|
| «Antes de cortar» | Transición de cámara hacia plano 3/4 sobre la superficie de la piel; se ven `costras` secas pegadas alrededor del nudo. | Plano 3/4 superficie | — |
| «ablanda las costras con suero estéril» | `gotero_suero` libera 3 gotas translúcidas brillantes que envuelven y disuelven las costras dejando el nudo libre. | Acercamiento suave a las gotas | `SUERO ESTÉRIL` |
| «Jalar un nudo pegado a sangre seca» | Breve superposición/estado de alerta mostrando la costra rígida tirando del borde de la epidermis. | Detalle del borde de la herida | — |
| «desgarra tu piel nueva» | El borde rosado recién cerrado sufre un microdesgarro en alerta roja y vuelve inmediatamente a la piel húmeda y protegida. | Estabilización en piel limpia | `EVITA DESGARRO` |

### Beat 05 — El corte bajo el nudo (~8.4 s)
| Palabra / ancla | Qué pasa en pantalla | Escala / cámara | Rótulo 2D |
|---|---|---|---|
| «Luego levanta el nudo» | Regreso al macro en corte transversal: `pinza_adson` sujeta el nudo y lo eleva 2 mm con suavidad. | Macro corte transversal | — |
| «asomar un poco de hilo limpio» | Al elevarse, emerge del túnel un pequeño cuello azul brillante (limpio, sin bacterias) justo sobre la epidermis. | Zoom controlado al cuello limpio | `HILO LIMPIO` |
| «Justo debajo del nudo» | `tijera_iris` entra paralela y rasante a la superficie de la piel, apuntando exactamente al tramo limpio. | Plano cerrado en punta de tijera | — |
| «hace un solo corte pegado a tu piel» | Un único «clic» visual con destello verde corta solo ese lado del lazo. | Pulso suave de confirmación | `1 CORTE ✓` |

### Beat 06 — Nunca cortes dos veces (~8.5 s)
| Palabra / ancla | Qué pasa en pantalla | Escala / cámara | Rótulo 2D |
|---|---|---|---|
| «cortar ambos lados del nudo» | Bifurcación de alerta: `tijera_iris` hace 2 cortes rojos simultáneos a izquierda y derecha del nudo. | Macro lateral | `2 CORTES ✗` |
| «Un trozo queda atrapado adentro» | La pinza retira el nudo suelto arriba, pero el arco inferior azul cae y queda encerrado bajo la dermis. | Cámara desciende a la dermis | `TROZO ATRAPADO` |
| «tu cuerpo lo ataca como invasor» | `celulas_inmunes` blancas convergen desde los lados rodeando el hilo atrapado y encendiendo un halo rojo inflamatorio. | Plano subcutáneo profundo | `REACCIÓN INMUNE` |

### Beat 07 — Hacia dónde se jala (~9.2 s)
| Palabra / ancla | Qué pasa en pantalla | Escala / cámara | Rótulo 2D |
|---|---|---|---|
| «jalan hacia afuera» | Cámara sube a plano oblicuo-cenital sobre la cicatriz; una flecha roja jala alejándose de la línea y los bordes se tensan y entreabren. | Plano oblicuo-cenital | `HACIA AFUERA ✗` |
| «pero cruzan hacia la cicatriz» | La flecha roja se tacha y nace una flecha verde cruzando por encima de la cicatriz; `pinza_adson` tira en esa dirección. | Paneo corto siguiendo el tirón | `HACIA LA CICATRIZ ✓` |
| «la parte sucia queda afuera» | En corte semitransparente se ve que solo el hilo limpio recorre el túnel y la zona sucia sale sin entrar jamás. | Corte semitransparente | — |
| «y los bordes nunca se abren» | La cicatriz permanece cerrada y estable con brillo verde sutil al salir el último milímetro del hilo. | Estabilización cenital | `BORDES CERRADOS` |

### Beat 08 — Por qué el hilo es azul (~8.6 s)
| Palabra / ancla | Qué pasa en pantalla | Escala / cámara | Rótulo 2D |
|---|---|---|---|
| «hilo azul o negro que tu cuerpo no disuelve» | La cámara se aleja a plano medio de `rodilla_completa` mostrando el contraste nítido del monofilamento azul/negro sobre la piel. | Plano medio 3/4 de rodilla | `NO ABSORBIBLE` |
| «Resiste mucha tensión» | La rodilla realiza una flexión anatómica; los hilos azules se tensan con líneas de fuerza visibles sin ceder. | Seguimiento de la flexión | `ALTA TENSIÓN` |
| «se distingue claro frente a los puntos internos» | La piel se vuelve semitransparente revelando abajo `puntos_internos` pálidos absorbibles que se reabsorben lentamente. | Vista rayos X / corte profundo | `PUNTOS INTERNOS` |

### Beat 09 — Solo veinte por ciento de fuerza (~8.2 s)
| Palabra / ancla | Qué pasa en pantalla | Escala / cámara | Rótulo 2D |
|---|---|---|---|
| «A las dos semanas» | Vista 3/4 de la rodilla con la fila completa de 6 puntos cerrando la cicatriz; entra el marcador temporal. | Plano general de la herida | `2 SEMANAS` |
| «apenas tiene veinte por ciento de fuerza» | Una barra de resistencia lateral se llena y se frena en `20%` (respiro visual de 1 s con resaltado) mientras la piel muestra fragilidad. | Ligero zoom a la cicatriz + barra | `20% FUERZA` |
| «sacan un punto sí y otro no» | `pinza_adson` retira en secuencia limpia los puntos #1, #3 y #5; los puntos #2, #4 y #6 permanecen anclando la herida. | Paneo suave a lo largo de la fila | `1 SÍ · 1 NO` |

### Beat 10 — La prueba de los bordes (~8.5 s)
| Palabra / ancla | Qué pasa en pantalla | Escala / cámara | Rótulo 2D |
|---|---|---|---|
| «comprueban que tu piel aguanta firme» | Con los 3 puntos alternados aún puestos, la herida recibe una leve flexión de prueba; los bordes no se separan (destello verde). | Plano medio 3/4 | `BORDES FIRMES ✓` |
| «antes de quitar el resto» | Salen ordenadamente los puntos #2, #4 y #6 dejando la cicatriz libre de hilos. | Paneo corto de salida | — |
| «pegan tiras adhesivas» | 4 `tiras_adhesivas` blancas cruzan perpendicularmente la cicatriz sujetando ambos bordes. | Acercamiento limpio | `TIRAS ADHESIVAS` |
| «dejar caer solas sin arrancarlas» | Un extremo de una tira se curva suavemente solo (caída natural) junto a un símbolo sutil de no jalar. | Detalle sobre las tiras | `NO ARRANCAR` |

### Beat 11 — Días según la zona (~8.3 s)
| Palabra / ancla | Qué pasa en pantalla | Escala / cámara | Rótulo 2D |
|---|---|---|---|
| «En tu cara salen en cinco días» | Cambio de escala a `silueta_zonas` 3D limpia: se ilumina la zona facial con su contador. | Plano general cuerpo superior | `CARA · 5 DÍAS` |
| «y en tus brazos en diez» | El foco desciende al antebrazo con pulso luminoso y contador actualizado. | Paneo hacia brazo | `BRAZOS · 10 DÍAS` |
| «en tu rodilla esperan hasta catorce días» | Zoom decidido hacia la rodilla en `silueta_zonas`, fundiendo de regreso a nuestra `rodilla_completa`. | Zoom a articulación de rodilla | `RODILLA · 14 DÍAS` |
| «porque se dobla diario» | La rodilla se flexiona dos veces mostrando flechas de estiramiento constante sobre la piel. | Plano medio lateral en movimiento | — |

### Beat 12 — Ni antes ni después (~8.4 s)
| Palabra / ancla | Qué pasa en pantalla | Escala / cámara | Rótulo 2D |
|---|---|---|---|
| «Sacarlos antes abre la herida» | Plano cenital dividido en 2 mitades: en la izquierda (`ANTES`), la cicatriz sin puntos se separa exponiendo el tejido rosado. | Plano cenital dividido (izq.) | `ANTES: SE ABRE` |
| «dejarlos de más marca vías de tren» | En la mitad derecha (`DE MÁS`), los orificios de los puntos dejan cicatrices paralelas atravesadas como «vías de tren». | Foco en mitad derecha | `DE MÁS: VÍAS DE TREN` |
| «recuerdas esa espera tan incómoda» | Las dos mitades se funden a un plano cercano empático de la rodilla con puntos y el leve pulso de la espera. | Plano cercano suave | — |

### Beat 13 — Señales de alerta y cierre (~7.9 s)
| Palabra / ancla | Qué pasa en pantalla | Escala / cámara | Rótulo 2D |
|---|---|---|---|
| «calor creciente» | Sobre la rodilla se enciende un halo térmico rojo-naranja que pulsa alrededor de la cicatriz. | Plano medio de rodilla | `CALOR CRECIENTE` |
| «pus o bordes que se abren» | Aparecen los otros dos marcadores claros (secreción amarillenta localizada y separación leve de borde) con aviso de consulta médica. | Acercamiento controlado | `PUS · BORDES ABIERTOS` |
| «Mándaselo a quien tenga puntos» | Transición limpia a la rodilla sana y cerrada con `tiras_adhesivas` bien colocadas. | Alejamiento suave de cámara | `CUIDA TU RODILLA` |
| «para que vea cómo cuidan su rodilla» | Encuadre final armonioso del bloque anatómico completo con iluminación clínica cálida y cierre limpio. | Plano de conjunto final | — |
