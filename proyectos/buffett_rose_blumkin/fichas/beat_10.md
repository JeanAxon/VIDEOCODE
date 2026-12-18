---
beat: beat_10
escenario: C
luz: tarde
estado_inicial: estadoMundo.beat_10 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - Rose intenta apuntar en la pizarra y la apartan con educación; su cartulina se pone gris; la cámara se acerca a su cara
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, bomba_riser_hit, tachon_marcador, disco_drop, whoosh_entrada]
pausas: { pre: 0.08, post: 0.32 }
rondas: 0
estado: pendiente
---

# beat_10 — YA NO DECIDE

Locución: Su hijo y sus nietos dirigían la tienda con ella, pero Rose sentía que ya no la dejaban decidir.

Plano (§6.4): Plano medio de hijo y nietos decidiendo con un plano; Rose en segundo plano sin voz.
Acción: Rose intenta apuntar en la pizarra y la apartan con educación; su cartulina se pone gris; la cámara se acerca a su cara.

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
