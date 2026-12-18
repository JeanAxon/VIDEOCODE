# PLAN MAESTRO v2 — `rentar_vs_comprar_casa`

> **Qué es esto:** mejora sustancial del `PLAN_MAESTRO_VIRAL.md` (v1). El v1 queda intacto como evidencia. Este v2 reemplaza guion, orden narrativo y ajustes de audio; reutiliza al máximo los props visuales ya hechos para gastar pocos tokens.
> **Modelo de referencia:** `cuenta_congelada` (la estrategia que sí funcionó): un hecho concreto y alarmante en los primeros 4–5 s, una cadena causal donde cada beat responde la pregunta del anterior, pasos accionables y cierre simple.
> **Reglas heredadas del v1 que siguen vigentes:** leer solo `reglas/API_LIBRERIA.md`; Compuerta 1 (`--solo-guion-audio`) en verde antes de tocar visuales; tandas de 5 beats con revisión visual; `estado_plan.mjs` al abrir/cerrar cada paso; cero emojis Unicode y cero `Math.random()` en los SVG; números de ejemplo con sello `EJEMPLO`.

---

## 0. Diagnóstico: por qué el v1 no es el mejor video posible

Datos reales leídos de `salida/rentar_vs_comprar_casa/` y `guion.json`:

| # | Hallazgo | Evidencia | Efecto probable |
|---|---|---|---|
| 1 | **El plan y el `guion.json` real no coinciden.** El plan dice pausas `0.08 pre / 0.32 post` y ducking `0.08 / 3.0`; el JSON tiene `pausaPreSeg 0.37 / pausaPostSeg 0` y ducking `0.04 / 4.5`. | `guion.json` vs. §3 y §4 del v1 | Comportamiento distinto al diseñado |
| 2 | **Silencio muerto antes del gancho.** Cada beat arranca con 0.37 s de silencio, incluido el beat 1. `cuenta_congelada` arranca con 0.08 s. | `pausaPreSeg: 0.37` | Los primeros 0.4 s son lo más caro del video y salen mudos |
| 3 | **Ducking agresivo: la música casi desaparece.** Música durante la voz a −36 dB (relación voz/música 19.9 dB); `cuenta_congelada` usa ratio 1.4. | `qa_resultados.json` → `audio_ducking_voz_musica` | Bombeo de volumen, video "seco", poca emoción |
| 4 | **Gancho abstracto.** «Te dijeron… que rentar es tirar el dinero, pero… puede costarte DOS CASAS» es una opinión + una promesa sin número. `cuenta_congelada` abre con un hecho verificable que el espectador no sabía. | beat_01 | Menos razón para quedarse en 3 s |
| 5 | **Bucle abierto demasiado largo y de pago débil.** Se promete «el cuarto número que casi nadie calcula» en el segundo 12 y se paga en el segundo ~124 con la regla del 30 %, que es la regla más conocida de los bancos. | beat_03 → beat_18 | Quien llega al final siente que le prometieron más; peor para comentarios y guardados |
| 6 | **Estructura de lista/debate en vez de cadena causal.** Seis actos que saltan (mito → banco → números → hipoteca → familia → inversión → trampa → filtros). `cuenta_congelada` es una sola historia con pregunta→respuesta en cada beat. | v1 §3 | Explica menos claro, cuesta seguir el hilo |
| 7 | **Cifras en el guion que no se muestran con cuentas.** «Casi el doble» y «casi toda la cuota se va en interés» no traen número. | beat_04, beat_05 | Menos credibilidad; menos para guardar |
| 8 | **Puntaje real 80/100 (no ≥ 85).** Única palanca fallida: WPM bajo (180.6 < 185). La duración real fue 160.8 s, no los ~150 s del plan. | `formula_stupy_doo` | Meta del plan incumplida |
| 9 | **CTA de comentarios genérico** («¿tú prefieres comprar o rentar?») genera pocas respuestas útiles. | beat_20 | Menos comentarios, menos alcance |

---

## 1. Concepto v2: «LA CUENTA COMPLETA»

