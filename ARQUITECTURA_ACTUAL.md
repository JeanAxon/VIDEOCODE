<!-- huella:74b9c321cf7dd374 -->
<!-- actualizado:2026-12-27T23:25:58.250Z -->
# Arquitectura actual — VIDEOCODE

> **Documento autogenerado.** Lo escribe `scripts/actualizar_mapa.mjs` en cada `npm run mapa` (y tras cada render). No editar a mano.
> Para leer solo lo necesario usa [`mapa/INDICE.md`](mapa/INDICE.md); el inventario completo está en [`MAPA_PROYECTO.md`](MAPA_PROYECTO.md).

## 1. Resumen ejecutivo

| Métrica | Valor |
|---|---:|
| Módulos en `motor/` | 9 |
| Módulos en la raíz de `libreria/` | 135 (12 subcarpeta(s) más) |
| Scripts y utilidades en `scripts/` | 185 |
| Documentos de reglas | 57 |
| Archivos de interfaz | 21 |
| Proyectos activos | 113 |
| Beats en proyectos activos | 1851 |
| Pruebas y demos (`proyectos/_pruebas/`) | 31 |
| Proyectos archivados en `archivo/` | 0 |
| Integridad | Sin proyectos retirados |

## 2. Capas y dirección de las dependencias

```text
interfaz/  →  contratos web (postMessage, --json, @@PROGRESO@@)
scripts/   →  orquesta: audio, QA, preview, render, mapa, tokens, snapshots
proyectos/<id>/  →  beats + utilería local + guion.json
libreria/  →  primitivas 3D reutilizables y SFX base
motor/     →  WebGL determinista, materiales toon, HUD, timeline
```

- `motor/` no importa de `libreria/` ni de `proyectos/`: es la base sin dependencias internas.
- `libreria/` importa de `motor/` (materiales y utilidades de escena) y, en casos puntuales, de otras primitivas.
- `proyectos/<id>/` importa de `motor/`, de `libreria/` y de su propia `utileria/`.
- `scripts/` habla con todo por CLI y sistema de archivos, nunca por import de beats.
- `interfaz/` consume los contratos de §5; no conoce detalles de los beats.

## 3. Inventario de módulos

### 3.1 `motor/`

| Archivo | Líneas | Exportaciones públicas | Rol |
|---|---:|---|---|
| `motor/camaraPlanos.js` | 469 | `camaraPorPlanos(planos, t, sujetos)`, `aplicarMovimientoCamara(estado, mov, progreso, intensidad = 1)`, `sujetoDesdeObjeto(objeto3D, opts = {})`, `evaluarRelojVelocidad(nodos, t)`, `impulsoAmortiguado(t, t0, duracion = 0.24)`, `calcularActitudOrganica(t, opciones = {})`, `aplicarActitudCamara(camara, actitud, profundidad, alturaReferencia = 1280)`, `crearSplineC2(puntos)`, `proyectarPuenteEscena({ origenMundo, camaraOrigen, destinoMundo, camaraDestino, progreso = 0, })` | — |
| `motor/escenaBase.js` | 1260 | `crearPlanoCorte(normalVec3, constante = 0)`, `aplicarMicroMovimientoCamara(rigCamara, progreso, opciones = {})`, `progresoTramo(t, inicio, fin, curva = easing.lineal)`, `mezclar(a, b, f)`, `escenaTieneObjetosVisibles(escena)`, `crearEscenaBase(opciones = {})`, `ANCHO_BASE`, `ALTO_BASE`, `PRESETS_ENTORNO`, `easing` | — |
| `motor/hud.js` | 316 | `crearHUD(opciones = {})` | — |
| `motor/materiales.js` | 140 | `crearAleatorio(semilla = 1337)`, `obtenerMapaGradienteToon()`, `crearMaterialToon(colorHex, texturaOpcional = null, opcionesExtra = {})`, `crearMaterialFantasma(colorHex, opacidad = 0.28, opcionesExtra = {})`, `agregarAristasNegras(malla, opciones = {})`, `PALETA` | — |
| `motor/postProceso.js` | 1155 | `listarPostProcesos()`, `resolverPostProceso(idOConfig = 'ninguno', temaOpcional = null)`, `crearPostProceso({ contenedor = null, idBase = 'vc-postproceso' } = {})`, `POSTPROCESO_PRESETS` | Motor determinista de post-procesado visual transversal (`motor/postProceso.js`). |
| `motor/rayosRapidos.js` | 117 | `instalarRayosRapidos()` | Acelera los rayos (THREE.Raycaster) contra mallas grandes sin cambiar ni un decimal del resultado. |
| `motor/revisor.js` | 589 | `etiquetar(objeto, opts = {})`, `crearRevisor(escena, camara, renderizador, opciones = {})`, `montarPanelOpticaEnVivo(base, opciones = {})` | — |
| `motor/temas.js` | 793 | `colorAHexNumero(hexStr, respaldo = 0x141414)`, `entorno3dANumeros(entorno3d = {})`, `listarTemas()`, `obtenerTema(idOConfig = TEMA_DEFECTO)`, `aplicarTemaDOM(contenedor = null, idOConfig = TEMA_DEFECTO)`, `TEMA_DEFECTO`, `TEMAS` | Catálogo unificado de Temas visuales para VIDEOCODE (`motor/temas.js`). |
| `motor/timeline.js` | 1401 | `sincronizarBeatsConTiempos(beats, tiemposAudio, manifiestoRespaldo = null)`, `sincronizarBeatsConProyecto(beats, manifiesto, tiemposAudio = null)`, `cargarTiemposAudio(idProyecto)`, `esBeatPerezoso(beat, preparacionPerezosaGlobal = false)`, `crearTimeline(base, hud, beats, opciones = {})` | Orquestador determinista por Beats + puente interactivo para VIDEOCODE. |

### 3.2 `libreria/`

