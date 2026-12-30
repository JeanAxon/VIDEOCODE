# VIDEOCODE — Índice operativo para agentes

**VIDEOCODE** es una fábrica determinista (`motor/`, `libreria/`, `scripts/`, 0 tokens) operada por **skills de estación independientes**.
**Regla principal:** no cargues reglas ni archivos de otras estaciones. Activa **únicamente** la skill que corresponde a tu tarea actual.

## Mapa de estaciones (carga bajo demanda)

| Tarea | Skill a activar | Qué entrega |
|---|---|---|
| Video en modo **Pesado**: calidad primero, con piezas y estilos nuevos | `vc-producir-video` | Orquesta las estaciones en orden |
| Terminar un video **ya empezado** en el antiguo modo rápido (no se ofrece en videos nuevos) | `vc-rapido` | Video completo con piezas que ya existen |
| Video en modo **Flash 2D**; uno o varios a la vez, sin preguntas tras empezar | `vc-auto` | Video completo con un solo agente, un revisor final y una orden (`npm run auto`) |
| Video en modo **Flash 3D**: un solo agente en un chat nuevo, sin preguntas tras empezar («modo directo»); no pasa por `cerrar` | `vc-directo` | Guion, código propio del video y MP4 (`npm run directo`) |
| Video sin agentes desde un chat normal, solo si el dueño lo pide por su nombre (Laboratorio 2D) | `vc-chat` | Video completo; el dueño pega el texto y las respuestas |
| Pasos que hace el dueño: preguntar quién hace y quién revisa cada paso (`Manual` o `Automático`) y ayudarle con su texto, voz, fotos o revisión | `vc-manual` | Lo que él hizo y aprobó, sin agentes ni controles de calidad |
| Investigar y verificar datos/fuentes | `vc-investigar` | `proyectos/<id>/investigacion.md` (hechos, alcance y URLs) |
| Idear, escribir o compilar guion | `vc-guion` + `voz-canal` | `borrador_guion.md` → `guion.json` (`pre:vuelo` verde) |
| Elegir el estilo visual con muestras, combinar estilos o traer uno nuevo | `vc-estilo` | `estilo.json` + `salida/<id>/muestras/comparacion.png` → elige el dueño |
| Voz TTS, anclas de palabras y mezcla | `vc-audio` | `audio_tiempos.json` + `qa_guion_audio.json` verde + `mezcla_pro.wav` |
| Música a medida de la historia (qué debe sentir el público y cómo suena) | `vc-musica` | `musica.json`; la fabrica `mezcla:pro` y solo si el dueño pide música a medida; por defecto, fondo de Stupy Doo |
| Sonidos de cada escena: banco, fabricar o descargar | `vc-sonidos` | `sonidos.json` + `sfx` en el guion |
| Visual 3D procedural (PBR, IBL, IK) | `video-3d-procedural-remotion` | Escena 3D 9:16 determinista *(o skills `threejs-*`)* |
| Visual Estudio 3D estilizado / híbrido | `vc-estudio3d` | Escenas 3D en `@libreria/estudio3d/*` (looks, planos, personajes) |
| Mecánica en 3D: motor por dentro, humo, cambiar llanta, pintar un carro, herramientas, taller | `libreria/mecanica3d/GUIA.md` | Carro que se repara por pasos; basta leer su `GUIA.md`, sin abrir el código |
| Construir o corregir una pieza 3D que se reconozca (lecciones con imágenes) | `vc-piezas3d` | Pieza vista a tamaño completo y corregida en 3 vueltas o menos |
| Dirección creativa (metáforas, storyboard por palabra, ritmo) | `vc-direccion` | `direccion.md` + `npm run partitura` sin huecos |
| Visual 2D (Laboratorio 2D: plano secuencia, objetos como héroe) | `vc-laboratorio2d` | `escenas.json` `escenas/2` (director de `@libreria/laboratorio2d`, sin `beats/`) |
| Crear personas o animales que actúen (cualquier edad, perro, gato, pájaro) | `vc-personajes`; en 3D, `libreria/personajes3d/GUIA.md` | Ficha de 2 o 3 líneas sobre un esqueleto ya hecho; basta leer su `GUIA.md`, sin abrir el motor |
| Crear fondos y lugares (cielos, clima, edificios, casas, árboles, objetos cotidianos, interiores) | `vc-escenarios` | Ficha de lugar, hora y clima en metros; basta leer su `GUIA.md`, sin abrir el motor |
| Revisión visual, QA y render MP4 | `vc-render-qa` | Styleframes + `ver:beats` + `qa_resultados.json` + `<id>.mp4` |
| Copys multired, portada y exportes FFmpeg | `distribucion-multired` + `ffmpeg-postrender` | `proyectos/<id>/publicacion.md` + `salida/<id>/exportes/` |
| Referencias externas o buscar skills | `descargar-referencias-ytdlp` · `catalogo-video-skills` | `referencias/<nombre>/` · `reglas/catalogo_video_skills.json` |
| Analizar rendimiento tras publicar y aprender | `vc-aprender` | `RENDIMIENTO.md`: una pasada (`npm run rendimiento`) por las capturas de `proyectos/<id>/rendimiento/`; todo video nuevo registra antes su predicción con `npm run lazo` |

