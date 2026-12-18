# Plan Maestro de Beats — Ford Modelo T (1913) + Giro Fiesta

- **Proyecto:** `proyectos/ford_modelo_t/`
- **Formato:** `720 × 1280 px` (9:16), `30 fps` determinista (`t = frame / 30`).
- **Duración total:** `90.0 s` exactos (`2700` cuadros) en **20 beats** (`4.0 s – 5.0 s` c/u).
- **Escenario base:** `proyectos/ford_modelo_t/utileria/fabricaFord.js` (`alturaBanda = 0.22`, banda en eje `X`, auto orientado a `+X`, pared trasera en `z = -4.6`, sin techo, cuarta pared abierta).
- **Utilería existente:** `fabricaFord.js` (`crearFabricaFord`), `fordModeloT.js` (`crearFordModeloT`), `ensamblajeChica.js` (`crearChicaDespiezada`). Complementos de `libreria/`: `crearPersonajeBailando`, `crearBolaDisco`, `crearPolvoImpacto`, `crearTornillo`, `crearFlecha3D`.
- **Dirección nueva (no negociable):** **cero piezas fantasma azules/translúcidas en los 20 beats**, incluido el beat 15. Prohibido `crearMaterialFantasma`, siluetas guía y hologramas de encaje; las utilerías exponen `fantasmas` pero **no se usan**. Cada pieza entra por movimiento físico real (caída, desplazamiento, grúa o encaje). Como máximo, una flecha roja breve que nace y muere dentro del mismo beat.
- **Reglas de oro aplicadas (`reglas/ESTILO.md`):**
  - Zona segura superior (`0 % – 24 %`): sujeto en centro-bajo (`obj.y` entre `0.85` y `1.55`), sin geometría detrás del titular.
  - Cero planos estáticos `> 2.0 s`: cada beat tiene `tracking`, acción física encadenada o `corte seco` seguido de movimiento.
  - Cero colas muertas `> 0.6 s`: última acción con margen `< 0.6 s` o encadenada al beat siguiente.
  - Anti-monotonía: máximo **2 beats seguidos** con el mismo `Plano`. La secuencia alterna `General / Medio / Detalle / Cenital / 3/4 Opuesto`.
  - Guías: solo flechas rojas breves fichadas; escala `0` y `visible = false` en el `t` exacto indicado. Ninguna se hereda entre beats.
  - Cuarta pared abierta y cartel `"HIGHLAND PARK · 1913"` limpio en los 20 beats.

---

## Mapa de Estaciones (avance físico real)

| Estación | Nombre | Rango X (centro) | Beats principales |
|---|---|---:|---|
| **E1** | Chasis / Ejes | `x = -4.8` → `-2.8` | `beat_01` – `beat_05` |
| **E2** | Motor / Radiador | `x = -2.4` → `-0.8` | `beat_06` – `beat_08` |
| **E3** | Volante / Ruedas | `x = -0.4` → `1.6` | `beat_08` – `beat_10` |
| **E4** | Body Drop / Techo | `x = 2.0` → `3.6` | `beat_11` – `beat_13` |
| **E5** | Salida y Giro Cómico | `x = 4.4` → `6.0` (salida) / `x = 0.0` (línea cómica) | `beat_14` – `beat_20` |

> Convención: `t` es tiempo normalizado del beat (`0..1`). Todas las cámaras son `tracking` con `easeInOutCubic` + `derivaSutil(t, 1.0)` salvo los `corte seco` explícitos. `f` = cuadro absoluto (`0..2699`).

---

## Resumen de Lotes

| Lote | Beats | Rango Temporal | Duración | Arco Narrativo |
|---|---|---|---:|---|
| **Lote 1** | `beat_01` – `beat_05` | `0.0 s – 22.2 s` | `22.2 s` | General de fábrica → medio de cadena → detalle de chasis/ejes → detalle 3/4 elevado del eje delantero → cierre 3/4 opuesto derecho-frontal (E1) |
| **Lote 2** | `beat_06` – `beat_10` | `22.2 s – 44.5 s` | `22.3 s` | Detalle frontal del motor → detalle 3/4 derecho-frontal del radiador de latón → medio del volante → detalle bajo de ruedas → cenital de verificación (E2→E3) |
| **Lote 3** | `beat_11` – `beat_15` | `44.5 s – 66.7 s` | `22.2 s` | General contrapicado del "Body Drop" → detalle de guardafangos/capota → medio limpio frente al cartel → salida triunfal → corte seco a estación vacía con gancho y `"¿NUEVO MODELO?"` (E4→E5) |
| **Lote 4** | `beat_16` – `beat_20` | `66.7 s – 90.0 s` | `23.3 s` | Medios y detalles alternados ensamblando la chica sin fantasmas → medio-alto con bola disco y apagón → general dinámico con órbita suave para el baile final (E5) |

---

## Lote 1 — General, Cadena, Chasis y Ejes (`beat_01` – `beat_05`, `22.2 s`)

