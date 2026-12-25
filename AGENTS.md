# VIDEOCODE — Índice operativo para agentes

**VIDEOCODE** es una fábrica determinista (`motor/`, `libreria/`, `scripts/`, 0 tokens) operada por **skills de estación independientes**.
**Regla principal:** no cargues reglas ni archivos de otras estaciones. Activa **únicamente** la skill que corresponde a tu tarea actual.

## Mapa de estaciones (carga bajo demanda)

| Tarea | Skill a activar | Qué entrega |
|---|---|---|
| Producir un video completo, modo pesado (piezas nuevas) | `vc-producir-video` | Orquesta las estaciones en orden |
| Producir un video completo, modo rápido (cualquier estilo, solo piezas que ya existen) | `vc-rapido` | Video completo con menos agentes y aprobaciones |
| Producir un video con pocos mensajes de un chat normal, sin agentes (solo Laboratorio 2D) | `vc-chat` | Video completo; el dueño pega el texto y las respuestas |
| Pasos que hace el dueño: preguntar quién hace y quién revisa cada paso (`Manual` o `Automático`) y ayudarle con su texto, voz, fotos o revisión | `vc-manual` | Lo que él hizo y aprobó, sin agentes ni controles de calidad |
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
| Analizar rendimiento tras publicar y aprender | `vc-aprender` | `RENDIMIENTO.md`: una pasada (`npm run rendimiento`) por las capturas de `proyectos/<id>/rendimiento/`; todo video nuevo registra antes su predicción con `npm run lazo` |

> **Papel 2D retirado (2026-12-22):** los videos 2D nuevos usan `vc-laboratorio2d`; `vc-papel2d`, `animated-infographic` y `chart-animation` están en `.agents/skills_retiradas/` solo para mantener proyectos existentes.
>
> **Editorial 2D retirado (2026-12-21):** no se usa en videos nuevos. La librería `libreria/editorial2d/` y el perfil `editorial2d` se conservan solo para proyectos existentes.

## Reglas globales mínimas (siempre activas)

1. **Idioma obligatorio:** todo código, rutas, variables, eventos JSON y comentarios en **español**.
2. **Contexto mínimo (solo lo justo y necesario, cero archivos basura):**
   - **Punto único de entrada para retomar proyectos:** lee primero `proyectos/<id>/PIZARRON.md` (`npm run pizarron -- --proyecto=<id>`, o `npm run pizarron -- --inconclusos` para ver todos los videos a medias, 0 tokens). Se actualiza solo en cada paso y prescribe exactamente qué estación toca y la lista `Lee SOLO`.
   - Consulta [APRENDIZAJES.md](APRENDIZAJES.md) y solo el archivo pertinente de [mapa/INDICE.md](mapa/INDICE.md). **Nunca** arrastres `AVANCE.md` entero, `qa_resultados.json` entero, respaldos (`.snapshots/`, `piezas_previas/`, `_ver_beats_tmp/`), `utileria/anclasPalabras.js` ni `libreria/*.js` completos; usa `node scripts/contexto_beat.mjs <id> <beat>` y `reglas/API_LIBRERIA.md`.
3. **Fuente única de límites:** [reglas/limites_duros.json](reglas/limites_duros.json) manda si cualquier documento difiere.
4. **Compuerta de Styleframes:** antes de animar una escena nueva, muestra siempre los frames iniciales al usuario para aprobación.
5. **Ubicación estricta de reportes:**
   - Todo documento de un proyecto específico va **siempre dentro de `proyectos/<id>/`** (ej. `PLAN_ACCION.md`, `AVANCE.md`, `publicacion.md`).
   - Reportes generales del canal, auditorías externas o diagnósticos globales del motor van en `/home/jean/Escritorio/reportes_videocode/`.
