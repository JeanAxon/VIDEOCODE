---
name: vc-aprender
description: Estación 6 (cierre de bucle) de VIDEOCODE: tras publicar, compara lo predicho por la rúbrica del guion con el rendimiento real (retención, compartidos, comentarios, guardados) a Día 2 y Día 7, deja un postmortem por proyecto y convierte el resultado en reglas o arquetipos para el siguiente guion. Úsala cuando el usuario pida analizar cómo rindió un vídeo publicado, revisar comentarios/rendimiento, actualizar aprendizajes o elegir el siguiente tema con datos.
---

# Estación 6: Aprender — VIDEOCODE (cierre de bucle)

Las estaciones 1–5 producen y publican; **nadie era dueño de aprender**. Sin esta estación, cada vídeo nuevo vuelve a adivinar el gancho en vez de heredar lo que ya midió el canal. Esta skill no reescribe `limites_duros.json` ni toca escenas: interpreta datos y deja decisiones escritas.

## Cuándo correrla

- **Día 2** (≈ 48 h): primera lectura — la de los `Ret/Eng` (retención filtra; compartidos + comentarios deciden).
- **Día 7**: lectura estable para cerrar el caso y extraer el arquetipo.
- Antes de aprobar el tema de un proyecto nuevo: consulta qué arquetipos rindieron y cuáles murieron, y con qué patrón.

## Flujo paso a paso

1. **Datos frescos (0 tokens):**
   ```bash
   npm run aprendizajes        # regenera APRENDIZAJES.md + salida/<id>/rendimiento.json por proyecto
   npm run tokens:runs         # gasto real vs estimado (si hay runs importados)
   npm run congelar:rasgos -- --todos   # congela los rasgos del guion y añade la lectura de hoy a proyectos/<id>/rasgos.json (historial Día 2 → Día 7)
   ```
   Entrada manual: CSV de rendimiento de Facebook en `Reportes de rendimiento/` (export del canal). `npm run aprendizajes` empareja publicación ↔ proyecto y escribe `salida/<id>/rendimiento.json`. Si un vídeo no empareja, dilo: no inventes el mapeo.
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
4. **Entrega escrita (obligatoria, en dos sitios):**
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

- `proyectos/<id>/postmortem.md` con cifras Día 2/Día 7 y categoría de fallo.
- `APRENDIZAJES.md` regenerado (`npm run aprendizajes`) y, si aplica, regla manual nueva con n y coste evitado.
- Lista de temas-semilla desde comentarios para `vc-guion`.
