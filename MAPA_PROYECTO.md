<!-- huella:1f17d1dc5fc75088 -->
<!-- actualizado:2026-12-18T02:40:33.883Z -->
# MAPA DEL PROYECTO — VIDEOCODE

> **Documento maestro autogenerado** para que cualquier agente IA comprenda la arquitectura, APIs, proyectos activos y contratos JSON en una sola lectura sin recorrer el repositorio.
> **Actualización automática:** mantenido por `scripts/actualizar_mapa.mjs` (se refresca al ejecutar scripts CLI, al arrancar/editar con Vite o en modo continuo con `npm run mapa:vigilar`).
> **Lectura selectiva (ahorra tokens):** usa `mapa/INDICE.md` y lee solo el archivo del área que vas a tocar. Este documento completo queda como referencia.

## 1. Reglas obligatorias y convenciones

- **Idioma:** Todo el código, rutas, variables, comentarios, eventos JSON y documentación van en **español**.
- **Formato base:** `720×1280` (9:16), `30 fps`, Three.js cel-shaded/toon determinista (`window.irAFrame(frame, fps)`). Prohibido `Date.now()`, `performance.now()` o `Math.random()` dentro de animaciones de beats.
- **Alias Vite (`vite.config.mjs`):** `@motor` → `motor/`, `@libreria` → `libreria/`, `@proyectos` → `proyectos/`.
- **Memoria y pre-vuelo:** lee `APRENDIZAJES.md` (reglas aprendidas) y corre `npm run pre:vuelo` antes de invocar agentes. Para el mapa, usa `mapa/INDICE.md` y lee solo el área que vas a tocar.
- **Fuente única de duraciones:** `proyectos/<id>/proyecto.json` es solo manifiesto editable de configuración/intención (nunca sobrescrito por audio). Las duraciones reales viven en `salida/<id>/audio_tiempos.json` y `proyecto.json` se usa solo como respaldo.
- **Edición de beats asistida por IA:** usar `node scripts/contexto_beat.mjs <proyecto> <beat>` para obtener un paquete JSON acotado y `node scripts/snapshots.mjs crear --proyecto=<id> --etiqueta=<tag>` antes de cambios riesgosos.
- **Retrocompatibilidad:** mantener intactos los comandos CLI, `--json` (NDJSON) y `window.irAFrame(frame, fps)` para Playwright.

## 2. Estructura del repositorio y comandos `npm`

| Carpeta | Responsabilidad |
|---|---|
| `motor/` | Núcleo determinista WebGL, materiales toon, HUD + zona segura y timeline con puente interactivo. |
| `libreria/` | Primitivas 3D reutilizables (`@libreria/*`) y biblioteca base de SFX (`libreria/audio/sfx/`). |
| `scripts/` | CLI y módulos Node/Python: audio incremental, preview, QA, render MP4, snapshots, contexto IA y mapa automático. |
| `proyectos/<id>/` | Escenas por proyecto (`index.html`, `proyecto.js`, `proyecto.json`, `guion.json`, `beats/`, `utileria/`, `.snapshots/`). |
| `salida/<id>/` | Artefactos generados: `cache_audio/`, `audio_tiempos.json`, `mezcla.wav`, `preview.png`, `qa_resultados.json`, `<id>.mp4`, métricas. |
| `interfaz/` | Espacio de la interfaz web local (21 archivo(s): `interfaz/agentes.json`, `interfaz/ejecutor_agentes.mjs`, `interfaz/ejecutor_tareas.mjs`, `interfaz/gestor_proyectos.mjs`, `interfaz/panel.html`, `interfaz/publico/app.js`, `interfaz/publico/estilos.css`, `interfaz/publico/index.html`, `interfaz/publico/modulos/consola_tareas.js`, `interfaz/publico/modulos/director_guion.js`, `interfaz/publico/modulos/editor_beat.js`, `interfaz/publico/modulos/inspector_vivo.js`, `interfaz/publico/modulos/linea_tiempo.js`, `interfaz/publico/modulos/modal_nuevo_proyecto.js`, `interfaz/publico/modulos/panel_ia.js`, `interfaz/publico/modulos/panel_qa.js`, `interfaz/publico/modulos/puente_iframe.js`, `interfaz/publico/modulos/visor_entregables.js`, `interfaz/README.md`, `interfaz/servidor.mjs`, `interfaz/servidor.mjs.bak`). |
| `reglas/` | Contratos y biblia visual (`reglas/API_LIBRERIA.md`, `reglas/API_MOTOR.md`, `reglas/CATALOGO_ESTILOS.md`, `reglas/DIRECCION_2D_EDITORIAL.md`, `reglas/ESTILO_CARTOON_3D_2D.md`, `reglas/ESTILO_COLCHA_DE_PARCHES.md`, `reglas/ESTILO.md`, `reglas/ESTUDIO_3D.md`, `reglas/ESTUDIO_EDITORIAL2D.md`, `reglas/ESTUDIO_PAPEL2D.md`, `reglas/limites_duros.json`, `reglas/PLANTILLA_PLAN_MAESTRO.md`, `reglas/T10_PERSONAJES_STICKMAN.md`). |
| `mapa/` | Vista dividida de este mapa por área (`INDICE.md` + `01_reglas.md` … `07_contratos.md`) para lectura selectiva. |
| `archivo/` | Proyectos duplicados retirados con su código y salidas intactos (`archivo/CONSOLIDACION.md`). |

**Documentos raíz:** `AGENTS.md` (guía), `APRENDIZAJES.md` (memoria), `MAPA_PROYECTO.md` y `ARQUITECTURA_ACTUAL.md` (autogenerados).

**Comandos `package.json`:**

| Comando | Ejecuta |
|---|---|
| `npm run preview` | `node scripts/render_preview.mjs` |
| `npm run render` | `node scripts/render_video.mjs` |
| `npm run render:rapido` | `node scripts/render_video.mjs --incremental` |
| `npm run reporte` | `node scripts/reporte_proyecto.mjs` |
| `npm run tokens` | `node scripts/registrar_tokens.mjs` |
| `npm run tokens:runs` | `node scripts/registrar_tokens.mjs --importar-runs` |
| `npm run aprendizajes` | `node scripts/aprendizajes.mjs` |
| `npm run pre:vuelo` | `node scripts/pre_vuelo.mjs` |
| `npm run lint:beats` | `node scripts/lint_beats.mjs` |
| `npm run auditar:audio` | `node scripts/auditar_audio.mjs` |
| `npm run estado:plan` | `node scripts/estado_plan.mjs` |
| `npm run esqueleto:beat` | `node scripts/generar_esqueleto_beat.mjs` |
| `npm run ideas` | `node scripts/generar_ideas.mjs` |
| `npm run consolidar` | `node scripts/consolidar_duplicados.mjs` |
| `npm run sfx:base` | `node scripts/generar_sfx_base.mjs` |
| `npm run audio` | `node scripts/generar_audio.mjs` |
| `npm run anclas:palabras` | `node scripts/generar_anclas_palabras.mjs` |
| `npm run mezcla:pro` | `node scripts/mezcla_pro.mjs` |
| `npm run ver:beats` | `node scripts/ver_beats.mjs` |
| `npm run qa` | `node scripts/auditoria_qa.mjs` |
| `npm run snapshots` | `node scripts/snapshots.mjs` |
| `npm run contexto` | `node scripts/contexto_beat.mjs` |
| `npm run mapa` | `node scripts/actualizar_mapa.mjs` |
| `npm run mapa:vigilar` | `node scripts/actualizar_mapa.mjs --vigilar` |
| `npm run catalogo:estilos` | `node scripts/generar_catalogo_estilos.mjs` |
| `npm run limpiar` | `node scripts/limpiar_proyecto.mjs` |
| `npm run limpiar:completo` | `node scripts/limpiar_proyecto.mjs --completo` |
| `npm run interfaz` | `node interfaz/servidor.mjs` |
| `npm run panel` | `node scripts/panel_simple.mjs` |
| `npm run referencias:indice` | `node scripts/resumir_referencias.mjs` |
| `npm run diagnostico:utileria` | `node scripts/diagnostico_utileria.mjs` |
| `npm run hecho` | `node scripts/verificar_hecho.mjs` |
| `npm run stupy:actualizar` | `node scripts/actualizar_stupy_doo.mjs` |
| `npm run stupy:video` | `node scripts/actualizar_stupy_doo.mjs --video` |

**Dependencias:** `three@^0.187.0`, `three-bvh-csg@^0.0.19` · **Dev:** `playwright-core@^1.65.1`, `vite@^8.4.0`

## 3. Núcleo `@motor/*` (`motor/`)

| Archivo | Líneas | Exportaciones públicas | Rol |
|---|---:|---|---|
| `motor/camaraPlanos.js` | 265 | `camaraPorPlanos(planos, t, sujetos)`, `aplicarMovimientoCamara(estado, mov, progreso, intensidad = 1)`, `sujetoDesdeObjeto(objeto3D, opts = {})` | — |
| `motor/escenaBase.js` | 706 | `crearPlanoCorte(normalVec3, constante = 0)`, `aplicarMicroMovimientoCamara(rigCamara, progreso, opciones = {})`, `progresoTramo(t, inicio, fin, curva = easing.lineal)`, `mezclar(a, b, f)`, `crearEscenaBase(opciones = {})`, `ANCHO_BASE`, `ALTO_BASE`, `PRESETS_ENTORNO`, `easing` | — |
| `motor/hud.js` | 316 | `crearHUD(opciones = {})` | — |
| `motor/materiales.js` | 140 | `crearAleatorio(semilla = 1337)`, `obtenerMapaGradienteToon()`, `crearMaterialToon(colorHex, texturaOpcional = null, opcionesExtra = {})`, `crearMaterialFantasma(colorHex, opacidad = 0.28, opcionesExtra = {})`, `agregarAristasNegras(malla, opciones = {})`, `PALETA` | — |
| `motor/revisor.js` | 424 | `etiquetar(objeto, opts = {})`, `crearRevisor(escena, camara, renderizador, opciones = {})` | — |
| `motor/timeline.js` | 1089 | `sincronizarBeatsConTiempos(beats, tiemposAudio, manifiestoRespaldo = null)`, `sincronizarBeatsConProyecto(beats, manifiesto, tiemposAudio = null)`, `cargarTiemposAudio(idProyecto)`, `crearTimeline(base, hud, beats, opciones = {})` | Orquestador determinista por Beats + puente interactivo para VIDEOCODE. |

