# Contrato de API — Motor VIDEOCODE v1.0

Referencia rápida y exacta de todas las funciones exportadas en `motor/` para escribir proyectos y beats 100% deterministas (720×1280, 30 fps) sin necesidad de releer el código fuente. Para las primitivas componibles de `@libreria/*` (`zonaSegura`, `ritmo`, `estadoEscena`, `camara3d`, `fxPantalla`, `texturasCanvas`, `capas2d`, `fx`, `papel2d`), consulta [reglas/API_LIBRERIA.md](API_LIBRERIA.md).

---

## 0. Organización, alias y manifiestos

La raíz del repositorio es también la raíz de Vite (`vite.config.mjs`). Los módulos se importan con alias, sin depender de la profundidad del archivo:

| Alias | Directorio real | Uso |
|---|---|---|
| `@motor/...` | `motor/...` | Núcleo determinista: escena, materiales, HUD y timeline. |
| `@libreria/...` | `libreria/...` | Primitivas componibles 3D/2D/Papel 2D (ver cheat-sheet en [reglas/API_LIBRERIA.md](API_LIBRERIA.md) y `libreria/catalogo.json`). |
| `@proyectos/...` | `proyectos/...` | Proyectos. Los scripts CLI acceden por HTTP, no suelen necesitarlo. |

Estructura de un proyecto activo:

```text
proyectos/<nombre>/
├── index.html          ← entrypoint fijo; carga ./proyecto.js
├── proyecto.js         ← imports @motor/... y ./beats/beat_XX.js
├── proyecto.json       ← manifiesto para la futura interfaz gráfica
├── beats/
│   └── beat_XX.js      ← imports @motor/..., @libreria/..., ./beat_YY.js
└── utileria/           ← sólo si el proyecto tiene utilería propia
    └── propEspecifico.js
```

- **Beats:** todos los `beat_*.js` viven en `beats/`. Desde un beat, sus hermanos se importan con `./beat_XX.js`; desde `proyecto.js`, con `./beats/beat_XX.js`.
- **Librería vs. utilería:** `libreria/` contiene únicamente los 7 módulos reutilizables. La utilería de un solo guion vive en `proyectos/<nombre>/utileria/` y se importa desde los beats con `../utileria/<archivo>.js`.
- **Pruebas históricas:** `proyectos/_pruebas/prueba_01/` y `proyectos/_pruebas/prueba_02/`. En los CLI se pasa `--proyecto=_pruebas/prueba_01` (o `_pruebas/prueba_02`), porque la URL se construye como `/proyectos/<proyecto>/index.html`.
- **`proyecto.json`:** manifiesto con `{ id, titulo, descripcion, resolucion: { ancho, alto }, fps, duracionSeg, estado, beats: [{ id, archivo, duracionSeg, titulo }] }`. `archivo` es relativo a la raíz del proyecto (p. ej. `beats/beat_01.js`). Lo consumirá la interfaz gráfica; los CLI actuales siguen leyendo el timeline desde el navegador.

---

## 1. `motor/escenaBase.js`

### Constantes y utilidades
- `ANCHO_BASE = 720`, `ALTO_BASE = 1280`
- `PRESETS_ENTORNO`: `"exterior_sol"`, `"tormenta"`, `"estudio_claro"`, `"estudio_oscuro"`
- `easing`: `{ lineal, easeOutCubic, easeInOutCubic, easeOutBack, easeOutBounce }`
- `progresoTramo(t, inicio, fin, curva = easing.lineal) -> number [0..1]`
- `mezclar(a, b, f) -> number`
- `crearPlanoCorte(normalVec3, constante = 0) -> THREE.Plane` (compatible con `material.clippingPlanes = [plano]`; `localClippingEnabled` está activo por defecto).

