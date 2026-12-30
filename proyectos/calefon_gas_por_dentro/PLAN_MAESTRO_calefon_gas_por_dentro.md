# PLAN MAESTRO v2 — `calefon_gas_por_dentro` (sucesor de `olla_express_por_dentro`)

> **Para el LLM ejecutor (debe tener visión).** Versión 2 del plan: mismo experimento que `ducha_electrica_por_dentro`, pero con el tema **calentador de gas (calefón / boiler / terma)** elegido por la audiencia real de la página (46.9 % México). El gancho se rediseñó para que sea más fuerte y para que su promesa se cumpla **antes del segundo ~60**.
> **Fuente única de límites duros:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json). Si algo de este plan contradice ese archivo o el motor, manda el archivo/motor.
> **Antes de empezar lee, en este orden:** `AGENTS.md` → `APRENDIZAJES.md` → `reglas/API_LIBRERIA.md` → `reglas/ESTUDIO_PAPEL2D.md`. No leas `libreria/*.js` completos ni `utileria/anclasPalabras.js` completo.
> **Referencias de estilo (léelas, NO las modifiques, máx. 3 archivos):** `proyectos/olla_express_por_dentro/guion.json`, `proyectos/olla_express_por_dentro/beats/beat_08.js`, `proyectos/olla_express_por_dentro/utileria/camaraContinua.js`.
> **Si también existe `proyectos/ducha_electrica_por_dentro/`:** es el plan alternativo (otro tema, mismo molde). No mezcles archivos entre ambos proyectos.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 30/12/2026, 05:28:25)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=calefon_gas_por_dentro` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=mp4`.

**Progreso:** **1/7 pasos listos** · **Gasto:** sin medición aún (`npm run tokens:runs` al cerrar cada fase)

### ▶ SIGUIENTE PASO: `C1.1` — Guion y manifiesto (`proyecto.json` + `guion.json`)
```bash
Ver Prompt Compuerta 1 (Fase 1A) en este plan
```

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [ ] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | falta crear |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [ ] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | sin ejecutar |
| [ ] | C2.0 | Base visual + esqueletos (`--modo=estudio3d`) + utilería | modo:estudio3d · index:no · proyecto.js:no · utilería:1 · beats:0/12 |
| [ ] | C2.1 | Tanda visual beats 1..6 + visión | 0/6 beats en disco |
| [ ] | C2.2 | Tanda visual beats 7..12 + visión | 0/6 beats en disco |
| [ ] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:no · mezcla_pro:no · mp4:generado, falta --visto=mp4 |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Resumen en 10 líneas

1. Tema: **cómo funciona un calentador de gas y por qué (casi) nunca te intoxica mientras te bañas**. Peligro cotidiano real + dato que sorprende (el gas de cocina huele a propósito; el monóxido no) + acción útil que el espectador puede hacer hoy.
2. Formato idéntico al de la olla: "construyes el objeto paso a paso; cada solución crea un problema nuevo (`pero` / `entonces`)". Retuvo bien (28.1 %): **no se toca**.
3. Se cambian 7 variables (sección 2): gancho de 0–10 s, CTA temprano, disparadores sociales, caption + comentario fijado, duración, diseño apto sin sonido y cierre en bucle + pedido de seguir.
4. **La promesa del gancho ("una pieza diminuta") se cumple en el beat 9 (≈ s 56–63)**, cuando la curva de la olla todavía conservaba ≈ 45 %. El guion anterior la cumplía hacia el s 80.
5. Se mantienen constantes: voz, música, motor, resolución, 20 beats, estilo visual base.
6. 20 beats, 4 tandas de 5, ≈ 140–150 s, 460–490 palabras.
7. Gráficos: se validan con `ver:beats` **abriendo cada PNG con visión** (sección 5.4).
8. Audio: números (LUFS, true peak, ducking) **más** espectrograma y forma de onda vistos como imagen (sección 7). La escucha final la hace el humano.
9. Es un tema de **seguridad con gas**: todo dato se verifica y se registra en `fuentes.md`; el video **no enseña a instalar, reparar ni modificar** equipos de gas y siempre remite a un técnico.
10. Al publicar se mide a 1 h / 6 h / 24 h / 72 h / 7 d contra la tabla base (sección 1).

---

## 1. Diagnóstico con datos reales (olla_express_por_dentro)

### 1.1 Tabla base — lo que hay que superar

| Métrica | `olla_express` (10/12, 20:21) | Mejor video de la página (banco y fallecimiento, 02/12, 08:00) | Mediana de 24 videos |
|---|---:|---:|---:|
| Duración | 152 s | 166 s | — |
| Segundos promedio vistos | 42.7 s | 53.3 s | — |
| **Retención (prom. ÷ duración)** | **28.1 %** | 32.1 % | **16.1 %** |
| Vistas | 5,578 (panel: 5,589) | 97,477 | — |
| Comentarios | **0** | 47 | — |
| Compartidas | **3** (0.05 % de vistas) | 353 (0.36 %) | — |
| Guardados | 10 (0.18 %) | 701 (0.72 %) | — |
| Reproducciones de 3 s | 3,570 (64 % de las vistas) | — | — |
| Reproducciones de 1 min | 1,574 (28 % de las vistas) | — | — |
| Seguidores nuevos | **0** (97.2 % eran no seguidores) | — | — |
| Reacciones por tipo | 88 "Me gusta", **0** de cualquier otra | — | — |

Otros videos que escalaron algo: *consejo de participación ciudadana* (9,117 vistas, 26.4 % retención, **87 compartidas = 0.95 %**, 25 comentarios) y *papeleta con una sola candidata* (14,019 vistas, 25.8 %, 25 comentarios).

### 1.2 Hallazgos de las capturas del panel de Meta

