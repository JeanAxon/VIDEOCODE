# PLAN MAESTRO — `ducha_electrica_por_dentro` (sucesor de `olla_express_por_dentro`)

> **Para el LLM ejecutor (debe tener visión).** Este plan crea un video "ingeniería pieza por pieza" en Papel 2D Cinético con el mismo formato que `olla_express_por_dentro`, pero corrigiendo lo que las métricas reales dijeron que falló: **gancho, comentarios y compartidas**.
> **Fuente única de límites duros:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json). Si algo de este plan contradice ese archivo o el motor, manda el archivo/motor.
> **Antes de empezar lee, en este orden:** `AGENTS.md` → `APRENDIZAJES.md` → `reglas/API_LIBRERIA.md` → `reglas/ESTUDIO_PAPEL2D.md`. No leas `libreria/*.js` completos ni `utileria/anclasPalabras.js` completo.
> **Referencias de estilo (léelas, NO las modifiques, máx. 3 archivos):** `proyectos/olla_express_por_dentro/guion.json`, `proyectos/olla_express_por_dentro/beats/beat_08.js`, `proyectos/olla_express_por_dentro/utileria/camaraContinua.js`.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 26/12/2026, 20:00:23)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=ducha_electrica_por_dentro` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-13`, `--visto=mp4`.

**Progreso:** **3/8 pasos listos** · **Gasto:** sin medición aún (`npm run tokens:runs` al cerrar cada fase)

### ▶ SIGUIENTE PASO: `C2.0` — Base visual + esqueletos (`--modo=laboratorio2d`) + utilería
```bash
npm run esqueleto:beat -- --proyecto=ducha_electrica_por_dentro --modo=laboratorio2d --todos
```

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 13 beats · música: salto_intriga |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 20/20 · Stupy Doo 100/100 (VERDE) |
| [ ] | C2.0 | Base visual + esqueletos (`--modo=laboratorio2d`) + utilería | modo:laboratorio2d · index:no · proyecto.js:no · utilería:0 · beats:0/13 |
| [ ] | C2.1 | Tanda visual beats 1..6 + visión | 0/6 beats en disco |
| [ ] | C2.2 | Tanda visual beats 7..12 + visión | 0/6 beats en disco |
| [ ] | C2.3 | Tanda visual beats 13..13 + visión | 0/1 beats en disco |
| [ ] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:no · mezcla_pro:no · mp4:no |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Resumen en 10 líneas

1. Tema nuevo: **cómo funciona una ducha eléctrica y por qué no te electrocuta** (peligro cotidiano + curiosidad + utilidad: el espectador puede revisar su ducha hoy).
2. Formato idéntico al de la olla: "construyes el objeto paso a paso; cada solución crea un problema nuevo (`pero` / `entonces`)". Eso retuvo bien (28.1 %): **no se toca**.
3. Se cambian solo 7 variables (sección 2): gancho (primeros 8–10 s, que es donde la olla perdió más gente), posición del CTA, disparadores de comentario/compartida/guardado, caption + comentario fijado, duración (más corta), diseño para ver sin sonido y cierre en bucle + pedido de seguir.
4. Se mantienen constantes: voz, música, resolución, motor, estructura de 20 beats, estilo visual base. Así sabremos qué cambió el resultado.
5. 20 beats, 4 tandas de 5, ≈ 140–150 s, 460–490 palabras.
6. Calidad gráfica: se valida con `ver:beats` **abriendo cada PNG con visión** (checklist en sección 6).
7. Calidad de audio: se valida con números (LUFS, true peak, ducking) **y** con espectrograma/forma de onda vistos como imagen (sección 7). La escucha final la hace el humano.
8. Todo dato técnico/eléctrico se verifica y se registra en `fuentes.md` antes de fijar el guion. Cero cifras sin fuente.
9. El video es **educativo, no una guía de instalación**: no incluye pasos de cableado ni invita a modificar la ducha. Cierra siempre con "llama a un electricista".
10. Al publicar se mide a 1 h / 6 h / 24 h / 72 h / 7 d y se compara contra la tabla base (sección 1).

---

## 1. Diagnóstico con datos reales (reportes `Nov-15-2026_Dec-13-2026`, 24 videos de la página)

### 1.1 Tabla base — lo que hay que superar

| Métrica | `olla_express` (10/12, 20:21) | Mejor video de la página: *dinero en el banco cuando falleces* (02/12, 08:00) | Mediana de los 24 videos |
|---|---:|---:|---:|
| Duración | 152 s | 166 s | — |
| Segundos promedio vistos | 42.7 s | 53.3 s | — |
| **Retención (prom. ÷ duración)** | **28.1 %** | 32.1 % | **16.1 %** |
| Impresiones | 5,117 | 83,265 | — |
| Visualizaciones | 5,578 | 97,477 | — |
| Comentarios | **0** | 47 | — |
| Compartidas | **3** (0.05 % de vistas) | 353 (0.36 %) | — |
| Guardados | 10 (0.18 %) | 701 (0.72 %) | — |
| Reacciones | 88 | 1,431 | — |
| Reproducciones de 3 s (panel) | 3,570 (64 % de las vistas) | — | — |
| Reproducciones de 1 min (panel) | 1,574 (28 % de las vistas) | — | — |
| Seguidores / no seguidores | 2.8 % / 97.2 % | — | — |
| Seguidores nuevos | **0** | — | — |
| Reacciones por tipo | 88 "Me gusta", **0** de cualquier otra | — | — |
| Columna "Distribución" del CSV | −1.1x | +7x | — (ambigua, ver 1.4; no usar como métrica) |

Otros videos que también "escalaron" un poco: *consejo de participación ciudadana* (9,117 vistas, 26.4 % retención, **87 compartidas = 0.95 %**, 25 comentarios, +0.4x) y *papeleta con una sola candidata* (14,019 vistas, 25.8 %, 25 comentarios, +1.3x).

### 1.2 Lectura de los datos (qué sabemos y qué NO)

- **La olla retuvo casi como el mejor video** (28.1 % vs 32.1 %) y muy por encima de la mediana (16.1 %). Pero consiguió **17 veces menos vistas** que el mejor. La diferencia principal no está en la retención: está en que **no generó señales sociales** (0 comentarios, 3 compartidas, 10 guardados) y, tras un pico en las primeras ~24 h, la curva de vistas se aplanó sin segunda ola (ver 1.4).
- **Hipótesis de trabajo (no probada, n = 1 por tema):** retención buena + señales sociales casi nulas = distribución tibia. Retención buena + compartidas/guardados/comentarios altos = distribución grande. Este proyecto es el experimento para comprobarlo.
- **El gancho de la olla es una definición**, no una tensión: *"Si pones agua y frijoles en una cacerola con tapa sobre el fuego, ya tienes una olla."* No hay riesgo, no hay pregunta abierta, no hay "tú pierdes algo". El mejor video abre con una pérdida personal: *"¿Sabes quién cobra primero cuando mueres? Spoiler: no es tu familia."*
- **El caption publicado fue genérico:** `Asi funciona una olla express #cocina #ciencia #investigacion #animacion`. El título del proyecto era mucho más fuerte (*"Ese botón rojo en la tapa de tu olla express NO está de adorno"*) y no se usó.
- **El CTA llegó tarde.** El plan anterior pedía el CTA en ~50 % (≈ s 76). Con 42.7 s de reproducción promedio, la mayoría de la gente probablemente ya se había ido. **El CTA principal debe caer antes del segundo ~42.**
- **La hora de publicación no explica el resultado:** 07:09 → 1,048 vistas; 07:32 → 12,099; 08:00 → 97,477. No se trata como variable.
- **Datos que antes faltaban y ya tenemos** (capturas del panel de Meta): curva de retención, reproducciones de 3 s y demografía. Ver 1.4. **Lo que aún no tenemos:** la curva del mejor video (banco/fallecimiento) para comparar su gancho.
- **Debilidad de audio visible en el guion de la olla:** `whoosh_camara_stupy` se repite en ~13 de 20 beats. Se evita aquí (sección 7).
- **Costo de producción de la olla:** ≈ 1,253,576 tokens estimados (130 % más que `cuenta_congelada`). Meta aquí: **≤ 700,000** reutilizando código probado de la olla y trabajando por tandas de 5.

