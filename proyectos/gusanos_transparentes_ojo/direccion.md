# Dirección creativa — `gusanos_transparentes_ojo`

- **Proyecto:** Por qué ves gusanos transparentes al mirar el cielo
- **Estilo aprobado:** Estudio 3D + POV (`estudio_3d` + `3d_con_rotulos_2d`) · **Modo:** pesado
- **Directriz obligatoria del dueño:** Los gusanos deben verse **flotando dentro del ojo desde una toma externa**, para garantizar que el espectador conecte de inmediato su propio ojo con lo que ocurre adentro.

---

## Metáfora maestra

> **Tu ojo es una esfera de gelatina transparente frente a una pantalla trasera (la retina): cuando ese gel se encoge, sus grumos proyectan sombras como gusanos; si se suelta de golpe, jala la pantalla, abre una grieta por donde entra líquido que la despega como una cortina gris, y solo un haz láser a tiempo sella el borde.**

Todo el video habita este único mundo físico limpio (sin venas, sin sangre, sin gore). Los elementos que nacen en el Beat 01 (el gusano flotando dentro del gel transparente del ojo visto desde afuera) son los mismos que se transforman hasta el Beat 12 (encogimiento → sombra → tirón → grieta → líquido → cortina → sello láser).

---

## Enfoque propio

### Diferencia frente a `policoria_dos_pupilas`
- En `policoria_dos_pupilas`, el eje visual está en la **superficie frontal del ojo** (el iris y las dos pupilas vistas de frente) y cómo la luz entra dividida hacia un POV de visión doble.
- En `gusanos_transparentes_ojo`, la cámara **atraviesa la frontera entre el exterior y el volumen interno sin perder nunca la referencia externa del ojo**: la pieza protagonista es una **toma externa translúcida en 3/4 lateral-frontal del globo ocular** donde córnea, iris miel y pupila siguen completamente visibles por fuera, mientras una ventana de corte limpia en la cápsula lateral revela la esfera de gelatina transparente adentro, los gusanos de colágeno flotando en 3D y las sombras proyectadas sobre la pantalla curva trasera (retina).
- Además, este video alterna **tres lenguajes visuales en diálogo constante**:
  1. **POV inmersivo** (el espectador experimenta en primera persona el cielo azul con el gusano que huye, la prueba de 5 segundos frente a una pared blanca, los puntitos blancos rápidos en el cielo azul y las 3 señales de alarma).
  2. **Personaje Estudio 3D luminoso** (Mateo en gestos cotidianos muy reconocibles: mirar el cielo, tallarse el ojo, echarse gotas, sentirse tranquilo sin dolor mientras ocurre la grieta, y compartir el video en el celular con sus padres). *Regla de encuadre:* bajar ligeramente el rostro en cuadro respecto a `policoria_dos_pupilas` para que el rótulo 2D superior nunca pise el cabello.
  3. **Toma externa translúcida del ojo** (puente anatómico limpio que conecta en menos de 0.5 s el rostro del personaje con los gusanos flotando *dentro* de su propio ojo).

### Arco emocional y planos clave
- **Gancho (Beat 01) — Reconocimiento inmediato + alerta súbita:** Abre en POV mirando un cielo azul brillante donde un gusano translúcido flota y huye al intentar seguirlo; corta en 1.4 s al primer plano de Mateo mirando hacia arriba y entra directo a la toma externa translúcida de su ojo mostrando ese mismo gusano flotando adentro. Cuando dice «si se multiplica de golpe puede dejarte ciego sin dolor», decenas de grumos brotan dentro del gel y una sombra gris invade la retina trasera.
- **Giro (Beats 06–09) — Calma falsa → tensión mecánica silenciosa:** Tras la tranquilidad de saber que unos pocos hilos son normales (plano medio sereno), la cámara gira al costado externo del globo ocular para revelar dónde está pegada la gelatina atrás. El tirón mecánico jala la retina en primer plano (1 de cada 7 se rasga), y el golpe emocional llega al contrastar la **cara tranquila y sin dolor** de Mateo en su casa con el corte externo del ojo donde el líquido celeste entra silenciosamente por la grieta mientras pasan los días.
- **Clímax práctico (Beats 10–11) — Tres señales imposibles de olvidar + alivio del láser:** Alternancia ágil entre el POV de cada señal (lluvia de manchas, relámpagos laterales en arco, cortina gris bajando) y la toma externa del ojo explicando su causa física; luego, plano luminoso de consultorio donde un haz láser verde-esmeralda traza puntitos de luz sellando el borde de la grieta.
- **Cierre (Beat 12) — Calidez familiar y acción:** Contraste final entre un par de hilos suaves inofensivos y el cambio brusco, cerrando en un plano cálido de Mateo junto a sus padres mayores (con lentes) en la sala, mostrándoles en el celular la tarjeta con las 3 señales.