- **Curva de retención (lectura aproximada):** 100 % → ≈ 68–70 % en el **s 8** → ≈ 60 % en el s 15 → ≈ 50 % hacia el s 40 → ≈ 48 % en el s 50 → ≈ 33 % hacia el s 100 → ≈ 5 % al final (2:30). **Meta marca el s 8 como el punto donde más gente abandonó.** Pasados los primeros ~10 s la curva baja suave: el cuerpo del video sostiene. **El hueco está en los primeros 8–10 s.**
- **36 % se va antes de 3 s.** De quienes pasaron los 3 s, el 44 % llegó al minuto. Visualización de 20 s: 38 %.
- **Estimación (lineal, no garantía):** si en el s 8 se conserva ≈ 80 % en vez de ≈ 68 %, la retención promedio subiría de ≈ 28 % a ≈ 33 %.
- **El CTA llega a más gente si va temprano:** en el s ≈ 40 la curva marca ≈ 50 %; en el s 76 (plan anterior) ≈ 36–38 %.
- **Vistas en el tiempo:** pico en las primeras ~24 h y luego línea plana. Terminó en ≈ 5.6 mil frente a ≈ 2 mil de "tu contenido típico" (≈ 2.7×), sin segunda ola. La columna "Distribución" del CSV (−1.1x) **no coincide** con esa gráfica: no se usa como métrica.
- **Quién llegó:** 95.9 % por Reels; 97.2 % no seguidores (5,424) y 2.8 % seguidores (154); **0 seguidores nuevos** (el video nunca pidió seguir).
- **Países:** México 46.9 %, Colombia 13.2 %, Perú 7.8 %, Argentina 3.9 %, Ecuador 3.8 %, Venezuela 3.7 %.
- **Emoción:** solo "Me gusta"; cero "me asombra / me encanta". Ocultamientos 0.04 % (no molesta). 1.1 vistas por espectador (casi nadie repite).
- **Dinero:** USD 0.51 (≈ 0.09 USD por 1,000 vistas). El objetivo es alcance, compartidas y seguidores, no ingresos.
- **Sonido:** el reproductor del panel aparece silenciado; no hay dato propio de cuánta gente ve sin audio, pero muchos reels arrancan así: **el gancho debe entenderse sin audio**.
- **Gancho de la olla:** una definición neutra (*"Si pones agua y frijoles en una cacerola… ya tienes una olla."*). El mejor video abre con pérdida personal (*"¿Sabes quién cobra primero cuando mueres? Spoiler: no es tu familia."*).
- **Caption de la olla:** genérico (`Asi funciona una olla express #cocina #ciencia #investigacion #animacion`); el título del proyecto, mucho más fuerte, no se usó.
- **Hipótesis (no probada, n = 1 por tema):** retención buena + señales sociales casi nulas = distribución tibia. Este proyecto es el experimento.
- **Costo de producción de la olla:** ≈ 1,253,576 tokens estimados. Meta: **≤ 700,000** reutilizando código de la olla y trabajando por tandas de 5.
- **Debilidad de audio de la olla:** `whoosh_camara_stupy` se repetía en ~13 de 20 beats.
- **La hora de publicación no explica nada:** 07:09 → 1,048 vistas; 07:32 → 12,099; 08:00 → 97,477.

### 1.3 Metas (aprendizaje, no promesas)

| Métrica | Base olla | Meta mínima | Meta ambiciosa |
|---|---:|---:|---:|
| Retención | 28.1 % | ≥ 28 % | ≥ 32 % |
| Reproducciones de 3 s ÷ vistas | 64 % | ≥ 75 % | ≥ 80 % |
| Retención en el segundo 8 | ≈ 68–70 % | ≥ 78 % | ≥ 85 % |
| Compartidas ÷ vistas | 0.05 % | ≥ 0.25 % | ≥ 0.5 % |
| Guardados ÷ vistas | 0.18 % | ≥ 0.4 % | ≥ 0.7 % |
| Comentarios (72 h) | 0 | ≥ 15 | ≥ 40 |
| Seguidores nuevos (7 d) | 0 | ≥ 10 | ≥ 40 |
| Vistas por espectador | 1.1 | ≥ 1.15 | ≥ 1.3 |
| Reacciones distintas a "Me gusta" | 0 % | ≥ 10 % | ≥ 25 % |
| Vistas a 7 días | 5,578 | ≥ 12,000 | ≥ 30,000 |

**(Opcional) Curva del mejor video:** si el usuario guarda en `Reportes de rendimiento/` la gráfica de retención del video de banco/fallecimiento, anota en `proyectos/calefon_gas_por_dentro/notas_curva.md` dónde cae y compara su gancho con el nuestro. No bloquea.

---

## 2. Qué cambia y qué NO cambia

| # | Variable | `olla_express` | `calefon_gas` (nuevo) | Hipótesis |
|---|---|---|---|---|
| V1 | **Gancho (0–10 s)** | Definición neutra | Gas invisible que puede matarte + pregunta + "Spoiler" + visual de peligro en el fotograma 0 | Menos abandono antes de 3 s y en el s 8 |
| V2 | **CTA principal** | ~50 % (≈ s 76) | **Beat 6 (≈ s 38–46)**, pregunta binaria + promesa abierta | Más comentarios y retención post-CTA |
| V3 | **Disparadores sociales** | Casi ninguno | Comentar (DENTRO/FUERA/NO SÉ), guardar (tarjetas de llama azul y de 3 señales), compartir (beat 19) | Más compartidas y guardados |
| V4 | **Caption + comentario fijado** | Genérico | Título fuerte + pregunta + 4 hashtags (sección 9) | Más comentarios al inicio |
| V5 | **Duración** | 152 s | 140–150 s | Algo más de retención % |
| V6 | **Gancho en 3 capas y apto sin sonido** (sección 5.0) | Caída en el s 8; 36 % se fue antes de 3 s | Impacto en el f0, pregunta en pantalla, cambio de plano cada 2–3 s, evento nuevo en el s 8 | Sube reproducciones de 3 s y retención en el s 8 |
| V7 | **Cierre en bucle + pedido de seguir** | 0 seguidores nuevos, 1.1 vistas por espectador | Último fotograma empalma con el primero; pedido de seguir en el beat 19 | Más repeticiones y seguidores |

**Constantes (no tocar):** motor `@libreria/papel2d`, 720×1280 a 30 fps, voz `narrador_principal` (Qwen3-TTS) con la misma sección `voz` de la olla, música `stupy_doo_audio_1_original` con los mismos parámetros de ducking/fades, estructura problema→solución con `pero`/`entonces`, 20 beats, cierre ritual.

---

## 3. Concepto, tema y rigor

