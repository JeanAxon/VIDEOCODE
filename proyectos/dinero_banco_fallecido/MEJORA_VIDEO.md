# MEJORA_VIDEO — `dinero_banco_fallecido` (v4 · dirección cinética + ingeniería de audio)

> Guía para agentes IA. Objetivo: llevar el short «¿Qué pasa con tu dinero del banco cuando mueres?» de su estado actual (estilo mezclado, 23 de 27 beats casi estáticos, letras planas, sin subtítulos, sin transiciones, mezcla de audio plana) a un video **de nivel viral profesional**: cada beat se ve, se mueve y suena coordinado; **cada letra, cada cambio de cámara, cada transición y cada efecto de sonido tiene un motivo y un instante exacto**. El espectador debe quedar **perplejo y enganchado, pero sobre todo informado**.
>
> Redactado el 2026-12-01 leyendo el código de los 27 beats, `utileria/` (`papel2d.js` completo), `guion.json`, `audio_tiempos.json` (completo), `qa_resultados.json`, `metricas_contacto_v2.json`, `scripts/generar_audio.mjs`, `scripts/generar_sfx_base.mjs`, `motor/hud.js` y el proyecto de referencia `proyectos/culpa_del_presidente_ec/` (HyperFrames + GSAP). La v3 de este documento se conserva en `MEJORA_VIDEO.v3_anterior.md`.
>
> **Qué cambia en la v4 respecto a la v3:**
> 1. Nuevo **sistema tipográfico cinético** (§5): titular letra por letra, palabra bomba con golpe de sello, **subtítulos karaoke** palabra por palabra y 17 efectos de letra con parámetros exactos.
> 2. Nueva **cámara por capas con parallax** y **6 transiciones** con intención entre los 27 beats (§5.7–5.8).
> 3. Nueva **ingeniería de audio** (§6): cadena de voz, buses, ducking real, 18 SFX nuevos, capas, variación, panorama, medición LUFS/true-peak.
> 4. Uso obligatorio de las **skills de HyperFrames y afines** (§4) — están en las carpetas de agy (Antigravity) y opencode, **no** en Claude.
> 5. **Matriz cinética por beat** (§9.2) con efecto de letra, cámara, transición y audio de cada uno de los 27 beats.
> 6. Correcciones a la v3: duraciones reales de cada beat (la v3 tenía varias mal), zona de subtítulos reservada y diagnóstico de audio medido.
>
> **Limitaciones de quien redactó (Claude):** (a) no pudo abrir los PNG de `salida/` (superan 1 MB); todo lo visual sale de código y métricas, por eso la **Fase 0 obliga a mirar fotogramas con visión** antes de editar; (b) **no tiene acceso** a las skills de agy/opencode (están fuera de sus carpetas permitidas): por eso §4 explica cómo localizarlas y qué extraer, y todo lo esencial de este documento es autosuficiente por si alguna skill no se encuentra.

## Cómo leer este documento (por rol)

| Rol | Lee | Escribe en |
|---|---|---|
| **Agente VISUAL** (letras, cámara, transiciones) | §1–§5, §7 (Fases 0–3), §8, §10, §11 | `utileria/texto2d.js`, `camara2d.js`, `transiciones2d.js`, `fx2d.js` |
| **Agente AUDIO** | §1, §2 (H14), §6, §7 (Fases 0 y 4), §9.1, §9.2, §10 | `audio/` y `guion.json` (solo SFX, ver regla 1) |
| **Agente BEATS** (rehace los 27 beats) | todo, en especial §8, §9 | `beats/beat_NN.js`, componentes de `papel2d.js` |

Si trabajan varios agentes en paralelo: **un archivo, un dueño** (regla 11).

---

## 1. Reglas inamovibles (léelas antes de tocar nada)

1. **La voz y el texto son intocables.** No cambies en `guion.json`: `texto`, `pausaPreSeg`, `pausaPostSeg`, `duracionMinSeg`, el bloque `voz` ni `titularSugerido`. No regeneres voz (nunca uses `--forzar`; la caché por hash solo depende de texto + voz, así que tocar SFX no la invalida). La duración real de cada beat vive en `salida/dinero_banco_fallecido/audio_tiempos.json`: **la imagen se adapta al audio, nunca al revés**.
   **Sí se permite (nuevo en v4):** (a) **añadir** entradas a `beats[].sfx` de `guion.json` y cambiar `volumenDb` o añadir los campos extra `pan`, `tonoSt`, `clase`, `gananciaDb` (el generador base los ignora; los lee el mezclador del proyecto, §6.9); (b) **no mover ni borrar** los SFX que ya existen, salvo un choque documentado con una palabra clave de la voz (máx. ±0.12 s, anotado en la bitácora, y la imagen sigue al SFX); (c) crear WAV nuevos en `proyectos/dinero_banco_fallecido/audio/sfx/` (el generador busca ahí antes que en `libreria/`); (d) crear `proyectos/dinero_banco_fallecido/audio/mezcla_pro.mjs`.
2. **Todo código, variables, comentarios y rutas en español** (regla de `AGENTS.md`).
3. **Determinismo total.** Prohibido `Math.random()`, `Date.now()`, `performance.now()`, `requestAnimationFrame`, animaciones o `transition` de CSS, GSAP y cualquier librería externa dentro de los beats. Cada `render(p)` es una **función pura** del progreso `p ∈ [0,1]` del beat (el render salta fotograma a fotograma). El «azar» visual (temblor, confeti, chispas, glitch) se obtiene con la función hash determinista `hash01(semilla)` de `fx2d.js` (§5.1) y nunca depende del fotograma anterior.
4. **Alcance de archivos.** Puedes crear y editar dentro de `proyectos/dinero_banco_fallecido/**` (`beats/`, `utileria/`, `audio/`, `assets/`, bitácora). **Solo lectura:** `motor/`, `libreria/`, `scripts/` y los demás proyectos (incluido `culpa_del_presidente_ec`, que es **referencia**, no se edita). Si necesitas un cambio en algo de solo lectura, anótalo en `BITACORA_MEJORA.md` → «Propuestas» y rodéalo desde el proyecto.
5. **Antes de empezar:** `node scripts/snapshots.mjs crear --proyecto=dinero_banco_fallecido --etiqueta=antes_mejora_v4`.
6. **Lee, en este orden:** `AGENTS.md` → `proyectos/dinero_banco_fallecido/direccion_arte_v2.md` (concepto TURNO y paleta v2.1, **vigente**) → `fuentes.md` (rigor legal) → `utileria/papel2d.js` → este documento. Para editar un beat usa `node scripts/contexto_beat.mjs dinero_banco_fallecido beat_NN`.
7. **Tono:** es un tema de duelo. Nada de calaveras, ataúdes ni humor negro. Don Carlos = retrato enmarcado con moño negro, tratado con calidez. En los beats de duelo (03, 04, 06) los efectos son sobrios: sin temblor exagerado, sin glitch fuera del «ERROR» del cajero, `pop_titulo` 3 dB más bajo.
8. **Rigor:** no inventes cifras ni afirmaciones legales. Lo que no esté en `fuentes.md` no se afirma en pantalla **ni en los subtítulos** (los subtítulos son exactamente el `texto` del guion). Toda cifra ilustrativa lleva sello visible «EJEMPLO».
9. **Logos** solo desde `assets/logos/`, sin recolorear, deformar ni recortar. Si falta uno, chip con el nombre en texto.
10. **Legibilidad y seguridad visual:** ningún efecto de letra puede quedar sin «asentarse» (legible y quieto) más de **0.35 s** tras empezar; texto rotado ≤ 12°; **prohibidos los destellos de pantalla completa** y más de 3 cambios bruscos de luminosidad por segundo (fotosensibilidad); el glitch es local y dura ≤ 8 fotogramas.
11. **Un archivo, un dueño.** Cada módulo nuevo (`texto2d.js`, `camara2d.js`, `transiciones2d.js`, `fx2d.js`, `anclasPalabras.js`, `audio/*`) tiene un solo agente que lo escribe; los demás solo lo importan. Los cambios a `papel2d.js` son aditivos y mínimos.
12. **Rendimiento:** ≤ 300 nodos DOM por escena; `filter: blur` y filtros SVG solo en ventanas cortas (whip-pan, foco), nunca permanentes; nada de `box-shadow` con desenfoque (la sombra del sistema es dura).

---

## 2. Diagnóstico (hallazgos, con evidencia)

### H1 — El video mezcla dos estilos visuales que se alternan (el error de dibujo más grande)

| Tecnología | Beats | Cómo se ve |
|---|---|---|
| **`papel2d`** (DOM/SVG a sangre, concepto TURNO real: fondo pastel, halftone, stickers con sombra dura, rebotes) | **01, 03, 05, 16** | Es la dirección buena. |
| **`estudioV2` / `montarBeatV2`** (planos THREE con textura canvas, fondo liso, una sola pieza + una placa «bomba») | **02, 04, 06–15, 17–27** (23 beats) | Pieza estática sobre fondo liso, sin halftone ni decoración; chocan con los beats papel2d vecinos. |

Secuencia real: `P 3D P 3D P 3D·3D·3D·3D·3D·3D·3D·3D·3D·3D P 3D…`. La migración a `papel2d` quedó a medias (hay snapshots `antes_slice_papel2d`). **Decisión: completar la migración; los 27 beats pasan a `papel2d`.**

### H2 — Los 23 beats 3D casi no tienen animación
`montarBeatV2` solo hace: entrada con escala 0.82→1 en el primer 30 %, deriva de ±2 % de escala y una placa «palabra bomba». No hay acciones sincronizadas ni objetos que cuenten la frase. La dirección v2 exige ≥ 3 eventos visuales por beat y «ningún plano estático > 1.5 s». Métrica (`ocupacion_media`, mitad de cada beat): beat 06 = 0.11, 23 = 0.20, 15 = 0.22, 07 = 0.25, 10 = 0.26, 24 = 0.27 → cuadro casi vacío (la dirección prohíbe > 25 % de vacío sin función).

### H3 — Los beats 3D reconstruyen objetos THREE y texturas canvas en cada fotograma
Cada `actualizar` crea `new THREE.Group()`, `texturaTexto(...)` (un `CanvasTexture` nuevo) y `placaBomba(...)`, y `limpiarEscena` los descarta: lento y frágil (parpadeos si falla un dispose). En `papel2d` los objetos se construyen **una sola vez** (`construir(cont)`) y por fotograma solo se llama `render(p)`.

### H4 — Texto roto por codificación (se ve en pantalla)
Strings con mojibake (UTF-8 leído como Latin-1):
- `beat_09.js`: `'POSESIÃ“N EFECTIVA'` (sello y placa bomba) → `POSESIÓN EFECTIVA`.
- `beat_10.js`: `'SU LÃMITE'` (placa bomba) y el fallback del titular → `SU LÍMITE`, `CADA BANCO, SU LÍMITE`.
- Solo en comentarios: `beat_04.js`, `beat_26.js`, `proyecto.js` (además con BOM).
- **`proyecto.json`** (nuevo): BOM al inicio y mojibake en `titulo` y en los `titulo` de los beats (`Â¿QuÃ©…`, `ClÃ¡…`). Corrige solo los textos; no toques `id`, `archivo` ni la estructura. Sus `duracionSeg: 6.1` están obsoletas (las reales están en `audio_tiempos.json`; `generar_audio.mjs` sincroniza por su cuenta salvo con `--no-sincronizar`).
Regrábalos como UTF-8 limpio (sin BOM) y busca otros restos con `Ã`, `Â`, `â€` en `beats/`, `utileria/` y `proyecto.*`.

### H5 — Los golpes visuales NO caen en los SFX (desincronía)
`guion.json` define cada SFX con `enProgreso` o `enSeg`. Varios beats papel2d los ignoran:
- **beat_05** (6.67 s): `alerta_ping` en 0.10 s y `clank_metal` en 0.34 s, pero el candado golpea en `p = 0.38` (≈ 2.5 s): el clank suena ~2.2 s **antes** del golpe visual.
- **beat_03**: `impacto_suave` en `p = 0.76`; el sello EJEMPLO FICTICIO entra en `p ≈ 0.46–0.56`.
- **beat_16**: `clank_metal` en `p = 0.86`; la puerta de la bóveda cierra en `p ≈ 0.70–0.78`.
- Los 23 beats 3D no tienen ninguna acción que sincronizar.
**Regla nueva (obligatoria):** cada SFX del beat tiene un evento visible en la ventana `[−0.10 s, +0.03 s]` alrededor de su instante (el golpe puede adelantarse hasta 3 fotogramas; **nunca llegar tarde**). El fotograma del golpe es `floor(tSeg × 30)` (helper `fotogramaDe`, §5.1).

### H6 — Primer fotograma y costuras entre beats
- `camaraEscena` hace `opacity 0 → 1` en el primer 3 % de cada beat: cada corte pasa por un parpadeo, y `papel.escena()` cambia el color de fondo en seco. No hay transiciones.
- Beat 01 en `p = 0` está casi vacío (tarjeta fuera de cuadro con `op: 0`); el gancho debe comunicar desde el fotograma 0 (el dispensador de turnos con «TU TURNO»).

### H7 — Zona segura (corregida en v4, ahora con subtítulos)
En beats 01, 03, 05, 16 `tercio_inferior` mide 0.64–0.71 y `borde_derecho` 0.21–0.29. Hay personas en `y ≈ 1000–1065` (la UI de Shorts tapa `y > ~998` y `x > 674`) y la tarjeta entra desde `y = 1180`. Con los subtítulos la zona útil cambia: ver tabla de zonas en §3.

### H8 — Semántica y rigor
- **beat_11:** el odómetro baja de `$12.000` a `$11.700` («−deudas −impuesto») con cifras inventadas, y la placa bomba muestra un número en vez de la palabra bomba **PRIMERO**. Corregir.
- **beat_16:** «NO A TU FAMILIA ✗» es consistente con la voz («Tu familia, ni lo huele») pero `fuentes.md` dice que **no se debe afirmar** si el dinero puede reclamarse después en el Tesoro. No agregues texto sobre reclamos posteriores.
- **beat_10:** Banco Guayaquil figura como «confirmar con el banco» en `fuentes.md`; mantén exactamente lo que dice la voz (posesión efectiva desde $500) y no añadas más.
- **beat_15:** la regla es «hasta 25 % de un salario básico → 5 años; más → 10 años». No pongas el valor en dólares del salario básico.

### H9 — Fuera de alcance (se anota para no confundirte)
`qa_resultados.json` da Fórmula Stupy Doo = **65/100**, estado `fallo`, por causas de **guion/voz**: duración total 193.5 s (objetivo 136–177), 153 WPM (objetivo 175–208), 8.4 palabras/frase, conectores de giro 1.01 %, cierre ritual, beat_24 de 9.3 s. Eso se arregla tocando voz o texto, **prohibido aquí**. Aviso para Jean: **193.5 s supera los 180 s** que, a la fecha de este documento, admite un YouTube Short; verifica el límite vigente antes de publicar (si aplica, hay que recortar el guion en una ronda aparte). Lo que sí puedes hacer desde la imagen: que beat_24 (9.3 s) tenga ≥ 6 eventos visuales y que ningún plano quede quieto.

### H10 (nuevo) — No hay subtítulos
Todo el contenido informativo depende de la voz. En vertical, buena parte de la audiencia mira sin sonido y casi todos leen mientras oyen: **sin subtítulos palabra por palabra se pierde retención y comprensión**. `motor/hud.js` solo dibuja un titular superior.

### H11 (nuevo) — Las letras no tienen vida
El titular es un único `textContent` con un pop de escala para todo el bloque (`fijarTitular`); la «palabra bomba» es una pegatina que solo escala. No existen animaciones por letra, color por palabra, contadores, escritura, tachados, glitch ni extrusión. No hay forma de resaltar la palabra clave en el instante en que la voz la dice (no existen tiempos por palabra: solo duración por beat).

### H12 (nuevo) — La cámara es un solo plano
`camaraEscena` transforma toda la escena como un bloque (zoom + giro + sacudida). No hay parallax por capas, whip-pan, foco, zoom a primerísimo plano ni rack-focus.

### H13 (nuevo) — Cero transiciones
Los beats se pegan con corte seco (más el parpadeo de H6). La dirección de arte pide rotar rasgado de ticket, barrido de color, sello que cubre, pasar de página y cortinilla de bóveda: ninguna existe.

