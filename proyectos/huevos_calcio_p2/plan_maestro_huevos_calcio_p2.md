# PLAN MAESTRO EN 2 COMPUERTAS — `huevos_calcio_p2_v1`

> **Producción 3D Toon Editorial-Científico + Híbrido 2D (Parte 2)** sobre cómo **diferenciar los depósitos de calcio inofensivos** de otras marcas, bolitas y señales en la cáscara que **SÍ representan peligro real** (huevos de insecto, moho, grietas con bacterias y mal estado interno).
> **Conexión directa:** Arranca en continuidad visual desde el plano de la lupa del Beat 21–22 de `huevos_calcio_v1`.
> **Fuente única de límites duros:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json).

## Estado vivo automático *(0 tokens · pendiente de inicialización)*

> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=huevos_calcio_p2_v1` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=19-24`, `--visto=mp4`.

**Progreso:** **0/9 pasos listos**

| Hecho | ID | Paso | Evidencia real en disco |
| :--- | :--- | :--- | :--- |
| `[ ]` | C1.1 | Guion en frases cerradas y manifiesto (`proyecto.json` + `guion.json`) | pendiente (24 beats · ~120s) |
| `[ ]` | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | pendiente |
| `[ ]` | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | pendiente |
| `[ ]` | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería 3D/SVG + revisión visual en vivo | pendiente |
| `[ ]` | C2.1 | Tanda visual beats 1..6 + visión | pendiente |
| `[ ]` | C2.2 | Tanda visual beats 7..12 + visión | pendiente |
| `[ ]` | C2.3 | Tanda visual beats 13..18 + visión | pendiente |
| `[ ]` | C2.4 | Tanda visual beats 19..24 + visión | pendiente |
| `[ ]` | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | pendiente |

## 0. Ficha Editorial, Dirección de Arte y Reglas Técnicas Obligatorias

* **ID / Carpeta:** `huevos_calcio_p2_v1` · `proyectos/huevos_calcio_p2_v1/`
* **Duración objetivo:** `118 – 124 segundos` (24 beats · ~5.0s promedio · **100 % frases cerradas para TTS**).
* **Gancho inicial (Beat 1–2):** Continuidad directa desde la lupa roja sobre el huevo misterioso de la Parte 1; se enciende la luz y se revela el racimo geométrico sospechoso frente al calcio irregular.
* **Gancho de mitad de video (Beat 12 · ~50 %):** Ruptura de ritmo con *Dolly Zoom* + corte musical de 350 ms: *"pero el peligro más traicionero ni siquiera parece una bolita, y casi todos cometen un error fatal al lavarlo"*.
* **Disparadores de retención, guardados y comentarios:**
  * **Beat 4–6:** Desenmascaramiento del mito viral más común en redes (*bolitas idénticas en racimo = huevos de insecto, no calcio*).
  * **Beat 8–10:** Diferencia visual y táctil clara frente al moho/hongos.
  * **Beat 12–16:** El error de lavar huevos antes de guardarlos y el riesgo de grietas microscópicas.
  * **Beat 18–21:** Guía práctica en 3 pasos (*Vista, Tacto y Vaso/Plato*) con alto potencial de **Guardado**.
  * **Beat 23–24:** CTA de guardado/compartido + pregunta para comentarios.

### 0.1 Reglas Duras de Producción (NO NEGOCIABLES PARA EL LLM)

1. **Idioma 100 % en español:** Todos los nombres de archivos, clases, funciones, variables, estados y comentarios deben escribirse en español.
2. **Cero piezas fantasma azules:** Queda **estrictamente prohibido** usar `crearMaterialFantasma`, mallas holográficas azules o guías translúcidas tipo *blueprint* para anticipar dónde irá un objeto. Toda pieza aparece, se escala, se desliza o cambia de opacidad con materiales sólidos o vidrio limpio.
3. **Audio y SFX ligados a elementos animados:**
   * **Música oficial única:** `fondo_adictivo_v1` a **`-10 dB`** (no generar música nueva ni sustituirla). Aplicar corte limpio/silencio de 350 ms justo en la entrada del Beat 12 para acentuar el gancho intermedio.
   * **Regla de SFX:** Cada efecto de sonido debe dispararse exclusivamente desde el evento de animación del objeto 3D/2D (enfoque de lupa, compresión blanda, raspado de tiza, grieta, gota de agua, inmersión en vaso, caída al basurero), **NUNCA** anclado a palabras del guion de voz.