6. **Seguridad y cierre:** antes de cambios grandes crea respaldo (`node scripts/snapshots.mjs crear --proyecto=<id> --etiqueta=<motivo>`); tras cambios de módulos/scripts actualiza el mapa (`node scripts/actualizar_mapa.mjs`) y corre `npm run verificar:sistema` (frontmatter de skills, comandos citados y rutas deben seguir consistentes con `package.json`); nunca reintentes un fallo en bucle sin leer `stderr`; cierra cada producción con `npm run cerrar -- --proyecto=<id>` (incluye render, auditorías, mezcla, `tokens:runs` y `aprendizajes`).
7. **La PC del dueño no se usa sin preguntarle antes (todo a Google Colab T4):**
   - Voz, render, capturas, auditorías con navegador, mezcla, QA y exportes van **siempre a Colab**. Los comandos `npm run` ya se envían solos (`scripts/en_colab.mjs`): suben lo que cambió, muestran el avance y traen el resultado. `npm run cerrar` corre entero allí.
   - Un script propio que abra un navegador o renderice: `npm run colab:correr -- --proyecto=<id> -- node <script> <opciones>`. En código nuevo, el navegador se abre solo con `abrirNavegador()` de `scripts/equipo_local.mjs`.
   - **Fotos para mirar mientras dibujas: solo con `npm run fotos -- --proyecto=<id> --fotos="04:3.1,04:palabra,13:2..4x6"`.** Unos 20 s una foto y 30 s diez. Pide de una vez todos los momentos que vayas a mirar. **Mira primero la `hoja` y abre completas solo las fotos que haya que juzgar;** las piezas (banco, vistas y recortes) se abren siempre completas. `--limpio` quita los rótulos, `--recorte` y `--escala` acercan, `--pagina=banco` o `--pagina=muestras/<x>` abre otra página y `--codigo` mide o prueba un cambio. Ningún agente escribe su propio script de capturas: el guardián lo bloquea.
   - ¿Colab no sirve o no hay GPU? Pide permiso con `npm run permiso:local -- --motivo="<por qué no sirve Colab y cuánto cargará la PC>" -- <orden>`: abre una **ventana en la pantalla del dueño**, igual en Claude Code, Antigravity y OpenCode. Hazlo también si te lo pidió él mismo; le basta un clic. Vale para esa orden y ninguna más. Sin respuesta en 2 minutos es un no: no insistas ni busques otra vía.
   - El Chromium de VIDEOCODE lleva un **candado** (`npm run candado` muestra su estado) que no abre sin ese permiso, lo llame quien lo llame. No lo quites, no llames al navegador original y no uses en su lugar el Chrome del dueño.
   - El mismo guardián vigila todos los programas: `.claude/settings.json`, `.gemini/settings.json`, `.agents/hooks.json` y `.opencode/plugins/`. Si frena algo, lee el motivo y sigue esa vía; no lo desconectes ni lo rodees. Tras cambiarlo, `npm run probar:candado`.
   - **La CPU es el cuello de botella, no la T4** (dibuja un fotograma 3D en 30 ms y espera 200-350 ms a la CPU). Por eso se pide la máquina ampliada (8 núcleos) y las revisiones reparten los beats entre páginas con `scripts/paginas_paralelas.mjs`: un script nuevo que recorra fotogramas usa `abrirProyecto()` y `repartir()`, nunca un bucle con una sola página.
   - Al terminar, `npm run colab:apagar`. No apagues sesiones de Colab con otro nombre: son de otros proyectos.


## Dónde se gasta el esfuerzo

- **El agente piensa:** ángulo, guion, storyboard, composición, efectos por palabra y crítica mirando los fotogramas.
- **`npm run cerrar` ejecuta:** revisiones, render, reintentos de red y mezcla final. Lánzalo en segundo plano, sin consultar su avance.
- **Una sesión limpia por estación** (reparto en `vc-producir-video`): el coordinador no lee logs, scripts ni escenas. **Es obligatorio** y un guardián lo bloquea. Si no se puede repartir, el agente se detiene, explica las razones y pide permiso al dueño; nunca lo rodea.
- **Sin relecturas, sin arrastre de contexto ni esperas inútiles:** cada agente y subagente lee **únicamente** las rutas de `Lee SOLO` en `proyectos/<id>/PIZARRON.md`, su encargo, su skill y los archivos de su estación. En Claude Code un guardián bloquea lo demás: si algo te falta de verdad, pídeselo al coordinador con el motivo. No releas lo que no cambió (lo ya recibido llega como «líneas idénticas»; repite la misma orden solo si no lo tienes a la vista), no pases de ~45 llamadas en un mismo subagente (cierra tanda en `FICHA_ESCENAS.md` y releva) ni esperes controles largos dentro de un subagente. Usa el modelo fuerte (`Opus / Pro`) donde hay criterio creativo/visual (Guion, Estilo, Dirección, Escenas, Juez) y un modelo ágil (`Sonnet / Flash`) en estaciones mecánicas (Audio/TTS, conexión de efectos y Publicación).
- **El estilo lo elige el dueño** mirando muestras de su gancho (`vc-estilo`); sin elección no hay storyboard ni escenas. Estilos y combinaciones: `reglas/CATALOGO_ESTILOS.md`.