- **ID / Carpeta:** `calefon_gas_por_dentro` · `proyectos/calefon_gas_por_dentro/`
- **Título de trabajo (y caption):** *«Tu calentador de gas puede producir un gas que no huele ni se ve… ¿por qué casi nunca te pasa?»*
- **Concepto visual rector:** *«Corte transversal 2D plano estilo Stupy Doo de un calentador de gas de paso: ingeniería pieza por pieza sobre lienzo azul-noche + tarjetas crema; la llama buena es azul, la mala amarilla/naranja, el monóxido es una nube gris-violeta de **contorno punteado y casi transparente** (para mostrar que es invisible), el agua es cian, lo seguro es verde y el peligro es rojo.»*
- **Qué equipo se modela:** calentador **de paso** (tubo con aletas sobre quemador). Muchos hogares de México tienen **boiler de depósito (tanque)**: las piezas que importan (llama, sensor de llama, ducto, sensor de salida de humos) son las mismas. Dilo en el comentario fijado y en `fuentes.md`.
- **Nombres regionales:** "calentador" como palabra principal en voz y rótulos; "calefón" (Ecuador, Argentina, Chile), "boiler" (México), "terma" (Perú) se mencionan **una vez** en el beat 2. Verifica los términos locales de "ducto", "sensor de tiro" y "técnico autorizado" antes de fijar rótulos.
- **Público (datos del panel):** México 46.9 %, Colombia 13.2 %, Perú 7.8 %, Argentina 3.9 %, Ecuador 3.8 %, Venezuela 3.7 %. Tuteo neutro, sin cifras de presión/consumo (varían por país). Si un beat afirma algo sobre "tu casa" que depende del país (normas de instalación), formúlalo como pregunta o con "muchas normas".
- **Rigor editorial (obligatorio):**
  - Crea `proyectos/calefon_gas_por_dentro/fuentes.md`: afirmación · fuente (norma/organismo de seguridad/universidad/manual técnico genérico, sin marcas) · fecha · estado (`verificado` / `pendiente`).
  - Si no puedes verificar, **redáctalo en términos cualitativos** y márcalo `pendiente`. **Cero cifras** en `guion.json` (ni ppm, ni metros, ni años, ni presiones).
  - Afirmaciones a verificar sí o sí: (a) el monóxido de carbono no tiene color ni olor; (b) se produce cuando la combustión es incompleta (poco aire); (c) el gas doméstico lleva odorante añadido y el monóxido no; (d) llama azul y firme = buena combustión; amarilla/naranja y hollín = combustión deficiente; (e) los calentadores necesitan salida de humos y entrada de aire; (f) existe un dispositivo de seguridad en la salida de humos que corta el gas si los humos no salen (nombre correcto: "sensor de tiro" / "interruptor de derrame"; confirma si es común en calentadores de paso); (g) sensor de llama (termopar o ionización): si no hay llama, cierra el gas; (h) la válvula de agua/membrana abre el gas solo cuando hay flujo; (i) sin agua el intercambiador se sobrecalienta; (j) prueba de fugas con agua jabonosa y no con fuego; (k) síntomas típicos de intoxicación por CO (dolor de cabeza, mareo, náuseas, somnolencia); (l) detectores de CO como complemento, no sustituto; (m) muchas normas desaconsejan o prohíben instalar calentadores sin cámara sellada dentro de baños (varía por país: indica cuáles revisaste).
  - **Cero marcas. Cero instrucciones de instalación, reparación o desactivación.** Los beats 10, 16, 17 y 18 remiten a un técnico autorizado; el beat 18 también indica pedir ayuda médica/de emergencia si alguien se siente mal o se desmaya.
  - **No dramatices con cifras de víctimas ni imágenes de personas heridas.** Tono serio, sin humor en los beats 4, 5, 8, 10, 11.
  - Aviso al cierre (texto pequeño o descripción): *"Contenido educativo. Revisa tu instalación de gas solo con un técnico autorizado."*

---

## 4. Guion propuesto (borrador; el motor decide el resultado final)

> **Borrador** para pasar la Compuerta 1. Ajusta palabras solo si el QA lo exige. **Recortar/añadir palabras re-sintetiza el TTS (caro)**: para corregir WPM mueve primero `velocidadVoz` (objetivo 1.1, rango en `limites_duros.json`). Objetivo: **460–490 palabras**, **140–150 s**, WPM 175–208, conectores literales `pero`/`entonces` ≥ 1.2 % de las palabras, cierre con "felicidades" o "ya puedes", 3.5–6.5 SFX por beat. El borrador ronda ~505 palabras: **recorta primero los beats 16, 9 y 17**.

| # | Titular (≤ 22 car.) | Texto del beat (oraciones completas) | Función |
|---:|---|---|---|
| 1 | EL GAS QUE NO HUELE | Tu calentador de gas puede producir un gas sin olor ni color que te mata mientras te bañas. ¿Por qué casi nunca pasa? Spoiler: una pieza diminuta. | **Gancho** (peligro + pregunta + spoiler) |
| 2 | TUBO SOBRE UNA LLAMA | Para entenderlo, construyamos un calentador, calefón o boiler, desde cero: un tubo de agua fría con aletas de metal, encima de un quemador de gas. | Construcción base + micropromesa |
| 3 | LAS ALETAS PASAN EL CALOR | Cuando prendes la llama, las aletas absorben el calor y se lo pasan al agua que corre por dentro. Por eso sale caliente en segundos. | Mecanismo / recompensa corta |
| 4 | HUMO INVISIBLE | Pero toda llama que quema gas fabrica humo. Y si le falta aire, quema mal y produce monóxido de carbono: invisible, sin olor y muy tóxico. | Problema 1 (**el miedo vuelve**) |
| 5 | EL GAS HUELE, ÉL NO | El gas de cocina huele feo a propósito, para que lo notes. El monóxido no huele nada. No avisa: solo da dolor de cabeza, mareo y sueño. | **Dato que sorprende** (busca "me asombra") |
| 6 | PAUSA RÁPIDA | Pausa rápida: ¿tu calentador está dentro o fuera del baño? Comenta dentro, fuera o no sé. Y en un minuto te explico por qué eso puede cambiarlo todo. | **CTA principal + bucle abierto** |
| 7 | DUCTO Y AIRE FRESCO | Entonces le pones un ducto que saca los humos al exterior, y una entrada de aire fresco para que la llama respire. | Solución 1 |
| 8 | DUCTO TAPADO | Pero si ese ducto se tapa con hollín o un nido, o está mal instalado, los humos regresan al cuarto y nadie lo nota. | Problema 2 |
| 9 | LA PIEZA DIMINUTA | Entonces pones un sensor diminuto en la salida de humos. Si detecta calor donde no debería, corta el gas antes de que el cuarto se llene. Esa es la pieza. | **Cumple la promesa del gancho (≈ s 56–63)** |
| 10 | NO ES UNA FALLA | Pero mucha gente lo desconecta porque el calentador se apaga solo. Eso no es una falla: es el sensor haciendo su trabajo. | Problema 3 (**pico de discusión/comentarios**) |
| 11 | ¿Y SI SE APAGA LA LLAMA? | Pero si el viento o una gota apagan la llama, el gas sigue saliendo, invisible, y se acumula en el baño. | Problema 4 |
| 12 | VARILLA EN LA LLAMA | Entonces metes una varilla dentro de la llama. Caliente, mantiene abierta la válvula del gas. Si la llama muere, se enfría y la válvula se cierra sola. | Solución 4 |
| 13 | FUEGO SIN AGUA | Pero si el gas se abre sin agua corriendo, el tubo se sobrecalienta y se daña en segundos. | Problema 5 |
| 14 | MEMBRANA DE AGUA | Entonces conectas el gas a una membrana de goma: solo se abre cuando el agua que corre la empuja. Sin agua, no hay fuego. | Solución 5 |
| 15 | LLAMA AZUL = BIEN | Y hay una prueba que puedes hacer hoy: la llama debe ser azul y firme. Si es amarilla o naranja, o hay manchas negras alrededor, quema mal. | **Disparador de guardado (tarjeta capturable)** |
| 16 | ¿DENTRO DEL BAÑO? | Si tu calentador está dentro de un baño cerrado, la llama compite contigo por el aire. Entonces conviene que un técnico revise dónde está, y tener un detector de monóxido. | **Cumple el bucle del beat 6** + solución 6 |
| 17 | FUGAS: SIN FUEGO | Y para sospechas de fuga, nunca uses fuego: las conexiones se revisan con agua jabonosa. Si salen burbujas, cierra la llave y llama a un técnico. | Utilidad (guardado) |
| 18 | 3 SEÑALES DE PELIGRO | Si al bañarte te da dolor de cabeza, mareo o sueño, sal al aire libre, ventila y llama a un técnico. Si alguien se desmaya, pide ayuda de emergencia. | **Tarjeta capturable (guardado)**; remite a profesional |
| 19 | MÁNDASELO A ALGUIEN | Mándale este video a quien se baña con calentador de gas y nunca ha revisado dónde está. Y sígueme: la próxima abrimos otro aparato de tu casa. | **Disparador de compartida + pedido de seguir** |
| 20 | CONSTRUISTE UN CALENTADOR | Ya sabes por qué calienta y por qué casi nunca te intoxica. Felicidades, construiste un calentador de gas. Ya puedes revisar el tuyo hoy. | Cierre ritual |

