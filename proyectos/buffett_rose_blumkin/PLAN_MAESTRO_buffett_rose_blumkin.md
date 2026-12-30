<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 10/12/2026, 07:09:16)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=buffett_rose_blumkin` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=19-23`, `--visto=mp4`.

**Progreso:** **5/9 pasos listos** · **Gasto:** sin medición aún (`npm run tokens:runs` al cerrar cada fase)

### ▶ SIGUIENTE PASO: `C2.2` — Tanda visual beats 7..12 + visión
```bash
npm run ver:beats -- --proyecto=buffett_rose_blumkin --beats=7..12 && node scripts/estado_plan.mjs --proyecto=buffett_rose_blumkin --visto=7-12
```

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 23 beats · música: stupy_doo_audio_1_original |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 7/7 · Stupy Doo 36/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:OK · proyecto.js:OK · utilería:10 · beats:23/23 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash 5de2911a0582) |
| [ ] | C2.2 | Tanda visual beats 7..12 + visión | beats listos · falta revisar ver_beats.png con visión |
| [ ] | C2.3 | Tanda visual beats 13..18 + visión | beats listos · falta revisar ver_beats.png con visión |
| [ ] | C2.4 | Tanda visual beats 19..23 + visión | beats listos · falta revisar ver_beats.png con visión |
| [ ] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:no · mezcla_pro:no · mp4:no |
<!-- AUTO:ESTADO_PLAN:FIN -->

# PLAN MAESTRO v5 — `buffett_rose_blumkin` · «La abuela que le abrió una tienda rival a Buffett»

> **Para el agente IA ejecutor en VIDEOCODE.** Proyecto **nuevo e independiente**. Ubicación: `C:\Users\Jean\Desktop\VIDEOCODE\proyectos\buffett_rose_blumkin\PLAN_MAESTRO_buffett_rose_blumkin.md` (nombre exigido por `scripts/estado_plan.mjs`: solo acepta `PLAN_MAESTRO_<id>.md`, `PLAN_MAESTRO_VIRAL.md` o `PLAN_MAESTRO_LLM.md`).
> **Este plan no hereda nada de ningún otro video del repo:** ni su estructura, ni su paleta, ni su utilería, ni su fórmula de "lista de lecciones". No leas, copies ni reutilices otros proyectos salvo para consultar la *forma* de los archivos (`proyecto.json`, `guion.json`).
> Antes de tocar código lee `APRENDIZAJES.md`, `mapa/INDICE.md`, `reglas/limites_duros.json` (fuente única de límites; si este plan y el JSON chocan, **gana el JSON**), **`proyectos/buffett_rose_blumkin/ESTILO_CARTOON_3D_2D.md`**, `reglas/ESTUDIO_3D.md` y `reglas/API_LIBRERIA.md`. Flujo de **2 compuertas**: guion + audio aprobados antes de animar un solo beat.
>
> **Reglas fijas del autor:** el **guion es el corazón**; voz = `narrador_principal` **sin crear variantes**; música = pista que ya existe en `libreria/audio/musica/` (no generar música); todo código, rutas, variables y comentarios en español; sin series; **animación 100 % original, sin fotos reales ni logotipos**; todo dato `[V]` se valida o se suaviza antes de cerrar `guion.json`.
>
> **Qué cambia respecto a la v1 (decisión del autor):** el video ya **no es una "biografía con lecciones" en papel 2D**. Pasa a ser un **corto de historia con paradoja** en el estilo **«personajes 2D en un mundo 3D pintado»** (la skill `cartoon-3d-short` ya instalada en `herramientas_externas/claude-animated-shorts/`), usando el puente híbrido de VIDEOCODE (`@libreria/puente_cartoon_3d_2d.js`, `@libreria/estudio3d/*`). Se busca **más calidad de producción y más retención**, no repetir la fórmula de siempre.

> **Qué cambia en la v3 (pedido del autor tras revisión):** el guion (§5, 23 beats) y el look (§6) **no cambian**. Cambia solo la **ejecución**: la Compuerta 2 deja de construir el proyecto en tandas dentro de una sesión y pasa a **ejecución automática por tarea verificada** (§8): cada beat es una tarea independiente con ficha propia, ejecutable en una sesión distinta, que solo se marca hecha cuando la cadena automática de verificación pasa con códigos de salida 0 y queda registrada (`estado_plan --visto=N-N`). Se añade §6.7 con las reglas de **plano secuencia y permanencia de objetos** de `reglas/ESTILO.md:133,145,147` y el gestor `@libreria/estadoEscena.js` (`reglas/API_LIBRERIA.md:41-44`), para que los beats separados sigan viéndose como un solo mundo continuo.

> **Qué cambia en la v4 (calificación del plan con los 14 reels reales + segundas opiniones OpenCode):** se aplican solo los **P0 verificados contra el repo** — (1) §8 usa el contrato real de `estado_plan.mjs`: “hecho” por beat en la ficha y cierre por tandas `--visto=1-6|7-12|13-18|19-23`; (2) el gancho se parte entre los beats 1–2 para que el primer enunciado no llegue a 5,2 s (total 450 palabras); (3) §10 se recalibra con la mediana real (3.046 vis, retención 17,4 %) y ventana fija de 7 días; (4) constructor por defecto `nemotron-3.5-super-vl-free` y techo de coste del proyecto medido en el piloto. Los P1 (FX de pantalla ≥25 %, escenario “oficina”, cámara final persistida, curva SFX, frases >17 palabras) quedan **pendientes a propósito** y se listan en §12.

> **Qué cambia en la v5 (decisión del autor):** se **cancela definitivamente la rama Three.js**. Los `beats/*.js` y `proyecto.js` de VIDEOCODE quedan solo como archivo muerto: **no** volver a ejecutar `ver:beats` ni los pasos C2.x de `estado_plan` sobre ellos. El stack oficial pasa a ser **HyperFrames + SVG + GSAP** en `proyectos/buffett_rose_blumkin/hyperframes/` (piloto de beats 01+12 ya construido y verificado con `check` + snapshots), reutilizando tal cual el guion (§5), el audio y las anclas de Whisper aprobados en la Compuerta 1. El flujo de ejecución (§8) y las reglas visuales (§6.8) quedan reescritos a ese stack; las referencias a Three.js/ver:beats anteriores se conservan solo en las notas históricas de §12.

> **Qué cambia en la v6 (pedido del autor):** (1) **aprobación manual beat a beat:** ningún beat nuevo empieza hasta que el autor apruebe por escrito el anterior; la cadena de verificación (`check` + snapshots) ya no marca `hecho`, solo `en_revision` (§8: *Regla de aprobación*, *Prompt de arranque* y *Tablero por beat*); (2) **mapa de retención** (§5.5): un pulso nuevo cada ≤ 8 s, con segundo pulso visual a mitad de los beats largos; (3) el guion grabado, el audio y la Compuerta 1 **no se tocan**; hay un único cambio de guion **propuesto y no aplicado** (R1, §5.5) que necesita decisión del autor.

---

## 1. Diagnóstico honesto (y qué se apuesta)

**Qué dicen tus datos (`APRENDIZAJES.md`):** el video con más vistas del canal hizo 94.925 vistas y 32,1 % de retención; la retención media de los 14 reels medidos es 18,5 %. Muchos proyectos de 2D con listas y "trucos" se quedan en 3.000–6.000 vistas, y varios proyectos con 3D tuvieron coste altísimo de correcciones (hasta 10 rondas). Conclusión: **el problema no es producir más, es producir algo que se vea y se cuente distinto, y hacerlo sin gastar rondas.**

**La apuesta de este video (3 palancas, no una promesa de éxito):**

1. **Una paradoja que se entiende en 4 segundos:** *«A los noventa y cinco años, una abuela le abrió una tienda rival a Warren Buffett.»* Es un hecho real, absurdo y visual; no necesita explicación previa.
2. **Una historia con forma de cuento, no una lista:** gancho → escalada → quiebre → doble línea deadpan ("Por suerte… / Por desgracia…") → explicación con analogía cotidiana → consecuencia → remate que cierra el gancho. Es la fórmula probada de la skill, adaptada al español.
3. **Un look que casi nadie usa en Facebook en español:** cartulinas 2D con tinta sobre un mundo 3D pintado, cámara que "respira" y luz cálida. Se nota a primera vista en el feed.

**Lo que no se puede prometer:** que sea viral. Lo que sí se controla: arranque ≤ 3 s, ritmo sin tiempos muertos, una sola idea, remate que cierra el gancho, una portada distinta y un look consistente. El plan B está en §10.

**Riesgo propio y cómo se cubre:** el híbrido 3D es lo más caro del motor. Por eso §8 obliga a un **piloto de look de 2 beats** antes de construir los otros 21, a **reutilizar 5 escenarios y 4 personajes** en todo el video y a definir "hecho" por beat para evitar el bucle de rondas.

---

## 2. Concepto y estructura narrativa

**Logline:** una inmigrante de 95 años, harta de que su familia no la deje decidir, abre una tienda justo enfrente de la que acababa de vender a uno de los hombres más ricos del mundo… y él, que la admira, solo puede reírse y comprarla otra vez.

**Tono:** cómico-cálido, deadpan. Buffett es el "perdedor simpático", **nunca el villano**; la comedia nace de la admiración, no de burlarse de él ni de su edad.

**Estructura (adaptada de la skill):**

| Etapa | Beats | Qué hace |
|---|---|---|
| **Gancho (paradoja)** | 1 | El hecho absurdo en una línea |
| **Ambientación** | 2–4 | Quién es, de dónde viene, su única regla |
| **Escalada** | 5–6 | Rivales, juicio, tienda más grande del país, 70 horas a la semana |
| **Encuentro** | 7–9 | Buffett, la oferta, el apretón de manos sin auditoría |
| **Quiebre (snap)** | 10–12 | Discusión familiar → se retira → abre enfrente |
| **Doble línea deadpan** | 13–14 | "Por suerte… Por desgracia…" |
| **Misterio** | 15 | "¿Cómo le ganas a un multimillonario con una tienda de alfombras?" |
| **Pivote "Verás…"** | 16–17 | El mecanismo real con una analogía cotidiana (la panadería) |
| **Consecuencia** | 18–19 | Buffett elige comprarla otra vez + acuerdo de no competencia a los 99 |
| **Remate** | 20–22 | No paró hasta los 103 + la frase de los osos grizzly que él mismo había escrito antes |
| **Cierre** | 23 | Dedicatoria compartible + "ya puedes" |

> **Regla de oro de la skill:** nunca describir en voz lo que ya se ve en pantalla.

---

## 3. Investigación

### 3.1 Resultado de la verificación rápida (9-dic-2026, búsqueda web)

Fuentes consultadas: Wikipedia (Rose Blumkin, Nebraska Furniture Mart), Business Insider/AOL y Benzinga (compra de 1983), 247wallst (8-nov-2026), Webull, Daily Investor, Motley Fool (especial 1999), derivativeworks (cita del obituario del NYT), Dallas News, KETV/WOWT, Medium/FindingCompounders. **Ninguna es fuente primaria**; las primarias están en §3.3.

