# PLAN MAESTRO EN 2 FASES VERIFICABLES — `beneficiario_menor_edad`

> **Título:** *Si pusiste a tu hijo menor de beneficiario, el banco no le va a entregar ese dinero*
> **Arquitectura:** **Papel 2D Cinético (`papel2d` v1.2.0) · Modo Fábrica (`escenas/1`) + 2 beats ★ estrella (`custom`)**
> **Fuente única de límites duros y perfiles:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json)
> **Catálogo cerrado de SFX:** [`libreria/audio/sfx/catalogo_sfx.json`](../../libreria/audio/sfx/catalogo_sfx.json)
> **Basado en datos reales:** `Reportes de rendimiento/Nov-19-2026_Dec-17-2026_Contenido_Fecha de publicación_Resumen_3768160333340149.csv` (32 Reels analizados).
>
> **Reglas operativas obligatorias:**
> 1. **Contexto mínimo:** leer solo [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md), [`reglas/GUIA_MODO_FABRICA.md`](../../reglas/GUIA_MODO_FABRICA.md) y [`reglas/limites_duros.json`](../../reglas/limites_duros.json). Nunca leer `libreria/*.js` ni `utileria/anclasPalabras.js` completos.
> 2. **Flujo de 2 compuertas:** **Compuerta 1 (`0` tokens visuales)** debe quedar en verde (`qa_guion_audio.json` aprobado) antes de escribir `escenas.json` ni los 2 beats `custom`.
> 3. **Candado real `--visto`:** `estado_plan.mjs --visto=A-B` exige evidencia vigente en `salida/beneficiario_menor_edad/ver_beats_meta.json` + revisión visual de `ver_beats.png` + cero beats congelados.
> 4. **Compuerta de Styleframes con el usuario:** antes de animar cada tanda, mostrar primero los frames iniciales para validar estética, props y metáfora visual.
> 5. **Escucha humana obligatoria:** reproducir completo `salida/beneficiario_menor_edad/mezcla_pro.wav` y el MP4 final antes de publicar.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 18/12/2026, 14:36:19)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=beneficiario_menor_edad` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=mp4`.

**Progreso:** **6/8 pasos listos** · **Gasto:** 227,981 tokens (estimados) · 58% menos vs. `cuenta_congelada` (545,827)

### ▶ SIGUIENTE PASO: `C2.0` — Base visual + esqueletos (`--modo=papel2d`) + utilería
```bash
npm run esqueleto:beat -- --proyecto=beneficiario_menor_edad --modo=papel2d --todos
```

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 18 beats · música: fondo_adictivo_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 5/5 · Stupy Doo 36/100 (VERDE) |
| [ ] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería | modo:papel2d · index:OK · proyecto.js:OK · utilería:0 · beats:18/18 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash a3228253bfd7) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash 0ba704cf6cba) |
| [x] | C2.3 | Tanda visual beats 13..18 + visión | revisado con visión (hash a0f857f47ced) |
| [ ] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 16/18 (40/100) · mezcla_pro:OK · mp4:generado, falta --visto=mp4 |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Ficha editorial, perfil del motor y metas basadas en datos reales

### 0.1 Ficha técnica
- **ID / Carpeta:** `beneficiario_menor_edad` · `proyectos/beneficiario_menor_edad/`
- **Modo en `proyecto.json`:** `papel2d`
- **Perfil en `guion.json`:** `stupy_doo` *(coherente con `proyecto.json` y `limites_duros.json`)*
- **Tema y post-proceso:** `editorial_crema` · `postproceso: "ninguno"` *(alto contraste, baja saturación visual para evitar el fallo más frecuente de QA `saturacion_visual` registrado en `APRENDIZAJES.md`)*
- **Resolución y FPS:** `720×1280` (9:16) · `30 fps`
- **Concepto visual rector:** *«El formulario que bloquea el dinero»* — un documento real de beneficiario se transforma en candado, bóveda, balanza familiar y finalmente en una tarjeta de 3 pasos guardables.
- **Rigor editorial:** cero marcas reales de bancos, cero leyes citadas con número local excluyente, aviso legal **solo en la descripción** (nunca hablado).

### 0.2 Benchmark real de los 32 Reels (por qué este video puede superar 50k–100k vistas)

