---
beat: beat_22
escenario: E
luz: atardecer dorado
estado_inicial: estadoMundo.beat_22 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - Rose en la esquina como entrenadora tranquila; el oso ruge; Warren sale del ring hacia Rose; Rose le da un pañuelo y el oso se siente
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, bomba_riser_hit, leon_rugido, impacto_suave, whoosh_entrada]
pausas: { pre: 0.15, post: 0.45 }
rondas: 0
estado: pendiente
---

# beat_22 — OSOS GRIZZLY

Locución: Pero lo gracioso es que Buffett ya lo había escrito antes, en su carta a los accionistas: prefería luchar contra osos grizzly que competir con ella.

Plano (§6.4): Plano general: oso grizzly con guantes de lucha frente a Warren en ropa de combate.
Acción: Rose en la esquina como entrenadora tranquila; el oso ruge; Warren sale del ring hacia Rose; Rose le da un pañuelo y el oso se siente.

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
