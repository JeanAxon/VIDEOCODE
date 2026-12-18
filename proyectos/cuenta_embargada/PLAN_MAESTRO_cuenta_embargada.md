<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 13/12/2026, 14:30:39)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=cuenta_embargada` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-16`, `--visto=mp4`.

**Progreso:** **8/8 pasos listos** · **Gasto:** 475,114 tokens (estimados) · 13% menos vs. `cuenta_congelada` (545,827)

### ✅ PROYECTO COMPLETO — Listo para publicar en Facebook Reels *(pendiente escucha humana final de `mezcla_pro.wav`)* .

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 16 beats · música: fondo_aval_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 7/7 · Stupy Doo 64/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:OK · proyecto.js:OK · utilería:3 · beats:16/16 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash 8b188587e461) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash 02ef0b05bc9e) |
| [x] | C2.3 | Tanda visual beats 13..16 + visión | revisado con visión (hash 930e2802bd54) |
| [x] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 14/14 (80/100) · mezcla_pro:OK · mp4:OK y verificado |
<!-- AUTO:ESTADO_PLAN:FIN -->

# PLAN MAESTRO — `cuenta_embargada` (borrador 1, para que lo mejores)

> **Qué es:** plan de un proyecto nuevo, pensado para maximizar la probabilidad de despegar. Está construido sobre lo que dicen tus datos (reporte 15-nov → 13-dic-2026, 23 publicaciones) y sobre lo que ya hiciste en `cuenta_congelada`, `rentar_vs_comprar_casa` y `bancos_llaman`.
> **Alcance:** solo plan. No hay guion final, audio ni beats todavía. Los textos de §5 son borradores para que los corrijas.
> **Aviso:** todo dato legal marcado `[VERIFICAR]` hay que confirmarlo (EE. UU. y México) antes de grabar la voz.
> **Parte gráfica y de producción:** `ANEXO_GRAFICO_cuenta_embargada.md` (misma carpeta). Allí también se corrigieron tres errores de este plan (duración del gancho, duración total y la palabra «embargo» en el beat 3).

---

## 1. Qué dicen los datos (y qué no)

| Publicación | Visualiz. | Prom. seg. vistos | Guardados | Compartidos | USD |
|---|---|---|---|---|---|
| **Qué pasa con tu dinero cuando falleces y cómo evitar que se congele** (`cuenta_congelada`) | **97.477** | 53,3 | **701** | **353** | **13,57** |
| Los bancos sí pueden devolverte el dinero de una transferencia equivocada | 12.099 | 37,9 | 87 | 21 | 1,48 |
| Porque solo había una candidata en tu papeleta (local, Ecuador) | 14.019 | 36,7 | 25 | 35 | 0,65 |
| Así funciona una olla exprés | 5.578 | 42,7 | 10 | 3 | 0,51 |
| Error más caro con tu tarjeta de débito | 6.158 | 23,9 | 21 | 9 | 0,84 |
| ¿Es mejor comprar o rentar una casa? (publicado 12/12) | 1.048 | 26,5 | 1 | 2 | 0,15 |
| Tu banco tiene seguro FDIC… 3 trampas (publicado 12/12) | 778 | 17,0 | 1 | 1 | 0,08 |

**Lo que se puede afirmar**
- `cuenta_congelada` produjo ~8× más visualizaciones que el segundo mejor y casi todas las acciones de guardar y compartir de todo el reporte. Es un caso atípico, no un promedio.
- Los dos mejores bancarios (`cuenta_congelada`, `transferencia_equivocada`) tienen la misma forma: **un hecho concreto sobre tu dinero + una consecuencia que te toca a ti + algo que "nadie te dice" + qué hacer**.
- Los temas bancarios genéricos o de "depende" (comprar vs rentar, quiebra de banco, FDIC) rinden 10-100× menos.
- Audiencia de `cuenta_congelada` (según tu traspaso): EE. UU. ~33 %, México ~28 %, luego Perú, España, Colombia; Ecuador ~7 %.

**Lo que NO se puede afirmar (hay que mantenerlo como hipótesis)**
- Que el tema "fallecimiento" sea lo que explotó. Tus otros videos de ese tema (`dinero_banco_fallecido`, 12/01: 3.660 visualiz.; `trampa_deuda_heredada`, 12/03: 2.346) quedaron muy por debajo. El tema solo no lo explica: pesó el gancho, el momento, el empaque y quizás el algoritmo.
- Que 166 s sea la duración ideal. Con 53 s de promedio vistos, retuvo ~32 %; no sabemos si uno más corto habría ido mejor.
- Que publicar 3 videos el mismo día (12/12) perjudicó. Es consistente con los datos pero no está probado.

---

