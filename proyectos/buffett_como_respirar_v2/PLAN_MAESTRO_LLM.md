# PLAN MAESTRO LLM — `proyectos/buffett_como_respirar/`

> **Instrucción para el agente ejecutor (LLM):** Este documento contiene todas las decisiones creativas, narrativas, visuales, técnicas y de audio para construir el video completo en el motor **VIDEOCODE**. Implementa cada sección al pie de la letra respetando el determinismo por frame (`720×1280 @ 30 fps`), el cel-shading de 3 bandas con aristas negras, el código 100% en español y la prohibición de piezas fantasma azules.

---

## 1. Diagnóstico creativo y ficha del proyecto

### Análisis de la semilla y decisiones creativas
La gran trampa al hablar de Warren Buffett es llenarlo de jerga de Wall Street (*interés compuesto, valor intrínseco, volatilidad, dividendos*). Lo paradójico es que Buffett detestaba esa complejidad: él entendía la economía exactamente igual que se entiende un negocio de barrio, una cosecha o una amistad duradera. Por eso nunca se jubiló; para él no era un trabajo técnico, era **sentido común aplicado a la vida diaria**.

- **Ángulo y tono narrativo:** **Sabiduría práctica de sobremesa.** Como si un abuelo lúcido te explicara cómo funciona el dinero usando una caja de refrescos, la panadería de la esquina, un vecino nervioso y una bola de nieve. Cero palabras rebuscadas, cero gráficos de bolsa confusos.
- **Tesis central:** La mayoría se complica buscando trucos rápidos; Buffett se volvió leyenda porque aplicó cuatro verdades tan simples que un niño de diez años puede entenderlas, y nunca dejó de practicarlas hasta el final de su vida.
- **Metáfora visual rectora:** **Una maqueta de barrio cálida y artesanal.** Todo el mundo 3D es un pueblo en miniatura hecho de madera, papel y latón (en el cel-shading de 3 bandas de VIDEOCODE), donde cada enseñanza se ve en un objeto cotidiano real: una panadería con fila en la puerta, una casa con un cartel de venta, una bola de nieve rodando cuesta abajo y un árbol que respira al compás de un péndulo.
- **Psicología de retención orgánica:**
  - *Gancho (0–7.5s):* Rompe el mito del genio con fórmulas secretas y conecta directamente con la idea de "invertir como respirar".
  - *4 ejemplos cotidianos imposibles de olvidar:* La caja de refrescos, la panadería de la esquina, el vecino nervioso y la bola de nieve en la colina.
  - *Cierre reflexivo + Loop:* Conecta el cuidado de un árbol con la paciencia en la vida y regresa exactamente al encuadre del primer frame.

### Ficha técnica del proyecto
- **Slug del proyecto:** `buffett_como_respirar`
- **Ruta base:** `proyectos/buffett_como_respirar/`
- **3 opciones de título viral:**
  1. *Cómo entendía el dinero Warren Buffett (explicado con una panadería)*
  2. *Por qué Warren Buffett invirtió hasta su último día (sin fórmulas complicadas)* **[ELEGIDO — directo, humano y conecta con la esencia de la semilla]**
  3. *Las 4 cosas simples del dinero que Warren Buffett entendió y casi todos ignoran*
- **Idioma y mercado objetivo:** Español neutro · Público general hispanohablante (18–55 años), especialmente personas que sienten que "las finanzas son difíciles" y buscan claridad práctica.
- **Plataforma principal:** Reels / TikTok / YouTube Shorts / Facebook Reels (`9:16` vertical).
- **Formato y FPS:** `720×1280` px a `30 fps` constantes.
- **Duración total:** `78.0 segundos` exactos.
- **Conteo total de frames:** `2340 frames` (`frame 0` a `frame 2339`).

---

## 2. Fase 0 — Preparación (Skills + Hyperframes + Estructura)

Antes de programar cualquier archivo, el agente ejecutor **debe** completar estos pasos:

### Paso 0.1: Búsqueda de skills con `find-skills`
```bash
# 1. Three.js determinista, materiales toon de 3 bandas y EdgesGeometry
find-skills "threejs cel shading deterministic animation"

# 2. Composición de subtítulos editoriales y animaciones con Hyperframes
find-skills "hyperframes kinetic subtitles motion graphics"

# 3. Mezcla de voz, música y SFX con ducking en FFmpeg
find-skills "ffmpeg audio mixing ducking lufs"
```

### Paso 0.2: Integración estratégica de **Hyperframes** en el pipeline
VIDEOCODE genera el video 3D ortográfico limpio (`720×1280 @ 30fps`) sin texto flotante que ensucie la maqueta. **Hyperframes** entra en la fase de **Post-Render Editorial** (justo antes de la mezcla final en FFmpeg) para añadir:
1. **Subtítulos cálidos y ultra legibles para *auto-play* en silencio:** Bloques cortos de 3 a 5 palabras en tipografía redondeada geométrica con estilo de etiqueta de papel kraft (`#FFF9EF`) y borde negro (`3px`), resaltando las palabras cotidianas clave (*PANADERÍA*, *VECINO NERVIOSO*, *BOLA DE NIEVE*, *RESPIRAR*).
2. **Viñetas prácticas con entrada elástica (*spring*):** Pequeñas notas ilustradas tipo libreta en el tercio superior seguro (`y: 110px–190px`) que resumen cada ejemplo en 2–4 palabras (`1. LA PANADERÍA`, `2. EL VECINO`, `3. LO QUE ENTIENDES`, `4. LA BOLA DE NIEVE`).
3. **Reloj de vida discreto en el borde superior:** Un marcador limpio `6 AÑOS ──────▶ 90+ AÑOS` que acompaña el paso del tiempo sin distraer de la maqueta 3D.

