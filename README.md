# VIDEOCODE

**Crea videos verticales (9:16) de nivel estudio directamente desde código — sin editores pesados, sin cortes secos y con control total de cada palabra.**

VIDEOCODE convierte una idea y un guion en un short listo para publicar: clona tu voz narradora, sincroniza animaciones palabra por palabra en plano secuencia, verifica calidad con jueces automáticos y renderiza el MP4 final en **Google Colab (GPU Tesla T4)** o en tu **gráfica local detectada automáticamente**.

![Ejemplo de plano secuencia generado con VIDEOCODE Laboratorio 2D](docs/img/ejemplo_laboratorio2d.jpg)
*Frames reales de `proyectos/_pruebas/demo_pago_minimo/` (Laboratorio 2D `escenas/2` · `auditar:estetica`: **90.9/100** · `juez:direccion`: **APROBADO, 15/15**).*

---

## Flujo de trabajo

```mermaid
flowchart LR
    A["1. Idea y guion<br/>investigacion.md + guion.json"] --> B["2. Voz y tiempos<br/>Qwen3-TTS + anclas por palabra"]
    B --> C["3. Dirección creativa<br/>storyboard.md + escenas.json"]
    C --> D["4. Motor visual<br/>Laboratorio 2D o 3D determinista"]
    D --> E["5. Jueces automáticos<br/>ritmo · visual · dirección · estética"]
    E --> F["6. Render MP4<br/>Google Colab T4 o GPU local"]
```

## Empezar en 3 pasos

```bash
git clone https://github.com/JeanAxon/VIDEOCODE.git && cd VIDEOCODE
```

```bash
bash scripts/lanzadores/instalar_dependencias.sh
```

```bash
bash iniciar_videocode.sh
```