| # | Dato | Veredicto | Versión segura usada en el guion |
|---|---|---|---|
| 1 | Nació en 1893 en el Imperio ruso, familia judía humilde | **Confirmado** (3-dic-1893, Shchedrin, hoy Bielorrusia) | "Salió de una aldea del Imperio ruso casi sin estudios" |
| 2 | Llegó sin inglés; dinero con que llegó | **Confirmado** lo del inglés; **66 dólares** según el Hall of Fame de muebles `[V]`; **año de llegada discrepa** (1915 vs 1917) | "con sesenta y seis dólares y sin hablar inglés" `[V]`; sin año |
| 3 | 1937, **500 dólares**, tienda en un sótano | **Confirmado** (sótano de la tienda de su esposo). Una carta de Buffett habla de 2.500 USD ahorrados a 1936; 500 es la cifra más repetida | "en un sótano, con quinientos dólares" `[V]` |
| 4 | Lema "vender barato y decir la verdad" | **Confirmado** | Usar tal cual |
| 5 | Presión de rivales y juicio; alfombra vendida al juez | Aparece en varias fuentes secundarias; el pleito por precios (Fair Trade) está confirmado en general | Beat 5 `[V]` + plan B |
| 6 | Trabajaba ~70 horas/semana, scooter | **Confirmado** (7 días, ~70 h; scooter motorizado) | Beat 6 |
| 7 | Buffett era cliente | Respaldado: basó la compra en su experiencia como comprador | Beat 7 `[V]` |
| 8 | Compra de 1983: **80 % o 90 %**, **55 o 60 millones** | **DISCREPANCIA** (carta de 1983: 90 %; carta de 1992: 80 %; monto ≈ 55,3 M o 60 M según fuente) | "más de cincuenta millones" (sin porcentaje) |
| 9 | Fue a verla el día de su cumpleaños (30-ago-1983) con una propuesta de **una página y cuarto** | **Confirmado** (carta de Buffett) | Beat 8 |
| 10 | Sin auditoría, apretón de manos, "su palabra bastó" | **Confirmado** | Beat 9 |
| 11 | 1989: discusión con hijo y nietos por la **sección de alfombras**; se fue; volvió en ~**tres meses** | **Confirmado** | Beats 10–12 |
| 12 | Edad al abrir la tienda rival | **Matiz:** 95 al retirarse; el LA Times (dic-1989) la presenta como "de 96" | "noventa y cinco" `[V]` |
| 13 | Rival rentable en 1991 y **tercera mayor de alfombras** en Omaha en ~2 años | **Confirmado** | Beat 13 |
| 14 | Compra del negocio rival y no competencia a los **99** | Compra hacia **1992** (≈ 3 años después, **no 4**); acuerdo a los 99 **confirmado** | Beats 18–19 (sin "cuatro años") |
| 15 | Siguió vendiendo alfombras pasados los 100; jubilada a los **103**; murió a los **104** (9-ago-1998) | **Confirmado** | Beats 20, 23 |
| 16 | Fiesta de los 100 años aplazada por el horario de la tienda | **NO verificado** | **Fuera del guion** (solo como extra si se confirma, §3.3) |
| 17 | Frase de los grizzly | **Confirmado, pero la escribió ANTES de la tienda rival** (carta de 1983, publicada en 1984) | Beat 22: "ya lo había escrito antes" |
| 18 | Buffett aconsejaba a sus gerentes no jubilarse mirando lo que le pasó a Mrs. B | Aparece en una fuente secundaria | Beat 21 `[V]` + plan B |
| 19 | Mecanismo: precios bajos + volumen + proveedores en todo el país | Respaldado en lo general (compraba a otros proveedores y aun así vendía más barato) | Beats 16–17 `[V]` |

### 3.2 Correcciones al texto original del autor

1. **80 % / 55 millones → no afirmar cifras exactas** (las cartas de Buffett se contradicen).
2. **La frase de los grizzly se escribió antes** de la tienda rival: es el **remate** (beat 22), no una reacción.
3. **"Cuatro años después" → ≈ 3 años**; el guion ya no da el número.
4. **Edad al abrir el rival: 95 (o 96)** según fuente; el guion usa 95 con marca `[V]`.
5. **El cumpleaños de los 100 no está confirmado**; se retira del guion.

### 3.3 Tarea para una IA investigadora (copiar y pegar; no requiere VIDEOCODE)

> **Prompt:** Investiga a Rose "Mrs. B" Blumkin (Nebraska Furniture Mart) y su relación con Warren Buffett. Responde con una tabla `dato | veredicto (confirmado / conflicto / no encontrado) | fuente y enlace | cita textual corta (máx. 15 palabras)`. Usa **fuentes primarias o de alta calidad**: cartas de Buffett a los accionistas de Berkshire de 1983 (publicada en 1984), 1984, 1993 y 1994; obituario del New York Times (agosto de 1998); LA Times, 18-dic-1989 ("At 96, Feuding Matriarch Opens New Business", Larry Green); *The Snowball* de Alice Schroeder (capítulo de Mrs. B); historia oral de Rose Blumkin en el Home Furnishings Hall of Fame; Omaha World-Herald. Verifica **solo**:
> 1. Fecha y edad exactas al abrir "Mrs. B's Clearance and Factory Outlet" (¿95 o 96?).
> 2. Porcentaje exacto que compró Berkshire en 1983 (¿80 % o 90 %?) y monto (¿55,3 M o 60 M?), y por qué difieren las cartas.
> 3. Cuándo y por cuánto compró Berkshire/NFM el negocio de Mrs. B y cuándo firmó la no competencia (edad: ¿99?).
> 4. ¿Con cuántos dólares llegó a EE. UU. (¿66?) y año de llegada (1915 vs 1917)?
> 5. El episodio de los juicios por precios y de la alfombra vendida al juez: ¿está en una fuente primaria?
> 6. Frase original en inglés de los osos grizzly en la carta de 1983, y traducción literal.
> 7. ¿Buffett aconsejó a sus gerentes no jubilarse por lo que le pasó a Mrs. B? ¿Dónde y con qué palabras?
> 8. ¿Cómo explica Buffett (o su familia) por qué Mrs. B vendía más barato que todos (márgenes, compras, costos)? Necesito **un dato cuantificable** si existe.
> 9. ¿Aplazó su fiesta de los 100 años por el horario de la tienda? Si Buffett lo cuenta en la carta de 1994, cita la frase.
> Marca contradicciones y **no rellenes huecos con suposiciones**. Devuelve además 3 anécdotas verificables adicionales (≤ 25 palabras cada una) que sirvan como gag visual.

**Qué hacer con la respuesta:** actualizar la tabla de §3.1, sustituir en §5.3 solo los números/frases afectados (mantener 436–559 palabras) y anotarlo en §12. **Si no hay cuota para investigar, produce con el guion tal cual (ya es la versión suave).**

---

## 4. Huella propia del proyecto

| Dimensión | Decisión fija |
|---|---|
| **ID** | `buffett_rose_blumkin` |
| **Estilo** | **«2D en mundo 3D»** (híbrido): personajes como cartulinas 2D con contorno de tinta ciruela sobre un **mundo 3D pintado** con tinta negra de silueta y niebla del color del horizonte. Referencia técnica: `proyectos/buffett_rose_blumkin/ESTILO_CARTOON_3D_2D.md` y `reglas/ESTUDIO_3D.md`. Modo del esqueleto: `--modo=hibrido`. |
| **Luz por acto** | **Día cálido** (actos A–C), **atardecer dorado** a contraluz en el quiebre y la tienda rival (beats 10–14), **atardecer tranquilo** en el cierre (beats 20–23). Usar el preset más cercano de `ATMOSFERAS_3D`; no inventar nombres. |
| **Paleta del mundo** | Ladrillo apagado, crema, ocre y terracota para edificios; alfombras como **manchas de color saturado** (rojo granada, azul petróleo, verde botella) que son lo único muy saturado del cuadro; nunca amarillo limón ni caras lavanda. Rojo `#D2402E` solo para precios y el cartel de la tienda de Rose. |
| **Personajes** | **Rose:** cabeza de frijol, moño blanco, vestido sobrio oscuro y bolso; luego scooter. **Warren:** traje gris, gafas, expresión de asombro educado. **Familia:** hijo y dos nietos (siluetas idénticas entre sí, solo cambia el color de la corbata). **Juez, rivales con traje** (reparto genérico). Todos **originales**, sin parecido fotográfico. |
| **Tipografía** | Solo subtítulos karaoke del motor y titular mínimo. Sin etiquetas extra en pantalla (regla de la skill: "no captions or labels"; el único texto permitido es el que exige el QA de VIDEOCODE). |
| **Música** | Pista existente permitida por `limites_duros.json`. Recomendada: **`stupy_doo_audio_1_original`** (ritmo con marcha ligera). Antes de elegir, revisar `proyectos/*/guion.json → musica.pista` y **no repetir la de los dos últimos proyectos publicados**. |
| **Portada** | Fotograma 0: **primer plano de una abuela diminuta, con moño y bolso, frente a un cartel gigante de tienda; al fondo, Warren Buffett pequeñito con cara de "¿otra vez?"**. Sin texto. |
| **Estructura** | 23 beats, 5 escenarios reutilizados (§6.2). Transición `X5` prohibida si se usa capa papel2d. |

---

## 5. GUION MAESTRO (el corazón del video)

### 5.1 El gancho (beat 1) y dos alternativas

| Gancho | Frase | Cuándo usarlo |
|---|---|---|
| **A (principal, paradoja)** | Beat 1: "Una abuela le abrió una tienda rival a Warren Buffett." (10 palabras, ≈ 3,1–3,5 s). Beat 2 abre con la edad y el nombre: "Tenía noventa y cinco años. Se llamaba Rose Blumkin, pero todos la llamaban la señora B." | Siempre que el QA lo acepte; el primer enunciado debe quedar ≤ 4,5 s en el audio real (el pico de abandono del mejor reel del canal es 0:04) |
| **B (si `formula_estructura_gancho` falla)** | "Si tu abuela tuviera noventa y cinco años, creerías que descansa. Pero Rose le abrió una tienda rival a Warren Buffett, y entonces él tuvo que competir con ella." (29 palabras; incluye los marcadores *Si / tu / Pero / entonces*; **omitir del beat 2 la frase de la edad («Tenía noventa y cinco años.»), ya contenida aquí**) | Solo si el QA marca la fórmula como alerta |
| **C (pregunta, segundo archivo)** | "¿Qué haces cuando te pagan millones por tu tienda y a la semana tus nietos te quitan el mando? Rose abrió otra enfrente." | Variante B del archivo, miniatura distinta |

### 5.2 Reglas de redacción y Compuerta 1 (umbrales de `limites_duros.json` y del QA)

* **Una idea por beat; frases ≤ 17 palabras; ningún beat pasa de 27 palabras.** Números **en letras** en `guion.json`.
* **Presupuesto: 436–559 palabras (límite duro); objetivo del motor ≈ 478.** Este guion suma **450**. Si hace falta añadir, hacerlo **entre los beats 8 y 14**; no bajar de 436.
* **Beats 1–4 = 75 palabras (≈ 0:25).** Si el audio real hace que el beat 5 empiece después de 0:30, acortar el beat 3 ("Salió del Imperio ruso casi sin estudios y llegó a Estados Unidos sin hablar inglés").
* **`velocidadVoz: 1.10`** (límite 0,98–1,12). WPM esperado ≈ 178 (rango 175–208) y duración ≈ 150–158 s (rango 136–177). Si el WPM sale < 175, subir a 1,12 antes que recortar texto.
* **Pausas:** media 0,37–0,47 s, máx. 0,62 s (§7.3). **No usar `duracionMinSeg`.**
* **Conectores literales "pero" / "entonces": 8** (1,8 %; la puerta exige ≥ 1,2 %): beats 2, 5, 10, 12, 16, 20, 22 y 23. No quitarlos al pulir.
* **Cierre ritual:** el beat 23 contiene literal **"ya puedes"**.
* **SFX:** 4–6 por beat, densidad 36,8–66,4 SFX/min, **1 SFX en los primeros 0,25 s de cada beat**.
* **Pronunciación (probar en Fase 0):** "Blumkin", "Buffett", "grizzly" (probar "grísli"), "scooter" (probar "escúter"), "Rose". Ajustar grafía en el texto y comprobar subtítulos.
* **Prohibido en el guion:** porcentajes y montos exactos de la venta, "cuatro años después", la fiesta de los 100 sin confirmar, mofarse de la edad o de la muerte de nadie.

### 5.3 Guion de 23 beats

> Etapas: **Gancho 1 · Ambientación 2–4 · Escalada 5–6 · Encuentro 7–9 · Quiebre 10–12 · Deadpan 13–14 · Misterio 15 · Pivote 16–17 · Consecuencia 18–19 · Remate 20–22 · Cierre 23.** `[V]` = ver §3.1.