### Personajes y lugares (reutilizables / Estudio 3D)
- **Personajes:**
  - **Mateo (`personaje_mateo`):** joven adulto (26–30 años), estilo Estudio 3D luminoso, playera/camisa azul claro casual, expresión muy legible (curiosidad, frustración al tallarse el ojo, calma inocente en Beat 08, cariño en Beat 12).
  - **Padres (`personajes_padres`):** madre y padre (~60 años) con lentes, estética cálida Estudio 3D, presentes en el cierre del Beat 12.
- **Lugares:**
  - **Exterior soleado con cielo azul limpio (`escenario_cielo_exterior`):** Beats 01 y 05 (luz natural brillante, cielo azul saturado y nubes suaves al fondo).
  - **Habitación luminosa con pared blanca mate (`escenario_pared_blanca`):** Beats 02, 04, 06 y 08 (ventana lateral suave, pared blanca perfecta para la prueba de 5 s).
  - **Estudio anatómico limpio de alto contraste (`escenario_estudio_ojo`):** Fondo azul-pizarra suave con degradado radial luminoso que hace brillar la gelatina transparente, el iris miel y los haces de luz sin aspecto clínico oscuro ni sangriento (Beats 01–03, 06–11).
  - **Consultorio luminoso estilizado (`escenario_consultorio_laser`):** Beat 11 (ambiente limpio y tranquilizador para el sello láser).
  - **Sala familiar cálida (`escenario_sala_familiar`):** Beat 12 (luz cálida de tarde, sofá acogedor, cercanía emocional).

### Piezas nuevas a construir (`piezas.json`)
Todas las piezas siguen el acabado limpio de Estudio 3D (sin venas, sin sangre, materiales físicos suaves y legibles a tamaño completo):

1. **`globo_ocular_translucido`** *(pieza héroe)*: Globo ocular 3D visto desde afuera en 3/4 lateral-frontal. Conserva córnea abombada brillante, iris miel con textura radial, pupila contráctil y esclerótica blanca mate, pero tiene una **ventana de corte limpia y pulida** en su costado frontal-lateral que deja ver todo el interior transparente mientras el espectador sigue reconociendo de inmediato que está mirando un ojo desde afuera.
2. **`gel_vitreo_y_gusanos`**: Masa esférica de gelatina cristalina (`MeshPhysicalMaterial` con transmisión limpia y reflejos suaves) alojada dentro de `globo_ocular_translucido`. Soporta 3 estados: (a) lleno y transparente, (b) encogido con grumos/hilos translúcidos de colágeno (`gusanos_colageno`) flotando con deriva e inercia al rotar el ojo, y (c) desprendiéndose hacia adelante jalando el anclaje trasero.
3. **`retina_pantalla_y_grieta`**: Capa interna cóncava trasera de tono melocotón-coral cálido que actúa como pantalla de proyección. Recibe las sombras oscuras suaves que proyectan `gusanos_colageno` cuando entra el haz de luz blanca (`haz_luz_proyeccion`); muestra el tirón de tracción, una grieta limpia en forma de herradura, la entrada de líquido celeste translúcido (`liquido_grieta`) detrás de la capa y su despegamiento progresivo hacia adelante.
4. **`capilares_globulos_blancos`**: Malla fina translúcida sobre la superficie de la retina (Beat 05) recorrida por pequeños corpúsculos blancos luminosos que avanzan en pulsos rápidos y zigzag, contrastando visualmente con los hilos grises lentos del vítreo.
5. **`emisor_laser_consultorio`**: Lente oftalmológico limpio y estilizado delante de la córnea (Beat 11) que dispara un haz láser verde-esmeralda nítido capaz de depositar un anillo de puntitos de luz cálida-esmeralda alrededor de la grieta para sellarla.
6. **`gotero_oftalmico`** y **`telefono_compartido`**: Props cotidianos 3D estilizados (frasco gotero blanco-azul cuyas gotas resbalan por fuera de la córnea en Beat 02; smartphone con la tarjeta gráfica de las 3 señales en Beat 12).

---

## Alternativas evaluadas

