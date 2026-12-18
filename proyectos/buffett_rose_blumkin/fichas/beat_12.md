---
beat: beat_12
escenario: D
luz: calido
estado_inicial: estadoMundo.beat_12
entrada:
  - mundo_calle_d sin cartel_rojo visible (fachadas en su sitio desde beat_01)
  - rose en scooter a la izquierda de la calle, warren y empleados junto a la tienda grande
salida:
  - rose detenida en scooter frente al local vacío de la derecha
  - cartel_rojo clavado frente a la fachada de Rose, ya permanente
sfx: [pop_titulo, clank_metal, bomba_riser_hit, confeti_pop, whoosh_entrada]
pausas: { pre: 0.08, post: 0.54 }
rondas: 2
estado: hecho
---

# beat_12 — JUSTO ENFRENTE (piloto Fase 0.5)

Plano §6.4: general de la calle con grúa hacia abajo; Rose cruza en scooter
y señala el local vacío; en «enfrente» (anclas) el cartel cae del aire,
queda clavado y cae el FX de pantalla. Warren y empleados miran desde la
tienda grande.

Verificación: `ver:beats --beats=12..12` ok (sin congelados, riqueza 100) y
revisión visual de fotogramas 8 %/50 %/92 % contra §6.6 + permanencia §6.7
(las mismas fachadas del beat 01: escena compartida única). Notas: el grupo
Warren/empleados queda junto al borde izquierdo; banda inferior vacía en
plano bajo (misma deuda de encuadre que beat_01).
