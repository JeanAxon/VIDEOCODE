# Biblia de Estilo Visual — VIDEOCODE

> **Alcance:** Solo para el estilo 3D toon, que no tiene estación propia (`CATALOGO_ESTILOS.md`). No rige Laboratorio 2D, Estudio 3D, 3D procedural ni Flash.

Documento técnico y medible derivado del análisis directo de las referencias (`ref1_grilla.png`, `ref2_grilla.png`, `ref3_grilla.png` y frames HD `ref3_hd_02.png`, `ref3_hd_10.png`, `ref3_hd_20.png`, `ref3_hd_30.png`).

---

## 1. Formato y Lienzo Base

- **Resolución nativa:** `720 × 1280 px` (vertical `9:16`).
- **Tasa de cuadros:** `30 fps` (render determinista cuadro a cuadro: `t = frame / fps`).
- **Determinismo:** Todo el movimiento, partículas, distribución de césped y cámara dependen exclusivamente del tiempo `t` (en segundos) y de generadores pseudoaleatorios con semilla fija (Mulberry32). Prohibido usar `Date.now()`, `performance.now()` o `Math.random()`.

---

## 2. Paleta Hexadecimal Exacta

Medida directamente sobre los frames HD de referencia (`ref3_hd_02.png`, `ref3_hd_20.png`, `ref3_hd_30.png`):

| Elemento | Rol | Hexadecimal | Notas de uso |
|---|---|---:|---|
| **Cielo / Fondo superior** | Fondo atmosférico | `#91AAC0` | Azul grisáceo mate en planos con horizonte visible |
| **Horizonte / Bruma** | Banda de transición | `#C1C1BC` | Franja clara sobre el horizonte |
| **Muro / Fondo lejano** | Plano secundario | `#BDB19D` | Beige desaturado opcional en planos bajos |
| **Césped base (iluminado)** | Suelo principal | `#97BC67` | Verde pastel cálido, mate, sin especular |
| **Césped en sombra dura** | Sombra proyectada | `#7BAC4D` | Tono de sombra limpia sobre el plano de césped |
| **Briznas de césped** | Detalle instanciado | `#75A847` | Pequeños triángulos/hojas oscuras dispersas con semilla |
| **Madera clara (cara superior)** | Banda Toon alta | `#C99D6B` | Caras que reciben luz directa cenital/frontal |
| **Madera media (cara frontal)** | Banda Toon media | `#B67B46` | Tono base principal de las vigas |
| **Madera oscura (cara en sombra)** | Banda Toon baja | `#78482F` | Caras laterales en sombra (profunda `#6C402D`) |
| **Vetas de madera** | Textura procedural 2D | `#8F5B33` | Líneas onduladas orgánicas de bajo contraste sobre la base |
| **Sello impreso en madera** | Marca / detalle | `#200800` | Tinta marrón casi negra estampada en cara lateral |
| **Contornos / Aristas (Ink)** | Siluetas y bordes | `#141414` | Negro carbón sólido para líneas de tinta |
| **Texto titular neutro** | HUD superior estándar | `#161616` | Negro sólido de alto contraste sobre césped |
| **Texto titular alerta** | HUD superior énfasis | `#E5392E` | Rojo bermellón vivo para giros, alertas o conclusiones |
| **Texto detalle / Callout 3D** | Etiquetas sobre escena | `#FFFFFF` | Blanco puro con línea indicadora y punto de anclaje |

---

## 3. Iluminación y Sombreado (Cel-Shaded / Toon)

- **Material base:** `THREE.MeshToonMaterial` con `gradientMap` construido mediante `THREE.DataTexture` de **3 bandas discretas** (sombra, tono medio, luz) usando `THREE.NearestFilter` en `minFilter` y `magFilter`, `generateMipmaps = false`.
- **Cero brillo especular:** Sin reflejos plásticos ni `MeshStandardMaterial` metálico en madera o césped.
- **Esquema de luces:**
  - **Luz direccional principal (Sol):** color `#FFFDF5`, intensidad `1.35`, posición diagonal superior izquierda/frontal (ej. `(10, 18, 12)`), proyectando **sombras duras** (`PCFShadowMap` con mapa `2048 × 2048` y frustum ortográfico ajustado a la escena para bordes definidos, sin desenfoque borroso).
  - **Luz ambiental / hemisférica:** `HemisphereLight('#DCE8F2', '#7A9A54', 0.72)` para evitar sombras negras absolutas y mantener la calidez pastel del estilo.
- **Gestión de color:** `renderer.outputColorSpace = THREE.SRGBColorSpace` y `renderer.toneMapping = THREE.NoToneMapping` para preservar la fidelidad exacta de la paleta hexadecimal.

---

## 4. Contornos Negros (Ink Outlines)

