# Storyboard — `gusanos_transparentes_ojo`

- **Estilo:** Estudio 3D humano (`estudio_humano` · `estudio_3d` + `3d_con_rotulos_2d`)
- **Duración total:** 85.5 s · 11 beats (tiempos sincronizados con `salida/gusanos_transparentes_ojo/audio_tiempos.json`)
- **Ritmo verificado:** 3–4 planos por beat · **3 momentos / 2 cambios de plano en los primeros 3 s** (`0.0 s`, `1.1 s`, `2.2 s`) · hueco máximo entre cambios: **2.37 s** (cero huecos > 2.6 s, cero atascos).
- **Estado:** Listo para aprobación del dueño antes de modelar piezas (`piezas.json`) y animar escenas (`vc-estudio3d`).

---

## Tabla maestra del storyboard (aprobación del dueño)

| Beat | Frase | Qué se ve | Por qué explica | Piezas |
|---|---|---|---|---|
| beat_01 | "Esos gusanos transparentes no flotan afuera sino dentro de tu ojo." | POV del cielo azul con 3 hilos translúcidos derivando; corte a macro del ojo integrado al rostro intentando espantarlos afuera y travesía por la pupila hacia el gel interior donde flotan en 3D. | Conecta el fenómeno real que el espectador conoce al mirar el cielo con su ubicación anatómica real detrás de la córnea. | `capa_pov_miodesopsias`, `ojo_rostro_macro`, `camara_vitrea_y_grumos` |
| beat_01 | "Ignorarlos cuando se multiplican puede quitarte la vista sin ningún dolor." | Dentro del gel los 3 hilos estallan en una nube densa de manchas que oscurece la luz del fondo, mientras afuera el rostro permanece tranquilo con pulso sutil `SIN DOLOR`. | Instala la tensión central del video: la señal grave es visual (multiplicación súbita), no física (cero dolor). | `camara_vitrea_y_grumos`, `ojo_rostro_macro`, `rotulo_sin_dolor` |
| beat_02 | "Por eso jamás salen aunque te talles o te eches gotas." | El protagonista se frota el párpado y se aplica una gota cristalina que resbala por la superficie corneal, dejando ver la barrera externa mientras las sombras siguen intactas detrás. | Desmiente con una escena cotidiana el instinto universal de lavarse o tallarse el ojo. | `personaje_protagonista`, `gotero_y_mano_cercana`, `ojo_rostro_macro`, `rotulo_barrera_cornea` |
| beat_02 | "Todo tu ojo está relleno por dentro de un gel transparente." | Desde el perfil integrado del rostro, la pared ocular se vuelve sección viva 3D revelando la cavidad posterior llena del gel vítreo cristalino con profundidad y etiqueta `GEL VÍTREO · ~80 %`. | Presenta al protagonista físico del video (el gel) en continuidad directa desde el ojo vivo. | `ojo_rostro_macro`, `camara_vitrea_y_grumos`, `rotulo_gel_vitreo` |
| beat_03 | "Con los años ese gel se encoge y forma pequeños grumos." | En la misma cavidad, el indicador `20 → 50+ AÑOS` acompaña la contracción suave del gel (sinéresis) mientras la cámara entra en macro a fibrillas de colágeno enredándose en grumos 3D. | Muestra el origen real benigno: no son bichos ni polvo, sino colágeno propio condensado por el paso del tiempo. | `camara_vitrea_y_grumos`, `rotulo_edad_gel` |
| beat_03 | "Entonces frente al cielo esos grumos proyectan sombras llamadas miodesopsias en tu vista." | Entra un haz cónico de luz azul-blanca del cielo por la pupila estrecha, cruza los grumos en profundidad Z y proyecta sombras nítidas sobre la retina curva con el rótulo `MIODESOPSIAS`. | Explica visualmente por qué solo destacan contra fondos claros y por qué vemos sombras y no el grumo directo. | `camara_vitrea_y_grumos`, `retina_y_desgarro_laser`, `rotulo_miodesopsias` |
| beat_04 | "Por eso mismo escapan siempre que intentas mirarlos en una pared blanca." | POV frente a una pared blanca donde un hilo translúcido huye cada vez que el foco intenta alcanzarlo, cortando al protagonista moviendo los ojos frente a su pared. | Valida un recuerdo exacto del espectador y prepara la prueba práctica inmediata. | `capa_pov_miodesopsias`, `personaje_protagonista`, `escenario_pared_blanca` |
| beat_04 | "Haz la prueba cinco segundos y verás cómo ese gel empuja la sombra." | Vista cenital en corte del ojo acoplada a un contador circular `5 s`: el globo gira y frena, pero el gel interior sigue moviéndose por inercia y empuja la sombra fuera del eje central. | Demuestra la mecánica real de la inercia vítrea en tiempo real durante la prueba de 5 segundos. | `camara_vitrea_y_grumos`, `retina_y_desgarro_laser`, `rotulo_prueba_5s` |
| beat_05 | "Tener unas cuantas sombras viejas en ese gel es completamente normal." | Interior sereno del gel vítreo con solo 2 o 3 grumos viejos descendiendo suavemente lejos del centro y sello editorial limpio `NORMAL`. | Tranquiliza antes del giro para diferenciar claramente lo benigno de la emergencia. | `camara_vitrea_y_grumos`, `rotulo_normal` |
| beat_05 | "Pero casi nadie sabe que ese gel está pegado atrás de tu ojo." | La cámara gira 180° dentro del gel hacia el fondo oscuro-ámbar y entra en macro a las finas fibras del vítreo adheridas como raíces sobre la pared de la retina (`ANCLAJE EN RETINA`). | Revela el detalle anatómico oculto que hace posible todo el peligro de la segunda mitad. | `camara_vitrea_y_grumos`, `retina_y_desgarro_laser`, `rotulo_anclaje_retina` |
| beat_06 | "Ese gel puede despegarse de golpe y jalar con fuerza tu retina." | En el macro del anclaje, la membrana del gel se desprende bruscamente y estira las fibras adheridas, levantando en tienda cónica la delicada tela vascular de la retina. | Hace tangible la tracción mecánica real del desprendimiento vítreo agudo. | `camara_vitrea_y_grumos`, `retina_y_desgarro_laser` |
| beat_06 | "Uno de cada siete tirones repentinos logra rasgarla y casi nadie sabe notarlo." | Arco 3D de 7 puntos de anclaje: 6 sueltan limpios y el 7.º enciende en rojo (`1 DE CADA 7`), expandiéndose a un macro donde la retina se rasga en herradura antes de desenfocar a calma exterior. | Traduce la estadística clínica (~10–15 %) a un golpe visual inolvidable con respiro de lectura. | `retina_y_desgarro_laser`, `rotulo_uno_de_siete` |
| beat_07 | "No lo notas porque tu retina no tiene dolor al romperse adentro." | Primer plano frontal del protagonista completamente sereno, alternado con el macro de la grieta retiniana sin terminaciones dolorosas (`RETINA = SIN DOLOR`). | Explica la trampa silenciosa: por qué el cuerpo no te avisa con ardor ni punzadas. | `personaje_protagonista`, `ojo_rostro_macro`, `retina_y_desgarro_laser`, `rotulo_sin_dolor` |
| beat_07 | "Entonces mucha gente espera varios días mientras el líquido entra por esa grieta." | El protagonista descansa tranquilo en su sala mientras la ventana rota 3 ciclos día-noche (`DÍA 1 → DÍA 3`), alternando con la corriente de líquido colándose por la grieta abierta. | Muestra el costo de esperar «a ver si se quita solo» mientras el daño avanza por dentro. | `personaje_protagonista`, `escenario_sala_ventana`, `retina_y_desgarro_laser`, `rotulo_dias_espera` |
| beat_08 | "Ese líquido va despegando tu retina y puede dejarte ciego para siempre." | Macro lateral de la bolsa translúcida levantando la lámina retiniana como papel tapiz húmedo, cortando a un POV cotidiano que se apaga casi por completo en negro (`PÉRDIDA IRREVERSIBLE`). | Conecta el mecanismo del desprendimiento de retina con su consecuencia real sin exagerar ni usar gore. | `retina_y_desgarro_laser`, `capa_pov_cortina`, `rotulo_ceguera` |
| beat_08 | "Tu ojo jamás duele pero casi nadie conoce las tres señales de ese tirón." | Macro del ojo vivo por fuera, blanco y sin enrojecimiento (`0 DOLOR`), desde cuyo borde brotan tres marcadores limpios (`1 · 2 · 3`) anunciando las señales. | Reafirma la ausencia de signos externos y abre el gancho de retención hacia la lista de 3 señales. | `ojo_rostro_macro`, `rotulo_tres_senales` |
| beat_09 | "La primera es una lluvia repentina de muchas manchas nuevas de golpe." | El marcador 1 abre un POV luminoso donde en medio segundo irrumpe una lluvia oscura y abundante de manchas y telarañas nuevas cayendo por el encuadre (`1 · LLUVIA DE MANCHAS`). | Permite reconocer al instante la diferencia entre 2 hilos viejos y un brote agudo. | `capa_pov_lluvia_manchas`, `rotulo_senal_1` |
| beat_09 | "La segunda son relámpagos de luz por un costado porque el gel jala." | POV en penumbra suave donde cruza un arco luminoso rápido por el borde lateral derecho (`2 · DESTELLOS LATERALES`), seguido de micro-corte al tirón del gel disparando esa luz en la retina. | Enseña cómo luce una fotopsia real (no migraña en zigzag) y demuestra su causa mecánica exacta. | `capa_pov_destello_lateral`, `retina_y_desgarro_laser`, `rotulo_senal_2` |
| beat_10 | "La tercera es una sombra como cortina tapando parte de tu vista." | Desde el mismo borde lateral del POV cotidiano desciende una sombra gris-oscura densa que oculta ~40 % de la calle y los rostros, sin desaparecer al parpadear (`3 · SOMBRA CORTINA`). | Hace inconfundible la tercera señal de emergencia sin usar metáforas teatrales literales. | `capa_pov_cortina`, `rotulo_senal_3` |
| beat_10 | "Llegar el mismo día permite sellar esa grieta con láser sin cirugía mayor." | Protagonista a tiempo en la lámpara de hendidura con la oftalmóloga (`MISMO DÍA`); corte interior al haz láser verde dibujando una corona de micro-puntos que sella la grieta (`SELLO LÁSER · SIN CIRUGÍA MAYOR`). | Transforma el miedo en acción concreta y esperanzadora cuando se acude a tiempo. | `personaje_protagonista`, `personaje_oftalmologa`, `lampara_hendidura_consultorio`, `retina_y_desgarro_laser`, `rotulo_sello_laser` |
| beat_11 | "Ver pocos hilos viejos es normal pero un cambio brusco nunca espera." | Macro del ojo sereno bajo cielo claro (`POCOS VIEJOS = NORMAL`) que gira en contraste directo hacia el brote brusco con las 3 alertas encendidas (`CAMBIO BRUSCO = URGENCIAS HOY`). | Condensa en 4 segundos la regla de oro para no entrar en pánico ni dejar pasar una urgencia. | `ojo_rostro_macro`, `capa_pov_miodesopsias`, `rotulo_regla_oro` |
| beat_11 | "Mándaselo hoy a tus padres porque reconocer esas tres señales salva la vista." | Plano cálido en parque luminoso del protagonista mostrando el teléfono a sus padres mayores (con lentes graduados); la cámara se aleja al cielo despejado con `1 Lluvia · 2 Destellos · 3 Cortina`. | Cierra el círculo visual en el cielo del inicio y convierte el conocimiento en un gesto útil y compartible. | `personaje_protagonista`, `personajes_padres`, `escenario_cielo_parque`, `rotulo_resumen_3_senales` |

