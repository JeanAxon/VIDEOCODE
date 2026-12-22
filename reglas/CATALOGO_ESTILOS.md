# Catálogo de Estilos Visuales — VIDEOCODE

> **Documento autogenerado.** Lo escribe `scripts/generar_catalogo_estilos.mjs` en cada `npm run mapa`. No editar a mano.
> Este catálogo resume los 4 estilos disponibles para que puedas pedir el estilo correcto según tu necesidad.

## 1. Resumen rápido: 4 estilos, 1 por necesidad

| Estilo | Tipo | Regla de referencia | Cuándo usarlo |
|---|---|---|---|
| **3D toon / cel-shaded** | 3D | `reglas/ESTILO.md` | Videos explicativos 3D, mecánica, ingeniería, objetos físicos, mundos con textura. |
| **2D editorial** | 2D | `reglas/DIRECCION_2D_EDITORIAL.md` | Videos cívicos, informativos, con personajes planos y metáforas visuales. |
| **Papel 2D Cinético de estudio** | 2D capas | `reglas/ESTUDIO_PAPEL2D.md` | Shorts verticales rápidos, subtítulos karaoke, ritmo cinético. |
| **Híbrido 2D + 3D** | Híbrido | `reglas/API_LIBRERIA.md` (§4, §5) | Escenas 3D de fondo con HUD, etiquetas, comparativas y barras de progreso 2D al frente. |
| **Fintech Vidrio Líquido (`fintech_vidrio`)** | 3D / Híbrido / Papel 2D | `motor/temas.js` + `libreria/estudioFintech.js` | Comerciales tech/banca, tarjetas metálicas 3D, apps en celular con Liquid Glass, DoF cine y motion blur. |

> **Cómo pedirlo:** declara el estilo explícitamente en `guion.json` o al agente. El motor valida que el beat use las librerías y reglas correspondientes.

## 2. Estilo 3D toon / cel-shaded

### 2.1 Qué es
Escenas 3D con sombreado toon (3 bandas discretas: sombra, medio, luz), contornos negros ink de 1.5–2 px, cámara ortográfica isométrica o perspectiva cinematográfica (FOV 32°–38°), y paleta hexadecimal exacta medida de referencias HD.

### 2.2 Regla de referencia
`reglas/ESTILO.md`

### 2.3 Paleta hexadecimal
| Elemento | Rol | Hex |
|---|---|---|
| Cielo / Fondo superior | Fondo atmosférico | `#91AAC0` |
| Césped base (iluminado) | Suelo principal | `#97BC67` |
| Contornos / Aristas (Ink) | Siluetas y bordes | `#141414` |
| Texto titular neutro | HUD superior estándar | `#161616` |
| Texto titular alerta | HUD superior énfasis | `#E5392E` |
| Texto detalle / Callout 3D | Etiquetas sobre escena | `#FFFFFF` |

### 2.4 Iluminación y sombreado
- Material base: `THREE.MeshToonMaterial` con `gradientMap` de 3 bandas discretas.
- Luz direccional principal (Sol): `#FFFDF5`, intensidad 1.35, posición diagonal superior izquierda/frontal.
- Luz ambiental/hemisférica: HemisphereLight("#DCE8F2", "#7A9A54", 0.72)
- `renderer.outputColorSpace = THREE.SRGBColorSpace` y `renderer.toneMapping = THREE.NoToneMapping`.

### 2.5 Cámara
- `THREE.OrthographicCamera` en vista isométrica / 3/4 picada (elevación 28°–38°).
- Sujeto en centro-bajo (40%–72% de la altura) para dejar la zona segura del titular (0%–22%).