- **Grosor objetivo en pantalla (720×1280):** `1.5 px – 2.0 px` constantes, nítidos y sin parpadeo temporal.
- **Doble capa de contornos:**
  1. **Post-procesado (`EffectComposer`):** pase de detección de contornos por profundidad y normales (operador Sobel sobre render targets de profundidad y normales) que traza siluetas externas, solapamientos entre vigas y bordes curvos de perforaciones CSG.
  2. **Aristas geométricas (`EdgesGeometry`):** `THREE.LineSegments` con umbral de ángulo `24°`–`30°` en color `#141414` sobre sólidos geométricos (vigas y perforaciones), garantizando esquinas de 90° limpias incluso cuando dos caras tienen profundidad similar.
- **Exclusión de ruido:** El plano del césped y las briznas no deben generar contornos negros ruidosos en el shader de bordes.

---

## 5. Cámara y Encuadre

- **Tipo principal:** `THREE.OrthographicCamera` en vista isométrica / 3/4 picada (elevación típica `28° – 38°`), ideal para claridad didáctica, construcciones geométricas e ilusiones ópticas.
- **Rig de interpolación determinista:** La cámara se controla mediante keyframes o funciones de `t` sobre tres parámetros: `posicion` (`Vector3`), `objetivo` (`Vector3`) y `zoom` (`number`), además de `derivaSutil(t)` para mantener micro-vida imperceptible entre acciones.
- **Encuadre vertical 9:16:** El sujeto principal debe ocupar el **centro-bajo visual (`40% – 72%` de la altura)** para que las piezas entrantes o que caen nunca invadan ni tapen la zona segura del titular superior (`0% – 22%`).

---

## 6. Tipografía y Zona Segura (720 × 1280)

### 6.1 Titular Superior (HUD)
- **Zona segura:** Dentro del **22% superior** del lienzo (`top: 7.5%` a `20%`), centrado horizontalmente con márgenes laterales del `6%`.
- **Tipografía:** Sans-serif geométrica moderna en **MAYÚSCULAS** (`"Futura Md BT", "Bahnschrift", "Montserrat", "Segoe UI", system-ui, sans-serif`), peso `800`, `letter-spacing: 0.035em`, `line-height: 1.06`, con halo sutil `0 3px 0 rgba(255,255,255,0.45)`.
- **Tamaño relativo:** `54 px – 60 px` (defecto `56 px`) en 720×1280.
- **Entrada tipo golpe seco ("pop"):** Escala `0.88 → 1.0` en `0.12 s` con `easeOutBack` y opacidad completa casi instantánea (~1 frame); corte limpio entre titulares sin fundidos grisáceos intermedios.
- **Código de colores:**
  - `negro`: `#161616` (narración neutra / estado inicial).
  - `rojo`: `#E5392E` (énfasis, alerta, remate o conclusión).
  - `blanco`: `#FFFFFF` (sobre fondos oscuros o planos de detalle cerrado).

### 6.2 Etiquetas 3D (Callouts)
- **Proyección en tiempo real:** Cada etiqueta recibe una `posicion3D` (`THREE.Vector3`), se proyecta a coordenadas NDC con `vector.project(camara)` y se convierte a píxeles de pantalla `(x, y)` en cada frame.
- **Estilo visual:**
  - Texto en **MAYÚSCULAS**, `#FFFFFF`, `24 px`, peso `800`, con sombra suave de legibilidad (`0 2px 6px rgba(0,0,0,0.45)`).
  - Línea indicadora SVG blanca (`#FFFFFF`, `stroke-width: 2 px`) desde el punto de anclaje hasta la etiqueta desplazada.
  - Punto de anclaje circular blanco (`r = 4.5 px`) con borde sutil oscuro opcional para contraste sobre madera clara.

---

## 7. Reglas de Ritmo, Easing y Loop

- **Regla de dinamismo:** Ningún plano puede permanecer estático más de `2.0 s`. Siempre debe haber al menos una acción activa: entrada de geometría, rotación/paneo de cámara, cambio de titular o revelación de etiqueta.
- **Curvas de easing estándar:**
  - **Entradas de objetos (impacto / aparición):** `easeOutBack` (rebote elástico limpio y controlado) o `easeOutBounce` para caídas físicas estilizadas.
  - **Movimientos de cámara:** `easeInOutCubic` para giros y desplazamientos fluidos.
  - **Aparición de HUD / Callouts:** `easeOutCubic` en `0.25 s – 0.35 s` (opacidad + micro-desplazamiento vertical de `10 px` o escala `0.92 → 1.0`).
- **Loop limpio:** Al cerrar un clip cíclico, el último estado debe preparar o retornar limpiamente al encuadre inicial sin saltos de iluminación ni parpadeos de contorno.