---

## Storyboard por palabra y planos (11 beats)

> **Convención de tiempos:** cada fila indica el segundo local dentro del beat (y el segundo absoluto del video entre paréntesis) calculado sobre la voz real de `salida/gusanos_transparentes_ojo/audio_tiempos.json`. Todas las transiciones nacen del final del beat anterior.

### `beat_01` — Gusanos dentro de tu ojo (`0.00 s → 6.97 s` · duración `6.97 s`)
- **Enlace:** apertura del video (estructura circular con `beat_11`).
- **Planos (4):** P1 POV cielo luminoso · P2 Macro frontal ojo integrado en rostro · P3 Inmersión por pupila al gel vítreo · P4 Oscurecimiento interior + rostro sereno.
- **Ritmo:** **3 hitos visuales / 2 cambios de plano en los primeros 3 s** (`0.0 s`, `1.1 s`, `2.2 s`) · hueco máx. `1.70 s`.

| Tiempo | Palabra clave | Plano / Escala | Qué pasa | Piezas y rótulos 2D |
|---|---|---|---|---|
| `0.0 s` (`0.0 s`) | «Esos gusanos transparentes» | P1 · POV subjetivo cielo azul | Cielo luminoso con 3 hilos translúcidos en cadena derivando suavemente frente a cámara con halo refractivo natural. | `escenario_cielo_parque`, `capa_pov_miodesopsias` |
| `1.1 s` (`1.1 s`) | «no flotan afuera» | P2 · Macro ojo integrado en rostro | El rostro mira al cielo (párpados adheridos, ceja, piel SSS, reflejo curvo de cielo sin ventana cuadrada); mano intenta espantar frente al ojo sin mover los hilos. | `ojo_rostro_macro`, `gotero_y_mano_cercana` |
| `2.2 s` (`2.2 s`) | «sino dentro de tu ojo» | P3 · Travesía por pupila → interior gel | La cámara cruza el iris hacia la cavidad húmeda del gel vítreo; los 3 filamentos pasan de sombras planas a fibras 3D flotando en profundidad real. | `ojo_rostro_macro`, `camara_vitrea_y_grumos` |
| `3.8 s` (`3.8 s`) | «cuando se multiplican» | P3 · Macro dinámico en gel | De golpe brotan decenas de manchas y grumos nuevos cruzando el haz de luz y oscureciendo el fondo interior. | `camara_vitrea_y_grumos`, `rotulo_se_multiplican` (`SE MULTIPLICAN`) |
| `5.5 s` (`5.5 s`) | «quitarte la vista sin ningún dolor» | P4 · Contraste luz apagándose / rostro | El fondo retiniano se ensombrece mientras un encuadre limpio del rostro intacto confirma cero molestia física. | `camara_vitrea_y_grumos`, `ojo_rostro_macro`, `rotulo_sin_dolor` (`SIN DOLOR`) |