## 2. Concepto elegido: «TU CUENTA EMBARGADA»

**Idea central:** si pierdes un juicio por una deuda, el banco puede congelar tu cuenta con una orden legal, y puedes enterarte cuando intentas pagar algo.

**Por qué es la mejor apuesta (con lo que hay)**
1. Reutiliza el mecanismo que ya funcionó (**"cuenta congelada" + "nadie te avisa" + cómo evitarlo**), pero con una situación distinta: tú, vivo, con una deuda. No compite con tus videos de fallecidos.
2. Toca a mucha más gente que la herencia: cualquiera con una tarjeta, un préstamo o un aval.
3. Es del público que ya tienes: EE. UU. y México.
4. Se puede convertir en acción: qué dinero suele estar protegido, qué hacer en 24 h, qué **no** hacer.
5. Compartible con destinatario claro: *"mándaselo a quien tenga una deuda sin pagar"*.

**Riesgos reales:** tema legal sensible (hay que hablar de forma general y marcar "no es asesoría legal"); las reglas cambian por país y estado; no hay que parecer que enseñas a esconder dinero de un acreedor.

### Alternativas (si no te convence)

| # | Idea | Gancho posible | Ventaja | Riesgo |
|---|---|---|---|---|
| B | Depósitos en efectivo de $10,000 y el "fraccionamiento" | «Depositar $9,500 varias veces, aunque el dinero sea legal, puede ser delito.» `[VERIFICAR]` | Dato que sorprende y se reenvía a quien maneja efectivo | Más EE. UU. que México; tema delicado |
| C | Estafa por transferencia que tú mismo autorizas y el banco no devuelve | «Si tú mismo envías el dinero, tu banco puede negarse a devolvértelo.» `[VERIFICAR políticas vigentes]` | Miedo y utilidad inmediata | Las políticas cambian; hay que investigar a fondo |
| D | Cuenta conjunta: cualquier titular puede vaciarla | Ya tienes `cuenta_conjunta_trampa`; mirar su rendimiento antes de repetir | Cero costo de investigación | Está dentro de la misma familia de temas |

**Recomendación:** A (`cuenta_embargada`) como principal. Si el tema legal te incomoda, B.

---

## 3. Fórmula del gancho (tomada de tu mejor video)

Plantilla del `cuenta_congelada` beat_01 (4,7 s): *hecho concreto + consecuencia para ti + "nadie te avisa"*.

| Opción | Frase (≈ 5 s) | Nota |
|---|---|---|
| **A (recomendada)** | «Si pierdes un juicio por una deuda, el banco puede congelar tu cuenta, y nadie te avisa ese día.» (19 palabras ≈ 5,6 s) | Mismo molde que el éxito (16 palabras, 4,7 s); **"ese día" evita afirmar que nunca te avisan**. La versión anterior con «con una orden legal» duraba ≈ 7 s |
| B | «Un lunes pagas el súper con tu tarjeta y dice fondos no disponibles: tu cuenta amaneció embargada.» | Escena concreta, más cinematográfica; el hecho llega en el segundo gancho |
| C | «Tu sueldo puede estar en el banco y aun así no ser tuyo mañana.» | Intriga, pero la más vaga; solo si A y B suenan fuertes |

- Titular de pantalla: `CUENTA EMBARGADA` · palabra de acento: `EMBARGO`.
- Prueba de 3 s: el primer fotograma debe leerse a 120 px sin sonido (tarjeta bancaria + candado/cadena + texto grande).
- Evita el "cambia todo" y el "depende": tu propio diagnóstico de `rentar_vs_comprar_casa` mostró que prometer algo que no se paga baja la retención.

---

## 4. Estructura propuesta: 16 beats, 6 actos (≈ 90 s)

Los borradores de §5 suman ≈ 295 palabras, unos 90 s con pausas (a ~3,4 palabras/s, como en `cuenta_congelada`). Es más corto que tu ganador (166 s). La duración ideal es hipótesis. `bancos_llaman_v2` usó 15 beats y `cuenta_congelada` 21; usa lo que el contenido pida, pero revisa que cada beat entregue un hecho o una acción nueva.

| Acto | Beats | Función |
|---|---|---|
| 1. Gancho | 1-3 | Hecho + escena + nombre del mecanismo («embargo») |
| 2. Cómo llegas ahí | 4-6 | Deuda → demanda → sentencia → orden al banco |
| 3. Qué se congela | 7-9 | Qué toca y qué no; cuentas conjuntas; dinero que suele estar protegido |
| 4. Qué hacer | 10-13 | Pasos concretos en las primeras 24-48 h |
| 5. País | 14-15 | EE. UU. y México (un caso cada uno); resto: "busca esto en tu país" |
| 6. Cierre | 16 | Guardar + mandar + pregunta de comentario |

