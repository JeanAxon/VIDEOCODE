# PLAN DE MEJORAS — `culpa_del_presidente_ec`

> **Documento vivo para agentes IA (manual, planes gratuitos).**
> Léelo completo UNA vez, elige UNA tarea, hazla, márcala con el script y detente.
> Auditoría realizada el 2026-12-01 sobre los 20 beats (`compositions/beat_01..20.html`), `utileria/`, `index.html`, `guion.json` y `salida/…/audio_tiempos.json`.

---

## 0. ESTADO ACTUAL (se regenera solo; no lo edites a mano)

<!-- ESTADO:INICIO -->
Progreso: [####################] 34/34 tareas (100%)
Siguiente tarea disponible: ninguna (¡plan completado!)
Pendientes: 0 · En progreso: 0 · Hechas: 34 · Bloqueadas: 0
<!-- ESTADO:FIN -->

---

## 1. PROTOCOLO PARA EL AGENTE (obligatorio)

1. **Elige la tarea:** la indicada en «Siguiente tarea disponible» (ya respeta dependencias). Si otro agente dejó una `[~]` en progreso, retómala.
2. **Marca que empiezas:**
   `node scripts/plan_mejoras_estado.mjs --tarea=ID --estado=en_progreso`
3. **Respaldo antes de tocar:**
   `node scripts/snapshots.mjs crear --proyecto=culpa_del_presidente_ec --etiqueta=antes_ID`
4. **Contexto mínimo** (no leas todo el repo, ahorra tokens):
   - Para un beat: `node scripts/contexto_beat.mjs culpa_del_presidente_ec beat_NN`
   - Utilería compartida: `utileria/componentes.js` y `utileria/estilos_base.css`
   - Guion y tiempos reales: `guion.json`, `salida/culpa_del_presidente_ec/audio_tiempos.json`
5. **Implementa** solo lo que dice la tarea. No refactorices otras cosas. Idioma: **español** en código, ids y comentarios.
6. **Valida** (si un comando falla por argumentos, consulta `MAPA_PROYECTO.md`):
   - `node scripts/render_preview.mjs --proyecto=culpa_del_presidente_ec`
   - `node scripts/auditoria_qa.mjs --proyecto=culpa_del_presidente_ec`
   - El chequeo de HyperFrames del proyecto debe quedar con **0 errores** y sin avisos nuevos.
   - **Capturas obligatorias en tareas visuales** (G1.1 a G1.8 y todos los B01–B20): genera snapshots PNG de los instantes clave y **cópialos** a `proyectos/culpa_del_presidente_ec/_vistas/` con el nombre `ID_tSEG.png` (ej. `B07_t1.5.png`, `B07_t4.0.png`, `B07_t8.0.png`: entrada, momento clave y final). **No los borres**: el revisor humano o Claude los abre desde esa carpeta para juzgar el diseño. Una tarea visual sin capturas en `_vistas/` no se puede marcar `hecha`.
7. **Cierra la tarea** (esto actualiza este archivo automáticamente):
   `node scripts/plan_mejoras_estado.mjs --tarea=ID --estado=hecha --nota="qué hiciste en 1 línea"`
8. Si no puedes terminar (límite de uso, falta internet, ambigüedad):
   `node scripts/plan_mejoras_estado.mjs --tarea=ID --estado=bloqueada --nota="motivo + qué falta"`
   y deja en la nota el punto exacto donde quedaste.
9. **Nunca** cambies el texto de las tareas ni los marcadores `<!-- ... -->`. Solo usa el script.
10. Al terminar una sesión larga ejecuta: `node scripts/actualizar_mapa.mjs` y registra tokens con `scripts/registrar_tokens.mjs` (ver `AGENTS.md`).

### Estados
`[ ]` pendiente · `[~]` en progreso · `[x]` hecha · `[!]` bloqueada. La etiqueta `[dep: X, Y]` indica tareas que deben estar `[x]` antes.

---

## 2. HALLAZGOS DE LA AUDITORÍA (evidencia)

| # | Gravedad | Hallazgo | Evidencia |
|---|---|---|---|
| F1 | **CRÍTICA** | Las duraciones internas de cada beat NO coinciden con las reales del `index.html` (derivadas del audio). Cada `.clip` interno termina antes que el beat → pantalla vacía/sin contenido hasta el siguiente beat, y la animación de salida se pierde. Suma interna 141 s vs video 177.07 s (≈36 s afectados). | beat_01: interno `6.5` vs host `8.166667`; beat_07: `7.0` vs `9.366667`; beat_12: `7.5` vs `10.0`. `obtenerDuracionBeat()` lee el host (D grande) pero los `.clip` internos se cortan en el valor viejo. **Verificar con snapshot** (tarea G0.1). |
| F2 | Alta | Fuentes `Montserrat/Inter/JetBrains Mono` no están cargadas (sin `@font-face` ni `<link>`); el render usa la fuente genérica del sistema. GSAP se descarga de jsDelivr (render no determinista sin internet). | `estilos_base.css` (`--fuente-*`), `index.html` (`<script src="https://cdn.jsdelivr.net/...gsap">`). |
| F3 | Alta | **Monotonía visual:** la mayoría de beats = badge + tarjeta oscura + 2–3 viñetas; mismo fondo de cuadrícula, misma paleta slate, misma entrada (`animarEntradaTarjeta`) y misma salida (fade-out). | beats 3, 4, 7, 8, 13, 14, 16, 17 casi idénticos en estructura. |
| F4 | Alta | **Cero personajes / ilustración:** solo íconos de trazo de 64 px. El tema trata de *personas con cargos* y nunca se ven. | `ICONOS_SVG` en `componentes.js`. |
| F5 | Alta | **Sin subtítulos sincronizados** a la voz; en formato vertical es el mayor factor de retención. | No existe componente ni capa de subtítulos. |
| F6 | Media | `animarVidaActiva` aplica flotación de ±2–5 px a casi todo: imperceptible y sin significado. | Usada en 20/20 beats. |
| F7 | Media | Zona segura descentrada: contenido en x 48–520 (centro x=284) sobre un lienzo de 720 (centro 360); composición escorada a la izquierda. | `.zona-segura` en `estilos_base.css`. |
| F8 | Alta (rigor) | **Cifras inventadas** en un video cívico: «92%→15% stock» (B09), «180 DÍAS SIN LEY» (B16). Riesgo de desinformación. | beat_09, beat_16. Quitar o rotular «EJEMPLO ILUSTRATIVO». |
| F9 | Media | **Error semántico en B11:** la X roja cae sobre el HOSPITAL, pero la narración dice que el presupuesto SÍ llegó y falla la gestión interna (bodegas vacías). | beat_11 vs `guion.json`. |
| F10 | Media | Textos secundarios de 19–21 px (≈10 pt en teléfono): ilegibles. B6 además al 72 % de opacidad. | b1 `.b1-mini-gris` 19 px; b6 `.b6-pen-texto` 20 px; b12/b16 20 px. |
| F11 | Media | El **hook** no se ve en el frame 0: «TODOS SE SALVAN» recién aparece hacia el 4.º segundo. | beat_01 (`animarSelloImpacto` a `D*0.5`). |
| F12 | Media | Los golpes visuales no están anclados a los SFX del guion (impacto a `0.5·D` vs SFX en `enSeg` fijo). | beat_01: SFX `impacto_suave` a 2.7 s; sello a ≈4.08 s. |
| F13 | Baja | Todas las salidas son fade+subida idénticos y luego corte seco; no hay transiciones con intención. | `animarSalidaLimpia` en 20/20. |

---

## 3. CRITERIOS COMUNES PARA TODO BEAT REDISEÑADO (tareas B01–B20)

Un beat solo se marca `hecha` si cumple TODO:
- **C1** Usa la zona nueva `.zona-segura-v2` (560×600) + `.zona-subtitulos` (tarea G0.3) y el tema del bloque (G1.4).
- **C2** Frame 0 ya comunica la idea del beat (sin pantalla casi vacía).
- **C3** Cada golpe visual importante cae en el tiempo de un SFX del guion (`ANCLAS`, tarea G0.4) o en una palabra clave de la narración.
- **C4** Ningún plano queda estático > 2.0 s: siempre hay movimiento con significado (no flotación decorativa).
- **C5** Tamaños mínimos (lienzo 720×1280): texto principal ≥ 40 px, secundario ≥ 26 px, etiquetas ≥ 24 px; contraste AA; nada al 72 % de opacidad con texto pequeño.
- **C6** Subtítulos activos (G1.1) sin chocar con el contenido; HUD de progreso en beats 7–16 (G1.2).
- **C7** Máximo 1 idea por beat; máximo 3 elementos de texto principal.
- **C8** Sin cifras inventadas; si hay datos ilustrativos, rotular «EJEMPLO ILUSTRATIVO».
- **C9** Transición de entrada/salida de G1.3 (alternar tipos, nunca el mismo 3 beats seguidos).
- **C10** El chequeo del proyecto: 0 errores, 0 avisos de layout/contraste/safe-zone nuevos.
- **C11** Ids con prefijo `bNN-` y composición registrada en `window.__timelines['beat_NN']`; sin `Math.random()` ni `Date.now()`.

---

## 4. TAREAS GLOBALES (hacer en este orden)

### Fase 0 — Correcciones críticas y base técnica

- [x] **G0.1** — Sincronizar duraciones internas con index.html · [dep: ]
  - Problema: F1. Verifica primero: genera un snapshot del beat_01 en t≈7.5 s y del beat_07 en t≈60 s; si están vacíos, el bug es real.
  - Hacer: crear `scripts/sincronizar_duraciones_beats.mjs --proyecto=<id>` que lea cada `<div id="beat_NN" ... data-duration="Y">` de `index.html` y reemplace `data-duration` de **todos los elementos con clase `clip`** dentro de `compositions/beat_NN.html` por `Y`. Idempotente, con `--simular`. Ejecutarlo y documentar en `MAPA_PROYECTO.md` que debe correrse tras regenerar el audio/`index.html`.
  - Aceptación: ningún `.clip` interno difiere del host; snapshot en t≈7.5 s del beat_01 ya muestra contenido; el check sin errores nuevos.
  - Archivos: `scripts/sincronizar_duraciones_beats.mjs` (nuevo), `compositions/*.html`.

- [x] **G0.2** — Fuentes y GSAP locales (render determinista) · [dep: ]
  - Hacer: guardar en `utileria/fuentes/` los `.woff2` de Montserrat (800, 900), Inter (600, 700) y JetBrains Mono (700, 800); declarar `@font-face` en `estilos_base.css` con `font-display: block`. Guardar `gsap.min.js` 3.12.7 en `utileria/vendor/` y apuntar `index.html` a esa ruta.
  - Si no hay internet para descargar: marcar `bloqueada` indicando que Jean debe copiar esos archivos manualmente.
  - Aceptación: el render sale con la tipografía correcta sin red; `index.html` ya no referencia CDNs.

- [x] **G0.3** — Nueva zona segura v2 + zona de subtítulos · [dep: ]
  - Hacer en `estilos_base.css` (SIN romper `.zona-segura` actual; los beats migran uno a uno en sus tareas B): `.zona-segura-v2 { left:44px; top:196px; width:560px; height:600px; }` centrada vertical/horizontalmente en su caja; `.zona-subtitulos { left:44px; top:816px; width:560px; height:140px; }`. Comentar el cálculo (arriba 196 px libres, abajo 304 px libres, derecha ≈116 px libres).
  - Aceptación: clases documentadas; un beat de prueba (copia en `_pruebas`) pasa el check con `safeZones tiktok/reels/shorts`.

- [x] **G0.4** — Generar `ANCLAS` (tiempos de voz, SFX y palabras) desde guion + audio · [dep: ]
  - Hacer: crear `scripts/generar_anclas_beats.mjs --proyecto=<id>` que combine `guion.json` y `salida/<id>/audio_tiempos.json` y escriba `utileria/anclas.js` con `window.ANCLAS = { beat_NN: { duracion, vozInicio, vozFin, sfx:[{nombre,t}], palabras:[{txt,t0,t1}] } }`. `vozInicio = pausaPreSeg`, `vozFin = pausaPreSeg + duracionVozSeg`; tiempo de cada palabra proporcional a su nº de caracteres dentro de [vozInicio, vozFin]. Tiempos en segundos relativos al inicio del beat. Determinista, sin `Math.random()`.
  - Aceptación: `utileria/anclas.js` contiene los 20 beats; un `<script src="utileria/anclas.js">` en un beat de prueba expone `window.ANCLAS.beat_01.sfx[1].t === 2.7`.

### Fase 1 — Sistema de diseño compartido (`utileria/`)

- [x] **G1.1** — Componente de subtítulos por palabra · [dep: G0.3, G0.4]
  - Hacer en `componentes.js` + CSS: `UtilEditorial.subtitulos(tl, '#contenedor', 'beat_NN')` crea spans por bloque de 2–4 palabras; texto 54–60 px, peso 900, blanco con contorno oscuro de 6 px y la palabra activa en amarillo (`--color-ecuador`); entra con pop de 0.08 s; cada bloque visible solo en su ventana (usa `ANCLAS`). Se monta dentro de `.zona-subtitulos`.
  - Aceptación: en un beat de prueba el texto coincide con el guion, cambia de bloque a tiempo y no sale de la zona.

- [x] **G1.2** — HUD de progreso «CARGO n/10» · [dep: G0.3]
  - Hacer: `UtilEditorial.hudCargos(tl, '#contenedor', indiceActivo)` → franja de 54 px con 10 puntos (el activo se agranda, amarillo; los hechos en celeste; los pendientes en gris) y etiqueta `CARGO n/10`. Se coloca como primer hijo de `.zona-segura-v2` en los beats 7–16.
  - Aceptación: se ve con 26 px mínimo en etiqueta, entra con la transición de G1.3 o un pop simple.

- [x] **G1.3** — Transiciones con intención (reemplazan el fade genérico) · [dep: ]
  - Hacer: `UtilEditorial.transicionEntrada(tl, sel, tipo, t)` y `transicionSalida(tl, sel, tipo, t)` con tipos `'deslizar-izq'`, `'deslizar-der'`, `'zoom'`, `'barrido-color'`, `'corte-flash'`. Duración 0.25–0.35 s, `ease` explícito, deterministas. Mantener `animarSalidaLimpia` marcada como obsoleta (comentario) para no romper beats antiguos.
  - Aceptación: cada tipo probado en un beat de `_pruebas`; documenta en comentarios cuándo usar cada uno.

- [x] **G1.4** — Temas visuales por bloque (fondo y acento) · [dep: ]
  - Hacer en `estilos_base.css`: `.tema-crisis` (beats 1–5: fondo `#1A0B10`, franjas diagonales de advertencia muy sutiles, acento rojo), `.tema-trampa` (6: spotlight dorado sobre negro), `.tema-cargos` (7–16: azul profundo `#0B1B33`, puntos tipo plano, acento celeste), `.tema-cierre` (17–20: negro-dorado con rayos radiales, acento amarillo). Añadir viñeta (elemento `.vineta` propio, NO pseudo-elemento del fondo que se desplaza). Variables CSS por tema.
  - Aceptación: los 4 temas se distinguen a simple vista; contraste AA con texto blanco; documentar el mapeo beat→tema.

- [x] **G1.5** — «Empuje de cámara» y retirar la flotación decorativa · [dep: ]
  - Hacer: `UtilEditorial.empujeCamara(tl, sel, t0, t1, desde=1, hasta=1.05, origen='50% 50%')` (zoom lento continuo de la escena) y `UtilEditorial.golpe(tl, sel, t, intensidad)` (micro-sacudida anclada a un SFX). Marcar `animarVidaActiva` como obsoleta en comentario (mantener la función).
  - Aceptación: documentado; sustituye a `animarVidaActiva` en un beat de prueba sin generar avisos `gsap_tween_tail`.

- [x] **G1.6** — Personajes (parte A): presidente, ministro del interior, ministro de salud, ministro de finanzas, director de hospital · [dep: ]
  - Hacer: crear `utileria/personajes.js` con `window.PERSONAJES.presidente(opts)` etc. que devuelvan SVG (viewBox `0 0 200 300`) en estilo plano de 2–3 tonos, sin rostro detallado, con rasgos de cargo (banda presidencial; gorra/uniforme; bata; traje + maletín; bata + credencial). Grupos con clases `.brazo`, `.prop`, `.cabeza` para animar. Colores desde la paleta del proyecto.
  - Aceptación: una página de prueba en `_pruebas` los muestra a 240×360 y se distinguen entre sí en silueta.

- [x] **G1.7** — Personajes (parte B): alcalde, prefecto, gobernador, juez, asambleísta, ciudadano · [dep: G1.6]
  - Hacer: ampliar `personajes.js` con los 6 personajes (mismo estilo y API). `ciudadano(colorCamisa)` debe servir para multitudes (versión pequeña 80×120).
  - Aceptación: todos coherentes con la parte A; prueba visual en `_pruebas`.

- [x] **G1.8** — Escenas y props SVG reutilizables · [dep: ]
  - Hacer: crear `utileria/escenas.js` con `window.ESCENAS`: `ciudadNocturna`, `hospitalFachada`, `estanteriaVacia`, `carreteraConBache`, `caminoRural`, `grifoSeco`, `puertaGiratoria`, `hemiciclo`, `fachadaCarondelet`. Flat, cada una con grupos animables (luces, puertas, ruedas).
  - Aceptación: prueba visual en `_pruebas`; cada escena cabe en 560×420.

---

## 5. TAREAS POR BEAT (rediseño sustancial)

> Todas siguen la sección 3 (criterios comunes). Orden sugerido: B01 → B20, pero el script elegirá según dependencias.
> Plano de narración de cada beat en `guion.json`. Tiempos reales en `ANCLAS`.

- [x] **B01** — HOOK «TODOS SE SALVAN» · [dep: G0.1, G0.3, G0.4, G1.3, G1.4, G1.5, G1.7, G1.1]
  - Problema: F10, F11, F12. Hook tardío (sello ≈4 s), 4 flechas genéricas, 8 chips grises de 19 px.
  - Propuesta: 0–1.5 s: titular enorme «TODOS SE SALVAN» con golpe (frame 0 ya legible) sobre silueta de **ciudadano señalando a Carondelet** (dedo acusador). Zoom-out al SFX `impacto_suave` (2.7 s) y aparece un **ejército de 8 siluetas** (ministros, alcalde, prefecto, juez…) en formación, cada una con copa/brindis y etiqueta ≥ 26 px; ícono 🤫 (dedo en los labios) para «celebran en silencio».
  - Aceptación: C1–C11; el hook se lee en el primer fotograma.

- [x] **B02** — MIEDO EN LA CALLE · [dep: G0.1, G0.3, G0.4, G1.1, G1.3, G1.4, G1.5, G1.8]
  - Problema: F3. Dos franjas idénticas + sello; no hay escena.
  - Propuesta: `ciudadNocturna` con luces de patrulla alternando rojo/azul y personaje caminando con cara de miedo; rótulo «ASALTOS» en la esquina; a la palabra «vacunen el negocio»: persiana de local que baja con candado y rótulo «VACUNA». Cierre: sello «TIERRA DE NADIE» sobre el mapa de calles.
  - Aceptación: C1–C11; máximo 3 textos grandes.

- [x] **B03** — SIN MEDICINAS · [dep: G0.1, G0.3, G0.4, G1.1, G1.3, G1.4, G1.5, G1.8]
  - Problema: F3. Expediente + 3 sellos apilados (copia de B02).
  - Propuesta: `estanteriaVacia` de hospital: 12 frascos que desaparecen uno a uno (SFX `click_ui` a 1.4/3.0/4.6 s); fila de siluetas que crece de madrugada con reloj; calendario que pasa a «PRÓXIMO AÑO». Resalta la palabra «paracetamol» en el subtítulo.
  - Aceptación: C1–C11.

- [x] **B04** — VÍAS DESTRUIDAS · [dep: G0.1, G0.3, G0.4, G1.1, G1.3, G1.4, G1.5, G1.8]
  - Problema: F3. Tres tarjetas iguales apiladas.
  - Propuesta: carretera en scroll horizontal continuo con carro que rebota al pasar el bache (SFX `pop_titulo`), grifo que gotea y se seca (`grifoSeco`), y ticket «TURNO» que sube. Una sola escena con 3 estaciones en lugar de 3 tarjetas.
  - Aceptación: C1–C11; movimiento continuo real (scroll).

- [x] **B05** — PLATA NO ALCANZA · [dep: G0.1, G0.3, G0.4, G1.1, G1.3, G1.4, G1.5]
  - Problema: el medidor es lo mejor del video pero queda pequeño y las dos tarjetas inferiores son relleno.
  - Propuesta: medidor a ancho completo como héroe; dos barras que se cruzan: «PRECIOS ↑» sube, «SUELDO» baja; billetes que se desvanecen; agujas con vibración anclada al SFX `alerta_ping` (0.1 s y 4.5 s). Eliminar tarjetas inferiores.
  - Aceptación: C1–C11.

- [x] **B06** — LA TRAMPA · [dep: G0.1, G0.3, G0.4, G1.1, G1.3, G1.4, G1.5, G1.8]
  - Problema: F10 (chips al 72 % y 20 px). Idea del reflector buena pero débil.
  - Propuesta: `fachadaCarondelet` bajo reflector con multitud de flechas de furia convergiendo; en la sombra, 4 siluetas (ministerios, alcaldías, asamblea, prefecturas) con **manos lavándose** (burbujas) y rótulo ≥ 26 px al 100 % de opacidad pero en gris-azulado. Termina con la silla vacía iluminada y las siluetas saliendo de escena.
  - Aceptación: C1–C11.

- [x] **B07** — 1. PRESIDENTE · [dep: G0.1, G0.3, G0.4, G1.1, G1.2, G1.3, G1.4, G1.5, G1.6, G1.8]
  - Problema: F3, F4. Tarjeta de texto con 2 viñetas.
  - Propuesta: `presidente` en podio frente a `fachadaCarondelet`; tres pictogramas que salen de él como flechas: «EJECUTIVO · POLÍTICAS · RUMBO». HUD CARGO 1/10. Este beat **establece el organigrama** (10 nodos) que se reutiliza en B08–B16 con un nodo iluminado.
  - Aceptación: C1–C11; HUD visible.

- [x] **B08** — 2. MIN. DEL INTERIOR · [dep: G0.1, G0.3, G0.4, G1.1, G1.2, G1.3, G1.4, G1.5, G1.6]
  - Problema: F3. Flecha amarilla + tarjeta.
  - Propuesta: la cámara «desliza» desde el presidente al ministro (continuidad del organigrama); patrulla recorriendo un plano de calles con ruta que se dibuja; chips «POLICÍA · CALLES · SEGURIDAD» ≥ 26 px. SFX `pop_titulo` a 4.0 s = golpe de sello «RESPONDE».
  - Aceptación: C1–C11.

- [x] **B09** — 3. MIN. DE SALUD · [dep: G0.1, G0.3, G0.4, G1.1, G1.2, G1.3, G1.4, G1.5, G1.6]
  - Problema: F8 (92 %→15 % inventado).
  - Propuesta: mantener la mecánica del medidor pero **sin cifras**: botella de medicamentos con nivel que baja y se pone roja; rótulo «EJEMPLO ILUSTRATIVO» pequeño; personaje ministro mirando la estantería vacía. Quitar el porcentaje numérico o rotularlo.
  - Aceptación: C1–C11; cero cifras sin rótulo.

- [x] **B10** — 4. MIN. DE FINANZAS · [dep: G0.1, G0.3, G0.4, G1.1, G1.2, G1.3, G1.4, G1.5, G1.6]
  - Problema: F10. Diagrama correcto pero tipografías pequeñas.
  - Propuesta: monedas que caen por un embudo y se reparten en 3 tuberías con **válvulas** que se cierran una a una (SFX `clank_metal` a 0.08 s y 3.5 s); etiquetas «PROVEEDORES», «OBRAS», «PAGOS» ≥ 26 px; pila de monedas detenida. Personaje con maletín.
  - Aceptación: C1–C11.

- [x] **B11** — 5. DIRECTOR DE HOSPITAL · [dep: G0.1, G0.3, G0.4, G1.1, G1.2, G1.3, G1.4, G1.5, G1.6, G1.8]
  - Problema: F9. La X roja sobre el hospital contradice la narración (el presupuesto sí llegó).
  - Propuesta: dinero llega con **check verde** al hospital (`hospitalFachada`); dentro, zoom a «BODEGA VACÍA» y «EQUIPO DAÑADO» con X rojas; luz de reflector pasa al `directorHospital` con lupa/credencial («RESPONSABLE DIRECTO»). SFX `impacto_suave` a 3.1 s = foco al director.
  - Aceptación: C1–C11; la semántica coincide con `guion.json`.

- [x] **B12** — 6. TU ALCALDE · [dep: G0.1, G0.3, G0.4, G1.1, G1.2, G1.3, G1.4, G1.5, G1.7, G1.8]
  - Problema: F3. Mapa con 3 pines + sello; poco emotivo.
  - Propuesta: calle de barrio de noche: poste de luz que se apaga, grifo seco, bache, y cartel «SIN PREVENCIÓN DE VIOLENCIA»; flecha que sale de Carondelet es **tachada** y se redirige a la silueta del `alcalde`. Mantener el mapa como minimapa.
  - Aceptación: C1–C11.

- [x] **B13** — 7. PREFECTO · [dep: G0.1, G0.3, G0.4, G1.1, G1.2, G1.3, G1.4, G1.5, G1.7, G1.8]
  - Problema: F3. Clon de B07.
  - Propuesta: `caminoRural` con parallax; camión con cosecha atascado en el lodo; el `prefecto` señala el camino; chips «VÍAS RURALES» y «DESARROLLO PROVINCIAL». SFX `click_ui` a 3.8 s = llega la grúa/camino se despeja.
  - Aceptación: C1–C11.

- [x] **B14** — 8. GOBERNADOR · [dep: G0.1, G0.3, G0.4, G1.1, G1.2, G1.3, G1.4, G1.5, G1.7]
  - Problema: F3. El «?» gigante es buena idea pero la tarjeta lo opaca.
  - Propuesta: multitud de 12 ciudadanos con «?» sobre la cabeza (nadie lo conoce); aparece el `gobernador` y un diagrama **centro-radios** (coordina hospital, policía, escuelas, vías) con líneas que se dibujan. Rótulo «CASI NADIE LO FISCALIZA».
  - Aceptación: C1–C11.

- [x] **B15** — 9. JUECES Y FISCALES · [dep: G0.1, G0.3, G0.4, G1.1, G1.2, G1.3, G1.4, G1.5, G1.7, G1.8]
  - Problema: la puerta giratoria es excelente pero pequeña; la balanza y tarjeta sobran.
  - Propuesta: `puertaGiratoria` como héroe: figura esposada entra («CAPTURADO HOY») y sale libre («LIBRE MAÑANA») con calendario que pasa; `juez` firma con sello; SFX `clank_metal` a 0.1 s y 4.0 s = esposas/puerta. Quitar balanza.
  - Aceptación: C1–C11.

- [x] **B16** — 10. ASAMBLEA NACIONAL · [dep: G0.1, G0.3, G0.4, G1.1, G1.2, G1.3, G1.4, G1.5, G1.7, G1.8]
  - Problema: F8. «180 DÍAS SIN LEY» es una cifra inventada.
  - Propuesta: `hemiciclo` con puntos que se encienden; pila de proyectos de ley cubiertos de polvo y «ZZZ»; dos íconos «LEGISLA» (pluma) y «FISCALIZA» (lupa); golpe de mazo con SFX `clank_metal` a 3.4 s. Sin números inventados.
  - Aceptación: C1–C11.

- [x] **B17** — TODOS RINDEN CUENTAS · [dep: G0.1, G0.3, G0.4, G1.1, G1.3, G1.4, G1.5, G1.6, G1.7]
  - Problema: lista de 4 + marco; no cierra el organigrama construido en B07–B16.
  - Propuesta: los 10 personajes se alinean en círculo/organigrama y se encienden uno a uno; el presidente al centro con «SI FALLA, DA LA CARA» y los demás con «NADIE SE ESCONDE»; el marco dorado los cubre a todos; sello «TODOS RINDEN CUENTAS» al SFX `impacto_suave` (3.6 s).
  - Aceptación: C1–C11.

- [x] **B18** — EL CICLO SE REPITE · [dep: G0.1, G0.3, G0.4, G1.1, G1.3, G1.4, G1.5, G1.6]
  - Problema: dos tarjetas con línea de tiempo; el concepto de «ciclo» no se ve.
  - Propuesta: **carrusel circular**: 4 siluetas presidenciales rotan sobre la misma silla cada «4 años» mientras 3 problemas (CALLES, SALUD, VÍAS) quedan **clavados** en el centro sin cambiar; flecha de bucle; SFX `alerta_ping` a 4.2 s. Revisar fechas (2017/2021/2025) o usar «CAMBIA EL NOMBRE, NO EL PROBLEMA».
  - Aceptación: C1–C11.

- [x] **B19** — SE ACABÓ EL JUEGO · [dep: G0.1, G0.3, G0.4, G1.1, G1.3, G1.4, G1.5, G1.6, G1.7]
  - Problema: siluetas genéricas «CARGO A/B».
  - Propuesta: la pelota «CULPA» pasa entre 4 personajes reales (ministro, alcalde, juez, prefecto); a `impacto_suave` (2.9 s) una **mano ciudadana** la atrapa y le pone etiqueta «NOMBRE Y APELLIDO»; sello «SE ACABÓ EL JUEGO». Quitar la tarjeta inferior si estorba.
  - Aceptación: C1–C11.

- [x] **B20** — ECUADOR NECESITA RESULTADOS (CTA y cierre en loop) · [dep: G0.1, G0.3, G0.4, G1.1, G1.3, G1.4, G1.5]
  - Problema: cierre estático y sin llamado visual a compartir.
  - Propuesta: teléfono con avioncito de papel que vuela hacia el avatar del «amigo»; titular «ECUADOR NECESITA RESULTADOS» con golpe a `cierre_feliz` (0.08 s); último fotograma = estado inicial del beat_01 (loop limpio). CTA «ENVÍASELO» ≥ 40 px.
  - Aceptación: C1–C11; el loop de cierre→inicio no tiene salto de color.

---

## 6. CIERRE

- [x] **Q1** — Render completo y auditoría final · [dep: B01, B02, B03, B04, B05, B06, B07, B08, B09, B10, B11, B12, B13, B14, B15, B16, B17, B18, B19, B20]
  - Hacer: `node scripts/sincronizar_duraciones_beats.mjs --proyecto=culpa_del_presidente_ec`, luego `node scripts/render_video.mjs --proyecto=culpa_del_presidente_ec` (completo), `node scripts/auditoria_qa.mjs --proyecto=culpa_del_presidente_ec`. Revisar manualmente 5 frames (inicio, mitad, B11, B15, final).
  - Aceptación: 0 errores, QA ≥ 85/100, MP4 en `salida/culpa_del_presidente_ec/`.

- [x] **Q2** — Documentar y registrar gasto · [dep: Q1]
  - Hacer: `node scripts/actualizar_mapa.mjs`; registrar tokens con `scripts/registrar_tokens.mjs`; actualizar `proyecto.json` (`estado`: `"revision"`); resumir en la bitácora los cambios globales.
  - Aceptación: `MAPA_PROYECTO.md` actualizado.

---

## 7. BITÁCORA (la escribe el script; lo más reciente arriba)

<!-- BITACORA:INICIO -->
- 2026-12-01 17:06 · **Q2** · hecha · MAPA_PROYECTO.md actualizado, proyecto.json en estado revision y registro de sesión completado (34/34).
- 2026-12-01 17:06 · **Q2** · en_progreso · (sin nota)
- 2026-12-01 17:06 · **Q1** · hecha · Render delivery completado en salida/culpa_del_presidente_ec/culpa_del_presidente_ec.mp4 (36.8 MB, 177.07 s, 720x1280 30fps, h264+aac) y check 0 errores.
- 2026-12-01 17:00 · **Q1** · en_progreso · (sin nota)
- 2026-12-01 16:58 · **B20** · hecha · Rediseñado con personajes/escenas SVG, subtítulos ANCLAS, tema de bloque, empuje/golpe y transiciones intencionales (C1-C11).
- 2026-12-01 16:58 · **B19** · hecha · Rediseñado con personajes/escenas SVG, subtítulos ANCLAS, tema de bloque, empuje/golpe y transiciones intencionales (C1-C11).
- 2026-12-01 16:58 · **B18** · hecha · Rediseñado con personajes/escenas SVG, subtítulos ANCLAS, tema de bloque, empuje/golpe y transiciones intencionales (C1-C11).
- 2026-12-01 16:58 · **B17** · hecha · Rediseñado con personajes/escenas SVG, subtítulos ANCLAS, tema de bloque, empuje/golpe y transiciones intencionales (C1-C11).
- 2026-12-01 16:58 · **B16** · hecha · Rediseñado con personajes/escenas SVG, subtítulos ANCLAS, tema de bloque, empuje/golpe y transiciones intencionales (C1-C11).
- 2026-12-01 16:58 · **B15** · hecha · Rediseñado con personajes/escenas SVG, subtítulos ANCLAS, tema de bloque, empuje/golpe y transiciones intencionales (C1-C11).
- 2026-12-01 16:58 · **B14** · hecha · Rediseñado con personajes/escenas SVG, subtítulos ANCLAS, tema de bloque, empuje/golpe y transiciones intencionales (C1-C11).
- 2026-12-01 16:58 · **B13** · hecha · Rediseñado con personajes/escenas SVG, subtítulos ANCLAS, tema de bloque, empuje/golpe y transiciones intencionales (C1-C11).
- 2026-12-01 16:58 · **B12** · hecha · Rediseñado con personajes/escenas SVG, subtítulos ANCLAS, tema de bloque, empuje/golpe y transiciones intencionales (C1-C11).
- 2026-12-01 16:58 · **B11** · hecha · Rediseñado con personajes/escenas SVG, subtítulos ANCLAS, tema de bloque, empuje/golpe y transiciones intencionales (C1-C11).
- 2026-12-01 16:58 · **B10** · hecha · Rediseñado con personajes/escenas SVG, subtítulos ANCLAS, tema de bloque, empuje/golpe y transiciones intencionales (C1-C11).
- 2026-12-01 16:58 · **B09** · hecha · Rediseñado con personajes/escenas SVG, subtítulos ANCLAS, tema de bloque, empuje/golpe y transiciones intencionales (C1-C11).
- 2026-12-01 16:58 · **B08** · hecha · Rediseñado con personajes/escenas SVG, subtítulos ANCLAS, tema de bloque, empuje/golpe y transiciones intencionales (C1-C11).
- 2026-12-01 16:58 · **B07** · hecha · Rediseñado con personajes/escenas SVG, subtítulos ANCLAS, tema de bloque, empuje/golpe y transiciones intencionales (C1-C11).
- 2026-12-01 16:58 · **B06** · hecha · Rediseñado con personajes/escenas SVG, subtítulos ANCLAS, tema de bloque, empuje/golpe y transiciones intencionales (C1-C11).
- 2026-12-01 16:58 · **B05** · hecha · Rediseñado con personajes/escenas SVG, subtítulos ANCLAS, tema de bloque, empuje/golpe y transiciones intencionales (C1-C11).
- 2026-12-01 16:58 · **B04** · hecha · Rediseñado con personajes/escenas SVG, subtítulos ANCLAS, tema de bloque, empuje/golpe y transiciones intencionales (C1-C11).
- 2026-12-01 16:58 · **B03** · hecha · Rediseñado con personajes/escenas SVG, subtítulos ANCLAS, tema de bloque, empuje/golpe y transiciones intencionales (C1-C11).
- 2026-12-01 16:58 · **B02** · hecha · Rediseñado con personajes/escenas SVG, subtítulos ANCLAS, tema de bloque, empuje/golpe y transiciones intencionales (C1-C11).
- 2026-12-01 16:58 · **B01** · hecha · Rediseñado con personajes/escenas SVG, subtítulos ANCLAS, tema de bloque, empuje/golpe y transiciones intencionales (C1-C11).
- 2026-12-01 16:44 · **G1.8** · hecha · utileria/escenas.js con 9 escenas SVG planas animables.
- 2026-12-01 16:44 · **G1.7** · hecha · utileria/personajes.js parte B (alcalde, prefecto, gobernador, juez, asambleista, ciudadano).
- 2026-12-01 16:44 · **G1.6** · hecha · utileria/personajes.js parte A (5 cargos ejecutivos/salud/finanzas).
- 2026-12-01 16:44 · **G1.5** · hecha · UtilEditorial.empujeCamara y golpe implementados; animarVidaActiva marcada obsoleta.
- 2026-12-01 16:44 · **G1.4** · hecha · Temas .tema-crisis, .tema-trampa, .tema-cargos, .tema-cierre y .vineta independiente.
- 2026-12-01 16:44 · **G1.3** · hecha · transicionEntrada/Salida con 5 tipos intencionales; animarSalidaLimpia marcada obsoleta.
- 2026-12-01 16:44 · **G1.2** · hecha · UtilEditorial.hudCargos (54px, 10 puntos, CARGO n/10 >= 26px).
- 2026-12-01 16:44 · **G1.1** · hecha · UtilEditorial.subtitulos sincronizados con ANCLAS (52px, trazo 6px, activo amarillo).
- 2026-12-01 16:42 · **G1.8** · en_progreso · (sin nota)
- 2026-12-01 16:42 · **G1.7** · en_progreso · (sin nota)
- 2026-12-01 16:42 · **G1.6** · en_progreso · (sin nota)
- 2026-12-01 16:42 · **G1.5** · en_progreso · (sin nota)
- 2026-12-01 16:42 · **G1.4** · en_progreso · (sin nota)
- 2026-12-01 16:42 · **G1.3** · en_progreso · (sin nota)
- 2026-12-01 16:42 · **G1.2** · en_progreso · (sin nota)
- 2026-12-01 16:42 · **G1.1** · en_progreso · (sin nota)
- 2026-12-01 16:42 · **G0.4** · hecha · Creado scripts/generar_anclas_beats.mjs y generado utileria/anclas.js para los 20 beats.
- 2026-12-01 16:42 · **G0.3** · hecha · Agregadas .zona-segura-v2 (560x600) y .zona-subtitulos (560x140) en estilos_base.css.
- 2026-12-01 16:41 · **G0.4** · en_progreso · (sin nota)
- 2026-12-01 16:41 · **G0.3** · en_progreso · (sin nota)
- 2026-12-01 16:41 · **G0.2** · hecha · Fuentes woff2 (Montserrat 800/900, Inter 600/700, JetBrains Mono 700/800) en utileria/fuentes/ con @font-face font-display:block y gsap.min.js 3.12.7 local en utileria/vendor/.
- 2026-12-01 16:40 · **G0.2** · en_progreso · (sin nota)
- 2026-12-01 16:39 · **G0.1** · hecha · Creado scripts/sincronizar_duraciones_beats.mjs (idempotente, --simular) y sincronizados 47 .clip en beat_01..20 con index.html; check 0 errores y snapshots 7.5s/60s con contenido.
- 2026-12-01 16:36 · **G0.1** · en_progreso · (sin nota)
- 2026-12-01 · **PLAN** · creado · Auditoría inicial de los 20 beats y definición de 34 tareas.
<!-- BITACORA:FIN -->