4. **Revisión visual en vivo obligatoria:** Antes de dar por buena cualquier pieza de `utileria3d/` o `utileria2d/` en C2.0, y tras cada tanda de 6 beats, el modelo **debe inspeccionar visualmente** la captura renderizada real para verificar proporciones, encuadre vertical (`1080x1920`), ausencia de solapamiento con subtítulos y legibilidad.

### 0.2 Dirección de Arte y Paleta de Color (Estética 3D Toon Editorial Luminoso)

Mantener la coherencia visual exacta con `huevos_calcio_v1` (**3D Toon Editorial Luminoso**, `MeshToonMaterial` + `Rim Light` en fresnel, nunca hiperrealista ni viscoso):

* **Escena Laboratorio Comparativo (Beats 1–12, 17–21):** Fondo degradado azul pizarra profundo `#121829` → `#090E1A` con luz cenital limpia.
* **Escena Micro Grieta / Agua (Beats 13–16):** Fondo azul acero húmedo `#102030` → `#09131E`.
* **Escena Cocina Segura / Cierre (Beats 22–24):** Fondo cálido editorial `#1A1E2E` → `#111420`.
* **Cáscara de Huevo Marrón:** Terracota cálido `#C67B48` (sano) y marrón apagado `#8F6040` (dañado).
* **Calcio Real (Seguro):** Marfil crema mate `#F4EFE6` + halo verde esmeralda `#2ECC71`.
* **Peligro 1 — Racimo de Insecto:** Crema uniforme perlado `#EFE5D1` + contorno rojo coral `#FF3B5C`.
* **Peligro 2 — Moho / Hongos:** Verde oliva mate `#6B8E4E` + volutas lima `#A3D977`.
* **Peligro 3 — Bacterias / Agua Contaminada:** Ámbar-rojo alerta `#FF5733` y cian agua `#38BDF8`.
* **Iluminación estándar:** 1 `DirectionalLight` cálida principal (`#FFF3E0`, `1.35`), 1 `HemisphereLight` (`#CFE8FF` / `#3A2B24`, `0.65`) y **Rim Light** (`#2ECC71` en seguro / `#FF3B5C` en peligro).

### 0.3 Reglas de Plano Secuencia, Cámara y Permanencia de Objetos

El proyecto corre sobre `@libreria/estadoEscena.js` (`crearGestorEscena`) con continuidad espacial estricta:

1. **Viaje de Escala Continuo:**
   * **Beat 1 → 2:** La cámara parte exactamente desde el lente de `lupaAnalisis3d.js` sobre el huevo sospechoso (retomando la Parte 1) y hace Pull-Back revelando el laboratorio comparativo.
   * **Beat 13 → 14:** Dolly-In continuo desde el grifo hacia la superficie porosa de la cáscara, pasando de macro cocina a micro poros.
   * **Beat 17 → 18:** Pull-Out fluido desde los poros hacia la mesa de cocina donde esperan los 3 elementos de la prueba definitiva.
2. **Mapa de Permanencia de Objetos (Zero Pop-in / Zero Teleport):**

