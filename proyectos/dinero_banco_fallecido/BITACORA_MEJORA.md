# Bitácora MEJORA v4 — dinero_banco_fallecido

## Skills encontradas
| Skill | Ruta | Propósito | ¿Usada? |
|---|---|---|---|
| `hyperframes` | `C:\Users\Jean\.agents\skills\hyperframes\SKILL.md` (+ `references/motion.md`, `references/captions.md`) | Contrato de render determinista, curvas de easing por rol, staggers, títulos quietos tras asentarse, subtítulos por palabra, transiciones con causa | Sí (recetas de easing, títulos, subtítulos y transiciones portadas a funciones puras de `tSeg`/`p`) |
| `vox-explainer` | `C:\Users\Jean\.agents\skills\vox-explainer\SKILL.md` | Composición editorial collage, continuidad de movimiento, ritmo y puertas de calidad (anti-slideshow) | Sí (principios de variedad compositiva, densidad de eventos y contraste de ritmos) |
| `frontend-design` | `C:\Users\Jean\.agents\skills\frontend-design\SKILL.md` | Dirección visual intencional y tipografía sin defaults genéricos | Sí (guía de pulido visual SVG/DOM) |

## Diagnóstico visual inicial (Fase 0 — inspección de `contact_sheet_v2.png`)
- **Beats `papel2d` actuales (01, 03, 05, 16):** Dirección visual correcta (neo-brutalismo papel recortado, halftone, sombras duras, tarjetas y bóveda con personalidad). Problemas visibles:
  - `beat_01`: la bomba «COBRAR» pisa la segunda línea del titular y el borde superior de la tarjeta; falta el dispensador de turnos y fotograma 0 vacío.
  - `beat_03`: buena escala de tarjeta y billetes, falta retrato enmarcado de Don Carlos con moño negro; el sello entra antes del SFX `impacto_suave`.
  - `beat_05`: candado rojo y escarcha bien logrados, pero los 3 personajes ámbar quedan abajo en `y > 980` (zona prohibida de UI Shorts) y el candado golpea ~2.2 s tarde respecto a `clank_metal`.
  - `beat_16`: bóveda violeta y billetes potentes, pero la bomba «ESTADO» roza el titular y la familia queda en la zona prohibida inferior (`y > 980`).
- **Beats 3D (`estudioV2`, 23 beats restantes):** Fondo plano sin halftone ni textura, objetos diminutos con enorme vacío (`beat_06` ocupación 0.11, `beat_23` 0.20, `beat_15` 0.22, `beat_07` 0.25, `beat_10` 0.26, `beat_24` 0.27), mojibake visible en pantalla (`beat_09` «POSESIÃ“N EFECTIVA», `beat_10` «SU LÃMITE»), tickets 1/5–5/5 idénticos y estáticos, sin subtítulos ni transiciones.
- **Logos verificados en `assets/logos/`:** `pichincha.svg`, `guayaquil.png`, `bbva.svg`, `banorte.svg`, `banamex.svg` (todos presentes).
- **Línea base QA (`qa_resultados.json`):** Fórmula Stupy Doo 65/100, 10/15 puertas, 132 SFX (40.9 SFX/min), duración 193.53 s, LUFS −15.0, TP −0.7 dBTP, LRA 2.1 LU.

## Decisiones
- **2026-12-01:** Se adopta la arquitectura completa de `MEJORA_VIDEO.md` v4: 100% `papel2d` determinista con capas de parallax, fuentes locales Montserrat 800/900 y JetBrains Mono 800, 17 efectos de texto, subtítulos karaoke palabra por palabra, 6 transiciones sin corte visible y mezcla de audio profesional en `audio/mezcla_pro.mjs`.
- **2026-12-01:** Los componentes extra de `papel2d` se agrupan en `utileria/papelExtra.js` para mantener `papel2d.js` limpio, aditivo y fácil de mantener.

## Propuestas
- *(Ninguna todavía — todo se resuelve dentro de `proyectos/dinero_banco_fallecido/`)*

## Incidencias
- *(Sin incidencias abiertas)*

## Registro de tareas
| Fecha | Rol | Tarea (§7) | Archivos | Resultado | Evidencia |
|---|---|---|---|---|---|
| 2026-12-01 | COORD | P0.1–P0.6 | `BITACORA_MEJORA.md`, snapshot `antes_mejora_v4` | Hecha | Snapshot 46 archivos; 5 logos presentes; `contact_sheet_v2.png` inspeccionado con visión |
| 2026-12-01 | VISUAL+AUDIO | F1.1–F1.5 | `fx2d.js`, `anclasPalabras.js`, `papel2d.js`, `assets/fuentes/*`, `proyecto.json`, `proyecto.js` | Hecha | `faster_whisper` alineó 27/27 beats; 0 mojibake; Montserrat/JetBrains Mono cargadas |
| 2026-12-01 | VISUAL | F2–F3 | `texto2d.js`, `camara2d.js`, `transiciones2d.js` | Hecha | 17 efectos T1–T17, subtítulos karaoke, parallax 4 capas K1–K9, 6 transiciones X1–X6 |
| 2026-12-01 | AUDIO | A4.1–A4.4 | `audio/generar_sfx_v4.mjs`, `anadir_sfx_v4.mjs`, `mezcla_pro.mjs`, 18 WAV en `audio/sfx/` | Hecha | −14.2 LUFS, −1.8 dBTP, margen voz 14.9 dB, fase 0.997, 204 SFX totales (132 orig + 72 v4) |
| 2026-12-01 | BEATS | F5–F6 | `papelExtra.js`, `beats/beat_01.js`..`beat_27.js` | Hecha | 27/27 beats en `papel2d`, inspeccionados con visión por acto y corregidos; snapshots por acto |
| 2026-12-01 | QA | Q7.1–Q7.6 | `contact_sheet_v2.png`, `qa_resultados.json`, `INFORME_MEJORA_V4.md`, `dinero_banco_fallecido.mp4` | Hecha | 0 imports 3D, 0 errores consola, QA estable 65/100 (guion/voz intactos), MP4 final renderizado |
