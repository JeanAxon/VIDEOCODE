# Interfaz web local — VIDEOCODE

Backend y espacio de control web local para gestionar proyectos, ejecutar el pipeline (`audio`, `preview`, `qa`, `render`) y coordinar agentes IA por beat.

## Inicio rápido

```bash
npm run interfaz
# o directamente:
node interfaz/servidor.mjs
```

## Módulos principales

* `interfaz/servidor.mjs` — Servidor HTTP local, rutas API y puente de progreso en vivo.
* `interfaz/gestor_proyectos.mjs` — Lectura, creación y estado de proyectos y artefactos de `salida/`.
* `interfaz/ejecutor_tareas.mjs` — Ejecución de scripts CLI con captura de eventos `@@PROGRESO@@`.
* `interfaz/ejecutor_agentes.mjs` — Orquestación de agentes IA acotados por beat (`contexto_beat.mjs` + `snapshots.mjs`).
* `interfaz/agentes.json` — Configuración de perfiles de agentes disponibles.

## Contratos consumidos

* **Proyectos:** `proyectos/<id>/index.html`, `proyecto.json`, `guion.json` y `beats/`.
* **Salidas:** `salida/<id>/` (`preview.png`, `<id>.mp4`, `mezcla.wav`, `audio_tiempos.json`, `qa_resultados.json`, `reporte.md`).
* **Puente interactivo:** `window.VIDEOCODE_CONTROL` / `window.postMessage` (canal `"videocode"`) y `window.irAFrame(frame, fps)` para render determinista.
* **Alias Vite:** `@motor`, `@libreria`, `@proyectos`.
