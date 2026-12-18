# Referencia Rápida `@libreria/*` — VIDEOCODE

> Cheat-sheet para agentes IA. Lee este archivo antes de programar beats en lugar de abrir `libreria/*.js`.
> **Reglas globales:** 720×1280 (9:16), 30 fps, español obligatorio, 0 `Math.random`/`Date.now`/`performance.now`.
> **Jerarquía `zIndex`:** `papel2d` / `capas2d` (`5000`) < `fxPantalla` (`5600`) < `HUD` (`9999`).

## 1. `@libreria/zonaSegura.js` — Bandas 720×1280 y anti-solape
- `ZONA_SEGURA`: `titular` (`y 64–236`), `bomba` (`y 240–340`), `heroe` (`x 36–674, y 290–856`), `etiquetas3D` (`x 110–560, y 340–900`), `subtitulos` (`y 872–960`); **prohibido Shorts**: `x > 674` o `y > 980`.
- `validarCajaSegura({ x, y, ancho, alto, banda = 'heroe', ancla = 'centro' })` → `{ ok, x, y, escalaSugerida, alertas }` *(registra correcciones en `window.__VIDEOCODE_ALERTAS_LAYOUT__`)*.
- `ajustarTextoZona({ texto, fs = 52, anchoMax = 624, altoMax = 160, maxLineas = 2, factorAncho = 0.64 })` → `{ lineas, fs, anchoEstimado, altoEstimado, ajustado }`.
- `resolverColisiones2D(cajas, { margen = 12, banda = 'heroe' })` · `proyectarEtiquetaSegura(ctx, vec3, texto, op, { desfaseX = -60, desfaseY = 95, banda = 'etiquetas3D', evitarColision = true })`.
```js
proyectarEtiquetaSegura(ctx, nodo.position, 'FUSIBLE 15A', ventanaOpacidad(progreso));
```

## 2. `@libreria/ritmo.js` — Tiempo, sincronía `ANCLAS` y entradas
- `ventanaOpacidad(p, { inicio = 0.12, fin = 0.88, rampaIn = 0.08, rampaOut = 0.08, curvaIn, curvaOut })` → `[0..1]`.
- `pulso(p, { inicio = 0, duracion = 0.25, curva })` · `escalonar(i, total, p, { inicio = 0.05, fin = 0.75, solape = 0.45, curva })` · `oscilacion(t, { frecuencia = 2, amplitud = 1, fase = 0, semilla = 0 })`.
- `crearSincronizadorAnclas(ANCLAS, idONum)` → `{ id, A, duracion, tBomba, sfx(nombre, respaldo, i), sfxOrdenado(i, respaldo), palabra(txt, occ), ventanaPalabra(txt, opts) }`.
- `aplicarEntrada3D(obj3D, p, { tipo = 'pop'|'caida'|'deslizar'|'giro'|'escala', direccion, distancia, escalaBase, posicionBase, curva })`.
- `aplicarEntrada2D(obj2D, p, { tipo = 'pop'|'deslizar'|'sello'|'rebote', direccion, distancia, x, y, s, r, curva })`.
```js
const S = crearSincronizadorAnclas(ANCLAS, 5);
aplicarEntrada3D(pieza, escalonar(i, 4, progreso), { tipo: 'caida', distancia: 1.8 });
```