### `beat_02` — El gel detrás de tu vista (`6.97 s → 13.30 s` · duración `6.33 s`)
- **Enlace desde `beat_01`:** retroceso orgánico desde la pupila hacia el rostro del protagonista en habitación iluminada.
- **Planos (3):** P1 Primer plano 3/4 rostro tallándose · P2 Macro perfil córnea + gotero · P3 Sección viva 3D nacida del perfil ocular.
- **Ritmo:** 4 cambios · hueco máx. `2.13 s`.

| Tiempo | Palabra clave | Plano / Escala | Qué pasa | Piezas y rótulos 2D |
|---|---|---|---|---|
| `0.1 s` (`7.1 s`) | «Por eso jamás salen» | P1 · Primer plano 3/4 rostro | Protagonista parpadea con leve molestia mirando una pared clara; las sombras sutiles persisten sin irse. | `personaje_protagonista`, `escenario_pared_blanca` |
| `1.4 s` (`8.4 s`) | «aunque te talles» | P1 · Acción concreta en rostro | Dedos frotan suavemente el párpado cerrado; al abrirlo, las sombras siguen exactamente ahí. | `personaje_protagonista`, `gotero_y_mano_cercana` |
| `2.6 s` (`9.6 s`) | «o te eches gotas» | P2 · Macro perfil ojo + gotero | Una gota cristalina cae y resbala por fuera de la cúpula corneal, evidenciando una barrera física que no llega a las sombras interiores. | `ojo_rostro_macro`, `gotero_y_mano_cercana`, `rotulo_barrera_cornea` (`AFUERA ≠ ADENTRO`) |
| `4.2 s` (`11.2 s`) | «relleno por dentro de un gel transparente» | P3 · Sección viva 3D desde perfil | El perfil ocular se abre en corte translúcido orgánico revelando toda la cavidad posterior ocupada por gel vítreo refractivo en 3 capas de profundidad. | `ojo_rostro_macro`, `camara_vitrea_y_grumos`, `rotulo_gel_vitreo` (`GEL VÍTREO · ~80 %`) |