### Paso 0.3: Estructura de archivos del proyecto
```text
proyectos/buffett_como_respirar/
├── PLAN_MAESTRO_LLM.md
├── config_proyecto.js
├── escena_principal.js
├── fx.js
├── utileria/
│   ├── arbol_reloj.js
│   ├── caja_refrescos.js
│   ├── panaderia_esquina.js
│   ├── casa_vecino.js
│   ├── mesa_cotidiana.js
│   └── colina_nieve.js
├── beats/
│   ├── beat_01.js
│   ├── beat_02.js
│   ├── beat_03.js
│   ├── beat_04.js
│   ├── beat_05.js
│   ├── beat_06.js
│   ├── beat_07.js
│   ├── beat_08.js
│   └── beat_09.js
├── hyperframes/
│   ├── capa_editorial.html
│   └── sincronia_subtitulos.json
└── audio/
    ├── locucion.wav
    ├── musica_actos.wav
    └── sfx_master.wav
```

### Paso 0.4: Comandos exactos de verificación y renderizado
- **Verificación de frames clave (preview):**
  ```bash
  node scripts/render_preview.mjs --proyecto buffett_como_respirar --frames 0,120,340,610,920,1210,1510,1790,2040,2339
  ```
- **Render completo determinista (video base 3D):**
  ```bash
  node scripts/render_video.mjs --proyecto buffett_como_respirar --fps 30 --ancho 720 --alto 1280 --salida proyectos/buffett_como_respirar/salida/video_3d_base.mp4
  ```

---

## 3. Guion maestro completo

**Duración total:** `78.0s` · **Palabras:** `188 palabras` · **Ritmo:** `2.41 palabras/s` (cálido, pausado, conversacional, cero jerga técnica).

> **[ACTO I — EL SENTIDO COMÚN DESDE NIÑO (0.0s – 15.5s)]**
>
> **[0.0s – 7.5s | Beat 01 | Tono: Cercano, intrigante]**
> Warren Buffett invirtió durante más de ochenta años... `[0.3s]` prácticamente hasta el final de su vida. `[0.4s]` La gente cree que usaba fórmulas secretas, pero para él era tan natural como *respirar*. `[0.5s]`
>
> **[7.5s – 15.5s | Beat 02 | Tono: Anecdótico, ligero]**
> Con apenas seis años compraba una caja de seis refrescos por veinticinco centavos... y vendía cada botella fría a cinco centavos. `[0.3s]` Ganaba cinco centavos por caja. `[0.4s]` No inventó nada raro: solo entendió cómo funciona un negocio de verdad. `[0.4s]`
>
> **[ACTO II — CÓMO VEÍA LA ECONOMÍA EN LA VIDA REAL (15.5s – 55.5s)]**
>
> **[15.5s – 25.5s | Beat 03 | Tono: Didáctico, muy visual]**
> ¿Qué sabía él que casi todos olvidan? `[0.3s]` Primero: no compraba números en una pantalla... compraba negocios como si fueran la *panadería de la esquina*. `[0.4s]` Tú no preguntas cada hora cuánto te daría un desconocido por tu panadería; tú miras si el pan es bueno y si hay fila en la puerta. `[0.5s]`
>
> **[25.5s – 36.0s | Beat 04 | Tono: Simpático, con ritmo ágil]**
> Segundo: imagina un vecino nervioso que cada mañana te dice cuánto vale tu casa. `[0.3s]` Un lunes está feliz y te ofrece el doble; `[0.2s]` el martes se levanta asustado y te vende la suya regalada. `[0.3s]` ¿Le harías caso? Claro que no. `[0.3s]` Buffett solo compraba cuando el vecino entraba en pánico. `[0.5s]`
>
> **[36.0s – 45.0s | Beat 05 | Tono: Claro, práctico]**
> Tercero: si no lo entiendes, no pongas tu dinero ahí. `[0.3s]` Él invertía en cosas que veía todos los días: refrescos, chocolates, zapatos, seguros. `[0.4s]` Si un negocio no se lo podía explicar a un niño... simplemente pasaba de largo. `[0.5s]`
>
> **[45.0s – 55.5s | Beat 06 | Tono: Asombro creciente]**
> Y cuarto: el truco más grande era una *bola de nieve*. `[0.3s]` Empiezas temprano en una colina muy larga. `[0.3s]` Al principio casi ni crece... pero si nunca la sueltas, con los años se vuelve gigante. `[0.4s]` Casi todo el dinero que ganó llegó *después* de cumplir cincuenta años. `[0.5s]`
>
> **[ACTO III — POR QUÉ NUNCA SE DETUVO (55.5s – 78.0s)]**
>
> **[55.5s – 64.5s | Beat 07 | Tono: Reflexivo, cálido]**
> Por eso nunca dejó de invertir. `[0.3s]` Él sabía que el dinero crece igual que un árbol: `[0.3s]` eliges buena tierra, plantas la semilla y dejas que pasen los años sin arrancarlo cada vez que llueve. `[0.5s]`
>
> **[64.5s – 72.0s | Beat 08 | Tono: Contraste honesto]**
> La mayoría pierde porque quiere hacerse rica antes del fin de semana. `[0.4s]` Buffett entendió que la paciencia siempre le gana a la prisa... en el dinero y en la vida. `[0.5s]`
>
> **[72.0s – 78.0s | Beat 09 | Tono: Pausado, cercano]**
> `[SILENCIO 0.4s]` Al final, su secreto nunca fue ser el más listo de la sala... `[0.4s]` sino tener la calma de seguir respirando cuando todos los demás salen corriendo. `[0.6s]`

---

## 4. Dirección de arte, paleta y lenguaje de animación

### Sub-estilo gráfico: *Maqueta de Barrio Ilustrada (Madera, Papel y Latón)*
Todo el universo visual se siente cercano, cálido y táctil —como un libro ilustrado tridimensional que cobra vida sobre una mesa—, completamente alejado de las pantallas oscuras de neón de Wall Street.
- **Sombreado:** `MeshToonMaterial` de 3 bandas discretas (sombra cálida, tono base saturado y luz solar suave).
- **Aristas:** `EdgesGeometry` con umbral de `22°` en tinta carbón (`#1A1B1E`), dando acabado limpio de ilustración artesanal.
- **Sombras duras:** Luz direccional con sombras nítidas sobre un tablero de mesa color crema papel (`#F5EFE4`).
- **Cero piezas fantasma azules:** Prohibido cualquier material translúcido azul (`crearMaterialFantasma`) para señalar posiciones. Los objetos aparecen cayendo con peso, rodando por pendientes físicas o desplegándose como piezas de madera con anticipación y pequeño rebote al asentarse.