### 1.3 Metas (objetivos para el nuevo video)

| Métrica | Base olla | Meta mínima | Meta ambiciosa |
|---|---:|---:|---:|
| Retención | 28.1 % | ≥ 28 % (no bajar) | ≥ 32 % |
| Compartidas ÷ vistas | 0.05 % | ≥ 0.25 % | ≥ 0.5 % |
| Guardados ÷ vistas | 0.18 % | ≥ 0.4 % | ≥ 0.7 % |
| Comentarios (primeras 72 h) | 0 | ≥ 15 | ≥ 40 |
| Reproducciones de 3 s ÷ vistas | 64 % | ≥ 75 % | ≥ 80 % |
| Retención en el segundo 8 (curva) | ≈ 68–70 % | ≥ 78 % | ≥ 85 % |
| Seguidores nuevos (7 días) | 0 | ≥ 10 | ≥ 40 |
| Vistas por espectador | 1.1 | ≥ 1.15 | ≥ 1.3 |
| Reacciones distintas a "Me gusta" | 0 % | ≥ 10 % | ≥ 25 % |
| Vistas a 7 días | 5,578 | ≥ 12,000 | ≥ 30,000 |

Son metas de aprendizaje, no promesas: el alcance depende del algoritmo y de la audiencia.

### 1.4 Hallazgos de las capturas del panel de Meta (olla_express, ya recibidas)

- **Curva de retención** (lectura aproximada de la gráfica): 100 % → ≈ 68–70 % en el s 8 → ≈ 60 % hacia el s 15 → ≈ 50 % hacia el s 40 → ≈ 48 % en el s 50 → ≈ 33 % hacia el s 100 → ≈ 5 % al final (2:30). **Meta marca el s 8 como el punto donde más gente abandonó.** Pasados los primeros ~10 s la curva baja de forma suave: el cuerpo del video sostiene bien. **El hueco está en los primeros 8–10 s.**
- **Reproducciones de 3 s:** 3,570 de 5,589 vistas → el 36 % se va antes de 3 s. **De 1 min:** 1,574 (44 % de quienes pasaron los 3 s; 28 % de las vistas). Visualización de 20 s: 38 %.
- **Estimación (lineal, no garantía):** si en el s 8 se conserva ≈ 80 % en vez de ≈ 68 % y el resto de la curva se comporta igual, la retención promedio subiría de ≈ 28 % a ≈ 33 %.
- **El CTA llega a más gente si va temprano:** en el s ≈ 38 la curva marca ≈ 50 %; en el s 76 (plan anterior) ≈ 36–38 %.
- **Vistas en el tiempo:** pico en las primeras ~24 h y luego línea plana (sin segunda ola). Terminó en ≈ 5.6 mil frente a ≈ 2 mil de "tu contenido típico": **≈ 2.7 veces lo normal de la página**, pero lejos del mejor video. Esto **corrige** mi lectura anterior del CSV: la columna "Distribución" (−1.1x) no coincide con esta gráfica, así que no se usa como métrica hasta entender qué mide. (El panel muestra 5,589 vistas; el CSV 5,578: diferencia de fecha de corte.)
- **Quién llegó:** 95.9 % por Reels, 3.3 % por Feed; **97.2 % no seguidores** (5,424) y 2.8 % seguidores (154); **0 seguidores nuevos**. Llegó a desconocidos y no convirtió a ninguno: el video nunca pidió seguir.
- **Países:** México 46.9 %, Colombia 13.2 %, Perú 7.8 %, Argentina 3.9 %, Ecuador 3.8 %, Venezuela 3.7 %. **La audiencia es sobre todo mexicana**, no ecuatoriana.
- **Emoción:** 88 "Me gusta" y 0 de cualquier otra reacción (nada de "me asombra" o "me encanta"): informó, pero no sorprendió. 18 clics. Ocultamientos 0.04 % (casi nulo: no molesta a nadie).
- **Repetición:** 1.1 vistas por espectador; casi nadie lo vuelve a ver. Un cierre que empalme con el inicio puede subirlo.
- **Dinero:** USD 0.51 con 2,988 visualizaciones aptas (53 % de las vistas), USD 0.17 por cada 1,000 aptas ≈ USD 0.09 por cada 1,000 vistas. A este tamaño el ingreso es marginal: el objetivo de este video es **alcance, compartidas y seguidores**, no ingresos.
- **Sonido:** el reproductor del panel aparece silenciado. No hay dato propio de cuánta gente ve sin sonido, pero en feed muchos reels arrancan así: **el gancho debe entenderse sin audio** (titular grande + subtítulos desde la primera palabra).

### 1.0 (opcional) — curva del mejor video
Pide al usuario que exporte/capture desde Meta Business Suite la gráfica "retención de espectadores" del mejor video (la de `olla_express_por_dentro` ya se recibió, ver 1.4), y las guarde en `Reportes de rendimiento/`. Si están, anota en `proyectos/ducha_electrica_por_dentro/notas_curva.md` en qué segundos cae más y haz coincidir los giros del nuevo guion con esos puntos. Si no están, continúa sin bloquear.

---

## 2. Qué cambia y qué NO cambia (diseño del experimento)

| # | Variable | `olla_express` | `ducha_electrica` (nuevo) | Hipótesis |
|---|---|---|---|---|
| V1 | **Gancho (0–7 s)** | Definición neutra | Pregunta con riesgo personal + "Spoiler" + visual de peligro en el fotograma 0 | Sube retención de los primeros 3–5 s |
| V2 | **CTA principal** | ~50 % del video | **Beat 6 (≈ s 35–42)** con pregunta binaria + promesa abierta ("en un minuto te explico…") | Más comentarios y retención post-CTA |
| V3 | **Disparadores sociales** | Casi ninguno | Comentar (SÍ/NO/NO SÉ), guardar (botón de prueba mensual + tarjeta "3 señales"), compartir (beat 19 + pregunta de utilidad "¿a quién se lo mandas?") | Más compartidas/guardados |
| V4 | **Caption + comentario fijado** | Genérico | Título fuerte + pregunta + 3–4 hashtags (sección 9) | Más clics/comentarios al inicio |
| V5 | **Duración** | 152 s | 140–150 s | Un poco más de retención % |
| V6 | **Gancho en 3 capas y apto sin sonido** (sección 5.0) | La caída más grande fue en el s 8; 36 % se fue antes de 3 s | Impacto visual en el fotograma 0, pregunta en pantalla antes de oírse, cambio de plano cada 2–3 s y un evento visual nuevo en el s 8 | Sube reproducciones de 3 s y retención en el s 8 |
| V7 | **Cierre en bucle + pedido de seguir** | 0 seguidores nuevos, 1.1 vistas por espectador | Último fotograma empalma con el primero; pedido de seguir en el beat 19 | Más repeticiones y seguidores nuevos |