### `beat_01` — La Línea Despierta (`4.6 s`, `0.0–4.6 s`, `f0–137`)
- **Plano:** General.
- **Cámara:** `pos (12.0, 8.5, 12.8) -> (9.8, 7.0, 10.8)`, `target (0.0, 1.35, 0.0) -> (-1.5, 1.25, 0.0)`, `zoom 0.88 -> 1.04`, `movimiento: tracking` suave `easeInOutCubic` + `derivaSutil`.
- **Avance en banda:** **E1 (Chasis/Ejes)**. Banda vacía avanzando a `vel = 1.4`; el punto de montaje E1 queda libre en `x = -4.8`, listo para recibir el chasis. Aún no hay Modelo T en cuadro.
- **Estado de guías:** Sin guías: cero flechas, cero siluetas y cero hologramas. El sentido de la banda se lee en el movimiento físico de rodillos y cadena.
- **Fondo despejado:** Cuarta pared abierta (sin columnas, vigas ni muros en el eje de cámara); cartel `"HIGHLAND PARK · 1913"` limpio y legible en `z = -4.6`.
- **Acción / piezas:** `crearFabricaFord` completo; banda, rodillos y cadena activos; dos pórticos y gancho en reposo (`y = 4.3`). Sin piezas Ford visibles.
- **Titular:** `ASÍ ENSAMBLABA FORD EN 1913` · `negro` · `mostrarTitularPop(tLocal, 0.12)`.
- **Etiqueta 3D:** `(0.0, 0.35, 0.75)` → `LÍNEA MÓVIL` (`t=0.30–0.89`).

### `beat_02` — Cadena y Patín (`4.4 s`, `4.6–9.0 s`, `f138–269`)
- **Plano:** Medio.
- **Cámara:** `pos (8.8, 5.2, 8.2) -> (7.2, 4.6, 7.0)`, `target (-3.2, 0.95, 0.0) -> (-4.2, 0.85, 0.0)`, `zoom 1.18 -> 1.38`, `movimiento: tracking` `easeInOutCubic` siguiendo el patín + `derivaSutil`.
- **Avance en banda:** **E1 (Chasis/Ejes)**. El patín entra desde `x = -8.0` y avanza físicamente hasta `x = -4.8` entre `t=0.05–0.75`; banda a `vel = 1.8`.
- **Estado de guías:** Sin guías: se elimina cualquier flujo cian sobre los carriles; solo cuenta la cadena real que arrastra el patín.
- **Fondo despejado:** Cuarta pared abierta; cartel `"HIGHLAND PARK · 1913"` limpio, sin obstrucción en el encuadre medio.
- **Acción / piezas:** Acercamiento a cadena y rodillos; patín deslizándose sobre la banda hacia E1. Sin piezas Ford armadas.
- **Titular:** `LA BANDA NUNCA SE DETIENE` · `negro`.
- **Etiqueta 3D:** `(-3.6, 0.30, 0.45)` → `CADENA DE ARRASTRE` (`t=0.23–0.86`).

### `beat_03` — Caída del Chasis (`4.5 s`, `9.0–13.5 s`, `f270–404`)
- **Plano:** Detalle.
- **Cámara:** `pos (5.8, 4.2, 6.4) -> (6.4, 3.8, 5.8)`, `target (-4.8, 0.82, 0.0) -> (-4.4, 0.78, 0.0)`, `zoom 1.55 -> 1.72`, `movimiento: tracking` corto `easeInOutCubic` + `derivaSutil`.
- **Avance en banda:** **E1 (Chasis/Ejes)**. `ford.partes.chasis` cae en `x = -4.8` (`y + 3.4 -> posicionFinal`, `t=0.13–0.44`, `easeOutBounce`); tras asentar, la banda lo traslada `x = -4.8 -> -4.0` entre `t=0.70–1.00`. Avance real dentro de E1.
- **Estado de guías:** Flecha roja breve vertical sobre el chasis, visible `t=0.00–0.43`; escala `0` y `visible = false` en **`t=0.44` (1.98 s)** al encajar. Muere en este beat y no se hereda. Cero siluetas fantasma.
- **Fondo despejado:** Cuarta pared abierta; cartel `"HIGHLAND PARK · 1913"` limpio al fondo, fuera del eje cercano pero sin obstrucción.
- **Acción / piezas:** Caída real del bastidor + `crearPolvoImpacto` al tocar la banda (`t=0.44`); micro-asentamiento `t=0.44–0.55`.
- **Titular:** `PASO 1: CHASIS ESCALERA` · `negro`.
- **Etiqueta 3D:** `(-4.4, 0.68, 0.42)` → `ACERO VANADIO` (`t=0.49–0.93`).

