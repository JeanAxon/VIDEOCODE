# VIDEOCODE — Índice operativo para agentes

**VIDEOCODE** es una fábrica determinista (`motor/`, `libreria/`, `scripts/`, 0 tokens) operada por **skills de estación independientes**.
**Regla principal:** no cargues reglas ni archivos de otras estaciones. Activa **únicamente** la skill que corresponde a tu tarea actual.

## Mapa de estaciones (carga bajo demanda)

| Tarea | Skill a activar | Qué entrega |
|---|---|---|
| Producir un video completo (fin a fin) | `vc-producir-video` | Orquesta las estaciones en orden |
| Investigar y verificar datos/fuentes | `vc-investigar` | `proyectos/<id>/investigacion.md` (hechos, alcance y URLs) |
| Idear, escribir o compilar guion | `vc-guion` + `voz-canal` | `borrador_guion.md` → `guion.json` (`pre:vuelo` verde) |
| Elegir el estilo visual con muestras, combinar estilos o traer uno nuevo | `vc-estilo` | `estilo.json` + `salida/<id>/muestras/comparacion.png` → elige el dueño |
| Voz TTS, anclas de palabras, diseño de sonido (buscar y descargar efectos) y mezcla | `vc-audio` | `sonidos.json` + `audio_tiempos.json` + `qa_guion_audio.json` verde + `mezcla_pro.wav` |
| Visual 3D procedural (PBR, IBL, IK) | `video-3d-procedural-remotion` | Escena 3D 9:16 determinista *(o skills `threejs-*`)* |
| Visual Estudio 3D estilizado / híbrido | `vc-estudio3d` | Escenas 3D en `@libreria/estudio3d/*` (looks, planos, personajes) |
| Construir o corregir una pieza 3D que se reconozca (lecciones con imágenes) | `vc-piezas3d` | Pieza vista a tamaño completo y corregida en 3 vueltas o menos |
| Dirección creativa (metáforas, storyboard por palabra, ritmo) | `vc-direccion` | `direccion.md` + `npm run partitura` sin huecos |
| Visual 2D (Laboratorio 2D: plano secuencia, objetos como héroe) | `vc-laboratorio2d` | `escenas.json` `escenas/2` (director de `@libreria/laboratorio2d`, sin `beats/`) |
| Crear personas o animales que actúen (cualquier edad, perro, gato, pájaro) | `vc-personajes` | Ficha de 2 o 3 líneas sobre un esqueleto ya hecho; basta leer su `GUIA.md`, sin abrir el motor |
| Crear fondos y lugares (cielos, clima, edificios, casas, árboles, objetos cotidianos, interiores) | `vc-escenarios` | Ficha de lugar, hora y clima en metros; basta leer su `GUIA.md`, sin abrir el motor |
| Revisión visual, QA y render MP4 | `vc-render-qa` | Styleframes + `ver:beats` + `qa_resultados.json` + `<id>.mp4` |
| Copys multired, portada y exportes FFmpeg | `distribucion-multired` + `ffmpeg-postrender` | `proyectos/<id>/publicacion.md` + `salida/<id>/exportes/` |
| Referencias externas o buscar skills | `descargar-referencias-ytdlp` · `catalogo-video-skills` | `Referencias/<nombre>/` · `reglas/catalogo_video_skills.json` |
| Analizar rendimiento tras publicar y aprender | `vc-aprender` | `proyectos/<id>/postmortem.md` + reglas en `APRENDIZAJES.md` (Día 2 / Día 7) |

> **Papel 2D retirado (2026-12-22):** los videos 2D nuevos usan `vc-laboratorio2d`; `vc-papel2d`, `animated-infographic` y `chart-animation` están en `.agents/skills_retiradas/` solo para mantener proyectos existentes.
>
> **Editorial 2D retirado (2026-12-21):** no se usa en videos nuevos. La librería `libreria/editorial2d/` y el perfil `editorial2d` se conservan solo para proyectos existentes.

## Reglas globales mínimas (siempre activas)