### `crearEscenaBase(opciones = {})`
- **Parámetros:** `{ contenedor, ancho = 720, alto = 1280, colorFondo = PALETA.cespedBase, frustumAltura = 10, grosorContorno = 1.35 }`
- **Retorna:** `{ escena, camara, rigCamara, renderizador, compositor, luzSol, luzHemisferica, paseContornos, ancho, alto, configurarEntorno, crearPlanoCorte, renderizar, registrarBucle }`
- **Métodos clave:**
  - `rigCamara.posicion` (`Vector3`), `rigCamara.objetivo` (`Vector3`, defecto `(0, 1.15, 0)`), `rigCamara.zoom` (`number`).
  - `rigCamara.aplicar()`
  - `rigCamara.derivaSutil(t, intensidad = 1.0)` — micro-vida determinista en posición y zoom.
  - `rigCamara.interpolar(estadoA, estadoB, factor)`
  - `configurarEntorno(presetOObjeto)` — acepta un string de preset (`"exterior_sol"`, `"tormenta"`, `"estudio_claro"`, `"estudio_oscuro"`) o `{ preset?, fondoHex?, luzSolIntensidad?, luzSolColor?, luzHemiIntensidad?, mostrarCesped? }`.
  - `registrarBucle(fnActualizar, { diferirListo = false } = {})` — expone `window.irAFrame(frame, fps)` y marca `window.__VIDEOCODE_LISTO__ = true` (cuando `diferirListo: true`, espera a que `crearTimeline` termine de cargar `audio_tiempos.json`).

```js
base.configurarEntorno('estudio_oscuro');
// o personalizado:
base.configurarEntorno({ fondoHex: 0x20252b, luzSolIntensidad: 1.4, mostrarCesped: false });
```

---

## 2. `motor/materiales.js`

- `PALETA`: constantes hexadecimales oficiales (`cielo`, `cespedBase`, `cespedSombra`, `cespedBrizna`, `maderaClara`, `maderaMedia`, `maderaOscura`, `contorno`, `textoNegro`, `textoRojo`, `textoBlanco`).
- `crearAleatorio(semilla = 1337) -> () => number` — PRNG Mulberry32 determinista `[0, 1)`.
- `obtenerMapaGradienteToon() -> THREE.DataTexture` — gradiente de 3 bandas discretas (`NearestFilter`).
- `crearMaterialToon(colorHex, texturaOpcional = null, opcionesExtra = {}) -> THREE.MeshToonMaterial`
- `crearMaterialFantasma(colorHex, opacidad = 0.28, opcionesExtra = {}) -> THREE.MeshToonMaterial` — semitransparente Rayos X (`depthWrite: false`, `DoubleSide`).
- `agregarAristasNegras(malla, { anguloUmbral = 25, color = PALETA.contorno, opacidad = 1.0 }) -> THREE.LineSegments`

```js
const matCarcasa = crearMaterialFantasma(0xdbeafe, 0.26);
const carcasa = new THREE.Mesh(geo, matCarcasa);
agregarAristasNegras(carcasa, { anguloUmbral: 30, opacidad: 0.4 });
```

---

## 3. `motor/hud.js`

### `crearHUD({ contenedor, ancho = 720, alto = 1280 })`
Capa HTML/SVG siempre en `z-index: 9999` (`isolation: isolate`, sin `mix-blend-mode`) por encima del `<canvas>` WebGL.
- `fijarTitular(texto, color = 'negro', opacidad = 1, desplazamientoY = 0, escala = 1)` — `color`: `'negro' | 'rojo' | 'blanco'`.
- `mostrarTitularPop(texto, color = 'negro', tDesdeEntrada = 1, duracionPop = 0.12)` — golpe seco (`0.88 → 1.0`, `easeOutBack`, opacidad instantánea).
- `limpiarEtiquetas3D()` — limpia las etiquetas SVG del frame.
- `etiqueta3D(posicion3D, texto, camara, { desfaseX = -110, desfaseY = 135, opacidad = 1 })` — proyecta `posicion3D` a pantalla con línea blanca y punto de anclaje.
- `alternarZonaSegura(activo?) -> boolean` — activa, desactiva o alterna la guía visual de zona segura (titular 0–22%, encuadre sujeto 40–72%, márgenes 6% y zona UI 78–100%). Oculta por defecto en renders deterministas.
- `estaZonaSeguraActiva() -> boolean` — consulta si la guía de zona segura está visible.

