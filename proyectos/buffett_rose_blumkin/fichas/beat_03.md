---
beat: beat_03
escenario: A
luz: dia frio
estado_inicial: estadoMundo.beat_03 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - Rose diminuta con maleta y globo de interrogación por el idioma; un billete de 66 baja volando a su mano
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, pagina_voltea, bomba_riser_hit, moneda_cae, whoosh_entrada]
pausas: { pre: 0.08, post: 0.32 }
rondas: 0
estado: hecho
---

# beat_03 — SIN INGLÉS

Locución: Salió de una aldea del Imperio ruso casi sin estudios, y llegó a Estados Unidos con sesenta y seis dólares y sin hablar inglés.

Plano (§6.4): Mapa pintado en 3D (aldea → tren → barco → ciudad), plano cenital que baja.
Acción: Rose diminuta con maleta y globo de interrogación por el idioma; un billete de 66 baja volando a su mano.

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