### Paleta cromática oficial (HEX)

| Rol visual | Color base | Banda Luz | Banda Sombra | Uso en escena |
| :--- | :--- | :--- | :--- | :--- |
| **Fondo / Papel Cálido** | `#F5EFE4` | `#FFFBF2` | `#E3D8C5` | Suelo infinito, etiquetas, nieve iluminada |
| **Tinta / Aristas** | `#1A1B1E` | `#32353B` | `#0D0E10` | Contornos `EdgesGeometry`, chimeneas, caja misteriosa |
| **Verde Árbol / Calma** | `#2E8B57` | `#4BB578` | `#1C5C38` | Copa del árbol, botellas, letrero "feliz" |
| **Mostaza / Panadería / Oro** | `#E0A43B` | `#F7C462` | `#A6731E` | Toldo, pan, monedas, péndulo de latón |
| **Terracota / Ladrillo / Alarma** | `#D45542` | `#EE7866` | `#943224` | Fachada de panadería, tejados, letrero "pánico" |
| **Azul Cielo / Invierno** | `#4A7BA7` | `#6FA2CF` | `#2E5273` | Colina de nieve, cielo de la ventana, detalles fríos |
| **Madera Artesanal** | `#B87D4B` | `#D49C6A` | `#80512B` | Caja de refrescos, tronco, mesa cotidiana, postes |

### Iluminación por actos
1. **Acto I (`0.0s – 15.5s`):** Luz matutina cálida (`#FFF5E0`, intensidad `1.35`, elevación `45°`) con luz ambiental crema (`#EFE5D3`, intensidad `0.6`). Sensación de mañana tranquila de verano.
2. **Acto II (`15.5s – 55.5s`):** Iluminación dinámica por viñeta: cálida acogedora en la panadería (Beat 03), contraste rápido cálido/rojizo con el vecino nervioso (Beat 04), luz limpia de estudio en la mesa cotidiana (Beat 05) y luz fresca azul-dorada en la colina nevada (Beat 06).
3. **Acto III (`55.5s – 78.0s`):** Luz dorada de atardecer sereno (`#FFE4B5`, intensidad `1.4`) que baña el árbol-reloj y cierra con el mismo balance luminoso del primer segundo para un loop invisible.

### Reglas de cámara ortográfica (`720×1280`)
- Cámara `THREE.OrthographicCamera` con relación `9:16` (`frustumSize = 10` unidades verticales).
- **Zona segura de composición:** Todas las maquetas se encuadran entre `y = -2.0` y `y = +2.6`, reservando el 23% inferior para los subtítulos Hyperframes y el 16% superior para las viñetas numeradas y la barra de edad.
- **Lenguaje de movimiento:** Paneos laterales fluidos (`easeInOutCubic`) como si la cámara recorriera un mismo tablero de barrio, suaves acercamientos en detalles clave y micro-vibración física (`0.05` unidades durante `5 frames`) en caídas pesadas.

---

## 5. Especificación de utilería 3D (`proyectos/buffett_como_respirar/utileria/`)

### Módulos reutilizados de `libreria/`
- `libreria/escena.js`: Montaje de renderer, cámara ortográfica `720×1280`, suelo receptor de sombras y registro de `window.irAFrame`.
- `libreria/materiales.js`: `crearMaterialCel(colorHex)` de 3 bandas y `aplicarAristasNegras(malla, 22)`.
- `libreria/camara.js`: `ControladorCamaraOrtografica` para paneos, zoom y sacudidas deterministas.
- `libreria/texto3d.js`: Letreros físicos extruidos sobre fachadas y carteles de madera (`PAN`, `50 AÑOS`, `25¢`).
- `libreria/utilidades.js`: Funciones de interpolación determinista (`suavizar`, `reboteSuave`, `sujetar`, `mapearRango`).

### Props procedurales exclusivos (`proyectos/buffett_como_respirar/utileria/`)

#### 1. `arbol_reloj.js` — Clase `ArbolReloj`
- **Concepto:** Un árbol bonsai geométrico en maceta de cerámica cuyo tronco alberga un pequeño reloj de péndulo de latón. Cada oscilación del péndulo hace que la copa de hojas "respire" (se expanda y contraiga con suavidad).
- **Geometrías y proporciones:**
  - Maceta trapezoidal (`CylinderGeometry(0.95, 0.72, 0.75, 24)`) en terracota `#D45542` con tierra oscura.
  - Tronco cilíndrico levemente curvo (`CylinderGeometry(0.26, 0.34, 1.4, 12)`) en madera `#B87D4B`, con nicho frontal circular para la esfera del reloj (`CylinderGeometry(0.32, 0.32, 0.1, 24)`) y péndulo colgante (`grupoPendulo`).
  - Copa formada por 5 esferas facetadas agrupadas (`IcosahedronGeometry` con detalle `1`, radios `0.55` a `0.85`) en verde `#2E8B57` dentro de `grupoCopa`.
- **Materiales y aristas:** Terracota, madera, verde hoja, latón `#E0A43B` y aristas negras `#1A1B1E`.
- **Método `actualizar(t, estado)`:**
  - `estado = { ritmoRespiracion: Number, crecimiento: Number (0..1), lluviaActiva: Boolean }`
  - Oscila `grupoPendulo.rotation.z = 0.35 * Math.sin(t * ritmoRespiracion * Math.PI * 2)` y escala `grupoCopa` de forma suave (`1 + 0.08 * Math.sin(...)`) sincronizada con el péndulo.

