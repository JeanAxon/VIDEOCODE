---
beat: beat_07
escenario: C
luz: dia
estado_inicial: estadoMundo.beat_07 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - Warren sonríe y se rasca la cabeza ante un precio; un cartel de «calidad» (estrella) en primer plano
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, barrido_papel, bomba_riser_hit, solari_flip, whoosh_entrada]
pausas: { pre: 0.08, post: 0.32 }
rondas: 0
estado: pendiente
---

# beat_07 — EL CLIENTE BUFFETT

Locución: Warren Buffett era cliente suyo y la admiraba. En mil novecientos ochenta y tres quiso comprarle la empresa, y ella tenía ochenta y nueve años.

Plano (§6.4): Plano medio de Warren con el carrito llenándose de alfombras; Rose observa desde lejos.
Acción: Warren sonríe y se rasca la cabeza ante un precio; un cartel de «calidad» (estrella) en primer plano.

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