**Por qué este orden (cambios frente al guion de la ducha eléctrica):**
- El **dato sorprendente** (beat 5: el gas huele a propósito, el monóxido no) cae en el segundo ≈ 28–35, cuando la curva aún conserva ≈ 55–60 %, y justifica el CTA del beat 6.
- **La promesa del gancho se cumple en el beat 9** (≈ s 56–63), no al final. Después del CTA hay otro bucle abierto ("por qué eso puede cambiarlo todo") que se cierra en el beat 16.
- Alternancia **miedo → alivio**: 4/7, 8/9, 11/12, 13/14, 16.
- Beat 10 ("no es una falla") es una afirmación que invita a opinar y a compartir; es la mejor oportunidad de comentarios espontáneos.
- Los disparadores sociales están repartidos (6, 15/18, 19) y no concentrados al final.

### 4.1 Gancho: criterios de elección y alternativas

El motor tiene `formula_estructura_gancho` y `duracion_gancho` en el QA. **Antes de fijar el gancho** puntúa cada candidato de 0–2 en cada criterio y elige el de mayor suma (empate → el más corto):

| Criterio | A (principal) | B | C |
|---|:-:|:-:|:-:|
| Riesgo personal inmediato ("tú", "mientras te bañas") | | | |
| Brecha de curiosidad (pregunta o "Spoiler") | | | |
| Dato concreto que sorprende | | | |
| Imagen potente en el fotograma 0 | | | |
| Se entiende sin sonido (titular + subtítulos) | | | |
| ≤ 24 palabras (≈ 7–8 s) | | | |
| Cumple `formula_estructura_gancho` y `duracion_gancho` del QA | | | |
| Afirmación verificable (sin exagerar) | | | |

- **A (principal, ya en la tabla):** *"Tu calentador de gas puede producir un gas sin olor ni color que te mata mientras te bañas. ¿Por qué casi nunca pasa? Spoiler: una pieza diminuta."*
- **B (dato que sorprende):** *"El gas de tu cocina huele feo a propósito, pero el que más peligro tiene en tu baño no huele a nada. ¿Cómo sabrías que está ahí?"* (si gana B, el beat 5 debe reformularse para no repetir el dato; baja el beat 5 a una consecuencia concreta: "dolor de cabeza, mareo y sueño").
- **C (personal):** *"Si tu calentador está dentro del baño, ¿sabes qué respiras mientras te bañas? Spoiler: todo depende de una pieza diminuta."* (más ambigua: usar solo si A y B no pasan el QA).
- Si el QA rechaza la sintaxis, **conserva la idea** (peligro invisible + pregunta + spoiler) y ajusta solo la forma. Si cambia el gancho, comprueba que el beat 9 siga cumpliendo la promesa.
- Si el espectador llega al s 8 y el beat 1 dura cerca de eso, el **beat 2 debe arrancar con un evento visual nuevo** (sección 5.0).

### 4.2 Compuerta 1 — configuración de `guion.json`
- Copia `voz` y `musica` de `proyectos/olla_express_por_dentro/guion.json` tal cual (voz `narrador_principal`, `velocidadVoz: 1.1`, pista `stupy_doo_audio_1_original`, `volumenDb: -10`, ducking `threshold 0.04 / ratio 3.8 / attack 15 / release 220`, fades `0.25 / 0.45`). Verifica que sigan dentro de `limites_duros.json`.
- `pausaPreSeg: 0.08`, `pausaPostSeg: 0.34` por beat. **No** pongas `duracionMinSeg`.
- `sfx` por beat: sección 7.2; usa `enSeg` aproximado y, tras `anclas:palabras`, ajusta a la palabra exacta y re-corre `npm run audio` (la caché TTS se reutiliza).

```powershell
npm run pre:vuelo -- --proyecto=calefon_gas_por_dentro
npm run audio -- --proyecto=calefon_gas_por_dentro
npm run anclas:palabras -- --proyecto=calefon_gas_por_dentro
node scripts/auditoria_qa.mjs --proyecto=calefon_gas_por_dentro --solo-guion-audio
```
**Compuerta 1 verde = `salida/calefon_gas_por_dentro/qa_guion_audio.json` → `resumen.estado_general === "aprobado"`.** Si `npm run audio` falla, lee el error y `.agentmesh/runs/*.json`; **un solo reintento**.

---

## 5. Compuerta 2 — Dirección visual (calidad gráfica)