## 4. Primitivas `@libreria/*` y SFX base (`libreria/`)

| Archivo | Líneas | Exportaciones públicas | Rol |
|---|---:|---|---|
| `libreria/bolaDisco.js` | 358 | `crearBolaDisco({ radio = 0.42, cantidadReflejos = 65, semilla = 808, } = {})` | — |
| `libreria/bosqueFauna.js` | 491 | `crearBosqueFondo({ semilla = 2026 } = {})`, `crearAntilope({ escala = 1.0 } = {})`, `crearSiluetaLeon({ escala = 1.0 } = {})`, `crearLeon` | — |
| `libreria/camara3d.js` | 415 | `aplicarAtmosfera(ctx, presetOConfig = 'estudio_claro', { suelos = [], intensidadSol, intensidadHemi, fondoHex, niebla, mostrarCesped, colorSol } = {})`, `fijarCamara3D(ctx, { pos = [0, 3, 10], objetivo = [0, 0, 0], zoom = 1, deriva = 0.45 } = {})`, `moverCamara3D(ctx, { desde = {}, hasta = {}, progreso = 0, curva = easing.easeInOutCubic, deriva = 0.5, micro = null } = {})`, `coreografiaCamara3D(ctx, { tipo = 'dolly', progreso = 0, tLocal = 0, pos = [0, 3, 10], objetivo = [0, 0, 0], zoom = 1, intensidad = 1, direccion = 1, tImpacto = 0.4, semilla = 1, deriva = 0.25, } = {})`, `ATMOSFERAS_3D` | Primitivas deterministas de atmósfera, encuadre y coreografía de cámara 3D (@libreria/camara3d.js). |
| `libreria/capas2d.js` | 942 | `crearCapa2D(opciones = {})` | Primitivas 2D/SVG deterministas para combinar motion graphics 2D sobre escenas 3D de VIDEOCODE. |
| `libreria/cesped.js` | 116 | `crearCesped(opciones = {})` | — |
| `libreria/diagramas.js` | 142 | `crearFlecha3D(opciones = {})`, `crearFlujoCurva(puntosVec3, opciones = {})` | — |
| `libreria/editorial2d/camaraEditorial.js` | 340 | `obtenerMundoEditorial2D(ctx, clave, construirMundo, opciones = {})`, `calcularPlanoPersonaje(personaje, tipoPlano = 'plano_medio', opciones = {})`, `interpolarCamaraContinua(estadoDesde, estadoHasta, progreso, curva = 'suave')`, `aplicarCamaraContinua(escena, estado = {})`, `aplicarEnfoqueCapas(escena, opciones = {})`, `crearBarridoFrente(capaFrente, opciones = {})`, `aplicarAtmosferaEditorial(svgRaiz, opciones = {})`, `PLANOS_EDITORIALES` | camaraEditorial.js — camara cinematografica determinista para @libreria/editorial2d/. |
| `libreria/editorial2d/compositor.js` | 130 | `crearEscenaEditorial2D(padreSvg, opciones = {})` | compositor.js — escena editorial con capas de paralaje y orden por profundidad (Y-sorting). |
| `libreria/editorial2d/criaturas2d.js` | 179 | `crearPerroEditorial2D(padreSvg, opciones = {})` | criaturas2d.js — criaturas editoriales cuadrupedas con el mismo motor FK ciclico. |
| `libreria/editorial2d/entorno2d.js` | 388 | `crearEntornoEditorial2D(padreSvg, opciones = {})`, `AMBIENTES_EDITORIALES` | entorno2d.js — fondo panoramico editorial con parallax determinista desde tSeg. |
| `libreria/editorial2d/index.js` | 56 | — | index.js — exportaciones publicas de @libreria/editorial2d/ |
| `libreria/editorial2d/nucleo.js` | 154 | `lim(v, min, max)`, `mezcla(a, b, t)`, `suavizar(t)`, `suavizarMas(t)`, `hash01(n)`, `modPositivo(v, m)`, `crearElSvg(etiqueta, atributos = {}, padre = null)`, `asegurarSvgContenedor(padre, opciones = {})`, `catmullRomCiclico(p0, p1, p2, p3, t)`, `evaluarCurvaCiclica(muestras, fase)`, `mezclar3Poses(izq, centro, der, giro)`, `construirCapsulaTangente(x1, y1, r1, x2, y2, r2)`, `NS_SVG`, `GRADOS_A_RAD` | nucleo.js — matematicas puras y ayudantes SVG del rig editorial 2D. |
| `libreria/editorial2d/personaje2d.js` | 896 | `evaluarEstadoFacialBase(tSeg, expresion)`, `calcularPiernaFK(fase, prop)`, `calibrarVelocidadSueloFK(prop, periodoPaso)`, `crearPersonajeEditorial2D(padreSvg, opciones = {})` | personaje2d.js — rig bipedo FK, bloqueo vertical de suela y rig facial 2.5D. |
| `libreria/editorial2d/presets.js` | 206 | `CICLO_CAMINATA_FK`, `SECUENCIA_FACIAL_ALEGRE`, `PRESETS_PERSONAJE` | presets.js — ciclo FK de 8 fotogramas y datos de personaje del rig editorial 2D. |
| `libreria/editorial2d/props2d.js` | 280 | `crearCasaEditorial2D(padreSvg, opciones = {})`, `crearArbolEditorial2D(padreSvg, opciones = {})`, `crearMesaEditorial2D(padreSvg, opciones = {})`, `crearSillaEditorial2D(padreSvg, opciones = {})` | props2d.js — props editoriales parametricas con paleta y sockets. |
| `libreria/estadoEscena.js` | 390 | `descartarObjeto3D(obj3D, opciones = {})`, `crearGestorEscena(ctx, { clave = 'gestorEscena', construir = null, alReiniciar = null } = {})` | Gestor determinista de estado de escena 3D y overlays 2D/híbridos (@libreria/estadoEscena.js). |
| `libreria/estudio3d/animacion3d.js` | 301 | `animarEnCurva(obj3D, curvaTHREE, u, { desfaseNormal = 0.5, inclinacion = 0, planoXY = true } = {})`, `fisicaProyectil(obj3D, { origen = [0, 0, 0], velocidad = [0, 8, 0], gravedad = 12, giro = [4, 2, 5], t = 0, sueloY = 0, } = {})`, `animarResorte(valorInicio, valorObjetivo, t, { rigidez = 180, amortiguacion = 14 } = {})`, `animarReboteCaida(obj3D, progreso, { altura = 3.5, yFinal = 0, squash = 0.28, escalaBase = null } = {})`, `animarDeformacionEscala(obj3D, progreso, { desde = [1, 1, 1], hasta = [0.7, 1.3, 1], curva = curvas.smootherstep } = {})` | ============================================================================ |
| `libreria/estudio3d/camaraCine.js` | 1126 | `sacudidaImpacto(t, tImpacto, { intensidad = 0.2, duracion = 0.24, frecuencia = 60 } = {},)`, `encuadrarSeguro9x16({ anchoObjetos = 2.6, altoObjetos = 2.4, fov = 42, margen = 0.14, aspecto = 9 / 16, } = {})`, `convertirCamara2Da3D({ x = 360, y = 640, zoom = 1, ancho = 720, alto = 1280, altoMundo = 5.4, centroMundo = [0, 1.35, 0], fov = 42, ejeZ = null, compensarSubtitulos = 0, } = {})`, `convertirCamara3Da2D({ pos = [0, 1.35, 7], objetivo = [0, 1.35, 0], fov = 42, ancho = 720, alto = 1280, altoMundo = 5.4, centroMundo = [0, 1.35, 0], } = {})`, `sincronizarCapa2D(elemento, estadoCamara = null, { factorSacudida = 90, sincronizarRoll = true, escalaExtra = 1, opacidad = null, desfasePx = [0, 0], } = {},)`, `crearCamaraCine(ctx)`, `crearTransicionCine(contenedor = null)` | Cámara cinematográfica determinista, planos secuenciales, puente 2D↔3D y transiciones de cine 3D. |
| `libreria/estudio3d/compositor3d.js` | 392 | `componerEscena3D({ id, duracion = 5, atmosfera = 'dia_soleado', escenario = null, construir = null, alActivar = null, actualizar = null, planosCamara = null, transicion = null, capa2D = null, sincronizarCapa2D = false, } = {})` | Compositor declarativo de escenas y beats 3D para @motor/timeline (libreria/estudio3d/compositor3d.js). |
| `libreria/estudio3d/escenarios3d.js` | 1345 | `aplicarIluminacionCine(ctx, preset = 'dia_soleado')`, `crearDomoCielo3D({ modo = 'dia', semilla = 1 } = {})`, `crearTerrenoOndulado({ ancho = 220, profundidad = 220, tipoTextura = 'cesped', modoNoche = false, parcheCentro = null, colinas = true, semilla = 1, } = {})`, `crearArbolEstilizado({ tipo = 'frondoso', escala = 1, semilla = 1 } = {})`, `crearNoria3D({ radio = 10, alturaEje = 12 } = {})`, `crearCarpaFeria3D({ color1 = 0xd93829, color2 = 0xfff8eb } = {})`, `crearEscenario3D(preset = 'parque_dia', opciones = {})` | Iluminación cinematográfica, cielos pintados, terrenos, vegetación y arquitectura de feria 3D. |
| `libreria/estudio3d/index.js` | 11 | — | Punto de entrada (barrel) del módulo Estudio 3D de VIDEOCODE (libreria/estudio3d/index.js). |
| `libreria/estudio3d/materiales3d.js` | 902 | `crearTexturaPintada(tipo, { colorBase, colorDetalle, semilla = 1, repetir = [1, 1] } = {})`, `agregarTinta(malla, { color = 0x1a1420, grosor = 1.035, modo = 'silueta', opacidad = 0.85, angulo = 28 } = {})`, `crearMaterialEstilizado({ color = 0xffffff, rugosidad, roughness, metalicidad, metalness, textura = null, map = null, emisivo, emissive, intensidadEmisivo, emissiveIntensity, transparente, transparent, opacidad, opacity, lado, side, flatShading = false, } = {})`, `PALETAS_3D` | Paletas 3D curadas, texturas procedurales pintadas en Canvas 2D, contornos estilizados y materiales (@libreria/estudio3d/materiales3d.js). |
| `libreria/estudio3d/nucleo.js` | 262 | `crearRng(semilla = 1)`, `lim(v, a = 0, b = 1)`, `mezcla(a, b, t)`, `tramo(t, a, b, curva = curvas.smootherstep)`, `squashStretch(obj3D, factor = 0, { eje = 'y', escalaBase = [1, 1, 1] } = {})`, `oscilar(t, { frecuencia = 2, amplitud = 1, fase = 0 } = {})`, `interpolarVec3(a, b, t, curva = curvas.lineal)`, `curvas` | Núcleo matemático y de animación determinista para @libreria/estudio3d/. |
| `libreria/estudio3d/personaje3d.js` | 2841 | `crearPersonajeEstudio3D(opciones = {})`, `EXPRESIONES_3D`, `ANIMACIONES_PERSONAJE`, `ASPECTO_DEFECTO` | Personajes 3D articulados de estudio (estilo Pixar/cartoon 3D + rostro 2D HD + modo híbrido 2D/3D). |
| `libreria/estudio3d/props3d.js` | 1545 | `crearVehiculo3D(tipo = 'sedan_clasico', { color = 0x3ad6c8, colorTecho = 0xf5f1dc, etiqueta = '' } = {})`, `crearPistaParametrica3D(puntosVec3, { estilo = 'celosia', colorMetal = 0x2f3640, colorSoportes = 0x7c5c3e, conPilares = true, muestras = 110 } = {})`, `crearLetrero3D(texto, { estilo = 'colgante', ancho = 5.5, alto = 1.1, fondo = '#f7efe0', colorTexto = '#b82525', borde = '#b82525', } = {})`, `crearPropEscena3D(tipo, opciones = {})` | Props, vehículos, pistas paramétricas y letreros 3D estilizados (libreria/estudio3d/props3d.js). |
| `libreria/estudio3d/vfx3d.js` | 1139 | `crearSistemaChispas3D({ cantidad = 20, color = 0xffe066, gravedad = 9.8, radio = 0.14, semilla = 1, } = {})`, `crearNubeHumo3D({ cantidad = 16, color = 0xf0f2f5, tamano = 0.7, dispersion = 3.5, semilla = 2, } = {})`, `crearExplosionHongo3D({ escala = 1, semilla = 3 } = {})`, `crearConfeti3D({ cantidad = 48, colores = [0xe63946, 0xffbe0b, 0x3a86ff, 0x2ec4b6, 0xff99c8], area = [8, 6, 8], semilla = 4, } = {})`, `crearEstelaLuminosa3D(curvaTHREE, { uInicio = 0, uFin = 1, color = 0xffc845, radio = 0.24, segmentos = 48, } = {})`, `crearLineasAccion3D({ color = 0xffffff, cantidad = 18, radio = 4.5, semilla = 5, } = {})` | ============================================================================ |
| `libreria/fx.js` | 712 | `crearPolvoImpacto(posicion, tInicio, opciones = {})`, `crearLluviaObjetos(geometria, material, opciones = {})`, `crearLluviaAgua(opciones = {})`, `crearAnilloPulso3D(opciones = {})`, `crearEstallido3D(opciones = {})`, `crearLineasVelocidad3D(opciones = {})`, `crearOndasAlerta3D(opciones = {})` | — |
| `libreria/fxPantalla.js` | 384 | `crearFXPantalla(contenedor = null, { id = 'fx-pantalla-videocode', zIndex = 5600, ctx = null } = {})` | Efectos deterministas de pantalla 2D sobre escenas WebGL o híbridas (@libreria/fxPantalla.js). |
| `libreria/graficosDatos.js` | 383 | `crearGeometriaSiluetaPNG(textura, tamPlano = 0.72, { rayos = 72, margenInternoPx = 2.5 } = {})`, `obtenerTexturaPlaca3D(texto, { colorTexto = '#FFFFFF', nombre = '', etiquetaSuperior = '', destacarCabecera = false } = {})`, `crearBarraDatos3D({ colorHex = 0x3b82f6, ancho = 1.18, profundidad = 0.92, nombre = 'barra_datos_3d', } = {})`, `crearPastelPiso3D({ tajadas = [ { porcentaje: 0.25, colorHex: 0xf59e0b, separacion: 0.08 }, { porcentaje: 0.75, colorHex: 0x22c55e, separacion: 0.04 }, ], radio = 2.55, altura = 0.16, anguloInicial = 0, nombre = 'pastel_piso_3d', } = {})`, `crearFlujoObjetosArco({ origen = new THREE.Vector3(-2, 0.6, 0)` | — |
| `libreria/madera.js` | 212 | `crearTexturaMadera(opciones = {})`, `crearVigaMadera(opciones = {})` | — |
| `libreria/mecanismos.js` | 251 | `crearEngranaje({ dientes = 12, radioPrimitivo = 0.85, alturaDiente = 0.16, grosor = 0.24, radioEje = 0.2, colorHex = 0x8f98a2, colorEje = 0x4b5563, nombre = 'engranaje_3d', } = {})`, `crearResorte({ vueltas = 7, radio = 0.28, radioAlambre = 0.045, longitudBase = 1.4, segmentosPorVuelta = 20, colorHex = 0x64748b, nombre = 'resorte_3d', } = {})`, `crearTuberiaCurva({ puntos = [ new THREE.Vector3(-1.4, 0, 0)`, `crearValvula({ radioCuerpo = 0.28, colorCuerpo = 0x64748b, colorManija = 0xe5392e, nombre = 'valvula_3d', } = {})` | Primitivas mecánicas 3D cel-shaded reutilizables para videos de ingeniería cotidiana. |
| `libreria/papel2d/avatarAutor.js` | 209 | `crearAvatarAutorEstilizado(padre, paleta = null, { primerPlano = true } = {})` | Avatar estilizado identificador del autor en primer plano (@libreria/papel2d/avatarAutor.js). |
| `libreria/papel2d/camara2d.js` | 121 | `camaraCapas(esc, p, durSeg = 6.0, { zoom = [1.0, 1.05], rot = [0, 0], pan = [0, 0], orig = [360, 560], pullBack = false, punch = [], sacudidas = [], whip = null, foco = null, closeup = null, roll = null, } = {})` | Cámara por capas con parallax real y catálogo K1–K9 (@libreria/papel2d/camara2d.js). |
| `libreria/papel2d/componentes.js` | 168 | `crearSilueta(padre, { color = C.naranja } = {})`, `crearBillete(padre, { color = C.verde, simbolo = '$' } = {})`, `crearTicket(padre, { num = '1', label = 'TURNO', color = C.rojo, texto = '#FFFFFF', sub = 'TURNO' } = {})`, `crearCandado(padre, { color = C.rojo } = {})`, `crearDocumento(padre, { titulo = 'DOC', sub = '', acento = C.verde, conFirmas = 0 } = {})`, `crearBarraLimite(padre, { etiqueta = '100%', color = C.verde, ancho = 180, alto = 320 } = {})`, `crearSelloCircular(padre, { texto = 'SELLO', color = C.rojo, ancho = 360 } = {})`, `crearCalendario(padre, { mes = 'AÑO', num = '1', colorCab = C.rojo } = {})`, `crearRelojArena(padre, { etiqueta = 'TIEMPO', colorArena = C.violeta } = {})`, `crearLupa(padre, { etiqueta = '' } = {})`, `crearBarraBusqueda(padre, { texto = 'buscar...' } = {})`, `crearPin(padre, { color = C.rojo } = {})` | Componentes ilustrados SVG reutilizables de estudio para cualquier video (@libreria/papel2d/componentes.js). |
| `libreria/papel2d/compositor.js` | 331 | `secuenciaTransiciones(indice = 0, { paleta = null, semilla = 1 } = {})`, `componerBeatPapel2D({ numero = 1, id = null, anclas = null, fondo = null, velos = undefined, titular = undefined, bomba = undefined, subtitulos = true, camara = undefined, transicion = undefined, construir = null, render = null, semilla = 1, opcionesPapel = {}, } = {})` | Compositor determinista de beats Papel 2D Cinético (@libreria/papel2d/compositor.js). |
| `libreria/papel2d/fx2d.js` | 315 | `hash01(n)`, `ruido1(x)`, `mezclaColor(a, b, q)`, `anticiparSalida(p, fuerza = 0.14)`, `llegadaConPeso(p, rebote = 0.12)`, `respirarSutil(t, periodo = 2.4, amplitud = 1)`, `tramo(v, a, b, f = ease.out)`, `fotogramaDe(tSeg, fps = 30)`, `sfxEn(anclas, n)`, `tiempoPalabra(anclas, n, buscar, ocurrencia = 0)`, `crearParticulas(padre, n = 8, forma = 'cuadro', { colores = ['#14121F', '#19D46B', '#FF9F1C', '#5B2EFF', '#FF3B30'] } = {})`, `crearAnillo(padre, { color = '#14121F', grosor = 6 } = {})`, `crearRayas(padre, { cantidad = 8, color = '#14121F', grosor = 6 } = {})`, `lim`, `mezcla`, `ease` | Utilidades deterministas compartidas de animación, color, sincronía SFX y partículas (@libreria/papel2d). |
| `libreria/papel2d/graficos2d.js` | 497 | `crearVenn(padre, spec = {})`, `crearEmbudo(padre, spec = {})`, `crearCascada(padre, spec = {})`, `crearPendiente(padre, spec = {})`, `crearLineaTiempo(padre, spec = {})`, `sugerirGrafico(texto)`, `crearGrafico(padre, spec = {})`, `CATALOGO_GRAFICOS` | Gráficos de datos deterministas para Papel 2D Cinético (@libreria/papel2d/graficos2d.js). |
| `libreria/papel2d/index.js` | 16 | — | Punto de entrada único del motor Papel 2D Cinético de estudio (@libreria/papel2d/index.js). |
| `libreria/papel2d/papel2d.js` | 375 | `formatoMiles(n)`, `objeto(padre, html, w, h, { sombra = 8, colorSombra = C.tinta } = {})`, `crearPegatina(padre, { fs = 64, relleno = '8px 28px 10px', radio = 20, borde = 6 } = {})`, `puntoMundo(x, y, s, w, h, lx, ly)`, `volarEnArco(obj, q, desde, hasta, { arco = 90, giro = 180, s0 = 0.45, s1 = 0.28, fase = 0 } = {})`, `obtenerPapel(ctx, opciones = {})`, `ocultarPapel(ctx)`, `esColorOscuro(color)`, `montarVelosProtectores(padre, { color = '#0C0E13', opacidadSup = 0.92, opacidadInf = 0.85, altoSup = 248, yInf = 855, yInfPleno = 1030, } = {})`, `C`, `PALETAS_ESTUDIO`, `FUENTE`, `FUENTE_MONO` | Motor compartido "Papel 2D Cinético" de VIDEOCODE (@libreria/papel2d/papel2d.js). |
| `libreria/papel2d/planoSecuencia2d.js` | 172 | `crearFondoPinturaFluida(padre, { zIndex = 5, veloTitular = true } = {})`, `crearPlanoSecuencia2D({ totalBeats = 24, ordenViaje = ORDEN_DEFECTO, durViajeMitad = 0.36 } = {})`, `PALETAS_PINTURA_AZUL_VERDE` | Primitivas reutilizables de Plano Secuencia (travelling real de cámara con zoom-in, zoom-out y pan) |
| `libreria/papel2d/texto2d.js` | 702 | `precargarFuentes(rutaBase = '/libreria/fuentes')`, `crearTexto(padre, { texto = '', fs = 54, fuente = 'titulo', peso = 900, relleno = C.tinta, trazo = 7, trazoColor = '#FFFFFF', sombra = { dx: 0, dy: 5, color: 'rgba(20,18,31,0.22)`, `crearTitular(padre, { texto, palabraAcento = '', colorAcento = C.naranja, sobrio = false, efecto = 'T1', t0 = 0.04, x = 360, y = 136, relleno = C.tinta, trazoColor = '#FFFFFF', fs = 52, maxLineas = 2, validarZona = true, ancho = 608, factorAncho = 0.74, } = {})`, `crearBomba(padre, { texto = '', fondo = C.verde, color = C.tinta, fs = 66, x = 360, y = 290, rotFinal = -3, sobrio = false, extrusion = false, contornoRelleno = false, validarZona = true, } = {})`, `crearOdometro(padre, { valorFinal = 12000, prefijo = '$', fs = 84, color = C.azulMarca } = {})`, `crearFlipSolari(padre, { texto = '1/5', fs = 48, fondo = C.tinta, color = '#FFFFFF' } = {})`, `crearSubtitulos(padre, anclasBeat, { colorBomba = null } = {})`, `efectosTexto` | Sistema tipográfico cinético compartido (@libreria/papel2d/texto2d.js). |
| `libreria/papel2d/transiciones2d.js` | 169 | `transicionBeat(papel, p, durSeg, { entra = null, sale = null } = {})` | Transiciones cinéticas X1–X6 sin corte visible (@libreria/papel2d/transiciones2d.js). |
| `libreria/personaje_cartoon_3d.js` | 469 | `crearPersonajeCartoon3D(opciones = {})`, `COLORES_PIEL`, `COLORES_ROPA`, `POSES` | @libreria/personaje_cartoon_3d.js |
| `libreria/personajeBailando.js` | 354 | `crearPersonajeBailando({ escala = 1.0 } = {})` | — |
| `libreria/presets_camara_3d.js` | 137 | `construirPlanosCamara(cortes, duracionBeat)`, `aplicarPlanosCamara(planos, t, sujetos)`, `PLANOS_3D`, `MOVIMIENTOS_3D` | @libreria/presets_camara_3d.js |
| `libreria/puente_cartoon_3d_2d.js` | 344 | `mapearFormulaAGuion(hechos)`, `crearEsqueletoGuion(hechos)`, `crearBeatCartoon3D2D(opciones)`, `ESTILO_CARTOON_3D_2D`, `COLORES_ACTO` | @libreria/puente_cartoon_3d_2d.js |
| `libreria/ritmo.js` | 470 | `ventanaOpacidad(p, { inicio = 0.12, fin = 0.88, rampaIn = 0.08, rampaOut = 0.08, curvaIn = easing.easeOutCubic, curvaOut = curvaEntradaCubica, } = {})`, `pulso(p, { inicio = 0, duracion = 0.25, curva = easing.easeOutCubic, proporcionSubida = 0.35 } = {})`, `escalonar(indice, total, p, { inicio = 0.05, fin = 0.75, solape = 0.45, curva = easing.easeOutBack } = {})`, `oscilacion(t, { frecuencia = 2, amplitud = 1, fase = 0, semilla = 0 } = {})`, `crearSincronizadorAnclas(anclas, idONumBeat = 1)`, `aplicarEntrada3D(obj3D, p, { tipo = 'pop', direccion = 'arriba', distancia = 1.6, escalaBase = 1, posicionBase = null, rotacionBase = null, curva = easing.easeOutBack, } = {})`, `aplicarEntrada2D(obj2D, p, { tipo = 'pop', direccion = 'abajo', distancia = 60, x = 360, y = 560, s = 1, r = 0, opacidadMax = 1, curva = easing.easeOutBack, } = {})` | Primitivas deterministas de ritmo, ventanas temporales, sincronización con anclas y entradas 3D/2D. |
| `libreria/texturasCanvas.js` | 394 | `crearTexturaLienzo(ancho, alto, dibujar)`, `trazarRectRedondeado(c, x, y, ancho, alto, radio = 16)`, `crearTexturaPlaca(opciones = {})`, `crearTexturaSello(opciones = {})`, `crearTexturaTarjeta(opciones = {})`, `crearPiezaToon(geometria, colorHex = 0xffffff, opciones = {})` | Generadores deterministas de texturas Canvas 2D -> 3D y piezas cel-shaded (@libreria/texturasCanvas.js). |
| `libreria/tornillo.js` | 113 | `crearGeometriaTornillo(opciones = {})`, `crearMaterialTornillo(colorHex = 0x8f98a2)`, `crearTornillo(opciones = {})`, `ALTO_TORNILLO_BASE` | — |
| `libreria/zonaSegura.js` | 485 | `validarCajaSegura({ x = 360, y = 560, ancho = 0, alto = 0, banda = 'heroe', ancla = 'centro', clave = '', } = {})`, `ajustarTextoZona({ texto = '', fs = 52, anchoMax = 624, altoMax = 160, maxLineas = 2, factorAncho = 0.64, interlineado = 1.1, fsMin = 18, } = {})`, `resolverColisiones2D(cajas = [], { margen = 12, banda = 'heroe' } = {})`, `proyectarEtiquetaSegura(ctx, posicion3D, texto, opacidad = 1, { desfaseX = -60, desfaseY = 95, banda = 'etiquetas3D', evitarColision = true, margenColision = 10 } = {})`, `ZONA_SEGURA` | Fuente única de zona segura (720x1280), auto-ajuste tipográfico y anti-solape determinista. |