> **Papel 2D retirado (2026-12-22):** los videos 2D nuevos usan `vc-laboratorio2d`; `vc-papel2d`, `animated-infographic` y `chart-animation` están en `.agents/skills_retiradas/` solo para mantener proyectos existentes.
>
> **Editorial 2D retirado (2026-12-21):** no se usa en videos nuevos. La librería `libreria/editorial2d/` y el perfil `editorial2d` se conservan solo para proyectos existentes.

## Reglas globales mínimas (siempre activas)

1. **Idioma obligatorio:** todo código, rutas, variables, eventos JSON y comentarios en **español**.
2. **Contexto mínimo (solo lo justo y necesario, cero archivos basura):**
   - **Punto único de entrada para retomar proyectos:** lee primero `proyectos/<id>/PIZARRON.md` (`npm run pizarron -- --proyecto=<id>`, o `npm run pizarron -- --inconclusos` para ver todos los videos a medias, 0 tokens). Se actualiza solo en cada paso y prescribe exactamente qué estación toca y la lista `Lee SOLO`.
   - **Antes de empezar un video nuevo:** `npm run cola` (0 tokens). Dile al dueño en una frase lo que toca (medir, publicar o terminar) y pregúntale si lo hace primero; él decide (con un video de prueba, sáltate esto). Cuando diga que publicó uno: `npm run cola -- --publicado=<id>`. Es la única cola, la misma que él ve y ordena en la interfaz: respeta su orden y cámbiala solo si lo pide (`--poner=<id> [--puesto=n]`, `--quitar=<id>`).
   - Consulta [APRENDIZAJES.md](APRENDIZAJES.md) y solo el archivo pertinente de [mapa/INDICE.md](mapa/INDICE.md). **Nunca** arrastres `AVANCE.md` entero, `qa_resultados.json` entero, respaldos (`.snapshots/`, `piezas_previas/`, `_ver_beats_tmp/`), `utileria/anclasPalabras.js` ni `libreria/*.js` completos; usa `node scripts/contexto_beat.mjs <id> <beat>` y `reglas/API_LIBRERIA.md`.
3. **Fuente única de límites:** [reglas/limites_duros.json](reglas/limites_duros.json) manda si cualquier documento difiere.
4. **Compuerta de Styleframes (Pesado):** antes de animar una escena nueva, muestra siempre los frames iniciales al usuario para aprobación.
5. **Ubicación estricta de reportes:**
   - Todo documento de un proyecto específico va **siempre dentro de `proyectos/<id>/`** (ej. `PLAN_ACCION.md`, `AVANCE.md`, `publicacion.md`).
   - Reportes generales del canal, auditorías externas o diagnósticos globales del motor van en `/home/jean/Escritorio/reportes_videocode/`.