| Objeto 3D | Nace en Beat | Transformaciones / Permanencia | Sale suavemente en Beat |
| :--- | :---: | :--- | :---: |
| `huevoCalcioPrincipal` (`huevoCalcio3d.js`) | 2 | Entra a la izquierda como referencia segura (2-3), se compara con el racimo (4-6), con el moho (8-10), recibe la prueba del dedo (19) y protagoniza el cierre (22-24). | Permanece hasta 24 |
| `huevoInsecto3d.js` + `lupaAnalisis3d.js` | 1 | Arranca bajo la lupa (1-2), se desplaza a la derecha (3), muestra su patrón geométrico hexagonal y textura blanda (4-6), sale a la derecha (7). | 7 (deslizamiento derecha) |
| `huevoMoho3d.js` | 7 | Entra desde la derecha con manchas algodonosas y humedad (7-10), cae hacia `boteBasura3d.js` (11). | 11 (caída al bote) |
| `boteBasura3d.js` | 11 | Recibe los huevos descartados (11 y 16) y se retira lateralmente. | 12 / 17 |
| `huevoGrietaAgua3d.js` + `chorroAgua3d.js` | 12 | Protagoniza el Dolly Zoom del gancho intermedio (12), recibe el chorro de agua que arrastra la cutícula protectora (13-14), muestra poros y bacterias entrando por grieta (15-16). | 17 (deslizamiento izquierda) |
| `dedoGuia3d.js` | 5 | Presiona suavemente el racimo blando (5), luego regresa para la prueba de tiza en el calcio real (19). | 6 / 20 |
| `vasoAgua3d.js` | 20 | Entra al centro-derecha para la prueba de frescura (huevo hundido vs. huevo flotando) (20-21). | 22 (deslizamiento derecha) |

## 1. Catálogo Detallado de Recursos Gráficos a Diseñar (Compuerta C2.0)

> **Instrucción para el LLM:** Reutilizar la base estética de `huevos_calcio_v1` y construir módulos limpios en `utileria3d/` y `utileria2d/`. **Revisar visualmente en vivo cada pieza nueva antes de ensamblar las tandas.**

### A. Utilería 3D Procedural (`utileria3d/`)

1. **`huevoCalcio3d.js`** *(Reutilizado de Parte 1 — Referencia Segura)*
   * Huevo marrón `#C67B48` con gránulos irregulares de calcio `#F4EFE6` de distintos tamaños y forma asimétrica, textura mate tipo tiza.

2. **`huevoInsecto3d.js` + `lupaAnalisis3d.js`** *(Peligro 1)*
   * **Geometría:** Huevo marrón estándar con un parche compacto de 48 esferas **perfectamente idénticas**, lisas, levemente brillantes y ordenadas en rejilla hexagonal geométrica (`#EFE5D1`).
   * **Deformación blanda:** Al tocarlo `dedoGuia3d.js` en el Beat 5, el racimo se aplasta ligeramente (`scale.z: 1.0 → 0.72`) demostrando consistencia blanda/gelatinosa (contraste total con el calcio duro).
   * **Lupa:** Aro metálico oscuro `#2B303A` con aro de alerta rojo coral `#FF3B5C`.
   * **SFX ligado:** `escaneo_alerta_doble` al enfocar la lupa; `presion_blanda_suave` al comprimirse el racimo.

3. **`huevoMoho3d.js`** *(Peligro 2)*
   * **Geometría:** Huevo marrón apagado `#8F6040` con 3 parches de moho estilizado (cúmulos de micro-esferas suaves verde oliva `#6B8E4E` + pequeños filamentos cortos radiales tipo pelusa toon) y 3 volutas sinuosas de olor (`TubeGeometry` verde lima `#A3D977` ascendiendo).
   * **SFX ligado:** `alerta_grave_corta` al encenderse los parches de moho.

4. **`huevoGrietaAgua3d.js` + `chorroAgua3d.js`** *(Peligro 3 — Error de Lavado y Grietas)*
   * **Huevo con cutícula:** Huevo marrón con una fina capa exterior brillante sutil (`cuticula`) que se desvanece al caerle el chorro estilizado de agua (`chorroAgua3d.js` en cian `#38BDF8` con gotas toon).
   * **Vista Micro de Grieta (Beat 15–16):** Placa curva de cáscara en corte transversal sólido con una grieta en zigzag y pequeños poros por donde ingresan 30 partículas rojas redondeadas (`bacteriasToon` en `#FF3B5C`).
   * **SFX ligado:** `agua_grifo_suave` al caer el chorro; `grieta_micro_clic` al abrirse la fisura.

5. **`dedoGuia3d.js`** *(Reutilizado de Parte 1)*
   * Dedo índice estilizado toon para tocar el racimo blando (Beat 5) y raspar el calcio duro soltando `polvoTiza` (Beat 19).

