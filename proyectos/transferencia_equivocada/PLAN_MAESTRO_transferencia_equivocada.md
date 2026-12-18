# PLAN MAESTRO VIRAL EN 2 FASES — `transferencia_equivocada`

> **«Qué pasa si envías una transferencia a la cuenta equivocada (y cómo recuperar tu dinero)»**
>
> **Motor:** VIDEOCODE · Papel 2D Cinético de Estudio (`@libreria/papel2d/index.js`)
> **Formato:** `720×1280` (render maestro `1080×1920` @ 30 fps) · Vertical `9:16` · **21 beats** (~488 palabras)
> **Estructura:** **Analogía Visual («El buzón con cerradura ajena») + 4 Pasos Numerados + Prevención**
> **Fuente única de límites duros:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json). No se hardcodean valores contradictorios; el motor valida y bloquea automáticamente contra ese archivo.
>
> **Reglas operativas obligatorias (cumplidas por el motor):**
> 1. **Lee SOLO [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md)** y [`reglas/limites_duros.json`](../../reglas/limites_duros.json). No leas archivos fuente de `libreria/` ni de proyectos viejos.
> 2. **Compuerta 1 en verde antes de tocar archivos visuales (`0` tokens visuales):** `pre:vuelo` valida `guion.json` contra `reglas/limites_duros.json` (`velocidadVoz` en `[voz.velocidadMin..voz.velocidadMax]`, objetivo `voz.velocidadObjetivo`; música oficial permitida; ducking y fades; micro-segmentos `segmentos` validados contra `libreria/audio/actuaciones.json`) y `auditoria_qa.mjs --solo-guion-audio` valida guion + audio + subtítulos karaoke + `audio_wpm_sin_aceleracion`. **Compuerta 1 verde = `qa_guion_audio.json` `resumen.estado_general==="aprobado"`.** El motor bloquea `mezcla:pro --publicar` y `render` si falta Compuerta 1 en verde.
> 3. **Sin atajos ni beats estáticos:** cada beat debe tener **4 capas activas** (`fondo`, `medio`, `heroe`, `frente`), **3 fases reales en segundos** (`Fase A` planteamiento vivo, `Fase B` transformación física en `tBomba` + `crearFXPantalla` en beats clave, `Fase C` vida continua hasta `duracion`), determinismo puro (`hash01`, cero `Math.random`/`Date.now`/CSS `transition`/emojis Unicode/`X5`) y respeto estricto a zonas seguras (`reglas/limites_duros.json`). En `beat_01` se usa `entra: null` (sin iris negro `X6_INICIAL` cubriendo el frame 0).
> 4. **Producción gráfica repartida en agentes por tanda:** primero se construye la utilería SVG articulada compartida (`utileria/buzon.js`), y luego se despachan **4 subagentes especializados** (uno por tanda, con propiedad exclusiva de sus archivos `beats/beat_XX.js`) para mantener máximo nivel de detalle gráfico sin saturar el contexto.
> 5. **Estado vivo automático y verificación visual real:** cada tanda cierra con `pre:vuelo` + `ver:beats` + inspección visual de `salida/transferencia_equivocada/ver_beats.png` + `estado_plan.mjs --visto=A-B` (que rechaza automáticamente si el detector de congelamiento 50/75/92 % detecta un beat estático).
> 6. **Escucha humana obligatoria antes de publicar:** `npm run auditar:audio` valida LUFS, True Peak, ducking, WPM y karaoke, pero **NO sustituye la escucha humana completa** de `salida/transferencia_equivocada/mezcla_pro.wav` y del MP4 final.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 6/12/2026, 10:28:26)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=transferencia_equivocada` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=19-21`, `--visto=mp4`.

**Progreso:** **8/9 pasos listos** · **Gasto:** 557,239 tokens (estimados) · 2% más vs. `cuenta_congelada` (545,827)

