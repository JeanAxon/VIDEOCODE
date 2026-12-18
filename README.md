# VIDEOCODE

Estudio local para producir shorts (9:16) de principio a fin:

**guion → voz clonada con Qwen3-TTS + música/SFX → QA automático → render determinista (HTML/Three.js + Playwright + FFmpeg) → MP4.**

Todo corre en tu máquina (salvo la primera descarga de modelos y `yt-dlp` si usas el flujo Stupy Doo). No requiere claves de API ni servicios en la nube.

---

## 1. Requisitos

| Herramienta | Versión / nota |
|---|---|
| Node.js | LTS ≥ 18 (probado con 20/22), incluye `npm` |
| Python | **3.11 recomendado** (probado en Windows con 3.11.8; `qwen-tts` acepta 3.9–3.13). En Linux, 3.11 vía `deadsnakes`/`pyenv` si el sistema trae 3.12+ |
| FFmpeg + ffprobe | En `PATH`. Opcional: compilado con `librubberband` (si no, el pipeline usa su alternativa) |
| GPU NVIDIA | Recomendada, CUDA 12.4 (probado con RTX 3050 y driver reciente). Sin NVIDIA funciona en CPU, mucho más lento |
| Disco | ~11 GB: `.venv_qwen3` (~5,4 GB) + modelos de HuggingFace (~2–4 GB) + proyectos/salida. El repo clonado ocupa ~260 MB |
| Internet | Solo para instalar dependencias y la primera descarga de modelos (`Qwen/Qwen3-TTS-12Hz-0.6B-Base`, Whisper `medium`) |

Versiones Python fijadas en `requirements.txt` y `torch/torchaudio 2.6.0`.

---

## 2. Instalación

Los instaladores crean el entorno `.venv_qwen3` **dentro del repo**, instalan PyTorch (CUDA si detectan `nvidia-smi`, si no CPU), `requirements.txt` y Chromium de Playwright.

### Windows

1. Instala Node.js LTS, Python 3.11 (marca “Add Python to PATH”) y FFmpeg (`winget install Gyan.FFmpeg`).
2. Desde la raíz del repo:

```bat
scripts\lanzadores\instalar_dependencias.bat
```

3. Arranca la app:

```bat
iniciar_videocode.bat
```

Abre `http://127.0.0.1:3456/panel` (puedes pasar otro puerto: `iniciar_videocode.bat 4000` o variable `PORT`).

### Linux (Ubuntu/Debian)

```bash
bash scripts/lanzadores/instalar_dependencias.sh
bash scripts/lanzadores/iniciar_videocode.sh          # o: bash scripts/lanzadores/iniciar_videocode.sh 4000
```

- Necesitas el driver propietario de NVIDIA (`sudo ubuntu-drivers install`).
- El script instala Chromium con sus librerías del sistema (`npx playwright-core install --with-deps chromium`).
- Si no estás en Ubuntu/Debian, instala a mano Node, FFmpeg, Python 3.11 + `venv` y sigue la instalación manual.

### Instalación manual (si el instalador falla)

```bash
npm install
npx playwright-core install chromium
python3.11 -m venv .venv_qwen3
# NVIDIA:
.venv_qwen3/bin/pip install torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cu124
# sin NVIDIA (CPU):
# .venv_qwen3/bin/pip install torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cpu
.venv_qwen3/bin/pip install -r requirements.txt
# En Windows: .venv_qwen3\Scripts\python.exe -m pip ...
```

Comprobación rápida:

```bash
.venv_qwen3/bin/python -c "import torch, qwen_tts, faster_whisper, librosa, demucs, PIL, yt_dlp; print(torch.__version__, torch.cuda.is_available())"
```

---

## 3. Variables de entorno (opcionales)