### `beat_04` — Detalle 3/4 del Eje Delantero (`4.3 s`, `13.5–17.8 s`, `f405–533`)
- **Plano:** Detalle 3/4 (lado abierto `+Z`, inclinación elevada).
- **Cámara:** `pos (-4.8, 4.0, 6.6) -> (-3.6, 3.8, 6.0)`, `target (-3.2, 0.58, 0.0) -> (-2.8, 0.58, 0.0)`, `zoom 1.42 -> 1.56`, `movimiento: tracking` 3/4 desde el lado abierto `easeInOutCubic` siguiendo el avance + `derivaSutil`.
- **Avance en banda:** **E1 → E2**. Chasis armado avanza `x = -4.0 -> -2.8` durante `t=0.00–1.00` (`vel = 1.5`). `ford.partes.ejeDelantero` entra desde `x + 2.6` relativo y encaja `t=0.35–0.72` (`easeOutBack`).
- **Estado de guías:** Flecha roja breve horizontal de encaje, visible `t=0.00–0.71`; escala `0` y `visible = false` en **`t=0.72` (3.10 s)**. Sin fantasmas ni herencia del beat 03.
- **Fondo despejado:** Cuarta pared abierta; la inclinación elevada deja el riel amarillo fuera del eje horizontal del eje delantero y mantiene el cartel `"HIGHLAND PARK · 1913"` limpio en la pared trasera, sin geometría superpuesta.
- **Acción / piezas:** `chasis` armado; montaje de `ejeDelantero` con ballesta transversal; banda en movimiento continuo.
- **Titular:** `EJE DELANTERO Y BALLESTA` · `negro`.
- **Etiqueta 3D:** `(-2.8, 0.65, 0.55)` → `BALLESTA TRANSVERSAL` (`t=0.74–0.93`).

### `beat_05` — Eje Trasero en 3/4 Opuesto (`4.4 s`, `17.8–22.2 s`, `f534–665`)
- **Plano:** 3/4 Opuesto.
- **Cámara:** `pos (7.2, 4.8, 6.8) -> (6.0, 5.1, 5.8)`, `target (-2.4, 0.95, 0.0) -> (-2.0, 0.95, 0.0)`, `zoom 1.45 -> 1.58`, `movimiento: tracking` `easeInOutCubic` desde 3/4 opuesto derecho-frontal (mismo signo `+Z` que `beat_01`/`beat_06`, `X` invertido) + `derivaSutil`.
- **Avance en banda:** **E1 final → E2**. Conjunto avanza `x = -2.8 -> -2.0` (`t=0.00–1.00`, `vel = 1.4`). `ford.partes.ejeTrasero` entra desde `-X` (`x - 2.6`) y encaja `t=0.12–0.50` (`easeOutBack`); 4 `crearTornillo` bajan girando `t=0.50–0.77`.
- **Estado de guías:** Flecha roja breve horizontal, visible `t=0.00–0.49`; escala `0` y `visible = false` en **`t=0.50` (2.20 s)**. Cero siluetas y cero flechas heredadas.
- **Fondo despejado:** Cuarta pared abierta; el ángulo 3/4 opuesto se logra invirtiendo `X` sin cruzar detrás de la pared trasera (`z = -4.6`), con visión despejada del eje trasero y el cartel `"HIGHLAND PARK · 1913"` al fondo.
- **Acción / piezas:** `chasis` y `ejeDelantero` armados; montaje de `ejeTrasero`, diferencial y tornillería real.
- **Titular:** `EJE TRASERO Y DIFERENCIAL` · `negro`.
- **Etiqueta 3D:** `(-2.3, 0.68, 0.1)` → `DIFERENCIAL CENTRAL` (`t=0.55–0.93`).

---

## Lote 2 — Motor, Radiador, Volante y Ruedas (`beat_06` – `beat_10`, `22.3 s`)

### `beat_06` — Motor en Bajada Frontal (`4.8 s`, `22.2–27.0 s`, `f666–809`)
- **Plano:** Detalle.
- **Cámara:** `pos (5.2, 4.0, 5.4) -> (4.6, 3.6, 4.8)`, `target (-1.4, 1.05, 0.0) -> (-1.2, 1.02, 0.0)`, `zoom 1.72 -> 1.92`, `movimiento: tracking` vertical suave `easeInOutCubic` siguiendo la bajada + `derivaSutil`.
- **Avance en banda:** **E2 (Motor/Radiador)**. Conjunto llega a `x = -1.6` y avanza `x = -1.6 -> -1.2` durante `t=0.00–1.00` (`vel = 0.8`). `fabrica.fijarAlturaGancho(y, -1.2)` baja `ford.partes.motor` desde `y = 3.8` hasta su cuna entre `t=0.08–0.60`.
- **Estado de guías:** Flecha roja breve vertical de bajada, visible `t=0.00–0.59`; escala `0` y `visible = false` en **`t=0.60` (2.88 s)** al asentar. Gancho sube vacío `t=0.62–0.92`. Sin fantasmas.
- **Fondo despejado:** Cuarta pared abierta; detalle frontal con cartel `"HIGHLAND PARK · 1913"` limpio al fondo y sin geometría delantera.
- **Acción / piezas:** `chasis`, `ejeDelantero` y `ejeTrasero` armados; bajada del motor con grúa + `crearPolvoImpacto` suave al asentar.
- **Titular:** `MOTOR DE 4 CILINDROS` · `negro`.
- **Etiqueta 3D:** `(-1.2, 1.12, 0.35)` → `20 CABALLOS DE FUERZA` (`t=0.63–0.94`).