**SFX compartidos en `libreria/audio/sfx/` (76):** `agua_chorro.wav`, `aire_ventilacion.wav`, `alerta_ping.wav`, `anillo_tintineo.wav`, `apriete_tuerca.wav`, `babilonia_cincel_arcilla.wav`, `babilonia_cofre_tesoro.wav`, `babilonia_fanfarria_oro.wav`, `babilonia_gong_oro.wav`, `babilonia_monedas_bolsa.wav`, `babilonia_pergamino_sello.wav`, `babilonia_vidrio_roto.wav`, `babilonia_viento_arena.wav`, `boom_profundo_01.wav`, `brillo_cristal_01.wav`, `burbuja_02.wav`, `click_suave_01.wav`, `impacto_madera_01.wav`, `interruptor_01.wav`, `obturador_01.wav`, `pagina_pasar_01.wav`, `papel_01.wav`, `pop_01.wav`, `pop_entrada_01.wav`, `pop_gota_01.wav`, `remate_exito_01.wav`, `remate_gong_01.wav`, `tick_01.wav`, `tick_cuenta_01.wav`, `ui_abrir_01.wav`, `ui_activar_01.wav`, `ui_cerrar_01.wav`, `ui_confirmar_01.wav`, `whoosh_aire_01.wav`, `whoosh_aire_02.wav`, `whoosh_corto_01.wav`, `whoosh_rapido_01.wav`, `barrido_papel.wav`, `bomba_riser_hit.wav`, `burbujas_gas.wav`, `cierre_feliz.wav`, `cimientos_subir.wav`, `clank_metal.wav`, `click_ui.wav`, `confeti_pop.wav`, `disco_drop.wav`, `encaje_pvc.wav`, `escoba_barrido.wav`, `glitch_error.wav`, `hielo_crujir.wav`, `impacto_suave.wav`, `latido_grave.wav`, `leon_rugido.wav`, `llave_abrir.wav`, `moneda_cae.wav`, `odometro_rodar.wav`, `pagina_voltea.wav`, `pluma_firma.wav`, `pop_titulo.wav`, `puerta_boveda.wav`, `puerta_golpe_cara.wav`, `puerta_metal_abrir.wav`, `rasgado_ticket.wav`, `rebote_agua.wav`, `sello_goma.wav`, `sello_llenado.wav`, `solari_flip.wav`, `succion_boveda.wav`, `succion_vacio.wav`, `tachon_marcador.wav`, `tecla_maquina.wav`, `telefono_vibra.wav`, `tictac_reloj.wav`, `vapor_silbido.wav`, `whoosh_corto.wav`, `whoosh_entrada.wav`

