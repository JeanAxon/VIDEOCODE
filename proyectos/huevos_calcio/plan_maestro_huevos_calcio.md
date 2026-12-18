# PLAN MAESTRO EN 2 COMPUERTAS — `huevos_calcio_v1`

> **Producción 3D Toon Editorial-Científico + Híbrido 2D** sobre el fenómeno de los **depósitos de calcio en la cáscara de los huevos** (qué son, cómo se forman dentro de la gallina, sus dos causas principales y avance/gancho hacia la **Parte 2** sobre cómo diferenciarlos de riesgos reales).
> **Fuente única de límites duros:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json).

## Estado vivo automático *(0 tokens · pendiente de inicialización)*

> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=huevos_calcio_v1` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=19-24`, `--visto=mp4`.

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

---

## 0. Ficha Editorial, Dirección de Arte y Reglas Técnicas Obligatorias

* **ID / Carpeta:** `huevos_calcio_v1` · `proyectos/huevos_calcio_v1/`
* **Duración objetivo:** `118 – 124 segundos` (24 beats · ~5.0s promedio · **100 % frases cerradas para TTS**).
* **Gancho inicial (Beat 1–2):** Plano macro hipnótico de los gránulos de calcio sobre el huevo girando en su cartón, corte hacia el basurero y congelado brusco con sello `NO LO TIRES`.
* **Gancho de mitad de video (Beat 12 · ~50 %):** Ruptura de ritmo con *Dolly Zoom* + viraje lumínico: *"esas marcas cuentan una historia oculta sobre la gallina, y al final te advierto sobre algo parecido que sí es peligroso"*.
* **Disparadores de retención, compartidos, seguidores y comentarios:**
  * **Beat 3:** Validación inmediata de reacciones reales en redes (*hongo / tripofobia / pobrecitas las gallinas*).
  * **Beat 12:** Doble bucle abierto (historia de la gallina + advertencia final).
  * **Beat 18–19:** Valor práctico inmediato (*prueba rápida del dedo: duro y seco como tiza* + huevo al sartén).
  * **Beat 20–22:** **Gancho directo a la Parte 2** mostrando bajo lupa una silueta/adelanto de bolitas sospechosas que sí pueden ser peligrosas, invitando a seguir la cuenta y comentar `PARTE 2`.
  * **Beat 23–24:** CTA de compartido familiar + pregunta polarizante (`🍳 ME LO COMO` vs `😱 ME GANA LA TRIPOFOBIA`).

### 0.1 Reglas Duras de Producción (NO NEGOCIABLES PARA EL LLM)

1. **Idioma 100 % en español:** Todos los nombres de archivos, clases, funciones, variables, estados y comentarios deben escribirse en español.
2. **Cero piezas fantasma azules:** Queda **estrictamente prohibido** usar `crearMaterialFantasma`, mallas holográficas azules o guías translúcidas tipo *blueprint* para anticipar dónde irá un objeto. Toda pieza aparece, se escala, se desliza o cambia de opacidad con materiales sólidos o vidrio/membrana orgánica limpia.
3. **Audio y SFX ligados a elementos animados:**
   * **Música oficial única:** `fondo_adictivo_v1` a **`-10 dB`** (no generar música nueva ni sustituirla). Aplicar corte limpio/silencio de 350 ms justo en la entrada del Beat 12 para acentuar el gancho intermedio.
   * **Regla de SFX:** Cada efecto de sonido debe dispararse exclusivamente desde el evento de animación del objeto 3D/2D (impacto de tapa, ruptura de cáscara, entrada de burbuja, ráfaga de partículas, raspado del dedo, giro de lupa, caída al sartén), **NUNCA** anclado a palabras del guion de voz.
4. **Revisión visual en vivo obligatoria:** Antes de dar por buena cualquier pieza de `utileria3d/` o `utileria2d/` en C2.0, y tras cada tanda de 6 beats, el modelo **debe inspeccionar visualmente** la captura renderizada real para verificar proporciones, encuadre vertical (`1080x1920`), ausencia de solapamiento con subtítulos y legibilidad.

### 0.2 Dirección de Arte y Paleta de Color (Estética 3D Toon Editorial Luminoso)

El tema puede disparar repulsión si se renderiza hiperrealista o viscoso. Usar **estética 3D Toon Editorial Luminoso** (`MeshToonMaterial` con rampa de 3 tonos `gradientMap` + `Rim Light` / contraluz en fresnel + sombras suaves estilizadas):

