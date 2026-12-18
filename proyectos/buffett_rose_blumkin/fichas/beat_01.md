---
beat: beat_01
escenario: D
luz: calido
estado_inicial: estadoMundo.beat_01
entrada:
  - mundo_calle_d con cartel_rojo apagado sobre la fachada de Rose
  - rose en primer plano derecho, warren al fondo junto a la tienda grande
  - scooter aparcado junto a la fachada de Rose
salida:
  - cartel_rojo encendido sobre la fachada de Rose
  - warren un paso atrás por la sorpresa
sfx: [pop_titulo, latido_grave, bomba_riser_hit, impacto_suave, whoosh_entrada]
pausas: { pre: 0.05, post: 0.27 }
rondas: 2
estado: hecho
---

# beat_01 — UNA ABUELA RIVAL (piloto Fase 0.5)

Plano §6.4: general bajo de la calle D con empuje lento; Rose en primer
plano derecho frente a su tienda; Warren diminuto al fondo a la izquierda.
En la palabra «rival» (anclas) el cartel se enciende, Warren retrocede y
cae el FX de pantalla.

Verificación: `ver:beats --beats=1..1` ok (sin congelados, riqueza 100) y
revisión visual de fotogramas 8 %/50 %/75 %/92 % contra §6.6 + permanencia
§6.7. Notas: en el 92 % Warren queda recortado al retroceder (aceptado en
piloto); banda inferior vacía en plano bajo (deuda de encuadre para
tareas posteriores, sin tocar la zona de subtítulos).