**Constantes (no tocar, para no confundir resultados):** motor `@libreria/papel2d`, 720×1280 a 30 fps, voz `narrador_principal` (Qwen3-TTS) con la misma sección `voz` de la olla, música `stupy_doo_audio_1_original` con los mismos parámetros de ducking/fades de la olla, estructura problema→solución con `pero`/`entonces`, 20 beats, cierre ritual.

---

## 3. Concepto, tema y rigor

- **ID / Carpeta:** `ducha_electrica_por_dentro` · `proyectos/ducha_electrica_por_dentro/`
- **Título de trabajo (también sirve de caption):** *«Tu ducha mezcla agua y electricidad… ¿por qué no te electrocutas?»*
- **Concepto visual rector:** *«Corte transversal 2D plano estilo Stupy Doo de un cabezal de ducha eléctrica: ingeniería pieza por pieza sobre lienzo oscuro azul-noche + tarjetas crema de diagnóstico; el alambre se pone al rojo vivo, el agua es cian, el cable de tierra es verde, el peligro es rojo.»*
- **Público (datos del panel de la olla):** México 46.9 %, Colombia 13.2 %, Perú 7.8 %, Argentina 3.9 %, Ecuador 3.8 %, Venezuela 3.7 %; 97 % son desconocidos que llegan por Reels. Tuteo neutro, comprensible en todos. **Dilo con las dos palabras la primera vez:** "ducha, o regadera" (en México se dice "regadera"). **No cites voltajes ni potencias** (varían por país): usa "la corriente de tu casa".
- **Glosario regional (verifica antes de fijar el guion y los rótulos en pantalla):** el cable de tierra se llama distinto según el país (por ejemplo "tierra física" en México, "polo a tierra" en Colombia, "pozo a tierra" en Perú). Usa "cable a tierra" en la voz y, en rótulos, la forma más neutra ("TIERRA"). Igual con el interruptor del tablero ("breaker" / "pastilla" / "automático"): nómbralo una vez por su función ("el interruptor del tablero") y evita jerga local.
- **Riesgo de ajuste de tema (decisión del usuario):** las duchas eléctricas son más comunes en Colombia, Perú, Venezuela y Ecuador (≈ 29 % de la audiencia) que en México (47 %), donde predominan los calentadores de gas (verifícalo). Si el usuario prefiere asegurar relevancia en México, cambia al **tema de reserva 2 (calentador de gas)**, que hereda la misma estructura, y reescribe la sección 4 con el mismo molde. Mientras no lo decida, ejecuta este plan con la ducha eléctrica. El beat 13 (interruptor diferencial) puede no existir en muchas casas mexicanas: si un beat dice "tu tablero tiene…", formúlalo como pregunta ("¿tu tablero tiene uno?") y no como hecho.
- **Rigor editorial (obligatorio):**
  - Crea `proyectos/ducha_electrica_por_dentro/fuentes.md` con una fila por afirmación técnica: afirmación · fuente (organismo, norma o fabricante genérico) · fecha · estado (`verificado` / `pendiente`). Fuentes aceptables: normas/reglamentos eléctricos, organismos de seguridad, universidades, manuales técnicos. Sin marcas.
  - Si no puedes verificar una afirmación, **redáctala en términos cualitativos** ("casi toda la corriente", "en milésimas de segundo") y márcala `pendiente`; **nunca** pongas una cifra sin fuente (en `guion.json` no deben aparecer mA, ms, watts, voltios ni amperios).
  - Afirmaciones a verificar sí o sí: (a) el agua potable común conduce por sus sales disueltas; (b) el alambre calienta por efecto Joule/resistencia; (c) el interruptor de presión/membrana solo conecta con flujo de agua; (d) el cable de tierra da un camino de baja resistencia para una fuga; (e) el interruptor diferencial compara corriente de ida y vuelta y corta ante una diferencia; (f) el botón de prueba y la recomendación de probarlo periódicamente; (g) un cable delgado se calienta con corriente alta; (h) el sarro/grietas pueden provocar fugas; (i) los "puentes" y cinta aislante como práctica peligrosa; (j) dónde y cómo se conecta físicamente la tierra en un cabezal típico (si la fuente contradice el texto del beat 11, ajusta el texto, no el concepto).
  - **Cero marcas reales.** **Cero pasos de instalación/cableado.** Cierre y beat 18 remiten a un electricista.
  - Aviso al cierre (subtítulo pequeño o descripción): *"Contenido educativo. No modifiques ni repares instalaciones eléctricas sin un profesional."*
- **Temas de reserva** (solo si el usuario rechaza este): (1) *"Por qué un rayo no te mata dentro de tu casa (pararrayos y tierra)"*; (2) *"El calefón/termotanque a gas: la válvula que evita que explote"*.

---

## 4. Guion propuesto (borrador; el motor decide el resultado final)

> Es un **borrador** para pasar la Compuerta 1. Ajusta palabras solo si el QA lo exige. Recuerda: **recortar/añadir palabras re-sintetiza el TTS (caro)**; para corregir WPM primero mueve `velocidadVoz` (rango `limites_duros.json`: objetivo 1.1). Objetivo: **460–490 palabras**, **140–150 s**, WPM 175–208 (palabras ÷ duración total con pausas), conectores literales `pero`/`entonces` ≥ 1.2 % de las palabras, cierre con "felicidades" o "ya puedes", 3.5–6.5 SFX por beat. Si el borrador queda > 500 palabras, recorta primero los beats 10, 15 y 17.

