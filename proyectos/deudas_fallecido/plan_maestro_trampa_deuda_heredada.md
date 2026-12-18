# PLAN MAESTRO — `trampa_deuda_heredada`

> **Ubicación de este plan:** este archivo se entrega fuera de la carpeta del proyecto. Lo primero que debes hacer (Fase 0, pasos 3 y 4) es crear la carpeta del proyecto nuevo `proyectos/trampa_deuda_heredada/`, igual que se hizo con `cuenta_congelada`, y copiar ahí este plan. A partir de entonces trabajas solo con esa copia.
>
> **Para el agente IA ejecutor en VIDEOCODE.** Este es un proyecto **100 % nuevo e independiente** (no reutiliza guion, paleta, tipografía, música ni utilería visual de `deudas_fallecido` ni de `cuenta_congelada`). Antes de tocar código, lee `APRENDIZAJES.md`, `mapa/INDICE.md` y `reglas/limites_duros.json`, y ejecuta estrictamente el flujo de **2 compuertas** (guion + audio aprobados antes de animar un solo beat).
>
> **Reglas fijas del autor:** duración final **≥ 2:00** (objetivo **2:20–2:50**); **prohibido hacer series** ("parte 2", "sígueme para la siguiente"); todo el código, rutas, variables y comentarios en **español**; ninguna marca bancaria real; todo dato legal marcado `[VERIFICAR]` debe validarse en fuentes oficiales o suavizarse antes de cerrar `guion.json`.

---

## 1. Diagnóstico de partida y cambios obligatorios

Este proyecto reemplaza el enfoque fallido de `deudas_fallecido` (2.283 vistas · 0,44 compartidos/1.000 · 0 comentarios · caída pico en 0:08 · RPM $0.60 · 20,2 % EE. UU.) combinándolo con lo que sí escaló en `cuenta_congelada` (18.528 vistas · 2,27 compartidos/1.000 · 42 envíos).

| Palanca | Qué falló en `deudas_fallecido` | Nuevo estándar en `trampa_deuda_heredada` |
|---|---|---|
| **Ángulo emocional** | **Alivio pasivo** (*"si no firmaste no es tu deuda"*): tranquiliza y mata el impulso de compartir. | **Amenaza preventiva activa** (*"el banco no puede cobrarte, pero 3 errores en duelo te pasan la deuda + el seguro que muchos olvidan reclamar"*): genera urgencia familiar hoy. |
| **Segundos 0:00–0:10** | Portada en crema apagado sin bomba superior, frase lúgubre (*"Tu papá falleció"*) y Beat 2 puente (*"depende de tres cosas"*) que causó fuga en 0:08. | Portada de alto contraste en modo oscuro (`#FFF1A8` + titular 2 líneas + bomba `TRAMPA`), golpe antes del segundo 3 y **Beat 2 directo a la escena del cobrador** (cero frases puente). |
| **Motor de compartidos y comentarios** | 0 comentarios; pregunta final de alta fricción (*"¿Cómo funciona en tu país?"*). | Giro viral del **seguro de vida/desgravamen** + pregunta binaria de baja fricción en el cierre + CTA protector de reenvío al grupo familiar. |
| **Copy de Facebook** | Spoiler completo con las 3 respuestas numeradas en la descripción. | **Copy ciego** de 1 sola frase con tensión abierta + hashtags acotados (formato `cuenta_congelada`). |
| **Público EE. UU. / MX** | Funcionó (20,2 % EE. UU. → $0.60 RPM). | **Se conserva y profundiza:** 2 beats de México (beneficio de inventario + CONDUSEF) y 2 beats de EE. UU. (ley FDCPA + excepción *community property*) + cierre Latam. |

---

## 2. Blindaje anti-duplicado (huella 100 % original para Facebook)

Facebook frena la distribución si detecta coincidencias de huella visual o sonora con publicaciones previas. Todos estos elementos son obligatorios y **no se comparten** con `deudas_fallecido`, `cuenta_congelada`, `dinero_banco_fallecido` ni `firma_de_aval`:

| Dimensión | Decisión fija (nueva huella) | Referencia a evitar |
|---|---|---|
| **ID de proyecto** | `trampa_deuda_heredada` | `deudas_fallecido` / `cuenta_congelada` |
| **Metáfora visual** | **LA LÍNEA ROJA Y LA BÁSCULA**: tu bolsillo a la izquierda, la deuda del fallecido a la derecha, separados por una barrera física roja que nadie puede cruzar… hasta que un error la rompe o inclina la báscula. | Sobres/buzón (`deudas_fallecido`), hielo (`cuenta_congelada`), tickets (`dinero_banco_fallecido`). |
| **Paleta de fondos por acto** | Acto 1 Gancho (1–4): **Amarillo señal `#FFF1A8`** · Acto 2 Trampa y 3 errores (5–10): **Coral alerta `#FFD4C8`** · Acto 3 Seguro oculto (11–13): **Gris azulado claro `#D9E4EC`** · Acto 4 Países MX/EE. UU. (14–17): **Menta fresca `#C7F2E3`** · Acto 5 Escudo y cierre (18–21): **Salvia `#D8F3DC`** (vuelve `#FFF1A8` en beat 21). | Hielo `#C9EDF6` y crema `#F4E9D2`. |
| **Acentos** | Tinta `#111318`, rojo línea `#E63946`, verde escudo `#0F9D58`, azul ley `#1D4ED8`, naranja cobrador `#F97316`, amarillo karaoke `#FFE14D`. | Violetas de proyectos previos (**transición `X5` prohibida**). |
| **Tipografía** | **`Rubik` (800/900)** para titulares/bombas + **`IBM Plex Mono`** para montos (registradas en `utileria/fuentes.js` sin tocar `@libreria/papel2d`; usar otra fuente libre disponible en `/libreria/fuentes/` solo si `Rubik` no está instalada, pero **nunca** `Inter`, `Montserrat`, `Barlow Condensed` ni `Poppins`). | `Inter` (`cuenta_congelada`), `Barlow`/`Poppins` (`deudas_fallecido`). |
| **Música** | **Verificar primero `reglas/limites_duros.json`**. Usar una pista oficial de `libreria/audio/musica/` que **no** se haya usado en `cuenta_congelada` (`fondo_hielo_v1.wav`), `deudas_fallecido` (`fondo_buzon_v1.wav`), `firma_de_aval` ni Buffett. Solo generar una pista nueva (ej. 126 BPM, pulso percusivo seco en Re menor) si `limites_duros.json` lo permite. | `fondo_hielo_v1`, `fondo_buzon_v1`, pistas de Buffett. |
| **Estructura y encuadre** | 21 beats · Motor `@libreria/papel2d/index.js` con utilería propia `utileria/bascula.js` (4 capas activas con `poblarFondo*` continuo, props SVG articulados). **Sin piezas fantasma azules.** | Reutilizar `buzon.js`, `hielada.js` o `contrato.js`. |

---

## 3. Guion maestro de 21 beats (~400–420 palabras · ~2:25–2:50, confirmar con audio real)

**Reglas de redacción y Compuerta 1:**
* **Omitir `duracionMinSeg`** en todos los beats de `guion.json` para evitar silencios muertos de 1,5–2 s al final de cada escena.
* **Velocidad de voz:** configurar `velocidadVoz: 1.0` (natural, según Compuerta 1; nunca superar `1.12`) y verificar con `ffprobe` que `cache_audio/beat_01.wav` no sufra doble `atempo`.
* **Conectores de giro obligatorios** (para pasar QA de guion): *"pero"*, *"en realidad"*, *"entonces"*, *"sin embargo"*, *"ahora bien"*, *"además"*, *"ojo con"*.
* **Ritmo SFX:** 2 a 3 SFX reales por beat con crescendo en beats 11–18 y aterrizaje limpio en 19–21 (~48 SFX/min).

