---
beat: beat_16
escenario: C
luz: dia
estado_inicial: estadoMundo.beat_16 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - La fila de la panadería es idéntica a la de la tienda; los precios bajan y la fila sube; un rollo se convierte en barra de pan
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, bomba_riser_hit, solari_flip, confeti_pop, whoosh_entrada]
pausas: { pre: 0.08, post: 0.32 }
rondas: 0
estado: pendiente
---

# beat_16 — LA PANADERÍA

Locución: Verás: ella ganaba muy poco en cada venta, pero vendía muchísimo. Es como una panadería que cobra barato: la fila no se acaba nunca.

Plano (§6.4): Plano cenital de una panadería dibujada sobre la tienda (transparencia).
Acción: La fila de la panadería es idéntica a la de la tienda; los precios bajan y la fila sube; un rollo se convierte en barra de pan.

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
