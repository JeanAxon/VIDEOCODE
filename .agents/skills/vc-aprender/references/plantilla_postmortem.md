# Plantilla de `proyectos/<id>/postmortem.md` (Estación 6)

Rellena con cifras de `salida/<id>/rendimiento.json` (vía `npm run metricas`). Sin cifra en una casilla, escribe «sin datos»: no se rellena con impresiones.

```markdown
# Postmortem — <id> (Día <2|7>, <YYYY-MM-DD>)

## Predicción (lo que el guion registró)
- ideaCentral: <…>
- arquetipo (`proyecto.json`): <id | «sin asignar»>
- disparadorComentarios previsto (<beat>): <…>
- razonCompartir prevista: <…>
- gancho elegido y por qué: <…>

## Realidad (rendimiento.json)
| Métrica | Valor |
|---|---|
| Vistas | |
| Retención % (seg medios / duración) | |
| Compartidos /1k | |
| Comentarios /1k (n) | |
| Guardados /1k | |
| Etiquetas de `npm run metricas` | |

## Categoría principal del fallo (una sola)
<gancho | tema | mitad | cierre | cadencia> — evidencia en 2 líneas:

## Comentarios reales (textual, lo repetido ≥3)
- «…»
- «…»

## Arquetipo
- Repetir en el siguiente: <estructura de gancho/disparador, no solo tema>
- Evitar: <…>

## Para el siguiente guion (imperativo, lo lee vc-guion Paso 0)
1. …
2. …
3. …

## ¿Escala a regla general? (n ≥ 3 vídeos)
<sí: línea añadida a APRENDIZAJES.md (sección manual) | no: queda solo aquí>
```

## Umbrales heurísticos del canal para leer la tabla

Fuente: regla manual de `APRENDIZAJES.md` (filtro viral de 2 llaves, 32 Reels). **No son puertas de `limites_duros.json`**; orientan el diagnóstico:

- Retención **< 21 %**: muere en los primeros lotes de distribución → sospecha de `gancho` (o de jerga/país en beats 1–3).
- Retención ≥ 21 % pero **< 1.2 compartidos/1k y ~0 comentarios**: riesgo de muerte en Día 2 (`mitad`) aunque el gancho sostuviera.
- **Guardados altos con compartidos bajos**: el contenido sirve, el cierre no da a quién enviarlo (`cierre`).
- **> 1 publicación/día**: canibalización entre Reels propios (`cadencia`), revisa el calendario antes de culpar al guion.