Una sola casa de ejemplo recorre todo el video: **$200,000 · enganche $40,000 · préstamo $160,000 · 6.5 % fijo · 30 años** (todo con sello `EJEMPLO`). Cada beat responde una pregunta del beat anterior y el video termina en un cálculo que el espectador puede repetir con su ciudad.

**Cadena narrativa:** cuesta el doble → por qué parece que no avanzas → qué más cuesta ser dueño → rentar tampoco gana por sí solo → la cuenta de 4 pasos → hazla con tu ciudad.

**Número escondido que se paga más temprano (beat 14, ~segundo 95):** la **regla práctica del 5 %**: *precio × 5 % ÷ 12 = lo que te cuesta ser dueño cada mes sin recuperarlo* (interés, impuestos, mantenimiento y lo que dejó de rendir el enganche). Si una casa igual se renta por menos de ese monto, rentar sale más barato. En el ejemplo: 200,000 × 5 % ÷ 12 ≈ **$833 al mes**. Es un número que casi nadie calcula, es repetible en 10 segundos y provoca comentarios con datos reales.

> Regla práctica, no ley: ignora la plusvalía y varía por país. Debe decirse en pantalla («regla práctica») y en el copy.

**Rigor editorial (no negociable, igual que en v1):** no demoniza comprar ni idealiza rentar; sin bancos ni inmobiliarias reales; «contenido educativo, no asesoría financiera».

---

## 2. Cifras verificadas (congelar antes de escribir una sola palabra)

Calculadas con la fórmula estándar de cuota fija. **Vuelve a correrlas con el script de §2.1 y usa solo lo que imprima.**

| Dato (EJEMPLO) | Valor aprox. |
|---|---|
| Precio / enganche / préstamo | $200,000 / $40,000 (20 %) / $160,000 |
| Tasa / plazo | 6.5 % fijo / 30 años (360 cuotas) |
| Cuota mensual (solo capital + interés) | ≈ $1,011 |
| Total pagado al banco | ≈ $364,000 |
| Intereses totales | ≈ $204,000 |
| Total pagado incluyendo enganche | ≈ $404,000 (≈ 2 × el precio) |
| Tras 10 años: pagado / deuda que bajó | ≈ $121,000 / ≈ $24,000 |
| Regla del 5 % | 200,000 × 0.05 ÷ 12 ≈ $833 al mes |

### 2.1 Script de verificación (0 tokens visuales)
Guardar como `proyectos/rentar_vs_comprar_casa/utileria/verificar_cifras.mjs` y correr con `node`:
```js
const precio = 200000, enganche = 40000, tasaAnual = 0.065, anios = 30;
const P = precio - enganche, r = tasaAnual / 12, n = anios * 12;
const cuota = P * r / (1 - Math.pow(1 + r, -n));
const total = cuota * n;
const saldo10 = P * Math.pow(1 + r, 120) - cuota * (Math.pow(1 + r, 120) - 1) / r;
console.log({
  cuota: cuota.toFixed(0), total: total.toFixed(0),
  intereses: (total - P).toFixed(0), totalConEnganche: (total + enganche).toFixed(0),
  pagado10: (cuota * 120).toFixed(0), bajoDeuda10: (P - saldo10).toFixed(0),
  regla5: (precio * 0.05 / 12).toFixed(0)
});
```
Si algún valor difiere más de ±1 % de la tabla, corregir el guion y el prop correspondiente, no la tabla.

---

## 3. Guion v2 (21 beats · ~475 palabras · objetivo ~150–158 s)

> Textos listos para pegar en `guion.json`. Las mayúsculas son `palabraAcento` y `bomba.texto`. Cada beat mantiene la regla de `cuenta_congelada`: la pregunta del beat siguiente nace del anterior.