| # | Acto | Titular (≤ 2 líneas) | Bomba | Locución base (pulir sin alargar > 25 pal./beat) | Acción visual (`bascula.js`) y verificación |
|---|---|---|---|---|---|
| **01** | Gancho | NO PAGUES ESA DEUDA TODAVÍA | `TRAMPA` | Si un familiar muere con deudas, te presionan para que pagues tú. Ahí empieza la trampa. | **Frame 0 = portada (`entra: null`)**: línea roja vertical dividiendo `$15,000` (deuda) y tu cartera; mano intentando cruzar. Bomba en ≤ 2,8 s. |
| **02** | Gancho | LA LLAMADA EN DUELO | `MÍNIMO` | Apenas ocurre el fallecimiento, un cobrador te llama en pleno duelo y te pide un pago mínimo para frenar intereses. | **Sin puente meta.** Teléfono vibrando (fuente ≥ 54 px) con burbuja `"$250 HOY"` empujando hacia la línea roja. |
| **03** | Gancho | EL FALSO FAVOR | `REGALAR` | Suena como una ayuda, pero en realidad ese abono puede hacerte reconocer la deuda o regalar dinero que nunca debiste. | Billete cruza la línea roja → la línea se agrieta y un candado se cierra sobre tu bolsillo. |
| **04** | Gancho | LA LÍNEA ROJA | `PATRIMONIO` | Porque ante la ley existe una barrera muy clara: las deudas se cobran primero de los bienes que dejó el fallecido. | Se despliega la **báscula**: plato izquierdo `"BIENES"`, plato derecho `"DEUDAS"`, y tu cartera queda fuera, protegida. `[VERIFICAR]` |
| **05** | Trampa | SI NO ALCANZA | `SE ACABA` | Con su cuenta, su auto o su casa se paga lo que alcance. Si falta, en general el saldo no pasa a ti. Y ojo: puede existir un seguro que borre esa deuda. | Los bienes pagan parte del plato derecho; el sobrante de deuda se desvanece detrás de la línea roja y, al final del beat, asoma un borde verde de póliza (teaser del beat 11; SFX "ping" en la última palabra). `[VERIFICAR]` |
| **06** | Trampa | ¿POR QUÉ TERMINAN PAGANDO? | `3 ERRORES` | Entonces, ¿por qué tantas familias acaban endeudadas por años? Porque cometen uno de estos tres errores bajo presión. | Contador Flip Solari `0/3` entra arriba; tres sellos rojos caen golpeando la barrera. |
| **07** | Trampa | ERROR 1: PAGAR POR MIEDO | `FIRMAR` | Error uno: depositar con tu dinero o firmar un convenio de pago. Al hacerlo, puedes asumir un compromiso que jamás fue tuyo. | Pluma firma un pagaré sobre la línea roja; la barrera desaparece y la deuda cae en tu plato. `[VERIFICAR]` |
| **08** | Trampa | ERROR 2: ACEPTAR SIN REVISAR | `INVENTARIO` | Error dos: aceptar una herencia sin revisar qué debía. Si las deudas superan los bienes, recibes un problema y no patrimonio. | Caja de "HERENCIA" se abre en la báscula: sale una casa chica y una pesa gigante de `"DEUDA"` que hunde el plato. `[VERIFICAR]` |
| **09** | Trampa | ERROR 3: SER AVAL O COTITULAR | `TU FIRMA` | Error tres: olvidar si firmaste como aval o codeudor. Si tu nombre está en el contrato original, ahí sí cruzas la línea. | Lupa escanea contrato; resalta `"AVAL / COTITULAR"` en rojo; la deuda se une con cadena a tu bolsillo. `[VERIFICAR]` |
| **10** | Trampa | ADICIONAL NO ES TITULAR | `DISTINTO` | Ojo con este detalle: ser usuario autorizado en una tarjeta suele ser distinto a ser titular conjunto. Revisa siempre qué firmaste. | Dos tarjetas lado a lado: `"TITULAR CONJUNTO"` (rojo, paga) vs. `"ADICIONAL"` (verde, en general no). `[VERIFICAR]` |
| **11** | Giro viral | EL SEGURO QUE OLVIDAN RECLAMAR | `SEGURO` | Pero aquí viene el dato que muchos olvidan revisar antes de pagar: algunos préstamos y tarjetas incluyen un seguro por fallecimiento. | Fondo cambia a gris azulado; una póliza escondida detrás del recibo de deuda se ilumina en verde escudo. `[VERIFICAR]` |
| **12** | Giro viral | SEGURO DE DESGRAVAMEN | `LIQUIDA` | En gran parte de Latinoamérica se llama seguro de desgravamen o de vida deudores. Si el crédito estaba vigente, puede cubrir el saldo. | Sello circular `"CUBIERTO"` cae sobre el monto `$15,000` y el odómetro baja a `$0`. `[VERIFICAR]` |
| **13** | Giro viral | NO SE ACTIVA SOLO | `A TIEMPO` | Sin embargo, esa póliza en general no se aplica sola. Si la familia no entrega el acta y la reclama a tiempo, el cobro sigue activo. | Reloj de arena corriendo + alerta de plazo; calendario pasando hojas sin reclamo. `[VERIFICAR]` |
| **14** | Países | MÉXICO: LÍMITE DE HERENCIA | `MÉXICO` | Ahora bien, en México la herencia suele aceptarse a beneficio de inventario: respondes solo hasta el valor de lo que heredas. | Etiqueta estilizada neutra **MX**; la báscula pone un tope físico mecánico que impide que la deuda supere los bienes. `[VERIFICAR Código Civil Federal/local]` |
| **15** | Países | MÉXICO: FRENA EL ACOSO | `CONDUSEF` | Además, si un despacho de cobranza te presiona, repórtalo ante la CONDUSEF y exige todo por escrito. | Escudo verde bloquea llamadas entrantes; sello `"POR ESCRITO"`. `[VERIFICAR REDECO/CONDUSEF]` |
| **16** | Países | EE. UU.: LEY FEDERAL | `PROHIBIDO` | En Estados Unidos, la ley federal prohíbe a los cobradores mentirte o hacerte creer que debes pagar deudas ajenas. | Etiqueta estilizada neutra **EE. UU.**; megáfono de cobrador tachado por barra legal azul. `[VERIFICAR FTC / CFPB / FDCPA]` |
| **17** | Países | LA EXCEPCIÓN EN EE. UU. | `ESTADOS` | Una excepción: en estados de propiedad comunitaria, como California o Texas, el cónyuge puede responder por algunas deudas. En tu país, revisa tu norma local. | Mapa estilizado de bloques resaltando excepción de cónyuge + globo neutro `"TU PAÍS"`. `[VERIFICAR FTC/CFPB community property]` |
| **18** | Escudo | PASO 1: NO PAGUES EN DUELO | `PAUSA` | Entonces, ¿qué haces para proteger a tu familia? Paso uno: jamás deposites ni firmes acuerdos por teléfono en medio del duelo. | Checklist animada `1/3`: botón rojo `"NO FIRMAR POR TELÉFONO"` bloqueado con candado verde. |
| **19** | Escudo | PASO 2: PIDE LA PÓLIZA | `ESCRITO` | Paso dos: solicita al banco el estado de cuenta por escrito y pregunta de inmediato si ese crédito contaba con seguro por fallecimiento. | Checklist `2/3`: dos documentos SVG con check verde (`"ESTADO DE CUENTA"`, `"PÓLIZA"`). |
| **20** | Escudo | PASO 3: INVENTARIO PRIMERO | `NOTARIO` | Paso tres: antes de aceptar cualquier herencia, haz un inventario real de bienes y deudas con un abogado o notario de tu país. | Checklist `3/3`: báscula equilibrada en verde con sello `"VERIFICADO"`. |
| **21** | Cierre | ENVÍALO ANTES DE QUE FIRMEN | `COMENTA` | Envía esto al grupo de tu familia antes de que alguien pague por miedo. Dime abajo: ¿sabías lo del seguro del crédito? Contenido informativo, no es asesoría legal. | Fondo vuelve a `#FFF1A8`; icono de envío al grupo familiar + caja de pregunta clara + franja fija legible `"Informativo · No es asesoría legal"`. |

