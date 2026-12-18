# APRENDIZAJES — VIDEOCODE

> **Memoria corta del repo.** Léela al empezar (≈40 líneas) en vez de reconstruir el historial.
> Autogenerada por `npm run aprendizajes` desde `.agentmesh/runs/`, `salida/*/gasto_tokens.json`, `salida/*/qa_resultados.json` y `Reportes de rendimiento/*.csv`.

## Reglas activas (leer solo esto)

- Antes de invocar a cualquier agente corre `npm run pre:vuelo`: sintaxis, imports y JSON cuestan 0 tokens.
- El video con más vistas fue «Qué pasa con tu dinero en el banco cuando falleces y cómo evitar que s» (`cuenta_congelada`): 97,604 vistas y 32.1 % de retención. Copia su gancho y estructura, no solo el tema.
- Las corridas fallidas quemaron 504,242 tokens (33% del gasto de agente). Cierra el bucle antes de reintentar: revisa el error en `.agentmesh/runs/*.json`.
- 1 corrida(s) agotaron el timeout de 15 min. Divide tareas largas en subtareas de <8 min y usa render incremental.
- 2 corrida(s) murieron por límite de uso gratuito. Consulta `mesh_models` antes de lanzar y evita reintentos ciegos.
- 4 corrida(s) superaron el presupuesto de 150,000 tokens de entrada (media 129,631). Parte la tarea en subtareas de <8 min y usa `npm run contexto`.
- 16 proyecto(s) acumulan más de 2 rondas de corrección (el mayor: `celulas_ajenas`, 25 rondas, 2,302,900 tokens). Define "hecho" y valida con QA antes de la primera ronda.
- 99% del gasto registrado es estimado. Importa el uso real con `npm run tokens:runs` antes de optimizar.
- QA: la regla `ritmo_wpm` (Velocidad de narración (WPM)) falla o alerta en 37 proyecto(s). Revisa `salida/<id>/qa_resultados.json` antes del render.
- 12 proyecto(s) se rehicieron sin rondas de corrección (el mayor: `buffett_como_respirar_v2`, 444,125 tokens). Usa `npm run contexto` + `npm run render:rapido` en lugar de reescribir.
- La caché de contexto ahorra: 13,131,152 tokens leídos de caché. Continúa sesiones en vez de abrir una nueva por cada ajuste.
- Modelo con mejor historial: `opencode/nemotron-3.5-super-vl-free` (4/6 corridas OK, 143,548 tokens perdidos).

## Datos reales acumulados

| Métrica | Valor |
|---|---:|
| Corridas de agente | 10 (6 OK · 4 fallidas) |
| Tokens de agente | 1,516,494 |
| Tokens perdidos en fallos/timeouts | 504,242 (33%) |
| Tokens leídos de caché (no sumados) | 13,131,152 |
| Gasto por proyecto (48 con registro) | 29,009,258 |
| Medición exacta vs estimada | 296,764 exactos · 28,712,494 estimados |
| Proyectos con informe QA | 48 |

| Modelo | Corridas | OK | Tokens | Perdidos |
|---|---:|---:|---:|---:|
| `opencode/nemotron-3.5-super-vl-free` | 6 | 4 | 825,443 | 143,548 |
| `opencode/deepseek-v4.1-flash-free` | 4 | 2 | 691,051 | 360,694 |

**Reglas QA que más fallan:**

- `ritmo_wpm` — Velocidad de narración (WPM) · fallo en 37 proyecto(s)
- `formula_curva_sfx_crescendo` — Fórmula: Curva crescendo de SFX · alerta en 36 proyecto(s)
- `palabras_por_frase` — Palabras por frase · fallo en 34 proyecto(s)
- `duracion_total` — Duración total (s) · fallo en 34 proyecto(s)
- `conectores_giro` — Conectores de giro (%) · fallo en 33 proyecto(s)

**Rendimiento real (Facebook):** 32 video(s), retención media 17.8 % · 32 mapeado(s) a proyecto (0 sin mapa).

| Video | Proyecto | Vistas | Retención |
|---|---|---:|---:|
| Qué pasa con tu dinero en el banco cuando fallec | `cuenta_congelada` | 97,604 | 32.1 % |
| Porque solo había una candidata en tu papeleta | `papeleta_cpccs_2026` | 14,027 | 25.8 % |
| Los bancos SÍ pueden devolverte una transferenci | `transferencia_equivocada` | 12,229 | 22.8 % |
| Analizamos quien podria ganar en las elecciones  | `elecciones_catamayo_2026` | 9,186 | 14.9 % |
| Que es el consejo de participación ciudadana? Y  | `cpccs_verdad_oculta_2026` | 9,127 | 26.4 % |