### H14 (nuevo) — Audio: medido y mejorable
De `audio_tiempos.json` y `generar_audio.mjs`:
- **Maestro:** −15 LUFS integrados, **true-peak −0.7 dBFS** (demasiado alto: tras el AAC de la plataforma puede recortar; objetivo ≤ −1.5), **LRA 2.1 LU** (muy plano: el montaje no «respira»).
- **Voz:** solo `highpass 70 Hz` + `loudnorm` dinámico **por beat** (clips de 4–9 s: puede mover la dinámica de cada frase). Sin EQ, sin de-esser, sin compresión propia.
- **Música:** −11 dB con `sidechaincompress ratio 1.4, threshold 0.12`: **casi no baja** cuando habla la voz (compite con ella).
- **SFX:** una sola capa, mono duplicado a estéreo, sin variación (el guion tiene **132 SFX**: 27 `pop_titulo` idénticos a 0.04 s, **30 `click_ui`**, **22 `impacto_suave`**), sin paneo, sin EQ por clase, sin ducking bajo la voz, sin cola/reverb. En los beats 9–24 los SFX caen siempre en 0.16 / 0.34 / 0.50 / 0.68 / 0.86: cadencia mecánica.
- **Limitador final:** `alimiter 0.95` (≈ −0.45 dBFS) sin margen para el códec.
- El video **no tiene sonido de transición, de letra ni de bomba**; los 18 SFX nuevos de §6.5 los cubren.

---

## 3. Arquitectura objetivo

### 3.1 Estilo
- Los 27 beats usan `papel2d: true`, `obtenerPapel(ctx)`, `papel.escena(n, colorActo, construir, progreso)`, exactamente como `beat_01/03/05/16`, más los módulos nuevos de abajo.
- `construir(cont)` crea los objetos **una vez**; `render(p, tLocal)` los posiciona con `.poner({...})`. Nada de crear nodos DOM dentro de `render`.
- `proyecto.js` ya ocupa la capa 3D solo como fondo oculto; solo quítale el BOM/mojibake de comentarios.
- `estudioV2.js`, `propsV2.js`, `ticketTurno.js`, `documentoSticker.js`, `mapaPuntos.js`, etc. **se conservan sin borrar**; los beats dejan de importarlos.
- Fondos por acto (`direccion_arte_v2.md`): 1–7 durazno `C.durazno` · 8–11 lila · 12–16 menta · 17–21 cielo · 22–25 rosa · 26–27 durazno.

### 3.2 Módulos nuevos (en `utileria/`, uno por agente)

| Módulo | Contenido | Dueño |
|---|---|---|
| `fx2d.js` | `hash01`, `ruido1`, `mezclaColor`, easings nuevos, `fotogramaDe`, `sfxEn`, `particulas`, `anillo`, `rayas` | VISUAL-1 |
| `texto2d.js` | `crearTexto` (letras como `<span>`), `efectosTexto` (T1–T17), `crearTitular`, `crearBomba`, `crearSubtitulos`, `precargarFuentes` | VISUAL-2 |
| `camara2d.js` | `crearCapas`, `camaraCapas` (parallax, whip, foco, punch) | VISUAL-3 |
| `transiciones2d.js` | `crearCortinilla`, `transicionBeat` (X1–X6) | VISUAL-3 |
| `anclasPalabras.js` | **generado** (tiempos por palabra de los 27 beats, §5.4) | AUDIO/VISUAL-2 |
| `papel2d.js` | solo cambios aditivos: capas en `escena()`, z-order, componentes nuevos de §7 Fase 5 | BEATS |
| `audio/*` | SFX nuevos, mezclador, informe | AUDIO |

### 3.3 Orden de capas (z) dentro de `#papel-2d`
`fondo + decoraciones` < `escena (capas: fondo, medio, héroe, frente)` < `cortinilla (transición)` < `titular` < `palabra bomba` < `subtítulos`. El titular del HUD del motor (`ctx.hud`, z 9999) se **apaga** (`fijarTitular('', 'negro', 0)`) porque el titular pasa a dibujarse en `papel2d` con animación por letra. El titular, la bomba y los subtítulos quedan **por encima** de la cortinilla (el titular golpea en 0.04 s mientras el color todavía se retira; ver §5.8).

### 3.4 Zonas del lienzo 720×1280 (reemplaza la zona de la v3)

| Zona | Rango | Uso |
|---|---|---|
| Titular | `y 64–236`, `x 48–672` | máx. 2 líneas, 54 px (50–56), ancho útil 624 px |
| Palabra bomba / acción alta | `y 240–340` | la bomba puede ir junto al objeto si está dentro de la zona héroe |
| **Héroe (acción)** | `x 36–674`, **`y 290–856`** | objeto protagonista ≥ 60 % del ancho útil. Antes llegaba a 960; ahora termina en 856 |
| **Subtítulos** | **`y 872–960`** (línea centrada en `y = 916`), `x 50–670` | un único renglón, ver §5.5 |
| Prohibido | `y > 980`, `x > 674` | UI de la plataforma: nada informativo (solo fondo decorativo) |

Las coordenadas de las fichas (§9.3) que bajen de `y = 856` se reinterpretan: **la acción debe quedar dentro de la zona héroe**.

---

## 4. Skills: dónde están y cómo usarlas (obligatorio)

Jean tiene la skill **hyperframes** y otras que sirven para este trabajo. **No están en Claude**: están en las carpetas de **agy (Antigravity)** y de **opencode**. Quien redactó esta guía no pudo leerlas; tú sí, y deben alimentar las recetas de movimiento, texto cinético, subtítulos, transiciones y audio de este documento.

### 4.1 Localízalas (Tarea P0.2)
1. Carpetas candidatas (Windows, usuario `Jean`; prueba todas y también las equivalentes dentro de `C:\Users\Jean\Desktop\VIDEOCODE` y `C:\Users\Jean\Desktop\VIDEO_RITMO`):
   `%USERPROFILE%\.gemini\antigravity\skills`, `%USERPROFILE%\.gemini\antigravity\global_skills`, `%USERPROFILE%\.agent\skills`, `%USERPROFILE%\.agents\skills`, `%USERPROFILE%\.config\opencode\skill` y `\skills`, `%USERPROFILE%\.opencode\skill` y `\skills`, `%APPDATA%\opencode`, y `.agent\skills` / `.opencode\skill(s)` dentro de los proyectos.
2. Búsqueda general (PowerShell), ignorando `node_modules` y `.claude`:
   ```powershell
   Get-ChildItem -Path $env:USERPROFILE,'C:\Users\Jean\Desktop' -Recurse -Depth 7 -Filter SKILL.md -ErrorAction SilentlyContinue |
     Where-Object { $_.FullName -notmatch '\\node_modules\\|\\\.claude\\' } | Select-Object -ExpandProperty FullName
   ```
3. Anota en `BITACORA_MEJORA.md` → «Skills encontradas»: nombre, ruta, una línea de propósito y si la usarás.

### 4.2 Cuáles leer (por palabra en nombre o descripción)
`hyperframes` (y cualquier `hyperframes-*`: CLI, registry, captions, TTS, tests), `gsap` / animación / motion / easing, `caption` / `subtitle` / `karaoke`, `kinetic` / `typography` / `text-animation`, `transition`, `audio` / `sfx` / `sound-design` / `mix` / `loudness` / `ffmpeg` / `music`, `design` / `color` / `palette`, `video` / `storyboard` / `remotion`. Lee cada `SKILL.md` y los archivos que referencia (ejemplos, tablas de easing, bloques de transición, reglas de legibilidad).

### 4.3 Qué extraer y cómo portarlo
Extrae **recetas**: curvas de easing y duraciones típicas, staggers de texto, estilos de subtítulo, transiciones disponibles y sus tiempos, reglas de contraste/zona segura, niveles de mezcla. Luego **pórtalas a funciones puras de `p`** dentro de nuestros módulos (§3.2): HyperFrames/GSAP trabajan con una *timeline* pausada que se busca (`seek`) por tiempo, y nuestro motor hace lo mismo con `render(p)`. Traducción:
- `gsap.to(sel, {x, duration, ease})` en el tiempo `t0` → `tramo(tLocal, t0, t0+duration, ease.x)` y `mezcla(desde, hasta, q)`.
- `stagger` → desfase `t0 + i·dl` por letra/objeto (§5.3).
- Easings de GSAP → equivalentes en `fx2d.js` (`back.out`→`ease.back`, `bounce.out`→`ease.rebote`, `elastic.out`→`ease.elastico`, `expo.out`→`ease.expoOut`, `power3.inOut`→`ease.inOut`).
- **Nunca** importes GSAP ni código HyperFrames dentro de los beats (regla 3 y el aviso de `direccion_arte_v2.md`: no cambiar la tubería de render salvo que un preview demuestre que mejora sin romper `render_video.mjs`).

### 4.4 Referencia dentro del repo (ya portada a HyperFrames/GSAP)
`proyectos/culpa_del_presidente_ec/utileria/` (`componentes.js`, `escenas.js`, `personajes.js`, `estilos_base.css`, `anclas.js`, `fuentes/`) implementa `subtitulos` por palabra con `ANCLAS`, `transicionEntrada/Salida` (5 tipos), `golpe`, `empujeCamara`, `hudCargos`, escenas y personajes SVG. Léelo como **ejemplo de intención y tiempos** (0.25–0.35 s por transición, bloques de 3 palabras, trazo de 6 px, palabra activa en color) y mejóralo con lo de §5; no lo copies tal cual (usa GSAP y DOM con ids, nosotros funciones puras de `p`).

### 4.5 Si una skill contradice este documento
Gana este documento en: reglas 1–12, paleta v2.1, zonas, tono de duelo, rigor. Gana la skill en: parámetros finos de easing/duración y técnicas de audio que mejoren las metas de §6.4. Anota la decisión en la bitácora. **Si no encuentras o no puedes leer alguna skill, continúa con los catálogos de §5 y §6 (son autosuficientes) y déjalo escrito en la bitácora.**

---

## 5. Sistema visual cinético (letras, cámara, transiciones)

### 5.1 `fx2d.js` — utilidades deterministas (cámbialas por estas exactas, para que todos los módulos coincidan)

| Función | Definición |
|---|---|
| `hash01(n)` | `const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s);` → número «aleatorio» estable en `[0,1)` |
| `ruido1(x)` | ruido de valor suave: interpola `hash01(floor(x))` y `hash01(floor(x)+1)` con `smoothstep` |
| `mezclaColor(a, b, q)` | interpola dos colores `#RRGGBB` canal por canal; devuelve `rgb()` |
| `ease.expoOut(t)` | `t >= 1 ? 1 : 1 - 2 ** (-10 * t)` |
| `ease.elastico(t)` | `t<=0?0 : t>=1?1 : 2 ** (-10*t) * Math.sin((t*10 - 0.75) * (2*Math.PI/3)) + 1` |
| `ease.anticipar(t)` | `c1=1.70158; c3=c1+1; return c3*t*t*t - c1*t*t` (se echa atrás antes de salir) |
| `ease.pasos(n)` | `t => Math.floor(lim(t) * n) / n` (para flips y contadores) |
| `ease.sinInOut(t)` | `-(Math.cos(Math.PI*t) - 1) / 2` |
| `fotogramaDe(tSeg, fps = 30)` | `Math.floor(tSeg * fps + 1e-6)` |
| `sfxEn(n)` | del `anclasPalabras.js` generado: `{ nombreSfx: [tSeg, ...] }` del beat `n` (instantes absolutos dentro del beat). **Fuente de verdad de todos los `tramo(...)`** |
| `crearParticulas(padre, n, forma)` + `.poner(tLocal, t0, {origen, vel:[v0,v1], ang:[a0,a1], g, vida, giro, semilla})` | `n ≤ 24` nodos creados una vez; posición `x = ox + vx·t`, `y = oy + vy·t + ½·g·t²` con `vx,vy,giro` salidos de `hash01(semilla + i·17)`; `op` baja en el último 30 % de `vida` (≤ 0.8 s). Formas: `'cuadro'` (papel), `'triangulo'`, `'moneda'` (círculo con contorno de tinta de 5 px y «$»), `'chispa'` |
| `anillo(...)`, `rayas(...)` | anillo de choque y rayas radiales de la palabra bomba (§5.6) |

### 5.2 Fuentes (para que el render sea idéntico en cualquier máquina)
1. Copia desde `proyectos/culpa_del_presidente_ec/utileria/fuentes/` a `proyectos/dinero_banco_fallecido/assets/fuentes/`: `montserrat-900.woff2`, `montserrat-800.woff2`, `jetbrains-mono-800.woff2`.
2. En `texto2d.js` crea `precargarFuentes()` (misma idea que `precargarLogosDOM`): registra con `new FontFace('Montserrat', url('./assets/fuentes/montserrat-900.woff2'), {weight:'900'})`, idem 800 y `JetBrains Mono` 800, hace `await document.fonts.load('900 54px Montserrat')` y se invoca junto a `precargarLogosDOM()` **antes del primer fotograma**.
3. Pila definitiva: `"Montserrat","Futura Md BT","Bahnschrift","Segoe UI",system-ui,sans-serif` (cámbiala en la constante `FUENTE` de `papel2d.js`). Los números de turno, `5 / 10`, `1/5…5/5` y odómetros usan `"JetBrains Mono"` 800.
4. Al cambiar de fuente **revisa de nuevo cada texto** de la tarjeta, tickets, chips y pegatinas: Montserrat es ≈ 12–15 % más ancha que Bahnschrift. Ningún texto puede solapar ni salirse (§10).

### 5.3 Letras: `crearTexto` y catálogo de efectos T1–T17

**`crearTexto(padre, {texto, fs, fuente='titulo'|'mono', peso=900, relleno, trazo, trazoColor, sombra:{dx,dy,color}, ancho, alinear='center', mayus=true, ajustar=true})`**
- Crea una sola vez un contenedor y un `<span style="display:inline-block">` por letra (espacios como `&nbsp;`; conserva tildes y `Ñ`). Mide cada letra una vez y, si `ajustar`, reduce `fs` hasta que el texto quepa en `ancho` (mínimo 60 % del `fs` pedido; si no cabe, divide en 2 líneas por palabras).
- Devuelve `{ el, letras[], ancho, alto, poner({x, y, s, r, op, efecto:{tipo, t, ...opciones}}) }`.
- Cada **efecto** es una función pura `efecto(i, n, t, o) → {dx, dy, r, s, op, color}` (valores por defecto `0,0,0,1,1,null`), donde `i` = índice de letra, `n` = total de letras, `t` = segundos desde el inicio del efecto. `poner` la evalúa por letra y aplica `transform: translate(dx,dy) rotate(r) scale(s)`, `opacity` y color. Estilo base: `letter-spacing: .01em`, `-webkit-text-stroke` + `paint-order: stroke fill`, sombra dura con `text-shadow: dx dy 0 tinta` (nunca desenfocada).
- Si un efecto necesita tiempos por palabra (T5, T10), recibe `o.palabras` desde `anclasPalabras.js`.

**Catálogo** (tiempos en segundos; 1 fotograma = 0.033 s; «q» = `tramo(...)` con la curva indicada):

