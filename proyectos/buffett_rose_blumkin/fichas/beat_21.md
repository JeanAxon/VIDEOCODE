---
beat: beat_21
escenario: C (oficina, P1 pendiente)
luz: calido
estado_inicial: estadoMundo.beat_21 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - Un gerente levanta la mano; Warren señala un dibujo (no foto real) de Rose en scooter; los gerentes tiran sus papeles de jubilación a la papelera
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, pagina_voltea, bomba_riser_hit, click_ui, whoosh_entrada]
pausas: { pre: 0.08, post: 0.32 }
rondas: 0
estado: pendiente
---

# beat_21 — NO SE JUBILEN

Locución: Buffett bromeaba con sus gerentes: no se jubilen, miren lo que le pasó a la señora B.

Plano (§6.4): Plano medio de Warren hablando a un grupo de gerentes con traje.
Acción: Un gerente levanta la mano; Warren señala un dibujo (no foto real) de Rose en scooter; los gerentes tiran sus papeles de jubilación a la papelera.

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