## 3. `@libreria/papel2d/index.js` — Motor Papel 2D Cinético (`zIndex: 5000`)
- `componerBeatPapel2D({ numero, id, anclas, fondo, velos, titular, bomba, subtitulos = true, camara, transicion, construir, render, semilla = 1 })`: cualquier bloque (`titular`, `bomba`, `velos`, `subtitulos`, `camara`, `transicion`) acepta `false` (omitir), objeto declarativo o función dinámica.
- `montarVelosProtectores(esc.ui.velos, { color = '#0C0E13', opacidadSup = 0.92, opacidadInf = 0.85, altoSup = 248, yInf = 855, yInfPleno = 1030 })`: monta `velo-sup` y `velo-inf` en `ui.velos` (`zIndex: 15`, encima de `fondo/medio/heroe/frente` y debajo de `titular/bomba/subtitulos`; nunca en `capas.medio` y sin prefijo `crear*`).
- **Curvas expresivas deterministas (`fx2d.js`):** además de `ease` (`lineal`, `out`, `in`, `inOut`, `back`, `rebote`, `expoOut`, `elastico`, `anticipar`), exporta `anticiparSalida(p, fuerza = 0.14)` (`p ∈ [0,1] → 0..1` con retroceso breve inicial), `llegadaConPeso(p, rebote = 0.12)` (`p ∈ [0,1] → 0..1` con overshoot y asentamiento suave) y `respirarSutil(t, periodo = 2.4, amplitud = 1)` (senoidal para *holds*; `anticiparSalida` y `llegadaConPeso` también disponibles en `ease`).
- `secuenciaTransiciones(indice0Based, { paleta, semilla = 1 })` → `{ entra, sale }` rotando `X1–X6` (`X6_INICIAL` en `0`) sin repetir consecutivos.
- **Plano secuencia y avatar en primer plano (`planoSecuencia2d.js`, `avatarAutor.js`):**
  - `crearAvatarAutorEstilizado(padre, paleta?, { primerPlano = true })` → `{ el, poner, actualizar({ x, y, s, t, dir, caminando, focoX, focoY, senalar, modo, hablando, pulsoBomba, inerciaViaje, op }) }` (sombrero de copa, monóculo, bigote, chaleco esmeralda, corbatín, puntero con destello, parpadeo, lip-sync y `drop-shadow` 2.5D para montarse sobre la explicación).
  - `PALETAS_PINTURA_AZUL_VERDE` (6 actos llamativos azul/verde), `crearFondoPinturaFluida(padre, { zIndex = 5, veloTitular = true })`, `crearPlanoSecuencia2D({ totalBeats, ordenViaje?, durViajeMitad = 0.36 })` → travelling real de cámara sin cortinillas con empate exacto al píxel en `u = 0.5`.
- `crearTexto`, `crearTitular` y `crearBomba` ya aplican auto-ajuste (`ajustarTextoZona` con `anchoMax: 608`, `factorAncho: 0.74` en `crearTitular` para garantizar `<= 620 px` sin invadir `x < 40` ni `x > 680`) y clamp a `ZONA_SEGURA` (`validarZona = true`; usar `false` solo en casos explícitos).
```js
export const beat03 = componerBeatPapel2D({
  numero: 3, anclas: ANCLAS, fondo: C.menta,
  titular: { texto: 'NO ES EL BANCO', palabraAcento: 'BANCO', colorAcento: C.rojo },
  bomba: { texto: '0 % RIESGO', fondo: C.verde },
  construir({ capas }) { return { doc: crearDocumento(capas.heroe, { titulo: 'AVAL' }) }; },
  render(o, t, { tBomba }) { aplicarEntrada2D(o.doc, tramo(t, 0.1, 0.5), { tipo: 'sello', y: 560 }); },
});
```

