# Dirección Cinematográfica y Guion Visual — VIDEOCODE

> **Regla obligatoria antes de diseñar o programar cualquier beat narrativo.**
> Erradica el síndrome *See-Say* (ícono + flecha + letrero repitiendo lo que dice la voz) y lo reemplaza por **puesta en escena cinematográfica (*mise-en-scène*), planificación de planos y montaje interno por corte seco**.

---

## 1. Diagnóstico: Diagrama *See-Say* vs. Narrativa Cinematográfica

| Lo que dice la voz | PROHIBIDO (*See-Say* / PowerPoint animado) | OBLIGATORIO (Puesta en escena cinematográfica) |
|---|---|---|
| *"Debes ir al banco a reclamar tu depósito…"* | Ícono de banco + muñeco flotante + flecha + letrero gigante `"IR AL BANCO"`. | **Plano 1 (PG exterior):** edificio del banco en la calle, peatones pasando, protagonista caminando hacia la puerta.<br>**Plano 2 (POV subjetivo):** cámara entrando a la sala de atención con fila de gente y ventanillas en perspectiva. |
| *"…pelearte con la persona que no lo hizo."* | Dos caras fruncidas vibrando + letrero `"TE PELEAS CON LA PERSONA"`. | **Plano 3 (PM acción / cámara en mano):** dos personas forcejeando y lanzando golpes junto al mostrador (líneas de acción, impacto físico).<br>**Plano 4 (PP reacción):** clientes alrededor volteando con expresiones de shock e incomodidad. |

### La Prueba del Mudo (criterio único de aprobación)
> **"Si apago el audio y borro los subtítulos y titulares, ¿se entiende exactamente qué pasó en la escena?"**
>
> - Si **NO** se entiende sin leer un letrero, la escena está mal diseñada.
> - Si **SÍ** se entiende solo mirando los planos y la acción física, está aprobada.

---

## 2. Reglas duras (no negociables en beats narrativos)

1. **Separación de modos por beat:** clasifica cada beat antes de animarlo:
   - **`narrativo` (cine / acción / historia):** usa `componerEscenaCine` (`titular: false`, `bomba: false`, `velos: false` por defecto). Solo escena a pantalla completa + subtítulos karaoke.
   - **`infografico` (cifra, comparación, resumen final, UI real):** puede usar `componerBeatPapel2D` o Modo Fábrica (`medidor_impacto`, `balanza_debate`, `cierre_resumen`).
   - **Regla de proporción:** en un video con historia/situación humana, al menos **60 % de los beats** deben ser escenas con entorno y acción, nunca tarjetas con flechas.
2. **Prohibido el pleonasmo visual (*See-Say*):**
   - **Nunca** pongas un `titular`, `bomba`, badge o flecha explicando un verbo que ya dice la voz (`"IR AL BANCO"`, `"TE PELEAS"`, `"SE ENOJA"`, `"LO PIERDES"`).
   - **Texto diegético permitido:** solo textos que existen físicamente dentro del mundo de la escena (el letrero `"BANCO"` en la fachada del edificio, `"CAJA 03"` sobre una ventanilla, `"TURNO A-14"` en una pantalla, un recibo o documento en mano).
3. **Un beat de acción = 2 a 4 micro-planos por corte seco (*hard cut*):**
   - No mantengas un único plano frontal fijo durante 3–5 segundos mientras ocurren varias acciones.
   - Usa `secuenciaPlanos` / `componerEscenaCine({ planos: [...] })` para cortar en seco entre planos dentro del mismo beat, sincronizados a `ANCLAS` / palabras o marcas de tiempo.
   - **Prohibido** usar transiciones pesadas (`X1`–`X6`) entre micro-planos de la misma escena; el corte cinematográfico interno es **corte seco (0 frames de transición)**, dejando `X1`–`X6` solo para cambios de acto o de locación mayor.
4. **Espacio habitable con 3 niveles de profundidad:**
   - Toda escena narrativa debe tener **Fondo** (cielo/arquitectura/pared), **Plano medio** (mobiliario, mostrador, calle, extras) y **Primer plano / Héroe** (protagonista, manos POV, objetos de encuadre con parallax real).
   - Prohibido personajes flotando sobre un color liso sin suelo, horizonte ni arquitectura.
5. **Actuación física real (*Blocking & Acting*):**
   - Prohibido simular acción con `Math.sin(t * 25)` (temblor genérico) o escalando un ícono.
   - Anima el recorrido real (caminata con zancada, brazos y desplazamiento), el impacto (anticipación → golpe → retroceso + cámara en mano) y la **reacción humana** (extras girando la cabeza, abriendo ojos/boca).

---

## 3. Vocabulario de planos (qué usar en `guion_visual.md`)