> Emparejamiento video → proyecto por duración, título/gancho y fecha (excluye desgloses diarios y fotos).

## Bitácora automática (últimas sesiones)

<!-- bitacora:inicio -->
- 2026-12-18 · 10 corridas (6 OK) · 1,516,494 tokens de agente · 504,242 perdidos · 1 timeout(s) · 2 límite(s) · QA débil: ritmo_wpm (37)<!-- firma:73a02a3a3a13 -->
- 2026-12-17 · 10 corridas (6 OK) · 1,516,494 tokens de agente · 504,242 perdidos · 1 timeout(s) · 2 límite(s) · QA débil: ritmo_wpm (37)<!-- firma:7db6a702e245 -->
- 2026-12-17 · 10 corridas (6 OK) · 1,516,494 tokens de agente · 504,242 perdidos · 1 timeout(s) · 2 límite(s) · QA débil: ritmo_wpm (37)<!-- firma:0eed9caf29f5 -->
- 2026-12-17 · 9 corridas (5 OK) · 1,356,927 tokens de agente · 504,242 perdidos · 1 timeout(s) · 2 límite(s) · QA débil: ritmo_wpm (37)<!-- firma:32cc463a9348 -->
- 2026-12-17 · 9 corridas (5 OK) · 1,356,927 tokens de agente · 504,242 perdidos · 1 timeout(s) · 2 límite(s) · QA débil: ritmo_wpm (36)<!-- firma:c3d8ec41a797 -->
- 2026-12-17 · 9 corridas (5 OK) · 1,356,927 tokens de agente · 504,242 perdidos · 1 timeout(s) · 2 límite(s) · QA débil: ritmo_wpm (36)<!-- firma:f8574474d791 -->
- 2026-12-17 · 8 corridas (4 OK) · 1,186,137 tokens de agente · 504,242 perdidos · 1 timeout(s) · 2 límite(s) · QA débil: ritmo_wpm (36)<!-- firma:41904c3ceafa -->
- 2026-12-17 · 8 corridas (4 OK) · 1,186,137 tokens de agente · 504,242 perdidos · 1 timeout(s) · 2 límite(s) · QA débil: ritmo_wpm (36)<!-- firma:964496849727 -->
- 2026-12-17 · 8 corridas (4 OK) · 1,186,137 tokens de agente · 504,242 perdidos · 1 timeout(s) · 2 límite(s) · QA débil: ritmo_wpm (36)<!-- firma:c47fa24f7c6d -->
- 2026-12-17 · 8 corridas (4 OK) · 1,186,137 tokens de agente · 504,242 perdidos · 1 timeout(s) · 2 límite(s) · QA débil: ritmo_wpm (36)<!-- firma:0bd1d0a26a21 -->
- 2026-12-17 · 8 corridas (4 OK) · 1,186,137 tokens de agente · 504,242 perdidos · 1 timeout(s) · 2 límite(s) · QA débil: ritmo_wpm (36)<!-- firma:708d851db080 -->
- 2026-12-17 · 8 corridas (4 OK) · 1,186,137 tokens de agente · 504,242 perdidos · 1 timeout(s) · 2 límite(s) · QA débil: ritmo_wpm (36)<!-- firma:d83fca221d63 -->
- 2026-12-17 · 8 corridas (4 OK) · 1,186,137 tokens de agente · 504,242 perdidos · 1 timeout(s) · 2 límite(s) · QA débil: ritmo_wpm (36)<!-- firma:0f112be0c0b7 -->
- 2026-12-17 · 8 corridas (4 OK) · 1,186,137 tokens de agente · 504,242 perdidos · 1 timeout(s) · 2 límite(s) · QA débil: ritmo_wpm (36)<!-- firma:f5ffa53747a7 -->
- 2026-12-17 · 8 corridas (4 OK) · 1,186,137 tokens de agente · 504,242 perdidos · 1 timeout(s) · 2 límite(s) · QA débil: ritmo_wpm (36)<!-- firma:6193adcc78ea -->
- 2026-12-17 · 8 corridas (4 OK) · 1,186,137 tokens de agente · 504,242 perdidos · 1 timeout(s) · 2 límite(s) · QA débil: ritmo_wpm (36)<!-- firma:bbcf5325664f -->
- 2026-12-17 · 8 corridas (4 OK) · 1,186,137 tokens de agente · 504,242 perdidos · 1 timeout(s) · 2 límite(s) · QA débil: ritmo_wpm (36)<!-- firma:1fab0d99e182 -->
- 2026-12-17 · 8 corridas (4 OK) · 1,186,137 tokens de agente · 504,242 perdidos · 1 timeout(s) · 2 límite(s) · QA débil: ritmo_wpm (36)<!-- firma:f97e463dafa2 -->
- 2026-12-17 · 8 corridas (4 OK) · 1,186,137 tokens de agente · 504,242 perdidos · 1 timeout(s) · 2 límite(s) · QA débil: ritmo_wpm (36)<!-- firma:383155913550 -->
- 2026-12-17 · 8 corridas (4 OK) · 1,186,137 tokens de agente · 504,242 perdidos · 1 timeout(s) · 2 límite(s) · QA débil: ritmo_wpm (36)<!-- firma:3795525d5fa9 -->
<!-- bitacora:fin -->