* **Escena Macro Cocina / Editorial (Beats 1–5, 11–12, 18–24):** Fondo degradado azul pizarra cálido `#141B2D` → `#0B101E` con iluminación cenital acogedora.
* **Escena Micro Interior del Ave (Beats 6–10):** Fondo orgánico cálido limpio (NO visceral/sangriento): degradado terracota-ciruela suave `#3A1924` → `#1E0C16`.
* **Escena Granja Estilizada (Beats 13–17):** Fondo amanecer suave `#232B3E` → `#3D2E3A` con luz dorada lateral.
* **Cáscara de Huevo Marrón:** Terracota cálido `#C67B48` (con moteado sutil procedural `#9E5A31`).
* **Depósitos de Calcio:** Marfil crema mate `#F4EFE6` con micro-sombra `#D8CEBE` (textura visual de tiza/piedra caliza, nunca gelatinosa).
* **Yema / Acento Positivo / Energía:** Amarillo huevo luminoso `#FFB703`.
* **Seguro / Comestible:** Verde esmeralda `#2ECC71`.
* **Alerta / Misterio Parte 2 / Estrés:** Rojo coral neón `#FF3B5C`.
* **Iluminación estándar por escena:** 1 `DirectionalLight` cálida principal (`#FFF3E0`, intensidad `1.35`), 1 `HemisphereLight` de relleno (`#CFE8FF` / `#3A2B24`, intensidad `0.65`) y **Rim Light** (`#FFE3B3` en modo seguro / `#FF3B5C` en modo alerta) obligatorio en el contorno del huevo y la gallina.

### 0.3 Reglas de Plano Secuencia, Cámara y Permanencia de Objetos

El proyecto corre sobre `@libreria/estadoEscena.js` (`crearGestorEscena`) bajo estas reglas de continuidad espacial:

1. **Viaje de Escala Continuo (Macro Cocina → Micro Glándula → Meso Granja → Macro Cocina/Misterio Parte 2):**
   * Las transiciones de cámara usan interpolación `smoothstep` o `CatmullRomCurve3` (sin cortes secos injustificados, excepto el *Match Cut* del Beat 5→6 y el choque de ritmo del Beat 12).
   * **Beat 5 → 6 (Macro a Micro):** Dolly-In continuo hacia el borde fracturado de la cáscara en `platoCocina3d.js`; al ocupar el 100 % del encuadre, el plano interior abre suavemente dentro de `conductoUterino3d.js`.
   * **Beat 12 → 13 (Alerta a Granja):** Pull-Back continuo revelando que el huevo con calcio descansa en el nido bajo `siluetaGallina3d.js`.
   * **Beat 17 → 18 (Granja a Cocina):** El huevo en el nido permanece fijo en pantalla mientras el nido y la gallina se desvanecen atrás y el fondo gira a la mesa editorial.
2. **Mapa de Permanencia de Objetos (Zero Pop-in / Zero Teleport):**

| Objeto 3D | Nace en Beat | Transformaciones / Permanencia | Sale suavemente en Beat |
| :--- | :---: | :--- | :---: |
| `huevoCalcioPrincipal` (`huevoCalcio3d.js`) | 1 | Gira en cartón (1), sube al basurero (2), pivotea con comentarios (3), se duplica en variantes (4), baja al plato y se abre (5), reaparece como huevo seguro (11-12), recibe prueba del dedo (18), cae al sartén (19), reaparece a la izquierda frente al huevo misterioso (20-21) y acompaña cierre (22-24). | Permanece hasta 24 |
| `cartonHuevos3d.js` | 1 | Base física en mesa (1), desciende suavemente al elevarse el huevo (2). | 2 (deslizamiento abajo) |
| `boteBasura3d.js` | 2 | Entra desde margen derecho inferior con tapa abriéndose (2), se retira a la derecha (3). | 3 (deslizamiento derecha) |
| `variantesCalcio` (`huevoCalcio3d.js` x2) | 4 | Emergen en arco detrás del huevo principal (modo `costra_parche` y `salpicado`) y se repliegan al bajar al plato. | 5 (escala suave a 0) |
| `platoCocina3d.js` + `huevoPartido3d.js` | 5 | Reciben el huevo principal; la cámara entra por la cáscara hacia el Beat 6. | 6 (cruce de cámara) |
| `conductoUterino3d.js` + `particulaCalcio3d.js` | 6 | Enjambre continuo de 180 partículas de calcio (`InstancedMesh`) que rodea `huevoEnFormacion3d.js` (6-10) y se reutiliza en transparencia dentro de la gallina (15). | 11 (Pull-Out) / reutilizado en 15 |
| `siluetaGallina3d.js` | 13 | Gallina estilizada en su nido (13), recibe ondas de estrés (14), baja opacidad de su capa externa a `0.28` (vidrio cálido limpio, NO azul fantasma) para mostrar el huevo retenido (15), recibe reloj de edad (16), se aparta en desenfoque (17). | 18 (desvanecimiento atrás) |
| `sarten3d.js` | 19 | Entra desde abajo recibiendo el huevo sano (19), se desplaza suavemente al fondo al entrar el adelanto de la Parte 2 (20). | 20 (deslizamiento abajo) |
| `huevoMisterioParte23d.js` + `lupaAnalisis3d.js` | 20 | Entra desde la derecha en contraluz rojo coral con manchas/racimos en semipenumbra (20), la lupa se acerca generando intriga con signo `?` (21-22), retrocede suavemente en el cierre (23-24). | Permanece hasta 24 |

---

## 1. Catálogo Detallado de Recursos Gráficos a Diseñar (Compuerta C2.0)

