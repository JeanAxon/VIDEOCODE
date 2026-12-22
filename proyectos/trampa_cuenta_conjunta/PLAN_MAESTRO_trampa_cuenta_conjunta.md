# PLAN MAESTRO EN 2 FASES VERIFICABLES — `trampa_cuenta_conjunta`

> **Plantilla canónica de producción en VIDEOCODE (`papel2d`, perfil `stupy_doo` · 20 beats).**
> **Fuente única de límites duros y perfiles:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json). El motor resuelve el perfil `stupy_doo` desde `guion.json` y `proyecto.json` y bloquea incumplimientos.
> **Catálogo cerrado de SFX:** [`libreria/audio/sfx/catalogo_sfx.json`](../../libreria/audio/sfx/catalogo_sfx.json).
> **Base empírica y revisión:** Reporte real de rendimiento Facebook Nov 19 – Dic 17, 2026 (32 Reels) + segunda opinión de `opencode/deepseek-v4.1-flash-free` sobre el reporte (`run_rqh4mp8310e409`) y sobre este plan (`run_rrc1yf7f22a3ff`, pizarrón `#50`, veredicto `APROBADO CON CAMBIOS` ya integrados).
> **Nota de supersesión:** este plan sustituye al borrador no ejecutado `proyectos/cuenta_conjunta_trampa/` (del 3/12, 0/9 pasos, sin `guion.json` ni `proyecto.json`), incorporando métricas reales de rendimiento, disciplina de presupuesto y triggers de conversación.
>
> **Reglas operativas obligatorias:**
> 1. **Contexto mínimo:** leer solo [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md) y [`reglas/limites_duros.json`](../../reglas/limites_duros.json). No leer `libreria/*.js` completos ni `utileria/anclasPalabras.js` completo.
> 2. **Dos fases estrictas:** **Fase 1 (Guion y Línea Física)** se congela y aprueba en Compuerta 1 (`0` tokens visuales) antes de abrir **Fase 2 (Dirección Técnica)** y escribir código de `beats/`.
> 3. **Presupuesto duro de producción:** tope máximo de **`≤ 600,000` tokens totales** y **`≤ 2` rondas de modificación** (`cajero_familiar_fallecido` logró 29.7 % retención y RPM $0.294 con 399k tokens y 0 rondas; el gasto extra en tokens tiene `r = 0.003` con vistas).
> 4. **Compuerta de Styleframes (obligatoria con el usuario):** antes de animar cada tanda, mostrar primero los **frames iniciales** para validar estética, legibilidad y metáfora visual.
> 5. **Candado real `--visto`:** `estado_plan.mjs --visto=A-B` exige evidencia vigente en `salida/trampa_cuenta_conjunta/ver_beats_meta.json` y este archivo `PLAN_MAESTRO_trampa_cuenta_conjunta.md` mantiene activas todas las compuertas en `mezcla:pro --publicar` y `render:rapido`.
> 6. **Escucha humana obligatoria antes de publicar:** reproducir completo `salida/trampa_cuenta_conjunta/mezcla_pro.wav` y revisar fotogramas clave del MP4 final.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 19/12/2026, 16:01:08)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=trampa_cuenta_conjunta` · Marca tandas revisadas con visión con `--visto=1-5`, `--visto=6-10`, `--visto=11-15`, `--visto=16-20`, `--visto=mp4`.

**Progreso:** **8/9 pasos listos** · **Gasto:** 1,326,371 tokens (estimados) · 143% más vs. `cuenta_congelada` (545,827)

### ▶ SIGUIENTE PASO: `C2.5` — QA completo + mezcla pro (`−14 LUFS`) + render MP4
```bash
npm run qa -- --proyecto=trampa_cuenta_conjunta && npm run mezcla:pro -- --proyecto=trampa_cuenta_conjunta --publicar && npm run render:rapido -- --proyecto=trampa_cuenta_conjunta && npm run tokens:runs
```

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 20 beats · música: fondo_adictivo_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 5/5 · Stupy Doo 73/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería | modo:papel2d · index:OK · proyecto.js:OK · utilería:3 · beats:20/20 |
| [x] | C2.1 | Tanda visual beats 1..5 + visión | revisado con visión (hash e212cecbf074) |
| [x] | C2.2 | Tanda visual beats 6..10 + visión | revisado con visión (hash b1c1acd616fd) |
| [x] | C2.3 | Tanda visual beats 11..15 + visión | revisado con visión (hash ff21d0ac1f32) |
| [x] | C2.4 | Tanda visual beats 16..20 + visión | revisado con visión (hash 3091797dc9b4) |
| [ ] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 14/18 (73/100) · mezcla_pro:OK · mp4:generado, falta --visto=mp4 |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Ficha editorial, tesis estratégica y perfil del motor

- **ID / Carpeta:** `trampa_cuenta_conjunta` · `proyectos/trampa_cuenta_conjunta/`
- **Título editorial:** *«Si pusiste a tu hijo o a tu pareja en tu cuenta del banco para evitar que se congele, abriste 3 trampas»*
- **Modo en `proyecto.json`:** `papel2d` (`@libreria/papel2d/index.js` — Papel 2D Cinético de estudio; se descarta `papel2d_custom`, que tuvo la mediana más baja del reporte: 1,106 vistas / 11.7 % retención)
- **Perfil en `guion.json`:** `stupy_doo` (`velocidadVoz: 1.12` — o ajustar entre `1.10–1.12` en Compuerta 1 sin re-sintetizar TTS —, paleta `pastel_claro` de bajo contraste para apuntar a `stupyScore >= 80`, objetivo `100/100`)
- **Resolución:** `720×1280` · `30 fps` · **Total: 20 beats**
- **Eje de cartera:** **70 % Bancos / Herencia / Legal familiar** (75.6 % de los ingresos del mes; RPM sin outlier $0.166 hasta $0.294). Secuela psicológica directa de `cuenta_congelada` (97,604 vistas, 32.1 % retención, $13.59, 354 compartidos) y `cajero_familiar_fallecido` (29.7 % retención, +1.5x, RPM $0.294): contradice el reflejo inmediato de la audiencia (*«entonces pongo a mi hijo o a mi pareja en mi cuenta»*).
- **Persona narrativa unificada:** todo el guion habla al **titular de la cuenta** (segunda persona consistente de `beat_01` a `beat_20`; el dilema de `beat_11` se formula en tercera persona como caso universal para no romper perspectiva).
- **Concepto visual rector:** *«La Libreta de Doble Firma»* — libreta bancaria física sobre escritorio pastel claro (`#F3EFE6`) con monto `$20,000` visible en el visual (no atado a una cifra verbal excluyente), dos llaves metálicas físicas (titular y familiar), lupa rayos X sobre las 3 casillas del contrato (`AUTORIZADO` / `CONJUNTA "Y"` / `CONJUNTA "O"`) y 3 candados verdes de salida.
- **Compuerta legal (`fuentes.md` obligatorio antes de `npm run audio`):** cero marcas bancarias reales, cero estadísticas inventadas; documentar en `fuentes.md` las reglas generales por jurisdicción de referencia (extinción del mandato/firma autorizada al fallecer el titular; cuenta mancomunada «Y» vs indistinta «O» incluyendo matiz de derecho de supervivencia en EE. UU. `[JTWROS — VERIFICAR]` frente a colación/masa hereditaria en LATAM `[VERIFICAR]`; embargabilidad de cuentas cotitulares por deudas de un cotitular `[VERIFICAR]`; beneficiarios directos / POD en México `[Art. 56 LIC — VERIFICAR]`, EE. UU. `[POD/ITF — VERIFICAR]` y régimen sucesorio en Ecuador/Colombia/Perú `[VERIFICAR]`). Aviso informativo explícito en `beat_18` y `beat_20`.

