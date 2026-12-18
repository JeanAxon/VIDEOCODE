# TRASPASO — `cuenta_congelada` (plan vivo, autogenerado)

> **Este archivo se actualiza SOLO.** Las zonas marcadas `<!-- AUTO:… -->` (casillas del plan y ESTADO ACTUAL) las escribe `actualizar_estado.mjs` deduciendo el estado real del disco; no se editan a mano y no cuestan tokens.
>
> **Al abrir el proyecto, lo único que hay que hacer (1 segundo):**
> ```bash
> node proyectos/cuenta_congelada/actualizar_estado.mjs            # refresca el estado una vez
> node proyectos/cuenta_congelada/actualizar_estado.mjs --vigilar  # o lo deja actualizándose solo en segundo plano
> ```
> Luego leer la sección **8. ESTADO ACTUAL → "▶ SIGUIENTE PASO"** y hacer exactamente eso.

---

## 1. Objetivo y por qué existe este proyecto (no cambiar)

- El short `dinero_banco_fallecido` (27 beats, concepto TURNO, ejemplo Banco Pichincha) rindió bien, pero **el ejemplo de Banco Pichincha lo limita**: su audiencia real es EE. UU. 32,8 % + México 28,4 % (+ Perú, España, Colombia); Ecuador solo 7 %.
- Facebook detecta duplicados por huella de **audio + imagen**. Para que la pieza nueva cuente como contenido original (y no frene su distribución) se creó un proyecto NUEVO: guion nuevo, concepto visual nuevo, tipografía nueva y música nueva. Misma temática (qué pasa con el dinero del banco cuando fallece el titular), pieza distinta.
- Sin marcas reales: tarjeta bancaria **genérica** ("TU BANCO"). Ejemplos por país: México (beneficiarios) y EE. UU. (POD) primero; resto de Latinoamérica al cierre. Informativo, no es asesoría legal (aviso en el beat 21).

## 2. Decisiones creativas fijas (ya tomadas — no re-decidir)

| Aspecto | Decisión | Dónde vive |
|---|---|---|
| ID de proyecto | `cuenta_congelada` | `proyectos/cuenta_congelada/` |
| Concepto visual | **EL CONGELADOR**: la cuenta se congela → se descongela con 4 papeles → se evapora al Estado si nadie reclama → se previene (beneficiarios / POD) | `beats/` + `utileria/hielada.js` |
| Estructura | 21 beats · actos: gancho 1–4 · por qué 5–8 · peligro 9–12 · deshielo 13–16 · país 17–20 · cierre 21 | `guion.json` |
| Fondos por acto | hielo `#C9EDF6` (1–4) · nieve `#DCEAF9` (5–8) · glaciar `#BFD9F2` (9–12) · durazno cálido `#FFDCB8` (13–16) · menta cálida `#CBF2DC` (17–20) · vuelve el hielo (21) | `FONDO_BEAT` en `hielada.js` |
| Acentos | cian frío `#2FB6E9` · verde dinero/solución `#12B45C` · rojo peligro `#F03E2D` · ámbar familia `#FFA02E` · azul Estado/ley `#1D4E89` · tinta `#101828` | `C` en `hielada.js` |
| Tipografía | **Inter 700** registrada bajo la familia `"Montserrat"` que ya usa el motor (cambia la fuente de todo sin tocar la librería) + JetBrains Mono para cifras | `utileria/fuentes.js` |
| Motor | `@libreria/papel2d/index.js` compartido (4 capas con parallax, cámara K1–K9, subtítulos karaoke). **Transición X5 prohibida** (sus cortinillas llevan el violeta de la pieza anterior) | librería |
| Transiciones | Una sola tabla `TRANSICIONES` (frontera n → n+1 definida una vez; el beat n la usa de salida y el n+1 de entrada, siempre emparejadas) | `hielada.js` |
| Esqueleto de beat | Fábrica `crearBeat(n, { construir, render, camara })`: crea escena, titular, bomba y subtítulos, aplica cámara y transición | `hielada.js` |
| Música | `libreria/audio/musica/fondo_hielo_v1.wav` — 122 BPM, La menor (`scripts/generar_fondo_hielo.py`, variante propia del generador adictivo) | `guion.json → musica` |
| Voz | `narrador_principal` (única disponible); la diferenciación de audio la dan el texto nuevo y la música nueva | `guion.json → voz` |
| Palabras bomba | `BOMBAS` (`hielada.js`) = `BOMBAS_TEXTO` (`definir_bombas.mjs`): deben coincidir | ambas tablas |