---

## 4. `motor/timeline.js`

### Prioridad de duraciones (sin doble escritura en `proyecto.json`)
`proyecto.json` es exclusivamente un manifiesto editable de configuración e intención; `generar_audio.mjs` nunca lo sobrescribe. Las duraciones reales se leen en este orden:
1. `salida/<id>/audio_tiempos.json` (fuente primaria tras generar audio; cargada automáticamente vía HTTP en navegador o inyectada por los scripts CLI).
2. `proyectos/<id>/proyecto.json` (solo respaldo cuando `audio_tiempos.json` aún no existe).
3. `beat.duracion` declarado en el archivo JS del beat.

### Funciones exportadas
- `sincronizarBeatsConTiempos(beats, tiemposAudio, manifiestoRespaldo = null)` — sincroniza duraciones priorizando `tiemposAudio.beats` y usando `manifiestoRespaldo.beats` como respaldo, escalando `tLocal` sin doble escalado.
- `sincronizarBeatsConProyecto(beats, manifiesto, tiemposAudio = null)` — alias retrocompatible que delega en `sincronizarBeatsConTiempos`.
- `cargarTiemposAudio(idProyecto) -> Promise<object | null>` — descarga `/salida/<idProyecto>/audio_tiempos.json` sin fallar si aún no existe.
- `crearTimeline(base, hud, beats, { fpsPorDefecto = 30, idProyecto?, tiemposAudio?, cargarTiemposAudio = true, urlAudioMezcla? })`:
  - **Forma de cada beat:** `{ id, duracion, preparar?(ctx), actualizar(ctx, tLocal, progreso) }`
  - **Propiedades de `ctx`:** `{ escena, camara, camaraRig, hud, configurarEntorno, crearPlanoCorte, objetos, fx, tGlobal, duracionTotal, beatActual, registrarFX(efecto) }`
  - Expone `window.__TIMELINE_INFO__` con `{ idProyecto, duracionTotal, fpsPorDefecto, fuenteTiempos, beats }`.
  - Expone `window.VIDEOCODE_CONTROL` y el puente bidireccional `window.postMessage` (canal `'videocode'`) para embeber `index.html` en un `<iframe>`:
    - `irATiempo(segundos)`
    - `irABeat(idBeat)`
    - `reproducir()` / `pausar()` (sincroniza con `/salida/<id>/mezcla.wav` en navegador interactivo sin alterar `window.irAFrame` de Playwright)
    - `alternarZonaSegura(activo?)`
    - `recargarBeat(idBeat, { forzarRecargaPagina? })` (hot-swap de `actualizar` preservando `tiempoActual`, o recarga con restauración automática de tiempo si cambió `preparar`)
    - `obtenerEstado()`
  - Emite eventos `postMessage` (`listo`, `tiempo`, `cambio_beat`, `estado`, `respuesta`, `error`) hacia `window.parent` y dispara `CustomEvent('videocode:evento')` en `window`.

```js
export const beatEjemplo = {
  id: 'beat_01',
  duracion: 3.0,
  preparar(ctx) { /* crear piezas en ctx.objetos y registrarFX */ },
  actualizar(ctx, tLocal, progreso) {
    ctx.configurarEntorno('exterior_sol');
    ctx.hud.mostrarTitularPop('MI TITULAR', 'negro', tLocal, 0.12);
  },
};
```

---

## 5. `libreria/madera.js` y `libreria/cesped.js` y `libreria/tornillo.js`