| Métrica | Top #1 real (`97,622` vistas) | Promedio / Perdedores | Meta `beneficiario_menor_edad` | Palanca en el proyecto |
|---|---:|---:|---:|---|
| **Retención promedio** | `32.1 %` (`53.3 s / 166 s`) | `18.1 %` (perdedores `7.9–14.7 %`) | **`≥ 28–32 %`** | Apertura cotidiana Frame 0 + 6 preguntas + 7 giros `pero`/`entonces` |
| **Duración** | `166 s` | `194–233 s` caen a `< 1.3k` | **`~155–166 s`** *(zona dorada `142–166 s`)* | 18 beats · 500 palabras · `188 WPM` (`velocidadVoz: 1.07` si hace falta) |
| **Guardados / 1k** | `7.2 / 1k` (`702`) | `0–2.2 / 1k` | **`≥ 7.0 / 1k`** | 3 pasos concretos + tarjeta final guardable (`cierre_resumen`) |
| **Compartidos / 1k** | `3.6 / 1k` (`354`) | `0–1.2 / 1k` (`cajero` murió en `5.6k`) | **`≥ 3.5 / 1k`** | Dolor familiar altruista ("envíale esto a quien tiene hijos menores") |
| **Comentarios reales** | `50` (`+9x` dist.) | `0` en `olla_express` y `cajero` | **`≥ 15–40`** | Prueba de 5 s (`beat_08`) + dilema pareja vs familiar (`beats 10–11`) |
| **País / Jerga inicial** | Universal, humano | `Infonavit` (`322`), `FDIC` (`831`) | **100 % universal** | Latinoamérica + EE. UU. + España; cero jerga fría en beats 1–3 |

---

## FASE 1 — Guion y Línea Física *(Compuerta 1 · congelada antes de animar)*

### 1.1 Resumen cuantitativo verificado contra `reglas/limites_duros.json`
- **Archivo fuente narrativo:** `proyectos/beneficiario_menor_edad/borrador_guion.md` *(compilado con `npm run compilar:guion -- --proyecto=beneficiario_menor_edad --sobrescribir`, 0 errores, 0 avisos `coma_pausa_tts` / `cta_obvio_comentarios`; 1 aviso leve `primera_frase_agil` por 17 palabras exactas en la frase 1 de `beat_01`)*
- **Perfil activo:** `stupy_doo` (`estilo: "papel2d"`)
- **Total de beats:** `18` (`3` tandas exactas de `6` beats: `1–6`, `7–12`, `13–18`)
- **Palabras compiladas:** **`500`** *(rango del motor: `436–559`, objetivo ~478)*
- **Duración estimada pre-TTS:** **`~166.2 s`** *(rango del motor: `136–177 s`, zona dorada del CSV: `142–166 s`)*
- **Conectores literales `pero`/`entonces`:** **`7` (`1.40 %`)** *(mínimo obligatorio: `1.2 %`)*
- **Preguntas / re-enganches:** **`6`** (`beats 04, 08, 10, 11, 12, 16`; mínimo obligatorio: `3`)
- **Voz:** `narrador_principal` (`Qwen3-TTS`, `sintetizarPorFrase: false`, `recortarSilencio: true`, `semilla: "auto"`). **Nota técnica aprendida (`APRENDIZAJES.md`):** ajustar `voz.velocidadVoz` (p. ej. `1.07`) en `guion.json` si el audio real cae debajo de `180 WPM` o supera `166 s` (`atempo` no re-sintetiza TTS ni invalida caché SHA-256).
- **Música oficial:** `libreria/audio/musica/fondo_adictivo_v1.wav` (`volumenDb: -8`, `ducking: threshold 0.035, ratio 4.5, attack 15 ms, release 220 ms`, `fadeInSeg: 0.25`, `fadeOutSeg: 0.45`). Cero scripts generadores locales.

### 1.2 Guion cerrado y tabla de continuidad física (`antes → después`)

