# PLAN EXPERIMENTO 01 — `deudas_fallecido`

> **Para el agente LLM ejecutor.** Crea un video nuevo, independiente (NO es parte de una serie), en el motor VIDEOCODE, siguiendo este plan. El video es un **experimento controlado**: el cambio principal respecto a `cuenta_congelada` es **un gancho concreto** (una escena, no una explicación). Todo lo demás se mantiene lo más parecido posible para poder comparar.
>
> Reglas fijas del usuario: **ningún video dura menos de 2 minutos**; no hacer series ("parte 2", "sígueme para la siguiente"); prioridad en encontrar su estilo y su tema probando con datos.

---

## 1. Qué sabemos (datos reales de Meta Insights, 3 de diciembre de 2026)

| Video | Vistas | Pasan 3 s | Llegan 1 min | % prom. visto | Vistas aptas | Compartidos / 1.000 | Ingreso / 1.000 aptas | % EE. UU. | Ingreso |
|---|---|---|---|---|---|---|---|---|---|
| Buffett v1 | 345 | 40,0 % | 10,7 % | 14 % | 30,4 % | 0 | 0,19 $ | 8 % | 0,02 $ |
| Herencia (`dinero_banco_fallecido`) | 3.555 | 44,0 % | 17,6 % | 19 % | 35,2 % | 2,0 | 0,65 $ | 29 % | 0,82 $ |
| Buffett v2 larga (8 h) | 3.217 | 52,8 % | 26,0 % | 29 % | 44,7 % | 0,6 | 0,57 $ | 21 % | 0,83 $ |
| **`cuenta_congelada` (20 h, 2:46)** | **9.876** | 41,6 % | 16,5 % | 19 % | 33,7 % | **1,7** | 0,38 $ | 13 % (MX 55,6 %) | **1,27 $** |

**Lecturas que guían este experimento:**
1. `cuenta_congelada` es el que más lejos llegó, con **retención peor** que Buffett v2. Lo que lo empujó parece ser **el tema (consecuencia personal para la familia) + compartidos (17)**, no la retención.
2. **La mayor caída fue en el segundo 4**: la primera frase ("Cuando alguien fallece, su cuenta del banco se congela el mismo día, y nadie te lo avisa") es una explicación general y la gente se va.
3. Solo el **33,7 %** de las vistas fueron aptas. Meta excluye las vistas de menos de 5 segundos, así que **cada punto de retención en los primeros 5 s es dinero**.
4. El ingreso por vista apta sigue el orden del **% de público de EE. UU.** (8 % → 0,19 $; 13 % → 0,38 $; 21 % → 0,57 $; 29 % → 0,65 $). Con 4 puntos es una hipótesis, no una regla.
5. Los **comentarios** que aparecieron fueron de alguien que reconoció el dato de su país ("por eso siempre piden beneficiario"): los **beats por país** invitan a comentar.

---

## 2. Hipótesis y criterios de éxito

**H1 (principal): un gancho concreto que ponga una escena y una pregunta en los primeros 5 s reducirá la caída del segundo 4 y subirá las vistas aptas.**
- Éxito: **≥ 50 %** de las vistas pasan 3 s (línea base 41,6 %) y **≥ 42 %** de las vistas son aptas (línea base 33,7 %).
- La mayor caída ya no debería estar en 0:04.

**H2 (secundaria, no aislable): un tema de "consecuencia familiar" más un cierre que pida enviarlo mantiene los compartidos por encima de ~1,5 por 1.000 vistas.**

**H3 (secundaria): incluir un beat específico de EE. UU. y otro de México sube el porcentaje de público de EE. UU. por encima del 13 %.**

**Honestidad del diseño:** el tema es distinto al de `cuenta_congelada`, así que no es un experimento 100 % limpio. Se lee como **direccional**. Un solo video no demuestra nada; si el resultado es ambiguo, se repite con otro tema de la misma familia.

---

## 3. Qué se mantiene y qué cambia respecto a `cuenta_congelada`

