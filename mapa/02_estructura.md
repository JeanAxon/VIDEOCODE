## 2. Estructura del repositorio y comandos `npm`

| Carpeta | Responsabilidad |
|---|---|
| `motor/` | Núcleo determinista WebGL, materiales toon, HUD + zona segura y timeline con puente interactivo. |
| `libreria/` | Primitivas 3D reutilizables (`@libreria/*`) y biblioteca base de SFX (`libreria/audio/sfx/`). |
| `scripts/` | CLI y módulos Node/Python: audio incremental, preview, QA, render MP4, snapshots, contexto IA y mapa automático. |
| `proyectos/<id>/` | Escenas por proyecto (`index.html`, `proyecto.js`, `proyecto.json`, `guion.json`, `beats/`, `utileria/`, `.snapshots/`). |
| `salida/<id>/` | Artefactos generados: `cache_audio/`, `audio_tiempos.json`, `mezcla.wav`, `preview.png`, `qa_resultados.json`, `<id>.mp4`, métricas. |
| `interfaz/` | Espacio de la interfaz web local (24 archivo(s): `interfaz/administracion.mjs`, `interfaz/capturas.mjs`, `interfaz/datos.mjs`, `interfaz/miniaturas.mjs`, `interfaz/papelera.mjs`, `interfaz/publico/acciones.js`, `interfaz/publico/app.js`, `interfaz/publico/biblioteca.js`, `interfaz/publico/capturas.js`, `interfaz/publico/cola.js`, `interfaz/publico/estilos.css`, `interfaz/publico/index.html`, `interfaz/publico/mensajes.js`, `interfaz/publico/proyecto.js`, `interfaz/publico/rendimiento.js`, `interfaz/publico/secciones.js`, `interfaz/publico/util.js`, `interfaz/publico/verificar.js`, `interfaz/README.md`, `interfaz/rendimiento.mjs`, `interfaz/secciones.mjs`, `interfaz/servidor.mjs`, `interfaz/textos_publicacion.mjs`, `interfaz/trabajos.mjs`). |
| `reglas/` | Contratos y biblia visual (`reglas/API_LIBRERIA.md`, `reglas/API_MOTOR.md`, `reglas/aprendizajes_direccion.json`, `reglas/CATALOGO_ESTILOS.md`, `reglas/catalogo_video_skills.json`, `reglas/cola.json`, `reglas/COMPUERTAS.md`, `reglas/DIRECCION_CINEMATOGRAFICA.md`, `reglas/directo_dinamicas.md`, `reglas/ESTILO.md`, `reglas/estilos.json`, `reglas/ESTUDIO_3D.md`, `reglas/ESTUDIO_EDITORIAL2D.md`, `reglas/ESTUDIO_PAPEL2D.md`, `reglas/GUIA_BORRADOR_GUION.md`, `reglas/GUIA_MODO_FABRICA.md`, `reglas/lazo.json`, `reglas/lecciones_guion.md`, `reglas/limites_duros.json`, `reglas/marca/agua_cara.png`, `reglas/marca/agua_nombre.png`, `reglas/marca/cara_clara.png`, `reglas/marca/cara_oscura.png`, `reglas/marca/foto.png`, `reglas/marca/marca.json`, `reglas/marca/nombre.png`, `reglas/mezcla_anterior.json`, `reglas/modelo_estetico.json`, `reglas/musica_emociones.json`, `reglas/OPERACION_MODOS_COLAB.md`, `reglas/PLANTILLA_PLAN_MAESTRO.md`, `reglas/precios_modelos.json`, `reglas/publicaciones_proyecto.json`, `reglas/recetas_gancho.json`, `reglas/reglas_aprendidas.json`, `reglas/regresion_visual/_pruebas__demo_guion_2fases__beat_01_p50.png`, `reglas/regresion_visual/_pruebas__demo_guion_2fases__beat_04_p50.png`, `reglas/regresion_visual/_pruebas__fabrica_planos__beat_01_p25.png`, `reglas/regresion_visual/_pruebas__fabrica_planos__beat_01_p75.png`, `reglas/regresion_visual/_pruebas__fabrica_planos__beat_02_p25.png`, `reglas/regresion_visual/_pruebas__fabrica_planos__beat_02_p75.png`, `reglas/regresion_visual/_pruebas__fabrica_planos__beat_03_p25.png`, `reglas/regresion_visual/_pruebas__fabrica_planos__beat_03_p75.png`, `reglas/regresion_visual/_pruebas__fabrica_planos__beat_04_p25.png`, `reglas/regresion_visual/_pruebas__fabrica_planos__beat_04_p75.png`, `reglas/regresion_visual/_pruebas__fabrica_planos__beat_05_p25.png`, `reglas/regresion_visual/_pruebas__fabrica_planos__beat_05_p75.png`, `reglas/regresion_visual/_pruebas__fabrica_planos__beat_06_p25.png`, `reglas/regresion_visual/_pruebas__fabrica_planos__beat_06_p75.png`, `reglas/regresion_visual/_pruebas__piloto_cine_banco__beat_01_p30.png`, `reglas/regresion_visual/_pruebas__piloto_cine_banco__beat_01_p70.png`, `reglas/regresion_visual/_pruebas__planos_maestros__beat_02_p50.png`, `reglas/regresion_visual/_pruebas__planos_maestros__beat_06_p50.png`, `reglas/regresion_visual/_pruebas__planos_maestros__beat_07_p50.png`, `reglas/regresion_visual/_pruebas__planos_maestros__beat_08_p50.png`, `reglas/regresion_visual/manifiesto.json`, `reglas/regresion_visual/tiempos/_pruebas__demo_guion_2fases.json`, `reglas/regresion_visual/tiempos/_pruebas__fabrica_planos.json`, `reglas/regresion_visual/tiempos/_pruebas__piloto_cine_banco.json`, `reglas/regresion_visual/tiempos/_pruebas__planos_maestros.json`, `reglas/regresion_visual/tiempos/tres_comidas_al_dia.json`, `reglas/regresion_visual/tres_comidas_al_dia__beat_04_p50.png`, `reglas/regresion_visual/tres_comidas_al_dia__beat_12_p50.png`, `reglas/reparto.json`). |
| `mapa/` | Este mapa, dividido por área (`INDICE.md` + `01_reglas.md` … `07_contratos.md`) para lectura selectiva. |
| `archivo/` | Proyectos duplicados retirados con su código y salidas intactos (`archivo/CONSOLIDACION.md`). |