## 3b. `@libreria/papel2d/graficos2d.js` — Gráficos de datos declarativos
- `crearGrafico(padre, spec)` despacha por `spec.tipo`: `'venn' | 'embudo' | 'cascada' | 'pendiente' | 'lineaTiempo'` (alias: `waterfall→cascada`, `slope→pendiente`, `timeline→lineaTiempo`). Fábricas individuales: `crearVenn`, `crearEmbudo`, `crearCascada`, `crearPendiente`, `crearLineaTiempo`.
- Spec común: `{ tipo, titulo?, fuente?, formato?: 'dinero'|'porcentaje'|'miles', colores?, datos, ancho = 600, alto = 440 }`. Todo el objeto conserva `poner()` de Papel 2D y suma `actualizar(p, { foco = -1, tSeg = 0 })`: `p` [0..1] manda la entrada escalonada por dato, `foco` atenúa el resto al 35 %, `tSeg` alimenta el pulso vivo de Fase C. Vista previa real: `proyectos/_pruebas/demo_graficos2d/` (un tipo cada 3 s).
- Datos por tipo: **venn** `[{ etiqueta, valorTexto?|valor? }, { … }, { etiqueta: 'AMBOS' }]` (el 3.º es la intersección); **embudo** `[{ etiqueta, valor }]` descendente (el 1.º es el total); **cascada** `[{ etiqueta, valor (±) }]` con cierre opcional `{ etiqueta, valor, esTotal: true }`; **pendiente** `[{ etiqueta, desde, hasta, desdeTexto?, hastaTexto?, color? }]` + `etiquetaDesde`/`etiquetaHasta`; **lineaTiempo** `[{ fecha, etiqueta }]` cronológico (hitos alternados arriba/abajo).
- `CATALOGO_GRAFICOS` + `sugerirGrafico(texto)` → `{ tipo, frase } | null`: sugiere el gráfico según la palabra gatillo de la frase («se superponen»→venn, «solo quedan»→embudo, «se descompone»→cascada, «antes/después»→pendiente, años/«primero»→lineaTiempo). Determinista, sin IA; úsalo al elegir el gráfico de un beat en `esqueleto:beat`.
```js
const grafico = crearGrafico(capas.heroe, {
  tipo: 'cascada', titulo: '¿A DÓNDE SE VA?', fuente: 'INEC 2026', formato: 'dinero',
  datos: [
    { etiqueta: 'Sueldo', valor: 1000 }, { etiqueta: 'Renta', valor: -420 },
    { etiqueta: 'Te queda', valor: 580, esTotal: true },
  ],
});
grafico.poner({ x: 360, y: 578, op: 1 });
grafico.actualizar(progreso, { foco: 1, tSeg: t });
```

## 4. `@libreria/estadoEscena.js` — Escena 3D + overlays híbridos
- `descartarObjeto3D(obj3D, { descartarTexturas = true, removerDePadre = true })`.
- `crearGestorEscena(ctx, { clave = 'gestorEscena', construir, alReiniciar })` *(idempotente en `ctx.objetos[clave]`)* → `{ registrar(nombre, recurso, opts), registrarOverlay(nombre, ov), agregarTemporal(obj3D), obtener(nombre), reiniciar(ctx), mostrarSolo(nombres), mostrar(nombres, vis), destruir() }`.
- `reiniciar()` descarta temporales, restaura transforms/cortes, limpia `ctx.hud.limpiarEtiquetas3D()` y auto-oculta overlays registrados + `ctx.objetos.{papel, fxPantalla, capa2d, capas2d, tarjetas2d, fxVisual, editorial}`.
```js
const g = crearGestorEscena(ctx, { construir: (c, gs) => ({ caja: gs.registrar('caja', miCaja, { agregarAEscena: true }) }) });
g.reiniciar(ctx); g.mostrarSolo(['caja']);
```

## 5. `@libreria/camara3d.js` — Atmósferas y coreografía 3D
- `ATMOSFERAS_3D`: `estudio_claro`, `estudio_oscuro`, `tecnico`, `alerta`, `calido`, `verde_mate`, `noche`, `exterior_sol`.
- `aplicarAtmosfera(ctx, presetOConfig, { suelos, intensidadSol, intensidadHemi, fondoHex, niebla })`.
- `fijarCamara3D(ctx, { pos, objetivo, zoom, deriva = 0.45 })` · `moverCamara3D(ctx, { desde, hasta, progreso, curva, deriva = 0.5, micro })`.
- `coreografiaCamara3D(ctx, { tipo, progreso, tLocal, pos, objetivo, zoom, intensidad = 1, direccion = 1, tImpacto = 0.4, semilla = 1 })` · tipos: `dolly`, `orbita`, `paneo`, `zoomImpacto`, `sacudida`, `respiracion`.
```js
aplicarAtmosfera(ctx, 'calido', { suelos: [suelo] });
coreografiaCamara3D(ctx, { tipo: 'orbita', progreso, pos: [4, 4, 8], objetivo: [0, 1, 0], zoom: 1.08 });
```