> **Instrucción para el LLM:** Diseñar cada módulo con geometría procedural limpia en Three.js (`utileria3d/`) y SVGs vectoriales nítidos (`utileria2d/`). **Revisar visualmente en vivo cada pieza antes de integrarla en escenas.**

### A. Utilería 3D Procedural (`utileria3d/`)

1. **`huevoCalcio3d.js`** *(Protagonista — 3 modos: `granulos`, `costra_parche`, `salpicado`)*
   * **Geometría del huevo:** `LatheGeometry` con perfil matemático ovalado asimétrico (altura `1.45`, radio ecuatorial `0.56`, polo superior más estrecho, 48 segmentos). Pivote en el centro geométrico `(0, 0, 0)`.
   * **Depósitos de calcio:** `InstancedMesh` de 120 a 260 micro-esferas/poliedros irregulares (`IcosahedronGeometry(0.018, 1)` con ruido de escala no uniforme `0.6..1.8`) proyectados exactamente sobre la normal de la superficie del huevo. En modo `costra_parche`, agrupar discos aplanados superpuestos (`scale.z = 0.25`) formando placas irregulares tipo mapa/costra.
   * **Material:** `MeshToonMaterial` terracota `#C67B48` + textura canvas procedural de poros finos; calcio en `#F4EFE6` mate sin brillo especular.
   * **Método obligatorio:** `actualizarEstado({ progresoDeposito, rotacionY, pulsoSeguro })` y `desprenderPolvo(cantidad)` para el Beat 18.

2. **`cartonHuevos3d.js`**
   * **Geometría:** Bandeja estilizada de 6 cavidades (`2x3`) construida con malla procedural deformada suavemente + 5 huevos lisos de apoyo en las cavidades traseras (el frontal queda libre para `huevoCalcioPrincipal`).
   * **Material:** Cartón prensado toon `#C9B8A3` con sombreado suave.

3. **`boteBasura3d.js`**
   * **Geometría:** Cilindro cónico estilizado (`CylinderGeometry` + borde redondeado `TorusGeometry`) con tapa abisagrada en el eje trasero (`pivoteTapa.rotation.x` de `0` a `-1.1 rad`).
   * **Material:** Gris grafito toon `#343D4B` con aro superior metálico mate `#6C7A89`.
   * **SFX ligado:** Al abrir la tapa (`tapaAbierta === true`) dispara `tapa_basura_clic`; al frenar el huevo en el borde dispara `freno_impacto`.

4. **`platoCocina3d.js` + `huevoPartido3d.js`**
   * **Plato:** `LatheGeometry` blanco porcelana `#F8F9FA` con ribete sutil `#DDE3EA` (diámetro `2.6`).
   * **Huevo partido:** Dos cascarones sólidos con grosor real (borde dentado irregular en la fractura, interior blanco `#FFFDF8` y exterior `#C67B48` con calcio). Clara translúcida brillante (`#FFFDF5`, opacidad `0.85`) + yema abombada vibrante (`#FFB703` con brillo especular blanco limpio).
   * **SFX ligado:** Al separarse las dos mitades (`progresoApertura > 0.15`) dispara `cascara_crack` + `caida_yema_suave`.

5. **`conductoUterino3d.js` + `particulaCalcio3d.js`**
   * **Conducto:** Túnel orgánico estilizado (`TubeGeometry` invertida `BackSide` de radio `2.4`, longitud `14`, con anillos musculares suaves). Paleta cálida editorial `#5C2A38` con iluminación interna suave.
   * **Partículas de calcio:** `InstancedMesh` de 180 gránulos cristalinos poliédricos (`DodecahedronGeometry(0.045, 0)`) en marfil emisivo `#FFF8E7` orbitando en espiral hacia la cáscara del huevo central.
   * **SFX ligado:** Cada ráfaga de acumulación extra en Beat 9 dispara `lluvia_cristal_suave`.

6. **`siluetaGallina3d.js`**
   * **Geometría:** Gallina ponedora estilizada de diseño geométrico-orgánico amigable (cuerpo ovoide compuesto, cuello curvo, cresta roja coral `#E63946`, pico amarillo `#FFB703`, ala pegada al cuerpo y nido circular de paja estilizada `#D9A760`).
   * **Estado transparencia controlada (Beat 15):** El cuerpo externo reduce su opacidad suavemente de `1.0` a `0.28` manteniendo su color crema cálido `#F2E5D5` (NUNCA azul fantasma), dejando ver el huevo interno iluminado rodeado de partículas de calcio.
   * **Accesorio Beat 14:** `ondasEstres3d.js` (3 anillos concéntricos en zigzag radial rojo coral `#FF3B5C`).
   * **Accesorio Beat 16:** `relojArena3d.js` estilizado flotando junto al nido (vidrio cálido + arena dorada cayendo en bucle).