## 5. Scripts CLI y utilidades (`scripts/`)

| Archivo | Líneas | Exportaciones / Flags CLI | Función |
|---|---:|---|---|
| `scripts/actuaciones.mjs` | 298 | Exports: `rutaActuaciones(RAIZ)`, `cargarActuaciones(RAIZ)`, `hashSha256(contenido)`, `tokensPalabra(texto)`, `coincidenConcatenacionSegmentos(segmentos, textoBeat)`, `parametrosEfectivosPreset(actuacion, actuaciones)`, `validarSegmentosBeat(beat, actuaciones)`, `normalizarSegmentos(beat, actuaciones)`, `segmentosParaHash(segmentosNorm)`, `calcularHashSegmento({ texto, configuracionVoz, version })`, `factorTono(tonoSemitonos)`, `cadenaAtempo(factorTempo)`, `ffmpegTieneRubberband()`, `construirFiltroSegmento({ sr, preset, velocidadFinal, rubberband, formatoAudio })`, `construirFiltroConcatenacion(nSeg, pausas, sr = SR_TRABAJO)`, `NOMBRE_ACTUACION_NORMAL`, `PAUSA_POST_SEG_MIN`, `PAUSA_POST_SEG_MAX`, `MICRO_CROSSFADE_SEG`, `SR_TRABAJO`, `PRESET_NORMAL` | Catálogo cerrado de actuaciones vocales por micro-segmentos. |
| `scripts/actualizar_mapa.mjs` | 962 | Exports: `construirContenidoMapa()`, `actualizarMapa({ forzar = false, silencioso = false } = {})`, `actualizarMapaSilencioso()`, `vigilarYActualizar({ debounceMs = 350 } = {})` · Flags: `--forzar`, `--vigilar` | Generador y vigilante automático de MAPA_PROYECTO.md para VIDEOCODE. |
| `scripts/actualizar_stupy_doo.mjs` | 436 | Flags: `--conservar`, `--simular`, `--sin-audio`, `--sin-visual`, `--solo-lista`, `--video` | Automatiza por completo el flujo de Stupy Doo sin gastar tokens de ningún LLM. |
| `scripts/aprendizajes.mjs` | 724 | Exports: `actualizarAprendizajes({ raiz = RAIZ, silencioso = false } = {})` · Flags: `--json`, `--quiet`, `--silencioso` | Genera y mantiene APRENDIZAJES.md: la memoria corta y accionable del repo. |
| `scripts/auditar_audio.mjs` | 367 | Exports: `auditarAudio({ proyecto, silencioso = false, json = false } = {})` · Flags: `--json`, `--proyecto` | — |
| `scripts/auditoria_diseno_2d.mjs` | 476 | Exports: `auditarDiseno2D({ proyecto })` · Flags: `--ayuda`, `--estricto`, `--forzar`, `--generar-plan`, `--help`, `--json`, `--proyecto` | — |
| `scripts/auditoria_qa.mjs` | 1448 | Exports: `auditarProyecto(opciones = {})` · Flags: `--json`, `--json-progreso`, `--proyecto`, `--python`, `--solo-guion-audio` | Auditoría automática de calidad (QA) de proyectos VIDEOCODE. |
| `scripts/auditoria_retencion.mjs` | 235 | — | — |
| `scripts/consolidar_duplicados.mjs` | 334 | Flags: `--aplicar`, `--json`, `--restaurar` | Consolida proyectos duplicados (misma idea con otro nombre o sufijo `_v2`). |
| `scripts/contexto_beat.mjs` | 248 | Exports: `construirContextoBeat({ proyecto, beat, incluirContenidoApi = false } = {})` · Flags: `--beat`, `--incluir-api`, `--proyecto`, `--salida` | Construye un paquete JSON compacto y acotado para editar un beat específico con IA. |
| `scripts/diagnostico_utileria.mjs` | 224 | Exports: `diagnosticarUtileria({ proyecto = null } = {})` · Flags: `--json`, `--plan`, `--proyecto` | Diagnostica la duplicación de `utileria/` por proyecto frente a `libreria/`. |
| `scripts/estado_plan.mjs` | 684 | Exports: `hashGrupoBeats(dirProyecto, inicio, fin)`, `calcularTandas(totalBeats)`, `resolverRutaPlan(dirProyecto, proyecto)`, `actualizarEstadoPlan({ proyecto, visto = null, reiniciarVisual = false, forzar = false, silencioso = false } = {})`, `sincronizarEstadoPlanSilencioso(proyecto)`, `verificarCompuertasPublicacion({ proyecto, comando = 'render', forzar = false, exigirLint = true, } = {})` · Flags: `--forzar`, `--reiniciar-visual`, `--todos` | — |
| `scripts/extraer_fondo_espectral.py` | 483 | — | Extractor espectral avanzado multi-cluster (FFT sub-muestra + consenso STFT híbrido anti-voz). |
| `scripts/flujo_proyecto.mjs` | 398 | Exports: `ejecutarPaso(paso, opciones = {})`, `listarModelosIA()`, `verificarEntorno()` · Flags: `--beat`, `--forzar`, `--gpu`, `--modelo`, `--proveedor`, `--proyecto` | — |
| `scripts/generar_anclas_beats.mjs` | 144 | Exports: `generarAnclasBeats({ proyecto } = {})` · Flags: `--ayuda`, `--help`, `--json`, `--proyecto` | — |
| `scripts/generar_anclas_palabras.mjs` | 208 | Exports: `generarAnclasPalabras({ proyecto })`, `ANCLAS` · Flags: `--proyecto` | Genera proyectos/<id>/utileria/anclasPalabras.js con tiempos exactos por palabra (faster_whisper + alineación al guion) |
| `scripts/generar_audio.mjs` | 1536 | Exports: `dividirEnFrases(texto)`, `calcularHashBeat({ texto, configuracionVoz, segmentos })`, `generarAudio(opciones = {})` · Flags: `--forzar`, `--json`, `--json-progreso`, `--no-sincronizar`, `--proyecto`, `--python` | Generación incremental de voces con Qwen3-TTS y mezcla final voz + música + SFX. |
| `scripts/generar_beats_minutos_regalados.mjs` | 229 | Exports: `beat$` | Genera los beats 2 a 22 del proyecto minutos_regalados con contenido visual |
| `scripts/generar_beats_minutos_v2.mjs` | 203 | Exports: `beat$` | Genera los 22 beats del proyecto minutos_regalados con METÁFORAS VISUALES DISTINTAS |
| `scripts/generar_catalogo_estilos.mjs` | 295 | — | — |
| `scripts/generar_esqueleto_beat.mjs` | 487 | Exports: `generarEsqueletos({ proyecto, beat = null, modo = null, todos = false, forzar = false, simular = false } = {})`, `$` · Flags: `--beat`, `--dry-run`, `--forzar`, `--json`, `--modo`, `--proyecto`, `--simular`, `--todos` | Genera esqueletos deterministas de beats a partir de guion.json + ANCLAS. |
| `scripts/generar_fondo_adictivo.py` | 390 | — | Composición 100% ORIGINAL de fondo adictivo en modo ALERTA ACTIVA (0% somnoliento). |
| `scripts/generar_fondo_aval.py` | 328 | — | Composición 100% ORIGINAL para `firma_de_aval` (huella sonora única). |
| `scripts/generar_fondo_buzon.py` | 305 | — | Composición 100% ORIGINAL de fondo para el concepto EL BUZÓN (`deudas_fallecido`). |
| `scripts/generar_fondo_casita.py` | 325 | — | Composición 100% ORIGINAL para `seguro_casa_infonavit` (LA CASITA Y SUS DOS BOTONES). |
| `scripts/generar_fondo_hielo.py` | 390 | — | Composición 100% ORIGINAL de fondo adictivo en modo ALERTA ACTIVA (0% somnoliento). |
| `scripts/generar_fondo_ladrillo.py` | 522 | — | — |
| `scripts/generar_fondo_tension.py` | 311 | — | Composición 100% ORIGINAL de fondo para `trampa_tarjeta_debito_v2`: `fondo_tension_v1`. |
| `scripts/generar_ideas.mjs` | 410 | Flags: `--guion`, `--json`, `--n`, `--no-guardar`, `--salida`, `--semilla`, `--sin-archivo`, `--tema` | Generador local de ideas y ganchos para shorts de VIDEOCODE (0 tokens, sin IA). |
| `scripts/generar_musica_referencia.py` | 365 | — | Generador Hi-Fi de pistas de fondo estilo Synthwave / Analog Pad Retro (estilo Juno-106 / Lo-Fi 80s), |
| `scripts/generar_sfx_base.mjs` | 296 | Exports: `generarSfxBase({ forzar = false } = {})` · Flags: `--forzar` | Generador de efectos de sonido base para VIDEOCODE. |
| `scripts/limites_duros.mjs` | 418 | Exports: `cargarLimitesDuros({ recargar = false } = {})`, `normalizarNombrePerfil(valor, limites = null)`, `resolverPerfilProyecto({ guion = null, proyectoJson = null, limites = null } = {})`, `estimarDuracionGuion(guion, limitesEfectivos = null)`, `normalizarNombreSfx(nombre)`, `cargarCatalogoSfx({ recargar = false } = {})`, `auditarSfxGuion({ guion = null, perfil = null, dirProyecto = null } = {})`, `calcularHashUtileria(dirProyecto)`, `registrarUsoForzar({ comando, proyecto, motivos = [] })`, `RAIZ_REPO`, `RUTA_LIMITES_DUROS`, `DIR_SFX`, `RUTA_CATALOGO_SFX` | Cargador central de reglas/limites_duros.json, perfiles por estilo, catálogo SFX y utilidades de validación de compuertas. |
| `scripts/limpiar_proyecto.mjs` | 195 | Exports: `limpiarProyecto({ raiz = RAIZ, incluirBak = false, incluirFramesCheck = false, edadMinimaMs = 0, simular = false, silencioso = false, } = {})`, `limpiarTemporalesSilencioso()` · Flags: `--completo`, `--dry-run`, `--json`, `--simular` | Limpieza automática y segura de logs, temporales y residuos de depuración en VIDEOCODE. |
| `scripts/lint_beats.mjs` | 463 | Exports: `auditarLintBeats({ proyecto, silencioso = false, json = false } = {})` · Flags: `--json`, `--proyecto` | — |
| `scripts/mezcla_pro.mjs` | 349 | Exports: `mezclarPro({ proyecto, publicar = false, forzar = false })` · Flags: `--forzar`, `--proyecto`, `--publicar` | Mezclador profesional genérico Float32 48 kHz estéreo para cualquier proyecto de VIDEOCODE. |
| `scripts/motor_calificador.mjs` | 328 | Exports: `esCalificacion(idRegla)`, `calificarRegla(regla)`, `motorCalificador(reglas, pesos = {})`, `parseCsv(texto)`, `esArchivoDesgloseDiario(nombreArchivo)`, `esFilaResumenVideo(fila, nombreArchivo = '')`, `leerFilasResumenReportes(dirReportes)`, `construirRetroalimentacion(dirReportes)`, `escribirCalificaciones({ proyecto, reglas, dirSalida, pesos = {}, retroalimentacion = null })`, `REGLAS_CALIFICACION` | — |
| `scripts/nucleo_proyectos.mjs` | 314 | Exports: `rutaRelativaRepo(ruta, raiz = RAIZ_REPO)`, `validarIdProyecto(idProyecto, raiz = RAIZ_REPO)`, `validarIdBeat(idBeat)`, `resolverRutasProyecto(idProyecto, raiz = RAIZ_REPO)`, `leerJsonOpcional(ruta)`, `leerJsonEstricto(ruta, etiqueta, raiz = RAIZ_REPO)`, `leerManifiestoProyecto(idProyecto, { obligatorio = false, raiz = RAIZ_REPO } = {})`, `leerGuionProyecto(idProyecto, { obligatorio = false, raiz = RAIZ_REPO } = {})`, `listarProyectos({ raiz = RAIZ_REPO } = {})`, `cargarTiemposProyecto(idProyecto, raiz = RAIZ_REPO)`, `RAIZ_REPO`, `CARPETA_PROYECTOS`, `CARPETA_SALIDA` | Módulo único de rutas, validación de IDs, lectura de proyectos y tiempos para VIDEOCODE. |
| `scripts/panel_simple.mjs` | 661 | Flags: `--puerto` | — |
| `scripts/patch_estado_escena.js` | 8 | Exports: `camaraFija(ctx, pos = [0, 0, 10], zoom = 1)` | — |
| `scripts/plan_mejoras_estado.mjs` | 178 | Flags: `--estado`, `--nota`, `--proyecto`, `--siguiente`, `--tarea` | Actualiza automáticamente el plan de mejoras de un proyecto (PLAN_MEJORAS.md). |
| `scripts/pre_vuelo.mjs` | 928 | Exports: `revisarGuionProyecto(proyecto)`, `revisarAvisosGuionProyecto(proyecto)`, `ejecutarPreVuelo(opciones = {})` · Flags: `--con-qa`, `--estricto`, `--json`, `--proyecto`, `--quiet`, `--silencioso`, `--sin-cache`, `--solo-sintaxis` | Pre-vuelo sin IA: valida sintaxis, imports, JSON y salud del repositorio |
| `scripts/probar_revisor.mjs` | 127 | — | — |
| `scripts/progreso.mjs` | 43 | Exports: `emitirProgreso({ fase, actual, total, detalle = '', activo = false })`, `crearEmisorProgreso(activo = false)`, `PREFIJO_PROGRESO` | Emisor estandarizado de eventos @@PROGRESO@@ para consumo por el backend web de VIDEOCODE. |
| `scripts/registrar_tokens.mjs` | 607 | Exports: `registrarGastoTokens({ proyecto, fase = 'correccion', modelo = 'desconocido', tokensIn = 0, tokensOut = 0, nota = '', origen = 'exacto', raiz = RAIZ, } = {})`, `importarGastoRuns({ proyecto = null, raiz = RAIZ } = {})`, `heredarGasto({ desde, hacia, raiz = RAIZ, motivo = '' } = {})`, `sincronizarGastoTokensEnRender({ proyecto, raiz = RAIZ } = {})` · Flags: `--fase`, `--importar-runs`, `--json`, `--modelo`, `--nota`, `--proyecto`, `--sincronizar`, `--tokens-in`, `--tokens-out` | Registro acumulativo de gasto de tokens de IA por proyecto (creación + modificaciones). |
| `scripts/render_preview.mjs` | 379 | Exports: `renderizarPreview(opciones = {})` · Flags: `--beat`, `--json`, `--json-progreso`, `--proyecto` | Hoja de contactos determinista de un proyecto o de un beat. |
| `scripts/render_video.mjs` | 1121 | Exports: `renderizarVideo(opciones = {})` · Flags: `--audio`, `--beat`, `--encoder`, `--exigir-qa`, `--forzar`, `--gpu`, `--incremental`, `--json`, `--json-progreso`, `--modo`, `--mudo`, `--proyecto`, `--workers` | Render de video con modo de máxima potencia (RTX 3050 + NVENC + todos los núcleos) y caché incremental por beat. |
| `scripts/reporte_proyecto.mjs` | 614 | Exports: `generarReporte(opciones = {})` · Flags: `--ayuda`, `--help` | Reporte unificado de un proyecto renderizado. |
| `scripts/restaurar_musica_hifi.py` | 227 | — | Restauración espectral Hi-Fi con validación matemática estricta (>= 0.95). |
| `scripts/resumir_referencias.mjs` | 199 | Exports: `resumirReferencias({ salida = RUTA_SALIDA_DEFECTO, ffprobe = true, max = 2000, silencioso = false } = {})` · Flags: `--json`, `--max`, `--salida`, `--sin-ffprobe` | Resume `referencias/` en un JSON compacto para que los agentes IA no lean |
| `scripts/revisar_beats.mjs` | 381 | — | — |
| `scripts/sincronizar_duraciones_beats.mjs` | 173 | Exports: `sincronizarDuracionesBeats({ proyecto, simular = false } = {})` · Flags: `--ayuda`, `--dry-run`, `--help`, `--json`, `--proyecto`, `--simular` | — |
| `scripts/snapshots.mjs` | 357 | Exports: `crearSnapshot({ proyecto, etiqueta = 'manual', descripcion = '' } = {})`, `asegurarSnapshotAntesDeReescribir({ proyecto, motivo = 'auto_pre_reescritura', maxEdadMinutos = 60, silencioso = false, } = {})`, `listarSnapshots({ proyecto } = {})`, `restaurarSnapshot({ proyecto, snapshot, crearRespaldoPrevio = false } = {})` · Flags: `--descripcion`, `--etiqueta`, `--json`, `--proyecto`, `--respaldo-previo`, `--snapshot` | Utilidad de snapshots seguros por proyecto (usable como módulo ES y CLI). |
| `scripts/telemetria.mjs` | 463 | Exports: `imprimirTabla(titulo, filas, escribir = console.log)`, `formatearMB(valor)`, `detectarWebGL(pagina)`, `MonitorTelemetria` | Telemetría compartida por los scripts de render de VIDEOCODE. |
| `scripts/tts_qwen3.py` | 287 | — | Worker por lote de Qwen3-TTS para VIDEOCODE. |
| `scripts/util_python.mjs` | 31 | Exports: `resolverPythonTts()` | Resolución portable del intérprete Python para audio y faster_whisper. |
| `scripts/util_tiempos.mjs` | 191 | Exports: `cargarTiemposProyecto(idProyecto, raiz = RAIZ_DEFECTO)`, `reconciliarTimeline(timelineNavegador, tiemposDisco)` | Lectura unificada de duraciones y tiempos por beat para los scripts CLI de VIDEOCODE. |
| `scripts/ver_beats.mjs` | 1359 | Exports: `evaluarBasicoRiqueza(b, umbrales = {})`, `evaluarTitularRect(titular, idBeat = '')`, `evaluarVelosLista(velos, idBeat = '')`, `evaluarBombaEstado({ habilitada = false, duracion = 0, tBomba = null, bomba = null, titular = null, idBeat = '' } = {})`, `evaluarParidadBucle(loopDiffHero, declaraBucle = false)`, `detectarBucleDeclarado({ carpetaProyecto, proyectoJson, guionJson })`, `inspeccionarDomActivo(docArg = null)`, `analizarCongelamientoBeats({ proyecto, beatNums = null, auditoriaDomNuevos = null, evaluarLoop = false, declaraBucle = null, } = {})`, `verBeats({ proyecto, beatsSpec = null, soloAnalizar = false })` · Flags: `--beats`, `--proyecto`, `--solo-analizar` | Captura 5 fotogramas clave (p = 0.08, 0.25, 0.50, 0.75, 0.92) de los beats solicitados, |
| `scripts/verificar_hecho.mjs` | 170 | Exports: `verificarHecho({ proyecto, conRender = false, sinPreVuelo = false, sinQa = false, estricto = false } = {})` · Flags: `--con-render`, `--estricto`, `--json`, `--proyecto`, `--sin-pre-vuelo`, `--sin-qa` | "Definición de hecho" de un proyecto VIDEOCODE: una sola orden que revisa |