- `crearTexturaMadera({ ancho = 1024, alto = 256, semilla = 42, colorBase, colorVeta, colorVetaSuave, sello = null, relacionCara = null }) -> THREE.CanvasTexture`
- `crearVigaMadera({ largo = 4.2, alto = 0.52, profundidad = 0.52, semilla = 101, sello = null, perforaciones = [], nombre = 'viga_madera' }) -> THREE.Mesh`
  - `perforaciones`: arreglo de `{ tipo: 'cilindro'|'caja', x, y, z, radio, longitud, eje: 'x'|'y'|'z', segmentos, ancho, alto, profundidad }`.
- `crearCesped({ tamano = 48, cantidadBriznas = 420, radioDispersion = 14, semilla = 2026 }) -> THREE.Group` (nombre `'grupo_cesped'`, racimos de 3 hojitas instanciados).
- `ALTO_TORNILLO_BASE = 0.72`
- `crearGeometriaTornillo({ escala = 1.0, segmentos = 14 }) -> THREE.BufferGeometry`
- `crearMaterialTornillo(colorHex = 0x8f98a2) -> THREE.MeshToonMaterial`
- `crearTornillo({ escala = 1.0, color = 0x8f98a2, nombre = 'tornillo', conAristas = false }) -> THREE.Mesh`

---

## 6. `libreria/fx.js`

- `crearPolvoImpacto(posicion, tInicio, { cantidad = 7, duracion = 0.56, radioDispersion = 0.95, alturaMaxima = 0.14, radioEsfera = 0.16, perimetro = null, color = 0xf4f6ee, semilla = 707 })`
  - Retorna `{ grupo, actualizar(tGlobal) }`. Con `perimetro: { ancho, profundidad }` brota alrededor del borde inferior a ras de suelo sin tapar el sello.
- `crearLluviaObjetos(geometria, material, { cantidad = 60, tInicio = 0, ventanaAparicion = 1.6, alturaMin = 2.2, alturaMax = 3.4, radioX = 3.0, radioZ = 3.0, zonaExclusion = null, obstaculos = [], gravedad = 19.5, restitucion = 0.36, alturaSuelo = 0.11, escalaBase = 1.0, semilla = 909 })`
  - Retorna `{ malla, actualizar(tGlobal) }`. Aterriza acostado (`~90°`) y respeta `obstaculos: [{ minX, maxX, minZ, maxZ, altura }]`.
- `crearLluviaAgua({ cantidad = 90, area = 10, altura = 9, velocidad = 14, inclinacion = 0.14, longitudGota = 0.55, grosorGota = 0.018, color = 0xeef6ff, semilla = 515 })`
  - Retorna `{ malla, actualizar(tGlobal) }`. Trazos finos diagonales cel-shaded deterministas en `t`.

---

## 7. `libreria/diagramas.js`

- `crearFlecha3D({ origen, destino, colorHex = 0xe5392e, grosor = 0.08, longitudPunta = 0.32, radioPunta, segmentos = 16, nombre = 'flecha_3d' })`
  - Retorna `{ grupo, actualizar(origen, destino, escala = 1.0) }`.
- `crearFlujoCurva(puntosVec3, { colorHex = 0x38bdf8, cantidad = 24, radio = 0.08, velocidad = 0.35, forma = 'esfera'|'capsula', cerrado = false, nombre = 'flujo_curva' })`
  - Retorna `{ malla, curva, actualizar(tGlobal) }`.

```js
const flecha = crearFlecha3D({ colorHex: 0xe5392e, grosor: 0.07 });
ctx.escena.add(flecha.grupo);
flecha.actualizar({ x: 0, y: 1, z: 0 }, { x: 1.5, y: 1, z: 0 }, progreso);

const flujo = crearFlujoCurva(
  [{ x: -2, y: 0.5, z: 0 }, { x: 0, y: 1.2, z: 0 }, { x: 2, y: 0.5, z: 0 }],
  { colorHex: 0xfacc15, cantidad: 18, forma: 'capsula', velocidad: 0.4 }
);
ctx.escena.add(flujo.malla);
ctx.registrarFX(flujo);
```