6. **Seguridad y cierre:** antes de cambios grandes crea respaldo (`node scripts/snapshots.mjs crear --proyecto=<id> --etiqueta=<motivo>`); tras cambios de módulos/scripts actualiza el mapa (`node scripts/actualizar_mapa.mjs`) y corre `npm run verificar:sistema` (frontmatter de skills, comandos citados y rutas deben seguir consistentes con `package.json`); nunca reintentes un fallo en bucle sin leer `stderr`; cierra cada producción con `npm run cerrar -- --proyecto=<id>` (incluye render, auditorías, mezcla, `tokens:runs` y `aprendizajes`).
7. **Todo a Google Colab T4; la PC del dueño, solo si Colab está ocupado o si él lo aprueba:**
   - Voz, render, capturas, auditorías con navegador, mezcla, QA y exportes van **siempre a Colab**. Los comandos `npm run` ya se envían solos (`scripts/en_colab.mjs`): suben lo que cambió, muestran el avance y traen el resultado. `npm run cerrar` corre entero allí.
   - Un script propio que abra un navegador o renderice: `npm run colab:correr -- --proyecto=<id> -- node <script> <opciones>`. En código nuevo, el navegador se abre solo con `abrirNavegador()` de `scripts/equipo_local.mjs`.
   - **Fotos para mirar mientras dibujas: solo con `npm run fotos -- --proyecto=<id> --fotos="04:3.1,04:palabra,13:2..4x6"`.** Unos 20 s una foto y 30 s diez. Pide de una vez todos los momentos que vayas a mirar. **Mira primero la `hoja` y abre completas solo las fotos que haya que juzgar;** las piezas (banco, vistas y recortes) se abren siempre completas. `--limpio` quita los rótulos, `--recorte` y `--escala` acercan, `--pagina=banco` o `--pagina=muestras/<x>` abre otra página y `--codigo` mide o prueba un cambio. Ningún agente escribe su propio script de capturas: el guardián lo bloquea.
   - **Colab ocupado = gráfica dedicada, sin preguntar ni esperar, en todos los modos** (permiso permanente del dueño, 2026-12-27; voz incluida). La orden se detiene y te da la línea exacta: `npm run permiso:local -- --colab-ocupado -- <orden>`, que comprueba que otro trabajo tenga Colab y que la gráfica esté libre. Si tampoco está libre, repite la orden normal con `--esperar-cola`. `npm run audio` no hace cola: déjala en Colab, que usa el modelo grande; si la voz sale en la PC, dilo al entregar.
   - ¿Colab **falla**, no da GPU o no sirve? Eso no lo cubre el permiso: a la primera, pregúntale al dueño en el chat y, si acepta, `npm run permiso:local -- --confirmado-en-chat --motivo="<por qué no sirve Colab y cuánto cargará la PC>" -- <orden>` (vale solo para esa orden). Si dice que no, no insistas ni busques otra vía.
   - **En local, solo la gráfica dedicada (NVIDIA); la integrada está bloqueada siempre** (`scripts/gpu_dedicada.mjs`: controladores, dispositivos tapados y comprobación del motor). Si la dedicada falla, la orden se detiene: no la rodees ni pases a la integrada.
   - El Chromium de VIDEOCODE lleva un **candado** (`npm run candado` muestra su estado) que no abre sin ese permiso, lo llame quien lo llame. No lo quites, no llames al navegador original y no uses en su lugar el Chrome del dueño.
   - El mismo guardián vigila todos los programas: `.claude/settings.json`, `.gemini/settings.json`, `.agents/hooks.json` y `.opencode/plugins/`. Si frena algo, lee el motivo y sigue esa vía; no lo desconectes ni lo rodees. Tras cambiarlo, `npm run probar:candado`.
   - **La CPU es el cuello de botella, no la T4** (dibuja un fotograma 3D en 30 ms y espera 200-350 ms a la CPU). Por eso se pide la máquina ampliada (8 núcleos) y las revisiones reparten los beats entre páginas con `scripts/paginas_paralelas.mjs`: un script nuevo que recorra fotogramas usa `abrirProyecto()` y `repartir()`, nunca un bucle con una sola página.
   - **Nada espera sin límite:** las fotos y la cola de Colab se cortan solas con un mensaje, y en Claude Code `scripts/vigia.mjs` despierta al coordinador si un agente u orden deja de moverse (`npm run probar:vigia`). Si te despierta, míralo en el momento.
   - Única copia local ya autorizada (2026-12-28): el bot de Telegram (`npm run telegram`) comprime con la gráfica NVIDIA el video que pasa de 50 MB, solo para enviarlo al teléfono; no vale para exportes ni para otras órdenes.
   - Al terminar, `npm run colab:apagar`. No apagues sesiones de Colab con otro nombre: son de otros proyectos.


## Dónde se gasta el esfuerzo

