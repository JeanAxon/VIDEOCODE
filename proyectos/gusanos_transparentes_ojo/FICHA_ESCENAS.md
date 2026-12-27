# Ficha de escenas — `gusanos_transparentes_ojo`

- **Estilo:** Estudio 3D + POV (`estudio_3d` + `3d_con_rotulos_2d`) · **Modo:** pesado
- **Estado actual:** **Rediseño didáctico B06–B10 completado y verificado (2 pasadas en Colab, 12 fotos a tamaño completo abiertas).** Pendiente aprobación del dueño antes de `npm run cerrar` / render final. Respaldo previo: `20261226_113719_009_antes_rediseno_desprendimiento`.
- **Directrices del dueño aplicadas:**
  1. `globo_ocular_translucido` muestra siempre el ojo **visto desde afuera en corte limpio** (esclera blanco-marfil + corte gris claro `#c9d4e2` + **ribete delgado naranja de retina** + **retina interna ámbar-naranja viva** `#ffb469→#e86127→#b53f1c` + **gel vítreo celeste-agua con cáscara Fresnel** `#18beff/#9ef2ff` + nervio óptico retrasado a `-1.18*R` sin asomarse por la pared interna). Cero durazno sobre durazno, cero venas/gore.
  2. **Perfil lateral de corte en B06–B10 (`rotOjo.y = -1.24..-1.30`)** mostrando simultáneamente de izquierda a derecha: iris miel → gel vítreo celeste → brecha con filamento dorado elástico / chorro turquesa → grieta en herradura blanca-negra → cuña de líquido turquesa detrás → lámina orgánica curva de retina naranja despegándose → esclera blanca.
  3. **Empalmes continuos exactos:** `beat_05 → 06`, `06 → 07` (`pos(0.30,0.14,5.88)`, `lookAt(0.02,0.02,-0.06)`, `fov 40`), `07 → 08` (`pos(0.46,0.12,4.35)`, `lookAt(0.34,0.02,-0.22)`, `fov 38`), `08 → 09` (`pos(0.46,0.12,4.28)`, `lookAt(0.34,0.00,-0.22)`, `fov 38`).
  4. **Etiquetas SVG cortas ≥ 28 px (`guiasOjo` en `capaPOV.js`)** con `proyectar2D` actualizado (`camara.updateMatrixWorld(true)`): `GEL VÍTREO`, `RETINA`, `ANCLAJE`, `GEL SE ENCOGE`, `JALA LA RETINA`, `GRIETA`, `SIN DOLOR`, `LÍQUIDO`, `LÍQUIDO ATRÁS`, `RETINA DESPEGADA`, `JALÓN = DESTELLO` y flechas direccionales despejadas sin cruzar líneas.
  5. **Preservado sin cambios:** `beat_07` `unoDeSiete` (cero solape con `SE RASGA EN SILENCIO`), `beat_09` `abre: 0.96`, `beat_10` `relampagoLateral` bajo la insignia (WCAG-safe) y duraciones exactas de `audio_tiempos`.

## Piezas (`utileria/` y `piezas.json`)
| Pieza | Archivo | Estado | Notas |
|---|---|---|---|
| `globo_ocular_translucido` + `gel_vitreo_y_gusanos` | `utileria/globoOcularTranslucido.js` | ✅ Rediseñada | Ribete naranja en cortes (`cintaRet1/2`), retina ámbar-naranja viva, gel Fresnel celeste (`matGelRim`), anclaje dorado `#ffba08`, grieta herradura blanca-negra, chorro fino `crearTubo` que nace dentro del gel (+4 gotitas alargadas, cero bolitas/extremo cortado), bolsa turquesa plana, **lámina delgada mate tipo papel tapiz** (`crearGeometriaFlapPapel`, `roughness 0.90→0.96`, borde superior ondulado; oscurece a `#162030` mate en B09 P2, oculta con `laserSello > 0`), `obtenerPuntosGuia()` y nervio en `-1.18*R`. |
| `personaje_mateo` | `utileria/mateo.js` | ✅ Lista | `papa` con camisa ocre y ojos sin venas (`uVenas = 0`). |
| `gotero_oftalmico` | `utileria/goteroOftalmico.js` | ✅ Lista | Frasco gotero `LatheGeometry` con gota celeste (B02). |
| Escenarios base | `utileria/escenarios.js` | ✅ Lista | Cielo exterior, pared blanca mate y estudio ojo azul-pizarra. |
| Extras Tanda 3 | `utileria/tanda3Extras.js` | ✅ Verificada | Consultorio con suelo pizarra-teal, `emisor_laser_consultorio` grounded, sala familiar (sofá 3.28 m), padres con lentes 3D y `telefono_compartido` («3 SEÑALES»). |
| Capa POV + rótulos 2D | `utileria/capaPOV.js` | ✅ Rediseñada | Añadido `guiasOjo` (etiquetas ≥ 28 px + líneas guía + flechas direccionales) y `proyectar2D(vec3, camara)` con `updateMatrixWorld(true)` para precisión exacta al primer fotograma. Mantiene `tarjetasSenales`, `lluviaManchas`, `relampagoLateral`, `cortinaGris` y `alertaCambio`. |

