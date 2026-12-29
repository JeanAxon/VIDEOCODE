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

## 3b. `@libreria/papel2d/acabado2d.js` — Acabado visual, cel-shading 2D, DoF y paletas por emoción
- **`PALETAS_EMOCION` (10 presets calibrados para QA `saturacion_visual` 0.17–0.42 y `contraste_visual` ≤ 0.25):** `cotidiano_calido`, `tension_urbana`, `alerta_critica`, `revelacion_editorial`, `alivio_solucion`, `nocturno_cine`, `pasado_memoria`, `tecnico_preciso`, `calle_atardecer`, `fintech_premium`. `EMOCION_POR_TRAMO` mapea tramos (`gancho|contexto|problema|trampa|revelacion|dato|historia|noche|solucion|cierre`) → emoción. `obtenerPaletaEmocion(emocion)` · `mezclarHex(a, b, q)`.
- **Cel-shading 2D y filtros SVG:** `generarTonosCel(hexBase, { tinteSombra, tinteLuz })` → `{ base, luz, sombra, sombraProfunda, borde }`; `registrarAcabadosSVG(svg, { prefijo, paleta })` → `{ sombraSuave, sombraPapel, brillo, dofSuave, dofMedio }`; `crearGradienteCel(svg, id, hexBase, { angulo, tinteSombra, tinteLuz, bandasDuras })` → `url(#id)`; `crearGradienteLuzRadial(svg, id, colorLuz, opts)`; `crearVolumenCelSVG(padre, { id, x, y, ancho, alto, radio, color, paleta, conRimLight, bandasDuras })`.
- **Atmósfera y Profundidad de Campo (DoF):** `crearAtmosferaEscena(capas, { emocion, paleta, direccionLuz = 'izq_sup', intensidadLuz = 0.28, vigneta, rayosLuz = false, particulasLuz = 7, dof = 'ninguno', semilla })` → `{ paleta, acabados, actualizar(t, p), fijarEnfoque(planoFoco, opts) }`; `aplicarProfundidadCapas(capas, { planoFoco = 'heroe'|'medio'|'fondo'|'frente'|'ninguno', blurFondo, blurMedio, blurHeroe, blurFrente })`; `interpolarProfundidadCapas(capas, desde, hasta, progreso)` (*rack focus*); `LOOKS_ESTUDIO_2D` + `aplicarLookEstudio2D(capas, 'cine_dorado'|'kurzgesagt_vivo'|'editorial_revista'|'noir_vibrante', { intensidad })` (bloom + color grading cálido/frío + viñeta tintada).
- **Cámara cinematográfica 2.5D (`camara2d.js` + `cine.js`):**
  - `PLANOS_CAMARA_2D` + `crearPresetCamara2D(nombre, overrides)`: `PG_ESTABLECIMIENTO`, `PM_ACCION`, `PP_IMPACTO`, `PD_DETALLE`, `OTS_CONFRONTACION`, `HOLANDES_TENSION`, `VERTIGO_GIRO` (*dolly zoom* 2.5D), `REVEAL_VERTICAL`, `WHIP_CAMBIO`, `RACK_FOCO_REVELA`.
  - `camaraCapas` soporta además `dollyZoom`, `tracking`, `holandes`, `rackFocus` y `respiracion`.
  - `crearSiluetaPrimerPlano(capaFrente, { tipo: 'hombro'|'marco'|'columna'|'rama', lado: 'izq'|'der', color, blurPx = 4.5 })` para profundidad 2.5D y planos OTS.
  - En `componerEscenaCine`: modos `dolly`, `povPaso`, `camaraEnMano`, `pushIn`, `tracking`, `holandes`, `dollyZoom`, `whipPan`, `revealVertical`, `ots` + `rackFocus` por micro-plano.