---

## 3 bis. Correcciones v2 (revisión del plan)

* **Gancho de retención 0:00–0:20:** en esa ventana deben aparecer las tres cosas: (1) amenaza (cobrador/pago por miedo), (2) la línea roja como regla clara, (3) el teaser del seguro (beat 5). Si el audio real hace que el beat 5 caiga después de 0:25, mover el teaser al final del beat 4.
* **Titular suavizado:** `NO PAGUES ESA DEUDA TODAVÍA` en beat 1 y en la portada de Facebook; sigue siendo contundente pero no afirma un absoluto legal.
* **Tono legal:** evitar absolutos y cifras de frecuencia sin fuente (ver Fase 0). El seguro se presenta como posibilidad ("puede existir", "algunos préstamos"), nunca como garantía.
* **Monto neutro:** el héroe `$15,000` se muestra sin bandera ni código de país; no asociar ese monto a una moneda concreta en la locución.
* **Control de duración:** el guion quedó en ~400–420 palabras (beats 5 y 14–17 recortados). La duración real se decide en la Compuerta 1 con `ffprobe`, no por conteo de palabras.
* **Pendiente de medir tras publicar:** si el pico de abandono se desplaza a 0:20–0:40, el tramo de los tres errores (beats 6–10) es el siguiente candidato a recorte.

