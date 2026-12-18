# PLAN MAESTRO v3 — `rentar_vs_comprar_casa` (gancho, arranque y compartidos)

> **Qué es esto:** plan para corregir el rendimiento del video publicado el 12/12 (guion v4 de Luis y Ana, 24 beats, 232.5 s). Está adaptado al guion que escribió el autor; **no lo reemplaza, lo reordena y le cambia la entrada**. `PLAN_MAESTRO_VIRAL_v2.md` queda intacto: solo se reutiliza su tabla de cifras (§2).
> **Alcance:** solo se tocan los beats 1–5, 12 y 24, el empaque (portada, título, copy) y la medición. Los beats 6–11, 13–23, el audio de fondo, el estilo visual y las animaciones **no se tocan**: según los datos, lo que está después del gancho funciona.

---

## 1. Diagnóstico con datos reales

### 1.1 Este video (estadísticas de Facebook, ~21 h después de publicar)

| Métrica | Valor | Lectura |
|---|---|---|
| Visualizaciones / espectadores | 1.034 / 931 | Por debajo de "tu contenido típico" (~1.500 a las 20 h) |
| Reproducciones de 3 s | 364 (≈ 35 % de las visualizaciones) | **El 65 % se va antes de 3 s: aquí está el problema** |
| Reproducciones de 1 min | 144 (≈ 40 % de los que pasaron 3 s) | El cuerpo retiene bien a quien entra |
| Tiempo promedio / % promedio visto | 27 s / 12 % | Consecuencia del punto anterior |
| Compartidos / comentarios / reacciones | 2 / 0 / 15 | 0,2 % de espectadores comparten |
| Origen | 97,3 % Reels; 95,4 % no seguidores | Todo depende del arranque del Reel |

### 1.2 Por qué falla el gancho (guion v4, beat_01 y beat_02)

- Beat_01: «Una casa: ¿es más rentable comprarla o rentarla? Aquí te explico cuál conviene, pero el resultado final es lo que cambia todo.» → es una pregunta genérica + una promesa vacía ("cambia todo"). Sin número, sin pérdida, sin conflicto. Tarda ~7 s en terminar.
- Beat_02: «Seguro crees que comprar una casa es siempre la mejor opción. Pero hay matices…» → segundo beat sin hecho concreto; el titular en pantalla ("NO ES TAN OBVIO / PERO HAY MATICES") dice que la respuesta es "depende".
- El primer dato fuerte ("casi el doble", beat_05) llega hacia el **segundo 30–35**; el espectador ya decidió en el segundo 3.
- **Visual:** el primer fotograma es un cielo azul casi vacío con monedas pequeñas y el personaje diminuto en una esquina. Nada se lee a tamaño de miniatura.

### 1.3 Por qué no comparten

- El mensaje central es "depende", y un "depende" no se reenvía: nadie lo usa para quedar bien, avisar a alguien o defender una postura.
- La petición de compartir está en el **beat_12 (~minuto 1:20–1:40)** y en el beat_24 (el último, ~3:50). A esas alturas quedan menos de 1 de cada 5 espectadores en el primero y casi ninguno en el segundo.
- La petición dice "compártelo" sin motivo ni destinatario concreto.
- No hay pregunta de comentario temprana (los 0 comentarios son coherentes con esto).

### 1.4 El patrón no es solo de este video (reporte `Nov-15-2026_Dec-13-2026`, 23 publicaciones)

| Tipo | Ejemplos | Resultado |
|---|---|---|
| Hecho personal + pérdida + cómo evitarla | «Qué pasa con tu dinero en el banco cuando falleces y cómo evitar que se congele» | **1.431 reacciones, 353 compartidos, 47 comentarios, USD 13,56** (el único que despegó) |
| Curiosidad sobre algo que el espectador vivió / cercano | «Por qué solo había una candidata en tu papeleta» (local), «Los bancos sí pueden devolverte el dinero de una transferencia equivocada» | 156–185 reacciones, 21–87 compartidos |
| Pregunta genérica o tema "interesante" sin riesgo propio | «Es mejor comprar o rentar…», «Si tu banco quiebra mañana…», olla exprés, árbol, WhatsApp | 2–88 reacciones, 0–3 compartidos |