| # | Etapa | Locución (para `guion.json → texto`) | Pal. |
|---|---|---|---|
| **01** | Gancho | Una abuela le abrió una tienda rival a Warren Buffett. | 10 |
| **02** | Ambientación | Tenía noventa y cinco años. Se llamaba Rose Blumkin, **pero** todos la llamaban la señora B. | 16 |
| **03** | Ambientación | Salió de una aldea del Imperio ruso casi sin estudios, y llegó a Estados Unidos con sesenta y seis dólares y sin hablar inglés. `[V]` | 24 |
| **04** | Ambientación | En mil novecientos treinta y siete abrió una tienda de muebles en un sótano, con quinientos dólares. Su regla: vender barato y decir la verdad. `[V]` | 25 |
| **05** | Escalada | Los grandes rivales presionaron a los proveedores y la llevaron a juicio. **Pero** ella siguió vendiendo barato, y hasta le vendió una alfombra al juez. `[V]` | 25 |
| **06** | Escalada | Ese sótano se volvió la mayor tienda de muebles del país. Trabajaba setenta horas a la semana y recorría la tienda en un scooter, vigilando cada precio. | 27 |
| **07** | Encuentro | Warren Buffett era cliente suyo y la admiraba. En mil novecientos ochenta y tres quiso comprarle la empresa, y ella tenía ochenta y nueve años. `[V]` | 25 |
| **08** | Encuentro | Fue a verla el día de su cumpleaños, el treinta de agosto, con una propuesta de una página y cuarto. | 20 |
| **09** | Encuentro | Pagó más de cincuenta millones con un apretón de manos. Ni revisó las cuentas: le bastó su palabra. `[V]` | 18 |
| **10** | Quiebre | Su hijo y sus nietos dirigían la tienda con ella, **pero** Rose sentía que ya no la dejaban decidir. | 19 |
| **11** | Quiebre | Un día discutieron por la sección de alfombras, y Rose se fue. Duró tres meses jubilada. | 16 |
| **12** | Quiebre | **Entonces**, a los noventa y cinco años, abrió otra tienda de alfombras justo enfrente de la suya. `[V]` | 17 |
| **13** | Deadpan | Y le fue tan bien que, en dos años, ya era la tercera de la ciudad. `[V]` | 16 |
| **14** | Deadpan | Por suerte, Buffett la admiraba. Por desgracia, nunca le había pedido un pacto de no competencia. | 16 |
| **15** | Misterio | ¿Y cómo le ganas a un multimillonario con una tienda de alfombras? | 12 |
| **16** | Pivote | Verás: ella ganaba muy poco en cada venta, **pero** vendía muchísimo. Es como una panadería que cobra barato: la fila no se acaba nunca. `[V]` | 24 |
| **17** | Pivote | Además buscaba proveedores por todo el país, y así podía vender más barato que todos. `[V]` | 15 |
| **18** | Consecuencia | Buffett tenía dos opciones: competir contra ella o comprarle también la nueva tienda. Eligió la segunda. | 16 |
| **19** | Consecuencia | Y esta vez sí pidió algo por escrito: a los noventa y nueve años, Rose firmó un acuerdo de no competencia. `[V]` | 21 |
| **20** | Remate | **Pero** ni así paró. Seguía vendiendo alfombras pasados los cien años, y se jubiló a los ciento tres. | 18 |
| **21** | Remate | Buffett bromeaba con sus gerentes: no se jubilen, miren lo que le pasó a la señora B. `[V]` | 17 |
| **22** | Remate | **Pero** lo gracioso es que Buffett ya lo había escrito antes, en su carta a los accionistas: prefería luchar contra osos grizzly que competir con ella. | 26 |
| **23** | Cierre | Rose murió en mil novecientos noventa y ocho, a los ciento cuatro años. **Entonces**, si alguien te dice que ya es tarde, **ya puedes** contarle esta historia. | 27 |
| | | **TOTAL** | **450** |

**Planes B (usar sin consultar si no se verifica):**

* **Beat 5:** "Los grandes rivales intentaron frenarla, **pero** ella siguió vendiendo barato, y los clientes siguieron llegando." (≈ 16 palabras; reponer ~9 entre los beats 8 y 14).
* **Beat 12:** si la fuente confirma 96, cambiar solo ese número (y el del beat 2, donde ahora va la edad en la versión v4).
* **Beat 16:** si la IA investigadora aporta un dato cuantificable del margen, **no** meter cifras: la analogía de la panadería es más clara en voz.
* **Beat 21:** si no se confirma, sustituir por "Cuentan que Buffett decía que había que ser tonto para no hacer negocios con ella." `[V]`.
* **Beat 22:** si se pone la frase entre comillas en pantalla, usar el original en inglés de la carta (§3.3 punto 6).

**Cuadro de control:** palabras **450** (436–559 ✓) · beats 1–4 = 75 · conectores literales **8** (1,8 %) · "ya puedes" en beat 23 ✓ · duración esperada ≈ 149–157 s (136–177 ✓) · WPM esperado ≈ 178 (175–208 ✓, **verificar con audio real**) · primer enunciado del beat 1 ≈ 3,1–3,5 s (**techo: ≤ 4,5 s en audio real; si lo supera, acortar el beat 1, no acelerar la voz**).

### 5.4 Por qué debería retener (diseño intencional)

| Palanca | Dónde | Mecanismo |
|---|---|---|
| **Paradoja inmediata** | Beat 1 | "Abuela de 95 contra Buffett" se entiende sin contexto |
| **Escalada con causa y efecto** | 5 → 12 | Cada beat sube la apuesta: juicio → tienda enorme → venta → ruptura → rival |
| **Giro** | 10–12 | De "venta en paz" a "abre enfrente" |
| **Humor seco** | 14 | "Por suerte… Por desgracia…" (frase recordable y compartible) |
| **Curiosidad** | 15 | El misterio abre justo en el punto medio |
| **Explicación cotidiana** | 16–17 | La panadería convierte un tema de negocios en algo que cualquiera entiende |
| **Remate que cierra el gancho** | 22 | La frase de los grizzly ya existía **antes**: la ironía se cierra en la última palabra importante |
| **Compartible** | 23 | "Si alguien te dice que ya es tarde, cuéntale esta historia": se manda a una persona concreta |

---

### 5.5 Mapa de retención (v6): un motivo nuevo para quedarse cada ≤ 8 s

**Qué ya hace el guion grabado:** paradoja en el beat 1, escalada con causa y efecto (5→12), giro en 10–12, humor seco en 14, misterio en 15, analogía en 16 y remate que cierra el gancho en 22: casi un pulso por beat.

**Qué le faltaba:** (a) un **bucle abierto temprano**: al partir el gancho entre los beats 1–2, la v4 dejó de prometer la frase final y el remate del 22 llega sin haber sido anunciado; (b) una **regla de cadencia**: 7 beats duran más de 8 s (3, 4, 5, 6, 7, 22 y 23); (c) un **plan de interacción** más allá del cierre.

**Reglas (obligatorias; no cambian la locución ya grabada):**
1. Cada beat termina en la palabra que abre la pregunta del siguiente; se refuerza con la bomba y con el corte visual.
2. Todo beat de > 8 s lleva un **segundo pulso a mitad** (movimiento de cámara GSAP, corte a otro encuadre SVG, gag o aparición de un objeto saturado).
3. Si dos beats seguidos solo informan, el segundo cambia de **escala visual**.
4. Pico de interacción: beats 14–15 (humor + pregunta); cierre compartible; pregunta fijada en §9.

| Beat | ≈ Inicio* | Pulso | Segundo pulso (solo beats > 8 s) |
|---|---|---|---|
| 01 | 0:00 | Paradoja | — |
| 02 | 0:03 | Giro de edad («noventa y cinco») | — |
| 03 | 0:09 | Dato inesperado: sesenta y seis dólares | Billete que baja volando y corte al mapa |
| 04 | 0:17 | Cambio de escala + regla | Se enciende la bombilla; cartel hecho a mano |
| 05 | 0:25 | Conflicto + humor | Corte al juzgado: el juez compra la alfombra |
| 06 | 0:34 | Maravilla | El sótano «estalla» en la tienda grande; scooter |
| 07 | 0:43 | Entra Buffett | Plano de Rose a «ochenta y nueve años» |
| 08 | 0:51 | Detalle absurdo (cumpleaños) | — |
| 09 | 0:58 | Tensión («ni revisó las cuentas») | — |
| 10 | 1:05 | Presagio | — |
| 11 | 1:11 | Quiebre | — |
| 12 | 1:16 | Giro | — |
| 13 | 1:22 | Éxito inesperado | — |
| 14 | 1:28 | Humor deadpan | — |
| 15 | 1:33 | Misterio | — |
| 16 | 1:37 | Respuesta + analogía | La alfombra se vuelve pan |
| 17 | 1:45 | Segunda razón | — |
| 18 | 1:50 | Decisión | — |
| 19 | 1:56 | Dato firme | — |
| 20 | 2:03 | Giro «ni así paró» | — |
| 21 | 2:09 | Humor | — |
| 22 | 2:15 | Pago del bucle | El oso ruge; Warren sale del ring |
| 23 | 2:24 | Emoción + acción | Cámara que sube; se apaga el cartel |

\* Estimado con 450 palabras sobre 149,9 s de audio real; los tiempos exactos salen de `audio_tiempos.json`.

**Propuesta R1 (NO aplicada; necesita decisión del autor):** añadir al final del beat 2 la promesa «Buffett escribió una frase sobre ella que te diré al final.» (beat 2 pasa a 27 palabras) y cambiar el arranque del beat 22 a «**Pero** lo mejor es la frase que prometí: Buffett la escribió antes, en su carta a los accionistas: prefería luchar contra osos grizzly que competir con ella.» (27 palabras). Total 462 palabras, ≈ 154 s, conectores intactos. **Coste:** regenerar la voz de los beats 2 y 22, `anclas:palabras`, la mezcla aprobada y `auditoria_qa --solo-guion-audio`; después volver a generar la raíz de HyperFrames (los tiempos se desplazan) y re-verificar con `check` y snapshots los pilotos 01 y 12. No afecta a ningún beat 02–11 o 13–23 porque aún no existen en HyperFrames. **Riesgo:** el beat 5 pasaría a empezar hacia 0:29–0:30; si supera 0:30, acortar el beat 3 («casi sin estudios»). **Recomendación:** aplicarla ahora, antes de construir más beats; mantiene un bucle abierto vivo del segundo ~3 al ~2:15.

---

## 6. DIRECCIÓN VISUAL

### 6.1 Look objetivo (medido en la skill; ver `herramientas_externas/claude-animated-shorts/references/STYLE_BIBLE.md`)

* **Tinta del mundo:** ≈ 3 px a 1080 de ancho, casi negra (`#0b0a0c`), solo silueta, saltos de profundidad y pliegues. **Personajes:** tinta ciruela `#201628`, más gruesa en el lado de sombra; en capa `NOINK`.
* **Color:** luminancia mediana ≈ 0,57; croma alto pero controlado; **fondos apagados y objetos protagonistas saturados**.
* **Profundidad:** niebla del color del horizonte; **desenfoque de campo en ≈ 1/3 del tiempo** (primeros planos, planos medios, insertos) con foco en los ojos; planos generales nítidos.
* **Cámara:** cortes duros solo en saltos grandes; el resto, deslizamientos suaves de 18–40 fotogramas; **cada plano fijo avanza un poco (push-in 0,15–0,35 %/fotograma, 0,6 % en palabras de golpe)**; rolls de 4–5°; sacudidas de impacto que invierten el signo cada fotograma y decaen en 7; **sin cámara "temblorosa" de mano**.
* **Personajes:** ≈ 3,5 cabezas de alto, extremidades de palo finas, manos como puntos de tinta, **sin sonrojo ni brillo en los ojos**, parpadeo cada 0,5–2,3 s (4 fotogramas), caminar con rebote del 3–7 %, pies plantados.
* **Texto en pantalla:** mínimo. **Nada de etiquetas** sobre objetos; el sentido se cuenta con imagen. Solo subtítulos karaoke (exigidos por el QA) y, si el motor lo exige, un titular de ≤ 3 palabras.

### 6.2 Mapa de recursos de VIDEOCODE (qué usar para cada cosa)

