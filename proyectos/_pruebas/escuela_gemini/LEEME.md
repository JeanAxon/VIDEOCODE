# Escuela de piezas 3D para Gemini

Gemini construye la base 3D por ejercicios. Quien dirige no modela: encarga, mira, corrige con palabras y guarda la lección en `.agents/skills/vc-piezas3d/SKILL.md`.

1. `npm run escuela -- --ejercicio=<id> --encargar`: Gemini lee las lecciones, construye, recibe su captura y corrige hasta 3 veces.
2. Quien dirige abre la última `vista_N.png` y `giro_N.png`, y lee `mirada.md`: ¿vio la misma falla?
3. Si falta algo: `--devolver="qué se ve mal y dónde"`. Se dice la falla, no el código. **Una falla o una zona pequeña por mensaje:** con cuatro juntas arregló dos y empeoró otra (ejercicio 03). Di también qué no debe tocar.
4. Si la falla es nueva y se notaría en 2 segundos, se vuelve lección con su imagen.
5. El ejercicio siguiente va en conversación nueva: así se comprueba si la lección sirvió. Se anotan vueltas y tokens (`registro/`).

| Ejercicio | Qué enseña | Qué deja en la base |
|---|---|---|
| 01 alcancía | silueta y uniones | objeto |
| 02 mano con billete | contacto (usa `mano.js`) | agarres |
| 03 mujer adulta | cara, pelo y ropa | personas por ficha |
| 04 cocina | escala, luz y muebles | lugares |
| 05 mujer que actúa | gestos, poses y pasos entre ellas | actuación |
| 06 escena corta de 4 s | todo junto y actuando | prueba final contra policoría |

`material/` son piezas aprobadas de policoría (`malla.js`, `mano.js`, `ojo.js`). No se editan.
Esfuerzo permitido: `low` o `medium`.

## Resultados
| Ejercicio | Modelo | Vueltas suyas | Correcciones de quien dirige | Tokens (sin caché / leídos de caché) | Qué se le escapó |
|---|---|---|---|---|---|
| 01 alcancía (2026-12-23) | Gemini Neon medium | 3 | 2 (orejas; ranura y moneda) | 121 mil / 1,09 millones | No nombró las orejas en 3 vueltas. Desde entonces `mirada.md` lleva «Partes:», y hay lección 5 |
| 02 mano con billete (2026-12-23) | Gemini Neon medium | 3 | 1 (agarre) | 154 mil / 0,80 millones | Dio por bueno el agarre en 3 vueltas aunque de frente no se veían dedos. Lección 6 |
| 03 mujer adulta (2026-12-23) | Gemini Neon medium | 3 | 3 (cara; hombros y ropa; blusa) | 233 mil / 2,23 millones | Eligió bien la falla mayor en sus 3 vueltas. Dejó las cejas de enfado sin nombrar. Lecciones 7 y 8 |
| 04 cocina (2026-12-23) | Gemini Neon medium | 3 | 3 (sitio para el personaje; cortinas; mesa habitada) | 173 mil / 1,80 millones | Dijo «ninguna falla» con el personaje fuera de la toma principal. Lección 9 |
| 05 mujer que actúa (2026-12-23) | Gemini Neon medium | 2 | 3 (boca; preocupación; parpadeo) | 198 mil / 1,80 millones | Dijo «ninguna falla» con los labios separados y la preocupación con cara de aburrida. Lección 10 |

Lo que dicen los cinco: con una falla por mensaje la arregló a la primera casi siempre. Ve bien formas, uniones, luz, tamaños y brazos; se le escapa **para qué sirve** la pieza y **qué siente** la cara. No aceptes su «ninguna falla» sin mirar.

La skill ya tiene 10 lecciones, su máximo: para añadir otra hay que unir o quitar una.
Partir de una pieza aprobada: `--encargar --desde=<ejercicio>`; la copia y Gemini la edita.
