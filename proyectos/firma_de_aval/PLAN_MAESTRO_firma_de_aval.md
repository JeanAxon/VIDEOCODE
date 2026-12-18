# PLAN MAESTRO VIRAL — `firma_de_aval`
> **«Lo que pasa el día que firmas de aval por un familiar»**
>
> **Motor:** VIDEOCODE · Papel 2D Cinético de Estudio (`@libreria/papel2d/index.js`)
> **Formato:** `720×1280` (render maestro `1080×1920` @ 30 fps) · Vertical `9:16` · Duración objetivo: **2:16 – 2:24 (136–144 s · 22 beats)**
> **Idioma y audiencia:** Español neutro panhispánico · Optimizado para **EE. UU. hispano + México** (~60 % de la audiencia comprobada de la cuenta) y extensible a toda Latinoamérica.
> **Aviso editorial obligatorio:** Contenido informativo y educativo; no constituye asesoría legal ni financiera.
>
> **Reglas operativas obligatorias del repo (NO NEGOCIABLES):**
> 1. **Lee SOLO [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md) (78 líneas):** **PROHIBIDO** leer archivos fuente de `libreria/` o `utileria/` de proyectos viejos (`cuenta_congelada`, `buffett_como_respirar_v2`, etc.). Con `reglas/API_LIBRERIA.md` + los esqueletos de `npm run esqueleto:beat -- --proyecto=firma_de_aval --modo=papel2d --todos` tienes todo lo necesario (`componerBeatPapel2D`, `secuenciaTransiciones`, `crearSincronizadorAnclas`, `aplicarEntrada2D`, `validarCajaSegura`, `crearFXPantalla`).
> 2. **No escribas ningún archivo visual ni beat hasta pasar Compuerta 1 en verde:** ajusta `guion.json` y SFX con `node scripts/auditoria_qa.mjs --proyecto=firma_de_aval --solo-guion-audio` (guarda `qa_guion_audio.json` sin abrir navegador) antes de tocar `utileria/` o `beats/`.
> 3. **Divide la programación visual en tandas cortas de 5–6 beats continuando la misma sesión:** evita timeouts de 15 min y aprovecha la caché de contexto (`1..6`, `7..12`, `13..17`, `18..22`), revisando `ver_beats.png` tras cada tanda.
> 4. **Mide el impacto real, no estimado:** al cerrar **cada fase**, ejecuta `npm run tokens:runs` para importar el consumo exacto y compararlo directamente contra los **545,827 tokens** de `cuenta_congelada`.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 14/12/2026, 14:38:33)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=firma_de_aval` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=19-22`, `--visto=mp4`.

**Progreso:** **9/9 pasos listos** · **Gasto:** 430,838 tokens (estimados) · 21% menos vs. `cuenta_congelada` (545,827)

### ✅ PROYECTO COMPLETO — Listo para publicar en Facebook Reels *(pendiente escucha humana final de `mezcla_pro.wav`)* .

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 22 beats · música: fondo_aval_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 8/8 · Stupy Doo 64/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería | modo:papel2d · index:OK · proyecto.js:OK · utilería:1 · beats:22/22 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash d979083b9280) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash d12036a3c709) |
| [x] | C2.3 | Tanda visual beats 13..18 + visión | revisado con visión (hash fe05734e92f7) |
| [x] | C2.4 | Tanda visual beats 19..22 + visión | revisado con visión (hash 5b335741f2eb) |
| [x] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 19/19 (80/100) · mezcla_pro:OK · mp4:OK y verificado |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Por qué este tema y qué heredamos de los dos proyectos ganadores

Este plan sintetiza las decisiones que llevaron a `buffett_como_respirar_v2` y `cuenta_congelada` a superar las **15.000 vistas combinadas**, corrigiendo además las debilidades detectadas en QA y en retención de Meta Insights:

| Aprendizaje comprobado | Origen | Cómo se potencia en `firma_de_aval` |
|---|---|---|
| **Dinero cotidiano + miedo legítimo con salida clara** | `cuenta_congelada` + Anexo C de `buffett_v2` | Temática de **bancos, crédito y familia** (CPM más alto que entretenimiento general). Riesgo real que casi cualquier adulto enfrenta: que un familiar o amigo le pida firmar como aval / fiador / *co-signer*. |
| **Audiencia real: EE. UU. (~33 %) + México (~28 %) + Latam** | `cuenta_congelada` + Anexo A de `buffett_v2` | Ejemplos explícitos por país: **México** (aval / obligado solidario y Buró), **EE. UU.** (*co-signer* y *credit score*) y **resto de Latam** (fiador / codeudor). Cero marcas reales (siempre `"TU BANCO"` y `"CONTRATO DE CRÉDITO"`). |
| **Duración > 2 minutos con beats rápidos (5–7 s)** | Anexo D de `buffett_v2` + ritmo de `cuenta_congelada` | **22 beats ágiles** (~5.2–7.5 s cada uno, total ~2:20) en lugar de beats largos de 30 s. Mantiene calificación para monetización y tiempo de reproducción sin planicies visuales. |
| **Frame 0 = portada de choque sin fundido** | `buffett_v2` (B1) + `cuenta_congelada` (`X6_INICIAL`) | Fotograma 0 descubierto, alto contraste, titular gigante `SI FIRMAS DE AVAL` + imagen icónica (bolígrafo cuya tinta se convierte en cadena/esposas sobre el contrato). |
| **Bucle abierto temprano + re-ganchos cada 20–25 s** | `buffett_v2` (B3 + Anexo D) | En el segundo 12 se abren **3 candados antes de firmar** (*"el tercero es el que más familias rompe"*, tapado con `?`). Además hay **4 re-ganchos explícitos** entre actos. |
| **Una señal de Meta, un disparador deliberado** | Anexo B.3 y C de `buffett_v2` | **Compartidos:** espejo emocional en Beat 12 (*"¿Quién en tu familia siempre dice que sí por pena?"*). **Comentarios:** pregunta polarizante de 2 bandos + historias reales. **Guardados:** checklist final de 3 candados + frase exacta para decir NO sin pelear. |
| **Motor Papel 2D Cinético + Plan Vivo** | `cuenta_congelada` (`@libreria/papel2d`) | 4 capas parallax, subtítulos karaoke alineados por `faster_whisper`, 60–70 % menos tokens, verificación visual obligatoria por acto con `ver_beats.mjs` y música original propia (huella sonora 100 % nueva). |

---

## 1. Estrategia especializada de viralidad (Ganchos, Retención, Comentarios y Compartidas)

### 1.1 Ingeniería del Gancho (0.0 s – 4.8 s) — Meta: retención a 3 s ≥ 65 %
El ~60 % de los abandonos en Facebook Reels ocurre antes del segundo 3. El gancho de `firma_de_aval` combina **4 palancas simultáneas** sin saludos ni introducciones:

1. **Disparador personal inmediato ("tú"):** *"El día que firmas de aval por un familiar..."* — activa una situación que el espectador vivió, está por vivir o teme vivir.
2. **Inversión de creencia (choque cognitivo):** *"...el banco no te ve como respaldo: te ve como el que paga primero."* — destruye el mito de *"solo es un requisito de papel, primero le cobran a él"*.
3. **Imagen de impacto en Frame 0 (0.00 s):** Sobre fondo oscuro de alto contraste (`#14161A`), una hoja de contrato crema con una firma recién trazada cuya línea final **se transforma en un eslabón de cadena roja** enganchado a un billete y a una casa. Titular arriba: **`SI FIRMAS DE AVAL`** (`AVAL` en rojo/amarillo `#FFD23F`).
4. **Golpe sonoro en 0.02 s y 2.1 s:** `pop_titulo` + `latido_grave` en el arranque y `clank_metal` + `bomba_riser_hit` exacto sobre la palabra **PRIMERO**.

**Ganchos alternativos para pruebas A/B (si las vistas de 3 s a las 2 h caen por debajo de 55 %):**
- **Gancho B (dolor directo / pregunta):** *"¿Un familiar te pidió que le firmes de aval? Antes de agarrar el bolígrafo, mira qué firma realmente tu mano."*
- **Gancho C (miedo al buró / crédito):** *"Puedes pagar todas tus cuentas a tiempo y aun así quedar en el buró de crédito... por una sola firma."*
- *(Regla anti-duplicados: nunca publicar dos versiones el mismo día ni con el mismo audio/video).*

### 1.2 Arquitectura de Retención (0:05 – 2:20) — Meta: retención promedio ≥ 35–40 %
Para sostener un video de > 2 minutos en Facebook, la curva se construye como una **montaña rusa de 6 actos** con **1 bucle abierto principal** y **4 re-ganchos cada ~22 segundos**:

| Minuto | Beat | Mecanismo de retención | Texto exacto del re-gancho / tensión |
|---|---|---|---|
| `0:00` | B01 | **Gancho de choque** | *"El banco no te ve como respaldo: te ve como el que paga primero."* |
| `0:12` | B03 | **Bucle abierto maestro** | *"Antes de firmar hay tres candados que casi nadie revisa, y el tercero es el que rompe más familias."* (Candado #3 bloqueado con `???` hasta B17). |
| `0:24` | B04→B05 | **Re-gancho 1 (mito roto)** | *"Pero muchos creen que el banco primero le quita todo al deudor. Falso."* |
| `0:50` | B08→B09 | **Re-gancho 2 (escalada)** | *"Y cobrar la deuda ni siquiera es lo peor que te pasa."* |
| `1:14` | B12 | **Espejo emocional (compartidos)** | Silencio táctico 0.30 s + 3 siluetas: *"¿Quién en tu familia siempre dice que sí por pena?"* |
| `1:21` | B13→B14 | **Re-gancho 3 (país MX/EE. UU.)** | *"Ahora mira cómo funciona esta trampa en tu país."* |
| `1:42` | B16→B17 | **Pago del bucle abierto** | Se destraba el **Candado #3** (`LA SALIDA QUE CASI NADIE PIDE`). |
| `2:02` | B20→B21 | **Re-gancho 4 (alivio práctico)** | *"¿Y cómo dices que no sin quedar como el malo de la familia?"* |

**Regla visual de ritmo (no negociable):**
- **Ningún plano dura más de 2.2 s sin un cambio visible** (palabra bomba, sello, movimiento de cámara `K1–K9`, aparición de prop SVG, cambio de color o micro-sacudida).
- **Cada palabra clave** dispara un evento visual en `[−0.10 s, +0.03 s]` de su SFX.

### 1.3 Matriz «Una Señal, Un Disparador» (Comentarios, Compartidas y Guardados)
*(Sin cebos penalizados por Meta: prohibido "comenta SÍ", "etiqueta a 3 amigos", "comparte para ganar".)*

| Señal de Meta | Disparador psicológico | Implementación exacta dentro del video |
|---|---|---|
| **COMPARTIDOS / ENVÍOS POR DM** *(señal #1 de alcance)* | **«Pienso en alguien concreto» + utilidad protectora.** Quien ve el video recuerda al instante a un hermano, papá, pareja o amigo "buena gente" que está a punto de firmar o siempre cede por culpa. | **1) Beat 12 (Espejo familiar):** 3 siluetas en papel (hermano, madre/padre, amigo) con `?`; la central se ilumina en amarillo `#FFD23F` con el letrero `¿QUIÉN DICE QUE SÍ POR PENA?`.<br>**2) Beat 21 (Frase escudo):** Da la frase exacta para rechazar sin pelear → la gente la reenvía como *"mira esto antes de firmar"*. |
| **COMENTARIOS** *(señal #2 + retención pasiva mientras leen)* | **Pregunta de 2 bandos + disparador de anécdotas reales.** El tema de avales/fiadores genera historias personales muy intensas; cuando alguien comenta su historia, otros responden y el video sigue corriendo en bucle detrás. | **1) Cierre del video (Beat 22):** *"¿Tú le firmarías de aval a un familiar, o ni a tu mejor amigo?"* (2 bandos claros, respuesta en 1 línea).<br>**2) Primer comentario fijado del autor:** *"¿Conoces a alguien que terminó pagando la deuda de otro por firmar de aval? Cuenta qué pasó (sin nombres)."* |
| **GUARDADOS** *(señal #3 de calidad)* | **Referencia accionable que se quiere tener a mano.** | **Tarjeta final guardable (Beat 22, visible ≥ 2.5 s):** Los **3 candados antes de firmar** + la **frase escudo** en un bloque limpio y legible de un vistazo. |
| **REPETICIONES / LOOP** | **Empalme visual y sonoro entre Beat 22 y Frame 0.** | El último golpe visual devuelve el contrato con el bolígrafo al mismo encuadre del Frame 0 + `tictac_reloj` / `clank_metal` suave que enlaza con el `latido_grave` de 0.02 s. |

---

## 2. Guion maestro completo (22 beats · ~455 palabras · ~195 WPM · ~2:20)

> **Calibración QA (Fórmula Stupy Doo ≥ 90/100):**
> - **Total estimado de palabras:** ~455 palabras (rango óptimo de la fórmula: 420–510 palabras para ~140 s).
> - **Velocidad objetivo:** **~195 WPM** (~3.25 palabras/s). Pausas cortas (`pausaPreSeg: 0.05`, `pausaPostSeg: 0.24` por defecto; máximo `0.35 s` solo en el silencio táctico del Beat 12 y cierre).
> - **Conectores de giro explícitos:** presentes en **11 de 22 beats (50 %)** (`pero`, `sin embargo`, `falso`, `ahora viene`, `y aquí está`, `pero existe`, `antes de`).
> - **Veracidad jurídica:** todo lo afirmado son reglas generales verificables sobre aval/obligado solidario/fiador y *co-signer* (EE. UU. FTC / burós de crédito, México Ley General de Títulos y Operaciones de Crédito / Buró de Crédito, códigos civiles de Latam). **Cero cifras inventadas**, cero porcentajes sin fuente, cero marcas bancarias reales.

### Tabla maestra de beats, textos, bombas, actos y transiciones

| # | Acto | Dur. est. | Palabras | Titular (y 64–236) | Bomba (y 240–340) | Transición salida | Locución exacta (`guion.json`) |
|---|---|---:|---:|---|---|---|---|
| **01** | Gancho | 5.2 s | 20 | `SI FIRMAS DE AVAL` | `PRIMERO` | `X1` rojo der | *"El día que firmas de aval por un familiar, el banco no te ve como respaldo: te ve como el que paga primero."* |
| **02** | Gancho | 5.8 s | 21 | `SOLO ES UNA FIRMA` | `TUYA` | `X2` tinta izq | *"Te dicen que es solo un requisito, que nunca te van a molestar. Pero en el papel, esa deuda ya es cien por ciento tuya."* |
| **03** | Gancho *(Bucle)* | 6.2 s | 22 | `TRES CANDADOS` | `TERCERO` | `X3` amarillo arr | *"Antes de agarrar el bolígrafo hay tres candados que casi nadie revisa, y el tercero es el que rompe más familias."* |
| **04** | Gancho | 5.6 s | 19 | `EL MITO DEL RESPALDO` | `FALSO` | `X4` rojo abj | *"Casi todos creen que si el deudor deja de pagar, el banco primero le quita sus cosas a él. Falso."* |
| **05** | La Trampa | 6.5 s | 23 | `VAN POR EL MÁS FÁCIL` | `SOLIDARIO` | `X1` azul izq | *"En la mayoría de contratos firmas como obligado solidario. Eso significa que el banco puede cobrarte a ti primero, sin siquiera buscar al otro."* |
| **06** | La Trampa | 5.8 s | 20 | `NO LE COBRAN AL QUE DEBE` | `TIENES` | `X2` tinta der | *"¿Por qué te buscan a ti antes que a tu familiar? Simple: porque tú sí tienes sueldo fijo, cuenta activa o bienes a tu nombre."* |
| **07** | La Trampa | 6.2 s | 22 | `EL TELÉFONO NO PARA` | `AVISAN` | `X3` rojo arr | *"Y aquí está lo más duro: en muchos casos ni siquiera te avisan cuando se atrasó un mes. Te enteras cuando ya acumula intereses."* |
| **08** | La Trampa | 6.4 s | 22 | `PAGAR NO ES LO PEOR` | `PEOR` | `X4` rojo abj | *"Si no puedes cubrir esa cuota de golpe, el banco puede embargar cuentas o salarios según la ley local. Pero pagar la deuda no es lo peor."* |
| **09** | Daño Oculto | 6.4 s | 22 | `TU HISTORIAL SE MANCHA` | `MOROSO` | `X1` negro der | *"Lo peor es silencioso: cada día que tu familiar se atrasa, tu propio historial de crédito cae en picada como si el moroso fueras tú."* |
| **10** | Daño Oculto | 6.2 s | 21 | `CUANDO TÚ LO NECESITAS` | `RECHAZADO` | `X2` rojo izq | *"Meses después vas al banco a pedir un préstamo para tu casa, tu auto o una emergencia, y la pantalla te responde crédito rechazado."* |
| **11** | Daño Oculto | 6.2 s | 21 | `LA DEUDA QUE NO VES` | `REDUCE` | `X4` azul abj | *"Incluso si tu familiar paga puntual, esa deuda cuenta como tuya para el banco y reduce cuánto dinero te pueden prestar a ti."* |
| **12** | Daño Oculto *(Espejo)* | 6.6 s | 21 | `EL PRECIO DE LA PENA` | `PENA` | `X3` amarillo arr | *"Al final no pierdes solo dinero: pierdes a un hermano o a un amigo. Dime la verdad... ¿quién en tu familia siempre dice que sí por pena?"* |
| **13** | Por País | 5.5 s | 19 | `ASÍ FUNCIONA EN TU PAÍS` | `PAÍS` | `X1` menta der | *"Ahora mira cómo funciona esta trampa en tu país, porque el nombre cambia, pero la soga es casi la misma."* |
| **14** | Por País *(MX)* | 6.8 s | 23 | `MÉXICO: AVAL Y BURÓ` | `BURÓ` | `X2` azul izq | *"En México revisa si dice aval u obligado solidario. Si firman un pagaré o contrato bancario, el retraso pega directo a tu reporte de Buró."* |
| **15** | Por País *(EE. UU.)* | 6.8 s | 24 | `EE. UU.: CO-SIGNER` | `SCORE` | `X3` verde arr | *"En Estados Unidos te llaman co-signer. El prestamista reporta la deuda a tu credit score desde el día uno y puede demandarte sin avisarte primero."* |
| **16** | Por País *(Latam)* | 6.2 s | 21 | `LATAM: FIADOR SOLIDARIO` | `RENUNCIA` | `X4` ámbar abj | *"En el resto de Latinoamérica suele llamarse fiador o codeudor. Cuidado con la cláusula de renuncia al beneficio de excusión: te deja sin escudo."* |
| **17** | Solución *(Pago)* | 6.4 s | 22 | `CANDADO 1 Y 2` | `ACCESO` | `X1` verde der | *"¿Entonces qué haces antes de firmar? Primero: nunca firmes un monto que no puedas pagar hoy mismo. Segundo: exige acceso para ver cada pago."* |
| **18** | Solución *(Pago #3)* | 6.8 s | 24 | `EL CANDADO 3` | `LIBERAR` | `X2` dorado izq | *"Y aquí está el candado tres que casi nadie pide: revisa si el contrato permite liberar al aval tras varios pagos puntuales, o pide garantía aparte."* |
| **19** | Solución | 6.4 s | 22 | `¿Y SI YA FIRMASTE?` | `REFINANCIE` | `X3` menta arr | *"¿Y si ya firmaste hace tiempo? No puedes borrarte solo llamando al banco. La única salida real es que el titular refinancie o liquide el crédito."* |
| **20** | Solución | 6.2 s | 21 | `SEGURO Y GARANTÍA` | `SEGURO` | `X1` crema der | *"Si aún estás a tiempo y decides ayudar, exige que el crédito tenga seguro de vida y desempleo, y guarda copia firmada de todo."* |
| **21** | Cierre Práctico | 6.8 s | 24 | `CÓMO DECIR QUE NO` | `POLÍTICA` | `X2` tinta izq | *"¿Y cómo dices que no sin romper la familia? Usa esta frase: te quiero mucho, pero tengo la política personal de nunca mezclar crédito con familia."* |
| **22** | Cierre + Loop | 9.5 s | 31 | `PROTEGE TU FIRMA` | `FIRMA` | `X6_LOOP` | *"Un no incómodo dura cinco minutos; una mala firma puede durar diez años. Guarda estos tres candados. Y cuéntame: ¿tú le firmarías de aval a un familiar, o ni a tu mejor amigo?"* |

> **Totales del guion:** `22 beats` · **`480 palabras`** · Duración objetivo real: **`~141 s` (2:21)** · Velocidad objetivo: **`~204 WPM`** (exacto dentro de la zona verde de Stupy Doo: 175–215 WPM).
> *(Nota técnica: tras correr `generar_audio.mjs`, las duraciones reales vendrán de `salida/firma_de_aval/audio_tiempos.json`; si la voz de Qwen3-TTS sale ligeramente más lenta o rápida, ajustar `pausaPostSeg` entre `0.16` y `0.28` antes de tocar texto).*

---

## 3. Dirección de Arte — Concepto Visual «LA FIRMA QUE TE ESPOSA»

### 3.1 Metáfora visual rectora
A diferencia del hielo de `cuenta_congelada` y la maqueta 3D de `buffett_como_respirar_v2`, `firma_de_aval` vive en un mundo gráfico **100 % distinto** (para garantizar huella visual original ante Meta): **Papel de Oficina Editorial + Tinta Roja de Notaría + Cadenas de Sello**.

- **El protagonista visual:** Un **contrato de papel crema** con una línea de firma punteada. Al firmar, la tinta negra del bolígrafo **cobra vida** y se convierte en eslabones de cadena roja, sellos de goma (`OBLIGADO SOLIDARIO`, `RECHAZADO`, `BURÓ`), grilletes de tinta y candados metálicos dorados/verdes en la fase de solución.
- **Estilo de ilustración:** Papel 2D recortado con sombra dura desplazada (`4px 6px 0 #14161A`), contornos negros limpios (`stroke-width: 3.5–4.5`), estética de infografía editorial de alto contraste.
- **Prohibiciones heredadas (aprendidas de `cuenta_congelada`):**
  - **Cero emojis Unicode en texto SVG/HTML** (el Chromium de render saca cuadros tofu). Todos los candados, checks, cruces, monedas, casas y bolígrafos se dibujan en **SVG limpio**.
  - **Transición `X5` prohibida** (conserva el violeta del proyecto antiguo). Usar solo `X1`, `X2`, `X3`, `X4`, `X6_INICIAL` y cortes secos, siempre emparejados en una tabla única `TRANSICIONES`.
  - **Determinismo absoluto:** prohibido `Math.random()`, `Date.now()`, `performance.now()`, `requestAnimationFrame` y CSS `transition`. Solo funciones puras de `tLocal` / `progreso` y `hash01(semilla)`.

### 3.2 Arco cromático por acto (6 actos — alto contraste en el feed)

| Acto | Beats | Fondo (`FONDO_BEAT`) | Color de acento dominante | Emoción visual |
|---|---|---|---|---|
| **1. Gancho** | B01–B04 | Tinta editorial `#14161A` (B01) → Papel crema cálido `#F6EFE2` (B02–B04) | Rojo alerta `#E5372B` + Amarillo titular `#FFD23F` | Choque inicial, autoridad y curiosidad |
| **2. La Trampa** | B05–B08 | Terracota papel `#FCE4DF` → Salmón alerta `#F9CFC7` | Rojo tinta `#D92D20` + Tinta `#14161A` | Tensión creciente: la firma se vuelve soga |
| **3. Daño Oculto** | B09–B12 | Gris pizarra frío `#E3E8F0` → Tinta `#14161A` en B12 (Espejo) | Rojo caída `#E5372B` + Amarillo foco `#FFD23F` | Silencio frío: tu buró y tu familia en riesgo |
| **4. Por País** | B13–B16 | Azul mapa suave `#DCEBFB` (MX / EE. UU. / Latam) | Azul ley `#1D4E89` + Verde dólar `#16A34A` + Ámbar `#F59E0B` | Claridad geográfica y utilidad directa |
| **5. Solución** | B17–B20 | Menta fresca `#D4F3E2` → Crema dorado `#FFF3D1` | Verde candado `#12B45C` + Dorado `#E0A43B` | Alivio, apertura del Candado #3, control |
| **6. Cierre + Loop** | B21–B22 | Crema editorial `#F6EFE2` (B21) → Tinta `#14161A` (B22, empata con B01) | Amarillo `#FFD23F` + Verde `#12B45C` | Empoderamiento, tarjeta guardable y bucle |

### 3.3 Tipografía y Zona Segura (720×1280 — Facebook Reels / Shorts)
- **Tipografía:** `Montserrat 800/900` (titulares, bombas y subtítulos karaoke) + `JetBrains Mono 800` (cifras, fechas, etiquetas de contrato y sellos), precargadas desde `/libreria/fuentes/` con `await precargarFuentes()`.
- **Zonas seguras estrictas (no negociables):**
  - **Titular:** `y: 64–236`, centrado en `x: 36–660`. Asentado y quieto en `≤ 0.35 s`.
  - **Palabra Bomba:** `y: 240–340` (píldora o sello con *pop* elástico y borde negro).
  - **Área Héroe (ilustración SVG):** `x: 36–660`, `y: 345–845`. **Nada debajo de `y = 855`** para no chocar con subtítulos.
  - **Subtítulos karaoke:** `y: 868–958`, tamaño `50–54 px`, blanco `#FFFFFF` con trazo negro `8 px` y palabra activa en amarillo `#FFD23F` con *pop* `1.0 → 1.12 → 1.0`.
  - **Zona prohibida (interfaz de Facebook Reels):** `y > 975` (descripción y barra) y `x > 664` (botones de me gusta/comentar/compartir).

---

### 3.4 Reglas Duras de Dirección Gráfica Cinematográfica *(ANTI-LETREROS / REHACER COMPUERTA 2)*

> **Diagnóstico real de la v1 de `firma_de_aval` (por qué se rehacen los gráficos):** la v1 ahorró 52 % de tokens (`259k`), pero cometió 3 errores visuales que matan la retención: (1) usó `tramo(t, 0.04, 0.28)` creyendo que `t` era `0..1` cuando `t` está en **SEGUNDOS reales**, congelando la escena a los `0.7 s`; (2) convirtió ~70 % de los beats (B04, B07, B10, B14–B16, B19–B22) en rectángulos blancos con 3 líneas de texto; y (3) dejó `capas.fondo`, `capas.medio` y `capas.frente` vacías. En esta v2 visual **todo eso queda prohibido**.

1. **PROHIBIDO «cajas-con-texto» como héroe:** ningún beat (ni siquiera México / EE. UU. / Latam ni la solución) puede ser un rectángulo con párrafos. Cada beat es una **escena física ilustrada en SVG** (bolígrafo trazando una firma real que se convierte en cadena roja de eslabones, balanza de latón que se inclina con pesos físicos, calendario con hojas volando + teléfono vibrando, barrotes de embargo bajando sobre un cheque de sueldo, cortina metálica cerrando la ventanilla del banco, candado gigante abriéndose con llave dorada). Máximo **2–4 palabras** dentro de un prop.
2. **ADVERTENCIA CRÍTICA DE TIEMPO (`t` está en SEGUNDOS, NO en `0..1`):** en `render(o, t, ctx)`, `t` corre de `0` a `ctx.duracion` (`~5.5–9.5 s`). **NUNCA** cierres todas las animaciones en `t = 0.7`. Reparte SIEMPRE **3 fases reales a lo largo de TODO el beat**:
   - **Fase A (`0.0 s → tBomba - 0.25 s`):** planteamiento físico vivo.
   - **Fase B (`tBomba - 0.10 s → tBomba + 0.90 s`):** **transformación física dramática** sincronizada con `tBomba` + `fxPantalla.flash()` o `fxPantalla.lineasImpacto()` + sacudida de cámara.
   - **Fase C (`tBomba + 0.90 s → dur`):** **vida continua hasta el último frame** (eslabones vibrando, hojas cayendo, aguja temblando, partículas en `frente`, reflectores respirando, balanza oscilando). **Jamás 2 segundos congelados.**
3. **4 capas con parallax OBLIGATORIAS en cada beat (`fondo`, `medio`, `heroe`, `frente`):**
   - `capas.fondo`: trama de papel moneda / cuadrícula notarial desplazándose lento o rayos radiales.
   - `capas.medio`: escenografía contextual (escritorio, columnas bancarias, mapa de América, silueta de ciudad/casa, ondas).
   - `capas.heroe`: escena principal a **escala heroica (`440–580 px` × `360–440 px`)**, centrada en `y = 585`, nunca mini-íconos perdidos.
   - `capas.frente`: partículas físicas deterministas (`hash01`: gotas de tinta roja, monedas, hojas de calendario, chispas de cadena, confeti) + `crearFXPantalla`.
4. **Escenas distintas en B14–B16 por país:** prohibido repetir la misma tarjeta rectangular para MX, EE. UU. y Latam; cada país tiene su propia escena icónica ilustrada.
5. **Puerta de Rechazo en `ver_beats.png`:** al abrir `ver_beats.png` con visión (5 fotogramas: `8%, 25%, 50%, 75%, 92%`), si los fotogramas `50%`, `75%` y `92%` se ven quietos o parecen una diapositiva con texto → **RECHAZAR y re-animar antes de continuar**.

---

## 4. Biblioteca Ilustrada `utileria/contrato.js` y Storyboard Cinematográfico (22 beats)

> **Regla de librería (obligatoria):** lee ÚNICAMENTE **`reglas/API_LIBRERIA.md`** (78 líneas). **PROHIBIDO leer archivos fuente de `libreria/` o `utileria/` de proyectos viejos.** Usa `componerBeatPapel2D`, `secuenciaTransiciones`, `crearSincronizadorAnclas`, `aplicarEntrada2D`, `ZONA_SEGURA` y `crearFXPantalla` directamente desde `@libreria/*`. Regla 80/20: 12 props ilustrados con sub-piezas animables + 4 beats estrella 100 % custom (**B01, B12, B18 y B22**).

### 4.1 Biblioteca de 12 props SVG ilustrados con sub-piezas animables (`utileria/contrato.js`)
Incluir también un helper `poblarFondoAval(capas, estilo)` que monta automáticamente textura animada en `fondo`, silueta/escenografía en `medio` y partículas `hash01` en `frente`.

| Componente | Ilustración física (NO caja de texto) | Sub-partes animables que expone | Uso |
|---|---|---|---|
| `crearContratoYCadena` | Hoja de contrato crema con **bolígrafo estilográfico animado** que dibuja una firma real (`stroke-dashoffset`) cuya punta **se convierte físicamente en 6 eslabones de cadena roja** enganchados a un fajo de billetes / casa | `.trazarFirma(q)`, `.extenderCadena(q)`, `.tensar(t)`, `.sellar(q)` | B01, B02, B05, B22 |
| `crearPersonajeAval` | Personaje expresivo ilustrado (cabeza, hombros, **2 brazos articulados**, ojos y boca cambiantes: `'feliz'|'confiado'|'asustado'|'atrapado'|'firme'`) | `.gesto(tipo)`, `.moverBrazo(t)`, `.iluminarFoco(q)` | B02, B05, B06, B12, B21 |
| `crearTresCandadosFisicos` | 3 candados metálicos gruesos en fila con cuerpo biselado, **arco metálico que se levanta**, cerradura y llave dorada independiente (`#3` en negro con `???` rojo) | `.caer(idx, q)`, `.vibrar3(t)`, `.abrirCandado(idx, q)`, `.estallar3ConLlave(q)` | B03, B17, B18 |
| `crearEscenaMitoCasa` | Auto azul + casa crema del deudor conectados por una línea verde punteada que **es tachada violentamente con un brochazo X rojo en 2 trazos reales** y empujada fuera | `.dibujarX(q)`, `.empujarFuera(q)` | B04 |
| `crearBalanzaLaton` | Balanza mecánica de latón con brazo articulado real: plato izquierdo con **bolsillo volteado vacío + polilla** (deudor); plato derecho donde caen 3 fichas físicas (`SUELDO`, `CUENTA`, `CASA`) | `.caerFicha(idx, q)`, `.inclinar(q)`, `.oscilar(t)` | B06 |
| `crearCalendarioYTelefono` | Calendario de anillas que **arranca y lanza páginas (`MES 1 → 2 → 3`)** + odómetro rojo de intereses girando + **teléfono rojo que salta y emite ondas sonoras** | `.arrancarHoja(t)`, `.girarInteres(t)`, `.sonarTelefono(t)` | B07, B19 |
| `crearRejaEmbargoSueldo` | Cheque de nómina verde brillante sobre el cual **caen 5 barrotes metálicos rojos** + mazo de juez golpeando el bloque | `.bajarBarrotes(q)`, `.golpearMazo(q)`, `.oscurecerCorte(q)` | B08 |
| `crearVelocimetroBuro` | Medidor semicircular de buró de crédito con **aguja física roja** que cae en picada + **mancha de tinta roja salpicando** la esfera | `.caerAguja(q)`, `.salpicarTinta(q)`, `.temblarAguja(t)` | B09 |
| `crearVentanillaRechazo` | Ventanilla de `TU BANCO` mostrando siluetas de **casa y auto**; al impacto **baja una cortina metálica roja** cerrando la ventanilla con luz de alarma giratoria | `.bajarCortina(q)`, `.girarAlarma(t)` | B10 |
| `crearTanqueCapacidad` | Tubo/barra transparente graduada (`TU CUPO 100%`) sobre el cual **cae un yunque/bloque metálico gris pesado (`DEUDA AJENA`)** aplastando el 70 % de tu espacio verde | `.caerYunque(q)`, `.comprimirVerde(q)`, `.pesar(t)` | B11 |
| `crearEscenaPaisAval` | **3 escenas icónicas distintas (NO 3 tarjetas iguales):** `'mx'` = cinta tricolor ondeando + pagaré que dispara flecha eléctrica directo a un expediente `BURÓ`; `'us'` = bandera/rascacielos + velocímetro `CREDIT SCORE` cayendo desde día 1 + mazo judicial; `'latam'` = mapa de Latam + **escudo metálico que se parte físicamente en dos mitades** al leer `RENUNCIA EXCUSIÓN` | `.animar(t, qGolpe)` (bandera ondea, rayo viaja a Buró, escudo se parte en 2) | B13, B14, B15, B16 |
| `crearEscudoFinalAval` | 2 escudos protectores verdes encajando sobre contrato + burbuja de diálogo animada con trazo dorado (`POLÍTICA PERSONAL`) + tarjeta guardable ilustrada con **3 mini-candados verdes** | `.bajarEscudos(q)`, `.mostrarFrase(q)`, `.mostrarChecklist(idx, q)`, `.mostrarPregunta(q)` | B19, B20, B21, B22 |

### 4.2 Storyboard Cinematográfico Beat por Beat (22 beats · 3 Fases Temporales reales + 4 Capas)

> **Regla de oro:** cada beat corre con `t` en **SEGUNDOS reales (`0 → dur`)**, poblando `fondo`, `medio`, `heroe` y `frente`, con **Fase A (planteamiento) / Fase B (transformación física en `tBomba`) / Fase C (vida continua hasta `dur`)**.

- **B01 — `SI FIRMAS DE AVAL` ★ ESTRELLA (`#14161A` · Portada Frame 0):**
  - *[Fondo+Medio]* Trama notarial oscura desplazándose lento + foco cálido circular en `medio`.
  - *[Fase A · 0→tBomba]* Frame 0 ya muestra `crearContratoYCadena` gigante (`500 px`) al centro + el bolígrafo trazando la firma en vivo (`stroke-dashoffset`).
  - *[Fase B · `PRIMERO`]* La punta de la firma **se transforma en 6 eslabones de cadena roja** que salen disparados enganchando un fajo de billetes y tu silueta + sello `PAGAS TÚ #1` + `fxPantalla.flash` + sacudida.
  - *[Fase C · tBomba→dur]* La cadena vibra tensa y caen gotas de tinta roja/chispas en `capas.frente` hasta `dur`. Cámara: `pullBack: true`, `zoom: [1.0, 1.08]`.
- **B02 — `SOLO ES UNA FIRMA` (`#F6EFE2`):**
  - *[Fondo+Medio]* Papel editorial crema con líneas de formulario en `fondo` + mesa notarial en `medio`.
  - *[Fase A]* Dos `crearPersonajeAval` sonrientes (familiar pasando bolígrafo a ti); encima dos barras de deuda separadas.
  - *[Fase B · `TUYA`]* Una **cadena roja cruza la pantalla y fusiona el bloque de deuda del familiar encima de tu cabeza**, cambiando tu personaje a gesto `'atrapado'` + sello `100% TUYA` + sacudida.
  - *[Fase C]* El peso de la deuda oscila pesado sobre tus hombros con gotas de sudor en `frente` hasta `dur`. Cámara: `pan: [[-20,0],[20,0]]`.
- **B03 — `TRES CANDADOS` (`#F6EFE2` · Bucle abierto):**
  - *[Fondo+Medio]* Rayos radiales suaves girando + estante metálico en `medio`.
  - *[Fase A]* `crearTresCandadosFisicos` caen en cascada (`0.3s`, `1.1s`, `1.9s`) con polvo; los 2 primeros en acero, el **#3 negro envuelto en cadena con `???` rojo**.
  - *[Fase B · `TERCERO`]* El Candado #3 crece `1.22×`, tiembla violentamente con ondas de choque rojas + `fxPantalla.lineasImpacto`.
  - *[Fase C]* El Candado #3 sigue latiendo y soltando chispas `?` en `frente` hasta `dur`. Cámara: `punch` en `tBomba`.
- **B04 — `EL MITO DEL RESPALDO` (`#F6EFE2`):**
  - *[Fondo+Medio]* Nube de pensamiento punteada en `medio` ("lo que la gente cree").
  - *[Fase A]* `crearEscenaMitoCasa`: un **auto azul** y una **casa crema** del deudor con una flecha verde señalándolos como primer objetivo.
  - *[Fase B · `FALSO`]* Un **brochazo rojo gigante dibuja una X en 2 trazos animados** sobre el auto y la casa, los inclina `-10°` y los empuja hacia atrás + sacudida.
  - *[Fase C]* La X roja pulsa firme mientras el mito se desliza fuera de foco hasta `dur`. Cámara: `roll: { deg: -3 }`.
- **B05 — `VAN POR EL MÁS FÁCIL` (`#FCE4DF`):**
  - *[Fondo+Medio]* Sombra de edificio bancario en `medio` + lupa gigante flotando.
  - *[Fase A]* Contrato abierto a la izquierda; la lupa amplía la cláusula roja `OBLIGADO SOLIDARIO`; en el centro el deudor agachado y a la derecha `crearPersonajeAval` (`TÚ`).
  - *[Fase B · `SOLIDARIO`]* Una **flecha/cadena roja salta físicamente en arco por encima del deudor** y golpea directo a tu personaje (cambia a gesto `'asustado'`) + chispas + `fxPantalla.flash`.
  - *[Fase C]* La flecha roja pulsa marcando tu silueta mientras la lupa oscila sobre la cláusula hasta `dur`. Cámara: `closeup`.
- **B06 — `NO LE COBRAN AL QUE DEBE` (`#FCE4DF`):**
  - *[Fondo+Medio]* Cuadrícula financiera suave + columnas de apoyo en `medio`.
  - *[Fase A]* `crearBalanzaLaton` equilibrada; en el plato izquierdo un **bolsillo dado vuelta con una polilla volando** (`DEUDOR`).
  - *[Fase B · `TIENES`]* En el plato derecho **caen físicamente 3 bloques pesados con rebote** (`SUELDO` · `CUENTA` · `CASA`), desplomando la balanza hacia tu lado + sacudida.
  - *[Fase C]* La balanza oscila pesadamente abajo a la derecha con monedas brillando hasta `dur`. Cámara: `pan: [[22,0],[-18,0]]`.
- **B07 — `EL TELÉFONO NO PARA` (`#F9CFC7`):**
  - *[Fondo+Medio]* Ondas concéntricas de timbre telefónico expandiéndose en `medio`.
  - *[Fase A]* `crearCalendarioYTelefono`: el calendario arranca y lanza páginas (`MES 1`, `MES 2`, `MES 3`) volando por `capas.frente` mientras el odómetro rojo de intereses sube sin freno.
  - *[Fase B · `AVISAN`]* Un **teléfono rojo gigante salta y vibra violentamente** a la derecha con ondas rojas + alerta `INTERESES ACUMULADOS` + sacudida.
  - *[Fase C]* El teléfono sigue timbrando/vibrando y el odómetro sigue girando hasta `dur`.
- **B08 — `PAGAR NO ES LO PEOR` (`#F9CFC7`):**
  - *[Fondo+Medio]* Líneas de alerta diagonales + mazo judicial en `medio`.
  - *[Fase A]* `crearRejaEmbargoSueldo`: cheque verde brillante `TU SUELDO` y tarjeta bancaria entran limpios al centro.
  - *[Fase B · `PEOR`]* **5 barrotes metálicos rojos bajan de golpe** encerrando el cheque y cae el mazo judicial + `fxPantalla.vigneta` fuerte cerrándose hacia negro en el último tramo.
  - *[Fase C]* Los barrotes vibran y la luz se cierra dramáticamente preparando el giro a B09 hasta `dur`.
- **B09 — `TU HISTORIAL SE MANCHA` (`#E3E8F0`):**
  - *[Fondo+Medio]* Fondo gris frío con grilla de reporte crediticio en `fondo`.
  - *[Fase A]* `crearVelocimetroBuro` grande (`480 px`) marcando verde `EXCELENTE`.
  - *[Fase B · `MOROSO`]* La **aguja cae de golpe en picada hasta la zona roja** rebotando mientras una **mancha de tinta roja salpica físicamente** la esfera del medidor + chispas + sacudida.
  - *[Fase C]* La aguja tiembla en zona roja y caen gotas de tinta en `capas.frente` hasta `dur`.
- **B10 — `CUANDO TÚ LO NECESITAS` (`#E3E8F0`):**
  - *[Fondo+Medio]* Fachada de banco en `medio` con luz roja de alarma arriba.
  - *[Fase A]* `crearVentanillaRechazo`: tras la ventanilla abierta brillan tus metas (ilustración de **casa** y **auto** en verde).
  - *[Fase B · `RECHAZADO`]* Una **cortina metálica roja baja de golpe con estruendo** tapando la casa y el auto, estampa `CRÉDITO RECHAZADO` y enciende la sirena superior + `fxPantalla.flash` + sacudida.
  - *[Fase C]* La luz de alarma gira y la cortina metálica vibra cerrada hasta `dur`.
- **B11 — `LA DEUDA QUE NO VES` (`#E3E8F0`):**
  - *[Fondo+Medio]* Escala graduada vertical (`0% → 100%`) en `medio`.
  - *[Fase A]* `crearTanqueCapacidad`: tu tubo de crédito lleno al `100%` en verde limpio.
  - *[Fase B · `REDUCE`]* Un **yunque/bloque gris metálico enorme (`DEUDA AJENA`) cae desde arriba**, aplastando el líquido verde hasta dejar solo un `30%` libre abajo + burbujas/salpicaduras en `frente`.
  - *[Fase C]* El bloque gris pesa sobre el resorte verde comprimido hasta `dur`. Cámara: `closeup`.
- **B12 — `EL PRECIO DE LA PENA` ★ ESTRELLA (`#14161A` · Espejo para COMPARTIDOS):**
  - *[Fondo+Medio]* Escenario oscuro `#14161A` con **3 conos de reflector** desde arriba y polvo flotando en `frente`.
  - *[Fase A]* Arriba un puente familiar/corazón se agrieta; debajo entran 3 `crearPersonajeAval` (`HERMANO`, `FAMILIAR`, `AMIGO`) en penumbra con `?` flotando arriba.
  - *[Fase B · `PENA` + silencio `0.30 s`]* Los reflectores laterales se apagan y un **foco dorado `#FFD23F` cae de golpe sobre el personaje central**, que gira mirando directo a cámara + cartel `¿QUIÉN DICE QUE SÍ POR PENA?`.
  - *[Fase C]* El haz dorado respira suave con partículas flotando mientras el personaje central parpadea hasta `dur`.
- **B13 — `ASÍ FUNCIONA EN TU PAÍS` (`#DCEBFB`):**
  - *[Fondo+Medio]* Mapa estilizado de todo el continente americano (`480 px` alto) con paralelos suaves.
  - *[Fase A]* 3 pines rojos 3D-flat caen con rebote sobre **EE. UU.**, **México** y **Sudamérica**.
  - *[Fase B · `PAÍS`]* Una **soga/cadena roja animada se dibuja conectando los 3 pines** con destello y chispas.
  - *[Fase C]* Ondas rojas pulsan alrededor de los 3 pines hasta `dur`. Cámara: `zoom: [1.02, 1.08]`.
- **B14 — `MÉXICO: AVAL Y BURÓ` (`#DCEBFB` · Escena propia, NO tarjeta):**
  - *[Fondo+Medio]* Cinta tricolor ondeando en `medio` + silueta urbana de México en `fondo`.
  - *[Fase A]* A la izquierda un **pagaré físico firmado**; a la derecha una carpeta roja gruesa `BURÓ DE CRÉDITO`.
  - *[Fase B · `BURÓ`]* Un **rayo/flecha roja eléctrica viaja en vivo desde la firma del pagaré hasta la carpeta de BURÓ**, encendiéndola con alerta + sacudida.
  - *[Fase C]* La carpeta `BURÓ` vibra con chispas rojas mientras ondea la cinta hasta `dur`. Cámara: `pan: [[-18,0],[18,0]]`.
- **B15 — `EE. UU.: CO-SIGNER` (`#DCEBFB` · Escena propia, NO tarjeta):**
  - *[Fondo+Medio]* Estrellas y franjas suaves + silueta de rascacielos en `medio`.
  - *[Fase A]* Hoja `CO-SIGNER` + mini-velocímetro `CREDIT SCORE` arriba y mazo de corte judicial a la derecha.
  - *[Fase B · `SCORE`]* Desde el día 1 la aguja del `CREDIT SCORE` cae y el **mazo judicial golpea con onda expansiva `DEMANDA DIRECTA`** + chispas.
  - *[Fase C]* La aguja tiembla baja y el mazo resuena hasta `dur`. Cámara: `closeup`.
- **B16 — `LATAM: FIADOR SOLIDARIO` (`#DCEBFB` · Escena propia, NO tarjeta):**
  - *[Fondo+Medio]* Silueta de Centro y Sudamérica con pines ámbar.
  - *[Fase A]* Un **escudo metálico azul (`BENEFICIO DE EXCUSIÓN`)** protege al fiador mientras una lupa recorre la letra pequeña.
  - *[Fase B · `RENUNCIA`]* Al iluminarse `RENUNCIA`, una grieta roja atraviesa el escudo y **lo parte físicamente en 2 mitades que caen hacia los lados** dejando al fiador sin escudo + sacudida.
  - *[Fase C]* Ambas mitades rotas oscilan en el suelo con chispas rojas hasta `dur`.
- **B17 — `CANDADO 1 Y 2` (`#D4F3E2`):**
  - *[Fondo+Medio]* Rayos luminosos menta + mesa limpia en `medio`.
  - *[Fase A]* Dos escenas físicas lado a lado: Candado 1 abriéndose sobre una **billetera verde abierta** (`PAGAR HOY`) y Candado 2 abriéndose sobre un **ojo/pantalla de app viendo cada pago** (`ACCESO`).
  - *[Fase B · `ACCESO`]* Ambos candados saltan abiertos con checks verdes SVG y confeti discreto en `frente`.
  - *[Fase C]* El ojo/app parpadea en verde y la billetera pulsa estable hasta `dur`. Cámara: `pullBack: true`.
- **B18 — `EL CANDADO 3` ★ ESTRELLA (`#D4F3E2` · Pago del bucle abierto):**
  - *[Fondo+Medio]* Destello radial dorado girando detrás + chispas doradas ascendentes en `frente`.
  - *[Fase A]* Regresa el **Candado #3 negro con `???`** del Beat 03 creciendo al centro (`420 px`). Una **llave dorada gigante** entra girando hacia la cerradura.
  - *[Fase B · `LIBERAR`]* La llave gira, el arco metálico **salta abierto con explosión (`fxPantalla.flash` + `lineasImpacto` + sacudida)**, rompe las cadenas rojas y revela un documento dorado brillante `CLÁUSULA DE LIBERACIÓN + GARANTÍA`.
  - *[Fase C]* Los eslabones rotos caen fuera y el documento dorado flota con lluvia de chispas hasta `dur`.
- **B19 — `¿Y SI YA FIRMASTE?` (`#FFF3D1`):**
  - *[Fondo+Medio]* Escritorio cálido con reloj de pared en `fondo`.
  - *[Fase A]* A la izquierda un teléfono llamando al banco que es tachado en vivo con brochazo X rojo (`NO SE BORRA`).
  - *[Fase B · `REFINANCIE`]* A la derecha entran **2 llaves/puertas verdes físicas** girando abiertas: puerta 1 `REFINANCIAR A SU NOMBRE` y puerta 2 `LIQUIDAR EL CRÉDITO` con checks verdes.
  - *[Fase C]* Luz verde sale por ambas puertas abiertas hasta `dur`. Cámara: `pan: [[20,0],[-15,0]]`.
- **B20 — `SEGURO Y GARANTÍA` (`#FFF3D1`):**
  - *[Fondo+Medio]* Sol cálido naciente + contrato limpio al centro.
  - *[Fase A]* Contrato abierto en el centro; desde arriba descienden **dos escudos verdes pesados** (`SEGURO VIDA Y DESEMPLEO` + `COPIA FIRMADA`).
  - *[Fase B · `SEGURO`]* Ambos escudos **encajan con golpe metálico sobre el contrato** formando un blindaje verde brillante con sello `PROTEGIDO` + chispas.
  - *[Fase C]* Un brillo diagonal recorre los dos escudos hasta `dur`.
- **B21 — `CÓMO DECIR QUE NO` (`#F6EFE2` · Valor compartible):**
  - *[Fondo+Medio]* Escena cálida de sala familiar (dos `crearPersonajeAval` frente a frente, tono sereno).
  - *[Fase A]* El familiar extiende un contrato y un bolígrafo; tu personaje levanta la mano con gesto `'firme'` y amable (sin enojo).
  - *[Fase B · `POLÍTICA`]* Brota una **burbuja de diálogo elegante con borde dorado** y un corazón verde al lado: *«Te quiero mucho, pero tengo la política personal de nunca mezclar crédito con familia»* + **silencio táctico `0.35 s`** al cierre.
  - *[Fase C]* El familiar asiente calmado y la burbuja brilla suave hasta `dur`. Cámara: `closeup`.
- **B22 — `PROTEGE TU FIRMA` ★ ESTRELLA (`#14161A` · Cierre Guardable + Debate + Loop):**
  - *[Fondo+Medio]* Regresa el fondo oscuro `#14161A` del Frame 0 con trama notarial y partículas doradas.
  - *[Fase A · 0.0→3.0 s]* Contraste visual rápido: reloj verde chiquito `5 MIN INCÓMODO` vs cadena/calendario rojo `10 AÑOS DE DEUDA` (golpe en `tBomba` `FIRMA`).
  - *[Fase B · 3.0→6.8 s]* `crearEscudoFinalAval`: tarjeta guardable ilustrada con los **3 mini-candados verdes** (1. Pagar hoy · 2. Ver cada pago · 3. Cláusula de liberación) legible ≥ 2.5 s + aviso `Informativo, no es asesoría legal`.
  - *[Fase C · 6.8→9.5 s]* Banner amarillo `#FFD23F` con 2 íconos enfrentados (mano firmando vs mano diciendo no): **`¿LE FIRMARÍAS A UN FAMILIAR O NI A TU MEJOR AMIGO?`** → últimos 6 frames regresan a `crearContratoYCadena` en el encuadre exacto de Frame 0 (loop).

---

## 5. Ingeniería de audio y diseño sonoro (Huella 100 % original)

### 5.1 Música original (`libreria/audio/musica/fondo_aval_v1.wav`)
Para evitar penalización de huella sonora duplicada frente a `cuenta_congelada` (`fondo_hielo_v1.wav`, La menor) y `buffett_v2` (`buffett_pulso_v2.wav`):
- Crear `scripts/generar_fondo_aval.py` basado en la arquitectura del generador adictivo, pero en **Mi menor (Em)** a **124 BPM**, con timbre de **bajo pizzicato tenso + tic-tac percusivo de reloj + arpegio de marimba oscura** en Actos 1–3 y **apertura armónica a Sol mayor (G)** al entrar al Acto 5 (Solución, B17).
- **Silencios tácticos programados:**
  - `0.30 s` en el Beat 12 justo antes de *"¿quién en tu familia siempre dice que sí por pena?"*.
  - `0.35 s` al cerrar el Beat 21 antes del remate final del Beat 22.
- Nivel en `guion.json`: `volumenDb: -12`, `ducking: { threshold: 0.04, ratio: 4.5, attack: 15, release: 220 }`.

### 5.2 Locución (`narrador_principal` — Qwen3-TTS)
- **Ritmo objetivo:** ~195–205 WPM. Pausas breves (`pausaPreSeg: 0.05`, `pausaPostSeg: 0.22–0.28`).
- **Alineación obligatoria:** correr `npm run anclas:palabras -- --proyecto=firma_de_aval` (`faster_whisper`) y luego `node proyectos/firma_de_aval/utileria/definir_bombas.mjs` para clavar cada `tBomba` al milisegundo real de la voz.

### 5.3 Tabla exacta de SFX por beat (22 beats · 123 SFX · ~51.9 SFX/min · crescendo 60–90 %)
Usar **exclusivamente** SFX verificados de `libreria/audio/sfx/`:

| Beat | SFX exactos (`nombre @ enSeg / enProgreso`, `volumenDb`) | Cant. |
|---|---|---:|
| **01** | `latido_grave` (0.02s, -6), `pop_titulo` (0.04s, -7), `clank_metal` (p 0.45, -8), `bomba_riser_hit` (p 0.80, -6), `whoosh_entrada` (p 0.96, -9) | 5 |
| **02** | `pop_titulo` (0.04s, -7), `pagina_voltea` (p 0.30, -9), `sello_goma` (p 0.74, -8), `bomba_riser_hit` (p 0.78, -7), `barrido_papel` (p 0.96, -9) | 5 |
| **03** | `pop_titulo` (0.04s, -7), `click_ui` (p 0.24, -10), `click_ui` (p 0.36, -10), `clank_metal` (p 0.60, -8), `bomba_riser_hit` (p 0.64, -6), `alerta_ping` (p 0.95, -9) | 6 |
| **04** | `pop_titulo` (0.04s, -7), `tachon_marcador` (p 0.74, -7), `bomba_riser_hit` (p 0.82, -6), `impacto_suave` (p 0.86, -8), `whoosh_corto` (p 0.96, -9) | 5 |
| **05** | `pop_titulo` (0.04s, -7), `pagina_voltea` (p 0.28, -9), `bomba_riser_hit` (p 0.36, -7), `sello_goma` (p 0.40, -8), `whoosh_entrada` (p 0.96, -9) | 5 |
| **06** | `pop_titulo` (0.04s, -7), `moneda_cae` (p 0.42, -9), `moneda_cae` (p 0.56, -9), `bomba_riser_hit` (p 0.62, -7), `barrido_papel` (p 0.96, -9) | 5 |
| **07** | `pop_titulo` (0.04s, -7), `pagina_voltea` (p 0.30, -9), `odometro_rodar` (p 0.55, -9), `bomba_riser_hit` (p 0.64, -7), `alerta_ping` (p 0.82, -8), `whoosh_corto` (p 0.96, -9) | 6 |
| **08** | `pop_titulo` (0.04s, -7), `sello_goma` (p 0.38, -7), `clank_metal` (p 0.52, -8), `bomba_riser_hit` (p 0.82, -6), `succion_vacio` (p 0.95, -9) | 5 |
| **09** | `pop_titulo` (0.04s, -7), `solari_flip` (p 0.36, -9), `glitch_error` (p 0.68, -8), `bomba_riser_hit` (p 0.78, -7), `whoosh_entrada` (p 0.96, -9) | 5 |
| **10** | `pop_titulo` (0.04s, -7), `tecla_maquina` (p 0.32, -10), `glitch_error` (p 0.74, -8), `bomba_riser_hit` (p 0.82, -6), `barrido_papel` (p 0.96, -9) | 5 |
| **11** | `pop_titulo` (0.04s, -7), `impacto_suave` (p 0.34, -8), `bomba_riser_hit` (p 0.66, -7), `succion_vacio` (p 0.74, -9), `whoosh_corto` (p 0.96, -9) | 5 |
| **12** | `pop_titulo` (0.04s, -7), `tictac_reloj` (p 0.54, -11), `alerta_ping` (p 0.74, -9), `bomba_riser_hit` (p 0.86, -7), `whoosh_entrada` (p 0.96, -9) | 5 |
| **13** | `pop_titulo` (0.04s, -7), `click_ui` (p 0.26, -10), `bomba_riser_hit` (p 0.44, -7), `solari_flip` (p 0.66, -8), `clank_metal` (p 0.82, -9), `barrido_papel` (p 0.96, -9) | 6 |
| **14** | `pop_titulo` (0.04s, -7), `pagina_voltea` (p 0.28, -9), `sello_goma` (p 0.56, -8), `bomba_riser_hit` (p 0.82, -7), `alerta_ping` (p 0.86, -8), `whoosh_corto` (p 0.96, -9) | 6 |
| **15** | `pop_titulo` (0.04s, -7), `tecla_maquina` (p 0.26, -10), `bomba_riser_hit` (p 0.48, -7), `glitch_error` (p 0.54, -8), `impacto_suave` (p 0.78, -8), `barrido_papel` (p 0.96, -9) | 6 |
| **16** | `pop_titulo` (0.04s, -7), `pagina_voltea` (p 0.28, -9), `bomba_riser_hit` (p 0.56, -7), `hielo_crujir` (p 0.62, -8), `rasgado_ticket` (p 0.80, -8), `whoosh_entrada` (p 0.96, -9) | 6 |
| **17** | `pop_titulo` (0.04s, -7), `click_ui` (p 0.26, -9), `sello_llenado` (p 0.44, -8), `bomba_riser_hit` (p 0.70, -6), `anillo_tintineo` (p 0.76, -8), `confeti_pop` (p 0.86, -8), `whoosh_corto` (p 0.96, -9) | 7 |
| **18** | `pop_titulo` (0.04s, -7), `llave_abrir` (p 0.42, -6), `bomba_riser_hit` (p 0.48, -5), `confeti_pop` (p 0.54, -8), `anillo_tintineo` (p 0.70, -8), `cierre_feliz` (p 0.86, -8), `barrido_papel` (p 0.96, -9) | 7 |
| **19** | `pop_titulo` (0.04s, -7), `tachon_marcador` (p 0.30, -8), `click_ui` (p 0.54, -10), `bomba_riser_hit` (p 0.76, -7), `sello_llenado` (p 0.80, -8), `cierre_feliz` (p 0.88, -9), `whoosh_entrada` (p 0.96, -9) | 7 |
| **20** | `pop_titulo` (0.04s, -7), `encaje_pvc` (p 0.30, -9), `bomba_riser_hit` (p 0.48, -7), `sello_goma` (p 0.68, -8), `anillo_tintineo` (p 0.82, -8), `whoosh_corto` (p 0.96, -9) | 6 |
| **21** | `pop_titulo` (0.04s, -7), `impacto_suave` (p 0.34, -8), `bomba_riser_hit` (p 0.62, -7), `sello_llenado` (p 0.74, -8), `barrido_papel` (p 0.95, -9) | 5 |
| **22** | `pop_titulo` (0.04s, -7), `bomba_riser_hit` (p 0.26, -7), `click_ui` (p 0.50, -9), `cierre_feliz` (p 0.66, -8), `tictac_reloj` (p 0.95, -11) | 5 |

- **Masterización obligatoria:** `npm run mezcla:pro -- --proyecto=firma_de_aval --publicar` → verificar **`−14.0 ± 1.0 LUFS`**, **`≤ −1.5 dBTP`** y compatibilidad mono.

---

## 6. Estrategia de publicación en Facebook Reels (Lista para copiar y pegar)

### 6.1 Portada manual (`salida/firma_de_aval/portada_frame_0.png`)
- Exportar el **Frame 0** en `1080×1920`: fondo `#14161A`, contrato + cadena roja, titular gigante **`SI FIRMAS DE AVAL`** (`AVAL` en amarillo `#FFD23F`). Sin texto pequeño; legible en miniatura de 120 px.

### 6.2 Copy principal (Primera línea = gancho visible antes de «Ver más»)
```text
El día que firmas de aval por un familiar, el banco te ve como el que paga primero ✍️⛓️

Antes de firmar como aval, fiador o co-signer, revisa estos 3 candados (el 3º es el que casi nadie pide) 👇

🔒 1. Nunca firmes un monto que no puedas pagar hoy
🔒 2. Exige acceso para ver cada pago al día
🔒 3. Pide cláusula de liberación o garantía aparte

¿Tú le firmarías de aval a un familiar, o ni a tu mejor amigo?

Contenido educativo e informativo, no es asesoría legal ni financiera.

#FinanzasPersonales #Credito #EducacionFinanciera
```
- **Reglas estrictas:** Máximo 3 hashtags específicos (sin `#viral`), cero enlaces externos, cero cebos de interacción (*"comenta"*, *"comparte"*, *"etiqueta"*).

### 6.3 Primer comentario fijado (publicar a los 1–2 minutos)
> `¿Conoces a alguien que terminó pagando la deuda de otro por firmar de aval? Cuenta qué pasó (sin nombres) 👇`

- **Protocolo de la primera hora:** responder cada comentario con una frase corta y una pregunta de vuelta para mantener vivo el hilo dentro del Reel.

### 6.4 Metas en Meta Insights (2 h · 24 h · 72 h)
- **Vistas de 3 s / reproducciones:** `≥ 60–65 %` (si a las 2 h es `< 55 %`, probar Gancho B en una pieza nueva).
- **Porcentaje promedio de reproducción (en 2:20):** `≥ 30–38 %` (≈ 45–55 s promedio).
- **Compartidos + guardados:** `≥ 1.5–2.5 %` de las vistas totales.
- **Comentarios:** ratio alto impulsado por las dos preguntas (cierre + primer comentario).

---

## 7. Flujo obligatorio de 2 Compuertas (ahorro 60–70 % de tokens · medición exacta)

> **Reglas duras del repo (no negociables):**
> 1. **Lee SOLO `reglas/API_LIBRERIA.md` (78 líneas) + los esqueletos `--modo=papel2d`:** **PROHIBIDO** leer archivos fuente de `libreria/` o `utileria/` de proyectos viejos (`cuenta_congelada`, `dinero_banco_fallecido`, etc.).
> 2. **Cero archivos visuales antes de pasar Compuerta 1 en verde:** ajusta `guion.json` y los SFX con `auditoria_qa.mjs --solo-guion-audio` antes de tocar `index.html`, `proyecto.js`, `utileria/*.js` o un solo beat.
> 3. **Programación visual en tandas de 5–6 beats continuando la MISMA sesión:** evita timeouts de 15 min y aprovecha la caché de contexto.
> 4. **Mide el impacto real en cada fase:** corre `npm run tokens:runs` al cerrar cada fase para importar el consumo **exacto** y compararlo contra los **`545,827` tokens de `cuenta_congelada`**.

### Estructura de archivos del proyecto
```text
proyectos/firma_de_aval/
├── PLAN_MAESTRO_firma_de_aval.md    ← Este documento (contrato único)
├── proyecto.json                    ← Manifiesto (22 beats, 720×1280, 30 fps)
├── guion.json                       ← Textos exactos, voz, música fondo_aval_v1 y SFX
├── index.html                       ← Generado / montado en Compuerta 2
├── proyecto.js                      ← Orquestador + precargarFuentes() (Compuerta 2)
├── utileria/
│   ├── contrato.js                  ← Paleta C, FONDO_BEAT, BOMBAS y los 10 props SVG propios
│   └── anclasPalabras.js            ← Autogenerado por npm run anclas:palabras
└── beats/
    └── beat_01.js … beat_22.js      ← Esqueletos (--modo=papel2d) completados en 4 tandas
```

---

### COMPUERTA 1 — Guion, Música, Voz y QA sin navegador *(YA COMPLETADA EN DISCO — NO REHACER)*

> **IMPORTANTE PARA RE-EJECUCIÓN:** `guion.json`, `libreria/audio/musica/fondo_aval_v1.wav`, `salida/firma_de_aval/audio_tiempos.json`, `utileria/anclasPalabras.js` y `salida/firma_de_aval/qa_guion_audio.json` **ya están generados y validados**. **NO regeneres audio ni toques `guion.json`.** Crea respaldo primero con `node scripts/snapshots.mjs crear --proyecto=firma_de_aval --etiqueta=pre_mejora_visual` y arranca directo en **Compuerta 2**.

- *(Referencia de Compuerta 1 solo si se ejecutara desde cero en un entorno limpio: crear `generar_fondo_aval.py`, `proyecto.json`, `guion.json` → `npm run audio` + `npm run anclas:palabras` + `node scripts/auditoria_qa.mjs --proyecto=firma_de_aval --solo-guion-audio` hasta `≥ 88/100` → `npm run tokens:runs`.)*

---

### COMPUERTA 2 — Gráficos en Tandas de 5–6 Beats + Visión + Render *(misma sesión con caché)*

**Modelos recomendados:** `Gemini 4 Hydrogen` (visión nativa) o `nemotron-3.5-super-vl-free` (4/6 OK, visión `-vl`). **Prohibido:** `deepseek-v4.1-flash-free` (0/2 OK).

- **Fase 2.0 — Base visual y esqueletos automáticos (continuar misma sesión):**
  1. Leer **únicamente** `reglas/API_LIBRERIA.md` (78 líneas). **Prohibido leer `libreria/*.js` ni `utileria/` de proyectos viejos.**
  2. Generar los 22 esqueletos automáticamente:
     ```bash
     npm run esqueleto:beat -- --proyecto=firma_de_aval --modo=papel2d --todos
     ```
  3. Crear `utileria/contrato.js` (paleta `C`, `FONDO_BEAT`, `BOMBAS` y los 10 componentes SVG de la sección 4), `index.html` y `proyecto.js`.
  4. Validar `npm run pre:vuelo -- --proyecto=firma_de_aval --solo-sintaxis` y correr `npm run tokens:runs`.

- **Programación visual en 4 tandas cortas de 5–6 beats (MISMA sesión para mantener caché de contexto):**

| Tanda | Beats | Beats estrella (custom 80/20) | Verificación visual en vivo (`ver_beats.png`) | Medición real al cerrar tanda |
|---|---|---|---|---|
| **2.1** | `1..6` (6 beats) | **B01** (Portada Frame 0) | `npm run ver:beats -- --proyecto=firma_de_aval --beats=1..6` | `npm run tokens:runs` |
| **2.2** | `7..12` (6 beats) | **B12** (Espejo 3 siluetas) | `npm run ver:beats -- --proyecto=firma_de_aval --beats=7..12` | `npm run tokens:runs` |
| **2.3** | `13..18` (6 beats) | **B18** (Pago Candado #3) | `npm run ver:beats -- --proyecto=firma_de_aval --beats=13..18` | `npm run tokens:runs` |
| **2.4** | `19..22` (4 beats) | **B22** (Tarjeta guardable + Loop) | `npm run ver:beats -- --proyecto=firma_de_aval --beats=19..22` | `npm run tokens:runs` |

**Protocolo visual obligatorio en cada tanda:**
1. Editar los esqueletos de la tanda usando `componerBeatPapel2D`, `secuenciaTransiciones`, `crearSincronizadorAnclas`, `aplicarEntrada2D` y `utileria/contrato.js` (15–40 líneas en beats narrativos; custom completo en los 4 beats estrella).
2. Correr `npm run pre:vuelo -- --proyecto=firma_de_aval --solo-sintaxis`.
3. Correr `npm run ver:beats -- --proyecto=firma_de_aval --beats=X..Y` y **abrir `salida/firma_de_aval/ver_beats.png` con `read_file` (visión)** verificando: (a) héroe dentro de `x: 36–660, y: 345–845` sin chocar con subtítulos (`y ≥ 868`), (b) titular/bomba legibles, (c) cero emojis tofu, (d) contraste alto en móvil, (e) nada en zona prohibida `y > 975` / `x > 664`, (f) B01 portada limpia y B22 tarjeta guardable ≥ 2.5 s.
4. Corregir si algo falla, re-verificar PNG y cerrar la tanda con `npm run tokens:runs`.

- **Fase 2.5 — QA completo, Masterización, Render y Benchmark vs. `cuenta_congelada`:**
  ```bash
  npm run pre:vuelo
  npm run qa -- --proyecto=firma_de_aval
  npm run mezcla:pro -- --proyecto=firma_de_aval --publicar
  npm run render:rapido -- --proyecto=firma_de_aval
  npm run tokens:runs
  npm run aprendizajes
  node scripts/actualizar_mapa.mjs
  ```
  - Exportar `salida/firma_de_aval/portada_frame_0.png`, verificar `ffprobe` (video = audio), `−14.0 ± 1.0 LUFS` / `≤ −1.5 dBTP`, y reportar el **ahorro exacto en tokens frente a los `545,827` tokens de `cuenta_congelada`**.

#### Prompt listo para re-ejecutar Compuerta 2 (con Puerta Anti-PowerPoint)
- **Paso 1 (Fase 2.0 — Rehacer biblioteca `utileria/contrato.js`):** *"Lee ÚNICAMENTE `reglas/API_LIBRERIA.md` y `proyectos/firma_de_aval/PLAN_MAESTRO_firma_de_aval.md` (secciones 3.4, 4.1 y 7). PROHIBIDO leer archivos fuente de `libreria/` o `utileria/` de otros proyectos y PROHIBIDO tocar `guion.json` o regenerar audio (Compuerta 1 ya está en verde). Crea respaldo con `node scripts/snapshots.mjs crear --proyecto=firma_de_aval --etiqueta=pre_mejora_visual`. Reescribe `proyectos/firma_de_aval/utileria/contrato.js` implementando `poblarFondoAval` y los 12 props SVG ilustrados con sub-piezas animables de la sección 4.1 (CERO tarjetas rectangulares de texto plano, escala heroica `440–580 px`). Valida con `npm run pre:vuelo -- --proyecto=firma_de_aval --solo-sintaxis` y corre `npm run tokens:runs`."*
- **Paso 2 (Tandas `1..6`, `7..12`, `13..18`, `19..22`, continuando la MISMA sesión):** *"Continuando esta misma sesión, reescribe SOLO los beats `X..Y` siguiendo la sección 4.2 y las 5 Reglas Duras de 3.4: (a) CERO cajas-con-texto como héroe, usa los 12 props animables de `utileria/contrato.js`; (b) puebla SIEMPRE las 4 capas `fondo`, `medio`, `heroe` y `frente` + `crearFXPantalla`; (c) recuerda que `t` en `render(o, t, ctx)` está en SEGUNDOS reales (`0 → dur`, NUNCA `0.04..0.72`), repartiendo Fase A, transformación física en `tBomba` (Fase B) y vida continua hasta `dur` (Fase C). Corre `npm run pre:vuelo -- --proyecto=firma_de_aval --solo-sintaxis`, corre `npm run ver:beats -- --proyecto=firma_de_aval --beats=X..Y`, ABRE `salida/firma_de_aval/ver_beats.png` con tu visión y RECHAZA/re-anima cualquier beat donde los frames 50%/75%/92% se vean congelados o parezcan un letrero. Cierra la tanda con `npm run tokens:runs` comparando contra los 545,827 tokens de `cuenta_congelada`."*

---

## 8. Checklist de aceptación antes de publicar

- [ ] **Gancho y portada:** Frame 0 descubierto (`X6_INICIAL`), alto contraste, titular `SI FIRMAS DE AVAL`, promesa completa en `≤ 4.8 s`.
- [ ] **Retención > 2 min:** Bucle abierto en B03 (Candado #3 con `???`), 4 re-ganchos cada ~22 s, pago del bucle en B18, cambio visual cada `≤ 2.2 s`.
- [ ] **Disparadores de interacción:** Espejo de 3 siluetas en B12 (compartidos), tarjeta guardable ≥ 2.5 s en B22 (guardados), pregunta de 2 bandos en B22 + primer comentario de anécdotas (comentarios).
- [ ] **Zona segura Facebook Reels:** Nada importante en `y > 975` ni `x > 664`; subtítulos karaoke en `y: 868–958`; cero emojis Unicode (solo SVG).
- [ ] **Audio y QA:** Música `fondo_aval_v1.wav` original, silencios tácticos en B12 y B21, **Fórmula Stupy Doo ≥ 88/100**, mezcla en **`−14 ± 1 LUFS`** y **`≤ −1.5 dBTP`**, prueba sin sonido superada.
- [ ] **Veracidad y ética:** Cero cifras inventadas, cero marcas bancarias reales, aviso *"Contenido educativo e informativo, no es asesoría legal ni financiera"* en la descripción.