- **El agente piensa:** ángulo, guion, storyboard, composición, efectos por palabra y crítica mirando los fotogramas.
- **`npm run cerrar` ejecuta:** revisiones, render, reintentos de red y mezcla final. Lánzalo en segundo plano, sin consultar su avance.
- **Una sesión limpia por estación** (reparto en `vc-producir-video`): el coordinador no lee logs, scripts ni escenas. **Es obligatorio** y un guardián lo bloquea. Si no se puede repartir, el agente se detiene, explica las razones y pide permiso al dueño; nunca lo rodea.
- **Sin relecturas, sin arrastre de contexto ni esperas inútiles:** cada agente y subagente lee **únicamente** las rutas de `Lee SOLO` en `proyectos/<id>/PIZARRON.md`, su encargo, su skill y los archivos de su estación. En Claude Code un guardián bloquea lo demás: si algo te falta de verdad, pídeselo al coordinador con el motivo. No releas lo que no cambió (lo ya recibido llega como «líneas idénticas»; repite la misma orden solo si no lo tienes a la vista), no pases de ~45 llamadas en un mismo subagente (cierra tanda en `FICHA_ESCENAS.md` y releva) ni esperes controles largos dentro de un subagente. Usa el modelo fuerte (`Opus / Pro`) donde hay criterio creativo/visual (Guion, Estilo, Dirección, Escenas, Juez) y un modelo ágil (`Sonnet / Flash`) en estaciones mecánicas (Audio/TTS, conexión de efectos y Publicación).
- **El estilo lo elige el dueño** mirando muestras de su gancho (`vc-estilo`); sin elección no hay storyboard ni escenas. Estilos y combinaciones: `reglas/CATALOGO_ESTILOS.md`.

## Todo desde el chat (sin ventanas emergentes ni preguntas repetitivas)

- **Cero ventanas ni notificaciones de escritorio:** `zenity` y `xdg-open` están desactivados en todo el repo. Toda pregunta, muestra, revisión o aprobación se hace **únicamente en el chat**.
- **No preguntes lo que el dueño ya dijo o aprobó:** si en el chat ya indicó quién hace/revisa un paso (o todos), el modo, el estilo, o ya dio su aprobación/permiso, **no vuelvas a preguntárselo**; regístralo directamente con el comando correspondiente (`npm run paso:elegir -- --proyecto=<id> --paso=<paso|todos> --quien=<auto|manual> [--revisa=<auto|manual>]`, `npm run modo:elegir -- --proyecto=<id> --modo=pesado`, `npm run estilo:elegir -- --proyecto=<id> --estilo="<nombre>"`, `npm run revisar -- --proyecto=<id> --paso=<paso> --aprobar`, `npm run reparto:permitir -- --proyecto=<id> --estacion=<est> --motivo="..."`).
- **Si todavía no lo dijo, pregunta en el chat:** en un video nuevo en Pesado (`preguntarPasos: true` en `reglas/reparto.json`), antes de `guion`, `imagenes`, `voz` y `publicacion`, si el dueño aún no indicó quién lo hace y quién lo revisa (`Manual` o `Automático`), pregúntale directamente en el chat (sin dar por hecho automático ni abrir ventanas).
- Lo que revisa el dueño se le muestra en el chat (`npm run revisar -- --proyecto=<id> --paso=<guion|voz|publicacion>` o `npm run cerrar` para imagen/video) y se aprueba ahí mismo con `--aprobar` (o `Aprobar · <id> · <qué>: ...` en Claude Code).
- Lo manual lo hace, lo ve y lo aprueba él (`npm run manual`). Ningún agente trabaja en ese paso y sus compuertas no frenan. Las compuertas de más abajo valen solo para lo automático.

## Modos de producción (tres)

El modo lo elige el dueño en el chat. Si pide un video y no lo nombra, pregúntaselo una sola vez con estas tres opciones; no lo cambies después por tu cuenta.

- **Flash** (velocidad): única pregunta, si no lo dijo: **¿3D o 2D?** Recomienda 3D, el más trabajado. 3D → `vc-directo` en un chat nuevo; 2D → `vc-auto`. Después, ninguna pregunta: todo automático hasta el video. Los dos llevan archivo de fuentes, corrección completa del guion (tres ganchos, mapa de retención, auditoría), dirección creativa, bocetos antes de animar (se enseñan al dueño sin esperar respuesta) y un revisor final.
- **Pesado** (calidad): `vc-producir-video`, con todo lo que dice este archivo. Crea piezas y estilos nuevos para la biblioteca; es el que mejora VIDEOCODE.
- **Automático**: elige tú el que mejor convenga a **ese** video, sin favorito, y dile en una frase cuál y por qué antes de empezar. No preguntes nada más para decidir.
  - Pesado si pesa más alguna de estas: pide un estilo que no existe; el tema depende de personajes, lugares u objetos principales que no están (`npm run piezas:inventario -- --buscar=<x>`) y servirán para más videos; la historia necesita actuación o detalle que Flash no logra; un error de contenido haría daño (salud, leyes, dinero).
  - Flash si las piezas principales ya existen, la idea se cuenta con pocas escenas, o importa publicar pronto o varios a la vez. En Automático eliges también 3D o 2D: 3D, salvo que sea todo cifras, listas o esquemas.