---

## 5. Borrador de guion (para que lo reescribas)

| # | Titular | Borrador de locución | Nota |
|---|---|---|---|
| 1 | CUENTA EMBARGADA | Si pierdes un juicio por una deuda, el banco puede congelar tu cuenta, y nadie te avisa ese día. | Gancho A |
| 2 | FONDOS NO DISPONIBLES | Un lunes pagas el súper, la tarjeta dice fondos no disponibles, y tu sueldo está ahí pero no puedes tocarlo. | Escena |
| 3 | SE LLAMA EMBARGO | No es un error del banco. Se llama embargo: es una orden de un juez, y el banco está obligado a cumplirla. | Nombra el mecanismo (ahora sí dice «embargo») `[VERIFICAR]` |
| 4 | NO EMPIEZA AHÍ | Esto no pasa de un día para otro: primero hay una deuda, luego una demanda y luego una sentencia. | Cadena causal |
| 5 | DEMANDA SIN RESPONDER | Muchas sentencias salen porque la persona nunca contestó la demanda, y el juez da la razón al que sí apareció. | `[VERIFICAR]` plazos y notificación |
| 6 | LA ORDEN LLEGA AL BANCO | Con la sentencia, el acreedor manda la orden al banco, y el banco congela lo que haya en ese momento. | |
| 7 | SOLO LO QUE HAY HOY | Se congela lo que hay en la cuenta cuando llega la orden, no lo que entre después sin límite. | `[VERIFICAR]` por país/estado |
| 8 | CUENTA CONJUNTA | Si la cuenta es conjunta, el dinero de tu pareja o tu familiar también puede quedar atrapado. | Gancho cruzado con `cuenta_conjunta_trampa` `[VERIFICAR]` |
| 9 | LO QUE SUELE ESTAR PROTEGIDO | Algunos ingresos, como ciertos beneficios del gobierno, suelen tener protección especial; pero tienes que reclamarla. | `[VERIFICAR]` lista real |
| 10 | PASO 1 | Primero: pide a tu banco y al juzgado una copia de la orden. Sin papel, no hay forma de discutirla. | |
| 11 | PASO 2 | Segundo: revisa si tu dinero entra en lo protegido y presenta ese reclamo por escrito. | |
| 12 | PASO 3 | Tercero: habla con un abogado o una clínica legal gratuita antes de mover dinero a otra cuenta. | Evita que parezca esconder dinero |
| 13 | LO QUE NO HACER | Y no retires todo corriendo ni lo pases a un familiar: eso puede empeorar tu caso. | `[VERIFICAR]` |
| 14 | EE. UU. | En Estados Unidos, el acreedor normalmente necesita una sentencia antes de embargar tu cuenta bancaria. | `[VERIFICAR]` con fuente oficial |
| 15 | MÉXICO | En México el embargo también pasa por un juez; revisa qué pide tu entidad y qué tipo de deuda es. | `[VERIFICAR]` con fuente oficial |
| 16 | GUARDA Y MANDA | Guarda este video y mándaselo a quien tenga una deuda sin pagar. Y dime en comentarios: ¿te congelaron una cuenta alguna vez? | Cierre con acción |

- Regla de tu plan v3: si hay un descargo ("informativo, no es asesoría legal"), ponerlo en texto pequeño en pantalla y en el copy, no como última frase hablada.
- Petición de compartir **antes** del beat 12 (no solo al final), con destinatario concreto, como en tu `rentar_vs_comprar_casa v3`.

---

## 6. Dirección visual (reutilizando tu motor `papel2d`)

- **Metáfora:** continúa "el congelador" sin copiarlo: aquí es **el sello rojo / la cadena**. Una tarjeta bancaria genérica ("TU BANCO") que recibe un sello `EMBARGO`.
- **Colores propuestos** (ajusta): rojo sello `#D62828`, ámbar advertencia `#F59E0B`, azul ley `#1D4E89`, verde protegido `#12B45C`, tinta `#101828`. Fondo claro; cambia por acto como hiciste en `cuenta_congelada`.
- **Para evitar que Facebook lo marque como duplicado:** guion nuevo, tipografía/música/voz diferenciadas (como hiciste con `cuenta_congelada`). Voz disponible: `narrador_principal` (única); la música nueva es lo que más cambia la huella. Usar pista oficial audible (`fondo_aval_v1.wav`, 124 BPM Em→G, `-15.7 dB` nativo) con `musica.volumenDb: -8` (estándar en `reglas/limites_duros.json`) para que el fondo se escuche claro y rítmico bajo la voz.
- Todo lo de `reglas/API_LIBRERIA.md` y tus reglas de encuadre 720×1280 sigue aplicando (titular y 64-236, héroe y 350-845, subtítulos y 872-960).
- Sin marcas reales de bancos ni de agencias de cobranza.