6. **`boteBasura3d.js`** *(Reutilizado de Parte 1)*
   * Cilindro grafito con tapa abisagrada para descartar los huevos peligrosos (Beats 11 y 16).
   * **SFX ligado:** `tapa_basura_clic` + `caida_basura_suave`.

7. **`vasoAgua3d.js`** *(Prueba Final de Frescura — Beats 20–21)*
   * **Geometría:** Vaso cilíndrico alto de vidrio limpio (`MeshPhysicalMaterial` transparente limpio, nunca azul fantasma) lleno al 80 % de agua clara `#BEE9FF`. Contiene dos estados o dos vasos en paralelo: huevo fresco acostado en el fondo (verde `#2ECC71`) vs. huevo viejo flotando en la superficie (rojo `#FF3B5C`).
   * **SFX ligado:** `chapoteo_agua_suave` al sumergirse el huevo.

### B. Overlays 2D SVG (`@libreria/capas2d.js` + `utileria2d/`)

> **Zona segura vertical (`1080x1920`):** Mantener textos y paneles entre `Y = 180px` y `Y = 1380px`.

1. `etiqueta_parte_2.svg`: Pastilla superior limpia de arranque (`PARTE 2 · ¿CALCIO O PELIGRO?`).
2. `comparativa_insecto.svg`: Dos badges paralelos (`IRREGULAR = CALCIO` en verde vs. `IDÉNTICAS EN RACIMO = INSECTO` en rojo).
3. `alerta_moho.svg`: Banner rojo coral (`PELIGRO 2 · MOHO Y HUMEDAD`).
4. `panel_gancho_mitad.svg`: Tarjeta de tensión para el Beat 12 (`EL ERROR MÁS COMÚN AL LAVARLOS`).
5. `alerta_grietas.svg`: Etiqueta roja (`PELIGRO 3 · GRIETAS Y BACTERIAS`).
6. `checklist_3_pasos.svg`: Tarjeta limpia de alto valor para guardar (`REGLA DE LOS 3 PASOS: 1. VISTA · 2. TACTO · 3. AGUA`).
7. `cta_guardar_p2.svg`: Pill inferior cálida (`GUARDA ESTA GUÍA PARA TU COCINA`) + tarjetas de cierre (`✅ YA SÉ DIFERENCIARLOS` vs `👀 ME SALVASTE DE UNO`).

## 2. Escaleta Cinematográfica Detallada (24 Beats · 100 % Frases Cerradas)

> **Nota crítica para el LLM:** Cada beat contiene **una sola oración completa y cerrada** para entonación natural en TTS. Música única: `fondo_adictivo_v1` a **`-10 dB`**. Todos los SFX están ligados al evento animado indicado en cada beat.

### TANDA 1 — Conexión Directa y Peligro 1: Huevos de Insecto (Beats 1 a 6 · 0:00–0:30)

* **Beat 1 (0:00–0:05) · Gancho en Continuidad desde Parte 1:**
  * *Voz:* «Esta es la parte dos: no todas las bolitas que aparecen en un huevo son calcio inofensivo.»
  * *Cámara y Plano Secuencia:* Plano macro exacto retomando la lente de `lupaAnalisis3d.js` sobre `huevoInsecto3d.js`. La luz se enciende progresivamente revelando el racimo geométrico.
  * *Escena 3D + 2D:* Entra `etiqueta_parte_2.svg` en el tercio superior.
  * *SFX (ligado a animación):* `escaneo_alerta_doble` al encenderse el foco de la lupa.

* **Beat 2 (0:05–0:10) · Presentación del Duelo Visual:**
  * *Voz:* «Algunas señales se parecen tanto al calcio que confunden a cualquiera, pero sí representan un riesgo real.»
  * *Cámara y Plano Secuencia:* Pull-Back suave retirando la lupa a un costado y dejando a `huevoCalcioPrincipal` a la izquierda (`x = -0.72`) y a `huevoInsecto3d.js` a la derecha (`x = +0.72`).
  * *Escena 3D + 2D:* Rim Light verde en el huevo izquierdo y rojo coral en el derecho.
  * *SFX (ligado a animación):* `deslizar_comparativa` al posicionarse ambos huevos.