| # | Titular sugerido | Locución | Bomba | Héroe visual (reutilizar de v1) |
|---|---|---|---|---|
| 01 | `¿CUÁNTO CUESTA TU CASA?` | Una casa de doscientos mil dólares a treinta años termina costándote CUATROCIENTOS MIL, pero rentar tampoco te salva sin esta cuenta. | `400 MIL` (terracota) | `crearCasaCadena` + pesa `30 AÑOS` |
| 02 | `EL ÚNICO NÚMERO` | Hoy la hacemos sin bandos: lo que cuesta comprar, lo que cuesta rentar, y al final el único NÚMERO que decide por ti. | `EL NÚMERO` (azulFuerte) | `crearCuatroNumeros` con ficha 4 en candado `???` (bucle abierto, se paga en B14) |
| 03 | `LA CASA DE EJEMPLO` | Imagina una casa de doscientos mil. Das cuarenta mil de enganche y el banco te presta ciento sesenta mil a treinta años, al seis y medio por ciento. | `$160 MIL` (dorado) | **Nuevo** `crearFichaPrestamo` (casa + 3 etiquetas, sello `EJEMPLO`) |
| 04 | `LA CUOTA QUE SUENA BIEN` | Tu cuota sale cerca de mil once dólares al mes. Suena razonable, pero multiplícala por trescientos sesenta meses y el banco recibe unos TRESCIENTOS SESENTA Y CUATRO MIL. | `364 MIL` (terracota) | `crearFichaPrestamo` → contador tipo odómetro |
| 05 | `PEDISTE 160, PAGAS 364` | Pediste ciento sesenta mil. Más de doscientos mil son INTERESES. Con tu enganche, pagaste cerca de cuatrocientos mil por una casa de doscientos mil. | `INTERESES` (terracota) | `crearDobleCasa` |
| 06 | `EL BANCO COBRA PRIMERO` | ¿Y por qué parece que nunca avanzas? Porque el banco cobra PRIMERO sus intereses, y lo que sobra recién abona a tu deuda. | `PRIMERO` (terracota) | `crearBarraCuotaInteres` |
| 07 | `DIEZ AÑOS DESPUÉS` | Después de diez años de cuotas habrás pagado unos ciento veintiún mil, pero tu deuda apenas bajó VEINTICUATRO MIL. | `SOLO 24 MIL` (terracota) | `crearBarraCuotaInteres` (calendario `AÑO 10`, `PAGADO 121K` vs `DEUDA −24K`) |
| 08 | `TRES GASTOS FANTASMA` | Y todavía faltan los gastos que el inquilino nunca ve: impuestos de la propiedad, seguro, y la reparación que siempre llega sin avisar. | `FANTASMA` (terracota) | `crearGastosFantasma` |
| 09 | `LA FACTURA ES TUYA` | Cuando se rompe el techo o una tubería, el inquilino llama al dueño. Si el dueño eres tú, LA FACTURA es tuya. | `LA FACTURA` (tinta/dorado) | `crearTuberiaRota` |
| 10 | `TUS 40 MIL ENCERRADOS` | Hay un costo más escondido: tus cuarenta mil de enganche quedan ENCERRADOS en la casa y dejan de trabajar en otro lado. | `ENCERRADOS` (dorado) | `crearEngancheTrabajando` |
| 11 | `¿ENTONCES RENTAR GANA?` | Entonces, ¿rentar siempre gana? No. Rentar solo gana si el dinero que te ahorras de verdad se invierte. | `NO` (terracota) | `crearBalanzaRentaInversion` |
| 12 | `LA TRAMPA DEL INQUILINO` | Si te gastas la diferencia, pierdes DOS VECES: no tienes casa y tampoco ahorros. Además, la renta puede subir cada año. | `DOS VECES` (terracota) | `crearTrampaInquilino` + `crearEscaleraInflacion` (mitad y mitad) |
| 13 | `CUATRO PASOS` | Por eso el debate de la familia no se resuelve con opiniones, sino con CUATRO PASOS de cálculo. Empecemos por el que casi nadie hace. | `4 PASOS` (azulFuerte) | `crearPizarraCalculo` |
| 14 | `PASO 1: LA REGLA DEL 5 %` | Paso uno: multiplica el precio de la casa por cinco por ciento y divídelo entre doce. En nuestro ejemplo, ochocientos treinta y tres dólares al mes. | `5 %` (dorado) | **Nuevo** `crearReglaCinco` (casa × 5 % ÷ 12 = `$833/MES`) · **paga el bucle abierto de B02** |
| 15 | `SI LA RENTA ES MENOR` | Ese es, más o menos, lo que te cuesta ser dueño sin recuperarlo jamás. Si una casa igual se renta por menos, rentar sale MÁS BARATO. | `MÁS BARATO` (esmeralda) | `crearReglaCinco` (balanza renta vs `$833`; sello `REGLA PRÁCTICA`) |
| 16 | `PASO 2: SIETE AÑOS` | Paso dos: si no te quedarás al menos SIETE AÑOS, los gastos de cierre y la notaría se comen cualquier ganancia. | `7 AÑOS` (esmeralda) | `crearFiltroHorizonte` |
| 17 | `PASO 3: 20 % Y COLCHÓN` | Paso tres: un enganche de veinte por ciento y un fondo de emergencia aparte. Sin eso, el primer imprevisto te obliga a endeudarte más. | `20 %` (azulFuerte) | `crearFiltroEnganche` |
| 18 | `PASO 4: LA REGLA DEL 30 %` | Paso cuatro: que tu pago total de vivienda no pase del treinta por ciento de tu ingreso neto. Más allá de eso, la casa te compra a ti. | `30 %` (dorado) | `crearCandado30yCierre` (`modo: 'candado'`) |
| 19 | `EL VEREDICTO` | Si pasas los cuatro filtros, comprar tiene sentido. Si fallas el primero, rentar e invertir la DIFERENCIA probablemente te conviene más. | `LA DIFERENCIA` (esmeralda) | `crearCandado30yCierre` (`modo: 'resumen'`, 4 checks) |
| 20 | `YA PUEDES HACER TU CUENTA` | Ya puedes hacer tu CUENTA hoy. Guarda este video, busca el precio de una casa y la renta de una igual en tu ciudad, y compáralos. | `TU CUENTA` (dorado) | `crearCandado30yCierre` (`modo: 'final'`): **tarjeta guardable** con los 4 pasos, quieta ≥ 3.2 s |
| 21 | `ESCRÍBEME TUS NÚMEROS` | Escríbeme el precio y la renta que encontraste en tu ciudad, y dime: ¿comprarías o rentarías? | `¿Y TÚ?` (esmeralda) | Vuelve a `crearCasaCadena` (pose exacta del Frame 0 → loop) + `llave_abrir` |