| ID | Efecto | Parámetros exactos | Uso |
|---|---|---|---|
| **T1** | **Cascada** (entrada del titular) | `dl = min(0.014, 0.18/n)`; letra `i` empieza en `i·dl` y dura **0.17 s**; `q = tramo(t, i·dl, i·dl+0.17, ease.back)`; `dy = mezcla(-54, 0, q)`; `r = mezcla((i%2 ? 1 : -1)·11, 0, q)`; `s = mezcla(0.55, 1, q)`; `op` 0→1 en 0.05 s. La 2.ª línea empieza 0.08 s después. Todo asentado en **≤ 0.35 s**. Variante **sobria** (beats 03, 04, 06): `ease.out`, sin giro, `dy = -30`, `dl` ×1.5 | titular de todos los beats |
| **T2** | **Golpe de sello** (palabra bomba) | ver §5.6 (6 fotogramas de rebote + anillo + rayas + chispas + sacudida) | palabra bomba de cada beat |
| **T3** | **Barrido de color** | color `mezclaColor(tinta, acento, tramo(t, i·0.025, i·0.025+0.12, ease.out))` | resaltar una frase al nombrarla |
| **T4** | **Odómetro** | cada dígito es una tira vertical `0–9` de alto `fs·1.05`; el dígito `k` (desde la derecha) se detiene en `t0 + k·0.06`; recorre `valor + 10·vueltas` con `vueltas = 2` (derecha) a `1` (izquierda), curva `ease.out`; separadores `$` y `.` fijos; JetBrains Mono. El último dígito **aterriza en el instante del SFX** (`anillo_tintineo`) | solo beat 03 ($12.000); en el 11 no hay cifras (H8, ver §9.3) |
| **T5** | **Máquina de escribir** | letra `j` visible si `t ≥ ts[j]`, con `ts` repartido entre `t0` y `t1` de la **frase** según `anclasPalabras` (≈ 12–16 letras/s); cursor bloque `4 px × 0.9·fs`, visible mientras escribe y luego parpadea cada 0.25 s (`floor(t·4) % 2`) | beat 25 («fallecimiento del titular») |
| **T6** | **Ola lenta** | `dy_i = A·sin(2π·(t/1.6 − i/6))`, `A = 7 px` con rampa 0→A en 0.3 s; `r_i = 2.5°·sin(...+π/2)`. Solo en palabras que significan «espera» | beat 21 «PACIENCIA» |
| **T7** | **Temblor** | paso `k = floor(t·15)` (cambia cada 2 fotogramas); `dx = (hash01(i+31·k) − .5)·2·A`, `dy = (hash01(i+97+31·k) − .5)·2·A`, `r = (hash01(i+53+31·k) − .5)·2·2.2°`; `A = 3.2 px` (suave: 1.6); envolvente: sube a 1 en 0.1 s y baja al 35 % al final de la palabra | miedo/error: «¿SE LO QUEDA?», «CLAVE» |
| **T8** | **Congelado** | color `mezclaColor(tinta, '#9ED8FF', tramo(t,0,0.5,ease.out))`; resalte interior `text-shadow: 0 -2px 0 #fff`; carámbanos (triángulos SVG bajo cada letra, alto `10 + 16·hash01(i)` px) que crecen de izquierda a derecha en 0.4 s; tiritar ±1 px a 12 Hz solo los primeros 0.3 s y luego **quieto** | beat 05 (titular + cartel) |
| **T9** | **Tachado** | línea `C.rojo` de 8 px que se dibuja de izquierda a derecha en **0.18 s** (`ease.out`), rotada −2°; las letras bajan 6 px y quedan al 45 % de opacidad | beat 13 (UTILIDADES), 23 (mazo «sin juicio») |
| **T10** | **Cortina con marcador** | `clip-path: inset(0 (1−q)·100% 0 0)` con `q` en 0.35 s (`ease.inOut`) y una barra de tinta de 8 px de ancho que viaja en el borde de la revelación | frases que «se revelan» («UNA CARTA», «hasta $1.500») |
| **T11** | **Subrayado marcador** | trazo SVG ondulado bajo la palabra, 14 px, color de acento al 85 %, `mix-blend-mode: multiply`, dibujado con `stroke-dashoffset` en 0.22 s (`ease.out`), rotado −1.5° | frases clave («prueba que es heredero») |
| **T12** | **Glitch RGB** | 8 fotogramas: tres copias (rojo `#FF3B30`, cian `#00E5FF`, base) desplazadas `±(5→0) px`; 2 bandas horizontales de 18 px con desplazamiento `±14 px` según `hash01(fotograma)`; termina limpio. Local (no pantalla completa) | solo «ERROR» del cajero (beat 04) |
| **T13** | **Flip tipo Solari** | cada celda (fondo tinta, carácter blanco, mono 800) pasa por 6 caracteres de una secuencia fija (`hash01`) antes del final, un cambio cada 2 fotogramas (`scaleY 1→0→1`); celda `k` termina en `t0 + k·0.07` | números de ticket `1/5…5/5`, `5 / 10` |
| **T14** | **Contorno → relleno** | `-webkit-text-stroke: 10px tinta` con relleno transparente; el relleno entra de 0 a 1 en 0.25 s tras el golpe de escala 1.6→1 (`ease.back`) | numerales gigantes 1–5 (acto 4) |
| **T15** | **Extrusión de papel** | `text-shadow` apilado de `d` capas `k px k px 0 tinta` con `d(t)` = 0→14 con `ease.back` en 4 fotogramas y reposo en 8; sombra final dura de 6 px | bomba ≥ 100 px, numerales |
| **T16** | **Succión / dispersión** | `succión`: cada letra viaja por una curva cuadrática a un punto objetivo (boca de la bóveda), escalonada `i·0.02 s`, `s` 1→0.15, giro `± 360°·hash01(i)`, `op` baja en el último 20 %. `dispersión`: radial hacia afuera con giro y caída | beat 14 («AÑOS» se dispersa), beat 16 (dígitos del saldo succionados) |
| **T17** | **Salto escalonado (tic-tac)** | `dy = −12·sin(π·q_i)`, `q_i = tramo(t, i·0.07, i·0.07+0.14)`; se repite cada 1.0 s con `tictac_reloj` | beat 14 «AÑOS» |

### 5.4 Tiempos por palabra: `anclasPalabras.js` (Tarea F1.3)
Los subtítulos y las palabras bomba necesitan saber **cuándo dice la voz cada palabra**. `audio_tiempos.json` solo trae la duración de cada beat. Genera `utileria/anclasPalabras.js` (módulo ES) con `export const ANCLAS = { beat_NN: { duracion, vozIni, vozFin, palabras:[{txt, t0, t1, clave}], sfx:{nombre:[t,…]} } }` (segundos **dentro del beat**) con este procedimiento, escrito como script del proyecto `audio/generar_anclas_palabras.mjs`:
1. **Intenta primero alineación real:** comprueba si el Python de Qwen3 (`C:\Users\Jean\Desktop\VIDEO_RITMO\backend\.venv_qwen3\Scripts\python.exe`) o algún otro entorno tiene `faster_whisper`/`whisper` con `word_timestamps=True` (`python -c "import faster_whisper"`). Si existe, transcribe `cache_audio/beat_NN.wav` (idioma `es`), alinea las palabras detectadas con las del guion por distancia de edición y usa esos tiempos.
2. **Plan B (siempre disponible):** `ffmpeg -i cache_audio/beat_NN.wav -af silencedetect=noise=-38dB:d=0.07 -f null -` → silencios internos. Divide el `texto` en frases por puntuación (`. ? ! :` fuertes; `, ;` débiles) y asigna cada frase a un tramo de habla en orden (si sobran silencios, usa los más largos para la puntuación más fuerte). Dentro de cada tramo reparte el tiempo **proporcional al número de sílabas** de cada palabra (heurística: grupos vocálicos con diptongos; cifras y `$` cuentan como 2 sílabas).
3. Desplaza todo `pausaPreSeg` (0.08 s) y valida: tiempos monótonos, `t1 > t0`, primera palabra entre 0.08 y 0.30 s, última palabra termina en `0.08 + duracionVozSeg ± 0.06 s`. Imprime una tabla de verificación por beat.
4. Marca `clave` (`'dinero'|'estado'|'peligro'|'familia'|'bomba'|null`) con el diccionario de la matriz §9.2 (palabras clave por beat).
5. Rellena `sfx` desde `guion.json` + `audio_tiempos.json` (`enSeg` o `enProgreso × duracionSeg`).
6. **Precisión exigida:** ±80 ms (≈ 2–3 fotogramas). Compruébalo visualmente en 3 beats (captura en el instante de una palabra y confirma que coincide con la voz). Las estimaciones `p ≈ …` de las fichas (§9.3) son **provisionales**: cuando exista `anclasPalabras.js`, mandan los tiempos reales.

### 5.5 Subtítulos karaoke (`crearSubtitulos`) — Tarea F2.3
Texto = el `texto` del guion, **palabra por palabra, sin cambiar nada**.
- **Posición:** una sola línea centrada en `x = 360, y = 916`, ancho máx. 620 px (`x 50–670`), dentro de `y 872–960`.
- **Bloques:** 1–3 palabras, **máx. 16 caracteres por bloque** (con espacios); no separes artículo/preposición de su sustantivo; corta en puntuación. Palabras de > 14 caracteres se encogen para caber (mínimo 40 px).
- **Estilo base:** Montserrat 900, **MAYÚSCULAS con tildes**, **52 px**, relleno `#FFFFFF`, contorno `tinta` 9 px (`paint-order: stroke fill`), sombra dura `0 6px 0 tinta`. Es la inversión del titular (tinta con halo blanco): jerarquía clara arriba/abajo.
- **Palabra activa** (entre `t0` y `t1`): escala 1.12, giro −2°, y una **píldora** detrás (alto 78 px, radio 22, contorno tinta 6 px, sombra dura 5 px) que **se desliza** de una palabra a la siguiente (interpola `x` y ancho en 0.05 s con `ease.out`): un solo elemento «cursor» compartido, no una píldora por palabra. Color de la píldora: `tinta` con texto blanco (palabra normal); **palabra clave** → color semántico (`dinero` verde, `estado` violeta, `peligro` rojo, `familia` naranja, texto tinta en verde/naranja y blanco en violeta/rojo/tinta).
- **Palabra ya dicha:** vuelve a base. **Futura:** visible al 100 % (no se oculta: se lee de antemano).
- **Peligro** (`clave = 'peligro'`): micro-temblor T7 de 1.2 px mientras está activa. Nada de sacudir el resto.
- **Cambio de bloque:** entra con pop 0.06 s (`ease.back`, escala 0.85→1, `y +10→0`); sale en corte seco 0.03 s antes del siguiente. Si hay una pausa > 0.35 s entre palabras, **no muestres nada** (que respire).
- Nunca tapes la acción: el héroe termina en `y = 856` (regla de zonas).

### 5.6 Titular y palabra bomba
**Titular (`crearTitular`):** Montserrat 900, 54 px (autoajuste 50–56), MAYÚSCULAS, relleno `tinta`, contorno blanco 7 px, hasta 2 líneas centradas en `y 64–236`. Efecto de entrada T1 desde `t0 = 0.04 s` (coincide con `pop_titulo`). Una palabra del titular (columna «Titular» de §9.2) toma el color de acento. Después de asentarse queda **quieto** (nada de flotación decorativa, ver F6 de `culpa_del_presidente_ec`). Apaga el titular del HUD.

**Palabra bomba (`crearBomba`)** — una por beat, T2 + opcional T15/T7/T9/T10. Sea `tb` el instante de la palabra en la voz (`anclasPalabras`) y `tv = tb − 0.05 s` (la imagen entra 1–2 fotogramas **antes** de oírse):
1. **Anticipación** `[tv − 0.27, tv]` (8 fotogramas): 4 rayas convergen hacia el punto de impacto (longitud 140→40 px, `op` 0→0.8) y suena el riser (los primeros 0.27 s de `bomba_riser_hit`, §6.5).
2. **Golpe** desde `tv` (fotogramas relativos `f0…f7`): escala por llaves `f0=1.45 → f2=1.00 (ease.in) → f3=0.92 → f5=1.06 → f7=1.00` (`ease.out` entre llaves); giro `final ∓ 7°` → `final` (final = −3°) en 6 fotogramas; `op` 0→1 en 1 fotograma; sombra dura **18 px** en `f0–f2` y **8 px** a partir de `f4`.
3. **Anillo de choque:** círculo con contorno de tinta de 6 px, radio 40→210 px en 9 fotogramas, `op` 0.9→0 (`ease.out`); **8 rayas radiales** de 36 px que salen de r = 60 a r = 220 px en 7 fotogramas; **6 chispas** (cuadritos/triángulos de tinta o del color de acento, `crearParticulas`) a 90–180 px, vida 0.35 s.
4. **Sacudida de cámara** `[tv, 0.10 s, 10 px]` y el golpe de `bomba_riser_hit` en `tv` (§6.10).
5. **Reposo:** solo rotación ±0.6° lenta; se mantiene hasta `p = 0.96` y se corta con la transición.
- Colores: verde = dinero, violeta = Estado/desconocido, rojo coral = peligro/bloqueo, naranja = familia. Máx. 2 acentos por plano más la tarjeta.
- Si titular y bomba repiten la misma palabra (beat 05), la bomba va como **cartel físico sobre el objeto**, no como pegatina flotante.

### 5.7 Cámara por capas con parallax (`camara2d.js`) — Tarea F3.1
**Capas:** `crearCapas(cont)` devuelve `{fondo, medio, heroe, frente}` (divs de 720×1280, `transform-origin` configurable). Factores de parallax del paneo: `fondo 0.35 · medio 0.70 · heroe 1.00 · frente 1.50`; factores del zoom: `0.40 · 0.70 · 1.00 · 1.35`. Cada beat reparte sus objetos: decorados grandes en `fondo`, bloques de color y mapas en `medio`, protagonista en `heroe`, papelitos/monedas/manos en `frente`.

**`camaraCapas(esc, p, durSeg, {zoom, rot, pan, orig, punch, sacudidas, whip, foco})`** aplica a cada capa `translate(−pan·par + sacudida) rotate(rot) scale(1 + (z−1)·zf)` con `transform-origin = orig` (px). **Elimina el fade de opacidad de apertura** (H6): en `p = 0` la escena está visible. `camaraEscena` queda solo por compatibilidad.

**Movimientos (catálogo K):**

| ID | Movimiento | Parámetros |
|---|---|---|
| **K1** | Empuje lento | zoom 1.00→1.05 durante todo el beat, `ease.lineal`, origen en el punto de interés (por defecto `360,560`) |
| **K2** | Punch de impacto | en el instante del SFX: zoom `+0.07` en 3 fotogramas (`ease.out`) y vuelta a la base en 0.32 s (`ease.out`) |
| **K3** | Whip-pan | 6 fotogramas (0.20 s), `dx = ±240 px` (`ease.inOut`) con parallax de capas; **desenfoque direccional** con filtro SVG `<filter id="blurH"><feGaussianBlur stdDeviation="0 0"/></filter>` cuyo `stdDeviation` va `0→16→0` (pico en el 3.er fotograma) aplicado solo en `medio` y `heroe` durante esos 6 fotogramas |
| **K4** | Rack-focus | `fondo` y `medio` con `filter: blur(0→5px)` en 5 fotogramas, se mantiene, se libera en 0.30 s; el héroe siempre nítido |
| **K5** | Dutch angle | giro `a→b` durante el beat, magnitud 0.8–1.5°, **signo alterno** (beats impares `−→+`, pares `+→−`) |
| **K6** | Sacudida | amplitud por tipo: `impacto_suave` 10 px/0.12 s, `clank_metal` 14 px/0.14 s, sello 12 px/0.12 s, bomba 10 px/0.10 s, `puerta_boveda` 18 px/0.20 s; ruido `sin(k·46)`, `cos(k·38)` con caída lineal; además giro ±0.6° |
| **K7** | Primerísimo plano | zoom 1→1.35 en 0.5 s (`ease.inOut`) sobre el punto de la cifra/sello (cambia `orig`); mantener; vuelta 0.25 s solo si sigue otra acción |
| **K8** | Pull-back de apertura | arranca en zoom 1.12 y baja a 1.00 en los primeros 0.4 s (`ease.out`); luego sigue K1. En el gancho el fotograma 0 ya está encuadrado |
| **K9** | Inclinación / roll | giro 0→+3° y `pan.y` −20 px hacia un objeto (puerta de la bóveda) |

Reglas: **tres escalas por beat** (general 0–25 %, medio con acción 25–80 %, primerísimo plano en la cifra/sello 80–100 %); ninguna cámara aleja al héroe de la zona (y 290–856); **un solo movimiento principal a la vez** (K1 de fondo + un K2/K3/K4/K7 puntual); no repitas el mismo movimiento principal en 2 beats seguidos.

### 5.8 Transiciones (`transiciones2d.js`) — Tarea F3.2
Una transición vive **entre dos beats** y la ejecutan los dos: `transicionBeat(papel, p, durSeg, {entra:{tipo,color,foco,dir}, sale:{tipo,color,foco,dir}})`.
- **Fase «sale»** (últimos **4 fotogramas** del beat N, `q = tramo(tLocal, dur − 4/30, dur, ease.in)`): la cubierta entra y deja la pantalla cubierta justo en el corte.
- **Fase «entra»** (primeros **7 fotogramas** del beat N+1, `q = tramo(tLocal, 0, 7/30, ease.out)`): la cubierta se va con su «firma» (X5 usa 10 fotogramas). Así no hay corte visible: la imagen cambia **bajo** la cubierta.
- **Cubierta debajo del titular:** orden de capas `escena < cortinilla < titular < bomba < subtítulos` (el titular golpea en 0.04 s mientras el color aún se retira; los subtítulos del beat saliente ya están vacíos porque hay `pausaPostSeg` 0.32 s).
- El fotograma 0 del video **nunca** está cubierto (miniatura): la entrada del beat 01 arranca con iris de radio 460 px, no 0.
- Cada transición lleva su sonido con el pico 0.08 s antes del corte (`enSeg = duracionSeg − 0.08 − pico`, ver §6.10; cae en la pausa de 0.32 s entre frases) y una sacudida corta de cámara de la cubierta (solo X3 y X5).

