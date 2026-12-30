# VIDEOCODE — Índice operativo para agentes

**VIDEOCODE** es una fábrica determinista (`motor/`, `libreria/`, `scripts/`, 0 tokens) operada por **skills de estación independientes**.
**Regla principal:** no cargues reglas ni archivos de otras estaciones. Activa **únicamente** la skill que corresponde a tu tarea actual.

## Mapa de estaciones (carga bajo demanda)

| Tarea | Skill / Guía a activar | Qué entrega |
|---|---|---|
| Video en modo **Pesado** (calidad primero, piezas/estilos nuevos) | `vc-producir-video` | Orquesta las estaciones en orden |
| Terminar video ya empezado en el antiguo modo rápido | `vc-rapido` | Video completo con piezas existentes |
| Video en modo **Flash 2D** (uno o varios, sin preguntas tras empezar) | `vc-auto` | Video completo (`npm run auto`) |
| Video en modo **Flash 3D** («modo directo», chat nuevo, sin `cerrar`) | `vc-directo` | Guion, código propio y MP4 (`npm run directo`) |
| Video sin agentes desde chat normal (solo si el dueño lo pide) | `vc-chat` | Video completo en Laboratorio 2D |
| Pasos manuales del dueño (`Manual` o `Automático`) | `vc-manual` | Lo que el dueño hace y aprueba, sin compuertas |
| Investigar y verificar datos/fuentes | `vc-investigar` | `proyectos/<id>/investigacion.md` |
| Idear, escribir o compilar guion | `vc-guion` + `voz-canal` | `borrador_guion.md` → `guion.json` (`pre:vuelo` verde) |
| Elegir o combinar estilo visual con muestras | `vc-estilo` | `estilo.json` + `salida/<id>/muestras/comparacion.png` |
| Voz TTS, anclas de palabras y mezcla | `vc-audio` | `audio_tiempos.json` + `qa_guion_audio.json` + `mezcla_pro.wav` |
| Música a medida (solo si el dueño la pide; defecto: fondo Stupy Doo) | `vc-musica` | `musica.json` |
| Sonidos de cada escena (banco, fabricar o descargar) | `vc-sonidos` | `sonidos.json` + `sfx` en el guion |
| Visual 3D procedural (PBR, IBL, IK) | `video-3d-procedural-remotion` | Escena 3D 9:16 determinista *(o `threejs-*`)* |
| Visual Estudio 3D estilizado / híbrido | `vc-estudio3d` | Escenas 3D en `@libreria/estudio3d/*` |
| Mecánica en 3D (motor, humo, llanta, pintura, taller) | `libreria/mecanica3d/GUIA.md` | Carro reparable por pasos (sin abrir código) |
| Construir o corregir una pieza 3D reconocible | `vc-piezas3d` | Pieza vista a tamaño completo y corregida |
| Dirección creativa (metáforas, storyboard por palabra, ritmo) | `vc-direccion` | `direccion.md` + `npm run partitura` sin huecos |
| Visual 2D (Laboratorio 2D: plano secuencia, objetos como héroe) | `vc-laboratorio2d` | `escenas.json` `escenas/2` (sin `beats/`) |
| Personas o animales que actúen | `vc-personajes` · `libreria/personajes3d/GUIA.md` | Ficha corta sobre esqueleto existente |
| Fondos y lugares 2D (cielos, clima, calles, interiores) | `vc-escenarios` | Ficha de lugar, hora y clima en metros |
| Revisión visual, QA y render MP4 | `vc-render-qa` | Styleframes + `ver:beats` + `qa_resultados.json` + `<id>.mp4` |
| Copys multired, portada y exportes FFmpeg | `distribucion-multired` + `ffmpeg-postrender` | `proyectos/<id>/publicacion.md` + `salida/<id>/exportes/` |
| Referencias externas o buscar skills | `descargar-referencias-ytdlp` · `catalogo-video-skills` | `referencias/<nombre>/` · `reglas/catalogo_video_skills.json` |
| Analizar rendimiento tras publicar y aprender | `vc-aprender` | `RENDIMIENTO.md` (`npm run rendimiento`, `npm run lazo`) |