| Archivo | Líneas | Exportaciones públicas | Rol |
|---|---:|---|---|
| `libreria/bolaDisco.js` | 358 | `crearBolaDisco({ radio = 0.42, cantidadReflejos = 65, semilla = 808, } = {})` | — |
| `libreria/bosqueFauna.js` | 491 | `crearBosqueFondo({ semilla = 2026 } = {})`, `crearAntilope({ escala = 1.0 } = {})`, `crearSiluetaLeon({ escala = 1.0 } = {})`, `crearLeon` | — |
| `libreria/camara3d.js` | 415 | `aplicarAtmosfera(ctx, presetOConfig = 'estudio_claro', { suelos = [], intensidadSol, intensidadHemi, fondoHex, niebla, mostrarCesped, colorSol } = {})`, `fijarCamara3D(ctx, { pos = [0, 3, 10], objetivo = [0, 0, 0], zoom = 1, deriva = 0.45 } = {})`, `moverCamara3D(ctx, { desde = {}, hasta = {}, progreso = 0, curva = easing.easeInOutCubic, deriva = 0.5, micro = null } = {})`, `coreografiaCamara3D(ctx, { tipo = 'dolly', progreso = 0, tLocal = 0, pos = [0, 3, 10], objetivo = [0, 0, 0], zoom = 1, intensidad = 1, direccion = 1, tImpacto = 0.4, semilla = 1, deriva = 0.25, } = {})`, `ATMOSFERAS_3D` | Primitivas deterministas de atmósfera, encuadre y coreografía de cámara 3D (@libreria/camara3d.js). |
| `libreria/capas2d.js` | 942 | `crearCapa2D(opciones = {})` | Primitivas 2D/SVG deterministas para combinar motion graphics 2D sobre escenas 3D de VIDEOCODE. |
| `libreria/cesped.js` | 116 | `crearCesped(opciones = {})` | — |
| `libreria/diagramas.js` | 142 | `crearFlecha3D(opciones = {})`, `crearFlujoCurva(puntosVec3, opciones = {})` | — |
| `libreria/editorial2d/camaraEditorial.js` | 401 | `obtenerMundoEditorial2D(ctx, clave, construirMundo, opciones = {})`, `calcularPlanoPersonaje(personaje, tipoPlano = 'plano_medio', opciones = {})`, `interpolarCamaraContinua(estadoDesde, estadoHasta, progreso, curva = 'suave')`, `aplicarCamaraContinua(escena, estado = {})`, `aplicarEnfoqueCapas(escena, opciones = {})`, `crearBarridoFrente(capaFrente, opciones = {})`, `aplicarRespiracionCamara(estado = {}, tSeg = 0, { amplitudX = 4.5, amplitudY = 3.0, amplitudRot = 0.28, frecuencia = 0.75 } = {})`, `aplicarSacudidaEditorial(estado = {}, tSeg = 0, tImpacto = 0, { intensidad = 12, duracion = 0.32 } = {})`, `aplicarAtmosferaEditorial(svgRaiz, opciones = {})`, `PLANOS_EDITORIALES` | camaraEditorial.js — camara cinematografica determinista para @libreria/editorial2d/. |
| `libreria/editorial2d/compositor.js` | 132 | `crearEscenaEditorial2D(padreSvg, opciones = {})` | compositor.js — escena editorial con capas de paralaje y orden por profundidad (Y-sorting). |
| `libreria/editorial2d/criaturas2d.js` | 179 | `crearPerroEditorial2D(padreSvg, opciones = {})` | criaturas2d.js — criaturas editoriales cuadrupedas con el mismo motor FK ciclico. |
| `libreria/editorial2d/entorno2d.js` | 623 | `crearEntornoEditorial2D(padreSvg, opciones = {})`, `AMBIENTES_EDITORIALES` | entorno2d.js — fondo panoramico editorial con parallax determinista desde tSeg. |
| `libreria/editorial2d/index.js` | 71 | — | index.js — exportaciones publicas de @libreria/editorial2d/ |
| `libreria/editorial2d/nucleo.js` | 154 | `lim(v, min, max)`, `mezcla(a, b, t)`, `suavizar(t)`, `suavizarMas(t)`, `hash01(n)`, `modPositivo(v, m)`, `crearElSvg(etiqueta, atributos = {}, padre = null)`, `asegurarSvgContenedor(padre, opciones = {})`, `catmullRomCiclico(p0, p1, p2, p3, t)`, `evaluarCurvaCiclica(muestras, fase)`, `mezclar3Poses(izq, centro, der, giro)`, `construirCapsulaTangente(x1, y1, r1, x2, y2, r2)`, `NS_SVG`, `GRADOS_A_RAD` | nucleo.js — matematicas puras y ayudantes SVG del rig editorial 2D. |
| `libreria/editorial2d/personaje2d.js` | 1216 | `evaluarLipSyncAnclas(tSeg, palabras = [])`, `evaluarEstadoFacialBase(tSeg, expresion, faseParpadeo = 0)`, `calcularPiernaFK(fase, prop)`, `calibrarVelocidadSueloFK(prop, periodoPaso)`, `crearPersonajeEditorial2D(padreSvg, opciones = {})` | personaje2d.js — rig bipedo FK, bloqueo vertical de suela y rig facial 2.5D. |
| `libreria/editorial2d/presets.js` | 477 | `CICLO_CAMINATA_FK`, `SECUENCIA_FACIAL_ALEGRE`, `PRESETS_PERSONAJE` | presets.js — ciclo FK de 8 fotogramas y datos de personaje del rig editorial 2D. |
| `libreria/editorial2d/props2d.js` | 463 | `crearCasaEditorial2D(padreSvg, opciones = {})`, `crearArbolEditorial2D(padreSvg, opciones = {})`, `crearMesaEditorial2D(padreSvg, opciones = {})`, `crearSillaEditorial2D(padreSvg, opciones = {})`, `crearMostradorEditorial2D(padreSvg, opciones = {})`, `crearLaptopEditorial2D(padreSvg, opciones = {})`, `crearPropManoEditorial2D(padreSvg, opciones = {})` | props2d.js — props editoriales parametricas con paleta y sockets. |
| `libreria/editorial2d/propsExtra2d.js` | 284 | `crearAutoEditorial2D(padreSvg, opciones = {})`, `crearFarolaEditorial2D(padreSvg, opciones = {})`, `crearSofaEditorial2D(padreSvg, opciones = {})`, `crearPlantaMacetaEditorial2D(padreSvg, opciones = {})`, `crearEstanteriaEditorial2D(padreSvg, opciones = {})`, `crearCajeroEditorial2D(padreSvg, opciones = {})` | propsExtra2d.js — 6 props editoriales adicionales con sombreado editorial, Y-sorting y sockets. |
| `libreria/escenarios2d/base.js` | 46 | `ambiente(hora = 'dia', clima = 'despejado')`, `camara({ x = 0, alto = 1.5, z = 0, foco = 1000, horizonte = 690, ancho = 720, largo = 1280 } = {})`, `TINTA`, `lim`, `mz`, `n`, `azar`, `mezcla`, `oscuro`, `claro`, `idDe`, `def`, `degradado`, `trazo` | Base de los escenarios: luz según la hora, cámara en metros y trazos. Todo es función de sus datos y de `t`. |
| `libreria/escenarios2d/cielo.js` | 56 | `nube(x, y, ancho, s, A, op = 1)`, `cielo(q, A, C, t = 0)`, `clima(A, C, t = 0)`, `bancos(A, C, t = 0)` | Cielo por ficha: sol, luna con fase, estrellas, nubes, auroras y clima. Se mueve solo con `t`. |
| `libreria/escenarios2d/construcciones.js` | 92 | `edificio(q, A, C, t = 0)`, `casa(q, A, C, t = 0)`, `ciudad({ z = 90, cantidad = 16, alto = 14, semilla = 3, colores = ['#8E7BB5', '#C98A7A', '#7F9CC9', '#B9A07E', '#6E8FA8'], x = 0, ancho = null } = {}, A, C, t = 0)` | Edificios y casas con volumen real: se calculan en metros y se proyectan con la cámara. (x, z) = centro de la fachada. |
| `libreria/escenarios2d/index.js` | 66 | `escenario(ficha, t = 0)`, `UNIDADES_PERSONA` | Fondos y lugares 2D en metros (@libreria/escenarios2d/index.js). Guía: GUIA.md. |
| `libreria/escenarios2d/lugares.js` | 24 | `LUGARES` | Lugares hechos: cada uno es una ficha. Copia el más parecido y cambia hora, clima, colores o cosas. |
| `libreria/escenarios2d/objetos.js` | 214 | `resplandor(tipo, q, A)`, `OBJETOS`, `pinta`, `CUELGAN`, `ANCHO_SOMBRA` | Objetos cotidianos en centímetros: apoyo en (0,0), hacia arriba es −y. `d` trae los colores ya teñidos por la luz. |
| `libreria/estadoEscena.js` | 390 | `descartarObjeto3D(obj3D, opciones = {})`, `crearGestorEscena(ctx, { clave = 'gestorEscena', construir = null, alReiniciar = null } = {})` | Gestor determinista de estado de escena 3D y overlays 2D/híbridos (@libreria/estadoEscena.js). |
| `libreria/estudio3d/animacion3d.js` | 301 | `animarEnCurva(obj3D, curvaTHREE, u, { desfaseNormal = 0.5, inclinacion = 0, planoXY = true } = {})`, `fisicaProyectil(obj3D, { origen = [0, 0, 0], velocidad = [0, 8, 0], gravedad = 12, giro = [4, 2, 5], t = 0, sueloY = 0, } = {})`, `animarResorte(valorInicio, valorObjetivo, t, { rigidez = 180, amortiguacion = 14 } = {})`, `animarReboteCaida(obj3D, progreso, { altura = 3.5, yFinal = 0, squash = 0.28, escalaBase = null } = {})`, `animarDeformacionEscala(obj3D, progreso, { desde = [1, 1, 1], hasta = [0.7, 1.3, 1], curva = curvas.smootherstep } = {})` | ============================================================================ |
| `libreria/estudio3d/camaraCine.js` | 1126 | `sacudidaImpacto(t, tImpacto, { intensidad = 0.2, duracion = 0.24, frecuencia = 60 } = {},)`, `encuadrarSeguro9x16({ anchoObjetos = 2.6, altoObjetos = 2.4, fov = 42, margen = 0.14, aspecto = 9 / 16, } = {})`, `convertirCamara2Da3D({ x = 360, y = 640, zoom = 1, ancho = 720, alto = 1280, altoMundo = 5.4, centroMundo = [0, 1.35, 0], fov = 42, ejeZ = null, compensarSubtitulos = 0, } = {})`, `convertirCamara3Da2D({ pos = [0, 1.35, 7], objetivo = [0, 1.35, 0], fov = 42, ancho = 720, alto = 1280, altoMundo = 5.4, centroMundo = [0, 1.35, 0], } = {})`, `sincronizarCapa2D(elemento, estadoCamara = null, { factorSacudida = 90, sincronizarRoll = true, escalaExtra = 1, opacidad = null, desfasePx = [0, 0], } = {},)`, `crearCamaraCine(ctx)`, `crearTransicionCine(contenedor = null)` | Cámara cinematográfica determinista, planos secuenciales, puente 2D↔3D y transiciones de cine 3D. |
| `libreria/estudio3d/compositor3d.js` | 392 | `componerEscena3D({ id, duracion = 5, atmosfera = 'dia_soleado', escenario = null, construir = null, alActivar = null, actualizar = null, planosCamara = null, transicion = null, capa2D = null, sincronizarCapa2D = false, } = {})` | Compositor declarativo de escenas y beats 3D para @motor/timeline (libreria/estudio3d/compositor3d.js). |
| `libreria/estudio3d/escenarios3d.js` | 1345 | `aplicarIluminacionCine(ctx, preset = 'dia_soleado')`, `crearDomoCielo3D({ modo = 'dia', semilla = 1 } = {})`, `crearTerrenoOndulado({ ancho = 220, profundidad = 220, tipoTextura = 'cesped', modoNoche = false, parcheCentro = null, colinas = true, semilla = 1, } = {})`, `crearArbolEstilizado({ tipo = 'frondoso', escala = 1, semilla = 1 } = {})`, `crearNoria3D({ radio = 10, alturaEje = 12 } = {})`, `crearCarpaFeria3D({ color1 = 0xd93829, color2 = 0xfff8eb } = {})`, `crearEscenario3D(preset = 'parque_dia', opciones = {})` | Iluminación cinematográfica, cielos pintados, terrenos, vegetación y arquitectura de feria 3D. |
| `libreria/estudio3d/escenariosCotidianos3d.js` | 882 | `crearSombraContacto3D({ radioX = 1.1, radioZ = 1.1, opacidad = 0.42 } = {})`, `crearEfectosAtmosfera3D({ tipo = 'polvo_dorado', cantidad = 46, area = [10, 6.5, 10], color = 0xffe49e, conRayos = true, semilla = 1, } = {})`, `aplicarLookCine3D(ctx, preset = 'pixar_dorado', { conSombras = true, conPostOptico = true } = {})`, `aplicarPostOptico3D(ctx, preset = 'pixar_dorado', { intensidad = 1.0 } = {})`, `construirPlanoCine3D(tipo = 'PM_ACCION', { t0 = 0, t1 = 4.0, objetivo = [0, 1.35, 0], direccion = 1, distancia = null } = {})`, `crearEscenarioCalleUrbana3D({ modo = 'tarde', semilla = 1 } = {})`, `crearEscenarioOficina3D({ semilla = 2 } = {})`, `crearEscenarioSalaHogar3D({ semilla = 3 } = {})`, `LOOKS_CINE_3D`, `PLANOS_CINE_3D` | Escenarios cotidianos 3D con texturas procedurales PBR, efectos volumétricos (god rays, halos, polvo/lluvia), |
| `libreria/estudio3d/fisicaEstudio3d.js` | 276 | `auditarColisiones3D(pares = [], { tolerancia = 0.03 } = {})`, `separarSinTraspasar3D(objMovil, obstaculos = [], { margen = 0.04 } = {})`, `apoyarSobreSuperficie3D(obj, superficieOSueloY = 0, { holgura = 0 } = {})`, `simularChoque3D(obj, t, { tImpacto = 0.5, posicionBase = [0, 0, 0], direccion = [1, 0, 0], velocidadInicial = 4.5, friccion = 5.5, inclinacionMax = 0.28, } = {})`, `crearObjetoRompible3D({ forma = 'vidrio', ancho = 1.6, alto = 1.4, profundidad = 0.14, color = null, fragmentos = 18, sueloY = 0, gravedad = 9.8, restitucion = 0.36, semilla = 1, } = {})` | Física determinista, anti-interpenetración y fractura de objetos 3D (@libreria/estudio3d/fisicaEstudio3d.js). |
| `libreria/estudio3d/index.js` | 14 | — | Punto de entrada (barrel) del módulo Estudio 3D de VIDEOCODE (libreria/estudio3d/index.js). |
| `libreria/estudio3d/materiales3d.js` | 902 | `crearTexturaPintada(tipo, { colorBase, colorDetalle, semilla = 1, repetir = [1, 1] } = {})`, `agregarTinta(malla, { color = 0x1a1420, grosor = 1.035, modo = 'silueta', opacidad = 0.85, angulo = 28 } = {})`, `crearMaterialEstilizado({ color = 0xffffff, rugosidad, roughness, metalicidad, metalness, textura = null, map = null, emisivo, emissive, intensidadEmisivo, emissiveIntensity, transparente, transparent, opacidad, opacity, lado, side, flatShading = false, } = {})`, `PALETAS_3D` | Paletas 3D curadas, texturas procedurales pintadas en Canvas 2D, contornos estilizados y materiales (@libreria/estudio3d/materiales3d.js). |
| `libreria/estudio3d/mundoVivo3d.js` | 421 | `crearNubes3D({ cantidad = 6, altura = 8.5, rangoX = 28, rangoZ = [-18, -6], velocidad = 0.85, color = 0xfffaf2, semilla = 1, } = {})`, `crearViento3D({ cantidadHojas = 24, area = [14, 5.5, 10], velocidad = 3.2, color = 0x57b86f, semilla = 2, } = {})`, `aplicarVientoObjeto(obj3D, t = 0, { fuerza = 0.08, frecuencia = 2.1, fase = 0 } = {})`, `crearAguaCorriente3D({ ancho = 4.2, largo = 20, velocidad = 0.55, colorAgua = '#2c8ec9', colorEspuma = '#dff6ff', } = {})`, `crearCicloSolar3D({ radioArco = 18, zFondo = -16, tamanoSol = 1.65 } = {})`, `animarVehiculoConRuedas(vehiculo, { desde = [-4, 0, 0], hasta = [4, 0, 0], progreso = 0, radioRueda = 0.42, curva = curvas.smootherstep, conSuspension = true, t = 0, } = {})`, `crearPerro3D({ colorPelaje = 0xc68642, colorMancha = 0x5c3a21, escala = 1.0 } = {})`, `crearBandadaPajaros3D({ cantidad = 5, altura = 6.2, radio = 7.5, velocidad = 0.65, color = 0x222938, semilla = 3, } = {})` | Mundo Vivo 3D y Cinemática Ambiental/Fauna (@libreria/estudio3d/mundoVivo3d.js). |
| `libreria/estudio3d/nucleo.js` | 262 | `crearRng(semilla = 1)`, `lim(v, a = 0, b = 1)`, `mezcla(a, b, t)`, `tramo(t, a, b, curva = curvas.smootherstep)`, `squashStretch(obj3D, factor = 0, { eje = 'y', escalaBase = [1, 1, 1] } = {})`, `oscilar(t, { frecuencia = 2, amplitud = 1, fase = 0 } = {})`, `interpolarVec3(a, b, t, curva = curvas.lineal)`, `curvas` | Núcleo matemático y de animación determinista para @libreria/estudio3d/. |
| `libreria/estudio3d/personaje3d.js` | 2889 | `crearPersonajeEstudio3D(opciones = {})`, `EXPRESIONES_3D`, `ANIMACIONES_PERSONAJE`, `ASPECTO_DEFECTO` | Personajes 3D articulados de estudio (estilo Pixar/cartoon 3D + rostro 2D HD + modo híbrido 2D/3D). |
| `libreria/estudio3d/props3d.js` | 1545 | `crearVehiculo3D(tipo = 'sedan_clasico', { color = 0x3ad6c8, colorTecho = 0xf5f1dc, etiqueta = '' } = {})`, `crearPistaParametrica3D(puntosVec3, { estilo = 'celosia', colorMetal = 0x2f3640, colorSoportes = 0x7c5c3e, conPilares = true, muestras = 110 } = {})`, `crearLetrero3D(texto, { estilo = 'colgante', ancho = 5.5, alto = 1.1, fondo = '#f7efe0', colorTexto = '#b82525', borde = '#b82525', } = {})`, `crearPropEscena3D(tipo, opciones = {})` | Props, vehículos, pistas paramétricas y letreros 3D estilizados (libreria/estudio3d/props3d.js). |
| `libreria/estudio3d/vfx3d.js` | 1139 | `crearSistemaChispas3D({ cantidad = 20, color = 0xffe066, gravedad = 9.8, radio = 0.14, semilla = 1, } = {})`, `crearNubeHumo3D({ cantidad = 16, color = 0xf0f2f5, tamano = 0.7, dispersion = 3.5, semilla = 2, } = {})`, `crearExplosionHongo3D({ escala = 1, semilla = 3 } = {})`, `crearConfeti3D({ cantidad = 48, colores = [0xe63946, 0xffbe0b, 0x3a86ff, 0x2ec4b6, 0xff99c8], area = [8, 6, 8], semilla = 4, } = {})`, `crearEstelaLuminosa3D(curvaTHREE, { uInicio = 0, uFin = 1, color = 0xffc845, radio = 0.24, segmentos = 48, } = {})`, `crearLineasAccion3D({ color = 0xffffff, cantidad = 18, radio = 4.5, semilla = 5, } = {})` | ============================================================================ |
| `libreria/estudioFintech.js` | 857 | `crearTarjetaMetalica3D(opciones = {})`, `crearAbanicoTarjetas3D(opciones = {})`, `crearCelularFintech3D(opciones = {})`, `crearNotificacionVidrioDOM(opciones = {})`, `crearMaterialTextoFresnel3D(opciones = {})`, `crearTitularBrilloMetalicoDOM(texto, opciones = {})`, `latLonAVector3(latGrados, lonGrados, radio = 1)`, `crearGloboRutas3D(opciones = {})`, `crearIluminacionDinamica(claves = null)`, `crearCursorFintechDOM(opciones = {})` | Primitivas listas para usar del estilo «Fintech Vidrio Líquido» (`libreria/estudioFintech.js`). |
| `libreria/fx.js` | 712 | `crearPolvoImpacto(posicion, tInicio, opciones = {})`, `crearLluviaObjetos(geometria, material, opciones = {})`, `crearLluviaAgua(opciones = {})`, `crearAnilloPulso3D(opciones = {})`, `crearEstallido3D(opciones = {})`, `crearLineasVelocidad3D(opciones = {})`, `crearOndasAlerta3D(opciones = {})` | — |
| `libreria/fxPantalla.js` | 411 | `movimientoReducidoActivo()`, `crearFXPantalla(contenedor = null, { id = 'fx-pantalla-videocode', zIndex = 5600, ctx = null } = {})` | Efectos deterministas de pantalla 2D sobre escenas WebGL o híbridas (@libreria/fxPantalla.js). |
| `libreria/glbAnimado.js` | 118 | `cargarModeloGLB(rutaUrl, opciones = {})` | Cargador determinista de personajes y props .glb para VIDEOCODE (Three.js) |
| `libreria/graficosDatos.js` | 383 | `crearGeometriaSiluetaPNG(textura, tamPlano = 0.72, { rayos = 72, margenInternoPx = 2.5 } = {})`, `obtenerTexturaPlaca3D(texto, { colorTexto = '#FFFFFF', nombre = '', etiquetaSuperior = '', destacarCabecera = false } = {})`, `crearBarraDatos3D({ colorHex = 0x3b82f6, ancho = 1.18, profundidad = 0.92, nombre = 'barra_datos_3d', } = {})`, `crearPastelPiso3D({ tajadas = [ { porcentaje: 0.25, colorHex: 0xf59e0b, separacion: 0.08 }, { porcentaje: 0.75, colorHex: 0x22c55e, separacion: 0.04 }, ], radio = 2.55, altura = 0.16, anguloInicial = 0, nombre = 'pastel_piso_3d', } = {})`, `crearFlujoObjetosArco({ origen = new THREE.Vector3(-2, 0.6, 0)` | — |
| `libreria/laboratorio2d/catalogo.js` | 109 | `PLANTILLAS_LAB`, `PLANOS_POR_PLANTILLA_LAB`, `OBJETOS_LAB`, `FONDOS_LAB`, `ACENTOS_NOMBRES_LAB`, `FIGURAS_LAB`, `VERSION_ESCENAS_DIRECTOR`, `ACTORES_DIRECTOR`, `TIPOS_ACTOR_DIRECTOR`, `VERBOS_DIRECTOR`, `RELACIONES_DIRECTOR`, `FORMAS_PUNTOS`, `TAMANOS_DIRECTOR`, `CAMARAS_DIRECTOR`, `SUBTITULOS_DIRECTOR` | Catálogo sin DOM del Laboratorio 2D (@libreria/laboratorio2d/catalogo.js). |
| `libreria/laboratorio2d/director.js` | 1255 | `construirBeatsDirector(escenas, anclas = null)`, `VERSION_DIRECTOR` | Director de plano secuencia del Laboratorio 2D (@libreria/laboratorio2d/director.js). |
| `libreria/laboratorio2d/escena.js` | 299 | `actorPantalla(g, def, R, H)`, `actorCajero(g, def, R, H)`, `actorDocumento(g, def, R, H)`, `mezclaColor(a, b, p)`, `TIPOS_FILA`, `VERBOS_FILA` | ============================================================================= |
| `libreria/laboratorio2d/estilo.js` | 195 | `acento(nombre = 'naranja')`, `tramo(t, a, b, curva = ease.out)`, `llegada(p)`, `poner(g, { x = 0, y = 0, escala = 1, rot = 0, opacidad = 1 } = {})`, `lienzo(capa, id)`, `nuevoId(prefijo = 'lab')`, `definirTramas(svg, { color = '#000000', opacidad = 0.38 } = {})`, `texto(padre, contenido, { x = 0, y = 0, fs = 40, color = LAB.blanco, mono = false, peso = null, ancla = 'middle', espaciado = null, mayusculas = false, } = {})`, `anchoTexto(contenido, fs, mono = false)`, `formatearNumero(valor, decimales = 0)`, `normalizar(s)`, `tiempoDe(anclasBeat, palabra, porDefecto)`, `LAB`, `ACENTOS_LAB`, `FUENTE_TITULO`, `FUENTE_MONO`, `ZONAS_LAB` | Estilo Laboratorio 2D (@libreria/laboratorio2d/estilo.js). |
| `libreria/laboratorio2d/fondos.js` | 112 | `crearFondoLab(capa, { variante = 'noche', semilla = 1, tinte = null, suelo = null } = {})` | Fondos del Laboratorio 2D (@libreria/laboratorio2d/fondos.js). |
| `libreria/laboratorio2d/index.js` | 22 | — | Laboratorio 2D: estilo editorial oscuro con objetos como héroe (@libreria/laboratorio2d/index.js). |
| `libreria/laboratorio2d/objetos.js` | 789 | `crearObjetoLab(padre, tipo, op = {})` | Objetos héroe del Laboratorio 2D (@libreria/laboratorio2d/objetos.js). |
| `libreria/laboratorio2d/piezas.js` | 473 | `crearEtiquetaLab(padre, op = {})`, `crearLlamadaLab(padre, op = {})`, `crearFichaLab(padre, op = {})`, `crearNumeroLab(padre, op = {})`, `crearMatrizLab(padre, op = {})`, `crearTrazoLab(padre, op = {})`, `crearComparacionLab(padre, op = {})`, `crearNubeLab(padre, op = {})`, `crearTitularLab(padre, op = {})` | Piezas gráficas del Laboratorio 2D (@libreria/laboratorio2d/piezas.js). |
| `libreria/laboratorio2d/planos.js` | 587 | `construirBeatsLaboratorio(escenas, anclas = null)`, `VERSION_LAB` | Planos declarativos del Laboratorio 2D (@libreria/laboratorio2d/planos.js). |
| `libreria/laboratorio2d/subtitulos.js` | 77 | `crearSubtitulosLab(capa, anclasBeat, op = {})` | Subtítulos del Laboratorio 2D (@libreria/laboratorio2d/subtitulos.js). |
| `libreria/madera.js` | 212 | `crearTexturaMadera(opciones = {})`, `crearVigaMadera(opciones = {})` | — |
| `libreria/mecanismos.js` | 251 | `crearEngranaje({ dientes = 12, radioPrimitivo = 0.85, alturaDiente = 0.16, grosor = 0.24, radioEje = 0.2, colorHex = 0x8f98a2, colorEje = 0x4b5563, nombre = 'engranaje_3d', } = {})`, `crearResorte({ vueltas = 7, radio = 0.28, radioAlambre = 0.045, longitudBase = 1.4, segmentosPorVuelta = 20, colorHex = 0x64748b, nombre = 'resorte_3d', } = {})`, `crearTuberiaCurva({ puntos = [ new THREE.Vector3(-1.4, 0, 0)`, `crearValvula({ radioCuerpo = 0.28, colorCuerpo = 0x64748b, colorManija = 0xe5392e, nombre = 'valvula_3d', } = {})` | Primitivas mecánicas 3D cel-shaded reutilizables para videos de ingeniería cotidiana. |
| `libreria/overlayGeo3D.js` | 495 | `crearOverlayGeo3D({ contenedor, ancho = 720, alto = 1280 } = {})` | Capa vectorial 2D proyectada matemáticamente desde la cámara 3D de Three.js |
| `libreria/papel2d/acabado2d.js` | 879 | `mezclarHex(hexA, hexB, q = 0.5)`, `generarTonosCel(hexBase, { tinteSombra = '#1E1B4B', tinteLuz = '#FFF6DF', fuerzaLuz = 0.28, fuerzaSombra = 0.28, fuerzaProfunda = 0.48, } = {})`, `obtenerPaletaEmocion(emocion = 'cotidiano_calido')`, `registrarAcabadosSVG(svg, { prefijo = 'vc-ac', paleta = PALETAS_EMOCION.cotidiano_calido, sombraColor = null, opacidadSombra = 0.34, } = {})`, `crearGradienteCel(svg, id, hexBase, { angulo = 135, tinteSombra = '#1E1B4B', tinteLuz = '#FFF6DF', fuerzaLuz = 0.28, fuerzaSombra = 0.28, bandasDuras = false, } = {})`, `crearGradienteLuzRadial(svg, id, colorLuz = '#FFF2CC', { opacidadCentro = 0.36, opacidadMedio = 0.14, cx = '50%', cy = '50%', r = '55%' } = {})`, `crearVolumenCelSVG(padre, { id = 'vol', x = -120, y = -80, ancho = 240, alto = 160, radio = 22, color = C.naranja, paleta = PALETAS_EMOCION.cotidiano_calido, grosorBorde = 4, conRimLight = true, bandasDuras = false, } = {})`, `aplicarProfundidadCapas(capas, { planoFoco = 'heroe', blurFondo = 2.6, blurMedio = 0.85, blurHeroe = 0, blurFrente = 2.4, saturacionFondo = 0.92, brilloFondo = 0.98, } = {})`, `interpolarProfundidadCapas(capas, desde = {}, hasta = {}, progreso = 0)`, `crearAtmosferaEscena(capas, { emocion = 'cotidiano_calido', paleta = null, direccionLuz = 'izq_sup', intensidadLuz = 0.28, vigneta = null, rayosLuz = false, particulasLuz = 7, dof = 'ninguno', semilla = 1, idPrefijo = 'vc-atm', } = {})`, `aplicarLookEstudio2D(capasOContenedor, preset = 'cine_dorado', { intensidad = 1.0, id = 'vc-look' } = {})`, `PALETAS_EMOCION`, `EMOCION_POR_TRAMO`, `LOOKS_ESTUDIO_2D` | Sistema de Acabado Visual, Iluminación 2D, Profundidad (DoF) y Paletas por Emoción (@libreria/papel2d/acabado2d.js). |
| `libreria/papel2d/acting2d.js` | 312 | `calcularSquashStretch(energia = 0, { escalaBase = 1, maxDeformacion = 0.35 } = {})`, `evaluarAccionConPeso(p, { fAnticipacion = 0.18, fImpulso = 0.44, fuerzaAnticipacion = 0.14, fuerzaStretch = 0.22, fuerzaSquash = 0.24, overshoot = 0.1, } = {})`, `calcularFollowThrough(t, tEvento = 0, { retardo = 0.07, duracion = 0.55, amplitud = 1, frecuencia = 13, amortiguacion = 5.5 } = {})`, `evaluarPenduloSecundario(t, velocidadX = 0, { inercia = 0.08, fase = 0, amplitudBase = 2.2 } = {})`, `evaluarArcoOrganico(p, desde = { x: 200, y: 600 }, hasta = { x: 520, y: 560 }, { alturaArco = 110, escalaInicio = 1, escalaFin = 1, inclinacionMax = 14, squash = 0.2 } = {})`, `evaluarMicroActing(t, { semilla = 1, hablando = false, intensidad = 1.0, periodoParpadeo = 3.3 } = {})`, `aplicarActingObjeto(obj, t, { tipo = 'aterrizar', tInicio = 0.08, duracion = 0.65, x = 360, y = 560, escala = 1, rotBase = 0, altura = 160, direccion = 1, intensidad = 1, semilla = 1, } = {})` | Principios de animación 2D y Acting determinista (@libreria/papel2d/acting2d.js). |
| `libreria/papel2d/avatarAutor.js` | 209 | `crearAvatarAutorEstilizado(padre, paleta = null, { primerPlano = true } = {})` | Avatar estilizado identificador del autor en primer plano (@libreria/papel2d/avatarAutor.js). |
| `libreria/papel2d/camara2d.js` | 318 | `crearPresetCamara2D(nombre = 'PM_ACCION', overrides = {})`, `crearSiluetaPrimerPlano(capaFrente, { tipo = 'hombro', lado = 'izq', color = '#1A1826', opacidad = 0.92, blurPx = 4.5, id = 'vc-fg-silueta', } = {})`, `camaraCapas(esc, p, durSeg = 6.0, { zoom = [1.0, 1.05], rot = [0, 0], pan = [0, 0], orig = [360, 560], pullBack = false, punch = [], sacudidas = [], whip = null, foco = null, closeup = null, roll = null, dollyZoom = null, tracking = null, holandes = null, rackFocus = null, respiracion = null, } = {})`, `PLANOS_CAMARA_2D` | Cámara por capas con parallax real, catálogo K1–K9 y planos cinematográficos 2.5D (@libreria/papel2d/camara2d.js). |
| `libreria/papel2d/catalogoFabrica.js` | 276 | `VERSION_ESQUEMA_ESCENAS`, `VERSION_FABRICA_PAPEL2D`, `MOTORES_DECLARATIVOS`, `MOTORES_ACTIVOS`, `PLANTILLAS_PAPEL2D`, `PLANOS_MAESTROS_PAPEL2D`, `PLANTILLAS_CLASICAS_PAPEL2D`, `ESCENARIOS_PLANO_MAESTRO`, `ACCIONES_PLANO_MAESTRO`, `PROPS_PLANO_MAESTRO`, `PROPS_DE_MANO_PLANO`, `FRANJA_SUBTITULO_PLANO`, `PLANTILLAS_RESERVADAS_F2`, `FONDOS_AMBIENTALES`, `PROPS_FABRICA`, `NOMBRES_PROPS_FABRICA`, `ANIMACIONES_ENTRADA`, `TRANSICIONES_PERMITIDAS`, `MOMENTOS_NOMBRADOS`, `MODOS_MITO_TACHADO`, `MODOS_BALANZA`, `INCLINACIONES_BALANZA`, `TIPOS_MEDIDOR`, `ESCENAS_UI_MOVIL`, `REGIONES_MAPA`, `ACCIONES_CANDADO`, `TONOS_BOMBA`, `AMBIENTES_FABRICA`, `PRESETS_PERSONAJE_FABRICA`, `ACCIONES_PERSONAJE_FABRICA`, `EXPRESIONES_PERSONAJE_FABRICA`, `PROPS_EDITORIAL_FABRICA`, `PROPS_MANO_FABRICA`, `PLANOS_EDITORIAL_FABRICA`, `ATMOSFERAS_EDITORIAL_FABRICA`, `BARRIDOS_FRENTE_FABRICA`, `PRESETS_CAMARA_FABRICA` | Catálogo puro compartido del Modo Fábrica (@libreria/papel2d/catalogoFabrica.js). |
| `libreria/papel2d/cine.js` | 821 | `componerEscenaCine({ numero = 1, id = null, anclas = null, fondo = '#161A26', atmosfera = false, planos = [], subtitulos = true, titular = false, bomba = false, velos = false, transicion = false, semilla = 1, opcionesPapel = {}, } = {})`, `crearEscenarioExteriorBanco(capas, { rotulo = 'BANCO', cieloSuperior = '#7EC4F8', cieloInferior = '#FFE5C4', colorEdificio = '#F4EFE6', colorAcento = '#1F3B63', } = {})`, `crearEscenarioSalaBanco(capas, { conCajeros = true, conPostesFila = true } = {})`, `crearManosPOV(capa, { manga = '#2D6CDF', piel = '#F2C19B' } = {})`, `crearMultitudReaccion(capa, { cantidad = 3 } = {})`, `crearFXGolpeCine(capa, { x = 360, y = 560, color = '#FFCE3A' } = {})`, `ESCALAS_PLANO_CINE` | Kit de Dirección Cinematográfica y Multi-Plano para Papel 2D (@libreria/papel2d/cine.js). |
| `libreria/papel2d/componentes.js` | 168 | `crearSilueta(padre, { color = C.naranja } = {})`, `crearBillete(padre, { color = C.verde, simbolo = '$' } = {})`, `crearTicket(padre, { num = '1', label = 'TURNO', color = C.rojo, texto = '#FFFFFF', sub = 'TURNO' } = {})`, `crearCandado(padre, { color = C.rojo } = {})`, `crearDocumento(padre, { titulo = 'DOC', sub = '', acento = C.verde, conFirmas = 0 } = {})`, `crearBarraLimite(padre, { etiqueta = '100%', color = C.verde, ancho = 180, alto = 320 } = {})`, `crearSelloCircular(padre, { texto = 'SELLO', color = C.rojo, ancho = 360 } = {})`, `crearCalendario(padre, { mes = 'AÑO', num = '1', colorCab = C.rojo } = {})`, `crearRelojArena(padre, { etiqueta = 'TIEMPO', colorArena = C.violeta } = {})`, `crearLupa(padre, { etiqueta = '' } = {})`, `crearBarraBusqueda(padre, { texto = 'buscar...' } = {})`, `crearPin(padre, { color = C.rojo } = {})` | Componentes ilustrados SVG reutilizables de estudio para cualquier video (@libreria/papel2d/componentes.js). |
| `libreria/papel2d/compositor.js` | 367 | `secuenciaTransiciones(indice = 0, { paleta = null, semilla = 1 } = {})`, `componerBeatPapel2D({ numero = 1, id = null, anclas = null, fondo = null, atmosfera = false, velos = undefined, titular = undefined, bomba = undefined, subtitulos = true, camara = undefined, transicion = undefined, construir = null, render = null, semilla = 1, opcionesPapel = {}, } = {})` | Compositor determinista de beats Papel 2D Cinético (@libreria/papel2d/compositor.js). |
| `libreria/papel2d/escenariosCine.js` | 885 | `crearMesaCine(contenedor, { estilo = 'madera', x = 360, ySuperficie = 785, ancho = 620, profundidad = 115, altoPatas: altoPatasPedido = null, sueloY = null, // piso de quien se sienta detrás: calcula patas coherentes con sus pies paleta = null, semilla = 1, conMonitor = false, } = {})`, `crearPedestalCine(contenedor, { id = 'pedestal', x = 360, yTope = 680, yBase = 880, ancho = 150, estilo = 'madera' } = {})`, `crearEscenarioCalleCiudad(capas, { paleta = null, emocion = null, hora = 'dia', semilla = 1, sufijoId = '', rotulo = '', conMesa = false, mesaOpciones = {} } = {})`, `crearEscenarioSalaCasa(capas, { paleta = null, emocion = 'cotidiano_calido', hora = 'dia', semilla = 2, sufijoId = '', conMesa = false, mesaOpciones = {} } = {})`, `crearEscenarioOficinaEscritorio(capas, { paleta = null, emocion = 'tecnico_preciso', hora = 'dia', semilla = 3, sufijoId = '', conMesa = true, mesaOpciones = {} } = {})`, `crearEscenarioTiendaSupermercado(capas, { paleta = null, emocion = 'cotidiano_calido', semilla = 4, sufijoId = '', pasillo = 'PASILLO 04', conMesa = false, mesaOpciones = {} } = {})`, `crearEscenarioHospitalClinica(capas, { paleta = null, emocion = 'tecnico_preciso', semilla = 5, sufijoId = '', sala = 'SALA 02', conMesa = false, mesaOpciones = {} } = {})`, `crearEscenarioCarreteraAuto(capas, { paleta = null, emocion = null, hora = 'tarde', velocidad = 1.0, semilla = 6, sufijoId = '', conMesa = false, mesaOpciones = {} } = {})`, `crearEscenarioCine(capas, tipo = 'calle_ciudad', opciones = {})`, `ESCENARIOS_CINE`, `ESTILOS_MESA_CINE` | Catálogo de 6 escenarios habitables con profundidad 2.5D, mobiliario desacoplado (`conMesa`) |
| `libreria/papel2d/fabrica.js` | 296 | `resolverCamaraViva(beat = {}, indice = 0, duracion = 6.0, tBomba = 3.0)`, `construirBeatsDeclarativos(escenasJson, anclas = null, opciones = {})` | Intérprete declarativo Modo Fábrica para Papel 2D Cinético (@libreria/papel2d/fabrica.js). |
| `libreria/papel2d/fondos2d.js` | 210 | `resolverPaletaEscena(paletaDeclarada = null, temaCtx = null)`, `crearFondoAmbiental(capas, preset = 'estudio_limpio', paleta = null, { semilla = 1 } = {})` | Resolución de paletas (con soporte para `ctx.tema`) y fondos ambientales de 4 capas (@libreria/papel2d/fondos2d.js). |
| `libreria/papel2d/fx2d.js` | 315 | `hash01(n)`, `ruido1(x)`, `mezclaColor(a, b, q)`, `anticiparSalida(p, fuerza = 0.14)`, `llegadaConPeso(p, rebote = 0.12)`, `respirarSutil(t, periodo = 2.4, amplitud = 1)`, `tramo(v, a, b, f = ease.out)`, `fotogramaDe(tSeg, fps = 30)`, `sfxEn(anclas, n)`, `tiempoPalabra(anclas, n, buscar, ocurrencia = 0)`, `crearParticulas(padre, n = 8, forma = 'cuadro', { colores = ['#14121F', '#19D46B', '#FF9F1C', '#5B2EFF', '#FF3B30'] } = {})`, `crearAnillo(padre, { color = '#14121F', grosor = 6 } = {})`, `crearRayas(padre, { cantidad = 8, color = '#14121F', grosor = 6 } = {})`, `lim`, `mezcla`, `ease` | Utilidades deterministas compartidas de animación, color, sincronía SFX y partículas (@libreria/papel2d). |
| `libreria/papel2d/graficos2d.js` | 497 | `crearVenn(padre, spec = {})`, `crearEmbudo(padre, spec = {})`, `crearCascada(padre, spec = {})`, `crearPendiente(padre, spec = {})`, `crearLineaTiempo(padre, spec = {})`, `sugerirGrafico(texto)`, `crearGrafico(padre, spec = {})`, `CATALOGO_GRAFICOS` | Gráficos de datos deterministas para Papel 2D Cinético (@libreria/papel2d/graficos2d.js). |
| `libreria/papel2d/index.js` | 29 | — | Punto de entrada único del motor Papel 2D Cinético de estudio (@libreria/papel2d/index.js). |
| `libreria/papel2d/papel2d.js` | 375 | `formatoMiles(n)`, `objeto(padre, html, w, h, { sombra = 8, colorSombra = C.tinta } = {})`, `crearPegatina(padre, { fs = 64, relleno = '8px 28px 10px', radio = 20, borde = 6 } = {})`, `puntoMundo(x, y, s, w, h, lx, ly)`, `volarEnArco(obj, q, desde, hasta, { arco = 90, giro = 180, s0 = 0.45, s1 = 0.28, fase = 0 } = {})`, `obtenerPapel(ctx, opciones = {})`, `ocultarPapel(ctx)`, `esColorOscuro(color)`, `montarVelosProtectores(padre, { color = '#0C0E13', opacidadSup = 0.92, opacidadInf = 0.85, altoSup = 248, yInf = 855, yInfPleno = 1030, } = {})`, `C`, `PALETAS_ESTUDIO`, `FUENTE`, `FUENTE_MONO` | Motor compartido "Papel 2D Cinético" de VIDEOCODE (@libreria/papel2d/papel2d.js). |
| `libreria/papel2d/personajeCine.js` | 1688 | `resolverIK2Huesos(origenX, origenY, largoSup, largoInf, destinoX, destinoY, { tipo = 'brazo', limSup = null, limFlex = null, } = {})`, `crearPersonajeCine(capa, { id = 'personaje', rol = null, x = 360, y = 760, escala = 1, mirar = 1, camisa, pantalon, piel, pelo, corbata, lentes, gorra, cabello, vestimenta = null, // null (ropa moderna)`, `ROLES_PERSONAJE_CINE`, `EXPRESIONES_PERSONAJE_CINE`, `CARAS_PERSONAJE_CINE`, `NARICES_PERSONAJE_CINE`, `PEINADOS_PERSONAJE_CINE`, `BARBAS_PERSONAJE_CINE` | Rig articulado cinematográfico para Papel 2D (@libreria/papel2d/personajeCine.js). |
| `libreria/papel2d/planoSecuencia2d.js` | 172 | `crearFondoPinturaFluida(padre, { zIndex = 5, veloTitular = true } = {})`, `crearPlanoSecuencia2D({ totalBeats = 24, ordenViaje = ORDEN_DEFECTO, durViajeMitad = 0.36 } = {})`, `PALETAS_PINTURA_AZUL_VERDE` | Primitivas reutilizables de Plano Secuencia (travelling real de cámara con zoom-in, zoom-out y pan) |
| `libreria/papel2d/planosMaestros.js` | 635 | `encuadrarPorOjos({ yOjos, escala })`, `esPlanoMaestro(nombre)`, `crearPlanoMaestro(beat, { indice = 0, anclas = null } = {})` | Planos maestros declarativos (@libreria/papel2d/planosMaestros.js). |
| `libreria/papel2d/plantillas/balanzaDebate.js` | 173 | `plantillaBalanzaDebate({ capas, beat, paleta, sincro })` | Plantilla 7: `balanza_debate` (@libreria/papel2d/plantillas/balanzaDebate.js). |
| `libreria/papel2d/plantillas/cadenaPasos.js` | 181 | `plantillaCadenaPasos({ capas, beat, paleta, sincro })` | Plantilla 3: `cadena_pasos` (@libreria/papel2d/plantillas/cadenaPasos.js). |
| `libreria/papel2d/plantillas/cierreResumen.js` | 149 | `plantillaCierreResumen({ capas, beat, paleta, sincro })` | Plantilla 5: `cierre_resumen` (@libreria/papel2d/plantillas/cierreResumen.js). |
| `libreria/papel2d/plantillas/documentoSello.js` | 131 | `plantillaDocumentoSello({ capas, ctx, beat, paleta, sincro })` | Plantilla 2: `documento_sello` (@libreria/papel2d/plantillas/documentoSello.js). |
| `libreria/papel2d/plantillas/escenaEditorial.js` | 426 | `plantillaEscenaEditorial({ capas, beat, paleta, sincro, semilla })` | Plantilla 11: `escena_editorial` (@libreria/papel2d/plantillas/escenaEditorial.js). |
| `libreria/papel2d/plantillas/mapaPines.js` | 111 | `plantillaMapaPines({ capas, beat, paleta, sincro })` | Plantilla 8: `mapa_pines` (@libreria/papel2d/plantillas/mapaPines.js). |
| `libreria/papel2d/plantillas/medidorImpacto.js` | 156 | `plantillaMedidorImpacto({ capas, beat, paleta, sincro })` | Plantilla 9: `medidor_impacto` (@libreria/papel2d/plantillas/medidorImpacto.js). |
| `libreria/papel2d/plantillas/mitoTachado.js` | 160 | `plantillaMitoTachado({ capas, ctx, beat, paleta, sincro })` | Plantilla 4: `mito_tachado` (@libreria/papel2d/plantillas/mitoTachado.js). |
| `libreria/papel2d/plantillas/pasoCandado.js` | 144 | `plantillaPasoCandado({ capas, beat, paleta, sincro })` | Plantilla 6: `paso_candado` (@libreria/papel2d/plantillas/pasoCandado.js). |
| `libreria/papel2d/plantillas/portadaGancho.js` | 108 | `plantillaPortadaGancho({ capas, ctx, beat, paleta, sincro })` | Plantilla 1: `portada_gancho` (@libreria/papel2d/plantillas/portadaGancho.js). |
| `libreria/papel2d/plantillas/registro.js` | 33 | `obtenerPlantillaPapel2D(nombre)`, `REGISTRO_PLANTILLAS_PAPEL2D` | Registro completo de 11 plantillas declarativas (@libreria/papel2d/plantillas/registro.js). |
| `libreria/papel2d/plantillas/uiMovil.js` | 180 | `plantillaUiMovil({ capas, beat, paleta, sincro })` | Plantilla 10: `ui_movil` (@libreria/papel2d/plantillas/uiMovil.js). |
| `libreria/papel2d/plantillas/utilesPlantilla.js` | 231 | `resolverTiempoEvento(evento, { sincro = null, duracion = 6, tBomba = null, respaldoFraccion = 0.5 } = {})`, `crearEscudo(padre, { color = C.verde, texto = '' } = {})`, `crearEnchufe(padre, { color = C.naranja } = {})`, `crearAlertaTriangulo(padre, { color = C.rojo } = {})`, `crearPropFabrica(padre, tipo = 'documento', opciones = {}, paleta = null)`, `crearEtiquetaCapsula(padre, texto = '', { fondo = C.tinta, color = '#FFFFFF', borde = C.tinta, fs = 24, anchoMax = 540 } = {})`, `aplicarEntradaDeclarativa(obj, t, tIni = 0.08, { animacion = 'peso', durEntrada = 0.48, x = 360, y = 560, escala = 1, rot = 0, respirar = true, ampRespirar = 5, visibleDesdeCero = false, banda = 'heroe', } = {})` | Utilidades compartidas de las plantillas declarativas (@libreria/papel2d/plantillas/utilesPlantilla.js). |
| `libreria/papel2d/propsEstudio.js` | 319 | `crearAutoUrbano(padre, { color = '#D95D39', paleta = null, id = 'auto' } = {})`, `crearCelularPro(padre, { titulo = 'ALERTA', subtitulo = '$1,250', acento = null, paleta = null, id = 'cel' } = {})`, `crearLaptopPro(padre, { etiqueta = 'SISTEMA', colorPantalla = null, paleta = null, id = 'lap' } = {})`, `crearCasaModerna(padre, { color = '#E8D8C3', colorTecho = null, paleta = null, id = 'casa' } = {})`, `crearContratoLegal(padre, { titulo = 'CONTRATO', sello = 'CLÁUSULA', colorSello = null, paleta = null, id = 'doc' } = {})`, `crearBilleteraMonedas(padre, { color = '#8C4A27', paleta = null, id = 'bill' } = {})`, `crearLlaveCasa(padre, { color = '#F2B84B', paleta = null, id = 'llave' } = {})`, `crearCajaPaquete(padre, { color = '#D99B66', etiqueta = 'ENVÍO', paleta = null, id = 'caja' } = {})`, `crearBolsaCompras(padre, { color = null, paleta = null, id = 'bolsa' } = {})`, `crearRelojPared(padre, { color = null, paleta = null, id = 'reloj' } = {})`, `crearSemaforo(padre, { activo = 'rojo', paleta = null, id = 'sem' } = {})`, `crearPastillaSalud(padre, { etiqueta = 'RX', color = null, paleta = null, id = 'med' } = {})`, `crearPropEstudio(padre, tipo = 'contrato_legal', opciones = {})`, `PROPS_ESTUDIO` | Catálogo de 12 props cotidianos con acabado cel-shading 2D, rim light y sombras tintadas (@libreria/papel2d/propsEstudio.js). |
| `libreria/papel2d/propsFabrica.js` | 328 | `crearSmartphone(padre, { paleta, color, tituloPantalla = '', subtituloPantalla = '' } = {})`, `crearBancoEdificio(padre, { paleta, color, etiqueta = 'BANCO' } = {})`, `crearBalanza(padre, { paleta, etiquetaIzq = 'A', etiquetaDer = 'B' } = {})`, `crearMapaAmerica(padre, { paleta, color } = {})`, `crearCronometro(padre, { paleta, color, textoInicial = '00:00' } = {})`, `crearVelocimetro(padre, { paleta } = {})`, `crearInterruptor(padre, { paleta, etiqueta = '' } = {})`, `crearTarjetaBanco(padre, { paleta, color, etiqueta = 'DÉBITO' } = {})`, `crearNevera(padre, { paleta, color, fugaFrio = false } = {})`, `crearRegleta(padre, { paleta, color } = {})`, `crearRayoEnergia(padre, { paleta, color } = {})`, `crearCandadoArticulado(padre, { paleta, color } = {})`, `COORDS_REGIONES_MAPA` | Kit ampliado de 12 props SVG paramétricos y animables (@libreria/papel2d/propsFabrica.js). |
| `libreria/papel2d/svgPapel.js` | 166 | `svgEl(tag, attrs = {}, padre = null)`, `asegurarSVG(capa, id = null, { w = 720, h = 1280 } = {})`, `crearGrupoPapel(svg, id = null, { x = 360, y = 560, escala = 1, rot = 0, opacidad = 1 } = {})`, `posicionarGrupo(g, { x = 360, y = 560, escala = 1, sx = null, sy = null, rot = 0, opacidad = 1 } = {})`, `sombraPapel(svg, idFiltro = 'vc-sombra-papel', { dx = 6, dy = 8, color = C.tinta, opacidad = 0.92 } = {})`, `textoSvg(padre, texto = '', { x = 0, y = 0, fs = 28, peso = 900, color = C.tinta, fuente = FUENTE, ancla = 'middle', trazo = null, grosorTrazo = 0, espaciado = null, } = {})`, `NS_SVG` | Helpers SVG deterministas reutilizables para Papel 2D Cinético (@libreria/papel2d/svgPapel.js). |
| `libreria/papel2d/texto2d.js` | 857 | `precargarFuentes(rutaBase = '/libreria/fuentes')`, `crearTexto(padre, { texto = '', fs = 54, fuente = 'titulo', peso = 900, relleno = C.tinta, trazo = 7, trazoColor = '#FFFFFF', sombra = { dx: 0, dy: 5, color: 'rgba(20,18,31,0.22)`, `crearTitular(padre, { texto, palabraAcento = '', colorAcento = C.naranja, sobrio = false, efecto = 'T1', t0 = 0.04, x = 360, y = 136, relleno = C.tinta, trazo = 8, trazoColor = '#FFFFFF', sombra = { dx: 0, dy: 5, color: 'rgba(20,18,31,0.22)`, `crearBomba(padre, { texto = '', fondo = C.verde, color = C.tinta, fs = 66, x = 360, y = 290, rotFinal = -3, sobrio = false, extrusion = false, contornoRelleno = false, validarZona = true, } = {})`, `crearOdometro(padre, { valorFinal = 12000, prefijo = '$', fs = 84, color = C.azulMarca } = {})`, `crearFlipSolari(padre, { texto = '1/5', fs = 48, fondo = C.tinta, color = '#FFFFFF' } = {})`, `crearSubtitulos(padre, anclasBeat, { colorBomba = null, estilo = null, fuente = null, colorActivo = '#FFD166', colorBase = 'rgba(241,247,255,0.84)`, `efectosTexto` | Sistema tipográfico cinético compartido (@libreria/papel2d/texto2d.js). |
| `libreria/papel2d/transiciones2d.js` | 195 | `transicionBeat(papel, p, durSeg, { entra = null, sale = null } = {})` | Transiciones cinéticas X1–X8 sin corte visible (@libreria/papel2d/transiciones2d.js). |
| `libreria/papel2d/vfx2d.js` | 311 | `crearTrazoAnimado(capa, { tipo = 'subrayado', x = 360, y = 560, ancho = 260, alto = 80, color = C.naranja, grosor = 8, punteado = false, id = 'vc-trazo', } = {})`, `crearClima2D(capa, { tipo = 'lluvia', cantidad = 26, color = null, intensidad = 1.0, semilla = 1, id = 'vc-clima' } = {})`, `crearLineasVelocidad2D(capa, { x = 360, y = 560, cantidad = 18, radioInt = 220, radioExt = 520, color = '#FFFFFF', grosor = 6, semilla = 1, id = 'vc-vel' } = {})`, `crearOndaChoque2D(capa, { color = C.amarillo, radioMax = 260, grosorBase = 16, id = 'vc-onda' } = {})`, `crearDestelloEstrella(capa, { color = '#FFF3B0', tamano = 42, id = 'vc-destello' } = {})`, `crearGloboDialogo2D(capa, { texto = '¿QUÉ?', ladoCola = 'izq', tipo = 'dialogo', fondo = '#FFFDF7', colorTexto = C.tinta, borde = C.tinta, ancho = 260, alto = 96, fs = 30, id = 'vc-globo', } = {})` | VFX expresivos 2D deterministas para Papel 2D y Cine 2D (@libreria/papel2d/vfx2d.js). |
| `libreria/personaje_cartoon_3d.js` | 469 | `crearPersonajeCartoon3D(opciones = {})`, `COLORES_PIEL`, `COLORES_ROPA`, `POSES` | @libreria/personaje_cartoon_3d.js |
| `libreria/personajeBailando.js` | 354 | `crearPersonajeBailando({ escala = 1.0 } = {})` | — |
| `libreria/personajes2d/animal.js` | 109 | `crearAnimal(datos)`, `trotar(fase, { guinada = 90, brio = 1 } = {})`, `volar` | Animales por ficha: cuadrúpedo (perro, gato…) y ave. Mismos ejes y mismo trazo que las personas; todo es volumen proyectado. |
| `libreria/personajes2d/escenas.js` | 87 | `programarPlanos(id, planos, anclasBeat, duracion)`, `construirBeatsPersonajes(escenas, anclas, PLANOS = {})`, `VERSION_PERSONAJES2D` | Une los personajes con el motor (@libreria/personajes2d/escenas.js). |
| `libreria/personajes2d/esqueleto.js` | 207 | `resolver({ guinada = 0, cuerpoIncl = 0, incl = 0, ladeo = 0, torsion = 0, brazos = [{}, {}], piernas = [{}, {}], cabeza = {} } = {}, H = HUESOS)`, `caminar(fase, { enojo = 0, guinada = 90 } = {})`, `mezclar(a, b, p)`, `gatear(fase, { guinada = 90 } = {})`, `sentar({ guinada = 0, incl = 4, ladeo = 0, torsion = 0, cruza = 0, brazos = 'regazo', cabeza = {} } = {})`, `poseSubirEscalera(fase = 0, { guinada = 78 } = {})`, `poseAbdominal(fase = 0, { agotado = false, guinada = 90 } = {})`, `poseSentadilla(fase = 0, { mancuernas = false, guinada = 35, objetoIzq = null, objetoDer = null } = {})`, `poseLagartija(fase = 0, { guinada = 90 } = {})`, `poseAcostado({ dormido = false, celular = false, inquieto = 0, guinada = 90, t = 0, objetoCelular = null } = {})`, `poseEstirar(fase = 1, { guinada = 0 } = {})`, `HUESOS`, `LIMITES`, `acota`, `suma`, `resta`, `punto`, `largo`, `unit`, `cruz`, `perp`, `proyecta` | Esqueleto 3D del personaje: huesos de largo fijo, bisagras con límites y proyección con perspectiva. |
| `libreria/personajes2d/fichas.js` | 19 | `FICHAS` | Elenco base. Un personaje nuevo = copiar la ficha más parecida y cambiar 3 o 4 valores (ver GUIA.md). |
| `libreria/personajes2d/index.js` | 20 | `crear(ficha)` | Personajes 2D articulados y su puesta en escena (@libreria/personajes2d/index.js). Guía: GUIA.md. |
| `libreria/personajes2d/paleta.js` | 4 | `TINTA_COLOR`, `DEFS_PERSONA` | Tinta común y luz de la cara. DEFS_PERSONA debe estar dentro del <svg> de la escena. |
| `libreria/personajes2d/persona.js` | 935 | `union(c)`, `tubo(pts, rad, color, { sombra, desde = 0, tinta = TINTA } = {})`, `eje(a, b, c, redondo = 0.24)`, `banda(a, b, r, color)`, `crearPersona(datos = {})`, `n`, `mz`, `m3`, `P`, `trazo`, `circ`, `curva` | Viste el esqueleto a partir de una ficha (ver fichas.js y GUIA.md): cada pieza es un volumen proyectado, así el escorzo y el orden delante/detrás salen de la geometría. |
| `libreria/personajes2d/piezas.js` | 107 | `cajero({ etiqueta = 'Tu saldo', saldo = '$380', aviso = '', resalta = 0, lejos = false } = {})`, `cintaMetrica(panza = 0.5, { holgada = false, x = 0, y = 0, ancho = 110, alerta = panza > 0.55 } = {})`, `botonCamisaTenso(panza = 0.7, { x = 0, y = 0, escala = 1, colorBoton = '#E8EEF5', colorPiel = '#E7AC82' } = {})`, `billete`, `fajo`, `cajeroDePie`, `panelRanura`, `enRanura`, `tapa`, `tarjeta`, `celular`, `movil`, `hoja`, `calendario`, `registro`, `reloj`, `rodillo`, `chispa`, `sello`, `boligrafo`, `mancuernaMano` | Objetos de dinero y banco para escenas con personajes (@libreria/personajes2d/piezas.js). Origen al centro salvo que se diga. |
| `libreria/personajes2d/tiempo.js` | 34 | `respira(pose, t, fase = 0)`, `habla(anclas, beat, t, de = 0, a = 999)`, `mz`, `lim`, `sv`, `golpe`, `ida`, `parpadea`, `temblor`, `suave`, `bocaVoz` | Curvas de tiempo para actuar (@libreria/personajes2d/tiempo.js): funciones puras del instante `t`, en segundos. |
| `libreria/personajes2d/tomas.js` | 89 | `cuerpo(persona, pose, { x = 360, y = 1100, e = 1, t = null, fase = 0, sombra = true } = {})`, `primerPlano(persona, gesto, { x = 360, y = 480, e = 3.1, giro = 0, sube = 0, nombre = '' } = {})`, `llevar(l, desde, hasta, p, abre = 95)`, `dedo(persona, x, y, { e = 3, l = 1 } = {})`, `manoEscribe(persona, x, y, t = 0, { activo = 1, e = 2.3 } = {})`, `sostiene(persona, objeto, { x = 360, y = 640, medio = 172, e = 2.9, manos = [-1, 1] } = {})`, `actor`, `cam`, `borroso`, `silueta`, `brillo`, `calido`, `farol`, `fondoFijo`, `calleNoche`, `pared`, `caido`, `alaCabeza`, `cruzados`, `alOido`, `amenaza` | Tomas y puesta en escena (@libreria/personajes2d/tomas.js): cámara, primeros planos, cuerpos apoyados, manos en detalle y fondos de noche. |
| `libreria/personajes2d/trazos.js` | 27 | `K`, `lin`, `g`, `rect`, `elipse`, `txt`, `txtDecorado`, `centro`, `DEFS_ESCENA` | Paleta, degradados y trazos comunes del dibujo 2D con personajes (@libreria/personajes2d/trazos.js). Todo devuelve texto SVG. |
| `libreria/piezas3d/agarres.js` | 96 | `sujetar(persona, lado, obj, tipo, { bam = 0, mira = null } = {})`, `sujetarLapiz(obj, { en, hacia, dedos, palma, escala = 1.42, yema = [0.030, -0.066, 0.118] })`, `escribirCon(persona, s, pluma, punta, { dedos, palma, asoma = 0.040, ...o })`, `ofrecerPluma(persona, s, pluma, extremo, { cola, hacia, ...o })`, `sujetarTarjeta(persona, s, obj, { media = [0.075, 0.04725], desde = 'abajo', ladea = 0.30, muerde = [0.034, 0.028], ...o } = {})`, `AGARRE`, `manoCon`, `centroPu`, `conIndice`, `escalaDe`, `PINZA`, `PINZA_CERRADA`, `pellizcar`, `CANTO`, `agarrarCanto`, `indiceEn`, `TARJETA`, `TARJETA_FRENTE` | Cómo se sujeta cada objeto con la mano articulada: coloca el objeto entre los dedos o calcula la muñeca exacta. |
| `libreria/piezas3d/animar.js` | 76 | `mezclar(a, b, k)`, `actuar(persona, t, claves, { parpadea = [], fase = 0, respira = 1, luego = null } = {})`, `caminar(t, { de, a, t0, t1, alto, tobillo = 0.09, paso: L = 1.0, separa = 0.15, giro, brazo = 0.2, F })`, `viaje(t, claves)`, `palabras`, `curva`, `sube`, `gesto`, `pulso`, `onda` | Movimiento determinista: todo depende solo del tiempo del beat, así cualquier fotograma se puede pedir suelto. |
| `libreria/piezas3d/cabeza.js` | 146 | `crearCabeza(quien, { piel, pelo, labio, iris })`, `CENTRO`, `CARAS`, `OJO`, `BOCA_Y`, `CARA0` | Cabeza adulta esculpida en una sola piel: cráneo, pómulos, mandíbula, mentón, cuencas y nariz se funden entre sí. |
| `libreria/piezas3d/espejo.js` | 18 | `espejoAtras({ muestra, oculta = [], ancho = 0.80, alto = 0.36, desde = [0, 1.76, 0.35], hacia = [0, 1.63, -1.2], media = 0.55, luz = null, fuerza = 1, sinSombra = null })` | Retrovisor que refleja de verdad el asiento de atrás: dibuja la misma escena desde el espejo y la voltea. |
| `libreria/piezas3d/index.js` | 17 | — | Punto de entrada (barrel) de piezas 3D artesanales reutilizables (@libreria/piezas3d/index.js). |
| `libreria/piezas3d/luces.js` | 18 | `crearLuces(grupo, { lampara = [0, 1.75, 0.1] } = {})` | Luz por momento del día: atardecer = lo que pasaría sin ti; mañana = hoy; noche = dilema y susto; sol = los vecinos. |
| `libreria/piezas3d/malla.js` | 144 | `grano(tipo = 'tela', rx = 6, ry = 6)`, `malla(geo, mat, x = 0, y = 0, z = 0)`, `crearTubo(mat, { seg = 36, lados = 22, tapa = undefined, punta = 1, alLargo = false } = {})`, `lienzo(ancho, alto, pintar, { lineal = false } = {})`, `sombraApoyo(radio = 0.25, opacidad = 0.55)`, `distCadena(eje, radios, x, y, z, g)`, `fundir(P0, N0, P, N, q, propia, otra, ancho)`, `alisarUnion(P0, P, N, filas, cols, { doble = false, veces = 5, minimo = 0.0015 } = {})`, `empalmarNormal(N, q, d, g, k)`, `V3`, `aV3`, `lim`, `suave`, `paso`, `mez`, `gauss`, `azar`, `mate`, `pielSSS`, `pa`, `tejido`, `madera`, `metal`, `caja`, `bola`, `cilindro`, `tubo` | Primitivas de modelado 3D deterministas: materiales, cajas redondeadas, tubos posables, lienzos y uniones suaves. |
| `libreria/piezas3d/mano_fina.js` | 52 | `crearPielFina(mat, PALMA, EXP)` | Piel única para una mano vista de cerca: palma, dedos, pulgar y antebrazo se suman en un solo volumen y se dibuja una sola malla. |
| `libreria/piezas3d/mano_persona.js` | 120 | `crearMano(mat, { lado = 1, escala = 1, uñas = true, puño = null } = {})`, `POSES_MANO` | Mano de los personajes de persona.js: afina la piel de cerca y se une a la manga (de mujeres_al_volante). Los demás usan mano.js. |
| `libreria/piezas3d/mano.js` | 154 | `crearMano(mat, { lado = 1, escala = 1, uñas = true, puño = null, muneca = 0.035 } = {})`, `POSES_MANO`, `BASE`, `LARGO`, `pielDe` | Mano articulada de una sola piel: huesos → campo de distancias (uniones suaves) → malla. Nada se pega ni se encaja. |
| `libreria/piezas3d/movimiento.js` | 81 | `manoEntre(a, b, k, arco = [0, 0, 0])`, `actua(t, inicio, ...claves)`, `habla(anclas, beat, t, de = 0, a = 99)`, `camaraEntre(t, a, d, A, B, forma = curva)`, `manoQueEscribe(persona, e, t, punta, como, { antes, llega, luego, sale } = {})`, `levanta(m, k, vaiven = 0)`, `recorre(obj, t, claves)`, `pega(obj, m0, T0, m)`, `yema(persona, s, m, i, fuera = 0)`, `parpadea`, `golpe`, `deGolpe`, `parado`, `marcoMano` | Movimiento reutilizable para escenas 3D: actuar por claves, manos con arco, boca sincronizada, pluma, papel y objetos. |
| `libreria/piezas3d/ojo.js` | 176 | `uniformesIris(o = {})`, `crearGlobo({ radio = 1, rIris = 0.5, venas = 1, ...o } = {})`, `GLSL_IRIS` | Globo ocular procedural con dos pupilas en un mismo iris (del video; nace del ojo de la muestra elegida). |
| `libreria/piezas3d/oreja.js` | 48 | `crearOreja({ s, sdf, mat, alto = 0.115, en = [-0.02, 0.022], abre = 0.38, atras = 0.17 })` | Oreja de verdad: hélix enrollada, surco, antihélix con sus dos ramas, concha hundida, trago, antitrago y lóbulo. |
| `libreria/piezas3d/pelo.js` | 106 | `peloEl(cab, color, { rapado = false } = {})`, `peloElla(cab, color, { largo = -0.86, onda = 1, raya = 0.055 } = {})`, `barbaCerrada(cab, color)`, `melenaCorta(F)` | Pelo de los dos: él, corte adulto corto a los lados con rizos arriba; ella, melena de una masa con mechones y raya. |
| `libreria/piezas3d/persona.js` | 172 | `crearPersona(tipo, { ropa = ROPA[tipo] } = {})` | ÉL, ELLA y LA AMIGA: adultos de unas 5,5 cabezas. Un esqueleto con cinemática inversa, de pie o sentados. |
| `libreria/piezas3d/ropa.js` | 136 | `arrugar(geo, fn, columnas)`, `bajo(tejida, color, rDe, alto)`, `cuelloCamisa(F, mat, color)`, `tapeta(color, zEn, y0, y1, medio = 0.021)`, `crearZapatoRopa({ tobillo = 0.09, L = 1.4, tipo = 'cordones', color = '#3a2c26', piel = null, suela = null, cordon = null, grueso: gordo = 1 } = {})`, `crearLazo(color = '#74409a')`, `tela`, `arrugasTorso`, `boton`, `pu`, `cuelloTejido`, `pliegueManga`, `caidaPantalon` | Materiales y prendas: tela de camisa, puños, cuello, tapeta, pantalón, zapatos y lazo. Nada de aquí mueve huesos ni manos. |
| `libreria/piezas3d/zapato.js` | 45 | `crearZapato(tipo, { cuero, suela, piel })` | Pie calzado. Origen en el tobillo (0,09 sobre el piso), +Z hacia la punta. 'ella': zapato bajo escotado, tacón corto y empeine a la vista. 'el': zapato de cordones con calcetín. |
| `libreria/pixel3d/camaraCine.js` | 92 | `easingSuave(t)`, `evaluarCamaraCine(t, tomas, camara, opciones = {})` | Dirección de cámara cinematográfica continua (C1) para @libreria/pixel3d. |
| `libreria/pixel3d/fisicaVerificador.js` | 88 | `auditarColisionesPares(pares, toleranciaDefecto = 0.03, espacioRef = null)` | Verificador geométrico de no-interpenetración (colisiones AABB en espacio del ensamblaje) |
| `libreria/pixel3d/fuenteBitmap.js` | 167 | `medirTextoPixel(texto, escala = 1, espaciado = 1)`, `dibujarTextoPixel(ctx, texto, x, y, color = '#FFFFFF', escala = 1, opciones = {})`, `dibujarLineasResaltadas(ctx, lineasSegmentos, xCentro, yInicio, opciones = {})` | Fuente bitmap pixel-art 5x7 nativa para @libreria/pixel3d. |
| `libreria/pixel3d/hudRetro.js` | 244 | `dibujarBarraSuperior(ctx, estado = {})`, `dibujarCajaRPG(ctx, cfg = {})`, `dibujarCallout3D(ctx, cfg)` | Componentes de HUD retro, cajas de diálogo RPG y callouts 3D proyectados |
| `libreria/pixel3d/index.js` | 94 | `montarProyectoPixel3D({ contenedor = document.getElementById('app')` | Punto de entrada único de la plantilla @libreria/pixel3d para explicadores 3D Pixel-Art Cutaway. |
| `libreria/pixel3d/motorPixel3D.js` | 422 | `obtenerGradientePixelToon()`, `crearMaterialPixelToon(colorHex, opciones = {})`, `crearTexturaLadrillosRetro()`, `crearTexturaDameroRetro()`, `crearHabitacionRetro3D()`, `dibujarFondoAtardecerVaporwave(ctx, tiempoSeg = 0, w = ANCHO_VIRTUAL, h = ALTO_VIRTUAL)`, `crearMotorPixel3D(contenedor, opciones = {})`, `ANCHO_VIRTUAL`, `ALTO_VIRTUAL`, `ESCALA_FINAL`, `ANCHO_FINAL`, `ALTO_FINAL` | Motor de renderizado 3D Pixel-Art Cutaway v2 para VIDEOCODE (@libreria/pixel3d). |
| `libreria/presets_camara_3d.js` | 137 | `construirPlanosCamara(cortes, duracionBeat)`, `aplicarPlanosCamara(planos, t, sujetos)`, `PLANOS_3D`, `MOVIMIENTOS_3D` | @libreria/presets_camara_3d.js |
| `libreria/puente_cartoon_3d_2d.js` | 344 | `mapearFormulaAGuion(hechos)`, `crearEsqueletoGuion(hechos)`, `crearBeatCartoon3D2D(opciones)`, `ESTILO_CARTOON_3D_2D`, `COLORES_ACTO` | @libreria/puente_cartoon_3d_2d.js |
| `libreria/ritmo.js` | 470 | `ventanaOpacidad(p, { inicio = 0.12, fin = 0.88, rampaIn = 0.08, rampaOut = 0.08, curvaIn = easing.easeOutCubic, curvaOut = curvaEntradaCubica, } = {})`, `pulso(p, { inicio = 0, duracion = 0.25, curva = easing.easeOutCubic, proporcionSubida = 0.35 } = {})`, `escalonar(indice, total, p, { inicio = 0.05, fin = 0.75, solape = 0.45, curva = easing.easeOutBack } = {})`, `oscilacion(t, { frecuencia = 2, amplitud = 1, fase = 0, semilla = 0 } = {})`, `crearSincronizadorAnclas(anclas, idONumBeat = 1)`, `aplicarEntrada3D(obj3D, p, { tipo = 'pop', direccion = 'arriba', distancia = 1.6, escalaBase = 1, posicionBase = null, rotacionBase = null, curva = easing.easeOutBack, } = {})`, `aplicarEntrada2D(obj2D, p, { tipo = 'pop', direccion = 'abajo', distancia = 60, x = 360, y = 560, s = 1, r = 0, opacidadMax = 1, curva = easing.easeOutBack, } = {})` | Primitivas deterministas de ritmo, ventanas temporales, sincronización con anclas y entradas 3D/2D. |
| `libreria/texturasCanvas.js` | 394 | `crearTexturaLienzo(ancho, alto, dibujar)`, `trazarRectRedondeado(c, x, y, ancho, alto, radio = 16)`, `crearTexturaPlaca(opciones = {})`, `crearTexturaSello(opciones = {})`, `crearTexturaTarjeta(opciones = {})`, `crearPiezaToon(geometria, colorHex = 0xffffff, opciones = {})` | Generadores deterministas de texturas Canvas 2D -> 3D y piezas cel-shaded (@libreria/texturasCanvas.js). |
| `libreria/tornillo.js` | 113 | `crearGeometriaTornillo(opciones = {})`, `crearMaterialTornillo(colorHex = 0x8f98a2)`, `crearTornillo(opciones = {})`, `ALTO_TORNILLO_BASE` | — |
| `libreria/vfxMovimiento.js` | 592 | `crearDesintegracionFragmentos3D(opciones = {})`, `crearEnjambreFisico3D(opciones = {})`, `crearEstelaLuminosa3D(opciones = {})`, `crearMaterialRevelacionHolografica(textura, opciones = {})`, `calcularOndaChoqueRadial(distancia, t, tImpacto, velocidad = 4.8)` | Módulo de VFX y Movimiento Cinematográfico Determinista (`libreria/vfxMovimiento.js`). |
| `libreria/vidrioLiquido.js` | 220 | `crearMaterialVidrioLiquido(texturaPanel, opciones = {})`, `actualizarOndaVidrio(material, t, toques = [], duracionOnda = 0.78)`, `dibujarOndaVidrioCanvas(ctx, x, y, progreso, opciones = {})`, `estiloTarjetaVidrioLiquido(opciones = {})` | Primitiva reutilizable de efecto «Vidrio Líquido» (Liquid Glass) y ondas de refracción táctil |
| `libreria/zonaSegura.js` | 485 | `validarCajaSegura({ x = 360, y = 560, ancho = 0, alto = 0, banda = 'heroe', ancla = 'centro', clave = '', } = {})`, `ajustarTextoZona({ texto = '', fs = 52, anchoMax = 624, altoMax = 160, maxLineas = 2, factorAncho = 0.64, interlineado = 1.1, fsMin = 18, } = {})`, `resolverColisiones2D(cajas = [], { margen = 12, banda = 'heroe' } = {})`, `proyectarEtiquetaSegura(ctx, posicion3D, texto, opacidad = 1, { desfaseX = -60, desfaseY = 95, banda = 'etiquetas3D', evitarColision = true, margenColision = 10 } = {})`, `ZONA_SEGURA` | Fuente única de zona segura (720x1280), auto-ajuste tipográfico y anti-solape determinista. |