- Con todo, el 12/12 salieron **3 videos el mismo día** (2, 15 y 15 reacciones). Es una hipótesis (no un hecho) que publicar varios juntos reparte la fuerza de arranque; conviene probar 1 al día.
- El gancho que sí funcionó (`cuenta_congelada`, beat_01, 4.7 s): *«Cuando alguien fallece, su cuenta del banco se congela el mismo día, y nadie te lo avisa.»* → hecho concreto + consecuencia para ti + "nadie te avisa". Es la plantilla.

---

## 2. Cifras para usar en el gancho (EJEMPLO, recalculadas)

Casa $200,000 · enganche $40,000 (20 %) · préstamo $160,000 · 6,5 % fijo · 30 años → cuota ≈ $1,011/mes · total al banco ≈ $364,000 · intereses ≈ $204,000 · **con enganche ≈ $404,000 (≈ 2 × el precio)**. Mostrar siempre el sello `EJEMPLO · 6,5 %`. Si cambias tasa o plazo, recalcula antes de grabar la voz.

---

## 3. Cambios de guion (solo beats afectados)

> Regla: **no renumerar ni reordenar archivos de beats.** Se cambia el texto de los beats existentes para que el motor siga enlazando `beat_NN` con su `.js`.

### Beat_01 — nuevo gancho (elige UNO; la opción A es la recomendada)

| Opción | Locución (≈ 5 s) | Por qué |
|---|---|---|
| **A (número + pérdida)** | «Una casa de doscientos mil dólares puede terminar costándote cuatrocientos mil, y nadie te lo dice cuando firmas.» | Mismo molde que `cuenta_congelada`; se paga en el beat_05 con la cuenta |
| B (frase fuerte del propio guion) | «Si tu pago de casa pasa del treinta por ciento de tu sueldo, no compraste una casa: la casa te compró a ti.» | Usa la mejor línea del video (beat_21); el cierre del lazo queda lejos (filtro 4) |
| C (decisión personal) | «Antes de firmar una hipoteca o de seguir pagando renta, mira cuánto cuesta cada camino de verdad.» | Más suave; solo si A y B suenan demasiado alarmistas |

- `titularSugerido`: `UNA CASA DE 200 MIL` · `palabraAcento`: `400 MIL`.
- El sello del héroe pasa de `CAMBIA TODO` a `$400 MIL` (con `EJEMPLO` visible).
- Evita el "cambia todo": prometer algo que no se paga en el video baja la retención.

### Beat_02 — de "matices" a tensión con Luis y Ana

Locución: «Y aquí está lo curioso: rentar tampoco gana siempre. Para verlo, sigue a Luis y Ana, que ahorraron exactamente lo mismo.»
- `titularSugerido`: `¿QUIÉN GANA?` · `palabraAcento`: `LO MISMO`.
- Elimina el texto en pantalla "NO ES TAN OBVIO / PERO HAY MATICES".

### Beat_03 — se queda igual

(«Te pongo un ejemplo ficticio: Luis y Ana… veinte por ciento…»). Solo revisar que no repita la última frase del beat_02.

### Beat_04 — meter la pregunta de comentario temprana

Locución: «Luis firma una hipoteca a treinta años, pero Ana decide rentar. ¿Quién crees que va ganando? Cuéntamelo en comentarios; al final te doy los cuatro filtros para saberlo.»
- `palabraAcento`: `¿QUIÉN?` (reemplaza `CUATRO FILTROS`).
- Es el momento de mayor atención de quien ya pasó el gancho (aprox. segundo 25–30). Identidad = comentarios: "yo soy Luis / yo soy Ana".