### 5.0 Contrato del gancho (0–10 s)
La olla perdió el 36 % antes de 3 s y el pico de abandono fue en el s 8.
1. **Apto sin sonido:** titular legible en el f0 y subtítulos karaoke activos desde la primera palabra.
2. **0–1 s (impacto):** persona bajo la regadera; detrás de la pared, la llama azul del calentador; una **nube gris-violeta de contorno punteado** (el gas invisible) que se acerca a la persona. Sin negro, sin fundido lento, sin logo. Primer SFX a 0.04 s.
3. **1–3 s (pregunta):** titular "EL GAS QUE NO HUELE" asentado en ≤ 0.35 s; la nube avanza hacia la persona.
4. **3–8 s (escalada):** cambio de plano o evento visual cada 2–3 s (zoom a la llama, la nube cruza la pared, el titular pasa a "¿POR QUÉ CASI NUNCA PASA?" con un golpe). El beat 1 no puede quedarse quieto.
5. **Segundo 8:** evento visual nuevo (el beat 2 arranca con la llama **encendiéndose** y el tubo "dibujándose" encima; no un diagrama estático).
6. **Prueba temprana:** produce primero los beats 1–2; extrae con visión fotogramas a 0, 1, 2, 3, 5, 8 y 10 s (`ffmpeg -ss <t> -i <mp4> -frames:v 1`) y confirma que cada uno aporta algo nuevo. Meta: 3 s ≥ 75 % y retención en s 8 ≥ 78 %.

### 5.1 Reglas de oro
- Motor `@libreria/papel2d/index.js`. Paso 2.0: `npm run esqueleto:beat -- --proyecto=calefon_gas_por_dentro --modo=papel2d --todos`.
- **Copia, no reescribas:** `utileria/camaraContinua.js` y la estructura de `proyecto.js` salen de la olla. Solo se crea desde cero `utileria/calentadorGas.js` (props SVG articulados).
- 720×1280. Zonas seguras (`limites_duros.json`): titular `y 64–236`, bomba `y 240–340`, héroe `x 36–674, y 340–856`, subtítulos `y 872–960`, prohibido `y > 980` o `x > 674`. Testigo de progreso en `(618, 276)`.
- **4 capas activas por beat** (`fondo`, `medio`, `heroe`, `frente`), 3 fases (A entrada, B golpe en `tBomba` + `crearFXPantalla`, C vida continua hasta `duracion`). Determinismo puro (`hash01`, `tramo`, `ease`); prohibido `Math.random`, `Date.now`, `performance.now`, `requestAnimationFrame`, CSS `transition`.
- **Beat 1 con `entra: null`** y héroe + titular al 100 % en el f0 (es la portada).
- Texto en props ≥ 20–24 px; titulares y cifras ≥ 44 px; cero emojis Unicode (iconos SVG); cero marcas.
- Anti-monotonía: ningún helper `crear*` (salvo `crearParticulas`/`crearAnillo`) en más de 9 beats; `crearFXPantalla` en ≥ 25 % de los beats; transición `X5` prohibida; rota `X1–X4, X6` y cámaras `K1–K9` sin repetir dos seguidas. Evita `fxImpacto` si `tBomba > 0.85 * duracion`. `closeup` cerca de `[360, 595]` con `zoom ≤ 1.12`.

### 5.2 Paleta
| Uso | Color |
|---|---|
| Lienzo | azul-noche `#0F1B2D` |
| Tarjetas | crema `#F4EBD9` |
| Llama buena | azul `#3AA0FF` (núcleo `#BFE3FF`) |
| Llama mala / calor | naranja `#FF8A1F` y amarillo `#FFC93C` |
| Monóxido | gris-violeta `#9B8FB5` al 35 % de opacidad, **contorno punteado** |
| Agua | cian `#3FC1E0` |
| Seguro / sensor | verde `#2FBF71` |
| Peligro | rojo `#E63946` (solo para peligro) |

### 5.3 Plano visual por beat

Props base de `utileria/calentadorGas.js` (SVG articulado con ids): corte del calentador (serpentín con aletas, quemador, cámara de combustión, campana y ducto), llama con dos estados (azul/amarilla), nube de monóxido punteada, persona bajo la regadera, sensor en la salida de humos, varilla del sensor de llama, válvula de gas con imán, membrana de agua, tablero de tarjeta "señales", detector de monóxido genérico, llave de gas, burbujas de jabón.

| # | Héroe | Movimiento / golpe en `tBomba` | Notas de calidad |
|---:|---|---|---|
| 1 | Persona bajo la regadera, pared con llama azul detrás, nube punteada acercándose; titular en el f0 | La nube cruza la pared; golpe del titular | Máximo contraste; legible en 1 s; sin entrada negra |
| 2 | Corte del calentador: tubo con aletas se "dibuja" sobre el quemador; llama se enciende | Encendido con destello azul | **Evento visual nuevo en el s 8**; mencionar calefón/boiler en rótulo pequeño |
| 3 | Zoom: calor (ondas naranjas) de la llama a las aletas y al agua; termómetro sube | Agua cambia de azul a cian tibio | Vida continua (burbujas, ondas) |
| 4 | Llama consumiendo aire (flechas de aire); humo gris; nube punteada nace de la llama | Nube punteada aparece en `tBomba` | La nube debe verse, a propósito, casi invisible: contorno + etiqueta "CO" ≥ 44 px |
| 5 | Dos frascos de olor: el gas con "nube verde de olor" y el monóxido vacío con signo de interrogación | Nariz de silueta huele uno y nada en el otro | Cero humor; contraste claro entre ambos |
| 6 | Panel azul `#1877F2` de red social, pregunta "¿TU CALENTADOR ESTÁ DENTRO O FUERA DEL BAÑO?", 3 botones **DENTRO / FUERA / NO SÉ** | Botones se iluminan al decir su palabra | Íconos arriba, texto abajo, cero solapes; 18–20 corazones SVG |
| 7 | Ducto que sale por la pared hacia el exterior y rejilla de aire fresco que entra | Flechas de humo salen, flechas de aire entran | Dos flujos con colores distintos |
| 8 | Ducto taponado (hollín, nido); humos regresan por la campana hacia el cuarto | Humos cambian de sentido en `tBomba` | Sin dramatizar con personas |
| 9 | Sensor diminuto en la salida de humos con halo verde; sube temperatura → válvula de gas se cierra | Sensor se pone naranja y corta la llama | **Momento "aja"** del video; titular "LA PIEZA DIMINUTA" |
| 10 | Mano desconecta el sensor (cable gris); cartel "SE APAGA SOLO"; luego cartel "ESO ES EL SENSOR" | Cable se suelta, parpadeo rojo | Mano SVG genérica; no mostrar cómo se desconecta |
| 11 | Llama que se apaga por una gota/viento; gas (flechas) sigue saliendo y llena el baño | Llama se apaga en `tBomba` | Gas representado con puntos amarillos suaves |
| 12 | Varilla dentro de la llama con brillo; válvula con imán abierta; al apagarse la llama la varilla se enfría y la válvula cierra | Válvula cierra con "thunk" | Dos estados claros (caliente/frío) |
| 13 | Tubo sin agua con llama grande, color pasa a rojo y se deforma | Tubo se agrieta | Sin gore; solo metal |
| 14 | Membrana de goma que se curva al empujar el agua y abre la válvula del gas | Con agua: abre; sin agua: cierra | Mismo plano dividido que 13 para contraste |
| 15 | Tarjeta crema "LLAMA AZUL = BIEN / AMARILLA = MAL" con dos llamas lado a lado y manchas negras | Íconos aparecen al decirse | **Tarjeta para captura de pantalla**; texto ≥ 44 px |
| 16 | Baño cerrado en corte: calentador dentro, llama pequeña "jadeando", flechas de aire escasas; luego silueta de técnico y detector de monóxido en la pared | Detector parpadea verde | Cumple el bucle del beat 6; detector genérico sin marca |
| 17 | Conexión de gas con espuma de jabón; burbujas que crecen; llave que se cierra; fósforo tachado en rojo | Burbujas aparecen en `tBomba` | Fósforo solo tachado, nunca encendido |
| 18 | Tarjeta crema **"3 SEÑALES"**: dolor de cabeza, mareo, sueño; abajo: salir al aire libre, ventilar, llamar | Cada ícono aparece al decirse | Pensada para guardar; texto ≥ 44 px |
| 19 | Silueta enviando el video a otra persona (mensaje que vuela); botón "SEGUIR" estilizado sin logos | Mensaje vuela; botón pulsa | Mismo panel azul del beat 6 |
| 20 | Baño completo con los escudos verdes encendidos (ducto, sensor, varilla, membrana); **el último fotograma reencuadra la toma del f0 (persona bajo la regadera, ya segura) para que empalme al repetirse** | Pop final + cierre feliz | Imagen cálida con aviso educativo pequeño |