| Elemento | Decisión |
|---|---|
| Tema | **Nuevo:** deudas de un familiar fallecido ("¿te toca pagarlas?"). Misma familia: dinero + consecuencia personal + pasos concretos. |
| Gancho | **CAMBIA (la variable del experimento):** escena concreta + pregunta, en ≤ 6 s. |
| Duración | **2:05–2:30** (mínimo 2:00 por regla del usuario). |
| Estructura de cierre | **Se mantiene:** lista de pasos + frase directa de compartir ("Comparte este video con alguien que…") + aviso informativo. |
| Beats por país | **Se mantienen:** México y EE. UU. con beats propios; resto de Latinoamérica al final. |
| Marcas reales | **Ninguna.** Tarjetas y cartas genéricas ("TU BANCO"). |
| Originalidad | Facebook detecta duplicados por huella de audio e imagen: **guion nuevo, concepto visual nuevo, tipografía nueva y música nueva** (ver 6). |
| Descripción/título | Ver sección 8. |

---

## 4. Guion (borrador para pulir; ≈ 2:10 · ~390 palabras · ~3,0 palabras/s)

**Reglas de escritura:** frases cortas; español neutro; sin jerga legal; **cada afirmación legal lleva "en general" o "depende del país/estado"**; ningún dato sin verificar. Todo lo marcado **[VERIFICAR]** se comprueba en fuentes oficiales antes de usarse; si no se puede confirmar, se suaviza o se elimina.

| Beat | ≈ Tiempo | Texto de locución | Re-gancho / nota |
|---|---|---|---|
| **1 Gancho** | 0–6 s | "Tu papá falleció y hoy llega una carta del banco: debe ocho mil dólares. ¿Te toca pagarlo a ti?" | **Escena + monto + pregunta.** Primera palabra: "Tu". Sin saludo ni definiciones. |
| **2 Promesa** | 6–12 | "La respuesta depende de tres cosas, y casi nadie las revisa antes de que lleguen los cobradores." | Bucle abierto: "tres cosas". |
| **3 Cómo funciona** | 12–26 | "Primero, lo que debe una persona fallecida se paga con lo que dejó: su dinero, su casa, sus cosas. Eso es la herencia, y las deudas salen primero de ahí." | **[VERIFICAR]** orden de pago de deudas del patrimonio. |
| **4 Cosa 1** | 26–42 | "Uno: si tú no firmaste, en general no es tu deuda. Ser hijo, hermano o pareja no te vuelve deudor automáticamente." | **[VERIFICAR]** por país; añadir "en general". Pregunta de re-gancho a los ~38 s: "¿Y si sí firmaste?" |
| **5 Cosa 2** | 42–60 | "Dos: si firmaste, sí te toca. Si fuiste aval, codeudor, o tenías una cuenta o tarjeta conjunta, el banco puede cobrártelo a ti." | **[VERIFICAR]** (aval, codeudor, cuenta conjunta; regímenes de bienes en EE. UU.). |
| **6 Cosa 3 · México** | 60–80 | "Tres: aceptar la herencia cambia las reglas. En México, por ejemplo, se acepta a beneficio de inventario, y respondes solo hasta el valor de lo que recibes." | **[VERIFICAR]** en el Código Civil aplicable y en fuentes oficiales; si no se confirma, suavizar. **Beat por país (invita a comentar).** |
| **7 Cobradores · EE. UU.** | 80–100 | "En Estados Unidos, los cobradores pueden llamar, pero no pueden presionarte para pagar lo que no firmaste. Pide todo por escrito y no pagues con tu dinero." | **[VERIFICAR]** reglas de la FTC/CFPB sobre cobradores y familiares de fallecidos. |
| **8 Qué hacer** | 100–120 | "Haz esto hoy: uno, pide al banco una lista de lo que debía. Dos, no pagues con tu dinero ni firmes nada. Tres, consulta a un notario o abogado antes de aceptar la herencia." | Tres pasos = cuenta de 3 (guardable). |
| **9 Cierre** | 120–135 | "Y para que tu familia no tenga sorpresas, deja una lista con tus deudas y tus cuentas. Comparte este video con alguien que tenga una tarjeta o un préstamo. Contenido informativo, no es asesoría legal." | Cierre ritual, igual que en `cuenta_congelada`. |

**Ganchos alternativos (el agente elige el mejor tras leerlos en voz alta; todos con escena + pregunta):**
- A (preferido): "Tu papá falleció y hoy llega una carta del banco: debe ocho mil dólares. ¿Te toca pagarlo a ti?"
- B: "Tu mamá murió hace una semana. Hoy te llama un cobrador y te dice que debes pagar. ¿Es verdad?"
- C: "Hoy abres el buzón y hay una factura a nombre de tu familiar fallecido. Antes de pagar nada, escucha esto."