---

## 8. Props de `escritorio_fiesta` (`proyectos/_pruebas/escritorio_fiesta/utileria/` + `libreria/`)

- `proyectos/_pruebas/escritorio_fiesta/utileria/oficina.js` — `crearEntornoOficina({ semilla = 404 })`
  - Diorama de oficina en L sin techo (piso de duela cálida clara, 2 paredes mate, zócalo, ventana cielo/noche, cuadro minimalista y maceta con planta toon).
  - Retorna `{ grupo, cambiarModoFiesta(activo) }`.
- `proyectos/_pruebas/escritorio_fiesta/utileria/escritorio.js` — `crearEscritorioElegante({ largo = 3.2, ancho = 1.6, alto = 1.35 })`
  - Tablero nogal oscuro con capa de pintura laca revelable por plano de corte, patas metálicas negras mate, travesaño inferior y 4 escuadras con orificios alineados para `@libreria/tornillo.js`.
  - Retorna `{ grupo, partes: { tablero, patas, escuadras, posicionesTornillos }, planoCortePintura, actualizarPintado(progreso0a1), alturaSuperficie }`.
- `proyectos/_pruebas/escritorio_fiesta/utileria/rodillo.js` — `crearRodilloPintura({ colorPintura = 0x1e4d5c })`
  - Rodillo toon con mango ergonómico, varilla doblada metálica y cilindro con pintura.
  - Retorna `{ grupo, cilindro, actualizarBarrido(progreso, tableroBounds) }`.
- `libreria/bolaDisco.js` — `crearBolaDisco({ radio = 0.42, cantidadReflejos = 65, semilla = 808 })`
  - Cable colgante, esfera con mosaicos especulares, 5 haces cónicos fantasma y `InstancedMesh` de reflejos proyectados sobre paredes, piso y escritorio.
  - Retorna `{ grupo, actualizar(tGlobal, intensidadFiesta0a1) }`.
- `libreria/personajeBailando.js` — `crearPersonajeBailando({ escala = 1.0 })`
  - Personaje femenino caricaturesco articulado (hombros, codos, caderas, rodillas, coleta) con baile determinista a ~120 BPM.
  - Retorna `{ grupo, actualizar(tLocal) }`.

---

## 9. Utilería de `ford_modelo_t` (`proyectos/ford_modelo_t/utileria/`)

- `proyectos/ford_modelo_t/utileria/fabricaFord.js` — `crearFabricaFord({ largoLinea = 18 })`
  - Diorama industrial de 1913 sin techo: piso de concreto claro (`0xcbc7bc`), pared trasera de ladrillo industrial desaturado con 4 ventanales altos en cuadrícula y placa vintage, banda transportadora central con rodillos y cadena móvil determinista (`alturaBanda = 0.22`), 2 pórticos metálicos con lámparas y grúa aérea con gancho animable.
  - Retorna `{ grupo, alturaBanda, largoLinea, gancho, actualizar(tGlobal, velocidad = 1.2), fijarAlturaGancho(y, x = 0), cambiarModoFiesta(activo) }`.
- `proyectos/ford_modelo_t/utileria/fordModeloT.js` — `crearFordModeloT({ escala = 1.0 })`
  - Ford Modelo T 1913 modular en gris carbón (`0x2e323a`), detalles de latón dorado (`0xd4a63a`) y ruedas de 12 radios de madera (`0xb67b46` con `@libreria/madera.js`), orientado hacia `+X` con neumáticos apoyados exactamente en `y = 0`.
  - Expone 11 subgrupos en `partes` (`chasis`, `ejeDelantero`, `ejeTrasero`, `motor`, `radiador`, `volante`, `ruedas` [4], `carroceria`, `guardafangos`, `faros`, `capota`), cada uno con `userData.posicionFinal`, su copia translúcida en `fantasmas` (`crearMaterialFantasma`) y mapa `posicionesFinales`.
  - Retorna `{ grupo, partes, fantasmas, posicionesFinales, configurarEstadoArmado(listaPartesVisibles), girarRuedas(anguloRad) }`.
