<!-- huella:bc1fc79f32095728 -->
<!-- actualizado:2026-12-18T02:40:33.883Z -->
# Arquitectura actual — VIDEOCODE

> **Documento autogenerado.** Lo escribe `scripts/actualizar_mapa.mjs` en cada `npm run mapa` (y tras cada render). No editar a mano.
> Para leer solo lo necesario usa [`mapa/INDICE.md`](mapa/INDICE.md); el inventario completo está en [`MAPA_PROYECTO.md`](MAPA_PROYECTO.md).

## 1. Resumen ejecutivo

| Métrica | Valor |
|---|---:|
| Módulos en `motor/` | 6 |
| Módulos en la raíz de `libreria/` | 50 (5 subcarpeta(s) más) |
| Scripts y utilidades en `scripts/` | 58 |
| Documentos de reglas | 13 |
| Archivos de interfaz | 21 |
| Proyectos activos | 57 |
| Beats en proyectos activos | 1102 |
| Pruebas y demos (`proyectos/_pruebas/`) | 13 |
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
| `motor/camaraPlanos.js` | 265 | `camaraPorPlanos(planos, t, sujetos)`, `aplicarMovimientoCamara(estado, mov, progreso, intensidad = 1)`, `sujetoDesdeObjeto(objeto3D, opts = {})` | — |
| `motor/escenaBase.js` | 706 | `crearPlanoCorte(normalVec3, constante = 0)`, `aplicarMicroMovimientoCamara(rigCamara, progreso, opciones = {})`, `progresoTramo(t, inicio, fin, curva = easing.lineal)`, `mezclar(a, b, f)`, `crearEscenaBase(opciones = {})`, `ANCHO_BASE`, `ALTO_BASE`, `PRESETS_ENTORNO`, `easing` | — |
| `motor/hud.js` | 316 | `crearHUD(opciones = {})` | — |
| `motor/materiales.js` | 140 | `crearAleatorio(semilla = 1337)`, `obtenerMapaGradienteToon()`, `crearMaterialToon(colorHex, texturaOpcional = null, opcionesExtra = {})`, `crearMaterialFantasma(colorHex, opacidad = 0.28, opcionesExtra = {})`, `agregarAristasNegras(malla, opciones = {})`, `PALETA` | — |
| `motor/revisor.js` | 424 | `etiquetar(objeto, opts = {})`, `crearRevisor(escena, camara, renderizador, opciones = {})` | — |
| `motor/timeline.js` | 1089 | `sincronizarBeatsConTiempos(beats, tiemposAudio, manifiestoRespaldo = null)`, `sincronizarBeatsConProyecto(beats, manifiesto, tiemposAudio = null)`, `cargarTiemposAudio(idProyecto)`, `crearTimeline(base, hud, beats, opciones = {})` | Orquestador determinista por Beats + puente interactivo para VIDEOCODE. |

### 3.2 `libreria/`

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

### 3.3 `scripts/`