| # | Titular (≤ 22 car.) | Texto del beat (oraciones completas) | Función |
|---:|---|---|---|
| 1 | ¿POR QUÉ NO TE MATA? | Si tu ducha mezcla electricidad y agua a medio metro de tu cabeza, ¿por qué no te electrocutas? Spoiler: no es suerte. | **Gancho** (riesgo + pregunta + spoiler) |
| 2 | ALAMBRE DELGADO | Tu ducha, o regadera, es en realidad un simple tubo con agua fría. Para calentarla, metes dentro un alambre muy delgado y lo conectas a la corriente de tu casa. | Construcción base |
| 3 | EL CALOR NACE AQUÍ | Cuando la electricidad se aprieta por ese alambre fino, choca con sus átomos y los hace vibrar. Esa vibración es calor. Eso se llama resistencia. | Mecanismo |
| 4 | AGUA TIBIA EN SEGUNDOS | Ahora el agua pasa pegada al alambre caliente y sale tibia en segundos, sin tanque ni espera. Hasta aquí, todo perfecto. | Recompensa corta |
| 5 | ALAMBRE AL ROJO | Pero si alguien cierra la llave con el alambre prendido, no hay agua que se lleve el calor. En segundos, el alambre se pone rojo y se funde. | Problema 1 |
| 6 | PAUSA RÁPIDA | Pausa rápida: ¿tu ducha tiene cable a tierra? Comenta sí, no, o no sé. Y en un minuto te explico por qué ese cable puede salvarte la vida. | **CTA principal + bucle abierto** |
| 7 | MEMBRANA DE PRESIÓN | Entonces pones una membrana de goma en el camino del agua. Si el agua empuja, la membrana cierra el circuito. Si no hay agua, se corta. | Solución 1 |
| 8 | EL AGUA CONDUCE | Pero el agua de tu casa lleva sales disueltas, y eso la vuelve conductora. Si la corriente se escapa del alambre, el chorro se la lleva hasta ti. | Problema 2 (el miedo vuelve) |
| 9 | CARCASA AISLANTE | Entonces envuelves todo en plástico grueso que aísla la corriente y separas los contactos del chorro. Con eso basta… pero solo el primer día. | Solución 2 + bucle |
| 10 | LA FUGA SILENCIOSA | Con los años, el sarro se endurece, el plástico se agrieta y se filtra un hilito de corriente hacia el agua. Pequeño, silencioso, sin ninguna señal. | Problema 3 |
| 11 | CABLE A TIERRA | Entonces conectas un cable verde a un perno metálico dentro del chorro. Si hay fuga, casi toda la corriente se va por ahí hacia la tierra, y no por tu cuerpo. | Solución 3 (**responde al bucle del beat 6**) |
| 12 | ¿Y SI NO HAY TIERRA? | Pero si ese cable está cortado, o nunca lo conectaron, la protección desaparece y tu ducha se ve idéntica. Nada avisa. | Problema 4 (**pico de miedo; comentario**) |
| 13 | EL GUARDIÁN | Entonces agregas un guardián en el tablero que compara la corriente que sale con la que vuelve. Si falta un poquito, corta todo en milésimas de segundo. | Solución 4 (diferencial) |
| 14 | BOTÓN DE PRUEBA | Por eso tiene un botón de prueba: lo presionas, finges una fuga y el guardián debe saltar. Si no salta, está muerto. Pruébalo una vez al mes. | **Disparador de guardado** (acción concreta) |
| 15 | CABLE QUE SE DERRITE | Y queda un último detalle: la ducha jala muchísima corriente. Con un cable delgado, el cable se calienta igual que el alambre y se derrite dentro de la pared. | Problema 5 |
| 16 | CABLE GRUESO | Entonces usas cable grueso y un breaker exclusivo, sin compartir con nada más. Más grueso, menos resistencia, menos calor. | Solución 5 |
| 17 | LOS TRUCOS PELIGROSOS | Cinta aislante en los empalmes, cables pelados dentro de la regadera, un puente para saltarte el interruptor… cada truco apaga a mano un guardián que acabas de construir. | Cierre de miedo (visual de "guardianes apagándose") |
| 18 | 3 SEÑALES DE PELIGRO | Si tu ducha da toquecitos, chispea o el agua sale con cosquilleo, baja el breaker y llama a un electricista. No esperes a la próxima vez. | **Tarjeta capturable (guardado)**; remite a profesional |
| 19 | MÁNDASELO A ALGUIEN | Y si conoces a alguien que se baña con ducha eléctrica sin saber si tiene tierra, mándale este video. Es el favor más barato que le puedes hacer. Y sígueme: la próxima abrimos otro aparato de tu casa. | **Disparador de compartida + pedido de seguir** |
| 20 | CONSTRUISTE UNA DUCHA | Ya sabes por qué calienta y por qué no te electrocuta. Felicidades, construiste una ducha eléctrica. Ya puedes revisar la tuya hoy. | Cierre ritual |

**Por qué este orden:**
- Cada solución crea un problema nuevo (`pero`/`entonces`): replica lo que sí funcionó en la olla.
- **Dos bucles abiertos**: beat 1 ("Spoiler: no es suerte") y beat 6 ("en un minuto te explico…") que se cierran en los beats 11–13. Dan motivo para no irse justo después del CTA.
- **Miedo → alivio → miedo** (beats 5/7, 8/9, 10/11, 12/13, 15/16): ritmo de montaña rusa emocional.
- **Los 3 disparadores sociales están repartidos** (6, 14/18, 19) en lugar de concentrarse al final, donde llega mucha menos gente.

### 4.1 Compuerta 1 — configuración de `guion.json`
- Copia la sección `voz` y `musica` de `proyectos/olla_express_por_dentro/guion.json` tal cual (voz `narrador_principal`, `velocidadVoz: 1.1`, pista `stupy_doo_audio_1_original`, `volumenDb: -10`, ducking `threshold 0.04 / ratio 3.8 / attack 15 / release 220`, fades `0.25 / 0.45`). Verifica que sigan dentro de `limites_duros.json`.
- `pausaPreSeg: 0.08`, `pausaPostSeg: 0.34` por beat como en la olla (suma ≤ `pausa_maxima`).
- **No** pongas `duracionMinSeg` (genera silencios muertos de 1.5–2 s, ver `APRENDIZAJES.md`).
- `sfx` por beat: ver sección 7.2. En `guion.json` usa `enSeg` aproximado; **tras `anclas:palabras`** ajusta a la palabra exacta y vuelve a correr `npm run audio` (la caché TTS se reutiliza).
- Gancho: debe cumplir `formula_estructura_gancho` ("Si…/Tu…/…pero…/…entonces…") y `duracion_gancho` del QA. Si el QA no acepta la frase tal cual, conserva la **idea** (riesgo + pregunta + "Spoiler") y ajusta solo la sintaxis.
- Ganchos alternativos por si el QA rechaza el principal o para pruebas futuras:
  - B: *"Si tu ducha calienta el agua con electricidad justo sobre tu cabeza, ¿por qué no te electrocutas? Spoiler: casi nadie revisa lo que te salva."*
  - C: *"Tu ducha tiene un cable que casi nadie sabe que existe, pero es lo único entre tú y una descarga. Entonces, ¿dónde está el tuyo?"*

```powershell
npm run pre:vuelo -- --proyecto=ducha_electrica_por_dentro
npm run audio -- --proyecto=ducha_electrica_por_dentro
npm run anclas:palabras -- --proyecto=ducha_electrica_por_dentro
node scripts/auditoria_qa.mjs --proyecto=ducha_electrica_por_dentro --solo-guion-audio
```
**Compuerta 1 verde = `salida/ducha_electrica_por_dentro/qa_guion_audio.json` → `resumen.estado_general === "aprobado"`.** No avances a gráficos hasta verla. Si `npm run audio` falla, **lee el error y los `.agentmesh/runs/*.json`; un solo reintento** (la caché reusa beats ya sintetizados). Nunca en bucle.

---

## 5. Compuerta 2 — Dirección visual (calidad gráfica)

### 5.0 Contrato del gancho (0–10 s) — dato clave del panel