1. **Idioma obligatorio:** todo código, rutas, variables, eventos JSON y comentarios en **español**.
2. **Contexto mínimo:** consulta [APRENDIZAJES.md](APRENDIZAJES.md) y solo el archivo pertinente de [mapa/INDICE.md](mapa/INDICE.md). **Nunca** leas `utileria/anclasPalabras.js` ni `libreria/*.js` completos; usa `node scripts/contexto_beat.mjs <id> <beat>` y `reglas/API_LIBRERIA.md`.
3. **Fuente única de límites:** [reglas/limites_duros.json](reglas/limites_duros.json) manda si cualquier documento difiere.
4. **Compuerta de Styleframes:** antes de animar una escena nueva, muestra siempre los frames iniciales al usuario para aprobación.
5. **Ubicación estricta de reportes:**
   - Todo documento de un proyecto específico va **siempre dentro de `proyectos/<id>/`** (ej. `PLAN_ACCION.md`, `AVANCE.md`, `publicacion.md`).
   - Reportes generales del canal, auditorías externas o diagnósticos globales del motor van en `/home/jean/Escritorio/reportes_videocode/`.
6. **Seguridad y cierre:** antes de cambios grandes crea respaldo (`node scripts/snapshots.mjs crear --proyecto=<id> --etiqueta=<motivo>`); tras cambios de módulos/scripts actualiza el mapa (`node scripts/actualizar_mapa.mjs`) y corre `npm run verificar:sistema` (frontmatter de skills, comandos citados y rutas deben seguir consistentes con `package.json`); nunca reintentes un fallo en bucle sin leer `stderr`; cierra cada producción con `npm run cerrar -- --proyecto=<id>` (incluye render, auditorías, mezcla, `tokens:runs` y `aprendizajes`).
7. **Política estricta de GPU (100% Google Colab T4 automático):** la síntesis de voz (`npm run audio`) y el render de video (`npm run render` / `render:rapido` / `render:colab`) se ejecutan **siempre en la GPU Tesla T4 de Google Colab** (`google-colab-cli`, con `VIDEOCODE_TTS_MOTOR=qwen3tts_colab` y `VIDEOCODE_RENDER_COLAB=1` en `.env.local`, activando WebGL hardware EGL/Vulkan + NVENC + CUDA). **Nunca** ejecutes renders ni TTS en la PC local (ni pases `--local` / `--confirmar-local`) sin preguntar y recibir autorización explícita del usuario primero. Apaga la sesión con `npm run colab:apagar` al terminar.


## Dónde se gasta el esfuerzo

- **El agente piensa:** ángulo, guion, storyboard, composición, efectos por palabra y crítica mirando los fotogramas.
- **`npm run cerrar` ejecuta:** revisiones, render, reintentos de red y mezcla final. Lánzalo en segundo plano, sin consultar su avance.
- **Una sesión limpia por estación** (reparto en `vc-producir-video`): el coordinador no lee logs, scripts ni escenas. **Es obligatorio** y un guardián lo bloquea. Si no se puede repartir, el agente se detiene, explica las razones y pide permiso al dueño; nunca lo rodea.
- **Sin relecturas ni esperas inútiles:** no releas un archivo que no cambió ni esperes controles largos dentro de un subagente (un guardián avisa). Si perdiste el contexto o lo necesitas, repite la orden y pasa. No hay tope de gasto: la calidad manda.
- **El estilo lo elige el dueño** mirando muestras de su gancho (`vc-estilo`); sin elección no hay storyboard ni escenas. Estilos y combinaciones: `reglas/CATALOGO_ESTILOS.md`.

## Ritmo visual (compuerta obligatoria antes del render)

- `npm run ritmo -- --proyecto=<id>` debe quedar en verde: ningún tramo de más de 3 s sin algo nuevo y al menos 2 cambios en los primeros 3 s.
- Cada beat narrativo lleva de 2 a 4 planos (`componerEscenaCine`, cada plano con su `tipo`).
- Un beat de infografía se marca con `// @modo infografico`: cada 2 s como máximo entra, se transforma o sale un elemento.
- La respiración de cámara y los temblores son adorno: nunca la única animación (no cuentan en la medición).

