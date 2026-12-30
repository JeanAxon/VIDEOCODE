# Dirección de Arte 2D Editorial — VIDEOCODE

> **Alcance:** Solo para mantener videos antiguos con `compositions/beat_NN.html`. En 2D, los nuevos usan `vc-direccion` y `vc-laboratorio2d`.

> Guía para agentes IA que crean o mejoran videos verticales 2D explicativos (HyperFrames + GSAP).
> Destilada del rediseño de `culpa_del_presidente_ec` (de «tarjetas de texto» a escenas con personajes, tema por bloque y subtítulos).
> **Léela antes de diseñar un beat. Después de diseñar, corre `node scripts/auditoria_diseno_2d.mjs --proyecto=<id>`.**
> Complementa `reglas/ESTILO.md` (que describe el estilo 3D toon); esta guía aplica a proyectos con `compositions/beat_NN.html`.

---

## 1. Principios (por qué un video explicativo se ve bien o se ve «basura»)

1. **Una idea por beat.** Cada beat responde UNA frase de la narración. Máximo 3 textos principales en pantalla.
2. **Metáfora visual, no tarjeta.** Si el beat es «badge + tarjeta oscura + viñetas», está mal. Traduce el concepto a un objeto o escena que se mueve (ver tabla §2).
3. **Personaje + escena + un dato.** Quién (personaje con rasgo de cargo), dónde (escena) y qué pasa (un solo indicador animado).
4. **Sincronía con el audio.** Los golpes visuales caen en el tiempo de un SFX del guion o de una palabra clave, nunca en fracciones arbitrarias de la duración.
5. **Movimiento con significado.** Cada movimiento comunica algo (algo llega, se bloquea, se enciende, se tacha). La flotación decorativa de ±4 px no cuenta.
6. **Sistema compartido por bloques.** Cada tramo del video tiene su tema (fondo/acento), su transición y su HUD, para que se sienta una sola pieza y no 20 clips sueltos.
7. **Rigor.** En videos cívicos o informativos no se inventan cifras. Si es ilustrativo, se rotula «EJEMPLO ILUSTRATIVO».
8. **La semántica manda.** La imagen no puede contradecir la narración (ej.: tachar el hospital cuando la voz dice que el dinero sí llegó).

---

## 2. Del concepto al recurso visual (tabla de decisión)

| La narración dice… | Usa esta metáfora |
|---|---|
| La culpa se traslada / «se pasan la pelota» | Pelota «CULPA» que rebota entre personajes y una mano ciudadana que la atrapa con etiqueta de nombre |
| Un recurso que no llega / se bloquea | Embudo → tuberías con válvulas que se cierran; monedas que se detienen |
| Escasez (medicinas, agua, luz) | Estantería que se vacía frasco a frasco; grifo que gotea y se seca; poste que se apaga |
| Un sistema que no rinde cuentas | Puerta giratoria (entra / sale libre) |
| Cadena de responsabilidad / «quién responde» | Organigrama de N nodos que se enciende uno a uno (HUD CARGO n/N) |
| Foco de atención / chivo expiatorio | Reflector sobre una sola figura; el resto en sombra |
| Algo que se repite (ciclo) | Carrusel circular donde cambia el rostro pero el problema queda clavado |
| Desconocimiento | Multitud de siluetas con «?» sobre la cabeza |
| Presión económica | Medidor de aguja + barras que se cruzan (precio sube / sueldo baja) |
| Coordinación | Diagrama centro-radios con líneas que se dibujan |
| Llamado a la acción (CTA) | Teléfono + avioncito de papel hacia el avatar del amigo; cierre que enlaza con el primer fotograma (loop) |
| Hook | Titular enorme legible desde el fotograma 0 + gesto/personaje que lo refuerza (dedo acusador, etc.) |

---

## 3. Anatomía de un beat (D = duración real del host en `index.html`)

| Momento | Qué debe pasar |
|---|---|
| 0 – 0.3 s | Fotograma 0 ya comunica la idea (título o escena visible). Transición de entrada (`transicionEntrada`). |
| 0.3 s – SFX 1 | Entra el personaje/escena principal. |
| En cada SFX (`ANCLAS.beat_NN.sfx[i].t`) | Un golpe visual: sello, cierre de válvula, tachado, `golpe()`. |
| Mitad del beat | Aparece el dato/indicador que cambia (medidor, calendario, contador SIN cifras inventadas). |
| Todo el tiempo | `empujeCamara` lento + subtítulos por palabra. Nunca un plano estático > 2 s. |
| D − 0.3 s | `transicionSalida` con intención (alternar tipos; no repetir 3 beats seguidos). |

El beat no debe dejar «colas muertas» (> 0.6 s sin acción antes de salir).

---

## 4. Reglas duras (la auditoría las verifica)