| ID | Transición | «Sale» (cubre) | «Entra» (firma al descubrir) | Sonido |
|---|---|---|---|---|
| **X1** | Barrido de bloque de color | panel 1100×1700 girado ∓8°, con puntos halftone al 14 % y borde de tinta de 8 px, entra desde el lado `dir` (`→ ← ↑ ↓`) | el panel sigue su camino hacia el lado opuesto; una tira blanca fina lo sigue 3 fotogramas atrás (doble barrido) | `barrido_papel` |
| **X2** | Rasgado de ticket | hoja del color indicado cae desde arriba (`y −1400→0`) con perforación punteada vertical en `x = 360` | se rasga por la perforación: mitad izquierda `x −760, giro −7°`, derecha `x +760, +7°` (`ease.in`), dientes de 28 px en los bordes y 6 papelitos que caen | `rasgado_ticket` |
| **X3** | Sello que cubre (cambio de acto) | rectángulo redondeado 1000×1600, contorno de tinta 10 px y borde interior punteado, girado −4°, escala 2.6→1.0; **aterriza justo en el último fotograma** (`sello_goma` + `impacto_suave`, sacudida 16 px) | queda 2 fotogramas completo y luego escala 1→1.45 con `op` 1→0 en 6 fotogramas | `sello_goma` |
| **X4** | Pasar página | hoja del color indicado entra desde la derecha con `rotateY 25°→0` | la hoja gira con pivote en el borde izquierdo `rotateY 0→−100°` (`ease.inOut`, `perspective 1600px`), con degradado de sombra sobre la hoja y una franja de sombra de 80 px sobre la escena que acompaña el pliegue | `pagina_voltea` |
| **X5** | Cortinilla de bóveda | dos mitades violeta (360 px + 20 de solape, contorno de tinta 8 px, remaches) se cierran desde los lados | la rueda central (Ø 220) gira 0→120° en 4 fotogramas y luego las mitades se abren en 6 (`ease.inOut`) | `puerta_boveda` |
| **X6** | Iris | máscara `clip-path: circle(R at fx fy)` sobre `escena + titular`, `R` 1000→0 (fondo de tinta detrás) | `R` 0→1000 en 7 fotogramas (`ease.out`) | `whoosh_entrada` con `tonoSt −3` |

**Reglas:** no repitas el mismo tipo en dos fronteras seguidas (la secuencia de §9.2 ya lo cumple); los cambios de acto usan X3, X5 o X4/X6 «pesados»; el color de la cubierta es el que indica la matriz (por defecto, el acento del beat entrante o `blanco` para tickets/páginas); `foco` por defecto `(360, 560)`.

### 5.9 Partículas, grano y luz
- **Grano de papel** al 5 % sobre el fondo (SVG `feTurbulence` estático, una sola vez en la raíz) y halftone existente; el fondo de acto se desplaza con parallax (`decorA/B` ya se mueven; añade 6–8 puntos/papelitos a la capa `frente`, ≤ 24 partículas en total).
- **Partículas:** chispas en cada bomba (6), polvo en cada sello (4), monedas en beats 03/09/15 (3–4), confeti en beat 27 (24, colores de la paleta), papelitos en X2.
- **Sombra dura viva:** al golpear, la sombra del objeto sube de 8 a 16–18 px y baja (el objeto «se levanta» y cae); nunca sombras difusas.
- **Brillo medio** del cuadro 0.55–0.78 (se mide en la Fase 7).

### 5.10 Principios de animación (obligatorios en todo movimiento)
| Principio | Regla numérica (30 fps) |
|---|---|
| **Anticipación** | antes de todo impacto o salida, 3–4 fotogramas de contra-movimiento (`ease.anticipar`, −6 % de escala o −10 px) |
| **Sobreimpulso** | 8–12 % por encima del valor final, asentado en 6–8 fotogramas (`ease.back` / `ease.elastico`) |
| **Squash & stretch** | al aterrizar un sticker, `sx 1.12 / sy 0.88` durante 2 fotogramas y vuelta a 1 |
| **Solapamiento** | cada acción empieza 2–3 fotogramas antes de que termine la anterior; elementos secundarios con **retraso de 2–3 fotogramas** (follow-through) |
| **Arcos** | todo lo que vuela describe un arco (`volarBillete` con `arco`), nunca una recta |
| **Foco único** | en cada instante hay un solo elemento «protagonista» en movimiento; lo demás se aquieta o deriva muy poco |
| **Pausa tras el golpe** | después de cada golpe, 0.25–0.40 s de reposo con deriva de cámara antes de la siguiente acción |
| **Ritmo** | tres escalas por beat; no repitas la misma estructura de composición ni el mismo encuadre en 3 beats seguidos |

Conversión útil: 1 fotograma = 33.3 ms; 3 f = 0.10 s; 6 f = 0.20 s; 8 f = 0.27 s; 0.35 s ≈ 10.5 f.


---

## 6. Ingeniería de audio (Agente AUDIO)

Principio: **la voz manda, el montaje respira, cada golpe visual tiene su golpe sonoro y nada suena igual dos veces seguidas.** La voz no se regenera (regla 1); lo que cambia es todo lo que la rodea (música, SFX, capas, panorama, ducking, masterización). Todo el trabajo vive en `proyectos/dinero_banco_fallecido/audio/`.

### 6.1 Objetivos medibles (se verifican en la Fase 4 y en la Fase 7)

| Medida | Hoy (H14) | Objetivo v4 | Cómo se mide |
|---|---|---|---|
| LUFS integrados del maestro | −15 | **−14 ±1** | `ffmpeg -i mezcla.wav -af ebur128=peak=true -f null -` |
| True-peak del maestro | −0.7 dBTP | **≤ −1.5 dBTP** | mismo comando (`True peak`) |
| LRA | 2.1 LU | **4–7 LU** (el montaje debe «respirar») | mismo comando |
| Voz, loudness short-term en habla | variable por beat | **−16 ±1.5 LUFS-S** en todos los beats (dispersión entre beats ≤ 1.5 LU) | `ebur128` sobre cada `cache_audio/beat_NN.wav` tras la cadena de voz |
| Margen voz sobre (música + SFX) mientras habla | ≈ 5–8 dB | **≥ 14 dB** en el RMS de ventanas de 100 ms con voz activa | informe de §6.11 |
| Pico de cualquier SFX aislado | −2 dBFS | **≤ −3 dBFS** antes del bus; el limitador final solo toca picos puntuales (≤ 2 dB de reducción) | informe |
| Compatibilidad mono | no medida | la suma L+R no pierde > 3 dB de RMS respecto al estéreo; sub < 150 Hz siempre mono | informe (correlación de fase ≥ 0.2) |
| Recorte (clipping) | no medido | **0 muestras** en 0 dBFS | informe |

### 6.2 Arquitectura de buses

```
voz (27 WAV) → [cadena de voz §6.3] ─────────────────────────────┐
música (loop) → [EQ de acto + ducking §6.4] ─────────────────────┤
SFX por clase:                                                    ├→ BUS MAESTRO → limitador −1.5 dBTP → mezcla.wav
  impacto / metal / sello / bomba → bus IMPACTO (cola §6.8) ──────┤
  ui / letra / micro            → bus UI (ducking −4 dB bajo voz) ┤
  whoosh / transición           → bus MOVIMIENTO (ancho estéreo) ─┘
```
Todas las mezclas se hacen en **Float32 a 48 000 Hz estéreo**; la conversión a 16 bit ocurre una sola vez al final (con dither TPDF determinista).

### 6.3 Cadena de voz (sin regenerar la voz)

Se aplica sobre el WAV de caché de cada beat (`salida/dinero_banco_fallecido/cache_audio/beat_NN.wav`), **sin escribir encima**: el resultado va a memoria o a `audio/tmp/`. Orden exacto (filtros de ffmpeg o su equivalente en Node):

1. `highpass=f=80:poles=2`
2. EQ sustractivo: `equalizer=f=250:t=q:w=1.0:g=-2.0` (quita «barro» de caja) y `equalizer=f=500:t=q:w=1.2:g=-1.0`
3. EQ de presencia: `equalizer=f=3200:t=q:w=1.4:g=+2.0` y `equalizer=f=9000:t=h:w=2000:g=+1.0` (aire, sin sibilancia)
4. De-esser: `deesser=i=0.35:m=0.5:f=0.5:s=o`; ajustar para que «s», «z», «ch» no suban más de 3 dB sobre su entorno (verifica en el beat 20, que tiene «posesión efectiva», y el 22, «México … beneficiarios»)
5. Compresor suave: `acompressor=threshold=-21dB:ratio=2.6:attack=8:release=110:knee=4:makeup=3` (1–3 dB de reducción en picos; no aplastar)
6. **Normalización lineal en dos pasadas, no dinámica:** pasada 1 `loudnorm=I=-16:TP=-2:LRA=9:print_format=json`; pasada 2 con `measured_I/TP/LRA/thresh` y `linear=true`. Así cada beat llega al mismo nivel **sin** que el normalizador altere la dinámica interna de la frase (el defecto del `loudnorm` dinámico por beat de hoy).
7. Fundidos de 4 ms en los extremos del clip para evitar clics en el empalme.

Reglas: sin reverb ni eco en la voz; sin cambios de velocidad ni tono; si un beat queda a > 1.5 LU de la mediana, se corrige con ganancia fija (nunca con compresión extra).

### 6.4 Música: ducking real y arco del montaje

Pista: `libreria/audio/musica/fondo_adictivo_v1.wav` (loop, −11 dB de base en `guion.json`; **no cambies ese bloque**, la mezcladora aplica las curvas por encima).

**Curva de ganancia calculada, no sidechain ciego.** Con `ANCLAS[beat].vozIni/vozFin` se construye una envolvente en dB por muestra:
- **Con voz activa:** −9 dB respecto al nivel de base (ataque 120 ms antes de `vozIni`, `ease.out`; recuperación 400 ms tras `vozFin`, `ease.in`).
- **En las pausas entre frases** (> 0.35 s, entre beats): vuelve a 0 dB y sube hasta +2 dB en la pausa de 0.32 s del cambio de beat (la música «respira» y empuja la transición).
- **Pausas dentro de un beat** (puntuación fuerte): recupera hasta −4 dB.
- **Bomba:** −3 dB extra desde `tb − 0.27 s` hasta `tb`, y vuelve al instante del golpe (efecto «succión»), para que `bomba_hit` perfore.

**EQ por acto** (filtros fijos por tramo, con transición de 0.5 s entre actos): acto 1 (beats 1–7) pasa-bajo suave a 6 kHz −2 dB (tono más cálido y sobrio, es duelo); acto 2 neutro; acto 3 (12–16, miedo) −2 dB en 200–400 Hz y +1 dB de agudos; acto 4 (pasos) neutro y +1 dB de nivel; acto 5 (otros países) +1.5 dB de 2–5 kHz; acto 6 (26–27) pasa-bajo a 4.5 kHz y −3 dB de nivel hasta el fade final.
**Beats de duelo (03, 04, 06):** música −3 dB adicionales y pasa-bajo a 3.5 kHz.
**Costura del loop:** si la pista es más corta que 193.5 s, repetirla con **crossfade de 1.0 s** (potencia igual, alineado a compás si el archivo trae BPM en su `.json`; si no, a ojo en el mejor punto de silencio relativo) y nunca cortar en seco.
**Fades:** conserva los del guion (`fadeInSeg 0.4`, `fadeOutSeg 1.2`) y añade un `lowpass` que baja de 20 kHz a 2.5 kHz durante el fade final para que el cierre «se apague».

### 6.5 SFX nuevos: catálogo de 18 (síntesis propia, determinista)

Se generan con `audio/generar_sfx_v4.mjs` (copia el estilo de `scripts/generar_sfx_base.mjs`: ruido LCG con semilla, parciales con decaimiento, normalización a `PICO_OBJETIVO 0.79`, fundido de entrada 1.5 ms y de salida 9 ms) y se guardan como WAV **48 000 Hz / 16 bit / estéreo** en `proyectos/dinero_banco_fallecido/audio/sfx/`. **Novedad:** para los sonidos de ruido (whoosh, barridos, papel, confeti) usa **semillas distintas por canal** (L y R decorrelacionados) para que sean realmente estéreo; los sonidos tonales o de impacto son mono con ligera diferencia de fase (≤ 0.4 ms) para dar ancho sin perder centro.
La columna **pico** es el instante (desde el inicio del WAV) en que cae el «golpe»; el mezclador la usa para colocar el archivo (`inicio = instanteDeseado − pico`).

| # | Nombre | Dur. | Pico | Receta | Clase | Se usa en |
|---|---|---|---|---|---|---|
| 1 | `bomba_riser_hit` | 0.40 s | 0.27 s | 0–0.27: ruido filtrado con banda ascendente 400→5000 Hz y tono 220→880 Hz que crece; 0.27: golpe (seno 70+120·e^(−t/0.04) Hz + chasquido + «aire» 3 kHz de 25 ms); cola 0.13 s | `bomba` | las 27 palabras bomba (T2) |
| 2 | `barrido_papel` | 0.38 s | 0.19 s | ruido rosa filtrado paso-banda 1.2→4 kHz con envolvente en campana, textura «papel» (modulación 90 Hz) | `trans` | X1 |
| 3 | `rasgado_ticket` | 0.42 s | 0.10 s | ruido con picos periódicos cada 18 ms (perforación), banda 2–6 kHz, cae 40 % de nivel | `trans` | X2 |
| 4 | `sello_goma` | 0.30 s | 0.02 s | golpe sordo (seno 95→60 Hz, decaimiento 55 ms) + «squish» de ruido 600–1400 Hz de 40 ms + 2 parciales de madera 310/540 Hz | `sello` | X3 y capa de `sello_llenado` |
| 5 | `pagina_voltea` | 0.40 s | 0.16 s | ruido paso-banda 1.5→5 kHz con barrido ascendente-descendente y «crujido» final | `trans` | X4 |
| 6 | `puerta_boveda` | 0.90 s | 0.12 s | impacto grave (seno 55→38 Hz, 0.35 s) + metal (parciales 140/230/390 Hz, decaimiento 0.4 s) + trabado de cerrojo (3 clics) hacia 0.55 s | `metal` | X5 y beat 16 |
| 7 | `tictac_reloj` | 1.00 s | 0.00 s | 3 tics espaciados 0.33 s: tono 2.4 kHz + 1.1 kHz de 14 ms, alternando tono alto/bajo y pan ±0.25 | `ui` | beat 14, 15 |
| 8 | `tecla_maquina` | 1.20 s | 0.00 s | ráfaga de 20 teclas a 17/s: clic seco + «cuerpo» 180 Hz, variación de nivel ±2 dB por tecla (`hash01`), campanita final de 0.08 s opcional | `letra` | T5 (beat 25) |
| 9 | `odometro_rodar` | 0.70 s | 0.70 s | matraca rápida (clics a 40→9/s que se frenan) + zumbido 300 Hz decreciente, termina en un tope seco | `ui` | T4 (beats 03, 11) |
| 10 | `glitch_error` | 0.28 s | 0.00 s | ráfaga de ruido digital cuantizado (4 bits) con 2 saltos de tono 1.8/0.9 kHz y bitcrush; 8 fotogramas = 0.27 s | `bomba` | T12 «ERROR» |
| 11 | `hielo_crujir` | 0.55 s | 0.05 s | 5 chasquidos agudos 3–7 kHz con decaimiento 10 ms, más «cristal» 4.2 kHz y 5.6 kHz que se apaga | `metal` | beat 05 (T8) |
| 12 | `tachon_marcador` | 0.22 s | 0.00 s | chirrido de rotulador: ruido 2–5 kHz con modulación de 38 Hz y barrido de tono ascendente, cola de 30 ms | `letra` | T9 / T11 |
| 13 | `solari_flip` | 0.60 s | 0.00 s | 6 cambios de palas (clic + «tac» 900 Hz) a 12/s, final con tope más grave | `ui` | T13 |
| 14 | `succion_boveda` | 1.10 s | 1.10 s | ruido filtrado con barrido descendente 3.5 kHz→200 Hz y tono 600→90 Hz con crecimiento exponencial; cierra con un «plop» de vacío | `movimiento` | T16 (beat 16) |
| 15 | `confeti_pop` | 0.70 s | 0.03 s | pop (seno 200→520 Hz) + lluvia de 24 partículas (clics 3–9 kHz, decaimiento 20 ms) repartidas en el tiempo con `hash01` | `bomba` | beat 27 |
| 16 | `moneda_cae` | 0.60 s | 0.00 s | 3 rebotes de moneda (parciales 2.9/4.1/5.7 kHz, decaimiento 90 ms, separaciones 0.19/0.29/0.40 s decrecientes) | `ui` | beats 03, 09, 15 |
| 17 | `whoosh_corto` | 0.18 s | 0.09 s | variante breve del whoosh (corte 600→4 kHz), para whip-pan K3 | `movimiento` | K3 |
| 18 | `latido_grave` | 0.50 s | 0.00 s | 1 latido sub (50 Hz, 0.18 s) + tono de 110 Hz muy suave; **solo el beat 16** (anticipa la bóveda) | `impacto` | beat 16 |