| Sigla | Plano | Cuándo usarlo |
|---|---|---|
| **PG** | Plano General / Establecimiento | Situar el lugar (fachada del banco, calle con gente caminando, oficina completa). |
| **PM** | Plano Medio | Mostrar la acción física principal entre 1 o 2 personajes (caminar, discutir, forcejear, entregar un documento). |
| **POV** | Punto de Vista (Subjetiva) | Meter al espectador en los ojos del protagonista (entrar por la puerta y ver la sala de atención, ver un golpe o un mostrador frente a frente). |
| **OTS** | *Over-the-shoulder* (Sobre el hombro) | Confrontación frente a frente (cliente vs. cajero/empleado) dando profundidad inmediata. |
| **PD** | Plano Detalle | Un objeto clave que decide la historia (mano golpeando el mostrador, sello, recibo arrugado, puño cerrándose). |
| **PR** | Plano de Reacción | **Clave de retención:** cortar 0.6–1.0 s a las caras de la gente alrededor reaccionando (shock, incomodidad, risa, miedo). |

---

## 4. Fase 1.5 obligatoria: `proyectos/<id>/guion_visual.md`

Antes de escribir código en `beats/` (y después de aprobar Compuerta 1 de guion + audio), redacta `proyectos/<id>/guion_visual.md` con **tabla completa para TODOS los beats del video** (prohibido colapsar beats de tandas posteriores a una sola línea de viñeta). Cada beat debe incluir `tiempoPalabra(...)`, tipo de plano, cámara, acción/rig y escenografía:

```markdown
### beat_03 (0.0 s – 4.2 s) · Modo: narrativo
**Voz:** "Debes ir al banco a reclamar tu depósito, pelearte con la persona que no lo hizo."
**Prueba del mudo:** Entra al edificio del banco, ve la sala llena, se pelea a golpes y la gente alrededor se espanta.

| Tramo | Plano | Locación | Acción física muda (blocking) | Cámara | Texto diegético |
|---|---|---|---|---|---|
| 0.0–1.1 s | PG | Exterior banco / calle | Fachada del banco; 2 peatones cruzan; protagonista camina y entra por la puerta. | Dolly-in suave | Cartel "BANCO" en fachada |
| 1.1–2.0 s | POV | Interior sala de atención | Cámara subjetiva cruza el umbral; se ven fila de clientes y ventanillas en perspectiva. | Avance POV + vaivén paso | "CAJA 01 / 02" |
| 2.0–3.2 s | PM | Junto al mostrador | Protagonista y responsable se encaran y se lanzan golpes; líneas de impacto y polvo. | Cámara en mano + sacudida en impacto | Ninguno |
| 3.2–4.2 s | PR | Sala (alrededor) | 3 clientes alrededor giran la mirada con caras de shock, sorpresa e incomodidad. | Push-in rápido | Ninguno |
```

> **Compuerta de Styleframes:** antes de pulir animaciones, renderiza `ver:beats` y valida que **cada micro-plano** pase la Prueba del Mudo.

---

## 5. API del motor (`@libreria/papel2d/cine.js`)

Importa directamente desde `@libreria/papel2d/index.js`:

- **`componerEscenaCine({ numero, anclas, planos, subtitulos, transicion, ... })`**:
  - Preset cinematográfico sobre `componerBeatPapel2D` con `titular: false`, `bomba: false`, `velos: false` por defecto.
  - Acepta un arreglo `planos: [{ id, desde, hasta, tipo, construir, render, camara }]` con **corte seco automático**, visibilidad aislada por plano y cámara independiente por plano (`dolly`, `povPaso`, `camaraEnMano`, `pushIn`, `sacudida`).
- **Kit de puesta en escena reutilizable (`@libreria/papel2d/cine.js`)**:
  - `crearEscenarioExteriorBanco(capa, opts)` — cielo, edificios de fondo, vereda en perspectiva, fachada con columnas, puerta practicable y cartel diegético `"BANCO"`.
  - `crearEscenarioSalaBanco(capa, opts)` — piso en perspectiva, ventanillas numeradas, mostrador, fila de espera y profundidad lista para POV.
  - `crearPersonajeCine(capa, opts)` — personaje articulado con cabeza expresiva (`neutral`, `molesto`, `furioso`, `sorpresa`, `shock`, `incomodo`), torso, brazos y piernas con métodos deterministas: `caminar(t, fase)`, `pelear(t, rol)`, `reaccionar(t, expresion)`.
  - `crearManosPOV(capa, opts)` — manos/antebrazos en primer plano para planos subjetivos (caminar, empujar puerta, guardia/golpe).
  - `crearMultitudReaccion(capa, opts)` — grupo de 3–5 extras con reacciones escalonadas (`shock`, `sorpresa`, `incomodo`) mirando hacia el foco del conflicto.
  - `crearFXGolpeCine(capa, opts)` — estrella de impacto, líneas cinéticas y nube de polvo sincronizadas al instante exacto del golpe.