### `beat_07` — Radiador de Latón en 3/4 Derecho-Frontal (`4.5 s`, `27.0–31.5 s`, `f810–944`)
- **Plano:** Detalle 3/4 derecho-frontal (opuesto, desde el lado abierto `+Z`).
- **Cámara:** `pos (3.6, 4.4, 6.2) -> (4.4, 4.1, 5.4)`, `target (-0.8, 1.05, 0.0) -> (-0.6, 1.08, 0.0)`, `zoom 1.58 -> 1.72`, `movimiento: tracking` `easeInOutCubic` en 3/4 derecho-frontal + `derivaSutil`.
- **Avance en banda:** **E2 (Motor/Radiador)**. Conjunto avanza `x = -1.2 -> -0.8` (`t=0.00–1.00`, `vel = 0.9`). `ford.partes.radiador` desciende desde `y + 2.4` al morro (`t=0.11–0.49`, `easeOutBack`), luciendo el latón `#D4A63A`.
- **Estado de guías:** Sin guías: el radiador baja y encaja por movimiento físico; cero flechas, cero siluetas y cero reflejos azules de ensamblaje.
- **Fondo despejado:** Cuarta pared abierta; el 3/4 derecho-frontal mantiene el radiador al frente del motor sin pared trasera entre cámara y sujeto, con el cartel `"HIGHLAND PARK · 1913"` limpio al fondo.
- **Acción / piezas:** `chasis..motor` armados; montaje del radiador de latón en el morro frontal.
- **Titular:** `RADIADOR DE LATÓN 1913` · `negro`.
- **Etiqueta 3D:** `(-0.5, 1.28, 0.0)` → `LATÓN PULIDO` (`t=0.51–0.91`).

### `beat_08` — Volante en Plano Medio (`4.2 s`, `31.5–35.7 s`, `f945–1070`)
- **Plano:** Medio.
- **Cámara:** `pos (5.4, 4.8, 6.4) -> (4.6, 4.6, 5.8)`, `target (-0.2, 1.22, -0.1) -> (0.0, 1.25, -0.1)`, `zoom 1.48 -> 1.64`, `movimiento: tracking` lateral `easeInOutCubic` + `derivaSutil`.
- **Avance en banda:** **E2 → E3 (Volante/Ruedas)**. Conjunto avanza `x = -0.8 -> 0.0` (`t=0.00–1.00`, `vel = 1.6`) cruzando a la estación 3. `ford.partes.volante` entra en diagonal por la columna (`t=0.12–0.50`, `easeOutBack`) y gira `±35°` de prueba (`t=0.57–0.83`).
- **Estado de guías:** Flecha roja breve diagonal, visible `t=0.00–0.49`; escala `0` y `visible = false` en **`t=0.50` (2.10 s)** al encajar. Sin fantasmas.
- **Fondo despejado:** Cuarta pared abierta; plano medio con cartel `"HIGHLAND PARK · 1913"` limpio en el tercio superior del fondo, sin obstrucciones.
- **Acción / piezas:** `chasis..radiador` armados; montaje de columna y volante de madera con giro de verificación.
- **Titular:** `COLUMNA Y VOLANTE` · `negro`.
- **Etiqueta 3D:** `(0.0, 1.52, -0.32)` → `ARO DE MADERA` (`t=0.52–0.90`).

### `beat_09` — Ruedas en Detalle Bajo (`4.0 s`, `35.7–39.7 s`, `f1071–1190`)
- **Plano:** Detalle.
- **Cámara:** `pos (3.8, 1.8, 4.6) -> (4.6, 1.6, 4.0)`, `target (0.6, 0.48, 0.2) -> (1.0, 0.46, 0.2)`, `zoom 2.05 -> 2.28`, `movimiento: tracking` bajo a ras de banda `easeInOutCubic` + `derivaSutil`.
- **Avance en banda:** **E3 (Volante/Ruedas)**. Conjunto avanza `x = 0.0 -> 0.8` (`t=0.00–1.00`, `vel = 1.6`). Las 4 `ford.partes.ruedas[0..3]` entran lateralmente en pares: delanteras `t=0.10–0.45`, traseras `t=0.40–0.75` (`easeOutBack`), con giro al encajar.
- **Estado de guías:** Sin guías: cada rueda se desliza y encaja por movimiento físico; cero flechas y cero siluetas fantasma.
- **Fondo despejado:** Cuarta pared abierta; detalle bajo con horizonte limpio y cartel `"HIGHLAND PARK · 1913"` visible arriba al fondo, fuera de la zona de acción.
- **Acción / piezas:** `chasis..volante` armados; montaje de 4 ruedas de 12 radios con `crearPolvoImpacto` al asentar cada par.
- **Titular:** `RUEDAS CON RADIOS DE MADERA` · `negro`.
- **Etiqueta 3D:** `(1.0, 0.68, 0.85)` → `12 RADIOS DE HICKORY` (`t=0.76–0.95`).