La olla perdió el 36 % antes de los 3 s y el pico de abandono fue en el s 8. Cumple esto antes de diseñar el resto:
1. **Apto sin sonido:** titular legible en el fotograma 0 y subtítulos karaoke activos desde la primera palabra; el beat 1 se entiende sin audio.
2. **0–1 s (impacto):** persona bajo la ducha + chispa sobre el cabezal; sin negro, sin fundido lento, sin logo. Primer SFX a 0.04 s.
3. **1–3 s (pregunta):** "¿POR QUÉ NO TE MATA?" asentado en ≤ 0.35 s, con la chispa avanzando hacia la persona.
4. **3–8 s (escalada):** cambio de plano o evento visual cada 2–3 s (la chispa cruza el chorro y se detiene a un palmo; zoom al cabezal). El beat 1 no puede quedarse quieto.
5. **Segundo 8 (donde más gente se va):** debe ocurrir un **evento visual nuevo** (el beat 2 arranca con el alambre "encendiéndose" o un cambio de cámara fuerte, no con un diagrama estático) y, si cabe, una micropromesa ("te la construyo pieza por pieza"; no pases de 3 palabras extra).
6. **Prueba temprana:** produce primero los beats 1–2 y, antes de seguir, extrae con visión los fotogramas a 0, 1, 2, 3, 5, 8 y 10 s (`ffmpeg -ss <t> -i <mp4> -frames:v 1`) y confirma que cada uno aporta algo nuevo. Meta: reproducciones de 3 s ≥ 75 % y retención en el s 8 ≥ 78 %.

### 5.1 Reglas de oro
- Motor: `@libreria/papel2d/index.js`. Paso 2.0: `npm run esqueleto:beat -- --proyecto=ducha_electrica_por_dentro --modo=papel2d --todos`.
- **Copia, no reescribas:** para `utileria/camaraContinua.js` y la estructura de `proyecto.js`, parte de lo que ya funciona en `olla_express_por_dentro`. Solo se crea desde cero `utileria/duchaElectrica.js` (props SVG articulados).
- 720×1280. Zonas seguras (de `limites_duros.json`): titular `y 64–236`, bomba `y 240–340`, héroe `x 36–674, y 340–856`, subtítulos `y 872–960`, prohibido `y > 980` o `x > 674`. Testigo de progreso permanente en `(618, 276)`.
- **4 capas activas en cada beat** (`fondo`, `medio`, `heroe`, `frente`), 3 fases (A entrada, B golpe en `tBomba` + `crearFXPantalla`, C vida continua hasta `duracion`). Determinismo puro: `hash01`, `tramo`, `ease`; prohibido `Math.random`, `Date.now`, `performance.now`, `requestAnimationFrame`, CSS `transition`.
- **Beat 1 con `entra: null`** y el prop héroe + titular visibles al 100 % en el fotograma 0 (es la portada).
- Texto dentro de props ≥ 20–24 px; titulares y cifras ≥ 44 px; subtítulos karaoke ≥ las reglas de `ver:beats`. Cero emojis Unicode (iconos en SVG). Cero marcas.
- No repitas más de `Math.max(3, Math.floor(20 * 0.45)) = 9` beats el mismo helper `crear*` (salvo `crearParticulas`/`crearAnillo`). `crearFXPantalla` en ≥ 25 % de los beats. Transición `X5` prohibida. Rota `X1–X4, X6` y cámaras `K1–K9` sin repetir dos seguidas.
- Evita `fxImpacto` si `tBomba > 0.85 * duracion`. `closeup` cerca de `[360, 595]` con `zoom ≤ 1.12`.

### 5.2 Paleta (propuesta; usa las constantes `C` de la librería si existen equivalentes)
| Uso | Color |
|---|---|
| Lienzo | azul-noche `#0F1B2D` |
| Tarjetas / papel | crema `#F4EBD9` |
| Alambre incandescente / calor | naranja `#FF6B35` → amarillo `#FFC93C` |
| Agua | cian `#3FC1E0` |
| Cable de tierra / seguro | verde `#2FBF71` |
| Peligro / fuga | rojo `#E63946` |
| Texto principal | crema sobre oscuro, azul-noche sobre crema (contraste alto) |

### 5.3 Plano visual por beat (metáfora y movimiento)

Props base de `utileria/duchaElectrica.js` (SVG articulado, cada pieza con ids para animar): cabezal en **corte transversal**, tubo de agua con gotas, alambre en zigzag con brillo animado (de gris → naranja → blanco → roto), membrana de goma que se flexiona, carcasa de plástico, perno metálico, cable verde con "camino de la corriente" (partículas que viajan), tablero con guardián/diferencial y botón de prueba, silueta de persona bajo la ducha.

| # | Héroe (qué se ve) | Movimiento / golpe en `tBomba` | Notas de calidad |
|---:|---|---|---|
| 1 | Silueta de persona bajo la ducha, rayo/chispa sobre el cabezal; titular "¿POR QUÉ NO TE MATA?" en el fotograma 0 | Chispa recorre el chorro hacia la persona y **se detiene a un palmo**; el testigo parpadea | Máximo contraste del video; legible a 1 segundo; sin entrada negra |
| 2 | Tubo transparente con agua fría; entra un alambre delgado | Alambre "se dibuja" de izquierda a derecha | Cámara lenta a plano medio |
| 3 | Zoom al alambre: electrones (puntos) chocando con átomos que vibran | Vibración → el alambre pasa de gris a naranja | Texto "RESISTENCIA" en tarjeta crema ≥ 44 px |
| 4 | Agua pasando junto al alambre y cambiando de azul a cian-tibio, termómetro simple | Termómetro sube; gotas tibias salen | Vida continua en fase C (burbujas, vapor) |
| 5 | Llave que se cierra; el alambre se pone rojo → blanco → se parte | Chispa + corte del brillo | Sin flash que lave el frame 92 % |
| 6 | Panel azul de red social (estilo `crearBeatCTA`/panel `#1877F2` de la plantilla) con pregunta grande y 3 botones **SÍ / NO / NO SÉ** | Botones se iluminan al decir su palabra | Íconos arriba, texto abajo, cero solapes; 18–20 corazones/likes SVG |
| 7 | Membrana de goma en el camino del agua; contactos que se tocan/separan | Agua empuja → membrana se curva → contacto cierra | Dos estados claros (con agua / sin agua) |
| 8 | Gotas con "sales" (puntos amarillos) y una flecha de corriente escapando del alambre hacia el chorro y hacia la persona | La flecha cruza el chorro y se pone roja al llegar a la persona | Rojo reservado solo para peligro |
| 9 | Carcasa de plástico crema envolviendo el cabezal; contactos alejados del chorro | Plástico se "cierra" con click | Termina con una grieta mínima insinuada (bucle) |
| 10 | Línea de tiempo de años (calendario que pasa); sarro blanco en el cabezal; grieta que crece; hilito de corriente rojo | Grieta crece en `tBomba` | Silencio visual + latido: sensación de amenaza |
| 11 | Perno metálico dentro del chorro + cable verde hacia el símbolo de tierra; partículas de corriente eligen el camino verde | Partículas se bifurcan: casi todas al verde, un hilo ínfimo al cuerpo, que desaparece | **Momento "aja"**: cierra el bucle del beat 6; debe lucir limpio |
| 12 | El cable verde se corta con tijeras/chispa; la ducha idéntica "sonríe" pero el camino verde está roto | Corriente vuelve a ir hacia la persona; silueta parpadea en rojo | Pico de miedo; sin humor |
| 13 | Tablero con el "guardián": dos medidores (sale/vuelve) y un switch | Medidores se desbalancean → switch salta (palanca cae) | Rápido; el salto debe leerse al 100 % |
| 14 | Botón de prueba grande; calendario con "1 vez al mes" | Se presiona → switch salta → check verde | Tarjeta **capturable**: "PRUEBA MENSUAL" |
| 15 | Cable delgado dentro de la pared (corte) con zigzag naranja que se pone rojo, aislante que se derrite | Humo estilizado y aislante gotea | Sin gore; solo cable y pared |
| 16 | Dos cables lado a lado (delgado vs grueso) con termómetros; breaker con etiqueta "SOLO DUCHA" | Termómetro del grueso se queda verde | Comparación a pantalla dividida |
| 17 | Cuatro "guardianes" (membrana, carcasa, tierra, guardián) como escudos; cada truco peligroso tacha uno | Escudos se apagan uno por uno al ritmo de las palabras | Los trucos se dibujan con SVG genérico (cinta, cable pelado, puente), cero marcas |
| 18 | Tarjeta crema **"3 SEÑALES DE PELIGRO"** con íconos: toquecito, chispa, cosquilleo; abajo ícono de breaker y teléfono | Cada ícono aparece al decirse | **Pensada para captura de pantalla (guardados)**; texto ≥ 44 px |
| 19 | Silueta de persona enviando el video a otra (flecha/mensaje estilizado, sin logos) | Mensaje "vuela" hacia la otra persona | Mismo panel azul de red social que el beat 6 para coherencia |
| 20 | Ducha completa funcionando con los 4 escudos verdes encendidos y vapor tibio; **el último fotograma reencuadra la misma toma del fotograma 0 (persona bajo la ducha, ya segura) para que el video empalme con su inicio al repetirse** | Pop final + cierre feliz | Terminar en imagen cálida, con aviso educativo pequeño |