### ▶ SIGUIENTE PASO: `C2.5` — QA completo + mezcla pro (`−14 LUFS`) + render MP4
```bash
npm run qa -- --proyecto=transferencia_equivocada && npm run mezcla:pro -- --proyecto=transferencia_equivocada --publicar && npm run render:rapido -- --proyecto=transferencia_equivocada && npm run tokens:runs
```

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 21 beats · música: stupy_doo_audio_1_original |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 7/7 · Stupy Doo 36/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:OK · proyecto.js:OK · utilería:1 · beats:21/21 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash 896b93ee5032) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash e4b6b4ca7605) |
| [x] | C2.3 | Tanda visual beats 13..18 + visión | revisado con visión (hash 9d68e9c709cb) |
| [x] | C2.4 | Tanda visual beats 19..21 + visión | revisado con visión (hash 660951f2990e) |
| [ ] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 12/12 (65/100) · mezcla_pro:OK · mp4:generado, falta --visto=mp4 |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Ficha editorial y concepto visual rector

- **ID / Carpeta:** `transferencia_equivocada` · `proyectos/transferencia_equivocada/`
- **Concepto visual rector:** *«El buzón con cerradura ajena»* — una transferencia bancaria enviada es como meter un sobre con efectivo en el buzón metálico de otro edificio: el banco fue el cartero, **pero** en cuanto el sobre cruza la ranura, solo el dueño de ese buzón tiene la llave.
- **Rigor editorial:** español neutro panhispánico, cero marcas bancarias reales (siempre `"TU BANCO"` / `"APP BANCARIA"`), cero cifras o plazos inventados sin fuente; contenido informativo y educativo (no constituye asesoría legal ni financiera).
- **Límites técnicos (voz, música permitida, ducking, fades, zonas seguras, congelamiento):** ver [`reglas/limites_duros.json`](../../reglas/limites_duros.json).

---

## 1. Compuerta 1 — Guion, Actuación Vocal, SFX y QA (0 tokens visuales)

### 1.1 Configuración de audio (`guion.json`)
- **Voz:** `narrador_principal` (`Qwen/Qwen3-TTS-12Hz-0.6B-Base`), `velocidadVoz: 1.1` (objetivo `voz.velocidadObjetivo`), **sin `duracionMinSeg`** (evita silencios muertos al final de cada beat).
- **Pausas por beat:** `pausaPreSeg: 0.08`, `pausaPostSeg: 0.32` (media `0.40 s`, dentro del rango del motor; `0.36 s` en cierre).
- **Actuación vocal por micro-segmentos (`segmentos`):** usa exclusivamente los presets de [`libreria/audio/actuaciones.json`](../../libreria/audio/actuaciones.json) (`normal`, `golpe_seco`, `quejumbroso`, `burlon`, `lista_rapida`) con `pausaPostSeg` en `[0..0.10]` s para dar peso a palabras clave y giros sin romper la concatenación exacta con `beat.texto`.
- **Música oficial:** `fondo_buzon_v1` (`libreria/audio/musica/fondo_buzon_v1.wav`, **sin** scripts generadores locales), `volumenDb: -14`, ducking (`threshold: 0.03`, `ratio: 4.5`, `attack: 12`, `release: 220`), fades (`fadeInSeg: 0.3`, `fadeOutSeg: 0.6`).
- **Curva crescendo de SFX (~107 SFX · ~5.1/beat · 100 % cortes con SFX) con `herramientas/earshot`:**
  - **Kit foley a medida con `earshot`:** antes de correr `npm run audio`, se genera un kit temático realista en `proyectos/transferencia_equivocada/audio/sfx/` en **una sola llamada** (`herramientas\earshot\.venv\Scripts\python.exe -m earshot make --spec proyectos\transferencia_equivocada\audio\earshot_spec.json -o proyectos\transferencia_equivocada\audio\sfx`) con los sonidos icónicos de la analogía (buzón metálico cerrándose, sobre entrando por ranura, llave girando en cerradura, doble cerrojo, envío/rechazo de app bancaria, sello sobre papel, obturador de evidencia, escáner QR verificado, moneda de prueba, palanca de protocolo). `generar_audio.mjs` prioriza automáticamente `proyectos/<id>/audio/sfx/` y cae a `libreria/audio/sfx/` para los de ritmo (`pop_titulo`, `bomba_riser_hit`, transiciones).
  - Inicio (beats 1–4): `4 SFX/beat`
  - Desarrollo (beats 5–12): `5 SFX/beat`
  - Clímax (beats 13–19): `6–7 SFX/beat`
  - Aterrizaje (beats 20–21): `4 SFX/beat`