| Archivo | Líneas | Flags CLI | Función |
|---|---:|---|---|
| `scripts/actuaciones.mjs` | 298 | — | Catálogo cerrado de actuaciones vocales por micro-segmentos. |
| `scripts/actualizar_mapa.mjs` | 962 | `--forzar`, `--vigilar` | Generador y vigilante automático de MAPA_PROYECTO.md para VIDEOCODE. |
| `scripts/actualizar_stupy_doo.mjs` | 436 | `--conservar`, `--simular`, `--sin-audio`, `--sin-visual`, `--solo-lista`, `--video` | Automatiza por completo el flujo de Stupy Doo sin gastar tokens de ningún LLM. |
| `scripts/aprendizajes.mjs` | 724 | `--json`, `--quiet`, `--silencioso` | Genera y mantiene APRENDIZAJES.md: la memoria corta y accionable del repo. |
| `scripts/auditar_audio.mjs` | 367 | `--json`, `--proyecto` | — |
| `scripts/auditoria_diseno_2d.mjs` | 476 | `--ayuda`, `--estricto`, `--forzar`, `--generar-plan`, `--help`, `--json`, `--proyecto` | — |
| `scripts/auditoria_qa.mjs` | 1448 | `--json`, `--json-progreso`, `--proyecto`, `--python`, `--solo-guion-audio` | Auditoría automática de calidad (QA) de proyectos VIDEOCODE. |
| `scripts/auditoria_retencion.mjs` | 235 | — | — |
| `scripts/consolidar_duplicados.mjs` | 334 | `--aplicar`, `--json`, `--restaurar` | Consolida proyectos duplicados (misma idea con otro nombre o sufijo `_v2`). |
| `scripts/contexto_beat.mjs` | 248 | `--beat`, `--incluir-api`, `--proyecto`, `--salida` | Construye un paquete JSON compacto y acotado para editar un beat específico con IA. |
| `scripts/diagnostico_utileria.mjs` | 224 | `--json`, `--plan`, `--proyecto` | Diagnostica la duplicación de `utileria/` por proyecto frente a `libreria/`. |
| `scripts/estado_plan.mjs` | 684 | `--forzar`, `--reiniciar-visual`, `--todos` | — |
| `scripts/extraer_fondo_espectral.py` | 483 | — | Extractor espectral avanzado multi-cluster (FFT sub-muestra + consenso STFT híbrido anti-voz). |
| `scripts/flujo_proyecto.mjs` | 398 | `--beat`, `--forzar`, `--gpu`, `--modelo`, `--proveedor`, `--proyecto` | — |
| `scripts/generar_anclas_beats.mjs` | 144 | `--ayuda`, `--help`, `--json`, `--proyecto` | — |
| `scripts/generar_anclas_palabras.mjs` | 208 | `--proyecto` | Genera proyectos/<id>/utileria/anclasPalabras.js con tiempos exactos por palabra (faster_whisper + alineación al guion) |
| `scripts/generar_audio.mjs` | 1536 | `--forzar`, `--json`, `--json-progreso`, `--no-sincronizar`, `--proyecto`, `--python` | Generación incremental de voces con Qwen3-TTS y mezcla final voz + música + SFX. |
| `scripts/generar_beats_minutos_regalados.mjs` | 229 | — | Genera los beats 2 a 22 del proyecto minutos_regalados con contenido visual |
| `scripts/generar_beats_minutos_v2.mjs` | 203 | — | Genera los 22 beats del proyecto minutos_regalados con METÁFORAS VISUALES DISTINTAS |
| `scripts/generar_catalogo_estilos.mjs` | 295 | — | — |
| `scripts/generar_esqueleto_beat.mjs` | 487 | `--beat`, `--dry-run`, `--forzar`, `--json`, `--modo`, `--proyecto`, `--simular`, `--todos` | Genera esqueletos deterministas de beats a partir de guion.json + ANCLAS. |
| `scripts/generar_fondo_adictivo.py` | 390 | — | Composición 100% ORIGINAL de fondo adictivo en modo ALERTA ACTIVA (0% somnoliento). |
| `scripts/generar_fondo_aval.py` | 328 | — | Composición 100% ORIGINAL para `firma_de_aval` (huella sonora única). |
| `scripts/generar_fondo_buzon.py` | 305 | — | Composición 100% ORIGINAL de fondo para el concepto EL BUZÓN (`deudas_fallecido`). |
| `scripts/generar_fondo_casita.py` | 325 | — | Composición 100% ORIGINAL para `seguro_casa_infonavit` (LA CASITA Y SUS DOS BOTONES). |
| `scripts/generar_fondo_hielo.py` | 390 | — | Composición 100% ORIGINAL de fondo adictivo en modo ALERTA ACTIVA (0% somnoliento). |
| `scripts/generar_fondo_ladrillo.py` | 522 | — | — |
| `scripts/generar_fondo_tension.py` | 311 | — | Composición 100% ORIGINAL de fondo para `trampa_tarjeta_debito_v2`: `fondo_tension_v1`. |
| `scripts/generar_ideas.mjs` | 410 | `--guion`, `--json`, `--n`, `--no-guardar`, `--salida`, `--semilla`, `--sin-archivo`, `--tema` | Generador local de ideas y ganchos para shorts de VIDEOCODE (0 tokens, sin IA). |
| `scripts/generar_musica_referencia.py` | 365 | — | Generador Hi-Fi de pistas de fondo estilo Synthwave / Analog Pad Retro (estilo Juno-106 / Lo-Fi 80s), |
| `scripts/generar_sfx_base.mjs` | 296 | `--forzar` | Generador de efectos de sonido base para VIDEOCODE. |
| `scripts/limites_duros.mjs` | 418 | — | Cargador central de reglas/limites_duros.json, perfiles por estilo, catálogo SFX y utilidades de validación de compuertas. |
| `scripts/limpiar_proyecto.mjs` | 195 | `--completo`, `--dry-run`, `--json`, `--simular` | Limpieza automática y segura de logs, temporales y residuos de depuración en VIDEOCODE. |
| `scripts/lint_beats.mjs` | 463 | `--json`, `--proyecto` | — |
| `scripts/mezcla_pro.mjs` | 349 | `--forzar`, `--proyecto`, `--publicar` | Mezclador profesional genérico Float32 48 kHz estéreo para cualquier proyecto de VIDEOCODE. |
| `scripts/motor_calificador.mjs` | 328 | — | — |
| `scripts/nucleo_proyectos.mjs` | 314 | — | Módulo único de rutas, validación de IDs, lectura de proyectos y tiempos para VIDEOCODE. |
| `scripts/panel_simple.mjs` | 661 | `--puerto` | — |
| `scripts/patch_estado_escena.js` | 8 | — | — |
| `scripts/plan_mejoras_estado.mjs` | 178 | `--estado`, `--nota`, `--proyecto`, `--siguiente`, `--tarea` | Actualiza automáticamente el plan de mejoras de un proyecto (PLAN_MEJORAS.md). |
| `scripts/pre_vuelo.mjs` | 928 | `--con-qa`, `--estricto`, `--json`, `--proyecto`, `--quiet`, `--silencioso`, `--sin-cache`, `--solo-sintaxis` | Pre-vuelo sin IA: valida sintaxis, imports, JSON y salud del repositorio |
| `scripts/probar_revisor.mjs` | 127 | — | — |
| `scripts/progreso.mjs` | 43 | — | Emisor estandarizado de eventos @@PROGRESO@@ para consumo por el backend web de VIDEOCODE. |
| `scripts/registrar_tokens.mjs` | 607 | `--fase`, `--importar-runs`, `--json`, `--modelo`, `--nota`, `--proyecto`, `--sincronizar`, `--tokens-in`, `--tokens-out` | Registro acumulativo de gasto de tokens de IA por proyecto (creación + modificaciones). |
| `scripts/render_preview.mjs` | 379 | `--beat`, `--json`, `--json-progreso`, `--proyecto` | Hoja de contactos determinista de un proyecto o de un beat. |
| `scripts/render_video.mjs` | 1121 | `--audio`, `--beat`, `--encoder`, `--exigir-qa`, `--forzar`, `--gpu`, `--incremental`, `--json`, `--json-progreso`, `--modo`, `--mudo`, `--proyecto`, `--workers` | Render de video con modo de máxima potencia (RTX 3050 + NVENC + todos los núcleos) y caché incremental por beat. |
| `scripts/reporte_proyecto.mjs` | 614 | `--ayuda`, `--help` | Reporte unificado de un proyecto renderizado. |
| `scripts/restaurar_musica_hifi.py` | 227 | — | Restauración espectral Hi-Fi con validación matemática estricta (>= 0.95). |
| `scripts/resumir_referencias.mjs` | 199 | `--json`, `--max`, `--salida`, `--sin-ffprobe` | Resume `referencias/` en un JSON compacto para que los agentes IA no lean |
| `scripts/revisar_beats.mjs` | 381 | — | — |
| `scripts/sincronizar_duraciones_beats.mjs` | 173 | `--ayuda`, `--dry-run`, `--help`, `--json`, `--proyecto`, `--simular` | — |
| `scripts/snapshots.mjs` | 357 | `--descripcion`, `--etiqueta`, `--json`, `--proyecto`, `--respaldo-previo`, `--snapshot` | Utilidad de snapshots seguros por proyecto (usable como módulo ES y CLI). |
| `scripts/telemetria.mjs` | 463 | — | Telemetría compartida por los scripts de render de VIDEOCODE. |
| `scripts/tts_qwen3.py` | 287 | — | Worker por lote de Qwen3-TTS para VIDEOCODE. |
| `scripts/util_python.mjs` | 31 | — | Resolución portable del intérprete Python para audio y faster_whisper. |
| `scripts/util_tiempos.mjs` | 191 | — | Lectura unificada de duraciones y tiempos por beat para los scripts CLI de VIDEOCODE. |
| `scripts/ver_beats.mjs` | 1359 | `--beats`, `--proyecto`, `--solo-analizar` | Captura 5 fotogramas clave (p = 0.08, 0.25, 0.50, 0.75, 0.92) de los beats solicitados, |
| `scripts/verificar_hecho.mjs` | 170 | `--con-render`, `--estricto`, `--json`, `--proyecto`, `--sin-pre-vuelo`, `--sin-qa` | "Definición de hecho" de un proyecto VIDEOCODE: una sola orden que revisa |