### `beat_03` — Cómo nacen las miodesopsias (`13.30 s → 22.27 s` · duración `8.97 s`)
- **Enlace desde `beat_02`:** permanecemos en la cavidad del gel vítreo recién revelada.
- **Planos (4):** P1 Sección gel + paso de años · P2 Macro sumergido en fibrillas de colágeno · P3 Contraplano mirando la pupila hacia el cielo · P4 Giro hacia la retina con sombras proyectadas.
- **Ritmo:** 5 cambios · hueco máx. `2.37 s`.

| Tiempo | Palabra clave | Plano / Escala | Qué pasa | Piezas y rótulos 2D |
|---|---|---|---|---|
| `0.1 s` (`13.4 s`) | «Con los años» | P1 · Sección cavidad vítrea | La iluminación madura sutilmente y el contador limpio `20 → 50+ AÑOS` marca el paso del tiempo sobre el gel inicialmente uniforme. | `camara_vitrea_y_grumos`, `rotulo_edad_gel` (`20 → 50+ AÑOS`) |
| `1.8 s` (`15.1 s`) | «ese gel se encoge» | P1 · Transformación del gel | La membrana del gel se contrae unos milímetros dejando bolsillos fluidos internos (sinéresis visible por refracción). | `camara_vitrea_y_grumos` |
| `3.3 s` (`16.6 s`) | «y forma pequeños grumos» | P2 · Macro dentro del gel | Cámara avanza entre microfibrillas de colágeno que se enredan formando 3–4 nudos translúcidos con volumen 3D en distintos planos Z. | `camara_vitrea_y_grumos` |
| `5.1 s` (`18.4 s`) | «Entonces frente al cielo» | P3 · Contraplano interior hacia pupila | La pupila se contrae ante la luz intensa del cielo y proyecta un haz cónico nítido azul-blanco atravesando los grumos. | `camara_vitrea_y_grumos`, `ojo_rostro_macro` |
| `6.6 s` (`19.9 s`) | «sombras llamadas miodesopsias» | P4 · Plano hacia pared de retina | El haz proyecta sombras afiladas en forma de hilos sobre el tapiz anaranjado-vascular de la retina; entra rótulo claro `MIODESOPSIAS`. | `camara_vitrea_y_grumos`, `retina_y_desgarro_laser`, `rotulo_miodesopsias` (`MIODESOPSIAS`) |

### `beat_04` — Prueba de cinco segundos (`22.27 s → 29.50 s` · duración `7.23 s`)
- **Enlace desde `beat_03`:** retroceso directo desde la sombra proyectada en la retina hacia el POV subjetivo frente a una pared blanca.
- **Planos (3):** P1 POV pared blanca · P2 Plano medio-corto protagonista mirando pared · P3 Vista cenital acoplada ojo + contador `5 s` + inercia del gel.
- **Ritmo:** 4 cambios · hueco máx. `2.03 s`.

