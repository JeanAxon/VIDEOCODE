---
name: vc-personajes
description: Crea personajes 2D articulados para VIDEOCODE con fichas de 2 o 3 líneas (hombres, mujeres, niños, bebés, abuelos, perros, gatos, pájaros), con esqueleto 3D, giro completo, caminata, gestos y emociones. Úsala siempre que un video o prueba necesite una persona o un animal que actúe, camine, gire o muestre emoción, y antes de dibujar cualquier personaje nuevo.
---

# Personajes por ficha

**Lee solo** `libreria/personajes2d/GUIA.md` (corta: uso en un video, tomas, campos, poses y límites). No abras `persona.js`, `animal.js` ni `esqueleto.js`: no hacen falta para crear ni posar.

## Pasos
1. Elige la ficha base más parecida y cambia 3 o 4 valores: `crear({ base: 'mujer', peinado: 'mono', colores: { … } })`.
2. Varía edad, cuerpo, piel, pelo y ropa entre videos: no repitas el mismo protagonista por comodidad.
3. Posa con `brazos`, `piernas`, `cabeza` o con los ciclos (`caminar`, `gatear`, `trotar`, `volar`).
4. Míralo de frente, tres cuartos, perfil y espalda. Las emociones se leen mejor de frente o en tres cuartos.
5. Enseña los fotogramas al dueño antes de animar.

## Reglas
- **Nunca dibujes un brazo, una mano o una cara sueltos en un plano.** Orden fijo: esqueleto → prueba de giro y movimiento → dibujo → pose.
- Los rasgos van sobre el volumen de la cabeza; no se pegan dibujos planos ni se aplastan a mano.
- Personaje reutilizable: agrégalo a `fichas.js`. Uno de un solo video: créalo en su escena.
- Si falta algo (sujetar objetos, sentarse, otra especie, otro peinado), amplía el motor para todos, no hagas un caso especial. Lo hace un modelo fuerte y al terminar actualiza `GUIA.md`.
- Tras tocar fichas o motor: `npm run probar:personajes` debe dar 0 fallos.

## Dónde se puede usar hoy
- **En un video:** `construirBeatsPersonajes(escenas, ANCLAS, PLANOS)` con los planos en `utileria/planos.js`; `escenas.json` sigue siendo la partitura. Requiere que el dueño haya elegido un estilo con personajes (ver su estado en `reglas/estilos.json`).
- **No** se declaran dentro de `escenas.json`: su actor `persona` es otro (un busto). Lo que la partitura nombra se marca en el plano con `actor('nombre', …)`.
- La base oficial es `libreria/personajes2d/`; cambiarla exige `npm run regresion:visual`. `proyectos/_pruebas/personajes_base/` se conserva como origen: no la edites ni la borres.
