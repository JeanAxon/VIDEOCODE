## 2. Estructura del repositorio y comandos `npm`

| Carpeta | Responsabilidad |
|---|---|
| `motor/` | Núcleo determinista WebGL, materiales toon, HUD + zona segura y timeline con puente interactivo. |
| `libreria/` | Primitivas 3D reutilizables (`@libreria/*`) y biblioteca base de SFX (`libreria/audio/sfx/`). |
| `scripts/` | CLI y módulos Node/Python: audio incremental, preview, QA, render MP4, snapshots, contexto IA y mapa automático. |
| `proyectos/<id>/` | Escenas por proyecto (`index.html`, `proyecto.js`, `proyecto.json`, `guion.json`, `beats/`, `utileria/`, `.snapshots/`). |
| `salida/<id>/` | Artefactos generados: `cache_audio/`, `audio_tiempos.json`, `mezcla.wav`, `preview.png`, `qa_resultados.json`, `<id>.mp4`, métricas. |
| `interfaz/` | Espacio de la interfaz web local (20 archivo(s): `interfaz/agentes.json`, `interfaz/ejecutor_agentes.mjs`, `interfaz/ejecutor_tareas.mjs`, `interfaz/gestor_proyectos.mjs`, `interfaz/panel.html`, `interfaz/publico/app.js`, `interfaz/publico/estilos.css`, `interfaz/publico/index.html`, `interfaz/publico/modulos/consola_tareas.js`, `interfaz/publico/modulos/director_guion.js`, `interfaz/publico/modulos/editor_beat.js`, `interfaz/publico/modulos/inspector_vivo.js`, `interfaz/publico/modulos/linea_tiempo.js`, `interfaz/publico/modulos/modal_nuevo_proyecto.js`, `interfaz/publico/modulos/panel_ia.js`, `interfaz/publico/modulos/panel_qa.js`, `interfaz/publico/modulos/puente_iframe.js`, `interfaz/publico/modulos/visor_entregables.js`, `interfaz/README.md`, `interfaz/servidor.mjs`). |
| `reglas/` | Contratos y biblia visual (`reglas/API_LIBRERIA.md`, `reglas/API_MOTOR.md`, `reglas/aprendizajes_direccion.json`, `reglas/CATALOGO_ESTILOS.md`, `reglas/catalogo_video_skills.json`, `reglas/DIRECCION_2D_EDITORIAL.md`, `reglas/DIRECCION_CINEMATOGRAFICA.md`, `reglas/ESTILO_CARTOON_3D_2D.md`, `reglas/ESTILO_COLCHA_DE_PARCHES.md`, `reglas/ESTILO.md`, `reglas/ESTUDIO_3D.md`, `reglas/ESTUDIO_EDITORIAL2D.md`, `reglas/ESTUDIO_PAPEL2D.md`, `reglas/GUIA_BORRADOR_GUION.md`, `reglas/GUIA_MODO_FABRICA.md`, `reglas/limites_duros.json`, `reglas/modelo_estetico.json`, `reglas/PLANTILLA_PLAN_MAESTRO.md`, `reglas/reglas_aprendidas.json`, `reglas/T10_PERSONAJES_STICKMAN.md`). |
| `mapa/` | Vista dividida de este mapa por área (`INDICE.md` + `01_reglas.md` … `07_contratos.md`) para lectura selectiva. |
| `archivo/` | Proyectos duplicados retirados con su código y salidas intactos (`archivo/CONSOLIDACION.md`). |

**Documentos raíz:** `AGENTS.md` (guía), `APRENDIZAJES.md` (memoria), `MAPA_PROYECTO.md` y `ARQUITECTURA_ACTUAL.md` (autogenerados).

**Comandos `package.json`:**

| Comando | Ejecuta |
|---|---|
| `npm run preview` | `node scripts/render_preview.mjs` |
| `npm run render` | `node scripts/render_video.mjs` |
| `npm run render:rapido` | `node scripts/render_video.mjs --incremental` |
| `npm run render:colab` | `node scripts/render_colab.mjs` |
| `npm run colab:estado` | `colab status -s videocode \|\| colab sessions` |
| `npm run colab:cuota` | `colab usage` |
| `npm run colab:apagar` | `colab stop -s videocode` |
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
| `npm run compilar:guion` | `node scripts/compilar_guion.mjs` |
| `npm run gancho` | `node scripts/puntuar_gancho.mjs` |
| `npm run metricas` | `node scripts/metricas_publicacion.mjs` |
| `npm run aprender:panel` | `node scripts/panel_aprendizaje.mjs` |
| `npm run congelar:rasgos` | `node scripts/congelar_rasgos.mjs` |
| `npm run arquetipo` | `node scripts/asignar_arquetipo.mjs` |
| `npm run verificar:sistema` | `node scripts/verificar_sistema.mjs` |
| `npm run auditar:diseno2d` | `node scripts/auditoria_diseno_2d.mjs` |
| `npm run plan:mejoras` | `node scripts/plan_mejoras_estado.mjs` |
| `npm run render:pixel3d` | `node scripts/render_pixel3d.mjs` |
| `npm run auditar:pixel3d` | `node scripts/auditar_fisica_pixel3d.mjs` |
| `npm run probar:revisor` | `node scripts/probar_revisor.mjs` |
| `npm run consolidar` | `node scripts/consolidar_duplicados.mjs` |
| `npm run sfx:base` | `node scripts/generar_sfx_base.mjs` |
| `npm run sincronizar:sfx` | `node scripts/sincronizar_sfx_escenas.mjs` |
| `npm run audio` | `node scripts/generar_audio.mjs` |
| `npm run anclas:palabras` | `node scripts/generar_anclas_palabras.mjs` |
| `npm run mezcla:pro` | `node scripts/mezcla_pro.mjs` |
| `npm run ver:beats` | `node scripts/ver_beats.mjs` |
| `npm run qa` | `node scripts/auditoria_qa.mjs` |
| `npm run ritmo` | `node scripts/auditoria_ritmo.mjs` |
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
| `npm run interfaz` | `node interfaz/servidor.mjs` |
| `npm run panel` | `node scripts/panel_simple.mjs` |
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
| `npm run hooks:instalar` | `git config core.hooksPath .githooks` |
| `npm run laboratorio:preparar` | `node scripts/preparar_laboratorio.mjs` |
| `npm run partitura` | `node scripts/partitura.mjs` |
| `npm run juez:direccion` | `node scripts/juez_direccion.mjs` |
| `npm run juez:sin-audio` | `node scripts/juez_sin_audio.mjs` |
| `npm run aprender:direccion` | `node scripts/aprender_direccion.mjs` |

**Dependencias:** `three@^0.187.0`, `three-bvh-csg@^0.0.19` · **Dev:** `playwright-core@^1.65.1`, `vite@^8.4.0`