### 2.6 Librerías recomendadas
| Módulo | Función principal |
|---|---|
| `@libreria/camara3d.js` | Atmósferas, encuadre y coreografía de cámara 3D. |
| `@libreria/mecanismos.js` | Engranajes, resortes, tuberías, válvulas (cel-shaded). |
| `@libreria/graficosDatos.js` | Barras 3D, pasteles piso, flujos de objetos arco. |
| `@libreria/fx.js` | Polvo impacto, lluvia, estallidos, anillos pulso, ondas alerta. |
| `@libreria/texturasCanvas.js` | Texturas lienzo, placas, sellos, tarjetas, piezas toon. |
| `@libreria/personajeBailando.js` | Personaje 3D articulado y bailando. |
| `@libreria/diagramas.js` | Flechas 3D y flujos curva. |
| `@libreria/madera.js`, `@libreria/cesped.js`, `@libreria/tornillo.js` | Texturas y piezas mecánicas. |

## 3. Estilo 2D editorial

### 3.1 Qué es
Videos verticales 2D explicativos con HyperFrames + GSAP. Una idea por beat, metáfora visual (no tarjetas de texto), personaje + escena + un dato, y sincronía con el audio.

### 3.2 Regla de referencia
`reglas/DIRECCION_2D_EDITORIAL.md`

### 3.3 Principios
1. Una idea por beat.
2. Metáfora visual, no tarjeta.
3. Personaje + escena + un dato.
4. Sincronía con el audio (golpes visuales en SFX o palabras clave).
5. Movimiento con significado.
6. Sistema compartido por bloques (tema por tramo del video).
7. Rigor: cero cifras inventadas.
8. La semántica manda: la imagen no contradice la narración.

### 3.4 Tabla de metáforas visuales
| La narración dice… | Usa esta metáfora |
|---|---|
| La culpa se traslada | Pelota "CULPA" que rebota entre personajes |
| Un recurso que no llega | Embudo → tuberías con válvulas que se cierran |
| Escasez | Estantería que se vacía frasco a frasco |
| Llamado a la acción | Teléfono + avioncito de papel hacia el avatar |

### 3.5 Reglas duras
- Duraciones: `.clip` interno igual a `data-duration` del host.
- Zona segura: `.zona-segura-v2` (x 44, y 196, 560×600); subtítulos en `.zona-subtitulos` (y 816–956).
- Tipografía: principal ≥ 40 px, secundaria ≥ 26 px, etiquetas ≥ 24 px.
- Determinismo: prohibido `Math.random()`, `Date.now()`, `performance.now()`.
- Sin recursos externos: fuentes y GSAP en `utileria/`, sin CDNs.
- Sin cifras inventadas (rotular "EJEMPLO ILUSTRATIVO").
- Variedad: no más de 2 beats seguidos con la misma estructura.

### 3.6 Utilería
| Módulo | Función |
|---|---|
| `utileria/personajes.js` | `window.PERSONAJES.<cargo>(opts)` — SVG de personajes planos. |
| `utileria/escenas.js` | `window.ESCENAS.<escena>(opts)` — escenas y props SVG. |
| `UtilEditorial` | `empujeCamara`, `golpe`, `transicionEntrada/Salida`, `subtitulos`, `hudCargos`. |

### 3.7 Temas CSS por bloque
`tema-crisis`, `tema-trampa`, `tema-cargos`, `tema-cierre` (definir bloques por proyecto).

## 4. Estilo Papel 2D Cinético de estudio

### 4.1 Qué es
Motor de 4 capas activas (fondo, medio, heroe, frente), 3 fases reales en segundos (Fase A entrada viva, Fase B transformación en `tBomba` + `crearFXPantalla`, Fase C vida continua hasta `duracion`). Transiciones X1–X6 sin corte visible, cámara K1–K9, subtítulos karaoke.

### 4.2 Regla de referencia
`reglas/ESTUDIO_PAPEL2D.md`

### 4.3 Flujo de producción
1. Guion + audio primero (`generar_audio.mjs`).
2. Alineación palabra por palabra (`anclas:palabras`).
3. Beats en `@libreria/papel2d` con `componerBeatPapel2D`.
4. Diseñar viendo (`ver_beats.mjs` cada 4–6 beats).
5. Masterización audio + render (`mezcla_pro.mjs --publicar`, `render_video.mjs`).