### 3.3 `scripts/`

| Archivo | Líneas | Flags CLI | Función |
|---|---:|---|---|
| `scripts/acceso_lecturas.mjs` | 164 | — | Cada agente de estación abre solo lo que su tarea necesita. Lo llama guardian_lecturas.mjs antes de cada lectura. |
| `scripts/actuaciones.mjs` | 298 | — | Catálogo cerrado de actuaciones vocales por micro-segmentos. |
| `scripts/actualizar_mapa.mjs` | 962 | `--forzar`, `--vigilar` | Generador y vigilante automático de MAPA_PROYECTO.md para VIDEOCODE. |
| `scripts/actualizar_stupy_doo.mjs` | 443 | `--conservar`, `--simular`, `--sin-audio`, `--sin-visual`, `--solo-lista`, `--video` | Automatiza por completo el flujo de Stupy Doo sin gastar tokens de ningún LLM. |
| `scripts/aprender_direccion.mjs` | 251 | `--archivo`, `--donde`, `--promover`, `--retirar`, `--skill`, `--texto` | ============================================================================= |
| `scripts/aprendizajes.mjs` | 896 | `--json`, `--quiet`, `--silencioso` | Genera y mantiene APRENDIZAJES.md: la memoria corta y accionable del repo. |
| `scripts/aprobar_custom.mjs` | 40 | `--beat`, `--proyecto` | — |
| `scripts/archivos_leidos.mjs` | 142 | — | Qué archivos enseñaría una orden de terminal, también con tuberías, variables, bucles y comodines. Lo usa acceso_lecturas.mjs. |
| `scripts/asignar_arquetipo.mjs` | 183 | `--arquetipo`, `--json`, `--listar`, `--pendientes`, `--proyecto`, `--quitar` | scripts/asignar_arquetipo.mjs — Etiqueta de arquetipo por proyecto. |
| `scripts/auditar_audio.mjs` | 417 | `--json`, `--proyecto` | — |
| `scripts/auditar_fisica_pixel3d.mjs` | 68 | `--proyecto` | Auditoría automática de física (cero interpenetraciones AABB) sobre los 864 frames de un proyecto pixel3d. |
| `scripts/auditoria_contraste.mjs` | 766 | `--ayuda`, `--beats`, `--help`, `--json`, `--muestras`, `--proyecto`, `--sin-guardar` | — |
| `scripts/auditoria_diseno_2d.mjs` | 539 | `--ayuda`, `--estricto`, `--forzar`, `--generar-plan`, `--help`, `--json`, `--proyecto` | — |
| `scripts/auditoria_flashes.mjs` | 319 | `--ayuda`, `--fps-muestreo`, `--help`, `--json`, `--movimiento-reducido`, `--proyecto`, `--sin-guardar`, `--umbral-luma`, `--video` | — |
| `scripts/auditoria_qa.mjs` | 2290 | `--json`, `--json-progreso`, `--proyecto`, `--python`, `--solo-guion-audio` | Auditoría automática de calidad (QA) de proyectos VIDEOCODE. |
| `scripts/auditoria_ritmo.mjs` | 157 | `--con-visual`, `--proyecto` | — |
| `scripts/auditoria_similitud_visual.mjs` | 413 | `--ayuda`, `--help`, `--json`, `--movimiento-reducido`, `--proyecto`, `--sin-guardar`, `--umbral-phash`, `--umbral-ssim`, `--video` | — |
| `scripts/auditoria_video.mjs` | 232 | `--ayuda`, `--help`, `--json`, `--proyecto`, `--reusar-contraste`, `--solo` | — |
| `scripts/auditoria_visual.mjs` | 322 | `--beats`, `--proyecto` | — |
| `scripts/buscar_efectos.mjs` | 478 | `--ambiente`, `--archivo`, `--categoria`, `--descripcion`, `--desde`, `--forma`, `--fuente`, `--hasta`, `--id`, `--max`, `--nombre`, `--proyecto`, `--seg`, `--texto`, `--tipo`, `--tono` | Busca, descarga y prepara efectos de sonido con licencia reutilizable, y los añade al banco (0 tokens). |
| `scripts/buscar_video_skills.mjs` | 117 | — | — |
| `scripts/calendario_publicacion.mjs` | 139 | `--fecha`, `--forzar`, `--json`, `--listar`, `--planificar`, `--verificar` | — |
| `scripts/calentar_colab.mjs` | 135 | `--ayuda`, `--cache-dir`, `--con-whisper`, `--help`, `--intentos-gpu`, `--json`, `--sin-nucleo`, `--sin-whisper` | Pre-calienta la VM de Google Colab (GPU, Node, npm ci / caché de Drive, Chromium y Whisper) |
| `scripts/candado_navegador.mjs` | 113 | `--confirmado-en-chat` | Candado del Chromium de VIDEOCODE (el que instala Playwright). En su lugar queda un portero que solo lo abre si la orden tiene |
| `scripts/cerrar_video.mjs` | 629 | `--desde-cero`, `--forzar`, `--mantener-colab`, `--proyecto`, `--simular`, `--solo-previo` | Cierre mecánico de un video (0 tokens): todo lo que NO necesita criterio, en una sola orden. |
| `scripts/chat_arreglos.mjs` | 463 | — | Arregla sin gastar mensajes los fallos mecánicos de la respuesta del chat (lo usa modo_chat.mjs). |
| `scripts/chat_contenido.mjs` | 498 | — | Contenido del modo de pocos mensajes (lo usa modo_chat.mjs): el texto que el dueño pega en el chat, la lectura de la |
| `scripts/cola.mjs` | 156 | `--a-pruebas`, `--confirmado-en-chat`, `--fecha`, `--primero`, `--publicado` | scripts/cola.mjs — La cola del canal: un solo siguiente paso, para no abrir videos nuevos y olvidar los que ya están (0 tokens). |
| `scripts/colab_remoto.py` | 421 | — | Ayudante que corre DENTRO de la máquina de Colab. Lo sube y lo llama scripts/en_colab.mjs. |
| `scripts/colab_vigilante.mjs` | 173 | `--minutos`, `--sesion` | Vigilante ligero de inactividad para Google Colab CLI. |
| `scripts/compilar_guion.mjs` | 1003 | `--entrada`, `--json`, `--proyecto`, `--sobrescribir`, `--solo-auditar` | — |
| `scripts/congelar_rasgos.mjs` | 383 | — | — |
| `scripts/consolidar_duplicados.mjs` | 334 | `--aplicar`, `--json`, `--restaurar` | Consolida proyectos duplicados (misma idea con otro nombre o sufijo `_v2`). |
| `scripts/contexto_beat.mjs` | 248 | `--beat`, `--incluir-api`, `--proyecto`, `--salida` | Construye un paquete JSON compacto y acotado para editar un beat específico con IA. |
| `scripts/datos_al_dia.mjs` | 66 | — | Al pedir un tema, en cualquier modo: lee los reportes de Facebook que el dueño haya dejado y avisa de lo que se puede actualizar. 0 tokens. |
| `scripts/descargar_referencia.mjs` | 125 | — | — |
| `scripts/diagnostico_utileria.mjs` | 224 | `--json`, `--plan`, `--proyecto` | Diagnostica la duplicación de `utileria/` por proyecto frente a `libreria/`. |
| `scripts/directo_catalogo.mjs` | 168 | — | Catálogo de piezas 3D y 2D del modo directo: fichas, familias, qué falta guardar y búsqueda. Sin navegador: las fotos las hace catalogo/generar.mjs. |
| `scripts/directo_graves.mjs` | 70 | `--paso` | Freno de Flash 3D: `--paso=video` no dibuja si la revisión de ESTA versión no existe o dejó avisos graves. Los leves solo se enseñan. |
| `scripts/directo_historia.mjs` | 50 | — | Control de historia del modo directo, sin tokens ni navegador: proyectos/<id>/historia.json contra la voz y el guion. |
| `scripts/directo_inventario.mjs` | 157 | — | Inventario del modo directo: del guion a las piezas que ya existen, sin modelos ni internet. Las palabras se editan en catalogo/sinonimos.json. |
| `scripts/directo_lecciones.mjs` | 43 | `--bien`, `--dice`, `--foto`, `--numero`, `--paso`, `--proyecto`, `--quitar`, `--regla`, `--sobre`, `--temas` | Lecciones para dibujar piezas y escenas: las reglas de la skill vc-piezas3d y lo que el dueño ha corregido. Solo se imprime la regla: leerlas cuesta unos cientos de tokens. |
| `scripts/directo_musica.mjs` | 20 | — | Música del modo directo: lo que directo.json dice de ella, convertido a lo que entiende la mezcla. |
| `scripts/directo.mjs` | 389 | `--buscar`, `--confirmado-en-chat`, `--familia`, `--fotos`, `--motivo`, `--paso`, `--pieza`, `--proyecto`, `--sobre`, `--todas`, `--usar` | Modo directo (skill vc-directo): un video 3D con código propio, hecho por un solo agente en un chat nuevo. |
| `scripts/efectos_sonido.mjs` | 256 | — | Lectura, búsqueda, nivelado y medición de efectos de sonido (0 tokens). |
| `scripts/en_colab.mjs` | 656 | `--confirmar-local`, `--esperar-cola`, `--local`, `--opcion`, `--proyecto` | Ejecuta en Colab cualquier orden del repo que dibuje, renderice o codifique, y trae a la PC solo lo que cambió. |
| `scripts/equipo_local.mjs` | 153 | `--colab-ocupado` | La PC del dueño no dibuja, no renderiza y no sintetiza voz sin su permiso. Todo eso va a Colab. |
| `scripts/escuela.mjs` | 157 | `--capturar`, `--desde`, `--devolver`, `--ejercicio`, `--encargar`, `--esfuerzo`, `--modelo`, `--vueltas` | — |
| `scripts/esquema_escenas.mjs` | 997 | `--json` | — |
| `scripts/esquema_laboratorio.mjs` | 409 | — | Validación de escenas.json con motor "laboratorio2d" (@libreria/laboratorio2d). |
| `scripts/estado_plan.mjs` | 821 | `--forzar`, `--reiniciar-visual`, `--todos` | — |
| `scripts/exportar_redes.mjs` | 306 | `--ayuda`, `--entrada`, `--help`, `--perfiles`, `--portada-seg`, `--proyecto`, `--seco`, `--teaser`, `--teaser-beats` | — |
| `scripts/extraer_fondo_espectral.py` | 483 | — | Extractor espectral avanzado multi-cluster (FFT sub-muestra + consenso STFT híbrido anti-voz). |
| `scripts/fabricar_sonido.mjs` | 71 | `--descripcion`, `--forma`, `--nombre`, `--seg`, `--tipo`, `--tono` | Fabrica efectos de sonido con recetas ya hechas: quien los pide solo dice qué es, no cómo se calcula (0 tokens). |
| `scripts/firma_sonora.mjs` | 252 | — | Firma sonora del canal: el motivo «Salto» en tres versiones, compuesto a la medida de cada video. |
| `scripts/fotos.mjs` | 263 | `--carpeta`, `--codigo`, `--codigo64`, `--escala`, `--fotos`, `--limpio`, `--pagina`, `--png`, `--proyecto`, `--recorte`, `--redibujar` | Fotos rápidas de cualquier momento del video, para mirar y corregir mientras se dibuja. Es la ÚNICA forma de sacarlas: |
| `scripts/generar_anclas_beats.mjs` | 145 | `--ayuda`, `--help`, `--json`, `--proyecto` | — |
| `scripts/generar_anclas_palabras.mjs` | 576 | `--proyecto` | Genera proyectos/<id>/utileria/anclasPalabras.js con tiempos exactos por palabra (faster_whisper + alineación al guion) |
| `scripts/generar_audio.mjs` | 1852 | `--desfase-semilla`, `--forzar`, `--forzar-beats`, `--json`, `--json-progreso`, `--no-sincronizar`, `--proyecto`, `--python` | Generación incremental de voces con Qwen3-TTS y mezcla final voz + música + SFX. |
| `scripts/generar_catalogo_estilos.mjs` | 61 | — | Genera reglas/CATALOGO_ESTILOS.md a partir de reglas/estilos.json (fuente única de estilos). |
| `scripts/generar_esqueleto_beat.mjs` | 487 | `--beat`, `--dry-run`, `--forzar`, `--json`, `--modo`, `--proyecto`, `--simular`, `--todos` | Genera esqueletos deterministas de beats a partir de guion.json + ANCLAS. |
| `scripts/generar_fondo_adictivo.py` | 390 | — | Composición 100% ORIGINAL de fondo adictivo en modo ALERTA ACTIVA (0% somnoliento). |
| `scripts/generar_fondo_aval.py` | 328 | — | Composición 100% ORIGINAL para `firma_de_aval` (huella sonora única). |
| `scripts/generar_fondo_buzon.py` | 305 | — | Composición 100% ORIGINAL de fondo para el concepto EL BUZÓN (`deudas_fallecido`). |
| `scripts/generar_fondo_casita.py` | 325 | — | Composición 100% ORIGINAL para `seguro_casa_infonavit` (LA CASITA Y SUS DOS BOTONES). |
| `scripts/generar_fondo_hielo.py` | 390 | — | Composición 100% ORIGINAL de fondo adictivo en modo ALERTA ACTIVA (0% somnoliento). |
| `scripts/generar_fondo_ladrillo.py` | 522 | — | — |
| `scripts/generar_fondo_tension.py` | 311 | — | Composición 100% ORIGINAL de fondo para `trampa_tarjeta_debito_v2`: `fondo_tension_v1`. |
| `scripts/generar_ideas.mjs` | 503 | `--guion`, `--json`, `--n`, `--no-guardar`, `--salida`, `--semilla`, `--sin-archivo`, `--tema` | Generador local de ideas y ganchos para shorts de VIDEOCODE (0 tokens, sin IA). |
| `scripts/generar_musica_referencia.py` | 365 | — | Generador Hi-Fi de pistas de fondo estilo Synthwave / Analog Pad Retro (estilo Juno-106 / Lo-Fi 80s), |
| `scripts/generar_sfx_base.mjs` | 382 | `--forzar` | Generador de efectos de sonido base para VIDEOCODE. |
| `scripts/gpu_dedicada.mjs` | 57 | — | En la PC del dueño solo se usa la gráfica dedicada (NVIDIA). La integrada queda bloqueada siempre, por tres vías: |
| `scripts/guardian_lecturas.mjs` | 229 | — | Guardián de lecturas: evita que un agente pague dos veces por lo mismo, sin quitarle nada que necesite. |
| `scripts/guardian_reparto.mjs` | 608 | `--estacion`, `--motivo`, `--proyecto` | Guardián del reparto: en un video nuevo, cada estación la hace un agente limpio. |
| `scripts/guardian_universal.mjs` | 71 | — | El mismo guardián (guardian_reparto.mjs) para los programas que no son Claude Code. Traduce la acción que anuncia cada uno, |
| `scripts/hacer_manual.mjs` | 388 | `--archivo`, `--paso`, `--proyecto`, `--sin-subtitulos` | Los pasos que hace el dueño (pasos.mjs). Cero agentes: él pone su texto, su voz o sus imágenes, y el programa hace el resto. |
| `scripts/hoja_contacto.mjs` | 362 | `--ayuda`, `--cuadros`, `--directorio`, `--help`, `--json`, `--movimiento-reducido`, `--proyecto`, `--video` | — |
| `scripts/informe_gasto.mjs` | 119 | `--proyecto` | Informe de gasto real de un video hecho con Claude Code (0 tokens). SOLO INFORMA: no limita, no |
| `scripts/inspector_previo.mjs` | 464 | `--proyecto` | — |
| `scripts/juez_direccion.mjs` | 507 | `--proyecto` | ============================================================================= |
| `scripts/juez_sin_audio.mjs` | 183 | `--proyecto` | ============================================================================= |
| `scripts/lazo.mjs` | 362 | `--cambio`, `--causa`, `--predecir`, `--proyecto`, `--retencion`, `--retirar`, `--tipo` | scripts/lazo.mjs — Lazo de mejora tipo PID entre videos (0 tokens, sin red ni navegador). |
| `scripts/limites_duros.mjs` | 588 | — | Cargador central de reglas/limites_duros.json, perfiles por estilo, catálogo SFX y utilidades de validación de compuertas. |
| `scripts/limpiar_proyecto.mjs` | 195 | `--completo`, `--dry-run`, `--json`, `--simular` | Limpieza automática y segura de logs, temporales y residuos de depuración en VIDEOCODE. |
| `scripts/lint_beats.mjs` | 867 | `--json`, `--proyecto` | — |
| `scripts/mcp_web_produccion.mjs` | 78 | — | Producción de un video pedida desde un chat web (la usa mcp_web.mjs). |
| `scripts/mcp_web.mjs` | 599 | `--clave-nueva`, `--proyecto`, `--sin-tunel`, `--ver-enlace` | Conecta un chat web (Gemini) con el modo de pocos mensajes mediante un MCP y un túnel de Tailscale. |
| `scripts/medidor_estetico.mjs` | 771 | `--ayuda`, `--calibrar`, `--help`, `--imagenes`, `--json`, `--proyecto`, `--sin-guardar`, `--sin-hoja`, `--styleframes`, `--video` | — |
| `scripts/metricas_publicacion.mjs` | 137 | `--json`, `--proyecto` | scripts/metricas_publicacion.mjs — Tabla Ret/Eng comparada de vídeos publicados. |
| `scripts/mezcla_pro_anterior.mjs` | 366 | `--movimiento-reducido`, `--proyecto`, `--publicar` | Mezclador de los videos creados hasta el 2026-12-24 (lista en `reglas/mezcla_anterior.json`), conservado tal cual |
| `scripts/mezcla_pro.mjs` | 623 | `--forzar`, `--movimiento-reducido`, `--musica`, `--proyecto`, `--publicar`, `--salida` | Mezclador profesional genérico Float32 48 kHz estéreo para cualquier proyecto de VIDEOCODE. |
| `scripts/modo_chat.mjs` | 583 | `--aprobar-fotogramas`, `--aprobar-guion`, `--confirmado-en-chat`, `--datos`, `--desde-chat-web`, `--encaja`, `--mantener-colab`, `--proyecto`, `--prueba`, `--tema` | — |
| `scripts/modo_rapido.mjs` | 231 | `--buscar`, `--estilo`, `--pieza`, `--proyecto`, `--todos` | El dueño ve tres modos (AGENTS.md): Flash (3D: vc-directo; 2D: «auto»), Pesado, y Automático, que elige entre los dos. |
| `scripts/montar_manual.mjs` | 104 | `--proyecto` | Monta el video con las fotos y clips del dueño, su voz, la música y los subtítulos. Corre en Colab, sin navegador ni agentes. |
| `scripts/motor_calificador.mjs` | 333 | — | — |
| `scripts/muestras_estilo.mjs` | 332 | `--proyecto` | Muestras de estilo: el mismo gancho en 2 o 3 estilos, para que el dueño elija mirando. |
| `scripts/musica_historia.mjs` | 96 | — | Música que cuenta la historia (skill vc-musica): un agente decide qué debe sentir el público en cada parte y con qué sonido se asocia; |
| `scripts/musica_historia.py` | 392 | — | Música que cuenta la historia: cada tramo del guion trae la emoción que debe sentir el público y los instrumentos que la evocan. |
| `scripts/musica_misterio.mjs` | 156 | — | «Misterio»: la música de los videos nuevos. Dura lo que el video, cambia de energía con el guion y golpea en las palabras clave. |
| `scripts/musica_misterio.py` | 167 | — | «Misterio», la música del canal: acordes menores que flotan, nube de sintetizador, pulso apagado y un boom grande. |
| `scripts/nucleo_proyectos.mjs` | 340 | — | Módulo único de rutas, validación de IDs, lectura de proyectos y tiempos para VIDEOCODE. |
| `scripts/paginas_paralelas.mjs` | 60 | — | Reparte los fotogramas de una revisión entre varias páginas del navegador. |
| `scripts/panel_aprendizaje.mjs` | 341 | `--json` | scripts/panel_aprendizaje.mjs — Panel de automejora: rendimiento real + rasgos del guion. |
| `scripts/paquete_publicacion.mjs` | 348 | `--ayuda`, `--fecha`, `--forzar`, `--forzar-qa`, `--help`, `--proyecto`, `--stdout` | — |
| `scripts/partitura.mjs` | 37 | `--proyecto` | Partitura de dirección (escenas/2): imprime cada acción en su segundo real de la voz y marca |
| `scripts/pasos.mjs` | 138 | — | Quién hace cada paso de un video y quién lo revisa: el dueño (manual) o los agentes y programas (automático). |
| `scripts/patch_estado_escena.js` | 8 | — | — |
| `scripts/pausas_voz.mjs` | 187 | — | Pausas con intención: quien escribe el guion las marca en el texto y aquí se vuelven silencio exacto, sin repetir la voz. |
| `scripts/permiso_dueno.mjs` | 162 | `--colab-ocupado`, `--confirmado-en-chat`, `--motivo` | Permiso del dueño para usar la PC local (todo desde el chat, sin ventanas ni notificaciones de escritorio): |
| `scripts/permiso_regresion.mjs` | 95 | — | Permiso del dueño para aceptar los fotogramas de la regresión visual como nueva referencia. |
| `scripts/piezas.mjs` | 309 | `--estado`, `--pieza`, `--proyecto` | Compuerta de piezas (videos 3D y videos que replican una referencia): ¿se reconoce lo dibujado? |
| `scripts/pizarron.mjs` | 565 | `--inconclusos`, `--proyecto`, `--todos` | Pizarrón automático por proyecto (0 tokens, sin navegador ni red): proyectos/<id>/PIZARRON.md |
| `scripts/plan_mejoras_estado.mjs` | 179 | `--estado`, `--nota`, `--proyecto`, `--siguiente`, `--tarea` | Actualiza automáticamente el plan de mejoras de un proyecto (PLAN_MEJORAS.md). |
| `scripts/pre_vuelo.mjs` | 1158 | `--con-qa`, `--estricto`, `--json`, `--proyecto`, `--quiet`, `--silencioso`, `--sin-cache`, `--solo-sintaxis` | Pre-vuelo sin IA: valida sintaxis, imports, JSON y salud del repositorio |
| `scripts/preparar_laboratorio.mjs` | 114 | `--proyecto` | Prepara un proyecto para el motor Laboratorio 2D (estilo editorial oscuro). |
| `scripts/probar_acceso.mjs` | 107 | — | Pruebas del acceso por estación, en un repositorio de mentira: npm run probar:acceso (también dentro de probar:cierre) |
| `scripts/probar_anclas_cache.mjs` | 190 | `--test` | Pruebas unitarias puras para la caché incremental SHA-256 de faster_whisper en generar_anclas_palabras.mjs. |
| `scripts/probar_cache_voz.mjs` | 116 | `--test` | Pruebas de la caché de voz al cambiar de voz de referencia, sin sintetizar nada. |
| `scripts/probar_calentar_colab.mjs` | 235 | — | Pruebas unitarias puras (sin Colab real, sin red ni Chromium) para pre-calentamiento |
| `scripts/probar_candado.mjs` | 193 | `--default-cancel`, `--no-markup`, `--text` | Intenta saltarse el candado, la ventana y el guardián de cada programa, sin abrir ningún navegador real: npm run probar:candado |
| `scripts/probar_chat.mjs` | 408 | — | Pruebas del modo de pocos mensajes, en una carpeta temporal y sin red: npm run probar:cierre |
| `scripts/probar_cierre.mjs` | 150 | — | Pruebas rápidas del cierre mecánico (sin render ni navegador): npm run probar:cierre |
| `scripts/probar_cola.mjs` | 65 | — | Pruebas de la cola del canal (npm run probar:cola), en una carpeta temporal. |
| `scripts/probar_datos_al_dia.mjs` | 78 | — | Pruebas de la puesta al día de datos al pedir un tema: npm run probar:datos |
| `scripts/probar_directo.mjs` | 335 | — | Pruebas del modo directo, sin navegador: qué planos cambia cada corrección y el catálogo de piezas. |
| `scripts/probar_efectos.mjs` | 141 | — | Prueba de lectura, medición y revisión de efectos de sonido, con audio sintético: npm run probar:efectos |
| `scripts/probar_elenco2d.mjs` | 30 | — | Revisa todas las fichas: huesos constantes, límites, pies en el suelo y dibujo sin valores rotos. |
| `scripts/probar_equipo_local.mjs` | 101 | — | Pruebas del bloqueo de la PC y del envío a Colab (sin red ni navegador): npm run probar:equipo |
| `scripts/probar_escenarios2d.mjs` | 17 | — | Compuerta del molde de escenarios: cada lugar, hora y clima debe dibujarse limpio, repetible, ligero y sin saltos de cámara. |
| `scripts/probar_escuela.mjs` | 39 | `--conversation`, `--dangerously-skip-permissions`, `--effort` | Recorre un encargo completo con un `agy` simulado: conversación, vueltas, captura real y corte cuando ya no hay fallas. |
| `scripts/probar_esqueleto2d.mjs` | 27 | — | Prueba numérica del esqueleto: node scripts/probar_esqueleto2d.mjs |
| `scripts/probar_estilo.mjs` | 81 | — | Pruebas de la elección de estilo, en una carpeta temporal: npm run probar:cierre |
| `scripts/probar_firma.mjs` | 161 | — | Pruebas de la música que se adapta al guion («Misterio» y la firma «Salto»): npm run probar:firma |
| `scripts/probar_fotos.mjs` | 50 | — | Pruebas de la orden de fotos (sin red ni navegador): npm run probar:fotos |
| `scripts/probar_gpu_dedicada.mjs` | 95 | — | Comprueba que la gráfica integrada no se puede usar en la PC, sin abrir ningún navegador: npm run probar:gpu |
| `scripts/probar_inspector_y_mezcla.mjs` | 335 | — | Pruebas unitarias puras para el inspector pre-render unificado, paginas_paralelas y mezcla_pro. |
| `scripts/probar_lazo.mjs` | 154 | — | Pruebas del lazo de mejora y de la pasada única de capturas: npm run probar:lazo |
| `scripts/probar_lecturas.mjs` | 160 | — | Pruebas del guardián de lecturas, en una carpeta temporal: npm run probar:cierre |
| `scripts/probar_manual.mjs` | 281 | `--entry` | Pruebas de los pasos manuales, en una carpeta temporal: npm run probar:manual |
| `scripts/probar_mcp_web.mjs` | 231 | — | Pruebas del MCP para chats web (npm run probar:mcp). Usa un video falso en una carpeta temporal: no abre el túnel, |
| `scripts/probar_modo.mjs` | 113 | — | Pruebas de los modos rápido y pesado, en una carpeta temporal: npm run probar:cierre |
| `scripts/probar_motor_optimizaciones.mjs` | 417 | — | Pruebas unitarias puras (sin navegador, sin Vite, sin FFmpeg ni Colab real) |
| `scripts/probar_optimizaciones_render_colab.mjs` | 415 | — | Pruebas unitarias puras (sin navegador, sin Vite, sin FFmpeg ni Colab real) |
| `scripts/probar_pausas.mjs` | 89 | `--test` | — |
| `scripts/probar_piezas.mjs` | 112 | — | Pruebas de la compuerta de piezas (sin navegador): npm run probar:piezas |
| `scripts/probar_pizarron.mjs` | 215 | — | Pruebas del pizarrón automático por proyecto (0 tokens, sin navegador): npm run probar:pizarron |
| `scripts/probar_pruebas.mjs` | 97 | — | Pruebas de los videos de prueba (npm run probar:pruebas), en una carpeta temporal. |
| `scripts/probar_rayos.mjs` | 51 | — | npm run probar:rayos — los rayos acelerados (motor/rayosRapidos.js) dan EXACTAMENTE lo mismo que three.js. |
| `scripts/probar_receta.mjs` | 123 | — | Pruebas de las recetas del gancho: npm run probar:receta |
| `scripts/probar_reparto.mjs` | 138 | — | Pruebas del guardián del reparto, en una carpeta temporal: npm run probar:cierre |
| `scripts/probar_revisor.mjs` | 128 | — | — |
| `scripts/probar_subtitulos.mjs` | 37 | — | Prueba del choque entre subtítulos, bocas y letras, con una página mínima: npm run probar:cierre |
| `scripts/probar_vigia.mjs` | 79 | — | — |
| `scripts/probar_voces_cifradas.mjs` | 98 | `--test` | Pruebas del respaldo cifrado de las voces, en una carpeta temporal y con una clave de prueba. |
| `scripts/progreso.mjs` | 43 | — | Emisor estandarizado de eventos @@PROGRESO@@ para consumo por el backend web de VIDEOCODE. |
| `scripts/pruebas.mjs` | 91 | `--confirmado-en-chat`, `--idea`, `--oficial`, `--proyecto` | Videos de prueba: se hacen fuera del plan del canal (cupo, predicción, receta, reparto y cola) y nunca se publican como prueba. |
| `scripts/puntuar_gancho.mjs` | 148 | `--archivo`, `--json`, `--proyecto`, `--texto` | scripts/puntuar_gancho.mjs — Puntúa variantes de gancho (Beat 01) en 0 tokens. |
| `scripts/recetas_gancho.mjs` | 214 | `--azar`, `--confirmado-en-chat`, `--encaja`, `--entre`, `--motivo`, `--proyecto`, `--receta`, `--recuperar`, `--retirar` | Recetas del gancho: cómo arranca un video (beats 1 a 3). La elige el dueño o este programa: quien escribe solo dice |
| `scripts/recortar_salidas.mjs` | 79 | — | Acorta lo que una orden devuelve al agente, sin quitarle nada que necesite. Lo usa guardian_lecturas.mjs después de cada Bash. |
| `scripts/registrar_tokens.mjs` | 635 | `--fase`, `--importar-runs`, `--json`, `--modelo`, `--nota`, `--presupuesto`, `--proyecto`, `--sincronizar`, `--tokens-in`, `--tokens-out` | Registro acumulativo de gasto de tokens de IA por proyecto (creación + modificaciones). |
| `scripts/regresion_visual.mjs` | 305 | `--aprobar`, `--capturar`, `--confirmado-en-chat`, `--hook` | — |
| `scripts/render_colab.mjs` | 36 | `--apagar-colab`, `--beat`, `--encoder`, `--gpu`, `--incluir-modelos-3d`, `--incremental`, `--modo`, `--motion-blur`, `--mudo`, `--proyecto`, `--workers` | Render de video en la GPU de Google Colab. Cero uso de la PC. Lo usa también `npm run render`. |
| `scripts/render_pixel3d.mjs` | 162 | `--proyecto`, `--solo-preview` | Renderizador determinista para proyectos @libreria/pixel3d (1080x1920, 30 fps, pixel-art exacto). |
| `scripts/render_preview.mjs` | 414 | `--beat`, `--json`, `--json-progreso`, `--proyecto` | Hoja de contactos determinista de un proyecto o de un beat. |
| `scripts/render_video.mjs` | 2275 | `--aislar-red`, `--audio`, `--beat`, `--encoder`, `--exigir-qa`, `--forzar`, `--gpu`, `--incremental`, `--json`, `--json-progreso`, `--local`, `--modo`, `--motion-blur`, `--movimiento-reducido`, `--mudo`, `--obturador`, `--proyecto`, `--sin-cdp`, `--submuestras`, `--workers` | Render de video con aceleración GPU (NVIDIA + NVENC + todos los núcleos) y caché incremental por beat. |
| `scripts/rendimiento.mjs` | 189 | `--confirmado-en-chat`, `--guardar`, `--reconocer` | scripts/rendimiento.mjs — Una sola pasada por las capturas de rendimiento de todos los videos. |
| `scripts/reporte_proyecto.mjs` | 614 | `--ayuda`, `--help` | Reporte unificado de un proyecto renderizado. |
| `scripts/restaurar_musica_hifi.py` | 227 | — | Restauración espectral Hi-Fi con validación matemática estricta (>= 0.95). |
| `scripts/resumir_referencias.mjs` | 199 | `--json`, `--max`, `--salida`, `--sin-ffprobe` | Resume `referencias/` en un JSON compacto para que los agentes IA no lean |
| `scripts/revision_dueno.mjs` | 74 | — | La revisión manual: el dueño mira los fotogramas y el video y decide. En Claude Code, en el chat: la orden se detiene, el |
| `scripts/sincronizar_duraciones_beats.mjs` | 174 | `--ayuda`, `--dry-run`, `--help`, `--json`, `--proyecto`, `--simular` | — |
| `scripts/sincronizar_sfx_escenas.mjs` | 255 | `--json`, `--solo-verificar` | — |
| `scripts/snapshots.mjs` | 357 | `--descripcion`, `--etiqueta`, `--json`, `--proyecto`, `--respaldo-previo`, `--snapshot` | Utilidad de snapshots seguros por proyecto (usable como módulo ES y CLI). |
| `scripts/telemetria.mjs` | 463 | — | Telemetría compartida por los scripts de render de VIDEOCODE. |
| `scripts/traer_instrumentos.py` | 120 | — | Banco de instrumentos grabados para la música que cuenta la historia (scripts/musica_historia.py). |
| `scripts/tts_kokoro.py` | 311 | — | Worker por lote de Kokoro ONNX para VIDEOCODE (`scripts/tts_kokoro.py`). |
| `scripts/tts_qwen3_colab.py` | 564 | — | Worker remoto de Qwen3-TTS usando el CLI oficial `google-colab-cli`. |
| `scripts/tts_qwen3.py` | 757 | — | Worker por lote de Qwen3-TTS para VIDEOCODE. |
| `scripts/util_python.mjs` | 31 | — | Resolución portable del intérprete Python para audio y faster_whisper. |
| `scripts/util_tiempos.mjs` | 191 | — | Lectura unificada de duraciones y tiempos por beat para los scripts CLI de VIDEOCODE. |
| `scripts/ver_beats.mjs` | 1733 | `--beats`, `--forzar`, `--proyecto`, `--solo-analizar` | Captura 5 fotogramas clave (p = 0.08, 0.25, 0.50, 0.75, 0.92) de los beats solicitados, |
| `scripts/verificar_hecho.mjs` | 248 | `--con-render`, `--estricto`, `--json`, `--proyecto`, `--sin-pre-vuelo`, `--sin-qa` | "Definición de hecho" de un proyecto VIDEOCODE: una sola orden que revisa |
| `scripts/verificar_sistema.mjs` | 175 | `--json` | scripts/verificar_sistema.mjs — Salud del sistema de skills/scripts (0 tokens). |
| `scripts/vigia.mjs` | 99 | — | Seguro contra cuelgues en Claude Code. Lo llaman los hooks de .claude/settings.json: |
| `scripts/voces_cifradas.mjs` | 292 | `--cifrar`, `--contrasena`, `--estado`, `--hook`, `--recuperar`, `--reemplazar` | Guarda las grabaciones de la voz del dueño en un solo archivo cifrado que sí puede subirse a GitHub (el repositorio es público). |