### 5.4 Revisión visual con visión — **obligatoria por tanda**

Tandas para 20 beats: `1-5`, `6-10`, `11-15`, `16-20` (confirma con `node scripts/estado_plan.mjs --proyecto=ducha_electrica_por_dentro`).

```powershell
npm run pre:vuelo -- --proyecto=ducha_electrica_por_dentro
npm run ver:beats -- --proyecto=ducha_electrica_por_dentro --beats=1..5
```
Abre `salida/ducha_electrica_por_dentro/ver_beats.png` **con visión** y marca cada punto. No uses `--visto` si falla alguno.

**Checklist por beat (lo que los scripts no detectan):**
1. ¿El héroe se ve completo desde `t = 0` y no está tapado por la entrada?
2. ¿Texto dentro de SVG ≥ 20–24 px y sin cortarse en bordes de tarjetas/botones? ¿Titulares y cifras ≥ 44 px?
3. ¿Héroe dentro de `y 340–856` sin pisar bomba (`y 240–340`), testigo `(618, 276)` ni subtítulos (`y 872–960`)?
4. ¿Los 5 fotogramas (8 %, 25 %, 50 %, 75 %, 92 %) muestran **cambios reales**? ¿Hay vida en fase C (partículas, vapor, brillo del alambre, cursor)? `maxBeatsCongeladosTanda = 0`.
5. ¿Contraste suficiente (crema sobre azul-noche; rojo solo en peligro)? ¿Se distingue agua / cable de tierra / peligro sin leer texto?
6. ¿El frame 92 % no está lavado por un flash? (`fxImpacto` desactivado si `tBomba > 0.85 * duracion`)
7. ¿El beat se parece demasiado a otro de la tanda? Si dos fotogramas al 50 % son casi iguales, cambia encuadre/plantilla/metáfora.
8. ¿La metáfora es físicamente correcta según `fuentes.md`? (por ejemplo, la corriente **no** "elige" por inteligencia: se reparte, pero casi toda va por el camino de menor resistencia).
9. ¿Sin solapes entre subtítulos karaoke y props? ¿Sin emojis ni marcas?

Tras aprobar: `node scripts/estado_plan.mjs --proyecto=ducha_electrica_por_dentro --visto=1-5` (y análogos).

**Disciplina de agente:** una corrida de agente ≤ ~150,000 tokens y ≤ 8 min; una tanda = una corrida; usa `npm run contexto -- ducha_electrica_por_dentro beat_NN` para editar un beat; haz `node scripts/snapshots.mjs crear --proyecto=ducha_electrica_por_dentro --etiqueta=<motivo>` antes de cambios grandes; **tras cada job corre SIEMPRE `ver:beats`** (los modelos gratuitos no prueban lo que escriben). **Nunca** edites archivos con `Get-Content | Set-Content` de PowerShell (rompe UTF-8): usa las herramientas de edición o Node con `utf8`.

---

## 6. Beat CTA (6) y tarjetas de conversión — especificación

- **Beat 6 (CTA principal, ≈ s 35–42):** panel `#1877F2`, título "PAUSA RÁPIDA", pregunta "¿TU DUCHA TIENE CABLE A TIERRA?", tres botones grandes `SÍ`, `NO`, `NO SÉ` (se iluminan en su palabra), 18–20 corazones SVG. Debajo, una línea pequeña: "Respóndeme en comentarios". Comprueba que ningún QA exija el CTA en el centro exacto del video; si lo exige, añade **además** una mención breve (≤ 1 frase, sin panel) en el beat central, pero **no muevas el CTA principal**. (Comando para revisar: `Select-String -Path scripts\*.mjs -Pattern "cta" -SimpleMatch`.)
- **Beat 14 y 18 (guardado):** tarjetas crema diseñadas para captura de pantalla (texto grande, fondo liso, sin partículas encima del texto).
- **Beat 19 (compartida):** mensaje claro y personal ("a quien se baña con ducha eléctrica"); mismo panel azul del beat 6.

---

## 7. Audio — calidad de estudio

### 7.1 Voz y mezcla (parámetros)
- Voz y velocidad como en la olla (`velocidadVoz: 1.1`, rango 0.98–1.12 de `limites_duros.json`). `sintetizarPorFrase` activo por defecto (pausa entre frases `0.18 s`).
- Música: `stupy_doo_audio_1_original`, `volumenDb: -10` (rango permitido `-18..-6`), ducking y fades de la olla. **No generes música con scripts** (prohibido por `limites_duros.json`).
- **Objetivos medibles** (`audioObjetivo` de `limites_duros.json` + `mezcla:pro`): **−14 LUFS** objetivo (rango admitido −16.5 a −12.5), **true peak ≤ −1.0 dBFS** (`mezcla:pro` apunta a ≤ −1.5), relación voz/música ≥ 6 dB, solapamiento de subtítulos ≤ 0.015 s, ancho de caja de subtítulos 620 px, separación mínima 18 px.