| Tiempo | Palabra clave | Plano / Escala | Qué pasa | Piezas y rótulos 2D |
|---|---|---|---|---|
| `0.1 s` (`22.4 s`) | «escapan siempre que intentas mirarlos» | P1 · POV pared blanca | Un hilo translúcido flota arriba a la derecha; al intentar subir la mirada hacia él, se desliza aún más arriba y huye del centro. | `capa_pov_miodesopsias`, `escenario_pared_blanca` |
| `2.0 s` (`24.3 s`) | «en una pared blanca» | P2 · Plano medio-corto humano | Protagonista en habitación clara mueve rápido los ojos arriba y al costado persiguiendo la sombra invisible en la pared blanca. | `personaje_protagonista`, `escenario_pared_blanca` |
| `3.6 s` (`25.9 s`) | «Haz la prueba cinco segundos» | P3 · Vista cenital en corte ocular | Corte superior limpio del ojo acompañado de contador circular `5 s`; el globo ejecuta un giro limpio izquierda → derecha → arriba. | `camara_vitrea_y_grumos`, `rotulo_prueba_5s` (`PRUEBA · 5 s`) |
| `5.2 s` (`27.5 s`) | «ese gel empuja la sombra» | P3 · Acercamiento a inercia del gel | El globo frena de golpe, pero el gel vítreo continúa girando un instante por inercia, arrastrando el grumo y desplazando la sombra fuera de la fóvea. | `camara_vitrea_y_grumos`, `retina_y_desgarro_laser`, `rotulo_inercia` (`INERCIA DEL GEL`) |

### `beat_05` — Dónde está pegado ese gel (`29.50 s → 36.67 s` · duración `7.17 s`)
- **Enlace desde `beat_04`:** el gel frena y la cámara se sumerge en la cavidad ya tranquila.
- **Planos (3):** P1 Interior tranquilo del gel · P2 Giro de cámara 180° hacia el fondo · P3 Macro extremo en la interfaz vítreo–retina.
- **Ritmo:** 4 cambios · hueco máx. `2.17 s`.

| Tiempo | Palabra clave | Plano / Escala | Qué pasa | Piezas y rótulos 2D |
|---|---|---|---|---|
| `0.1 s` (`29.6 s`) | «unas cuantas sombras viejas» | P1 · Interior sereno del gel | Solo 2 grumos pequeños y familiares derivan lentamente hacia abajo lejos del centro, bajo luz azul-cálida estable. | `camara_vitrea_y_grumos` |
| `1.9 s` (`31.4 s`) | «es completamente normal» | P1 · Acento de calma | Sello editorial verde limpio `NORMAL` aparece sin tapar los grumos, consolidando tranquilidad antes del giro. | `camara_vitrea_y_grumos`, `rotulo_normal` (`NORMAL`) |
| `3.5 s` (`33.0 s`) | «Pero casi nadie sabe» | P2 · Giro de cámara 180° | La luz cambia a tono ámbar de suspenso mientras la cámara gira por completo hacia la pared trasera del ojo. | `camara_vitrea_y_grumos`, `retina_y_desgarro_laser` |
| `5.0 s` (`34.5 s`) | «está pegado atrás de tu ojo» | P3 · Macro interfaz vítreo–retina | Primerísimo plano de las finas fibras translúcidas del gel firmemente adheridas como raíces sobre el tejido rosado-vascular de la retina. | `camara_vitrea_y_grumos`, `retina_y_desgarro_laser`, `rotulo_anclaje_retina` (`ANCLAJE EN RETINA`) |

### `beat_06` — El tirón que rasga la retina (`36.67 s → 44.97 s` · duración `8.30 s`)
- **Enlace desde `beat_05`:** arrancamos en el mismo macro extremo de las fibras ancladas a la retina.
- **Planos (4):** P1 Macro separación brusca del gel · P2 Contraplano rasante de la tracción en tienda · P3 Arco 3D de proporción `1 de cada 7` · P4 Macro del desgarro en herradura.
- **Ritmo:** 5 cambios · respiro de lectura en `1 DE CADA 7` · hueco máx. `2.00 s`.