- `proyectos/ford_modelo_t/utileria/ensamblajeChica.js` — `crearChicaDespiezada({ escala = 1.0 })`
  - Versión despiezada en 5 subgrupos ensamblables (`piernas`, `vestidoTorso`, `brazoIzq`, `brazoDer`, `cabezaColeta`) con la misma estética, colores, proporciones y origen (`y = 0`) de `@libreria/personajeBailando.js` para intercambio invisible en el beat 18.
  - Retorna `{ grupo, partes, fantasmas, posicionesFinales, configurarEstadoArmado(listaPartesVisibles) }`.

---

## 10. Scripts CLI, QA, Snapshots y Contexto IA (`scripts/`)

Los scripts leen las duraciones reales desde `salida/<proyecto>/audio_tiempos.json` y usan `proyectos/<proyecto>/proyecto.json` solo como respaldo cuando `audio_tiempos.json` aún no existe. Los 4 comandos principales (`generar_audio.mjs`, `render_preview.mjs`, `auditoria_qa.mjs`, `render_video.mjs`) aceptan `--json-progreso` para emitir líneas `@@PROGRESO@@ {...}` por `stdout`.

```powershell
# Audio incremental por beat (caché SHA-256 en salida/<id>/cache_audio/)
npm run audio -- --proyecto=ruedas_tren_v2 --json-progreso
npm run audio -- --proyecto=ruedas_tren_v2 --forzar

# Hoja de contactos de todo el proyecto o de un beat
node scripts/render_preview.mjs --proyecto=ruedas_tren_v2 --json-progreso
node scripts/render_preview.mjs --proyecto=ruedas_tren_v2 --beat=beat_07

# Auditoría QA estructurada (genera salida/<id>/qa_resultados.json)
node scripts/auditoria_qa.mjs --proyecto=ruedas_tren_v2 --json-progreso

# Video MP4 completo o de un solo beat
node scripts/render_video.mjs --proyecto=ruedas_tren_v2 --json-progreso
node scripts/render_video.mjs --proyecto=ruedas_tren_v2 --beat=beat_07

# Snapshots seguros (respalda guion.json, proyecto.json, proyecto.js, utileria/, beats/)
node scripts/snapshots.mjs crear --proyecto=ruedas_tren_v2 --etiqueta=antes_ia
node scripts/snapshots.mjs listar --proyecto=ruedas_tren_v2
node scripts/snapshots.mjs restaurar --proyecto=ruedas_tren_v2 --snapshot=<carpeta>

# Paquete de contexto compacto por beat para edición con IA
node scripts/contexto_beat.mjs ruedas_tren_v2 beat_07

# Reporte legible a partir de las métricas
node scripts/reporte_proyecto.mjs --proyecto=ruedas_tren_v2
```

Rutas de salida (siempre bajo `salida/<proyecto>/`):