7. **`dedoGuia3d.js`**
   * **Geometría:** Mano/dedo índice estilizado tipo personaje 3D Toon limpio (tono piel neutro cálido `#E8B89A`). Incluye emisor de 25 partículas de polvo blanco seco (`polvoTiza`) que nacen en el punto de contacto al rozar el calcio.
   * **SFX ligado:** Al iniciar el contacto rasante sobre los gránulos dispara `raspadura_tiza_lija`.

8. **`sarten3d.js`**
   * **Geometría:** Sartén antiadherente estilizado gris oscuro `#242933` con mango ergonómico, huevo estrellado recién caído y 4 volutas de vapor blanco estilizado ascendiendo en bucle.
   * **SFX ligado:** Al caer el huevo sobre la superficie caliente dispara `siseo_sarten_corto`.

9. **`huevoMisterioParte23d.js` + `lupaAnalisis3d.js`** *(Adelanto visual de la Parte 2)*
   * **Huevo Misterio:** Huevo marrón oscuro en contraluz dramático rojo coral `#FF3B5C` con una zona de racimo sospechoso en semipenumbra (esferas uniformes + textura anómala parcialmente ocultas por sombra para generar intriga sin revelar toda la Parte 2).
   * **Lupa:** Aro metálico oscuro `#2B303A` con mango estilizado y lente circular limpia con aro rojo pulsante `#FF3B5C` que se posiciona sobre la zona sospechosa.
   * **SFX ligado:** Al enfocarse la lupa sobre el huevo misterioso dispara `escaneo_misterio_doble`.

### B. Overlays 2D SVG (`@libreria/capas2d.js` + `utileria2d/`)

> **Zona segura vertical (`1080x1920`):** Mantener textos y paneles principales entre `Y = 180px` y `Y = 1380px` para no chocar con subtítulos inferiores ni botones laterales de Reels/Facebook.

1. `sello_no_tirar.svg`: Sello rectangular inclinado `-8°`, borde grueso rojo coral `#FF3B5C`, texto `NO LO TIRES`.
2. `burbujas_comentarios.svg`: 3 tarjetas estilo comentario de red social: *«Eso es un hongo»*, *«¡Me dio tripofobia!»*, *«Pobrecitas las gallinas»*. Entran escalonadas cada 0.45s con SFX `pop_burbuja`.
3. `etiqueta_proceso.svg`: Pastilla limpia con ícono de reloj: `~20 HORAS DE FORMACIÓN`.
4. `sello_seguro.svg`: Insignia circular verde esmeralda `#2ECC71` con check blanco: `100 % SEGURO`.
5. `panel_cta_intermedio.svg`: Tarjeta compacta de alerta + gancho en el tercio superior (`PERO ESPERA...`) + pill discreta de interacción (`GUARDAR / ME GUSTA`).
6. `tarjeta_causa_1.svg` y `tarjeta_causa_2.svg`: Etiquetas numeradas grandes con ícono minimalista (`1. ESTRÉS DEL AVE` en coral; `2. DESGASTE POR EDAD` en ámbar).
7. `etiqueta_prueba.svg`: Etiqueta verde limpia (`DURO Y SECO = CALCIO`).
8. `tarjeta_parte_2.svg`: Banner cinematográfico de adelanto en el tercio superior (`PRÓXIMAMENTE · PARTE 2` + subtítulo `¿CALCIO O PELIGRO REAL?` + insignia `COMENTA "PARTE 2"`).
9. `cta_debate.svg`: Dos tarjetas flotantes para el cierre (`🍳 ME LO COMO` vs `😱 ME GANA LA TRIPOFOBIA`).

---

## 2. Escaleta Cinematográfica Detallada (24 Beats · 100 % Frases Cerradas)

> **Nota crítica para el LLM:** Cada beat contiene **una sola oración completa y cerrada** para entonación impecable en TTS. Música única: `fondo_adictivo_v1` a **`-10 dB`**. Todos los SFX están ligados al evento animado indicado en cada beat.

### TANDA 1 — El Shock Visual y el Desmentido (Beats 1 a 6 · 0:00–0:30)

* **Beat 1 (0:00–0:05) · Gancho Visual Macro:**
  * *Voz:* «Si alguna vez viste estas bolitas en un huevo y lo tiraste, acabas de perder comida en perfecto estado.»
  * *Cámara y Plano Secuencia:* Plano macro extremo (`FOV 34°`) enfocando los gránulos irregulares de `huevoCalcioPrincipal` posado en `cartonHuevos3d.js`. Dolly-Out lento de `1.8m` a `2.6m` mientras el huevo rota `25°` revelando el cartón.
  * *Escena 3D + 2D:* Iluminación cálida con Rim Light marcando el relieve de las bolitas de calcio. Sin SVG intrusivo los primeros 2 segundos para dejar que la textura frene el *scroll*.
  * *SFX (ligado a animación):* `whoosh_macro_suave` al iniciar el Dolly-Out de cámara.