### 7.2 Diseño de SFX (una "historia sonora" por beat)
- **Reglas:** 3.5–6.5 SFX por beat; **un SFX temático distinto en el golpe principal (`tBomba`) de cada beat**; curva crescendo (0–20 % menos denso; 60–90 % ≥ 1.2× la densidad inicial; 90–100 % ≤ 85 % del clímax); **ningún SFX de cámara/transición se repite en más de 4 beats** (en la olla `whoosh_camara_stupy` aparecía en ~13); alterna `whoosh_corto`, `whoosh_entrada`, `barrido_papel`; panea (`pan` −0.25…0.25) para dar anchura estéreo; usa `tonoSt` (±1–2) para variar repeticiones; cada golpe visual cae en `[−0.10 s, +0.03 s]` de su SFX.
- **Catálogo existente reutilizable** (`libreria/audio/sfx/`): `pop_titulo`, `agua_chorro`, `burbujas_gas`, `vapor_silbido`, `aire_ventilacion`, `alerta_ping`, `apriete_tuerca`, `clank_metal`, `click_ui`, `glitch_error`, `impacto_suave`, `latido_grave`, `bomba_riser_hit`, `sello_goma`, `sello_llenado`, `succion_vacio`, `tictac_reloj`, `odometro_rodar`, `puerta_metal_abrir`, `confeti_pop`, `cierre_feliz`, `whoosh_corto`, `whoosh_entrada`, `barrido_papel`, `moneda_cae`, `llave_abrir`.
- **SFX nuevos del proyecto** (crear en `proyectos/ducha_electrica_por_dentro/audio/sfx/` como hizo la olla): `zumbido_resistencia` (zumbido grave que sube de tono con el calor), `chisporroteo_alambre`, `alambre_se_funde` (crepitar + "tzzt" corto), `diafragma_click` (goma + clic metálico suave), `chispa_fuga`, `perno_tierra_clic`, `tierra_descarga_suave` (corriente "desviándose": barrido descendente suave), `diferencial_salta` (clic seco + golpe de palanca), `beep_prueba`, `cable_derrite_crepitar`, `escudo_apagado` (descenso corto, 4 veces con tono distinto).
  - **Cómo crearlos:** primero busca cómo se generaron los de la olla (`Select-String -Path scripts\*.mjs,scripts\*.py -Pattern "frijoles_caen|valvula_chiflando_ritmo"`), reutiliza ese método. Si no hay generador, sintetiza con `ffmpeg` (`aevalsrc`, `anoisesrc`, filtros `lowpass/highpass/afade/aecho`) o con `npm run sfx:base`. **Iguala sample rate y canales** a los SFX existentes (`ffprobe`), ataque rápido (≤ 5 ms) para golpes, cola < 400 ms salvo bucles, sin recortes ni DC offset, normaliza a pico −3 dBFS antes de mezclar.
- **Mapa sugerido de golpes (ajusta tras `anclas:palabras`):**

| # | Golpe principal (`tBomba`) | Apoyos |
|---:|---|---|
| 1 | `pop_titulo` + `chispa_fuga` | `agua_chorro`, `latido_grave` suave |
| 2 | `whoosh_entrada` + trazo del alambre (`click_ui`) | `agua_chorro` |
| 3 | `zumbido_resistencia` (sube) | `burbujas_gas` leve |
| 4 | `vapor_silbido` | `agua_chorro`, `confeti_pop` leve |
| 5 | `alambre_se_funde` | `alerta_ping`, `glitch_error` |
| 6 | `click_ui` ×3 (SÍ/NO/NO SÉ) + `confeti_pop` | `pop_titulo` |
| 7 | `diafragma_click` | `succion_vacio`, `agua_chorro` |
| 8 | `chispa_fuga` | `latido_grave`, `alerta_ping` |
| 9 | `sello_goma` | `apriete_tuerca`, `clank_metal` |
| 10 | `cable_derrite_crepitar` (muy suave) / grieta | `latido_grave`, silencio parcial |
| 11 | `perno_tierra_clic` → `tierra_descarga_suave` | `llave_abrir` leve |
| 12 | `chispa_fuga` + corte seco | `glitch_error`, `latido_grave` |
| 13 | `diferencial_salta` | `alerta_ping` |
| 14 | `beep_prueba` + `diferencial_salta` | `confeti_pop` |
| 15 | `cable_derrite_crepitar` | `vapor_silbido`, `alerta_ping` |
| 16 | `impacto_suave` + `sello_llenado` | `click_ui` |
| 17 | `escudo_apagado` ×4 | `glitch_error` |
| 18 | `alerta_ping` ×3 (una por señal) | `pop_titulo` |
| 19 | `whoosh_corto` + `moneda_cae`/`click_ui` (mensaje enviado) | `confeti_pop` |
| 20 | `cierre_feliz` | `vapor_silbido` suave |

### 7.3 Verificación de audio (el LLM no "oye": mide y mira)
```powershell
npm run mezcla:pro -- --proyecto=ducha_electrica_por_dentro --publicar
npm run auditar:audio -- --proyecto=ducha_electrica_por_dentro
ffmpeg -hide_banner -i salida\ducha_electrica_por_dentro\mezcla_pro.wav -af ebur128=peak=true -f null NUL
ffmpeg -hide_banner -i salida\ducha_electrica_por_dentro\mezcla_pro.wav -af silencedetect=noise=-45dB:d=0.6 -f null NUL
ffmpeg -y -i salida\ducha_electrica_por_dentro\mezcla_pro.wav -lavfi showspectrumpic=s=1800x700:legend=1 salida\ducha_electrica_por_dentro\espectro.png
ffmpeg -y -i salida\ducha_electrica_por_dentro\mezcla_pro.wav -lavfi showwavespic=s=1800x300:split_channels=1 salida\ducha_electrica_por_dentro\onda.png
```
Abre `espectro.png` y `onda.png` **con visión** y comprueba:
1. **Sin recortes:** la forma de onda no toca el techo en bloques planos; true peak ≤ −1.0 dBFS; integrado entre −16.5 y −12.5 LUFS (objetivo −14).
2. **Sin huecos muertos:** `silencedetect` no reporta silencios ≥ 0.6 s en medio del video (salvo pausa intencional del beat 10 ≤ 0.6 s).
3. **Voz protegida:** en el espectrograma, la banda de voz (≈ 300 Hz–3.4 kHz) se ve continua; los SFX agudos largos (vapor, chispa) no la tapan; los golpes graves no saturan por debajo de ~120 Hz.
4. **Sin zumbidos o clicks** en uniones de frases (líneas verticales finas aisladas en el espectrograma = click).
5. **Ducking sano:** la música baja bajo la voz y vuelve sin "bombeo" audible (ver la envolvente de la onda: sube/baja suave con las frases).
6. **Variedad estéreo:** los SFX paneados no se acumulan siempre del mismo lado.

**Escucha humana final (la hace el usuario, no el LLM):** reproducir completo `mezcla_pro.wav` y el MP4 comprobando (1) dicción frase por frase y pronunciación de "diferencial", "electrocutas", "tierra"; (2) que ningún SFX tape consonantes; (3) que la música no cansa; (4) que el hilo de miedo→alivio se sienta; (5) que el beat 6 se oiga como pausa natural; (6) que el cierre suene cálido. Si algo falla, anotar beat y segundo, corregir `guion.json` (SFX/pan/tono) y **re-correr `npm run audio` (usa caché; no re-sintetiza)**.

