# AVANCE — codigo_seis_numeros_v2

## Decisiones del dueño
- **2026-12-27:** Rehacer «El código de seis números» desde cero en **3D · modo Pesado** porque el guion anterior necesita mejoras, el tema es muy común en el canal y conviene construir objetos 3D reutilizables para la biblioteca.
- **2026-12-27:** Quién hace y quién revisa: `guion` = auto / auto; `imagenes` = auto / auto.
- **2026-12-27:** Estilo elegido: **Estudio 3D con rótulos** (`drama_persona`).
- **2026-12-27:** Todo en automático (`voz` = auto/auto, `publicacion` = auto/auto): entregar directo el video final sin pausas intermedias innecesarias.
- **2026-12-27:** Requisito clave de calidad: "asegurate de que los objetos mantenga la misma calidad de los que ya existen" (aprovechar al máximo la biblioteca 3D existente y construir cualquier objeto nuevo con el mismo nivel PBR/escultórico, y mejorar el fondo/luz nocturna de la sala para tono de tensión).
- **2026-12-28 (checkpoint):** 7/9 compuertas de `cerrar --solo-previo` en verde (`pre_vuelo`, `contraste`, `mezcla`, `visual`, `preview`, `ver_beats`, `qa` 36/36 con solo 2 alertas `beat_sfx_inicio`). Solo faltan `ritmo` (11 tramos `sin novedad > 3 s` en `beat_05`, `beat_06`, `beat_07`, etc.) y pulir los 6 `parece_otra_cosa` en `piezas` (`escenario_sala_nocturna`, `marco_foto_perfil`, `escenario_cuarto_madrugada`, `red_cadena_nodos`, `bandeja_correo_muerta`, `chip_sim_con_bandeja`) + nuevo juez ciego. El subagente `pro` se detuvo por límite de cuota (`429`, se restablece en ~1h52m).