* **Beat 2 (0:05–0:10) · El Basurero y Freno en Seco:**
  * *Voz:* «Casi todos asumen al instante que está podrido o contaminado, pero la realidad es muy diferente.»
  * *Cámara y Plano Secuencia:* Paneo de seguimiento acompañando a `huevoCalcioPrincipal` que se eleva del cartón y avanza en arco hacia `boteBasura3d.js` (que entra por la derecha abriendo su tapa). Al llegar justo sobre la boca del bote, congelado instantáneo con `camera shake` de `120 ms`.
  * *Escena 3D + 2D:* `cartonHuevos3d.js` desciende fuera de cuadro. Al congelarse el huevo, cae con impacto elástico `sello_no_tirar.svg` (`NO LO TIRES`).
  * *SFX (ligado a animación):* `tapa_basura_clic` al abrirse la tapa + `freno_impacto` exacto al sellar `sello_no_tirar.svg`.

* **Beat 3 (0:10–0:15) · Reacciones Reales en Redes:**
  * *Voz:* «En redes siempre pasa igual: unos juran que es un hongo y a otros les dispara la tripofobia.»
  * *Cámara y Plano Secuencia:* Pull-Back suave (`2.6m` → `3.2m`) con leve desplazamiento hacia la izquierda para encuadrar a `huevoCalcioPrincipal` en el tercio izquierdo.
  * *Escena 3D + 2D:* `boteBasura3d.js` se desliza suavemente hacia la derecha y sale. En los dos tercios derechos emergen escalonadamente las 3 tarjetas de `burbujas_comentarios.svg`.
  * *SFX (ligado a animación):* 3 disparos de `pop_burbuja` sincronizados al rebote de entrada de cada tarjeta SVG.

* **Beat 4 (0:15–0:20) · Revelación del Calcio y sus Formas:**
  * *Voz:* «Sin embargo, no es ninguna plaga ni un parásito, sino simples depósitos de calcio sobre la cáscara.»
  * *Cámara y Plano Secuencia:* La cámara vuelve al eje central (`orbit 20°`).
  * *Escena 3D + 2D:* Las burbujas salen con escala elástica. Detrás de `huevoCalcioPrincipal` (modo `granulos`) emergen en semicírculo dos ejemplares hermanos (`variantesCalcio`: izquierda en `costra_parche`, derecha en `salpicado`) rotando lentamente para demostrar la textura mineral limpia.
  * *SFX (ligado a animación):* `deslizar_suave` cuando los dos huevos laterales se despliegan en abanico.

* **Beat 5 (0:20–0:25) · Interior Completamente Sano:**
  * *Voz:* «Aunque por fuera se vea áspero o extraño, si lo rompes verás la clara y la yema intactas.»
  * *Cámara y Plano Secuencia:* Tilt-Down siguiendo a `huevoCalcioPrincipal` que desciende al centro sobre `platoCocina3d.js` (que entra desde abajo).
  * *Escena 3D + 2D:* `variantesCalcio` se repliegan suavemente. Al tocar el borde invisible de impacto sobre el plato, se activa el intercambio instantáneo con `huevoPartido3d.js`: las dos mitades de cáscara con calcio se abren limpiamente y la yema dorada brillante cae y rebota suavemente en el plato.
  * *SFX (ligado a animación):* `cascara_crack` en el cuadro exacto de fractura + `caida_yema_suave` al tocar el plato.

* **Beat 6 (0:25–0:30) · Match Cut en Plano Secuencia al Interior del Ave:**
  * *Voz:* «Para entender esas marcas, hay que ver lo que pasa justo antes de que la gallina ponga el huevo.»
  * *Cámara y Plano Secuencia:* **Plano secuencia Dolly-In agresivo** (`CatmullRomCurve3`) directo hacia el borde interno de la cáscara rota. Al llenar el encuadre, el plano se abre en continuidad hacia el interior luminoso de `conductoUterino3d.js`.
  * *Escena 3D + 2D:* Transición de iluminación de azul cocina a terracota-ciruela editorial cálido. En el fondo del túnel ya se distingue `huevoEnFormacion3d.js` flotando.
  * *SFX (ligado a animación):* `transicion_inmersion_whoosh` ligado a la curva de aceleración del Dolly-In.

---

### TANDA 2 — La Fábrica de Cáscara y el Gancho Intermedio (Beats 7 a 12 · 0:30–1:00)

* **Beat 7 (0:30–0:35) · Las 20 Horas de Formación:**
  * *Voz:* «Dentro del ave, el huevo pasa casi veinte horas en una cámara que fabrica la cáscara capa por capa.»
  * *Cámara y Plano Secuencia:* Traveling frontal lento acercándose a `huevoEnFormacion3d.js` en el centro de `conductoUterino3d.js`.
  * *Escena 3D + 2D:* El huevo rota suavemente sobre su eje vertical rodeado por la nube ordenada de 180 `particulaCalcio3d.js` marfil luminosas. Entra en la zona superior `etiqueta_proceso.svg` (`~20 HORAS DE FORMACIÓN`).
  * *SFX (ligado a animación):* `tic_reloj_suave` al aparecer el ícono del reloj en `etiqueta_proceso.svg`.