## 4. Proyectos y estado de sus salidas

| Proyecto | Beats | Duración (fuente) | Guion | MP4 | QA |
|---|---:|---|---|---|---|
| `alcaldes_surrealistas_2026` | 10 | 57.00 s (proyecto.json) | Sí | No | No |
| `ano_nuevo_en_el_mundo` | 16 | — | Sí | No | No |
| `arbol_ingenieria` | 20 | 172.00 s (proyecto.json) | Sí | No | No |
| `babilonia_hombre_rico` | 18 | — | Sí | No | No |
| `bancos_llaman_original` | 16 | 102.83 s (proyecto.json) | Sí | No | No |
| `bancos_llaman_v2` | 15 | 132.00 s (proyecto.json) | Sí | No | No |
| `beneficiario_hijo_o_pareja` | 14 | 83.40 s (audio_tiempos.json) | Sí | Sí | qa(37/38) |
| `beneficiario_menor_edad` | 2 | 162.90 s (audio_tiempos.json) | Sí | Sí | qa(16/18) |
| `broma_concepto_transferencia` | 15 | 124.00 s (audio_tiempos.json) | Sí | Sí | qa(38/38) |
| `bucle_montana_rusa` | 12 | — | Sí | No | No |
| `buffett_como_respirar_v2` | 8 | 136.00 s (proyecto.json) | Sí | No | No |
| `buffett_rolls_royce` | 21 | 152.40 s (proyecto.json) | Sí | No | No |
| `buffett_rose_blumkin` | 23 | 150.70 s (proyecto.json) | Sí | No | No |
| `cafe_en_ayunas_vs_desayuno` | 16 | 116.77 s (audio_tiempos.json) | Sí | Sí | qa(37/38) |
| `cajero_billete_falso` | 13 | 84.13 s (audio_tiempos.json) | Sí | Sí | qa(36/36) |
| `cajero_familiar_fallecido` | 21 | 156.00 s (proyecto.json) | Sí | No | No |
| `cajero_no_entrego_dinero` | 16 | 114.30 s (audio_tiempos.json) | Sí | Sí | qa(35/35) |
| `cajero_no_entrego_dinero_v2` | 16 | 114.30 s (audio_tiempos.json) | Sí | Sí | No |
| `casa_por_dentro` | 4 | 91.30 s (audio_tiempos.json) | Sí | No | No |
| `casa_sin_testamento` | 21 | 158.47 s (audio_tiempos.json) | Sí | Sí | qa(17/18) |
| `celular_cuando_falleces` | 2 | 123.83 s (audio_tiempos.json) | Sí | Sí | qa(36/38) |
| `celular_robado_banco` | 21 | 167.07 s (audio_tiempos.json) | Sí | Sí | qa(17/18) |
| `celulas_ajenas` | 24 | 159.00 s (proyecto.json) | Sí | No | No |
| `cinturon_inercia` | 24 | 146.40 s (proyecto.json) | Sí | No | No |
| `codigo_seis_numeros` | 8 | 59.50 s (audio_tiempos.json) | Sí | Sí | No |
| `comer_rapido_saciedad` | 16 | 120.70 s (audio_tiempos.json) | Sí | Sí | qa(19/19) |
| `como_sacar_punto_sutura` | 13 | 99.70 s (audio_tiempos.json) | Sí | Sí | qa(37/37) |
| `construir_terreno_suegros` | 17 | 167.67 s (proyecto.json) | Sí | No | No |
| `cosas_de_antes` | 20 | 140.00 s (proyecto.json) | Sí | No | No |
| `cpccs_verdad_oculta_2026` | 24 | 165.00 s (proyecto.json) | Sí | No | No |
| `cuantas_veces_lavarse_dientes` | 16 | 113.33 s (audio_tiempos.json) | Sí | Sí | qa(38/38) |
| `cuenta_congelada` | 21 | 155.00 s (proyecto.json) | Sí | No | No |
| `cuenta_congelada_definitivo` | 17 | 127.83 s (audio_tiempos.json) | Sí | Sí | qa(35/35) |
| `cuenta_congelada_v2` | 15 | — | Sí | No | No |
| `cuenta_embargada` | 16 | — | Sí | No | No |
| `cuenta_olvidada` | 21 | 169.00 s (proyecto.json) | Sí | No | No |
| `cuenta_olvidada_v2` | 15 | 125.00 s (proyecto.json) | Sí | No | No |
| `democracia_parche_a_parche` | 20 | 152.00 s (proyecto.json) | Sí | No | No |
| `desenchufas_tus_aparatos_todos` | 13 | 104.30 s (audio_tiempos.json) | Sí | No | qa(36/36) |
| `despertar_3am_todas_las_noches` | 16 | 98.23 s (audio_tiempos.json) | Sí | Sí | qa(37/38) |
| `deudas_fallecido` | 20 | 136.50 s (proyecto.json) | Sí | No | No |
| `devolver_dinero_directo` | 6 | 28.63 s (audio_tiempos.json) | Sí | No | No |
| `dinero_banco_fallecido` | 27 | 164.70 s (proyecto.json) | Sí | No | No |
| `dinero_banco_quiebra` | 24 | 171.90 s (proyecto.json) | Sí | No | No |
| `dinero_banco_quiebra_v2` | 18 | 152.00 s (proyecto.json) | Sí | No | No |
| `directo_catapulta` | 13 | 63.07 s (audio_tiempos.json) | Sí | Sí | No |
| `directo_dormir` | 12 | 63.80 s (audio_tiempos.json) | Sí | Sí | No |
| `directo_dormir2` | 12 | 63.80 s (audio_tiempos.json) | Sí | Sí | No |
| `directo_ensayo` | 2 | 6.90 s (audio_tiempos.json) | Sí | Sí | No |
| `directo_platos` | 16 | 67.57 s (audio_tiempos.json) | Sí | Sí | No |
| `directo_ropa` | 12 | 57.40 s (audio_tiempos.json) | Sí | Sí | No |
| `dormir_lado_izquierdo_vs_derecho` | 16 | 106.90 s (audio_tiempos.json) | Sí | No | qa(31/38) |
| `ducha_electrica_por_dentro` | 13 | 94.63 s (audio_tiempos.json) | Sí | No | No |
| `ejercicios_en_silla` | 6 | 36.63 s (audio_tiempos.json) | Sí | No | No |
| `elecciones_catamayo_2026` | 28 | 150.00 s (proyecto.json) | Sí | No | No |
| `empleado_del_mes` | 23 | 171.17 s (audio_tiempos.json) | Sí | No | No |
| `estatura_hijos_pareja` | 20 | 155.67 s (audio_tiempos.json) | Sí | Sí | qa(35/36) |
| `firma_de_aval` | 22 | — | Sí | No | No |
| `ford_modelo_t` | 20 | 95.77 s (proyecto.json) | Sí | No | No |
| `glock18_pixel3d` | 0 | 28.80 s (proyecto.json) | No | Sí | No |
| `gusanos_transparentes_ojo` | 12 | 91.97 s (audio_tiempos.json) | Sí | Sí | No |
| `hijo_que_cuido_a_mama` | 21 | 150.87 s (audio_tiempos.json) | Sí | No | No |
| `historia_pasta_dientes` | 15 | 84.33 s (audio_tiempos.json) | No | Sí | No |
| `irs_pregunta_ciudadania` | 8 | — | Sí | No | No |
| `isla_de_calor_urbana` | 16 | 101.10 s (audio_tiempos.json) | Sí | No | No |
| `jarro_de_aire_boiler` | 22 | — | Sí | No | No |
| `la_puerta_de_los_19m` | 20 | 152.00 s (proyecto.json) | Sí | No | No |
| `lavar_el_pollo` | 18 | 130.27 s (audio_tiempos.json) | Sí | Sí | No |
| `llamada_voz_clonada` | 22 | 162.60 s (audio_tiempos.json) | Sí | No | qa(36/36) |
| `minutos_regalados` | 17 | — | Sí | No | No |
| `montes_mas_altos` | 17 | — | Sí | No | No |
| `mujeres_al_volante` | 16 | 114.70 s (audio_tiempos.json) | Sí | Sí | qa(36/36) |
| `olla_express_por_dentro` | 20 | — | Sí | No | No |
| `orejas_crecen_edad` | 20 | 153.67 s (audio_tiempos.json) | Sí | No | qa(20/34) |
| `pago_minimo_tarjeta` | 22 | 141.70 s (proyecto.json) | Sí | No | No |
| `panza_25` | 9 | 91.57 s (audio_tiempos.json) | Sí | Sí | qa(36/36) |
| `papel_higienico_no_limpia` | 16 | 91.20 s (audio_tiempos.json) | Sí | Sí | qa(36/38) |
| `papeleta_cpccs_2026` | 24 | 148.00 s (proyecto.json) | Sí | No | No |
| `pasta_dientes_como_se_hace` | 15 | 107.23 s (audio_tiempos.json) | Sí | No | No |
| `piloto_skills_transferencia` | 4 | 35.37 s (audio_tiempos.json) | Sí | Sí | qa(13/16) |
| `pizza_18_vs_12` | 7 | 52.80 s (audio_tiempos.json) | Sí | Sí | No |
| `policoria_dos_pupilas` | 14 | 105.47 s (audio_tiempos.json) | Sí | Sí | qa(34/34) |
| `pollo_naranja` | 21 | 153.90 s (audio_tiempos.json) | Sí | Sí | No |
| `portero_penal_quieto` | 20 | — | Sí | No | No |
| `prestar_dinero_familia` | 20 | 148.20 s (proyecto.json) | Sí | No | No |
| `prueba_modo_auto` | 12 | 80.20 s (audio_tiempos.json) | Sí | Sí | qa(36/36) |
| `refrigerador_por_detras` | 22 | — | Sí | No | No |
| `rentar_vs_comprar_casa` | 24 | 232.50 s (proyecto.json) | Sí | No | No |
| `rentar_vs_comprar_casa_en` | 24 | 225.00 s (proyecto.json) | Sí | No | No |
| `ruedas_tren_v2` | 24 | 138.13 s (proyecto.json) | Sí | No | No |
| `ruedas_tren_v3` | 24 | 168.87 s (proyecto.json) | Sí | No | No |
| `ryzen_3300x_error_ingenieria` | 24 | 146.00 s (proyecto.json) | Sí | No | No |
| `seguro_casa_infonavit` | 25 | 151.00 s (proyecto.json) | Sí | No | No |
| `seguro_vida_ex_pareja` | 20 | 159.00 s (audio_tiempos.json) | Sí | Sí | No |
| `sifon_lavabo` | 9 | 47.60 s (proyecto.json) | Sí | No | No |
| `sistema_agua_lluvia_casa` | 16 | 106.10 s (audio_tiempos.json) | Sí | No | No |
| `telefono_segunda_mano` | 20 | 150.00 s (proyecto.json) | Sí | No | No |
| `terreno_sin_registrar` | 15 | 123.30 s (audio_tiempos.json) | Sí | Sí | qa(38/38) |
| `test_ia_proyecto` | 1 | 150.00 s (proyecto.json) | Sí | No | No |
| `timbre_ciego_noche` | 27 | 90.00 s (proyecto.json) | Sí | No | No |
| `titulo_de_adorno` | 21 | 150.00 s (proyecto.json) | Sí | No | No |
| `trampa_cuenta_conjunta` | 20 | 152.37 s (audio_tiempos.json) | Sí | Sí | qa(14/18) |
| `trampa_tarjeta_debito` | 18 | 132.00 s (proyecto.json) | Sí | No | No |
| `trampa_tarjeta_debito_v2` | 11 | 65.93 s (proyecto.json) | Sí | No | No |
| `transferencia_desconocida_trampa` | 16 | 63.63 s (audio_tiempos.json) | Sí | No | No |
| `transferencia_equivocada` | 21 | — | Sí | No | No |
| `transferencia_equivocada_v2` | 21 | — | Sí | No | No |
| `tres_cocos` | 11 | 52.63 s (audio_tiempos.json) | Sí | Sí | No |
| `tres_comidas_al_dia` | 15 | 112.60 s (audio_tiempos.json) | Sí | Sí | qa(35/35) |
| `tres_errores_construccion` | 14 | — | Sí | No | No |
| `valvula_check` | 6 | — | Sí | No | No |
| `ventilador_cuarto_vacio` | 8 | 55.07 s (audio_tiempos.json) | Sí | No | No |
| `vigilancia_infrarroja` | 20 | 135.00 s (proyecto.json) | Sí | No | No |