#### 2. `caja_refrescos.js` — Clase `CajaRefrescos`
- **Concepto:** Caja de madera de 6 compartimentos con 6 botellas clásicas de refresco y una pila de monedas de 5 centavos.
- **Geometrías y proporciones:**
  - Caja (`1.7 × 0.8 × 1.15`) de listones `BoxGeometry` en madera `#B87D4B` con divisores internos.
  - 6 botellas (`LatheGeometry` de 16 puntos, altura `0.9`, radio `0.18`) en verde vidrio `#2E8B57` con corcholata roja `#D45542`.
  - Moneda grande de `25¢` y 6 monedas de `5¢` (`CylinderGeometry`) en latón `#E0A43B`.
- **Materiales y aristas:** Madera, verde vidrio, rojo tapa, latón, aristas negras `22°`.
- **Método `actualizar(t, estado)`:**
  - `estado = { botellasVendidas: Number (0..6), mostrarGanancia: Boolean }`
  - Extrae cada botella hacia arriba y a un lado con arco limpio, haciendo caer una moneda de `5¢` por cada botella vendida y destacando la sexta moneda (la ganancia) con un pequeño salto vertical.

#### 3. `panaderia_esquina.js` — Clase `PanaderiaEsquina`
- **Concepto:** Maqueta de panadería de barrio con toldo a rayas, escaparate cálido lleno de panes, chimenea humeante y una fila de 5 clientes geométricos que avanzan felices.
- **Geometrías y proporciones:**
  - Edificio base (`2.4 × 2.1 × 1.8`) en ladrillo `#D45542` con zócalo crema y puerta de madera.
  - Toldo inclinado compuesto por 7 franjas alternadas `#E0A43B` y `#FFFBF2`.
  - Escaparate con 3 hogazas de pan (`CapsuleGeometry` aplastadas) en dorado horno `#E0A43B` y letrero superior 3D `PAN`.
  - Chimenea lateral (`BoxGeometry`) + 5 figuritas de clientes tipo peón de madera (`CylinderGeometry` + `SphereGeometry` en colores variados) agrupadas en `grupoFila`.
- **Materiales y aristas:** Terracota, mostaza, crema, madera y aristas negras limpias.
- **Método `actualizar(t, estado)`:**
  - `estado = { clientesEnFila: Number (0..5), pulsoHorno: Number, avanceFila: Number }`
  - Hace aparecer y saltar suavemente a los clientes en fila frente a la puerta mientras la chimenea emite nubes estilizadas (`fx.js`).

#### 4. `casa_vecino.js` — Clase `CasaVecino`
- **Concepto:** Casa acogedora de barrio junto a un poste con un letrero giratorio de dos caras y una figura caricaturesca de megáfono-resorte que representa al vecino nervioso cambiando de opinión cada día.
- **Geometrías y proporciones:**
  - Casa (`1.9 × 1.5 × 1.6`) en crema `#F5EFE4` con techo a dos aguas (`ExtrudeGeometry` triangular) en azul `#4A7BA7`, puerta de madera y ventanas cálidas.
  - Poste de madera junto al jardín con placa giratoria (`grupoCartel`, `BoxGeometry(1.4, 0.75, 0.12)`):
    - Cara A (`0°`): Verde `#2E8B57` con sello `HOY: $$$ (EL DOBLE)`.
    - Cara B (`180°`): Rojo `#D45542` con sello `HOY: $ (REGALADA)`.
  - Megáfono rojo/amarillo montado en un brazo articulado (`grupoMegafono`) que tiembla cuando grita precios.
- **Materiales y aristas:** Crema, azul techo, verde, rojo, madera, aristas negras `22°`.
- **Método `actualizar(t, estado)`:**
  - `estado = { animoVecino: 'feliz' | 'asustado', progresoGiro: Number (0..1), vibracion: Number }`
  - Gira `grupoCartel` 180° de golpe con `easeOutBack` y vibra el megáfono mientras la casa permanece completamente tranquila e inmutable.

#### 5. `mesa_cotidiana.js` — Clase `MesaCotidiana`
- **Concepto:** Mesa de madera dividida en dos acciones: una caja negra enredada con engranajes confusos y un gran `?` que es empujada fuera de la mesa, frente a objetos claros y cotidianos (barra de chocolate, botella, cartera de cuero) que se acomodan ordenadamente.
- **Geometrías y proporciones:**
  - Tablero de mesa (`3.8 × 0.22 × 2.4`) en madera `#B87D4B`.
  - Caja confusa (`BoxGeometry(1.1, 1.1, 1.1)`) en tinta `#1A1B1E` rodeada de 3 aros torcidos (`TorusGeometry`) y signo `?` en rojo `#D45542` (`grupoCajaConfusa`).
  - 3 objetos simples (`grupoObjetosClaros`): tableta de chocolate con cuadrícula en relieve (`#6B3E26` con envoltura mostaza), botella verde de refresco y cartera de cuero doblada (`BoxGeometry` biselado).
- **Materiales y aristas:** Madera, tinta oscura, mostaza, chocolate, verde, aristas negras definidas.
- **Método `actualizar(t, estado)`:**
  - `estado = { empujarCaja: Number (0..1), mostrarClaros: Number (0..1) }`
  - Desliza `grupoCajaConfusa` fuera del borde izquierdo hasta caer por gravedad, mientras los 3 objetos cotidianos aterrizan con firmeza en el centro de la mesa.

#### 6. `colina_nieve.js` — Clase `ColinaNieve`
- **Concepto:** Larga rampa inclinada nevada con carteles de edad (`11`, `30`, `50`, `80+`) por la que rueda una bola de nieve facetada que empieza diminuta y se vuelve monumental tras cruzar el cartel de los 50 años.
- **Geometrías y proporciones:**
  - Rampa diagonal (`ExtrudeGeometry` de perfil curvo suave, largo `5.4`, ancho `2.2`) en blanco nieve `#FFFBF2` con base rocosa azul `#4A7BA7`.
  - 4 cartelitos de madera clavados a lo largo de la pendiente (`11`, `30`, `50 AÑOS`, `80+`).
  - Bola de nieve (`IcosahedronGeometry(0.22, 1)` escalable dinámicamente en `grupoBola`) que rueda dejando una estela compactada sobre la pendiente.