| Variable | Efecto | Defecto |
|---|---|---|
| `VIDEOCODE_PYTHON_TTS` | Ruta explícita al Python con `qwen_tts`/`faster_whisper` | `.venv_qwen3` del repo → `python`/`python3` del `PATH` |
| `VIDEOCODE_TTS_DEVICE` | `cpu`, `cuda` o `cuda:0` | `cuda:0` si `torch.cuda.is_available()`, si no `cpu` |
| `VIDEOCODE_TTS_MODEL` | Id de HuggingFace o **ruta local** del modelo TTS (modo offline) | `Qwen/Qwen3-TTS-12Hz-0.6B-Base` |
| `VIDEOCODE_GPU` | Marca de GPU para la interfaz (informativa) | — |
| `PORT` | Puerto del servidor (también `--puerto=`) | `3456` |
| `HF_HOME` | Carpeta de caché de modelos | `~/.cache/huggingface` (Windows: `C:\Users\<user>\.cache\huggingface`) |

---

## 4. Estructura del repositorio

| Ruta | Contenido |
|---|---|
| `motor/` | Núcleo determinista WebGL/Three.js: timeline, materiales, HUD, puente interactivo |
| `libreria/` | Primitivas reutilizables (`@libreria/*`), estilos (papel 2D, editorial 2D, 3D), SFX, música, voces de referencia y fuentes |
| `scripts/` | CLI y módulos Node/Python: audio, QA, render, snapshots, contexto, mapa, Stupy Doo |
| `scripts/lanzadores/` | `instalar_dependencias.*`, `iniciar_videocode.sh`, `agentmesh-control.bat` (Windows) |
| `scripts/extraccion_stupy_doo/` | Fases 01–08 de extracción del dataset de Stupy Doo |
| `proyectos/<id>/` | Fuente de cada video: `guion.json`, `proyecto.json`, `proyecto.js`/`index.html`, `beats/` o `compositions/`, `utileria/`, `PLAN_MAESTRO_*.md`, `.snapshots/` |
| `salida/<id>/` | Generado (no versionado): `cache_audio/`, `audio_tiempos.json`, `mezcla.wav`, `mezcla_pro.wav`, `preview.png`, `qa_resultados.json`, `<id>.mp4`, métricas |
| `reglas/` | Contratos y biblia visual. **`reglas/limites_duros.json` es la fuente única de límites**; `API_LIBRERIA.md`, `API_MOTOR.md`, `ESTILO*.md`, `PLANTILLA_PLAN_MAESTRO.md` |
| `interfaz/` | Servidor local + panel web (`/panel`) y visor de proyectos |
| `mapa/` | Documentación por área (`INDICE.md` + `01_reglas.md` … `07_contratos.md`). Léela antes de tocar un área |
| `referencias/` | **No versionado.** Material de estudio, dataset Stupy Doo, videos de ejemplo |
| `Reportes de rendimiento/` | CSVs de rendimiento real (Facebook) usados por el calificador y `APRENDIZAJES.md` |
| `scripts/archivo/` | Scripts históricos; no forman parte del flujo activo |

Documentos raíz: `AGENTS.md` (reglas obligatorias), `APRENDIZAJES.md` (memoria corta autogenerada), `MAPA_PROYECTO.md` y `ARQUITECTURA_ACTUAL.md` (autogenerados con `npm run mapa`).

**No versionado (`.gitignore`):** `.venv_qwen3/`, `node_modules/`, `salida/`, `referencias/`, `.agentmesh/`, `proyectos/**/.snapshots/`, `proyectos/**/.hyperframes/`, `proyectos/**/hyperframes/assets/`, `proyectos/**/audio_earshot/`, `proyectos/**/assets/mezcla.wav`, cachés y temporales.

---

## 5. Uso: flujo de producción (2 compuertas)

La especificación completa está en `AGENTS.md`. Resumen operativo para un proyecto `<id>`:

### Compuerta 1 — guion y audio (antes de animar)

```bash
npm run pre:vuelo -- --proyecto=<id>                     # sintaxis, imports, JSON, límites, lint (0 tokens)
# editar proyectos/<id>/guion.json respetando reglas/limites_duros.json
npm run audio -- --proyecto=<id>                         # Qwen3-TTS incremental + ensambla mezcla.wav y audio_tiempos.json
npm run anclas:palabras -- --proyecto=<id>               # faster_whisper → utileria/anclasPalabras.js
node scripts/auditoria_qa.mjs --proyecto=<id> --solo-guion-audio
```

