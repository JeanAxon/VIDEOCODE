---
name: vc-render-qa
description: Estación 4 de VIDEOCODE: revisa visualmente styleframes y tandas (ver:beats / preview), aprueba progreso en estado:plan con evidencia real, ejecuta el QA completo, renderiza el MP4 (incremental o completo), corre las auditorías post-render (flashes WCAG, contraste WCAG, similitud visual, hoja de contacto), crea snapshots y cierra el registro real de tokens y aprendizajes. Úsala para validar, depurar renders o exportar el MP4 final.
---

# Estación 4: Revisión Visual, QA y Render — VIDEOCODE

> Compuertas visuales obligatorias en Pesado: `reglas/COMPUERTAS.md`.

Verifica lo que realmente sale en pantalla, pasa las compuertas de calidad y genera el MP4 final sin reescribir escenas a ciegas.

## Principio de la estación

- **Cada aprobación deja evidencia en disco.** No se marca una tanda como vista porque "debería estar bien": se exige manifiesto, capturas y detector de congelamiento.
- **Un `ok: true` no prueba nada por sí solo.** Abre el informe y compara números y archivos con lo esperado.
- **Un fallo se diagnostica antes de reintentar.** Lee `stderr` y el JSON del informe; nunca repitas el mismo comando en bucle.
- **Corrige solo lo afectado.** Usa `contexto_beat.mjs` en lugar de reescribir la escena completa.

## Camino normal: una sola orden

```bash
npm run cerrar -- --proyecto=<id> --solo-previo   # todas las revisiones previas; junta los fallos
npm run cerrar -- --proyecto=<id>                 # lo anterior + render + revisión final + mezcla definitiva
```

Ejecútala en segundo plano, con los styleframes ya aprobados por el dueño. Corre entera en Colab: la primera vez de cada sesión tarda alrededor de 1 minuto más en subir el proyecto y preparar la máquina. Los flujos 2 a 5 de abajo son **para diagnosticar** un paso concreto que haya fallado: no los corras a mano si `cerrar` está en verde. Lo que sí es trabajo tuyo es **mirar** las hojas de fotogramas (flujo 1) y corregir lo flojo.

## Mapa de compuertas

| Compuerta | Cuándo | Comando central | Evidencia |
|---|---|---|---|
| 1. Guion + audio | La cierra `vc-audio` | `auditoria_qa.mjs --solo-guion-audio` | `qa_guion_audio.json` aprobado |
| 2. Styleframes / tandas | Antes de animar y por la tanda que diga `estado_plan` (5 o 6 beats) | `ver:beats` | `ver_beats.png` + `ver_beats_meta.json` + `ver_beats_congelamiento.json` |
| 3. QA completo | Antes del render final | `qa` | `qa_resultados.json` |
| 4. Post-render | Con el MP4 ya generado | `auditar:video` | `auditoria_video.json` |

## Flujo 1: revisión visual por tandas

`node scripts/estado_plan.mjs --proyecto=<id>` dice qué beats forman cada tanda (5 o 6): usa ese rango exacto.

```bash
# Renderiza la hoja de comprobación de la tanda (incluye detector de congelamiento en 50/75/92 % del área héroe)
npm run ver:beats -- --proyecto=<id> --beats=1..6

# Momentos sueltos mientras corriges: segundo, palabra o rango. No cuenta como tanda vista: eso lo da ver:beats
npm run fotos -- --proyecto=<id> --fotos="04:3.1,04:palabra,13:2..4x6"

# Reanaliza capturas ya existentes sin volver a renderizarlas
npm run ver:beats -- --proyecto=<id> --beats=1..6 --solo-analizar

# Vista rápida para proyectos 3D
npm run preview -- --proyecto=<id>
```

Salidas en `salida/<id>/`: `ver_beats.png`, `_ver_beats_tmp/*.png`, `ver_beats_meta.json`, `ver_beats_congelamiento.json` y `ver_beats_revisor3d.json`.