Prohibido: empezar con definiciones, "hola", "hoy les voy a contar", o explicaciones generales del tema.

---

## 5. Dirección de arte (concepto nuevo: **EL BUZÓN**)

- **Concepto:** cada deuda es un **sobre** que llega a un buzón. La historia: el buzón se llena de sobres rojos; el espectador aprende a separar cuáles son suyos y cuáles no (sobres que se "queman" o salen volando cuando no hay firma; sobres que se pegan cuando sí hay firma).
- **Paleta (distinta de hielada y de la maqueta de Buffett):** azul noche `#0F2747`, crema sobre `#F4E9D2`, rojo alerta `#E5372B`, verde solución `#1FA463`, ámbar `#FFB020`, tinta `#101828`.
- **Tipografía nueva:** una distinta de `Inter` y `Montserrat` (por ejemplo `Barlow Condensed` ExtraBold o `Poppins` ExtraBold) más una mono para cifras; embeberlas con fallback.
- **Marco:** lienzo 720×1280 (o 1080×1920 si el motor lo permite). Zona segura: contenido en **x 48–620, y 150–960**; subtítulos karaoke en **y 640–860** (≥ 54 px, trazo negro 8 px, palabra activa en `#FFD23F`).
- **Frame 0 = portada:** muestra la **carta/sobre rojo grande** con el monto ("$8.000") y el titular `¿LA DEUDA ES TUYA?`. Sin fundido de entrada.
- **Ritmo:** un cambio visible cada ≤ 2,5 s; punch-in en cada palabra clave; transiciones con sentido (sobre que se abre, que vuela, que se sella).
- **Beats por país:** México y EE. UU. con una **etiqueta de bandera estilizada neutra** (sin escudos oficiales ni marcas reales) y color propio.
- **Reglas del repositorio que siguen vigentes** (ver `TRASPASO_cuenta_congelada.md`, sección 5): determinismo, sin emojis en texto (usar SVG), nada bajo y > 980 ni x > 674, titular asentado en ≤ 0,35 s.

---

## 6. Ingeniería de sonido

- **Voz:** perfil `narrador_principal` (única disponible). Ritmo ~3,0 palabras/s; pausas cortas (`pausaPreSeg` ≈ 0,05, `pausaPostSeg` ≈ 0,12; 0,3 s solo antes de las revelaciones).
- **Cadena de voz y mezcla:** igual que en `PLAN_VIRAL_FACEBOOK_V2.md`, sección 6.1 y 6.4 (EQ, de-esser, compresión, ducking sidechain, **−14 LUFS, pico ≤ −1,5 dBTP**, mono-compatible).
- **Música nueva (obligatoria por originalidad):** pista **distinta de `fondo_hielo_v1`** y de la de Buffett: crear `fondo_buzon_v1` con el generador del repositorio (variante propia: otra tonalidad, otro patrón; sugerido ~118 BPM, tono mayor sobrio con tensión en las partes de deuda y alivio en los pasos). Libre de derechos.
- **Mapa:** B1–B2 casi sin música (golpe grave al abrir el sobre + tic seco); entra el groove en B3; cada "cosa" añade una capa; **silencio táctico de 0,3 s** antes de los 3 pasos finales; cierre cálido y limpio.
- **SFX:** uno por movimiento visible, 0–2 frames antes del impacto, con variación de tono entre repeticiones. Dotación sugerida: `rasgado_ticket`, `barrido_papel`, `sello_goma`, `sello_llenado`, `click_ui`, `alerta_ping`, `moneda_cae`, `tecla_maquina`, `impacto_suave`, `whoosh_corto`, `cierre_feliz` (ya existen); crear solo los que falten (buzón metálico, sobre que arde).
- **Compuertas de QA:** en `cuenta_congelada` fallaron **velocidad de narración (WPM)**, **promedio de SFX por beat**, **conectores de giro (%)** y **cierre ritual**. Corregirlas desde el guion (conectores: "pero", "ahora", "y aquí viene lo importante"…; ≥ 3 SFX por beat) y dejar 15/15 o justificar cada excepción.

---

## 7. Pipeline técnico

Usar los comandos que ya funcionan en `cuenta_congelada` (**verifica que existan antes de ejecutarlos**; ver `TRASPASO_cuenta_congelada.md`, sección 4):

