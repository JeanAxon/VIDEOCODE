<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 14/12/2026, 14:46:39)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=tres_errores_construccion` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-14`, `--visto=mp4`.

**Progreso:** **7/8 pasos listos** · **Gasto:** 1,011,732 tokens (estimados) · 85% más vs. `cuenta_congelada` (545,827)

### ▶ SIGUIENTE PASO: `C1.3` — Compuerta 1 QA (`--solo-guion-audio`)
```bash
node scripts/auditoria_qa.mjs --proyecto=tres_errores_construccion --solo-guion-audio
```

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 14 beats · música: fondo_adictivo_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [ ] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 6/11 · Stupy Doo 64/100 (AJUSTAR) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=hibrido`) + utilería | modo:hibrido · index:OK · proyecto.js:OK · utilería:7 · beats:14/14 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash 1f4393623185) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash bfa574fb2bae) |
| [x] | C2.3 | Tanda visual beats 13..14 + visión | revisado con visión (hash aae1196afe59) |
| [x] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 13/18 (80/100) · mezcla_pro:OK · mp4:OK y verificado |
<!-- AUTO:ESTADO_PLAN:FIN -->

# PLAN MAESTRO DE DIRECCIÓN — `como_se_construye_y_se_arruina_una_casa`

> **Fórmula:** Tema Arqui Juve (errores reales de obra que destruyen una casa) + Motor narrativo Stupy Doo (construir una casa desde cero en cadena causal **Pero → Entonces**).
> **Duración objetivo:** ~2:00 min (14 beats · ~340 palabras · ritmo ágil 175–185 ppm).
> **Formato:** Vertical 9:16 (1080×1920 o 720×1280) · 30 fps · **Un solo plano secuencia continuo** · **Permanencia física total**.

---

## 0. Anatomía del Primer Frame (Frame 0 — El freno de scroll)

El fotograma `0.00 s` es el más importante del video: debe entenderse en menos de 0.3 segundos sin audio, tener tensión física inmediata y presentar una silueta limpia en pantalla de celular.

* **Qué se ve exactamente en `t = 0.00 s`:**
  * En el centro del cuadro (zona 25%–70% vertical), **cuatro paredes de ladrillo terracota** ya forman un cubo abierto sobre el lote claro.
  * **Tensión física en curso:** La **losa gruesa de concreto gris** está suspendida exactamente **0.45 metros por encima** de los muros, en pleno descenso vertical, proyectando una **sombra dura y oscura** sobre el borde superior de los ladrillos.
  * **Cero pantallas vacías:** La acción no "empieza después"; el espectador llega justo medio segundo antes del impacto. A los `0.55 s` la losa golpea los muros con un rebote mínimo y una corona breve de polvo.
* **Composición y contraste del Frame 0:**
  * **Plano medio-cerrado en 3/4 frontal** (azimut −38°, elevación 26°): el cubo de ladrillo ocupa el 60% del ancho de pantalla.
  * **Contraste cromático inmediato:** Terracota cálido (`#C46B48`) + concreto gris (`#B8BDC2`) recortados sobre un fondo pastel claro y limpio (`#D8EBF5`), con líneas de tinta oscura bien definidas.
  * **Zona de acopio visible en segundo plano:** Al costado derecho del lote ya reposan ordenadas las armaduras de acero, el tubo naranja de PVC, los baldes y la regadera, anticipando visualmente que todo ese material entrará en juego.
  * **Titular de entrada (zona superior 8%–16%):** `YA TIENES UNA CASA` en tipografía condensada oscura sobre fondo limpio, sincronizado con el golpe de la losa.

---

## 1. Identidad visual, iluminación y capa 2D

### El estilo en una frase
**Maqueta arquitectónica de ingeniería en 3D estilizado (cel-shading mate en 3 bandas con tinta fina) fusionada con infografía 2D plana de alto contraste.**