- **Mínimo de calidad, igual en los tres.** Un modo ahorra preguntas y vueltas, nunca esto: datos con la página abierta; una sola historia con gancho en 3 s; textos legibles y caras sin tapar; nada flota, se atraviesa ni se congela; voz completa y entendible; los controles propios del modo, sin avisos graves (Flash 3D no hace el video mientras quede uno); y hojas o fotogramas del video final mirados a tamaño completo. Si algo no llega, se corrige; si no se puede, se dice al entregar.
- **De prueba** (no es otro modo: se combina con cualquiera; normalmente Flash). Cuando el dueño diga «de prueba» o quiera experimentar, sin mirar `npm run cola` ni preguntar por el plan: no lleva cupo, predicción, receta ni reparto, no sale en la cola y no se publica.
  - Empezar: 3D `npm run directo -- --proyecto=<id> --paso=nuevo --prueba --idea="..."`; 2D `npm run auto -- --tema="..." --prueba`; Pesado, o uno que ya existía, `npm run prueba -- --proyecto=<id>`. Haz lo que pida aunque contradiga estilos, dinámicas o fórmulas del canal; lo que no cambia es la verdad de los datos, Colab y los permisos.
  - En 3D los avisos graves no frenan una prueba: enséñale el video y dile cuáles tiene. No gastes vueltas en pulirla si no lo pide.
  - Un video del plan que lleva 3 días sin publicarse ni cambiar pasa solo a pruebas (`npm run cola` lo hace y lo dice). Si el dueño quiere apartar otro: `npm run cola -- --a-pruebas=<id> --confirmado-en-chat`. Uno ya publicado nunca pasa a pruebas: sin capturas sale como «datos incompletos».
  - Solo cuando **él** diga que le gusta: `npm run prueba -- --proyecto=<id> --oficial --confirmado-en-chat`. Ahí sí se exige el mínimo de calidad; corrige lo que diga la orden. Después, textos (`distribucion-multired`) y a la cola de publicar. Si no le gusta, se queda donde está; no la borres sin que lo pida.
- **Otra versión de un video** (corregir uno hecho sin perderlo): `npm run version:nueva -- --proyecto=<id> --nota="<qué corregir>"` crea `<id>_v2` con guion, voz y escenas; trabaja solo ahí. No lleva predicción ni toca el original. Nunca copies la carpeta a mano.
- **Marca del dueño:** el motor talla o pinta solo su cara o su nombre en un objeto 3D al fabricar el MP4 (`scripts/marca.mjs`); no la dibujes ni la preguntes. Si él pide marca de agua (única opción en 2D) o ninguna: `npm run marca -- --proyecto=<id> --modo=<objetos|agua|ambas|ninguna>`. Si el registro dice que no halló objeto, díselo al entregar.
- En Pesado, quién hace y quién revisa cada paso se pregunta como dice la sección anterior; en Flash, no.
- Los videos ya empezados terminan en su modo (`npm run pizarron`). `npm run modo:elegir -- --proyecto=<id> --modo=<pesado|rapido|chat> [--estilo="<nombre>"]` solo anota Pesado o esos modos antiguos: Flash queda anotado al empezar.

- **Voz y fondo por defecto, en todos los modos (dueño, 2026-12-29):** voz Stupy Doo (`narrador_principal`) y fondo Stupy Doo (`stupy_doo_audio_1_original`). Salen solos; no los preguntes ni escribas `musica.json`. Otra voz o música, solo si él la pide. Los videos ya empezados conservan la suya.

## Compuertas de calidad (léelas solo si te tocan)

- **Dibujas, revisas o cierras un video en Pesado, o tocas `libreria/` o `motor/`:** lee antes [reglas/COMPUERTAS.md](reglas/COMPUERTAS.md) (ritmo, auditoría visual, piezas reconocibles, estética y regresión visual). Son obligatorias. **Flash 3D no la lee:** sus controles están en `vc-directo`.
- Ningún agente se salta una compuerta: `--forzar` es solo del dueño, el set dorado lo aprueba solo él en el chat y nunca se usa `git commit --no-verify`.