### 4.1 Pruebas y demos (`proyectos/_pruebas/`)

| Proyecto | Beats | Duración (fuente) | Guion | MP4 | QA |
|---|---:|---|---|---|---|
| `_prueba_chat` | 16 | 114.30 s (audio_tiempos.json) | Sí | No | No |
| `_pruebas/armado_mesa` | 4 | 12.40 s (proyecto.json) | Sí | No | No |
| `_pruebas/auditoria_estudio3d` | 2 | — | No | No | No |
| `_pruebas/demo_cartaron_3d_2d` | 3 | — | No | No | No |
| `_pruebas/demo_cartoon_3d_2d` | 3 | 12.00 s (proyecto.json) | No | No | No |
| `_pruebas/demo_editorial2d` | 3 | — | No | No | No |
| `_pruebas/demo_escenas_vivas` | 5 | 25.63 s (audio_tiempos.json) | Sí | Sí | qa(15/16) |
| `_pruebas/demo_estudio3d` | 3 | — | No | No | No |
| `_pruebas/demo_fintech_vidrio` | 3 | 6.00 s (proyecto.json) | No | No | No |
| `_pruebas/demo_flujo_10s` | 3 | — | Sí | No | No |
| `_pruebas/demo_graficos2d` | 1 | — | Sí | No | No |
| `_pruebas/demo_guion_2fases` | 8 | 65.00 s (audio_tiempos.json) | Sí | No | qa(8/12) |
| `_pruebas/demo_mejoras_2d` | 1 | 16.00 s (audio_tiempos.json) | Sí | No | No |
| `_pruebas/demo_mejoras_3d` | 3 | 9.00 s (audio_tiempos.json) | Sí | No | No |
| `_pruebas/demo_pago_minimo` | 7 | 55.03 s (audio_tiempos.json) | Sí | Sí | No |
| `_pruebas/demo_personajes2d` | 0 | 21.40 s (audio_tiempos.json) | No | No | No |
| `_pruebas/demo_skill_3d_procedural` | 4 | — | No | Sí | No |
| `_pruebas/demo_temas_postproceso` | 6 | 12.00 s (proyecto.json) | No | No | No |
| `_pruebas/demo_voz_ab` | 3 | 26.73 s (audio_tiempos.json) | Sí | No | No |
| `_pruebas/escritorio_fiesta` | 6 | 24.00 s (proyecto.json) | No | No | No |
| `_pruebas/fabrica_planos` | 6 | 36.00 s (audio_tiempos.json) | Sí | No | No |
| `_pruebas/laboratorio_2d` | 7 | 42.64 s (proyecto.json) | No | No | No |
| `_pruebas/maniqui_silla` | 1 | — | No | Sí | No |
| `_pruebas/piloto_10s` | 3 | — | Sí | No | No |
| `_pruebas/piloto_cine_banco` | 1 | 4.40 s (audio_tiempos.json) | Sí | No | No |
| `_pruebas/planos_maestros` | 8 | 24.00 s (audio_tiempos.json) | Sí | No | No |
| `_pruebas/prueba_01` | 0 | — | No | No | No |
| `_pruebas/prueba_02` | 3 | — | No | No | No |
| `_pruebas/prueba_glb_rio` | 4 | — | No | Sí | No |
| `_pruebas/test_audio` | 2 | 6.60 s (proyecto.json) | Sí | No | No |
| `_pruebas/voz_propia` | 3 | 14.37 s (audio_tiempos.json) | Sí | No | No |