### 1.2 Guion maestro con dirección de voz, SFX y escena física (21 beats)

| Beat | Acto | Titular / Bomba | Dirección vocal (`segmentos` · texto exacto) | Escena física SVG (3 fases en segundos) |
|---|---|---|---|---|
| **01** | 1 · Gancho | `LA TRANSFERENCIA NO REGRESA` / `NO REGRESA` | `[normal]` Si envías una transferencia a la cuenta equivocada, tu dinero desaparece en segundos, *(0.08s)* **`[golpe_seco]`** pero el banco no puede devolvértelo. | **Frame 0 descubierto (`entra: null`):** celular con botón ENVIAR → sobre con billetes despega → en `tBomba` se hunde en ranura metálica y cae reja roja. |
| **02** | 1 · Gancho | `OPERACIÓN YA ACREDITADA` / `ACREDITADA` | `[normal]` Llamas desesperado con el comprobante en la mano y pides cancelar el envío, pero el asesor solo responde *(0.06s)* **`[quejumbroso]`** operación ya acreditada. | Celular vibrando + comprobante verde → botón CANCELAR se intenta pulsar → en `tBomba` sello gigante `ACREDITADA` aplasta el botón con flash. |
| **03** | 1 · Analogía | `EL BUZÓN AJENO` / `NO ES TUYO` | `[normal]` ¿Por qué no pueden revertirlo? Porque una transferencia enviada es como meter un sobre con efectivo *(0.06s)* **`[golpe_seco]`** en el buzón de un edificio que no es tuyo. | Fachada de edificio postal + buzón metálico articulado → sobre entra por la ranura → en `tBomba` la compuerta se cierra de golpe y baja candado pesado. |
| **04** | 1 · Analogía | `SOLO ÉL TIENE LA LLAVE` / `LA LLAVE` | `[normal]` El banco fue el cartero que entregó el sobre, pero en cuanto cae adentro, *(0.08s)* **`[golpe_seco]`** solo el dueño de ese buzón tiene la llave. | Gorra/sello de cartero entrega el sobre y se retira → buzón queda sellado → en `tBomba` aparece llave dorada colgando del lado opuesto, fuera de alcance. |
| **05** | 2 · Regla | `PROHIBIDO METER LA MANO` / `PROHIBIDO` | `[normal]` Legalmente ese dinero ya entró al patrimonio de otra cuenta, entonces *(0.06s)* **`[golpe_seco]`** el banco tiene prohibido meter la mano sin permiso del titular. | Línea divisoria legal entre tu cuenta y la ajena → mano del banco se acerca al buzón → en `tBomba` barrera/sello `PROHIBIDO` bloquea con sacudida. |
| **06** | 2 · Error | `EL ERROR QUE CIERRA LA PUERTA` / `CIERRA` | `[normal]` Y ahí llega el primer error: muchos buscan el número de esa persona para **`[quejumbroso]`** reclamarle a gritos o amenazarla, *(0.06s)* **`[golpe_seco]`** y eso solo cierra la puerta. | Burbujas rojas de gritos/mensajes golpean el buzón → en `tBomba` giran dos cerrojos extra y la puerta del buzón se blinda con chispas. |
| **07** | 2 · Ley | `NO ES SUERTE, ES DELITO` / `DELITO` | `[normal]` Pero cuidado del otro lado: si alguien recibe dinero por error y lo gasta sabiendo que no es suyo, **`[burlon]`** no es suerte, *(0.08s)* **`[golpe_seco]`** es delito. | Mano ajena sacando billetes del buzón con etiqueta `SUERTE` → tachón rojo cruza `SUERTE` → en `tBomba` sello judicial `DELITO` cae con líneas de impacto. |
| **08** | 2 · Dolor | `TUS GASTOS NO ESPERAN` / `SEMANAS` | `[normal]` En casi todos los países se llama enriquecimiento sin causa o apropiación indebida, pero demostrarlo toma semanas **`[quejumbroso]`** mientras tus gastos no esperan. | Expediente legal lento a la izquierda vs. recibos (luz, renta, comida) apilándose a la derecha → reloj gira acelerado y la pila presiona hacia abajo. |
| **09** | 3 · Secreto | `EL PROTOCOLO QUE NO SE ACTIVA SOLO` / `NO SE ACTIVA` | `[normal]` Ahora viene la parte que casi nadie conoce: los bancos sí tienen un protocolo de devolución por error, *(0.06s)* **`[burlon]`** pero nunca se activa solo. | Tablero metálico bancario con palanca `PROTOCOLO` cubierta de telaraña/polvo → luz ámbar parpadea → en `tBomba` etiqueta `APAGADO` cae sin moverse. |
| **10** | 3 · Escalada | `CADA HORA ENFRÍA EL RASTRO` / `EL RASTRO` | `[normal]` Cada hora que dejas pasar sin levantar el reporte, el receptor puede mover el saldo y **`[golpe_seco]`** enfriar el rastro de tu dinero. | Reloj de arena/agujas corriendo → el sobre principal se divide en 3 sobres chicos que escapan hacia puertas laterales dejando huellas que se desvanecen. |
| **11** | 3 · Contraste | `CUENTA FANTASMA VS. REAL` / `ATRAPADO` | `[normal]` Si la cuenta destino no existía, el sobre rebota solo en horas; *(0.06s)* **`[golpe_seco]`** pero si la cuenta sí existe, queda atrapado detrás de esa cerradura. | Escena partida en 2: izquierda buzón fantasma punteado donde el sobre rebota elástico; derecha buzón sólido que se traga el sobre y cierra candado. |
| **12** | 3 · Clímax dolor | `UN SOLO DÍGITO` / `1 DÍGITO` | `[normal]` El sueldo de toda tu quincena o el pago de tu renta puede quedar encerrado por *(0.08s)* **`[golpe_seco]`** un solo dígito mal tecleado. | Cadena grande de dígitos bancarios (`JetBrains Mono ≥ 56px`) → zoom dramático al 7.º dígito → en `tBomba` parpadea en rojo error y cae reja sobre el sueldo. |
| **13** | 4 · Puente | `CUATRO PASOS EN 24 HORAS` / `24 HORAS` | `[normal]` ¿Y cómo abres ese buzón sin perder la cabeza? Con **`[golpe_seco]`** cuatro pasos exactos `[normal]` durante las primeras veinticuatro horas. | Cronómetro `24:00` en el centro → llave dorada gira → en `tBomba` se despliegan en abanico 4 tarjetas numeradas (`1` `2` `3` `4`) con brillo. |
| **14** | 4 · Paso 1 | `1. GUARDA LA EVIDENCIA` / `PASO 1` | **`[golpe_seco]`** Primero, guarda toda la evidencia: **`[lista_rapida]`** captura el comprobante, el número de folio o clave de rastreo, la fecha, la hora y el monto. | Medallón `1` + comprobante articulado → lupa recorre folio, fecha/hora y monto → en `tBomba` flash de captura fotográfica y carpeta `EVIDENCIA` sellada. |
| **15** | 4 · Paso 2 | `2. EXIGE FOLIO AL BANCO HOY` / `PASO 2` | **`[golpe_seco]`** Segundo, llama a tu banco hoy mismo y exige un folio formal `[normal]` por transferencia errónea para que contacten al banco y al titular receptor. | Medallón `2` + teléfono emitiendo ondas → aparece ticket oficial `FOLIO #` → en `tBomba` sobre oficial vuela de tu banco a tocar la puerta del buzón ajeno. |
| **16** | 4 · Pasos 3 y 4 | `3. SOLICITUD + 4. ESCALA` / `PASOS 3 Y 4` | **`[lista_rapida]`** Tercero, entrega tu solicitud por escrito con el comprobante; **`[golpe_seco]`** y cuarto, si la persona se niega a devolverlo, `[normal]` escala a la defensoría financiera o denuncia por apropiación indebida. | Medallones `3` y `4`: pluma firma solicitud y sello `RECIBIDO` → en `tBomba` entra balanza legal dorada que fuerza la cerradura del buzón. |
| **17** | 5 · Prevención | `DIEZ SEGUNDOS QUE TE SALVAN` / `10 SEGUNDOS` | `[normal]` Pero existe una forma mucho más simple de que tu dinero jamás caiga en el buzón equivocado, y toma *(0.06s)* **`[burlon]`** diez segundos. | Cronómetro marca `00:10` → sobre con billetes flota hacia el buzón → en `tBomba` se despliega escudo verde protector alrededor del sobre con confeti/brillo. |
| **18** | 5 · Escudo 1 | `VERIFICA EL NOMBRE ANTES` / `FRENA` | `[normal]` Antes de confirmar, verifica siempre el nombre del titular que muestra tu app o el comprobante de validación; si una sola letra no coincide, *(0.08s)* **`[golpe_seco]`** frena. | Pantalla de app grande (fuente ≥ 54 px) comparando nombre esperado vs. destino → 1 letra se ilumina roja → en `tBomba` mano/señal `FRENA` detiene el envío. |
| **19** | 5 · Escudo 2 | `LA PRUEBA DEL DÓLAR` / `$1 PRIMERO` | `[normal]` Cuando envíes un monto grande a una cuenta nueva, haz **`[golpe_seco]`** la prueba del dólar: `[normal]` manda primero una cantidad mínima y confirma que llegó. | Billete chico `$1` viaja primero por puente hacia el buzón → check verde gigante se enciende → en `tBomba` cruza seguro el paquete grande de billetes. |
| **20** | 5 · Escudo 3 | `CONTACTOS GUARDADOS Y QR` / `USA QR` | `[normal]` Y evita dictar o teclear veinte dígitos a mano: **`[lista_rapida]`** guarda contactos frecuentes o escanea el código QR verificado del destinatario. | Teclado de dígitos con error tachado a la izquierda → en `tBomba` entra marco escáner QR limpio con haz láser verde y palomita de verificado. |
| **21** | 5 · Cierre | `REVISA EL BUZÓN DOS VECES` / `VERIFICADO` | **`[golpe_seco]`** Felicidades, ya puedes mover tu dinero sin regalarle tu paz a un error de dedo. *(0.10s)* `[normal]` Antes de apretar enviar, revisa el buzón dos veces y comparte este video con quien siempre transfiere rápido. | Buzón propio iluminado con luz cálida + escudo → sobre entra suave → en `tBomba` sello verde `VERIFICADO` + tarjeta limpia con los 4 pasos y cierre feliz. |