| Frase clave | Idea A | Idea B | Idea C | Elegida y por qué |
|---|---|---|---|---|
| **Gancho (Beat 01):** «Miras el cielo persiguiendo un gusano transparente que flota dentro de tu ojo.» | Solo un diagrama anatómico 2D del ojo con flechas señalando el vítreo. | POV puro del cielo azul durante todo el beat, sin mostrar el ojo. | POV del cielo azul con el gusano huyendo → corte rápido a Mateo mirando arriba → zoom directo al **globo ocular translúcido visto desde afuera** con los gusanos flotando adentro. | **C:** Une la experiencia real del espectador (POV) con la directriz del dueño en < 1.5 s; el usuario conecta su propia cara y ojo con los gusanos flotando adentro sin confusión abstracta. |
| **Por qué no salen (Beat 02):** «Por eso nunca salen aunque te talles duro o te eches gotas.» | Texto tachado «Gotas ❌» sobre fondo oscuro. | Mateo echándose gotas en primer plano mientras el texto explica. | Mateo tallándose y echándose gotas → corte a la **toma externa translúcida del ojo** donde la gota azul resbala *por fuera* de la córnea transparente mientras el gusano sigue flotando intacto *adentro* del gel. | **C:** Se entiende sin audio en 1 segundo: la barrera física de la córnea demuestra por qué las gotas jamás llegan al gel interno. |
| **Giro sin dolor (Beat 08):** «Tu retina no tiene receptores de dolor para avisarte que se rompió. Entonces mucha gente espera varios días mientras entra líquido por esa grieta.» | Icono de un rayo tachado sobre un ojo rojo. | Solo la grieta llenándose de líquido con un texto «Sin dolor». | Contraste directo: Mateo en su sala tranquilo, sonriendo leve y revisando el calendario («Día 1 → Día 2 → Día 3») porque no siente molestia, mientras en el corte externo translúcido del ojo el líquido celeste entra por la grieta y empuja la retina. | **C:** El contraste emocional (calma externa vs. daño silencioso interno) genera urgencia real sin recurrir a gore ni melodrama. |
| **Relámpagos laterales (Beat 10):** «La segunda son relámpagos de luz laterales cuando ese gel está jalando.» | Pantalla parpadeando en blanco entero (riesgo WCAG de flash). | Líneas en zigzag coloridas en el centro (error médico: eso es migraña ocular). | POV en habitación semioscura con un arco fino de luz blanca-azulada en el borde lateral del encuadre (sin flash global) + toma externa del ojo mostrando el gel jalando la retina al ritmo exacto de cada arco de luz. | **C:** Rigurosa médicamente (fotopsia periférica por tracción, no migraña), segura para WCAG y conecta causa y síntoma al instante. |
| **Cierre (Beat 12):** «Mándaselo hoy a tus padres porque reconocer esas tres señales salva la vista.» | Botón genérico de «Compartir» flotando en pantalla. | Resumen rápido con iconos planos sobre fondo azul. | Plano cálido de Mateo sentado junto a sus padres (con lentes) en la sala, mostrándoles en el celular la tarjeta con las 3 señales mientras ellos asienten aliviados. | **C:** Convierte el llamado a compartir en una escena humana y emotiva que dispara el reenvío por WhatsApp/Reels. |

---

## Rigor científico no negociable

1. **Cero mitos visuales:** Jamás dibujar bacterias, parásitos ni polvo adherido a la superficie externa. Las gotas del Beat 02 resbalan por fuera de la córnea mientras el grumo sigue dentro del humor vítreo.
2. **Sombra, no objeto directo:** En el Beat 03 se ve explícitamente el haz de luz blanca entrando por la pupila, atravesando los grumos del gel y proyectando sus sombras nítidas sobre la retina trasera.
3. **Distinción exacta en el cielo azul (Beat 05):** Los puntitos blancos rápidos en zigzag (glóbulos blancos en los capilares de la retina) tienen tamaño, color, trayectoria y velocidad completamente distintos a los hilos grises lentos del gel vítreo.
4. **Cifra clínica verificada (Beat 07):** «uno de cada siete» (~10–15 % en desprendimiento vítreo agudo sintomático) representado con 7 siluetas/ojos donde 1 se marca al rasgarse.
5. **Fotopsias reales, no migraña (Beat 10):** Relámpagos en arco breve en la periferia lateral sincronizados con el tirón del gel (y respetando límite WCAG de flashes).
6. **Sin dolor y ventana de láser (Beats 08 y 11):** Mostrar explícitamente ausencia de dolor (rostro calmo, sin enrojecimiento) y que llegar el mismo día permite sellar la grieta con láser en consultorio antes del desprendimiento completo.

---

## Despiece y storyboard por palabra (12 beats)

> **Regla de ritmo:** 2 a 4 planos por beat, una acción visual cada 1.0–2.4 s, cero tramos > 2.6 s sin cambio, alternando escalas (POV ↔ Personaje Estudio 3D ↔ Toma externa translúcida del ojo).

### Beat 01 — Gancho: «Gusanos dentro de tu ojo»
- **Se ve:** cielo azul, gusano transparente flotando, Mateo mirando arriba, ojo externo translúcido con gusanos adentro, brote súbito de manchas.
- **Pasa:** el gusano huye en POV, la cámara entra al ojo externo translúcido, los gusanos se multiplican de golpe y oscurecen la retina.
- **Se mide:** 1 gusano solitario → brote masivo súbito.
- **Se siente:** reconocimiento inmediato → sobresalto alerta.
- **Planos (3):** P1 POV cielo azul (0–1.4 s) → P2 Mateo mirando arriba + zoom a `globo_ocular_translucido` (1.4–3.6 s) → P3 Detalle externo del ojo translúcido con multiplicación súbita y sombra trasera (3.6–6.5 s).