- **Materiales y aristas:** Blanco nieve, azul hielo, madera en carteles, acento dorado `#E0A43B` en el cartel `50 AÑOS`.
- **Método `actualizar(t, estado)`:**
  - `estado = { progresoBajada: Number (0..1) }`
  - Mueve `grupoBola` a lo largo de la curva de la pendiente, rotándola proporcionalmente a la distancia recorrida y aumentando su radio con curva exponencial suave (`escala = 0.35 + 4.2 * Math.pow(progresoBajada, 2.8)`), de modo que explota en tamaño justo al pasar el cartel `50 AÑOS`.

---

## 6. Storyboard técnico beat por beat (Beat 01 al Beat 09)

### Beat 01 — El Gancho: Tan natural como respirar
- **Archivo:** `proyectos/buffett_como_respirar/beats/beat_01.js`
- **Tiempo y Frames:** `0.0s – 7.5s` (`Frames 0 – 225`)
- **Voz en off:** *"Warren Buffett invirtió durante más de ochenta años... prácticamente hasta el final de su vida. La gente cree que usaba fórmulas secretas, pero para él era tan natural como respirar."*
- **HUD / Subtítulos Hyperframes:**
  - Barra superior inicia en `6 AÑOS`.
  - Subtítulos: `MÁS DE 80 AÑOS INVIRTIENDO` -> `SIN FÓRMULAS SECRETAS` -> `TAN NATURAL COMO RESPIRAR`.
- **Cámara y Easing:** Plano medio ortográfico centrado en `ArbolReloj` (`zoom: 1.25 -> 1.15`, `easeOutCubic`).
- **Coreografía 3D y `fx.js`:**
  - `ArbolReloj` ocupa el centro del tablero crema `#F5EFE4`. Su péndulo de latón oscila con calma (`ritmoRespiracion = 0.45 Hz`) y su copa verde se expande y contrae como una respiración tranquila.
  - En el frame 115 (`3.8s`), cuando se menciona "fórmulas secretas", unas fichas negras con garabatos complejos intentan caer desde arriba pero rebotan y se disuelven limpiamente fuera de cuadro (`fx.js`), dejando solo el árbol sereno.
- **Función de retención:** **Alivio inmediato + curiosidad.** Promete desde el segundo 4 que no habrá tecnicismos aburridos, sino una explicación humana y clara.

### Beat 02 — El origen práctico: La caja de refrescos
- **Archivo:** `proyectos/buffett_como_respirar/beats/beat_02.js`
- **Tiempo y Frames:** `7.5s – 15.5s` (`Frames 225 – 465`)
- **Voz en off:** *"Con apenas seis años compraba una caja de seis refrescos por veinticinco centavos... y vendía cada botella fría a cinco centavos. Ganaba cinco centavos por caja. No inventó nada raro: solo entendió cómo funciona un negocio de verdad."*
- **HUD / Subtítulos Hyperframes:**
  - Viñeta superior: `6 AÑOS · COMPRA: 25¢ / VENDE: 30¢`.
  - Subtítulos: `CAJA DE 6 REFRESCOS` -> `GANABA 5 CENTAVOS` -> `UN NEGOCIO DE VERDAD`.
- **Cámara y Easing:** Paneo lateral limpio hacia la derecha (`x: 0 -> +4.8`, `easeInOutQuart` en 18 frames), `zoom: 1.28`.
- **Coreografía 3D y `fx.js`:**
  - `CajaRefrescos` cae sobre la mesa (`frame 235`, `sacudir(0.05)`). Una moneda de `25¢` entra en escena.
  - Las 6 botellas salen de la caja una tras otra (`frames 270–360`) con pequeñas chispas de frío (`fx.js`), generando 6 monedas de `5¢` que se apilan al lado; la sexta moneda brilla en dorado `#E0A43B` y da un pequeño salto al decir *"ganaba cinco centavos"*.
- **Función de retención:** **Anclaje de sentido común.** Cualquier persona entiende en 5 segundos la base de toda la economía: comprar bien, servir a alguien y quedarse con la diferencia.

### Beat 03 — Ejemplo 1: La panadería de la esquina
- **Archivo:** `proyectos/buffett_como_respirar/beats/beat_03.js`
- **Tiempo y Frames:** `15.5s – 25.5s` (`Frames 465 – 765`)
- **Voz en off:** *"¿Qué sabía él que casi todos olvidan? Primero: no compraba números en una pantalla... compraba negocios como si fueran la panadería de la esquina. Tú no preguntas cada hora cuánto te daría un desconocido por tu panadería; tú miras si el pan es bueno y si hay fila en la puerta."*
- **HUD / Subtítulos Hyperframes:**
  - Viñeta superior: `1. LA PANADERÍA DE LA ESQUINA`.
  - Subtítulos: `NO SON NÚMEROS EN PANTALLA` -> `SI EL PAN ES BUENO` -> `Y HAY FILA EN LA PUERTA`.
- **Cámara y Easing:** Corte suave con desplazamiento hacia arriba-derecha hacia `PanaderiaEsquina` (`zoom: 1.12 -> 1.22` al acercarse a la fila de clientes).
- **Coreografía 3D y `fx.js`:**
  - En el frame 480, una pantallita gris con rayas nerviosas cae de lado y se desliza fuera de plano.
  - En su lugar, `PanaderiaEsquina` se despliega como una maqueta de madera con golpe seco (`frame 525`).
  - La chimenea empieza a soltar nubecitas cel-shaded de olor a pan (`fx.js`), el escaparate se ilumina en tono dorado horno y los 5 clientes aparecen uno por uno haciendo fila feliz frente a la puerta (`frames 640–745`).
- **Función de retención:** **Gran revelación cotidiana.** Desmitifica la bolsa en una sola imagen que nadie vuelve a olvidar.