- **Duraciones:** todo `.clip` interno debe tener el mismo `data-duration` que su host en `index.html` → `node scripts/sincronizar_duraciones_beats.mjs --proyecto=<id>` tras regenerar audio o índice.
- **Zona segura:** contenido en `.zona-segura-v2` (x 44, y 196, 560×600); subtítulos en `.zona-subtitulos` (y 816–956). Libres: 196 px arriba, 304 px abajo, ≈116 px a la derecha.
- **Tipografía (lienzo 720×1280):** principal ≥ 40 px, secundaria ≥ 26 px, etiquetas y datos ≥ 28 px. Nada de texto pequeño con opacidad reducida.
- **Máximo 3 textos principales simultáneos** (titular + 1 etiqueta/dato + subtítulo). Prohibido repetir con insignias/badges/decoraciones lo que ya dice la voz; si la escena necesita más texto, se divide en otro beat.
- **Accesibilidad (WCAG 2.2):** sin más de **3 flashes por segundo** (evitar bucles GSAP < 0.34 s), texto normal con contraste **≥ 4.5:1** y grande **≥ 3:1**, etiquetas de datos ≥ 28 px, y variante con **movimiento reducido** antes de publicar: `npm run mezcla:pro -- --proyecto=<id> --movimiento-reducido` (SFX a −6 dB) + `npm run render -- --proyecto=<id> --movimiento-reducido` (desactiva `flash`, `lineasImpacto`, `whipPan` y micro-flicker; sale `<id>_movimiento_reducido.mp4`). `"movimientoReducido": true` en `proyecto.json` activa la variante por defecto en ambos comandos.
- **Determinismo:** prohibido `Math.random()`, `Date.now()`, `performance.now()`. Todo en función del tiempo del timeline.
- **Registro:** cada beat termina con `window.__timelines['beat_NN'] = tl;` y usa ids con prefijo `bNN-`.
- **Sin recursos externos:** fuentes (`utileria/fuentes/`) y GSAP (`utileria/vendor/`) locales; sin CDNs.
- **Sin cifras inventadas** (porcentajes, contadores): quitar o rotular «EJEMPLO ILUSTRATIVO».
- **Variedad:** no más de 2 beats seguidos con la misma estructura de componentes.
- **Ritmo y SFX:** cortes cada **1.5–2.5 s** con variación de escena/encuadre; **≤ 1 SFX por acción física** y **20–30 SFX/min**; curva de SFX **decreciente** (inicio ≥ clímax, cierre sin relleno). Alternar al menos 3 tipos de escena/transición en el arco y no repetir la misma estructura más de 2 beats seguidos.
- **Obsoletos:** no usar `animarVidaActiva` ni `animarSalidaLimpia`.

La auditoría estática (`scripts/auditoria_diseno_2d.mjs`) añade D14 (máx. 3 textos), D15 (tarjeta + insignia + viñetas), D16 (etiquetas < 28 px), D17 (posible parpadeo > 3/s) y P03 (sin variante de movimiento reducido).

**Auditorías dinámicas post-render (sobre el MP4 real, perfil estricto):** `npm run auditar:video -- --proyecto=<id>` ejecuta y guarda en `salida/<id>/`:
- `frame_0.png` + `hoja_contacto.png/json` (`npm run hoja:contacto`): frame 0 y 15 cuadros distribuidos para revisión visual.
- `auditoria_flashes.json` (`npm run auditar:flashes`): muestreo de luminancia a ~30 fps; falla si supera **3 flashes/s**.
- `auditoria_similitud_visual.json` (`npm run auditar:similitud`): SSIM y pHash por beat; falla si dos beats consecutivos superan 0.92.
- `auditoria_contraste.json` (`npm run auditar:contraste`): contraste WCAG del texto DOM/SVG (normal ≥ 4.5:1, grande ≥ 3:1; mediana por muestras y detección de halo/trazo). El texto dibujado dentro de canvas/raster queda fuera y exige revisión visual.
Los scripts individuales de flashes, similitud y hoja de contacto aceptan `--movimiento-reducido` y/o `--video=<ruta>` para auditar la variante reducida. Umbrales en `reglas/limites_duros.json.accesibilidad`. `npm run hecho -- --proyecto=<id> --con-render` exige estos artefactos en proyectos nuevos.

---

## 5. API de la utilería (`window.UtilEditorial`, `PERSONAJES`, `ESCENAS`, `ANCLAS`)

Este estilo está retirado: los videos 2D nuevos se hacen con `vc-laboratorio2d`.