- **Movimientos y Acting 2D (`@libreria/papel2d/acting2d.js` + `cine.js`):**
  - `calcularSquashStretch(energia, { escalaBase, maxDeformacion })` → `{ sx, sy }` (conserva volumen `sx * sy = 1`).
  - `evaluarAccionConPeso(p, opts)` → `{ q, sx, sy, rotExtra, fase }` (anticipación → impulso → squash → asentamiento).
  - `calcularFollowThrough(t, tEvento, { retardo = 0.07, duracion = 0.55, amplitud, frecuencia })` · `evaluarPenduloSecundario(t, velocidadX, opts)`.
  - `evaluarArcoOrganico(p, desde, hasta, { alturaArco, inclinacionMax, squash })` → `{ x, y, sx, sy, rot, op }`.
  - `evaluarMicroActing(t, { semilla, hablando, intensidad })` → `{ respiracionY, inclinacionRot, parpadeo, pulsoHabla, miradaX, miradaY }`.
  - `aplicarActingObjeto(obj, t, { tipo: 'aterrizar'|'selloImpacto'|'sobresalto'|'asentir'|'negar'|'empujar'|'flotarVivo', ... })`.
  - `crearPersonajeCine` (`@libreria/papel2d/personajeCine.js`, re-exportado en `cine.js` e `index.js`): `acabado: 'detallado'` por defecto (cuello, oreja, pelo con mechones que deja ver las cejas, camisa con cuello y botones, puños, manos con pulgar y trazo constante a escala ≥ 2, listo para primer plano a escala 3–5); `acabado: 'clasico'` reproduce el dibujo anterior al píxel. Rasgos del acabado detallado: `cara` (`ovalada|redonda|cuadrada|alargada`), `nariz` (`gancho|boton|recta|ancha`), `cabello` (`corto|raya|rizado|largo|cola|mono|calvo|canoso`) y `barba` (`corta|bigote|completa`). Sin indicarlos, cara y nariz (y el peinado, si el rol es `casual` y no se pasa `cabello`) se eligen de forma determinista por `id`: usa ids distintos y los personajes no saldrán clonados. Catálogos exportados: `CARAS_PERSONAJE_CINE`, `NARICES_PERSONAJE_CINE`, `PEINADOS_PERSONAJE_CINE`, `BARBAS_PERSONAJE_CINE`. El acabado detallado usa un esqueleto en vista 3/4 coherente (`RIG_DETALLADO`: hombro cercano en el borde de la espalda y lejano en el del pecho, caderas separadas bajo una pieza de pantalón, cuello visible, cuello de camisa y botones en el plano frontal) y proporciones corregidas (torso 80, piernas 97, brazos 71; altura total ≈ igual). La IK lee el esqueleto de cada instancia, así que la IK, `obtenerSocketsMano()`, `socketAsiento` y `socketSuperficie` funcionan igual; La cara del acabado detallado también va en 3/4 (rasgos corridos hacia +X, ojo lejano escorzado), la cabeza gira sobre la base del cráneo (unión con el cuello, máx. ±16°) y la boca abierta (`shock`, `sorpresa`, `hablar`) queda siempre bajo la nariz; `celebrar` hace una V (cercano por detrás de la cabeza, lejano por delante) en lugar de cruzar la cara. rig articulado de 2 segmentos (codos y rodillas) con solver IK (`resolverIK2Huesos`), `obtenerSocketsMano()` (`{ manoDer, manoIzq, manoCercana, manoLejana }`), soporte de `socketAsiento`/`socketSuperficie`, expresiones (`neutral`, `feliz`, `alivio`, `cansado`, `pensativo`, `furioso`, `molesto`, `shock`, `sorpresa`, `incomodo`, `dolor`) y poses: `caminar`, `pelear`, `reaccionar`, `hablar`, `senalar`, `pensar`, `celebrar`, `frustrarse`, `sentado`, `descansar`, `comer`, `empujar`.
