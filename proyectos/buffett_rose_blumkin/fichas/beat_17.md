---
beat: beat_17
escenario: C
luz: dia
estado_inicial: estadoMundo.beat_17 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - Rose en teléfono; llegan cajas de todas partes; un camión entra por una puerta lateral
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, pagina_voltea, bomba_riser_hit, clank_metal, whoosh_entrada]
pausas: { pre: 0.08, post: 0.32 }
rondas: 0
estado: pendiente
---

# beat_17 — PROVEEDORES

Locución: Además buscaba proveedores por todo el país, y así podía vender más barato que todos.

Plano (§6.4): Plano general con mapa del país en la pared e hilos a fábricas.
Acción: Rose en teléfono; llegan cajas de todas partes; un camión entra por una puerta lateral.

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