---

## 8. Cierre técnico y render

```powershell
npm run pre:vuelo -- --proyecto=ducha_electrica_por_dentro
npm run qa -- --proyecto=ducha_electrica_por_dentro
npm run auditar:audio -- --proyecto=ducha_electrica_por_dentro
npm run mezcla:pro -- --proyecto=ducha_electrica_por_dentro --publicar
npm run render:rapido -- --proyecto=ducha_electrica_por_dentro
npm run tokens:runs
npm run aprendizajes
```
**Revisión del MP4 final (con visión):**
```powershell
ffprobe -v error -show_entries stream=width,height,r_frame_rate,duration -of default=nw=1 salida\ducha_electrica_por_dentro\ducha_electrica_por_dentro.mp4
ffmpeg -y -i salida\ducha_electrica_por_dentro\ducha_electrica_por_dentro.mp4 -vf "fps=1/7,scale=240:-1,tile=5x4" -frames:v 1 salida\ducha_electrica_por_dentro\hoja_contacto.png
ffmpeg -y -ss 0 -i salida\ducha_electrica_por_dentro\ducha_electrica_por_dentro.mp4 -frames:v 1 salida\ducha_electrica_por_dentro\portada_f0.png
```
Comprobar con visión: 720×1280 a 30 fps y duración 136–177 s (meta 140–150 s); **portada_f0.png** con titular + héroe legibles (esta es la miniatura); hoja de contacto sin beats repetidos ni cortes negros; un cruce de transición; el beat 6 (CTA) y el beat 18 (tarjeta de señales) sin solapes.
Al confirmar: `node scripts/estado_plan.mjs --proyecto=ducha_electrica_por_dentro --visto=mp4`.

**Criterio de "hecho"** (`npm run hecho -- --proyecto=ducha_electrica_por_dentro`): Compuerta 1 verde, 4 tandas con `--visto`, QA completo en verde, `auditar:audio` en verde, MP4 generado y revisado, `fuentes.md` sin filas `pendiente` en cifras, tokens importados y `APRENDIZAJES.md` regenerado.

---

## 9. Publicación (la mitad del experimento)

- **Caption (copiar tal cual, ajustable):**
  *"Tu ducha o regadera eléctrica mezcla agua y electricidad a medio metro de tu cabeza… ¿por qué no te electrocutas? 😳⚡ Hay un cable que casi nadie revisa. Dime en comentarios: ¿tu ducha tiene cable a tierra? SÍ, NO o NO SÉ 👇 #ducha #regadera #seguridad #electricidad"* (4 hashtags máximo; los emojis van **solo en el texto de la publicación**, nunca dentro del video).
- **Comentario fijado (publicar a los pocos minutos):** *"Responde con 1, 2 o 3: 1) Sí tiene tierra · 2) No tiene · 3) No sé. Si respondiste 2 o 3, prueba el botón del guardián del tablero y consulta a un electricista."* (una respuesta de un solo número reduce la fricción para comentar).
- **Responder** cada comentario de las primeras 2 horas (activa conversación).
- **Miniatura/portada:** fotograma 0 del beat 1 (`portada_f0.png`).
- **No** publicar el mismo video dos veces con captions distintos. Si a las 24 h la retención de los primeros segundos es mala, **no re-editar el video publicado**: aprender y aplicar un gancho alternativo (B o C del punto 4.1) en el siguiente proyecto.
- Hora de publicación: libre (los datos no la señalan como causa). Anótala igualmente para el análisis.

---

## 10. Medición y aprendizaje (cierra el ciclo)

Crea `proyectos/ducha_electrica_por_dentro/metricas_post.md` y registra a **1 h, 6 h, 24 h, 72 h y 7 d**: impresiones, vistas, segundos promedio, retención (prom. ÷ duración), reacciones por tipo, comentarios, compartidas, guardados, reproducciones de 3 s, retención en el s 8 (curva), vistas por espectador, seguidores nuevos y % de no seguidores. A los 7 días guarda en `Reportes de rendimiento/` capturas del panel iguales a las de la olla (visualizaciones en el tiempo, retención, interacción, audiencia) y compáralas con las de la olla. No uses la columna "Distribución" del CSV hasta entender qué mide. Cuando el usuario exporte un reporte nuevo a `Reportes de rendimiento/`, corre `npm run aprendizajes` para que `APRENDIZAJES.md` lo incorpore.

**Reglas de decisión al día 7:**
| Resultado | Conclusión | Siguiente paso |
|---|---|---|
| Retención ≥ 28 % **y** compartidas ≥ 0.25 % **y** comentarios ≥ 15 | V1–V3 funcionan | Repetir el molde (objeto cotidiano + miedo + utilidad) con otro tema |
| Retención ≥ 28 % pero compartidas/comentarios bajos | El problema sigue en los disparadores sociales | Cambiar el CTA a una pregunta más polémica y el beat 19 a una petición más concreta |
| Retención < 28 % | El gancho o la duración fallaron | Comparar con la curva (paso 1.0); probar gancho B/C y una duración de 120–135 s (hay que cambiar `limites_duros.json` conscientemente, no saltarse el QA) |
| Todo bajo | El tema no tiene suficiente tensión/identificación | Probar un tema con pérdida personal directa (dinero/familia) usando este mismo molde |

---

## 11. Orden de ejecución resumido (para no perderse)

1. Leer `AGENTS.md`, `APRENDIZAJES.md`, `reglas/API_LIBRERIA.md`, `reglas/ESTUDIO_PAPEL2D.md` y los 3 archivos de referencia de la olla.
2. (Opcional) paso 1.0: pedir las curvas de retención.
3. Crear `fuentes.md`, verificar las 10 afirmaciones de la sección 3.
4. Crear `proyecto.json` (id, título, 720×1280, 30 fps, 20 beats `beats/beat_NN.js`) y `guion.json` (sección 4).
5. **Compuerta 1** completa → verde.
6. Crear SFX nuevos (sección 7.2) y ajustar `enSeg` con `anclas`.
7. `esqueleto:beat --todos`, copiar `camaraContinua.js` de la olla, crear `utileria/duchaElectrica.js`.
8. Tandas 1-5, 6-10, 11-15, 16-20: construir → `ver:beats` → revisar PNG con visión → `--visto`.
9. QA completo + audio (sección 7.3) + `mezcla:pro` + render + revisión del MP4 (sección 8).
10. Entregar al usuario: ruta del MP4, `portada_f0.png`, caption, comentario fijado y la lista de escucha humana.
11. Tras publicar: medir (sección 10).

**Reglas que cuestan caro si se ignoran** (de `APRENDIZAJES.md`): `pre:vuelo` antes de invocar agentes; un solo reintento tras fallo; no `duracionMinSeg`; `velocidadVoz` en rango y sin doble `atempo`; `sfx_por_beat` entre 3.5 y 6.5; `conectores_giro` solo cuenta `pero`/`entonces` literales; cierre ritual con "felicidades" o "ya puedes"; no leer `anclasPalabras.js` completo; todo código, rutas y comentarios **en español**.
