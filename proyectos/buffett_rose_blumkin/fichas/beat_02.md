---
beat: beat_02
escenario: C
luz: dia
estado_inicial: estadoMundo.beat_02 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - Cliente la llama «señora B»; Rose le entrega un rollo de alfombra sin mirar
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, click_ui, bomba_riser_hit, sello_goma, whoosh_entrada]
pausas: { pre: 0.08, post: 0.32 }
rondas: 2
estado: hecho
---

# beat_02 — LA SEÑORA B

Locución: Tenía noventa y cinco años. Se llamaba Rose Blumkin, pero todos la llamaban la señora B.

Plano (§6.4): Plano medio de Rose detrás del mostrador.
Acción: Cliente la llama «señora B»; Rose le entrega un rollo de alfombra sin mirar.

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