### 4.4 Reglas visuales (720×1280, 30 fps)
- Zonas seguras: titular y 64–236 · bomba y 240–340 · héroe x 36–674, y 290–856 · subtítulos y 872–960.
- Determinismo: prohibido `Math.random()`, `Date.now()`, `performance.now()`, `requestAnimationFrame`, CSS `transition`. Usa `hash01(semilla)` y `tramo(t, a, b, ease.xxx)`.
- Sincronía: golpe visual en [−0.10 s, +0.03 s] del SFX; titular asentado en ≤ 0.35 s; fotograma 0 nunca cubierto.
- Paletas: `PALETAS_ESTUDIO` (`pastel_turno`, `editorial_crema`, `editorial_oscuro`, `fintech_vivo`). Rota transiciones X1–X6 y cámara K1–K9 sin repetir dos seguidos.

### 4.5 API principal
| Función | Qué hace |
|---|---|
| `componerBeatPapel2D({...})` | Crea un beat con titular, bomba, subtítulos, cámara, transición y render. |
| `secuenciaTransiciones(indice, {paleta, semilla})` | `{ entra, sale }` rotando X1–X6 sin repetir consecutivos. |
| `camaraCapas(esc, p, durSeg, {...})` | Cámara por capas con parallax real y catálogo K1–K9. |
| `transicionBeat(papel, p, durSeg, {entra, sale})` | Transiciones cinéticas X1–X6. |
| `crearTitular(...)`, `crearBomba(...)`, `crearSubtitulos(...)` | Sistema tipográfico cinético con auto-ajuste a zona segura. |

### 4.6 SFX compartidos (38 en `libreria/audio/sfx/`)
`bomba_riser_hit`, `barrido_papel`, `rasgado_ticket`, `sello_goma`, `pagina_voltea`, `puerta_boveda`, `tictac_reloj`, `tecla_maquina`, `odometro_rodar`, `glitch_error`, `hielo_crujir`, `tachon_marcador`, `solari_flip`, `succion_boveda`, `confeti_pop`, `moneda_cae`, `whoosh_corto`, `latido_grave`.

## 5. Estilo Híbrido 2D + 3D

### 5.1 Qué es
Escena 3D de fondo con overlays y HUD en 2D al frente. Útil para mostrar un objeto 3D con etiquetas, comparativas, barras de progreso o indicadores 2D sin salir del mundo 3D.

### 5.2 Regla de referencia
`reglas/API_LIBRERIA.md` (§4 `@libreria/estadoEscena.js`, §5 `@libreria/camara3d.js`, §6 `@libreria/fxPantalla.js`, §7 `@libreria/capas2d.js`)

### 5.3 Jerarquía zIndex
| Capa | zIndex | Uso |
|---|---|---|
| `papel2d` / `capas2d` | 5000 | Editoriales 2D sobre la escena. |
| `fxPantalla` | 5600 | Efectos de pantalla (flash, vigneta, líneas impacto). |
| `HUD` | 9999 | Titular, etiquetas 3D proyectadas, zona segura. |

### 5.4 Módulos clave
| Módulo | Función en híbrido |
|---|---|
| `@libreria/estadoEscena.js` | `crearGestorEscena` para gestionar escena 3D + overlays 2D/híbridos de forma idempotente. |
| `@libreria/capas2d.js` | `crearCapa2D()` con 4 editoriales: ficha, comparativa, barra progreso, indicador paso. |
| `@libreria/fxPantalla.js` | `crearFXPantalla` con `flash`, `vigneta`, `barrasCine`, `lineasImpacto`, `whipPan`, `desaturarCanvas`, `insigniaLateral`. |
| `@libreria/zonaSegura.js` | `validarCajaSegura`, `ajustarTextoZona`, `proyectarEtiquetaSegura` para etiquetas 3D proyectadas a pantalla. |