**La hoja es un índice, no una revisión.** Cada cuadro mide unos 216 px. Abre a tamaño completo un fotograma por beat en `_ver_beats_tmp/`; "riqueza" cuenta píxeles y da 100 aunque la piel parezca madera.

**Piezas reconocibles** (obligatorio en 3D y con referencia; `cerrar` se detiene sin esto): `npm run piezas -- --proyecto=<id>`, y un agente nuevo juzga con `salida/<id>/piezas/encargo_juez.md`. Quien dibujó no juzga ni edita `juicio.json`.

**Checklist al mirar los fotogramas (con visión, beat por beat):**

0. Cada objeto y material se reconoce sin leer el rótulo, y las partes que se tocan están unidas.
1. Texto legible: sin clipping, sin desbordes, sin superposición con props.
2. Sin beats congelados: el detector solo marca sospechosos; confirma a ojo que hay movimiento real en la fase C.
3. Sin errores de runtime ni frames en blanco o negros inesperados.
4. La escena cuenta algo distinto en cada beat: no hay dos beats visualmente idénticos.
5. Los props y el personaje respetan la profundidad y la jerarquía previstas.

**Aprobar la tanda (solo si el checklist pasó):**

```bash
node scripts/estado_plan.mjs --proyecto=<id> --visto=1-6
```

`estado_plan.mjs` exige que los beats existan en disco, que la tanda esté completa y que existan el manifiesto `ver_beats_meta.json`, las capturas de `_ver_beats_tmp/` y `ver_beats_congelamiento.json` sin beats congelados. Si rechaza, **lee el motivo y corrige**; no lo saltes.

`--forzar` es **solo del dueño**: exige una terminal interactiva y teclear el id del proyecto, así que un agente no puede usarlo. Si una compuerta te bloquea, corrige la causa o explícale al usuario el motivo para que él decida forzar.

Otros modos de estado: `--visto=mp4|todo`, `--reiniciar-visual`, `--todos`; y en cualquier momento `node scripts/estado_plan.mjs --proyecto=<id>` para ver el estado sin cambiar nada.

## Flujo 2: QA completo antes del render final

```bash
# Pre-vuelo: sintaxis, rutas y coherencia estructural (0 tokens)
npm run pre:vuelo -- --proyecto=<id>
npm run pre:vuelo -- --proyecto=<id> --estricto --json   # también falla por avisos
npm run pre:vuelo -- --solo-sintaxis                     # chequeo rápido
npm run pre:vuelo -- --proyecto=<id> --sin-cache         # ignora la caché de sintaxis

# QA completo → salida/<id>/qa_resultados.json
npm run qa -- --proyecto=<id>
npm run qa -- --proyecto=<id> --json                     # stdout limpio en JSON

# Niveles, loudness y masterización del audio
npm run auditar:audio -- --proyecto=<id>
```

**Cómo leer `qa_resultados.json`:**

- `resumen.estado_general` puede ser `aprobado` o `alerta`.
- `resumen.reglas_fallo` debe ser 0. Las alertas permiten publicar, pero **siempre se informan al usuario**, una por una (regla y motivo).
- El puntaje de la Fórmula Stupy Doo (`formula_stupy_doo.puntaje_100`) es lo que mira `--exigir-qa`: por debajo de 85 aborta.
- Ojo: el QA completo **puede salir con código 0 aunque haya fallos**; solo `--solo-guion-audio` sale con código distinto de cero. No confíes en el código de salida: lee el resumen.

Si hay fallos, corrige solo los beats afectados:

```bash
node scripts/contexto_beat.mjs <id> <beat>
```

Antes de cambios grandes, respalda:

```bash
node scripts/snapshots.mjs crear --proyecto=<id> --etiqueta=<motivo>
node scripts/snapshots.mjs listar --proyecto=<id>
node scripts/snapshots.mjs restaurar --proyecto=<id> --snapshot=<nombre> --respaldo-previo
```