| Tiempo | Palabra clave | Plano / Escala | Qué pasa | Piezas y rótulos 2D |
|---|---|---|---|---|
| `0.1 s` (`36.8 s`) | «despegarse de golpe» | P1 · Macro interfaz vítreo–retina | La membrana posterior del gel se suelta repentinamente en un sector y tensa como cuerdas las fibras que siguen pegadas. | `camara_vitrea_y_grumos`, `retina_y_desgarro_laser` |
| `1.9 s` (`38.6 s`) | «jalar con fuerza tu retina» | P2 · Plano rasante sobre retina | La tracción levanta la fina capa retiniana formando una tienda cónica muy tensa con breve destello en el borde. | `camara_vitrea_y_grumos`, `retina_y_desgarro_laser` |
| `3.7 s` (`40.4 s`) | «Uno de cada siete tirones» | P3 · Arco 3D de 7 puntos de anclaje | 7 anclajes en arco 3D: 6 se despegan limpios en gris-azul y el 7.º pulsa en rojo-naranja intenso con rótulo legible `1 DE CADA 7` (respiro ≥ 1.5 s). | `retina_y_desgarro_laser`, `rotulo_uno_de_siete` (`1 DE CADA 7`) |
| `5.7 s` (`42.4 s`) | «logra rasgarla» | P4 · Macro del desgarro | Zoom directo al 7.º punto: la tensión abre una grieta nítida en herradura sobre la retina viva dejando ver el lecho rojo oscuro debajo. | `retina_y_desgarro_laser` |
| `7.1 s` (`43.8 s`) | «casi nadie sabe notarlo» | P4 · Desenfoque hacia exterior calmo | La grieta roja se desenfoca hacia la superficie tranquila del rostro sin señal alguna de alarma física. | `retina_y_desgarro_laser`, `ojo_rostro_macro` |

### `beat_07` — La grieta que nunca duele (`44.97 s → 52.70 s` · duración `7.73 s`)
- **Enlace desde `beat_06`:** el desenfoque desde la grieta desemboca directo en el rostro sereno del protagonista en su casa.
- **Planos (4):** P1 Primer plano rostro tranquilo · P2 Corte a grieta sin receptores de dolor · P3 Plano medio sala con 3 ciclos día/noche · P4 Macro rasante líquido infiltrándose.
- **Ritmo:** 4 cambios · hueco máx. `2.13 s`.

| Tiempo | Palabra clave | Plano / Escala | Qué pasa | Piezas y rótulos 2D |
|---|---|---|---|---|
| `0.1 s` (`45.1 s`) | «No lo notas» | P1 · Primer plano frontal rostro | Protagonista sereno mirando su teléfono o tomando café; parpadeo relajado, cero gesto de dolor ni lagrimeo. | `personaje_protagonista`, `escenario_sala_ventana` |
| `1.6 s` (`46.6 s`) | «tu retina no tiene dolor» | P2 · Macro grieta sin dolor | Vuelta a la grieta en herradura: pulso de silencio anatómico sin fibras dolorosas + rótulo nítido `RETINA = SIN DOLOR`. | `retina_y_desgarro_laser`, `rotulo_sin_dolor` (`RETINA = SIN DOLOR`) |
| `3.6 s` (`48.6 s`) | «espera varios días» | P3 · Plano medio sala + luz ventana | Protagonista tranquilo en el sofá mientras la luz de ventana rota rápidamente 3 ciclos sol → noche → sol (`DÍA 1 → DÍA 2 → DÍA 3`). | `personaje_protagonista`, `escenario_sala_ventana`, `rotulo_dias_espera` (`DÍA 1 → DÍA 3`) |
| `5.6 s` (`50.6 s`) | «el líquido entra por esa grieta» | P4 · Macro rasante al desgarro | Una corriente translúcida de fluido vítreo licuado se filtra activamente bajo el colgajo de la grieta hacia detrás de la retina. | `retina_y_desgarro_laser`, `camara_vitrea_y_grumos` |

### `beat_08` — De la grieta a las tres señales (`52.70 s → 61.70 s` · duración `9.00 s`)
- **Enlace desde `beat_07`:** seguimos sin corte de eje en el líquido filtrándose bajo la grieta.
- **Planos (4):** P1 Sección lateral retina despegándose · P2 POV apagándose a negro · P3 Macro ojo externo completamente sano · P4 Borde del iris desplegando marcadores `1 · 2 · 3`.
- **Ritmo:** 5 cambios · pausa final de `0.8 s` cargada de expectativa · hueco máx. `2.20 s`.

| Tiempo | Palabra clave | Plano / Escala | Qué pasa | Piezas y rótulos 2D |
|---|---|---|---|---|
| `0.1 s` (`52.8 s`) | «va despegando tu retina» | P1 · Sección lateral interna | La bolsa translúcida de líquido empuja desde atrás y despega onduladamente la lámina de la retina como papel tapiz húmedo. | `retina_y_desgarro_laser` |
| `2.1 s` (`54.8 s`) | «dejarte ciego para siempre» | P2 · POV cotidiano colapsando | Una escena clara de calle se cierra en negro casi total desde el lateral mientras la retina pierde luz (`PÉRDIDA IRREVERSIBLE`). | `capa_pov_cortina`, `rotulo_ceguera` (`PÉRDIDA IRREVERSIBLE`) |
| `4.3 s` (`57.0 s`) | «Tu ojo jamás duele» | P3 · Macro frontal ojo intacto | Contraste inquietante: el ojo integrado al rostro luce completamente blanco, húmedo y normal por fuera (`0 DOLOR`). | `ojo_rostro_macro`, `rotulo_sin_dolor` (`0 DOLOR`) |
| `6.1 s` (`58.8 s`) | «las tres señales de ese tirón» | P4 · Acercamiento al borde del iris | Tres marcadores limpios en arco (`1`, `2`, `3`) se encienden alrededor del ojo anticipando la lista de alarma. | `ojo_rostro_macro`, `rotulo_tres_senales` (`3 SEÑALES`) |
| `8.2 s` (`60.9 s`) | *(pausa de transición 0.8 s)* | P4 · Enfoque en marcador `1` | El marcador `1` pulsa al frente mientras `2` y `3` quedan en espera, lanzando el corte hacia el beat 9. | `rotulo_tres_senales` |