| Palabra ancla | Qué pasa en pantalla | Escala / Plano |
|---|---|---|
| «Miras el cielo» | Abre en POV mirando un cielo azul luminoso con nubes suaves; aparece un gusano translúcido nítido en el tercio central. | POV · P1 |
| «persiguiendo» | La mirada POV intenta alcanzar el gusano hacia la derecha y el gusano se desliza escapando con inercia suave. | POV · P1 |
| «dentro de tu ojo» | Corte dinámico a Mateo mirando al cielo → cámara entra a su ojo visto desde afuera (`globo_ocular_translucido`), revelando el mismo gusano flotando *dentro* del gel transparente. | Personaje → Ojo externo · P2 |
| «multiplica de golpe» | Dentro del mismo globo ocular translúcido, decenas de grumos y hebras oscuras brotan de golpe suspendidos en el gel. | Ojo externo · P3 |
| «ciego sin dolor» | Las sombras cubren la retina trasera mientras una onda oscura avanza desde el borde; rostro de Mateo en pequeño contraste sin expresión de dolor. | Ojo externo · P3 |

### Beat 02 — «La gelatina detrás de tu vista»
- **Se ve:** Mateo tallándose el ojo, frasco gotero, gota cayendo sobre la córnea, ojo externo translúcido lleno de gelatina cristalina.
- **Pasa:** Mateo se talla y se echa gotas; la gota resbala por fuera mientras el gusano sigue intacto adentro; el ojo se revela lleno de gelatina transparente.
- **Se mide:** barrera física (afuera vs. adentro, ~80 % del volumen lleno de gel).
- **Se siente:** revelación cotidiana («¡por eso nunca salían!»).
- **Planos (3):** P1 Mateo tallándose el ojo → P2 Mateo aplicándose gotas + corte al borde externo de la córnea → P3 Toma externa 3/4 de `globo_ocular_translucido` destacando la esfera de gelatina interior.

| Palabra ancla | Qué pasa en pantalla | Escala / Plano |
|---|---|---|
| «nunca salen» | Mateo en habitación luminosa frunce el ceño intentando quitarse algo de la vista. | Personaje · P1 |
| «talles duro» | Se talla el párpado con los nudillos; pequeño rótulo limpio y vibración sutil sin cambiar el interior. | Personaje · P1 |
| «eches gotas» | Sostiene `gotero_oftalmico` y cae una gota celeste; corte inmediato al perfil de `globo_ocular_translucido` donde la gota resbala *por fuera* de la córnea mientras el gusano sigue flotando adentro. | Prop → Ojo externo · P2 |
| «lleno por dentro» | La ventana de corte del ojo externo se ilumina suavemente destacando toda la cavidad interna. | Ojo externo · P3 |
| «gelatina casi transparente» | `gel_vitreo` pulsa con una ondulación gelatinosa cristalina dentro del globo ocular visto desde afuera. | Ojo externo · P3 |

### Beat 03 — «De dónde salen esas sombras»
- **Se ve:** globo ocular externo translúcido, gel encogiéndose, grumos de colágeno formándose, haz de luz blanca entrando por la pupila, sombras proyectadas en la retina.
- **Pasa:** pasan los años, el gel se contrae un poco y condensa grumos; la luz entra por la pupila y proyecta sombras alargadas en la pantalla trasera.
- **Se mide:** paso del tiempo (gel liso → gel con grumos).
- **Se siente:** claridad mecánica («¡no son gusanos, son sombras!»).
- **Planos (3):** P1 Toma externa 3/4 del ojo con gel encogiéndose → P2 Acercamiento a los grumos formándose dentro del gel → P3 Vista lateral-externa con haz de luz proyectando sombras sobre `retina_pantalla`.

| Palabra ancla | Qué pasa en pantalla | Escala / Plano |
|---|---|---|
| «Con los años» | En `globo_ocular_translucido` (vista externa 3/4), el gel cristalino se encoge levemente separándose milímetros del borde interior. | Ojo externo · P1 |
| «pequeños grumos sueltos» | Fibras translúcidas se agrupan formando 3 o 4 pequeños grumos e hilos flotando libres en el centro del gel. | Detalle ojo externo · P2 |
| «mucha luz» | Un haz de luz blanca brillante (`haz_luz_proyeccion`) entra por la córnea y la pupila (que se contrae ligeramente). | Ojo externo · P3 |
| «proyectan sombras» | Al atravesar los grumos, cada grumo lanza una sombra oscura nítida sobre la pared curva trasera (`retina_pantalla`). | Ojo externo · P3 |
| «parecen hilos» | Transición rápida al reflejo en `retina_pantalla` donde esas sombras se ven exactamente como los hilos/gusanos que percibimos. | Detalle retina · P3 |

