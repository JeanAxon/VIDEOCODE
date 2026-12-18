---
beat: beat_23
escenario: D
luz: atardecer tranquilo
estado_inicial: estadoMundo.beat_23 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - Rose, ya anciana, sale a su puerta con el bolso y mira al cielo; el cartel rojo se apaga suavemente; corte al negro 0,3 s
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, bomba_riser_hit, cierre_feliz, confeti_pop]
pausas: { pre: 0.08, post: 0.1 }
rondas: 0
estado: pendiente
---

# beat_23 — YA PUEDES CONTARLO

Locución: Rose murió en mil novecientos noventa y ocho, a los ciento cuatro años. Entonces, si alguien te dice que ya es tarde, ya puedes contarle esta historia.

Plano (§6.4): Plano general de la calle con grúa hacia arriba hasta que la tienda de Rose queda pequeña y brillando; fundido.
Acción: Rose, ya anciana, sale a su puerta con el bolso y mira al cielo; el cartel rojo se apaga suavemente; corte al negro 0,3 s.

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