| Archivo | Generado por | Contenido |
|---|---|---|
| `salida/<proyecto>/cache_audio/<beat>.wav` | `generar_audio.mjs` | Voz individual cacheada por beat. |
| `salida/<proyecto>/cache_audio/hashes_audio.json` | `generar_audio.mjs` | Manifiesto de hashes SHA-256 (texto + voz + SFX). |
| `salida/<proyecto>/audio_tiempos.json` | `generar_audio.mjs` | Fuente única de verdad de duraciones reales por beat. |
| `salida/<proyecto>/mezcla.wav` | `generar_audio.mjs` | Mezcla final voz + música + SFX. |
| `salida/<proyecto>/preview.png` | `render_preview.mjs` | Hoja de contactos del proyecto. |
| `salida/<proyecto>/beats/<beat>_preview.png` | `render_preview.mjs --beat=<beat>` | Hoja de contactos de un beat. |
| `salida/<proyecto>/qa_resultados.json` | `auditoria_qa.mjs` | Resumen global de puertas QA y reglas por alcance. |
| `salida/<proyecto>/metricas_preview.json` | `render_preview.mjs` | Métricas de la vista previa. |
| `salida/<proyecto>/<proyecto>.mp4` | `render_video.mjs` | Vídeo completo. |
| `salida/<proyecto>/beats/<beat>.mp4` | `render_video.mjs --beat=<beat>` | Vídeo de un beat. |
| `salida/<proyecto>/metricas_video.json` | `render_video.mjs` | Métricas del vídeo (incluye `audioIncluido` y `archivoAudio`). |
| `salida/<proyecto>/reporte.md` | `reporte_proyecto.mjs` | Reporte legible. |

---

## 11. Audio incremental y sincronización

**Flujo completo:** `proyectos/<id>/guion.json` → `npm run audio -- --proyecto=<id>` → `salida/<id>/cache_audio/` + `hashes_audio.json` + `salida/<id>/mezcla.wav` + `salida/<id>/audio_tiempos.json` → `@motor/timeline` + `render_video.mjs`. `generar_audio.mjs` **nunca modifica** `proyectos/<id>/proyecto.json`; solo sintetiza los beats cuyo hash SHA-256 (texto + configuración de voz + parámetros SFX) haya cambiado (o todos con `--forzar`).

```powershell
npm run audio -- --proyecto=ruedas_tren_v2
node scripts/render_video.mjs --proyecto=ruedas_tren_v2                 # mux automático
node scripts/render_video.mjs --proyecto=ruedas_tren_v2 --beat=beat_01  # recorta el beat según audio_tiempos.json
node scripts/render_video.mjs --proyecto=ruedas_tren_v2 --mudo          # sin audio
```

Con `--beat=<id>` se recorta la pista con `tInicio` y `duracion` del beat desde `audio_tiempos.json` (respaldo `proyecto.json`); sin beat se muxea la mezcla completa con `-shortest`. `metricas_video.json` registra `audioIncluido` (boolean), `archivoAudio` (ruta relativa o `null`) y `fuenteTiempos`. El formato NDJSON de `--json` se conserva intacto.

**SFX de biblioteca (20):** `agua_chorro.wav`, `aire_ventilacion.wav`, `alerta_ping.wav`, `anillo_tintineo.wav`, `apriete_tuerca.wav`, `burbujas_gas.wav`, `cierre_feliz.wav`, `clank_metal.wav`, `click_ui.wav`, `disco_drop.wav`, `encaje_pvc.wav`, `impacto_suave.wav`, `leon_rugido.wav`, `llave_abrir.wav`, `pop_titulo.wav`, `rebote_agua.wav`, `sello_llenado.wav`, `succion_vacio.wav`, `vapor_silbido.wav`, `whoosh_entrada.wav`, en `libreria/audio/sfx/`. Para sobrescribir uno, coloca un `.wav` con el mismo nombre en `proyectos/<id>/audio/sfx/`; el proyecto tiene prioridad sobre la biblioteca.

**Regla para proyectos nuevos:** anima con **progreso normalizado (0..1)** del beat en lugar de segundos fijos (p. ej. `progresoTramo(progreso, 0.2, 0.6, easing.easeOutCubic)`). Así, si cambia una frase del guion y `npm run audio` recalcula `audio_tiempos.json`, la animación se adapta sola al nuevo `duracionSeg`.

---

## 12. Extensiones recientes (Dirección de arte, 3D+2D, Catálogos, Render incremental y Tokens)