| Necesidad | Módulo |
|---|---|
| Beat híbrido (mundo 3D + capa 2D) | `@libreria/puente_cartoon_3d_2d.js → crearBeatCartoon3D2D` |
| Personajes cartulina con rostro 2D | `@libreria/personaje_cartoon_3d.js → crearPersonajeCartoon3D` (poses: `neutral`, `caminar`, `hablar`, `sorpresa`, `sentarse`) |
| Si hace falta más actuación (16 expresiones, 13 animaciones, accesorios) | `@libreria/estudio3d/personaje3d.js → crearPersonajeEstudio3D` en modo `hibrido_2d3d` |
| Planos de cámara | `@libreria/presets_camara_3d.js → PLANOS_3D` (`planoGeneral`, `planoMedio`, `contraplanoIzq/Der`, `zoomImpacto`) y `MOVIMIENTOS_3D` |
| Cámara de cine, sacudidas, puente 2D↔3D | `@libreria/estudio3d/camaraCine.js` (`crearCamaraCine`, `sacudidaImpacto`, `encuadrarSeguro9x16`, `sincronizarCapa2D`) |
| Atmósfera y luz | `@libreria/camara3d.js → aplicarAtmosfera, ATMOSFERAS_3D` y `@libreria/estudio3d/escenarios3d.js` |
| Contornos de tinta | `@libreria/estudio3d/materiales3d.js → agregarTinta` |
| Texturas pintadas (alfombras, ladrillo, madera) | `crearTexturaPintada`, `@libreria/madera.js`, `@libreria/texturasCanvas.js` |
| Vehículo/scooter, letreros, props | `@libreria/estudio3d/props3d.js` (`crearVehiculo3D` tipo carrito, `crearLetrero3D`, `crearPropEscena3D`) |
| Humo, polvo, confeti, chispas, líneas de acción | `@libreria/estudio3d/vfx3d.js` y `@libreria/fx.js` |
| Efectos de pantalla | `@libreria/fxPantalla.js → crearFXPantalla` |
| Zona segura 9:16 | `@libreria/zonaSegura.js` |
| Esqueletos | `npm run esqueleto:beat -- --proyecto=buffett_rose_blumkin --modo=hibrido --todos` |

> **Antes de comprometer cualquier efecto (tinta, desenfoque de campo, bloom), comprobarlo en `proyectos/_pruebas/demo_cartoon_3d_2d/`:** `npm run preview -- --proyecto=_pruebas/demo_cartoon_3d_2d`. Lo que el demo no pueda hacer se sustituye por el equivalente más simple (§6.5); **no se inventa API**.

### 6.3 Escenarios reutilizables (5, construidos una sola vez en `utileria/`)

| Escenario | Módulo | Se usa en | Contenido |
|---|---|---|---|
| **A · El camino** | `utileria/mundoCamino.js` | 3 | Plano pintado muy simple: nieve, un tren, un barco, un cartel con la bandera de EE. UU. (sin marcas) |
| **B · El sótano** | `utileria/mundoSotano.js` | 4, 5 (parte), 6 (inicio) | Escalera, bombilla colgante, estantes, mostrador de madera, cartel hecho a mano |
| **C · La tienda grande** | `utileria/mundoTienda.js` | 5 (juzgado aparte), 6, 7, 8, 9, 10, 16, 17, 20 | Pasillos con **rollos de alfombra** (lo más saturado del cuadro), etiquetas de precio, scooter aparcado |
| **D · La calle de las dos tiendas** | `utileria/mundoCalle.js` | 11–15, 18–19, 21–23 | **Escenario estrella:** dos fachadas enfrentadas, la grande (de la familia) y la pequeña de Rose, cartel rojo; atardecer dorado; acera con un poste |
| **E · El ring** | `utileria/mundoRing.js` | 22 | Mini ring de lucha en la calle (solo para el gag de los osos grizzly) |

**Reglas de reutilización:** un solo módulo de reparto (`utileria/reparto.js`) crea a Rose, Warren, hijo, nietos, juez y rivales con **las mismas proporciones y colores** en todos los beats. Un solo módulo de props (`utileria/props.js`) crea alfombras, etiquetas, scooter, mazo y cheque.

### 6.4 Plano a plano (23 beats)

| # | Escenario / luz | Plano y cámara | Acción y gag | Remate visual |
|---|---|---|---|---|
| **01** | D · atardecer dorado | **Frame 0:** plano general bajo de la calle; en primer plano **Rose (pequeñita, con bolso) frente a su tienda recién estrenada**; al fondo, Warren diminuto con las manos en la cabeza. Empuje lento. | La cartulina de Rose se pone las manos en la cintura; Warren da un paso atrás | En la palabra "rival" el cartel rojo se enciende (`bomba_riser_hit`) |
| **02** | C · día | Plano medio de Rose detrás del mostrador | Un cliente la llama "señora B"; ella le entrega un rollo de alfombra sin mirar | Parpadeo de Rose |
| **03** | A · día frío | Mapa pintado en 3D; línea de viaje: aldea → tren → barco → ciudad; plano cenital que baja | Rose diminuta con una maleta; globo de diálogo con signos de interrogación por no entender inglés | Un billete de 66 baja volando a su mano |
| **04** | B · luz cálida de bombilla | Entrada por la escalera; plano medio hacia el mostrador | Rose pone un cartel hecho a mano; el esposo asoma por una trampilla y señala el cartel; monedas sobre la mesa (500) | Corte a un cartel de dos frases dibujadas (sin texto): una etiqueta de precio pequeña y un corazón |
| **05** | C · día | Plano medio Rose / contraplano de **tres rivales con traje** que cierran una puerta con candado | Suben a un **juzgado en miniatura** (E del escenario C): el juez golpea el mazo; Rose sonríe y le enseña una alfombra | El juez, desconcertado, la compra; sello verde sobre el recibo (sin texto) |
| **06** | B → C · día | **Corte de escala:** el sótano sale volando y la tienda grande aparece alrededor; luego, seguimiento lateral | Rose en scooter recorriendo pasillos, mirando cada etiqueta | Un reloj grande da vueltas rápidas |
| **07** | C · día | Plano medio de Warren con el carrito llenándose de alfombras; plano de Rose observándolo desde lejos | Warren sonríe, se rasca la cabeza ante un precio; Rose lo mira como quien conoce a un buen cliente | Un cartel de "calidad" (estrella) en primer plano |
| **08** | C · interior cálido | Warren cruza la puerta con un papel **de una página y cuarto**; contraplano de Rose cruzada de brazos | Un pastelito con una sola vela sobre el mostrador | Rose olfatea el papel con desconfianza |
| **09** | Mostrador de la tienda · luz cálida | **Primer plano de dos manos** (apretón); **cámara baja y empuje** | El cheque cae al mostrador; Warren intenta sacar una lupa, Rose se la quita con una mano y se la guarda en el bolso | Silencio de un segundo; música baja |
| **10** | C · tarde | Plano medio de **hijo y dos nietos** tomando decisiones con un plano; Rose en segundo plano sin voz | Una pizarra donde Rose intenta apuntar algo; nietos la apartan con educación; la cartulina de Rose se pone gris | La cámara se acerca a la cara de Rose |
| **11** | C · luz dorada de tarde | **Corte duro** a plano de la sección de alfombras; Rose y los nietos discuten con gestos; **sacudida de impacto** | Rose señala un rollo mal cortado; abre una puerta golpeándola con el bolso | Un cartel de "jubilación" cae y se rompe |
| **12** | D · atardecer | Plano general de la calle; **grúa hacia abajo** hasta Rose cruzando la calle en scooter | Rose señala un local vacío frente a la tienda grande; un letrero rojo cae del cielo y queda clavado | Todos los empleados de la tienda grande salen a mirar por la ventana |
| **13** | D · atardecer | Plano medio de la fila que da la vuelta a la manzana | Clientes con rollos de alfombra bajo el brazo; un gráfico de barras pintado a mano (sin números) sube | La tienda grande queda vacía de repente |
| **14** | D · atardecer | **Plano partido (dos planos):** Warren viendo la tienda rival por la ventana de su oficina; contraplano de su cara | Warren dice algo, se rasca la cabeza y sonríe; **sombra de un oso al fondo** (foreshadowing) | Corte a un contrato con un hueco en blanco que parpadea |
| **15** | D · atardecer | **Zoom lento a Warren** con un signo de interrogación grande sobre su cabeza | Los empleados de ambas tiendas se acercan al cristal; Rose saluda desde su tienda | La palabra "mágica" se desliza (sin texto): un destello |
| **16** | C · día | Plano cenital de una **panadería dibujada encima de la tienda** (transparencia) | La fila de la panadería es idéntica a la de la tienda; los precios de la panadería bajan, la fila sube | Un rollo de alfombra se convierte en una barra de pan |
| **17** | C · día | Plano general con mapa del país en la pared; hilos conectan fábricas con la tienda | Rose en teléfono; llegan cajas de todas partes | Un camión entra a la tienda por una puerta lateral |
| **18** | D · atardecer | Contraplano de Warren a la izquierda y Rose a la derecha en el centro de la calle | Warren levanta dos carteles de interrogación; **elige uno**; Rose asiente | Un sello verde cae en la fachada pequeña (la compra) |
| **19** | Oficina / mostrador · luz cálida | Primer plano de la **pluma sobre el papel**; Rose firma; después plano medio | Una mano de Rose, vieja y firme, firma; Warren aplaude; una cuenta regresiva de 99 sobre un pastel (sin texto) | Primer plano del contrato: la casilla en blanco ahora está llena |
| **20** | C · atardecer tranquilo | Seguimiento lateral de **Rose en scooter** por el pasillo; la cámara sube hasta verla pequeña en la tienda | Rose pasa de largo la puerta de salida; los años se muestran con hojas de calendario que vuelan | Una hoja con el número 103 y una silla vacía |
| **21** | Oficina · luz cálida | Plano medio de Warren hablando a un grupo de gerentes con traje | Un gerente levanta la mano; Warren señala una foto (**dibujo, no foto real**) de Rose en scooter | Gerentes tiran sus papeles de jubilación a la papelera |
| **22** | E · el ring · atardecer | **Plano general:** un oso grizzly caricaturesco con guantes de lucha frente a Warren en ropa de combate (muy serio); Rose en la esquina **como entrenadora**, tranquila | El oso ruge (`leon_rugido`); Warren levanta la mano y **sale del ring hacia Rose** | Rose le da un pañuelo; el oso se sienta |
| **23** | D · atardecer tranquilo | Plano general de la calle; **grúa hacia arriba** hasta que la tienda de Rose queda pequeña y brillando en el atardecer; fundido | Rose, ya anciana, sale a la puerta con su bolso y mira al cielo | Plano final: el cartel rojo se apaga suavemente; corte al negro 0,3 s |

### 6.5 Planes de simplificación (usar al primer fallo, no al tercero)

* **Efectos de lente (desenfoque de campo, bloom):** si el motor no los soporta, sustituir por **niebla de profundidad + viñeteado suave**; no escribir shaders nuevos.
* **Scooter (beats 6, 12, 20):** usar `crearVehiculo3D` tipo carrito, recolorear, y dibujar a Rose sentada con la pose `sentarse`.
* **Juzgado (beat 5):** reducir a **mazo + atril**, sin sala.
* **Mapa (beat 3):** un plano pintado con línea de viaje; sin terreno 3D.
* **Gag del oso (beat 22):** si el oso no sale bien, usar **silueta de oso con guantes** frente a una cartulina de Warren; el chiste funciona igual.
* **Si el reparto con `personaje_cartoon_3d` no alcanza para actuar (solo 5 poses), cambiar de forma justificada a `crearPersonajeEstudio3D` en modo `hibrido_2d3d` para Rose y Warren, y mantener `personaje_cartoon_3d` para el reparto secundario.**

### 6.6 Calidad: qué significa "hecho" para un beat (evita rondas infinitas)

Un beat está **hecho** cuando, en `ver_beats.png` y en tres fotogramas (inicio, golpe, final):
1. **Cada personaje y objeto se reconoce a 1/4 de tamaño.**
2. **Rose y Warren son siempre los mismos** (mismo vestuario, proporciones y paleta).
3. Nada importante queda bajo los subtítulos (y 872–960) ni fuera de la zona segura (x 36–674, y 340–856).
4. **Todo plano fijo avanza:** ninguna zona estática ≥ 12 fotogramas (la QA lo detecta).
5. El golpe visual cae en [−0,10 s, +0,03 s] de la palabra clave.
6. **No hay etiquetas de texto sobre objetos.**