Los 8 WAV originales (`pop_titulo`, `whoosh_entrada`, `clank_metal`, `apriete_tuerca`, `impacto_suave`, `alerta_ping`, `disco_drop`, `click_ui`) y los de `libreria/audio/sfx/` que ya usa el guion (`anillo_tintineo`, `sello_llenado`, `rebote_agua`, `llave_abrir`, `cierre_feliz`) **no se tocan**.

### 6.6 Capas automáticas, variación y cadencia

**Capas automáticas** (las pone la mezcladora, **no figuran en `guion.json`** y por tanto no suben el conteo de SFX/min):

| Cuando suena | Capa añadida | Nivel relativo | Desfase |
|---|---|---|---|
| `pop_titulo` | cascada de 5 microtics (T1: 1.9 kHz, 14 ms) a `i·dl` del titular | −14 dB | 0 |
| `impacto_suave` | sub-seno 48 Hz de 120 ms + cola de reverb corta (§6.8) | −9 dB sub, −18 dB cola | 0 / +8 ms |
| `clank_metal` | resonancia de campana 780 Hz (decaimiento 0.25 s) | −10 dB | +4 ms |
| `sello_llenado` | `sello_goma` | −4 dB | 0 |
| `anillo_tintineo` | 1 chispa 6.2 kHz de 40 ms | −12 dB | +10 ms |
| `click_ui` | nada (se quiere seco) | — | — |

**Variación (anti-repetición, determinista).** Para cada evento con índice global `k` de una misma clase aplica: `tonoSt = [0, +1.5, −1.5, +3, −3][k % 5]` salvo que el campo `tonoSt` del guion lo fije; `ganancia = ±1 dB` con `(hash01(k·13)−.5)·2`; `desfaseMs = ±6` con `hash01(k·29)`. Resultado: los 30 `click_ui`, 22 `impacto_suave` y 27 `pop_titulo` dejan de ser idénticos. El cambio de tono se hace con remuestreo (`asetrate` + `atempo` o interpolación lineal en Node), acotado a ±3 semitonos.
**Cadencia mecánica (H14):** en los beats 9–24 los SFX existentes caen en 0.16 / 0.34 / 0.50 / 0.68 / 0.86 del beat; **no se mueven** (regla 1b). Se rompe la monotonía **con lo que sí se puede**: (a) paneo y tono variables (§6.7); (b) los eventos añadidos de §9.1, que caen en tiempos de la voz (no en rejilla); (c) la curva de música de §6.4; (d) `gananciaDb` por evento: el sonido que cuenta la acción principal del beat sube +2 dB y los «relleno» (`click_ui` sin acción visual evidente) bajan −3 dB.

### 6.7 Paneo y estéreo

| Clase | Regla de pan (−1 izquierda … +1 derecha) |
|---|---|
| `titulo` (`pop_titulo`) | centro (0) |
| `bomba`, `impacto`, `metal`, `sello` | centro; el sub y el cuerpo < 150 Hz siempre mono; transitorio agudo con ancho ±0.15 |
| `ui` (`click_ui`, `solari`, `odometro`, `moneda`, `tictac`) | `pan = clamp((x_obj − 360)/360 · 0.6, −0.6, 0.6)` donde `x_obj` es la coordenada x del objeto que se pulsa en pantalla (de la ficha del beat) |
| `movimiento` (`whoosh_entrada`, `whoosh_corto`, `succion`) | **barrido**: el pan viaja con la dirección del movimiento visual (`→` de −0.7 a +0.7, `←` al revés), curva `ease.sinInOut` durante todo el WAV |
| `trans` (X1–X6) | estéreo completo (ruido decorrelado) y `ancho 1.0`; X1/X4 con barrido de pan según `dir` |
| `letra` (`tecla`, `tachon`) | pan según la x del texto (mismo cálculo que `ui`) |

### 6.8 Ducking de SFX bajo la voz y cola de reverb

- **Ducking de SFX:** las clases `ui`, `letra` y `movimiento` bajan **−4 dB** mientras `[vozIni, vozFin]` esté activo y la palabra no sea ancla del evento; las clases `bomba`, `impacto`, `metal`, `sello` y `trans` **no** se atenúan (deben golpear). Si una `bomba` cae encima de una palabra de la voz, la voz se **protege** bajando −2 dB la música y el bus UI en esa ventana de 0.25 s (no se toca la voz).
- **Cola de reverb corta** solo para el bus IMPACTO: reverb de Schroeder determinista (4 combs 29.7/37.1/41.1/43.7 ms con feedback 0.78 y 2 allpass 5.0/1.7 ms con g 0.7), pre-delay 12 ms, `return = −18 dB`, filtro pasa-alto 250 Hz y pasa-bajo 6 kHz en la cola. Sin reverb en voz, música ni UI.

### 6.9 `guion.json` y `audio/mezcla_pro.mjs`

**Ampliación de la regla 1(a):** además de `pan`, `tonoSt`, `clase` y `gananciaDb`, cada SFX **añadido** por este plan lleva `"origen": "v4"` (los 132 originales no lo llevan). Así un script puede quitar y volver a generar los añadidos sin tocar los originales (idempotencia).

Campos extra por evento: `clase` (`titulo|bomba|impacto|metal|sello|ui|letra|movimiento|trans`), `pan` (−1…1), `tonoSt` (−3…+3), `gananciaDb` (−6…+4, se suma a `volumenDb`), `origen`.

Scripts (dueño: Agente AUDIO):
1. `audio/generar_sfx_v4.mjs` → los 18 WAV de §6.5 (`--forzar` para regenerar solo esos).
2. `audio/generar_anclas_palabras.mjs` (§5.4) → `utileria/anclasPalabras.js`.
3. `audio/anadir_sfx_v4.mjs` → lee `utileria/anclasPalabras.js`, la matriz de §9.1 y `guion.json`; **borra** del guion los eventos con `origen:"v4"` y los **re-genera** (`enSeg` en segundos del beat, redondeado a milésimas); respeta el presupuesto de §6.10. No toca los originales salvo `clase/pan/tonoSt/gananciaDb`.
4. `audio/mezcla_pro.mjs` → arma la mezcla completa: lee `salida/dinero_banco_fallecido/audio_tiempos.json` (inicio de cada beat), `cache_audio/beat_NN.wav`, `guion.json`, la música y los SFX; busca cada SFX **primero en `audio/sfx/` y luego en `libreria/audio/sfx/`**; aplica §6.3–§6.8; escribe `salida/dinero_banco_fallecido/mezcla_pro.wav`, `audio/informe_mezcla.json` y `audio/informe_mezcla.md`.
5. **Integración:** antes de la primera ejecución respalda `mezcla.wav` como `mezcla_base.wav` (misma carpeta). `mezcla_pro.mjs --publicar` copia `mezcla_pro.wav` sobre `mezcla.wav` (que es lo que consume el render). **Comprueba primero, leyendo `scripts/render_video.mjs` y `scripts/generar_audio.mjs` (solo lectura), cómo se enlaza la mezcla al video** y adáptate (si leen otra ruta, publica en esa y anótalo en la bitácora). Aviso: `generar_audio.mjs` **vuelve a escribir `mezcla.wav`**; tras cualquier ejecución suya hay que correr de nuevo `mezcla_pro.mjs --publicar`.
6. Todo es determinista: dos corridas seguidas dan el mismo SHA-256 de `mezcla_pro.wav` (se comprueba en la Fase 7). Sin `Math.random()`; ruido por LCG con semilla fija; `hash01` de §5.1.

### 6.10 Reglas de colocación de los SFX añadidos y presupuesto

Sea `tb` el instante de la palabra bomba en la voz (`ANCLAS[beat].palabras`) y `pico` la columna de §6.5.
- **Bomba:** `bomba_riser_hit` con `enSeg = tb − 0.05 − 0.27` (el golpe, que cae a +0.27 s del inicio del WAV, coincide con la entrada visual de la bomba en `tv = tb − 0.05 s`; el riser ocupa los 8 fotogramas de anticipación de §5.6). En beats de duelo (03, 04, 06), `gananciaDb −3`. Si un `impacto_suave` o `clank_metal` existente cae a ±0.10 s de `tv`, baja ese evento `gananciaDb −4` (no se mueve) para no sumar picos; la imagen se alinea con el SFX existente (regla H5) y la bomba se ajusta ≤ 0.10 s.
- **Transición N→N+1:** el sonido va en el beat saliente N con `enSeg = duracionSeg − 0.08 − pico` (su pico cae 0.08 s antes del corte, dentro de la pausa final de 0.32 s; esta es la interpretación definitiva del «−0.08» de §5.8). Excepción X3: `sello_goma` con pico exacto en el último fotograma del beat (`duracionSeg − 1/30`), más una capa `impacto_suave` −3 dB. Sonido por tipo: X1 `barrido_papel`, X2 `rasgado_ticket`, X3 `sello_goma`, X4 `pagina_voltea`, X5 `puerta_boveda`, X6 `whoosh_entrada` con `tonoSt −3`.
- **Letra y objetos** (`odometro_rodar`, `glitch_error`, `hielo_crujir`, `tachon_marcador`, `solari_flip`, `tictac_reloj`, `tecla_maquina`, `succion_boveda`, `moneda_cae`, `confeti_pop`, `latido_grave`): ver la columna «Audio añadido» de §9.1; su pico se alinea con el fotograma del evento visual (`[−0.10 s, +0.03 s]`).
- **Presupuesto (para no romper el QA de ritmo):** el guion tiene hoy 132 eventos (40.9 por minuto a 193.5 s). `qa_resultados.json` exige 36.8–66.4 SFX/min → **techo = 212 eventos en total**. La matriz de §9.1 añade **≈ 73** (27 bombas + 26 transiciones + 20 de letra/objeto): total ≈ 205. **Nunca superes 80 añadidos.** Tras añadirlos corre `node scripts/auditoria_qa.mjs --proyecto=dinero_banco_fallecido` (o el comando de QA que indique `MAPA_PROYECTO.md`) y confirma que SFX/min sigue en rango y el crescendo 60–90 % / aterrizaje 90–100 % no empeora; si la auditoría marca algo nuevo por causa de los SFX, retira primero los de menor valor (los `tachon_marcador` y `tictac_reloj`).

### 6.11 Informe y verificación de audio

`audio/informe_mezcla.md` debe incluir, por beat: LUFS-S de la voz tras la cadena, margen voz/(música+SFX), picos, número de eventos y clases, lista de eventos con su `enSeg` final, y para el total: LUFS integrados, true-peak, LRA, correlación de fase, SHA-256 de la mezcla. **Escucha (o analiza por espectrograma) al menos cinco puntos críticos**: beat 01 (gancho), 04 (ERROR), 05 (clank + hielo), 16 (bóveda), 27 (cierre) y anota si algo molesta (sibilancia, bombeo de la música, SFX tapando una palabra). Los umbrales de §6.1 son de aceptación (§10).

---

## 7. Fases de ejecución (orden obligatorio y dependencias)

```
Fase 0 ──► Fase 1 ──┬─► Fase 2 (texto) ───────┐
(preparar)(cimientos)├─► Fase 3 (cámara/trans) ┼─► Fase 5 (componentes) ─► Fase 6 (27 beats) ─► Fase 7 (QA)
                     └─► Fase 4 (audio) ───────┘
```
Las Fases 2, 3 y 4 son **paralelas** (un dueño cada una); todas dependen de la Fase 1 (`fx2d.js`, `anclasPalabras.js`, fuentes). Los beats (Fase 6) **no** empiezan hasta que existan los módulos de las Fases 1–3 y los componentes de la Fase 5 que necesite cada acto.
Después de cada tarea: anota en `BITACORA_MEJORA.md` (formato de §11.1), ejecuta `node scripts/actualizar_mapa.mjs` si agregaste módulos y marca el estado con `node scripts/plan_mejoras_estado.mjs` solo si existe `PLAN_MEJORAS.md` (no existe hoy; no lo crees).

### Fase 0 — Preparación (obligatoria, todos los roles)
- **P0.1** Snapshot: `node scripts/snapshots.mjs crear --proyecto=dinero_banco_fallecido --etiqueta=antes_mejora_v4`.
- **P0.2** Localiza y lee las skills (§4.1–4.3). Crea `BITACORA_MEJORA.md` con las secciones «Skills encontradas», «Decisiones», «Propuestas» (cambios que necesitarías en carpetas de solo lectura), «Incidencias».
- **P0.3** Lee en orden: `AGENTS.md` → `MAPA_PROYECTO.md` → `direccion_arte_v2.md` → `fuentes.md` → `utileria/papel2d.js` → este documento. Entiende el contrato de un beat (`§8.1`).
- **P0.4** **Mira fotogramas con visión** (nadie del equipo anterior pudo): `node scripts/render_preview.mjs --proyecto=dinero_banco_fallecido` (o el comando de preview del `MAPA_PROYECTO.md`), y abre los PNG de `beat_01`, `beat_03`, `beat_05`, `beat_16` (papel2d) y de `beat_06`, `beat_15`, `beat_23` (3D). Anota en la bitácora tres cosas por imagen: qué ocupa el cuadro, qué texto choca o se corta, qué color predomina. Si un PNG pesa > 1 MB y tu visor lo rechaza, redúcelo con `ffmpeg`/`sharp` a 360 px de ancho **en `audio/tmp` o `salida/`, no dentro de `beats/`**.
- **P0.5** Línea base de métricas: guarda `salida/dinero_banco_fallecido/metricas_contacto_v2.json` y `qa_resultados.json` tal cual están en la bitácora (una línea por beat: `ocupacion_media`, brillo, contraste) para poder comparar en la Fase 7.
- **P0.6** Comprueba que `assets/logos/` contiene `pichincha`, `guayaquil`, `bbva`, `banorte`, `banamex`; lista cuáles faltan (plan: chip con texto).

### Fase 1 — Cimientos (dueños: VISUAL-1 `fx2d.js`, VISUAL-2 fuentes, AUDIO/VISUAL-2 anclas, BEATS corrección y `papel2d.js`)
- **F1.1** `utileria/fx2d.js` exacto a §5.1 (`hash01`, `ruido1`, `mezclaColor`, easings nuevos, `fotogramaDe`, `sfxEn`, partículas, `anillo`, `rayas`). Prueba con un mini script Node que imprima `hash01(1..8)` y compruebe que dos corridas dan lo mismo y que todos los valores caen en `[0,1)`.
- **F1.2** Fuentes: copia de `culpa_del_presidente_ec` y `precargarFuentes()` (§5.2). Comprueba con un preview que «ÁÉÍÓÚÑ¿¡» se renderizan en Montserrat (no en el sistema).
- **F1.3** `anclasPalabras.js` (§5.4) con tabla de verificación impresa y captura visual de 3 beats.
- **F1.4** Corrección de codificación (H4): `beat_09.js`, `beat_10.js`, comentarios de `beat_04.js`/`beat_26.js`/`proyecto.js`, BOM y mojibake de `proyecto.json` (solo textos). Verifica: `Select-String -Path beats\*.js,utileria\*.js,proyecto.* -Pattern 'Ã|Â|â€'` devuelve **0** líneas, y el JSON sigue parseando (`node -e "JSON.parse(require('fs').readFileSync('proyecto.json','utf8'))"`).
- **F1.5** `utileria/papel2d.js` (aditivo): (a) cambia la constante `FUENTE` a la pila de §5.2; (b) `papel.escena(n, color, construir, progreso)` entrega ahora `esc.capas = {fondo, medio, heroe, frente}` además de lo actual (compatibilidad: `esc.api`, `esc.cont` siguen funcionando); (c) z-order de §3.3 con contenedores `cortinilla`, `titular`, `bomba`, `subtitulos` creados una sola vez por `obtenerPapel`; (d) un único `<filter id="blurH">` y el grano de papel al 5 % en la raíz; (e) apagar el HUD del motor: `fijarTitular(ctx, '', 'negro', 0)` en `obtenerPapel`, y retirar de la ruta de beats la llamada vieja a `fijarTitular` con texto (cada beat llamará a `crearTitular`).

### Fase 2 — Texto cinético (dueño: VISUAL-2, archivo `utileria/texto2d.js`)
- **F2.1** `crearTexto` + los 17 efectos T1–T17 (§5.3) con sus parámetros exactos. Cada efecto es una función pura `(i, n, t, o) → {dx, dy, r, s, op, color}`.
- **F2.2** `crearTitular` (T1 y variante sobria) y `crearBomba` (§5.6: anticipación, golpe de 8 llaves, anillo, 8 rayas, 6 chispas, reposo). La bomba usa `ANCLAS` y `sfxEn` para fijar `tv`.
- **F2.3** `crearSubtitulos` karaoke (§5.5) con cursor-píldora compartido, bloques ≤ 16 caracteres y palabra clave por color.
- **F2.4** **Galería de prueba** (`beats/_galeria_texto.js` o un HTML de prueba **fuera** de `beats/` que no entre al `proyecto.json`): muestra T1–T17 con tiempos y comprueba (a) cada efecto se asienta ≤ 0.35 s, (b) ningún texto sale de `x 48–672`, (c) el contorno/sombra son duros, (d) rotación ≤ 12°. Captura 3 fotogramas por efecto (en `t = 0`, `t = asentado/2` y `t = asentado`) y míralos.