### 5.4 Revisión visual con visión — obligatoria por tanda

Tandas (confirma con `node scripts/estado_plan.mjs --proyecto=calefon_gas_por_dentro`): `1-5`, `6-10`, `11-15`, `16-20`.

```powershell
npm run pre:vuelo -- --proyecto=calefon_gas_por_dentro
npm run ver:beats -- --proyecto=calefon_gas_por_dentro --beats=1..5
```
Abre `salida/calefon_gas_por_dentro/ver_beats.png` **con visión** y verifica, beat por beat:
1. Héroe completo y visible desde `t = 0`.
2. Texto en SVG ≥ 20–24 px sin cortarse; titulares y cifras ≥ 44 px.
3. Héroe en `y 340–856`, sin pisar bomba, testigo `(618, 276)` ni subtítulos.
4. Los 5 fotogramas (8, 25, 50, 75, 92 %) muestran cambios reales y vida en fase C (`maxBeatsCongeladosTanda = 0`).
5. Contraste suficiente; **el monóxido se ve como nube punteada visible a propósito pero translúcida**; rojo solo para peligro; llama azul vs amarilla distinguibles también en tonos de gris.
6. Frame 92 % no lavado por flash.
7. Ningún beat se parece demasiado a otro de la tanda (sobre todo 8/11 y 13/14).
8. La física se ve correcta según `fuentes.md`.
9. Sin solapes con los subtítulos karaoke, sin emojis, sin marcas, sin personas heridas.

Tras aprobar: `node scripts/estado_plan.mjs --proyecto=calefon_gas_por_dentro --visto=1-5` (y análogos).

**Disciplina de agente:** una corrida ≤ ~150,000 tokens y ≤ 8 min; una tanda = una corrida; usa `npm run contexto -- calefon_gas_por_dentro beat_NN`; snapshot antes de cambios grandes (`node scripts/snapshots.mjs crear --proyecto=calefon_gas_por_dentro --etiqueta=<motivo>`); **tras cada job corre SIEMPRE `ver:beats`**; nunca edites archivos con `Get-Content | Set-Content` (rompe UTF-8).

---

## 6. Beat CTA (6) y tarjetas de conversión

- **Beat 6 (≈ s 38–46):** panel `#1877F2`, "PAUSA RÁPIDA", pregunta "¿TU CALENTADOR ESTÁ DENTRO O FUERA DEL BAÑO?", botones `DENTRO`, `FUERA`, `NO SÉ`, 18–20 corazones SVG, línea pequeña "Respóndeme en comentarios". Comprueba que ningún QA exija el CTA en el centro exacto (`Select-String -Path scripts\*.mjs -Pattern "cta" -SimpleMatch`); si lo exige, añade una mención breve (≤ 1 frase, sin panel) en el beat central, **sin mover el CTA principal**.
- **Beats 15 y 18 (guardado):** tarjetas crema para captura de pantalla (fondo liso, nada encima del texto).
- **Beat 19 (compartida + seguir):** mensaje personal ("a quien se baña con calentador de gas y nunca ha revisado dónde está"); mismo panel azul.

---

## 7. Audio — calidad de estudio

### 7.1 Parámetros
- Voz y velocidad como en la olla (`velocidadVoz: 1.1`, rango 0.98–1.12). `sintetizarPorFrase` activo (pausa `0.18 s`).
- Música `stupy_doo_audio_1_original`, `volumenDb: -10` (rango `-18..-6`), ducking y fades de la olla. **No generes música con scripts.**
- **Objetivos medibles:** **−14 LUFS** (admitido −16.5 a −12.5), true peak ≤ −1.0 dBFS (`mezcla:pro` apunta a ≤ −1.5), relación voz/música ≥ 6 dB, solapamiento de subtítulos ≤ 0.015 s, caja de subtítulos 620 px, separación mínima 18 px.
- **Tono sonoro del tema:** serio. En los beats 4, 5, 8, 10 y 11 baja la densidad de SFX brillantes (`confeti_pop`, `pop`) y deja respirar el latido y el silencio parcial.