---

## 4. Reglas técnicas de composición y QA (VIDEOCODE)

* **Zona segura estricta (`720×1280`):** Titular `y 64–236` · Bomba `y 240–340` · Héroe `x 36–674, y 350–845` · Subtítulos karaoke `y 872–960` · **Prohibido** cualquier objeto en `y > 980` o `x > 674`.
* **Portada viva en fotograma 0:** En `beat_01.js`, usar `entra: null` (sin iris negro `X6_INICIAL`). Titular asentado en ≤ 0,35 s y héroe visible al 100 % desde el frame 0.
* **Cero congelamientos:** Cada beat debe tener **4 capas activas** (`fondo` con `poblarFondoBascula` en movimiento continuo, `medio`, `heroe` SVG articulado, `frente`) y **3 fases reales en segundos**: Fase A (entrada), Fase B (impacto exacto en `tBomba` ± `[-0.10 s, +0.03 s]` con `crearFXPantalla` / punch de cámara) y Fase C viva hasta el final del beat.
* **Determinismo y glifos:** Prohibido `Date.now()`, `performance.now()`, `Math.random()`, `requestAnimationFrame` y CSS `transition`. Cero emojis en texto renderizado (dibujar checks, cruces, teléfonos y escudos en SVG).
* **Transiciones emparejadas:** Tabla única `TRANSICIONES` en `utileria/bascula.js` (sin `X5`).
* **Meta de QA:** Aprobar **100 % de las puertas en Compuerta 1** (WPM, SFX/beat, conectores de giro, cierre ritual, duración ≥ 120 s) antes de abrir cualquier archivo en `beats/`.

---

## 5. Pipeline de ejecución (flujo de 2 compuertas — bajo gasto de tokens)

Ejecutar desde `C:\Users\Jean\Desktop\VIDEOCODE` en orden estricto, sin saltar validaciones:

### Fase 0 — Preparación y verificación factual (0 tokens visuales)
1. Leer `APRENDIZAJES.md`, `reglas/limites_duros.json`, `reglas/ESTUDIO_PAPEL2D.md` y `reglas/API_LIBRERIA.md`.
2. Confirmar cada punto `[VERIFICAR]` del guion en fuentes oficiales (Código Civil de México sobre beneficio de inventario, CONDUSEF sobre despachos de cobranza, FTC/CFPB sobre FDCPA y *community property states*, y condiciones generales de seguros de desgravamen/vida deudores). Ajustar redacción si algún detalle requiere matiz. No afirmar frecuencias ni absolutos ("casi nadie", "siempre", "nunca") sin fuente; usar "muchos", "algunos", "en general".
3. **Crear la carpeta del proyecto nuevo** `proyectos/trampa_deuda_heredada/` (ruta completa: `C:\Users\Jean\Desktop\VIDEOCODE\proyectos\trampa_deuda_heredada`) con la misma estructura base que `proyectos/cuenta_congelada/` (`proyecto.json`, `proyecto.js`, `index.html`, `beats/`, `utileria/`) y su `guion.json` (sin `duracionMinSeg`, `velocidadVoz: 1.0`, pista musical permitida y distinta a proyectos previos).

4. **Copiar este plan a la carpeta nueva** como `proyectos/trampa_deuda_heredada/plan_maestro_trampa_deuda_heredada.md` (si ya está ahí, no duplicar). Desde ese momento, esa copia es la única fuente de verdad: no leer ni escribir nada dentro de `proyectos/deudas_fallecido/` ni `proyectos/cuenta_congelada/`, salvo consultarlos como referencia de estructura y métricas.