## 4. Proyectos y estado de sus salidas

| Proyecto | Beats | Duración (fuente) | Guion | MP4 | QA |
|---|---:|---|---|---|---|
| `alcaldes_surrealistas_2026` | 10 | 123.40 s (audio_tiempos.json) | Sí | No | qa(7/15) |
| `arbol_ingenieria` | 20 | 168.07 s (audio_tiempos.json) | Sí | Sí | qa(14/14) |
| `babilonia_hombre_rico` | 18 | 124.27 s (audio_tiempos.json) | Sí | Sí | qa(14/14) |
| `bancos_llaman_original` | 16 | 102.83 s (audio_tiempos.json) | Sí | Sí | qa(14/14) |
| `bancos_llaman_v2` | 15 | 132.00 s (audio_tiempos.json) | Sí | Sí | qa(14/14) |
| `bucle_montana_rusa` | 12 | — | Sí | Sí | qa(12/14) |
| `buffett_como_respirar_v2` | 8 | 155.17 s (audio_tiempos.json) | Sí | Sí | No |
| `buffett_rolls_royce` | 21 | 152.40 s (audio_tiempos.json) | Sí | Sí | qa(8/11) |
| `buffett_rose_blumkin` | 23 | 149.87 s (audio_tiempos.json) | Sí | No | No |
| `cajero_familiar_fallecido` | 21 | 160.63 s (audio_tiempos.json) | Sí | Sí | qa(15/15) |
| `celulas_ajenas` | 24 | 159.00 s (audio_tiempos.json) | Sí | Sí | qa(18/21) |
| `cinturon_inercia` | 24 | 166.70 s (audio_tiempos.json) | Sí | Sí | qa(11/12) |
| `construir_terreno_suegros` | 17 | 113.70 s (audio_tiempos.json) | Sí | Sí | qa(8/11) |
| `cosas_de_antes` | 20 | 161.83 s (audio_tiempos.json) | Sí | Sí | qa(15/15) |
| `cpccs_verdad_oculta_2026` | 24 | 165.00 s (audio_tiempos.json) | Sí | Sí | qa(15/15) |
| `cuenta_congelada` | 21 | 165.73 s (audio_tiempos.json) | Sí | Sí | qa(11/15) |
| `cuenta_congelada_v2` | 15 | 130.33 s (audio_tiempos.json) | Sí | Sí | qa(14/14) |
| `cuenta_embargada` | 16 | 108.30 s (audio_tiempos.json) | Sí | Sí | qa(14/14) |
| `cuenta_olvidada` | 21 | 173.23 s (audio_tiempos.json) | Sí | Sí | qa(14/14) |
| `cuenta_olvidada_v2` | 15 | 126.47 s (audio_tiempos.json) | Sí | Sí | qa(14/14) |
| `culpa_del_presidente_ec` | 20 | 177.07 s (audio_tiempos.json) | Sí | Sí | No |
| `democracia_parche_a_parche` | 20 | 169.13 s (audio_tiempos.json) | Sí | Sí | qa(9/12) |
| `deudas_fallecido` | 20 | 169.33 s (audio_tiempos.json) | Sí | Sí | qa(14/15) |
| `dinero_banco_fallecido` | 27 | 193.53 s (audio_tiempos.json) | Sí | Sí | qa(10/15) |
| `dinero_banco_quiebra` | 24 | 197.87 s (audio_tiempos.json) | Sí | Sí | qa(14/14) |
| `dinero_banco_quiebra_v2` | 18 | 164.53 s (audio_tiempos.json) | Sí | Sí | qa(14/14) |
| `elecciones_catamayo_2026` | 28 | 212.70 s (audio_tiempos.json) | Sí | Sí | No |
| `firma_de_aval` | 22 | 153.10 s (audio_tiempos.json) | Sí | Sí | qa(19/19) |
| `ford_modelo_t` | 20 | 95.77 s (audio_tiempos.json) | Sí | Sí | No |
| `jarro_de_aire_boiler` | 22 | 145.03 s (audio_tiempos.json) | Sí | Sí | qa(14/14) |
| `la_puerta_de_los_19m` | 20 | 164.90 s (audio_tiempos.json) | Sí | Sí | qa(9/12) |
| `minutos_regalados` | 17 | 126.43 s (audio_tiempos.json) | Sí | Sí | qa(14/14) |
| `olla_express_por_dentro` | 20 | 151.90 s (audio_tiempos.json) | Sí | Sí | qa(9/12) |
| `pago_minimo_tarjeta` | 22 | 160.40 s (audio_tiempos.json) | Sí | Sí | qa(16/19) |
| `papeleta_cpccs_2026` | 24 | 141.73 s (audio_tiempos.json) | Sí | Sí | qa(15/15) |
| `portero_penal_quieto` | 20 | 140.83 s (audio_tiempos.json) | Sí | Sí | qa(16/18) |
| `prestar_dinero_familia` | 20 | 156.00 s (audio_tiempos.json) | Sí | Sí | qa(15/15) |
| `refrigerador_por_detras` | 22 | 160.27 s (audio_tiempos.json) | Sí | Sí | qa(19/19) |
| `rentar_vs_comprar_casa` | 24 | 232.50 s (audio_tiempos.json) | Sí | Sí | qa(14/14) |
| `rentar_vs_comprar_casa_en` | 24 | 226.87 s (audio_tiempos.json) | Sí | Sí | qa(11/14) |
| `ruedas_tren_v2` | 24 | 138.13 s (audio_tiempos.json) | Sí | Sí | qa(15/15) |
| `ruedas_tren_v3` | 24 | 168.87 s (audio_tiempos.json) | Sí | Sí | qa(14/14) |
| `ryzen_3300x_error_ingenieria` | 24 | 146.27 s (audio_tiempos.json) | Sí | Sí | qa(15/15) |
| `seguro_casa_infonavit` | 25 | 157.53 s (audio_tiempos.json) | Sí | Sí | qa(15/15) |
| `sifon_lavabo` | 9 | 60.37 s (audio_tiempos.json) | Sí | Sí | qa(10/15) |
| `telefono_segunda_mano` | 20 | 149.63 s (audio_tiempos.json) | Sí | Sí | qa(16/19) |
| `test_ia_proyecto` | 1 | 150.00 s (proyecto.json) | Sí | No | No |
| `timbre_ciego_noche` | 27 | 177.90 s (audio_tiempos.json) | Sí | No | qa(10/15) |
| `titulo_de_adorno` | 21 | 154.33 s (audio_tiempos.json) | Sí | Sí | No |
| `trampa_tarjeta_debito` | 18 | 145.63 s (audio_tiempos.json) | Sí | Sí | No |
| `trampa_tarjeta_debito_v2` | 11 | 65.93 s (audio_tiempos.json) | Sí | Sí | qa(8/12) |
| `transferencia_equivocada` | 21 | 165.97 s (audio_tiempos.json) | Sí | Sí | qa(12/12) |
| `transferencia_equivocada_v2` | 21 | 163.77 s (audio_tiempos.json) | Sí | Sí | qa(14/14) |
| `tres_errores_construccion` | 14 | 103.47 s (audio_tiempos.json) | Sí | Sí | qa(13/18) |
| `valvula_check` | 6 | 39.63 s (audio_tiempos.json) | Sí | Sí | qa(8/15) |
| `vigilancia_infrarroja` | 20 | 166.97 s (audio_tiempos.json) | Sí | Sí | qa(15/15) |
| `zhou_qunfei_cristal` | 21 | 170.77 s (audio_tiempos.json) | Sí | Sí | No |