**Regla anti-bucle (de `APRENDIZAJES.md`):** tras construir cada beat, `ver:beats` **renderiza de verdad** antes de aceptar; los modelos gratuitos no prueban lo que escriben. Máx. **2 rondas de corrección por tarea**; a la tercera se aplica §6.5.

### 6.7 Plano secuencia y permanencia de objetos (reglas del repo)

Los beats se ejecutan en sesiones distintas (§8), pero el video debe verse como **un solo plano secuencia en un solo mundo**. Reglas obligatorias, de `reglas/ESTILO.md:133,145,147` y `reglas/API_LIBRERIA.md:41-44,83`:

* **Un solo mundo continuo:** los 5 escenarios (§6.3) son estaciones del mismo espacio, no decorados intercambiables. Prohibido teletransportar o borrar el escenario entre beats del mismo escenario: se construye **una vez** y se registra con `crearGestorEscena` (idempotente en `ctx.objetos[clave]`).
* **Permanentes vs. temporales:** todo objeto que debe seguir existiendo en beats posteriores se registra con `registrar(nombre, recurso)` (las dos fachadas y el cartel rojo de la calle D desde el beat 12, pasillos/rollos/etiquetas de la tienda C, escalera/mostrador/bombilla del sótano B, el único scooter, la única Rose y el único Warren de `reparto.js`). Solo lo propio de un beat (cheque, mazo, pastel) entra con `agregarTemporal`: `reiniciar()` lo descarta y restaura los transforms de los permanentes. **Ningún objeto permanente aparece o desaparece sin una acción declarada en la ficha del beat** (§8), ni se duplica (una sola instancia por personaje y por prop permanente).
* **Continuidad de cámara entre beats del mismo escenario:** igualar `(posicion, objetivo, zoom)` finales del beat `N` con los iniciales del `N+1`, enlazados con travelling/grúa/órbita motivados por la acción (en la práctica: `secuenciaPlanos(..., { transicionSeg, enlazado })` de `@libreria/estudio3d/camaraCine.js`, `reglas/API_LIBRERIA.md:83`). Un corte duro solo donde §6.4 lo declara (beats 11 y 12, cambio de estación) y siempre con causa en pantalla.
* **Estado del mundo heredado (`utileria/estadoMundo.js`):** módulo propio, creado en la tarea de utilería (§8) tras el piloto. Fija, por beat, la posición/rotación/visibilidad/luz **inicial** de cada permanente, heredada del estado **final** del beat anterior del mismo escenario. Cada beat lee su estado inicial de ahí; prohibido rehardcodear resets locales (p. ej. recolocar las fachadas o el scooter “a ojo” en cada sesión). El cambio de escenario o de hora del día (día → atardecer dorado → atardecer tranquilo, §4) es una estación nueva: se declara en la ficha, ocurre una sola vez y la luz **nunca retrocede**.
* **Chequeo de permanencia (séptimo check de “hecho”, además de §6.6.1–6):** en `ver_beats.png`, el primer fotograma del beat `N` y el último del `N-1` (mismo escenario) muestran los mismos permanentes en el mismo sitio y escala, salvo el cambio que la ficha declara. Se suma la ley de cero penetración y proporciones exactas (`reglas/ESTILO.md:147`): nada atraviesa ni se solapa, y cada pieza mantiene su tamaño físico entre sesiones.

### 6.8 Reglas visuales obligatorias HyperFrames (SVG + GSAP)

Desde la v5 estas cuatro reglas mandan en **todas** las escenas HyperFrames, por encima de cualquier otra descripción visual de este plan:

1. **Composición vertical real (720×1280):** el suelo/acera ocupa el tercio inferior y llega hasta `y=1280` —sin franjas vacías ni fondo visible bajo el suelo— en interiores y exteriores (en exteriores la calle llega al borde inferior; en interiores, el piso de madera/tela llega al borde inferior con el mobiliario apoyado). El cielo lleva **gradiente atmosférico según el acto**: día cálido (crema → azul pálido suave) o atardecer dorado (ámbar → rosa pálido) según la columna de luz de §6.4, nunca un fondo plano único.
2. **Ilustración vectorial con acabado editorial:** trazos orgánicos de tinta (`#201628`) en contornos y detalles, sombras suaves (elipses de contacto y sombras proyectadas de toldos/techos, nunca bloques duros), texturas de ladrillo, madera y tela por patrón en fachadas, puertas, mostradores y toldos, y expresiones faciales claras en cada personaje (cejas, ojos con pupila, boca articulada por estados —neutral/sorpresa/hablar— y postura natural con apoyo visible). **Nunca formas geométricas rígidas** como sustituto de un personaje u objeto protagonista: todo lo que se lee en pantalla se dibuja con curvas y variedad de trazo.
3. **Jerarquía de color:** fondos desaturados en tonos crema/terracota (cielos apagados, fachadas crema, calles terrosas) y el color **saturado reservado únicamente a las alfombras y al cartel rojo (`#D2402E`)**. Nada más compite en saturación: ni techos, ni toldos, ni ropa (la ropa es sobria y apagada, como el vestido oscuro de Rose y el traje gris de Warren).
4. **Verificación por tanda con captura real:** antes de avanzar se revisan los snapshots reales de cada beat de la tanda (§8) y se corrige cualquier colisión de utilería (objetos que se cruzan, personajes sin apoyo, props flotantes) o texto fuera de zona segura (titular fuera de la franja superior segura, subtítulos fuera de su banda). Una tanda no se cierra con la captura sin mirar.

---

## 7. INGENIERÍA DE AUDIO

### 7.1 Voz (sin variaciones)
`voz.perfil: "narrador_principal"`, `velocidadVoz: 1.10`. Sin `duracionMinSeg`. Dirección solo con texto y pausas: beat 1 seco y firme; beats 5–6 con picardía; beat 14 pausa previa corta y pausa posterior larga (el deadpan); beat 15 tono de pregunta; beat 16 cálido ("Verás…"); beat 22 pausa previa antes de "prefería luchar contra osos grizzly"; beat 23 llano y cercano.

### 7.2 Música
```json
"musica": {
  "pista": "stupy_doo_audio_1_original",
  "loop": true,
  "volumenDb": -14,
  "fadeInSeg": 0.3,
  "fadeOutSeg": 0.6,
  "ducking": { "threshold": 0.03, "ratio": 5.0, "attack": 12, "release": 220 }
}
```
Dentro de límites (`volumenDb` −18…−10, `threshold` 0,02–0,05, `ratio` 3,8–6,0, `attack` 5–25 ms, `release` 150–320 ms, fades ✓). Alternativas permitidas: `stupy_doo_audio_2_original`, `fondo_adictivo_v1`. Sin scripts generadores de música.

### 7.3 Pausas y silencios tácticos
| Beat | pausaPreSeg | pausaPostSeg | Total |
|---|---|---|---|
| 01 | 0,05 | 0,27 | 0,32 |
| 09 *(apretón)* | 0,08 | 0,50 | 0,58 |
| 12 *(abre enfrente)* | 0,08 | 0,54 | 0,62 |
| 14 *(deadpan)* | 0,10 | 0,50 | 0,60 |
| 15 *(misterio)* | 0,08 | 0,45 | 0,53 |
| 22 *(remate)* | 0,15 | 0,45 | 0,60 |
| 23 | 0,08 | 0,10 | 0,18 |
| Resto (16 beats) | 0,08 | 0,32 | 0,40 |
Media ≈ 0,42 s (rango 0,37–0,47 ✓) · máx. 0,62 s ✓.

### 7.4 SFX (solo `libreria/audio/sfx/`)
Reglas: `pop_titulo` @0,04 s en cada beat; `bomba_riser_hit` en `tBomba − 0,02 s`; transiciones con `whoosh_*` a `enProgreso ≈ 0,97`; 4–6 SFX por beat; variación con `tonoSt` (±3) y `pan` (±0,3–0,5), sin crear audio nuevo.

| Acto | SFX disponibles recomendados (nombres reales del catálogo) |
|---|---|
| Gancho, ambientación | `pop_titulo`, `latido_grave`, `bomba_riser_hit`, `whoosh_entrada`, `moneda_cae`, `pagina_voltea` |
| Sótano y tienda | `impacto_madera_01`, `clank_metal`, `solari_flip`, `anillo_tintineo`, `escoba_barrido` |
| Juicio | `impacto_madera_01` (mazo), `sello_goma`, `rasgado_ticket` |
| Compra y apretón | `pluma_firma`, `impacto_suave`, `click_ui`, `moneda_cae` |
| Quiebre | `puerta_golpe_cara`, `disco_drop`, `tachon_marcador`, `whoosh_corto` |
| Tienda rival | `confeti_pop`, `sello_llenado`, `alerta_ping`, `whoosh_entrada` |
| Deadpan y misterio | `tachon_marcador`, `alerta_ping`, `tictac_reloj` |
| Remate | `leon_rugido` (como rugido del oso), `impacto_suave`, `cierre_feliz` |

**Beats clave con SFX en posición fija:** 01 (`bomba_riser_hit` en "rival"), 09 (`pluma_firma` + `impacto_suave` en "palabra"), 11 (`puerta_golpe_cara` en "se fue"), 14 (`tachon_marcador` entre "suerte" y "desgracia"), 19 (`pluma_firma` en "firmó"), 22 (`leon_rugido` en "grizzly"), 23 (`cierre_feliz` @p0,92).

### 7.5 Mezcla y entrega
`npm run mezcla:pro -- --proyecto=buffett_rose_blumkin --publicar` → **−14 LUFS** (límite −16,5…−12,5), **pico real ≤ −1,5 dBTP**, voz sobre música **≥ 6 dB**, sin solapamiento de subtítulos > 0,015 s. **Escucha humana obligatoria** de `mezcla_pro.wav` en auriculares, altavoz de móvil y mono.

---

## 8. Pipeline de ejecución (2 compuertas, desde `C:\Users\Jean\Desktop\VIDEOCODE`)

### Fase 0 — Preparación (0 tokens visuales)
1. Leer `APRENDIZAJES.md`, `mapa/INDICE.md`, `reglas/limites_duros.json`, `proyectos/buffett_rose_blumkin/ESTILO_CARTOON_3D_2D.md`, `reglas/ESTUDIO_3D.md`, `reglas/API_LIBRERIA.md`.
2. **Verificar** los `[V]` de §3.1. Si no hay cuota para investigar, **usar el guion tal cual** y seguir.
3. Probar la pronunciación del TTS de "Blumkin", "Buffett", "grizzly", "scooter" y "Rose".
4. Crear la estructura base copiando la **forma** (no el contenido) de cualquier proyecto con `proyecto.json` y `guion.json`: `proyecto.json` (23 beats), `proyecto.js`, `index.html` (720×1280), `guion.json`, `beats/`, `utileria/` (`reparto.js`, `props.js`, `mundoCamino.js`, `mundoSotano.js`, `mundoTienda.js`, `mundoCalle.js`, `mundoRing.js`).
5. Ejecutar el demo `_pruebas/demo_cartoon_3d_2d` y anotar qué efectos de lente y tinta soporta (§6.2).

### Compuerta 1 — Guion y audio en verde (bloqueante)
```bash
npm run pre:vuelo -- --proyecto=buffett_rose_blumkin
npm run audio -- --proyecto=buffett_rose_blumkin
npm run anclas:palabras -- --proyecto=buffett_rose_blumkin
node scripts/auditoria_qa.mjs --proyecto=buffett_rose_blumkin --solo-guion-audio
```
No pasar a Compuerta 2 hasta confirmar con `ffprobe` y `qa_guion_audio.json`: duración total **136–177 s** · WPM **175–208** (si < 175, subir `velocidadVoz` a 1,12, **no** recortar palabras) · beat 1 con primer enunciado ≤ 4,5 s (objetivo 3,1–3,5 s) · sin doble `atempo`. **Si `formula_estructura_gancho` sale en alerta, aplicar el gancho B de §5.1.**