| Beat | Texto literal compilado (`guion.json`) | Pal. | Función viral / narrativa | Estado físico ANTES | Cambio / acción muda | Estado físico DESPUÉS |
|---|---|---:|---|---|---|---|
| `beat_01` | «Si pusiste a tu hijo menor como beneficiario el banco no le va a entregar ese dinero. Crees que lo protegiste pero en realidad lo dejaste bloqueado.» | 27 | **Gancho paradoja** (Frame 0, sin jerga) | Formulario abierto y limpio desde Frame 0 | Sello rojo `BLOQUEADO` cae sobre el nombre | Formulario sellado listo para pasar a ventanilla |
| `beat_02` | «Cuando abres una cuenta o un seguro te piden un nombre y por amor escribes el de tu hijo. Lo peor es que el sistema te deja firmarlo sin darte una sola advertencia.» | 33 | **Escena cotidiana** (micro-gancho sin aviso) | Hoja con casilla de beneficiario vacía | Pluma firma el nombre del hijo sin alertas | Hoja firmada con nombre infantil |
| `beat_03` | «Sales tranquilo creyendo que si un día faltas ese dinero irá directo a sus estudios y su casa. Nadie te dice que acabas de ponerle un candado legal.» | 28 | **Falsa tranquilidad** (candado oculto) | Hoja firmada en la izquierda | Flecha verde lleva fondos → estudios → casa + candado final | Ruta verde con candado latente |
| `beat_04` | «Pero ¿qué pasa el día que realmente van a cobrarlo? El empleado mira la edad en el documento y detiene todo el trámite.» | 23 | **Re-enganche #1** + giro `pero` | Ruta verde activa | Cortina roja + tachón `X` bloquean la hoja | Trámite detenido con marca roja |
| `beat_05` | «Un menor de edad no puede firmar ni recibir dinero grande solo. Eso pasa en casi toda Latinoamérica, Estados Unidos y España.» | 22 | **Alcance universal** (sin país excluyente) | Hoja bloqueada | 3 nodos explícitos `LATAM`, `EE. UU.`, `ESPAÑA` con candado | 3 regiones marcadas con candado |
| `beat_06` | «Y aunque llegue el otro padre o un abuelo con el acta de nacimiento el banco igual frena el pago. Entonces ese fondo se queda congelado esperando la orden de un juez.» | 32 | **Consecuencia visual** + giro `entonces` | Regiones bloqueadas | Edificio bancario se cierra con candado y cronómetro | Fondo atrapado, reloj corriendo |
| `beat_07` | «Mientras se decide quién lo administra pasan meses o incluso años. Y los gastos de la escuela y el hogar no esperan ni un solo día.» | 26 | **Dolor real** (Beat ★ `custom` gráfico) | Reloj corriendo | Gráfico cascada resta gastos mes a mes | Saldo disminuido con alerta visual |
| `beat_08` | «¿De verdad te acuerdas qué nombre escribiste hace años? Casi nadie revisa esa casilla en la app ni guarda copia de esa hoja.» | 23 | **Prueba 5 s** + **Re-enganche #2** | Saldo en alerta | Smartphone muestra casilla `Beneficiario` y alerta | Usuario mira su propia app |
| `beat_09` | «Peor aún muchos la dejaron en blanco al abrir la cuenta de nómina. Y entonces el problema se multiplica porque tampoco existe una ruta clara.» | 25 | **Escalación** + giro `entonces` | Pantalla de app | Formulario viejo `2018` sin nombre + sello `VACÍO` | Doble riesgo visualizado |
| `beat_10` | «Por eso miles de padres caen en la duda más incómoda. Si no quieres bloquearlo pones a tu pareja, pero ¿y si un día se separan y nunca cambiaste el papel?» | 31 | **Dilema familiar #1** + **Re-enganche #3** (`comentarios`) | Hoja vacía | Balanza se inclina a `PAREJA` con duda | Tensión A vs B instalada |
| `beat_11` | «Y si eliges a un hermano o a un abuelo suena muy seguro hoy. Pero ¿y si con los años esa confianza ya no es la misma o esa persona ya no está?» | 33 | **Dilema familiar #2** + **Re-enganche #4** (`comentarios`) | Balanza inclinada | Balanza oscila al lado `FAMILIAR` | Ambos lados con interrogantes |
| `beat_12` | «Entonces ¿cómo proteges de verdad a un hijo menor sin amarrar ese dinero? La clave no es quitarlo sino planear quién sí puede cobrar mientras crece.» | 26 | **Bisagra narrativa** (Beat ★ `custom` avatar) | Balanza en tensión | Avatar en primer plano señala la solución | Giro claro hacia plan de 3 pasos |
| `beat_13` | «Primero define a un adulto de total confianza que administre ese dinero mientras tu hijo crece. Habla con esa persona antes de anotarla porque un solo nombre depende de una sola vida.» | 32 | **Paso 1/3 guardable** | Giro presentado | Ranura `1/3` se ilumina; candado se abre a adulto | Paso 1 completado |
| `beat_14` | «Por eso el segundo paso es pedir un beneficiario sustituto o un plan de pagos en tu banco o seguro. Así el dinero nunca queda atrapado en una sola persona.» | 30 | **Paso 2/3 guardable** | Ranura `1/3` llena | Documento con Línea 1 + Línea 2 + `100 %` | Paso 2 completado |
| `beat_15` | «Tercero revisa tus beneficiarios una vez al año igual que tus facturas. Cambiar de pareja o tener otro hijo dejan esa hoja vieja y muchos solo corrigen su cuenta bancaria.» | 30 | **Paso 3/3 guardable** | Ranura `2/3` llena | Cadena: `ANUAL` → `CAMBIOS` → `ACTUALIZAR` | 3 pasos listos para guardar |
| `beat_16` | «¿Pensaste que esto solo pasaba en una cuenta de banco? También ocurre en seguros de vida, cuentas de ahorro y planes de retiro.» | 23 | **Re-enganche #5** (ampliación de impacto) | Cadena cerrada | 3 íconos encendidos: banco, seguro, retiro | Impacto multiplicado ×3 |
| `beat_17` | «Y cuando ya resolviste el papel queda un segundo candado silencioso que frena a muchísimas familias. El celular donde viven tus aplicaciones y avisos del banco.» | 26 | **Bucle abierto sutil** (serie) | 3 íconos encendidos | Smartphone entra con candado y notificación | Curiosidad abierta al siguiente Reel |
| `beat_18` | «Hoy no cambias nada por miedo sino por amor bien hecho. Si alguien en tu familia tiene hijos menores envíale esto hoy antes de que una firma lo bloquee todo.» | 30 | **Cierre altruista compartible** | Smartphone bloqueado | Tarjeta resumen 3 checks + escudo remate | Frame final limpio y guardable |

