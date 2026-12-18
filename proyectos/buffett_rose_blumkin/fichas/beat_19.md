---
beat: beat_19
escenario: C (oficina/mostrador, P1 pendiente)
luz: calido
estado_inicial: estadoMundo.beat_19 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - Una mano de Rose, vieja y firme, firma; Warren aplaude; la casilla en blanco del contrato ahora está llena
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, bomba_riser_hit, pluma_firma, confeti_pop, whoosh_entrada]
pausas: { pre: 0.08, post: 0.32 }
rondas: 0
estado: pendiente
---

# beat_19 — FIRMÓ A LOS 99

Locución: Y esta vez sí pidió algo por escrito: a los noventa y nueve años, Rose firmó un acuerdo de no competencia.

Plano (§6.4): Primer plano de la pluma sobre el papel; Rose firma; después plano medio.
Acción: Una mano de Rose, vieja y firme, firma; Warren aplaude; la casilla en blanco del contrato ahora está llena.

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
