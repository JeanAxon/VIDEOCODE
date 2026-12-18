---
beat: beat_05
escenario: C
luz: dia
estado_inicial: estadoMundo.beat_05 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - Tres rivales cierran una puerta con candado; el juez golpea el mazo, Rose le enseña una alfombra y el juez la compra (sello verde)
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, alerta_ping, sello_goma, bomba_riser_hit, puerta_golpe_cara, whoosh_entrada]
pausas: { pre: 0.08, post: 0.32 }
rondas: 2
estado: hecho
---

# beat_05 — LA GUERRA DE PRECIOS

Locución: Los grandes rivales presionaron a los proveedores y la llevaron a juicio. Pero ella siguió vendiendo barato, y hasta le vendió una alfombra al juez.

Plano (§6.4): Plano medio Rose / contraplano de rivales; juzgado en miniatura.
Acción: Tres rivales cierran una puerta con candado; el juez golpea el mazo, Rose le enseña una alfombra y el juez la compra (sello verde).

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