- **Escenarios habitables 2.5D y Props cel-shaded (`escenariosCine.js` + `propsEstudio.js`):**
  - `crearEscenarioCine(capas, tipo, { hora: 'dia'|'tarde'|'noche', emocion, paleta, semilla, conMesa })` → `{ detrasMesa, sueloY, socketSuperficie, socketAsiento, mesa, actualizar(t, opts), paleta, tipo, nodos }`. Catálogo `ESCENARIOS_CINE`: `calle_ciudad`, `sala_casa`, `oficina_escritorio` (legado `conMesa: true`, soporta `conMesa: false`), `tienda_supermercado`, `hospital_clinica`, `carretera_auto` (todos los demás `conMesa: false` por defecto).
  - `crearPedestalCine(contenedor, { id, x, yTope, yBase, ancho, estilo: 'piedra'|'laboratorio'|'madera' })` → `{ el, socketSuperficie }`: soporte para que ningún objeto flote.
  - `crearPersonajeCine` acepta además `vestimenta: 'tunica'`, `calzado: '#hex'` y `silla: false`; `crearMesaCine` acepta `sueloY` para calcular patas coherentes con los pies.
  - `crearMesaCine(contenedor, { estilo: 'madera'|'cocina'|'oficina'|'laboratorio'|'piedra', x, ySuperficie, ancho, paleta })` → `{ grupo, detrasMesa, tablero, socketSuperficie, socketAsiento, ySuperficie }`.
  - `crearPropEstudio(padre, tipo, { paleta, color, ... })` → objeto con `.poner(...)` (+ métodos propios como `.girarRuedas()`, `.fijarTexto()`, `.fijarProgreso()`, `.fijarMinutos()`, `.encender()`). Catálogo `PROPS_ESTUDIO` (12): `auto_urbano`, `celular_pro`, `laptop_pro`, `casa_moderna`, `contrato_legal`, `billetera_monedas`, `llave_casa`, `caja_paquete`, `bolsa_compras`, `reloj_pared`, `semaforo`, `pastilla_salud`.
  - `ROLES_PERSONAJE_CINE` en `crearPersonajeCine`: `rol: 'casual'|'ejecutivo'|'medico'|'tecnico'|'abuelo'|'joven'` + `lentes`, `gorra`, `corbata`, `cabello`.
- **VFX expresivos 2D (`@libreria/papel2d/vfx2d.js`) y transiciones `X7–X8`:**
  - `crearTrazoAnimado(capa, { tipo: 'subrayado'|'circulo'|'flechaCurva'|'tachon'|'ruta', ... })` · `crearClima2D(capa, { tipo: 'lluvia'|'nieve'|'chispas'|'bruma', ... })` · `crearLineasVelocidad2D` · `crearOndaChoque2D` · `crearDestelloEstrella` · `crearGloboDialogo2D`.
  - `transicionBeat`: además de `X1–X6`, soporta `X7` (*light leak* óptico) y `X8` (doble banda diagonal editorial).
- **Integración directa:** pasa `atmosfera: 'tension_urbana'` o `atmosfera: { emocion: 'nocturno_cine', dof: 'heroe', rayosLuz: true }` en `componerBeatPapel2D` o `componerEscenaCine` (o por micro-plano con `pl.atmosfera` / `pl.dof`).
```js
export const beat04 = componerBeatPapel2D({
  numero: 4, anclas: ANCLAS,
  atmosfera: { emocion: 'alerta_critica', dof: 'heroe', rayosLuz: true },
  construir({ capas, paleta }) {
    const svg = asegurarSVG(capas.heroe, 'b4');
    return { caja: crearVolumenCelSVG(svg, { id: 'alerta', color: paleta.acento, paleta }) };
  },
});
```