## Flujo 3: publicar mezcla y renderizar el MP4

```bash
npm run mezcla:pro -- --proyecto=<id> --publicar

# Render incremental (reutiliza beats ya renderizados en caché)
npm run render:rapido -- --proyecto=<id>

# Render completo desde cero
npm run render -- --proyecto=<id>
```

Salida principal: `salida/<id>/<id>.mp4` (y `salida/<id>/<id>_movimiento_reducido.mp4` con `--movimiento-reducido`).

**Opciones útiles de `render_video.mjs`:**

- `--exigir-qa`: aborta si el puntaje Stupy Doo es < 85. Se omite con `--beat=<id>` y no actúa si `qa_resultados.json` no existe: **no sustituye tu lectura del QA**.
- `--modo=max|normal`: más workers y ajustes de máxima potencia.
- `--gpu=auto|nvidia` y `--encoder=auto|nvenc|x264`: para problemas de GPU o encoder. La gráfica integrada está bloqueada.
- `--workers=N`, `--formato=jpeg|png`.
- `--motion-blur` con `--submuestras=1..16` y `--obturador=0.05..1.0`: solo si el proyecto lo pide.
- `--beat=<id>`: renderiza un solo beat (no usa la ruta incremental).
- `--mudo` o `--audio=<ruta>`: para aislar un problema de audio.
- `--aislar-red`: sin dependencias de red.
- `--json` / `--json-progreso`: eventos para máquina; el resto va a stderr.

## Flujo 4: auditorías post-render (obligatorias con el MP4 listo)

```bash
# Todas de una vez: hoja de contacto, flashes, similitud y contraste
npm run auditar:video -- --proyecto=<id>

# Solo algunas
npm run auditar:video -- --proyecto=<id> --solo=flashes,contraste

# También se pueden correr sueltas
npm run hoja:contacto -- --proyecto=<id>
npm run auditar:flashes -- --proyecto=<id>
npm run auditar:similitud -- --proyecto=<id>
npm run auditar:contraste -- --proyecto=<id>
```

Requiere el MP4 ya renderizado. Guarda el resumen en `salida/<id>/auditoria_video.json` y sale con código 1 si alguna auditoría no aprueba.

**Qué mide cada una y qué hacer si falla:**

| Auditoría | Criterio | Acción típica |
|---|---|---|
| `flashes` (WCAG 2.2, 2.3.1) | ≤ 3 flashes por segundo | Suavizar transiciones de luma, bajar flashes de SFX/efectos o generar la versión `--movimiento-reducido` |
| `contraste` (WCAG 2.2, 1.4.3) | ≥ 4.5:1 texto normal; ≥ 3:1 texto grande | Oscurecer fondo, aclarar texto o añadir placa de contraste |
| `similitud` (SSIM + pHash) | SSIM ≤ 0.92 y pHash ≤ 0.92 entre beats consecutivos | Diferenciar composición, cámara, props o color de los beats casi idénticos |
| `hoja` (frame 0 + cuadros) | frame 0 con contenido real | Corregir el beat inicial si el frame 0 sale vacío u oscuro |

Opciones de diagnóstico: `--json` (informe completo), `--sin-guardar` (no escribe el JSON), `--umbral-ssim=`, `--umbral-phash=` (similitud), `--umbral-luma=`, `--fps-muestreo=` (flashes), `--beats=1..5`, `--muestras=0.40,0.80` (contraste), `--cuadros=15` (hoja).

Si una auditoría falla: corrige la causa, vuelve a renderizar **solo lo necesario**, y repite la auditoría. No maquilles el umbral para aprobar.

## Flujo 5: cierre obligatorio

```bash
npm run tokens:runs
npm run aprendizajes
```

Si se tocaron módulos o scripts, actualiza el mapa: `npm run mapa`.