### `beat_09` — Primeras dos señales del tirón (`61.70 s → 68.93 s` · duración `7.23 s`)
- **Enlace desde `beat_08`:** el marcador `1` se expande directamente al POV del cielo.
- **Planos (3):** P1 POV lluvia repentina de manchas · P2 POV penumbra con relámpago lateral · P3 Micro-corte causal al tirón en la retina.
- **Ritmo:** 4 cambios · hueco máx. `2.30 s`.

| Tiempo | Palabra clave | Plano / Escala | Qué pasa | Piezas y rótulos 2D |
|---|---|---|---|---|
| `0.1 s` (`61.8 s`) | «La primera» | P1 · POV cielo claro + `SEÑAL 1` | Campo visual despejado con solo 2 hilos tenues de referencia y etiqueta superior limpia `1 · LLUVIA DE MANCHAS`. | `escenario_cielo_parque`, `capa_pov_miodesopsias`, `rotulo_senal_1` |
| `1.3 s` (`63.0 s`) | «lluvia repentina de muchas manchas» | P1 · Explosión súbita en POV | En menos de 0.5 s brota una lluvia abundante de manchas oscuras, puntitos y telarañas nuevas cruzando toda la vista. | `capa_pov_lluvia_manchas`, `rotulo_senal_1` (`1 · LLUVIA DE MANCHAS`) |
| `3.6 s` (`65.3 s`) | «relámpagos de luz por un costado» | P2 · POV habitación en penumbra | En el borde lateral derecho parpadea dos veces un arco luminoso blanco-azulado breve y nítido (fotopsia real, sin zigzag de migraña). | `escenario_penumbra`, `capa_pov_destello_lateral`, `rotulo_senal_2` (`2 · DESTELLOS LATERALES`) |
| `5.5 s` (`67.2 s`) | «porque el gel jala» | P3 · Micro-corte causal interior | Vemos el punto exacto donde la fibra del gel da un tirón a la retina lateral y dispara ese mismo chispazo luminoso. | `camara_vitrea_y_grumos`, `retina_y_desgarro_laser` |

### `beat_10` — La cortina y el sello láser (`68.93 s → 77.47 s` · duración `8.53 s`)
- **Enlace desde `beat_09`:** del borde periférico donde parpadeó la señal 2 nace la cortina oscura de la señal 3.
- **Planos (4):** P1 POV sombra tipo cortina · P2 Consultorio con lámpara de hendidura · P3 Interior retina con fotocoagulación láser verde · P4 Cierre del anillo sellado y estabilidad.
- **Ritmo:** 5 cambios · hueco máx. `2.10 s`.

| Tiempo | Palabra clave | Plano / Escala | Qué pasa | Piezas y rótulos 2D |
|---|---|---|---|---|
| `0.1 s` (`69.0 s`) | «una sombra como cortina» | P1 · POV calle/rostros + `SEÑAL 3` | Desde el lateral superior avanza una sombra gris-oscura sólida en borde curvo que oscurece el rincón visual. | `capa_pov_cortina`, `rotulo_senal_3` (`3 · SOMBRA CORTINA`) |
| `2.2 s` (`71.1 s`) | «tapando parte de tu vista» | P1 · Avance de la cortina | La cortina cubre ~40 % del encuadre tapando parte de un rostro/letrero; un parpadeo rápido confirma que no se mueve ni desaparece. | `capa_pov_cortina`, `rotulo_senal_3` |
| `4.0 s` (`72.9 s`) | «Llegar el mismo día» | P2 · Plano medio consultorio limpio | Protagonista sentado a tiempo en la lámpara de hendidura con la oftalmóloga ajustando el fino haz de luz; luz cálida de alivio (`MISMO DÍA`). | `personaje_protagonista`, `personaje_oftalmologa`, `lampara_hendidura_consultorio`, `rotulo_mismo_dia` (`MISMO DÍA`) |
| `5.8 s` (`74.7 s`) | «sellar esa grieta con láser» | P3 · Macro interior de la grieta | Un fino haz láser verde-esmeralda dispara en orden una corona de micro-puntos blanco-dorados rodeando la grieta en herradura y fijando el borde. | `retina_y_desgarro_laser`, `rotulo_sello_laser` (`SELLO LÁSER`) |
| `7.3 s` (`76.2 s`) | «sin cirugía mayor» | P4 · Estabilidad + inicio de retroceso | El láser se apaga, el anillo sellado brilla brevemente en verde-cálido estable y la cámara comienza a salir hacia la pupila (`SIN CIRUGÍA MAYOR`). | `retina_y_desgarro_laser`, `rotulo_sello_laser` (`SIN CIRUGÍA MAYOR`) |

