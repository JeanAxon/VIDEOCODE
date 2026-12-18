---
beat: beat_13
escenario: D
luz: atardecer dorado
estado_inicial: estadoMundo.beat_13 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - Clientes con rollos de alfombra; un gráfico de barras pintado a mano (sin números) sube; la tienda grande queda vacía de repente
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, bomba_riser_hit, solari_flip, odometro_rodar, whoosh_entrada]
pausas: { pre: 0.08, post: 0.32 }
rondas: 0
estado: pendiente
---

# beat_13 — LA TERCERA DE OMAHA

Locución: Y le fue tan bien que, en dos años, ya era la tercera de la ciudad.

Plano (§6.4): Plano medio de la fila que da la vuelta a la manzana.
Acción: Clientes con rollos de alfombra; un gráfico de barras pintado a mano (sin números) sube; la tienda grande queda vacía de repente.

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