* **Beat 8 (0:35–0:40) · Recubrimiento Normal Parejo:**
  * *Voz:* «Cuando todo marcha normal, la glándula reparte el mineral parejo y deja esa superficie lisa que conoces.»
  * *Cámara y Plano Secuencia:* Órbita circular fluida de `65°` alrededor del ecuador del huevo.
  * *Escena 3D + 2D:* Las partículas de calcio se acercan ordenadamente en espiral y se funden sobre la superficie, pasando el huevo de tono pálido a marrón terracota liso y uniforme con un destello limpio de contorno.
  * *SFX (ligado a animación):* `brillo_pulido_suave` cuando se completa la capa lisa del huevo.

* **Beat 9 (0:40–0:45) · Sobrecarga de Calcio (Nacimiento de los Bultos):**
  * *Voz:* «Pero si sobra calcio o el huevo se retrasa un poco, el mineral extra se endurece por encima.»
  * *Cámara y Plano Secuencia:* Dolly-In cercano hacia la zona ecuatorial frontal del huevo (`FOV 36°`).
  * *Escena 3D + 2D:* Las paredes del conducto pulsan ligeramente y liberan una ráfaga extra densa de `particulaCalcio3d.js` hacia un sector de la cáscara; al impactar, los gránulos de calcio crecen físicamente en relieve (`progresoDeposito: 0 → 1`) sobre la superficie ya terminada.
  * *SFX (ligado a animación):* `lluvia_cristal_suave` sincronizado a la llegada de la ráfaga de partículas sobre la cáscara.

* **Beat 10 (0:45–0:50) · Variedad de Tamaños y Costras:**
  * *Voz:* «Por eso esos depósitos cambian tanto en tamaño y forma, desde granitos finos hasta parches como costras.»
  * *Cámara y Plano Secuencia:* Paneo rasante a lo largo de la curvatura de la cáscara con **Rack Focus** sutil.
  * *Escena 3D + 2D:* Al girar el huevo `120°`, muestra primero micro-puntitos aislados y luego una zona amplia de parche plano tipo costra calcárea irregular.
  * *SFX (ligado a animación):* `roce_mineral_suave` en el barrido rasante de cámara.

* **Beat 11 (0:50–0:55) · Seguridad Interna Confirmada:**
  * *Voz:* «Lo mejor es que quedan solo por fuera y no afectan en nada la calidad interna del huevo.»
  * *Cámara y Plano Secuencia:* Pull-Out saliendo suavemente del túnel hacia el espacio editorial limpio mientras el huevo queda centrado.
  * *Escena 3D + 2D:* `conductoUterino3d.js` se disuelve en profundidad atrás. Un halo verde esmeralda `#2ECC71` recorre la silueta del huevo y entra `sello_seguro.svg` (`100 % SEGURO`) en el tercio superior.
  * *SFX (ligado a animación):* `confirmacion_positiva` al encenderse el aro verde y entrar el sello.

* **Beat 12 (0:55–1:01) · GANCHO DE MITAD DE VIDEO (Giro de Tensión + Re-enganche):**
  * *Voz:* «Pero espera: esas marcas delatan qué vivió la gallina, y además no todas las bolitas en un huevo son calcio.»
  * *Cámara y Plano Secuencia:* **Dolly Zoom (Efecto Vértigo)** de `0.8s` sobre `huevoCalcioPrincipal` (cámara retrocede mientras el `FOV` se cierra de `45°` a `26°`), generando tensión instantánea.
  * *Escena 3D + 2D:* Se apaga el sello verde; el Rim Light gira bruscamente de verde a rojo coral `#FF3B5C`. Entra `panel_cta_intermedio.svg` (`PERO ESPERA...` + recordatorio discreto de guardar/me gusta).
  * *SFX (ligado a animación):* Corte seco de `fondo_adictivo_v1` durante `350 ms` + `pulso_tension_grave` ligado al pico del Dolly Zoom.

---

### TANDA 3 — Las 2 Causas Comprobadas y la Prueba Rápida (Beats 13 a 18 · 1:01–1:32)

* **Beat 13 (1:01–1:06) · Transición en Plano Secuencia a la Gallina:**
  * *Voz:* «Primero, conoce las dos causas más comprobadas por las que aparecen estos depósitos de calcio.»
  * *Cámara y Plano Secuencia:* **Pull-Back continuo** y leve `Crane Up` desde el huevo hasta revelar que descansa en el nido de paja junto a `siluetaGallina3d.js`.
  * *Escena 3D + 2D:* Desaparece `panel_cta_intermedio.svg`. La escena adopta la iluminación cálida de amanecer estilizado de granja. La gallina realiza un parpadeo y movimiento suave de cabeza en bucle.
  * *SFX (ligado a animación):* `transicion_aire_suave` en el Pull-Back.

