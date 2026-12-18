---
beat: beat_14
escenario: D
luz: atardecer dorado
estado_inicial: estadoMundo.beat_14 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - Warren dice algo y sonríe; sombra de un oso al fondo (foreshadowing); corte a un contrato con un hueco en blanco que parpadea
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, bomba_riser_hit, tachon_marcador, alerta_ping, whoosh_entrada]
pausas: { pre: 0.1, post: 0.5 }
rondas: 0
estado: pendiente
---

# beat_14 — SUERTE Y DESGRACIA

Locución: Por suerte, Buffett la admiraba. Por desgracia, nunca le había pedido un pacto de no competencia.

Plano (§6.4): Plano partido: Warren mira la tienda rival por la ventana de su oficina; contraplano de su cara.
Acción: Warren dice algo y sonríe; sombra de un oso al fondo (foreshadowing); corte a un contrato con un hueco en blanco que parpadea.

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