### 7.2 Diseño de SFX
- **Reglas:** 3.5–6.5 SFX por beat; **un SFX temático distinto en el golpe principal de cada beat**; curva crescendo (0–20 % menos denso; 60–90 % ≥ 1.2× la densidad inicial; 90–100 % ≤ 85 % del clímax); **ningún SFX de cámara/transición en más de 4 beats**; alterna `whoosh_corto`, `whoosh_entrada`, `barrido_papel`; panea ±0.25; usa `tonoSt` ±1–2 para variar repeticiones; cada golpe visual cae en `[−0.10 s, +0.03 s]` de su SFX.
- **Catálogo existente** (`libreria/audio/sfx/`): `pop_titulo`, `aire_ventilacion`, `burbujas_gas`, `vapor_silbido`, `agua_chorro`, `alerta_ping`, `apriete_tuerca`, `clank_metal`, `click_ui`, `glitch_error`, `impacto_suave`, `latido_grave`, `bomba_riser_hit`, `sello_goma`, `succion_vacio`, `tictac_reloj`, `puerta_metal_abrir`, `confeti_pop`, `cierre_feliz`, `whoosh_corto`, `whoosh_entrada`, `barrido_papel`, `llave_abrir`. Reutilizables de la olla (copiar a `proyectos/calefon_gas_por_dentro/audio/sfx/`): `flama_encendido`, `hervor_olla`, `valvula_chiflando_ritmo` (solo si encaja), `fuga_empaque_reseco` (silbido de fuga).
- **SFX nuevos del proyecto:** `chispa_encendido` (clics + "whump" suave), `llama_quemador_azul` (rugido suave y estable), `humo_regresa` (aire grave que retrocede), `siseo_gas` (siseo delgado), `varilla_calentando_clic`, `valvula_gas_cierra` (thunk seco), `membrana_agua_click` (goma + clic), `sensor_corta_gas` (clic + caída del rugido), `beep_detector_co` (patrón de pitidos genérico, no imite una marca), `burbujas_jabon`, `tubo_se_agrieta` (metal tensándose), `escudo_encendido` (4 notas ascendentes suaves).
  - **Cómo crearlos:** busca cómo se generaron los de la olla (`Select-String -Path scripts\*.mjs,scripts\*.py -Pattern "frijoles_caen|valvula_chiflando_ritmo"`) y reutiliza el método; si no hay generador, sintetiza con `ffmpeg` (`aevalsrc`, `anoisesrc`, `lowpass/highpass/afade/aecho`) o `npm run sfx:base`. Iguala sample rate y canales a los SFX existentes (`ffprobe`), ataque ≤ 5 ms en golpes, cola < 400 ms salvo bucles, sin recortes ni DC offset, pico −3 dBFS antes de mezclar.
- **Mapa sugerido de golpes (ajusta tras `anclas:palabras`):**

| # | Golpe principal (`tBomba`) | Apoyos |
|---:|---|---|
| 1 | `pop_titulo` + `humo_regresa` (suave) | `llama_quemador_azul` bajo, `latido_grave` |
| 2 | `chispa_encendido` | `whoosh_entrada`, `llama_quemador_azul` |
| 3 | `llama_quemador_azul` (sube) | `burbujas_gas`, `agua_chorro` |
| 4 | `humo_regresa` | `latido_grave`, `alerta_ping` |
| 5 | `siseo_gas` → silencio de 0.3 s | `latido_grave` |
| 6 | `click_ui` ×3 (DENTRO/FUERA/NO SÉ) + `confeti_pop` | `pop_titulo` |
| 7 | `aire_ventilacion` | `whoosh_corto`, `clank_metal` |
| 8 | `humo_regresa` + `apriete_tuerca` (taponado) | `latido_grave` |
| 9 | `sensor_corta_gas` | `valvula_gas_cierra`, `alerta_ping` |
| 10 | `glitch_error` | `clank_metal` |
| 11 | `siseo_gas` + `vapor_silbido` (llama se apaga) | `latido_grave` |
| 12 | `varilla_calentando_clic` → `valvula_gas_cierra` | `impacto_suave` |
| 13 | `tubo_se_agrieta` | `alerta_ping` |
| 14 | `membrana_agua_click` | `agua_chorro`, `succion_vacio` |
| 15 | `escudo_encendido` (primera nota) + `click_ui` | `pop_titulo` |
| 16 | `beep_detector_co` (1 patrón) | `aire_ventilacion` suave |
| 17 | `burbujas_jabon` | `llave_abrir`, `alerta_ping` |
| 18 | `alerta_ping` ×3 (una por señal) | `pop_titulo` |
| 19 | `whoosh_corto` + `click_ui` (mensaje enviado) | `confeti_pop` |
| 20 | `cierre_feliz` + `escudo_encendido` completo | `vapor_silbido` suave |

### 7.3 Verificación (el LLM no "oye": mide y mira)
```powershell
npm run mezcla:pro -- --proyecto=calefon_gas_por_dentro --publicar
npm run auditar:audio -- --proyecto=calefon_gas_por_dentro
ffmpeg -hide_banner -i salida\calefon_gas_por_dentro\mezcla_pro.wav -af ebur128=peak=true -f null NUL
ffmpeg -hide_banner -i salida\calefon_gas_por_dentro\mezcla_pro.wav -af silencedetect=noise=-45dB:d=0.6 -f null NUL
ffmpeg -y -i salida\calefon_gas_por_dentro\mezcla_pro.wav -lavfi showspectrumpic=s=1800x700:legend=1 salida\calefon_gas_por_dentro\espectro.png
ffmpeg -y -i salida\calefon_gas_por_dentro\mezcla_pro.wav -lavfi showwavespic=s=1800x300:split_channels=1 salida\calefon_gas_por_dentro\onda.png
```
Abre `espectro.png` y `onda.png` **con visión** y comprueba: (1) sin recortes y LUFS integrado entre −16.5 y −12.5 (objetivo −14), true peak ≤ −1.0; (2) sin huecos muertos ≥ 0.6 s salvo el silencio intencional de ≤ 0.3–0.6 s del beat 5; (3) voz protegida (banda ≈ 300 Hz–3.4 kHz continua; SFX agudos largos como `siseo_gas` no la tapan; graves sin saturar bajo ≈ 120 Hz); (4) sin clicks en uniones de frases (líneas verticales finas aisladas); (5) ducking sin "bombeo"; (6) SFX paneados repartidos en ambos lados.

**Escucha humana final (la hace el usuario):** reproducir completo `mezcla_pro.wav` y el MP4 comprobando (1) dicción y pronunciación de "monóxido de carbono", "calefón", "ducto"; (2) que ningún SFX tape consonantes; (3) que el silencio del beat 5 se sienta intencional; (4) que la música no cansa; (5) que el CTA del beat 6 suene como pausa natural; (6) que el cierre suene cálido. Si algo falla: anota beat y segundo, corrige `guion.json` (SFX/pan/tono) y re-corre `npm run audio` (usa caché).

---

## 8. Cierre técnico y render