* **Beat 14 (1:06–1:11) · Causa 1 — El Estrés de la Gallina:**
  * *Voz:* «La primera es el estrés de la gallina, causado por sustos, calor extremo o cambios bruscos en su entorno.»
  * *Cámara y Plano Secuencia:* Acercamiento a plano medio de `siluetaGallina3d.js` con vibración sutil controlada (`micro-shake` de 80 ms al primer pulso).
  * *Escena 3D + 2D:* Se activan `ondasEstres3d.js` (anillos en zigzag rojo coral `#FF3B5C` irradiando desde la gallina). Entra `tarjeta_causa_1.svg` (`1. ESTRÉS DEL AVE`).
  * *SFX (ligado a animación):* `pulso_alerta_suave` sincronizado a la expansión de cada onda de estrés.

* **Beat 15 (1:11–1:16) · El Efecto Físico del Estrés (Retención):**
  * *Voz:* «Cuando el ave se estresa, retiene el huevo más tiempo y lo recubre con una descarga extra de calcio.»
  * *Cámara y Plano Secuencia:* Dolly-In lateral hacia el costado de `siluetaGallina3d.js`.
  * *Escena 3D + 2D:* La superficie externa de la gallina baja su opacidad a `0.28` en tono crema cálido limpio (sin efecto fantasma azul), revelando el huevo retenido en su interior mientras recibe una nueva capa rápida de `particulaCalcio3d.js`.
  * *SFX (ligado a animación):* `lluvia_cristal_suave` cuando cae la descarga extra de partículas dentro del ave.

* **Beat 16 (1:16–1:21) · Causa 2 — Desgaste por la Edad:**
  * *Voz:* «La segunda es el desgaste por la edad, pues las ponedoras mayores pierden precisión al formar la cáscara.»
  * *Cámara y Plano Secuencia:* Órbita suave de `45°` hacia el lado opuesto de `siluetaGallina3d.js` (que recupera opacidad `1.0` y postura serena).
  * *Escena 3D + 2D:* Sale `tarjeta_causa_1.svg`; emerge `relojArena3d.js` girando suavemente junto a la gallina mientras cae su arena dorada. Entra `tarjeta_causa_2.svg` (`2. DESGASTE POR EDAD`).
  * *SFX (ligado a animación):* `giro_reloj_arena` al invertirse el reloj 3D.

* **Beat 17 (1:21–1:26) · La Huella Biológica:**
  * *Voz:* «No es suciedad ni descuido, sino una huella biológica del estrés o del paso del tiempo en el animal.»
  * *Cámara y Plano Secuencia:* Tilt-Down y Dolly-In empático hacia el huevo con calcio reposando en el nido, dejando a la gallina desenfocada en el fondo.
  * *Escena 3D + 2D:* Sale `relojArena3d.js` y `tarjeta_causa_2.svg`. Una luz dorada suave (`Rim Light`) resalta las irregularidades de calcio como una marca natural.
  * *SFX (ligado a animación):* Respiración musical limpia con `fondo_adictivo_v1`.

* **Beat 18 (1:26–1:32) · La Prueba Rápida del Dedo:**
  * *Voz:* «Si tocas el calcio real, siempre se siente duro, seco y áspero como tiza o lija.»
  * *Cámara y Plano Secuencia:* **Match Cut editorial:** el nido y la gallina se desvanecen atrás mientras `huevoCalcioPrincipal` queda centrado sobre fondo azul cocina.
  * *Escena 3D + 2D:* Entra `dedoGuia3d.js` desde el margen inferior izquierdo y raspa suavemente dos veces los gránulos de calcio; se desprende una pequeña nube de `polvoTiza` blanco seco. Entra `etiqueta_prueba.svg` (`DURO Y SECO = CALCIO`).
  * *SFX (ligado a animación):* `raspadura_tiza_lija` sincronizado exactamente con los dos pases del dedo sobre el calcio.

---

### TANDA 4 — Veredicto, Gancho a Parte 2 y Cierre Viral (Beats 19 a 24 · 1:32–2:02)

* **Beat 19 (1:32–1:37) · Uso Normal en Cocina:**
  * *Voz:* «Si la cáscara está intacta y el depósito es duro, lávalo antes de cocinar y úsalo sin miedo.»
  * *Cámara y Plano Secuencia:* Tilt-Down siguiendo a `huevoCalcioPrincipal` que cae hacia `sarten3d.js` (que sube desde abajo) y se transforma en huevo estrellado cocinándose con vapor cálido.
  * *Escena 3D + 2D:* Sale `dedoGuia3d.js` y `etiqueta_prueba.svg`. Iluminación cálida hogareña (`#FFB703` suave).
  * *SFX (ligado a animación):* `cascara_crack` + `siseo_sarten_corto` sincronizados al instante exacto en que cae el huevo al sartén.

* **Beat 20 (1:37–1:43) · Giro de Intriga (Anuncio del Peligro Parecido):**
  * *Voz:* «Pero ten mucho cuidado, porque existen otras bolitas y marcas en los huevos que se parecen muchísimo al calcio.»
  * *Cámara y Plano Secuencia:* `sarten3d.js` desciende fuera de cuadro; `huevoCalcioPrincipal` vuelve al tercio izquierdo (`x = -0.72`) mientras por la derecha (`x = +0.72`) entra `huevoMisterioParte23d.js` en contraluz rojo coral `#FF3B5C`.
  * *Escena 3D + 2D:* La iluminación cambia de cálido hogareño a contraste editorial tenso (verde a la izquierda, rojo misterio a la derecha).
  * *SFX (ligado a animación):* `deslizar_comparativa` al posicionarse ambos huevos frente a frente.

