# AVANCE — panza_25

## Decisiones del dueño

- **2026-12-26 (chat):** El video actual (`panza_25.mp4`, 11:17) se ve muy simple y aburrido; faltan más escenas y más acción.
  - **Modo:** cambiado de `rapido` a `pesado` (`npm run modo:elegir -- --proyecto=panza_25 --modo=pesado --estilo="Personajes 2D"`), manteniendo el estilo **Personajes 2D** (`laboratorio_2d` + `laboratorio_con_personajes`).
  - **Guion y audio:** se mantienen los aprobados (`guion.json` y `audio_tiempos.json`, 91.6 s); se rehace toda la dirección visual, piezas nuevas y escenas/planos con mucha más variedad, luz natural y acción física.
  - **Respaldo previo:** `proyectos/panza_25/.snapshots/20261226_120034_107_antes_rehacer_pesado`.

- **2026-12-26 (chat):** Dueño aprobó el nuevo `storyboard.md` (46 planos, 85 % luz vibrante, metáfora «La cinta métrica viva») y la construcción de **todas las piezas nuevas P1 + P2** en `libreria/escenarios2d/` y `libreria/personajes2d/`.
  - `espejo_cuerpo` (Beat 01 y Beat 09): vista 3/4 con marco en primer plano y personaje real frente al espejo.

- **2026-12-26 (chat):** Dueño aprobó los **46 planos** en `salida/panza_25/ver_beats.png` para pasar al render final del MP4, y aprobó **suavizar `p2Vineta` y `p2Pie` en `libreria/personajes2d/`** (solo franja de subtítulos legible, sin neblina negra en el 40 % inferior) + correr `npm run regresion:visual`.