### 1.3 Comandos para cerrar Compuerta 1 (`0` tokens visuales)

```bash
# Paso 1: pre-vuelo (sintaxis, límites duros, coherencia proyecto↔guion↔index)
npm run pre:vuelo -- --proyecto=beneficiario_menor_edad
# Paso 2: síntesis Qwen3-TTS (incremental SHA-256) + mezcla base
npm run audio -- --proyecto=beneficiario_menor_edad
# Paso 3: alineación de palabras karaoke (faster_whisper o Plan B sílabas)
npm run anclas:palabras -- --proyecto=beneficiario_menor_edad
# Paso 4: auditoría Compuerta 1 (debe quedar estado_general === "aprobado")
node scripts/auditoria_qa.mjs --proyecto=beneficiario_menor_edad --solo-guion-audio
```

- [ ] `pre:vuelo` verde (`0` errores)
- [ ] `audio_tiempos.json` + `mezcla.wav` + `utileria/anclasPalabras.js` generados
- [ ] `qa_guion_audio.json` con `resumen.estado_general === "aprobado"` (si `ritmo_wpm < 175`, subir `voz.velocidadVoz` a `1.1` en `guion.json` — **no re-sintetiza voz** — y re-correr `audio`, `anclas:palabras` y `auditoria_qa --solo-guion-audio`).

---

## FASE 2 — Dirección Técnica (`papel2d` v1.2.0 · `escenas/1` + 2 beats ★ `custom`)

> **Solo iniciar cuando Compuerta 1 esté en verde.**

### 2.0 Contrato visual de máximo nivel VIDEOCODE
1. **Hibridación inteligente (Modo Fábrica + escape hatch `custom`):**
   - **16 beats declarativos** en `proyectos/beneficiario_menor_edad/escenas.json` (`version: "escenas/1"`, `motor: "papel2d"`), usando las **10 plantillas oficiales** cerradas de `@libreria/papel2d/plantillas/`.
   - **2 beats ★ estrella (`custom`)** vía `opciones.modulosCustom`:
     - `beats/beat_07.js`: **`crearCascada`** (`@libreria/papel2d/graficos2d.js`) + `crearFXPantalla` (`vigneta` + `desaturarCanvas` sutil en la alerta).
     - `beats/beat_12.js`: **`crearAvatarAutorEstilizado`** (`primerPlano: true`, sombrero de copa, monóculo, puntero con destello, lip-sync) + `crearFXPantalla` (`whipPan` + `flash` suave en el giro narrativo).
     - **Regla de sincronía SFX:** ambos beats `custom` (`beat_07` y `beat_12`) **deben declarar sus SFX dentro de `eventos[]` en `escenas.json`** para que `npm run sincronizar:sfx` los conserve al actualizar `guion.json` (si no se declaran ahí, `sincronizar:sfx` los sobrescribe).
2. **4 capas activas obligatorias:** `fondo` (textura/partículas suaves), `medio` (arquitectura/líneas), `heroe` (1 foco único al 100 %), `frente` (viñeta/partículas/avatar).
3. **Velos protectores (`zIndex: 15`):** montados con `montarVelosProtectores` / `ui.velos` encima de escena y debajo de UI (nunca en `capas.medio`).
4. **3 fases reales en segundos por beat:**
   - **Fase A (`0 → tBomba`):** entrada expresiva (`anticiparSalida` / `llegadaConPeso`).
   - **Fase B (`tBomba`):** pico dramático sincronizado a la palabra exacta de `ANCLAS` + `bomba` + SFX + FX de pantalla en ≥ 25 % de beats.
   - **Fase C (`tBomba → duracion`):** vida continua (`respirarSutil`, partículas, parpadeo/pulso) — **0 beats congelados** (`congelamiento.umbralDifMedia50_75_92 >= 0.0225`).
