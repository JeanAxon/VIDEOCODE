# Postmortem — cuenta_congelada_v2 (Día 2, 2026-12-20)

> Borrador preparado con los datos medidos de `salida/cuenta_congelada_v2/rendimiento.json` (generado 2026-12-21T03:43Z, **3.9 días después de publicar**: es una lectura de Día 2, no estable). Repite la lectura el Día 7 (≈ 2026-12-24) con `npm run aprendizajes` y `npm run congelar:rasgos -- --proyecto=cuenta_congelada_v2`; no declares «funcionó» o «no funcionó» antes. Lo marcado **PENDIENTE** lo completa el dueño.

## Predicción (lo que el guion registró)
- ideaCentral / rubricaEngagement / arquetipo: sin verificar. `npm run congelar:rasgos` los copiará a `rasgos.json` si existen en `proyecto.json`.
- gancho publicado (título): «Tu cuenta bancaria se congela cuando falleces». Es una versión del tema de `cuenta_congelada`, no un ángulo nuevo.
- Producción registrada: `velocidadVoz` 1.12, música `fondo_adictivo_v1` a −6 dB; 15 beats; beat 1 de 9.0 s nominales (el original tenía 5.6 s; la regla del canal pide gancho ≤ 7.0 s, verifica con el audio real).

## Realidad (rendimiento.json)
| Métrica | Valor |
|---|---|
| Vistas | 5 850 |
| Retención % (seg medios / duración) | 18.0 % (23.6 s de 131 s) |
| Compartidos /1k | 1.88 (11) |
| Comentarios /1k (n) | 0.51 (3) |
| Guardados /1k | 5.64 (33) |
| Etiquetas de `npm run metricas` | sospecha_gancho(ret<21%) |

Otros datos: publicado 12/17/2026 05:30 · distribución −1.5x · ingresos $0.45 · RPM $0.077. Ese mismo día salió `cuenta_olvidada_v2` (08:43): dos Reels con tres horas de diferencia.

## Comparación con el original (mismo tema, 15 días antes)
| | cuenta_congelada | cuenta_congelada_v2 |
|---|---|---|
| Vistas | 97 673 | 5 850 |
| Retención | 32.1 % | 18.0 % |
| Duración publicada | 166 s | 131 s |
| Segundos medios vistos | 53.3 | 23.6 |
| `velocidadVoz` | sin definir | 1.12 |
| Música | `fondo_hielo_v1` −12 dB | `fondo_adictivo_v1` −6 dB |

Varias cosas cambiaron a la vez (título, duración, voz, música, fecha, cadencia), así que esta comparación no aísla ninguna causa. No se midió el efecto de la velocidad de voz: para hacerlo habría que cruzar `velocidadVoz` de todos los `guion.json` con su retención (los `rasgos.json` no lo guardan todavía).

## Categoría principal del fallo (una sola)
**PENDIENTE (dueño), con lectura de Día 2 solamente.** Candidatas (hipótesis): `gancho` (etiqueta de retención < 21 %, el beat 1 es más largo que el del original) y `cadencia` (otro Reel el mismo día). No hay evidencia para elegir entre ambas hoy.

## Comentarios reales (textual, lo repetido ≥3)
- **PENDIENTE:** con 3 comentarios totales puede que no haya patrón; anótalos igual.

## Arquetipo
- Repetir en el siguiente: **PENDIENTE** (esperar al Día 7).
- Evitar: republicar el mismo tema con otro título y mismo gancho (hipótesis, n = 1).

## Para el siguiente guion (imperativo, lo lee vc-guion Paso 0)
1. Antes de volver a tocar este tema, define qué ángulo nuevo aporta frente a `cuenta_congelada` y regístralo como `ideaCentral` en `proyecto.json`.
2. Cambia una sola variable respecto al original si quieres aprender algo (por ejemplo, solo el gancho).
3. No publiques dos Reels el mismo día.

## ¿Escala a regla general? (n ≥ 3 vídeos)
No: queda solo aquí (n = 1, lectura de Día 2).