### `beat_10` — Verificación Rodante en Cenital (`4.8 s`, `39.7–44.5 s`, `f1191–1334`)
- **Plano:** Cenital.
- **Cámara:** `pos (4.2, 9.4, 3.6) -> (5.0, 9.0, 4.2)`, `target (1.0, 0.55, 0.0) -> (1.8, 0.55, 0.0)`, `zoom 1.36 -> 1.20`, `movimiento: tracking` cenital `easeInOutCubic` acompañando el rodaje + `derivaSutil`.
- **Avance en banda:** **E3 → E4 (Body Drop/Techo)**. Conjunto rodando avanza `x = 0.8 -> 1.8` (`t=0.00–1.00`, `vel = 1.8`); `ford.girarRuedas(anguloRad)` sincronizado con el desplazamiento real.
- **Estado de guías:** Sin guías: plano limpio de verificación post-montaje; ninguna flecha ni silueta hereda del detalle de ruedas.
- **Fondo despejado:** Cuarta pared abierta; cartel `"HIGHLAND PARK · 1913"` limpio y visible desde la cenital, sin geometría frontal.
- **Acción / piezas:** `chasis..ruedas` armados; rodado de verificación, leve vibración mecánica `t=0.10–0.35`, banda continua.
- **Titular:** `TREN RODANTE COMPLETO` · `negro`.
- **Etiqueta 3D:** `(1.6, 0.52, 0.72)` → `EJES · RUEDAS · CHASIS` (`t=0.30–0.88`).

---

## Lote 3 — Body Drop, Cartel y Salida (`beat_11` – `beat_15`, `22.2 s`)

### `beat_11` — Body Drop Contrapicado (`4.8 s`, `44.5–49.3 s`, `f1335–1478`)
- **Plano:** General.
- **Cámara:** `pos (8.8, 2.6, 9.8) -> (7.2, 3.2, 8.6)`, `target (2.0, 1.55, 0.0) -> (2.4, 1.45, 0.0)`, `zoom 1.08 -> 1.22`, `movimiento: tracking` contrapicado `easeInOutCubic` + `derivaSutil` (cámara baja mirando arriba para acentuar la caída).
- **Avance en banda:** **E4 (Body Drop/Techo)**. Conjunto avanza `x = 1.8 -> 2.4` (`t=0.00–0.20`), se estabiliza en E4 para recibir la carrocería (`t=0.20–0.90`) y reanuda `x = 2.4 -> 2.8` (`t=0.90–1.00`).
- **Estado de guías:** Flecha roja breve vertical de bajada, visible `t=0.00–0.57`; escala `0` y `visible = false` en **`t=0.58` (2.78 s)** al encajar. Gancho sube `t=0.60–0.90`. La carrocería entra real, sin silueta azul previa.
- **Fondo despejado:** Cuarta pared abierta; contrapicado mantiene el techo industrial fuera de cuadro y el cartel `"HIGHLAND PARK · 1913"` limpio al fondo.
- **Acción / piezas:** `chasis..ruedas` armados; `fabrica.fijarAlturaGancho(y, 2.4)` baja `ford.partes.carroceria` (`t=0.08–0.58`, `easeOutCubic` + micro-rebote de suspensión) con `crearPolvoImpacto`.
- **Titular:** `EL FAMOSO "BODY DROP"` · `rojo`.
- **Etiqueta 3D:** `(2.2, 1.48, 0.55)` → `CARROCERÍA TOURING` (`t=0.63–0.94`).

### `beat_12` — Guardafangos y Capota en Detalle (`4.2 s`, `49.3–53.5 s`, `f1479–1604`)
- **Plano:** Detalle.
- **Cámara:** `pos (6.0, 3.6, 5.8) -> (5.4, 3.8, 6.4)`, `target (2.8, 1.02, 0.2) -> (3.0, 1.18, 0.1)`, `zoom 1.72 -> 1.58`, `movimiento: tracking` `easeInOutCubic` con paneo vertical de estribo a capota + `derivaSutil`.
- **Avance en banda:** **E4 (Body Drop/Techo)**. Conjunto avanza `x = 2.8 -> 3.2` (`t=0.00–1.00`, `vel = 0.9`). `ford.partes.guardafangos` encaja `t=0.12–0.52` (`easeOutBack`); `ford.partes.capota` baja `t=0.48–0.81` (`easeOutBack`).
- **Estado de guías:** Sin guías: ambas piezas llegan por desplazamiento y caída reales, sin flechas ni siluetas; la flecha del beat 11 quedó muerta en `t=0.58`.
- **Fondo despejado:** Cuarta pared abierta; detalle con cartel `"HIGHLAND PARK · 1913"` limpio al fondo, sin piezas cruzando la zona superior.
- **Acción / piezas:** `chasis..carroceria` armados; montaje de guardafangos/estribos y capota que completan la silueta.
- **Titular:** `GUARDAFANGOS Y CAPOTA` · `negro`.
- **Etiqueta 3D:** `(3.0, 0.62, 0.86)` → `ESTRIBO LATERAL` (`t=0.53–0.86`).