## 6. Proyectos actuales y estado de `salida/`

| Proyecto (`--proyecto=...`) | Beats | Duración (fuente) | Guion | Utilería propia | Salidas disponibles |
|---|---:|---|---|---|---|
| `_pruebas/armado_mesa` | 4 | 12.40 s (proyecto.json) | Sí | — | — |
| `_pruebas/auditoria_estudio3d` | 3 | — | No | — | — |
| `_pruebas/demo_cartaron_3d_2d` | 3 | — | No | — | — |
| `_pruebas/demo_cartoon_3d_2d` | 3 | 12.00 s (proyecto.json) | No | — | — |
| `_pruebas/demo_editorial2d` | 3 | — | No | — | — |
| `_pruebas/demo_estudio3d` | 3 | — | No | — | — |
| `_pruebas/demo_flujo_10s` | 3 | — | Sí | — | — |
| `_pruebas/demo_graficos2d` | 1 | — | Sí | `anclasPalabras.js` | — |
| `_pruebas/escritorio_fiesta` | 6 | 24.00 s (proyecto.json) | No | `escritorio.js`, `oficina.js`, `rodillo.js` | — |
| `_pruebas/piloto_10s` | 3 | — | Sí | `anclasPalabras.js`, `propsPiloto.js` | — |
| `_pruebas/prueba_01` | 0 | — | No | — | — |
| `_pruebas/prueba_02` | 3 | — | No | — | — |
| `_pruebas/test_audio` | 2 | 6.60 s (proyecto.json) | Sí | — | — |
| `alcaldes_surrealistas_2026` | 10 | 123.40 s (audio_tiempos.json) | Sí | `celda.js`, `estadoEscena.js`, `letrero3d.js`, `oficina.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(7/15)` |
| `arbol_ingenieria` | 20 | 168.07 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `collage.js`, `ilustracionesArbol.js`, `plantaBeat.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(14/14)`, `arbol_ingenieria.mp4` |
| `babilonia_hombre_rico` | 18 | 124.27 s (audio_tiempos.json) | Sí | `acciones.js`, `anclasPalabras.js`, `babilonia3d.js`, `escenaCompartida.js`, `puestaEnEscena.js`, `subtitulosKaraoke.js`, `tinta2d.js`, `tintaPersonajes.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(14/14)`, `babilonia_hombre_rico.mp4` |
| `bancos_llaman_original` | 16 | 102.83 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `casa.js`, `componentesBanco.js`, `fuentes.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(14/14)`, `bancos_llaman_original.mp4` |
| `bancos_llaman_v2` | 15 | 132.00 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `bancos.js`, `componentesBanco.js`, `fuentes.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(14/14)`, `bancos_llaman_v2.mp4` |
| `bucle_montana_rusa` | 12 | — | Sí | `anclasPalabras.js`, `autosYExplosion.js`, `cieloYTerreno.js`, `entornoParque.js`, `escenaAuto.js`, `escenaCompartida.js`, `escenaMaestra.js`, `fxParque.js`, `montanaRusa.js`, `personajes2D3D.js`, `personajesFieles.js`, `pistasDetalladas.js`, `subtitulosKaraoke.js` | `mezcla.wav`, `qa(12/14)`, `bucle_montana_rusa.mp4` |
| `buffett_como_respirar_v2` | 8 | 155.17 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `arbol_reloj.js`, `balanza.js`, `caja_refrescos.js`, `capa_editorial.js`, `casa_vecino.js`, `colina_nieve.js`, `escena_paciencia.js`, `estadoEscena.js`, `extras_anexo_d.js`, `fx.js`, `mesa_cotidiana.js`, `paleta.js`, `panaderia_esquina.js`, `personaje_buffett.js`, `tablero_barrio.js`, `tarjetas_reglas.js` | `mezcla.wav`, `audio_tiempos.json`, `buffett_como_respirar_v2.mp4` |
| `buffett_rolls_royce` | 21 | 152.40 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `fuentes.js`, `revelado.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(8/11)`, `buffett_rolls_royce.mp4` |
| `buffett_rose_blumkin` | 23 | 149.87 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `escenaCompartida.js`, `estadoMundo.js`, `fuentes.js`, `mundoCalle.js`, `mundoCamino.js`, `mundoRing.js`, `mundoSotano.js`, `mundoTienda.js`, `props.js`, `reparto.js` | `mezcla.wav`, `audio_tiempos.json` |
| `cajero_familiar_fallecido` | 21 | 160.63 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `escenaCajero.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(15/15)`, `cajero_familiar_fallecido.mp4` |
| `celulas_ajenas` | 24 | 159.00 s (audio_tiempos.json) | Sí | `anatomiaKurzgesagt.js`, `anclasPalabras.js`, `capaEditorial.js`, `cineKurzgesagt.js`, `escenaCelulas.js`, `motorCgi25d.js`, `motorKurzgesagt.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(18/21)`, `celulas_ajenas.mp4` |
| `cinturon_inercia` | 24 | 166.70 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `entornoAuto.js`, `estadoEscena.js`, `mundoVivo.js`, `paletaCinturon.js`, `retractor3D.js`, `rutaCamara.js`, `subtitulosDinamicos.js`, `texturasCinturon.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(11/12)`, `cinturon_inercia.mp4` |
| `construir_terreno_suegros` | 17 | 113.70 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `escenaBeat.js`, `fuentes.js`, `ladrillos_base.js`, `ladrillos_props.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(8/11)`, `construir_terreno_suegros.mp4` |
| `cosas_de_antes` | 20 | 161.83 s (audio_tiempos.json) | Sí | — | `mezcla.wav`, `audio_tiempos.json`, `qa(15/15)`, `cosas_de_antes.mp4` |
| `cpccs_verdad_oculta_2026` | 24 | 165.00 s (audio_tiempos.json) | Sí | `animacionesAvanzadas.js`, `escenaCPCCS.js`, `estadoEscena.js`, `fxVisual.js`, `personajeMartha.js`, `tarjetas2d.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(15/15)`, `cpccs_verdad_oculta_2026.mp4` |
| `cuenta_congelada` | 21 | 165.73 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `fuentes.js`, `hielada.js`, `ilustraciones.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(11/15)`, `cuenta_congelada.mp4` |
| `cuenta_congelada_v2` | 15 | 130.33 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `componentesHielo.js`, `congelada.js`, `fuentes.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(14/14)`, `cuenta_congelada_v2.mp4` |
| `cuenta_embargada` | 16 | 108.30 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `componentesEmbargo.js`, `embargo.js`, `fuentes.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(14/14)`, `cuenta_embargada.mp4` |
| `cuenta_olvidada` | 21 | 173.23 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `cajon.js`, `componentesCajon.js`, `fuentes.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(14/14)`, `cuenta_olvidada.mp4` |
| `cuenta_olvidada_v2` | 15 | 126.47 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `componentesReloj.js`, `fuentes.js`, `reloj.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(14/14)`, `cuenta_olvidada_v2.mp4` |
| `culpa_del_presidente_ec` | 20 | 177.07 s (audio_tiempos.json) | Sí | `anclas.js`, `componentes.js`, `escenas.js`, `personajes.js` | `mezcla.wav`, `audio_tiempos.json`, `culpa_del_presidente_ec.mp4` |
| `democracia_parche_a_parche` | 20 | 169.13 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `ciudadanos.js`, `colcha.js`, `ilustraciones.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(9/12)`, `democracia_parche_a_parche.mp4` |
| `deudas_fallecido` | 20 | 169.33 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `buzon.js`, `fuentes.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(14/15)`, `deudas_fallecido.mp4` |
| `dinero_banco_fallecido` | 27 | 193.53 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `billetes.js`, `bovedaEstado.js`, `camara.js`, `camara2d.js`, `chipBanco.js`, `documentoSticker.js`, `estadoEscena.js`, `estudioV2.js`, `etiquetasGuion.js`, `familiaRecortes.js`, `fx2d.js`, `mapaPuntos.js`, `papel2d.js`, `papelExtra.js`, `propsBanco.js`, `propsV2.js`, `tarjetaCuenta.js`, `texto2d.js`, `texturas.js`, `ticketTurno.js`, `transiciones2d.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(10/15)`, `dinero_banco_fallecido.mp4` |
| `dinero_banco_quiebra` | 24 | 197.87 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `componentesBanco.js`, `fuentes.js`, `quiebra.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(14/14)`, `dinero_banco_quiebra.mp4` |
| `dinero_banco_quiebra_v2` | 18 | 164.53 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `componentesUsa.js`, `fuentes.js`, `quiebraV2.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(14/14)`, `dinero_banco_quiebra_v2.mp4` |
| `elecciones_catamayo_2026` | 28 | 212.70 s (audio_tiempos.json) | Sí | `estadoEscena.js`, `graficosElectorales.js`, `mapaParroquias.js`, `parqueCatamayo.js`, `personajeCandidato.js`, `urnaYBarras.js` | `mezcla.wav`, `audio_tiempos.json`, `elecciones_catamayo_2026.mp4` |
| `firma_de_aval` | 22 | 153.10 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `contrato.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(19/19)`, `firma_de_aval.mp4` |
| `ford_modelo_t` | 20 | 95.77 s (audio_tiempos.json) | Sí | `ensamblajeChica.js`, `fabricaFord.js`, `fordModeloT.js` | `mezcla.wav`, `audio_tiempos.json`, `ford_modelo_t.mp4` |
| `jarro_de_aire_boiler` | 22 | 145.03 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `camaraContinua.js`, `casaHidraulica.js`, `detallesPorBeat.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(14/14)`, `jarro_de_aire_boiler.mp4` |
| `la_puerta_de_los_19m` | 20 | 164.90 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `fuentes.js`, `puerta.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(9/12)`, `la_puerta_de_los_19m.mp4` |
| `minutos_regalados` | 17 | 126.43 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `propsMinutos.js`, `propsPiloto.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(14/14)`, `minutos_regalados.mp4` |
| `olla_express_por_dentro` | 20 | 151.90 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `camaraContinua.js`, `ollaExpress.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(9/12)`, `olla_express_por_dentro.mp4` |
| `pago_minimo_tarjeta` | 22 | 160.40 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `cinta.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(16/19)`, `pago_minimo_tarjeta.mp4` |
| `papeleta_cpccs_2026` | 24 | 141.73 s (audio_tiempos.json) | Sí | `escenaElectoral.js`, `estadoEscena.js`, `visorMemes.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(15/15)`, `papeleta_cpccs_2026.mp4` |
| `portero_penal_quieto` | 20 | 140.83 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `escenas_stupy.js`, `estadio.js`, `stupy_morph.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(16/18)`, `portero_penal_quieto.mp4` |
| `prestar_dinero_familia` | 20 | 156.00 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `ilustraciones.js`, `sobre.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(15/15)`, `prestar_dinero_familia.mp4` |
| `refrigerador_por_detras` | 22 | 160.27 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `escenaRefri.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(19/19)`, `refrigerador_por_detras.mp4` |
| `rentar_vs_comprar_casa` | 24 | 232.50 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `bombas.js`, `casa.js`, `componentesCasa.js`, `fondoCapas.js`, `fuentes.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(14/14)`, `rentar_vs_comprar_casa.mp4` |
| `rentar_vs_comprar_casa_en` | 24 | 226.87 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `casa.js`, `componentesCasa.js`, `fuentes.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(11/14)`, `rentar_vs_comprar_casa_en.mp4` |
| `ruedas_tren_v2` | 24 | 138.13 s (audio_tiempos.json) | Sí | `conjuntoRuedas.js`, `entornoFerroviario.js`, `estadoEscena.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(15/15)`, `ruedas_tren_v2.mp4` |
| `ruedas_tren_v3` | 24 | 168.87 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `capasHibridas2D.js`, `entornoFerroviario.js`, `escenaTrenV3.js`, `flechasPrecision.js`, `paletaTren.js`, `rutaCamara.js`, `vehiculosYMecanismos.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(14/14)`, `ruedas_tren_v3.mp4` |
| `ryzen_3300x_error_ingenieria` | 24 | 146.27 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `avatarChip.js`, `chipProcesador.js`, `estadoEscena.js`, `iconos.js`, `personajeNucleo.js`, `planoHabitaciones.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(15/15)`, `ryzen_3300x_error_ingenieria.mp4` |
| `seguro_casa_infonavit` | 25 | 157.53 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `casita.js`, `componentes_casita.js`, `fuentes.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(15/15)`, `seguro_casa_infonavit.mp4` |
| `sifon_lavabo` | 9 | 60.37 s (audio_tiempos.json) | Sí | `estadoEscena.js`, `sistemaPlomeria.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(10/15)`, `sifon_lavabo.mp4` |
| `telefono_segunda_mano` | 20 | 149.63 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `etiqueta.js`, `ilustraciones.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(16/19)`, `telefono_segunda_mano.mp4` |
| `test_ia_proyecto` | 1 | 150.00 s (proyecto.json) | Sí | — | — |
| `timbre_ciego_noche` | 27 | 177.90 s (audio_tiempos.json) | Sí | `estadoEscena.js`, `plantillaBeat.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(10/15)` |
| `titulo_de_adorno` | 21 | 154.33 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `editorial.js` | `mezcla.wav`, `audio_tiempos.json`, `titulo_de_adorno.mp4` |
| `trampa_tarjeta_debito` | 18 | 145.63 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `componentesDebito.js` | `mezcla.wav`, `audio_tiempos.json`, `trampa_tarjeta_debito.mp4` |
| `trampa_tarjeta_debito_v2` | 11 | 65.93 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `componentesV2.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(8/12)`, `trampa_tarjeta_debito_v2.mp4` |
| `transferencia_equivocada` | 21 | 165.97 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `buzon.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(12/12)`, `transferencia_equivocada.mp4` |
| `transferencia_equivocada_v2` | 21 | 163.77 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `buzonV2.js`, `componentesBuzon.js`, `fuentes.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(14/14)`, `transferencia_equivocada_v2.mp4` |
| `tres_errores_construccion` | 14 | 103.47 s (audio_tiempos.json) | Sí | `anclasPalabras.js`, `capas2DObra.js`, `construccionLego.js`, `escenaObra.js`, `maquetaCasa.js`, `paletaObra.js`, `personajeObra.js`, `rutaCamara.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(13/18)`, `tres_errores_construccion.mp4` |
| `valvula_check` | 6 | 39.63 s (audio_tiempos.json) | Sí | `sistemaValvula.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(8/15)`, `valvula_check.mp4` |
| `vigilancia_infrarroja` | 20 | 166.97 s (audio_tiempos.json) | Sí | `entornoLocal.js`, `estadoEscena.js`, `rackControl.js`, `sensoresYIntruso.js`, `sistemaCamaras.js` | `mezcla.wav`, `audio_tiempos.json`, `qa(15/15)`, `vigilancia_infrarroja.mp4` |
| `zhou_qunfei_cristal` | 21 | 170.77 s (audio_tiempos.json) | Sí | `anclasPalabras.js` | `mezcla.wav`, `audio_tiempos.json`, `zhou_qunfei_cristal.mp4` |