### Beat 04 — «Prueba de cinco segundos»
- **Se ve:** pared blanca brillante en POV, cronómetro de 5 segundos, gusano flotando que escapa, globo ocular externo girando con el gel detrás.
- **Pasa:** el espectador mira la pared blanca con un conteo de 5 s; al intentar enfocar el gusano, este se desplaza; el ojo externo gira demostrando que el gel arrastra la sombra.
- **Se mide:** cronómetro «5 s» en pantalla (5 → 4 → 3 → 2 → 1).
- **Se siente:** juego interactivo y asombro.
- **Planos (3):** P1 POV pared blanca luminosa con cronómetro 5 s → P2 POV persecución del gusano que escapa → P3 Toma externa superior-3/4 del ojo rotando y arrastrando el gel y la sombra.

| Palabra ancla | Qué pasa en pantalla | Escala / Plano |
|---|---|---|
| «cinco segundos» | POV mirando una pared blanca mate iluminada; aparece un cronómetro circular limpio de **5 s** en esquina segura sin tapar el centro. | POV · P1 |
| «pared blanca» | Sobre el fondo blanco de alto contraste emerge un gusano translúcido bien definido. | POV · P1 |
| «cazar uno» | Un pequeño punto de mira suave intenta seguir al gusano hacia la izquierda; el gusano se desliza hacia arriba-izquierda fuera del centro. | POV · P2 |
| «siempre escapa» | El punto de mira corrige hacia arriba y el gusano vuelve a derivar un instante por inercia. | POV · P2 |
| «gel gira y empuja» | Corte a `globo_ocular_translucido` visto desde afuera rotando rápido: se ve el gel girando con ligero retraso y empujando el grumo y su sombra sobre la retina. | Ojo externo · P3 |

### Beat 05 — «Los puntitos blancos del cielo azul»
- **Se ve:** cielo azul brillante en POV con decenas de puntitos blancos rápidos bailando, contraste frente al hilo gris lento, micro-capilares translúcidos sobre la retina con glóbulos blancos.
- **Pasa:** los puntitos blancos zigzaguean rápido en el cielo azul; la cámara entra al ojo y revela los capilares sobre la retina con glóbulos blancos cruzando en fila.
- **Se mide:** contraste visual directo (hilos grises lentos vs. puntitos blancos rápidos).
- **Se siente:** «¡ah, yo también he visto eso!» (descubrimiento viral).
- **Planos (3):** P1 POV cielo azul con puntitos blancos rápidos → P2 Separación visual rápida (hilo gris lento vs. puntitos blancos) → P3 Acercamiento a `capilares_globulos_blancos` sobre la retina trasera del ojo externo.

| Palabra ancla | Qué pasa en pantalla | Escala / Plano |
|---|---|---|
| «puntitos blancos rápidos» | POV cielo azul profundo: brillan y zigzaguean 18–25 diminutos puntitos blancos luminosos moviéndose en pulsos rápidos. | POV · P1 |
| «son otra cosa» | Un divisor limpio separa por un segundo el hilo gris lento a la izquierda de los puntitos blancos rápidos a la derecha. | POV comparado · P2 |
| «glóbulos blancos» | Corte a `globo_ocular_translucido` entrando hacia la capa trasera donde se iluminan finos canales translúcidos (`capilares_globulos_blancos`). | Ojo externo · P3 |
| «capilares de tu retina» | Esferas blancas brillantes (glóbulos blancos) viajan rápido una tras otra por los capilares pegados a la retina, dejando pasar luz azul. | Detalle retina · P3 |

### Beat 06 — «Dónde está pegada esa gelatina»
- **Se ve:** Mateo tranquilo en habitación luminosa con 2 hilos suaves discretos, luego giro a la toma externa trasera-lateral del globo ocular mostrando el anclaje del gel a la retina.
- **Pasa:** calma cotidiana → giro revelador que ilumina la zona de unión trasera donde el gel está pegado a la retina.
- **Se mide:** estado normal (pocos hilos) vs. punto de anclaje crítico.
- **Se siente:** alivio inicial → curiosidad tensa (inicio del giro).
- **Planos (2):** P1 Plano medio cálido de Mateo sereno con 2 sombras tenues en el aire → P2 Toma externa 3/4 posterior del globo ocular iluminando la unión gel–retina.

