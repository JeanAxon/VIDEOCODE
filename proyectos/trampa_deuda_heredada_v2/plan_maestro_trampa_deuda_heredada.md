# PLAN MAESTRO v3.2 — `trampa_deuda_heredada_v2`

> **Para el agente IA ejecutor en VIDEOCODE.** Proyecto **100 % nuevo e independiente** (no reutiliza guion, paleta, tipografía, música ni utilería visual de `deudas_fallecido`, `cuenta_congelada`, `firma_de_aval` ni Buffett). Antes de tocar código, lee `APRENDIZAJES.md`, `mapa/INDICE.md` y `reglas/limites_duros.json`, y ejecuta el flujo de **2 compuertas** (guion + audio aprobados antes de animar un solo beat).
>
> **Reglas fijas del autor:** duración final **≥ 2:00** (objetivo **2:20–2:50**); **prohibido hacer series** ("parte 2", "sígueme para la siguiente"); todo el código, rutas, variables y comentarios en **español**; ninguna marca bancaria real; todo dato legal marcado `[VERIFICAR]` debe validarse en fuentes oficiales o suavizarse antes de cerrar `guion.json`.
>
> **Qué es esta v3:** la v2 se reescribió con las estadísticas reales de Facebook del 27-nov al 4-dic-2026 y con el análisis de por qué `cuenta_congelada` explica bien y los demás videos no. La v2 queda como `plan_maestro_trampa_deuda_heredada_v2_respaldo.md` (solo consulta).
>
> **v3.2 (4-dic-2026):** revisión contra el CSV de Facebook (27-nov → 4-dic). Los datos de la v3 coinciden con el CSV; lo que cambia es la interpretación (§1 puntos 6–10), la llegada al giro del seguro (beat 5 ≤ 0:22), el presupuesto de palabras (la base de la v3 fallaba la puerta), un error de `velocidadVoz` en §8 y las metas/plan B de §10. La v3 queda en `plan_maestro_trampa_deuda_heredada_v3_respaldo.md` (solo consulta). Detalle en §11.

---

## 1. Diagnóstico con datos reales (13 reels, 27-nov → 4-dic-2026)

| Video | Dur. | Vistas | Seg. promedio vistos | % visto | Compartidos | Guardados | Comentarios |
|---|---|---|---|---|---|---|---|
| **`cuenta_congelada`** (qué pasa con tu dinero al fallecer) | 166 s | **20.360** | **37,6** | **22,6 %** | **84** (4,1/1.000) | **124** (6,1/1.000) | 6 |
| Tarjeta de débito: 3 trampas | 146 s | 5.668 | 23,1 | 15,8 % | 8 | 18 | 2 |
| Buffett v2 | 156 s | 5.098 | 38,5 | 24,7 % | 5 | 17 | 0 |
| `dinero_banco_fallecido` | 194 s | 3.618 | 36,6 | 18,9 % | 7 | 22 | 0 |
| **`deudas_fallecido`** ("¿Crees que las deudas de un familiar se heredan…?") | 170 s | **2.309** | 31,6 | 18,6 % | **1** | **2** | 0 |
| `firma_de_aval` | 154 s | 377 | 15,2 | 9,9 % | 0 | 0 | 0 |
| Infonavit | 158 s | 250 | 9,4 | 5,9 % | 0 | 1 | 0 |
| Cobro desconocido en tarjeta | 66 s | 280 | 9,7 | 14,7 % | 0 | 0 | 0 |

(Los reels de política de Ecuador —CPCCS/papeleta— tuvieron 8.968 y 13.981 vistas, pero pagan unas 3–5 veces menos por 1.000 vistas que los de finanzas con público MX/EE. UU.: ~0,04 USD vs ~0,12–0,23 USD por 1.000.)

**Conclusiones que mandan en este plan:**