### 4.1 Pruebas y demos (`proyectos/_pruebas/`)

| Proyecto | Beats | Duración (fuente) | Guion | MP4 | QA |
|---|---:|---|---|---|---|
| `_pruebas/armado_mesa` | 4 | 12.40 s (proyecto.json) | Sí | No | No |
| `_pruebas/auditoria_estudio3d` | 3 | — | No | No | No |
| `_pruebas/demo_cartaron_3d_2d` | 3 | — | No | No | No |
| `_pruebas/demo_cartoon_3d_2d` | 3 | 12.00 s (proyecto.json) | No | No | No |
| `_pruebas/demo_editorial2d` | 3 | — | No | No | No |
| `_pruebas/demo_estudio3d` | 3 | — | No | No | No |
| `_pruebas/demo_flujo_10s` | 3 | — | Sí | No | No |
| `_pruebas/demo_graficos2d` | 1 | — | Sí | No | No |
| `_pruebas/escritorio_fiesta` | 6 | 24.00 s (proyecto.json) | No | No | No |
| `_pruebas/piloto_10s` | 3 | — | Sí | No | No |
| `_pruebas/prueba_01` | 0 | — | No | No | No |
| `_pruebas/prueba_02` | 3 | — | No | No | No |
| `_pruebas/test_audio` | 2 | 6.60 s (proyecto.json) | Sí | No | No |

