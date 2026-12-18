---
beat: beat_15
escenario: D
luz: atardecer dorado
estado_inicial: estadoMundo.beat_15 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - Los empleados de ambas tiendas se acercan al cristal; Rose saluda desde su tienda; un destello
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, tictac_reloj, bomba_riser_hit, latido_grave, whoosh_entrada]
pausas: { pre: 0.08, post: 0.45 }
rondas: 0
estado: pendiente
---

# beat_15 — ¿CÓMO LE GANAS?

Locución: ¿Y cómo le ganas a un multimillonario con una tienda de alfombras?

Plano (§6.4): Zoom lento a Warren con un signo de interrogación grande sobre su cabeza.
Acción: Los empleados de ambas tiendas se acercan al cristal; Rose saluda desde su tienda; un destello.

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