* **Beat 21 (1:43–1:49) · Adelanto Visual de la Parte 2:**
  * *Voz:* «Y a diferencia del calcio, esas sí pueden ser peligrosas y deberías tirar el huevo de inmediato.»
  * *Cámara y Plano Secuencia:* Dolly-In sobre `huevoMisterioParte23d.js` mientras `lupaAnalisis3d.js` entra desde la derecha y se detiene frente a la zona sospechosa en semipenumbra.
  * *Escena 3D + 2D:* El aro rojo de la lupa pulsa suavemente destacando la textura anómala sin revelarla del todo, manteniendo el misterio.
  * *SFX (ligado a animación):* `escaneo_misterio_doble` al posicionarse la lupa sobre el huevo misterioso.

* **Beat 22 (1:49–1:55) · CTA Directo para la Parte 2 (Seguidores + Comentarios):**
  * *Voz:* «En la parte dos te enseño exactamente cómo diferenciarlas, así que sígueme y comenta parte dos para no perdértela.»
  * *Cámara y Plano Secuencia:* Pull-Back suave centrando ambos huevos (calcio seguro vs. misterio rojo) bajo el banner superior.
  * *Escena 3D + 2D:* Entra con impacto elástico `tarjeta_parte_2.svg` (`PRÓXIMAMENTE · PARTE 2` · `COMENTA "PARTE 2"`).
  * *SFX (ligado a animación):* `pop_suave_cta` al aparecer la tarjeta de la Parte 2.

* **Beat 23 (1:55–2:00) · CTA de Utilidad (Compartir):**
  * *Voz:* «Y envíale este video a esa persona que siempre tira estos huevos pensando que están dañados.»
  * *Cámara y Plano Secuencia:* Órbita suave de `15°` manteniendo en primer plano a `huevoCalcioPrincipal` iluminado cálidamente.
  * *Escena 3D + 2D:* `tarjeta_parte_2.svg` se compacta discretamente en la esquina superior mientras un destello cálido recorre el huevo de calcio.
  * *SFX (ligado a animación):* `brillo_pulido_suave` al iluminarse el huevo de calcio.

* **Beat 24 (2:00–2:05) · CTA Polarizante (Comentarios) + Cierre:**
  * *Voz:* «Dime con honestidad: ¿tú sí te lo comerías normal o la tripofobia igual te gana?»
  * *Cámara y Plano Secuencia:* Órbita levísima en bucle (`±4°`) manteniendo la escena viva hasta el cierre.
  * *Escena 3D + 2D:* Entran flotando las dos tarjetas de `cta_debate.svg` (`🍳 ME LO COMO` a la izquierda en verde vs `😱 ME GANA LA TRIPOFOBIA` a la derecha en coral) con ligero balanceo alternado. Fade out limpio de `fondo_adictivo_v1` en los últimos `800 ms`.
  * *SFX (ligado a animación):* `pop_doble_opcion` al desplegarse ambas tarjetas de votación.

---

## 3. Compuerta 1 — Guion, Audio Frase por Frase, Anclas y QA

1. `npm.cmd run pre:vuelo -- --proyecto=huevos_calcio_v1`
2. `npm.cmd run audio -- --proyecto=huevos_calcio_v1`
3. `npm.cmd run anclas:palabras -- --proyecto=huevos_calcio_v1`
4. `node scripts/auditoria_qa.mjs --proyecto=huevos_calcio_v1 --solo-guion-audio`

## 4. Compuerta 2 — Utilería 3D/2D, Revisión en Vivo y Tandas de 6 Beats (`1-6`, `7-12`, `13-18`, `19-24`)

* Generar primero los 9 módulos de `utileria3d/` y los 9 SVGs de `utileria2d/` (C2.0) e **inspeccionar visualmente en vivo cada elemento nuevo** antes de ensamblar la línea de tiempo.
* Auditar cada tanda con `npm.cmd run ver:beats -- --proyecto=huevos_calcio_v1 --beats=A..B`, inspeccionar `salida/huevos_calcio_v1/ver_beats.png` visualmente y aprobar con `node scripts/estado_plan.mjs --proyecto=huevos_calcio_v1 --visto=A-B`.

## 5. Cierre, Auditoría de Audio, Mezcla Pro y Render Final

* `npm.cmd run pre:vuelo -- --proyecto=huevos_calcio_v1`
* `npm.cmd run qa -- --proyecto=huevos_calcio_v1`
* `npm.cmd run auditar:audio -- --proyecto=huevos_calcio_v1`
* `npm.cmd run mezcla:pro -- --proyecto=huevos_calcio_v1 --publicar`
* `npm.cmd run render:rapido -- --proyecto=huevos_calcio_v1`
* `npm.cmd run tokens:runs` y `npm.cmd run aprendizajes`