## 7. Contratos JSON y puente web (base de la GUI)

### 7.1 Caché incremental de audio (`salida/<id>/cache_audio/`)
- WAV individuales en `salida/<id>/cache_audio/<beat>.wav` + manifiesto `salida/<id>/cache_audio/hashes_audio.json`.
- Hash SHA-256 por beat calculado sobre: `texto` + configuración de `voz` + parámetros `sfx` del beat.
- `generar_audio.mjs` sintetiza solo beats cambiados (o todos con `--forzar`), reensambla `mezcla.wav` y `audio_tiempos.json` con FFmpeg y **nunca modifica `proyecto.json`**.

### 7.2 `salida/<id>/qa_resultados.json` (`scripts/auditoria_qa.mjs`)
```json
{
  "version": "qa/1",
  "proyecto": "<id>",
  "fuenteTiempos": "audio_tiempos.json | proyecto.json | null",
  "resumen": {
    "puertas_aprobadas": 15, "puertas_totales": 15, "porcentaje_puertas": 100,
    "reglas_aprobadas": 15, "reglas_alerta": 0, "reglas_fallo": 0, "reglas_totales": 15,
    "estado_general": "aprobado | alerta | fallo"
  },
  "reglas": [{ "id_regla": "...", "nombre": "...", "es_puerta": true, "estado": "aprobado|alerta|fallo", "valor_actual": 0, "objetivo": "...", "alcance": "global|beat_XX", "mensaje": "..." }]
}
```