Compuerta 1 en verde = `salida/<id>/qa_guion_audio.json` con `resumen.estado_general === "aprobado"` (código de salida 0; si no, devuelve 2).

Notas de audio:
- `npm run audio` es **incremental**: cachea por SHA-256 (`texto` + configuración de voz) en `salida/<id>/cache_audio/`. `--forzar` ignora la caché. `velocidadVoz` (atempo) y los SFX no invalidan la caché de voz.
- Si un beat falla, los demás quedan en caché: lee el error (`stderr`), corrige la causa y reintenta **una vez**; no reescribas el guion entero.
- La caché y `salida/` no vienen en el repo: al clonar, el primer `npm run audio` re-sintetiza la voz del proyecto.

### Compuerta 2 — gráficos, QA y render

```bash
npm run esqueleto:beat -- --proyecto=<id> --modo=papel2d --todos   # o: 3d | hibrido
# leer reglas/API_LIBRERIA.md (y DIRECCION_2D_EDITORIAL.md o ESTUDIO_PAPEL2D.md según estilo)
npm run ver:beats -- --proyecto=<id> --beats=1..5                 # captura frames + detector de congelamiento
node scripts/estado_plan.mjs --proyecto=<id> --visto=1-5          # aprueba la tanda revisada
npm run pre:vuelo -- --proyecto=<id>
npm run qa -- --proyecto=<id>                                     # QA completo → salida/<id>/qa_resultados.json
npm run auditar:audio -- --proyecto=<id>
npm run mezcla:pro -- --proyecto=<id> --publicar                  # loudness/ducking → mezcla_pro.wav y mezcla.wav
npm run render:rapido -- --proyecto=<id>                          # MP4 incremental
npm run render -- --proyecto=<id>                                 # MP4 completo
```

- Hay una **compuerta de styleframes** con el usuario: valida los frames iniciales de cada escena antes de animarla.
- `mezcla:pro --publicar` y `render` bloquean si la Compuerta 1 no está aprobada.
- Requiere escucha humana de `mezcla_pro.wav` antes de publicar.

### Artefactos por proyecto en `salida/<id>/`

| Archivo | Qué es |
|---|---|
| `audio_tiempos.json` | Tiempos reales por beat, voz y SFX (lo consumen anclas, QA y render) |
| `cache_audio/` | WAV por beat/segmento + `hashes_audio.json` (regenerable) |
| `mezcla.wav` / `mezcla_pro.wav` | Mezcla publicada / mezcla masterizada (48 kHz estéreo) |
| `qa_guion_audio.json`, `qa_resultados.json`, `auditoria_audio.json` | Resultados de QA y auditoría |
| `ver_beats*.png`, `preview.png` | Evidencia visual de QA (regenerable) |
| `<id>.mp4` | Entregable final |
| `cache_render/`, `_ver_beats_tmp/` | Cachés de render (borrables) |

---

## 6. Comandos principales