> **Retirados:** Papel 2D (`libreria/papel2d/`) y Editorial 2D (`libreria/editorial2d/`) solo se conservan para proyectos existentes; todo video 2D nuevo usa `vc-laboratorio2d`.

## Reglas globales mínimas (siempre activas)

1. **Idioma obligatorio:** todo código, rutas, variables, eventos JSON y comentarios en **español**.
2. **Contexto mínimo:**
   - **Retomar proyectos:** lee primero `proyectos/<id>/PIZARRON.md` (`npm run pizarron -- --proyecto=<id>` o `--inconclusos`) y abre **solo** los archivos de `Lee SOLO`.
   - **Antes de empezar un video nuevo** (salvo de prueba): corre `npm run cola`, dile al dueño en una frase qué toca (medir, publicar o terminar) y deja que decida. Al publicar: `npm run cola -- --publicado=<id>`.
   - Consulta [APRENDIZAJES.md](APRENDIZAJES.md) y solo el archivo pertinente de [mapa/INDICE.md](mapa/INDICE.md). **Nunca** arrastres `AVANCE.md` entero, `qa_resultados.json` entero, `.snapshots/`, `anclasPalabras.js` ni `libreria/*.js` completos; usa `node scripts/contexto_beat.mjs <id> <beat>` y `reglas/API_LIBRERIA.md`.
3. **Fuente única de límites:** [reglas/limites_duros.json](reglas/limites_duros.json) manda si cualquier documento difiere.
4. **Ubicación de reportes:** reportes de un proyecto van en `proyectos/<id>/`; reportes globales del canal o motor van en `/home/jean/Escritorio/reportes_videocode/`.
5. **Seguridad y cierre:** antes de cambios grandes crea respaldo (`npm run snapshots -- crear --proyecto=<id> --etiqueta=<motivo>`); tras cambios de módulos/scripts actualiza el mapa (`node scripts/actualizar_mapa.mjs`) y corre `npm run verificar:sistema`; cierra cada producción con `npm run cerrar -- --proyecto=<id>`.
6. **Todo lo pesado va a Google Colab T4 (nunca a la PC sin permiso):**
   - Voz, render, capturas, auditorías con navegador, mezcla, QA y exportes corren en Colab (`scripts/en_colab.mjs`). Fotos mientras dibujas: solo `npm run fotos`. Scripts propios con navegador: `npm run colab:correr -- --proyecto=<id> -- node <script>`.
   - **Colab ocupado:** permiso permanente para usar la gráfica NVIDIA local sin preguntar (`npm run permiso:local -- --colab-ocupado -- <orden>`); indícalo al entregar.
   - **Colab falla / sin GPU:** pregunta al dueño en el chat y usa `npm run permiso:local -- --confirmado-en-chat --motivo="..." -- <orden>`. La gráfica integrada está bloqueada siempre; nunca quites el candado del Chromium ni uses el Chrome del dueño. Al terminar, `npm run colab:apagar`.
7. **Todo desde el chat, sin ventanas emergentes:** `zenity` y `xdg-open` están desactivados. No vuelvas a preguntar lo que el dueño ya indicó o aprobó en el chat.
8. **Reparto limpio y modelos:** en Pesado, una sesión limpia por estación (el coordinador no escribe código/escenas ni lee logs). No pases de ~45 llamadas en un subagente. Usa modelo fuerte (`Opus/Pro`) en estaciones creativas/visuales y ágil (`Sonnet/Flash`) en estaciones mecánicas.
9. **Modos, pruebas, versiones y valores por defecto:** consulta [reglas/OPERACION_MODOS_COLAB.md](reglas/OPERACION_MODOS_COLAB.md) (reglas de **Flash / Pesado / Automático**, videos `--prueba`, `npm run version:nueva`, marca automática del dueño y voz/fondo Stupy Doo por defecto).
10. **Compuertas de calidad:** si dibujas, revisas o cierras en Pesado, o tocas `libreria/` o `motor/`, lee antes [reglas/COMPUERTAS.md](reglas/COMPUERTAS.md) (Flash 3D usa los controles de `vc-directo`). Ningún agente usa `--forzar` ni `git commit --no-verify`.