1. **Solo `cuenta_congelada` despegó**, y lo hizo por **guardados y compartidos** (utilidad: "guárdalo / mándaselo a tu familia"), no por comentarios. Los 4 videos con pregunta en la descripción ("cuéntanos tu experiencia…") dieron 0–2 comentarios en total. **Dejar de perseguir comentarios como meta; la meta son guardados + compartidos.**
2. **El tema "deuda del fallecido" ya se probó una vez y quedó en 2.309 vistas** (`deudas_fallecido`), y los dos videos vecinos (aval, Infonavit) están en 250–377. El grupo ganador fue **"tu ahorro está en riesgo y nadie te avisa"**; el grupo débil es **"cuidado, te pueden cobrar"**. Por eso esta v3 **no repite el ángulo "no pagues"**: abre con el hallazgo (el seguro que puede dejar la deuda en cero) y deja las defensas legales para después.
3. **Los que no arrancan se quedan atascados en ~250–380 impresiones** con 6–15 % de retención: Facebook enseña el reel a una muestra pequeña y, si esa muestra no se queda, no lo empuja. Quien decide es el **arranque (primeros 3–5 s) y la promesa de la portada**, no la hora ni los hashtags. (Ojo: `firma_de_aval` e Infonavit se subieron el 4-dic y pueden estar aún muy frescos; `cuenta_congelada` tardó ~20 h en llegar a 9.876. Aun así, su retención inicial es la peor de la semana.)
4. **Lo que se ve de `cuenta_congelada` en retención:** mayor caída en el segundo 4 → el **primer enunciado debe durar ≤ 2,5–3 s** y contener ya el gancho.
5. **Hipótesis a probar (no demostrada):** subir 4 reels en 24 h (3-dic: 4 videos; 4-dic: 2) puede repartir la muestra inicial y la atención. Probar máx. **2 reels/día separados ≥ 8 h**.
6. **(v3.2) La línea base real es baja.** Mediana de los 8 reels de finanzas = 2.964 vistas; solo 1 de 8 pasó de 6.000 (`cuenta_congelada`) y 5 de 8 quedaron < 4.000. 12.000 vistas es un resultado "viral", no el resultado normal. (Aval e Infonavit llevan solo horas publicados: son cota baja.)
7. **(v3.2) El tema solo no explica el éxito.** `dinero_banco_fallecido` (mismo tema, 194 s) sacó 3.618 vistas vs 20.360 de `cuenta_congelada` (5,6× menos). Diferencias visibles en el CSV: el título de `cuenta_congelada` prometía un beneficio ("…y cómo evitar que se congele") y se publicó a las 08:00, no a las 19:01. Con n = 1 no se puede separar cuál pesó: el "ADN" de §2 es una **hipótesis a probar**, no una receta demostrada.
8. **(v3.2) Los comentarios sí existen, pero en el público de Ecuador.** Política/local: 1,8–3,2 comentarios por 1.000 vistas (Catamayo 29, papeleta 25, CPCCS 24; el CPCCS además 85 compartidos y 26 guardados con 8.968 vistas). Finanzas MX/EE. UU.: 0–0,35. La regla "no perseguir comentarios" vale para finanzas, no para todo el canal.
9. **(v3.2) Ingresos: poco y no proporcionales a las vistas.** USD por 1.000 vistas: `cuenta_congelada` 0,124 (la más baja de finanzas), débito 0,138, Buffett 0,222, `deudas_fallecido` 0,225, `dinero_banco_fallecido` 0,227, política Ecuador ≈ 0,045. Los 13 reels de la semana sumaron ≈ 7,46 USD; `cuenta_congelada` ≈ 2,52 (34 %). A 12.000 vistas este video rendiría ≈ 1,5–2,7 USD: importa tanto **cuánto cuesta producir** cada video como cuántas vistas saca.
10. **(v3.2) Dos supuestos de la v3 sin respaldo en este CSV:** (a) la descripción corta "tipo búsqueda": hay descripciones largas y cortas tanto entre los ganadores como entre los perdedores; (b) "2 reels/día": el reel de débito se subió 73 min después del del cinturón y sacó 4,7× más vistas. Se mantienen como precaución barata, no como causa. Además, este CSV no trae retención por segundo: las cifras de retención de §10 (3 s, 20 s, pico) vienen de las curvas por video, no de este archivo.

---

## 2. El ADN de `cuenta_congelada` (por qué "explica bien") y cómo se aplica aquí

| Ingrediente | Cómo lo hace `cuenta_congelada` | Qué estaba mal en la v2 | Aplicación en la v3 |
|---|---|---|---|
| **Una sola idea-madre dicha con palabras del mismo campo** | Hielo/congelador/derretir/bajo cero aparecen **en la locución** de casi todos los beats; el espectador carga un solo modelo mental. | La metáfora (línea roja + báscula) vivía solo en la animación; la locución casi no la mencionaba. | La locución repite **"la línea roja"** y **"cruzarla"** (beats 4, 12, 20). La báscula queda como apoyo visual en 4 y 11, no como segunda metáfora. |
| **Gancho = un hecho que "nadie te avisa"** | "Se congela el mismo día, y nadie te lo avisa." | Gancho imperativo y genérico ("No pagues esa deuda todavía"). | Gancho = **"Murió debiendo, y ahora te llaman a ti. Pero esa deuda puede estar pagada, y nadie te lo dice."** |
| **Escena concreta antes de explicar** | Beat 2: la familia en el cajero, "saldo no disponible". | Beat 2 ya era escena (se conserva). | Beat 2: cobrador por teléfono en pleno duelo. |
| **Pregunta del espectador → respuesta inmediata** | "¿El banco se queda con ese dinero? No, pero tampoco lo entrega." | Preguntas retóricas sin respuesta pegada. | Beat 3: "¿Te toca pagarla a ti? En la mayoría de países, no. Pero…". |
| **El porqué con un experimento mental** | "Imagina lo contrario…" (beat 6) hace que la regla se sienta justa y comprensible. | Se explicaba con jerga (FDCPA, beneficio de inventario, *community property*) sin porqué. | Beat 4 da el porqué en una frase (la deuda es del fallecido, se cobra de lo que dejó). Jerga solo en los beats 17–19, una vez y traducida. |
| **Tensión que sube por etapas** | Congelada → la vida no espera → 5–10 años y pasa al Estado → "el ahorro se evapora". | El giro fuerte (el seguro) llegaba en el beat 11, pasados ~60 s, cuando la audiencia ya se fue (promedio visto ≈ 37 s). | **El giro del seguro sube al beat 5 (~0:20)** y el plazo ("tiene fecha límite") crea la urgencia en el 8. |
| **Un solo bucle abierto y una sola lista** | "Cuatro papeles" (beat 13), luego "una cuenta que nunca se congela" (beat 17). | **Cuatro listas** (3 errores, adicional vs. titular, 3 pasos, 4 países) → confusión. | **Dos listas, cada una anunciada con número:** "tres errores" (beat 9) y "tres pasos" (beat 13). Se elimina el beat de "adicional no es titular" (pasa a nota visual en el beat 12). |
| **Cierre = regalo + acción compartible** | "El mejor regalo… una lista… comparte con alguien que tenga una cuenta." (84 compartidos, 124 guardados). | CTA de comentario ("¿sabías lo del seguro?"): en el público de finanzas MX/EE. UU. los CTA de comentario no funcionan. | Cierre = **un papel para la familia** + "envíaselo a alguien con un préstamo". |
| **Frases afirmativas, una sola idea por beat (~15–25 palabras)** | Casi sin condicionales. | Cada frase llevaba "puede / en general / algunos / suele" + `[VERIFICAR]`: suena inseguro, no explica. | **Máx. 1 matiz por beat.** El aviso legal completo va una vez en el beat 21 y en la franja fija. |