### Compuerta 1 — Guion y audio en verde (bloqueante)
```bash
npm run pre:vuelo -- --proyecto=trampa_deuda_heredada
npm run audio -- --proyecto=trampa_deuda_heredada
npm run anclas:palabras -- --proyecto=trampa_deuda_heredada
node proyectos/trampa_deuda_heredada/utileria/definir_bombas.mjs
node scripts/auditoria_qa.mjs --proyecto=trampa_deuda_heredada --solo-guion-audio
```
* **No avanzar a Compuerta 2** hasta verificar con `ffprobe` que la duración total es **≥ 125 s** (ideal 140–170 s; si supera 175 s, recortar primero los beats 14–17 y luego el 10, sin tocar los beats 1–5, 11–13 ni 21), que `beat_01.wav` está a velocidad natural sin doble `atempo` y que `salida/trampa_deuda_heredada/qa_guion_audio.json` está en verde.

### Compuerta 2 — Arte, revisión por actos, mezcla y render
```bash
npm run esqueleto:beat -- --proyecto=trampa_deuda_heredada --modo=papel2d --todos
# Implementar utileria/bascula.js, utileria/fuentes.js y beats/beat_01.js .. beat_21.js
# Revisar en tandas con visión (incluye detector de congelamiento 50/75/92%):
npm run ver:beats -- --proyecto=trampa_deuda_heredada --beats=1..4
node scripts/estado_plan.mjs --proyecto=trampa_deuda_heredada --visto=1-4
# Repetir por actos: 5..10, 11..13, 14..17, 18..21
npm run pre:vuelo -- --proyecto=trampa_deuda_heredada
npm run qa -- --proyecto=trampa_deuda_heredada
npm run auditar:audio -- --proyecto=trampa_deuda_heredada
npm run mezcla:pro -- --proyecto=trampa_deuda_heredada --publicar
npm run render:rapido -- --proyecto=trampa_deuda_heredada
npm run tokens:runs
npm run aprendizajes
```
* **Escucha humana obligatoria** de `mezcla_pro.wav` (−14 LUFS, pico ≤ −1,5 dBTP) y revisión visual del MP4 final antes de subirlo.

---

## 6. Protocolo de publicación en Facebook (sin spoilers)

* **Descripción (copy ciego — copiar tal cual):**
```text
Si un familiar fallece con deudas, este error puede hacer que termines pagándolas tú (y muchos olvidan revisar el seguro del crédito).
#deudas #herencia #bancos #FinanzasPersonales #dinero #consejos #familia #credito
```
* **Portada:** Frame 0 exacto del video (fondo amarillo `#FFF1A8`, titular `NO PAGUES ESA DEUDA TODAVÍA`, bomba `TRAMPA`, línea roja y monto `$15,000`).
* **Primer comentario fijado (publicar a los 2 minutos de subir):**
  `¿Sabías que algunos créditos incluyen seguro por fallecimiento o también creías que la familia tenía que pagarlo? Te leo abajo 👇`
* **Gestión de la primera hora:** Responder cada comentario con 1 dato útil corto + 1 pregunta corta de seguimiento.

---

## 7. Criterios de éxito y tabla de control (medir a 18 h y 48 h)

| Métrica | `deudas_fallecido` (18 h) | `cuenta_congelada` (40+ h) | Meta de `trampa_deuda_heredada` |
|---|---|---|---|
| Pasan 3 s | 46,0 % | 46,5 % | **≥ 52 %** |
| Pasan 20 s | 27,7 % | 31,4 % | **≥ 34 %** |
| Vistas aptas (%) | 37,4 % | 37,6 % | **≥ 42 %** |
| Pico de abandono | 0:08 | 0:04 | **Fuera de 0:00–0:10** |
| Compartidos / 1.000 vistas | 0,44 | 2,27 | **≥ 2,0** |
| Comentarios / 1.000 vistas | 0,00 | 0,32 | **≥ 1,0** |
| Público EE. UU. (%) | 20,2 % | 11,5 % | **≥ 18 % (RPM ≥ $0.50)** |