---
beat: beat_09
escenario: C
luz: calido
estado_inicial: estadoMundo.beat_09 (fijar en su tarea sobre la base del escenario, §6.7)
entrada:
  - El cheque cae al mostrador; Warren intenta sacar una lupa y Rose se la quita y se la guarda en el bolso; un segundo de silencio
salida:
  - (declarar en la tarea del beat: qué permanentes quedan y dónde)
sfx: [pop_titulo, bomba_riser_hit, impacto_suave, pluma_firma, whoosh_entrada]
pausas: { pre: 0.08, post: 0.5 }
rondas: 0
estado: pendiente
---

# beat_09 — SIN AUDITORÍA

Locución: Pagó más de cincuenta millones con un apretón de manos. Ni revisó las cuentas: le bastó su palabra.

Plano (§6.4): Primer plano de dos manos (apretón de manos) con cámara baja y empuje.
Acción: El cheque cae al mostrador; Warren intenta sacar una lupa y Rose se la quita y se la guarda en el bolso; un segundo de silencio.

Verificación al cerrar la tarea: cadena HyperFrames de §8 (raíz generada →
`hyperframes check` ok:true → snapshots del beat revisados contra §6.6 +
§6.7 + §6.8, regla 4 incluida) y solo entonces `estado: hecho` aquí. Las
posiciones concretas viven en la escena SVG del beat dentro de la propia tarea.