## 3. Inventario de archivos

```
proyectos/cuenta_congelada/
  TRASPASO_cuenta_congelada.md   ← ESTE plan (zonas AUTO se regeneran solas)
  actualizar_estado.mjs          ← generador/vigilante del plan (estado desde el disco)
  .estado_plan.json              ← marcadores de "revisado" (--visto); no borrar
  guion.json                     ← textos de los 21 beats + SFX + voz + música
  proyecto.json                  ← manifiesto (las duraciones reales vienen de audio_tiempos.json)
  proyecto.js                    ← orquestador (importa 21 beats, precarga fuentes, HUD)
  index.html                     ← contenedor 720×1280
  utileria/hielada.js            ← paleta, tablas (bombas, fondos, transiciones), fábrica de beats y componentes
  utileria/fuentes.js            ← registro tipográfico
  utileria/anclasPalabras.js     ← AUTOGENERADO (anclas:palabras) + post-proceso de bombas
  utileria/definir_bombas.mjs    ← post-proceso: clave "bomba" + tBomba por beat
  beats/beat_01.js … beat_21.js  ← un archivo por beat
salida/cuenta_congelada/         ← cache_audio, audio_tiempos.json, mezcla.wav, ver_beats.png, qa, mp4
```

## 4. Pipeline (comandos exactos, desde la raíz `C:\Users\Jean\Desktop\VIDEOCODE`)

```bash
node scripts/generar_audio.mjs --proyecto=cuenta_congelada        # voz TTS (reanuda por caché; ~2,5 min/beat)
npm run anclas:palabras -- --proyecto=cuenta_congelada            # alineación palabra por palabra
node proyectos/cuenta_congelada/utileria/definir_bombas.mjs      # marca bombas (siempre después de anclas)
node scripts/ver_beats.mjs --proyecto=cuenta_congelada --beats=1..4   # hoja de 5 fotogramas por beat → salida/cuenta_congelada/ver_beats.png
node scripts/auditoria_qa.mjs --proyecto=cuenta_congelada         # Fórmula Stupy Doo
npm run mezcla:pro -- --proyecto=cuenta_congelada --publicar      # −14 LUFS / ≤ −1,5 dBTP
node scripts/render_video.mjs --proyecto=cuenta_congelada --incremental
node proyectos/cuenta_congelada/actualizar_estado.mjs --visto=1-4 # marca el acto como revisado con visión
```

## 5. Reglas de encuadre (720×1280) — aprendidas del proyecto anterior

- **Titular** y 64–236 · **Bomba** y 240–340 · **Héroe** x 36–674, y 350–845 · **Subtítulos karaoke** y 872–960 · prohibido y > 980 o x > 674.
- Nada de pegatinas ni objetos bajo y=860: chocan con los subtítulos. Las notas laterales van en etiqueta vertical (rotada −90°) pegada al margen.
- Titular asentado y quieto en ≤ 0,35 s; fotograma 0 del video nunca cubierto (`X6_INICIAL` solo en el beat 1).
- Un solo golpe visual por palabra clave, en [−0,10 s, +0,03 s] de su SFX.
- Determinismo: sin `Date.now()`, `performance.now()`, `Math.random()`, `requestAnimationFrame` ni CSS `transition`.
- Glifos: evitar emojis y símbolos raros en texto (🪪, ☑, ⏱ salen en tofu en el Chromium de render). Los checks, cruces y copos se dibujan en SVG.