### 1.3 Comando de cierre de Compuerta 1
*(Ejecutar en PowerShell por separado o verificando `$LASTEXITCODE` tras cada paso):*

```powershell
# 1) Generar kit foley/SFX temático con earshot (una sola llamada nivelada)
herramientas\earshot\.venv\Scripts\python.exe -m earshot make --spec proyectos\transferencia_equivocada\audio\earshot_spec.json -o proyectos\transferencia_equivocada\audio\sfx

# 2) Validar, sintetizar voz (con micro-segmentos), alinear anclas y auditar Compuerta 1
npm run pre:vuelo -- --proyecto=transferencia_equivocada
npm run audio -- --proyecto=transferencia_equivocada
npm run anclas:palabras -- --proyecto=transferencia_equivocada
node scripts/auditoria_qa.mjs --proyecto=transferencia_equivocada --solo-guion-audio
```

---

## 2. Dirección de Arte — Mundo Visual «CORREO BANCARIO EDITORIAL»

### 2.1 Paleta y arco cromático por acto (100 % distinto a `cuenta_congelada` y `firma_de_aval`)

| Acto | Beats | Fondo dominante | Acentos principales | Emoción visual |
|---|---|---|---|---|
| **1. Gancho y Analogía** | B01–B04 | Tinta nocturna `#131826` (B01 portada) → Papel kraft/arena claro `#F5EFE4` (B02–B04) | Rojo postal `#E63946` + Ámbar sobre `#FFB703` | Choque inmediato + analogía física memorable |
| **2. Regla y Error** | B05–B08 | Salmón editorial `#FCE6E2` → Coral suave `#FAD4CD` | Rojo alerta `#D62828` + Acero buzón `#2B3A55` | Tensión legal, puertas que se blindan |
| **3. Escalada** | B09–B12 | Gris acero frío `#E2E8F0` → Tinta `#131826` en B12 (`1 DÍGITO`) | Azul frío `#1D4ED8` + Rojo error `#E63946` | El reloj corre, el rastro se enfría |
| **4. 4 Pasos Numerados** | B13–B16 | Azul mapa/oficio `#DCEBFA` → Crema archivo `#F8F4EC` | Azul institucional `#1E40AF` + Dorado llave `#E09F3E` | Orden, control paso a paso, apertura |
| **5. Prevención y Cierre** | B17–B21 | Menta fresca `#D8F3E5` → Crema dorado `#FFF5D6` (B21) | Verde escudo `#16A34A` + Dorado `#E09F3E` | Alivio, prevención en 10 s y cierre limpio |

