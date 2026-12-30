---
name: vc-aprender
description: Estación 6 (cierre de bucle) de VIDEOCODE: lee en una sola pasada las capturas de rendimiento que el dueño deja en proyectos/<id>/rendimiento/ de varios videos, reescribe RENDIMIENTO.md y da la orden del siguiente lote (lazo tipo PID). Úsala cuando el usuario diga que puso capturas o datos de rendimiento, pida analizar cómo rindió un vídeo publicado, revisar comentarios, actualizar aprendizajes o elegir el siguiente tema con datos.
---

# Estación 6: Aprender — VIDEOCODE (cierre de bucle)

Esta skill no reescribe `limites_duros.json` ni toca escenas: interpreta datos y deja decisiones escritas.

## Cuándo correrla

- **Día 2** (≈ 48 h): primera lectura — la de los `Ret/Eng` (retención filtra; compartidos + comentarios deciden).
- **Capturas del dueño:** cierran la medición sea el día que sea; las sube cuando el video ya no crece. No le pidas esperar.
- **Día 7** (si no hay capturas): lectura estable para cerrar el caso y extraer el arquetipo.
- Antes de aprobar el tema de un proyecto nuevo: consulta qué arquetipos rindieron y cuáles murieron, y con qué patrón.

## La pasada única (lo normal: todos los videos a la vez)

El dueño deja sus capturas en `proyectos/<id>/rendimiento/`, con cualquier nombre. Un solo agente ágil (`Sonnet / Flash`) hace todo:

1. `npm run rendimiento` crea las carpetas que falten, refresca el CSV y lista **solo las capturas nuevas** en `salida/_aprendizaje/lote_capturas.json`. Si no hay ninguna, termina aquí.
2. Abre **todas las capturas listadas en un único mensaje** y rellena ese JSON de una vez. Solo lo que se ve, como número; lo que no se ve queda en `null`. Nunca copies ingresos: el repositorio es público.
3. `npm run rendimiento -- --guardar` valida, guarda `proyectos/<id>/rendimiento/datos.json` y reescribe `RENDIMIENTO.md`. Si algo queda pendiente, corrige solo esa entrada.

`RENDIMIENTO.md` es lo único que lee el resto de estaciones. No vuelvas a abrir capturas ya leídas ni escribas un postmortem por video.

## El lazo (`npm run lazo`, límites en `reglas/lazo.json`)

- **P:** la causa principal del último lote cerrado. Se corrige **una sola** causa por lote.
- **I:** la misma causa en 3 videos o más, y confirmada. Solo entonces es candidata a regla: primero motor, luego validador, al final skill.
- **D:** últimos 5 videos contra los 5 anteriores. Si caen 5 puntos o más, la orden es frenar y volver a la fórmula.
- **Lote:** 5 videos (3 de fórmula, 1 con un solo cambio, 1 exploratorio). Se cierra solo cuando los 5 están medidos (capturas del dueño o lectura de Día 7). No hay límite de videos en espera de medición (`lotesEnMedicion: null`): el reparto ordena los grupos, no frena.
- **Predicción:** cada video nuevo la registra antes del guion con `npm run lazo -- --predecir`; sin ella `pre:vuelo` falla. No se escribe después de medir.
- **Recetas del gancho:** si `RENDIMIENTO.md` trae «Decisiones del dueño sobre recetas», enséñaselas con tu recomendación. *Retirar:* `npm run receta -- --retirar=<receta> --motivo="..." --confirmado-en-chat`. *Nueva:* lee el arranque del video y los de su nivel; si hace algo que ninguna receta recoge, propón sus 3 beats y cuándo encaja, y con su sí añádela a `reglas/recetas_gancho.json` (el video, en `evidencia`). Si ya la recoge otra, el video va a la `evidencia` de esa; si no la quiere, a `videosRevisados`.
- La captura que más vale es la de **Retención del público**: el dato «Porcentaje de visualización de 20 segundos» separa gancho (menos de 30 %) de mitad. El segundo de la mayor caída casi no distingue: está entre 4 y 11 hasta en los videos buenos. Sin el dato de 20 s la causa queda como hipótesis («?»).

## Análisis a fondo de un caso (solo si el dueño lo pide o el resultado sorprende)