## 6. Plan de trabajo (casillas autogeneradas)

<!-- AUTO:PLAN:INICIO -->
> **Zona autogenerada** por `actualizar_estado.mjs` — no editar a mano. Cada casilla se deduce de evidencia real en disco.

Progreso: **7/16 pasos listos** · Actualizado: 2/12/2026, 10:54:30

| Hecho | Id | Paso | Estado | Evidencia |
|---|---|---|---|---|
| [x] | A1 | Guion nuevo de 21 beats | LISTO | 21/21 beats en guion.json |
| [x] | A2 | Música nueva (huella sonora distinta) | LISTO | fondo_hielo_v1.wav · 11.5 MB |
| [x] | A3 | Voz TTS completa | LISTO | 21/21 voces · mezcla.wav base lista |
| [x] | A4 | Anclas de palabras alineadas | LISTO | 21 beats · al día |
| [x] | A5 | Palabras bomba marcadas (tBomba) | LISTO | 21/21 beats con bomba |
| [ ] | B | Revisión visual: Acto 1 · gancho (beats 1–4) | PENDIENTE | sin revisar (o beats cambiados después de revisar) |
| [ ] | B | Revisión visual: Acto 2 · por qué (beats 5–8) | PENDIENTE | sin revisar (o beats cambiados después de revisar) |
| [ ] | B | Revisión visual: Acto 3 · peligro (beats 9–12) | PENDIENTE | sin revisar (o beats cambiados después de revisar) |
| [ ] | B | Revisión visual: Acto 4 · deshielo (beats 13–16) | PENDIENTE | sin revisar (o beats cambiados después de revisar) |
| [ ] | B | Revisión visual: Actos 5–6 · país y cierre (beats 17–21) | PENDIENTE | sin revisar (o beats cambiados después de revisar) |
| [ ] | C1 | QA de guion ejecutado | PENDIENTE | Stupy Doo 80/100 · puertas 11/15 · en fallo: Velocidad de narración (WPM); Promedio de SFX por beat; Conectores de giro (%); Cierre ritual |
| [ ] | C2 | Puertas de QA en fallo resueltas o aceptadas | PENDIENTE | pendiente (primero C1) |
| [ ] | C3 | Mezcla profesional publicada | PENDIENTE | mezcla base sin masterizar |
| [x] | C4 | MP4 renderizado y al día | LISTO | 38.1 MB · 2/12/2026, 10:52:35 |
| [ ] | C5 | MP4 verificado fotograma a fotograma | PENDIENTE | sin verificar |
| [x] | C6 | Gasto de tokens registrado y mapa actualizado | LISTO | tokens ok · mapa ok |

<!-- AUTO:PLAN:FIN -->

## 7. Guion de referencia rápido (textos completos en `guion.json`)

| # | Titular | Bomba | Acto |
|---|---|---|---|
| 01 | LA CUENTA SE CONGELA | CONGELA | gancho |
| 02 | NI UN DÓLAR SALE | SALDO | gancho |
| 03 | EL CONGELADOR DEL BANCO | CONGELADOR | gancho |
| 04 | DEJA DE SER SUYO | HERENCIA | gancho |
| 05 | APENAS LLEGA LA NOTICIA | BAJO CERO | por qué |
| 06 | POR QUÉ EXISTE EL HIELO | DESCONOCIDO | por qué |
| 07 | NO ES HEREDAR, ES FRAUDE | FRAUDE | por qué |
| 08 | LA VIDA NO ESPERA | CONGELADO | por qué |
| 09 | SI NADIE RECLAMA | SIEMPRE | peligro |
| 10 | CINCO O DIEZ AÑOS | AÑOS | peligro |
| 11 | VA AL TESORO DEL ESTADO | ESTADO | peligro |
| 12 | EL AHORRO SE EVAPORA | EVAPORA | peligro |
| 13 | CUATRO PAPELES | CUATRO | deshielo |
| 14 | 1. CERTIFICADO DE DEFUNCIÓN | PRIMERO | deshielo |
| 15 | 2. UBICA LAS CUENTAS | SEGUNDO | deshielo |
| 16 | 3. HEREDEROS + 4. SOLICITUD | NOTARIO | deshielo |
| 17 | UNA CUENTA QUE NUNCA SE CONGELA | JAMÁS | país |
| 18 | MÉXICO: BENEFICIARIOS | BENEFICIARIOS | país |
| 19 | EE. UU.: POD | POD | país |
| 20 | BUSCA: FALLECIMIENTO DEL TITULAR | TU BANCO | país |
| 21 | DEJA TU LISTA HOY MISMO | LISTA | cierre |

