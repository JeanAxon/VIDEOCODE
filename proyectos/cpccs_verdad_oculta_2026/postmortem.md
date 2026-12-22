# Postmortem — cpccs_verdad_oculta_2026 (Día 7, 2026-12-20)

> Borrador preparado con los datos medidos de `salida/cpccs_verdad_oculta_2026/rendimiento.json` (generado 2026-12-21T03:43Z, 20.6 días después de publicar). Lo marcado **PENDIENTE** son juicios o datos que no están en el repo: los completa el dueño. Con n = 1 nada de aquí cambia una regla.

## Predicción (lo que el guion registró)
- ideaCentral / rubricaEngagement / arquetipo: sin verificar. `npm run congelar:rasgos` los copiará a `rasgos.json` si existen en `proyecto.json`.
- gancho publicado (título): «Que es el consejo de participación ciudadana? Y porque solo había una candidata en papeleta?» (dos preguntas, una con nombre institucional).
- Producción registrada: música `fondo_adictivo_v1` a −19 dB; sin `velocidadVoz` explícito; 165 s.

## Realidad (rendimiento.json)
| Métrica | Valor |
|---|---|
| Vistas | 9 130 |
| Retención % (seg medios / duración) | 26.4 % (43.5 s de 165 s) |
| Compartidos /1k | 9.53 (87) |
| Comentarios /1k (n) | 2.74 (25) |
| Guardados /1k | 2.85 (26) |
| Etiquetas de `npm run metricas` | sin_patron_claro |

Otros datos: publicado 11/30/2026 13:01 (al día siguiente de `papeleta_cpccs_2026`, mismo tema) · distribución +1x · ingresos $0.42 · RPM $0.046.

## Categoría principal del fallo (una sola)
**PENDIENTE (dueño).** Ninguna etiqueta heurística se dispara. Dato notable: tiene los compartidos/1k y los comentarios/1k más altos de los 35 videos emparejados, pero solo 9 130 vistas (menos que el video del día anterior, con 14 029). Hipótesis a contrastar: el cuello de botella es el alcance (tema local, pieza del mismo tema a 24 h de otra, título con jerga institucional), no el contenido. Con n = 1 no se puede separar ninguna de las tres causas.

## Comentarios reales (textual, lo repetido ≥3)
- **PENDIENTE:** sin export de comentarios revisado. Pégalos aquí, es el video con más conversación del canal.

## Arquetipo
- Repetir en el siguiente: **PENDIENTE.** Averigua qué beat concentró los 87 compartidos y 25 comentarios antes de decidir qué copiar.
- Evitar: **PENDIENTE.**

## Para el siguiente guion (imperativo, lo lee vc-guion Paso 0)
1. Localiza el beat que generó la conversación y úsalo como plantilla de disparador (compartidos y comentarios altos con retención de 26 %).
2. Abre sin jerga institucional: la regla manual de `APRENDIZAJES.md` ya pide beats 1–3 sin jerga y el título abre con «consejo de participación ciudadana».
3. Separa al menos 48 h dos piezas del mismo tema.

## ¿Escala a regla general? (n ≥ 3 vídeos)
No: queda solo aquí (n = 1).