### 2.2 Reglas gráficas no negociables (para todos los agentes)
1. **Utilería SVG articulada en `utileria/buzon.js`:** nada de `<div>` planos con texto ni cajas estáticas. Todos los props clave (buzón metálico con ranura/puerta/cerrojos/candado animables, sobre con billetes, llave dorada, celular/app bancaria con texto ≥ 54 px, comprobante con lupa, medallón numérico 1–4, balanza, escudo y escáner QR) se construyen una sola vez con funciones puras animables en `utileria/buzon.js`.
2. **4 capas vivas obligatorias en los 21 beats:**
   - `capas.fondo`: fondos vivos (`poblarFondoCorreo`, `poblarFondoAlerta`, `poblarFondoOficio`, `poblarFondoMenta`) con partículas/tramas en movimiento determinista continuo (`hash01` + `t`).
   - `capas.medio`: siluetas contextuales, halos, sellos de fondo, líneas de conexión y relojes secundarios con parallax.
   - `capas.heroe`: escena física articulada en `x: 36..674, y: 340..850` (máximo 2–4 palabras dentro de props; cero emojis Unicode).
   - `capas.frente`: brillos, confeti, sellos de impacto, chispas, anillos de pulso y `crearFXPantalla` (flash, líneas de impacto, viñeta) en ≥ 40 % de los beats.