<!-- AUTO:ESTADO:INICIO -->
## 8. ESTADO ACTUAL (autogenerado)

_(actualizado automáticamente: 2/12/2026, 10:54:30 — refrescar con `node proyectos/cuenta_congelada/actualizar_estado.mjs`)_

**Progreso: 7/16 pasos listos.**

**Para el modelo que retoma (3 líneas):**
1. Ejecuta el "siguiente paso" de abajo tal cual (o espera si hay algo EN CURSO).
2. Lo que revise con visión márcalo con `--visto=…` (eso apaga su casilla solo). Si corriges código, el sistema vuelve a pedir la revisión del acto afectado.
3. No edites este archivo a mano salvo la sección 9 (NOTAS). Nada más que recordar: el estado vive en el disco.

### ▶ SIGUIENTE PASO

**B — Revisión visual: Acto 1 · gancho (beats 1–4).** Correr el ver:beats del acto, ABRIR ver_beats.png con visión, corregir lo que falle y marcar con --visto.

```bash
node scripts/ver_beats.mjs --proyecto=cuenta_congelada --beats=1..4
```

### Orden de los pasos restantes

B · Revisión visual: Acto 1 · gancho (beats 1–4) — sin revisar (o beats cambiados después de revisar)

B · Revisión visual: Acto 2 · por qué (beats 5–8) — sin revisar (o beats cambiados después de revisar)

B · Revisión visual: Acto 3 · peligro (beats 9–12) — sin revisar (o beats cambiados después de revisar)

B · Revisión visual: Acto 4 · deshielo (beats 13–16) — sin revisar (o beats cambiados después de revisar)

B · Revisión visual: Actos 5–6 · país y cierre (beats 17–21) — sin revisar (o beats cambiados después de revisar)

C1 · QA de guion ejecutado — Stupy Doo 80/100 · puertas 11/15 · en fallo: Velocidad de narración (WPM); Promedio de SFX por beat; Conectores de giro (%); Cierre ritual

C2 · Puertas de QA en fallo resueltas o aceptadas — pendiente (primero C1)

C3 · Mezcla profesional publicada — mezcla base sin masterizar

C5 · MP4 verificado fotograma a fotograma — sin verificar

### Alertas vigentes

- Ninguna.

### Cómo marcar revisiones hechas (1 comando, 0 tokens)

```bash
node proyectos/cuenta_congelada/actualizar_estado.mjs --visto=1-4     # acto revisado con visión (también 5-8, 9-12, 13-16, 17-21, todo)
node proyectos/cuenta_congelada/actualizar_estado.mjs --visto=mp4    # MP4 verificado fotograma a fotograma
node proyectos/cuenta_congelada/actualizar_estado.mjs --visto=qa     # el autor acepta las puertas de QA en fallo
```

<!-- AUTO:ESTADO:FIN -->

## 9. NOTAS (única sección editable a mano — append-only, con fecha)

- _2026-12-02 · Creación._ Se detectó otro TTS ajeno corriendo en el repo (`buffett_como_respirar`, otra sesión). No tocar ese proyecto.