* **Beat 3 (0:10–0:15) · El Primer Engaño Viral (Racimos Uniformes):**
  * *Voz:* «El primer engaño es el más viral en redes: bolitas perfectamente redondas, del mismo tamaño y pegadas en racimo.»
  * *Cámara y Plano Secuencia:* Dolly-In hacia `huevoInsecto3d.js` con órbita suave de `25°` destacando la simetría artificial del racimo hexagonal.
  * *Escena 3D + 2D:* Entra `comparativa_insecto.svg` señalando el patrón uniforme.
  * *SFX (ligado a animación):* `pop_suave_cta` al aparecer las etiquetas comparativas.

* **Beat 4 (0:15–0:20) · Qué Son Realmente:**
  * *Voz:* «El calcio real siempre es irregular y desordenado, pero un racimo tan perfecto suele ser una puesta de huevos de insecto.»
  * *Cámara y Plano Secuencia:* Split visual rápido comparando en primer plano el parche desordenado de `huevoCalcioPrincipal` frente a la rejilla perfecta de `huevoInsecto3d.js`.
  * *Escena 3D + 2D:* Pulso verde en el calcio irregular y pulso rojo en el racimo geométrico.
  * *SFX (ligado a animación):* `alerta_grave_corta` al parpadear el marco rojo del racimo.

* **Beat 5 (0:20–0:25) · Diferencia al Tacto (Blando vs. Duro):**
  * *Voz:* «Además, esas bolitas se sienten blandas, lisas o se aplastan fácil, a diferencia del calcio que es duro como tiza.»
  * *Cámara y Plano Secuencia:* Primer plano lateral de `huevoInsecto3d.js`.
  * *Escena 3D + 2D:* Entra `dedoGuia3d.js` y presiona suavemente el racimo, provocando una deformación blanda visible (`scale.z → 0.72`).
  * *SFX (ligado a animación):* `presion_blanda_suave` en el instante de contacto del dedo.

* **Beat 6 (0:25–0:30) · Veredicto del Peligro 1:**
  * *Voz:* «Si ves un racimo así de uniforme y blando, no lo raspas ni lo cocinas: deséchalo de inmediato.»
  * *Cámara y Plano Secuencia:* `dedoGuia3d.js` se retira; `huevoInsecto3d.js` se desliza hacia la derecha saliendo de cuadro con una marca roja de descarte.
  * *Escena 3D + 2D:* Sale `comparativa_insecto.svg`.
  * *SFX (ligado a animación):* `deslizar_suave` al salir el huevo descartado.

### TANDA 2 — Peligro 2: Moho y el Gancho de Mitad de Video (Beats 7 a 12 · 0:30–1:00)

* **Beat 7 (0:30–0:35) · Entrada del Peligro 2 (Moho):**
  * *Voz:* «La segunda señal peligrosa que muchos confunden con parches de calcio son las manchas de moho.»
  * *Cámara y Plano Secuencia:* Por la derecha entra suavemente `huevoMoho3d.js` girando para mostrar sus manchas verde oliva y blancas algodonosas.
  * *Escena 3D + 2D:* Entra `alerta_moho.svg` (`PELIGRO 2 · MOHO Y HUMEDAD`).
  * *SFX (ligado a animación):* `alerta_grave_corta` al posicionarse `huevoMoho3d.js`.

* **Beat 8 (0:35–0:40) · Cómo Reconocer el Moho:**
  * *Voz:* «A diferencia del calcio seco y mineral, el moho tiene textura peluda, polvorienta o un tono verdoso y oscuro.»
  * *Cámara y Plano Secuencia:* Dolly-In rasante sobre el parche de moho de `huevoMoho3d.js` mostrando los micro-filamentos toon y las volutas de olor.
  * *Escena 3D + 2D:* Contraste lateral con `huevoCalcioPrincipal` desenfocado a la izquierda.
  * *SFX (ligado a animación):* `whoosh_macro_suave` en el acercamiento rasante.