**Notas de redacción que el modelo ejecutor NO debe tocar sin recalcular:**
- Beat 1 dice «a treinta años» pero el 6.5 % solo aparece en el beat 3. Para evitar un claim sin contexto, el prop de B01 lleva el sello `EJEMPLO · 6.5 %`.
- Beat 4 y 5: las cifras de la tabla §2 se leen en voz; si el script de §2.1 imprime otros valores, ajustar el texto.
- Nunca decir «casi nadie lo calcula» para la regla del 30 % (es muy conocida). La promesa de «número escondido» solo se aplica a la regla del 5 %.

**Cumplimiento de puertas (estimado; confirmar con `--solo-guion-audio`):** palabras ≈ 475 (436–559) · frases ≈ 38–42 · conectores de giro ≥ 1.2 % (`pero`, `entonces`, `por eso`) · gancho con estructura «…pero…» · cierre con «ya puedes» en B20.

---

## 4. Ajustes de `guion.json` y audio

| Parámetro | v1 real | v2 |
|---|---|---|
| `pausaPreSeg` | 0.37 | **0.08** |
| `pausaPostSeg` | 0 | **0.32** (media 0.40 s, dentro de 0.37–0.47) |
| B20 y B21 | igual | `pausaPostSeg` 0.36 (máx 0.44 s) |
| `velocidadVoz` | 1.12 | **1.12** (techo del QA; no subir más) |
| Ducking | `0.04 / 4.5` | **`threshold 0.10, ratio 2.0, attack 25, release 250`** (probar; si el QA lo rechaza por `limites_duros.json`, subir a ratio 2.5) |
| `fadeOutSeg` | 0.45 | 1.2 (como `cuenta_congelada`) |
| `duracionMinSeg` | ausente | Añadir por beat como en `cuenta_congelada` (estimar = duración de voz + 0.6 s) para que el héroe respire |
| SFX | 110 SFX | Mantener el patrón: `pop_titulo` a `0.04 s`, `bomba_riser_hit` en la bomba (`enProgreso` 0.5–0.65), transición a `0.97`. Mover las bombas para que coincidan con la palabra acento real (usar `definir_bombas.mjs`). |