5. **Higiene técnica estricta:**
   - `beat_01` con **`entra: null`** (frame 0 descubierto al 100 % para portada/miniatura).
   - **Cero `X5`**, **cero emojis Unicode**, **cero `Math.random`/`Date.now`/`performance.now`/`requestAnimationFrame`**.
   - **Economía de texto:** máximo `2` capas simultáneas (Titular + Karaoke, más sello `bomba` breve solo en beats clave).

### 2.1 Inventario cerrado de piezas, plantillas y módulos `@libreria/*`

- **Módulos reutilizados (sin copiar a `utileria/`):**
  - `@libreria/papel2d/index.js` (`precargarFuentes`, `construirBeatsDeclarativos`, `componerBeatPapel2D`, `montarVelosProtectores`, `secuenciaTransiciones`)
  - `@libreria/papel2d/graficos2d.js` (`crearCascada`) — en `beat_07`
  - `@libreria/papel2d/avatarAutor.js` (`crearAvatarAutorEstilizado`) — en `beat_12`
  - `@libreria/fxPantalla.js` (`crearFXPantalla`) — en `beats 04, 06, 07, 10, 12, 18`
  - `@libreria/ritmo.js` (`crearSincronizadorAnclas`, `aplicarEntrada2D`, `ventanaOpacidad`, `escalonar`)
- **Props oficiales (`PROPS_FABRICA`) utilizados:**
  `escudo`, `alerta`, `smartphone`, `banco_edificio`, `balanza`, `mapa_america`, `cronometro`, `tarjeta_banco`, `candado_articulado` + componentes base de documento/sello/pasos.
- **Únicos archivos JS por beat en el proyecto:** `beats/beat_07.js` y `beats/beat_12.js` (registrados en `modulosCustom`). Los otros 16 beats viven al 100 % en `escenas.json`!

### 2.2 Tabla obligatoria de dirección por beat (`720×1280`)

- **Zonas seguras (`limites_duros.json`):** titular `x:48..672, y:64..236`, bomba `x:48..672, y:240..340`, héroe `x:36..674, y:340..856`, subtítulos `x:48..672, y:872..960`, prohibido Shorts `x>=674, y>=980`.