---

## 3. Cambios obligatorios respecto a la v2

| Palanca | v2 | v3 |
|---|---|---|
| Orden de la historia | Gancho → ley → 3 errores → **seguro (beat 11)** → países → pasos | Gancho → ley (línea roja) → **seguro (5–8)** → 3 errores (9–12) → 3 pasos (13–16) → países (17–20) → cierre (21) |
| Primer enunciado | ≈ 4–5 s, imperativo | **≤ 2,5–3 s**, hecho concreto ("Murió debiendo, y ahora te llaman a ti.") |
| Titular/portada | NO PAGUES ESA DEUDA TODAVÍA | **MURIÓ DEBIENDO: ¿LA PAGAS TÚ?** (pregunta que el espectador ya se hace) |
| Meta social | Comentarios ≥ 1,0/1.000 | **Guardados ≥ 6/1.000 y compartidos ≥ 4/1.000** (nivel `cuenta_congelada`); comentarios ≥ 0,3/1.000 |
| Descripción de Facebook | Frase larga con tensión | Una frase corta, tipo búsqueda ("qué pasa con…"), como la de `cuenta_congelada` + 8 hashtags |
| Comentario fijado | Pregunta para comentar | **Lista útil para guardar** (palabras que buscar en el contrato) |
| Países | 4 beats (MX×2, EE. UU.×2) | 3 beats (MX, EE. UU., excepción EE. UU.) + 1 beat de prevención personal |
| SFX | "2–3 por beat" (contradecía los ~48/min) | **4–6 por beat, promedio total ≤ 6,2** (la puerta es 3,5–6,5 y `cuenta_congelada` falló por EXCESO: 6,62) + 1 SFX en los primeros 0,25 s de cada beat |
| Llegada al giro del seguro (v3.2) | Beat 5 ≈ 0:28–0:30 (82 palabras en beats 1–4) | **Beat 5 ≤ 0:22** (≤ 63 palabras en beats 1–4; la v3.2 usa 62) |

---

## 4. Blindaje anti-duplicado (huella 100 % original para Facebook)

Facebook frena la distribución si detecta coincidencias de huella visual o sonora con publicaciones previas. Todos estos elementos son obligatorios y **no se comparten** con `deudas_fallecido`, `cuenta_congelada`, `dinero_banco_fallecido` ni `firma_de_aval`:

| Dimensión | Decisión fija (nueva huella) | Referencia a evitar |
|---|---|---|
| **ID de proyecto** | `trampa_deuda_heredada_v2` | `deudas_fallecido` / `cuenta_congelada` |
| **Metáfora visual** | **LA LÍNEA ROJA**: tu bolsillo a la izquierda, la deuda del fallecido a la derecha, separados por una barrera física roja que nadie puede cruzar… hasta que un error la rompe. La báscula (bienes vs. deudas) es solo un apoyo en los beats 4 y 11. | Sobres/buzón (`deudas_fallecido`), hielo (`cuenta_congelada`), tickets (`dinero_banco_fallecido`). |
| **Paleta de fondos por acto** | Acto 1 Gancho (1–4): **Amarillo señal `#FFF1A8`** · Acto 2 El seguro (5–8): **Gris azulado claro `#D9E4EC`** · Acto 3 Tres errores (9–12): **Coral alerta `#FFD4C8`** · Acto 4 Tres pasos (13–16): **Salvia `#D8F3DC`** · Acto 5 Países (17–20): **Menta fresca `#C7F2E3`** · Beat 21: vuelve **`#FFF1A8`**. | Hielo `#C9EDF6` y crema `#F4E9D2`. |
| **Acentos** | Tinta `#111318`, rojo línea `#E63946`, verde escudo `#0F9D58`, azul ley `#1D4ED8`, naranja cobrador `#F97316`, amarillo karaoke `#FFE14D`. | Violetas de proyectos previos (**transición `X5` prohibida**). |
| **Tipografía** | **`Rubik` (800/900)** para titulares/bombas + **`IBM Plex Mono`** para montos (registradas en `utileria/fuentes.js` sin tocar `@libreria/papel2d`; usar otra fuente libre de `/libreria/fuentes/` solo si `Rubik` no está instalada, pero **nunca** `Inter`, `Montserrat`, `Barlow Condensed` ni `Poppins`). | `Inter` (`cuenta_congelada`), `Barlow`/`Poppins` (`deudas_fallecido`). |
| **Música** | **Verificar primero `reglas/limites_duros.json`**. Usar una pista oficial de `libreria/audio/musica/` que **no** se haya usado en `cuenta_congelada` (`fondo_hielo_v1.wav`), `deudas_fallecido` (`fondo_buzon_v1.wav`), `firma_de_aval` ni Buffett. Solo generar una pista nueva (ej. 126 BPM, pulso percusivo seco en Re menor) si `limites_duros.json` lo permite. | `fondo_hielo_v1`, `fondo_buzon_v1`, pistas de Buffett. |
| **Estructura y encuadre** | 21 beats · Motor `@libreria/papel2d/index.js` con utilería propia `utileria/linea_roja.js` (4 capas activas con `poblarFondo*` continuo, props SVG articulados). **Sin piezas fantasma azules.** | Reutilizar `buzon.js`, `hielada.js` o `contrato.js`. |