### `beat_13` — Pase Limpio junto al Cartel (`4.2 s`, `53.5–57.7 s`, `f1605–1730`)
- **Plano:** Medio.
- **Cámara:** `pos (8.6, 4.8, 7.2) -> (10.2, 4.6, 7.6)`, `target (3.2, 1.25, -0.5) -> (4.2, 1.30, -0.5)`, `zoom 1.36 -> 1.28`, `movimiento: tracking` lateral `easeInOutCubic` paralelo a la pared trasera + `derivaSutil`.
- **Avance en banda:** **E4 → E5 (Salida)**. Modelo T 100 % armado avanza `x = 3.2 -> 4.4` (`t=0.00–1.00`, `vel = 2.0`, `ford.girarRuedas` activo) y pasa frente al cartel.
- **Estado de guías:** Sin guías: plano heroico limpio, cero flechas y cero fantasmas.
- **Fondo despejado:** Cuarta pared abierta; cartel `"HIGHLAND PARK · 1913"` perfectamente limpio, centrado y legible como fondo del pase.
- **Acción / piezas:** Ford Modelo T completo rodando; `ford.partes.faros` ya integrados (verificación visual) y leve balanceo de suspensión.
- **Titular:** `HIGHLAND PARK · 1913` · `negro`.
- **Etiqueta 3D:** `(4.0, 1.18, 0.48)` → `FAROS DE CARBURO` (`t=0.20–0.83`).

### `beat_14` — Salida Triunfal en 3/4 Derecho-Frontal (`5.0 s`, `57.7–62.7 s`, `f1731–1880`)
- **Plano:** General / 3/4 derecho-frontal (lado abierto `+Z`).
- **Cámara:** `pos (11.4, 5.2, 7.4) -> (13.0, 5.6, 6.2)`, `target (4.6, 1.15, 0.0) -> (6.0, 1.10, 0.0)`, `zoom 1.22 -> 1.08`, `movimiento: tracking` 3/4 derecho-frontal `easeInOutCubic` acompañando la salida del auto por la banda + `derivaSutil`.
- **Avance en banda:** **E5 (Salida y Giro Cómico)**. El T avanza `x = 4.4 -> 6.2` (`t=0.20–0.92`, `vel = 2.4`), arranque con vibración `t=0.00–0.20` y puff de `crearPolvoImpacto` en ruedas traseras `t=0.20`; se estaciona en `x = 6.2` al final.
- **Estado de guías:** Sin guías: salida limpia, ninguna flecha ni silueta acompaña al vehículo.
- **Fondo despejado:** Cuarta pared abierta; la fábrica y el cartel `"HIGHLAND PARK · 1913"` quedan detrás del auto, nunca entre la cámara y el vehículo.
- **Acción / piezas:** Ford Modelo T 100 % armado saliendo de línea; ruedas girando, polvo trasero y estación central quedando vacía.
- **Titular:** `¡LISTO EN SOLO 93 MINUTOS!` · `negro`.
- **Etiqueta 3D:** `(5.8, 2.05, 0.0)` → `FORD MODELO T · 1913` (`t=0.28–0.88`).

### `beat_15` — Estación Vacía / `¿NUEVO MODELO?` (`4.0 s`, `62.7–66.7 s`, `f1881–2000`)
- **Plano:** General.
- **Cámara:** `pos (10.8, 6.6, 10.2) -> (7.8, 5.4, 8.8)`, `target (3.0, 1.20, 0.0) -> (0.0, 1.15, 0.0)`, `zoom 1.08 -> 1.38`, `movimiento: corte seco` desde `beat_14`, seguido de `tracking` rápido `easeInOutCubic` al centro + `derivaSutil`.
- **Avance en banda:** **E5 (estación vacía)**. El Modelo T permanece estacionado en `x = 6.2` fuera de la acción; la banda central avanza a `vel = 2.2` y deja el punto vacío de montaje en `x = 0.0`. No entra ninguna pieza ni silueta: solo el gancho bajando sobre el vacío.
- **Estado de guías:** Sin guías: **cero siluetas fantasma de la chica**, cero flechas y cero hologramas. La etiqueta `"¿NUEVO MODELO?"` es un `callout` sobre el punto vacío, no una guía de encaje.
- **Fondo despejado:** Cuarta pared abierta; cartel `"HIGHLAND PARK · 1913"` limpio y visible detrás de la estación vacía.
- **Acción / piezas:** `fabrica.fijarAlturaGancho` desciende con el gancho vacío sobre `(0.0, 0.22, 0.0)` entre `t=0.20–0.78`; banda avanzando y sin carga.
- **Titular:** `PERO LA LÍNEA NO PARA...` · `rojo`.
- **Etiqueta 3D:** `(0.0, 1.25, 0.3)` → `¿NUEVO MODELO?` (`t=0.35–0.90`).

---

## Lote 4 — Ensamblaje de la Chica y Fiesta Disco (`beat_16` – `beat_20`, `23.3 s`)