## Auditoría visual (compuerta obligatoria antes del render)

- `npm run auditar:visual -- --proyecto=<id>` debe quedar en verde: rótulos ≥ 28 px reales y sin desenfoque, rostros sin tapar y ningún objeto flotando.
- Todo objeto va sobre `crearMesaCine` o `crearPedestalCine`; quien se sienta a la mesa usa `socketAsiento` + `socketSuperficie` (la silla sale sola).
- Un prop nuevo con sombra de contacto lleva `data-vc-apoyo`; los letreros de decorado llevan `data-vc-ambiente`.

## Piezas reconocibles (compuerta obligatoria en 3D y con referencia)

- **Mirar es abrir la imagen a tamaño completo.** `ver_beats.png` es una miniatura, y ningún puntaje ("riqueza 100", "todo en verde") dice si la piel parece piel.
- Con referencia, quien dirige y quien dibuja abren sus fotogramas; nunca se pasa solo descrita con palabras.
- `npm run piezas -- --proyecto=<id>` captura las piezas de `piezas.json` sin rótulos y junto a la referencia. Las juzga a ciegas un agente nuevo; quien dibuja no juzga ni edita el juicio. Sin aprobarse no hay render.
- En Estudio 3D sin referencia, que la piel o el pelo de un personaje parezcan de vinilo o plastilina es un aviso (`acabado_muneco`), no un bloqueo. Objetos, formas mal hechas y defectos graves sí bloquean.
- Las piezas se terminan **antes** de animar, y se repiten si cambia el enfoque.

## Estética calibrada (compuerta obligatoria antes de publicar)

- `npm run auditar:estetica -- --proyecto=<id>` puntúa el MP4 0–100 contra un modelo aprendido de referencias buenas (Stupy Doo + `Referencias/`) y de nuestros videos de bajo rendimiento (`salida/`). Bajo el umbral, `mezcla:pro --publicar` queda bloqueado.
- Lee los motivos por beat y `salida/<id>/estetica_peores.png`; corrige la composición, no maquilles la métrica (nada de ruido o texturas falsas para "llenar" cuadro).
- Nuevas referencias buenas: `npm run stupy:video -- <id>` o una carpeta en `Referencias/`; luego `npm run calibrar:estetica`. Nunca edites `reglas/modelo_estetico.json` a mano.
- `--forzar` es solo del dueño (terminal interactiva + id del proyecto). Los agentes no pueden saltarse compuertas.

## Regresión visual (compuerta obligatoria para cambios de librería)

- Todo commit que toque `libreria/` o `motor/` pasa por el hook `.githooks/pre-commit` (se instala con `npm run hooks:instalar`): exige `npm run regresion:visual` en verde para esa versión exacta de la librería.
- `regresion:visual` vuelve a dibujar el set dorado (22 fotogramas: planos maestros, personaje, cine artesanal, fábrica clásica y un proyecto real) y lo compara al píxel con `reglas/regresion_visual/`. El render es determinista: cualquier diferencia es un cambio real. También falla si el juez estético baja más de 3 puntos.
- Si el cambio es intencional, el coordinador enseña al dueño la imagen que indica `regresion:visual` (dorado | actual | diferencia, o todos los fotogramas si aún no hay referencia) y le pregunta con `AskUserQuestion`: «Dibujos · librería: ...», opciones `Aprobar` y `No aprobar`. Solo si **él** pulsa `Aprobar`, corre una vez `npm run regresion:aprobar`: el permiso vale para esos fotogramas y ninguno más. En otro programa, el dueño corre el comando en su terminal. Los agentes no aprueban el set dorado por su cuenta, no lo editan a mano y nunca usan `git commit --no-verify`.
- Reparto de trabajo: los modelos de producción solo llenan `escenas.json` con planos maestros (el esquema rechaza coordenadas, plantillas clásicas y `custom` sin aprobación). Los cambios a `libreria/` los hace un modelo fuerte y solo entran con la regresión en verde o aprobada por el dueño.