| Palabra ancla | Qué pasa en pantalla | Escala / Plano |
|---|---|---|
| «pocas sombras viejas» | Plano medio de Mateo tranquilo mirando por la ventana; solo 2 hilos tenues flotan despacio sin molestar. | Personaje · P1 |
| «normal» | Mateo sonríe tranquilo; sutil acento verde-calma en el rótulo. | Personaje · P1 |
| «casi nadie sabe» | La cámara se acerca a su ojo y gira alrededor de `globo_ocular_translucido` hasta una vista lateral-posterior limpia. | Ojo externo · P2 |
| «pegada atrás de tu ojo» | Se ilumina en ámbar cálido la franja posterior donde `gel_vitreo` está adherido físicamente a `retina_pantalla`. | Ojo externo · P2 |

### Beat 07 — «El tirón que rasga la retina»
- **Se ve:** gel vítreo desprendiéndose de golpe hacia adelante, tirón visible sobre la retina, contador visual «1 de cada 7», pequeña grieta abriéndose en la retina.
- **Pasa:** la esfera de gel se suelta de golpe, jala un punto pegado de la retina, 1 de 7 indicadores se enciende en naranja-rojo y la retina se rasga limpiamente.
- **Se mide:** proporción **1 de cada 7** (fila de 7 iconos de ojo/tirón, 6 quedan íntegros y 1 se marca al rasgarse).
- **Se siente:** tensión mecánica repentina.
- **Planos (3):** P1 Toma externa del ojo con el gel soltándose de golpe → P2 Primer plano del tirón jalando la capa de la retina → P3 Gráfico limpio «1 de cada 7» integrado junto a la grieta abriéndose.

| Palabra ancla | Qué pasa en pantalla | Escala / Plano |
|---|---|---|
| «desprenderse de golpe» | En `globo_ocular_translucido`, la pared trasera de `gel_vitreo` se despega bruscamente hacia el frente del ojo. | Ojo externo · P1 |
| «jalar con fuerza» | Un puente de gel aún adherido tensa y jala hacia adelante un pliegue de `retina_pantalla`. | Detalle ojo externo · P2 |
| «uno de cada siete» | Aparece en zona media-baja una fila limpia de 7 iconos de ojo; 6 quedan en neutro y el 7.º se resalta en naranja-rojo con el rótulo **1 de cada 7**. | Ojo externo + dato · P3 |
| «rasga en silencio» | En el punto de tracción se abre una grieta limpia en forma de pequeña herradura en `retina_pantalla` (sin sangre). | Detalle retina · P3 |

### Beat 08 — «La grieta silenciosa»
- **Se ve:** retina con grieta sin señal de alarma nerviosa, Mateo tranquilo en su sala sin dolor, calendario avanzando días, líquido celeste entrando por la grieta del ojo externo.
- **Pasa:** la grieta no dispara señal de dolor; Mateo sigue su rutina varios días mientras por dentro el líquido se filtra detrás de la retina.
- **Se mide:** paso de varios días (calendario: Día 1 → Día 2 → Día 3).
- **Se siente:** ironía inquietante («no duele, y justo por eso es peligroso»).
- **Planos (3):** P1 Detalle de la grieta en la retina sin chispa de dolor → P2 Mateo relajado en su casa con calendario pasando hojas → P3 Toma externa translúcida del ojo con `liquido_grieta` infiltrándose por la abertura.

| Palabra ancla | Qué pasa en pantalla | Escala / Plano |
|---|---|---|
| «no tiene receptores de dolor» | Acercamiento a la grieta en `retina_pantalla`: la zona permanece en calma, sin pulsos rojos ni señal de dolor. | Detalle retina · P1 |
| «se rompió» | La grieta se marca con un contorno fino de alerta mientras todo alrededor sigue sereno. | Detalle retina · P1 |
| «espera varios días» | Corte a Mateo en su sala tranquilo tomando café; un calendario limpio en esquina pasa hojas **Día 1 → Día 2 → Día 3**. | Personaje · P2 |
| «entra líquido por esa grieta» | Vuelve a `globo_ocular_translucido`: un flujo de líquido celeste translúcido (`liquido_grieta`) se cuela desde el interior a través de la grieta hacia detrás de la retina. | Ojo externo · P3 |

### Beat 09 — «De la grieta a las tres señales»
- **Se ve:** líquido despegando la retina como una hoja que se levanta, ojo oscureciéndose en la zona despegada, Mateo sin ardor en el ojo, aparición de las 3 tarjetas de señales.
- **Pasa:** la bolsa de líquido crece y despega la retina; la imagen proyectada se apaga en esa zona; aparecen 3 insignias numeradas (1, 2, 3) anunciando las señales.
- **Se mide:** **3 señales** (tarjetas numeradas 1, 2, 3).
- **Se siente:** alerta clara y urgente, con salida práctica.
- **Planos (3):** P1 Toma externa del ojo con el líquido despegando la retina → P2 Oscurecimiento parcial del campo visual → P3 Mateo tocándose la mejilla sin ardor mientras emergen las 3 tarjetas de señales.