### Fase 0.5 — Piloto HyperFrames (HECHO: beats 01+12)

El piloto Three.js de esta fase quedó **cancelado** (ver nota v5): no se construye nada más en ese stack y sus beats son archivo muerto. El piloto válido es el de HyperFrames en `proyectos/buffett_rose_blumkin/hyperframes/` (beats 01+12 en SVG+GSAP, `check` en verde y snapshots revisados: portada legible, Rose sentada sobre el scooter, cartel que cae en la bomba, karaoke centrado). Desde la v5, toda construcción nueva va a ese proyecto siguiendo §6.8 y la cadena de verificación de abajo. **Si un beat no pasa en 2 rondas, se simplifica su escena (§6.5) y se vuelve a pasar el piloto de ese beat.** No se construye el resto de una tanda hasta que sus beats pasen.

### Compuerta 2 — Ejecución por tarea en HyperFrames con aprobación manual del autor (un beat por tarea)

**Regla de aprobación (v6; manda sobre el resto de esta sección):**
1. La IA ejecuta **una** tarea, pasa la cadena de verificación y deja la ficha en `en_revision`. Con eso **se detiene**, aunque tenga cuota.
2. Entrega al autor ≤ 5 líneas: qué beat, dónde verlo (los snapshots del beat o `npx hyperframes preview` si existe en el proyecto), 2 puntos concretos a mirar y la pregunta «¿apruebas o qué cambio?».
3. La sesión siguiente empieza **por la respuesta del autor**: si pide cambios → ficha `en_correccion`, se aplica solo eso (máx. 2 rondas, luego §6.5) y vuelve a `en_revision`; si aprueba → `hecho`.
4. **Solo la aprobación escrita del autor pasa una ficha a `hecho`.** Sin ella no se abre el beat siguiente.
5. Un comentario que afecte a todo el video (look, color, expresiones, ritmo…) se anota en §12 como **REGLA GLOBAL** y rige para los beats siguientes; los ya aprobados no se tocan salvo que el autor lo pida.
6. Si un beat necesita una escena o personaje que aún no existe, esa `T-UTIL` se hace en la misma sesión **antes** del beat y se presenta **junto con él** (una sola revisión), con su regresión.
7. Al cerrar cada sesión: actualizar el **Tablero por beat** (una línea) y añadir la nota en §12. El bloque «Estado vivo automático» del principio pertenece al flujo Three.js cancelado: **no** guiarse por él.

**Prompt de arranque (pegar tal cual en cada sesión, a cualquier IA):**
```text
Trabajas en VIDEOCODE (C:\Users\Jean\Desktop\VIDEOCODE). Abre proyectos\buffett_rose_blumkin\PLAN_MAESTRO_buffett_rose_blumkin.md y lee solo la sección 8 (Regla de aprobación, Tablero por beat y cadena de verificación) más la ficha del beat que te toque. Atiende primero mi último comentario si lo hay; si no, ejecuta únicamente la primera tarea PENDIENTE o EN_CORRECCION del tablero. Deja la ficha en en_revision, actualiza el tablero y las notas (sección 12), resume en 5 líneas y DETENTE esperando mi aprobación. No empieces otro beat.
```

**Tablero por beat** (la IA edita una línea al cerrar cada sesión; orden = número de beat).

| Tarea | Qué es | Estado | Nota (1 línea) |
|---|---|---|---|
| B01 | Gancho · calle D (piloto HyperFrames) | hecho | Aprobado al aprobar la migración a HyperFrames |
| B12 | Abre enfrente · calle D (piloto HyperFrames) | hecho | Igual que B01 |
| B02 | La señora B · tienda C | pendiente | Requiere escena C (T-UTIL) |
| B03 | Aldea y viaje · mapa A | pendiente | Requiere escena A |
| B04 | El sótano · B | pendiente | Requiere escena B |
| B05 | Rivales y juicio · C | pendiente | Requiere juez y rivales |
| B06 | La mayor tienda del país · B → C | pendiente | |
| B07 | Buffett cliente · C | pendiente | |
| B08 | Cumpleaños y propuesta · C | pendiente | |
| B09 | Apretón de manos · mostrador | pendiente | |
| B10 | La familia decide · C | pendiente | Requiere hijo y nietos |
| B11 | Discusión y se va · C | pendiente | |
| B13 | La tercera de la ciudad · D | pendiente | |
| B14 | Por suerte / por desgracia · D | pendiente | |
| B15 | El misterio · D | pendiente | |
| B16 | La panadería · C | pendiente | |
| B17 | Proveedores · C | pendiente | |
| B18 | Dos opciones · D | pendiente | |
| B19 | Firma a los 99 · mostrador | pendiente | |
| B20 | Ni así paró · C | pendiente | |
| B21 | Los gerentes · oficina | pendiente | Requiere gerentes y escenario oficina |
| B22 | Los osos grizzly · ring E | pendiente | Requiere escena E y oso |
| B23 | Cierre · D | pendiente | |
| CIERRE | Raíz completa + `check` + `snapshot --review` + render + escucha + MP4 en móvil | pendiente | |

Principio: **ningún beat se construye “de paso” dentro de la tarea de otro beat.** Hacer los 23 beats en una sola sesión fue lo que encareció proyectos anteriores (10 rondas en `babilonia_hombre_rico`, `APRENDIZAJES.md:14`): cada tarea es pequeña, verificable y cerrable, y el estado entre sesiones vive en archivos (fichas, raíz generada, snapshots), no en la memoria del agente.

**Contrato HyperFrames:** cada beat es una subcomposición `compositions/beat_NN.html` (plantilla `<template>`, timeline GSAP pausada registrada como `window.__timelines["beat_NN"]`, clips con `data-start`/`data-duration` de `audio_tiempos.json`). La raíz `index.html` la genera `utileria/generar_raiz.mjs` desde `salida/buffett_rose_blumkin/audio_tiempos.json` + las composiciones que existan en disco, con la mezcla aprobada como única pista de audio: **no se edita la raíz a mano**. El “hecho” lleva dos niveles: **por beat, en la ficha** (`estado: hecho`), y **por tanda, en la nota §12 + snapshots revisados** (regla 4 de §6.8). La siguiente tarea de una sesión es la **primera ficha pendiente** en orden de beat; nunca la elige el ejecutor a mano. `estado_plan.mjs` y sus pasos C2.x quedan fuera de este flujo (pertenecen al stack Three.js cancelado). Si la verificación de un beat falla, su ficha queda `bloqueada` con nota en §12 y la siguiente sesión reintenta esa misma tarea (máx. 2 rondas, luego §6.5).

**Utilería HyperFrames congelada tras el piloto.** Salida de la Fase 0.5 en `hyperframes/utileria/`: `personajes.js` (Rose/Warren/secundario SVG articulados), `escenas.js` (calle D y scooter SVG), `componentes.js` (subtítulos karaoke), `estilos_base.css` (fuentes Poppins/Mono locales, paleta §6.8), `anclas.js` (beats piloto) y `vendor/gsap.min.js`. Las escenas A/B/C/E y los personajes que faltan (hijo, nietos, juez, rivales, esposo, gerentes, cliente) se añaden a estos módulos en tareas `T-UTIL-<módulo>` propias, con regresión de la tanda siguiente. Congelados = ningún beat los modifica “de paso”. Los personajes y escenarios son idénticos en todas las sesiones porque nacen de estos módulos cerrados, no de cada beat.

**Fichas por beat (`fichas/beat_NN.md`, tarea `TFICHAS` ya hecha):** una ficha por beat, derivada mecánicamente de este plan — fila de §5.3 (locución, bomba), fila de §6.4 (escenario/luz, plano, acción), fila de §7.3 (pausas) y de §7.4 (SFX), estado inicial según la escena SVG del beat (§6.7/§6.8) y acción de entrada/salida de permanentes. Una sesión nueva lee **solo** la ficha de su tarea + sus anclas en `hyperframes/utileria/anclas.js`; no necesita releer este plan entero ni beats anteriores. Prohibido leer el código de otros beats para copiar soluciones: la referencia es la ficha y la utilería congelada. (Las fichas 01/12 ya están `hecho` del piloto; su verificación Three.js de origen queda sustituida por la del piloto HyperFrames.)

**Esquema mínimo de ficha (front-matter fijo, sin inventar campos por sesión):** `beat_NN · escenario · luz · estado_inicial (escena SVG del beat) · entrada[] · salida[] · sfx[] · pausas{} · rondas · estado: pendiente|en_revision|en_correccion|hecho|bloqueada`. El campo `estado` es el registro por beat que consulta el protocolo de sesión; pasar una ficha a `en_revision` exige la cadena automática de abajo en verde **y** la revisión visual de sus snapshots (§6.8 regla 4); pasarla a `hecho` exige además la **aprobación escrita del autor** (Regla de aprobación, arriba).

**Constructor por defecto y techo de coste.** Constructor de beats: `opencode/nemotron-3.5-super-vl-free` (mejor historial real del repo, 4/6 corridas OK — `APRENDIZAJES.md:19,35`); `opencode/deepseek-v4.1-flash-free` queda solo para fichas, notas §12 y tareas de texto (como constructor va 0/2 con 360.694 tokens perdidos — `APRENDIZAJES.md:36`). El techo del proyecto **se mide en la primera tanda HyperFrames**, no se adivina: `coste_por_beat` = coste real de entrada de esa tanda ÷ beats cerrados (reportado por la propia sesión; `tokens:runs` no instrumenta sesiones directas de OpenCode) y `techo_proyecto = coste_por_beat × 23 × 1,5`. Si el acumulado al cerrar una tanda supera el techo, o hay **2 tareas consecutivas bloqueadas**, se para y se escala al autor con el dato en la mano (§12) antes de seguir gastando. Snapshot obligatorio antes de la primera tarea de beats tras el piloto y antes de cada `T-UTIL`.

**Cadena automática de verificación por tarea `TNN` (sustituir `NN` por el beat; en `hyperframes/` salvo la primera línea):**

```bash
node utileria/generar_raiz.mjs                                       # remonta la raíz con las composiciones que existan (tiempos de audio_tiempos.json)
node <SKILLS>/hyperframes/scripts/plugin-cli.mjs check --json        # lint + runtime + layout: debe salir ok:true (0 errores)
node <SKILLS>/hyperframes/scripts/plugin-cli.mjs snapshot --at <t0>,<t1>,<t2> --no-end --json   # capturas reales del beat en raíz
# Revisar las capturas contra §6.6 + §6.7 + §6.8 (regla 4: colisiones y zona segura).
# Solo con check en verde Y snapshots revisados: pasar la ficha a estado: en_revision y DETENERSE (solo la aprobación escrita del autor la pasa a hecho).
```

El beat solo pasa a `en_revision` (y a `hecho` únicamente con la aprobación escrita del autor) si `check` no tiene errores **y** sus snapshots muestran los personajes/objetos reconocibles y apoyados, el titular y los subtítulos dentro de zona segura y ningún texto fuera del lienzo. “Se ve bien” a ojo sin pasar la cadena **no** cuenta como hecho. Si falla: máx. 2 rondas sobre la misma tarea y a la tercera se aplica §6.5 sin consultar; la sesión se cierra con la tarea sin marcar y nota en §12. **Cierre de tanda:** cuando las fichas de la tanda están en `hecho`, se genera la raíz completa de nuevo, se corre `check` sobre el proyecto entero y se revisan los snapshots de cada beat de la tanda antes de registrar el cierre en §12.

**Regresión `T-UTIL`:** si una tarea de utilería toca un módulo congelado, antes de cerrarla se regenera la raíz, se corre `check` y se re-capturan con `snapshot` **todos** los beats que usan ese módulo (columna “Se usa en” de §6.3); si alguno rompe, financia su corrección la propia `T-UTIL`, no sesiones ajenas.

**Cierre del proyecto (solo con las 23 fichas en `hecho`):**