### Fase 3 — Cámara y transiciones (dueño: VISUAL-3)
- **F3.1** `utileria/camara2d.js`: `crearCapas`, `camaraCapas`, catálogo K1–K9 (§5.7). Sin `opacity` de apertura. Prueba: en `p = 0` la escena está visible; K3 y K4 no dejan filtros activos fuera de su ventana.
- **F3.2** `utileria/transiciones2d.js`: `crearCortinilla`, `transicionBeat` y X1–X6 (§5.8). Prueba con dos beats de juguete: en el último fotograma de N y el primero de N+1 la pantalla está **cubierta** (no hay corte visible); el beat 01 arranca con iris 460 px.
- **F3.3** Integración: `camaraCapas` y `transicionBeat` reciben `tLocal`/`durSeg` desde `actualizar(ctx, tLocal, progreso)` (la duración real del beat es `audio_tiempos.json` → `duracionSeg`; si el motor no la entrega en `ctx`, léela de `ANCLAS[beat].duracion`).

### Fase 4 — Audio (dueño: AUDIO, solo en `audio/` y `guion.json` según regla 1)
- **A4.1** `generar_sfx_v4.mjs` y los 18 WAV (§6.5). Verifica pico ≤ −3 dBFS, 48 kHz, 16 bit, estéreo y que ningún archivo empieza o termina con clic (fundidos).
- **A4.2** `anadir_sfx_v4.mjs` (depende de F1.3) → `guion.json` con eventos `origen:"v4"`; presupuesto de §6.10.
- **A4.3** `mezcla_pro.mjs` (§6.3–§6.9) y primera mezcla.
- **A4.4** Informe y verificación (§6.11). Itera hasta cumplir §6.1.

### Fase 5 — Componentes nuevos de `papel2d` (dueño: BEATS; aditivo, en `papel2d.js` o en `utileria/papelExtra.js` si el archivo crece demasiado)
Construye **solo** los que los beats de su acto necesiten, cada uno con `construir` único y `poner({...})`: `crearDispensadorTurnos` (beat 01), `crearBancoFachada` con manos y sombra de bóveda (02), `crearCajero` con pantalla y teclado (04), `crearCandado` y `crearEscarcha` (05), `crearTarjetaPartida` en porciones (06), `crearFichaFamiliar` (hijo, cónyuge, hermano) con `?` (07), `crearCarpetaDocs` y `crearBarraLimite` (08–10), `crearNotarioSello` (09, 20), `crearAgencia` y `crearOdometro` (T4, 03/11), `crearCalendarioHojas` y `crearRelojArena` (12, 14, 15, 21), `crearMazoLey` y `crearProhibido` (13, 23), `crearBovedaEstado` (reusa `bovedaEstado.js` como referencia), `crearLupa` (18, 23, 25), `crearManosFirmando` (19), `crearPinMapa` con `mapaPuntos` de referencia (22, 24, 25), `crearBarraBusqueda` (25), `crearListaBancos` y `crearMano` (26), `crearTicketRoto` (27). Regla: ≤ 60 nodos DOM por componente; contorno de tinta 5 px; sombra dura 8 px; las siluetas de personas sin rostro. Cada componente trae su «reposo» y su «golpe» (parámetro `golpe(t)`) para que los beats lo sincronicen con SFX.

### Fase 6 — Rehacer los 27 beats (dueño: BEATS; un snapshot por acto)
Orden de trabajo (un acto completo antes del siguiente para detectar problemas de estilo temprano; **empieza por el acto 3**, que es el más difícil y define el «giro»):
`acto 3 (12–16)` → `acto 1 (01–07)` → `acto 4 (17–21)` → `acto 2 (08–11)` → `acto 5 (22–25)` → `acto 6 (26–27)`.
Por cada beat: (1) `node scripts/contexto_beat.mjs dinero_banco_fallecido beat_NN`; (2) lee su ficha de §9.3 y la fila de §9.1/§9.2; (3) escribe el beat con la plantilla de §8.1; (4) preview + mira 5 fotogramas (`p = 0, 0.15, 0.4, 0.7, 0.95`); (5) corrige; (6) anota en bitácora. Al terminar un acto: `snapshots.mjs crear --etiqueta=acto_N_v4`, `render_video.mjs --incremental` y revisión con visión de la secuencia completa del acto, **incluidas las transiciones de entrada y salida**.

### Fase 7 — QA global
- **Q7.1** Auditoría automática: `node scripts/render_preview.mjs`, `node scripts/auditoria_qa.mjs --proyecto=dinero_banco_fallecido`, y si el proyecto la admite `node scripts/auditoria_diseno_2d.mjs --proyecto=dinero_banco_fallecido` (apunta a ≥ 90/100 donde aplique; el proyecto es 3D/papel, así que si no la soporta, documenta que no aplica).
- **Q7.2** Métricas de §10 (ocupación, brillo, contraste, zona segura, texto, sincronía).
- **Q7.3** Audio: informe de §6.11 y cumplimiento de §6.1.
- **Q7.4** Determinismo: renderiza dos veces los fotogramas 0, 300, 900, 2800, 3500, 5800 y compara hashes; tienen que ser idénticos.
- **Q7.5** Render final `node scripts/render_video.mjs --proyecto=dinero_banco_fallecido` y revisión del MP4 completo con visión (muestreo cada 1 s) y escucha de los 5 puntos críticos de audio.
- **Q7.6** Informe final (§11.2) y aviso a Jean de la duración (H9).

---

## 8. Contrato técnico de un beat y reglas de construcción

### 8.1 Plantilla de beat (todos los 27 deben seguirla)

```js
// Beat NN — «titular». Acto X (color). Idea: una frase de intención visual.
import { C, ease, tramo, mezcla, obtenerPapel /* + componentes */ } from '../utileria/papel2d.js';
import { hash01, mezclaColor, fotogramaDe, sfxEn, crearParticulas } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_NN;           // tiempos reales de voz y SFX (segundos dentro del beat)
const SFX = sfxEn(NN);              // { impacto_suave: [..], clank_metal: [..] }

function construir(esc) {           // SE EJECUTA UNA SOLA VEZ
  const { fondo, medio, heroe, frente } = esc.capas;
  // 1) crea objetos en su capa; 2) crea titular, bomba y subtítulos; 3) devuelve las referencias
  return { /* objetos */ titular, bomba, subtitulos };
}

function render(o, tSeg, p) {       // FUNCIÓN PURA de tSeg (y de p = tSeg/duracion). Nada de estado.
  // acciones: const q = tramo(tSeg, t0, t1, ease.xxx); objeto.poner({...});
}

export const beatNN = {
  id: 'beat_NN',
  duracion: /* duracionSeg de audio_tiempos.json */,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(NN, C.<colorDelActo>, construir, progreso);
    render(esc.api, tLocal, progreso);
    camaraCapas(esc, progreso, A.duracion, { /* K1..K9 de §9.2 */ });
    transicionBeat(papel, progreso, A.duracion, { entra: {/* X de la frontera anterior */}, sale: {/* X siguiente */} });
  },
};
```
Notas: (1) `duracion` se corrige con el valor real (las `duracion: 6.1` de hoy están obsoletas; el motor usa `audio_tiempos.json`); (2) **trabaja en segundos** (`tSeg`), no en fracciones `p`, para poder anclar a `ANCLAS`/`sfxEn`; las fichas de §9.3 dan `p` aproximados solo como guía de ritmo; (3) cada `tramo(...)` de un golpe usa un `t` que sale de `SFX.nombre[k]` o `A.palabras`; (4) no crees nodos en `render`; (5) no importes `estudioV2`, `propsV2` ni utilería 3D.

### 8.2 Reglas de composición (de la dirección de arte v2, ya con las zonas de §3.4)
- Un **héroe** por beat (≥ 60 % del ancho útil dentro de `y 290–856`). Todo lo demás es contexto en `fondo/medio/frente`.
- **Ocupación** ≥ 0.40 en `ocupacion_media` (hoy hay beats de 0.11–0.27) y sin vacío > 25 % sin función.
- **Tres escalas** por beat (K7 para el primerísimo plano) y **ningún plano estático > 1.5 s** (siempre deriva K1 mínima y algún evento).
- **Texto en pantalla** solo el del titular, la bomba, los rótulos de objetos (≤ 3 palabras cada uno), cifras del guion y los subtítulos. Todo lo que se escriba debe estar respaldado por la voz o por `fuentes.md`.
- **Estilo sticker:** contorno de tinta 5 px, sombra dura 8 px (sube a 16–18 px en el golpe), esquinas redondeadas 14–22 px, ángulos 2–10°, sin degradados suaves (solo halftone y sombras de plano).
- **Colores con sentido** (verde dinero · violeta Estado · rojo peligro · naranja familia); máx. 2 acentos + tarjeta.
- **Logos** solo desde `assets/logos/`, siempre sobre chip blanco; la tarjeta de cuenta es lo único amarillo/azul.
- **Don Carlos:** retrato enmarcado con moño negro, sin caricatura. En los beats 03, 04, 06 y 12 todo es sobrio (§1, regla 7).

---

## 9. Datos por beat

### 9.1 Audio por beat (existentes + añadidos)

Tiempos en **segundos dentro del beat**, calculados de `audio_tiempos.json` (valen mientras la voz no cambie; el script `anadir_sfx_v4.mjs` los recalcula siempre desde el JSON). Leyenda de los existentes: `w` = `whoosh_entrada`, `c` = `click_ui`, `i` = `impacto_suave`, `k` = `clank_metal`, `a` = `anillo_tintineo`, `s` = `sello_llenado`, `t` = `apriete_tuerca`, `r` = `rebote_agua`; `pop_titulo` está en 0.04 s en los 27. **Ancla** = palabra de la voz sobre la que cae la bomba. **Trans.** = transición que sale de ese beat (§5.8, sonido por §6.10). Entre paréntesis, `tb` aproximado (confírmalo con `ANCLAS`).

| Beat | Dur. | SFX existentes (no se mueven) | Ancla de la bomba (`tb`) | Trans. | Audio añadido (además de `bomba_riser_hit` y la transición) |
|---|---|---|---|---|---|
| 01 | 4.70 | w1.41 · i3.38 | «cobra» (≈1.4) | X1 → | — |
| 02 | 7.20 | c2.45 · w4.75 | «alguien más» (≈3.7) | X6 | — |
| 03 | 7.53 | a3.01 · i5.73 | «doce mil» (≈3.0) | X4 | `odometro_rodar` con `enSeg 2.31` (pico final en 3.01 = `a`); `moneda_cae` @ 3.20 |
| 04 | 6.57 | c2.30 · k4.86 | «clave» (≈4.8) | X1 ← | `glitch_error` @ «Error» (≈5.7) |
| 05 | 6.67 | ping0.10 · k0.34 | «bloquea» (≈0.9) | X2 | `hielo_crujir` @ 1.00 |
| 06 | 7.47 | w2.24 · s4.11 · i6.12 | «herencia» (≈6.1) | X6 | — |
| 07 | 7.20 | c2.02 · w3.96 · t5.76 | «heredero» (≈6.3) | X3 | `tachon_marcador` @ «pruebe» (≈5.2) |
| 08 | 8.97 | w2.24 · c4.93 · i7.53 | «carta» (≈4.9) | X2 | — |
| 09 | 7.87 | w1.42 · c2.83 · s4.09 · i5.51 · a6.77 | «posesión efectiva» (≈4.0) | X1 ↑ | — |
| 10 | 7.87 | c1.42 · w2.68 · i3.93 · a5.35 · c6.77 | «límite» (≈3.0) | X4 | — |
| 11 | 6.00 | w0.96 · k1.92 · c2.88 · a3.96 · i5.04 | «primero» (≈4.9) | X5 | — (sin odómetro, ver ficha) |
| 12 | 6.00 | w0.96 · c2.04 · t3.00 · i4.08 · c5.16 | «queda» (≈4.2) | X6 | — |
| 13 | 7.63 | i1.22 · k2.60 · c3.82 · w5.19 · t6.57 | «prohíbe» (≈1.2) | X1 ↓ | `tachon_marcador` @ «utilidades» (≈3.70) |
| 14 | 4.27 | w0.68 · c1.37 · r2.05 · i2.82 · c3.58 | «años» (≈1.6) | X2 | `tictac_reloj` @ 0.90 |
| 15 | 5.87 | c0.94 · a2.00 · w2.93 · i3.99 · c5.05 | «Diez» (≈4.2) | X1 ← | `solari_flip` @ 0.12 |
| 16 | 7.53 | w1.21 · a2.56 · c3.77 · i5.12 · k6.48 | «Estado» (≈5.0) | X3 | `latido_grave` @ 4.30; `succion_boveda` `enSeg 4.00` (pico en 5.10); `puerta_boveda` `enSeg 6.36` (pico en 6.48, y `k6.48` baja −3 dB) |
| 17 | 6.83 | w1.09 · c2.32 · s3.42 · i4.65 · c5.88 | «Primero» (≈2.4) | X2 | `solari_flip` @ 0.14 |
| 18 | 6.67 | w1.07 · c2.27 · t3.33 · i4.53 · c5.73 | «Segundo» (≈0.4) | X1 → | `solari_flip` @ 0.14 |
| 19 | 7.87 | c1.26 · w2.68 · t3.93 · s5.35 · i6.77 | «Tercero» (≈0.4) | X4 | `solari_flip` @ 0.14 |
| 20 | 8.57 | w1.37 · c2.91 · s4.28 · i5.83 · a7.37 | «Cuarto» (≈0.4) | X6 | `solari_flip` @ 0.14 |
| 21 | 8.10 | c1.30 · w2.75 · r4.05 · i5.51 · c6.97 | «paciencia» (≈1.2) | X4 | `solari_flip` @ 0.14 |
| 22 | 7.70 | w1.23 · c2.62 · a3.85 · i5.24 · c6.62 | «beneficiarios» (≈3.4) | X1 ↑ | — |
| 23 | 6.50 | w1.04 · c2.21 · s3.25 · i4.42 · a5.59 | «sin juicio» (≈3.0) | X2 | `tachon_marcador` @ 3.00 |
| 24 | 9.30 | w1.49 · c3.16 · llave4.65 · i6.32 · c8.00 | «POD» (≈3.2) | X6 | — |
| 25 | 7.53 | w3.01 · i5.88 | «banco» (≈5.6) | X3 | `tecla_maquina` @ 5.95 (estirada con `atempo` 0.8–1.25 para cubrir «fallecimiento del titular») |
| 26 | 7.37 | c2.95 · i5.75 | «lista» (≈3.3) | X6 | — |
| 27 | 7.77 | w2.33 · cierre_feliz4.27 | «comparte» (≈5.9) | — (final) | `confeti_pop` `enSeg 4.24` (pico en 4.27) |

Notas: (1) **Total añadido ≈ 73** (27 bombas + 26 transiciones + 20 de letra/objeto) → ≈ 205 eventos (63.6/min). (2) Si `tb − 0.32 < 0` (la palabra cae casi al inicio), el riser se **recorta por el principio** (no se desplaza el golpe) y la anticipación visual dura lo que quepa (mín. 0.10 s). (3) En los 5 whip-pan K3 (beats 07, 10, 15, 18, 22) el `whoosh_entrada` existente va acompañado de la capa automática `whoosh_corto` −6 dB (no figura en el guion). (4) La tabla se regenera con `anadir_sfx_v4.mjs`; no la copies a mano al guion.

### 9.2 Matriz cinética de los 27 beats

Titular = efecto de entrada y palabra de acento (color). **Bomba** = palabra + efectos. **Cámara** = movimiento principal (K, §5.7), más los reactivos obligatorios K2/K6 en los SFX de impacto. **Entra/Sale** = transición de la frontera (§5.8); `Entra` de N = `Sale` de N−1. Sin repetir el movimiento principal en dos beats seguidos ni la transición en dos fronteras seguidas (verificado).

