---
name: vc-investigar
description: Estación 0 de VIDEOCODE: investiga, verifica cifras, mecanismos, excepciones y alcance geográfico con fuentes primarias antes de escribir un guion, entregando proyectos/<id>/investigacion.md para que vc-guion trabaje sin alucinar datos. Úsala siempre que un tema involucre leyes, finanzas, salud, ciencia, cifras o comparaciones reales.
---

# Estación 0: Investigación y Verificación de Datos — VIDEOCODE

Sustenta el tema del video con hechos reales **antes de abrir `vc-guion`**, protegiendo el contexto creativo del ruido de búsquedas web. Ideal para ejecutarse en un subagente limpio.

## Jerarquía de fuentes (orden estricto)

1. **Fuentes primarias:** leyes vigentes, bancos centrales, reguladores financieros/consumo, ministerios, organismos internacionales, papers o manuales técnicos oficiales.
2. **Documentación institucional:** centros de ayuda oficiales de bancos, fabricantes o universidades.
3. **Medios verificables:** solo si citan la fuente primaria. **Prohibido** sostener cifras, plazos o leyes en blogs anónimos, redes sociales o memoria sin comprobar.

## Flujo paso a paso

1. **Validar la premisa:** busca (`search_web`) si el mecanismo/mito es real, qué excepciones tiene y si hay matices que mejoren el giro del video.
2. **Separar alcance geográfico:** clasifica cada hecho como:
   - **Universal:** aplica en la mayoría de Latinoamérica / España (ej. mecanismos técnicos, física, prácticas bancarias globales).
   - **Por país:** solo válido en un país concreto (ej. México, Ecuador, Colombia, España, EE. UU.) — **prohibido generalizarlo** como si ocurriera igual en todos lados.
3. **Resolver todo `[VERIFICAR]`:** si una cifra o plazo no tiene fuente sólida, **no se inventa ni se aproxima**; se descarta o se reformula como mecanismo cualitativo real.
4. **Guardar el entregable único** en `proyectos/<id>/investigacion.md` (máximo ~60–80 líneas, limpio y directo).

## Plantilla obligatoria de `proyectos/<id>/investigacion.md`

```markdown
# Investigación — <id>

**Premisa verificada:** (1–2 líneas: qué es verdad, qué matiz importa)
**Alcance del video:** Universal / País(es) específico(s)

## Hechos verificados
| # | Hecho / Mecanismo | Dato o cifra exacta | Alcance | Fuente (URL) |
|---|---|---|---|---|
| 1 | ... | ... | Universal / País | https://... |

## Matices y giros útiles para el guion
- (Excepciones reales, casos poco conocidos o contrastes verificables que elevan la retención)

## Qué NO afirmar (evitar errores o bulos)
- (Mitos frecuentes, reglas locales que no deben generalizarse, cifras sin respaldo)

## Base para el aviso legal (`descripcionPublicacion.avisoLegal`)
- (1 línea precisa sobre qué varía según banco, país o caso particular)
```

## Cierre de Estación 0

- Entrega al coordinador (o a `vc-guion`) únicamente la ruta `proyectos/<id>/investigacion.md` y un resumen de 3 líneas.
- Nunca redactes el guion ni toques audio/código desde esta estación.