* **Nuevos presets en `@motor/escenaBase.js` (`PRESETS_ENTORNO`):** además de `exterior_sol`, `tormenta`, `estudio_claro` y `estudio_oscuro`, están disponibles `maqueta_diorama`, `blueprint_luminoso` y `clay_mate`.
* **Micro-movimiento de cámara (`@motor/escenaBase.js`):** `aplicarMicroMovimientoCamara(ctx.rigCamara, progreso, { paneoX, respiroY, dollyZ, giroY })` — determinista y sin costo extra de render.
* **Nuevas primitivas `@libreria/*` (indexadas en `libreria/catalogo.json`):**
  * `@libreria/mecanismos.js`: `crearEngranaje`, `crearResorte`, `crearTuberiaCurva`, `crearValvula`.
  * `@libreria/capas2d.js`: `crearCapa2D()` con `crearTarjetaDato`, `crearBarraComparativa`, `crearMedidorCircular`, `crearInsigniaEstado`, `crearAnotacionFlechaSVG`.
* **Catálogo de audio (`libreria/audio/catalogo.json`):** en `guion.json` puedes usar `"voz": { "perfil": "narrador_principal" }` y `"musica": { "pista": "fondo_adictivo_v1" }` sin escribir rutas largas.
* **QA Fórmula Stupy Doo (`auditoria_qa.mjs`):** además de las 15 puertas, agrega `formula_stupy_doo` (`puntaje_100`, `modo_visual`, `palancas`, `curva_sfx`, `recomendaciones`).
* **Render incremental + gasto de tokens + limpieza:**
  * `node scripts/render_video.mjs --proyecto=<id> --incremental` cachea beats en `salida/<id>/cache_render/` y re-renderiza solo lo modificado.
  * Cada render genera/actualiza automáticamente `salida/<id>/gasto_tokens.md` y `gasto_tokens.json` (y `node scripts/registrar_tokens.mjs` suma gasto exacto por sesión/corrección).
  * `node scripts/limpiar_proyecto.mjs` (y el hook automático en `actualizar_mapa.mjs`) mantiene la raíz y `salida/` libres de `.log` y `.tmp`.

---

## 13. Óptica Cine, Reflejos PBR, Motion Blur y Curvas C2 (`escenaBase`, `camaraPlanos`, `postProceso`, `revisor`)

* **Preset de entorno PBR (`@motor/escenaBase.js`):** `estudio_fintech` activa automáticamente `entornoPBR: true` (mapa de entorno de estudio procedural vía `THREE.PMREMGenerator`), `sinContornos: true` y DoF de **32 muestras en espiral áurea** con `modoCine: true` (bloom selectivo + viñeta óptica + micro-grano determinista). También disponibles `base.configurarEntornoPBR(activo, opts)` y `base.configurarMotionBlur({ submuestras, obturador })`.
* **Render CLI (`scripts/render_video.mjs`):** soporta `--motion-blur` (4 submuestras), `--submuestras=1..16`, `--obturador=0.05..1.0` y `--aislar-red` (bloquea peticiones HTTP externas en Playwright). También configurable en `proyecto.json` con `"motionBlur": { "submuestras": 4, "obturador": 0.54 }`.
* **Tema y Post-proceso (`@motor/temas.js`, `@motor/postProceso.js`):** tema `"fintech_vidrio"` y preset `"optica_cine"`.
* **Curvas y continuidad (`@motor/camaraPlanos.js`):** `evaluarRelojVelocidad(nodos, t)` (time-remapping C2), `impulsoAmortiguado(t, t0, duracion)`, `calcularActitudOrganica(t, opts)`, `aplicarActitudCamara(camara, actitud, prof)`, `crearSplineC2(puntos)` y `proyectarPuenteEscena({ origenMundo, camaraOrigen, destinoMundo, camaraDestino, progreso })`.
* **Calibración en vivo (`@motor/revisor.js`):** `montarPanelOpticaEnVivo(base)` (se activa en navegador interactivo con `?controles=1` y exporta el JSON de óptica).
