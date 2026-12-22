# VIDEOCODE — Índice operativo para agentes

**VIDEOCODE** es una fábrica determinista (`motor/`, `libreria/`, `scripts/`, 0 tokens) operada por **skills de estación independientes**.
**Regla principal:** no cargues reglas ni archivos de otras estaciones. Activa **únicamente** la skill que corresponde a tu tarea actual.

## Mapa de estaciones (carga bajo demanda)

| Tarea | Skill a activar | Qué entrega |
|---|---|---|
| Producir un video completo (fin a fin) | `vc-producir-video` | Orquesta las estaciones en orden |
| Investigar y verificar datos/fuentes | `vc-investigar` | `proyectos/<id>/investigacion.md` (hechos, alcance y URLs) |
| Idear, escribir o compilar guion | `vc-guion` + `voz-canal` | `borrador_guion.md` → `guion.json` (`pre:vuelo` verde) |
| Voz TTS, anclas de palabras y mezcla | `vc-audio` | `audio_tiempos.json` + `qa_guion_audio.json` verde + `mezcla_pro.wav` |
| Visual 3D procedural (PBR, IBL, IK) | `video-3d-procedural-remotion` | Escena 3D 9:16 determinista *(o skills `threejs-*`)* |
| Visual Estudio 3D estilizado / híbrido | `vc-estudio3d` | Escenas 3D en `@libreria/estudio3d/*` (looks, planos, personajes) |
| Visual Papel 2D Cinético / Cine / Fábrica | `vc-papel2d` | `guion_visual.md` + beats en `@libreria/papel2d/*` |
| Revisión visual, QA y render MP4 | `vc-render-qa` | Styleframes + `ver:beats` + `qa_resultados.json` + `<id>.mp4` |
| Copys multired, portada y exportes FFmpeg | `distribucion-multired` + `ffmpeg-postrender` | `proyectos/<id>/publicacion.md` + `salida/<id>/exportes/` |
| Referencias externas o buscar skills | `descargar-referencias-ytdlp` · `catalogo-video-skills` | `Referencias/<nombre>/` · `reglas/catalogo_video_skills.json` |
| Analizar rendimiento tras publicar y aprender | `vc-aprender` | `proyectos/<id>/postmortem.md` + reglas en `APRENDIZAJES.md` (Día 2 / Día 7) |

> **Editorial 2D retirado (2026-12-21):** no se usa en videos nuevos; para 2D usa `vc-papel2d`. La librería `libreria/editorial2d/` y el perfil `editorial2d` se conservan solo para proyectos existentes.

## Reglas globales mínimas (siempre activas)

1. **Idioma obligatorio:** todo código, rutas, variables, eventos JSON y comentarios en **español**.
2. **Contexto mínimo:** consulta [APRENDIZAJES.md](APRENDIZAJES.md) y solo el archivo pertinente de [mapa/INDICE.md](mapa/INDICE.md). **Nunca** leas `utileria/anclasPalabras.js` ni `libreria/*.js` completos; usa `node scripts/contexto_beat.mjs <id> <beat>` y `reglas/API_LIBRERIA.md`.
3. **Fuente única de límites:** [reglas/limites_duros.json](reglas/limites_duros.json) manda si cualquier documento difiere.
4. **Compuerta de Styleframes:** antes de animar una escena nueva, muestra siempre los frames iniciales al usuario para aprobación.
5. **Ubicación estricta de reportes:**
   - Todo documento de un proyecto específico va **siempre dentro de `proyectos/<id>/`** (ej. `PLAN_ACCION.md`, `AVANCE.md`, `publicacion.md`).
   - Reportes generales del canal, auditorías externas o diagnósticos globales del motor van en `/home/jean/Escritorio/reportes_videocode/`.
6. **Seguridad y cierre:** antes de cambios grandes crea respaldo (`node scripts/snapshots.mjs crear --proyecto=<id> --etiqueta=<motivo>`); tras cambios de módulos/scripts actualiza el mapa (`node scripts/actualizar_mapa.mjs`) y corre `npm run verificar:sistema` (frontmatter de skills, comandos citados y rutas deben seguir consistentes con `package.json`); nunca reintentes un fallo en bucle sin leer `stderr`; cierra cada producción con `npm run tokens:runs` y `npm run aprendizajes`.
7. **Política estricta de GPU (100% Google Colab T4 automático):** la síntesis de voz (`npm run audio`) y el render de video (`npm run render` / `render:rapido` / `render:colab`) se ejecutan **siempre en la GPU Tesla T4 de Google Colab** (`google-colab-cli`, con `VIDEOCODE_TTS_MOTOR=qwen3tts_colab` y `VIDEOCODE_RENDER_COLAB=1` en `.env.local`, activando WebGL hardware EGL/Vulkan + NVENC + CUDA). **Nunca** ejecutes renders ni TTS en la PC local (ni pases `--local` / `--confirmar-local`) sin preguntar y recibir autorización explícita del usuario primero. Apaga la sesión con `npm run colab:apagar` al terminar.


## Ritmo visual (compuerta obligatoria antes del render)

- `npm run ritmo -- --proyecto=<id>` debe quedar en verde: ningún tramo de más de 3 s sin algo nuevo y al menos 2 cambios en los primeros 3 s.
- Cada beat narrativo lleva de 2 a 4 planos (`componerEscenaCine`, cada plano con su `tipo`).
- Un beat de infografía se marca con `// @modo infografico`: cada 2 s como máximo entra, se transforma o sale un elemento.
- La respiración de cámara y los temblores son adorno: nunca la única animación (no cuentan en la medición).

## Auditoría visual (compuerta obligatoria antes del render)

- `npm run auditar:visual -- --proyecto=<id>` debe quedar en verde: rótulos ≥ 28 px reales y sin desenfoque, rostros sin tapar y ningún objeto flotando.
- Todo objeto va sobre `crearMesaCine` o `crearPedestalCine`; quien se sienta a la mesa usa `socketAsiento` + `socketSuperficie` (la silla sale sola).
- Un prop nuevo con sombra de contacto lleva `data-vc-apoyo`; los letreros de decorado llevan `data-vc-ambiente`.