| Beat | Acto / fondo | Titular (efecto · acento) | Bomba (palabra · efectos) | Cámara principal (+ reactivos) | Entra | Sale |
|---|---|---|---|---|---|---|
| 01 | 1 · durazno | T1 · **FAMILIA** naranja | COBRAR · T2+T15 verde | K8→K1 (+K2 @ i3.38) | iris 460 px (inicial) | X1 → color violeta |
| 02 | 1 · durazno | T1 · **NO** rojo | ALGUIEN MÁS · T2 violeta | K4 rack-focus (fondo, en la bomba) | X1 → | X6 foco (360,520) |
| 03 | 1 · durazno | T1 sobria · **EJEMPLO** violeta | $12.000 · T4+T2+T15 verde | K7 en el sello (≥ 6.0 s) (+K2 @ i5.73) | X6 | X4 blanco |
| 04 | 1 · durazno | T1 sobria · **FALLECE** rojo | CLAVE · T2 sobria + T7 suave rojo · «ERROR» con T12 en la pantalla | K5 dutch (+K6 14 px @ k4.86) | X4 | X1 ← rojo coral |
| 05 | 1 · durazno | **T8** · **BLOQUEADA** rojo | BLOQUEADA como cartel físico sobre el candado · T8 rojo | K6 (+K2) | X1 ← | X2 blanco |
| 06 | 1 · durazno | T1 sobria · **HERENCIA** naranja | DE TODOS · T2 sobria naranja | K1 (+K2 suave @ i6.12) | X2 | X6 foco (360,560) |
| 07 | 1 · durazno | T1 · **HIJO** naranja | HEREDERO · T2+T11 verde | K3 whip (@ w3.96) + K5 | X6 | X3 lila (cambio de acto) |
| 08 | 2 · lila | T1 · **CARTA** verde | UNA CARTA · T2+T10 verde | K7 en «NADA MÁS» (≥ 7.2 s) | X3 | X2 blanco |
| 09 | 2 · lila | T1 · **POSESIÓN** violeta | POSESIÓN EFECTIVA · T2+T15 violeta | K9 roll (+K2 @ i5.51) | X2 | X1 ↑ verde |
| 10 | 2 · lila | T1 · **LÍMITE** rojo | SU LÍMITE · T2 rojo | K3 whip (@ w2.68) | X1 ↑ | X4 blanco |
| 11 | 2 · lila | T1 · **DEUDAS** rojo | PRIMERO · T2 rojo | K2 (+K6 14 px @ k1.92) | X4 | **X5** violeta (cambio de acto) |
| 12 | 3 · menta | T1 + T7 suave en **NADIE** violeta | ¿SE LO QUEDA? · T2+T7 violeta | K4 rack-focus | X5 | X6 foco en el banco |
| 13 | 3 · menta | T1 · **NO** rojo | NO PUEDE · T2+T15 rojo | K6 14 px @ k2.60 (+K2 @ i1.22) | X6 | X1 ↓ menta |
| 14 | 3 · menta | T1 · **AÑOS** violeta | AÑOS · T2 → T17 (tic-tac) → T16 dispersión @ i2.82 | K5 dutch | X1 ↓ | X2 blanco |
| 15 | 3 · menta | T1 · **DIEZ** violeta | 5 / 10 · T13+T2 violeta | K3 whip (@ w2.93) | X2 | X1 ← violeta |
| 16 | 3 · menta | T1 · **ESTADO** violeta | ESTADO · T2+T15 violeta; dígitos con T16 succión | K9 roll hacia la bóveda + K6 18 px @ 6.48 | X1 ← | **X3** cielo (cambio de acto) |
| 17 | 4 · cielo | T1 · «PASO 1» verde | 1 · T14+T15 verde | K8→K1 | X3 | X2 blanco |
| 18 | 4 · cielo | T1 · «PASO 2» verde | 2 · T14+T15 verde | K3 whip (@ w1.07) | X2 | X1 → |
| 19 | 4 · cielo | T1 · «PASO 3» verde | 3 · T14+T15 naranja | K7 en las firmas (≥ 5.3 s) | X1 → | X4 blanco |
| 20 | 4 · cielo | T1 · **NOTARIO** violeta | 4 · T14+T15 violeta | K2 en el sello (@ s4.28 y i5.83) | X4 | X6 foco en el sello |
| 21 | 4 · cielo | T1 · «PASO 5» verde | PACIENCIA · T2+T6 violeta | K1 lento | X6 | **X4** rosa (cambio de acto) |
| 22 | 5 · rosa | T1 · **MÉXICO** verde | BENEFICIARIOS · T2+T11 verde | K3 whip (@ w1.23) | X4 | X1 ↑ |
| 23 | 5 · rosa | T1 · **SIN JUICIO** verde | SIN JUICIO · T2 + tachado T9 en «JUICIO» | K4 rack-focus | X1 ↑ | X2 blanco |
| 24 | 5 · rosa | T1 · **POD** verde | POD · T2+T15 verde | K7 en el certificado + ID (≥ 7.4 s) | X2 | X6 foco en el mapa |
| 25 | 5 · rosa | T1 · **LATINOAMÉRICA** violeta | TU BANCO · T2; barra de búsqueda con T5 | K9 roll + empuje hacia la barra | X6 | **X3** durazno (cierre) |
| 26 | 6 · durazno | T1 · **LISTA** naranja | UNA LISTA · T2+T11 naranja | K8 pull-back | X3 | X6 foco en el ticket final |
| 27 | 6 · durazno | T1 · **NOTARIO** violeta | COMPARTE · T2 verde + confeti | K1 pull-back lento, imagen final **sostenida** | X6 | — (final: sin fundido a negro; el audio cierra con el fade de 1.2 s) |

### 9.3 Fichas por beat

Convenciones: tiempos en **segundos dentro del beat** (aproximados donde dice «≈»; mandan `ANCLAS` y `sfxEn`); «golpe» = evento visual que debe caer en `[−0.10 s, +0.03 s]` de un SFX; **Héroe** dentro de `y 290–856`; los subtítulos son siempre el `texto` del guion; toda cifra ilustrativa lleva sello **EJEMPLO**. Cada beat tiene además la entrada/salida de §9.2 y titular + bomba de §9.2.

**01 · 4.70 s · «TU FAMILIA NO COBRA PRIMERO» · durazno** — *Héroe:* dispensador de turnos con la tarjeta de don Carlos y el saldo; los tickets 1 DEUDAS, 2 IMPUESTO y 3 FAMILIA. *Acciones:* 0.00 fotograma 0 ya encuadrado (dispensador con «TU TURNO» visible; nada de tarjeta fuera de cuadro); 0.04 titular T1 + pop; ≈0.5 sale el ticket 1 y luego el 2; **1.41 golpe** (`w`): billetes vuelan en arco hacia 1 y 2; ≈1.4 bomba COBRAR; 2.4 el ticket 3 FAMILIA llega último; **3.38 golpe** (`i`): sello «?» cae sobre el 3. K8 y K2 @ 3.38. *Rigor:* el saldo es genérico (sin cifra). *Corrige:* H6 (fotograma 0 vacío) y la zona de H7.

**02 · 7.20 s · «EL BANCO NO SE LO QUEDA» · durazno** — *Héroe:* fachada del banco con manos arriba. *Acciones:* 0.1–1.2 fachada entra con rebote; ≈1.8 las manos suben y aparece el cartel «NO»; **2.45 golpe** (`c`): el cartel «NO» se fija; ≈3.7 bomba ALGUIEN MÁS + K4: el fondo se desenfoca y asoma tras el banco la sombra de la bóveda violeta con «?»; **4.75 golpe** (`w`): la sombra entra y cubre media pantalla; 5.5–7.2 deriva con la sombra pulsando 3 %. *Rigor:* aún no se dice «Estado» en pantalla.

**03 · 7.53 s · «EJEMPLO: DON CARLOS» · durazno (sobrio)** — *Héroe:* tarjeta de cuenta Pichincha (única pieza amarilla/azul) con retrato enmarcado con moño negro. *Acciones:* 0.1–1.3 retrato y tarjeta suben; 1.4 chip logo Pichincha; 2.31 el odómetro (T4) empieza a girar; **3.01 golpe** (`a`): el último dígito aterriza en `$12.000` y suena el tintineo; ≈3.0 bomba `$12.000`; 3.20 monedas (`moneda_cae`); 4.2–5.4 la tarjeta se queda quieta con deriva; **5.73 golpe** (`i`): sello EJEMPLO FICTICIO cae con rebote (K2 y luego K7 sobre el sello). *Corrige H5:* el sello entraba en 3.5–4.2 s y el impacto suena en 5.73. *Rigor:* solo la cifra del guion.

**04 · 6.57 s · «FALLECE EL TITULAR» · durazno (sobrio)** — *Héroe:* cajero de papel. *Acciones:* 0.2–1.2 el retrato de don Carlos con moño negro se baja de tono (se aleja al fondo, 40 % de tamaño); ≈1.2 la familia (siluetas sin rostro) llega al cajero; **2.30 golpe** (`c`): una mano pulsa el teclado (PIN); ≈3.0 la tarjeta se acerca a la ranura; **4.86 golpe** (`k`): la tarjeta entra con sacudida K6 14 px; ≈4.8 bomba CLAVE; ≈5.7 pantalla del cajero con «ERROR» (T12, 8 fotogramas, local, `glitch_error`); 6.0–6.5 pantalla roja quieta. *Cuidado:* solo el «ERROR» lleva glitch.

**05 · 6.67 s · «CUENTA BLOQUEADA» · durazno** — *Héroe:* tarjeta de cuenta con candado azul. *Acciones:* 0.00 tarjeta ya en escena; **0.10 golpe** (`ping`): sello «!» rojo salta; 0.20 el candado sube 10 px (anticipación); **0.34 golpe** (`k`): el candado cae y golpea (K6 14 px) — antes caía en ≈2.5 s (H5); ≈0.9 cartel BLOQUEADA (T8) golpea sobre el candado; 1.0 `hielo_crujir`: escarcha sobre el saldo y titular congelado; 3.5–5.5 hojas «papeles» entran fantasma y se quedan flotando. *Rigor:* «hasta que presenten los papeles», sin más texto.

**06 · 7.47 s · «ES DINERO DE LA HERENCIA» · durazno (sobrio)** — *Héroe:* tarjeta que un cajero escupe y una mano que intenta sacar plata. *Acciones:* 0.1–2.2 mano saca billetes del cajero y se detiene; **2.24 golpe** (`w`): aparecen siluetas de herederos alrededor; **4.11 golpe** (`s`): sello HERENCIA estampa en la tarjeta (naranja); ≈5.0 la tarjeta se parte en porciones; **6.12 golpe** (`i`) + bomba DE TODOS: las porciones se reparten a las siluetas. *Rigor:* «DE TODOS» solo como cartel de reparto entre herederos.

**07 · 7.20 s · «SER HIJO NO BASTA» · durazno** — *Héroe:* tres fichas (hijo, cónyuge, hermano) con «?». *Acciones:* 0.3–2.2 entra una ficha por palabra de la voz (hijo ≈0.4, cónyuge ≈1.1, hermano ≈1.8); **2.02 golpe** (`c`): la ficha «hermano» golpea; ≈2.6 «NO BASTA» con ✗ rojo sobre las tres; **3.96 golpe** (`w`): whip-pan K3 hacia el banco (caja fuerte); ≈5.2 subrayado T11 y `tachon_marcador` sobre «PRUEBE»; **5.76 golpe** (`t`): la tuerca de la caja aprieta; ≈6.3 bomba HEREDERO y sello HEREDERO sobre un documento.

**08 · 8.97 s · «SALDO PEQUEÑO: SOLO UNA CARTA» · lila** — *Héroe:* carpeta con 3 documentos. *Acciones:* 0.1–2.2 chip Pichincha + barra «hasta $1.500» (T10, cortina con marcador); **2.24 golpe** (`w`): vuela la partida de defunción a la carpeta; ≈3.4 vuelan las cédulas; **4.93 golpe** (`c`) + bomba UNA CARTA: la carta con varias firmas cae sobre la carpeta (T10); 5.5–7.0 firmas se dibujan una a una; **7.53 golpe** (`i`): sello «NADA MÁS» (K7). *Rigor:* sin «autorización de descuento de deudas» (no lo dice la voz).

**09 · 7.87 s · «POSESIÓN EFECTIVA» · lila** — *Héroe:* barra que rebasa $1.500 y el notario. *Acciones:* 0.1–1.4 la barra sube hasta $1.500; **1.42 golpe** (`w`): la barra rebasa la línea; **2.83 golpe** (`c`): aparece la mesa del notario; **4.09 golpe** (`s`) = bomba POSESIÓN EFECTIVA con sello gigante (T2+T15, K2); **5.51 golpe** (`i`): cae el comprobante «IMPUESTO A LA HERENCIA»; **6.77 golpe** (`a`): monedas rebotan («aquí se complica»); K9 roll. *Corrige H4:* «POSESIÓN».

**10 · 7.87 s · «CADA BANCO, SU LÍMITE» · lila** — *Héroe:* pantalla dividida con dos chips. *Acciones:* 0.1–1.3 chip Pichincha con barra a $1.500; **1.42 golpe** (`c`): el chip aterriza; **2.68 golpe** (`w`): whip-pan K3 hacia el chip Guayaquil; ≈3.0 bomba SU LÍMITE; **3.93 golpe** (`i`): la barra de Guayaquil golpea en `$500`; **5.35 golpe** (`a`): sello POSESIÓN EFECTIVA sobre la barra de $500; **6.77 golpe** (`c`): la cifra `$500` hace pop. *Rigor:* Guayaquil solo «desde $500» y sin añadir más. *Corrige H4:* «LÍMITE».

**11 · 6.00 s · «PRIMERO, LAS DEUDAS» · lila** — *Héroe:* ventanilla de agencia con la fila de turnos. *Acciones:* 0.1–0.9 agencia y dispensador; **0.96 golpe** (`w`): un heredero (silueta) llega a la ventanilla; **1.92 golpe** (`k`): el mostrador golpea (K6) y aparece «EN PERSONA»; **2.88 golpe** (`c`): el ticket 1 DEUDAS se enciende; **3.96 golpe** (`a`): una barra de saldo **sin cifras** se recorta con un mordisco hacia el ticket 1 (monedas vuelan); **5.04 golpe** (`i`) = bomba PRIMERO: sello ✓ sobre el ticket 1. *Corrige H8:* se elimina el odómetro con cifras inventadas (T4 solo en el beat 03, corrección a §5.3) y la placa con número pasa a PRIMERO.

**12 · 6.00 s · «¿Y SI NADIE RECLAMA?» · menta** — *Héroe:* tarjeta cubierta de polvo y telarañas, calendario amarillento, banco con gota de sudor. *Acciones:* 0.1–0.9 entrada con temblor T7 suave; **0.96 golpe** (`w`): cae una telaraña; **2.04 golpe** (`c`): «?» sobre el banco; **3.00 golpe** (`t`): la tuerca aprieta y la gota crece; **4.08 golpe** (`i`) = bomba ¿SE LO QUEDA? (T2+T7, K4); **5.16 golpe** (`c`): la gota de sudor cae. *Rigor:* sin respuesta en pantalla (la da el beat 13).

**13 · 7.63 s · «EL BANCO NO PUEDE» · menta** — *Héroe:* edificio del banco con una bolsa «UTILIDADES». *Acciones:* 0.1–1.0 el banco; **1.22 golpe** (`i`) = bomba NO PUEDE: sello rojo PROHIBIDO sobre la bolsa; **2.60 golpe** (`k`): el mazo de la ley aparta la bolsa (K6 14 px); ≈3.7 `tachon_marcador`: «UTILIDADES» tachado (T9) y **3.82** (`c`) marca ✓ en la caja; **5.19 golpe** (`w`): la caja con el saldo se desliza a su sitio, intacta; **6.57 golpe** (`t`): la tuerca la asegura («aunque lo tenga guardado»). *Rigor:* el texto de la ley es el de `fuentes.md`; no cites el artículo.

**14 · 4.27 s · «PASAN LOS AÑOS» · menta** — *Héroe:* calendario con hojas que vuelan y la tarjeta. *Acciones:* 0.1–0.7 calendario; ≈0.9 `tictac_reloj`; **0.68** (`w`) hojas vuelan; **1.37** (`c`) cambio de hoja grande; ≈1.6 bomba AÑOS (T17 tic-tac a 1 s); **2.05** (`r`) rebote: la silla/entrada vacía («nadie aparece»); **2.82** (`i`) AÑOS se dispersa (T16) y la tarjeta se vuelve fantasma; **3.58** (`c`) la tarjeta sale de cuadro.

**15 · 5.87 s · «CINCO AÑOS O DIEZ AÑOS» · menta** — *Héroe:* dos relojes de arena (5 y 10 años). *Acciones:* 0.12 flip Solari «5 / 10» (T13); **0.94** (`c`) el reloj de 5 AÑOS se coloca; **2.00** (`a`) cae una moneda chica (saldo chico); **2.93** (`w`) whip-pan K3 al reloj de 10 AÑOS; **3.99** (`i`) = bomba 5 / 10 (T13+T2): el reloj de 10 años golpea y se llena; **5.05** (`c`) «¼ SUELDO BÁSICO» queda como rótulo del reloj de 5 años. *Rigor (H8):* nunca un valor en dólares del salario básico.

