---
beat: beat_08
escenario: C
luz: calido
estado_inicial: estadoMundo.beat_08 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - Pastelito con una sola vela sobre el mostrador; Rose olfatea el papel con desconfianza
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, bomba_riser_hit, confeti_pop, click_ui, whoosh_entrada]
pausas: { pre: 0.08, post: 0.32 }
rondas: 0
estado: pendiente
---

# beat_08 — UNA PÁGINA Y CUARTO

Locución: Fue a verla el día de su cumpleaños, el treinta de agosto, con una propuesta de una página y cuarto.

Plano (§6.4): Warren cruza la puerta con un papel de una página y cuarto; contraplano de Rose cruzada de brazos.
Acción: Pastelito con una sola vela sobre el mostrador; Rose olfatea el papel con desconfianza.

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