---

## 5. Guion maestro de 21 beats (440–520 palabras · ~2:30–2:50, confirmar con audio real)

**Reglas de redacción y Compuerta 1** (umbrales tomados de las puertas reales de `scripts/auditoria_qa.mjs` y del QA medido de `cuenta_congelada`):
* **Una idea por beat, ≤ 25 palabras** (el beat 21 es la excepción del cierre). Un solo matiz ("puede", "suele") por beat como máximo; nada de cifras de frecuencia sin fuente ("casi nadie", "siempre", "nunca").
* **Presupuesto total: 440–520 palabras** (la puerta `palabras_totales` exige 436–559; con menos de 436 se cae por debajo). La base de la v3 sumaba **428 palabras (fallaba la puerta)**; la v3.2 suma **448**. **Beats 1–4 ≤ 63 palabras** para que el beat 5 empiece ≤ 0:22: si hay que añadir palabras, van después del beat 5, nunca antes.
* **`velocidadVoz: 1.10`** (nunca > `1.12`): con el narrador a 1,0 el WPM global tiene un techo de ~171 — medido en `cuenta_congelada` (448 palabras → 165,7 s → 162,2 WPM, fallo) — y la puerta `ritmo_wpm` exige 175–208 WPM. Verificar con `ffprobe` que `cache_audio/beat_01.wav` no sufra doble `atempo`.
* **Pausas por beat (`pausaPreSeg` + `pausaPostSeg`): media 0,37–0,47 s y máxima 0,62 s** (puertas exactas del QA). **Omitir `duracionMinSeg`** en todos los beats (evita silencios muertos de 1,5–2 s).
* **Beat 1 ≤ 21 palabras:** la puerta `duracion_gancho` exige que el audio del beat 1 dure 3,2–6,9 s, y el primer enunciado debe terminar antes de 3 s (medir con `audio_tiempos.json`). Si el TTS lo alarga, acortar la frase, no acelerar la voz.
* **La palabra bomba debe estar en la locución** y caer en ≤ 2,8 s en el beat 1.
* **Conectores de giro:** el QA solo cuenta **"pero" y "entonces" literales** (puerta ≥ 1,2 % de las palabras: con ~480 palabras son mínimo 6; dejar **8** de margen — ya repartidos abajo, no quitarlos al pulir). Los demás (*"en realidad"*, *"además"*, *"ojo con"*) ayudan al ritmo pero **no** suman a la puerta.
* **Cierre ritual:** el texto del beat 21 debe contener literal **"ya puedes"** (el QA busca `felicidades|ya puedes` en el último beat); `cuenta_congelada` falló esta puerta por no llevarlo.
* **La locución repite el vocabulario de la metáfora** ("línea roja", "cruzar", "cruzaste"): es lo que hace que el video se sienta explicado y no listado.
* **SFX: 4–6 por beat y promedio total ≤ 6,2** (la puerta `sfx_por_beat` es 3,5–6,5 y `cuenta_congelada` falló por EXCESO: 6,62), con **1 SFX en los primeros 0,25 s de cada beat** (puerta `cortes_con_sfx` ≥ 50 %), densidad total 36,8–66,4 SFX/min, crescendo en 9–16 y aterrizaje limpio en 17–21.