```bash
node scripts/generar_audio.mjs --proyecto=deudas_fallecido
npm run anclas:palabras -- --proyecto=deudas_fallecido
node proyectos/deudas_fallecido/utileria/definir_bombas.mjs
node scripts/ver_beats.mjs --proyecto=deudas_fallecido --beats=1..4
node scripts/auditoria_qa.mjs --proyecto=deudas_fallecido
npm run mezcla:pro -- --proyecto=deudas_fallecido --publicar
node scripts/render_video.mjs --proyecto=deudas_fallecido --incremental
```

Pasos: (1) crear la estructura de `proyectos/deudas_fallecido/` copiando la **estructura** (no el contenido visual) de `cuenta_congelada`; (2) verificar hechos [VERIFICAR] con búsqueda y fuentes oficiales; (3) guion final en `guion.json`; (4) música y voz; (5) beats; (6) revisión visual por acto con `ver_beats`; (7) QA y mezcla; (8) render y verificación de **duración ≥ 2:00** con `ffprobe`; (9) exportar frame 0 como portada.

---

## 8. Publicación

- **Título/primera línea:** `Si tu familiar fallece y llega una deuda del banco, ¿te toca pagarla a ti?`
- **Descripción:**
```
Si tu familiar fallece y llega una deuda del banco, ¿te toca pagarla a ti? 📬

Esto depende de si firmaste, de la herencia y de tu país. Y esto es lo que hay que hacer antes de pagar nada 👇

1️⃣ Si no firmaste, en general no es tu deuda
2️⃣ Si fuiste aval o codeudor, sí puede serlo
3️⃣ Aceptar la herencia cambia las reglas

¿Cómo funciona en tu país? Cuéntalo aquí abajo.

Contenido informativo, no es asesoría legal.

#deudas #herencia #finanzaspersonales
```
- **Primer comentario fijado (del autor, al publicar):** `¿En tu país los familiares tienen que pagar las deudas de un fallecido? Cuéntame cómo es allá 👇`. **Responder cada comentario en la primera hora** con una frase y otra pregunta.
- **Portada:** frame 0 (sobre rojo + `$8.000` + `¿LA DEUDA ES TUYA?`).
- **Hora:** cuanto antes, sin esperar "la hora ideal".

---

## 9. Medición (Meta Insights a las 2 h, 24 h y 72 h)

Registrar siempre las mismas métricas, en la tabla de la sección 1 (añadir una fila):
- Reproducciones de 3 s ÷ vistas · reproducciones de 1 min ÷ vistas · % promedio visto · **vistas aptas ÷ vistas** · compartidos por 1.000 vistas · comentarios · ingreso por 1.000 vistas aptas · % de EE. UU. y de México · **segundo de la mayor caída**.

**Lectura:**
- **H1 cumplida** si: 3 s ≥ 50 %, aptas ≥ 42 % y la mayor caída ya no está antes del segundo 6.
- **H1 no cumplida** pero retención similar → el gancho concreto no bastó; probar el gancho B o C en otro tema, no repetir el mismo.
- Si los compartidos por 1.000 bajan de 1,0 → el tema o el cierre no disparan envíos; revisar el cierre antes de cambiar de tema.
- Un solo video no decide: **anotar y comparar con los siguientes**.

---

## 10. Checklist de aceptación

- [ ] Primer frame legible y con el sobre/monto/titular; sin fundido.
- [ ] Gancho = escena + pregunta en ≤ 6 s; sin definiciones al inicio.
- [ ] Duración **≥ 2:00** verificada con `ffprobe` (ideal 2:05–2:30).
- [ ] Cada afirmación legal marcada [VERIFICAR] resuelta (fuente oficial) o suavizada con "en general"; aviso "no es asesoría legal" visible y dicho.
- [ ] Beat de México y beat de EE. UU. presentes; sin marcas reales ni escudos.
- [ ] Música, tipografía y concepto visual **distintos** de `cuenta_congelada` y de Buffett.
- [ ] Mezcla: −14 LUFS (±1), pico ≤ −1,5 dBTP; compatible con mono; QA 15/15 o excepciones justificadas.
- [ ] Sin series: nada de "parte 2" ni "sígueme para…".
- [ ] Portada, título, descripción y primer comentario preparados (sección 8).