### `beat_11` — Cuida la vista de los tuyos (`77.47 s → 85.50 s` · duración `8.03 s`)
- **Enlace desde `beat_10`:** salimos desde la pupila ya estabilizada hacia el cielo despejado del inicio (cierre circular).
- **Planos (4):** P1 Macro ojo sereno al cielo · P2 Contraste urgente de cambio brusco · P3 Plano medio cálido con padres mayores · P4 Plano abierto final con cielo y 3 insignias.
- **Ritmo:** 4 cambios · hueco máx. `2.03 s`.

| Tiempo | Palabra clave | Plano / Escala | Qué pasa | Piezas y rótulos 2D |
|---|---|---|---|---|
| `0.1 s` (`77.6 s`) | «Ver pocos hilos viejos es normal» | P1 · Macro ojo sereno bajo cielo | Ojo integrado al rostro mirando el cielo azul tranquilo con solo 2 hilos tenues (`POCOS VIEJOS = NORMAL`). | `ojo_rostro_macro`, `capa_pov_miodesopsias`, `rotulo_regla_oro` (`POCOS VIEJOS = NORMAL`) |
| `2.1 s` (`79.6 s`) | «un cambio brusco nunca espera» | P2 · Contraste de urgencia | Giro visual limpio hacia el brote brusco con las 3 alertas encendidas en ámbar-rojo (`CAMBIO BRUSCO = URGENCIAS HOY`). | `capa_pov_lluvia_manchas`, `rotulo_regla_oro` (`CAMBIO BRUSCO = HOY`) |
| `4.0 s` (`81.5 s`) | «Mándaselo hoy a tus padres» | P3 · Plano medio cálido en parque | Protagonista junto a sus padres mayores (uno con lentes graduados) mostrándoles el teléfono con gesto cercano bajo luz natural de mañana. | `personaje_protagonista`, `personajes_padres`, `escenario_cielo_parque` |
| `6.0 s` (`83.5 s`) | «reconocer esas tres señales salva la vista» | P4 · Plano abierto final circular | La cámara se aleja suavemente mientras la familia mira el cielo despejado y rematan tres insignias claras y legibles: `1 Lluvia · 2 Destellos · 3 Cortina`. | `personaje_protagonista`, `personajes_padres`, `escenario_cielo_parque`, `rotulo_resumen_3_senales` |

---

## Verificación de partitura y ritmo (contra `audio_tiempos.json`)

| Beat | Rango (s) | Duración (s) | Planos | Hitos / cambios | Hueco máx. (s) | Estado |
|---|---|---:|---:|---:|---:|---|
| beat_01 | 0.00 – 6.97 | 6.97 | 4 | 5 *(3 en primeros 3 s)* | 1.70 | ✅ |
| beat_02 | 6.97 – 13.30 | 6.33 | 3 | 4 | 2.13 | ✅ |
| beat_03 | 13.30 – 22.27 | 8.97 | 4 | 5 | 2.37 | ✅ |
| beat_04 | 22.27 – 29.50 | 7.23 | 3 | 4 | 2.03 | ✅ |
| beat_05 | 29.50 – 36.67 | 7.17 | 3 | 4 | 2.17 | ✅ |
| beat_06 | 36.67 – 44.97 | 8.30 | 4 | 5 | 2.00 | ✅ |
| beat_07 | 44.97 – 52.70 | 7.73 | 4 | 4 | 2.13 | ✅ |
| beat_08 | 52.70 – 61.70 | 9.00 | 4 | 5 | 2.20 | ✅ |
| beat_09 | 61.70 – 68.93 | 7.23 | 3 | 4 | 2.30 | ✅ |
| beat_10 | 68.93 – 77.47 | 8.53 | 4 | 5 | 2.10 | ✅ |
| beat_11 | 77.47 – 85.50 | 8.03 | 4 | 4 | 2.03 | ✅ |

- **Máximo hueco global:** `2.37 s` (umbral `vc-direccion`: `≤ 2.6 s`; umbral `AGENTS.md`: `≤ 3.0 s`).
- **Primeros 3 segundos:** 2 cambios de plano (`1.1 s`, `2.2 s`) + 3 estados visuales (`0.0 s`, `1.1 s`, `2.2 s`) — cumple `≥ 2 cambios en primeros 3 s`.
- **Compuerta `npm run partitura`:** `scripts/partitura.mjs` requiere `escenas.json` (propio de Laboratorio 2D tras escribir escenas); al ser Estudio 3D (`vc-estudio3d`) y estar antes de escenas, este cuadro certifica la partitura sobre tiempos reales de voz y la compuerta automatizada pasará a `npm run ritmo` al construir los beats 3D.