### `beat_16` — Piernas y Torso en Plano Medio (`4.4 s`, `66.7–71.1 s`, `f2001–2132`)
- **Plano:** Medio.
- **Cámara:** `pos (6.2, 4.2, 7.2) -> (5.4, 4.0, 6.4)`, `target (0.0, 0.95, 0.0) -> (0.0, 1.05, 0.0)`, `zoom 1.52 -> 1.68`, `movimiento: tracking` `easeInOutCubic` con leve `push-in` + `derivaSutil`.
- **Avance en banda:** **E5 (línea cómica)**. El Modelo T ya completó E1→E5 y sigue estacionado en `x = 6.2`; el patín de la chica avanza físicamente `x = -0.4 -> 0.0` (`t=0.00–0.20`) y se fija para el ensamblaje (`vel = 0.8`).
- **Estado de guías:** Sin guías: piernas y torso entran por deslizamiento y caída reales; cero flechas y cero siluetas.
- **Fondo despejado:** Cuarta pared abierta; cartel `"HIGHLAND PARK · 1913"` limpio al fondo, sin solape con las piezas.
- **Acción / piezas:** `chica.partes.piernas` desliza desde `-X` (`t=0.07–0.36`, `easeOutBack`) + `crearPolvoImpacto`; `chica.partes.vestidoTorso` baja desde arriba (`t=0.41–0.75`, `easeOutBounce`).
- **Titular:** `ENSAMBLANDO... ¿UNA CHICA?` · `rojo`.
- **Etiqueta 3D:** `(0.0, 0.85, 0.35)` → `VESTIDO DE FIESTA` (`t=0.76–0.95`).

### `beat_17` — Brazos en Detalle (`4.5 s`, `71.1–75.6 s`, `f2133–2267`)
- **Plano:** Detalle.
- **Cámara:** `pos (4.8, 4.0, 5.4) -> (4.4, 4.2, 5.0)`, `target (0.0, 1.18, 0.0) -> (0.0, 1.20, 0.0)`, `zoom 1.78 -> 1.92`, `movimiento: tracking` corto `easeInOutCubic` + `derivaSutil`.
- **Avance en banda:** **E5 (línea cómica)**. Chica fija en `x = 0.0` durante el montaje de brazos (`t=0.00–0.88`); micro-avance `x = 0.0 -> 0.2` en `t=0.88–1.00` para preparar la bajada de la cabeza. El T sigue en `x = 6.2`.
- **Estado de guías:** Sin guías: los brazos entran por los laterales por movimiento físico; ninguna flecha ni silueta azul.
- **Fondo despejado:** Cuarta pared abierta; detalle con cartel `"HIGHLAND PARK · 1913"` limpio al fondo.
- **Acción / piezas:** `piernas` y `vestidoTorso` armados; `brazoIzq` entra `t=0.09–0.40` y `brazoDer` `t=0.38–0.69` (`easeOutBack`); leve saludo `t=0.71–0.93`.
- **Titular:** `BRAZOS CON PRECISIÓN FORD` · `negro`.
- **Etiqueta 3D:** `(0.38, 1.18, 0.1)` → `AJUSTE DE FÁBRICA` (`t=0.70–0.93`).

### `beat_18` — Cabeza con Grúa en Plano Medio (`4.6 s`, `75.6–80.2 s`, `f2268–2405`)
- **Plano:** Medio.
- **Cámara:** `pos (5.6, 4.6, 6.6) -> (6.4, 4.9, 7.4)`, `target (0.0, 1.30, 0.0) -> (0.1, 1.35, 0.0)`, `zoom 1.70 -> 1.52`, `movimiento: tracking` `easeInOutCubic` con ligero `pullback` para revelar la grúa + `derivaSutil`.
- **Avance en banda:** **E5 (línea cómica)**. Chica `x = 0.2 -> 0.0` (`t=0.00–0.15`) se centra para la última pieza y permanece en `x = 0.0` hasta `t=1.00`; el T continúa estacionado en `x = 6.2`.
- **Estado de guías:** Sin guías: la cabeza baja enganchada al gancho real, sin silueta fantasma ni flecha de apuntado.
- **Fondo despejado:** Cuarta pared abierta; cartel `"HIGHLAND PARK · 1913"` limpio y visible detrás de la grúa.
- **Acción / piezas:** `fabrica.fijarAlturaGancho(y, 0.0)` baja `chica.partes.cabezaColeta` (`t=0.09–0.57`, `easeOutBack`); gancho sube `t=0.60–0.78`; **swap invisible** en `t=0.65` (3.0 s): `ensamblajeChica.grupo.visible = false`, `personajeBailando.grupo.visible = true`, misma posición `(0.0, 0.22, 0.0)` y escala.
- **Titular:** `¡ÚLTIMA PIEZA CON GRÚA!` · `negro`.
- **Etiqueta 3D:** `(0.0, 1.65, 0.3)` → `CONTROL DE CALIDAD ✓` (`t=0.61–0.93`).