```powershell
npm run pre:vuelo -- --proyecto=calefon_gas_por_dentro
npm run qa -- --proyecto=calefon_gas_por_dentro
npm run auditar:audio -- --proyecto=calefon_gas_por_dentro
npm run mezcla:pro -- --proyecto=calefon_gas_por_dentro --publicar
npm run render:rapido -- --proyecto=calefon_gas_por_dentro
npm run tokens:runs
npm run aprendizajes
```
**Revisión del MP4 (con visión):**
```powershell
ffprobe -v error -show_entries stream=width,height,r_frame_rate,duration -of default=nw=1 salida\calefon_gas_por_dentro\calefon_gas_por_dentro.mp4
ffmpeg -y -i salida\calefon_gas_por_dentro\calefon_gas_por_dentro.mp4 -vf "fps=1/7,scale=240:-1,tile=5x4" -frames:v 1 salida\calefon_gas_por_dentro\hoja_contacto.png
ffmpeg -y -ss 0 -i salida\calefon_gas_por_dentro\calefon_gas_por_dentro.mp4 -frames:v 1 salida\calefon_gas_por_dentro\portada_f0.png
```
Comprobar con visión: 720×1280 a 30 fps y duración 136–177 s (meta 140–150 s); `portada_f0.png` con titular + héroe legibles (es la miniatura); hoja de contacto sin beats repetidos ni cortes negros; un cruce de transición; beat 6 y beat 18 sin solapes; **el último fotograma coincide con el primero**.
Al confirmar: `node scripts/estado_plan.mjs --proyecto=calefon_gas_por_dentro --visto=mp4`.

**Criterio de "hecho"** (`npm run hecho -- --proyecto=calefon_gas_por_dentro`): Compuerta 1 verde, 4 tandas con `--visto`, QA y `auditar:audio` en verde, MP4 generado y revisado, `fuentes.md` sin filas `pendiente` en afirmaciones de seguridad, tokens importados y `APRENDIZAJES.md` regenerado.

---

## 9. Publicación

- **Caption:** *"Tu calentador de gas (calefón o boiler) puede producir un gas que no huele ni se ve… ¿por qué casi nunca te pasa? 😳 Hay una pieza diminuta que casi nadie conoce. Dime en comentarios: ¿tu calentador está dentro o fuera del baño? DENTRO, FUERA o NO SÉ 👇 #calentador #boiler #monoxido #seguridad"* (4 hashtags; emojis solo en el texto de la publicación).
- **Comentario fijado (a los pocos minutos):** *"Responde con 1, 2 o 3: 1) Mi calentador está afuera · 2) Está dentro del baño · 3) No sé. Si respondiste 2 o 3, pide a un técnico autorizado que revise ventilación y ducto, y considera un detector de monóxido. Si tu calentador es de tanque (no de paso), las piezas importantes son las mismas: llama, sensor y ducto."*
- Responder cada comentario de las primeras 2 horas. **No** dar instrucciones de reparación en los comentarios; remitir a un técnico autorizado.
- Miniatura/portada: `portada_f0.png` (fotograma 0 del beat 1).
- **No** publicar el mismo video dos veces con captions distintos. Si a las 24 h la retención de los primeros segundos es mala, no re-editar: aplicar el gancho B o C (4.1) en el siguiente proyecto.
- Hora de publicación: libre; anótala.

---

## 10. Medición y aprendizaje

Crea `proyectos/calefon_gas_por_dentro/metricas_post.md` y registra a **1 h, 6 h, 24 h, 72 h y 7 d**: impresiones, vistas, segundos promedio, retención, reacciones por tipo, comentarios, compartidas, guardados, reproducciones de 3 s, retención en el s 8 (curva), vistas por espectador, seguidores nuevos y % de no seguidores, y la procedencia por país. A los 7 días guarda en `Reportes de rendimiento/` capturas del panel iguales a las de la olla (visualizaciones en el tiempo, retención, interacción, audiencia) y compáralas. Corre `npm run aprendizajes` cuando haya un reporte nuevo. No uses la columna "Distribución" del CSV hasta entender qué mide.

**Reglas de decisión al día 7:**
| Resultado | Conclusión | Siguiente paso |
|---|---|---|
| Retención ≥ 28 %, compartidas ≥ 0.25 % y comentarios ≥ 15 | V1–V3 funcionan | Repetir el molde con otro aparato del hogar |
| Retención ≥ 28 % pero pocas compartidas/comentarios | Falla la conversión social | Pregunta más polémica en el CTA (usar el beat 10) y petición de compartir más concreta |
| 3 s < 75 % o retención en s 8 < 78 % | El gancho sigue fallando | Probar gancho B o C |
| Retención < 28 % con gancho bueno | Duración o ritmo del cuerpo | Probar 120–135 s (cambiar `limites_duros.json` conscientemente) |
| Todo bajo | Tema sin identificación | Probar un tema de pérdida personal directa (dinero/familia) con el mismo molde |
| Va bien en México y mal en otros países (o al revés) | El tema depende de la región | Alternar con el proyecto `ducha_electrica_por_dentro` según el país dominante |

---

## 11. Orden de ejecución

1. Leer `AGENTS.md`, `APRENDIZAJES.md`, `reglas/API_LIBRERIA.md`, `reglas/ESTUDIO_PAPEL2D.md` y los 3 archivos de referencia de la olla.
2. Crear `fuentes.md` y verificar las afirmaciones (a)–(m) de la sección 3.
3. Puntuar los ganchos A/B/C (4.1) y fijar el gancho.
4. Crear `proyecto.json` (id, título, 720×1280, 30 fps, 20 beats `beats/beat_NN.js`) y `guion.json` (sección 4).
5. **Compuerta 1** completa → verde.
6. Crear los SFX nuevos (7.2) y ajustar `enSeg` con `anclas`.
7. `esqueleto:beat --todos`, copiar `camaraContinua.js` de la olla, crear `utileria/calentadorGas.js`.
8. **Producir primero beats 1–2 y hacer la prueba temprana del gancho (5.0, punto 6).**
9. Tandas 1-5, 6-10, 11-15, 16-20: construir → `ver:beats` → revisar PNG con visión → `--visto`.
10. QA completo + audio (7.3) + `mezcla:pro` + render + revisión del MP4 (sección 8).
11. Entregar: ruta del MP4, `portada_f0.png`, caption, comentario fijado y lista de escucha humana.
12. Tras publicar: medir (sección 10).

**Reglas que cuestan caro si se ignoran** (`APRENDIZAJES.md`): `pre:vuelo` antes de invocar agentes; un solo reintento tras fallo; sin `duracionMinSeg`; `velocidadVoz` en rango y sin doble `atempo`; `sfx_por_beat` entre 3.5 y 6.5; `conectores_giro` solo cuenta `pero`/`entonces` literales; cierre ritual con "felicidades" o "ya puedes"; no leer `anclasPalabras.js` completo; todo código, rutas y comentarios **en español**.
