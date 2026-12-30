# Cielo nocturno 3D (`@libreria/cielo3d`)

La noche como se ve sin contaminación: Vía Láctea con polvo y nebulosas, unas 41 000 estrellas con su color y brillo, titileo y giro lento. **No leas el código**; esta guía basta.

**Sale solo de noche** en ciudad, campo, prado, río, playa, muelle, mar abierto, avenida y tras las ventanas de la casa en Flash 3D. No añadas otro cielo encima.

| Dónde | Cómo se ajusta |
|---|---|
| `crearAmbienteCampo` / `crearAmbienteCiudad` | `{ noche: { rumbo: 40, fugaces: 2 } }`; en vivo, `amb.estrellado.poner({ t, contaminacion })` después de `amb.seguir` |
| `crearPlaya`, `crearMuelle`, `crearMarAbierto`, `crearAvenida`, `crearCieloNubes` | `{ hora: 'noche', noche: { ... } }`; en Flash 3D, dentro de `opciones` del lugar |
| Escena propia | `const c = crearCieloNoche({ ... }); escena.add(c.grupo);` y en cada fotograma `c.poner({ t })` |

## Ficha

| Opción | Valores |
|---|---|
| `contaminacion` | 0 desierto (de serie) – 0.45 pueblo – 0.85 ciudad grande: se apagan la Vía Láctea y las estrellas y queda un resplandor pardo |
| `rumbo` | hacia dónde se ve el centro de la Vía Láctea, en grados: 0 = −z, 90 = +x. Ponlo hacia donde mira la cámara y no lo cambies entre planos |
| `via`, `estrellas` | fuerza de cada una; 1 de serie |
| `nubes` | 0–1 (0.12 de serie) |
| `fugaces` | estrellas fugaces cada 10 s; 0 de serie |
| `gira` | grados por segundo: 0.05 de serie; 6 para cámara rápida |
| `alto`, `bajo` | color del cenit y del horizonte |

## Luna y sol (solo si se piden)

| Astro | Cómo se pide |
|---|---|
| Luna | `noche: { luna: { rumbo: 0, alto: 26, fase: 0.5 } }` en cualquier lugar de noche, o `crearCieloNoche({ luna })`. `fase`: 0 nueva, 0.25 creciente, 0.5 llena, 0.75 menguante |
| Sol | `sol: { rumbo: 0, alto: 8 }` en `crearAmbienteCampo`, `crearAmbienteCiudad`, `crearPlaya`, `crearMuelle`, `crearMarAbierto` y `crearCieloNubes`; `sol: true` en ciudad y campo usa la dirección de su luz |

- **Flash 3D:** no se escribe nada de esto; en el plano, `"astro": "luna"` o `"sol"` (ORDENES.md) y la luz de las personas ya viene de él.
- `alto` bajo (4–10) los agranda y entibia solos; `tamano` en grados si quieres otro. No cambies `rumbo` ni `alto` entre planos de la misma escena.
- En ciudad y campo, la luz y las sombras ya vienen del astro. En los demás lugares, coloca la luz principal en `lugar.astro.direccion`.
- El mar hace su camino de luz. Con luna llena se apagan parte de las estrellas y de la Vía Láctea.
- Para acercarse de verdad a la Luna (viaje, eclipse) hace falta una esfera: esto es solo el cielo. Imagen: NASA/Goddard Scientific Visualization Studio.

- El acabado de cámara (`crearAcabado`) no desenfoca este cielo.
- Sin luna, no ilumina la escena, y el agua no refleja la Vía Láctea.
- Los fondos pintados de Flash 3D (`fondo: { lugar, hora }`) siguen con su cielo 2D.
- Banco: `npm run fotos -- --proyecto=_pruebas/cielo_3d --pagina=banco --fotos="v:puro,v:espalda,v:sucio,v:medio,v:campo,v:ciudad,v:playa,v:fugaz"`.