---

## 6. Continuidad, Plano Secuencia y Gramática Cinematográfica (obligatorias)

Además de evitar *See-Say* y usar micro-planos, todo video narrativo debe aplicar estas **7 leyes de cine** para sentirse como una pieza coherente y no como diapositivas sueltas:

| Técnica de cine | Qué exige en pantalla | Cómo implementarlo en VIDEOCODE |
|---|---|---|
| **1. Plano secuencia (cámara continua)** | Cuando la acción sigue en la misma locación entre beats, la cámara viaja de un encuadre a otro **sin cortinilla** (`transicion: false`), empalmando al píxel final de beat N con inicio de beat N+1. | **Papel 2D:** `crearPlanoSecuencia2D` (`@libreria/papel2d/planoSecuencia2d.js`).<br>**Editorial 2D:** `obtenerMundoEditorial2D` + `interpolarCamaraContinua` (`@libreria/editorial2d/camaraEditorial.js`). |
| **2. Permanencia de objetos y mundo (*raccord*)** | Si un objeto (documento, taza, celular, golpe, billete) entra o se apoya en la escena en el beat N, **permanece** en su sitio en los beats N+1… mientras sigan en esa locación. El protagonista conserva el mismo rol/vestuario/colores todo el video. | Reutiliza el mismo mundo (`obtenerMundoEditorial2D`) o pasa el estado/props compartidos del acto entre beats (`escenaActo` / `ROLES_PERSONAJE_CINE` fijo por personaje). |
| **3. Regla de los 180° y *eyeline match*** | En una conversación o enfrentamiento, el personaje A siempre mira hacia un lado (ej. derecha) y B hacia el opuesto (izquierda). Nunca los inviertas entre cortes sin un plano puente. | Fija `mirar: 1` / `direccion: 1` para A y `-1` para B en la tabla de `guion_visual.md` y respétalo en todos los planos del acto. |
| **4. Regla de los tercios y *lead room* (aire de mirada)** | No claves al personaje en el centro muerto `(360, 560)` si mira o camina hacia un lado: deja aire libre delante de su mirada/trayectoria y respeta el *headroom* bajo el titular. | `calcularPlanoPersonaje(..., { aireMirada: 42 })` en Editorial 2D; encuadre en tercios (`x ≈ 240` o `480`) y `orig` desplazado en Papel 2D. |
| **5. Corte en movimiento y *match cut*** | Corta de un plano a otro **en medio de una acción** (puerta abriéndose, brazo bajando, objeto cayendo) o empareja una forma/color/movimiento entre dos locaciones (*match cut* gráfico). | Sincroniza el `hasta`/`desde` de `componerEscenaCine` al pico de movimiento (`tImpacto` / `tBomba`), no a silencios estáticos. |
| **6. *Staging* claro (1 foco por plano + silueta legible)** | Cada plano tiene **un solo punto focal dominante** cuya silueta se entiende incluso en alto contraste; fondo y primer plano nunca compiten en saturación ni nitidez con el héroe. | Usa `aplicarProfundidadCapas({ planoFoco: 'heroe' })` / `aplicarEnfoqueCapas`, `crearSiluetaPrimerPlano` desenfocada y `PALETAS_EMOCION`. |
| **7. Anticipación y consecuencia persistente** | Ningún cambio aparece de la nada: cada golpe o giro tiene 3–6 frames de anticipación visual antes del SFX, y su consecuencia física queda visible en Fase C. | `evaluarAccionConPeso`, `calcularFollowThrough`, `aplicarActingObjeto` (`@libreria/papel2d/acting2d.js`). |
| **8. Escala humana real (prohibido personas gigantes)** | En escenas habitables, todos los objetos del mismo plano respetan la altura del adulto (`H = 1.0`): **auto** `0.75–0.85 H` (techo a la altura del pecho/hombro), **puerta / cajero ATM** `1.05–1.20 H`, **sofá / mesa** `0.45–0.50 H` (asiento a rodillas), **farola / árbol** `1.5–2.2 H`. Si un objeto está más lejos, baja su escala y súbelo ligeramente hacia el horizonte. | Verifica siempre en los styleframes (`ver:beats`) antes de animar; nunca dejes un coche a la altura de las rodillas ni una farola más baja que la cabeza. |


## Ritmo visual (compuerta obligatoria antes del render)

- `npm run ritmo -- --proyecto=<id>` debe quedar en verde: ningún tramo de más de 3 s sin algo nuevo y al menos 2 cambios en los primeros 3 s.
- Cada beat narrativo lleva de 2 a 4 planos (`componerEscenaCine`, cada plano con su `tipo`).
- Un beat de infografía se marca con `// @modo infografico`: cada 2 s como máximo entra, se transforma o sale un elemento.
- La respiración de cámara y los temblores son adorno: nunca la única animación (no cuentan en la medición).
