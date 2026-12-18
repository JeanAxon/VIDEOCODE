---
beat: beat_04
escenario: B
luz: calido (bombilla)
estado_inicial: estadoMundo.beat_04 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - Rose pone un cartel hecho a mano; el esposo asoma por una trampilla y señala el cartel; monedas (500) sobre la mesa
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, clank_metal, bomba_riser_hit, impacto_suave, whoosh_entrada]
pausas: { pre: 0.08, post: 0.32 }
rondas: 1
estado: hecho
---

# beat_04 — VENDE BARATO

Locución: En mil novecientos treinta y siete abrió una tienda de muebles en un sótano, con quinientos dólares. Su regla: vender barato y decir la verdad.

Plano (§6.4): Entrada por la escalera a plano medio del mostrador.
Acción: Rose pone un cartel hecho a mano; el esposo asoma por una trampilla y señala el cartel; monedas (500) sobre la mesa.

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