## Diagnóstico rápido

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| `ver:beats` falla por falta de tiempos | No hay audio generado | Cerrar antes la estación `vc-audio` |
| `estado_plan --visto` rechazado | Tanda incompleta, sin manifiesto, sin capturas o beat congelado | Reejecutar `ver:beats` para la tanda exacta y corregir lo que indique |
| Beat "congelado" | Fase C estática o escena sin profundidad | Animar la fase C continua, añadir props y profundidad |
| `--exigir-qa` aborta el render | Puntaje Stupy Doo < 85 | Leer `qa_resultados.json` y corregir los beats flojos |
| Render falla por GPU/encoder | Driver o capacidad | `--gpu=auto`, `--encoder=x264` o menos `--workers` |
| Texto ilegible en el MP4 | Contraste bajo | `npm run auditar:contraste -- --proyecto=<id>` |
| Parpadeo molesto | Flashes > 3/s | `npm run auditar:flashes -- --proyecto=<id>` |
| Beats que parecen el mismo | Similitud alta | `npm run auditar:similitud -- --proyecto=<id>` |
| Frame 0 vacío/oscuro | Gancho sin contenido inicial | Revisar el beat 1 y regenerar la hoja |
| Audio desincronizado | `audio_tiempos.json` desactualizado | Regenerar tiempos en `vc-audio` y re-renderizar |

## Protocolo anti-bucle

1. Ejecuta el comando una vez y guarda su salida.
2. Lee `stderr` y el informe JSON correspondiente.
3. Formula una causa concreta en una línea.
4. Aplica una corrección acotada (idealmente un solo beat o parámetro).
5. Reejecuta una sola vez y compara el número antes/después.
6. Si se repite el mismo fallo, cambia de estrategia: `--solo-analizar`, `--json`, un beat aislado con `--beat=`, o restaurar el snapshot.

## Definición de terminado

- [ ] Todas las tandas aprobadas en `estado_plan` con evidencia, sin `--forzar`.
- [ ] `pre:vuelo` en verde.
- [ ] Laboratorio 2D: `juez:direccion` en verde (lo dicho se lee, cifras, cámara y storyboard); informe de `juez:sin-audio` revisado con el dueño.
- [ ] `qa_resultados.json` con 0 fallos (`aprobado` o `alerta`) y todas las alertas indicadas al usuario.
- [ ] `mezcla_pro.wav` publicado y escuchado por una persona.
- [ ] `salida/<id>/<id>.mp4` generado.
- [ ] `npm run auditar:estetica -- --proyecto=<id>` sobre el umbral calibrado (bloquea `mezcla:pro --publicar`). Si falla, abre `salida/<id>/estetica_peores.png`, corrige los beats peor puntuados según sus motivos, re-renderiza y vuelve a medir.
- [ ] Si tocaste `libreria/` o `motor/`: `npm run regresion:visual` en verde, o el dueño aprobó el cambio en el chat tras ver la imagen que indica la revisión (`AGENTS.md`, «Regresión visual»).
- [ ] `auditoria_video.json` con `ok: true` en todas las auditorías ejecutadas.
- [ ] `tokens:runs` y `aprendizajes` ejecutados.
- [ ] Si se tocó código del motor: `npm run mapa` actualizado.

## Reglas clave

- **Nunca confíes solo en `pre:vuelo`:** no atrapa propiedades indefinidas en runtime (ej. `prop.grupo` inexistente); corre siempre `ver:beats` tras editar código.
- **No confundas los dos planes:** `PLAN_MEJORAS.md` se actualiza con `plan_mejoras_estado.mjs`; `PLAN_MAESTRO_*.md` se sincroniza automáticamente con `estado_plan.mjs`.
- **No borres ni regeneres `salida/<id>/` a ciegas:** es la evidencia de las compuertas; si hace falta limpiar temporales, usa `npm run limpiar -- --simular` para ver qué se borraría antes de ejecutarlo de verdad.
- **Siguiente estación:** con el MP4 listo y la escucha humana de `mezcla_pro.wav` aprobada, pasa a `distribucion-multired` y `ffmpeg-postrender`.
