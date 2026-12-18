---
beat: beat_06
escenario: B->C
luz: dia
estado_inicial: estadoMundo.beat_06 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - El sótano sale volando y aparece la tienda grande; Rose en scooter recorre los pasillos mirando etiquetas; reloj grande
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, solari_flip, tictac_reloj, bomba_riser_hit, whoosh_entrada]
pausas: { pre: 0.08, post: 0.32 }
rondas: 1
estado: hecho
---

# beat_06 — 70 HORAS

Locución: Ese sótano se volvió la mayor tienda de muebles del país. Trabajaba setenta horas a la semana y recorría la tienda en un scooter, vigilando cada precio.

Plano (§6.4): Corte de escala del sótano a la tienda grande y seguimiento lateral.
Acción: El sótano sale volando y aparece la tienda grande; Rose en scooter recorre los pasillos mirando etiquetas; reloj grande.

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