## Manual o automático (se pregunta en cada paso)

- En un video nuevo, antes de `guion`, `imagenes`, `voz` y `publicacion`, el coordinador pregunta al dueño quién lo hace (`Paso · <id> · <paso>: ...`) y quién lo revisa (`Revisión · <id> · <paso>: ...`), opciones `Manual` y `Automático` (skill `vc-manual`). El guardián no deja empezar un paso sin esas respuestas.
- Lo que hace un agente y revisa el dueño se hace una vez, sin rondas de calidad, y espera su visto bueno: `npm run revisar -- --proyecto=<id> --paso=<guion|voz|publicacion>`; la imagen, en `npm run cerrar`. En Claude Code lo ve y lo aprueba en el chat (`Aprobar · <id> · <qué>: ...`), sin abrirle ventanas ni programas. Sin él no empieza el paso siguiente.
- Lo manual lo hace, lo ve y lo aprueba él (`npm run manual`). Ningún agente trabaja en ese paso y sus compuertas no frenan. Las compuertas de más abajo valen solo para lo automático.
- La elección es del dueño. Un agente no la cambia, no la da por hecha ni recomienda siempre lo automático.

## Modos de producción (solo si las imágenes son automáticas)

- **Rápido** (`vc-rapido`): cualquier estilo, solo con personajes, escenarios y objetos que ya existen (`npm run piezas:inventario`, `npm run piezas:reutilizar`). Sin muestras de estilo, sin `direccion.md` y sin juez de piezas; las demás compuertas no cambian.
- **Pesado** (`vc-producir-video`): se pueden crear piezas nuevas. Todo lo que dice este archivo se aplica entero.
- **Pocos mensajes** (`vc-chat`): el más barato. El guion y las escenas salen de 3 o 4 mensajes en un chat normal (`npm run chat:preparar`, `chat:recibir`, `chat:producir`), sin agentes. Solo Laboratorio 2D. Las compuertas son las mismas y el dueño aprueba guion y fotogramas en una ventana. Ningún agente escribe ahí el contenido.
- El modo lo elige el dueño al empezar, con la pregunta `Modo · <id>: ...` (junto a la de estilo) o `npm run modo:elegir`. Sin elección, el video es pesado. Un agente nunca cambia el modo por su cuenta.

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

- **Juzgar es abrir la imagen a tamaño completo.** La hoja solo sirve para elegir cuáles, y una pieza se abre siempre. `ver_beats.png` es una miniatura, y ningún puntaje ("riqueza 100", "todo en verde") dice si la piel parece piel.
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
- `regresion:visual` vuelve a dibujar el set dorado (20 fotogramas de demos: planos maestros, personaje, cine artesanal y fábrica clásica; ningún video del canal) y lo compara al píxel con `reglas/regresion_visual/`. El render es determinista: cualquier diferencia es un cambio real. También falla si el juez estético baja más de 3 puntos.
- Si el cambio es intencional, el coordinador enseña al dueño la imagen que indica `regresion:visual` (dorado | actual | diferencia, o todos los fotogramas si aún no hay referencia) y le pregunta con `AskUserQuestion`: «Dibujos · librería: ...», opciones `Aprobar` y `No aprobar`. Solo si **él** pulsa `Aprobar`, corre una vez `npm run regresion:aprobar`: el permiso vale para esos fotogramas y ninguno más. En otro programa, `npm run regresion:aprobar` le abre una ventana con la imagen. Los agentes no aprueban el set dorado por su cuenta, no lo editan a mano y nunca usan `git commit --no-verify`.
- Reparto de trabajo: los modelos de producción solo llenan `escenas.json` con planos maestros (el esquema rechaza coordenadas, plantillas clásicas y `custom` sin aprobación). Los cambios a `libreria/` los hace un modelo fuerte y solo entran con la regresión en verde o aprobada por el dueño.

