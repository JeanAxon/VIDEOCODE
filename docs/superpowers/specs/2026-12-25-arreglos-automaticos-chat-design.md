# Arreglos automáticos del modo de pocos mensajes

**Aprobado por el dueño el 2026-12-25.**

## Para qué
Terminar al menos 2 videos con el plan gratis de Claude. Cada corrección que vuelve al chat gasta un mensaje y recarga la conversación.

## Qué hace
`scripts/chat_arreglos.mjs` corrige la respuesta antes de revisarla en `chat:recibir`, y otra vez en `chat:producir` con los tiempos de la voz (ahí solo la imagen: el texto ya está aprobado).

- **Escritura:** nombres, verbos, colores y filas mal escritos, si hay un único parecido; campos que sobran; dos relaciones.
- **Palabras:** una acción que cita una palabra que no se dice pasa a la de la misma familia que sí se dice.
- **Voz:** quita comillas, interrogaciones y exclamaciones, y escribe con letras los números sin ambigüedad.
- **Orden:** un actor usado antes de aparecer entra antes; una relación con algo ausente pasa a algo visible.
- **Huecos:** resalta algo visible, o muestra la cantidad que se dice.

## Límites
- Añade como máximo 1 acción por beat y 3 por video, contando todas las rondas.
- Una acción añadida o movida solo se queda si deja menos fallos que antes.
- Nunca toca fuentes, datos, comas, frases largas, rótulos largos ni la predicción.
- Un número de beat repetido o saltado vuelve al chat: renumerar mezclaría las correcciones siguientes.
- Lo arreglado sale en la hoja que lee el dueño; `chat/estado.json` guarda respuestas pegadas, arreglos y fallos pendientes.

## Opciones consideradas
1. **Reglas fijas y seguras (elegida):** sin tokens y siempre igual; no entiende el sentido, por eso solo toca lo mecánico.
2. Aflojar la revisión: los fallos reaparecen en el cierre.
3. Otra IA que corrija: gasta otra cuota y mete agentes.