| # | Acto | Titular (≤ 2 líneas) | Bomba | Locución base (pulir sin superar 25 pal./beat) | Acción visual (`linea_roja.js`) y verificación |
|---|---|---|---|---|---|
| **01** | Gancho | MURIÓ DEBIENDO: ¿LA PAGAS TÚ? | `LLAMAN` | Murió debiendo, y ahora te llaman a ti. Pero esa deuda puede estar pagada, y nadie te lo dice. | **Frame 0 = portada (`entra: null`)**: línea roja vertical; a la izquierda un teléfono vibrando con `$15,000`, a la derecha tu cartera. Bomba ≤ 2,8 s. |
| **02** | Gancho | LA LLAMADA EN DUELO | `HOY` | Un cobrador te pide un abono hoy, en pleno duelo, para frenar intereses. | **Sin puente meta.** Teléfono vibrando (fuente ≥ 54 px) con burbuja `"$250 HOY"` empujando hacia la línea roja. |
| **03** | Gancho | ¿TE TOCA PAGAR? | `NO` | ¿Te toca pagarla? En la mayoría de países, no. `[VERIFICAR]` | Un billete choca contra la línea roja y rebota; un candado verde se cierra sobre tu bolsillo (la barrera aguanta; se romperá en el beat 10). |
| **04** | Gancho | LA LÍNEA ROJA | `LÍNEA` | Esa es la línea roja: la deuda sale de lo que él dejó, no de tu bolsillo. Pero antes, revisa algo. `[VERIFICAR]` | Se despliega la **báscula**: plato izquierdo `"BIENES"`, plato derecho `"DEUDAS"`; tu cartera queda fuera, protegida. Al final, una sombra verde asoma detrás del recibo (teaser del beat 5). |
| **05** | El seguro | EL SEGURO OCULTO | `SEGURO` | En realidad, muchos préstamos y tarjetas traen un seguro por fallecimiento: el seguro de desgravamen o de vida deudores. | Fondo gris azulado; una póliza escondida detrás del recibo de deuda se ilumina en verde escudo. `[VERIFICAR]` |
| **06** | El seguro | PAGA LA DEUDA | `SALDO` | Entonces, si el crédito estaba vigente, la aseguradora puede pagarle al banco todo el saldo: la deuda queda en cero y las llamadas paran. | Sello circular `"CUBIERTO"` cae sobre `$15,000` y el odómetro baja a `$0`. `[VERIFICAR condiciones generales]` |
| **07** | El seguro | NO SE ACTIVA SOLO | `RECLAMA` | Pero ojo: este seguro no suele activarse solo. Si la familia no lo reclama, el banco sigue cobrando como si nada. | Póliza verde enterrada bajo una pila de papeles; el teléfono sigue vibrando. |
| **08** | El seguro | TIENE FECHA LÍMITE | `PLAZO` | Además, el reclamo tiene plazo: si pasa demasiado tiempo, la aseguradora puede negarlo y la deuda sigue en pie. Por eso, reclámalo cuanto antes. | Reloj de arena + calendario pasando hojas; la póliza verde se vuelve gris al agotarse el tiempo. `[VERIFICAR plazos por país; no dar cifra]` |
| **09** | Tres errores | TRES ERRORES EN DUELO | `TRES` | Entonces, ¿por qué tantas familias terminan pagando por años? Por tres errores que se cometen en pleno duelo, y todos se pueden evitar. | Contador Flip Solari `0/3` entra arriba; tres sellos rojos caen golpeando la línea. |
| **10** | Tres errores | ERROR 1: PAGAR POR MIEDO | `FIRMAR` | Error uno: depositar con tu dinero o firmar un convenio por teléfono. Con eso, la deuda de él puede volverse tuya. | Pluma firma un pagaré sobre la línea roja; la barrera desaparece y la deuda cae en tu plato. `[VERIFICAR]` |
| **11** | Tres errores | ERROR 2: ACEPTAR SIN REVISAR | `HERENCIA` | Error dos: aceptar la herencia sin revisar qué debía. Entonces, si las deudas superan los bienes, recibes un problema, no un patrimonio. | Caja de "HERENCIA" se abre en la báscula: sale una casa chica y una pesa gigante de `"DEUDA"` que hunde el plato. `[VERIFICAR]` |
| **12** | Tres errores | ERROR 3: AVAL O COTITULAR | `NOMBRE` | Error tres: haber firmado como aval o cotitular. Si tu nombre está en el contrato, ahí sí cruzaste la línea roja. | Lupa escanea el contrato y resalta `"AVAL / COTITULAR"` en rojo; la deuda se une con cadena a tu bolsillo. Nota visual pequeña (sin locución, dibujada en SVG, sin símbolo ≠): etiqueta `"ADICIONAL"` separada de `"COTITULAR"`. `[VERIFICAR]` |
| **13** | Tres pasos | ¿CÓMO PROTEGERTE? | `PASOS` | Entonces, ¿cómo protegerte? Con tres pasos que puedes dar en cuanto llegue la primera llamada, aunque estés de duelo. | Fondo salvia; checklist vacía `0/3` entra desde la izquierda. |
| **14** | Tres pasos | PASO 1: NADA POR TELÉFONO | `ESCRITO` | Primero, no pagues ni firmes nada por teléfono. Pide por escrito cuánto se debe y de qué crédito viene, con fecha y monto. | Checklist `1/3`: botón rojo `"NO FIRMAR POR TELÉFONO"` bloqueado con candado verde; sello `"POR ESCRITO"`; en MX, mini-etiqueta `"CONDUSEF"` bajo el sello (viene del beat 17). |
| **15** | Tres pasos | PASO 2: PREGUNTA POR EL SEGURO | `ACTA` | Segundo, pregunta si ese crédito tenía seguro por fallecimiento, pide copia de la póliza y entrega el acta de defunción para reclamarlo. | Checklist `2/3`: dos documentos SVG con check verde (`"ACTA DE DEFUNCIÓN"`, `"PÓLIZA"`). |
| **16** | Tres pasos | PASO 3: INVENTARIO PRIMERO | `NOTARIO` | Tercero, antes de aceptar una herencia, haz un inventario de todos los bienes y todas las deudas con un notario o abogado de tu país. | Checklist `3/3`: báscula equilibrada en verde con sello `"VERIFICADO"`. |
| **17** | Países | MÉXICO | `MÉXICO` | Ahora bien, en México la herencia suele aceptarse a beneficio de inventario: respondes solo hasta lo que heredas, no con tu propio dinero. | Etiqueta neutra **MX**; la báscula pone un tope mecánico que impide que la deuda supere los bienes; escudo verde bloquea llamadas con mini-etiqueta `"CONDUSEF"`. `[VERIFICAR Código Civil Federal/local, CONDUSEF/REDECO]` |
| **18** | Países | EE. UU. | `PROHIBIDO` | En Estados Unidos, la ley federal prohíbe a los cobradores mentirte, acosarte o hacerte creer que debes una deuda ajena. | Etiqueta neutra **EE. UU.**; megáfono de cobrador tachado por barra legal azul. `[VERIFICAR FTC / CFPB / FDCPA]` |
| **19** | Países | LA EXCEPCIÓN | `CÓNYUGE` | Sin embargo, en estados de propiedad comunitaria, como California o Texas, el cónyuge puede responder por algunas deudas, según el caso. | Mapa estilizado de bloques con excepción de cónyuge resaltada. `[VERIFICAR FTC/CFPB community property]` |
| **20** | Prevención | BUSCA «SEGURO» EN TU CONTRATO | `CONTRATO` | En otros países cambia la norma, pero el seguro suele estar escrito en el contrato: búscalo hoy y deja anotado dónde está la póliza. | Globo neutro `"TU PAÍS"`; lupa recorre un contrato y se detiene en la palabra `"SEGURO"`; check verde. |
| **21** | Cierre | EL MEJOR REGALO: UN PAPEL | `PÓLIZA` | El mejor regalo para tu familia es un papel: qué créditos tienes y dónde está el seguro. Ya puedes escribirlo hoy y enviárselo a alguien con un préstamo. Contenido informativo, no es asesoría legal. | Fondo vuelve a `#FFF1A8`; icono de envío al grupo familiar + hoja con tres renglones (`CRÉDITOS · SEGURO · DÓNDE ESTÁ`) + franja fija legible `"Informativo · No es asesoría legal"`. Lleva "ya puedes" para la puerta de cierre ritual. |