---

## FASE 1 — Guion y Línea Física *(se congela antes de TTS y código)*

> **Regla de congelamiento:** no se sintetiza audio definitivo ni se crea ningún archivo en `beats/` hasta cerrar `fuentes.md`, crear `proyecto.json` + `guion.json` + `index.html` y aprobar Compuerta 1 (`qa_guion_audio.json` con `estado_general === "aprobado"`, `0` tokens visuales).

### 1.1 Resumen cuantitativo verificado contra `reglas/limites_duros.json` y `scripts/auditoria_qa.mjs`
- **Perfil activo:** `stupy_doo`
- **Extensión exacta:** **20 beats** *(divisible por 5 → 4 tandas de 5 beats: `1-5`, `6-10`, `11-15`, `16-20`)*
- **Conteo real exacto de palabras:** `482` palabras *(rango del motor: `436–559`)*
- **Frases totales / promedio:** `36` frases (`28–50`) · `13.39` palabras/frase (`10.7–15.9`)
- **Gancho (`beat_01`):** `17` palabras (~`5.6 s` estimados incluyendo pausa, centro del rango `duracion_gancho` `3.2–6.9 s`) · cumple estructura literal `Si… pero… entonces…`, cubre «hijo o pareja» como el título y usa `entra: null` (portada 100 % visible en Frame 0)
- **Pausas calibradas para puerta dura `pausa_media`:** `pausaPreSeg: 0.17` + `pausaPostSeg: 0.23` = **`0.40 s` de media por beat** *(rango real de `auditoria_qa.mjs`: `pausa_media` `0.37–0.47 s`, `pausa_maxima <= 0.62 s`; omitir `duracionMinSeg` para no crear silencios muertos)*
- **Duración estimada pre-TTS (`velocidadVoz: 1.12`):** `~148.4 s` voz + `~8.0 s` pausas = **`~156 s`** *(rango `136–177 s`, punto dulce `145–170 s`)*
- **Ritmo proyectado:** **`~185 WPM`** *(dentro de `ritmo_wpm` `175–208` y palanca #2 Stupy Doo `>= 185`; si el TTS base queda más rápido o lento, ajustar solo `velocidadVoz` en `[0.98..1.12]` sin re-sintetizar)*
- **Conectores de giro literales (`pero` / `entonces`):** `12` ocurrencias (`2.49 % >= 1.2 %`)
- **Cierre ritual (`beat_20`):** incluye literal `Felicidades, ya puedes…` sin sobreprometer asesoría legal
- **Arquitectura anti-silencio (comentarios y compartidos sin provocar fuga temprana):**
  - **Disparador suave #1 (`beat_06`, ~segundo `36–43`):** una sola pregunta binaria rápida (`sí o no`, sin flecha que invite a salir del video).
  - **Disparador principal de comentarios (`beat_11`, ~segundo `74–82`):** dilema moral familiar con respuesta de 1 letra (`Comenta A o B`).
  - **Disparador explícito de compartidos protectores (`beat_19`, ~segundo `139–146`):** alineado al titular (*a quien pusiste en tu cuenta, antes de firmar*) + guardado para revisar el contrato.
- **Música oficial permitida:** `fondo_adictivo_v1` (`libreria/audio/musica/fondo_adictivo_v1.wav`; parámetros de `limites_duros.json`; cero scripts generadores locales)
- **Voz:** `narrador_principal`, `sintetizarPorFrase: true`.

### 1.2 Guion cerrado y tabla de estado físico (`antes → después`)

| Beat | Texto cerrado (oraciones completas) | Palabras | Estado físico ANTES | Cambio / acción en beat | Estado físico DESPUÉS |
|---|---|---:|---|---|---|
| `beat_01` | «Si pusiste a tu hijo o pareja en tu cuenta, pero firmaste mal, entonces abriste tres trampas.» | 17 | Escritorio pastel limpio con libreta bancaria cerrada y monto `$20,000` visible desde Frame 0 (`entra: null`) | Caen dos llaves sobre la libreta y se encienden 3 sellos de advertencia rojos | Libreta abierta en tensión con 3 ranuras de trampa marcadas |
| `beat_02` | «Mucha gente agrega un familiar en ventanilla para evitar que el banco congele el dinero. Pero no existe una sola forma de compartir una cuenta.» | 25 | Libreta abierta con 2 llaves y escudo azul aparente | El escudo se desliza y revela 3 casillas distintas en el contrato | Contrato desplegado con 3 casillas en blanco esperando foco |
| `beat_03` | «Todo cambia por una palabra diminuta en tu contrato: autorizado, mancomunado o indistinto. Esa casilla decide quién es realmente el dueño.» | 21 | Contrato con 3 casillas visibles | Lupa/rayos X ilumina una a una: `AUTORIZADO`, `MANCOMUNADO`, `INDISTINTO` | Las 3 etiquetas quedan fijas arriba como mapa de los siguientes beats |
| `beat_04` | «Primera trampa: la firma autorizada o tarjeta adicional. En vida puedes retirar efectivo sin problema, pero ese saldo jamás fue tuyo.» | 21 | Mapa de 3 casillas; se aísla casilla #1 `AUTORIZADO` | Tarjeta adicional expulsa billetes normalmente, pero la etiqueta de propiedad sigue atada solo al titular | Tarjeta adicional conectada por hilo fino al titular único |
| `beat_05` | «Una autorización es un mandato que muere al instante si fallece el titular. Si sacas dinero después, el banco o los herederos pueden reclamarlo.» | 24 | Tarjeta adicional atada por hilo al titular | El hilo se corta en seco, la tarjeta se congela en escarcha y cae sello `RECLAMO LEGAL` | Tarjeta adicional fracturada y bloqueada |
| `beat_06` | «Antes de la segunda trampa, dime rápido: ¿tu banco te deja poner beneficiario directo? Responde sí o no mientras ves el resto.» | 22 | Tarjeta bloqueada sale por corte limpio | Tarjeta binaria limpia `¿BENEFICIARIO DIRECTO? SÍ / NO` (sin flecha de salida) | Transición ágil hacia Trampa #2 sin romper el ritmo |
| `beat_07` | «Segunda trampa: la cuenta conjunta mancomunada, marcada con la letra Y. Ambos son titulares, pero el banco exige las dos firmas juntas.» | 22 | Libreta vuelve en giro 2D mostrando casilla #2 con gran letra `Y` | Candado doble con dos cerraduras que solo giran si ambas llaves entran a la vez | Bóveda con candado doble acoplado a dos llaves |
| `beat_08` | «Entonces llega el problema: si uno fallece o queda hospitalizado sin firmar, el otro ve la cuenta congelada igual que si estuviera solo.» | 23 | Candado doble con 2 llaves listas | Una llave se apaga; la otra gira en falso y la escarcha cubre toda la bóveda | Bóveda bloqueada con una sola llave impotente |
| `beat_09` | «Muchos piensan: entonces la abro con letra O para retirar solo. El cajero sí entrega el efectivo, pero ahí empieza el pleito familiar.» | 23 | Bóveda bloqueada gira hacia casilla con gran letra `O` | Llave única abre compuerta y salen billetes; detrás se enciende grieta roja entre siluetas familiares | Billetes retirados frente a una familia fracturada |
| `beat_10` | «Poder sacar el dinero no siempre borra los derechos de los demás herederos. Según tu país y el tipo de cuenta, ese saldo puede entrar a la herencia.» | 28 | Fajo de billetes en mano del cotitular | Balanza/expediente legal divide el fajo y jala la porción del titular hacia la caja `HERENCIA` | Saldo dividido bajo sello de sucesión (con matiz por país) |
| `beat_11` | «Aquí nace el dilema que rompe familias: si una madre puso a un solo hijo para cuidarla, ¿es solo suyo o de todos? Comenta A o B.» | 27 | Balanza con saldo partido en el centro | Balanza oscila entre `A) SOLO DEL CUIDADOR` y `B) TODOS LOS HERMANOS` en tensión abierta | Balanza en suspenso; corte seco a Trampa #3 |
| `beat_12` | «Pero falta la tercera trampa, y ocurre con los dos vivos. Al hacer cotitular a tu hijo o pareja, ante un juez ese saldo también puede contarse como suyo.» | 29 | Libreta intacta con ambas llaves activas (en vida) | Vista rayos X traza un puente legal directo uniendo ambos nombres sobre el mismo saldo | Cuenta unida por puente legal al patrimonio del cotitular |
| `beat_13` | «Entonces, si él pierde una demanda, debe impuestos o entra en un divorcio, un juez puede ordenar el embargo de la cuenta o de la parte que le corresponda.» | 29 | Puente legal uniendo cuenta y cotitular | Tres fichas de riesgo (`DEMANDA`, `FISCO`, `DIVORCIO`) caen y disparan sello rojo `EMBARGO` | Bóveda sellada por orden judicial de embargo |
| `beat_14` | «Aunque tú hayas ahorrado cada dólar durante treinta años, necesitarás abogado y estados de cuenta para demostrar que ese dinero era solo tuyo.» | 23 | Bóveda embargada con sello rojo | Se apilan hojas de estados de cuenta y un reloj gira mientras el saldo queda retenido tras rejas | Pila de trámites y reloj activo; tensión máxima |
| `beat_15` | «Todo por querer ahorrar un trámite simple en el banco. Pero entonces, ¿cómo proteges a tu familia sin perder el control en vida?» | 23 | Pila de trámites y bóveda embargada | Barrido limpio despeja el desorden y devuelve la libreta intacta al centro con 3 candados apagados | Libreta limpia lista para activar los 3 candados |
| `beat_16` | «Primer candado: pregunta por escrito si tu país permite beneficiarios con porcentaje. En vida, el beneficiario no puede retirar ni disponer de tu cuenta.» | 24 | Libreta con 3 candados; se enfoca Candado #1 | Pluma firma hoja `BENEFICIARIO 50% / 50%`; escudo verde bloquea acceso en vida | Candado #1 encendido en verde |
| `beat_17` | «Segundo candado: separa tus cuentas. Deja tus ahorros fuertes solo a tu nombre con beneficiario o testamento, y aparte una cuenta pequeña para emergencias.» | 24 | Candado #1 verde; se enfoca Candado #2 | La bóveda grande queda blindada a 1 nombre y al lado nace una caja pequeña operativa (`EMERGENCIAS`) | Dos cajas separadas claramente; Candado #2 encendido |
| `beat_18` | «Tercer candado: guarda una carpeta con bancos, tipo exacto de cuenta y beneficiarios vigentes. Recuerda que las leyes cambian según tu país y tu banco.» | 25 | Dos cajas ordenadas; se enfoca Candado #3 | Carpeta familiar física recibe 3 fichas claras (`BANCO`, `TIPO`, `BENEFICIARIOS`) + aviso por país | Carpeta cerrada y ordenada; los 3 candados en verde |
| `beat_19` | «Mándale este video hoy a quien pusiste en tu cuenta, antes de firmar en el banco. Guárdalo para revisar tu contrato con calma.» | 23 | Carpeta familiar ordenada sobre el escritorio | Avión de envío hacia el familiar + marcador de guardado sobre el contrato | Contrato marcado y compartido |
| `beat_20` | «Felicidades, ya puedes revisar tu contrato con estos tres candados sin abrir una bomba legal por error. Esto es informativo; confirma en tu banco y comenta A o B.» | 29 | Escritorio cálido con libreta blindada y carpeta familiar | Sello verde final `CONTRATO REVISADO` + los 3 candados brillan suavemente hasta el último frame | Estado final cálido, limpio y vivo (`respirarSutil`) |

### 1.3 Cierre obligatorio de Compuerta 1 (`0` tokens visuales)

Antes de pasar a Fase 2, crear `proyectos/trampa_cuenta_conjunta/fuentes.md`, `proyecto.json`, `guion.json` e `index.html`, y ejecutar:

```powershell
npm.cmd run pre:vuelo -- --proyecto=trampa_cuenta_conjunta
npm.cmd run audio -- --proyecto=trampa_cuenta_conjunta
npm.cmd run anclas:palabras -- --proyecto=trampa_cuenta_conjunta
node scripts/auditoria_qa.mjs --proyecto=trampa_cuenta_conjunta --solo-guion-audio
```

- [ ] `fuentes.md` cerrado con referencias verificadas por jurisdicción (EE. UU. hispano, México, Ecuador, Colombia, Perú).
- [ ] `pre:vuelo` sin errores de sintaxis, coherencia `proyecto.json ↔ guion.json ↔ index.html` ni SFX inexistentes.
- [ ] `qa_guion_audio.json` con `resumen.estado_general === "aprobado"` (`reglas_fallo === 0` y `reglas_alerta === 0`), verificando especialmente `pausa_media` (`0.37–0.47 s`), `duracion_gancho` (`3.2–6.9 s`), `ritmo_wpm` (`175–208`), `cortes_con_sfx` (`>= 50 %` con SFX en `enSeg <= 0.25` o `enProgreso <= 0.05`) y `formula_curva_sfx_crescendo` por deciles con los `enProgreso` reales.

---

## FASE 2 — Dirección Técnica *(aterrizada al motor `@libreria/papel2d`)*

> **Solo iniciar tras Compuerta 1 en verde.** Ningún beat puede inventar piezas fuera del inventario ni usar SFX ajenos a `libreria/audio/sfx/catalogo_sfx.json`.

### 2.0 Contrato verificable de dirección visual
1. **Base Papel 2D Cinético de estudio (`@libreria/papel2d/index.js`):** ilustraciones SVG limpias e icónicas con un **máximo de `2–3` elementos activos por beat** y **4 capas activas** (`fondo`, `medio`, `heroe`, `frente`). **Cero Three.js.**
2. **Paleta y contraste Stupy Doo (`modo_visual: "pastel_claro"`):** fondo papel crema cálido `#F3EFE6` con transición controlada a hielo suave `#E7EFF5` en congelamiento (`beats 05, 08`) y coral suave `#F6E9E6` en embargo (`beats 13–14`), manteniendo contraste `<= 0.25` y brillo alto (`~0.75–0.82`).
3. **Progresión espacial obligatoria:**
   - **Frame 0 (Ancla cotidiana):** libreta bancaria física (`$20,000`) + dos llaves sobre escritorio claro (`entra: null`).
   - **Puente espacial (rayos X):** lupa translúcida sobre el contrato (`beats 03–05`, `07–08`, `10`, `12`) revelando el vínculo legal invisible.
   - **Retorno a lo sólido:** vuelta al escritorio con carpeta familiar y dos cuentas separadas (`beats 15–20`).
4. **Economía de texto:** máximo **`2` capas de texto simultáneas** (`Titular` + `Karaoke`, más sello `bomba` breve solo en beats clave `01, 05, 08, 11, 13, 16, 20`). Prohibido fabricar micro-tarjetas HUD de relleno.
5. **Higiene técnica `@libreria/papel2d`:** velos protectores (`montarVelosProtectores`, `zIndex: 15`), curvas deterministas (`anticiparSalida`, `llegadaConPeso`, `respirarSutil`), cero APIs no deterministas, cero transición `X5`, y `>= 25 %` de beats con `crearFXPantalla` en `tBomba`.

### 2.1 Inventario cerrado de piezas y utilería (máximo 1–2 archivos propios en `utileria/`)
- **Módulos `@libreria/*` reutilizados:** `@libreria/papel2d/index.js` (fondo de 4 capas, velos, texto cinético, subtítulos karaoke, `crearFXPantalla`, transiciones `X1–X4/X6`, `precargarFuentes`).
- **Archivo propio compacto (`utileria/escenaConjunta.js`, arquitectura equivalente a `cajero_familiar_fallecido/utileria/escenaCajero.js` para respetar el tope `≤ 600k` tokens):**

| ID pieza / escena | Tipo | Existe desde | Escenas donde actúa | Notas de estado / rayos X |
|---|---|---|---|---|
| `libreta_doble_firma` | SVG 2D | `beat_01` (Frame 0) | `exterior`, `rayos_x`, `resumen` | Carcasa bancaria + visor visual `$20,000` + ranuras de 3 candados |
| `par_llaves_firma` | SVG 2D | `beat_01` (Frame 0) | `exterior`, `rayos_x`, `metafora` | Llave Titular (dorada) y Llave Familiar (azul) |
| `contrato_casillas` | SVG 2D | `beat_02` | `exterior`, `rayos_x` | 3 casillas animables (`AUTORIZADO`, `Y`, `O`) con lupa rayos X |
| `boveda_candado` | SVG 2D | `beat_07` | `rayos_x`, `macro`, `resumen` | Bóveda con candado simple/doble, capa de escarcha y sello `EMBARGO` |
| `balanza_herencia` | SVG 2D | `beat_10` | `rayos_x`, `metafora` | Balanza 2D articulada para división hereditaria y dilema `A vs B` |
| `tarjeta_encuesta_si_no` | SVG 2D | `beat_06` | `metafora` | Tarjeta limpia `¿BENEFICIARIO DIRECTO? SÍ / NO` (sin flecha de fuga) |
| `carpeta_familiar` | SVG 2D | `beat_17` | `resumen`, `exterior` | Bóveda ahorros + caja emergencias + carpeta con fichas y avión de envío |

### 2.2 Tabla de dirección por beat (`720×1280` · zonas seguras de `limites_duros.json`)
- **Zonas seguras:** titular `y: 64..236`, bomba `y: 240..340` *(solo clave)*, héroe `x: 36..674, y: 340..856`, subtítulos `y: 872..960`, prohibido Shorts `x >= 674, y >= 980`.

| Beat | Escena | Foco único (`100 %`; resto tenue) | Transición | Acción física muda (`1 s` sin audio: entra → cambia → sale) | Ritmo (Fase A / B `tBomba` / C viva) | FX / Capas seguras |
|---|---|---|---|---|---|---|
| `beat_01` | `exterior` | `libreta_doble_firma` + `$20,000` | `corte` (`entra: null`) | Libreta visible en Frame 0 → caen 2 llaves → brotan 3 sellos de trampa | Entrada inmediata + golpe en `tBomba` + pulso continuo | `crearFXPantalla` (shake) · Titular + Bomba + Karaoke |
| `beat_02` | `exterior` | `contrato_casillas` | `match_cut` | Escudo azul se desliza → aparece contrato con 3 casillas vacías | `llegadaConPeso` + revelado suave + `respirarSutil` | Titular + Karaoke |
| `beat_03` | `rayos_x` | Lupa sobre 3 casillas | `rayos_x` | Lupa recorre `AUTORIZADO` → `MANCOMUNADO` → `INDISTINTO` | Barrido secuencial sincronizado a anclas de palabra | Titular + Karaoke |
| `beat_04` | `rayos_x` | Casilla `AUTORIZADO` + billetes | `corte` | Tarjeta saca billetes → hilo fino muestra que dueño sigue siendo titular | Flujo rítmico + resalte del vínculo | Titular + Karaoke |
| `beat_05` | `rayos_x` | Hilo roto + tarjeta congelada | `match_cut` | Hilo se rompe en `tBomba` → escarcha cubre tarjeta + sello `RECLAMO` | Anticipación + corte seco + partículas de hielo | `crearFXPantalla` (flash frío) · Titular + Bomba + Karaoke |
| `beat_06` | `metafora` | `tarjeta_encuesta_si_no` | `corte` | Entra tarjeta limpia `SÍ / NO` con pulso breve; sin flecha de salida | Ritmo ágil + corte limpio hacia Trampa #2 | Titular + Karaoke *(Disparador #1)* |
| `beat_07` | `rayos_x` | `boveda_candado` letra `Y` | `giro_2d` | Bóveda gira y muestra gran `Y` + doble cerradura con 2 llaves | Giro 2D + encaje metálico + respiración | Titular + Karaoke |
| `beat_08` | `rayos_x` | Llave apagada + bóveda helada | `match_cut` | Una llave se apaga → la otra gira sin abrir → hielo sella la bóveda | Intento fallido en `tBomba` + congelamiento progresivo | `crearFXPantalla` (shake) · Titular + Bomba + Karaoke |
| `beat_09` | `metafora` | Letra `O` + billetes + grieta | `corte` | Llave abre bóveda `O` → salen billetes → grieta roja parte siluetas | Salida rápida + quiebre en `tBomba` | `crearFXPantalla` (grieta) · Titular + Karaoke |
| `beat_10` | `rayos_x` | `balanza_herencia` | `match_cut` | Fajo de billetes pasa a balanza → porción del titular cae a `HERENCIA` | Peso físico de balanza + oscilación amortiguada | Titular + Karaoke |
| `beat_11` | `metafora` | Dilema `A vs B` | `corte` | Balanza oscila entre `A) SOLO CUIDADOR` y `B) TODOS` con sello `A o B` | Tensión pendular continua hasta fin del beat | `crearFXPantalla` (pulso) · Titular + Bomba + Karaoke *(Disparador #2)* |
| `beat_12` | `rayos_x` | Puente legal en vida | `rayos_x` | Dos llaves vivas conectan con puente luminoso hacia el mismo saldo | Apertura rayos X + trazo del puente | Titular + Karaoke |
| `beat_13` | `macro` | `boveda_candado` embargada | `match_cut` | Caen fichas `DEMANDA / FISCO / DIVORCIO` → sello rojo `EMBARGO` | Impacto pesado en `tBomba` + vibración | `crearFXPantalla` (shake fuerte) · Titular + Bomba + Karaoke |
| `beat_14` | `macro` | Estados de cuenta + reloj | `corte` | Hojas se apilan frente a rejas de la bóveda mientras gira el reloj | Acumulación rítmica + tic-tac continuo | Titular + Karaoke |
| `beat_15` | `exterior` | `libreta_doble_firma` despejada | `giro_2d` | Barrido limpia trámites → libreta vuelve al centro con 3 candados | Transición liberadora + cambio de luz cálida | Titular + Karaoke |
| `beat_16` | `resumen` | Candado #1 `BENEFICIARIO` | `match_cut` | Pluma marca `50% / 50%` → escudo verde bloquea acceso en vida | Trazo limpio + rebote en `tBomba` + brillo | `crearFXPantalla` (destello) · Titular + Bomba + Karaoke |
| `beat_17` | `resumen` | Candado #2 `DOS CUENTAS` | `corte` | Bóveda grande blindada a 1 nombre + caja pequeña `EMERGENCIAS` aparte | Separación clara izquierda/derecha + asentamiento | Titular + Karaoke |
| `beat_18` | `resumen` | Candado #3 `carpeta_familiar` | `match_cut` | Tres fichas (`BANCO`, `TIPO`, `BENEFICIARIOS`) entran ordenadas en carpeta | Inserción secuencial + los 3 candados en verde | Titular + Karaoke |
| `beat_19` | `exterior` | Carpeta + avión de envío | `corte` | Avión de papel despega hacia el familiar + ícono de guardado | Trayectoria curva fluida + resalte de guardado | Titular + Karaoke *(Disparador Compartidos)* |
| `beat_20` | `exterior` | Libreta blindada + sello verde | `match_cut` | Sello `CONTRATO REVISADO` cae suave → brillo cálido y respiración viva | Cierre resolutivo + `respirarSutil` hasta `duracion` | `crearFXPantalla` (brillo) · Titular + Bomba + Karaoke |

### 2.3 Mapa de SFX verificado contra `libreria/audio/sfx/catalogo_sfx.json`
- **Totales verificados:** `103` SFX (`5.15 SFX/beat` · `~39.5 SFX/min`), **103/103 existen en catálogo**, máximo **`3` repeticiones** (`<= 4` y `<= 15 %` de beats), y **curva crescendo por deciles verificada** (`8.0` inicio → `12.67` clímax, ratio `1.58×` → aterrizaje `8.0`, `63 %` del clímax).
- **Regla mecánica de `guion.json` para `cortes_con_sfx`:** al menos `14/20` beats (`>= 50 %`) llevarán su primer SFX de transición anclado a `enSeg <= 0.20` (`enProgreso <= 0.04`), y el resto anclado a momentos narrativos reales (cero escalera uniforme).

| Beat | Cantidad | SFX exactos en `catalogo_sfx.json` | Rol editorial |
|---|---:|---|---|
| `beat_01` | 4 | `whoosh_entrada`, `puerta_boveda`, `moneda_cae`, `latido_grave` | Apertura en corte (`0.05 s`), `$20k` y tensión inicial |
| `beat_02` | 4 | `banco_cc0/whoosh_aire_01`, `banco_cc0/papel_01`, `pluma_firma`, `banco_cc0/pop_01` | Escudo falso y despliegue de contrato |
| `beat_03` | 4 | `banco_cc0/pagina_pasar_01`, `banco_cc0/click_suave_01`, `tachon_marcador`, `alerta_ping` | Lupa sobre las 3 palabras clave |
| `beat_04` | 4 | `banco_cc0/whoosh_corto_01`, `banco_cc0/ui_abrir_01`, `click_ui`, `sello_goma` | Trampa 1: firma autorizada |
| `beat_05` | 5 | `banco_cc0/whoosh_aire_02`, `hielo_crujir`, `glitch_error`, `banco_cc0/tick_01`, `rasgado_ticket` | Extinción del mandato y bloqueo |
| `beat_06` | 5 | `banco_cc0/pop_entrada_01`, `telefono_vibra`, `banco_cc0/ui_activar_01`, `banco_cc0/tick_cuenta_01`, `pop_titulo` | Pregunta binaria rápida (disparador #1) |
| `beat_07` | 5 | `banco_cc0/whoosh_rapido_01`, `llave_abrir`, `clank_metal`, `sello_llenado`, `banco_cc0/impacto_madera_01` | Trampa 2: cuenta «Y» con doble llave |
| `beat_08` | 5 | `escoba_barrido`, `puerta_golpe_cara`, `succion_boveda`, `banco_cc0/ui_cerrar_01`, `hielo_crujir` | Congelamiento por falta de 2ª firma |
| `beat_09` | 5 | `whoosh_corto`, `odometro_rodar`, `banco_cc0/obturador_01`, `bomba_riser_hit`, `rasgado_ticket` | Retiro en «O» y estallido familiar |
| `beat_10` | 5 | `barrido_papel`, `babilonia_pergamino_sello`, `banco_cc0/impacto_madera_01`, `tictac_reloj`, `anillo_tintineo` | Balanza y masa hereditaria |
| `beat_11` | 5 | `banco_cc0/whoosh_aire_01`, `banco_cc0/boom_profundo_01`, `babilonia_vidrio_roto`, `solari_flip`, `banco_cc0/interruptor_01` | Dilema moral familiar `A o B` (disparador #2) |
| `beat_12` | 6 | `whoosh_entrada`, `puerta_metal_abrir`, `babilonia_gong_oro`, `impacto_suave`, `tecla_maquina`, `latido_grave` | Clímax: Trampa 3 en vida (puente patrimonial) |
| `beat_13` | 6 | `banco_cc0/whoosh_rapido_01`, `disco_drop`, `clank_metal`, `sello_goma`, `glitch_error`, `hielo_crujir` | Demanda, fisco, divorcio y sello de embargo |
| `beat_14` | 7 | `pagina_voltea`, `babilonia_monedas_bolsa`, `succion_vacio`, `banco_cc0/remate_gong_01`, `tachon_marcador`, `tictac_reloj`, `banco_cc0/tick_01` | Pila de estados de cuenta y reloj legal |
| `beat_15` | 6 | `escoba_barrido`, `banco_cc0/boom_profundo_01`, `llave_abrir`, `banco_cc0/brillo_cristal_01`, `pop_titulo`, `banco_cc0/ui_abrir_01` | Giro a la salida segura (3 candados) |
| `beat_16` | 7 | `banco_cc0/whoosh_corto_01`, `pluma_firma`, `banco_cc0/ui_confirmar_01`, `sello_llenado`, `banco_cc0/brillo_cristal_01`, `moneda_cae`, `banco_cc0/click_suave_01` | Candado 1: beneficiario con porcentaje |
| `beat_17` | 6 | `whoosh_corto`, `babilonia_cofre_tesoro`, `banco_cc0/ui_activar_01`, `cimientos_subir`, `banco_cc0/remate_exito_01`, `banco_cc0/pop_01` | Candado 2: separación de dos cuentas |
| `beat_18` | 6 | `banco_cc0/papel_01`, `banco_cc0/pagina_pasar_01`, `banco_cc0/ui_confirmar_01`, `impacto_suave`, `babilonia_pergamino_sello`, `alerta_ping` | Candado 3: carpeta familiar y matiz por país |
| `beat_19` | 4 | `banco_cc0/whoosh_aire_02`, `telefono_vibra`, `banco_cc0/pop_entrada_01`, `banco_cc0/remate_exito_01` | Aterrizaje: reenvío protector y guardado |
| `beat_20` | 4 | `cierre_feliz`, `confeti_pop`, `banco_cc0/brillo_cristal_01`, `banco_cc0/remate_exito_01` | Cierre ritual cálido y protegido |

### 2.4 Producción por tandas, Compuerta de Styleframes y control de presupuesto

```powershell
npm.cmd run esqueleto:beat -- --proyecto=trampa_cuenta_conjunta --modo=papel2d --todos
```

1. **Compuerta de Styleframes (obligatoria antes de animar):** generar primero el frame inicial de `beat_01` (ancla escritorio + libreta `$20,000`), `beat_06` (encuesta `SÍ / NO`), `beat_13` (embargo) y `beat_17` (dos cuentas) y mostrar al usuario para aprobar estética, contraste `pastel_claro` y legibilidad antes de animar las 4 tandas.
2. **Tandas exactas de 5 beats (`1-5`, `6-10`, `11-15`, `16-20`):** tras cada tanda correr `pre:vuelo` + `ver:beats`, abrir visualmente `salida/trampa_cuenta_conjunta/ver_beats.png` y aprobar con `estado_plan.mjs --visto=A-B`.
3. **Control de presupuesto:** si el gasto supera `450k` tokens antes de terminar la tanda 3, congelar adornos secundarios y priorizar cierre limpio dentro de `≤ 600k` tokens y `≤ 2` rondas.

---

## 3. Cierre técnico, Mezcla Pro y Render Final

```powershell
npm.cmd run pre:vuelo -- --proyecto=trampa_cuenta_conjunta
npm.cmd run qa -- --proyecto=trampa_cuenta_conjunta
npm.cmd run auditar:audio -- --proyecto=trampa_cuenta_conjunta
npm.cmd run mezcla:pro -- --proyecto=trampa_cuenta_conjunta --publicar
npm.cmd run render:rapido -- --proyecto=trampa_cuenta_conjunta
npm.cmd run tokens:runs
npm.cmd run aprendizajes
```

- [ ] Revisar visualmente hoja de contacto y cortes clave del MP4 final (cero congelamientos, cero solapes).
- [ ] Escucha humana completa de `salida/trampa_cuenta_conjunta/mezcla_pro.wav` y `salida/trampa_cuenta_conjunta/trampa_cuenta_conjunta.mp4`.
- [ ] Confirmar con `node scripts/estado_plan.mjs --proyecto=trampa_cuenta_conjunta --visto=mp4`.

---

## 4. Plan de publicación, anti-fatiga, comentarios y medición (24 h / 48 h)

- **Compuerta anti-fatiga (recomendación crítica de DeepSeek):** esperar **48–72 h** de lectura de `cuenta_congelada_v2` (publicado el `17/12 05:30`, 181 vistas / `-1.6x` en sus primeras 5 h) antes de publicar este Reel, intercalando al menos 1 video de otra familia (p. ej. `transferencia_equivocada_v2` o ingeniería práctica). Si `cuenta_congelada_v2` no remonta a las 48–72 h, abrir el copy y portada enfatizando la **Trampa 3 en vida (embargo/divorcio del cotitular)** para desmarcarlo de «fallecimiento».
- **Cadencia y horario:** publicar como **único Reel del día** (máx. 1/día, 0 madrugada) entre **`09:00–10:00 AM`**.
- **Copy corto directo (sin muros de texto detrás de «Ver más»):**
  > `Si pusiste a tu hijo o pareja en tu cuenta del banco, abriste 3 trampas que nadie te explica.`
  > `#bancos #finanzas #herencia #dinero #familia #consejos`
- **Comentario fijado #1 del creador (publicar a los 60 s; la 1.ª línea funciona sola sin truncarse):**
  > `Pregunta seria 👇 Si una mamá puso a UN solo hijo en su cuenta para cuidarla, ¿es de él (A) o se reparte entre todos los hermanos (B)?`
  *(Seguimiento en respuesta del creador: «Y cuéntame: en tu país el banco deja poner beneficiario directo?»)*
- **Protocolo de medición estandarizado (24 h y 48 h):**
  - Registrar snapshot fijo a **24 h** y **48 h** (`vistas`, `avgSec`, `% retención`, `comentarios`, `guardados`, `compartidos`, `ingresos`, `RPM`, `distribución`, `tokens / 1k vistas`) antes de juzgar o lanzar otro video del mismo subnicho.
- **Criterios de éxito a 48 h:**
  - Tiempo promedio visto **`≥ 37 s`** y retención **`≥ 24 %`** (umbral real de distribución `+x`).
  - Participación activa: **`≥ 10` comentarios**, **`≥ 0.30 %` guardados**, **`≥ 0.15 %` compartidos**.
  - Economía y eficiencia: **`≥ 3,000` vistas**, **RPM `≥ $0.15`**, costo de producción **`≤ 600k` tokens**.