3. **3 fases reales en segundos (`t` va de `0` a `duracion`):**
   - **Fase A (`0.0 s → tBomba - 0.25 s`):** entrada elástica y planteamiento físico vivo.
   - **Fase B (`tBomba - 0.10 s → tBomba + 0.90 s`):** transformación física dramática sincronizada con `tBomba` + golpe de cámara `camaraCapas` + `crearFXPantalla`.
   - **Fase C (`tBomba + 0.90 s → duracion`):** deriva viva, respiración, partículas y cierre hacia la transición (`X1`–`X4`, **prohibido `X5`**; `entra: null` en `beat_01`).

---

## 3. Compuerta 2 — Plan de Orquestación con Agentes Especializados

Para mantener la máxima calidad gráfica en los 21 beats sin degradación por contexto largo, el trabajo visual se reparte con **propiedad estricta de archivos** (cero conflictos de escritura):

### Paso 2.0 — Contrato visual, esqueletos y utilería compartida *(Agente Director de Arte)*
1. Generar esqueletos base:
   ```powershell
   npm run esqueleto:beat -- --proyecto=transferencia_equivocada --modo=papel2d --todos
   ```
2. Crear `proyectos/transferencia_equivocada/utileria/buzon.js` con:
   - Paleta del proyecto (`PALETA_BUZON`) y tabla única `TRANSICIONES_BUZON` (emparejando `sale` del beat `N` con `entra` del beat `N+1`, sin `X5`, `beat_01.entra = null`).
   - Fondos vivos deterministas de 4 capas (`poblarFondoActo(capas.fondo, tipo, semilla)`).
   - Props SVG articulados y animables por parámetros (`crearBuzon`, `crearSobreBilletes`, `crearLlaveDorada`, `crearCelularApp`, `crearComprobante`, `crearMedallonPaso`, `crearEscudo`, `crearEscanerQR`, `crearBalanza`).