### Beat 04 — Ejemplo 2: El vecino nervioso
- **Archivo:** `proyectos/buffett_como_respirar/beats/beat_04.js`
- **Tiempo y Frames:** `25.5s – 36.0s` (`Frames 765 – 1080`)
- **Voz en off:** *"Segundo: imagina un vecino nervioso que cada mañana te dice cuánto vale tu casa. Un lunes está feliz y te ofrece el doble; el martes se levanta asustado y te vende la suya regalada. ¿Le harías caso? Claro que no. Buffett solo compraba cuando el vecino entraba en pánico."*
- **HUD / Subtítulos Hyperframes:**
  - Viñeta superior: `2. EL VECINO NERVIOSO`.
  - Subtítulos: `LUNES: TE OFRECE EL DOBLE` (verde) -> `MARTES: REGALADA` (rojo) -> `SOLO COMPRABA EN PÁNICO`.
- **Cámara y Easing:** Paneo rápido a la izquierda (`easeInOutCubic`), `zoom: 1.20`, micro-sacudida en el giro del cartel.
- **Coreografía 3D y `fx.js`:**
  - `CasaVecino` aparece tranquila en el centro.
  - En el frame 840 (`28.0s`), el megáfono vibra y el letrero muestra su cara verde `HOY: $$$ (EL DOBLE)` mientras salen ondas sonoras verdes (`fx.js`).
  - En el frame 915 (`30.5s`), el letrero gira 180° de golpe a rojo `HOY: $ (REGALADA)` (`sacudir(0.06)`).
  - La casa no se mueve ni un milímetro; una bandeja de madera recoge con calma la llave dorada que cae del letrero en rebaja (`frame 1015`).
- **Función de retención:** ***Pattern Interrupt* humorístico y cromático.** El contraste verde/rojo con humor cotidiano reactiva la atención a mitad del video.

### Beat 05 — Ejemplo 3: Solo lo que entiendes
- **Archivo:** `proyectos/buffett_como_respirar/beats/beat_05.js`
- **Tiempo y Frames:** `36.0s – 45.0s` (`Frames 1080 – 1350`)
- **Voz en off:** *"Tercero: si no lo entiendes, no pongas tu dinero ahí. Él invertía en cosas que veía todos los días: refrescos, chocolates, zapatos, seguros. Si un negocio no se lo podía explicar a un niño... simplemente pasaba de largo."*
- **HUD / Subtítulos Hyperframes:**
  - Viñeta superior: `3. SOLO LO QUE ENTIENDES`.
  - Subtítulos: `SI NO LO ENTIENDES, NO ENTRES` -> `COSAS DE TODOS LOS DÍAS` -> `EXPLICABLE A UN NIÑO`.
- **Cámara y Easing:** Vista ortográfica picada (`elevación 32°`, `zoom: 1.18`) sobre `MesaCotidiana`.
- **Coreografía 3D y `fx.js`:**
  - En el frame 1095, `grupoCajaConfusa` (la caja negra con aros enredados y un `?` rojo) vibra en el centro de la mesa.
  - En el frame 1140, es empujada limpiamente hacia el borde izquierdo y cae fuera de plano.
  - Entre los frames 1175 y 1275, aterrizan con ritmo musical (`1-2-3`) la barra de chocolate, la botella de refresco y la cartera de cuero sobre el centro cálido de la mesa, rodeados de un destello sutil (`fx.js`).
- **Función de retención:** **Regla accionable inmediata.** El espectador siente: *"Esto sí lo puedo aplicar hoy mismo en mi vida"*.

### Beat 06 — Ejemplo 4: La bola de nieve en la colina
- **Archivo:** `proyectos/buffett_como_respirar/beats/beat_06.js`
- **Tiempo y Frames:** `45.0s – 55.5s` (`Frames 1350 – 1665`)
- **Voz en off:** *"Y cuarto: el truco más grande era una bola de nieve. Empiezas temprano en una colina muy larga. Al principio casi ni crece... pero si nunca la sueltas, con los años se vuelve gigante. Casi todo el dinero que ganó llegó después de cumplir cincuenta años."*
- **HUD / Subtítulos Hyperframes:**
  - Viñeta superior: `4. LA BOLA DE NIEVE`.
  - Etiqueta destacada en `frame 1560`: `CASI TODO LLEGÓ DESPUÉS DE LOS 50`.
  - Barra superior avanza de `11 AÑOS` hasta `80+ AÑOS`.
- **Cámara y Easing:** Alejamiento progresivo siguiendo la bajada (`zoom: 1.35 -> 0.92`, `easeInOutSine`) para que el espectador sienta la escala gigante de la bola al final.
- **Coreografía 3D y `fx.js`:**
  - `ColinaNieve` entra en cuadro. En el frame 1380, una bolita diminuta empieza a rodar desde el cartel `11`.
  - Pasa el cartel `30` todavía pequeña (`frame 1465`).
  - Al cruzar el cartel dorado `50 AÑOS` (`frame 1545`), su tamaño se dispara rodando cuesta abajo, levantando partículas de nieve cel-shaded (`fx.js`) hasta convertirse en una esfera monumental al llegar al cartel `80+` (`sacudir(0.08)`).
- **Función de retención:** **Clímax visual.** Explica el poder del tiempo sin pronunciar jamás jerga financiera, usando la metáfora favorita del propio Buffett.

### Beat 07 — La esencia: Cuidar un árbol
- **Archivo:** `proyectos/buffett_como_respirar/beats/beat_07.js`
- **Tiempo y Frames:** `55.5s – 64.5s` (`Frames 1665 – 1935`)
- **Voz en off:** *"Por eso nunca dejó de invertir. Él sabía que el dinero crece igual que un árbol: eliges buena tierra, plantas la semilla y dejas que pasen los años sin arrancarlo cada vez que llueve."*
- **HUD / Subtítulos Hyperframes:**
  - Subtítulos: `EL DINERO CRECE COMO UN ÁRBOL` -> `BUENA TIERRA Y PACIENCIA` -> `SIN ARRANCARLO CUANDO LLUEVE`.
- **Cámara y Easing:** Transición suave hacia `ArbolReloj` en modo brote -> árbol adulto (`zoom: 1.15`, estable y serena).
- **Coreografía 3D y `fx.js`:**
  - La maceta terracota aparece en el centro. Una semilla dorada cae en la tierra (`frame 1730`), brota el tronco y crece la copa completa (`crecimiento: 0 -> 1`).
  - Entre los frames 1830 y 1900, caen líneas estilizadas de lluvia cel-shaded (`fx.js`); el árbol se mece suavemente pero sus raíces y su maceta ni se inmutan, y al cesar la lluvia la copa brilla más verde.
