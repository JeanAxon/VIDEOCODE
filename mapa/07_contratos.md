## 7. Contratos JSON y puente web (base de la GUI)

### 7.1 Caché incremental de audio (`salida/<id>/cache_audio/`)
- WAV individuales en `salida/<id>/cache_audio/<beat>.wav` + manifiesto `salida/<id>/cache_audio/hashes_audio.json`.
- Hash SHA-256 por beat calculado sobre: `texto` + configuración de `voz` + parámetros `sfx` del beat.
- `generar_audio.mjs` sintetiza solo beats cambiados (o todos con `--forzar`), reensambla `mezcla.wav` y `audio_tiempos.json` con FFmpeg y **nunca modifica `proyecto.json`**.

### 7.2 `salida/<id>/qa_resultados.json` (`scripts/auditoria_qa.mjs`)
```json
{
  "version": "qa/1",
  "proyecto": "<id>",
  "fuenteTiempos": "audio_tiempos.json | proyecto.json | null",
  "resumen": {
    "puertas_aprobadas": 15, "puertas_totales": 15, "porcentaje_puertas": 100,
    "reglas_aprobadas": 15, "reglas_alerta": 0, "reglas_fallo": 0, "reglas_totales": 15,
    "estado_general": "aprobado | alerta | fallo"
  },
  "reglas": [{ "id_regla": "...", "nombre": "...", "es_puerta": true, "estado": "aprobado|alerta|fallo", "valor_actual": 0, "objetivo": "...", "alcance": "global|beat_XX", "mensaje": "..." }]
}
```

### 7.3 Progreso parseable por `stdout` (`--json-progreso`)
- Soportado en `generar_audio.mjs`, `render_preview.mjs`, `auditoria_qa.mjs` y `render_video.mjs` (logs humanos pasan a `stderr`).
- Formato exacto de cada línea en `stdout`:
```text
@@PROGRESO@@ {"fase":"render","actual":120,"total":3600,"porcentaje":3.3,"detalle":"Frame 120/3600"}
```
- Fases por script: `generar_audio` (`preparacion`, `sintesis`, `mezcla`, `completado`), `render_preview` (`preparacion`, `captura`, `ensamblaje`, `completado`), `auditoria_qa` (`lectura`, `analisis_visual`, `evaluacion`, `completado`), `render_video` (`preparacion`, `render`, `concatenacion`, `completado`).

### 7.4 Control interactivo `window.VIDEOCODE_CONTROL` y `window.postMessage`
- Canal obligatorio: `"canal": "videocode"`. No altera el render determinista `window.irAFrame(frame, fps)` de Playwright.
- **Comandos (Padre → Iframe):** `{ "canal": "videocode", "tipo": "comando", "idSolicitud": "req_1", "comando": "<cmd>", "parametros": { ... } }`
  - `irATiempo({ segundos })` · `irABeat({ idBeat })` · `reproducir()` · `pausar()` · `alternarZonaSegura({ activo? })` · `recargarBeat({ idBeat, forzarRecargaPagina? })` · `obtenerEstado()`
- **Eventos (Iframe → Padre):**
  - `listo`: `{ canal, tipo: "listo", estado }`
  - `respuesta`: `{ canal, tipo: "respuesta", idSolicitud, comando, ok, resultado?, estado?, error? }`
  - `tiempo`: `{ canal, tipo: "tiempo", tiempoActual, frameActual, duracionTotal, beatActual, indiceBeatActual, progresoBeat, reproduciendo }`
  - `cambio_beat`: `{ canal, tipo: "cambio_beat", beatAnterior, beatActual, tiempoActual, estado }`
  - `estado`: `{ canal, tipo: "estado", estado }`
  - `error`: `{ canal, tipo: "error", origen: "runtime|promesa|beat|comando", beatActual, tiempoActual, mensaje, archivo?, linea?, columna?, pila? }`
- En modo navegador interactivo, `reproducir()` sincroniza automáticamente con `/salida/<id>/mezcla.wav` (o reloj local si no existe audio).

### 7.5 Snapshots y contexto IA por beat
- `scripts/snapshots.mjs <crear|listar|restaurar> --proyecto=<id> [--etiqueta=<tag>] [--snapshot=<id>] [--json]` → respalda/restaura `guion.json`, `proyecto.json`, `proyecto.js`, `utileria/` y `beats/` en `proyectos/<id>/.snapshots/<timestamp>_<etiqueta>/`.
- `scripts/contexto_beat.mjs <id_proyecto> <id_beat> [--salida=<ruta>] [--incluir-api]` → devuelve JSON compacto con `codigo`, `guion`, `tiempos`, `qa` (alertas filtradas), `preview` y `referenciaApi` (`reglas/API_MOTOR.md`).