| Comando | Para qué |
|---|---|
| `npm run pre:vuelo -- --proyecto=<id>` | Validación sin IA: sintaxis, imports, JSON, límites duros, lint de beats |
| `npm run audio -- --proyecto=<id> [--forzar] [--python=<ruta>]` | Voz Qwen3-TTS + ensamblado de `mezcla.wav` |
| `npm run anclas:palabras -- --proyecto=<id>` | Tiempos por palabra con faster_whisper (Plan B por sílabas si falta) |
| `npm run qa -- --proyecto=<id>` | QA completo (guion, audio, visual) |
| `npm run auditar:audio -- --proyecto=<id>` | LUFS, pico, ducking sobre `mezcla_pro.wav` |
| `npm run mezcla:pro -- --proyecto=<id> [--publicar]` | Masterizado pro; `--publicar` actualiza `mezcla.wav` |
| `npm run render -- --proyecto=<id>` / `render:rapido` | Render MP4 (completo / incremental) |
| `npm run preview -- --proyecto=<id> [--beat=<id>]` | Hoja de contactos / preview |
| `npm run ver:beats -- --proyecto=<id> --beats=A..B` | Frames clave + análisis de congelamiento |
| `npm run esqueleto:beat -- --proyecto=<id> --modo=<papel2d\|3d\|hibrido> --todos` | Esqueletos de beats desde `guion.json` + anclas |
| `npm run contexto -- <id> <beat>` | JSON compacto de un beat para editarlo con IA |
| `npm run snapshots -- crear --proyecto=<id> --etiqueta=<motivo>` | Respaldo/restauración en `.snapshots/` |
| `npm run hecho -- --proyecto=<id>` | “Definición de hecho”: pre-vuelo + QA (+ render opcional) |
| `npm run ideas -- --tema="<sustantivo>"` | 10 ángulos/ganchos locales (marcados `[VERIFICAR]`) |
| `npm run limpiar` / `limpiar:completo` | Limpia temporales y residuos del repo (usa `--simular` o `--dry-run` para ver antes) |
| `npm run mapa` | Regenera `MAPA_PROYECTO.md`, `ARQUITECTURA_ACTUAL.md` y `mapa/` |
| `npm run tokens:runs` + `npm run aprendizajes` | Importa gasto real de agentes y regenera `APRENDIZAJES.md` |
| `npm run stupy:actualizar` | Flujo automático Stupy Doo (ver abajo) |
| `npm run stupy:video -- <id\|URL>` | Descarga un short concreto a `referencias/Stupy_Doo_shorts/` |

El servidor local (`npm run interfaz` o `iniciar_videocode`) sirve el panel en `/panel`; `npm run panel` levanta un panel simple alternativo.

---

## 7. Stupy Doo (dataset de referencia, 100 % automático)

`npm run stupy:actualizar` ejecuta sin intervención de LLM:

1. Descarga shorts nuevos del canal `@Stupy_Doo` con `yt-dlp` (archivo de descargas: `referencias/Stupy_Doo_dataset/raw_metadata/shorts_descargados.txt`).
2. `01_metadata.py`: ffprobe + metadatos de YouTube + `canal_stats.csv` (lista completa aunque los mp4 ya no estén).
3. `02_transcribir.py`: faster-whisper (solo mp4 sin transcripción).
4. `02b_filtrar_top.py`: ranking TOP_40 / MEDIO / BOTTOM_40.
5. `03_audio_demucs_acustica.py`: Demucs sobre TOP_40 (descarga por ID cualquier mp4 que falte).
6. `04_visual_escenas.py`: cortes, storyboards y paletas de TOP_40 + BOTTOM_40.
7. `05_unificar_dataset.py`, `06_preparar_muestra_visual.py` y `08_consolidar_catalogo_visual.py` (si existen los 4 lotes del pase visual VL, que sí usa LLM y queda fuera).
8. Regenera `referencias/Stupy_Doo_dataset/lista_videos.json` (índice compacto: id, URL, fecha, título, vistas, duración, grupo, rank, WPM, rutas de transcripción).
9. Borra los mp4 descargados al terminar.

Opciones: `--simular` (plan sin ejecutar), `--conservar` (no borra mp4), `--sin-audio`, `--sin-visual`, `--solo-lista` (regenera el índice sin red).

`referencias/` **no está en el repo**: en un clon nuevo la primera ejecución de `stupy:actualizar` descarga el canal completo (~10 GB o más) y reconstruye el dataset (varias horas de GPU). Después es incremental. Los scripts de `reglas/` que citan `FORMULA_STUPY_DOO.md` lo hacen como referencia histórica; no es necesario para el pipeline.

---

## 8. Voz (Qwen3-TTS) y GPU

