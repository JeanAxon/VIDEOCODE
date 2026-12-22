# Postmortem — transferencia_equivocada_v2 (Día 7, 2026-12-20)

> Borrador preparado con los datos medidos de `salida/transferencia_equivocada_v2/rendimiento.json` (generado 2026-12-21T03:43Z, 14.8 días después de publicar). Lo marcado **PENDIENTE** son juicios o datos que no están en el repo: los completa el dueño. Con n = 1 nada de aquí cambia una regla.

## Predicción (lo que el guion registró)
- ideaCentral / rubricaEngagement / arquetipo: sin verificar. `npm run congelar:rasgos` los copiará a `rasgos.json` si existen en `proyecto.json`.
- gancho publicado (título): «Los bancos SÍ pueden devolverte una transferencia equivocada (si activas esto en 24 horas)». Promesa condicional con plazo de 24 h.
- Producción registrada: `velocidadVoz` 1.12, `wpmObjetivoBeat` 196, música `stupy_doo_audio_1_original` a −8 dB; 21 beats; 166 s publicados.

## Realidad (rendimiento.json)
| Métrica | Valor |
|---|---|
| Vistas | 12 280 |
| Retención % (seg medios / duración) | 22.8 % (37.8 s de 166 s) |
| Compartidos /1k | 1.71 (21) |
| Comentarios /1k (n) | 0.33 (4) |
| Guardados /1k | 7.08 (87) |
| Etiquetas de `npm run metricas` | sin_patron_claro |

Otros datos: publicado 12/06/2026 07:32 · distribución +0.6x · ingresos $1.49 · RPM $0.121. Ese día salió también `titulo_de_adorno` (04:33).

## Categoría principal del fallo (una sola)
**PENDIENTE (dueño).** Candidata (hipótesis): `mitad`. Evidencia: guardados 7.08/1k (de los dos más altos de los 35 videos emparejados, junto a `cuenta_congelada` con 7.19) pero comentarios 0.33/1k, el nivel de los videos bancarios sin disparador. Dato estructural: el espectador medio ve 37.8 s y la promesa del título («RESCATE EN 24 HORAS», beat 13) empieza hacia los 86 s según las duraciones nominales de `proyecto.json`; «PAUSA: COMPÁRTELO» (beat 11) empieza hacia los 70 s. La media no es la distribución: confirma con la curva de retención si la tienes.

## Comentarios reales (textual, lo repetido ≥3)
- **PENDIENTE:** sin export de comentarios revisado. Pégalos aquí.

## Arquetipo
- Repetir en el siguiente: el cierre «GUARDA Y DECIDE» (los guardados lo respaldan, hipótesis).
- Evitar: **PENDIENTE.**

## Para el siguiente guion (imperativo, lo lee vc-guion Paso 0)
1. Lleva la promesa del título al primer tercio del video: el tiempo medio visto fue 37.8 s.
2. Planta el disparador de comentarios antes de los ~40 s, no solo hacia el beat 11.
3. Mantén una petición explícita de guardar al cierre y mide si repite ≈ 7 guardados/1k en otro video bancario (hoy 2 casos).

## ¿Escala a regla general? (n ≥ 3 vídeos)
No: queda solo aquí (n = 1).