### 5.5 Ejemplo de uso
```js
const g = crearGestorEscena(ctx, { clave: 'gestorEscena', construir: (c, gs) => ({
  caja3d: gs.registrar('caja3d', miCaja3d, { agregarAEscena: true }),
  capa2d: gs.registrarOverlay('capa2d', crearCapa2D())
}) });
```

## 6. Presets de entorno 3D (`@motor/escenaBase.js` → `PRESETS_ENTORNO`)

| Preset | Uso sugerido |
|---|---|
| `exterior_sol` | Escenas al aire libre con sol. |
| `tormenta` | Escenas dramáticas/nubladas. |
| `estudio_claro` | Escenas de estudio con luz clara. |
| `estudio_oscuro` | Escenas de estudio con luz oscura. |
| `maqueta_diorama` | Dioramas 3D tipo maqueta. |
| `blueprint_luminoso` | Estilo plano técnico/luminoso. |
| `clay_mate` | Estilo arcilla mate. |
| `estudio_fintech` | Estudio oscuro comercial con DoF 32 muestras, bloom selectivo y grano cine. |

También acepta configuración personalizada: { fondoHex, luzSolIntensidad, luzSolColor, luzHemiIntensidad, mostrarCesped }.

## 7. Tabla de decisión rápida

| ¿Qué necesitas? | Estilo recomendado | Regla |
|---|---|---|
| Explicar un mecanismo 3D (válvula, engranaje, tubería) | 3D toon / cel-shaded | `reglas/ESTILO.md` |
| Video cívico/informativo con personajes planos | 2D editorial | `reglas/DIRECCION_2D_EDITORIAL.md` |
| Short vertical rápido con subtítulos karaoke | Papel 2D Cinético | `reglas/ESTUDIO_PAPEL2D.md` |
| Escena 3D con HUD, etiquetas o barras 2D al frente | Híbrido 2D + 3D | `reglas/API_LIBRERIA.md` |
| Objeto 3D con texturas realistas (madera, metal, tejido) | 3D toon + mundo vivo | `reglas/ESTILO.md` §7 |
| Cámara que orbita o hace dolly alrededor de un sujeto | 3D toon | `reglas/ESTILO.md` §5 |
| Transiciones cinéticas entre beats 2D | Papel 2D Cinético | `reglas/ESTUDIO_PAPEL2D.md` |
| Apps bancarias, tarjetas 3D, notificaciones Liquid Glass y óptica cine | Fintech Vidrio Líquido (`tema: "fintech_vidrio"`, `postProceso: "optica_cine"`) | `libreria/estudioFintech.js` + `libreria/vidrioLiquido.js` |
| Enjambres físicos, desintegración en fragmentos 3D, estelas luminosas, splines C2 y match-cuts | VFX y Movimiento Cinematográfico | `libreria/vfxMovimiento.js` + `motor/camaraPlanos.js` |

## 8. Cómo añadir un nuevo estilo

1. Crea `reglas/ESTILO_<NOMBRE>.md` con: qué es, regla de referencia, paleta, cámara, librerías recomendadas y tabla de decisión.
2. Ejecuta `npm run mapa` para que este catálogo se regenere automáticamente.
3. Si el estilo usa módulos nuevos de `libreria/`, añádelos a la sección correspondiente de este catálogo.
4. No modifiques estilos existentes hasta validar el nuevo en un proyecto piloto.

---

*Generado automáticamente por `scripts/generar_catalogo_estilos.mjs` en cada `npm run mapa`.*
*Fuentes: `reglas/ESTILO.md`, `reglas/DIRECCION_2D_EDITORIAL.md`, `reglas/ESTUDIO_PAPEL2D.md`, `reglas/API_LIBRERIA.md`, `reglas/API_MOTOR.md`.