### 7.1 Reglas obligatorias de limpieza visual y ritmo

- **Guías temporales:** toda flecha (`crearFlecha3D`) o silueta guía (`crearMaterialFantasma`) debe desaparecer o encogerse a escala `0` en cuanto su pieza llegue a la posición final (nunca quedar congelada sobre piezas ya ensambladas).
- **Zona segura en planos cerrados (zoom):** mantener despejado el 24% superior del cuadro para que ninguna geometría atraviese por detrás del titular superior.
- **Cero colas muertas:** no dejar más de `0.6 s` de inactividad tras concluir la última animación de un beat; ajustar la duración del beat o encadenar la siguiente transición de cámara.
- **Contraste figura-fondo:** si los objetos principales son oscuros (nogal, metal negro), el suelo/fondo debe ser claro y mate para que destaquen el volumen y los contornos `#141414`.

---

## Reglas de Dirección y Cámara (No Negociables)

Estas reglas prevalecen sobre cualquier otra indicación de este documento y sobre la costumbre de reutilizar encuadres entre beats.

- **Cuarta pared abierta:** ningún escenario en `libreria/` o `utileria/` puede colocar columnas, vigas ni muros entre la cámara principal y el sujeto. Si existen estructuras frontales, deben ir desplazadas fuera del eje de cámara o en un grupo ocultable desactivado por defecto.
  - **Prohibido cruzar detrás de muros del escenario:** todo ángulo "3/4 opuesto" debe hacerse invirtiendo el eje lateral (`X` izquierda ↔ derecha) manteniendo siempre la cámara del lado abierto frontal (nunca detrás de la pared trasera del diorama).
- **Anti-monotonía de cámara:** prohibido mantener el mismo encuadre más de 2 beats seguidos. Alternar entre plano general, plano medio, plano detalle (zoom a la pieza que entra), ángulo cenital y 3/4 opuesto.
- **Ciclo de vida estricto de guías:** toda flecha, cota o silueta fantasma nace y muere dentro de su propio beat. Ningún beat hereda guías encendidas del anterior.
- **Movimiento real por estaciones:** en líneas de ensamblaje o procesos secuenciales, el sujeto debe avanzar físicamente a lo largo de la línea entre estaciones (con cámara haciendo tracking o corte a la siguiente estación), nunca ensamblarse estacionado en el mismo punto.
- **Ficha obligatoria en `plan_beats.md`:** cada beat debe declarar explícitamente `Plano`, `Cámara (posición, target y tipo de movimiento)`, `Estado de guías (inicio y fin)` y `Fondo despejado`.
- **Sin piezas fantasma azules como guía de ensamblaje:** prohibido usar hologramas o siluetas fantasma azules/translúcidas para indicar dónde encajará una pieza. Las piezas entran directamente por movimiento físico (caída, desplazamiento, grúa o encaje), usando como máximo una flecha breve si hace falta aclarar una acción mecánica compleja.
- **Cero traspasos en ensambles y flechas:** ningún objeto debe atravesar otro (ni el suelo, ni encimeras) durante su animación de entrada, y ninguna flecha 3D debe cruzar o penetrar la geometría.
- **Apoyo exacto al ras del suelo y sólidos opacos:** las bases, patas, pezuñas y arbustos deben apoyarse limpiamente sobre el plano del suelo sin hundirse ni fusionarse; toda cavidad (lavabos, recipientes) debe cerrar su geometría hasta el centro con `DoubleSide` para evitar transparencias no deseadas.
- **Variedad sonora y cero saturación de SFX:** priorizar efectos temáticos precisos sincronizados a la acción física (agua, llaves, encajes, cierres) en lugar de repetir clics genéricos en cada beat.

---

## Reglas de Visualización de Datos, Recortes 2D/3D y Continuidad

Aprendizajes verificados en producción para videos explicativos de datos y personajes estilizados:

