---
beat: beat_20
escenario: C
luz: atardecer tranquilo
estado_inicial: estadoMundo.beat_20 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - Rose pasa de largo la puerta de salida; hojas de calendario vuelan; una hoja con el 103 y una silla vacía
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, tictac_reloj, bomba_riser_hit, pagina_voltea, whoosh_entrada]
pausas: { pre: 0.08, post: 0.32 }
rondas: 0
estado: pendiente
---

# beat_20 — NO PARÓ

Locución: Pero ni así paró. Seguía vendiendo alfombras pasados los cien años, y se jubiló a los ciento tres.

Plano (§6.4): Seguimiento lateral de Rose en scooter por el pasillo; la cámara sube hasta verla pequeña.
Acción: Rose pasa de largo la puerta de salida; hojas de calendario vuelan; una hoja con el 103 y una silla vacía.

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