## 5. Contratos que no se pueden romper

- **Render determinista:** `window.irAFrame(frame, fps)` y `window.__VIDEOCODE_LISTO__` / `window.__TIMELINE_INFO__`. Playwright depende de ellos.
- **CLI con `--json`:** un objeto JSON por línea en `stdout`; los logs humanos van a `stderr`.
- **Progreso parseable:** líneas `@@PROGRESO@@ {"fase":"...","actual":N,"total":M,"porcentaje":P}`.
- **Rutas de salida:** `salida/<id>/{audio_tiempos.json, qa_resultados.json, gasto_tokens.json, preview.png, <id>.mp4}`.
- **Manifiesto editable:** `proyectos/<id>/proyecto.json` nunca lo sobrescribe el audio; las duraciones reales viven en `salida/<id>/audio_tiempos.json`.
- **Idioma:** código, rutas, variables, eventos JSON y documentación en español.

## 6. Estado y deuda visible (calculado)

- **Sin `guion.json`:** `glock18_pixel3d`, `historia_pasta_dientes`.
- **Sin `audio_tiempos.json`:** `alcaldes_surrealistas_2026`, `ano_nuevo_en_el_mundo`, `arbol_ingenieria`, `babilonia_hombre_rico`, `bancos_llaman_original`, `bancos_llaman_v2`, `bucle_montana_rusa`, `buffett_como_respirar_v2`, `buffett_rolls_royce`, `buffett_rose_blumkin`, `cajero_familiar_fallecido`, `celulas_ajenas`, `cinturon_inercia`, `construir_terreno_suegros`, `cosas_de_antes`, `cpccs_verdad_oculta_2026`, `cuenta_congelada`, `cuenta_congelada_v2`, `cuenta_embargada`, `cuenta_olvidada`, `cuenta_olvidada_v2`, `democracia_parche_a_parche`, `deudas_fallecido`, `dinero_banco_fallecido`, `dinero_banco_quiebra`, `dinero_banco_quiebra_v2`, `elecciones_catamayo_2026`, `firma_de_aval`, `ford_modelo_t`, `glock18_pixel3d`, `irs_pregunta_ciudadania`, `jarro_de_aire_boiler`, `la_puerta_de_los_19m`, `minutos_regalados`, `montes_mas_altos`, `olla_express_por_dentro`, `pago_minimo_tarjeta`, `papeleta_cpccs_2026`, `portero_penal_quieto`, `prestar_dinero_familia`, `refrigerador_por_detras`, `rentar_vs_comprar_casa`, `rentar_vs_comprar_casa_en`, `ruedas_tren_v2`, `ruedas_tren_v3`, `ryzen_3300x_error_ingenieria`, `seguro_casa_infonavit`, `sifon_lavabo`, `telefono_segunda_mano`, `test_ia_proyecto`, `timbre_ciego_noche`, `titulo_de_adorno`, `trampa_tarjeta_debito`, `trampa_tarjeta_debito_v2`, `transferencia_equivocada`, `transferencia_equivocada_v2`, `tres_errores_construccion`, `valvula_check`, `vigilancia_infrarroja`.
- **Sin auditoría QA:** `alcaldes_surrealistas_2026`, `ano_nuevo_en_el_mundo`, `arbol_ingenieria`, `babilonia_hombre_rico`, `bancos_llaman_original`, `bancos_llaman_v2`, `bucle_montana_rusa`, `buffett_como_respirar_v2`, `buffett_rolls_royce`, `buffett_rose_blumkin`, `cajero_familiar_fallecido`, `cajero_no_entrego_dinero_v2`, `casa_por_dentro`, `celulas_ajenas`, `cinturon_inercia`, `codigo_seis_numeros`, `construir_terreno_suegros`, `cosas_de_antes`, `cpccs_verdad_oculta_2026`, `cuenta_congelada`, `cuenta_congelada_v2`, `cuenta_embargada`, `cuenta_olvidada`, `cuenta_olvidada_v2`, `democracia_parche_a_parche`, `deudas_fallecido`, `devolver_dinero_directo`, `dinero_banco_fallecido`, `dinero_banco_quiebra`, `dinero_banco_quiebra_v2`, `directo_catapulta`, `directo_dormir`, `directo_dormir2`, `directo_ensayo`, `directo_platos`, `directo_ropa`, `ducha_electrica_por_dentro`, `ejercicios_en_silla`, `elecciones_catamayo_2026`, `empleado_del_mes`, `firma_de_aval`, `ford_modelo_t`, `glock18_pixel3d`, `gusanos_transparentes_ojo`, `hijo_que_cuido_a_mama`, `historia_pasta_dientes`, `irs_pregunta_ciudadania`, `isla_de_calor_urbana`, `jarro_de_aire_boiler`, `la_puerta_de_los_19m`, `lavar_el_pollo`, `minutos_regalados`, `montes_mas_altos`, `olla_express_por_dentro`, `pago_minimo_tarjeta`, `papeleta_cpccs_2026`, `pasta_dientes_como_se_hace`, `pizza_18_vs_12`, `pollo_naranja`, `portero_penal_quieto`, `prestar_dinero_familia`, `refrigerador_por_detras`, `rentar_vs_comprar_casa`, `rentar_vs_comprar_casa_en`, `ruedas_tren_v2`, `ruedas_tren_v3`, `ryzen_3300x_error_ingenieria`, `seguro_casa_infonavit`, `seguro_vida_ex_pareja`, `sifon_lavabo`, `sistema_agua_lluvia_casa`, `telefono_segunda_mano`, `test_ia_proyecto`, `timbre_ciego_noche`, `titulo_de_adorno`, `trampa_tarjeta_debito`, `trampa_tarjeta_debito_v2`, `transferencia_desconocida_trampa`, `transferencia_equivocada`, `transferencia_equivocada_v2`, `tres_cocos`, `tres_errores_construccion`, `valvula_check`, `ventilador_cuarto_vacio`, `vigilancia_infrarroja`.
- **Sin MP4 final:** `alcaldes_surrealistas_2026`, `ano_nuevo_en_el_mundo`, `arbol_ingenieria`, `babilonia_hombre_rico`, `bancos_llaman_original`, `bancos_llaman_v2`, `bucle_montana_rusa`, `buffett_como_respirar_v2`, `buffett_rolls_royce`, `buffett_rose_blumkin`, `cajero_familiar_fallecido`, `casa_por_dentro`, `celulas_ajenas`, `cinturon_inercia`, `construir_terreno_suegros`, `cosas_de_antes`, `cpccs_verdad_oculta_2026`, `cuenta_congelada`, `cuenta_congelada_v2`, `cuenta_embargada`, `cuenta_olvidada`, `cuenta_olvidada_v2`, `democracia_parche_a_parche`, `desenchufas_tus_aparatos_todos`, `deudas_fallecido`, `devolver_dinero_directo`, `dinero_banco_fallecido`, `dinero_banco_quiebra`, `dinero_banco_quiebra_v2`, `dormir_lado_izquierdo_vs_derecho`, `ducha_electrica_por_dentro`, `ejercicios_en_silla`, `elecciones_catamayo_2026`, `empleado_del_mes`, `firma_de_aval`, `ford_modelo_t`, `hijo_que_cuido_a_mama`, `irs_pregunta_ciudadania`, `isla_de_calor_urbana`, `jarro_de_aire_boiler`, `la_puerta_de_los_19m`, `llamada_voz_clonada`, `minutos_regalados`, `montes_mas_altos`, `olla_express_por_dentro`, `orejas_crecen_edad`, `pago_minimo_tarjeta`, `papeleta_cpccs_2026`, `pasta_dientes_como_se_hace`, `portero_penal_quieto`, `prestar_dinero_familia`, `refrigerador_por_detras`, `rentar_vs_comprar_casa`, `rentar_vs_comprar_casa_en`, `ruedas_tren_v2`, `ruedas_tren_v3`, `ryzen_3300x_error_ingenieria`, `seguro_casa_infonavit`, `sifon_lavabo`, `sistema_agua_lluvia_casa`, `telefono_segunda_mano`, `test_ia_proyecto`, `timbre_ciego_noche`, `titulo_de_adorno`, `trampa_tarjeta_debito`, `trampa_tarjeta_debito_v2`, `transferencia_desconocida_trampa`, `transferencia_equivocada`, `transferencia_equivocada_v2`, `tres_errores_construccion`, `valvula_check`, `ventilador_cuarto_vacio`, `vigilancia_infrarroja`.
- **Duplicados:** los detecta `npm run pre:vuelo`; se archivan con `node scripts/consolidar_duplicados.mjs --aplicar`.
- **Pruebas y demos:** 31 proyecto(s) en `proyectos/_pruebas/` (listados en §4, fuera del cómputo de deuda).
- **Reglas de estilo:** `reglas/ESTILO.md`, `reglas/API_MOTOR.md`, `reglas/DIRECCION_2D_EDITORIAL.md`, `reglas/ESTUDIO_PAPEL2D.md`.

## 7. Cómo se mantiene actualizado

```bash
npm run mapa          # regenera MAPA_PROYECTO.md, mapa/INDICE.md y este documento
npm run mapa:vigilar  # modo continuo mientras trabaja el agente
npm run pre:vuelo     # verifica sintaxis, imports, JSON y salud del repo
```

_Generado: 2026-12-27T23:25:58.250Z_