## 3c. `@libreria/papel2d/graficos2d.js` — Gráficos de datos declarativos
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
- **Personajes 3D (`libreria/personajes3d/`, base única):** `crearActor(ficha | 'hija', { altura })` y `.actualizar({ animacion, expresion, t, mirada })`: 16 `EXPRESIONES_3D`, 13 `ANIMACIONES_PERSONAJE`, mezcla con `animacionAnterior`/`mezclaAnimacion` y `expresionAnterior`/`mezclaExpresion`. Ficha: `libreria/personajes3d/GUIA.md`.
- **Cámara 3D y Puente 2D↔3D (`camaraCine.js`, `escenarios3d.js`, `escenariosCotidianos3d.js`, `mundoVivo3d.js`):** `crearCamaraCine` (`secuenciaPlanos` con `transicionSeg`/`enlazado`, `plano2D`, `transicion2Da3D`, `proyectar2D`, `perseguir`, `povMontado`), `encuadrarSeguro9x16`, `convertirCamara2Da3D`, `convertirCamara3Da2D`, `sincronizarCapa2D`, `sacudidaImpacto`, `crearTransicionCine`, `aplicarIluminacionCine`, `crearEscenario3D`, `LOOKS_CINE_3D` + `aplicarLookCine3D`, `PLANOS_CINE_3D` + `construirPlanoCine3D`, `crearEscenarioCalleUrbana3D`, `crearEscenarioOficina3D`, `crearEscenarioSalaHogar3D`, `crearEfectosAtmosfera3D`, `crearSombraContacto3D`, `crearNubes3D`, `crearViento3D`, `aplicarVientoObjeto`, `crearAguaCorriente3D`, `crearCicloSolar3D`, `animarVehiculoConRuedas`, `crearPerro3D`, `crearBandadaPajaros3D`.
- **VFX, Física y Props (`vfx3d.js`, `animacion3d.js`, `fisicaEstudio3d.js`, `props3d.js`, `compositor3d.js`):** `crearSistemaChispas3D`, `crearNubeHumo3D`, `crearExplosionHongo3D`, `crearConfeti3D`, `crearEstelaLuminosa3D`, `animarEnCurva`, `fisicaProyectil`, `animarReboteCaida({ escalaBase })`, `auditarColisiones3D`, `separarSinTraspasar3D`, `apoyarSobreSuperficie3D`, `simularChoque3D`, `crearObjetoRompible3D`, `crearVehiculo3D`, `crearPistaParametrica3D`, `crearLetrero3D`, `crearPropEscena3D`, `componerEscena3D({ capa2D, sincronizarCapa2D })`.

