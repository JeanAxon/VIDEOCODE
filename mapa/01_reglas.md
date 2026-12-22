## 1. Reglas obligatorias y convenciones

- **Idioma:** Todo el código, rutas, variables, comentarios, eventos JSON y documentación van en **español**.
- **Formato:** composición `720×1280` (9:16) y entrega final `1080×1920` H.264 High BT.709, `30 fps`, Three.js cel-shaded/toon determinista (`window.irAFrame(frame, fps)`). Prohibido `Date.now()`, `performance.now()` o `Math.random()` dentro de animaciones de beats.
- **Alias Vite (`vite.config.mjs`):** `@motor` → `motor/`, `@libreria` → `libreria/`, `@proyectos` → `proyectos/`.
- **Memoria y pre-vuelo:** lee `APRENDIZAJES.md` (reglas aprendidas) y corre `npm run pre:vuelo` antes de invocar agentes. Para el mapa, usa `mapa/INDICE.md` y lee solo el área que vas a tocar.
- **Fuente única de duraciones:** `proyectos/<id>/proyecto.json` es solo manifiesto editable de configuración/intención (nunca sobrescrito por audio). Las duraciones reales viven en `salida/<id>/audio_tiempos.json` y `proyecto.json` se usa solo como respaldo.
- **Edición de beats asistida por IA:** usar `node scripts/contexto_beat.mjs <proyecto> <beat>` para obtener un paquete JSON acotado y `node scripts/snapshots.mjs crear --proyecto=<id> --etiqueta=<tag>` antes de cambios riesgosos.
- **Retrocompatibilidad:** mantener intactos los comandos CLI, `--json` (NDJSON) y `window.irAFrame(frame, fps)` para Playwright.
