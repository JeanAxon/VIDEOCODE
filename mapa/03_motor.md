## 3. Núcleo `@motor/*` (`motor/`)

| Archivo | Líneas | Exportaciones públicas | Rol |
|---|---:|---|---|
| `motor/camaraPlanos.js` | 265 | `camaraPorPlanos(planos, t, sujetos)`, `aplicarMovimientoCamara(estado, mov, progreso, intensidad = 1)`, `sujetoDesdeObjeto(objeto3D, opts = {})` | — |
| `motor/escenaBase.js` | 706 | `crearPlanoCorte(normalVec3, constante = 0)`, `aplicarMicroMovimientoCamara(rigCamara, progreso, opciones = {})`, `progresoTramo(t, inicio, fin, curva = easing.lineal)`, `mezclar(a, b, f)`, `crearEscenaBase(opciones = {})`, `ANCHO_BASE`, `ALTO_BASE`, `PRESETS_ENTORNO`, `easing` | — |
| `motor/hud.js` | 316 | `crearHUD(opciones = {})` | — |
| `motor/materiales.js` | 140 | `crearAleatorio(semilla = 1337)`, `obtenerMapaGradienteToon()`, `crearMaterialToon(colorHex, texturaOpcional = null, opcionesExtra = {})`, `crearMaterialFantasma(colorHex, opacidad = 0.28, opcionesExtra = {})`, `agregarAristasNegras(malla, opciones = {})`, `PALETA` | — |
| `motor/revisor.js` | 424 | `etiquetar(objeto, opts = {})`, `crearRevisor(escena, camara, renderizador, opciones = {})` | — |
| `motor/timeline.js` | 1089 | `sincronizarBeatsConTiempos(beats, tiemposAudio, manifiestoRespaldo = null)`, `sincronizarBeatsConProyecto(beats, manifiesto, tiemposAudio = null)`, `cargarTiemposAudio(idProyecto)`, `crearTimeline(base, hud, beats, opciones = {})` | Orquestador determinista por Beats + puente interactivo para VIDEOCODE. |