## 6. `@libreria/fxPantalla.js` — Efectos de pantalla (`zIndex: 5600`)
- `crearFXPantalla(contenedor = null, { id = 'fx-pantalla-videocode', zIndex = 5600, ctx = null })`: al pasar `{ ctx }` se enlaza en `ctx.objetos.fxPantalla` para limpieza automática en `gestor.reiniciar()`.
- Métodos: `ocultarTodo()` *(restaura `canvas.style.filter` y `transform`)*, `flash(p, opts)`, `vigneta(int, opts)`, `barrasCine(p, opts)`, `lineasImpacto(p, opts)`, `whipPan(p, opts)`, `desaturarCanvas(int, opts)`, `insigniaLateral(txt, p, opts)` *(acotada a `ZONA_SEGURA`)*.
```js
const fx = crearFXPantalla(null, { ctx });
fx.flash(progreso, { inicio: 0.4, duracion: 0.08 }); fx.insigniaLateral('CASO REAL', progreso);
```

## 7. `@libreria/texturasCanvas.js`, `@libreria/fx.js` y `@libreria/capas2d.js`
- **`texturasCanvas.js`**: `crearTexturaLienzo(w, h, dibujar)`, `trazarRectRedondeado(c, x, y, w, h, r)`, `crearTexturaPlaca(opts)`, `crearTexturaSello(opts)`, `crearTexturaTarjeta(opts)`, `crearPiezaToon(geo, colorHex, opts)`.
- **`fx.js`**: existentes (`crearPolvoImpacto`, `crearLluviaObjetos`, `crearLluviaAgua`) + nuevos `{ grupo, actualizar(...), ocultar() }`:
  - **Usan `progreso [0..1]`:** `crearAnilloPulso3D(opts)`, `crearEstallido3D(opts)`.
  - **Usan `tiempo` en segundos (`tLocal`/`tGlobal`):** `crearLineasVelocidad3D(opts)`, `crearOndasAlerta3D(opts)`.
- **`capas2d.js`** (`zIndex: 5000`): `crearCapa2D()` añade 4 editoriales con zona segura y `{ elemento, actualizar(p, opts), ocultar() }` registrados en `ocultarTodo()`: `crearFichaEditorial`, `crearComparativaDosColumnas`, `crearBarraProgresoEditorial`, `crearIndicadorPaso`.
```js
const tex = crearTexturaSello({ texto: 'BLOQUEADO', forma: 'circular', semilla: 9 });
const ficha = capa2d.crearFichaEditorial({ titulo: 'CLÁUSULA 4', subtitulo: 'Aval solidario' });
ficha.actualizar(ventanaOpacidad(progreso));
```