- **Función de retención:** **Conexión emocional directa con la vida.** Responde por qué nunca se jubiló: nadie abandona el jardín que ama cuidar.

### Beat 08 — La prisa contra la paciencia
- **Archivo:** `proyectos/buffett_como_respirar/beats/beat_08.js`
- **Tiempo y Frames:** `64.5s – 72.0s` (`Frames 1935 – 2160`)
- **Voz en off:** *"La mayoría pierde porque quiere hacerse rica antes del fin de semana. Buffett entendió que la paciencia siempre le gana a la prisa... en el dinero y en la vida."*
- **HUD / Subtítulos Hyperframes:**
  - Contraste limpio: `PRISA DE FIN DE SEMANA` (tachado terracota) vs. `PACIENCIA DE AÑOS` (verde).
- **Cámara y Easing:** Plano medio estable (`zoom: 1.12`), ligero empuje hacia el centro en los últimos 30 frames.
- **Coreografía 3D y `fx.js`:**
  - A la izquierda, un cohete de papel rojo despega descontrolado en zig-zag y se desinfla cayendo en 45 frames (`frames 1950–2010`).
  - A la derecha, los elementos clave de la historia (la botella de refresco, el pan dorado y el péndulo del árbol) avanzan en una marcha constante, sólida y sin pausas sobre un riel de madera.
- **Función de retención:** **Espejo vital.** Aterriza el aprendizaje del dinero a la filosofía de vida general.

### Beat 09 — Remate filosófico y Loop perfecto
- **Archivo:** `proyectos/buffett_como_respirar/beats/beat_09.js`
- **Tiempo y Frames:** `72.0s – 78.0s` (`Frames 2160 – 2340`)
- **Voz en off:** *"[SILENCIO 0.4s] Al final, su secreto nunca fue ser el más listo de la sala... sino tener la calma de seguir respirando cuando todos los demás salen corriendo."*
- **HUD / Subtítulos Hyperframes:**
  - Subtítulo limpio centrado: `NO ERA EL MÁS LISTO` -> `ERA EL MÁS CALMADO` -> `SEGUIR RESPIRANDO`.
  - Barra superior llega suavemente a `90+ AÑOS`.
- **Cámara y Easing:** Acercamiento tranquilo a `ArbolReloj` (`zoom: 1.15 -> 1.25`, `easeInOutSine`), empatando en el `frame 2339` la posición exacta del `frame 0` para loop infinito.
- **Coreografía 3D y `fx.js`:**
  - Tras 12 frames de quietud (`2160–2172`), el `ArbolReloj` vuelve al centro del tablero.
  - Su péndulo oscila una última vez con ritmo pausado mientras la copa inhala y exhala suavemente, cerrando exactamente en el ángulo de inicio del Beat 01.
- **Función de retención:** **Sensación de paz + Loop invisible.** Provoca que la gente lo vuelva a ver, lo guarde y se lo envíe a familiares o amigos.

---

## 7. Ingeniería de audio completa

### Dirección de voz (`locucion.wav`)
- **Personalidad vocal:** Voz cálida, cercana y pausada (tono conversacional de alguien sabio y amable, nunca gritón ni vendedor). Sonrisa sutil en la anécdota de los refrescos y el vecino nervioso; calma profunda en el cierre del árbol.
- **Procesamiento:** Filtro paso alto `80 Hz`, compresión transparente `2.5:1` (`attack 15 ms`, `release 100 ms`), calidez ligera en `220 Hz` (`+1.5 dB`) y claridad en `3.5 kHz` (`+1.8 dB`).

### Tabla de SFX sincronizados por beat

| Beat | Tiempo (s) | Frame | Archivo SFX | Descripción sonora | Nivel (dB) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | `0.40s` | `12` | `pendulo_madera_suave.wav` | Tic-tac cálido de reloj de madera + brisa suave entre hojas | `-12 dB` |
| **02** | `7.83s` | `235` | `caja_madera_y_vidrio.wav` | Golpe de caja de madera + tintineo fresco de botellas y monedas de `5¢` | `-9 dB` |
| **03** | `17.50s` | `525` | `campanilla_panaderia.wav` | Campanilla clásica de puerta de panadería + murmullo cálido breve | `-10 dB` |
| **04** | `28.00s` | `840` | `letrero_feliz.wav` | Timbre alegre de mostrador + resorte ligero | `-10 dB` |
| **04** | `30.50s` | `915` | `letrero_panico_giro.wav` | Giro rápido de cartel de madera + bocina cómica suave | `-9 dB` |
| **05** | `38.00s` | `1140` | `caja_deslizar_fuera.wav` | Empujón de caja sobre madera + 3 golpes secos cálidos (chocolate, botella, cartera) | `-10 dB` |
| **06** | `46.00s` | `1380` | `nieve_rodando.wav` | Crujido suave de nieve que crece en cuerpo grave al pasar el cartel de `50 AÑOS` (`51.5s`) | `-8 dB` |
| **07** | `61.00s` | `1830` | `lluvia_breve_y_hojas.wav` | Lluvia suave de 2 segundos que cesa dejando el péndulo firme | `-12 dB` |
| **08** | `65.00s` | `1950` | `cohete_papel.wav` | Silbido corto de papel que se desinfla + marcha firme de madera | `-10 dB` |
| **09** | `72.00s` | `2160` | `silencio_y_pendulo.wav` | Corte de música a silencio `0.4s` + último tic-tac cálido y respiración de hojas | `-11 dB` |