## 9. `@libreria/editorial2d/index.js` — Rig editorial 2D (ver `reglas/ESTUDIO_EDITORIAL2D.md`)
- **Núcleo (`nucleo.js`):** `NS_SVG`, `GRADOS_A_RAD`, `lim(v, min, max)`, `mezcla(a, b, t)`, `suavizar(t)`, `suavizarMas(t)`, `hash01(n)`, `modPositivo(v, m)`, `crearElSvg(etiqueta, atributos = {}, padre = null)`, `asegurarSvgContenedor(padre, { ancho = 720, alto = 1280 })` (crea/reutiliza el `<svg>` 720×1280 dentro de una capa HTML), `catmullRomCiclico(p0, p1, p2, p3, t)`, `evaluarCurvaCiclica(muestras, fase)`, `mezclar3Poses(izq, centro, der, giro)`, `construirCapsulaTangente(x1, y1, r1, x2, y2, r2)`.
- **Datos (`presets.js`):** `CICLO_CAMINATA_FK` (8 fotogramas Williams), `SECUENCIA_FACIAL_ALEGRE`, `PRESETS_PERSONAJE` (`chica_editorial`, `hombre_casual`, `nino_casual`, `ejecutivo_banco`, `adulto_mayor`, `doctora_editorial`, `tecnico_editorial`, `joven_urbano`).
- **Personaje (`personaje2d.js`):** `crearPersonajeEditorial2D(padreSvg, { preset, escala = 1, direccion = -1, sueloY = 975, x = 360, idInstancia })` → `{ grupo, preset, velocidadSueloBase, actualizar(tSeg, { accion, expresion, direccion, giroCabeza, mirarX, mirarY, socketAsiento, socketSuperficie, x, sueloY }), zSuelo/ySuelo/sueloY, fijarSuelo(y), fijarX(x) }`; acciones `caminar|parado|sentado|saludar`, expresiones `alegre|neutral|sorpresa|seria`. Ayudantes: `calibrarVelocidadSueloFK(prop, periodoPaso)`, `calcularPiernaFK(fase, prop)`, `evaluarEstadoFacialBase(tSeg, expresion)`.
- **Entorno (`entorno2d.js`):** `crearEntornoEditorial2D(padreSvg, { colorFondo, sueloY = 975, ambiente, paleta })` → `{ grupo, actualizar(tSeg, velocidadSueloPxSeg = 0, direccion = -1) }` (con `ambiente.paleta` extra si aplica); `AMBIENTES_EDITORIALES` (`parque_dia`, `calle_tarde`, `interior_calido`, `banco_oficina`, `interior_noche`, `clinica_editorial`, `comercio_dia`, `ciudad_lluvia`).
- **Props (`props2d.js` + `propsExtra2d.js`):** `crearCasaEditorial2D`, `crearArbolEditorial2D`, `crearMesaEditorial2D` (`socketSuperficie`), `crearSillaEditorial2D` (`socketAsiento`), `crearMostradorEditorial2D`, `crearLaptopEditorial2D`, `crearPropManoEditorial2D` + `crearAutoEditorial2D`, `crearFarolaEditorial2D`, `crearSofaEditorial2D` (`socketAsiento`), `crearPlantaMacetaEditorial2D`, `crearEstanteriaEditorial2D`, `crearCajeroEditorial2D`. Todos exponen `{ grupo, x, sueloY, zSuelo, ySuelo, actualizar(tSeg) }`.
- **Criatura (`criaturas2d.js`):** `crearPerroEditorial2D(padreSvg, { idInstancia, escala = 1, colorPelaje, direccion = -1, periodoTrote = 0.66, paleta, x, ySuelo|zSuelo|ySuelo })` → `{ grupo, velocidadSueloBase, idInstancia, actualizar(tSeg, { accion: 'caminar'|'sentado', direccion, x, sueloY }), zSuelo/ySuelo/sueloY, fijarSuelo(y), fijarX(x) }` (trote diagonal FK, cola/orejas secundarias).
- **Compositor (`compositor.js`):** `crearEscenaEditorial2D(padreSvg, { ambiente, sueloY = 975, colorFondo, paleta, conEntorno, ancho, alto })` → `{ grupo, contenedorSvg, capas: { fondo, lejana, media, suelo, entidades }, entorno, entidades, registrar/registrarPersonaje/registrarCriatura/registrarProp(entidad, { grupo, zSuelo|ySuelo, actualizar }), ordenarEntidades(), camaraCapas(tSeg, { amplitudX = 14, amplitudY = 5, periodo = 9 }), actualizar(tSeg, { velocidadSuelo, direccion, desplazamiento, camaraX, camaraY }) }` (Y-sorting por suelo en cada fotograma).
- **Cámara y mundo (`camaraEditorial.js`):** `obtenerMundoEditorial2D(ctx, clave, construirMundo, { padreSvg|capaDestino })`, `calcularPlanoPersonaje(personaje, tipoPlano, opts)`, `PLANOS_EDITORIALES` (`plano_general|plano_americano|plano_medio|primer_plano|plano_detalle|plano_holandes|plano_ots`), `interpolarCamaraContinua`, `aplicarCamaraContinua`, `aplicarRespiracionCamara(estado, tSeg, opts)`, `aplicarSacudidaEditorial(estado, tSeg, tImpacto, opts)`, `aplicarEnfoqueCapas`, `crearBarridoFrente`, `aplicarAtmosferaEditorial(svgRaiz, { preset: 'neutro'|'calido'|'atardecer'|'tension'|'frio'|'alerta'|'noche_cine'|'esperanza', intensidad = 0.5 })`.
```js
const { mundo } = obtenerMundoEditorial2D(window.__VIDEOCODE_CTX__, 'parque', () => construirMundoParque(capas.heroe), { padreSvg: capas.heroe });
const planoMedio = calcularPlanoPersonaje(mundo.chica, 'plano_medio', { x: 335, sueloY: 975, direccion: -1, aireMirada: 42, zoom: 1.45 });
aplicarCamaraContinua(mundo.escena, interpolarCamaraContinua(planoGeneral, planoMedio, progreso));
mundo.escena.actualizar(tMundo, { velocidadSuelo: mundo.chica.velocidadSueloBase, direccion: -1 });
```