### Beat_05 — pagar el gancho con números

Locución: «Luis paga su cuota cada mes con la seguridad de que la casa será suya. Pero entre capital e intereses, esos doscientos mil se convierten en cerca de cuatrocientos mil.»
- Prop con la cuenta visible: `$200K → $404K` y `EJEMPLO`.
- Aquí el gancho queda cumplido y el espectador recibe lo prometido.

### Beat_12 — de "pausa: compártelo" a motivo concreto

Hoy es un pedido genérico en mitad del video. Cambiarlo a: «Si conoces a alguien a punto de firmar una hipoteca, mándale este video antes de que firme.»
- Mantiene el lugar (los que llegan hasta aquí son los más comprometidos) pero da **un destinatario y un momento** concretos.
- Titular: `MÁNDASELO ANTES DE FIRMAR` · acento: `ANTES DE FIRMAR`.

### Beat_24 — cierre con acción y pregunta de identidad

Locución: «Guarda estos cuatro filtros y mándaselos a quien vaya a firmar una hipoteca. Y dime en comentarios: ¿eres Luis o eres Ana?»
- La nota «informativo, no asesoría financiera» pasa a **texto pequeño en pantalla y al copy**, no al final de la voz (un cierre de voz con descargo apaga la acción). Si prefieres mantenerla hablada, ponla en el beat_23 en vez de en el último.
- La tarjeta final con los 4 filtros debe quedar **quieta ≥ 3 s** (captura de pantalla = guardado).

---

## 4. Cambios visuales del arranque (beats 1–2)

- **Fotograma 0 legible a 120 px:** casa grande al centro, escala alta desde el primer cuadro, y texto gigante `$200K → $400K` (flecha terracota/oro). El personaje, si aparece, en primer plano y en movimiento, no relegado a una esquina.
- Mantener la paleta azul-verde y las piezas existentes (`crearCasaPapel`, `crearBalanzaCasa`, `crearSello`, `crearGlobo`); solo cambiar textos, escala y orden de entrada.
- En `beats/beat_01.js` las animaciones están ancladas a palabras de la locución vieja (`palabra('comprarla')`, `palabra('rentarla')`, `palabra('pero')`). **Hay que reasignarlas** a las palabras nuevas (por ejemplo `doscientos`, `cuatrocientos`, `firmas`) o se desincronizan.
- Pulso de cámara/bomba en `cuatrocientos`, no en la última palabra.
- Beat_02: mantener `crearLlaveCadena` / `crearMaletaViaje` como "Luis vs Ana" si ya encajan; si no, usar la balanza.

---

## 5. Ejecución (en este orden)

1. **Snapshot** antes de tocar nada: `.snapshots/AAAAMMDD_antes_gancho_v5` (mismo mecanismo que `antes_guion_v4`).
2. Editar `guion.json` (textos, `titularSugerido`, `palabraAcento`, `duracionMinSeg` si el motor lo usa) solo de los beats 1, 2, 4, 5, 12 y 24.
3. Regenerar audio de esos beats y refrescar anclas/bombas. Los comandos usados en el v2 fueron `npm run audio -- --proyecto=rentar_vs_comprar_casa`, `npm run anclas:palabras -- --proyecto=rentar_vs_comprar_casa` y `node proyectos/rentar_vs_comprar_casa/utileria/definir_bombas.mjs`; **confirmar nombres y flags en `reglas/API_LIBRERIA.md` antes de correrlos**.
4. Ajustar `beat_01.js`, `beat_02.js`, `beat_04.js`, `beat_05.js`, `beat_12.js`, `beat_24.js` (anclas y textos en pantalla).
5. **Prueba de arranque (manual, 30 s):** escuchar y ver solo los primeros 6 s. Debe haber voz antes de 0,15 s, un **número visible y dicho en los primeros 3 s** y nada que obligue a leer letra pequeña.
6. QA completo, mezcla y escucha humana final como siempre. Actualizar `proyecto.json` (`duracionSeg`) con la duración real.