* **Beat 9 (0:40–0:45) · Por Qué Aparece el Moho:**
  * *Voz:* «Suele aparecer cuando los huevos se guardan en sitios húmedos o sufren cambios bruscos de temperatura que generan condensación.»
  * *Cámara y Plano Secuencia:* Órbita de `40°` alrededor de `huevoMoho3d.js` mientras aparecen gotitas sutiles de condensación sobre su superficie.
  * *Escena 3D + 2D:* Iluminación ligeramente más fría y húmeda sobre el huevo dañado.
  * *SFX (ligado a animación):* `gota_condensacion_suave` al formarse las gotitas en la cáscara.

* **Beat 10 (0:45–0:50) · El Peligro Invisible Interno:**
  * *Voz:* «El problema es que la cáscara tiene miles de poros invisibles por donde esos hongos pueden entrar al interior.»
  * *Cámara y Plano Secuencia:* Zoom sutil hacia la superficie de `huevoMoho3d.js` revelando puntitos oscuros porosos absorbiendo el tono verde hacia adentro.
  * *Escena 3D + 2D:* Pequeño destello rojo de advertencia recorriendo la cáscara.
  * *SFX (ligado a animación):* `pulso_alerta_suave` al iluminarse los poros.

* **Beat 11 (0:50–0:55) · Descarte sin Dudar:**
  * *Voz:* «Por eso, si ves manchas peludas o percibes olor a humedad, no intentes lavarlo y tíralo a la basura.»
  * *Cámara y Plano Secuencia:* Paneo acompañando a `huevoMoho3d.js` que cae directamente dentro de `boteBasura3d.js` (que entra por la derecha abriendo y cerrando su tapa).
  * *Escena 3D + 2D:* Sale `alerta_moho.svg`.
  * *SFX (ligado a animación):* `tapa_basura_clic` + `caida_basura_suave` exactos al caer el huevo.

* **Beat 12 (0:55–1:01) · GANCHO DE MITAD DE VIDEO (El Error Fatal al Lavarlos):**
  * *Voz:* «Pero espera: el peligro más traicionero ni siquiera tiene bolitas, y casi todos lo provocan por un error al lavar los huevos.»
  * *Cámara y Plano Secuencia:* **Dolly Zoom (Efecto Vértigo)** de `0.8s` sobre `huevoGrietaAgua3d.js` que entra al centro mientras `boteBasura3d.js` sale.
  * *Escena 3D + 2D:* El Rim Light vira a rojo coral `#FF3B5C`. Entra `panel_gancho_mitad.svg` (`EL ERROR MÁS COMÚN AL LAVARLOS`).
  * *SFX (ligado a animación):* Corte seco de `fondo_adictivo_v1` durante `350 ms` + `pulso_tension_grave` ligado al pico del Dolly Zoom.

### TANDA 3 — Peligro 3: Lavado Prematuro, Grietas y Bacterias (Beats 13 a 18 · 1:01–1:32)

* **Beat 13 (1:01–1:06) · La Capa Protectora Natural:**
  * *Voz:* «Cada huevo trae una capa natural invisible llamada cutícula que bloquea el paso de bacterias hacia el interior.»
  * *Cámara y Plano Secuencia:* Órbita limpia de `35°` alrededor de `huevoGrietaAgua3d.js` mostrando un sutil brillo perlado uniforme recubriendo toda la cáscara.
  * *Escena 3D + 2D:* Sale `panel_gancho_mitad.svg`. Iluminación limpia azul acero.
  * *SFX (ligado a animación):* `brillo_pulido_suave` al destacarse la cutícula protectora.

* **Beat 14 (1:06–1:11) · Qué Pasa si lo Lavas Antes de Guardarlo:**
  * *Voz:* «Si lavas los huevos apenas llegas del mercado y los guardas así, eliminas esa barrera y abres la puerta a la contaminación.»
  * *Cámara y Plano Secuencia:* Entra `chorroAgua3d.js` desde arriba bañando a `huevoGrietaAgua3d.js`; al contacto del agua, el brillo de la cutícula se desvanece por completo.
  * *Escena 3D + 2D:* Dolly-In hacia la cáscara mojada y expuesta.
  * *SFX (ligado a animación):* `agua_grifo_suave` sincronizado a la caída del chorro.