### 7.3 Progreso parseable por `stdout` (`--json-progreso`)
- Soportado en `generar_audio.mjs`, `render_preview.mjs`, `auditoria_qa.mjs` y `render_video.mjs` (logs humanos pasan a `stderr`).
- Formato exacto de cada línea en `stdout`:
```text
@@PROGRESO@@ {"fase":"render","actual":120,"total":3600,"porcentaje":3.3,"detalle":"Frame 120/3600"}
```
- Fases por script: `generar_audio` (`preparacion`, `sintesis`, `mezcla`, `completado`), `render_preview` (`preparacion`, `captura`, `ensamblaje`, `completado`), `auditoria_qa` (`lectura`, `analisis_visual`, `evaluacion`, `completado`), `render_video` (`preparacion`, `render`, `concatenacion`, `completado`).

### 7.4 Control interactivo `window.VIDEOCODE_CONTROL` y `window.postMessage`
- Canal obligatorio: `"canal": "videocode"`. No altera el render determinista `window.irAFrame(frame, fps)` de Playwright.
- **Comandos (Padre → Iframe):** `{ "canal": "videocode", "tipo": "comando", "idSolicitud": "req_1", "comando": "<cmd>", "parametros": { ... } }`
  - `irATiempo({ segundos })` · `irABeat({ idBeat })` · `reproducir()` · `pausar()` · `alternarZonaSegura({ activo? })` · `recargarBeat({ idBeat, forzarRecargaPagina? })` · `obtenerEstado()`