```bash
# en hyperframes/, con la raíz ya generada para los 23 beats:
node <SKILLS>/hyperframes/scripts/plugin-cli.mjs check --json        # ok:true, 0 errores
node <SKILLS>/hyperframes/scripts/plugin-cli.mjs snapshot --review   # set de revisión completo
node <SKILLS>/hyperframes/scripts/plugin-cli.mjs render -o ../salida/buffett_rose_blumkin_hyperframes.mp4
```
La mezcla de audio es la ya aprobada en la Compuerta 1 (`assets/mezcla.wav`, misma pista que llega al render). Escucha humana obligatoria y revisión del MP4 a tamaño de móvil; **revisión humana de los primeros 3 s** antes de subir. Al cerrar, importar el gasto con `npm run tokens:runs` y regenerar `APRENDIZAJES.md` con `npm run aprendizajes` (solo afectan al registro del repo, no al render).

**Disciplina de tokens (de `AGENTS.md`):** máx. ~150.000 tokens de entrada y 8 minutos por corrida; un solo reintento por fallo; lee solo la ficha y las anclas del beat (nunca `anclasPalabras.js` completo); haz snapshot antes de cambios grandes (`node scripts/snapshots.mjs crear --proyecto=buffett_rose_blumkin --etiqueta=<motivo>`).

**Protocolo de sesión (cada sesión ejecuta UNA tarea y se cierra con estado en disco):**

*Inicio:* leer `APRENDIZAJES.md` (memoria corta) + `mapa/INDICE.md` + este §8 → la siguiente tarea es la **primera ficha pendiente** en orden de beat, **después de atender el último comentario del autor** (Regla de aprobación); si hay una ficha `en_correccion`, esa va primero → leer solo la ficha de esa tarea y sus anclas en `hyperframes/utileria/anclas.js`. Nada de releer beats anteriores: continuidad la garantizan `fichas/`, las escenas SVG compartidas y los módulos congelados (§6.7, §6.8, §8).

*Durante:* trabajar solo en la composición/módulo de la tarea; permanentes y temporales según §6.7; si aparece un problema de utilería, no parchearla dentro del beat: se abre tarea `T-UTIL-<módulo>` con su regresión.

*Fin (obligatorio, aunque la tarea falle):* correr la cadena automática de §8 (generar raíz → `check` → `snapshot` revisado); dejar la ficha en `en_revision` (nunca en `hecho`), actualizar el Tablero por beat, entregar al autor el resumen de 5 líneas y **detenerse**; registrar en §12 una nota append-only con fecha, tarea, comandos ejecutados y su resultado literal, rondas consumidas y primera ficha pendiente que debe tomar la siguiente sesión; si bloquea, la causa exacta — nunca pasar una ficha a `hecho` ni cerrar una tanda sobre trabajo no verificado. El conocimiento entre sesiones vive en fichas + raíz generada + snapshots + §12, no en la conversación.

---

## 9. Publicación en Facebook

* **Descripción (frase corta, sin pregunta ni emojis):**
```text
A los 95 años, Rose Blumkin le abrió una tienda rival a Warren Buffett, y esta es la historia real.
#WarrenBuffett #RoseBlumkin #historia #emprendedores #curiosidades #mujeres
```
* **Comentario fijado (a los 2 minutos de subir):** línea de tiempo **solo con datos confirmados** tras la investigación (§3.3): `1937 abre su tienda · 1983 la vende · 1989 abre la rival · ~1992 Buffett la compra · 1998 muere a los 104. Prefería luchar contra osos grizzly que competir con ella.` Si algún dato sigue en `[V]`, **no ponerlo**.
* **Pregunta para provocar comentarios (segundo comentario fijado o primera respuesta propia):** `¿Quién es la persona que más trabaja que conoces? Cuéntanos y mándale este video.` Es de respuesta inmediata y no se sale del tema.
* **Hora y cadencia:** **08:00 (hora de la página)**, **subirlo solo**: ningún otro reel en las 24 h siguientes. Máx. 1 reel/día.
* **No re-subir** el mismo archivo si se estanca. Variante C de §5.1 como archivo distinto, con miniatura distinta, mínimo 48 h después.
* Primera hora: responder cada comentario con un dato útil corto.

---

## 10. Criterios de éxito, control y plan B

Todas las metas se miden a **7 días** de publicación (los exportes de Facebook traen totales acumulados: medir “a 48 h” contra esos totales infla o hunde la comparación). Las lecturas de 3 h/18 h/48 h de abajo son solo diagnóstico temprano.

| Métrica (base: 14 reels deduplicados por ID, exporte 28nov–05dic2026) | Referencia real | Meta de este video |
|---|---|---|
| Vistas a 7 días | Mediana **3.046**; máx. 94.925 (outlier de utilidad) | **Piso ≥ 3.000 · bueno ≥ 6.000 · éxito ≥ 10.000** (≥ 20.000 fue 1/14: stretch de outlier, no meta de planificación) |
| % visto promedio / Retención de **este** reel | Buffett previo **24,6 %** (38,4 s/156 s); solo 1/14 llegó a ≥ 28 % | **≥ 24,6 %** (stretch ≥ 28 %) |
| Segundos promedio reproducidos | Buffett previo 38,4 s | **≥ 38 s** |
| Retención de cartera (mediana últimos 14) | **17,4 %** (media histórica 18,5 %) | Sin meta para este reel: seguimiento del canal, referencia ≥ 18,5 % |
| Pico de abandono | 0:04 (mejor video del canal) | **Fuera de 0:00–0:10** |
| Compartidos / 1.000 vistas | Buffett previo **1,0**; ≥ 3,5 solo en 2/14 | **≥ 1,5 base** (stretch ≥ 3,5) |
| Guardados / 1.000 vistas | Buffett previo 3,3; ≥ 4 solo en 2/14 | Señal secundaria **sin meta bloqueante** (referencia 3,3) |

**Lectura temprana (diagnóstico, no veredicto):** a las **3 h**, si impresiones < 600 y promedio visto < 12 s → el problema es el arranque o la portada. A las 18 h y 48 h solo se anotan; el veredicto se lee a **7 días** contra la tabla.

**Plan B:** si queda **< 3.000 vistas a 7 días** con el arranque ya corregido, el problema no es el estilo sino el tema; en ese caso el siguiente proyecto usa el **mismo look híbrido con un tema de utilidad personal**, no otra biografía. Si el look sí rinde en retención (≥ 24,6 %) pero no en alcance (< 6.000), mejorar portada y gancho, no el estilo.

---

## 11. Riesgos y controles

1. **Coste del híbrido 3D:** el principal riesgo. Control: piloto de 2 beats (§8), 5 escenarios y 4 personajes reutilizados, definición de "hecho" (§6.6), máx. 2 rondas por tarea, simplificaciones (§6.5).
2. **Fidelidad histórica:** cifras de la venta y edad exacta. Control: redacción suave y `[V]` (§3.1).
3. **Derechos de imagen y estereotipos:** personajes **originales**, sin parecido fotográfico; Rose se representa con respeto (nada de caricatura de rasgos, acento o religión); el humor está en la situación, no en su origen ni en su edad.
4. **Buffett:** el tono es cariñoso; es el simpático perdedor, no el villano. Dado que su fallecimiento (1-dic-2026) fue reportado en prensa, **evitar cualquier chiste sobre la muerte, la edad o la salud** y no mencionar la noticia en el video.
5. **Marcas:** sin logotipos; el nombre "Nebraska Furniture Mart" no aparece en voz ni en pantalla (el cartel es genérico).
6. **Citas:** la frase de los grizzly se parafrasea en español; si se pone entre comillas en pantalla, usar el original de la fuente primaria.
7. **Referencias de estilo:** los frames y informes de `herramientas_externas/claude-animated-shorts/references/` son material de estudio privado; **no se copian guiones, personajes ni tomas ni se publican**.
8. **Subtítulos:** la skill pide "sin textos", pero el QA de VIDEOCODE exige subtítulos karaoke; se mantienen solo esos y se evita cualquier otra etiqueta.
9. **Stack HyperFrames (desde v5):** la rama Three.js está cancelada —sus `beats/*.js` y `proyecto.js` son archivo muerto y no se vuelven a renderizar—. Riesgo nuevo: el coste de autoría SVG por escena y la disciplina del contrato HyperFrames (timelines pausadas deterministas, `check` + snapshots por tanda, §6.8). Control: utilería compartida congelada, raíz generada por script (nunca a mano), verificación por tanda con captura real y máx. 2 rondas por tarea.

---

## 12. NOTAS (append-only, con fecha)