**16 · 7.53 s · «EL DINERO VA AL ESTADO» · menta** — *Héroe:* saldo viajando a la bóveda violeta. *Acciones:* 0.1–1.2 el saldo con «?»; **1.21** (`w`) arranca el arco; **2.56** (`a`) el rótulo «CUENTA ÚNICA DEL TESORO NACIONAL» aparece; **3.77** (`c`) se pega a la bóveda; 4.00–5.10 succión T16 (`succion_boveda`), `latido_grave` @ 4.30; **5.12** (`i`) = bomba ESTADO; **6.48** (`k`+`puerta_boveda`): la puerta cierra con sacudida 18 px y la familia (siluetas) mira vacía con «NO A TU FAMILIA ✗»; K9 roll. *Rigor (H8):* no se dice nada de reclamar después.

**17 · 6.83 s · «PASO 1: PARTIDA DE DEFUNCIÓN» · cielo** — *Héroe:* ticket 1/5 y la partida. *Acciones:* 0.14 flip Solari «1/5»; **1.09** (`w`) la partida entra; **2.32** (`c`) = bomba «1» (T14, contorno → relleno); **3.42** (`s`) sello «PARTIDA DE DEFUNCIÓN»; **4.65** (`i`) rótulo «REGISTRO CIVIL» golpea; **5.88** (`c`) ✓ verde.

**18 · 6.67 s · «PASO 2: CERTIFICADO DE SALDOS» · cielo** — *Héroe:* lupa sobre chips de bancos. *Acciones:* 0.14 flip «2/5»; ≈0.4 bomba «2»; **1.07** (`w`) whip-pan K3 trae la lupa; **2.27** (`c`) la lupa recorre los chips (Pichincha → Guayaquil → BBVA → Banorte → Banamex); **3.33** (`t`) el certificado se engrapa; **4.53** (`i`) sello «CERTIFICADO DE SALDOS»; **5.73** (`c`) «NO ADIVINES, PREGUNTA» con subrayado T11. *Rigor:* chips con logo real o texto; sin recolorear.

**19 · 7.87 s · «PASO 3: TODOS FIRMAN» · cielo** — *Héroe:* una carta con tres manos firmando. *Acciones:* 0.14 flip «3/5»; ≈0.4 bomba «3»; **1.26** (`c`) aparecen 3 siluetas de herederos; **2.68** (`w`) se acercan; **3.93** (`t`) apretón de manos («acuerdo»); ≈4.1 la carta entra; 4.5–6.2 firmas una a una; **5.35** (`s`) sello «TODOS»; **6.77** (`i`) sello «SIN EXCEPCIÓN» (K7 sobre las firmas ≥ 5.3 s).

**20 · 8.57 s · «PASO 4: CON UN NOTARIO» · cielo** — *Héroe:* notario con sello y la marca $1.500. *Acciones:* 0.14 flip «4/5»; ≈0.4 bomba «4»; **1.37** (`w`) la barra sube y rebasa; **2.91** (`c`) la línea de $1.500 se fija; **4.28** (`s`) sello «POSESIÓN EFECTIVA» (K2); **5.83** (`i`) sello «NOTARIO»; **7.37** (`a`) cronómetro «YA» con anillo (de «mientras antes, mejor»).

**21 · 8.10 s · «PASO 5: PACIENCIA» · cielo** — *Héroe:* reloj de arena y calendario. *Acciones:* 0.14 flip «5/5»; **1.30** (`c`) = bomba PACIENCIA (T2+T6, ola lenta); **2.75** (`w`) entra el reloj de arena; **4.05** (`r`) la arena cae rápido («pocos días»); **5.51** (`i`) cae una hoja con un hueco («papeles faltantes»); **6.97** (`c`) el calendario se llena de hojas («meses»). K1 muy lento.

**22 · 7.70 s · «¿ERES DE MÉXICO?» · rosa** — *Héroe:* mapa de México con pin y 3 chips. *Acciones:* 0.1–1.2 mapa de puntos; **1.23** (`w`) el pin cae (K3 whip); **2.62** (`c`) aparece la casilla «BENEFICIARIOS»; **3.85** (`a`) = bomba BENEFICIARIOS y se marca la casilla; **5.24** (`i`) cae el chip BBVA; ≈5.9 el chip Banorte; **6.62** (`c`) el chip Banamex. *Rigor:* «al abrir la cuenta» se muestra como la casilla en un formulario, sin decir que es obligatorio.

**23 · 6.50 s · «BENEFICIARIOS: SIN JUICIO» · rosa** — *Héroe:* un beneficiario que cobra en ventanilla. *Acciones:* **1.04** (`w`) flecha beneficiario→banco; **2.21** (`c`) la ventanilla paga; ≈3.0 `tachon_marcador`: «JUICIO» tachado (T9); **3.25** (`s`) = bomba SIN JUICIO + sello; **4.42** (`i`) cae la lupa «CONDUSEF» (K4); **5.59** (`a`) un sobre con un billete aparece («si alguien te dejó dinero»).

**24 · 9.30 s · «¿EN ESTADOS UNIDOS? POD» · rosa** — *Héroe:* mapa de EE. UU., tarjeta POD, llave, certificado e ID. *(≥ 6 eventos visuales por H9, para este beat largo.)* *Acciones:* 0.1 el mapa; **1.49** (`w`) el pin cae; ≈2.4 chip «CUENTA»; **3.16** (`c`) = bomba POD; **4.65** (`llave`) una llave pasa de «TÚ» a «BENEFICIARIO»; ≈5.5 el beneficiario aparece; **6.32** (`i`) sello «CERTIFICADO DE DEFUNCIÓN»; ≈7.2 tarjeta «ID»; **8.00** (`c`) el dinero fluye al beneficiario; 8.6–9.2 reposo con ✓. K7 sobre el certificado + ID.

**25 · 7.53 s · «EN EL RESTO DE LATINOAMÉRICA» · rosa** — *Héroe:* mapa de puntos de Latinoamérica y barra de búsqueda. *Acciones:* 0.1–2.0 caen 4 pines (sin SFX propio: golpes visuales adelantados); ≈2.4 la bandera/etiqueta «CAMBIA POR PAÍS Y BANCO» (no inventes países); **3.01** (`w`) dolly a la barra de búsqueda (K9); ≈5.6 bomba TU BANCO; **5.88** (`i`) la barra golpea; ≈5.95–7.2 escribe «fallecimiento del titular» (T5 + `tecla_maquina`). *Rigor:* no nombres países que la voz no dice.

**26 · 7.37 s · «DEJA TU LISTA DE BANCOS» · durazno** — *Héroe:* una lista con logos y una mano que la entrega. *Acciones:* 0.1–1.9 familia (siluetas naranja) y mano; **2.95** (`c`) ✓ sobre el primer chip; ≈3.3 bomba UNA LISTA; 3.6–5.0 se marcan los 5 chips (Pichincha, Guayaquil, BBVA, Banorte, Banamex, cada uno con su logo); **5.75** (`i`) la mano entrega la lista; ≈6.2 corazón discreto. K8 pull-back.

**27 · 7.77 s · «CONSULTA A UN NOTARIO» · durazno** — *Héroe:* ticket final y aviso legal. *Acciones:* 0.1–2.3 aviso «INFORMATIVO» como sello; **2.33** (`w`) el ticket final entra; **4.27** (`cierre_feliz`) el ticket se rasga + confeti (24 papelitos, `confeti_pop`); ≈4.1–5.5 «CONSULTA A UN NOTARIO» (usa la palabra de la voz, sin añadir «abogado»); ≈5.9 bomba COMPARTE + CTA de compartir; 6.0–7.7 línea discreta «Marcas de sus respectivos dueños; video informativo» a 24 px en `y 858–868` (justo encima de los subtítulos). Cierre sostenido; el audio hace su fade de 1.2 s.

---

## 10. Criterios de aceptación (checklist final)

Cada punto lleva el método de medida. Nada se considera terminado sin evidencia en la bitácora.

### 10.1 Imagen
| # | Criterio | Medida |
|---|---|---|
| V1 | Los **27 beats** usan `papel2d`; ninguno importa `estudioV2`/`propsV2` | `Select-String beats\*.js -Pattern 'estudioV2','propsV2','montarBeatV2'` → 0 líneas |
| V2 | Ocupación media ≥ **0.40** en cada beat (hoy 0.11–0.27 en varios) | `_contacto_v2.mjs` → `metricas_contacto_v2.json` |
| V3 | Brillo medio 0.55–0.78 y **nunca** 0.40–0.50 | `_contacto_v2.mjs` |
| V4 | Zonas de §3.4 respetadas: sin acción informativa en `y > 856` salvo subtítulos, nada en `y > 980` ni `x > 674` | revisión con visión + recorte automático de la franja |
| V5 | Ningún texto solapado ni cortado; Montserrat cargada (acentos y Ñ correctas) | inspección de 27 beats × 5 fotogramas |
| V6 | Titular asentado ≤ 0.35 s; todo efecto de letra asentado ≤ 0.35 s (salvo T6, T17 que son bucles quietos de amplitud baja) | galería de la Fase 2 y fotogramas a 0.1/0.2/0.35 s |
| V7 | **Sincronía de SFX:** cada SFX del guion (existentes y añadidos) tiene un golpe visible en `[−0.10 s, +0.03 s]`; ninguno llega tarde | 3 fotogramas por evento en los beats 03, 05, 16 y al azar otros 5 |
| V8 | **Sincronía de subtítulos:** error ≤ ±80 ms contra la voz (comprobado en ≥ 3 beats por captura en el instante de una palabra) | captura + escucha |
| V9 | Subtítulos = `texto` exacto del guion, 0 faltas, mayúsculas con tildes, ≤ 16 caracteres por bloque | script que compara `ANCLAS[beat].palabras` con `guion.json` |
| V10 | Cámara: tres escalas por beat, ningún movimiento principal repetido en beats seguidos, héroe dentro de `y 290–856` | matriz §9.2 + fotogramas |
| V11 | Transiciones: 26 fronteras sin corte visible, sin repetir tipo en dos seguidas, el fotograma 0 del video **sin cubrir** | revisión de los fotogramas `N−2…N+3` de cada frontera |
| V12 | **Fotosensibilidad:** sin destellos de pantalla completa; ≤ 3 cambios bruscos de luminosidad por segundo; glitch solo en «ERROR» y ≤ 8 fotogramas | medición de luminancia media por fotograma (script Node con `sharp`/`ffmpeg signalstats`) |
| V13 | Determinismo: los fotogramas 0, 300, 900, 2800, 3500 y 5800 renderizados dos veces dan el mismo hash | `Q7.4` |
| V14 | Rendimiento: ≤ 300 nodos DOM por escena; el render completo no es > 1.5× más lento que el de hoy | conteo de nodos en el preview y tiempo del render |
| V15 | Codificación limpia en todo el proyecto (H4) | `Select-String ... -Pattern 'Ã','Â','â€'` → 0 líneas |
| V16 | Rigor: ninguna cifra ni afirmación fuera de `fuentes.md`; todo número ilustrativo con «EJEMPLO»; beats 11, 15, 16 corregidos (H8) | lectura de las fichas contra `fuentes.md` |
| V17 | Tono de duelo: beats 03, 04, 06, 12 sobrios (sin glitch ni temblor fuerte); sin calaveras ni ataúdes | revisión visual |
| V18 | Logos desde `assets/logos/` sin alterar; aviso de marcas en el beat 27 | revisión visual |

### 10.2 Audio
| # | Criterio | Medida |
|---|---|---|
| A1 | LUFS −14 ±1 · true-peak ≤ −1.5 dBTP · LRA 4–7 LU · 0 clipping | `ebur128` (§6.1) |
| A2 | Voz −16 ±1.5 LUFS-S en cada beat, dispersión ≤ 1.5 LU | informe |
| A3 | Margen voz/(música + SFX) ≥ 14 dB mientras habla la voz | informe |
| A4 | Compatibilidad mono (§6.1) | informe |
| A5 | Los 132 SFX originales **no se movieron** (±0.00 s); los añadidos llevan `origen:"v4"` y el total ≤ 212 (idealmente ≈ 205) | diff de `guion.json` contra el snapshot |
| A6 | `texto`, `pausas`, `duracionMinSeg`, `voz` y `titularSugerido` **idénticos** a los del snapshot | diff |
| A7 | La voz no se regeneró (hashes de `cache_audio` sin cambios, `generados: 0`) | `hashes_audio.json` |
| A8 | `mezcla_pro.wav` reproducible (mismo SHA-256 en dos corridas) | script |
| A9 | Escucha de 5 puntos críticos sin sibilancia, bombeo ni SFX tapando palabras | notas en el informe |

### 10.3 Proceso
| # | Criterio |
|---|---|
| P1 | `BITACORA_MEJORA.md` completa (skills encontradas, decisiones, propuestas, incidencias, una línea por tarea) |
| P2 | `snapshots` creados: `antes_mejora_v4` y uno por acto |
| P3 | `qa_resultados.json` no empeora (Fórmula Stupy Doo ≥ 65, SFX/min en rango); se documentan las causas de guion/voz que quedan (H9) |
| P4 | `node scripts/actualizar_mapa.mjs` ejecutado tras añadir módulos |
| P5 | Ningún archivo fuera de `proyectos/dinero_banco_fallecido/**` modificado |

---

## 11. Entrega, bitácora y riesgos

### 11.1 Formato de `BITACORA_MEJORA.md`
```
# Bitácora MEJORA v4 — dinero_banco_fallecido
## Skills encontradas      (nombre · ruta · propósito · ¿usada?)
## Decisiones              (fecha · decisión · motivo · alternativa descartada)
## Propuestas              (cambios que requieren carpetas de solo lectura)
## Incidencias             (fecha · qué falló · cómo se resolvió / estado)
## Registro de tareas      (| Fecha | Rol | Tarea (§7) | Archivos | Resultado | Evidencia |)
```
Una línea por tarea terminada, con la evidencia (ruta de captura, hash, tabla de métricas).

### 11.2 Informe final (para Jean)
Entrega `INFORME_MEJORA_V4.md` con: (1) tabla antes/después de métricas (ocupación, brillo, LUFS, TP, LRA, SFX/min); (2) lista de las 27 duraciones reales y de los eventos visuales por beat; (3) skills usadas y recetas portadas; (4) propuestas pendientes; (5) **el aviso de duración**: el video dura **193.5 s**, y el QA de ritmo ya marcaba guion y voz como causa de las fallas (H9: duración, 153 WPM, 8.4 palabras/frase, beat 24 de 9.3 s); si el límite vigente de YouTube Shorts es menor, hay que recortar el guion en una ronda aparte, y las duraciones de §9.1 y todas las fichas se recalculan desde `audio_tiempos.json` (por eso todo se ancla a `ANCLAS`).

### 11.3 Riesgos y plan B
| Riesgo | Plan B |
|---|---|
| No hay alineador de palabras (sin `faster_whisper`) | Plan B de §5.4 (silencedetect + sílabas); tolerancia ±80 ms; revisar 3 beats a ojo. Si el error pasa de 120 ms, mostrar subtítulos por **frase** (sin karaoke) y dejarlo anotado |
| El render se vuelve lento por el DOM por letra | Máximo 300 nodos; en el subtítulo y la bomba, `will-change: transform` solo durante la animación; si un beat pasa de 300, fusiona letras en palabras para los efectos que no sean por letra |
| La fuente no carga en el render | `precargarFuentes()` con `await document.fonts.load`; si falla, pila de respaldo y revisión de solapes (V5) |
| Una skill contradice este documento | Reglas de §4.5 |
| Los 18 SFX nuevos suenan «de plástico» | Ajustar `volumenDb` y EQ por clase antes de tocar la receta; comparar contra los WAV de `libreria/audio/sfx/` |
| El QA de ritmo baja por el nuevo conteo de SFX | Retirar primero `tachon_marcador`, `tictac_reloj` y `latido_grave` (§6.10) |
| `generar_audio.mjs` reescribe `mezcla.wav` | Volver a ejecutar `mezcla_pro.mjs --publicar` y anotarlo en la bitácora |
| Presupuesto de tokens/tiempo | Prioridad de entrega: (1) subtítulos + titular + bomba, (2) transiciones, (3) audio, (4) rehacer beats del acto 3 y el gancho, (5) resto de beats. Cada prioridad deja el video en un estado publicable |

### 11.4 Definición de «terminado»
Los 27 beats en `papel2d` con titular T1, bomba, subtítulos karaoke, cámara y transición según §9.2; todos los criterios de §10 en verde (o con la excepción documentada y aprobada por Jean); `mezcla_pro.wav` publicada; render final revisado completo con visión y escucha; bitácora e informe entregados.

---

*Fin de la v4. Si algo de este documento choca con una regla inamovible (§1), gana §1; si choca con una medida real tomada en la Fase 0, gana la medida y se anota en la bitácora.*