- **Eventos (Iframe → Padre):**
  - `listo`: `{ canal, tipo: "listo", estado }`
  - `respuesta`: `{ canal, tipo: "respuesta", idSolicitud, comando, ok, resultado?, estado?, error? }`
  - `tiempo`: `{ canal, tipo: "tiempo", tiempoActual, frameActual, duracionTotal, beatActual, indiceBeatActual, progresoBeat, reproduciendo }`
  - `cambio_beat`: `{ canal, tipo: "cambio_beat", beatAnterior, beatActual, tiempoActual, estado }`
  - `estado`: `{ canal, tipo: "estado", estado }`
  - `error`: `{ canal, tipo: "error", origen: "runtime|promesa|beat|comando", beatActual, tiempoActual, mensaje, archivo?, linea?, columna?, pila? }`
- En modo navegador interactivo, `reproducir()` sincroniza automáticamente con `/salida/<id>/mezcla.wav` (o reloj local si no existe audio).

### 7.5 Snapshots y contexto IA por beat
- `scripts/snapshots.mjs <crear|listar|restaurar> --proyecto=<id> [--etiqueta=<tag>] [--snapshot=<id>] [--json]` → respalda/restaura `guion.json`, `proyecto.json`, `proyecto.js`, `utileria/` y `beats/` en `proyectos/<id>/.snapshots/<timestamp>_<etiqueta>/`.
- `scripts/contexto_beat.mjs <id_proyecto> <id_beat> [--salida=<ruta>] [--incluir-api]` → devuelve JSON compacto con `codigo`, `guion`, `tiempos`, `qa` (alertas filtradas), `preview` y `referenciaApi` (`reglas/API_MOTOR.md`).