---

## 7. Empaque

- **Título / primera línea del copy** (borrador): «Si no pagas una deuda y pierdes el juicio, el banco puede congelar tu cuenta. ¿Sabías esto?»
- **Pregunta de comentario (identidad):** «¿Te congelaron una cuenta alguna vez o conoces a alguien a quien le pasó?»
- **Hashtags:** 3-4 (tu propio análisis: bajar de 8 a 3-4). Ej.: `#finanzas #deudas #bancos #latinosenusa`.
- **Comentario fijado:** lista de verificación de 3 pasos (para generar capturas y guardados).
- **Último fotograma:** la lista de los 3 pasos, **quieta ≥ 3 s** (captura = guardado).

---

## 8. Publicación y medición

- **Un solo video ese día.** En 12/12 saliste con 3 y los tres rindieron muy por debajo de tu promedio reciente (hipótesis, pero barata de probar).
- Publica **separado al menos 48-72 h** de `rentar_vs_comprar_casa` y de las versiones `bancos_llaman`, para no confundir qué cambia el resultado.
- Mide a **2 h, 24 h y 72 h**. No juzgues con menos de ~2.000 visualizaciones.

| Métrica | Referencia de tu mejor video | Meta mínima de esta prueba (estimación mía) |
|---|---|---|
| Segundos promedio | 53,3 s | ≥ 35 s |
| Guardados / visualizaciones | 0,7 % | ≥ 0,3 % |
| Compartidos / visualizaciones | 0,36 % | ≥ 0,15 % |
| Comentarios / visualizaciones | 0,05 % | ≥ 0,03 % |

Si 3 s de reproducción es bajo, cambiar el gancho (opción B). Si 3 s es alto pero se cae a mitad, acortar los beats 4-9. Si retiene pero no se comparte, el problema es el destinatario de la petición, no el contenido.

---

## 9. Verificación antes de producir (obligatoria)

1. Qué necesita un acreedor en EE. UU. antes de embargar una cuenta (sentencia, orden, aviso) y qué ingresos están protegidos; diferencias por estado.
2. El equivalente en México (juicio, embargo, tipos de deuda) y si hay límites sobre sueldo/nómina.
3. Si la frase «nadie te lo avisa ese día» es cierta en ambos países o hay que cambiarla por una más precisa.
4. Plazos para contestar una demanda y que el texto del beat 5 no suene a consejo legal.
5. Fuente oficial por cada dato legal (agencia del gobierno, tribunal, CFPB, CONDUSEF u otra) para citar en el copy.
6. Aviso general: «Contenido informativo, no es asesoría legal. Las reglas varían por país y estado.»

---

## 10. Checklist de gancho (tu propia lista del plan v3)

1. ¿La primera frase tiene un hecho concreto y no una pregunta general?
2. ¿Dice qué pierde o arriesga el espectador en 4-5 s?
3. ¿Se puede responder con "depende"? Si sí, convertirlo en caso, número o postura.
4. ¿El primer cuadro se lee a 120 px sin sonido?
5. ¿Hay una línea que alguien reenviaría y a quién?
6. ¿Lo prometido en el segundo 5 se paga antes del segundo 40?
7. ¿La petición de compartir llega antes de que se vaya el 80 % de la audiencia?
8. ¿Se publica solo?

---

## 11. Pipeline (confirmar nombres y flags en `reglas/API_LIBRERIA.md` antes de correr)

```bash
# desde C:\Users\Jean\Desktop\VIDEOCODE
node scripts/generar_audio.mjs --proyecto=cuenta_embargada
npm run anclas:palabras -- --proyecto=cuenta_embargada
node proyectos/cuenta_embargada/utileria/definir_bombas.mjs
node scripts/ver_beats.mjs --proyecto=cuenta_embargada --beats=1..4
node scripts/auditoria_qa.mjs --proyecto=cuenta_embargada
npm run mezcla:pro -- --proyecto=cuenta_embargada --publicar
node scripts/render_video.mjs --proyecto=cuenta_embargada --incremental
```

---

## 12. Estado

- [ ] Elegir idea (A recomendada) y gancho (A recomendado)
- [ ] Investigar y verificar datos legales EE. UU. y México (§9)
- [ ] Escribir `guion.json` definitivo
- [x] Música nueva / huella sonora distinta (`fondo_aval_v1` con `volumenDb: -8`)
- [ ] Voz + anclas + bombas
- [ ] Revisión visual por actos
- [ ] QA, mezcla pro, render, escucha humana
- [ ] Publicar solo, medir a 2/24/72 h