## Beats (12/12 integrados en `proyecto.js` · 91.97 s)
| Beat | Duración | Recorrido / escenas | Empalme / estado |
|---|---|---|---|
| `beat_01` | 6.00 s | POV cielo → Mateo mirando arriba → dolly-out 3/4 globo (nuevo gel Fresnel + ribete naranja) | `01_2.75.jpg` verificado · ✅ |
| `beat_02` | 7.23 s | Mateo tallándose → gotero + gota externa en córnea → gelatina pulsante | `pos(0.88,0.24,4.46)` `rotY -0.60` · ✅ |
| `beat_03` | 8.53 s | Gel encogiéndose → grumos colágeno → haz de luz y sombras en retina | `pos(0.18,0.22,4.68)` `rotY -0.80` · ✅ |
| `beat_04` | 6.83 s | POV pared blanca (cronómetro 5 s + mira) → globo girando con inercia | `pos(0.36,0.48,4.55)` `rotY -0.66` · ✅ |
| `beat_05` | 8.00 s | POV cielo azul (24 puntitos + comparador) → capilares + glóbulos en retina | `pos(0.64,0.18,3.85)` `rotY -0.62` · ✅ |
| `beat_06` | 8.33 s | Mateo sereno → corte lateral completo (`rotY -1.24`, `z=5.88`) con `GEL VÍTREO`, `RETINA`, `ANCLAJE` | `06_7.8.jpg` · ✅ |
| `beat_07` | 8.53 s | Gel encogido + filamento dorado + flecha arriba → `1 DE CADA 7` → grieta en herradura | `07_2.9.jpg`, `07_5.3.jpg`, `07_7.6.jpg` · ✅ |
| `beat_08` | 7.50 s | Grieta calma (`SIN DOLOR`) → Mateo + calendario DÍA 1–3 → chorro y gotas `LÍQUIDO` | `08_1.2.jpg`, `08_7.jpg` · ✅ |
| `beat_09` | 8.67 s | `LÍQUIDO ATRÁS` + `RETINA DESPEGADA` (lámina orgánica curva que oscurece) → Mateo (`abre: 0.96`) → 3 tarjetas | `09_1.9.jpg`, `09_3.9.jpg` · ✅ |
| `beat_10` | 7.20 s | POV lluvia (#1) → `relampagoLateral` (#2 intacto) → tirón + destello (`JALÓN = DESTELLO`) | `10_3.5.jpg`, `10_5.5.jpg` · ✅ |
| `beat_11` | 7.20 s | POV cortina gris (#3) → consultorio láser grounded (sin flap sobrepuesto) → 14 puntos esmeralda | `11_3.9.jpg` verificado · ✅ |
| `beat_12` | 7.93 s | Ojo normal vs cambio brusco → sala familiar → zoom celular «3 SEÑALES» | Cierre 91.97 s · ✅ |

## Capturas verificadas (rediseño desprendimiento — pasada 3 de pulido en Colab)
- **Hojas y completas abiertas:** `salida/gusanos_transparentes_ojo/fotos/ultima/hoja.jpg`, `08_7.jpg`, `09_1.9.jpg`, `09_3.9.jpg`, `11_3.9.jpg` (más `01_2.75`, `06_7.8`, `07_2.9`, `07_5.3`, `07_7.6`, `08_1.2`, `10_3.5`, `10_5.5` de pasada 2).
- **Pulido aplicado en pasada 3:** línea de `LÍQUIDO` movida abajo (`y=928`) sin cruzar la flecha en `08_7.jpg`; `chorroLiquido` rehecho como tubo fino translúcido `crearTubo` naciendo dentro del gel (`z=+0.66*R`) con 4 gotitas alargadas; `retinaDespegada` convertida en lámina delgada mate tipo papel tapiz (`roughness 0.90→0.96`, bolsa turquesa plana atrás, cero brillo/huevo); `11_3.9.jpg` sigue limpia con `laserSello > 0`.
- **Detalle menor restante (no bloqueante):** en `09_3.9.jpg` la lámina mate `#162030` vira ligeramente a marrón-pizarra oscuro por el rebote cálido direccional, sin brillo plástico ni pérdida de lectura.
- **Siguiente paso:** mostrar `06_7.8.jpg`, `07_2.9.jpg`, `07_7.6.jpg`, `08_7.jpg`, `09_1.9.jpg` y `09_3.9.jpg` al dueño para aprobación visual antes de correr `npm run cerrar`.