| Palabra ancla | Qué pasa en pantalla | Escala / Plano |
|---|---|---|
| «va despegando tu retina» | En `globo_ocular_translucido`, la bolsa de líquido celeste empuja y despega progresivamente `retina_pantalla` de la pared trasera. | Ojo externo · P1 |
| «ciego para siempre» | La zona despegada de la retina deja de recibir imagen y se vuelve gris oscuro opaco. | Detalle retina · P2 |
| «jamás arde» | Breve plano de Mateo con los ojos limpios (sin rojez ni lágrimas), subrayando la trampa silenciosa. | Personaje · P3 |
| «tres señales muy claras» | Frente a un fondo limpio se despliegan en cascada 3 tarjetas numeradas: **1. Lluvia de manchas**, **2. Relámpagos laterales**, **3. Cortina gris**. | Tarjetas 2D/3D · P3 |

### Beat 10 — «Primeras dos señales del tirón»
- **Se ve:** tarjeta 1 + POV con lluvia repentina de muchas manchas oscuras nuevas, tarjeta 2 + POV en habitación tenue con arco luminoso lateral + toma externa del gel jalando la retina.
- **Pasa:** estalla una lluvia densa de manchas nuevas en POV; luego un arco de luz lateral destella suavemente al ritmo exacto en que el gel jala la retina en la toma externa.
- **Se mide:** Señal **1** y Señal **2**.
- **Se siente:** reconocimiento visual exacto (saber distinguir la emergencia).
- **Planos (3):** P1 POV señal 1 (lluvia súbita de manchas nuevas) → P2 POV señal 2 (relámpago en arco en el borde lateral) → P3 Toma externa del ojo mostrando el tirón del gel generando ese destello en la retina.

| Palabra ancla | Qué pasa en pantalla | Escala / Plano |
|---|---|---|
| «La primera» | Insignia **1** en naranja-ámbar sobre POV claro de una habitación luminosa. | POV · P1 |
| «lluvia repentina de muchas manchas» | De golpe brotan decenas de puntos y hebras oscuras nuevas cruzando el campo POV (contraste brutal frente al único gusano del inicio). | POV · P1 |
| «La segunda» | Transición limpia a insignia **2** en un POV de habitación con luz tenue. | POV · P2 |
| «relámpagos de luz laterales» | Un arco delgado y nítido de luz blanca-azulada brilla brevemente en el borde lateral derecho del POV (sin flashear toda la pantalla). | POV · P2 |
| «ese gel está jalando» | Corte a `globo_ocular_translucido`: cada vez que `gel_vitreo` jala la retina trasera, se ilumina un pequeño arco brillante justo en ese borde. | Ojo externo · P3 |

### Beat 11 — «La cortina y el sello láser»
- **Se ve:** tarjeta 3 + POV con sombra gris tipo cortina tapando un costado de la vista, consultorio luminoso estilizado, ojo externo translúcido con lente oftalmológico disparando un haz láser verde-esmeralda que sella la grieta con puntitos de luz.
- **Pasa:** la cortina gris avanza tapando un tercio del encuadre POV; corte a solución: el haz láser entra por la pupila y dibuja un anillo de puntitos luminosos alrededor de la grieta sellando la retina.
- **Se mide:** Señal **3** + acción el **mismo día**.
- **Se siente:** máxima urgencia → alivio luminoso al ver lo limpia que es la solución a tiempo.
- **Planos (3):** P1 POV señal 3 (cortina gris tapando un lateral) → P2 Toma externa del ojo en `escenario_consultorio_laser` con `emisor_laser_consultorio` alineado → P3 Acercamiento a la retina recibiendo el anillo de puntitos láser que sella la grieta.

| Palabra ancla | Qué pasa en pantalla | Escala / Plano |
|---|---|---|
| «La tercera» | Insignia **3** sobre POV de una sala luminosa. | POV · P1 |
| «sombra como cortina» | Una cortina gris oscura de borde difuso cae y avanza desde el costado derecho tapando casi la mitad del campo visual POV. | POV · P1 |
| «Llegar el mismo día» | Cambio de luz a tono limpio y esperanzador en `escenario_consultorio_laser`; `emisor_laser_consultorio` se alinea frente a `globo_ocular_translucido`. | Ojo externo · P2 |
| «sellar esa grieta con láser» | Un fino haz láser verde-esmeralda entra por la pupila y traza un círculo ordenado de puntitos de luz alrededor de la grieta en `retina_pantalla`, fijándola y frenando el líquido. | Detalle ojo externo · P3 |