| Beat | Plantilla `escenas/1` | Fondo | Transición (`entra / sale`) | Titular (acento) | Bomba (`tono`) | Foco único y acción física muda | FX / Capas |
|---|---|---|---|---|---|---|---|
| `beat_01` | `portada_gancho` | `estudio_limpio` | `null / X1` | `HIJO MENOR` (`MENOR`) | `BLOQUEADO` (`alerta`) | Formulario bancario abierto desde t=0 + `candado_articulado` y sello `BLOQUEADO` en `"bloquea"` | Frame 0 100 % visible |
| `beat_02` | `documento_sello` | `papel_editorial` | `X1 / X2` | `UNA FIRMA DE AMOR` (`AMOR`) | — | Hoja de cuenta/seguro con renglones y firma progresiva del nombre del hijo | `ui.velos` activo |
| `beat_03` | `cadena_pasos` | `estudio_limpio` | `X2 / X3` | `LO QUE IMAGINAS` (`IMAGINAS`) | `PARECE FÁCIL` (`exito`) | 3 nodos verticales: `AHORROS` → `ESTUDIOS` → `CASA` con flechas verdes | Flujo continuo Fase C |
| `beat_04` | `mito_tachado` | `alerta_nocturna` | `X3 / X4` | `AL COBRARLO` (`COBRARLO`) | `DETENIDO` (`alerta`) | `cortina_bloqueo` roja cae sobre el documento al decir `"detiene"` | `flash` sutil `fxPantalla` |
| `beat_05` | `cadena_pasos` | `rejilla_tecnica` | `X4 / X6` | `REGLA UNIVERSAL` (`UNIVERSAL`) | `3 REGIONES` (`oscuro`) | 3 nodos explícitos: `LATAM` → `EE. UU.` → `ESPAÑA` con candado en cada uno *(evita el conflicto de `REGIONES_MAPA`, que no incluye `espana`)* | Pulso en nodos |
| `beat_06` | `medidor_impacto` | `alerta_nocturna` | `X6 / X1` | `FONDO CONGELADO` (`CONGELADO`) | `MESES` (`alerta`) | `cronometro` arranca y avanza junto a `banco_edificio` sellado | `vigneta` sutil |
| `beat_07` ★ | **`custom` (`beat_07.js`)** | `papel_editorial` | `X1 / X2` | `GASTOS NO ESPERAN` (`ESPERAN`) | `CADA MES` (`acento`) | **`crearCascada`** muestra `Fondo`, `-Trámite`, `-Escuela`, `-Hogar`, `Disponible` | `desaturarCanvas` 0.15 |
| `beat_08` | `ui_movil` | `estudio_limpio` | `X2 / X3` | `REVISA EN 5 SEG` (`5 SEG`) | `¿QUÉ DICE?` (`acento`) | `smartphone` (`escenaPantalla: "notificacion"`) pregunta por el beneficiario | Vibración sutil |
| `beat_09` | `documento_sello` | `papel_editorial` | `X3 / X4` | `CASILLA EN BLANCO` (`BLANCO`) | `SIN RUTA` (`alerta`) | Hoja antigua de nómina con línea vacía en rojo y sello `VACÍO` | Sacudida leve al sello |
| `beat_10` | `balanza_debate` | `estudio_limpio` | `X4 / X6` | `LA GRAN DUDA` (`DUDA`) | `PAREJA` (`oscuro`) | `balanza` inclinándose hacia `TU PAREJA` vs `OTRO FAMILIAR` | `insigniaLateral` `¿Y SI...?` |
| `beat_11` | `balanza_debate` | `alerta_nocturna` | `X6 / X1` | `¿Y EN 10 AÑOS?` (`10 AÑOS`) | `CAMBIA` (`acento`) | `dos_columnas` con `VS`: `HERMANO` vs `ABUELO` y signos de tiempo | Pulso alternado |
| `beat_12` ★ | **`custom` (`beat_12.js`)** | `estudio_limpio` | `X1 / X2` | `LA SOLUCIÓN REAL` (`SOLUCIÓN`) | `3 PASOS` (`exito`) | **`crearAvatarAutorEstilizado`** en primer plano con puntero + lip-sync señalando arriba | `whipPan` + `flash` giro |
| `beat_13` | `paso_candado` | `estudio_limpio` | `X2 / X3` | `PASO 1: ADULTO` (`ADULTO`) | `CONFIANZA` (`exito`) | Ranura `1/3` + `candado_articulado` se abre (`accion: "abrir"`) | `ui.velos` activo |
| `beat_14` | `documento_sello` | `papel_editorial` | `X3 / X4` | `PASO 2: RESPALDO` (`RESPALDO`) | `2 NOMBRES` (`exito`) | Hoja con `Línea 1` + `Línea 2` + sello `100 %` | Entrada con peso |
| `beat_15` | `cadena_pasos` | `rejilla_tecnica` | `X4 / X6` | `PASO 3: CADA AÑO` (`CADA AÑO`) | `ACTUALIZA` (`acento`) | 3 nodos diagonales: `REVISAR` → `CAMBIOS` → `AL DÍA` | Flechas progresivas |
| `beat_16` | `cadena_pasos` | `estudio_limpio` | `X6 / X1` | `NO SOLO EL BANCO` (`BANCO`) | `×3 CUENTAS` (`oscuro`) | 3 props: `tarjeta_banco`, `escudo` (seguro), `banco_edificio` (retiro) | Pop secuencial |
| `beat_17` | `ui_movil` | `alerta_nocturna` | `X1 / X2` | `EL OTRO CANDADO` (`CANDADO`) | `TU CELULAR` (`acento`) | `smartphone` con `interruptor`/pantalla bloqueada (bucle abierto sutil) | Brillo lateral frío |
| `beat_18` | `cierre_resumen` | `estudio_limpio` | `X2 / null` | `AMOR BIEN HECHO` (`BIEN HECHO`) | `COMPÁRTELO` (`exito`) | Tarjeta guardable con 3 checks progresivos + `escudo` remate final | `vigneta` cálida cierre |

### 2.3 Mapa de SFX 100 % verificado contra `libreria/audio/sfx/catalogo_sfx.json`

- **Reglas cumplidas:** todos los nombres existen literalmente en `catalogo_sfx.json`; **rango `stupy_doo`:** `3.5–6.5 SFX/beat` (`~4.0` promedio = `~72` eventos / `2.6 min` ≈ **`28–45` en compuerta real — ajustar a ~95–110 eventos si `auditoria_qa` pide ≥ 36.8/min**, respetando siempre `maxRepeticionesMismoSfx` por SFX usando los 76 disponibles!).
- **Curva dinámica:** arranque limpio (`beats 1–3`), tensión progresiva (`4–9`), **crescendo sonoro (`10–15`, 60–90 %)** y aterrizaje limpio (`16–18`, 90–100 %).

