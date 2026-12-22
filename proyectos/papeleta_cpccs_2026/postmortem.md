# Postmortem — papeleta_cpccs_2026 (Día 7, 2026-12-20)

> Borrador preparado con los datos medidos de `salida/papeleta_cpccs_2026/rendimiento.json` (generado 2026-12-21T03:43Z, 21.4 días después de publicar). Lo marcado **PENDIENTE** son juicios o datos que no están en el repo: los completa el dueño. Con n = 1 nada de aquí cambia una regla.

## Predicción (lo que el guion registró)
- ideaCentral / rubricaEngagement / arquetipo: sin verificar. `npm run congelar:rasgos` los copiará a `rasgos.json` si existen en `proyecto.json`.
- gancho publicado (título): «Porque solo había una candidata en tu papeleta». Texto exacto del beat 1: ver `hookTexto` en `rasgos.json`.
- Producción registrada: música `fondo_adictivo_v1` a −19 dB; sin `velocidadVoz` explícito; 148 s en `proyecto.json` frente a 142 s publicados.

## Realidad (rendimiento.json)
| Métrica | Valor |
|---|---|
| Vistas | 14 029 |
| Retención % (seg medios / duración) | 25.8 % (36.6 s de 142 s) |
| Compartidos /1k | 2.50 (35) |
| Comentarios /1k (n) | 1.78 (25) |
| Guardados /1k | 1.78 (25) |
| Etiquetas de `npm run metricas` | sin_patron_claro |

Otros datos: publicado 11/29/2026 17:12 · distribución +2x · ingresos $0.65 · **RPM $0.046** (los dos videos bancarios más vistos están en $0.12–0.14).

## Categoría principal del fallo (una sola)
**PENDIENTE (dueño).** Ninguna etiqueta heurística se dispara. Lectura de las cifras (hipótesis): no hay fallo de contenido. Ocurre lo contrario a un cierre débil: 25 comentarios y 35 compartidos con 14 k vistas. La diferencia con el nicho bancario es económica (RPM unas tres veces menor), no de calidad.

## Comentarios reales (textual, lo repetido ≥3)
- **PENDIENTE:** sin export de comentarios revisado. Pégalos aquí.

## Arquetipo
- Repetir en el siguiente: **PENDIENTE.** Hecho observable: el gancho nombra un objeto que el espectador tuvo en la mano («tu papeleta»).
- Evitar: **PENDIENTE.**

## Para el siguiente guion (imperativo, lo lee vc-guion Paso 0)
1. Decide los temas cívicos por objetivo (alcance local) y no por ingresos: su RPM medido es ≈ $0.046/1k.
2. Identifica el beat que provocó los 25 comentarios (1.78/1k) y reutiliza ese disparador en videos del nicho bancario, donde los comentarios/1k están en 0.33–0.51.
3. Al día siguiente salió `cpccs_verdad_oculta_2026` (mismo tema, 9 130 vistas). Separa al menos 48 h las piezas del mismo tema para poder medirlas por separado.

## ¿Escala a regla general? (n ≥ 3 vídeos)
No: queda solo aquí (n = 1).