**Palanca de WPM (única que falló en el QA):** no se puede subir la velocidad. Para llegar a ≥ 185 WPM, acorta palabras de relleno y evita deletrear números largos cuando una forma corta sirva («cuota de mil once» en vez de «cuota de mil once dólares al mes» si el prop ya dice `/MES`). No sacrifiques claridad por un punto del QA.

**Música:** si hay otra pista en `libreria/audio/musica/` más cálida o con ritmo, probarla; no crear `generar_musica.py`. Elegir la que deje oírse con ducking suave. Escucha humana obligatoria de `mezcla_pro.wav` antes de publicar.

---

## 5. Dirección visual v2 (delta frente al v1)

- **Paleta, zonas seguras, 4 capas con parallax, fases A/B/C y regla anti-PowerPoint:** se mantienen tal cual del v1 §2.1–§2.3.
- **Cambios de fondo por acto** (reordenados a la nueva estructura):
  - Beats 01–02 `arenaPlano` · 03–07 `ladrilloSuave` · 08–10 `ocreAlerta` · 11–13 `salviaClaro` · 14–18 `azulPlano` · 19–21 `piedraClara`.
- **Frame 0 nuevo (también cambia el loop):** casa editorial centrada, llave dorada con cadena y titular gigante **`$200K → $400K`** con la flecha en terracota; legible a 120 px. Así se diferencia del v1 si ambos conviven en la página.
- **Props nuevos (solo 2) en `utileria/ilustraciones.js`:**
  1. `crearFichaPrestamo` (560×400): casa al centro y tres etiquetas que aterrizan (`ENGANCHE $40K`, `PRÉSTAMO $160K`, `6.5 % · 30 AÑOS`), sello `EJEMPLO`. En B04 las etiquetas se desplazan y un contador sube hasta `$364K`. Vida continua en Fase C (monedas, oscilación).
  2. `crearReglaCinco` (560×410): casa + operación `PRECIO × 5 % ÷ 12`, resultado `$833/MES` en dorado, balanza con `RENTA` vs `COSTO DE SER DUEÑO`. Sello `REGLA PRÁCTICA`.
- **Props eliminados del v2:** `crearMesaFamiliar`, `crearLlaveMaleta`, `crearFlujoRentaBanco`, `crearFiltroGastoReal` (no se usan).
- **Beat estrella de revisión visual:** B01 (frame 0 + gancho), B07 (contraste pagado vs deuda), B14 (revelación de la regla del 5 %) y B20 (tarjeta guardable).

---

## 6. Plan de ejecución v2 (resumen operativo)

> **Antes de empezar:** copiar el estado actual a `.snapshots/` (o `salida/rentar_vs_comprar_casa/rentar_vs_comprar_casa_v1.mp4`) para no perder el v1.

### Compuerta 1 — Guion y audio (0 tokens visuales)
1. `node proyectos/rentar_vs_comprar_casa/utileria/verificar_cifras.mjs` y comparar con §2.
2. Reescribir `guion.json` con los 21 beats de §3, aplicar §4, ajustar `proyecto.json` (`duracionSeg` ≈ 155, `audio.ducking`, `fadeOutSeg`).
3. `npm run pre:vuelo -- --proyecto=rentar_vs_comprar_casa --solo-sintaxis`
4. `npm run audio -- --proyecto=rentar_vs_comprar_casa` → `npm run anclas:palabras -- --proyecto=rentar_vs_comprar_casa` → `node proyectos/rentar_vs_comprar_casa/utileria/definir_bombas.mjs`
5. `node scripts/auditoria_qa.mjs --proyecto=rentar_vs_comprar_casa --solo-guion-audio` y `node scripts/estado_plan.mjs --proyecto=rentar_vs_comprar_casa`.
6. **Prueba de arranque (manual, 30 s):** escuchar solo los primeros 6 s de `mezcla.wav`. Debe haber voz antes de 0.15 s, un número en los primeros 3 s y ninguna pausa larga. Si no, volver al paso 2.