### Diseño musical por actos y niveles de *ducking*
- **Acto I (`0.0s – 15.5s`):** Guitarra acústica fingerpicking suave + piano cálido (`86 BPM`). Nivel base `-17 dB` (*ducking* a `-23 dB` bajo voz).
- **Acto II (`15.5s – 55.5s`):** Entra percusión ligera con escobillas y marimba de madera que acompaña con ritmo simpático la panadería, el vecino nervioso y la bola de nieve (`-15 dB`, *ducking* a `-21 dB`).
- **Acto III (`55.5s – 72.0s`):** Cuerdas cálidas sostenidas y piano lento que transmiten tranquilidad y sabiduría (`-16 dB`).
- **Silencio dramático (`72.0s – 78.0s`):** La música se desvanece por completo en `72.0s`, dejando solo la voz cercana y el péndulo del árbol.

### Comando `ffmpeg` exacto para la mezcla final
```bash
ffmpeg -y \
  -i proyectos/buffett_como_respirar/salida/video_con_hud.mp4 \
  -i proyectos/buffett_como_respirar/audio/locucion.wav \
  -i proyectos/buffett_como_respirar/audio/musica_actos.wav \
  -i proyectos/buffett_como_respirar/audio/sfx_master.wav \
  -filter_complex "\
    [1:a]highpass=f=80,acompressor=threshold=-18dB:ratio=2.5:attack=15:release=100,volume=1.0[voz]; \
    [2:a]afade=t=out:st=71.4:d=0.6,volume=-15dB[mus_raw]; \
    [mus_raw][voz]sidechaincompress=threshold=-28dB:ratio=4:attack=25:release=250[mus_duck]; \
    [3:a]volume=0.95[sfx]; \
    [voz][mus_duck][sfx]amix=inputs=3:duration=first:dropout_transition=0,loudnorm=I=-14:TP=-1.5:LRA=7[aout]" \
  -map 0:v:0 -map "[aout]" \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -ar 48000 \
  -t 78.0 \
  proyectos/buffett_como_respirar/salida/FINAL_buffett_como_respirar.mp4
```

---

## 8. Plan de implementación y QA

### Orden de creación de archivos
1. **`config_proyecto.js`**: Constantes deterministas (`FPS = 30`, `TOTAL_FRAMES = 2340`, `ANCHO = 720`, `ALTO = 1280`), paleta HEX y tabla de rangos de frames por beat.
2. **`fx.js`**: Efectos deterministas con semilla fija (`semilla = 1930`): nubecitas de panadería, chispas de frío en botellas, ondas del megáfono, nieve levantada por la bola y gotas de lluvia cel-shaded.
3. **`utileria/*.js`**: Programar y probar aisladamente `arbol_reloj.js`, `caja_refrescos.js`, `panaderia_esquina.js`, `casa_vecino.js`, `mesa_cotidiana.js` y `colina_nieve.js`.
4. **`beats/beat_01.js` a `beats/beat_09.js`**: Coreografías por bloque con entradas físicas limpias y sin guías translúcidas.
5. **`escena_principal.js`**: Enlazar `window.irAFrame(frame)`, `window.__TIMELINE_INFO__` y `window.__VIDEOCODE_LISTO__ = true`.
6. **`hyperframes/capa_editorial.html` y `sincronia_subtitulos.json`**: Componer subtítulos y viñetas prácticas sobre el video 3D base.
7. **Mezcla final con `ffmpeg`**.

### Comandos de preview y render
```bash
# 1. Revisión rápida en 10 frames representativos (1 por beat + cierre)
node scripts/render_preview.mjs --proyecto buffett_como_respirar --frames 0,120,340,610,920,1210,1510,1790,2040,2339

# 2. Exportación determinista completa en VIDEOCODE
node scripts/render_video.mjs --proyecto buffett_como_respirar --fps 30 --ancho 720 --alto 1280 --salida proyectos/buffett_como_respirar/salida/video_3d_base.mp4
```

### Checklist visual y técnico antes de exportar
- [ ] **Cero tecnicismos:** Ni la voz en off, ni los subtítulos Hyperframes ni los carteles 3D contienen jerga financiera pesada.
- [ ] **Determinismo perfecto:** Renderizar `window.irAFrame(1545)` repetidas veces da exactamente la misma posición de la bola de nieve y sus partículas.
- [ ] **Cero piezas fantasma azules:** Todos los props son opacos cel-shaded de 3 bandas con `EdgesGeometry` en `#1A1B1E`.
- [ ] **Código 100% en español:** Carpetas, archivos, clases, métodos y variables en español.
- [ ] **Zonas seguras respetadas:** Subtítulos y viñetas visibles sin solaparse con los botones laterales ni la descripción inferior de Reels/TikTok/Shorts.
- [ ] **Empate de loop:** El `frame 2339` coincide con el `frame 0` en posición del `ArbolReloj`, ángulo del péndulo e iluminación, y el audio final mide `-14 LUFS`.

---

## 9. Copy de publicación

### Propuesta 1 (Cercana y práctica)
> La gente cree que Warren Buffett usaba fórmulas secretas imposibles de entender. En realidad, veía la economía igual que la vida diaria:
>
> 🥖 Compraba negocios como si fueran la panadería de la esquina.
> 🏡 Ignoraba al vecino nervioso que cambia el precio de tu casa cada mañana.
> 🍫 Solo ponía su dinero en cosas que podía explicarle a un niño.
> ❄️ Y dejó que su bola de nieve rodara durante décadas sin soltarla.
>
> Por eso nunca se jubiló: cuando entiendes así el dinero, invertir es tan natural como respirar.
>
> ¿Cuál de estos 4 ejemplos te hizo ver el dinero más claro? 👇
>
> #WarrenBuffett #FinanzasSimples #SentidoComun #DineroYVida #EducacionFinanciera

### Propuesta 2 (Reflexiva / ideal para compartir)
> El dinero crece igual que un árbol: eliges buena tierra, plantas la semilla y dejas que pasen los años sin arrancarlo cada vez que llueve. 🌱
>
> Warren Buffett invirtió más de 80 años porque nunca buscó hacerse rico el fin de semana. Entendió que la paciencia siempre le gana a la prisa —en el dinero y en la vida.
>
> Compártelo con alguien que crea que entender el dinero es demasiado complicado. ✨
>
> #SabiduriaFinanciera #WarrenBuffett #Paciencia #HabitosDeExito #AprenderFacil