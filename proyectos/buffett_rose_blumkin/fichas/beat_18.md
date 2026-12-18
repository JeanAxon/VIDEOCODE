---
beat: beat_18
escenario: D
luz: atardecer dorado
estado_inicial: estadoMundo.beat_18 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - Warren levanta dos carteles de interrogación y elige uno; Rose asiente; un sello verde cae en la fachada pequeña (la compra)
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, bomba_riser_hit, sello_goma, click_ui, whoosh_entrada]
pausas: { pre: 0.08, post: 0.32 }
rondas: 0
estado: pendiente
---

# beat_18 — COMPRAR TAMBIÉN

Locución: Buffett tenía dos opciones: competir contra ella o comprarle también la nueva tienda. Eligió la segunda.

Plano (§6.4): Contraplano de Warren a la izquierda y Rose a la derecha en el centro de la calle.
Acción: Warren levanta dos carteles de interrogación y elige uno; Rose asiente; un sello verde cae en la fachada pequeña (la compra).

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