### Beat 12 — «Cuida la vista de los tuyos»
- **Se ve:** comparación rápida (2 hilos suaves inofensivos vs. alerta de cambio brusco), Mateo en sala familiar cálida compartiendo el celular con sus padres (que usan lentes) donde se ven las 3 señales.
- **Pasa:** se cierra el contraste normal vs. emergencia; la cámara abre a la escena cálida familiar mientras Mateo muestra el celular a sus padres y ellos asienten mirando la tarjeta de las 3 señales.
- **Se mide:** las **3 señales** reunidas en la pantalla del celular.
- **Se siente:** tranquilidad informada + impulso cálido de compartir con la familia.
- **Planos (3):** P1 Toma externa tranquila del ojo con 2 hilos suaves (normal) vs. destello de alerta → P2 Plano medio cálido de Mateo con sus padres en `escenario_sala_familiar` → P3 Acercamiento suave al `telefono_compartido` con las 3 señales visibles y sonrisa tranquila de los padres.

| Palabra ancla | Qué pasa en pantalla | Escala / Plano |
|---|---|---|
| «pocos hilos viejos es normal» | `globo_ocular_translucido` tranquilo y luminoso con apenas 2 hilos tenues flotando despacio (acento verde suave). | Ojo externo · P1 |
| «cambio brusco nunca espera» | Breve destello ámbar lateral con los 3 íconos de alerta recordando la urgencia. | Ojo externo · P1 |
| «Mándaselo hoy a tus padres» | Plano medio cálido en `escenario_sala_familiar`: Mateo sentado junto a sus padres (con lentes) les acerca `telefono_compartido`. | Personajes · P2 |
| «reconocer esas tres señales salva la vista» | Acercamiento limpio a la pantalla de `telefono_compartido` mostrando las **3 señales** claras (Lluvia · Relámpagos · Cortina) mientras los padres asienten con gesto agradecido. | Prop + Personajes · P3 |

---

## Crítica visual (Tanda 3 verificada en capturas reales)

> Hallazgos registrados tras abrir `salida/gusanos_transparentes_ojo/fotos/ultima/hoja_1.jpg`, `hoja_2.jpg`, `09_3.9.jpg`, `11_3.9.jpg`, `12_2.8.jpg`, `12_4.6.jpg` y `12_7.2.jpg`.

| Fotograma | Qué está flojo | Qué cambié |
|---|---|---|
| `12_4.6.jpg` y `12_7.2.jpg` (pasadas 1–3) | Manos de Mateo tapaban pantalla, padres rozaban mejillas y salían con ojos cerrados; en pasada 2 los ojos de Mateo quedaban detrás del titular en `12_7.2.jpg`. | Manos detrás de bordes (`telZ - 0.06`), sofá `3.28 m`, padres `±0.82` con `abre: 0.96`; en pasada 3 picado `(0, 1.62, 1.66) → (0, 1.32, 0.62)` e inclinación `-0.24` del celular. Verificado en Colab: ojos fuera del titular, sonrisa limpia y texto 100 % legible (dedos rozan solo el borde de tarjeta 1). |
| `09_8.2.jpg`, `10_3.4.jpg` y `12_2.8.jpg` (pasada 1) | «RELÁMPAGOS LATERALES» chocaba con el ícono/borde de tarjeta e insignia, y la barra `LLUVIA/DESTELLO/CORTINA` se encimaba. | Ensanché tarjetas a `612 px`, insignia a `580 px` y convertí `alertaCambio` en 3 columnas separadas con ícono arriba y texto `28 px` debajo; bajé inicio de `lluviaManchas` en `10_1.9.jpg`. Verificado sin solapes. |
| `09_3.9.jpg` (pasada 1) | El parche oscuro de ceguera quedaba oculto detrás de `bolsaLiquido` y solo se veía un círculo celeste brillante. | Adelanté `parcheOscuroDespegado` a `z = R * 0.28` (`renderOrder = 5`) y suavicé la opacidad de la bolsa celeste (`0.58`) para leer grieta, bolsa y oscurecimiento a la vez. Verificado en pasada 2. |
| `11_3.9.jpg` (pasadas 1–3) | `emisor_laser_consultorio` fuera de cuadro a la izquierda, suelo blanco brusco; en pasada 2 el borde trasero rozaba el margen. | Acerqué emisor (`dist = 1.72`), abrí cámara `P2` a `(0.88, 0.18, 6.78)` mirando `(-0.66, -0.14, 0.46)`, `fov 45` (y empalmé P3) con suelo pizarra-teal `#1d4454`. Verificado en Colab: cabezal completo con margen limpio, base apoyada y haz entrando a la pupila. |
| `09_5.2.jpg` (pasadas 2–3) | Mateo aparecía con ojos cerrados por `parpadea(t, [4.62])`. | Sustituí por `abre: 0.96` fijo en P3. Verificado en Colab: ojos abiertos limpios sin rojez, sonrisa serena y mano baja en mejilla. |