### Reglas de sombreado, luz y óptica
* **Cel-shading limpio (3 tonos):** Luz directa, tono medio y sombra propia sin degradados suaves ni reflejos plásticos. Todo material es mate para maximizar la legibilidad en móvil.
* **Iluminación de maqueta de mediodía:** Luz principal direccional cálida (`#FFF5E4`) a 45° arriba-izquierda proyectando **sombras duras y nítidas** sobre el lote, con relleno hemisférico frío suave (`#DCEBF7`) para mantener un brillo medio equilibrado (0.55–0.70) y bajo contraste de fondo.
* **Contorno de tinta adaptativo:** Tinta `#1C1F24` que reduce su grosor al acercarse la cámara (100% general · 75% medio · 55% detalle · 40% macro) para evitar manchas negras en los zooms a la varilla o a los poros.
* **Juntas ocultas sin aristas:** Las tapas físicas removibles (frente de la columna y cara frontal del concreto) **no llevan contorno en su línea de unión** mientras están cerradas, para que el concreto luzca macizo antes de abrirse.
* **Desenfoque óptico suave (Depth of Field):** Enfoque automático en el punto activo de la estructura, desenfocando sutilmente el horizonte y el acopio lejano.

### Paleta de colores estricta

| Uso | Color | Hex | Regla de uso |
| :--- | :--- | :--- | :--- |
| Ladrillo de muros | Terracota mate | `#C46B48` | Paredes iniciales de la casa |
| Concreto estructural | Gris medio mate | `#B8BDC2` | Columnas, vigas, losa |
| Concreto interior / corte | Gris pizarra | `#858C94` | Cavidades expuestas al retirar tapas |
| Concreto claro / ducto | Gris hueso | `#D6DADF` | Ducto lateral correcto |
| Acero de refuerzo | Gris azulado | `#5E6873` | Varillas corrugadas y estribos |
| Óxido / corrosión | Naranja óxido | `#B84A24` | Exclusivo para varilla corroída e hinchada |
| Tubo de PVC (4") | Naranja industrial | `#E86A2C` | Contraste máximo sobre el concreto gris |
| Agua / humedad | Azul claro | `#3FA7E8` | Chorros, vapor, humedad en poros, riego |
| **Alerta / Falla** | **Rojo vivo** | **`#E5392E`** | Exclusivo para grietas activas, fallas, barra 55% |
| **Correcto / Solución** | **Verde ingeniería** | **`#2E9E5B`** | Exclusivo para soluciones, ducto, barra 100% |
| Sol de maqueta | Amarillo cálido | `#FFD15C` | Sol físico sobre la azotea |
| Fondo / cielo claro | Azul pastel | `#D8EBF5` | Limpio, sin nubes distractores |
| Tinta y poros profundos | Carbón oscuro | `#1C1F24` | Contornos, poros capilares, fisuras |

### Zonas seguras 9:16 y capa 2D
* **Zona superior (6%–18%):** Titular corto (máx. 3–4 palabras) con entrada *pop* elástica de 0.2 s. Rojo en problemas ("PERO"), verde o neutro en soluciones ("ENTONCES").
* **Zona central (22%–72%):** Toda la acción 3D principal. Las etiquetas 2D nunca tapan el punto de fractura ni el acero.
* **Zona inferior (72%–100%):** Libre de gráficos clave (reservada para subtítulos y UI de redes).
* **Guías 2D efímeras:** Flechas de carga, ondas sísmicas, cotas de pérdida de sección, barras de resistencia (`55%` vs. `100%`) y contador (`DÍA 1 → DÍA 7`). Nacen y mueren estrictamente dentro de su beat.

---

## 2. Un solo mundo y mecánica del plano secuencia

Todo ocurre sobre **una sola casa en construcción** en el centro de un lote de tierra clara compactada. No hay estaciones separadas ni cortes de cámara: **cada problema ocurre exactamente en la pieza que acabas de construir**.

1. **Centro del lote:** La casa (4 muros de ladrillo + losa superior + 4 columnas en esquinas + vigas de amarre). La **columna frontal izquierda** es la protagonista de los zooms de acero, PVC y concreto poroso.
2. **Azotea de la misma casa:** La **losa superior** es la protagonista del secado al sol y el curado de 7 días.
3. **Zona de acopio (costado derecho del lote):** Aquí reposan desde el fotograma 0 todas las piezas ordenadas (armaduras de acero, cimbras, tubo de PVC, ducto lateral, baldes de agua, vibrador de concreto y regadera) y aquí aterrizan las tapas retiradas.

### Reglas de movimiento de cámara
* **Cero cortes:** La cámara orbita, sube, baja y hace zooms continuos alrededor de la misma casa.
* **Anticipación al golpe:** Cada movimiento de cámara arranca `0.3 s` antes de la palabra clave para llegar al objetivo justo antes de la acción física.
* **Deriva viva constante:** Oscilación orbital imperceptible (±1.0°) y respiración de distancia (±1.5%) para evitar cuadros congelados.
* **Cero cruces de eje:** La cámara permanece siempre en el cuadrante frontal (azimut −65° a +20°), manteniendo la columna protagonista a la izquierda y el acopio a la derecha.

---

## 3. Sistema de permanencia física

Ningún objeto físico se crea ni se borra: **todo existe desde el fotograma 0**.

1. **Trayectorias en arco (cero penetración):** Toda pieza que viaja desde el acopio hacia la casa (o viceversa) sigue un arco en 3 fases: **despegue vertical → traslado horizontal → descenso a su asiento**.
2. **Cortes por tapas físicas:** Para ver el interior de la columna (tubo de PVC y poros del concreto aguado), su cara frontal es una **tapa sólida independiente** (`tapaColumna`) que se desliza hacia afuera, viaja en arco y queda apoyada en el suelo junto a la base, visible en los planos abiertos posteriores.
3. **Deformaciones reversibles y persistentes:**
   * Los muros de ladrillo se inclinan hacia afuera en el Beat 02 y regresan a plomo al entrar las columnas en el Beat 03.
   * Los 2 estribos centrales se abren y doblan al entrar el PVC (Beat 05) y se enderezan al retirarlo (Beat 06).
   * Los poros y el óxido en el núcleo de concreto (Beats 08–09) se sellan y limpian cuando entra la mezcla con agua exacta y el vibrador (Beat 10).

---

## 4. Biblia de modelado de elementos clave

* **Muros de ladrillo (×4):** Bloques con textura de aparejo de ladrillo terracota, con pivote en su base para poder abrirse hacia afuera como naipes en el sismo del Beat 02.
* **Armado de columna protagonista:** 4 varillas verticales de acero + 7 estribos horizontales. Los **2 estribos centrales** tienen bisagra oculta al frente para doblarse bruscamente hacia afuera cuando entra el PVC.
* **Cuerpo de columna + `tapaColumna`:** Bloque cuadrado con cavidad frontal interna y línea de fractura diagonal oculta (para deslizarse en el sismo del Beat 05). La cara interna del núcleo tiene **28 cavidades esféricas (poros)** que escalan de `0` a `1` al evaporarse el agua sobrante, y una varilla central capaz de cambiar a naranja óxido, **aumentar su diámetro un 45%** y empujar **4 grietas rojas radiales**.
* **Tubo de PVC (4" exagerado):** Cilindro naranja industrial con boca hueca oscura que ocupa casi la mitad del ancho útil de la columna.
* **Ducto lateral correcto:** Caja vertical de concreto claro con muesca interna que se adosa por fuera de la columna sin tocar el acero.
* **Baldes de agua (×2) + Vibrador de concreto:** Dos cubetas metálicas (una vierte chorro abundante en el Beat 07; la otra vierte medida exacta en el Beat 10) y una aguja vibradora metálica que desciende por la columna compactando la mezcla.
* **Losa superior (azotea):** Superficie dividida sutilmente en textura para mostrar contracción horizontal y **6 grietas en telaraña** que emergen desde 2 mm abajo bajo el `solMaqueta` (esfera amarilla con 8 rayos giratorios), y luego se sanean/oscurecen suavemente bajo la `regadera` verde de obra.

---

## 5. Guion encadenado (frases cerradas) y dirección beat por beat

> **Regla estricta:** Cada beat tiene frases cerradas y sigue la cadena **Pero → Entonces** sin cortes de ritmo ni saltos de lista.

| Beat | Tiempo est. | Titular | Guion (frases cerradas) | Cámara y zooms | Acción física y guías 2D |
| :---: | :---: | :--- | :--- | :--- | :--- |
| **01** | 0:00 – 0:07 | **YA TIENES UNA CASA** | Si levantas cuatro paredes de ladrillo y les pones una losa de concreto encima, ya tienes una casa. | **Frame 0:** Plano medio-cerrado 3/4 frontal. Acercamiento sutil al asentarse la losa. | La losa ya viene cayendo en `t = 0`, golpea sobre los 4 muros de ladrillo con leve polvo y queda armada la casa básica. |
| **02** | 0:07 – 0:14 | **SE ABRE COMO CARTAS** *(rojo)* | Pero al primer temblor fuerte, los muros sueltos se abren como cartas y el techo cae entero. | **Plano medio de perfil 3/4** abriendo un poco para ver las cuatro esquinas despegarse. | Dos **ondas sísmicas rojas** sacuden el lote. Los 4 muros se inclinan hacia afuera por las esquinas y la losa amaga con desplomarse. |
| **03** | 0:14 – 0:23 | **ESQUELETO DE ACERO** *(verde)* | Entonces amarras las esquinas con columnas y vigas de acero, y las llenas de concreto para hacer un esqueleto rígido. | **Órbita suave** hacia la esquina frontal izquierda mientras el acero encaja. | Los muros vuelven a plomo. Las 4 armaduras de acero y vigas vuelan en arco desde el acopio, abrazan las esquinas y se llenan de concreto gris formando un marco sólido. |
| **04** | 0:23 – 0:30 | **TUBO EN LA COLUMNA** *(rojo)* | Pero para no picar los muros después, metes el tubo de drenaje por dentro de la columna. | **Zoom in rápido** directo a la columna frontal izquierda (plano detalle). | La `tapaColumna` se desliza en arco y aterriza en el suelo. El `tuboPVC` naranja viaja desde el acopio y se clava justo en el centro del armado. |
| **05** | 0:30 – 0:42 | **QUIEBRE EN SISMO** *(rojo)* | Al meter ese plástico de cuatro pulgadas le robas el núcleo resistente, cortas el acero y creas una línea perfecta para que se parta en un sismo. | **Zoom macro** al choque del PVC con los estribos; luego **zoom out rápido a perfil** para ver la fractura sísmica. | Una **cota roja 2D** marca la pérdida de sección. Los 2 estribos centrales se cortan y se doblan hacia afuera. Una onda sísmica sacude la losa y la columna se **fractura en diagonal** a lo largo del tubo liso. |
| **06** | 0:42 – 0:50 | **DUCTO APARTE** *(verde)* | Entonces sacas el tubo de la columna y lo bajas por un ducto aparte, sin tocar jamás el acero. | **Plano detalle frontal** abriendo ligeramente el costado izquierdo de la columna. | La fractura se cierra y los estribos vuelven a amarrar. El `ductoLateral` vuela desde el acopio y se adosa por fuera; el `tuboPVC` sale de la columna y baja limpio por el ducto. Etiqueta verde: **DUCTO APARTE**. |
| **07** | 0:50 – 0:59 | **AGUA DE MÁS** *(rojo)* | Pero al vaciar el concreto entre tanto acero, le echas agua de más para que corra rápido y cueste menos trabajo. | **Ascenso breve** hacia la parte superior abierta de la columna (plano medio-detalle). | El `baldeExtra` viaja desde el acopio y se vuelca casi horizontal vertiendo un chorro azul abundante que inunda la columna en una mezcla aguada. Alerta roja 2D. |
| **08** | 0:59 – 1:09 | **COMO UNA ESPONJA** | El cemento solo usa una medida exacta de agua; todo el sobrante se evapora y deja millones de túneles microscópicos por dentro, como una esponja. | **Zoom in continuo** al núcleo expuesto de la columna (plano detalle frontal). | Partículas azules suben evaporándose del concreto. Conforme salen, los **28 poros oscuros** se abren en toda la cara interna de la columna. |
| **09** | 1:09 – 1:19 | **ÓXIDO INTERNO** *(rojo)* | Por fuera se ve gris y duro, pero por dentro entra humedad que oxida la varilla, la infla y revienta el concreto. | **Zoom macro extremo** sobre la varilla central rodeada de poros. | Humedad azul se filtra por los poros hasta tocar la varilla. La varilla cambia a **naranja óxido**, se hincha un 45% y abre **4 grietas rojas** que revientan el concreto hacia afuera. |
| **10** | 1:19 – 1:28 | **AGUA EXACTA** *(verde)* | Entonces mides el agua exacta y vibras la mezcla para que quede densa, maciza y proteja el acero. | **Zoom out suave** a plano detalle de la columna mientras se compacta y cierra. | El `baldeExacto` vierte una dosis medida (check verde). El vibrador metálico baja por la mezcla, los poros se cierran, el concreto queda compacto y la `tapaColumna` regresa a su lugar sellando el bloque. |
| **11** | 1:28 – 1:35 | **SECARSE AL SOL** *(rojo)* | Pero al día siguiente la dejas secarse rápido bajo el sol creyendo que así endurece antes. | **Grúa ascendente continua** subiendo por la fachada hasta coronar la azotea (plano medio picado). | El `solMaqueta` gira intenso sobre la losa superior enviando **ondas de calor 2D**. Columnas de vapor blanco escapan rápido de la superficie. |
| **12** | 1:35 – 1:46 | **SOLO 55% DE FUERZA** *(rojo)* | El concreto no se seca, se hidrata; si el sol le roba el agua, la losa se encoge, se llena de grietas y jamás alcanza la resistencia por la que pagaste. | **Zoom in inclinado** sobre la superficie de la losa para leer con claridad las fisuras. | La losa se contrae levemente y emergen **6 grietas en telaraña**. En capa 2D lateral aparece una **barra roja** que sube y se estanca en **55%**. |
| **13** | 1:46 – 1:54 | **CURADO DE 7 DÍAS** *(verde)* | Entonces la mantienes húmeda al menos los primeros siete días para sellar la reacción química y duplicar su durabilidad. | **Órbita suave** sobre la azotea acompañando el riego continuo. | La `regadera` verde vuela desde el acopio y rocía agua fina sobre la losa. Las grietas se sellan, el contador 2D avanza **DÍA 1 → DÍA 7** y la **barra verde** se llena hasta el **100%**. |
| **14** | 1:54 – 2:04 | **¿CUÁL VISTE YA?** | Construir mal cuesta lo mismo que construir bien, pero reparar siempre cuesta el doble. Ya sabes por qué una casa aguanta un sismo y otra se agrieta al mes: ¿cuál de estos atajos ya viste en una obra? | **Gran grúa de retroceso en arco (zoom out)** volviendo al encuadre general del Frame 0, pero ahora con la casa completa, sólida y resuelta. | La casa terminada se luce firme con su esqueleto de acero, ducto lateral y losa curada. Tres palomas verdes breves marcan cada mejora y cierra con la pregunta grande en pantalla. |

---

## 6. Diseño sonoro (alta densidad tipo Stupy Doo)

* **Ritmo sonoro:** ~40–45 eventos de SFX en 2 minutos (1 impacto o micro-sonido cada 2.5–3 segundos) para reforzar cada acción física sin saturar la voz.
* **Golpes clave:**
  * `0:00.55` Golpe pesado de la losa sobre el ladrillo + polvo seco.
  * `0:09` Vibración grave de sismo + crujido de ladrillos abriéndose.
  * `0:16` Encaje metálico secuencial (4 clics firmes) al entrar las armaduras.
  * `0:33` Chasquido metálico seco al cortarse los estribos + fractura seca de piedra en `0:38`.
  * `0:53` Chorro abundante de agua → `1:03` siseo fino de evaporación → `1:14` crujido tenso al hincharse el óxido y agrietar el concreto.
  * `1:23` Zumbido breve del vibrador + *pop* limpio al cerrar la tapa.
  * `1:38` Pequeños chasquidos secos con cada grieta de la losa → `1:48` rociado suave de agua + clics rápidos del contador `DÍA 1 → DÍA 7` + tono ascendente al `100%`.

---

## 7. Respaldo técnico (verificación de datos)

* **Confinamiento con columnas y vigas:** Los muros de mampostería sin confinamiento estructural fallan por volteo y corte fuera del plano ante cargas sísmicas laterales.
* **Tubos en columnas:** Las normativas de concreto reforzado (ACI 318 / NTC) restringen severamente el área de ductos embebidos en columnas (generalmente ≤ 4% de la sección) y prohíben cortar estribos; un tubo de 4" en una columna residencial compromete el núcleo y el confinamiento sísmico.
* **Relación agua/cemento:** El exceso de agua aumenta la porosidad capilar, reduce la resistencia a compresión ($f'_c$) y permite el ingreso de humedad que detona la corrosión expansiva del acero de refuerzo.
* **Curado de 7 días:** El concreto endurece por hidratación química del cemento, no por secado; la pérdida prematura de agua causa retracción plástica (fisuras tempranas) y puede reducir su resistencia potencial cerca de la mitad.