## 10. Fintech Vidrio Líquido y VFX Cinematográficos (`@libreria/vidrioLiquido.js`, `@libreria/estudioFintech.js`, `@libreria/vfxMovimiento.js`)
- **`@libreria/vidrioLiquido.js`**:
  - 3D/WebGL: `crearMaterialVidrioLiquido(texturaPanel, { anchoLogico, altoLogico, brilloVidrio, tinteBorde })`, `actualizarOndaVidrio(material, t, toques, duracionOnda = 0.78)`.
  - 2D/Papel 2D: `dibujarOndaVidrioCanvas(ctx, x, y, progreso, opts)`, `estiloTarjetaVidrioLiquido({ radio, opacidadFondo, desenfoquePx })`.
- **`@libreria/estudioFintech.js`** (tema `fintech_vidrio` + entorno `estudio_fintech` + postProceso `optica_cine`):
  - 3D: `crearTarjetaMetalica3D(opts)`, `crearAbanicoTarjetas3D(opts)` → `.animar(progreso, t)`, `crearCelularFintech3D(opts)` → `.actualizar(t, toques)`, `crearMaterialTextoFresnel3D(opts)` → `.actualizar(t)`, `crearGloboRutas3D({ origenLatLon, destinoLatLon, urlTextura })` → `.actualizar(progresoRuta, t)` + `latLonAVector3(lat, lon, r)`, `crearIluminacionDinamica(claves)` → `.aplicarABase(base, t)`.
  - 2D DOM: `crearNotificacionVidrioDOM(opts)` → `.actualizar(t, tEntrada)`, `crearTitularBrilloMetalicoDOM(texto, opts)` → `.actualizar(t, tEntrada)`, `crearCursorFintechDOM(opts)` → `.actualizar(x, y, presion, rotGrados)`.
- **`@libreria/vfxMovimiento.js`** (100 % deterministas):
  - `crearDesintegracionFragmentos3D(opts)` → `.actualizar(progreso, miraXY)` (cubos instanciados con rotación Rodrigues).
  - `crearEnjambreFisico3D({ cantidad, forma: 'tarjeta'|'esfera', duracion, tLiberar })` → `.actualizar(tLocal)` (resortes + curl pre-simulados).
  - `crearEstelaLuminosa3D({ segmentos, anchoCinta, ventanaSeg })` → `.actualizar(t, muestrearPunto, intensidad)` (cinta aditiva).
  - `crearMaterialRevelacionHolografica(textura, opts)` (`uniforms.uProgreso`) + `calcularOndaChoqueRadial(distancia, t, tImpacto, velocidad)`.
- **SFX Fintech en `libreria/audio/sfx/`:** `vidrio_toque`, `vidrio_notificacion`, `metal_abanico`, `vuelo_whoosh_fintech`, `holograma_impacto`.

## Planos maestros (`@libreria/papel2d/planosMaestros.js`)