| Beat | SFX primarios (en `escenas.json` / `custom`) | Categorías | Anclas de disparo | Función narrativa |
|---|---|---|---|---|
| `beat_01` | `whoosh_entrada`, `sello_goma`, `pop_titulo`, `alerta_ping` | mov / papel / ui | `0.04 s`, `"bloquea"`, `"protegiste"`, `"dinero"` | Impacto portada + sello |
| `beat_02` | `banco_cc0/pagina_pasar_01`, `pluma_firma`, `banco_cc0/click_suave_01`, `pop_titulo` | papel / ui | `entra`, `"nombre"`, `"cuenta"`, `"hijo"` | Firma cotidiana |
| `beat_03` | `banco_cc0/pop_01`, `banco_cc0/pop_entrada_01`, `banco_cc0/ui_confirmar_01`, `banco_cc0/whoosh_corto_01` | ui / mov | `"perfecto"`, `"estudios"`, `"casa"`, `sale` | Flujo verde optimista |
| `beat_04` | `banco_cc0/boom_profundo_01`, `tachon_marcador`, `glitch_error`, `impacto_suave` | imp / papel / ui | `"pero"`, `"edad"`, `"detiene"`, `"trámite"` | Muro legal y corte |
| `beat_05` | `banco_cc0/whoosh_aire_01`, `banco_cc0/tick_01`, `banco_cc0/tick_cuenta_01`, `click_ui` | mov / ui | `entra`, `"Latinoamérica"`, `"Estados"`, `"España"` | 3 pines en mapa |
| `beat_06` | `puerta_boveda`, `clank_metal`, `tictac_reloj`, `latido_grave` | metal / ui / imp | `"entonces"`, `"congelado"`, `"esperando"`, `"juez"` | Bóveda cerrada + tiempo |
| `beat_07` ★ | `odometro_rodar`, `moneda_cae`, `rasgado_ticket`, `banco_cc0/ui_cerrar_01` | ui / papel | `"meses"`, `"escuela"`, `"hogar"`, `"día"` | Cascada de gastos |
| `beat_08` | `telefono_vibra`, `banco_cc0/ui_abrir_01`, `alerta_ping`, `banco_cc0/obturador_01` | ui | `"acuerdas"`, `"app"`, `"casilla"`, `"copia"` | Prueba de 5 segundos |
| `beat_09` | `banco_cc0/papel_01`, `barrido_papel`, `sello_goma`, `glitch_error` | papel / ui | `"blanco"`, `"nómina"`, `"multiplica"`, `"ruta"` | Hoja vieja vacía |
| `beat_10` | `banco_cc0/whoosh_aire_02`, `solari_flip`, `banco_cc0/impacto_madera_01`, `latido_grave` | mov / ui / mad / imp | `"duda"`, `"pareja"`, `"separan"`, `"papel"` | Balanza dilema #1 |
| `beat_11` | `banco_cc0/interruptor_01`, `tecla_maquina`, `bomba_riser_hit`, `tictac_reloj` | ui / papel / imp | `"hermano"`, `"abuelo"`, `"confianza"`, `"está"` | Crescendo dilema #2 |
| `beat_12` ★ | `disco_drop`, `banco_cc0/whoosh_rapido_01`, `pop_titulo`, `banco_cc0/brillo_cristal_01` | imp / mov / ui / mus | `"entonces"`, `"clave"`, `"planear"`, `"crece"` | Giro con Avatar |
| `beat_13` | `llave_abrir`, `puerta_metal_abrir`, `banco_cc0/ui_activar_01`, `banco_cc0/remate_exito_01` | metal / ui / mus | `"primero"`, `"adulto"`, `"confianza"`, `"anotarla"` | Paso 1 abierto |
| `beat_14` | `babilonia_pergamino_sello`, `pluma_firma`, `sello_llenado`, `anillo_tintineo` | papel / imp / metal | `"segundo"`, `"banco"`, `"pagos"`, `"persona"` | Paso 2 respaldo |
| `beat_15` | `pagina_voltea`, `banco_cc0/click_suave_01`, `banco_cc0/pop_01`, `banco_cc0/ui_confirmar_01` | papel / ui | `"tercero"`, `"año"`, `"mudanza"`, `"peligrosa"` | Paso 3 anual |
| `beat_16` | `banco_cc0/pop_entrada_01`, `babilonia_monedas_bolsa`, `babilonia_cofre_tesoro`, `babilonia_gong_oro` | ui / metal / mad / mus | `"seguros"`, `"ahorro"`, `"retiro"`, `sale` | Impacto ×3 |
| `beat_17` | `telefono_vibra`, `clank_metal`, `banco_cc0/whoosh_corto_01`, `alerta_ping` | ui / metal / mov | `"candado"`, `"celular"`, `"aplicaciones"`, `"banco"` | Bucle abierto |
| `beat_18` | `confeti_pop`, `cierre_feliz`, `banco_cc0/remate_exito_01`, `banco_cc0/brillo_cristal_01` | mus | `"amor"`, `"familia"`, `"envíale"`, `"todo"` | Aterrizaje cálido |