* **Beat 15 (1:11–1:16) · Grietas Microscópicas y Bacterias:**
  * *Voz:* «Lo mismo ocurre si la cáscara tiene grietas, aunque sean diminutas, porque permiten que entren bacterias como la salmonela.»
  * *Cámara y Plano Secuencia:* **Plano secuencia Dolly-In** hacia la superficie de `huevoGrietaAgua3d.js`, revelando el corte transversal de una grieta física por donde se cuelan `bacteriasToon` rojas `#FF3B5C`.
  * *Escena 3D + 2D:* Entra `alerta_grietas.svg` (`PELIGRO 3 · GRIETAS Y BACTERIAS`).
  * *SFX (ligado a animación):* `grieta_micro_clic` al abrirse la fisura en pantalla.

* **Beat 16 (1:16–1:21) · Regla de Oro del Lavado:**
  * *Voz:* «Así que guarda los huevos secos, lávalos solo justo antes de cocinarlos y descarta cualquiera que venga roto.»
  * *Cámara y Plano Secuencia:* Pull-Out saliendo de la grieta; el huevo agrietado cae en `boteBasura3d.js` mientras el chorro se detiene.
  * *Escena 3D + 2D:* Sale `alerta_grietas.svg`.
  * *SFX (ligado a animación):* `tapa_basura_clic` + `caida_basura_suave`.

* **Beat 17 (1:21–1:26) · Transición a la Regla de los 3 Pasos:**
  * *Voz:* «Para que nunca vuelvas a dudar en tu cocina, aplica siempre esta regla rápida de tres pasos.»
  * *Cámara y Plano Secuencia:* Pull-Out editorial dejando el centro despejado; entra `huevoCalcioPrincipal` iluminado cálidamente.
  * *Escena 3D + 2D:* Entra `checklist_3_pasos.svg` en el tercio superior (`REGLA DE LOS 3 PASOS`).
  * *SFX (ligado a animación):* `pop_suave_cta` al desplegarse la tarjeta.

* **Beat 18 (1:26–1:32) · Paso 1 — Vista (Forma y Color):**
  * *Voz:* «Paso uno, la vista: el calcio es irregular y del color de la cáscara, sin grietas ni manchas peludas.»
  * *Cámara y Plano Secuencia:* Órbita cercana de `45°` alrededor de `huevoCalcioPrincipal` con un destello verde esmeralda `#2ECC71` validando su superficie.
  * *Escena 3D + 2D:* Se resalta `1. VISTA` en `checklist_3_pasos.svg`.
  * *SFX (ligado a animación):* `confirmacion_positiva` al iluminarse el paso 1.

### TANDA 4 — Pasos 2 y 3, Veredicto Final y Cierre Viral (Beats 19 a 24 · 1:32–2:02)

* **Beat 19 (1:32–1:38) · Paso 2 — Tacto (Duro y Seco):**
  * *Voz:* «Paso dos, el tacto: pasa el dedo suavemente y confirma que sea duro y seco como tiza, nunca blando ni baboso.»
  * *Cámara y Plano Secuencia:* Primer plano de `huevoCalcioPrincipal`.
  * *Escena 3D + 2D:* Entra `dedoGuia3d.js` raspando los gránulos de calcio y liberando una nubecita de `polvoTiza` blanco seco. Se resalta `2. TACTO` en `checklist_3_pasos.svg`.
  * *SFX (ligado a animación):* `raspadura_tiza_lija` sincronizado al pase del dedo.

* **Beat 20 (1:38–1:44) · Paso 3 — El Vaso de Agua:**
  * *Voz:* «Paso tres, si aún dudas de su frescura, ponlo en un vaso con agua: si se hunde está bueno, si flota descártalo.»
  * *Cámara y Plano Secuencia:* Paneo hacia la derecha donde entra `vasoAgua3d.js` mostrando un huevo sano hundido en el fondo (halo verde) frente a uno viejo flotando arriba (halo rojo).
  * *Escena 3D + 2D:* Se resalta `3. AGUA` en `checklist_3_pasos.svg`.
  * *SFX (ligado a animación):* `chapoteo_agua_suave` al sumergirse el huevo en el vaso.