- `crearPlanoMaestro(beat, { indice, anclas })` → beat de `componerEscenaCine` con 2 planos. Lo usa `construirBeatsDeclarativos` cuando `beat.plantilla` es un plano maestro (`situacion_cercana`, `objeto_heroe`, `dos_personas`, `comparacion`, `dato_grande`, `lugar`) (catálogo en `catalogoFabrica.js`: `PLANOS_MAESTROS_PAPEL2D`, `ESCENARIOS_PLANO_MAESTRO`, `ACCIONES_PLANO_MAESTRO`, `PROPS_PLANO_MAESTRO`, `PROPS_DE_MANO_PLANO`, `FRANJA_SUBTITULO_PLANO`).
- `encuadrarPorOjos({ yOjos, escala })` → `y` de los pies del personaje detallado para poner sus ojos en `yOjos`; lanza error si la barbilla invade la franja del subtítulo.
- `crearManosPOV(...).animar(t, { modo: 'sostener', xIzq, xDer, y })` sujeta un objeto por sus costados.
- Datos y reglas del esquema: `reglas/GUIA_MODO_FABRICA.md` §3.


## Laboratorio 2D (`@libreria/laboratorio2d/index.js`)

Estilo editorial oscuro con objetos como héroe (calibrado con las referencias 2D de Stupy Doo). Los proyectos **no llaman estas funciones**: llenan `escenas.json` con `"motor": "laboratorio2d"` (ver skill `vc-laboratorio2d`) y `proyecto.js` usa `construirBeatsLaboratorio(escenas, ANCLAS)`.

- `catalogo.js` (sin DOM, lo usan los scripts): `PLANTILLAS_LAB`, `PLANOS_POR_PLANTILLA_LAB`, `OBJETOS_LAB`, `FONDOS_LAB`, `ACENTOS_NOMBRES_LAB`, `FIGURAS_LAB`.
- `estilo.js`: paleta `LAB`, `acento(nombre)`, tipografías, `ZONAS_LAB` (franja de subtítulo y=872–960).
- `fondos.js`: `crearFondoLab(capa, { variante, semilla, suelo })` → noche/rejilla/profundo/papel, polvo que deriva y suelo de puntos en perspectiva (`data-vc-superficie`).
- `objetos.js`: `crearObjetoLab(padre, tipo, op)` → `{ g, puntos, actualizar(p, t) }`; acabado común: relleno plano + media luna tramada + brillo + contorno + sombra de contacto (`data-vc-apoyo`).
- `piezas.js`: `crearEtiquetaLab`, `crearLlamadaLab`, `crearFichaLab`, `crearNumeroLab`, `crearMatrizLab`, `crearTrazoLab`, `crearComparacionLab`, `crearNubeLab`, `crearTitularLab`.
- `subtitulos.js`: `crearSubtitulosLab(capa, anclasBeat, { enfasis })`.
- `planos.js`: `construirBeatsLaboratorio(escenas, anclas)`; cada plantilla compone corte seco A→B (+ reencuadre C si el beat es largo) y garantiza movimiento hasta el final.
- Validación: `scripts/esquema_laboratorio.mjs` (la llama `validarEscenasJson`). Preparación: `npm run laboratorio:preparar -- --proyecto=<id>`.

### Director de plano secuencia (`escenas/2`, `@libreria/laboratorio2d/director.js`)

- `construirBeatsDirector(escenas, ANCLAS)` — lo llama `construirBeatsLaboratorio` cuando `escenas.version === "escenas/2"`. Un solo mundo SVG para todo el video; cada beat solo le pasa su tiempo global.
- Catálogo (sin DOM) en `catalogo.js`: `ACTORES_DIRECTOR`, `VERBOS_DIRECTOR`, `RELACIONES_DIRECTOR`, `FORMAS_PUNTOS`, `TAMANOS_DIRECTOR`, `CAMARAS_DIRECTOR`, `SUBTITULOS_DIRECTOR`.
- Cámara: encuadra el foco de cada acción en la zona útil (encima de los subtítulos), entra al detalle de los puntos que cambian, sigue viajes y la punta de las líneas de tiempo; si pasan 1,8 s sin moverse, empuja suave sola. Nunca corta.
- Legibilidad automática: textos por debajo de 28 px reales o cortados por el borde se desvanecen.
- Validación: `validarEscenasDirector` en `scripts/esquema_laboratorio.mjs`. Ritmo: `escenas/2` se mide con la vara de infografía (cambio cada ≤ 2 s).

