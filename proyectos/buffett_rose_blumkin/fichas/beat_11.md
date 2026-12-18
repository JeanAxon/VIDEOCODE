---
beat: beat_11
escenario: C
luz: tarde dorada
estado_inicial: estadoMundo.beat_11 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - Rose señala un rollo mal cortado y abre una puerta golpeándola con el bolso; un cartel de «jubilación» cae y se rompe
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, bomba_riser_hit, puerta_golpe_cara, tachon_marcador, whoosh_entrada]
pausas: { pre: 0.08, post: 0.32 }
rondas: 0
estado: pendiente
---

# beat_11 — LA DISCUSIÓN

Locución: Un día discutieron por la sección de alfombras, y Rose se fue. Duró tres meses jubilada.

Plano (§6.4): Corte duro a la sección de alfombras; discusión con gestos y sacudida de impacto.
Acción: Rose señala un rollo mal cortado y abre una puerta golpeándola con el bolso; un cartel de «jubilación» cae y se rompe.

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