**Documentos raíz:** `AGENTS.md` (guía), `APRENDIZAJES.md` (memoria, autogenerada), `RENDIMIENTO.md` y `README.md`.

**Comandos `package.json`:**

| Comando | Ejecuta |
|---|---|
| `npm run test` | `node scripts/probar_todo.mjs` |
| `npm run preview` | `node scripts/render_preview.mjs` |
| `npm run render` | `node scripts/render_video.mjs` |
| `npm run estilo:preparar` | `node scripts/muestras_estilo.mjs preparar` |
| `npm run estilo:muestras` | `node scripts/muestras_estilo.mjs dibujar` |
| `npm run estilo:elegir` | `node scripts/muestras_estilo.mjs elegir` |
| `npm run reparto` | `node scripts/guardian_reparto.mjs` |
| `npm run guardian:claude` | `node scripts/guardian_claude.mjs` |
| `npm run auto` | `node scripts/modo_chat.mjs auto` |
| `npm run directo` | `node scripts/directo.mjs` |
| `npm run chat:preparar` | `node scripts/modo_chat.mjs preparar` |
| `npm run chat:recibir` | `node scripts/modo_chat.mjs recibir` |
| `npm run chat:producir` | `node scripts/modo_chat.mjs producir` |
| `npm run mcp:encender` | `node scripts/mcp_web.mjs encender` |
| `npm run mcp:apagar` | `node scripts/mcp_web.mjs apagar` |
| `npm run probar:mcp` | `node --test scripts/probar_mcp_web.mjs` |
| `npm run paso:elegir` | `node scripts/guardian_reparto.mjs paso` |
| `npm run manual` | `node scripts/hacer_manual.mjs` |
| `npm run revisar` | `node scripts/hacer_manual.mjs --revisar` |
| `npm run probar:manual` | `node --test scripts/probar_manual.mjs` |
| `npm run modo:elegir` | `node scripts/modo_rapido.mjs elegir` |
| `npm run piezas:inventario` | `node scripts/modo_rapido.mjs inventario` |
| `npm run piezas:reutilizar` | `node scripts/modo_rapido.mjs reutilizar` |
| `npm run actuacion:generar` | `node scripts/generar_actuacion3d.mjs` |
| `npm run reparto:permitir` | `node scripts/guardian_reparto.mjs permitir` |
| `npm run probar:reparto` | `node --test scripts/probar_reparto.mjs` |
| `npm run probar:estilo` | `node --test scripts/probar_estilo.mjs` |
| `npm run efectos:hay` | `node scripts/buscar_efectos.mjs hay` |
| `npm run efectos:fabricar` | `node scripts/buscar_efectos.mjs fabricar` |
| `npm run efectos:buscar` | `node scripts/buscar_efectos.mjs buscar` |
| `npm run efectos:traer` | `node scripts/buscar_efectos.mjs traer` |
| `npm run efectos:cubrir` | `node scripts/buscar_efectos.mjs cubrir` |
| `npm run efectos:escuchar` | `node scripts/buscar_efectos.mjs escuchar` |
| `npm run efectos:quitar` | `node scripts/buscar_efectos.mjs quitar` |
| `npm run probar:pausas` | `node --test scripts/probar_pausas.mjs` |
| `npm run probar:efectos` | `node --test scripts/probar_efectos.mjs` |
| `npm run probar:firma` | `node --test scripts/probar_firma.mjs` |
| `npm run probar:pizarron` | `node --test scripts/probar_pizarron.mjs` |
| `npm run probar:anclas` | `node --test scripts/probar_anclas_cache.mjs` |
| `npm run probar:cache-voz` | `node --test scripts/probar_cache_voz.mjs` |
| `npm run probar:optimizaciones` | `node --test scripts/probar_optimizaciones_render_colab.mjs` |
| `npm run probar:motor` | `node --test scripts/probar_motor_optimizaciones.mjs` |
| `npm run probar:inspector` | `node --test scripts/probar_inspector_y_mezcla.mjs` |
| `npm run probar:calentar` | `node --test scripts/probar_calentar_colab.mjs` |
| `npm run probar:cierre` | `node --test scripts/probar_cierre.mjs scripts/probar_piezas.mjs scripts/probar_reparto.mjs scripts/probar_modo.mjs scripts/probar_manual.mjs scripts/probar_chat.mjs scripts/probar_plan_flash.mjs scripts/probar_estilo.mjs scripts/probar_lecturas.mjs scripts/probar_acceso.mjs scripts/probar_subtitulos.mjs scripts/probar_efectos.mjs scripts/probar_firma.mjs scripts/probar_pizarron.mjs scripts/probar_anclas_cache.mjs scripts/probar_cache_voz.mjs scripts/probar_optimizaciones_render_colab.mjs scripts/probar_motor_optimizaciones.mjs scripts/probar_inspector_y_mezcla.mjs scripts/probar_calentar_colab.mjs` |
| `npm run pizarron` | `node scripts/pizarron.mjs` |
| `npm run inspector:previo` | `node scripts/inspector_previo.mjs` |
| `npm run cerrar` | `node scripts/cerrar_video.mjs` |
| `npm run render:rapido` | `node scripts/render_video.mjs --incremental` |
| `npm run render:colab` | `node scripts/render_colab.mjs` |
| `npm run colab:correr` | `node scripts/en_colab.mjs` |
| `npm run colab:calentar` | `node scripts/calentar_colab.mjs` |
| `npm run musica:ia` | `node scripts/musica_ia.mjs` |
| `npm run permiso:local` | `node scripts/permiso_dueno.mjs` |
| `npm run candado` | `node scripts/candado_navegador.mjs` |
| `npm run probar:acceso` | `node --test scripts/probar_acceso.mjs` |
| `npm run probar:equipo` | `node --test scripts/probar_equipo_local.mjs` |
| `npm run probar:gpu` | `node --test scripts/probar_gpu_dedicada.mjs` |
| `npm run probar:candado` | `node --test scripts/probar_candado.mjs` |
| `npm run probar:vigia` | `node --test scripts/probar_vigia.mjs` |
| `npm run probar:andar` | `node --test scripts/probar_andar.mjs` |
| `npm run probar:recorrido` | `node --test scripts/probar_recorrido.mjs` |
| `npm run probar:cuerpos` | `node --test scripts/probar_cuerpos.mjs` |
| `npm run probar:pelo` | `node --test scripts/probar_pelo.mjs` |
| `npm run probar:ejercicios` | `node scripts/probar_todo.mjs probar_ejercicios` |
| `npm run probar:deportes` | `node scripts/probar_todo.mjs probar_deportes` |
| `npm run probar:directo` | `node --test scripts/probar_directo.mjs scripts/probar_directo_escenas.mjs scripts/probar_directo_montar.mjs scripts/probar_directo_storyboard.mjs scripts/probar_directo_subtitulos.mjs scripts/probar_actuacion3d.mjs` |
| `npm run probar:fisica3d` | `node --test scripts/probar_fisica3d.mjs` |
| `npm run probar:fotos` | `node --test scripts/probar_fotos.mjs` |
| `npm run probar:rayos` | `node --test scripts/probar_rayos.mjs` |
| `npm run probar:objetos` | `node --test scripts/probar_objetos3d.mjs` |
| `npm run probar:casa` | `node --test scripts/probar_casa3d.mjs scripts/probar_casa3d_montaje.mjs` |
| `npm run colab:estado` | `colab status -s videocode \|\| colab sessions` |
| `npm run colab:cuota` | `colab usage` |
| `npm run colab:apagar` | `colab stop -s videocode` |
| `npm run reporte` | `node scripts/reporte_proyecto.mjs` |
| `npm run tokens` | `node scripts/registrar_tokens.mjs` |
| `npm run aprendizajes` | `node scripts/aprendizajes.mjs` |
| `npm run pre:vuelo` | `node scripts/pre_vuelo.mjs` |
| `npm run lint:beats` | `node scripts/lint_beats.mjs` |
| `npm run auditar:audio` | `node scripts/auditar_audio.mjs` |
| `npm run estado:plan` | `node scripts/estado_plan.mjs` |
| `npm run esqueleto:beat` | `node scripts/generar_esqueleto_beat.mjs` |
| `npm run ideas:generar` | `node scripts/generar_ideas.mjs` |
| `npm run compilar:guion` | `node scripts/compilar_guion.mjs` |
| `npm run gancho` | `node scripts/puntuar_gancho.mjs` |
| `npm run receta` | `node scripts/recetas_gancho.mjs` |
| `npm run probar:receta` | `node --test scripts/probar_receta.mjs` |
| `npm run probar:datos` | `node --test scripts/probar_datos_al_dia.mjs` |
| `npm run rendimiento` | `node scripts/rendimiento.mjs` |
| `npm run lazo` | `node scripts/lazo.mjs` |
| `npm run cola` | `node scripts/cola.mjs` |
| `npm run ideas` | `node scripts/ideas.mjs` |
| `npm run telegram` | `node scripts/telegram.mjs` |
| `npm run probar:telegram` | `node --test scripts/probar_telegram.mjs` |
| `npm run prueba` | `node scripts/pruebas.mjs` |
| `npm run version:nueva` | `node scripts/versiones.mjs` |
| `npm run probar:versiones` | `node --test scripts/probar_versiones.mjs` |
| `npm run probar:pruebas` | `node --test scripts/probar_pruebas.mjs` |
| `npm run probar:cola` | `node --test scripts/probar_cola.mjs` |
| `npm run probar:secciones` | `node --test scripts/probar_secciones.mjs` |
| `npm run probar:lazo` | `node --test scripts/probar_lazo.mjs` |
| `npm run metricas` | `node scripts/metricas_publicacion.mjs` |
| `npm run aprender:panel` | `node scripts/panel_aprendizaje.mjs` |
| `npm run congelar:rasgos` | `node scripts/congelar_rasgos.mjs` |
| `npm run arquetipo` | `node scripts/asignar_arquetipo.mjs` |
| `npm run verificar:sistema` | `node scripts/verificar_sistema.mjs` |
| `npm run probar:personajes` | `node scripts/probar_elenco2d.mjs` |
| `npm run probar:escenarios` | `node scripts/probar_escenarios2d.mjs` |
| `npm run render:pixel3d` | `node scripts/render_pixel3d.mjs` |
| `npm run auditar:pixel3d` | `node scripts/auditar_fisica_pixel3d.mjs` |
| `npm run probar:revisor` | `node scripts/probar_revisor.mjs` |
| `npm run consolidar` | `node scripts/consolidar_duplicados.mjs` |
| `npm run sfx:base` | `node scripts/generar_sfx_base.mjs` |
| `npm run sincronizar:sfx` | `node scripts/sincronizar_sfx_escenas.mjs` |
| `npm run audio` | `node scripts/generar_audio.mjs` |
| `npm run anclas:palabras` | `node scripts/generar_anclas_palabras.mjs` |
| `npm run mezcla:pro` | `node scripts/mezcla_pro.mjs` |
| `npm run fotos` | `node scripts/fotos.mjs` |
| `npm run ver:beats` | `node scripts/ver_beats.mjs` |
| `npm run qa` | `node scripts/auditoria_qa.mjs` |
| `npm run ritmo` | `node scripts/auditoria_ritmo.mjs` |
| `npm run piezas` | `node scripts/piezas.mjs` |
| `npm run escuela` | `node scripts/escuela.mjs` |
| `npm run probar:escuela` | `node --test scripts/probar_escuela.mjs` |
| `npm run marca` | `node scripts/marca.mjs` |
| `npm run probar:marca` | `node --test scripts/probar_marca.mjs` |
| `npm run probar:piezas` | `node --test scripts/probar_piezas.mjs` |
| `npm run probar:fotografias` | `node --test scripts/probar_fotografias.mjs` |
| `npm run auditar:visual` | `node scripts/auditoria_visual.mjs` |
| `npm run auditar:estetica` | `node scripts/medidor_estetico.mjs` |
| `npm run calibrar:estetica` | `node scripts/medidor_estetico.mjs --calibrar` |
| `npm run snapshots` | `node scripts/snapshots.mjs` |
| `npm run contexto` | `node scripts/contexto_beat.mjs` |
| `npm run mapa` | `node scripts/actualizar_mapa.mjs` |
| `npm run mapa:vigilar` | `node scripts/actualizar_mapa.mjs --vigilar` |
| `npm run catalogo:estilos` | `node scripts/generar_catalogo_estilos.mjs` |
| `npm run limpiar` | `node scripts/limpiar_proyecto.mjs` |
| `npm run limpiar:completo` | `node scripts/limpiar_proyecto.mjs --completo` |
| `npm run limpiar:publicados` | `node scripts/limpiar_proyecto.mjs --publicados` |
| `npm run limpiar:terminados` | `node scripts/limpiar_proyecto.mjs --terminados` |
| `npm run limpiar:simular` | `node scripts/limpiar_proyecto.mjs --publicados --terminados --huerfanos --simular` |
| `npm run interfaz` | `node interfaz/servidor.mjs` |
| `npm run referencias:indice` | `node scripts/resumir_referencias.mjs` |
| `npm run descargar:referencia` | `node scripts/descargar_referencia.mjs` |
| `npm run skills:buscar` | `node scripts/buscar_video_skills.mjs` |
| `npm run diagnostico:utileria` | `node scripts/diagnostico_utileria.mjs` |
| `npm run hecho` | `node scripts/verificar_hecho.mjs` |
| `npm run stupy:actualizar` | `node scripts/actualizar_stupy_doo.mjs` |
| `npm run stupy:video` | `node scripts/actualizar_stupy_doo.mjs --video` |
| `npm run auditar:video` | `node scripts/auditoria_video.mjs` |
| `npm run auditar:flashes` | `node scripts/auditoria_flashes.mjs` |
| `npm run auditar:similitud` | `node scripts/auditoria_similitud_visual.mjs` |
| `npm run auditar:contraste` | `node scripts/auditoria_contraste.mjs` |
| `npm run hoja:contacto` | `node scripts/hoja_contacto.mjs` |
| `npm run calendario` | `node scripts/calendario_publicacion.mjs` |
| `npm run paquete:publicacion` | `node scripts/paquete_publicacion.mjs` |
| `npm run exportar:redes` | `node scripts/exportar_redes.mjs` |
| `npm run aprobar:custom` | `node scripts/aprobar_custom.mjs` |
| `npm run regresion:visual` | `node scripts/regresion_visual.mjs` |
| `npm run regresion:aprobar` | `node scripts/regresion_visual.mjs --aprobar` |
| `npm run voces:cifrar` | `node scripts/voces_cifradas.mjs --cifrar` |
| `npm run voces:recuperar` | `node scripts/voces_cifradas.mjs --recuperar` |
| `npm run voces:contrasena` | `node scripts/voces_cifradas.mjs --contrasena` |
| `npm run voces:estado` | `node scripts/voces_cifradas.mjs --estado` |
| `npm run probar:voces` | `node --test scripts/probar_voces_cifradas.mjs` |
| `npm run hooks:instalar` | `git config core.hooksPath .githooks` |
| `npm run laboratorio:preparar` | `node scripts/preparar_laboratorio.mjs` |
| `npm run partitura` | `node scripts/partitura.mjs` |
| `npm run juez:direccion` | `node scripts/juez_direccion.mjs` |
| `npm run juez:sin-audio` | `node scripts/juez_sin_audio.mjs` |
| `npm run aprender:direccion` | `node scripts/aprender_direccion.mjs` |
| `npm run gasto` | `node scripts/informe_gasto.mjs` |

**Dependencias:** `@dimforge/rapier3d-compat@^0.21.0`, `three@^0.187.0`, `three-bvh-csg@^0.0.19` · **Dev:** `playwright-core@^1.65.1`, `vite@^8.4.0`