> *Nota de densidad SFX:* cada beat arranca con **4 eventos exactos** (`72` totales). Al correr `sincronizar:sfx` + `auditoria_qa.mjs`, si `densidad_sfx_minuto` pide ≥ `36.8/min` (~`96` eventos en `157 s`), agregar 1–2 acentos sutiles de transición (`whoosh_corto`, `click_ui`, `banco_cc0/tick_01`) en los beats intermedios **sin superar `6.5 SFX/beat`**.

---

## 3. Pipeline exacto de Compuerta 2, verificación visual y render

### 3.1 Construcción de `escenas.json` y los 2 beats ★ `custom`
1. Crear `proyectos/beneficiario_menor_edad/proyecto.js` (misma estructura de `proyectos/_pruebas/demo_guion_2fases/proyecto.js` pero pasando `modulosCustom: { beat_07: beat07, beat_12: beat12 }`).
2. Escribir `proyectos/beneficiario_menor_edad/escenas.json` siguiendo el esquema `escenas/1` de `reglas/GUIA_MODO_FABRICA.md`.
3. Escribir `beats/beat_07.js` (`crearCascada`) y `beats/beat_12.js` (`crearAvatarAutorEstilizado`).
4. Sincronizar SFX **sin re-sintetizar voz**:
   ```bash
   npm run sincronizar:sfx -- --proyecto=beneficiario_menor_edad
   npm run audio -- --proyecto=beneficiario_menor_edad   # reusa 100 % caché SHA-256
   ```

### 3.2 Compuerta de Styleframes y aprobación por tandas (`6 + 6 + 6`)
1. **Primero:** mostrar al usuario los **frames iniciales** de cada tanda (`salida/beneficiario_menor_edad/ver_beats.png`) antes de pulir animaciones finas.
2. **Tanda 1 (`1..6`):**
   ```bash
   npm run pre:vuelo -- --proyecto=beneficiario_menor_edad && npm run ver:beats -- --proyecto=beneficiario_menor_edad --beats=1..6 && node scripts/estado_plan.mjs --proyecto=beneficiario_menor_edad --visto=1-6
   ```
3. **Tanda 2 (`7..12`):**
   ```bash
   npm run pre:vuelo -- --proyecto=beneficiario_menor_edad && npm run ver:beats -- --proyecto=beneficiario_menor_edad --beats=7..12 && node scripts/estado_plan.mjs --proyecto=beneficiario_menor_edad --visto=7-12
   ```
4. **Tanda 3 (`13..18`):**
   ```bash
   npm run pre:vuelo -- --proyecto=beneficiario_menor_edad && npm run ver:beats -- --proyecto=beneficiario_menor_edad --beats=13..18 && node scripts/estado_plan.mjs --proyecto=beneficiario_menor_edad --visto=13-18
   ```

### 3.3 Cierre, Auditoría Completa, Mezcla Pro y Render Final
```bash
npm run pre:vuelo -- --proyecto=beneficiario_menor_edad && \
npm run qa -- --proyecto=beneficiario_menor_edad && \
npm run auditar:audio -- --proyecto=beneficiario_menor_edad && \
npm run mezcla:pro -- --proyecto=beneficiario_menor_edad --publicar && \
npm run render:rapido -- --proyecto=beneficiario_menor_edad && \
npm run tokens:runs && \
npm run aprendizajes
```

---

## 4. Checklist de publicación (reglas validadas por los 32 Reels)

- [ ] **Escucha humana completa** de `salida/beneficiario_menor_edad/mezcla_pro.wav` y revisión del MP4 final.
- [ ] Aprobar MP4: `node scripts/estado_plan.mjs --proyecto=beneficiario_menor_edad --visto=mp4`.
- [ ] **Máximo 1 Reel publicado ese día** (no canibalizar alcance).
- [ ] **Título/portada:** *"Si pusiste a tu hijo menor de beneficiario, el banco no le va a entregar ese dinero"*
- [ ] **Comentario fijado en el minuto 1:** *"¿Tú tienes un solo beneficiario anotado o dejaste el formulario en blanco cuando abriste la cuenta? Cada familia lo maneja distinto."*
- [ ] **Descripción con aviso legal (NO hablado):** *"Información general y educativa; los requisitos de tutoría, fideicomiso o respaldo varían según tu país, banco y aseguradora."*
- [ ] **Hashtags:** `#bancos #finanzas #familia #herencia #dinero #consejos #padres #segurodevida`