## 5. Contratos que no se pueden romper

- **Render determinista:** `window.irAFrame(frame, fps)` y `window.__VIDEOCODE_LISTO__` / `window.__TIMELINE_INFO__`. Playwright depende de ellos.
- **CLI con `--json`:** un objeto JSON por línea en `stdout`; los logs humanos van a `stderr`.
- **Progreso parseable:** líneas `@@PROGRESO@@ {"fase":"...","actual":N,"total":M,"porcentaje":P}`.
- **Rutas de salida:** `salida/<id>/{audio_tiempos.json, qa_resultados.json, gasto_tokens.json, preview.png, <id>.mp4}`.
- **Manifiesto editable:** `proyectos/<id>/proyecto.json` nunca lo sobrescribe el audio; las duraciones reales viven en `salida/<id>/audio_tiempos.json`.
- **Idioma:** código, rutas, variables, eventos JSON y documentación en español.

## 6. Estado y deuda visible (calculado)

- **Sin `guion.json`:** ninguno.
- **Sin `audio_tiempos.json`:** `bucle_montana_rusa`, `test_ia_proyecto`.
- **Sin auditoría QA:** `buffett_como_respirar_v2`, `buffett_rose_blumkin`, `culpa_del_presidente_ec`, `elecciones_catamayo_2026`, `ford_modelo_t`, `test_ia_proyecto`, `titulo_de_adorno`, `trampa_tarjeta_debito`, `zhou_qunfei_cristal`.
- **Sin MP4 final:** `alcaldes_surrealistas_2026`, `buffett_rose_blumkin`, `test_ia_proyecto`, `timbre_ciego_noche`.
- **Duplicados:** los detecta `npm run pre:vuelo`; se archivan con `node scripts/consolidar_duplicados.mjs --aplicar`.
- **Pruebas y demos:** 13 proyecto(s) en `proyectos/_pruebas/` (listados en §4, fuera del cómputo de deuda).
- **Reglas de estilo:** `reglas/ESTILO.md`, `reglas/API_MOTOR.md`, `reglas/DIRECCION_2D_EDITORIAL.md`, `reglas/ESTUDIO_PAPEL2D.md`.

## 7. Cómo se mantiene actualizado

```bash
npm run mapa          # regenera MAPA_PROYECTO.md, mapa/INDICE.md y este documento
npm run mapa:vigilar  # modo continuo mientras trabaja el agente
npm run pre:vuelo     # verifica sintaxis, imports, JSON y salud del repo
```

_Generado: 2026-12-18T02:40:33.883Z_