---

## 6. Correcciones de guion (revisión de la v3)

* **Ventana 0:00–0:20:** deben aparecer (1) la llamada/amenaza, (2) el teaser del seguro ("puede estar pagada", beat 1) y (3) la línea roja con su porqué. El giro del seguro (beat 5) debe empezar **≤ 0:22** (la v3 lo dejaba en ~0:28–0:30 por 82 palabras previas, cuando `cuenta_congelada` promedia 37 s vistos y solo el 31,4 % pasa los 20 s); si el audio real lo pasa de 0:25, recortar el beat 2 o 3 antes que tocar el 1.
* **Tono legal:** afirmaciones llanas con un solo matiz por beat. El aviso completo va una vez (beat 21) y en la franja fija. Verificar cada `[VERIFICAR]` en la Fase 0 y, si un dato no se confirma, **cambiar la frase por una verdad más general en vez de agregar más "puede/suele"**.
* **Monto neutro:** el héroe `$15,000` se muestra sin bandera ni código de país; la locución no lo asocia a una moneda.
* **Control de duración:** presupuesto 440–520 palabras y `velocidadVoz: 1.10`; resultado esperado ≈ 148–175 s y 175–182 WPM (las puertas son duración 136–177 s y WPM 175–208). Si el audio real supera 177 s, recortar en este orden: beat 19, beat 18 (fusionar con 17), beat 12 (la nota de adicional), y **nunca** los beats 1–5, 9, 13 ni 21. Ojo: recortar palabras **baja** el WPM (hay menos voz por segundo de video); si el WPM sale < 175, subir `velocidadVoz` (máx. 1,12) antes que quitar texto.
* **Pendiente de medir tras publicar:** si el pico de abandono se desplaza a 0:20–0:40, el candidato a recorte es el tramo del seguro (6–8) comprimido en 2 beats, o los 3 errores (10–12).

---

## 7. Reglas técnicas de composición y QA (VIDEOCODE)

* **Zona segura estricta (`720×1280`):** Titular `y 64–236` · Bomba `y 240–340` · Héroe `x 36–674, y 350–845` · Subtítulos karaoke `y 872–960` · **Prohibido** cualquier objeto en `y > 980` o `x > 674`. Sin pegatinas bajo `y=860`; notas laterales en etiqueta vertical rotada −90°.
* **Portada viva en fotograma 0:** en `beat_01.js`, `entra: null` (sin iris negro `X6_INICIAL`). Titular asentado en ≤ 0,35 s y héroe visible al 100 % desde el frame 0.
* **Cero congelamientos:** cada beat con **4 capas activas** (`fondo` con `poblarFondoLinea` en movimiento continuo, `medio`, `heroe` SVG articulado, `frente`) y **3 fases reales en segundos**: Fase A (entrada), Fase B (impacto exacto en `tBomba` ± `[-0.10 s, +0.03 s]` con `crearFXPantalla` / punch de cámara) y Fase C viva hasta el final del beat.
* **Determinismo y glifos:** prohibido `Date.now()`, `performance.now()`, `Math.random()`, `requestAnimationFrame` y CSS `transition`. Cero emojis ni símbolos raros en texto renderizado (🪪, ☑, ⏱ y también `≠` pueden salir en tofu en el Chromium de render: dibujar checks, cruces, teléfonos, escudos y el signo "distinto" en SVG).
* **Transiciones emparejadas:** tabla única `TRANSICIONES` en `utileria/linea_roja.js` (sin `X5`).
* **Meta de QA:** aprobar **100 % de las puertas en Compuerta 1** antes de abrir cualquier archivo en `beats/`. Las 4 puertas que falló `cuenta_congelada` — medidas en su `qa_resultados.json`: WPM 162,2 (< 175) · SFX/beat 6,62 (> 6,5) · conectores 0,67 % (< 1,2 %) · cierre ritual ausente — ya vienen corregidas de fábrica en este guion (`velocidadVoz` 1,10, SFX 4–6/beat, 8 conectores "pero"/"entonces", "ya puedes" en el beat 21). Verificar esas cuatro primero.

---

## 8. Pipeline de ejecución (flujo de 2 compuertas — bajo gasto de tokens)

Ejecutar desde `C:\Users\Jean\Desktop\VIDEOCODE` en orden estricto, sin saltar validaciones:

### Fase 0 — Preparación y verificación factual (0 tokens visuales)
1. Leer `APRENDIZAJES.md`, `reglas/limites_duros.json`, `reglas/ESTUDIO_PAPEL2D.md` y `reglas/API_LIBRERIA.md`.
2. Confirmar cada punto `[VERIFICAR]` del guion en fuentes oficiales (Código Civil de México sobre beneficio de inventario, CONDUSEF sobre despachos de cobranza, FTC/CFPB sobre FDCPA y *community property states*, y condiciones generales de seguros de desgravamen/vida deudores, incluido que el reclamo tiene plazo). Ajustar redacción si algún detalle requiere matiz.
3. **Trabajar en esta carpeta** (`C:\Users\Jean\Desktop\VIDEOCODE\proyectos\trampa_deuda_heredada_v2`, donde ya vive este plan) y crear en ella la misma estructura base que `proyectos/cuenta_congelada/` (`proyecto.json`, `proyecto.js`, `index.html`, `beats/`, `utileria/`) y su `guion.json` (sin `duracionMinSeg`, `velocidadVoz: 1.10` (no 1.0: a 1.0 el WPM global no pasa de ~171 y falla la puerta de 175), pista musical permitida y distinta a proyectos previos).
4. Este plan es la única fuente de verdad: no leer ni escribir nada dentro de `proyectos/deudas_fallecido/` ni `proyectos/cuenta_congelada/`, salvo consultarlos como referencia de estructura y métricas. No tocar `plan_maestro_trampa_deuda_heredada_v2_respaldo.md`.

### Compuerta 1 — Guion y audio en verde (bloqueante)
```bash
npm run pre:vuelo -- --proyecto=trampa_deuda_heredada_v2
npm run audio -- --proyecto=trampa_deuda_heredada_v2
npm run anclas:palabras -- --proyecto=trampa_deuda_heredada_v2
node proyectos/trampa_deuda_heredada_v2/utileria/definir_bombas.mjs
node scripts/auditoria_qa.mjs --proyecto=trampa_deuda_heredada_v2 --solo-guion-audio
```
* **No avanzar a Compuerta 2** hasta verificar con `ffprobe` y `salida/trampa_deuda_heredada_v2/qa_guion_audio.json` en verde que: la **duración total es 136–177 s** (puerta); el **WPM es 175–208** (si sale < 175 con `velocidadVoz` 1,10, subir a 1,12; si sigue fallando, revisar las pausas — **no** recortar palabras, eso baja el WPM); el **primer enunciado del beat 1 termina antes de 3 s** (y el beat 1 completo dura 3,2–6,9 s); el beat 5 (giro del seguro) empieza antes de ~0:25; y `beat_01.wav` está a velocidad natural sin doble `atempo`.

### Compuerta 2 — Arte, revisión por actos, mezcla y render
```bash
npm run esqueleto:beat -- --proyecto=trampa_deuda_heredada_v2 --modo=papel2d --todos
# Implementar utileria/linea_roja.js, utileria/fuentes.js y beats/beat_01.js .. beat_21.js
# Revisar en tandas con visión (incluye detector de congelamiento 50/75/92%):
npm run ver:beats -- --proyecto=trampa_deuda_heredada_v2 --beats=1..4
node scripts/estado_plan.mjs --proyecto=trampa_deuda_heredada_v2 --visto=1-4
# Repetir por actos: 5..8, 9..12, 13..16, 17..21
npm run pre:vuelo -- --proyecto=trampa_deuda_heredada_v2
npm run qa -- --proyecto=trampa_deuda_heredada_v2
npm run auditar:audio -- --proyecto=trampa_deuda_heredada_v2
npm run mezcla:pro -- --proyecto=trampa_deuda_heredada_v2 --publicar
npm run render:rapido -- --proyecto=trampa_deuda_heredada_v2
npm run tokens:runs
npm run aprendizajes
```
* **Escucha humana obligatoria** de `mezcla_pro.wav` (−14 LUFS, pico ≤ −1,5 dBTP) y revisión visual del MP4 final antes de subirlo. Revisar a propósito los **primeros 3 segundos** (frame 0, titular, bomba y primera palabra) como si fueras un espectador frío.

---

## 9. Protocolo de publicación en Facebook

* **Descripción (frase corta tipo búsqueda, como la de `cuenta_congelada` — copiar tal cual):**
```text
Qué pasa con las deudas de un familiar cuando fallece y el seguro del crédito que muchas familias olvidan reclamar.
#deudas #herencia #bancos #FinanzasPersonales #dinero #seguro #familia #credito
```
* **Portada:** frame 0 exacto del video (fondo amarillo `#FFF1A8`, titular `MURIÓ DEBIENDO: ¿LA PAGAS TÚ?`, bomba `LLAMAN`, línea roja y monto `$15,000`).
* **Comentario fijado (publicar a los 2 minutos de subir) — pensado para guardar, no para comentar:**
  `Palabras para buscar en el contrato de cualquier crédito: «seguro de desgravamen», «seguro de vida deudores», «cobertura por fallecimiento». Guarda este comentario para cuando lo necesites.`
* **Frecuencia:** máx. **2 reels por día, separados ≥ 8 h**; no publicar otro reel hasta ver las primeras 3 h de este. Probar la misma hora que `cuenta_congelada` (08:00, hora de la página).
* **Primera hora:** responder cada comentario con 1 dato útil corto; no hace falta forzar preguntas.
* **No re-subir** el mismo video si se estanca (duplicado = castigo de distribución).

---

## 10. Criterios de éxito, control y plan B

Datos de referencia = `cuenta_congelada` final (CSV 27-nov → 4-dic) y las retenciones de curva de `deudas_fallecido`.