### `beat_19` — Bola Disco y Apagón (Medio-Alto) (`4.8 s`, `80.2–85.0 s`, `f2406–2549`)
- **Plano:** Medio (encuadre medio-alto: cámara elevada y `target` alto).
- **Cámara:** `pos (6.6, 5.2, 7.8) -> (7.8, 5.6, 9.0)`, `target (0.3, 1.55, 0.0) -> (0.8, 1.45, 0.0)`, `zoom 1.48 -> 1.30`, `movimiento: tracking` con leve `tilt` up/down `easeInOutCubic` + `derivaSutil`.
- **Avance en banda:** **E5 (línea cómica)**. `personajeBailando` en `x = 0.0` inicia baile en sitio; Modelo T estacionado en `x = 6.2`. Banda desacelera a `vel = 0.0` entre `t=0.45–0.55` para el modo fiesta: sin traslado lineal, solo vida mecánica.
- **Estado de guías:** Sin guías: la bola disco y el apagón no son guías de ensamblaje; ninguna flecha ni silueta aparece.
- **Fondo despejado:** Cuarta pared abierta; cartel `"HIGHLAND PARK · 1913"` permanece limpio, ahora bajo iluminación de fiesta.
- **Acción / piezas:** `crearBolaDisco` desciende `(0.6, 5.0, 0.0) -> (0.6, 3.25, 0.0)` (`t=0.06–0.44`, `easeOutCubic`); en `t=0.46`, `fabrica.cambiarModoFiesta(true)` y `configurarEntorno('estudio_oscuro')`; arrancan `bolaDisco.actualizar(tGlobal, intensidad 0->1)` y `personajeBailando.actualizar`.
- **Titular:** `¡APAGÓN EN HIGHLAND PARK!` · `blanco`.
- **Etiqueta 3D:** `(0.6, 3.25, 0.45)` → `MODO DISCO · 1913` (`t=0.54–0.94`).

### `beat_20` — Baile Final en Plano General Dinámico (`5.0 s`, `85.0–90.0 s`, `f2550–2699`)
- **Plano:** General.
- **Cámara:** `pos (7.8, 5.2, 9.2) -> (10.4, 5.8, 8.6) -> (8.6, 5.4, 10.0)` (órbita suave en 3 puntos), `target (2.4, 1.30, 0.0) -> (2.8, 1.35, 0.0)`, `zoom 1.22 -> 1.10`, `movimiento: tracking` orbital suave `easeInOutCubic` alrededor del par chica + Ford + `derivaSutil`.
- **Avance en banda:** **E5 (salida / giro cómico)**. Sin avance lineal: `personajeBailando` baila en `(0.0, 0.22, 0.0)` y el Modelo T completo queda en `(6.2, 0.22, 0.0)`, reencuadrados en composición compartida; banda a `vel = 0.0`. El dinamismo es de cámara, no de traslado.
- **Estado de guías:** Sin guías: cero flechas, cero siluetas y cero reflejos azules de ensamblaje en el cierre.
- **Fondo despejado:** Cuarta pared abierta; cartel `"HIGHLAND PARK · 1913"` limpio y visible al fondo bajo modo fiesta, sin obstrucciones.
- **Acción / piezas:** `personajeBailando.actualizar(tLocal)` a 120 BPM; Ford Modelo T completo estacionado con reflejos de `bolaDisco.actualizar(tGlobal, 1.0)`; fábrica en `cambiarModoFiesta(true)`.
- **Titular:** `¡LA MEJOR LÍNEA DE LA HISTORIA!` · `rojo`.
- **Etiqueta 3D:** `(6.2, 2.05, 0.0)` → `MODELO T · 1913` (`t=0.16–0.88`).

---

## Notas de Integración para Programación

1. **Coordenada vertical compartida:** `fordModeloT.grupo`, `ensamblajeChica.grupo` y `personajeBailando.grupo` apoyan en `y = 0` local; sobre la banda usar `y = fabrica.alturaBanda` (`0.22`).
2. **Avance físico real:** mover `fordModeloT.grupo.position.x` según la ficha "Avance en banda" de cada beat (E1→E2→E3→E4→E5); sincronizar `ford.girarRuedas(anguloRad)` con el desplazamiento. En `beat_15`–`beat_20` el T queda estacionado en E5 y el avance lo releva el patín de la línea cómica.
3. **Cero fantasmas:** ignorar las salidas `ford.fantasmas` y `chica.fantasmas` que exponen las utilerías. No invocar `crearMaterialFantasma`, no crear siluetas azules/translúcidas y no usar `crearFlujoCurva` como guía de encaje.
4. **Flechas breves:** crear `crearFlecha3D` solo dentro de los beats `03`, `04`, `05`, `06`, `08` y `11`. En cada uno, escala `0` y `visible = false` en el `t` exacto de su ficha; al inicio del beat siguiente no debe existir ninguna flecha encendida.
5. **Swap invisible en `beat_18`:** en `t=0.65` (3.0 s), `ensamblajeChica.grupo.visible = false` y `personajeBailando.grupo.visible = true`, con misma posición, escala y orientación.
6. **Determinismo / saltos de frame:** al inicio de cada `actualizar`, fijar el estado acumulado con `ford.configurarEstadoArmado([...])`, `chica.configurarEstadoArmado([...])`, posición X del conjunto, estado de banda y `fabrica.cambiarModoFiesta(false|true)`. Renderizar un frame aislado debe dar el mismo resultado que el render completo.
7. **Fondo despejado:** mantener la cuarta pared libre en los 20 beats; no agregar props frontales que tapen al sujeto o el cartel `"HIGHLAND PARK · 1913"`.