En Windows usa `scripts\lanzadores\instalar_dependencias.bat` e `iniciar_videocode.bat`. Detalles en [Instalación](#2-instalación-linux-macos-y-windows).

## ¿Qué puede hacer VIDEOCODE?

- **Plano secuencia 2D sin cortes (`Laboratorio 2D`):** describe actores y verbos atados a palabras del narrador; el motor resuelve encuadre, cámara anticipatoria, suelo en perspectiva y subtítulos con **0 tokens** en ejecución.
- **Escenas reales que la gente reconoce (2D y 3D):** apps bancarias con botones y dedo animado, estados de cuenta que se subrayan, chats familiares, billetes que viajan, calendarios, gráficas, y **3D procedural** con catálogo visual de piezas reutilizables y render por planos (`vc-directo` / `estudio3d`).
- **Voz clonada, música a medida y SFX:** síntesis incremental con **Qwen3-TTS**, tiempos por palabra (`faster-whisper`), música generada según el tono emocional (`vc-musica` / `musica.json`), efectos por escena (`vc-sonidos`), *ducking*, masterización LUFS y **respaldo cifrado de voces** (`voces:cifrar`).
- **Control de calidad con jueces automáticos:** antes de publicar valida ritmo (`ritmo`), legibilidad ≥ 28 px (`auditar:visual`), cumplimiento del storyboard y velocidad de cámara (`juez:direccion`), claridad sin subtítulos (`juez:sin-audio`) y puntaje estético calibrado (`auditar:estetica`).
- **Tres modos de producción + modo prueba:** **Flash** (3D `vc-directo` o 2D `vc-auto`, rápido y sin preguntas), **Pesado** (`vc-producir-video`, crea piezas y estilos nuevos), **Automático** (elige el ideal para cada tema), además de **De prueba** para experimentar, pasos **Manuales** (`vc-manual`) y **Pocos mensajes** (`vc-chat`, sin agentes).
- **Panel para administrar:** ver, programar, publicar y medir tus videos sin tocar nada técnico (`npm run interfaz`).
- **Cola editorial y aprendizaje continuo:** `npm run cola` ordena qué medir, publicar o terminar; `vc-aprender` (`lazo` + `rendimiento`) compara predicciones contra las cifras reales de tus capturas.
- **GPU flexible (nube o dedicada local):** corre voz, capturas y render en **Google Colab T4** (`0 %` uso de tu PC) y, si Colab está ocupado, pasa automáticamente a tu **gráfica dedicada NVIDIA** (la integrada se mantiene bloqueada).
- **Pensado para trabajar con agentes IA:** flujo modular por estaciones (`AGENTS.md`, `.agents/skills/`), interacción 100 % desde el chat (sin ventanas emergentes), respaldos con `snapshots` y regresión visual en `pre-commit`.

---

## Qué hace el motor (ejemplos reales)

En vez de escribir coordenadas o editar timelines a mano, describes **actores** y **acciones atadas a las palabras que dice el narrador** en `escenas.json` (`escenas/2`). El director resuelve encuadre, cámara anticipatoria sin cortes, ritmo, suelo en perspectiva y subtítulos:

```json
{
  "version": "escenas/2",
  "motor": "laboratorio2d",
  "fondo": "rejilla",
  "actores": {
    "app":    { "tipo": "pantalla", "app": "Mi tarjeta", "acento": "azul", "filas": [ ... ] },
    "estado": { "tipo": "documento", "titulo": "Estado de cuenta", "filas": [ ... ] },
    "banco":  { "tipo": "objeto", "objeto": "banco", "acento": "naranja" }
  },
  "beats": [
    {
      "id": "beat_01",
      "acciones": [
        { "en": "Pagar",  "hacer": "aparecer", "actor": "app" },
        { "en": "siente", "hacer": "tocar",    "actor": "app", "fila": "minimo" },
        { "en": "durar",  "hacer": "cambiar",  "actor": "app", "fila": "fecha", "valor": 2048 }
      ]
    }
  ]
}
```

### Verificación visual automática (sin subtítulos y styleframes)

Antes de publicar, los jueces capturan y evalúan el video completo para confirmar que **se entiende incluso sin audio** (`npm run juez:sin-audio`), que los rótulos se leen (`≥ 28 px`), que la cámara acompaña cada palabra (`npm run juez:direccion`) y que la estética supera el umbral calibrado (`npm run auditar:estetica`):

![Hoja ciega sin subtítulos de demo_pago_minimo](docs/img/ejemplo_juez_sin_audio.jpg)
*Salida real de `npm run juez:sin-audio`: 15 frases capturadas sin subtítulos para validar claridad visual.*

<details>
<summary>Ver también: galería de personajes y planos maestros 2D</summary>

![Planos maestros y personajes 2D](docs/img/ejemplo_personajes_2d.jpg)
*Styleframes de `proyectos/_pruebas/fabrica_planos/` (personajes y planos maestros 2D).*

</details>

---

## Modos de producción

| Modo | Para qué | Qué pregunta | Por dentro |
|---|---|---|---|
| **Flash** | Velocidad y poco gasto: escribes el tema y recibes el video | Solo si lo quieres en 3D (recomendado) o en 2D | `vc-directo` (3D) · `vc-auto` (2D, `npm run auto`) |
| **Pesado** | Calidad: crea piezas y estilos nuevos para la biblioteca | Estilo, fotogramas y quién hace o revisa cada paso | `vc-producir-video` |
| **Automático** | Elige entre los dos el que mejor convenga a ese video y dice por qué | Nada para decidir | Reglas en `AGENTS.md` |

**Videos de prueba:** añade «de prueba» a cualquier modo para experimentar sin cupo, predicción ni cola. No se publican; si te gusta uno, se pasa a oficial (`npm run prueba`) y ahí debe cumplir el mínimo de calidad.

Los tres comparten el mismo mínimo de calidad y, si Colab está ocupado, usan la gráfica dedicada de la PC sin esperar. Los videos empezados con `vc-rapido` terminan en ese modo, y `vc-chat` (sin agentes) sigue disponible si se pide por su nombre.

## Panel local (administrar, no producir)

`npm run interfaz` abre `http://127.0.0.1:3456` con tus videos en producción, por publicar, publicados y archivados. Desde cada video puedes verlo, pedirle algo a Claude, ponerle fecha, descargarlo, copiar los textos de cada red, marcarlo como publicado y subir las capturas de rendimiento. Más detalle en [interfaz/README.md](interfaz/README.md).

---

## 1. Requisitos

### Requisitos del computador

| Componente | Mínimo (con Google Colab T4) | Mínimo (100 % local) | Recomendado (100 % local) |
|---|---|---|---|
| **CPU** | 4 núcleos (x64 o Apple Silicon) | 4 núcleos | 6–8+ núcleos modernos |
| **RAM** | **8 GB** | **16 GB** | **16–32 GB** |
| **GPU** | Integrada (sin GPU dedicada) + **Google AI Pro** | Integrada / CPU *(funciona, pero lento)* | **NVIDIA con ≥ 6–8 GB VRAM** (CUDA 12.4 + NVENC; ej. RTX 3050/3060 o superior; 4 GB funciona cerrando otras apps) |
| **Disco libre** | **3 GB** (repo + Chromium + salidas) | **12 GB** (incluye `.venv_qwen3` + modelos Qwen3-TTS y Whisper) | **20+ GB SSD** (más espacio si descargas referencias Stupy Doo) |
| **Sistema** | Linux, macOS o Windows (WSL2 para Colab CLI) | Linux, macOS o Windows 10/11 | Linux (Ubuntu/Debian) o Windows 11 |

### Software necesario

| Herramienta | Versión / nota |
|---|---|
| **Node.js** | LTS ≥ 18 (probado con 20/22), incluye `npm` |
| **Python** | **3.11 recomendado** (`qwen-tts` acepta 3.9–3.13) |
| **FFmpeg + ffprobe** | En `PATH` (`librubberband` opcional) |

---

## 2. Instalación (Linux, macOS y Windows)

### Linux (Ubuntu / Debian)

```bash
bash scripts/lanzadores/instalar_dependencias.sh
bash iniciar_videocode.sh                             # abre http://127.0.0.1:3456
```

Instala `node_modules`, Chromium de Playwright con dependencias del sistema y `.venv_qwen3`. Al iniciar **pregunta si quieres instalar/descargar el motor local de voz** (PyTorch + Qwen3-TTS + faster-whisper) o hacer la **instalación ligera para Google Colab** (recomendada por defecto, ahorra ~5–10 GB). También acepta flags no interactivos: `--solo-colab`, `--con-voz-local` y `--descargar-modelo-voz`.

### macOS

```bash
# Requisitos previos con Homebrew: brew install node ffmpeg python@3.11
npm install
npx playwright-core install chromium
python3.11 -m venv .venv_qwen3
# Opción ligera (Google Colab, recomendada):
.venv_qwen3/bin/pip install -r requirements-base.txt
# Opción 100 % local (con PyTorch + Qwen3-TTS en este equipo):
# .venv_qwen3/bin/pip install torch==2.6.0 torchaudio==2.6.0 && .venv_qwen3/bin/pip install -r requirements.txt
npm run interfaz                                      # abre http://127.0.0.1:3456
```

### Windows

1. Instala Node.js LTS, Python 3.11 (marca *"Add Python to PATH"*) y FFmpeg (`winget install Gyan.FFmpeg`).
2. Desde la raíz del repo:

```bat
scripts\lanzadores\instalar_dependencias.bat
iniciar_videocode.bat
```

Pregunta si prefieres la instalación ligera para Google Colab o instalar el motor/modelo local de voz (detecta NVIDIA para CUDA 12.4 o cae a CPU). También acepta `--solo-colab`, `--con-voz-local` y `--descargar-modelo-voz`.

---

## 3. Ejecución en GPU: Google Colab vs. Gráfica local

VIDEOCODE soporta dos modos. Elige el que mejor se adapte a tu equipo:

### Opción A — Google Colab (Tesla T4, 0 % GPU local)

Ideal si no tienes GPU dedicada o no quieres cargar tu laptop.

- **Requisito:** cada usuario necesita una cuenta con **Google AI Pro** (o plan de Colab con unidades de cómputo GPU) y debe **iniciar sesión manualmente** en su navegador.
- **Linux y macOS:**

```bash
# 1) Instalar el CLI oficial de Colab (con uv o pip)
uv tool install google-colab-cli
# o: pip install google-colab-cli

# 2) Iniciar sesión manualmente (abrirá el navegador para autorizar tu cuenta Google)
colab usage

# 3) Activar Colab en el proyecto
cp .env.local.ejemplo .env.local
```

- **Windows:** `google-colab-cli` actualmente solo soporta **Linux y macOS** de forma nativa. En Windows tienes dos opciones:
  1. Usar **WSL2 (Ubuntu)** y seguir exactamente los 3 pasos de Linux de arriba.
  2. Usar la **Opción B (gráfica local)** directamente desde Windows.

- **Gestión de sesión Colab:**
  - `npm run colab:estado` · `npm run colab:cuota` · `npm run colab:apagar`
  - La sesión `videocode` se apaga sola tras `15 min` sin uso (`VIDEOCODE_COLAB_IDLE_MIN`).

### Opción B — Gráfica local (detección automática)

No requiere Google AI Pro, cuenta de Colab ni claves de API.

- El instalador y los scripts **detectan automáticamente** tu hardware:
  - **NVIDIA (Linux / Windows):** activa CUDA (`cuda:0` + `bfloat16`) para Qwen3-TTS y aceleración WebGL + `h264_nvenc` para render.
  - **Sin NVIDIA (macOS / CPU / AMD sin ROCm):** usa CPU/`x264` automáticamente (puedes forzar CPU con `VIDEOCODE_TTS_DEVICE=cpu`).
- **Cómo activarla:** simplemente **no** copies `.env.local.ejemplo` (o deja `VIDEOCODE_RENDER_COLAB=0` y `VIDEOCODE_TTS_MOTOR=qwen3tts` en `.env.local`) y ejecuta `npm run audio` + `npm run render` / `npm run render:rapido`.

### Variables principales (`.env.local`, ignorado por git)

| Variable | Uso | Defecto |
|---|---|---|
| `VIDEOCODE_TTS_MOTOR` | `qwen3tts_colab` (Colab T4) o `qwen3tts` (local) | `qwen3tts` |
| `VIDEOCODE_RENDER_COLAB` | `1`: render, capturas, auditorías, mezcla y QA van a Colab T4. Si Colab está ocupado, pasa a la gráfica dedicada NVIDIA (`npm run permiso:local -- --colab-ocupado`); cualquier otro uso local requiere confirmación explícita en el chat (`--confirmado-en-chat`) y la gráfica integrada queda siempre bloqueada (`gpu_dedicada.mjs`). Un candado protege el Chromium de Playwright (`npm run candado`). `0`: todo local | `0` |
| `VIDEOCODE_COLAB_GPU` | GPU de Colab (`T4`, `L4`, etc.) | `T4` |
| `VIDEOCODE_COLAB_AMPLIADA` | `1`: máquina de 8 núcleos (2,17 unidades/h; exige plan Pro). `0`: la normal de 2 núcleos (1,32 unidades/h). Si no hay ampliada libre se usa la normal | `1` |
| `VIDEOCODE_TTS_DEVICE` | `cuda:0` o `cpu` (solo modo local) | auto (`nvidia-smi` / CUDA) |
| `GEMINI_API_KEY` | Opcional: puntuación automática de visión en `juez:sin-audio` | — |
| `PORT` | Puerto del panel local | `3456` |

---

## 4. Flujo de producción (2 compuertas + jueces)

### Compuerta 1 — Guion y audio

```bash
npm run pre:vuelo -- --proyecto=<id>                         # sintaxis, imports, JSON y límites (0 tokens)
npm run audio -- --proyecto=<id>                             # Qwen3-TTS incremental → mezcla.wav + audio_tiempos.json
npm run anclas:palabras -- --proyecto=<id>                   # faster_whisper → utileria/anclasPalabras.js
node scripts/auditoria_qa.mjs --proyecto=<id> --solo-guion-audio
```

`npm run audio` cachea cada beat por SHA-256 en `salida/<id>/cache_audio/` (usa `--forzar` para regenerar).

### Compuerta 2 — Dirección, Laboratorio 2D, jueces y render

Para todo video 2D nuevo se usa **Laboratorio 2D** (`escenas/2`: plano secuencia continuo sin cortes, actores persistentes y acciones atadas a cada palabra):

```bash
npm run laboratorio:preparar -- --proyecto=<id>              # crea plantilla escenas/2
# 1) Dirección creativa (vc-direccion): direccion.md + storyboard.md aprobado
# 2) Editar proyectos/<id>/escenas.json (sin coordenadas: solo actores, relaciones y verbos)
npm run partitura -- --proyecto=<id>                         # revisa ritmo de acciones (sin huecos > 2,6 s ni atascos)
npm run pre:vuelo -- --proyecto=<id>
npm run ver:beats -- --proyecto=<id> --beats=1..N            # styleframes + detector de congelamiento y riqueza
npm run ritmo -- --proyecto=<id>                             # compuerta de ritmo visual
npm run auditar:visual -- --proyecto=<id>                    # rótulos ≥ 28 px reales, sin desenfoque ni objetos flotando
npm run juez:direccion -- --proyecto=<id>                    # lectura, cifras, velocidad de cámara y storyboard
npm run mezcla:pro -- --proyecto=<id> --publicar             # masterización LUFS/ducking → mezcla.wav
npm run render:colab -- --proyecto=<id>                      # MP4 en Colab T4 (o npm run render / render:rapido en local)
npm run auditar:estetica -- --proyecto=<id>                  # puntúa el MP4 0–100 contra el modelo calibrado
npm run juez:sin-audio -- --proyecto=<id>                    # hoja ciega sin subtítulos (y nota IA si hay GEMINI_API_KEY)
```

> **Regresión visual (`libreria/` y `motor/`):** activa el hook con `npm run hooks:instalar`. Un commit que cambie algo de `libreria/` o `motor/` que usan las imágenes del set exige `npm run regresion:visual` en verde; el resto no la pide (el dueño aprueba cambios intencionales en el chat y luego se corre `npm run regresion:aprobar -- --confirmado-en-chat`).

> **Voz del dueño:** el repositorio es público, así que sus grabaciones solo se suben cifradas en `respaldos_cifrados/voces.cifrado`. Tras grabar o cambiar una voz: `npm run voces:cifrar`. En otra PC, tras clonar: el dueño corre `npm run voces:recuperar` en su terminal y escribe su contraseña una sola vez (se elige con `npm run voces:contrasena`). Un agente nunca la pide en el chat. Sin la contraseña ni la clave (`~/.config/videocode/voces.clave`) no se recuperan.

**Antes del render:** en 3D o con imagen de referencia, `npm run piezas -- --proyecto=<id>` captura las piezas a tamaño completo y un agente distinto las juzga a ciegas. **Después de publicar:** `npm run lazo` y `npm run rendimiento` comparan la predicción con los resultados reales (`vc-aprender`).

---

## 5. Estructura y comandos clave

| Ruta | Qué contiene |
|---|---|
| `motor/` | Núcleo determinista WebGL/Three.js, timeline y puente interactivo |
| `libreria/laboratorio2d/` | Motor 2D activo (`director.js`, `escena.js`, `objetos.js`, `fondos.js`, `estilo.js`, `subtitulos.js`) |
| `libreria/` | También `estudio3d/` (3D), `personajes2d/` y `escenarios2d/` (fichas de personajes y lugares), audio/SFX y fuentes; `papel2d/` y `editorial2d/` solo para proyectos antiguos |
| `interfaz/` | Panel local para administrar videos |
| `.agents/skills/` | Skills de estación (`vc-directo`, `vc-auto`, `vc-producir-video`, `vc-manual`, `vc-direccion`, `vc-laboratorio2d`, `vc-audio`, `vc-musica`, `vc-sonidos`, `vc-guion`, `vc-render-qa`, `vc-aprender`, etc.) |
| `proyectos/<id>/` | Fuentes del video: `guion.json`, `escenas.json`, `storyboard.md`, `direccion.md`, `utileria/` |
| `salida/<id>/` | Generado (no versionado): `mezcla.wav`, `audio_tiempos.json`, reportes de jueces, `ver_beats.png`, `<id>.mp4` |
| `reglas/` | Contratos: **`limites_duros.json`** (fuente única), `modelo_estetico.json`, `API_LIBRERIA.md` |
| `scripts/` | CLI Node/Python: audio, render local/Colab, jueces, QA, snapshots, mapa y dataset Stupy Doo |
| `mapa/` | Índice por área (`INDICE.md`, regenerable con `npm run mapa`) |

| Comando | Para qué |
|---|---|
| `npm run cola` | Cola editorial: qué medir, publicar o terminar (`--publicado=<id>`, `--poner=<id> --puesto=n`, `--quitar=<id>`, `--a-pruebas=<id>`) |
| `npm run directo -- --proyecto=<id>` | Modo Flash 3D: video 3D a medida por planos con catálogo de piezas (`vc-directo`) |
| `npm run auto -- --tema="..."` | Modo Flash 2D: del tema al MP4 con un solo agente (`vc-auto`) |
| `npm run prueba -- --proyecto=<id>` | Marca un video como prueba o lo pasa a oficial (`--oficial --confirmado-en-chat`) |
| `npm run piezas:inventario -- --buscar=<x>` | Busca piezas 2D/3D reutilizables antes de modelar nuevas |
| `npm run pizarron -- --proyecto=<id>` | En qué va un video y qué toca (`--inconclusos` lista los que están a medias) |
| `npm run fotos -- --proyecto=<id> --fotos="04:3.1"` | Fotogramas sueltos para revisar mientras se dibuja |
| `npm run cerrar -- --proyecto=<id>` | Render, auditorías, mezcla y reportes de cierre |
| `npm run pre:vuelo -- --proyecto=<id>` | Validación rápida de sintaxis, JSON, esquema y lint |
| `npm run partitura -- --proyecto=<id>` | Partitura de acciones palabra por palabra |
| `npm run juez:direccion -- --proyecto=<id>` | Juez de lectura, cifras, cámara y storyboard |
| `npm run auditar:estetica -- --proyecto=<id>` | Juez estético 0–100 (`calibrar:estetica` re-entrena el modelo) |
| `npm run render:colab` / `render` / `render:rapido` | Render MP4 en Colab T4 o en GPU/CPU local |
| `npm run colab:correr -- --proyecto=<id> -- node <script>` | Ejecuta en Colab un script propio y trae los archivos que cambió |
| `npm run voces:cifrar` / `voces:recuperar` | Respaldo cifrado de voces del dueño para GitHub y recuperación con contraseña |
| `npm run stupy:actualizar` / `stupy:video -- <id>` | Dataset y descargas de referencia (`@Stupy_Doo`) |
| `npm run snapshots -- crear --proyecto=<id> --etiqueta=<x>` | Respaldo/restauración en `.snapshots/` |
| `npm run mapa` · `npm run verificar:sistema` | Regenera `mapa/` y valida consistencia entre skills y `package.json` |
| `npm run limpiar` | Limpia temporales y cachés (`--simular` para vista previa) |

---

## 6. Solución rápida de problemas

| Síntoma | Solución |
|---|---|
| `colab` no encontrado o sin sesión | Instala `google-colab-cli` (`uv tool install` o `pip install`) y ejecuta `colab usage` para iniciar sesión en el navegador (requiere **Google AI Pro**). En Windows usa WSL2 o modo local |
| `render` o `mezcla:pro --publicar` bloqueados | Falta Compuerta 1 verde o algún juez (`ritmo`, `auditar:visual`, `juez:direccion`, `auditar:estetica`) en fallo |
| `Python Qwen3-TTS terminó con código 1` | Revisa `stderr` (CUDA/VRAM, venv `.venv_qwen3` o referencia de voz). Los beats ya generados quedan en caché |
| No se encontró Chromium | `npx playwright-core install chromium` (Linux: añadir `--with-deps`) |
| Hook `pre-commit` pide la regresión visual | Corre `npm run regresion:visual`; si el cambio es intencional, el dueño lo aprueba en el chat y se corre `npm run regresion:aprobar -- --confirmado-en-chat` |

---

## 7. Para agentes IA y estado actual

- **Varios programas:** el mismo guardián (lecturas, reparto entre agentes y candado del navegador) se aplica en Claude Code (`.claude/`), Gemini/Antigravity (`.gemini/`, `.agents/hooks.json`) y OpenCode (`.opencode/plugins/`).
- **Reglas obligatorias:** lee `AGENTS.md` y `APRENDIZAJES.md` antes de editar; usa `reglas/API_LIBRERIA.md` y `mapa/INDICE.md` en vez de leer librerías enteras.
- **Estado:** probado end-to-end en **Linux** y **Windows** (con soporte manual para **macOS**), con **Laboratorio 2D (`escenas/2`)** y **Flash 3D (`vc-directo`)** como motores principales, más **Google Colab T4** y **GPU dedicada NVIDIA** en local.
- **Referencia validada:** `proyectos/_pruebas/demo_pago_minimo/` — `auditar:estetica`: **`90.9/100`**, `juez:direccion`: **`APROBADO` (`0` fallos, `15/15` storyboard)**, `ritmo`: `tramoMáx 1.25 s`, `auditar:visual`: `152` rótulos (`0` fallos).
- `papel2d` y `editorial2d` se conservan solo para proyectos existentes. Sin licencia definida en el repositorio.