- _2026-12-09 · v1._ Plan inicial en papel 2D con tres lecciones; creado a partir del texto del autor. Verificación web (§3.1) detectó 4 correcciones y 1 anécdota no confirmada.
- _2026-12-09 · v2 (REENFOQUE, pedido del autor)._ El autor pidió que el plan **no se parezca a nada ya producido** y que aproveche más VIDEOCODE y sus skills para buscar mayor calidad y éxito. Se reescribe todo: pasa de "biografía con 3 lecciones en papel 2D" a **corto de historia con paradoja en estilo «2D en mundo 3D»** (skill `cartoon-3d-short`, puente híbrido de VIDEOCODE). Cambios: fórmula narrativa nueva (gancho de paradoja → escalada → quiebre → deadpan "Por suerte / Por desgracia" → misterio → pivote "Verás" con analogía de panadería → consecuencia → remate que cierra el gancho); 23 beats y 453 palabras; la frase de los grizzly pasa a ser el **remate**; se eliminan las lecciones, la palabra de comentario y toda referencia a otros videos; se añade piloto de look de 2 beats, 5 escenarios reutilizables, definición de "hecho" y simplificaciones. Se mantiene el prompt para IA investigadora (§3.3). No se crearon `guion.json`, `proyecto.json` ni beats.
- _2026-12-09 · v3 (ejecución por tarea, pedido del autor)._ El autor aceptó que construir todos los beats en una sesión encarece: la Compuerta 2 pasa de tandas a **ejecución automática por tarea verificada** — un beat por tarea `TNN` con ficha propia (`fichas/beat_NN.md`), orden calculado por `estado_plan` (SIGUIENTE PASO), utilería congelada tras el piloto con regresión `T-UTIL` obligatoria, cadena automática por tarea (`contexto_beat` → `ver:beats` del beat → checklist §6.6 + permanencia §6.7 → `estado_plan --visto=NN-NN`) y protocolo de inicio/fin de sesión con estado en disco (`.estado_plan.json` + fichas + notas §12). Se añade §6.7 de plano secuencia y permanencia de objetos según `reglas/ESTILO.md:133,145,147` y `@libreria/estadoEscena.js` (mundo continuo, permanentes registrados vs. temporales, `utileria/estadoMundo.js`, continuidad de cámara N→N+1). Guion (§5), look (§6) y pipeline de compuertas intactos. No se crearon `guion.json`, `proyecto.json`, beats ni fichas: eso es Fase 0/tarea `TFICHAS` del ejecutor.
- _2026-12-09 · v4 (P0 de la calificación con datos, pedido del autor)._ Calificación del plan con los 14 reels reales deduplicados (mediana 3.046 vis, retención mediana 17,4 %; Buffett previo 5.134 vis/24,6 %/1,0 compartidos) y segundas opiniones de modelos OpenCode free vía consejo AgentMesh (`nemotron-3.5-super-vl-free` 6/10, `deepseek-v4.1-flash-free` 5,5/10, `mimo-v2.6-flash-free` 7/10; el intento `agy` falló por permisos y fue sustituido). Nota propia: **6/10 tal cual**. Se aplican solo los P0 verificados: (1) el archivo se renombra a `PLAN_MAESTRO_buffett_rose_blumkin.md` y §8 usa el contrato real de `estado_plan.mjs` —`hecho` por beat en la ficha, cierre por tandas con `verificar_hecho --estricto` + `--visto=<clave>`— corrigiendo el `--visto=NN-NN` de la v3, que el script rechaza; (2) gancho partido beats 1–2 (total 450 palabras, beats 1–4 = 75, primer enunciado ≤ 4,5 s); (3) §10 recalibrado a ventana de 7 días anclado en la mediana y en el Buffett previo, sin meta de “retención media del canal”; (4) constructor por defecto `nemotron-3.5-super-vl-free` y techo de coste del proyecto medido en el piloto. **P1 pendientes a propósito:** asignar `crearFXPantalla` (≥25 % de beats), mapear “oficina” de beats 14/19/21 a un escenario, persistir cámara final por beat en `estadoMundo`/ficha, curva SFX creciente, frases >17 palabras en beats 3/10/19 y verificar/suavizar §11.4. Sin cambios de código: aún no existen `guion.json`, `proyecto.json`, beats ni fichas.
- _2026-12-09 · v4 ejecución — Fase 0 + Compuerta 1._ Snapshot inicial `inicio_v4` creado. Creados `guion.json` (450 palabras contadas por script, 8 conectores literales, pausa media 0,43 s, 115 SFX) y `proyecto.json` (23 beats); `pre:vuelo` OK (0 fallos de guion/lint). Demo `_pruebas/demo_cartoon_3d_2d`: renderiza 9 frames y confirma puente híbrido, tinta (`EdgesGeometry`) y cámara, pero **no** ejercita DOF, bloom ni niebla —lo decide el piloto de la Fase 0.5 (§6.5 si falla)—. Audio Qwen3 en GPU: 23/23 voces, `atempo` ×1,10, total **149,87 s**, **WPM 180,2** (175–208 ✓), beat 5 empieza a los **25,8 s** (≤0:30 ✓), primer enunciado cierra a los **3,51 s** (≤4,5 ✓); Whisper reconoce «Blumkin», «scooter» y «grizzly» sin cambiar grafías. Corrección: `impacto_madera_01` no existe en el catálogo SFX; sustituido por `impacto_suave` (beat 04) y `puerta_golpe_cara` (beat 05), mezcla reconstruida desde caché. `anclas:palabras` con faster_whisper OK. `auditoria_qa --solo-guion-audio`: **7/7 aprobado, 0 fallos, 0 alertas → Compuerta 1 VERDE.** Los `[V]` de §3.1 se producen con las versiones suaves ya escritas en el guion (§3.3). Siguiente paso: Fase 0.5, piloto de beats 01+12 (parada para aprobación del autor; aún no existen beats, `proyecto.js` ni fichas).
- _2026-12-09 · v4 ejecución — Fase 0.5 piloto (beats 01+12)._ Esqueletos híbridos generados (23) y corrección mecánica del cableado: el esqueleto mete `crearSincronizadorAnclas` en los 23 beats y dispara el lint `monotonia_hero_prop` (máx. 10); sustituido por `ANCLAS.beat_NN.duracion` en los 23 (`pre:vuelo` vuelve a verde). Utilería congelada del piloto: `fuentes.js`, `props.js`, `reparto.js`, `estadoMundo.js`, `mundoCalle/Camino/Sotano/Tienda/Ring.js` y `escenaCompartida.js` (patrón probado en `babilonia_hombre_rico`: gestor único `escenaRose3D` con `mostrarSolo(visibles)` por beat, plano secuencia §6.7). Beats 01 y 12 implementados sobre ese patrón; fichas `beat_01.md` y `beat_12.md` en `estado: hecho` (TFICHAS del resto, pendiente). Arreglos en librería compartida (el módulo estaba roto y el demo lo evitaba inlineando su personaje): `@libreria/personaje_cartoon_3d.js` importaba `crearAleatorio` desde `@motor/escenaBase.js` (vive en `@motor/materiales.js`), usaba `matRostro` sin crearlo y `seed` sin definirlo —corregidos los tres—. Bug propio corregido en ronda 2: el cartel nunca se registró en el gestor (`registrar` olvidado en `escenaCompartida.js`). Verificación: `ver:beats` 1..1 y 12..12 en ok (0 congelados, riqueza 100) + revisión visual de fotogramas 8/50/75/92 % contra §6.6: calle D persistente en ambos beats, Rose/Warren reconocibles y consistentes, cartel que se enciende (01) y cae/clava (12) en la palabra bomba, FX de pantalla en Fase B. **Piloto aprobado con deudas anotadas:** sin DOF/bloom probados (el demo tampoco los ejercita; §6.5 queda para una T-UTIL temprana), banda inferior vacía en planos bajos, Warren recortado al retroceder en el 92 % del beat 01 y grupo Warren/empleados junto al borde izquierdo en el 12. Siguiente tarea: TFICHAS (fichas 02–11 y 13–23) y después T02 por el orden de `estado_plan`.
- _2026-12-09 · v4 ejecución — TFICHAS + tanda 1 (beats 02–06)._ TFICHAS completa: 21 fichas pendientes generadas desde `guion.json` + plano §6.4 (total 23 fichas; 01 y 12 ya estaban `hecho` del piloto). Beats 02–06 implementados sobre la escena compartida y verificados uno a uno (`ver:beats` ok en los cinco, 0 congelados, riqueza 100) con revisión visual de fotogramas y correcciones de composición (02: Rose visible tras el mostrador separándola del cliente; 04: esposo dentro de cuadro; 05: puerta y sello verde fuera de la cara del juez, Rose dentro de cuadro; 06: reloj visible). El desenfoque óptico probado en el beat 02 quedó **descartado** (§6.5): su pase de profundidad bloquea el screenshot de `ver:beats` (>30 s/frame); la profundidad va por atmósfera/composición. Fichas 02–06 en `estado: hecho`. **Cierre de tanda:** `estado_plan --visto=1-6` aceptado (5/9; el propio script verificó beats en disco, `ver_beats.png` fresco y 0 congelados). Desviación anotada: `verificar_hecho --estricto` es puerta de proyecto completo, no de tanda —hoy falla por el aviso de duplicados de *otros* proyectos (`trampa_tarjeta_debito`, ajeno a esta carpeta) y porque falta el `qa` completo hasta tener los 23 beats—; el cierre por tanda manda con `estado_plan` hasta el final del proyecto. Siguiente: C2.2, tanda 7–12 (el beat 12 ya está `hecho` del piloto; faltan 07–11).
- _2026-12-09 · T-UTIL personajes (auditoría y corrección pedidas por el autor)._ Defectos encontrados en los frames: máscara cuadrada de piel sobre la esfera (el lienzo del rostro rellenaba el fondo y el plano sobresalía de la silueta), rayado de facetas por `EdgesGeometry` sin umbral sobre esfera/cilindros, ojos neutros «lid» siempre entrecerrados, miembros que rotaban sobre su centro (sin articulación ni manos/zapatos) y sentado sin muslos. Correcciones en `@libreria/personaje_cartoon_3d.js` (misma API: `grupo/cabeza/posar`): cabeza al 29 % de la altura (unas 3,5 cabezas, §6.1), rostro transparente sin fondo piel, ojos neutros «dot» y boca/ojo más gruesos para leerse a distancia, casquete facial esférico conforme a la cabeza (fuera el rectángulo flotante), contorno con umbral 35° y silueta inverted-hull en la cabeza, y pivotes reales de cadera/hombro con manos esféricas y zapatos; sentado con muslos hacia adelante. En `utileria/reparto.js`: proporción alineada, pelo recogido alto sin tapar cejas, moño recolocado, bolso en la mano y gafas centradas sobre los ojos del casquete. En `utileria/props.js`: esferas con tinta de silueta en vez de aristas. Regresión de la T-UTIL: `ver:beats` en ok (riqueza 100, 0 congelados) para 01, 02, 03, 04, 05, 06 y 12, con revisión visual de caras (Rose legible con moño/bolso; Warren por las gafas) y del sentado en scooter (06/12). Snapshot `previo_mejora_personajes` creado antes de tocar nada. Deudas honestas que quedan: la boca de Warren apenas se lee a su distancia (se identifica por las gafas) y la banda inferior vacía en planos bajos (deuda de encuadre ya anotada, no de personaje).
- _2026-12-09 · Piloto HyperFrames (beats 01+12) — cambio de stack en evaluación._ El autor juzgó la calidad del render Three.js insuficiente («calidad pésima») y pidió usar HyperFrames. Piloto construido en `proyectos/buffett_rose_blumkin/hyperframes/` siguiendo la forma probada de `culpa_del_presidente_ec` (raíz 720×1280, subcomposiciones por beat, GSAP vendor local, subtítulos karaoke desde las anclas reales de Whisper, mezcla ya aprobada como pista única): personajes SVG ilustrados completos (Rose con moño/bolso y variante sentada, Warren con gafas y boca de sorpresa; grupos articulados de cabeza/brazos), calle D ilustrada con atardecer, tiendas con toldos/cristal/ladrillo y cartel rojo animable. `check --json` en verde (`ok: true`, runtime 0 errores; avisos restantes: huecos del piloto sin montar y zona segura en una muestra) y snapshots revisados a 1,5 s/76 s/79,5 s: portada legible, Rose sentada sobre el scooter, cartel que cae y se enciende en la palabra bomba, karaoke centrado. **La calidad salta de nivel frente al Three.js** (caras legibles, siluetas limpias, escenas con textura). Pendiente de aprobación del autor: migrar los 23 beats a HyperFrames (montar la raíz completa con los tiempos de `audio_tiempos.json`, construir escenas A/B/C/E en SVG y las composiciones 02–11/13–23 por tandas con la misma verificación por tarea); los beats Three.js 01–06/12 quedan como respaldo. El guion (§5), el audio y las anclas no cambian.
- _2026-12-09 · v5 (cancelación Three.js + reglas visuales obligatorias)._ El autor cancela definitivamente la rama Three.js: `beats/*.js` y `proyecto.js` quedan como archivo muerto y **no** se vuelve a ejecutar `ver:beats` ni ningún paso C2.x de `estado_plan` sobre ellos. El stack oficial es HyperFrames+SVG+GSAP en `hyperframes/` (aprobada la migración de los 23 beats reutilizando guion, audio y anclas de la Compuerta 1). Cambios de esta v5: §8 reescrito al flujo HyperFrames (raíz generada por `hyperframes/utileria/generar_raiz.mjs` desde `audio_tiempos.json`, verificación por tarea con `check --json` + snapshots revisados, cierre de tanda sin `estado_plan`); §6.8 nuevo con las 4 reglas visuales obligatorias (vertical 720×1280 con suelo al tercio inferior hasta y=1280 y cielo con gradiente por acto; ilustración editorial con tinta `#201628`, sombras suaves y texturas de ladrillo/madera/tela, expresiones claras, nunca formas rígidas; saturación solo en alfombras y cartel `#D2402E`; verificación por tanda con captura real corrigiendo colisiones y zona segura); riesgo 9 en §11. Fichas 02–23 actualizadas al nuevo contrato de verificación HyperFrames. Piloto 01/12 ajustado a las reglas (cielo/tejados/toldos desaturados, cartel `#D2402E` exacto, patrón de madera en puertas, suelo de calle hasta el borde inferior) y reverificado: `check` ok:true (solo quedan avisos de zona segura en una muestra y los huecos propios del piloto) y snapshots a 1,5 s/79,5 s revisados. Siguiente paso: construir los beats 02–11 y 13–23 por tandas (escenas A/B/C/E en SVG) con la cadena de §8.
- _2026-12-10 · v6 (aprobación manual y retención, pedido del autor)._ El autor pidió que los beats se ejecuten uno a uno y solo tras su revisión, que el plan se actualice solo y que el guion re-enganche cada pocos segundos. **Cambios:** (1) §8 pasa a *Regla de aprobación* + *Prompt de arranque* + *Tablero por beat*; la cadena `check` + snapshots deja la ficha en `en_revision` y solo la aprobación escrita del autor la pasa a `hecho` (estados nuevos `en_revision` y `en_correccion`); el «progreso por tandas» se sustituye por el tablero por beat; (2) B01 y B12 quedan `hecho` por la aprobación de la migración; el resto, `pendiente`; (3) nuevo §5.5 con el mapa de retención y segundo pulso visual para los 7 beats > 8 s; (4) §9 añade la pregunta del comentario fijado. **Sin cambios:** `guion.json`, audio, anclas, Compuerta 1 y piloto HyperFrames. **Pendiente de decisión del autor:** R1 (promesa de la frase final en el beat 2). **Coordinación:** el `plan.md` que creé al inicio ya no existe; el plan vigente es este archivo y las v3–v5 (tareas, fichas, cambio a HyperFrames) las hicieron otras sesiones; esta v6 se aplica encima sin reemplazarlas. Siguiente paso: decisión sobre R1 y, después, B02 (con aprobación del autor al terminar).