- Referencia de voz: `libreria/audio/voces/narrador_principal.wav` + `.json` (con `texto_referencia`). Si el JSON falta o no es válido, se usa `x_vector_only` (solo timbre).
- Modelo por defecto `Qwen/Qwen3-TTS-12Hz-0.6B-Base` (~1–2 GB), se descarga la primera vez a la caché de HuggingFace; luego se carga con `local_files_only=True` y solo reintenta con red si falla.
- Con CUDA: `cuda:0` + `bfloat16`. Sin CUDA: `cpu` + `float32` (funciona; un beat de 3 s puede tardar decenas de segundos). Fuerza con `VIDEOCODE_TTS_DEVICE=cpu`.
- En GPUs de 4 GB puede hacer falta cerrar otras apps; el worker libera caché CUDA y reintenta una vez por beat tras un fallo.
- **RX 580 / AMD en Windows o Linux:** no hay ROCm útil para gfx803; se usa CPU. Google AI Studio/Gemini TTS no se usa: no clona la voz de referencia.
- La primera vez que se ejecuta `npm run audio` también se descarga el modelo de Whisper `medium` para las anclas (`faster_whisper`), salvo que ya esté en caché.

---

## 9. Solución de problemas

| Síntoma | Causa / solución |
|---|---|
| `Python Qwen3-TTS terminó con código 1` | Revisa `stderr`: falta `qwen_tts`/`torch` en el Python elegido, `VIDEOCODE_PYTHON_TTS` incorrecto, CUDA ausente, VRAM, modelo no cacheado sin red, o referencia de voz inválida. Corrige, corre `pre:vuelo` y reintenta `npm run audio` (los beats buenos siguen en caché) |
| `faster_whisper` falla | No es fatal para `anclas` (cae a Plan B por sílabas), pero revisa que `faster-whisper`/`av` estén en el venv |
| No se encontró Chromium | `npx playwright-core install chromium` (Linux: `npx playwright-core install --with-deps chromium`) |
| `ffmpeg` no encontrado o filtros raros | Instala FFmpeg en `PATH`; `librubberband` es opcional |
| `render` o `mezcla:pro --publicar` se bloquean | Falta Compuerta 1 verde (`qa_guion_audio.json` aprobado) o QA/lint con fallos |
| Voz lenta / laptop caliente | Usa `VIDEOCODE_TTS_DEVICE=cuda` con NVIDIA; no corras audio y render a la vez; en NVIDIA puedes limitar potencia (`nvidia-smi -pl <W>` en Linux) |
| `pre:vuelo` falla en un proyecto recién clonado | Normal si faltan artefactos generados en `salida/`: ejecuta primero `npm run audio` o revisa el detalle del error |
| Windows PowerShell estropea un archivo editado | No uses `Get-Content \| Set-Content` (rompe UTF-8); edita con editor o Node |
| `yt-dlp` falla en Stupy | Actualiza: `.venv_qwen3\Scripts\python.exe -m pip install -U yt-dlp` (o `bin/python` en Linux) |

---

## 10. Para agentes IA

- Lee `AGENTS.md` (reglas obligatorias) y `APRENDIZAJES.md` (memoria corta) antes de tocar nada.
- Lee solo el archivo del área en `mapa/`; no escanees `libreria/*.js` completos: usa `reglas/API_LIBRERIA.md`.
- Límites de guion: únicos y vigentes en `reglas/limites_duros.json`.
- Flujo obligatorio: `pre:vuelo` → Compuerta 1 verde → esqueletos/styleframes con el usuario → `ver:beats` por tandas → `estado_plan --visto` → QA/mezcla/render.
- Cierra con `npm run tokens:runs` y `npm run aprendizajes`.
- El archivo de cada proyecto se edita de forma acotada con `npm run contexto -- <id> <beat>` y se respalda con `npm run snapshots`.

---

## 11. Estado del proyecto

- Desarrollado y probado en Windows (Python 3.11, Node LTS, NVIDIA con CUDA 12.4).
- Soporte Linux (Ubuntu/Debian) añadido en el código: rutas relativas, Chromium multiplataforma, instalador `.sh` con CUDA/CPU y detección de GPU; no está probado end-to-end en Linux todavía. Tras instalar, haz un smoke test con un proyecto corto (`pre:vuelo`, `audio`, `render:rapido`).
- Sin licencia definida en el repositorio.