3. Validar con `npm run pre:vuelo -- --proyecto=transferencia_equivocada` antes de despachar agentes de beats.

### Pasos 2.1–2.4 — Despacho de 4 Subagentes Ilustradores/Animadores (1 por tanda)

> `estado_plan.mjs` calcula las tandas reales para 21 beats (`tamanoPorDefecto=6`): **`1-6`**, **`7-12`**, **`13-18`**, **`19-21`**. (Confirmar siempre con `node scripts/estado_plan.mjs --proyecto=transferencia_equivocada`).

| Agente | Tanda (`--visto`) | Archivos exclusivos | Responsabilidad gráfica |
|---|---|---|---|
| **Agente Tanda 1** | `1-6` | `beats/beat_01.js` .. `beat_06.js` | Portada Frame 0 de alto impacto (`entra: null`), sobre entrando al buzón, cartero/llave dorada, barrera legal y doble cerradura por amenazas. |
| **Agente Tanda 2** | `7-12` | `beats/beat_07.js` .. `beat_12.js` | Tachón `SUERTE`→`DELITO`, recibos vs. expediente lento, palanca `PROTOCOLO` polvorienta, sobre dividiéndose, pantalla partida fantasma vs. real, zoom a `1 DÍGITO`. |
| **Agente Tanda 3** | `13-18` | `beats/beat_13.js` .. `beat_18.js` | Cronómetro `24:00` + abanico de 4 pasos, lupa sobre comprobante (Paso 1), folio bancario volando (Paso 2), solicitud + balanza (Pasos 3–4), escudo 10 s y app con botón `FRENA`. |
| **Agente Tanda 4** | `19-21` | `beats/beat_19.js` .. `beat_21.js` | Puente de prueba `$1` → paquete grande, teclado tachado vs. escáner QR con láser verde, cierre ritual con buzón verificado y tarjeta resumen limpia. |

### Protocolo de revisión visual del Coordinador (por cada tanda `A-B`)
Cada agente solo edita sus archivos asignados y devuelve resumen de props/fases. Al terminar cada tanda, el **Coordinador** ejecuta:

```powershell
npm run pre:vuelo -- --proyecto=transferencia_equivocada
npm run ver:beats -- --proyecto=transferencia_equivocada --beats=A..B
```

1. **Inspección con visión:** abrir `salida/transferencia_equivocada/ver_beats.png` y revisar los 5 frames clave (`8%, 25%, 50%, 75%, 92%`) de cada beat: contraste, zonas seguras, legibilidad ≥ 54 px, ausencia de cajas-con-texto y movimiento real entre 50/75/92 %.
2. **Corrección focalizada:** si un beat falla visualmente o congela, se pide corrección puntual solo de ese beat al agente de esa tanda.
3. **Sello verificable de tanda:**
   ```powershell
   node scripts/estado_plan.mjs --proyecto=transferencia_equivocada --visto=A-B
   ```

---

## 4. Cierre, Auditoría Completa, Mezcla Pro y Render Final

```powershell
npm run pre:vuelo -- --proyecto=transferencia_equivocada
npm run qa -- --proyecto=transferencia_equivocada
npm run auditar:audio -- --proyecto=transferencia_equivocada
npm run mezcla:pro -- --proyecto=transferencia_equivocada --publicar
# Auditoría de escucha automatizada con earshot antes de la escucha humana
herramientas\earshot\.venv\Scripts\python.exe -m earshot critique salida\transferencia_equivocada\mezcla_pro.wav
npm run render:rapido -- --proyecto=transferencia_equivocada
npm run tokens:runs
npm run aprendizajes
```

### Escucha humana obligatoria previa a publicación
- [ ] Reproducir completo `salida/transferencia_equivocada/mezcla_pro.wav` y `salida/transferencia_equivocada/transferencia_equivocada.mp4` (verificar pronunciación TTS, naturalidad de las actuaciones vocales `golpe_seco`/`quejumbroso`/`burlon`/`lista_rapida`, balance voz/música y subtítulos karaoke).
- [ ] Al confirmar el MP4 final, ejecutar: `node scripts/estado_plan.mjs --proyecto=transferencia_equivocada --visto=mp4`.