### Compuerta 2 — Visual en 4 tandas
- Regenerar esqueletos solo para beats nuevos o cambiados (`npm run esqueleto:beat -- --proyecto=rentar_vs_comprar_casa --modo=papel2d --todos` sobrescribe: usar con cuidado o copiar los beats reutilizables antes).
- Tandas: `1..5`, `6..10`, `11..15`, `16..21` con `npm run ver:beats` y revisión de `ver_beats.png` con la puerta anti-PowerPoint; cerrar cada una con `estado_plan.mjs --visto=...` y `npm run tokens:runs`.
- Cierre: `npm run mezcla:pro -- --proyecto=rentar_vs_comprar_casa --publicar` → `npm run qa` → `npm run render:rapido`. Meta: Stupy Doo ≥ 85, −14 LUFS (±1), pico ≤ −1.5 dBTP, **escucha humana final**.

---

## 7. Publicación y medición

- **Portada:** frame 0 nuevo (`$200K → $400K`). Una sola idea, legible en miniatura.
- **Copy (sin emojis obligatorios; añadir si se quiere):**
```text
Una casa de $200,000 a 30 años puede terminar costándote cerca de $400,000.
Pero rentar tampoco gana si no haces esta cuenta.

La cuenta de 4 pasos (ejemplo: 6.5 % fijo a 30 años):
1) Precio × 5 % ÷ 12 = cuánto te cuesta ser dueño al mes (regla práctica).
2) Quédate al menos 7 años.
3) Enganche de 20 % + fondo de emergencia aparte.
4) Pago de vivienda ≤ 30 % de tu ingreso neto.

Escríbeme el precio de una casa y la renta de una igual en tu ciudad, y dime: ¿comprarías o rentarías?

Contenido educativo, no es asesoría financiera ni inmobiliaria. Las cifras son un ejemplo.
```
- **Primer comentario fijado:** *«Ejemplo para empezar: casa de $120,000 → ×5 % ÷ 12 = $500 al mes. ¿Cuál es la renta de una casa así en tu ciudad?»* (Es una cuenta de muestra; ajustar el monto si se quiere otro ejemplo.)
- **Qué medir (2 h · 24 h · 72 h) y qué decide el siguiente paso:**
  - Retención a 3 s < 60 %: el problema es el gancho o la portada → probar el gancho B (abajo) antes de tocar el resto.
  - Retención al 50 % del video baja pero 3 s es buena: el problema es la mitad (beats 8–12) → acortar.
  - Guardados + compartidos < 1.5 %: reforzar la tarjeta guardable de B20 (mantenerla más tiempo).
  - Comentarios con datos de ciudad ≥ 1 %: la pregunta de B21 funciona; repetirla en otros videos.
- **Gancho alternativo B** (si falla el A): «Si pagas una casa a treinta años, durante los primeros diez le diste ciento veintiún mil al banco, y tu deuda solo bajó veinticuatro mil.»
- **Si v1 y v2 conviven en la página:** no publicar el mismo día; cambiar portada, título y primer párrafo (ya cambian en este v2) para que no se detecte como contenido repetido.

---

## 8. Registro de decisiones y estado (para que otro modelo continúe)

- [ ] Verificar cifras con `verificar_cifras.mjs` y congelar tabla §2.
- [ ] Snapshot del v1 (MP4 + `guion.json`).
- [ ] Reescribir `guion.json` (21 beats), `proyecto.json`.
- [ ] Compuerta 1 en verde + prueba de arranque.
- [ ] Props nuevos: `crearFichaPrestamo`, `crearReglaCinco`.
- [ ] Tandas visuales 1–5 · 6–10 · 11–15 · 16–21.
- [ ] QA completo ≥ 85 + mezcla + escucha humana.
- [ ] Publicación + medición a 2 h / 24 h / 72 h.

**Decisiones tomadas en este plan:** número escondido = regla del 5 %; el 30 % pasa a ser paso 4 normal; estructura de cadena causal tipo `cuenta_congelada`; ducking más suave; pausas del plan restauradas en el JSON; hook con cifra concreta; CTA que pide datos de la ciudad. **Pendiente de decisión humana:** tasa de ejemplo (6.5 % es neutral; si quieres una versión local, cambia la tasa y recalcula con el script).