| Métrica | `deudas_fallecido` | `cuenta_congelada` | Meta de `trampa_deuda_heredada_v2` |
|---|---|---|---|
| Vistas a las 48 h | 2.309 | 20.360 | **Piso ≥ 3.000 · bueno ≥ 6.000 · éxito ≥ 12.000** (mediana de finanzas = 2.964; solo 1 de 8 pasó de 6.000) |
| Segundos promedio vistos | 31,6 | 37,6 | **≥ 35** |
| % visto promedio | 18,6 % | 22,6 % | **≥ 22 %** |
| Pasan 3 s | 46,0 % | 46,5 % | **≥ 52 %** |
| Pasan 20 s | 27,7 % | 31,4 % | **≥ 34 %** |
| Pico de abandono | 0:08 | 0:04 | **Fuera de 0:00–0:10** |
| Compartidos / 1.000 vistas | 0,43 | 4,1 | **≥ 4,0** |
| Guardados / 1.000 vistas | 0,9 | 6,1 | **≥ 6,0** |
| Comentarios / 1.000 vistas | 0,00 | 0,29 | **≥ 0,3** |
| Público EE. UU. (%) | 20,2 % | 13 % | **≥ 18 %** |

**Lectura temprana (cada medición se anota en `NOTAS`):**
* **A las 3 h:** si las impresiones siguen < 600 y el promedio visto < 12 s, la muestra inicial lo rechazó: el problema es el **arranque/portada**, no el tema. Anotar qué se vio en los primeros 3 s.
* **A las 18 h y 48 h:** comparar con la tabla.

**Plan B (decisión tomada de antemano para no improvisar):** si `trampa_deuda_heredada_v2` queda **< 3.000 vistas a las 48 h** (la mediana de finanzas; 5 de 8 reels quedaron < 4.000, así que 4.000 no distingue un ángulo malo de un resultado normal) **y además** su promedio visto es < 20 s con el arranque ya corregido, el ángulo "deuda del fallecido" se declara agotado (`deudas_fallecido`, `firma_de_aval` y este suman 3 intentos) y el siguiente proyecto debe usar la receta que sí funcionó: **"dinero/ahorro tuyo que se pierde por un trámite que nadie te explica" + plazo + lista de pasos + cierre "regalo para tu familia"** (ejemplos de ramas vecinas a validar: cuentas, ahorros o seguros no reclamados, beneficiarios).

**Costo/beneficio (v3.2, decisión del autor):** a ~0,12–0,22 USD por 1.000 vistas, un éxito de 12.000 vistas paga ≈ 1,5–2,7 USD. Anotar en `NOTAS` cuántas horas y tokens costó este proyecto (21 beats animados) para compararlo con ese ingreso; si el costo no baja, considerar un formato más ligero para probar ángulos y reservar el formato completo para temas que ya mostraron tracción.

---

## 11. NOTAS (append-only, con fecha)

- _2026-12-04 · v3._ Reescrito con estadísticas de Facebook (27-nov → 4-dic) y el ADN de `cuenta_congelada`. Cambios clave: giro del seguro al beat 5, primer enunciado ≤ 3 s, dos listas en vez de cuatro, metas de guardados/compartidos en vez de comentarios, plan B definido.
- _2026-12-04 · v3.1._ Preajuste de Compuerta 1 contra las puertas reales del QA (`scripts/auditoria_qa.mjs`) y los valores que `cuenta_congelada` dejó medidos en `salida/cuenta_congelada/qa_resultados.json`: presupuesto de palabras 440–520 (el "≤ 440" anterior rozaba el mínimo de la puerta, 436); `velocidadVoz` 1.10 (a 1,0 el WPM global no pasa de ~171 y la puerta pide 175–208: inalcanzable); pausas media 0,37–0,47 s / máx 0,62 s; SFX 4–6 por beat con promedio ≤ 6,2 (falló por exceso, 6,62 > 6,5, no por defecto); conectores: el QA solo cuenta "pero"/"entonces" literales, dejados 8 en el guion; cierre ritual: "ya puedes" en el beat 21; duración de gancho 3,2–6,9 s (beat 1 ≤ 21 palabras). Ajustes de guion: "Entonces" en beats 6 y 13, CONDUSEF sale de la locución 17 y pasa a nota visual en el 14, símbolo ≠ fuera del texto renderizado del 12 (tofu en Chromium), beat 21 con "ya puedes".
- _2026-12-04 · v3.2._ Revisión contra el CSV (27-nov → 4-dic; el archivo se subió dos veces, idéntico). Los datos de la v3 (vistas, % visto, guardados, compartidos, comentarios, USD/1.000) coinciden con el CSV. Cambios: (1) la base de la v3 sumaba 428 palabras (< 436: fallaba `palabras_totales`) y dejaba el beat 5 en ~0:28–0:30; ahora 448 palabras y beats 1–4 = 62 palabras (beat 5 ≈ 0:21, estimado: confirmar con audio real); (2) §8 decía `velocidadVoz: 1.0` y contradecía §5 (1.10): corregido; (3) §10: éxito y plan B recalibrados con la línea base real (mediana de finanzas 2.964; 5 de 8 < 4.000) + nota de costo/beneficio; (4) §1 puntos 6–10 (línea base, tema ≠ éxito, comentarios solo en público Ecuador, ingresos, supuestos sin respaldo); (5) beat 3 pasa de bomba `PROBLEMA` a `NO` y su visual rebota en la línea roja (la idea "abono por miedo" ya vive en el beat 10); (6) +3 a +5 palabras útiles en beats 6, 8, 9, 11, 13–19 (todas después del giro del seguro) para llegar al presupuesto sin retrasarlo. Reconteo de conectores literales: 8 ("pero"/"entonces") = 1,8 %.