- **Recortes PNG sin sangrado Sobel ni círculos detrás:** cuando se monte una ilustración/caricatura PNG con transparencia en 3D, generar un oclusor con la silueta poligonal exacta del canal alfa (`crearGeometriaSiluetaPNG` en `libreria/graficosDatos.js`) justo detrás del plano (`z = -0.004`). Nunca usar círculos, óvalos ni discos visibles detrás de rostros.
- **Gráficos pastel 3D en el piso:** construir cada tajada con polígono explícito desde el centro `(0, 0)` (`crearPastelPiso3D` en `libreria/graficosDatos.js`) —evitando `THREE.Shape.absarc` directo que puede generar segmentos de cuerda— y orientar las tajadas menores hacia el frente para que el pastel completo quepa en 9:16 y cada personaje permanezca dentro de su propia tajada sin solaparse.
- **Pilares y barras sin cajas negras + brillo selectivo:** usar tipografía 3D en relieve grande sobre fondo transparente (`crearBarraDatos3D`). Resaltar al líder con brillo dorado en el pilar (`fijarLider`) **únicamente** en los beats donde la narración lo señala como `#1`, y jamás colocar íconos flotantes ni etiquetas (`etiqueta3D`) tapando caras, cuerpos o cifras.
- **Sincronización estricta 1 a 1 (voz, tabla y pilares):** cuando una narración recorra pruebas o etapas con puntajes, la altura del pilar, el número visible en el pilar (siempre con `Math.min` para evitar sobrepasos por `easeOutBack`) y la tabla desplegable inferior deben coincidir al centésimo exacto y reflejar el cambio de prueba claramente.
- **Tablas HUD desplegables con sustento:** preferir una tarjeta clara que entra y sale desde el borde inferior solo cuando se necesita, incluyendo una nota breve del criterio o fuente de los datos cuando se trate de estimaciones o simulaciones.
- **Continuidad de cámara dentro de la misma escena:** en beats consecutivos que comparten escenario, igualar `(posicion, objetivo, zoom)` finales del beat `N` con los iniciales del beat `N+1` para eliminar saltos bruscos y mantener estable la escala del fondo.
- **Flujos de elementos discretos en lugar de tubos continuos:** para representar envío de votos, paquetes o mensajes entre puntos de un mapa, usar objetos 3D volando en arco (`crearFlujoObjetosArco`) en lugar de tubos rayados continuos.
- **Expresiones emocionales dirigidas:** mantener los personajes en expresión neutra por defecto y activar emociones (risa, llanto, sorpresa) solo cuando la narración señala explícitamente ese momento.

---

## Reglas de Mundo Vivo, Física Reactiva y Continuidad Cinematográfica (Stupy Doo 3D)

Estas reglas elevan cualquier explicación 3D de un "diagrama sobre fondo plano" a una escena viva, creíble y memorable:

- **Prohibido el vacío monótono (escena siempre habitada):** nunca presentar un modelo aislado sobre un plano vacío de color sólido. Construir un entorno cel-shaded vivo y coherente con el tema: pradera con césped instanciado que responde a la brisa, cielo pastel con nubes 3D desplazándose determinísticamente, vegetación o arquitectura de horizonte (árboles bajos, arbustos, señalización, banco de taller) y micro-detalles con vida propia (p. ej. una hormiga caminando por el pedestal, flores o herramientas), manteniendo siempre despejado el 24% superior del titular HUD y bajo el contraste global (`<= 0.25`).
- **Física reactiva acoplada (cero temblor decorativo):** eliminar micro-temblores sin causa física (`derivaSutil` exagerada o senoidales genéricas). Todo movimiento debe obedecer a causa → efecto real: acople cinemático exacto (`ΔL = r · Δθ` entre cintas, ruedas, carreteras y engranes), compresión de suspensión y cabeceo por inercia al frenar, contacto mecánico real entre piezas (si una palanca sube, es porque la pieza inferior la empuja) y rebotes elásticos amortiguados (`exp(-k·t)·sin(ω·t)`) en los impactos.
- **Un solo mundo continuo y continuidad estricta de cámara:** ubicar las estaciones del relato (modelo principal, demostración en contexto, desmentido de mitos, aplicaciones) dentro de un mismo espacio continuo en lugar de teletransportar o borrar el escenario entre beats. Igualar `(posicion, objetivo, zoom)` finales del beat `N` con los iniciales del beat `N+1` mediante travellings, grúas y órbitas motivadas por la acción, de modo que el espectador sienta que recorre físicamente el mismo mundo animado.
- **Texturas en todos los objetos (cero bloques planos aburridos):** toda superficie visible debe portar textura procedural o mapeo coherente con su material real (madera con vetas, metal cepillado, tejido trenzado en cintas, asfalto granulado, plástico microtexturizado, PCB con pistas de cobre, pradera con micro-variación orgánica).
- **Ley absoluta de cero penetración y proporciones exactas:** ningún sólido puede atravesar, hundirse o solaparse con otro (suelo, mesas, ruedas, engranajes, uñas, palancas, cubiertas, flechas). Todas las piezas deben mantener proporciones físicas coherentes entre sí y con el entorno.
- **Sensación espacial real de cámara y desenfoque óptico (DoF):** usar cámara perspectiva cinematográfica (`tipoCamara: 'perspectiva'`, FOV 32°–38°) para que acercar y alejar genere parallax real entre primer plano, sujeto y horizonte; activar el desenfoque de profundidad de campo (`configurarDesenfoqueOptico`) y neblina atmosférica pastel suave para separar nítidamente el sujeto enfocado del fondo lejano.


