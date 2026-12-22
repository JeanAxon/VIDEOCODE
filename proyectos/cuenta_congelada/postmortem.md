# Postmortem — cuenta_congelada (Día 7, 2026-12-20)

> Borrador preparado con los datos medidos de `salida/cuenta_congelada/rendimiento.json` (generado 2026-12-21T03:43Z, 18.8 días después de publicar). Lo marcado **PENDIENTE** son juicios o datos que no están en el repo: los completa el dueño. Con n = 1 nada de aquí cambia una regla.

## Predicción (lo que el guion registró)
- ideaCentral: sin datos (`proyecto.json` no registra `ideaCentral` ni `rubricaEngagement`). Concepto visual declarado: «EL CONGELADOR» (papel 2D cinético, paleta hielo-calor).
- arquetipo (`proyecto.json`): sin asignar.
- disparadorComentarios previsto: sin datos.
- razonCompartir prevista: sin rúbrica; el beat 21 pide compartir «con alguien que tenga una cuenta».
- gancho elegido y por qué: «Cuando alguien fallece, su cuenta del banco se congela el mismo día, y nadie te lo avisa.» (17 palabras, segunda persona, sin cifra ni pregunta). El porqué de la elección: sin datos.
- Producción registrada: sin `velocidadVoz` explícito; música `fondo_hielo_v1` a −12 dB; 21 beats; 155 s en `proyecto.json` frente a 166 s publicados.

## Realidad (rendimiento.json)
| Métrica | Valor |
|---|---|
| Vistas | 97 673 |
| Retención % (seg medios / duración) | 32.1 % (53.3 s de 166 s) |
| Compartidos /1k | 3.62 (354) |
| Comentarios /1k (n) | 0.51 (50) |
| Guardados /1k | 7.19 (702) |
| Etiquetas de `npm run metricas` | sin_patron_claro |

Otros datos: publicado 12/02/2026 08:00 · distribución +10x · ingresos $13.60 · RPM $0.139. Ese día el canal publicó otros dos Reels emparejados (`ryzen_3300x_error_ingenieria` 05:48 y `buffett_como_respirar_v2` 19:22); puede haber más sin emparejar.

## Categoría principal del fallo (una sola)
**PENDIENTE (dueño).** Ninguna etiqueta heurística se dispara. Lectura de las cifras (hipótesis, no veredicto): no hay fallo que clasificar. Tiene la mayor retención entre los videos con más de 10 000 vistas (los siguientes: 25.8 % y 22.8 %). Sus comentarios/1k (0.51) quedan por debajo de los dos videos cívicos (1.78 y 2.74).

## Comentarios reales (textual, lo repetido ≥3)
- **PENDIENTE:** no hay export de comentarios de este video en lo que revisé. Pégalos aquí.

## Arquetipo
- Repetir en el siguiente: estructura problema → mecanismo → pasos → «la cuenta que nunca se congela» con variante por país (México / EE. UU. / resto de Latinoamérica, beats 18–20) → lista de acción con petición de compartir. Es un hecho del guion; atribuirle el resultado es hipótesis.
- Evitar: **PENDIENTE** (ningún dato medido apunta a un fallo).

## Para el siguiente guion (imperativo, lo lee vc-guion Paso 0)
1. Conserva un cierre con motivo concreto para compartir (aquí, el beat 21 con la lista de bancos, beneficiarios y papeles).
2. Si repites el tema, cambia el ángulo, no solo el formato: `cuenta_congelada_v2` (mismo tema, 15 días después) marcó 18.0 % de retención en su lectura de Día 2.
3. Antes de copiar nada del gancho, compáralo con el de `cuenta_congelada_v2` y `dinero_banco_fallecido` (18.7 %): ejecuta `npm run congelar:rasgos -- --todos` y lee `hookTexto` en cada `rasgos.json`.

## ¿Escala a regla general? (n ≥ 3 vídeos)
No: queda solo aquí (n = 1).