---

## 6. Empaque

- **Portada / primer cuadro:** `$200K → $400K` + casa. Una sola idea.
- **Título (primera línea del copy):** «Una casa de $200,000 puede costarte $400,000… ¿eres Luis (compra) o Ana (renta)?»
- **Copy sugerido:**
```text
Una casa de $200,000 a 30 años puede terminar costándote cerca de $400,000.
Pero rentar tampoco gana siempre: depende de 4 filtros.

¿Eres Luis (compra) o Ana (renta)? Cuéntamelo en comentarios.
Si conoces a alguien a punto de firmar una hipoteca, mándaselo antes de que firme.

Ejemplo ilustrativo (6,5 % fijo, 30 años). Contenido informativo, no es asesoría financiera.
#casa #hipoteca #finanzas
```
- Bajar de 8 a 3–4 hashtags; el copy actual abre con una pregunta genérica y suma #DEUDA #RENTAR #banco #ahorro #consejos.
- **Comentario fijado:** «Casa de $120,000 → ×5 % ÷ 12 ≈ $500 al mes de costo de ser dueño (regla práctica, no ley). ¿Cuánto cuesta rentar una igual en tu ciudad?» *(opcional; es la regla del 5 % del plan v2)*.

---

## 7. Publicación y medición

- **No borres el original.** Publica la versión nueva como publicación aparte **al menos 48–72 h después**, con otra portada, otro título y otro primer párrafo, para no competir contigo mismo.
- **Un video por día**, mismo rango horario, mientras dure la prueba (hipótesis a verificar).
- Mide a **2 h, 24 h y 72 h**; no juzgues con menos de ~2.000 visualizaciones.

| Métrica | Hoy | Meta de la prueba (estimación mía, no norma de Facebook) | Si no se cumple |
|---|---|---|---|
| Reproducciones de 3 s / visualizaciones | 35 % | ≥ 55 % | Probar gancho B; revisar portada y primer cuadro |
| % promedio visto | 12 % | ≥ 18 % | Acortar beats 6–11 |
| Compartidos / espectadores | 0,2 % | ≥ 1 % | Reforzar el beat_12 y la tarjeta final |
| Comentarios | 0 | ≥ 5 | Hacer la pregunta "¿Luis o Ana?" más polarizante |

- Si el 3 s sube pero los compartidos siguen bajos, el problema pasa a ser de **tema/postura** (demasiado "depende"). Entonces el siguiente paso es una versión con veredicto más claro, no más ajustes de ritmo.

---

## 8. Checklist de gancho para TODOS los videos nuevos (antes de renderizar)

1. ¿La primera frase contiene un **hecho concreto** (número, plazo, consecuencia) y no una pregunta general?
2. ¿Dice **qué pierde o qué arriesga el espectador**, en sus palabras, en los primeros 4–5 s?
3. ¿El tema se puede responder con "depende"? Si sí, convertirlo en una postura, un caso o un número.
4. ¿El primer cuadro se lee a 120 px sin sonido?
5. ¿Hay una línea que alguien reenviaría y a quién se la mandaría (persona + momento)?
6. ¿Lo que se promete en el segundo 5 se paga antes del segundo 40?
7. ¿La petición de compartir/comentar llega **antes** de que se vaya el 80 % de la audiencia?
8. ¿Se publica solo, sin otros 2 videos el mismo día?

---

## 9. Estado

- [ ] Snapshot `antes_gancho_v5`
- [ ] Elegir gancho (A recomendado) y fijar cifras (§2)
- [ ] Editar `guion.json` (beats 1, 2, 4, 5, 12, 24)
- [ ] Audio + anclas + bombas de esos beats
- [ ] Ajustar los 6 `.js` y el fotograma 0
- [ ] Prueba de arranque (6 s)
- [ ] QA, mezcla, escucha humana
- [ ] Publicar a las 48–72 h, medir a 2/24/72 h