- `UtilEditorial.empujeCamara(tl, sel, t0, t1, desde=1, hasta=1.05, origen)` — zoom lento de escena.
- `UtilEditorial.golpe(tl, sel, t, intensidad=8)` — sacudida anclada a un SFX.
- `UtilEditorial.transicionEntrada(tl, sel, tipo, t)` / `transicionSalida(tl, sel, tipo, t)` — tipos: `deslizar-izq`, `deslizar-der`, `zoom`, `barrido-color`, `corte-flash`.
- `UtilEditorial.subtitulos(tl, '#contenedor', 'beat_NN')` — subtítulos por palabra en bloques de 3 (usa `ANCLAS`).
- `UtilEditorial.hudCargos(tl, '#contenedor', n, t)` — HUD «CARGO n/10» (adaptable a otro N).
- `UtilEditorial.animarSelloImpacto`, `animarEntradaTarjeta`, `animarFondoEditorial` — básicos vigentes.
- `window.PERSONAJES.<cargo>(opts)` — SVG de personajes planos (`utileria/personajes.js`).
- `window.ESCENAS.<escena>(opts)` — escenas y props SVG (`utileria/escenas.js`).
- `window.ANCLAS.beat_NN = { duracion, vozInicio, vozFin, sfx:[{nombre,t}], palabras:[{txt,t0,t1}] }` — generado por `scripts/generar_anclas_beats.mjs`.
- Temas CSS en el elemento de fondo: `tema-crisis`, `tema-trampa`, `tema-cargos`, `tema-cierre` (definir bloques por proyecto).

---

## 6. Flujo de producción de un video 2D (sin depender de un modelo caro)

1. **Guion** (`guion.json`) y **audio** (`node scripts/generar_audio.mjs --proyecto=<id>`).
2. `node scripts/sincronizar_duraciones_beats.mjs --proyecto=<id>`.
3. `node scripts/generar_anclas_beats.mjs --proyecto=<id>`.
4. Definir **bloques** y su tema (p. ej. crisis → trampa → desarrollo → cierre) y la **metáfora** de cada beat con la tabla §2.
5. Crear/rediseñar los beats (un agente por beat, con el prompt de §7).
6. **Auditar:** `node scripts/auditoria_diseno_2d.mjs --proyecto=<id>` (objetivo ≥ 90/100).
7. Si hay hallazgos: `node scripts/auditoria_diseno_2d.mjs --proyecto=<id> --generar-plan` crea `PLAN_MEJORAS.md` con una tarea por beat; los agentes la ejecutan con `scripts/plan_mejoras_estado.mjs`.
8. Cada tarea visual deja capturas en `proyectos/<id>/_vistas/ID_tSEG.png`.
9. **Revisión humana de 5 fotogramas** (inicio, mitad, dos beats al azar, final) antes del render final.

---

## 7. Prompt maestro para rediseñar UN beat (copiar y pegar al agente)

```
Rediseña SOLO el beat <beat_NN> del proyecto <id>.
1) Lee reglas/DIRECCION_2D_EDITORIAL.md (secciones 1–5) y ejecuta
   node scripts/contexto_beat.mjs <id> <beat_NN>
2) Narración del beat: "<texto de guion.json>". Elige la metáfora visual de la tabla §2.
3) Implementa con PERSONAJES/ESCENAS/UtilEditorial. Sin tarjetas de texto genéricas.
4) Ancla los golpes visuales a ANCLAS.<beat_NN>.sfx. Subtítulos activos. Tema del bloque.
5) Corre node scripts/auditoria_diseno_2d.mjs --proyecto=<id> (el beat no debe tener hallazgos
   altos ni medios) y el chequeo de HyperFrames (0 errores).
6) Guarda capturas en proyectos/<id>/_vistas/ y cierra con scripts/plan_mejoras_estado.mjs.
```

---

## 8. Antipatrones detectados (no repetir)

| Antipatrón | Consecuencia | Corrección |
|---|---|---|
| Duración interna distinta de la real | Pantalla vacía y salida perdida | `sincronizar_duraciones_beats.mjs` |
| Fuentes/CDN no locales | Render distinto o roto sin red | Fuentes y GSAP en `utileria/` |
| Todas las escenas = tarjeta + viñetas | Monotonía, baja retención | Tabla §2 |
| Flotación ±4 px en todo | Ruido sin significado | `empujeCamara` + `golpe` |
| Cifras de adorno | Desinformación | Quitar o «EJEMPLO ILUSTRATIVO» |
| Imagen que contradice la voz | Confusión | Verificar semántica con `guion.json` |
| Etiquetas de 19–21 px | Ilegible en teléfono | ≥ 28 px para etiquetas/datos |
| Más de 3 textos principales o badge que repite la voz | Ruido visual | Titular + 1 dato + subtítulo; quitar decoración |
| Bucle < 0.34 s o flash rápido | Riesgo de parpadeo (> 3/s) | Reducir frecuencia o eliminar flash |
| Hook que aparece tarde | Se pierde la audiencia | Titular legible en el fotograma 0 |
| Golpes visuales sin SFX | Se siente desfasado | `ANCLAS.sfx` |
| Sin subtítulos | Menor retención | `UtilEditorial.subtitulos` |