<!-- manual:inicio -->
## Reglas manuales (no se sobrescriben)

Añade aquí aprendizajes que un script no puede deducir. Una línea por regla, con el coste evitado:

- **Los jobs de agentmesh (modelos free) NO prueban lo que escriben**: en `babilonia_hombre_rico` tres jobs dieron 2–6 beats con `rec.tablilla.grupo` (prop sin `.grupo`), `rec` fuera de alcance, imports faltantes y `SUELO_Y` duplicado. Tras cada job corre SIEMPRE `npm run ver:beats -- --proyecto=<id> --beats=A..B` (renderiza de verdad) antes de aceptar; `pre:vuelo` no detecta identificadores inexistentes. Coste evitado: 3 ciclos de corrección y 2 renders completos.
- **Nunca edites archivos del proyecto con `Get-Content | Set-Content` de PowerShell**: doble codifica UTF-8 (mojibake en `Ã¡`) y añade U+FFFD al inicio (SyntaxError). Usa las herramientas de edición o Node con `utf8`.

- Ejemplo: «No reescribas `proyecto.js` completo; edita solo el bloque del beat.»
- Nunca pongas `duracionMinSeg` en `guion.json` si no es estrictamente necesario (omítelo como en `firma_de_aval`): cuando `duracionMinSeg > duracionVozSeg`, genera silencios muertos de 1.5–2 s al final de cada beat que el QA global no detecta.
- `velocidadVoz` **no es "1.0 sin aceleración"**: rango `[voz.velocidadMin..voz.velocidadMax]`, objetivo `voz.velocidadObjetivo`, fuente única `reglas/limites_duros.json`. `atempo` se aplica sobre la voz ya sintetizada (no re-sintetiza); `velocidadVoz` **no** invalida caché TTS. Verifica con `ffprobe` que `cache_audio/beat_01.wav` sea la voz base (`archivoVozBase`, sin doble `atempo`); el derivado `__v*.wav` es el que se mezcla.
- La puerta `ritmo_wpm` (`voz.wpmMin..voz.wpmMax`, palabras ÷ duración TOTAL con pausas) **no es alcanzable con `velocidadVoz:1.0` en esta voz (~174 WPM base; `cuenta_congelada` midió 162,2)**: usa `velocidadVoz` `voz.velocidadObjetivo`/1.08–1.12. `velocidadVoz` sube/baja WPM sin re-sintetizar; **recortar palabras BAJA el WPM, no lo sube**. Si necesitas subir WPM no reescribas `guion.json` entero: ajusta `velocidadVoz` (caché) y re-corre `anclas` + QA; reescribir texto re-sintetiza con Qwen3-TTS (caro). `palabras_totales` rango del motor (objetivo ~478). Coste evitado: regenerar TTS de 21 beats + bucle de Compuerta 1.
- Las puertas de SFX y conectores tienen techo, no solo suelo: `sfx_por_beat` es 3,5–6,5 (`cuenta_congelada` falló por exceso: 6,62) y `conectores_giro` solo cuenta las palabras literales "pero"/"entonces" (≥ 1,2 % de las palabras; los demás conectores no suman). El cierre ritual busca literal "felicidades" o "ya puedes" en el último beat. Coste evitado: fallar 3–4 puertas de Compuerta 1.
- En Papel 2D Cinético usa siempre fondo vivo de 4 capas (`poblarFondo*` con partículas continuas) y props SVG articulados estilo `firma_de_aval/utileria/contrato.js`; nunca dejes `<div>` estáticos congelados ni teléfonos con fuente < 54 px.
- En `beat_01` usa `entra: null` (sin iris negro `X6_INICIAL` cubriendo el frame 0) para que la portada muestre el titular y el héroe al 100%.
- **Compuerta de Styleframes / Frames iniciales con el usuario (obligatoria antes de animar):** al iniciar cada escena o tanda en Compuerta 2, genera y muestra primero al usuario los **frames iniciales (keyframes)** para validar estética, anatomía/props y metáfora visual; solo tras su aprobación/ajustes anima el resto de la escena (Fases A/B/C) y renderiza. Coste evitado: 2–3 re-renders completos por dirección visual no validada.
<!-- manual:fin -->