### Escenas concretas del director (`libreria/laboratorio2d/escena.js`)

- `cajero` (`actorCajero`): cajero automático con pantalla de filas (≤ 260 px) y fila reservada `ranura`. `escenas.json` admite `portada` y `tamanoEstable` en la raíz; `tachar` con `fila`; `sobre` con `fila`; `pegado`.
- Actores `pantalla` (celular con app) y `documento` (papel) armados con `filas` declarativas (`dato`, `texto`, `boton`, `mensaje`, `video`, `linea`; `oculta`).
- Verbos de fila: `tocar`, `cambiar`, `subrayar`, `mostrar` (campo `fila`). La cámara se acerca a la fila.
- `puntos.figura = "billete"`, `barra.figura = "billetes"`, `objeto persona {valor, hasta}` envejece.
- Compuerta de ritmo de dirección: `npm run partitura -- --proyecto=<id>` (también dentro de `pre:vuelo`).

### Personajes y escenarios 2D (`@libreria/personajes2d`, `@libreria/escenarios2d`)
- Uso y catálogo completo: `libreria/personajes2d/GUIA.md` y `libreria/escenarios2d/GUIA.md`. Ejemplo: `proyectos/_pruebas/demo_personajes2d/`.
- Pedidos por su nombre en la partitura: actores `personaje`, `lugar` y `cosa` (`laboratorio2d/biblioteca2d.js`; valores en `VALORES_BIBLIOTECA`).
- En 3D, los movimientos de Flash para cualquier modo: `libreria/actuacion3d/GUIA.md`.
- `construirBeatsPersonajes(escenas, ANCLAS, PLANOS)` (`personajes2d/escenas.js`): envuelve a `construirBeatsLaboratorio` sin modificarlo. En los beats de `PLANOS` dibuja planos con corte por palabra entre el mundo del director y sus subtítulos; los demás beats quedan iguales.
- `personajes2d/index.js` no usa DOM: `crear(ficha)`, poses, tomas, objetos y curvas devuelven texto SVG y se prueban en Node (`npm run probar:personajes`, `npm run probar:escenarios`).
- Marcas para las compuertas: `actor()` pone `data-vc-actor`; las personas llevan `data-vc-personaje` y `data-vc-rostro`; las sombras, `data-vc-apoyo`.

### Jueces de dirección (escenas/2)
- `npm run juez:direccion -- --proyecto=<id>`: compuerta del render (salida/<id>/juez_direccion.json). Mide en cada palabra: lectura de lo nombrado, cifras dichas en pantalla, velocidad de cámara y contrato con `storyboard.md` (columna Piezas). Usa los atributos `data-vc-actor`, `data-vc-fila`, `data-vc-camara` y `data-vc-subtitulos` del director.
- `npm run juez:sin-audio -- --proyecto=<id>`: informe con un modelo de visión (GEMINI_API_KEY; modelo en VIDEOCODE_JUEZ_MODELO). Sin clave deja `sin_audio_hoja.jpg` y el prompt.
- La cámara del director recorre una trayectoria integrada con topes duros (1.050 px/s, 1,05 log/s, aceleración limitada).
- `npm run aprender:direccion`: registro de fallos por código (`reglas/aprendizajes_direccion.json`) y reglas aprendidas con evidencia y retiro (`reglas/reglas_aprendidas.json`). También corre dentro de `npm run aprendizajes`.