## 8. `@libreria/estudio3d/index.js` — Motor Estudio 3D Animado (ver `reglas/ESTUDIO_3D.md`)
- **Núcleo y Materiales (`nucleo.js`, `materiales3d.js`):** `crearRng`, `curvas` (resorte, elastic, bounce, anticipar), `squashStretch`, `PALETAS_3D`, `crearTexturaPintada` (10 tipos 512×512), `agregarTinta(malla, { modo: 'silueta'|'aristas' })`, `crearMaterialEstilizado`.
- **Personajes 3D (`personaje3d.js`):** `crearPersonajeEstudio3D({ modo: '3d_completo'|'hibrido_2d3d', vestuario, gorro, accesorio })`, 16 `EXPRESIONES_3D`, 13 `ANIMACIONES_PERSONAJE`, mezcla determinista `animacionAnterior`/`mezclaAnimacion` y `expresionAnterior`/`mezclaExpresion`.
- **Cámara 3D y Puente 2D↔3D (`camaraCine.js`, `escenarios3d.js`):** `crearCamaraCine` (`secuenciaPlanos` con `transicionSeg`/`enlazado`, `plano2D`, `transicion2Da3D`, `proyectar2D`, `perseguir`, `povMontado`), `encuadrarSeguro9x16`, `convertirCamara2Da3D`, `convertirCamara3Da2D`, `sincronizarCapa2D`, `sacudidaImpacto`, `crearTransicionCine`, `aplicarIluminacionCine`, `crearEscenario3D`.
- **VFX, Física y Props (`vfx3d.js`, `animacion3d.js`, `props3d.js`, `compositor3d.js`):** `crearSistemaChispas3D`, `crearNubeHumo3D`, `crearExplosionHongo3D`, `crearConfeti3D`, `crearEstelaLuminosa3D`, `animarEnCurva`, `fisicaProyectil`, `animarReboteCaida({ escalaBase })`, `crearVehiculo3D`, `crearPistaParametrica3D`, `crearLetrero3D`, `crearPropEscena3D`, `componerEscena3D({ capa2D, sincronizarCapa2D })`.