* **Beat 21 (1:44–1:50) · El Filtro Final al Abrirlo:**
  * *Voz:* «Y como último seguro, ábrelo siempre en un plato aparte: si huele normal y la yema luce firme, disfrútalo tranquilo.»
  * *Cámara y Plano Secuencia:* `vasoAgua3d.js` se desliza suavemente a la derecha; el huevo sano luce impecable con iluminación cálida de cocina.
  * *Escena 3D + 2D:* Sale `checklist_3_pasos.svg` con un check verde completo.
  * *SFX (ligado a animación):* `confirmacion_positiva` al completarse los 3 pasos.

* **Beat 22 (1:50–1:55) · Resumen de Poder:**
  * *Voz:* «Ahora ya sabes distinguir un simple depósito de calcio inofensivo de una verdadera señal de peligro.»
  * *Cámara y Plano Secuencia:* Plano medio heroico de `huevoCalcioPrincipal` girando suavemente en luz cálida dorada.
  * *Escena 3D + 2D:* Contorno verde esmeralda limpio y sereno.
  * *SFX (ligado a animación):* `brillo_pulido_suave`.

* **Beat 23 (1:55–2:00) · CTA de Guardado y Compartido:**
  * *Voz:* «Guarda este video para tener esta guía a mano y compártelo con quien cocina en casa.»
  * *Cámara y Plano Secuencia:* `Crane Up` suave manteniendo el huevo centrado en el tercio medio.
  * *Escena 3D + 2D:* Entra `cta_guardar_p2.svg` (`GUARDA ESTA GUÍA PARA TU COCINA`) con rebote elástico.
  * *SFX (ligado a animación):* `pop_suave_cta` al aparecer la tarjeta.

* **Beat 24 (2:00–2:05) · CTA de Comentarios + Cierre:**
  * *Voz:* «Cuéntame en los comentarios: ¿alguna vez te tocó lavar los huevos antes de guardarlos o ya conocías este truco?»
  * *Cámara y Plano Secuencia:* Órbita levísima en bucle (`±4°`) manteniendo la escena viva hasta el cierre.
  * *Escena 3D + 2D:* Entran flotando las dos tarjetas de cierre (`✅ YA LO SABÍA` vs `😱 YO LOS LAVABA`). Fade out limpio de `fondo_adictivo_v1` en los últimos `800 ms`.
  * *SFX (ligado a animación):* `pop_doble_opcion` al desplegarse ambas opciones.

## 3. Compuerta 1 — Guion, Audio Frase por Frase, Anclas y QA

1. `npm.cmd run pre:vuelo -- --proyecto=huevos_calcio_p2_v1`
2. `npm.cmd run audio -- --proyecto=huevos_calcio_p2_v1`
3. `npm.cmd run anclas:palabras -- --proyecto=huevos_calcio_p2_v1`
4. `node scripts/auditoria_qa.mjs --proyecto=huevos_calcio_p2_v1 --solo-guion-audio`

## 4. Compuerta 2 — Utilería 3D/2D, Revisión en Vivo y Tandas de 6 Beats (`1-6`, `7-12`, `13-18`, `19-24`)

* Generar primero los 7 módulos de `utileria3d/` y los 7 SVGs de `utileria2d/` (C2.0) e **inspeccionar visualmente en vivo cada elemento nuevo** antes de ensamblar la línea de tiempo.
* Auditar cada tanda con `npm.cmd run ver:beats -- --proyecto=huevos_calcio_p2_v1 --beats=A..B`, inspeccionar `salida/huevos_calcio_p2_v1/ver_beats.png` visualmente y aprobar con `node scripts/estado_plan.mjs --proyecto=huevos_calcio_p2_v1 --visto=A-B`.

## 5. Cierre, Auditoría de Audio, Mezcla Pro y Render Final

* `npm.cmd run pre:vuelo -- --proyecto=huevos_calcio_p2_v1`
* `npm.cmd run qa -- --proyecto=huevos_calcio_p2_v1`
* `npm.cmd run auditar:audio -- --proyecto=huevos_calcio_p2_v1`
* `npm.cmd run mezcla:pro -- --proyecto=huevos_calcio_p2_v1 --publicar`
* `npm.cmd run render:rapido -- --proyecto=huevos_calcio_p2_v1`
* `npm.cmd run tokens:runs` y `npm.cmd run aprendizajes`