1. **Datos frescos (0 tokens):**
   ```bash
   npm run aprendizajes        # regenera APRENDIZAJES.md + salida/<id>/rendimiento.json por proyecto
   npm run tokens:runs         # gasto real vs estimado (si hay runs importados)
   npm run congelar:rasgos -- --todos   # congela los rasgos del guion y añade la lectura de hoy a proyectos/<id>/rasgos.json (historial Día 2 → Día 7)
   ```
   Entrada opcional: CSV de rendimiento de Facebook en `Reportes de rendimiento/` (export del canal). `npm run aprendizajes` empareja publicación ↔ proyecto y escribe `salida/<id>/rendimiento.json`. Si un vídeo no empareja, dilo: no inventes el mapeo. Las correcciones van en `reglas/publicaciones_proyecto.json` o las enlaza el dueño en la interfaz.
   **Fallos de dirección (0 tokens):** `npm run aprender:direccion` cuenta los fallos de los jueces por código y proyecto (`reglas/aprendizajes_direccion.json`, autogenerado). Solo un código repetido en 3 o más proyectos puede volverse regla, y va primero al motor, luego al validador y, como último recurso, a una línea de skill (máximo 8 por skill, en la sección «Errores frecuentes (aprendidos)»): `npm run aprender:direccion -- --promover=<codigo> --donde=motor|validador|skill ...`. Las reglas se retiran solas si su código no reaparece en 5 proyectos. Nunca crees skills ni toques los jueces o sus umbrales.
2. **Predicción vs realidad.** Recupera lo que el guion prometió registrar en `proyecto.json` (`rubricaEngagement.disparadorComentarios`, `razonCompartir`, `ideaCentral`) y contrasta con lo real usando la tabla comparada 0 tokens:

   ```bash
   npm run metricas                    # todos los proyectos con rendimiento.json
   npm run metricas -- --proyecto=<id> # solo este caso
   npm run aprender:panel              # agrega todos los casos: bandas, outliers y correlaciones con su n
   ```

   El script clasifica con la heurística del canal (retención < 21 % → sospecha de gancho; < 1.2 compartidos/1k con ~0 comentarios → riesgo de Día 2) y avisa días con > 1 publicación. Son etiquetas de `APRENDIZAJES.md`, **no** puertas de `limites_duros.json`: úsalas para priorizar la revisión, no como veredicto. Clasifica el fallo en **una** categoría principal:
   - `gancho` — murió en beats 1–3 (retención baja con tema sano en otros vídeos).
   - `tema` — retención aceptable pero techo de vistas bajo: el asunto no era universal o compartible.
   - `mitad` — retención decente y Día 1 flojo: sin disparador de comentarios ni motivo de compartir (el patrón `cajero_familiar`/`olla_express`: 28–30 % ret, 0 comentarios, muerte en ~5.6k).
   - `cierre` — se quedó a medias: guardados sí, compartidos no → faltó razón altruista/familiar.
   - `cadencia` — canibalización: otro Reel el mismo día (límite operativo: 1/día).
   Anota también el `arquetipo` del proyecto (`proyecto.json`) en el postmortem: el panel de aprendizaje agrupa el rendimiento por ese id.
3. **Comentarios como tema siguiente.** Lee los comentarios reales buscando: casos del espectador («a mí me pasó…»), brechas de país, objeciones («eso no aplica en…») y preguntas sin responder. Cada bloque repetido ≥ 3 veces es un candidato de tema para `npm run ideas` / Estación 1; anótalo textual, sin resumir en adjetivos.
4. **Entrega escrita del caso:**
   - `proyectos/<id>/postmortem.md` — predicción vs realidad, categoría del fallo, 1 arquetipo a repetir y 1 a evitar, con cifras. (Documento de proyecto: vive dentro de `proyectos/<id>/`.) Plantilla y umbrales heurísticos: `references/plantilla_postmortem.md`.
   - Si el aprendizaje es generalizable y con **n ≥ 3 vídeos** que lo sostienen: una línea en la sección manual de `APRENDIZAJES.md` (`<!-- manual:inicio -->` no se sobrescribe) con el coste evitado. Con n = 1, queda solo en el postmortem: un vídeo no cambia una regla.
5. **Realimentación explícita:** en el postmortem deja «para el siguiente guion: …» en imperativo (qué gancho usar, qué disparador plantar y en qué beat, qué jerga evitar). La Estación 1 lo lee en su Paso 0.

## Reglas duras

1. **Nunca** toques `reglas/limites_duros.json` desde un solo vídeo; las reglas cambian con patrón repetido y decisión registrada en `APRENDIZAJES.md`.
2. **Nunca** declares «funcionó/no funcionó» con datos de Día 0–1: la distribución del Día 2 es la que separa retención de compartidos.
3. Captura siempre la salida de los comandos como evidencia; `APRENDIZAJES.md` generado es la fuente, no tu resumen de memoria.
4. Si `rendimiento.json` no existe para el id, el postmortem dice «sin datos emparejados» y pide el CSV; no se rellena con impresiones.
5. No mezcles esta estación con producción: si el usuario pide un vídeo nuevo, la salida de aquí es *input* del Paso 0 de `vc-guion`, no una producción.

## Salida lista

- `RENDIMIENTO.md` al día y ninguna captura pendiente.
- Solo en un análisis a fondo: `proyectos/<id>/postmortem.md` con cifras Día 2/Día 7 y categoría de fallo.
- `APRENDIZAJES.md` regenerado (`npm run aprendizajes`) y, si aplica, regla manual nueva con n y coste evitado.
- Lista de temas-semilla desde comentarios para `vc-guion`.