## 9. `@libreria/editorial2d/index.js` — Rig editorial 2D (ver `reglas/ESTUDIO_EDITORIAL2D.md`)
- **Núcleo (`nucleo.js`):** `NS_SVG`, `GRADOS_A_RAD`, `lim(v, min, max)`, `mezcla(a, b, t)`, `suavizar(t)`, `suavizarMas(t)`, `hash01(n)`, `modPositivo(v, m)`, `crearElSvg(etiqueta, atributos = {}, padre = null)`, `asegurarSvgContenedor(padre, { ancho = 720, alto = 1280 })` (crea/reutiliza el `<svg>` 720×1280 dentro de una capa HTML), `catmullRomCiclico(p0, p1, p2, p3, t)`, `evaluarCurvaCiclica(muestras, fase)`, `mezclar3Poses(izq, centro, der, giro)`, `construirCapsulaTangente(x1, y1, r1, x2, y2, r2)`.
- **Datos (`presets.js`):** `CICLO_CAMINATA_FK` (8 fotogramas Williams), `SECUENCIA_FACIAL_ALEGRE`, `PRESETS_PERSONAJE` (`chica_editorial`, `hombre_casual`, `nino_casual` ~0.75× adulta).
- **Personaje (`personaje2d.js`):** `crearPersonajeEditorial2D(padreSvg, { preset, escala = 1, direccion = -1, sueloY = 975, x = 360, idInstancia })` → `{ grupo, preset, velocidadSueloBase, actualizar(tSeg, { accion, expresion, direccion, giroCabeza, mirarX, mirarY, socketAsiento, socketSuperficie, x, sueloY }), zSuelo/ySuelo/sueloY, fijarSuelo(y), fijarX(x) }`; acciones `caminar|parado|sentado|saludar`, expresiones `alegre|neutral|sorpresa|seria`. Ayudantes: `calibrarVelocidadSueloFK(prop, periodoPaso)`, `calcularPiernaFK(fase, prop)`, `evaluarEstadoFacialBase(tSeg, expresion)`.
- **Entorno (`entorno2d.js`):** `crearEntornoEditorial2D(padreSvg, { colorFondo, sueloY = 975, ambiente, paleta })` → `{ grupo, actualizar(tSeg, velocidadSueloPxSeg = 0, direccion = -1) }` (con `ambiente.paleta` extra si aplica); `AMBIENTES_EDITORIALES` (`parque_dia`, `calle_tarde`, `interior_calido`).
- **Props (`props2d.js`):** `crearCasaEditorial2D(padreSvg, { ancho = 320, alto = 260, pisos = 2, colorFachada, colorTecho, semilla = 7, chimenea, columnas, paleta, x, ySuelo|zSuelo|ySuelo, escala })` → `{ grupo, actualizar(tSeg), x, sueloY, zSuelo, ySuelo, ancho, alto }` (humo determinista); `crearArbolEditorial2D(padreSvg, { tipo: 'frondoso'|'pino', escala, colorCopa, semilla, frutos, paleta, x, ySuelo })` → `{ grupo, actualizar(tSeg), x, sueloY, zSuelo, ySuelo }` (vaivén); `crearMesaEditorial2D(padreSvg, { ancho = 300, alto = 150, color, jarron = true, paleta, x, ySuelo, escala })` → `{ grupo, socketSuperficie: { x, y, ancho }, x, sueloY, zSuelo, ySuelo, actualizar() }`; `crearSillaEditorial2D(padreSvg, { tipo: 'silla'|'banca', color, direccion = -1, paleta, x, ySuelo, escala })` → `{ grupo, socketAsiento: { x, y, ancho }, tipo, x, sueloY, zSuelo, ySuelo, actualizar() }`.
- **Criatura (`criaturas2d.js`):** `crearPerroEditorial2D(padreSvg, { idInstancia, escala = 1, colorPelaje, direccion = -1, periodoTrote = 0.66, paleta, x, ySuelo|zSuelo|ySuelo })` → `{ grupo, velocidadSueloBase, idInstancia, actualizar(tSeg, { accion: 'caminar'|'sentado', direccion, x, sueloY }), zSuelo/ySuelo/sueloY, fijarSuelo(y), fijarX(x) }` (trote diagonal FK, cola/orejas secundarias).
- **Compositor (`compositor.js`):** `crearEscenaEditorial2D(padreSvg, { ambiente, sueloY = 975, colorFondo, paleta, conEntorno, ancho, alto })` → `{ grupo, contenedorSvg, capas: { fondo, lejana, media, suelo, entidades }, entorno, entidades, registrar/registrarPersonaje/registrarCriatura/registrarProp(entidad, { grupo, zSuelo|ySuelo, actualizar }), ordenarEntidades(), camaraCapas(tSeg, { amplitudX = 14, amplitudY = 5, periodo = 9 }), actualizar(tSeg, { velocidadSuelo, direccion, desplazamiento, camaraX, camaraY }) }` (Y-sorting por suelo en cada fotograma).
- **Cámara y mundo (`camaraEditorial.js`):** `obtenerMundoEditorial2D(ctx, clave, construirMundo, { padreSvg|capaDestino })` (permanencia vía `crearGestorEscena`; migra el nodo del mundo a la capa del beat actual), `calcularPlanoPersonaje(personaje, tipoPlano, { x, sueloY, direccion, aireMirada = 42, altoTotal, zoom })` → `{ x, y, zoom, rot, foco, tipoPlano }`, `PLANOS_EDITORIALES` (`plano_general|plano_americano|plano_medio|primer_plano`), `interpolarCamaraContinua(desde, hasta, progreso, curva = 'suave')`, `aplicarCamaraContinua(escena, estado)`, `aplicarEnfoqueCapas(escena, { fondoBlur, medioBlur, frenteBlur = 0, contrasteFondo = 1 })`, `crearBarridoFrente(capaFrente, { tipo: 'tronco'|'poste'|'marco', progreso, direccion })` → `{ grupo, actualizar(progreso) }`, `aplicarAtmosferaEditorial(svgRaiz, { preset: 'neutro'|'calido'|'atardecer'|'tension'|'frio', intensidad = 0.5 })`.
```js
const { mundo } = obtenerMundoEditorial2D(window.__VIDEOCODE_CTX__, 'parque', () => construirMundoParque(capas.heroe), { padreSvg: capas.heroe });
const planoMedio = calcularPlanoPersonaje(mundo.chica, 'plano_medio', { x: 335, sueloY: 975, direccion: -1, aireMirada: 42, zoom: 1.45 });
aplicarCamaraContinua(mundo.escena, interpolarCamaraContinua(planoGeneral, planoMedio, progreso));
mundo.escena.actualizar(tMundo, { velocidadSuelo: mundo.chica.velocidadSueloBase, direccion: -1 });
```
