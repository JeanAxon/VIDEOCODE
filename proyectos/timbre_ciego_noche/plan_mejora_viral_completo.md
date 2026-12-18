# Plan de mejora viral — `timbre_ciego_noche` · Índice y erratas

## Orden de lectura

1. `plan_mejora_viral.md` — §0 resumen, §1 diagnóstico con evidencia, §2 estrategia de viralidad y empaque
2. `plan_mejora_viral_2_guion_creativa_grafica.md` — §3 guion, §4 dirección creativa, §5 dirección gráfica
3. `plan_mejora_viral_3_audio.md` — §6 ingeniería de audio
4. `plan_mejora_viral_4_libreto_y_ejecucion.md` — §7 libreto beat a beat, §8 ejecución, §9 métricas, §10 riesgos

Para unirlos en un solo archivo (cmd de Windows, desde esta carpeta):

```
copy /b plan_mejora_viral_00_indice.md+plan_mejora_viral.md+plan_mejora_viral_2_guion_creativa_grafica.md+plan_mejora_viral_3_audio.md+plan_mejora_viral_4_libreto_y_ejecucion.md plan_mejora_viral_completo.md
```

## Erratas (prevalecen sobre lo escrito en las partes 1 y 2)

Las partes 1 y 2 se redactaron antes de calibrar las metas con la definición exacta de WPM del QA (palabras ÷ duración total, pausas incluidas).

| Dónde | Dice | Debe decir |
|---|---|---|
| §0, tabla de metas | Duración 140–160 s · WPM 185–200 · palabras por frase 11–14 · gancho 4,5–5,5 s · SFX 45–55/min | **Usar la tabla de §8.1 (parte 4):** 160–172 s · 175–185 WPM · ≈ 14 palabras por frase · gancho ≈ 5–6,5 s · 42–50 SFX/min |
| §2.2, opción A del gancho | 18 palabras | **Gancho definitivo (15 palabras), §7 beat 01:** «Si tocan a medianoche, tu timbre ve quién es… pero solo gracias a esos puntitos.» |
| §3.1 punto 7 | ≈ 480–520 palabras ⇒ 150–160 s | ≈ 495 palabras ⇒ 160–172 s; si pasa de 172 s, recortar b19 y b20 |
| §4.4 punto 1 | Prueba del celular en b3 o b22 | En **b22** |
| §6.2.3 y §6.4.1 | Referencias a metas anteriores | Rigen las de §8.1 |

El texto de voz de §7 sustituye al de `guion.json`.
# Plan de mejora viral — `timbre_ciego_noche`

> **Meta:** que el video sea llamativo desde el primer segundo, interesante de principio a fin y, sobre todo, **útil**: que quien lo vea termine sabiendo por qué su timbre falla de noche y qué hacer, y que quiera guardarlo y mandárselo a alguien.
>
> **Qué revisé:** `guion.json`, `proyecto.json`, `plan_beats.md`, `investigacion.md`, `utileria/estadoEscena.js`, `utileria/plantillaBeat.js`, los beats, `salida/timbre_ciego_noche/qa_resultados.json` y `metricas_preview.json`, `scripts/mezcla_pro.mjs`, `scripts/tts_qwen3.py`, `reglas/ESTILO.md`, `reglas/DIRECCION_2D_EDITORIAL.md` y el inventario de `libreria/audio/`.
>
> **Qué NO pude hacer:** abrir `preview.png` (pesa 1,4 MB y excede el límite de lectura) ni escuchar `mezcla.wav`. El diagnóstico visual sale del código y de los JSON; el sonoro, del código de mezcla y del QA. **Antes de ejecutar, mira el preview y escucha la mezcla actual para confirmar lo que aquí se infiere.**
>
> **Nota de formato:** este archivo se llama `plan_mejora_viral.md` a propósito. Si lo quieres convertido a tareas en el formato de `PLAN_MEJORAS.md` (para usar con `scripts/plan_mejoras_estado.mjs`), dímelo y lo parto en tareas por beat.

---

## 0. Resumen ejecutivo

**El tema es bueno** (objeto cotidiano + ingeniería cotidiana + misterio del puntito rojo) y el pipeline ya tiene QA, mezcla y guion estructurado. **Lo que frena la viralidad hoy** es que el video explica con 27 pantallas casi idénticas, con una voz lenta, sin subtítulos, sin música y con sonidos genéricos. Además, algunas explicaciones técnicas son imprecisas, y eso en comentarios se paga caro.

### Las 8 palancas, de mayor a menor impacto

| # | Palanca | Hoy | Meta |
|---|---|---|---|
| 1 | **Gancho** (0–5 s) | 7,13 s, abstracto («una cajita… se queda ciega») | ≈ 5 s, conflicto visible desde el fotograma 0 y promesa clara |
| 2 | **Idea visual central: «Dos ojos»** (lo que ves tú vs. lo que ve la cámara) | No existe; la luz IR es solo un `PointLight` | Pantalla dividida / vista de cámara real-time que se repite como firma del video |
| 3 | **Cámara y escena vivas** | Misma cámara `[0.3,-0.1,10] z1.15` en los 27 beats; plano de ≈ 6,6 s sin movimiento | Un plano nuevo cada beat, movimiento continuo, mundo habitado |
| 4 | **Ver sin sonido** | Solo titular HUD (que repite la voz); sin subtítulos ni anclas por palabra | Subtítulos karaoke + titulares de ≤ 4 palabras con color semántico |
| 5 | **Voz** | 150,8 WPM, y la referencia de clonación va a ≈ 153 WPM; modo `x_vector_only` | 185–200 WPM, voz propia, referencia con transcripción |
| 6 | **Sonido** | 0 música, 11 SFX distintos, 27 entradas ignoradas, todo en el bus UI, sin pan ni reverb | Diseño sonoro semántico, música con arco narrativo, mezcla corregida |
| 7 | **Utilidad guardable** | Consejos sueltos en voz | Prueba de 10 s con el celular, errores comunes y **tarjeta checklist** de cierre (captura de pantalla) |
| 8 | **Empaque y cierre** | Cierre «construiste un ojo» (el espectador no construyó nada) | Título nuevo, primer fotograma, pregunta final que dispara comentarios, loop |

### Meta numérica (compuertas de `auditoria_qa.mjs`)

| Métrica | Hoy | Objetivo |
|---|---:|---|
| Duración total | 177,9 s (falla por 0,9 s) | 140–160 s |
| Velocidad (WPM) | 150,8 (falla) | 185–200 |
| Palabras por frase | 8,94 (falla) | 11–14 |
| Duración del gancho | 7,13 s (falla) | 4,5–5,5 s |
| SFX por minuto | 32 (falla) | 45–55 |
| Puertas QA | 10/15 (66,7 %) | 15/15 |
| Fórmula Stupy Doo | 65/100 | ≥ 85/100 |

---

## 1. Diagnóstico con evidencia

### 1.1 Lo que ya está bien (no tocar)

- Tema, ángulo de «se queda ciega» y el misterio del puntito rojo.
- Brillo/contraste/saturación dentro de rango (0,608 / 0,232 / 0,287).
- Pausas bajo control (máx. 0,41 s) y cierre ritual presente.
- Zona segura de etiquetas (`X 110–560`, `Y 350–905`) razonable para las interfaces de las apps.
- Estructura de 27 beats con una idea por beat y recapitulación al final.
- Crescendo de SFX hacia el clímax con aterrizaje suave (ratio 1,45).

### 1.2 Hallazgos

| # | Hallazgo | Evidencia | Por qué frena la viralidad |
|---|---|---|---|
| H1 | **Todos los beats son la misma escena y la misma cámara.** | `plantillaBeat.js` llama `camaraFija(ctx,[0.3,-0.1,10],1.15)` sin condición. `plan_beats.md` admite que «la plantilla usa encuadre base». | Rompe tres reglas de `ESTILO.md`: anti-monotonía (máx. 2 beats seguidos con el mismo encuadre), «ningún plano estático > 2 s» y «mundo vivo». |
| H2 | **Beats de ≈ 6,6 s con una sola acción.** | `proyecto.json` suma ≈ 87,8 s (`duracionSeg: 90`), pero la voz real dura 177,9 s (`audio_tiempos.json`). Cada beat se estira ≈ 2× sobre lo diseñado. | Los cambios de estado de `configurarBeat` (3–4 s) quedan lentos y hay «colas muertas» de varios segundos. |
| H3 | **La luz infrarroja no se ve.** | `setIR` solo enciende dos `PointLight` y un emissive rojo. No hay conos, rebotes ni vista de cámara. | El concepto central del video (luz que no ves pero la cámara sí) no tiene representación visual. |
| H4 | **Escena de cajas planas sobre fondo liso.** | `crearEscenaPuerta` = cajas toon sin textura, cámara ortográfica, sin DoF, sin entorno. | Contradice «Prohibido el vacío monótono» y «Texturas en todos los objetos» de `ESTILO.md`. |
| H5 | **Sin subtítulos ni anclas por palabra.** | `utileria/` solo tiene `estadoEscena.js` y `plantillaBeat.js`; no existe `anclasPalabras.js` ni módulo de subtítulos (sí existen en `cinturon_inercia`). El titular HUD repite lo que dice la voz. | Quien ve sin sonido pierde la mitad de la información, y los golpes visuales no se anclan a palabras. |
| H6 | **Voz lenta porque la referencia es lenta.** | El texto de referencia («Tu perro no te entiende…», 25 palabras en 9,8 s) va a ≈ 153 WPM; el video sale a 150,8. Además `textoReferencia: null` en `guion.json` ⇒ `tts_qwen3.py` entra en `x_vector_only_mode=True`. | El clon hereda el ritmo de la referencia. Sin transcripción, la similitud de timbre y prosodia es menor. |
| H7 | **Riesgo: la voz parece clonada de otro creador.** | `narrador_principal.json` declara `archivo: stupy_doo.wav`; la música de la biblioteca incluye `stupy_doo_audio_1/2_original.wav`. | Posible suplantación o problema de derechos; YouTube y las otras plataformas castigan «contenido reutilizado» e imitación de voz. Ver §10. |
| H8 | **Cero música.** | `guion.musica.archivo: null`. | Sin cama sonora el video se siente «plano» y no hay arco emocional noche → solución. |
| H9 | **27 SFX nunca suenan.** | Cada beat termina con un string suelto (`"whoosh_small"`, `"pop_small"`, `"soft_click"`). `mezcla_pro.mjs` lee `s.nombre`, que en un string es `undefined`; además esos tres nombres no existen en la biblioteca. El QA cuenta 95 SFX = 122 − 27. | Parece que hay más sonido del que hay; la densidad real (32/min) queda debajo del rango. |
| H10 | **Todo el sonido cae en el bus «UI», centrado y sin cola.** | `guion.json` no define `clase`, `pan` ni `tonoSt`; el mezclador usa `clase = 'ui'` por defecto. El reverb Schroeder solo se aplica al bus de impactos, que queda vacío. | Todo suena plano, frontal y con el mismo carácter. |
| H11 | **Variedad pobre y SFX sin semántica.** | Solo 11 sonidos distintos; `click_ui` ≈ 25 veces. Posición por `enProgreso` (porcentaje del beat), no por palabra ni por evento visual. | `ESTILO.md` pide «efectos temáticos precisos sincronizados a la acción física». |
| H12 | **Contenido impreciso o confuso** (ver §3.2). | «cajita», filtro «ámbar», «solo compara manchas», «construiste un ojo», frases oscuras en beats 8, 18 y 24. | Los comentarios de «eso no es así» restan credibilidad; las frases oscuras restan retención. |
| H13 | **Cierre sin pregunta ni utilidad guardable.** | «Felicidades, construiste un ojo…» | Con el like % del video fuente en 3,66 % (vs. 5,92 % mediana TOP), el cierre es justo donde más hay que mejorar. |
| H14 | **Resolución 720×1280 y beats con valores fijos en 720/1280.** | `estadoEscena.js` (`ANCHO`, `ALTO`), `index.html`, `proyecto.json`. | A igual contenido, la salida de 1080×1920 suele recibir mejor trato de compresión en las plataformas. |

### 1.3 QA actual (fallos)

`duracion_total` (177,9 vs 136–177) · `ritmo_wpm` (150,8 vs 175–208) · `palabras_por_frase` (8,94 vs 10,7–15,9) · `duracion_gancho` (7,13 vs 3,2–6,9) · `densidad_sfx_minuto` (32 vs 36,8–66,4).

Estos cinco se corrigen casi solos con: voz a ≈ 190 WPM, frases fusionadas (de 50 a ≈ 38), gancho de ≈ 18 palabras y SFX útiles (no los 27 ignorados).

---

## 2. Estrategia de viralidad

### 2.1 Promesa y público

- **Para quién:** quien ya tiene un timbre con cámara y no confía en lo que ve de noche, quien está por comprar uno, y quien instala para otros (familia, local).
- **Promesa en una frase:** «En dos minutos y medio sabrás por qué tu timbre se ciega de noche, qué falla en la instalación y cómo dejarlo bien».
- **Tono:** cómplice, curioso, sin alarmismo. Nada de «te van a robar»; sí «lo que no ves, tu cámara sí».

### 2.2 Gancho (0–5 s)

Reglas: **conflicto visible en el fotograma 0**, condicional («Si…») + giro («…pero…»), una sola idea, ≤ 18 palabras.

| Opción | Texto (beat 1) | Palabras | Por qué |
|---|---|---:|---|
| **A (recomendada)** | «Si tocan tu puerta a medianoche, tu timbre ve quién es… pero solo gracias a esos puntitos rojos.» | 18 | Escenario cotidiano, pasa la regla de «Si…/pero…», el pago (puntitos rojos) queda abierto. |
| B | «Compraste un timbre con cámara y de noche solo graba una mancha blanca. ¿Por qué?» | 15 | Dolor concreto; pregunta que obliga a quedarse. |
| C | «Tu timbre ve todo de día… pero de noche, sin luz, ¿cómo sigue viendo?» | 14 | Curiosidad pura; la más corta. |

**Imagen del fotograma 0 (todas las opciones):** noche, puerta, timbre con el ojo cerrado; llega la silueta del visitante; en el celular, una mancha blanca. Titular enorme, legible: `¿VE QUIÉN TOCA?` (negro) que a los ≈ 3 s pasa a `SE QUEDA CIEGA` (rojo). Primer sonido a los 0,00 s: *ding-dong* (el sonido más reconocible de todo el tema).

**Prueba A/B recomendada:** publicar con A y tener lista una variante B del mismo video para pruebas en otra cuenta o en un re-subido a las 2–3 semanas.

### 2.3 Mapa de retención (una novedad cada 6–8 s, un «wow» cada 25–30 s)

| Zona | Beats | Qué mantiene al espectador | «Wow» / mini-pago |
|---|---|---|---|
| Gancho | 1 | Conflicto + pregunta | Mancha blanca en el celular |
| Revelación | 2–4 | Luz que no ves; el sensor la interpreta | **Rayos IR aparecen en la vista de cámara** (b3) · **cubetas de luz del sensor** (b4) |
| Giro | 5–7 | «De día es al revés»; el clic; el vidrio arruina todo | **Clic del filtro con anillo de onda** (b6) · **neblina blanca tras el vidrio** (b7) |
| Aviso | 8–12 | Ángulo, detección y falsas alarmas | **Zona de detección dibujada** que «rechaza» rama, lluvia y araña (b11–12) |
| Energía | 13–15 | Parpadeo por transformador | **Parpadeo con zumbido** (b14) |
| Guardado y privacidad | 16–18 | «Ver en vivo no basta» | **Clip que se esfuma** (b16) · **cuadro de privacidad** sobre la ventana vecina (b18) |
| Instalación | 19–23 | Micro-consejos con prueba | **Telaraña brillante** (b22) · **el visitante, nítido por fin** (b23) |
| Cierre | 24–27 | Recap + checklist + pregunta | **Tarjeta checklist** (captura de pantalla) |

**Lazos abiertos** (cada uno se cierra después): b1 «solo gracias a esos puntitos» → b2–3; b5 «de día es al revés» → b6; b7 «el vidrio arruina todo» → b8 «dónde ponerla»; b16 «ver en vivo no basta» → b17; b23 «prueba al atardecer» → b27 «ya puedes ver lo que ve tu timbre».

### 2.4 Empaque

- **Título (evitar el actual):** «Ese puntito rojo del timbre NO es un adorno» es casi el mismo patrón del video fuente («…NO están de adorno»). Alternativas: «**Por qué tu timbre se queda ciego de noche (y cómo arreglarlo)**» · «**Tu timbre ve con una luz que tú no ves**» · «**El error de instalación que arruina la cámara de tu timbre**». Las dos primeras mantienen la regla de «sin números» de la fórmula.
- **Primer fotograma / miniatura:** mitad izquierda negra (`LO QUE VES`), mitad derecha gris-verdosa con la cara del visitante (`LO QUE VE`). Dos palabras de texto como máximo: `CIEGO DE NOCHE`, en rojo.
- **Descripción:** primera línea con la palabra de búsqueda («cámara de timbre visión nocturna»), seguida de los 6 consejos clave como lista corta y la **prueba del celular** (ver §4.4).
- **Comentario fijado:** «Haz la prueba: abre la cámara frontal del celular, apunta a tu timbre de noche y cuéntame de qué color ves los puntitos (violeta, blanco, no los ves) y qué modelo tienes».
- **Derivados cortos (de 35–55 s):** (1) *La prueba del celular* · (2) *Por qué tu timbre graba «fantasmas»* (bichos y polvo iluminados por el IR cerca del lente) · (3) *La ventana arruina tu cámara* · (4) *La telaraña que enciende tu alarma*. Cada uno termina remitiendo al video completo.
# Plan de mejora viral — `timbre_ciego_noche` · Parte 2 (§3 guion, §4 creativa, §5 gráfica)

> Continuación de `plan_mejora_viral.md` (§0–§2). Orden completo: parte 1 → 2 → 3 (audio) → 4 (libreto y ejecución).

---

## 3. Guion: reglas de reescritura y precisión técnica

El texto nuevo, beat por beat, está en el **§7 (Libreto maestro, parte 4)**. Aquí van las reglas que lo gobiernan y las correcciones de contenido.

### 3.1 Reglas

1. **Fusionar frases** hasta ≈ 38 en total (hoy 50) y 11–14 palabras por frase. Las frases de 6–8 palabras suenan entrecortadas con TTS.
2. **Un lazo abierto por beat** y cerrarlo en el siguiente o dos más adelante.
3. **«Pero»/giro** en al menos 6–8 puntos del guion (hoy 2,01 % ≈ 9 conectores; la compuerta pide ≥ 1,2 %). No abusar: empezar tres beats seguidos con «Pero» suena a fórmula.
4. **Segunda persona** («tu timbre», «tu puerta») y verbos de acción.
5. **Una regla práctica por beat útil** (altura, orden de pruebas, qué mirar), sin inventar cifras: todo número debe poder verificarse en la ficha técnica del fabricante.
6. **Cada beat termina en una palabra fuerte** (la que dispara el golpe visual y de sonido).
7. **Longitud total ≈ 480–520 palabras** a ≈ 190 WPM ⇒ ≈ 150–160 s con pausas. Si la voz final supera 165 s, recortar los beats 19 y 20 (micrófono y campana), los más prescindibles.

### 3.2 Correcciones de precisión y claridad

| Línea actual | Problema | Corrección propuesta |
|---|---|---|
| b1 «Pega una cajita al timbre…» | «Cajita» no se entiende y el espectador no ha pegado nada: **el timbre es la cámara**. | Gancho A/B/C de §2.2. |
| b2 «dos lámparas diminutas» tras «puntito» (singular) | Singular/plural inconsistente. | «Esos puntitos son lámparas infrarrojas…» |
| b4 «El sensor cuenta luz y no colores» | Impreciso. Los filtros de color del sensor (mosaico RGB) dejan pasar el infrarrojo, así que bajo luz IR los colores se mezclan y solo queda el brillo. | «…los filtros de color del sensor dejan pasar el infrarrojo y los colores se mezclan.» |
| b5 filtro «ámbar» (`filtroAmbar`, `0xffbf66`) | Los filtros de corte IR suelen verse como cristal con reflejo azul-verdoso o violeta; el ámbar no coincide con lo que verá quien abra su cámara. **Verificar con una foto real del módulo.** | Cambiar el mesh a cian-verde translúcido con destello. |
| b9–b10 «la app no reconoce ladrones, solo compara manchas» | Omite el **sensor de calor (PIR)** que usan muchos timbres y la **IA de personas/paquetes** de varios modelos. | «Hay dos formas de enterarse: un sensor de calor o comparar la imagen cuadro tras cuadro. Ninguna sabe quién es; algunos modelos añaden IA para distinguir personas.» |
| b12 «pedir una segunda señal» | Críptico. | «…baja la sensibilidad o activa la detección de personas.» |
| b13 «por dos cables, aunque no estés» | Falta advertencia eléctrica. | Etiqueta en pantalla: **«Apaga el breaker antes de tocar los cables»** y **«Revisa en la caja qué voltaje y potencia pide»**. |
| b15 «el frío se la come antes de avisar» | Dramático e impreciso. | «el frío y las grabaciones constantes la vacían más rápido». |
| b18 «enmascara… atrape el ángulo» | Oscuro. | «usa zonas de privacidad para tapar la ventana del vecino o cualquier rincón ajeno». Etiqueta: **«Revisa las normas de tu localidad sobre grabar a terceros»**. |
| b24 «con lente al escalón, lámparas listas y filtro cambiando» | Frase confusa. | Recapitulación en tres ideas claras (ver §7). |
| b27 «construiste un ojo que ve de noche» | El espectador no construyó nada. | «Felicidades, ya puedes ver lo que tu timbre ve cuando tocan a medianoche.» |

### 3.3 Glosario de pronunciación para TTS (probar y fijar)

| Escribir en el guion | Evitar |
|---|---|
| «infrarrojo» | «IR-cut» (usar «filtro que bloquea el infrarrojo») |
| «sensor de calor» | «PIR» |
| «tarjeta de memoria» | «microSD» |
| «wifi»: probar «guifi» y «wifi»; quedarse con la lectura natural | ambigüedad inglés/español |
| «inteligencia artificial» (primera mención), luego «la IA» | siglas sin contexto |
| «LED»: probar «led»; si se lee mal, «lucecitas» | |

Regla general: **las siglas se evitan en voz y viven en pantalla.**

---

## 4. Dirección creativa

### 4.1 Concepto central: «DOS OJOS»

Todo el video se apoya en una oposición visual que se repite como firma:

- **Ojo humano:** lo que ve una persona en la puerta de noche (oscuro, con luces de la calle).
- **Ojo de la cámara:** lo que ve el timbre (gris-verdoso, con ruido, con los rayos IR iluminando).

| Momento | Uso |
|---|---|
| b1 | Pantalla dividida: izquierda «LO QUE VES» (negro), derecha «LO QUE VE» (mancha blanca). |
| b2–b4 | La vista de cámara «despierta» cuando se encienden los puntitos; los rayos IR (invisibles al ojo humano) aparecen solo en el lado de la cámara. |
| b7, b21, b22 | Cada error se enseña **lado a lado**: izquierda con el error (neblina, borroso, halo), derecha corregido. |
| b23 | La prueba final se ve **a través de la cámara**, a pantalla completa por primera vez: el visitante, nítido. |

Es lo que el espectador va a recordar y lo que se resume en una miniatura.

### 4.2 El timbre como personaje

El timbre ya parece una cara (lente al centro, dos puntitos arriba). Respetando la regla de `ESTILO.md` de «expresión neutra por defecto; emociones solo cuando la narración las señala»:

| Estado | Cuándo | Cómo se dibuja |
|---|---|---|
| Ojo cerrado | b1 (sin luz), b16 (sin grabación) | Párpado que baja sobre el lente |
| Despierto | b2–b4 | Los dos puntitos parpadean y el lente brilla |
| Cegado | b7 (vidrio), b22 (telaraña) | Destello blanco, ojo entrecerrado |
| Mareado | b14 (parpadeo), b21 (vibra) | Líneas de temblor, puntitos que titilan |
| Contento | b25–b27 | Puntitos fijos, pequeño «guiño» final |

Sin boca ni brazos: sigue siendo un objeto.

### 4.3 El visitante de prueba (gag recurrente + premio final)

Una silueta que **vuelve en cada error**:

- b1: llega y queda como mancha blanca.
- b7: detrás del vidrio, convertida en neblina.
- b8: sale del cuadro por abajo (ángulo mal inclinado).
- b11–b12: cruza sin disparar nada (zona bien dibujada) o dispara por una rama (zona mal dibujada).
- b21: sale borrosa por vibración.
- b22: cubierta por el halo de la telaraña.
- b23: **cara reconocible, nítida**, y levanta la mano para saludar. Es el premio emocional.

Cada consejo «arregla» algo que el espectador acaba de ver mal.

### 4.4 Utilidad guardable (lo que se captura y se manda)

1. **Prueba del celular (10 s), en b3 o b22.** *Verificar con tu propio equipo antes de grabar.* Muchos celulares, sobre todo en la cámara frontal, captan parte del infrarrojo: de noche, apuntar la cámara al timbre suele mostrar los puntitos como luz violeta o blanca. Si no se ven, **no significa que fallen**: depende del filtro del celular. Da participación sin prometer lo que no se puede asegurar.
2. **Errores comunes** como pegatinas rojas: *detrás de una ventana · apuntando al cielo · transformador viejo · sin grabación · pegada en placa delgada · lente sucio*.
3. **Tarjeta checklist final (b26–b27), mantenida 2,5–3 s**, con 5 casillas verdes: *Afuera y un poco hacia abajo · Zona de detección dibujada · Energía estable · Grabación (tarjeta o nube) · Prueba al atardecer*. Fondo claro, tipografía ≥ 40 px, sin animaciones que estorben la captura.

### 4.5 Reloj de cielo (día → atardecer → noche)

Un ícono sol/luna en una esquina, o el color del fondo, marca la hora del relato: noche (b1–b4, b6–b7), día (b5), atardecer (b23), noche resuelta (b27). Da continuidad y refuerza «de día / de noche» sin explicarlo. Respetar la compuerta de brillo: **la noche cerrada no pasa de ≈ 25 % del tiempo** (hoy el brillo medio es 0,608; la compuerta pide > 0,55 o < 0,20).

### 4.6 Tono

- Curioso y cómplice; un chiste suave por acto como máximo.
- Evitar el miedo a robos como motor. El motor es «tu cámara puede verlo todo… si la instalas bien».
- Humor visual (el visitante, la telaraña, el mareo del timbre) antes que humor hablado.

---

## 5. Dirección gráfica

### 5.1 Sistema de color con significado

Extender `PALETA_TIMBRE` y pedir que `ESTILO.md` admita **verde y azul solo como énfasis dentro del titular** (hoy permite negro/rojo/blanco).

| Color | Hex | Significado | Dónde |
|---|---|---|---|
| Rojo | `#E5392E` | Falla, peligro, ceguera | Titulares de error, pegatinas, destellos |
| Verde | `#3CAA55` | Solución, correcto | Casillas del checklist, comparaciones «después» |
| Azul | `#1E73BE` | Concepto o dato | Diagramas, rótulos de partes |
| Cian-blanco | `#CFD8FF` (`irLuz`) | **Luz infrarroja** (siempre con trazo discontinuo = «invisible») | Rayos y conos IR |
| Verde grisáceo (propuesta) | fondo `#1F2B26`, luz `#D6EBDD` | Vista de cámara nocturna | Pantalla del celular, mitad «LO QUE VE» |
| Cian-verde (propuesta) | `#4FB6B0` | Filtro de corte IR (sustituye al ámbar) | b5–b6 |
| Navy noche | `#243247` | Noche | Solo b1, b6–b7, inicio de b23 |

### 5.2 Tipografía y subtítulos (reutilizar `subtitulosDinamicos.js` y `anclasPalabras.js` de `cinturon_inercia`)

- **Titular HUD (zona superior 7,5–20 %):** `56 px`, `800`, mayúsculas, **máximo 4 palabras**, una palabra coloreada. El titular **no repite la locución**: nombra el concepto o el veredicto.
- **Subtítulos karaoke:** bloques de 3 palabras, `46–52 px`, peso 800, trazo oscuro de 6 px y sombra suave, en `y ≈ 820–950`. La palabra activa va en una «píldora» `#161616` con texto blanco; las palabras clave llevan el color semántico.
- **Etiquetas 3D:** ≥ 24 px; anclar con `etiquetaSegura`, pero **parametrizar `ANCHO/ALTO`** (hoy fijos en 720/1280).
- **Contador de capítulo:** 5 puntos discretos a `y ≈ 100 px` (VER · AVISAR · ENERGÍA · GUARDAR · INSTALAR). El activo se llena; sin texto en pantalla (los nombres van en la descripción).

### 5.3 Zonas seguras (720×1280)

- Libre arriba ≈ 196 px · abajo ≈ 304 px · derecha ≈ 116 px (valores de `DIRECCION_2D_EDITORIAL.md`).
- **Sujeto principal** en `40–72 %` de la altura; 24 % superior despejado para el titular.
- La **tarjeta checklist** debe quedar íntegra dentro del rectángulo seguro (`x 44–604`, `y 196–800`).

### 5.4 Cámara

Cambiar a **cámara en perspectiva** (`tipoCamara: 'perspectiva'`, FOV 32°–38°) con desenfoque óptico suave (`configurarDesenfoqueOptico`) para obtener paralaje entre porche, timbre y fondo. Con la ortográfica actual, el «movimiento» se limita al zoom.

**Reglas**

1. Un encuadre **distinto** en cada beat y **continuidad**: el final del beat N coincide con el inicio de N+1, salvo en cortes intencionales de acto.
2. Cada plano se mueve con intención: *empuje lento* (1,00 → 1,06 durante el beat), *órbita corta* (≤ 12°), *grúa* o *barrido rápido* con whoosh en las transiciones.
3. **Plano de detalle en los «wow»** (b3, b4, b6, b7, b14, b22): el elemento llena el 60–70 % del cuadro.
4. **Plano general** solo en b1, b8, b17, b24 y b27, para respirar.
5. Golpe de cámara (shake corto) únicamente anclado a un SFX de impacto.
6. Ritmo de planos por beat: `G D D D M D D G M M M M D M M M G M D D D D M G M M G` (G general, M medio, D detalle).

### 5.5 Mundo vivo (pórtico)

Sustituir el fondo liso por un pórtico habitado, siempre cel-shaded:

| Elemento | Detalle | Recurso |
|---|---|---|
| Puerta y marco | Vetas de madera | `libreria/madera.js` (`crearTexturaMadera`) |
| Pared | Estuco procedural con grano | Textura procedural con semilla fija (Mulberry32) |
| Piso y escalón | Baldosa con juntas | Textura procedural |
| Maceta con césped que se mece | Brisa determinista | `libreria/cesped.js` |
| Buzón y paquete en el escalón | Para el consejo de inclinación (b8) | Cajas con textura |
| Insectos orbitando foco y lente | Para b22 y el derivado de «fantasmas» | Esferas pequeñas con órbitas en función de `t` |
| Ventana vecina | Para b7 y b18 | Plano con vidrio semitransparente |
| Cielo con gradiente y sol/luna | Reloj de cielo | Fondo animado por `t` |

Prohibido `Math.random()` y `Date.now()`: toda variación depende de `t` o de una semilla fija.

### 5.6 Efectos de infrarrojo (el corazón gráfico)

1. **Conos y rayos IR** (b2–b3): conos translúcidos cian-blanco con aristas discontinuas; partículas que salen del timbre, rebotan en el visitante y vuelven al lente. Solo visibles en el lado «LO QUE VE».
2. **Vista de cámara en tiempo real** (b1, b3, b23): segunda cámara a un *render target* con *shader* de grises, tinte verdoso, viñeta, grano (semilla por fotograma) y *bloom* en lo brillante. Se proyecta en la pantalla del teléfono y en el recuadro «LO QUE VE». *Alternativa de menor costo:* capa 2D (`capas2d.js`) con filtro de gris + grano sobre un recorte de la escena.
3. **Cubetas de luz del sensor** (b4): rejilla de 8×6 cubetas que reciben gotas; las teselas R/G/B se vuelven transparentes bajo IR hasta que todas las cubetas se llenan igual ⇒ gris. Es la explicación correcta y una imagen muy clara.
4. **Filtro de corte IR** (b5–b6): corte transversal del módulo (cristal → lente → filtro → sensor); un brazo con resorte/bobina (`mecanismos.js`) desliza el filtro; **anillo de onda** al «clic».
5. **Reflejo en vidrio** (b7): el rayo golpea la ventana y regresa; la vista de cámara se llena de neblina (opacidad con curva, no parpadeo).
6. **Zona de detección** (b11): caja que se dibuja con trazo; rama, lluvia y araña llegan como pegatinas y rebotan o disparan alerta según estén dentro o fuera.
7. **Telaraña** (b22): hilos finos que se encienden como halo en la vista de cámara.

### 5.7 Transiciones

- **Entre actos:** *iris de lente* (círculo que cierra y abre como diafragma). Refuerza el concepto «ojo».
- **Dentro de un acto:** alternar `corte-flash`, `deslizar`, `zoom`; nunca la misma tres veces seguidas.
- Cada transición con SFX propio (ver parte 3, §6.4).

### 5.8 Exportación

- Mínimo: renderizar con `pixelRatio ≥ 1.5` y escalar a **1080×1920** con ffmpeg (`scale=1080:1920:flags=lanczos`). Ideal: lienzo nativo 1080×1920 parametrizando `ANCHO`, `ALTO` en `index.html`, `proyecto.json`, `estadoEscena.js` y el motor.
- Mantener 30 fps y render determinista (`t = frame / fps`).
- Revisar que el contorno (1,4 px) se conserve al subir resolución (≈ 2,1 px a 1080).

### 5.9 Cambios de código sugeridos (visual)

| Archivo | Cambio |
|---|---|
| `utileria/plantillaBeat.js` | Dejar de ser plantilla única. Cada `beats/beat_NN.js` define su plano, su movimiento de cámara y sus eventos anclados a palabras. Mantener `reiniciarFrame` y `setFondo` como utilidades. |
| `utileria/estadoEscena.js` | Parametrizar `ANCHO/ALTO`; cambiar `filtroAmbar`; añadir conos IR, personaje del timbre, visitante, ventana y props del pórtico. |
| `utileria/` (nuevos) | `anclasPalabras.js` (generado con `npm run anclas:palabras`), `subtitulosDinamicos.js` y `rutaCamara.js` (portar de `cinturon_inercia`), `mundoVivo.js` (portar y adaptar), `vistaCamaraIR.js`, `personajeTimbre.js`, `tarjetaChecklist.js`. |
| `proyecto.json` | `estado`, `resolucion` y titulares HUD nuevos (≤ 4 palabras). |
# Plan de mejora viral — `timbre_ciego_noche` · Parte 3 (§6 ingeniería de audio)

> Continuación de `plan_mejora_viral_2_guion_creativa_grafica.md`. Todo lo que aquí se afirma sobre el estado actual sale de `scripts/mezcla_pro.mjs`, `scripts/tts_qwen3.py`, `guion.json`, `qa_resultados.json` y `libreria/audio/`. No he escuchado `mezcla.wav`.

---

## 6. Ingeniería de audio

### 6.1 Resumen técnico de lo que hay

| Capa | Estado actual | Efecto |
|---|---|---|
| Voz | Clon Qwen3-TTS 0.6B Base, un beat por vez, `x_vector_only` (sin transcripción de referencia), referencia ≈ 153 WPM | 150,8 WPM, prosodia poco expresiva y ritmo uniforme |
| Cadena de voz | HPF 80 Hz, −2 dB @250, −1 dB @500, +2 dB @3,2 k, shelf +1 dB @9 k, de-esser, compresor 1,8:1, `loudnorm` −16 LUFS por beat | Sólida; margen de mejora pequeño |
| Música | `archivo: null` | No hay música |
| SFX | 95 eventos válidos, 11 sonidos distintos, 27 strings ignorados, todo en bus UI, centrados, sin cola | Plano, repetitivo, subdensidad (32/min) |
| Música/ducking (código) | Ducking −8,5 dB con voz y **+1,5 dB** en los huecos; suavizado: ataque ≈ 35 ms, liberación ≈ 115 ms | Con música activa «bombearía» en cada pausa de 0,4 s |
| Reverb (código) | 4 filtros peine sin pasatodo; solo en el bus de impactos (vacío hoy) | Metálico y sin uso |
| Master | `loudnorm` −14,2 LUFS, TP −1,8 dBTP, `alimiter 0,82` | Correcto, se conserva |

### 6.2 Voz

#### 6.2.1 Identidad de voz (decisión previa)

`narrador_principal.json` declara `archivo: stupy_doo.wav` y el texto de referencia («Tu perro no te entiende…») parece de un video de ese canal. **Si es la voz de otra persona, no la uses para publicar.** Usa una de estas dos vías:

1. **Tu propia voz** (recomendada: es identidad de marca y evita problemas de suplantación).
2. Una voz con licencia explícita para clonación o una voz sintética genérica de un modelo que lo permita.

**Cómo grabar la nueva referencia (12 s, un solo take bueno):**

- Micrófono a 10–15 cm, filtro antipop, cuarto con ropa o cortinas (un clóset sirve), 48 kHz / 24 bits, picos entre −12 y −6 dBFS, sin eco.
- Texto de referencia **fiel al video** (ej.: un tramo de §7), leído a **≈ 190 WPM de voz**, con «sonrisa audible» y énfasis claros. El clon hereda ritmo y energía de la referencia.
- Procesarla con el mismo perfil que `narrador_principal.json` (HPF 70 Hz, ventana de 12 s, −20 LUFS) y guardarla como `libreria/audio/voces/narrador_principal_v2.wav` + `.json`.

#### 6.2.2 Modo de clonación con transcripción

`tts_qwen3.py` entra en `x_vector_only_mode=True` cuando `textoReferencia` está vacío, y hoy `guion.json` trae `"textoReferencia": null`. Poner **la transcripción exacta** de la referencia en `guion.voz.textoReferencia`. Verificar en `salida/timbre_ciego_noche/.tmp_tts_lote.json` que el campo llegue lleno.

#### 6.2.3 Ritmo

- El ritmo viene de la referencia; si aun así queda lento, **estirar el tempo** del beat entre ×1,08 y ×1,15 (ffmpeg `atempo` o `rubberband`, que conserva el tono) **antes** de la cadena de voz. Por encima de ×1,2 aparecen artefactos.
- **No recortar las pausas entre beats a casi cero:** la compuerta `pausa_media` pide 0,37–0,47 s y hoy está en 0,41 (aprobada). Ganar velocidad en la **voz**, no en el silencio.
- Objetivo calibrado (ver parte 4, §8.1): ≈ 190 WPM de voz efectiva ⇒ ≈ 175–185 WPM medido por QA.

#### 6.2.4 Interpretación

El modelo Base no tiene control explícito de emoción; se dirige con **texto y puntuación**:

| Intención | Recurso |
|---|---|
| Suspenso («…pero solo gracias a esos puntitos rojos») | Puntos suspensivos y coma antes del giro |
| Énfasis | Frase corta de remate («Tus ojos casi no ven esa luz, pero el sensor sí.») |
| Pregunta final (b27) | Signos de interrogación y frase corta |
| Cifras o etiquetas | Evitar; viven en pantalla |

**Tomas múltiples** para b1, b6, b14 y b27: generar 3 variantes cambiando mínimamente la puntuación (la caché de audio usa un *hash* del texto) y elegir a oído.

#### 6.2.5 Control de artefactos (revisar por beat)

- Primeros y últimos 40 ms sin clics (el fade actual de 4 ms puede subirse a 8–10 ms).
- Sibilancia en «s/z» (el de-esser actual está en 0,35): revisar b4, b17, b22.
- Finales cortados o respiraciones raras: regenerar ese beat.
- Comparar el nivel entre beats contiguos; diferencias > 1,5 LU se corrigen con `gananciaVozDb` por beat.

#### 6.2.6 Cadena de voz (ajustes)

| Etapa | Hoy | Propuesta |
|---|---|---|
| HPF | 80 Hz | = |
| EQ | −2 dB @250 · −1 dB @500 · +2 dB @3,2 k · +1 dB shelf @9 k | = (revisar +1 dB @6 k si suena «apagada» en altavoz de celular) |
| De-esser | `i=0.35 f=0.5` | Probar `i=0.45` en beats con sibilancia |
| Compresor | 1,8:1, umbral −20 dB | 2,5:1, umbral −22 dB, ataque 8 ms, liberación 90 ms |
| Saturación | — | Opcional: *soft clip* muy leve (≈ 3 %) para «presencia» en altavoz pequeño |
| Normalización por beat | −16 LUFS | = más `gananciaVozDb`: gancho +1 dB, giros (b7, b14, b16) +0,5 dB, cierre −0,5 dB |

### 6.3 Música: arco «Noche → Luz»

Crear **una pista 100 % original** (`musica_timbre_v1.wav`), estéreo 48 kHz, 112–118 BPM, bucle limpio. Usar `scripts/generar_fondo_adictivo.py` como base de síntesis. **No usar `stupy_doo_audio_1/2_original.wav`** para publicar. Registrarla en `libreria/audio/catalogo.json` y apuntar `guion.musica` a ella (hoy `archivo: null`).

| Beats | Sección | Instrumentación | Detalle de mezcla |
|---|---|---|---|
| b1 | Gancho | Casi silencio: *ding-dong* → latido grave → pad oscuro | Música apenas audible; entra con «puntitos rojos» |
| b2–b4 | Curiosidad | Pad con filtro paso-bajo ≈ 1,2 kHz + «ping» tipo sonar cada 2 compases | Cada ping cae en un rayo IR |
| b5–b6 | Giro | El filtro se **abre** (1,2 → 6 kHz en 1 compás) al «clic»; entra bajo + hi-hat suave | El clic de b6 es el primer tiempo fuerte |
| b7 | Caída | El groove se corta 1 compás (glitch) | Va con la neblina |
| b8–b12 | Utilidad | Groove ligero, *pluck* o marimba, «ticks» | Los ticks acompañan el trazo de la zona |
| b13–b15 | Tensión baja | Sub + pulso; en b14 el pulso se *gatea* a 8–14 Hz con el parpadeo | |
| b16–b18 | Seriedad | Piano o pad, groove reducido | Lo importante: guardado y privacidad |
| b19–b22 | Ligereza | Groove completo con pequeños *fills* por consejo | |
| b23 | Construcción | *Riser* de 6–8 s hacia el *reveal* de la cara | `bomba_riser_hit` en el pico |
| b24–b26 | Triunfo | Groove completo, más brillo | |
| b27 | Resolución | Acorde mayor y *ding-dong* **ascendente** | Fade-out 1,2 s (ya existe en el mezclador) |

**Nivel:** música ≈ **20 dB (±2) por debajo de la voz** mientras habla; en pausas y transiciones sube **hasta ≈ 10–12 dB** por debajo; los picos de *riser* no tapan nunca la voz. Calibrar a oído y midiendo con `ebur128`.

### 6.4 Diseño de efectos de sonido

#### 6.4.1 Principios

1. **Cada SFX responde a un evento visual o a una palabra.** Nada «porque sí».
2. **Tres niveles por beat:** *Hero* (1 por beat; el golpe que da sentido), *Soporte* (0–2) y *Micro* (0–2: ticks de subtítulo, pops de etiqueta).
3. **Variedad:** ≥ 25 sonidos distintos (hoy 11) y 2–3 variantes por sonido repetible (el mezclador ya aplica variación de tono `0, ±1,5, ±3` semitonos; añadir además variantes de muestra).
4. **Sin repetición exacta en menos de 1,5 s.**
5. **Silencio como recurso:** hueco de 350 ms (todo cae −30 dB, queda un sub de 55 Hz) en los instantes «se queda ciega» (b1), «neblina» (b7) y «sin grabación» (b16).
6. **Densidad:** 45–50 SFX/min (≈ 120–130 eventos) **de los cuales ≈ 40 % son micro** a −24 dB; la compuerta pide 36,8–66,4 y `ESTILO.md` pide «cero saturación».

#### 6.4.2 Reasignación de la biblioteca existente (38 sonidos)

| Sonido | Uso nuevo | Clase |
|---|---|---|
| `click_ui` | **Solo micro**: ticks de subtítulo y etiquetas (−24 dB). Hoy se usa ≈ 25 veces como hero. | `ui` |
| `pop_titulo` | Aparición de titular, solo en la primera de cada acto | `ui` |
| `whoosh_entrada`, `whoosh_corto` | Transiciones y barridos; pan según la dirección del movimiento | `movimiento` |
| `alerta_ping` | Notificación del celular y detección (b9–b12) | `ui` |
| `glitch_error` | Neblina (b7), parpadeo (b14), «sin grabación» (b16) | `ui` |
| `impacto_suave` | Golpes de cámara y casillas del checklist | `impacto` |
| `sello_goma` | Sellos «ZONA», «PRIVADO», «OK» | `sello` |
| `encaje_pvc` | Tarjeta de memoria, soporte, cables | `impacto` |
| `apriete_tuerca` | b21 | `metal` |
| `clank_metal` | Capa del clic del filtro (b6) | `metal` |
| `solari_flip` | Rótulo DÍA ↔ NOCHE (b6) y contador de capítulo | `ui` |
| `tictac_reloj` | Espera del atardecer (b23) | `ui` |
| `latido_grave` | Gancho (b1) y «ciega» (b16) | `bomba` |
| `succion_vacio` | Capa grave del encendido IR | `movimiento` |
| `aire_ventilacion` | Viento (b19) o cama de ambiente | `ambiente` |
| `bomba_riser_hit` | *Build* a b23 y cambios de acto | `bomba` |
| `cierre_feliz` | **Solo** b27 (y un fragmento en b25) | `ui` |
| `anillo_tintineo` | Probar como base del timbre; si no convence, generar `timbre_ding_dong` | `ui` |

#### 6.4.3 SFX nuevos a generar (`scripts/generar_sfx_base.mjs` o síntesis propia)

| Nombre | Receta de síntesis | Se usa en |
|---|---|---|
| `timbre_ding_dong` / `timbre_ding_dong_arriba` | Dos notas senoidales con armónicos, decaimiento ≈ 0,8 s; melodía original (no copiar tonos conocidos). La versión «arriba» sube un tercio | b1 y b27 (marca sonora) |
| `ir_encender` | Barrido senoidal 2,5 → 14 kHz en 0,5 s que **se desvanece hasta el silencio** + 30 ms de ruido rosa paso-alto | b2–b3: «la luz que no oyes ni ves» |
| `ircut_clic` | Doble transitorio: golpe 1,8 kHz (6 ms) + «clac» metálico 3,5 kHz (25 ms) + cuerpo 180 Hz (40 ms) | b6 (capa con `clank_metal`) |
| `modo_noche` | Descenso 880 → 220 Hz en 0,25 s con *bit-crush* leve | b6 |
| `ruido_sensor` (cama) | Ruido blanco filtrado 1–6 kHz con modulación lenta, ≈ −34 dB, bucle de 8 s | Cualquier plano en «vista de cámara» |
| `zumbido_trafo` | 60 Hz + armónicos 120/180/240 Hz con modulación de amplitud | b13 |
| `parpadeo_electrico` | Ráfagas de zumbido con compuerta a 8–14 Hz + crepitación | b14 |
| `noti_celular` | Dos notas 1,2 → 1,6 kHz con campana corta (distinta a tonos de marcas) | b9–b12 |
| `golpe_vidrio` | Transitorio 4 kHz + resonancia 900 Hz de 120 ms | b7, b22 |
| `viento_leve` | Ruido rosa paso-banda 300–1200 Hz con envolvente lenta | b19, ambiente |
| `grillos_noche` | Ráfagas AM de 4,3 kHz a 12–16 Hz con *jitter* determinista | Ambiente de noche |
| `lluvia_ligera` | Ruido blanco filtrado + gotas con semilla fija | b12 |
| `polilla_aleteo` | Ruido paso-banda 1–3 kHz modulado a 28 Hz, 0,4 s | b22 |
| `parpadeo_ojo` | «Bloop» 300 → 150 Hz (80 ms) + clic suave | Párpado del timbre |
| `trazo_zona` | 4 *ticks* ascendentes 1,5 → 2,4 kHz en 0,3 s | b11 |
| `reja_rechazo` | «Bonk» sutil: 150 Hz + 900 Hz, 90 ms | b11–b12 (rama y lluvia rebotan) |
| `pegatina_slap` | Golpe breve con cola corta | Pegatinas rojas |
| `check_ok` | Pip 880 → 1320 Hz de 120 ms; subir el tono en cada casilla | Checklist |

#### 6.4.4 Sonificar lo invisible

El mensaje del video es «una luz que no se ve». La metáfora sonora es `ir_encender`: **un tono agudo que sube y desaparece**. Cada vez que se encienda el IR en pantalla, el espectador lo oye «subir hasta donde ya no se oye». Variación sutil en b3, b22 y b23 para que no se vuelva rutina.

#### 6.4.5 Ambientes

| Escena | Ambiente | Nivel |
|---|---|---|
| Noche | `grillos_noche` + `viento_leve` | ≈ −34 dB bajo voz |
| Día (b5) | Cielo con brisa suave (`viento_leve`) | ≈ −36 dB |
| Vista de cámara | `ruido_sensor` | ≈ −34 dB, con *crossfade* de 400 ms |
| b27 | Todo se desvanece hasta *ding-dong* ascendente | |

### 6.5 Sincronía: ancla de palabras en lugar de «progreso del beat»

Hoy cada SFX usa `enProgreso` (porcentaje del beat, que incluye las pausas) o `enSeg`. Eso desalinea el golpe del instante exacto de la palabra.

1. Generar tiempos por palabra: `npm run anclas:palabras -- --proyecto=timbre_ciego_noche` (crea `utileria/anclasPalabras.js` con `faster_whisper`).
2. En `guion.json`, referir **la palabra** y no el porcentaje. Formato propuesto (el mezclador debe aprender a resolverlo; ver P2 en §6.7):

```json
{
  "id": "beat_06",
  "texto": "Al oscurecer, un motorcito aparta ese filtro: ese clic que a veces oyes es la cámara pasando a modo noche.",
  "pausaPreSeg": 0.03,
  "pausaPostSeg": 0.36,
  "duracionMinSeg": 2.4,
  "sfx": [
    { "nombre": "solari_flip",   "ancla": "oscurecer", "clase": "ui",         "pan":  0.00, "volumenDb": -10 },
    { "nombre": "clank_metal",   "ancla": "aparta",    "clase": "metal",      "pan":  0.20, "volumenDb":  -9 },
    { "nombre": "ircut_clic",    "ancla": "clic",      "clase": "impacto",    "pan":  0.25, "volumenDb":  -6 },
    { "nombre": "modo_noche",    "ancla": "noche",     "clase": "movimiento", "pan":  0.00, "volumenDb":  -8 },
    { "nombre": "click_ui",      "ancla": "motorcito", "clase": "ui",         "pan": -0.20, "volumenDb": -16 }
  ]
}
```

*Cálculo del nivel efectivo (según el código actual):* `volumenDb − 4,5 dB`, y **−4 dB extra** si la clase es `ui`, `letra` o `movimiento` y suena sobre la voz.

### 6.6 Mezcla

**Buses:** Voz · Música · SFX hero (`impacto`, `metal`, `sello`, `bomba`) · SFX UI/micro · SFX movimiento · Ambiente · Master.

| Aspecto | Regla |
|---|---|
| Panorama | Voz en el centro; SFX hero con pan ±0,25 según la posición en pantalla (el timbre está a la derecha, el celular a la izquierda); ambiente ancho |
| Ecualización | SFX con HPF a 120 Hz; micro con LPF a 9 kHz; **música −3 dB en 2–4 kHz** mientras habla la voz (hueco de presencia) |
| Subgraves | Solo en 3 golpes (b7, b23, b27). Los celulares casi no reproducen < 150 Hz: dar «peso» con armónicos de 150–300 Hz |
| Reverb | Cola corta (≈ 0,35 s, *pre-delay* 12 ms) **solo** en SFX hero y en b27, retorno −20 dB. Voz seca |
| Dinámica | Liberación de la música ≈ 0,5 s (no 0,115 s); en los huecos entre frases la música sube **−1 dB** (no +1,5) |
| Master | −14 LUFS integrado · TP ≤ −1,5 dBTP · LRA 5–7 LU · *short-term* ≤ −10 LUFS · reducción del limitador ≤ 2 dB |

### 6.7 Parches sugeridos a `scripts/mezcla_pro.mjs`

| # | Cambio | Motivo |
|---|---|---|
| P1 | Normalizar `sfx`: si un elemento es un `string`, convertirlo a `{nombre}`; **avisar por consola** cuando `nombre` no exista en la biblioteca | Hoy se pierden en silencio 27 entradas |
| P2 | Soportar `ancla` (palabra) → `enSeg` usando `anclasPalabras.js`; mantener `enSeg` y `enProgreso` como respaldo | Sincronía real con la palabra |
| P3 | Diccionario `nombre → clase` por defecto (tabla de §6.4.2) | Hoy todo cae en bus UI |
| P4 | Música: huecos `+1,5 dB → −1 dB`; coeficiente de liberación `0,00018 → 0,00004` (≈ 0,5 s) | Evitar bombeo |
| P5 | Reverb: sustituir la red de peines por peines + pasatodos, o convolución con `afir`, y mandar solo SFX hero | Menos metálico |
| P6 | Ducking de `impacto` bajo voz: de 0 a −2 dB | Que un golpe no tape una palabra |
| P7 | Evento global `hueco` (duck del máster −30 dB, 350 ms, rampas de 30 ms) | Silencio dramático |
| P8 | Bus de ambiente con *crossfades* por beat | Noche/día/cámara |
| P9 | `gananciaVozDb` por beat | Énfasis del gancho y los giros |
| P10 | Exportar además una pista de verificación **mono + paso-banda 200 Hz–6 kHz** | Simular altavoz de celular |

### 6.8 Control de calidad de escucha

1. **Altavoz del celular al 50 %:** no se pierde ninguna palabra, sobre todo en b4, b11 y b17.
2. **Audífonos:** nada fatiga en los 3 picos (b7, b23, b27); sin siseos en la voz.
3. **Mono:** la voz y los SFX hero no cambian más de 3 dB al sumar L+R.
4. **Con el sonido apagado:** los subtítulos y titulares cuentan la historia completa.
5. **Medición:** `ebur128` del mezclador debe dar −14 ±0,5 LUFS y TP ≤ −1,5 dBTP.
6. **Comparar con un video de referencia** (el video fuente del TOP o `cpccs_verdad_oculta_2026`, que aprobó 15/15) a igual volumen de reproducción.
# Plan de mejora viral — `timbre_ciego_noche` · Parte 4 (§7 libreto, §8 ejecución, §9 métricas, §10 riesgos)

> Continuación de `plan_mejora_viral_3_audio.md`. Los textos de voz de este libreto **sustituyen** al `guion.json` actual. Las cuentas de palabras son aproximadas: la cifra definitiva la da `auditoria_qa.mjs` tras generar el audio.

---

## 7. Libreto maestro, beat por beat

**Convenciones:** `G/M/D` = plano general / medio / detalle. «Hero», «soporte» y «micro» según §6.4.1. Los beats mantienen sus `id` (`beat_01` … `beat_27`). Los titulares HUD son ≤ 4 palabras y **no repiten la voz**.

**Resumen del texto:** ≈ 495 palabras · ≈ 35 frases · ≈ 14 palabras por frase · ≥ 8 giros («pero»).

### Acto 1 — VER DE NOCHE (capítulo 1)

#### Beat 01 · G · gancho
- **Voz:** «Si tocan a medianoche, tu timbre ve quién es… pero solo gracias a esos puntitos.» *(15 palabras; reemplaza a la opción A del §2.2 para entrar holgadamente en 3,2–6,9 s)*
- **Titular:** `¿VE QUIÉN TOCA?` (negro) → `SE QUEDA CIEGA` (rojo, ≈ 60 %).
- **Visual:** fotograma 0 = pantalla dividida «LO QUE VES / LO QUE VE». Noche, timbre con el ojo cerrado, el celular muestra una mancha blanca; llega la silueta del visitante. Al decir «puntitos», los dos LED rojos se encienden.
- **Cámara:** G, empuje lento 1,00 → 1,05; termina en plano medio del timbre (inicio de b2).
- **Audio:** 0,00 s `timbre_ding_dong` (hero) · 0,3 s `latido_grave` (soporte, bajo) · en la «mancha»: `glitch_error` + **hueco 350 ms** · ancla «puntitos»: primer `ir_encender` suave. Música: casi nada; el pad entra en «puntitos».

#### Beat 02 · M→D
- **Voz:** «Esos puntitos son lámparas infrarrojas que se encienden solas al oscurecer. Tus ojos casi no ven esa luz, pero el sensor sí.»
- **Titular:** `LUZ QUE NO VES` (blanco).
- **Visual:** primer plano de las lámparas; al encenderse aparecen **conos IR discontinuos solo en «LO QUE VE»**; en el lado humano solo hay dos puntos rojos tenues. Ícono de ojo humano tachado frente a ojo de cámara.
- **Cámara:** D, órbita de 8° y empuje a 1,3.
- **Audio:** `ir_encender` en «encienden» (hero) · `parpadeo_ojo` en «solas» · entra la cama `ruido_sensor` al pasar a vista de cámara.

#### Beat 03 · D
- **Voz:** «Esa luz rebota en todo lo que hay frente a la puerta y vuelve convertida en imagen.»
- **Titular:** `LA LUZ REBOTA` (blanco).
- **Visual:** partículas IR salen del timbre, golpean al visitante, el escalón y la maceta, y vuelven al lente; en el celular la imagen gris-verdosa se «revela» progresivamente.
- **Cámara:** D, *dolly-in* sobre el lente (zoom 1,3 → 1,6) con *rack focus* del timbre al visitante.
- **Audio:** `succion_vacio` (soporte grave) · un `click_ui` micro por rebote, con tono creciente · el «ping» de sonar de la música cae en cada rebote.

#### Beat 04 · D
- **Voz:** «Por eso sale en grises. Los filtros de color del sensor dejan pasar el infrarrojo y los colores se mezclan.»
- **Titular:** `SOLO QUEDA EL BRILLO` (blanco).
- **Visual:** **cubetas de luz**: rejilla de 8×6; las teselas R/G/B se vuelven transparentes y todas las cubetas se llenan por igual; la imagen pasa de color a gris.
- **Cámara:** D, casi cenital (≈ 20°), empuje 1,0 → 1,06; el sensor ocupa 60–70 % del cuadro.
- **Audio:** `pop_titulo` (hero, primera del acto 1) · cascada de `click_ui` micro con tono ascendente · `sello_goma` cuando todo queda gris.

#### Beat 05 · M
- **Voz:** «Pero de día ese infrarrojo estorba y tiñe todo de rosado, así que un filtro lo bloquea.»
- **Titular:** `DE DÍA, AL REVÉS` (negro, «REVÉS» en rojo).
- **Visual:** el reloj de cielo pasa a día. Lado a lado: sin filtro (pasto rosado) y con filtro cian-verde (pasto verde); el filtro se desliza frente al sensor (corte transversal).
- **Cámara:** M, *travelling* lateral de ≈ 0,3 unidades.
- **Audio:** `whoosh_entrada` al cambiar a día · ambiente `viento_leve` · `glitch_error` leve en «rosado» · `clank_metal` + `encaje_pvc` en «bloquea» (hero).

#### Beat 06 · D
- **Voz:** «Al oscurecer, un motorcito aparta ese filtro: el clic que a veces oyes es la cámara pasando a modo noche.»
- **Titular:** `MODO DÍA` → `MODO NOCHE` (existente).
- **Visual:** corte transversal; un brazo con bobina/resorte desliza el filtro; **anillo de onda** en el clic; el cielo pasa a noche; el rótulo DÍA→NOCHE gira como *flip*.
- **Cámara:** D, órbita 12° con empuje; *shake* corto exactamente en el clic.
- **Audio:** ver el JSON de ejemplo del §6.5 (`solari_flip`, `clank_metal`, `ircut_clic` hero, `modo_noche`). Música: el filtro se abre y el clic es el primer tiempo fuerte.

#### Beat 07 · D
- **Voz:** «Pero si la pones detrás de una ventana, esa luz rebota en el vidrio. La imagen se llena de neblina.»
- **Titular:** `EL VIDRIO LO ARRUINA` (rojo).
- **Visual:** lado a lado. Izquierda: detrás de la ventana, el rayo golpea el vidrio y regresa; neblina blanca (opacidad con curva); el visitante queda como neblina; timbre «cegado». Derecha: lente al aire libre, imagen nítida.
- **Cámara:** D, 3/4 con la ventana en primer plano y *rack focus* del vidrio al lente; *shake* breve al impacto.
- **Audio:** `golpe_vidrio` (hero) en «vidrio» · `glitch_error` + **hueco 350 ms** en «neblina» · `impacto_suave` grave de retorno. Música: se corta un compás.

#### Beat 08 · G
- **Voz:** «Mejor afuera, a la altura del pecho y un poco inclinada hacia abajo, para ver caras y paquetes.»
- **Titular:** `AFUERA Y HACIA ABAJO` (negro).
- **Visual:** vista lateral con conos de visión. Mal inclinada: el cono muestra el cielo y el visitante sale por abajo (rojo, tachado). Bien inclinada: cara y paquete dentro del cono (verde). Etiqueta «A LA ALTURA DEL PECHO».
- **Cámara:** G lateral, grúa de baja a media.
- **Audio:** `whoosh_corto` con pan según la inclinación · `check_ok` en «caras y paquetes».

### Acto 2 — AVISAR (capítulo 2)

#### Beat 09 · M
- **Voz:** «Para avisarte hay dos formas: un sensor de calor, o comparar la imagen cuadro tras cuadro.»
- **Titular:** `DOS FORMAS DE AVISAR` (negro).
- **Visual:** mitad izquierda: ondas de calor que un «ojo de calor» detecta; mitad derecha: dos cuadros A/B con la diferencia resaltada. La notificación llega al celular.
- **Cámara:** M, *travelling* de izquierda a derecha entre las dos mitades.
- **Audio:** `noti_celular` (hero, al llegar la notificación) · `tictac_reloj` micro por cada «cuadro».

#### Beat 10 · M
- **Voz:** «Ninguna sabe quién es: solo detectan cambios, y algunos modelos añaden IA para distinguir personas.»
- **Titular:** `SOLO VE CAMBIOS` (negro).
- **Visual:** sobre el visitante aparece «?» en ambos métodos; un tercer panel «IA» muestra recuadros PERSONA / PAQUETE / ANIMAL rotulados «EJEMPLO ILUSTRATIVO».
- **Cámara:** M, empuje 1,0 → 1,06.
- **Audio:** `alerta_ping` suave (hero) · `pop_titulo` micro en cada recuadro.

#### Beat 11 · M
- **Voz:** «Pero una rama movida por el viento también dispara alertas. Dibuja una zona sobre tu entrada y deja fuera la calle.»
- **Titular:** `DIBUJA TU ZONA` («ZONA» en verde).
- **Visual:** primero la zona es todo el cuadro: la rama dispara tres alertas rojas. Luego se dibuja una caja sobre la entrada (trazo animado) y la rama queda fuera (se pone gris). El visitante cruza dentro: alerta verde.
- **Cámara:** M, casi cenital a 30° con giro lento.
- **Audio:** 3 × `alerta_ping` (cada vez más agudo) · `trazo_zona` al dibujar · `sello_goma` en «zona» · `reja_rechazo` cuando la rama queda fuera.

#### Beat 12 · M
- **Voz:** «Si aun así saltan alertas por lluvia o arañas, baja la sensibilidad o activa la detección de personas.»
- **Titular:** `MENOS FALSAS ALARMAS` (negro).
- **Visual:** pegatinas «LLUVIA» y «ARAÑA» rebotan en la zona; un deslizador «SENSIBILIDAD» baja; un interruptor «PERSONAS» pasa a verde.
- **Cámara:** M, el celular en primer plano con *rack focus* al deslizador.
- **Audio:** `lluvia_ligera` breve · 2 × `reja_rechazo` · `click_ui` micro del deslizador · `check_ok` en el interruptor.

### Acto 3 — ENERGÍA (capítulo 3)

#### Beat 13 · D
- **Voz:** «Para funcionar, la cámara necesita energía constante: llega por los dos cables del timbre, desde un pequeño transformador.»
- **Titular:** `ENERGÍA POR DOS CABLES` (negro).
- **Visual:** corte de pared: los cables salen del transformador y llegan al timbre; un pulso de energía los recorre. **Avisos fijos:** «APAGA EL BREAKER ANTES DE TOCAR CABLES» y «REVISA EL VOLTAJE QUE PIDE TU MODELO» (≥ 24 px, en zona segura).
- **Cámara:** D, *travelling* siguiendo el cable desde el transformador al timbre.
- **Audio:** cama `zumbido_trafo` (soporte) · `encaje_pvc` (hero) en la conexión · `click_ui` micro por pulso.

#### Beat 14 · D
- **Voz:** «Pero si el transformador es viejo, al encenderse las lámparas el voltaje cae. La imagen parpadea y se reinicia.»
- **Titular:** `TRANSFORMADOR DÉBIL` (rojo).
- **Visual:** medidor de aguja que cae cuando los IR se encienden; la imagen parpadea (función de `t`, p. ej. `sin(t·18)`, sin aleatoriedad); timbre «mareado»; el celular muestra «REINICIANDO…».
- **Cámara:** D, *handheld* determinista leve + *shake* en cada parpadeo.
- **Audio:** `parpadeo_electrico` (hero) **con la misma compuerta temporal que el parpadeo visual** · `glitch_error` en «reinicia» · la música se *gatea* a 8–14 Hz.

#### Beat 15 · M
- **Voz:** «Y si es de batería, el frío y las grabaciones constantes la vacían mucho más rápido.»
- **Titular:** `BATERÍA, FRÍO Y GRABACIONES` (negro).
- **Visual:** batería cuyo indicador baja, ícono de frío y barras de «eventos» que se acumulan, sin cifras (rotulado «EJEMPLO ILUSTRATIVO»).
- **Cámara:** M, empuje 1,0 → 1,05.
- **Audio:** `alerta_ping` descendente · `hielo_crujir` suave en «frío» · `tictac_reloj` micro.

### Acto 4 — GUARDAR (capítulo 4)

#### Beat 16 · M
- **Voz:** «Pero ver en vivo no basta: sin grabación, lo que pasa mientras no miras desaparece para siempre.»
- **Titular:** `SIN GRABACIÓN, NADA` (rojo).
- **Visual:** el visitante deja un paquete; en el celular el clip «se esfuma» en píxeles al cerrar la app; icono REC tachado; timbre con el ojo cerrado 0,3 s.
- **Cámara:** M, celular en mano → corte al timbre.
- **Audio:** `latido_grave` + **hueco 350 ms** en «desaparece» · `glitch_error` en el esfumado · `pegatina_slap` al tachar REC.

#### Beat 17 · G
- **Voz:** «Con tarjeta de memoria guardas clips aunque falle el wifi. Con nube los respaldas fuera de casa, pero dependes de internet.»
- **Titular:** `TARJETA O NUBE` (negro).
- **Visual:** dos recorridos paralelos: tarjeta (encaja en la ranura, wifi tachado pero sigue guardando) y nube (el clip sube con una barra; sin red, se detiene).
- **Cámara:** G, dividido en dos mitades, paneo de izquierda a derecha.
- **Audio:** `encaje_pvc` (hero) · `check_ok` · `whoosh_corto` ascendente (subida a la nube) · `noti_celular`.

#### Beat 18 · M
- **Voz:** «Antes de fijarla, usa zonas de privacidad para tapar la ventana del vecino o cualquier rincón ajeno.»
- **Titular:** `PRIVACIDAD PRIMERO` (negro).
- **Visual:** vista de cámara con la ventana del vecino; un recuadro la cubre con pixelado. Aviso: «REVISA LAS NORMAS DE TU LOCALIDAD SOBRE GRABAR A TERCEROS».
- **Cámara:** M, punto de vista de la cámara con *rack focus* al recuadro.
- **Audio:** `sello_goma` (hero) en «tapar» · `trazo_zona` al dibujar · `check_ok`.

### Acto 5 — INSTALAR BIEN (capítulo 5)

#### Beat 19 · D *(recorte opcional si la voz pasa de 165 s)*
- **Voz:** «El micrófono también cuenta: si el viento le pega directo, el audio se arruina; busca un lugar protegido.»
- **Titular:** `EL VIENTO ARRUINA EL AUDIO` (negro).
- **Visual:** onda de audio sucia con ráfagas vs. onda limpia cuando el timbre queda en un rincón protegido o con cubierta antiviento.
- **Cámara:** D, plano del orificio del micrófono y *travelling* al rincón protegido.
- **Audio:** `viento_leve` sube y baja (hero ambiental) · al proteger, silencio suave + `check_ok`.

#### Beat 20 · D *(recorte opcional)*
- **Voz:** «Si tu timbre suena con campana mecánica, quizá necesites un adaptador, o el martillo nunca golpeará.»
- **Titular:** `ADAPTADOR PARA CAMPANA` (negro).
- **Visual:** corte de la campana: sin adaptador el martillo no se mueve; con adaptador golpea y la onda sale.
- **Cámara:** D, corte transversal.
- **Audio:** `impacto_suave` (hero) · `timbre_ding_dong` al golpear.

#### Beat 21 · D
- **Voz:** «Atorníllalo a una base firme, no a una placa delgada. Si vibra con cada portazo, la imagen sale temblorosa.»
- **Titular:** `BASE FIRME` («FIRME» en verde).
- **Visual:** lado a lado. Placa delgada: vibra con el portazo y el visitante sale borroso. Base firme con tornillos: todo estable y nítido.
- **Cámara:** D, empuje; *shake* en el portazo.
- **Audio:** 2 × `apriete_tuerca` (hero) · portazo con `impacto_suave` grave · `glitch_error` leve en lo borroso.

#### Beat 22 · D
- **Voz:** «Limpia el lente de vez en cuando: una telaraña mínima se ilumina como halo blanco con los infrarrojos.»
- **Titular:** `LIMPIA EL LENTE` (negro).
- **Visual:** a luz de día la telaraña casi no se ve; en la vista IR se enciende como halo; polillas orbitan; un paño limpia y el halo desaparece. **Tarjeta de 2,5 s: «PRUEBA: APUNTA LA CÁMARA DE TU CELULAR AL TIMBRE DE NOCHE»** (§4.4).
- **Cámara:** D macro sobre el lente, empuje 1,5 → 1,9.
- **Audio:** `polilla_aleteo` · variación de `ir_encender` · `barrido_papel` para el paño · `check_ok`.

#### Beat 23 · M → vista de cámara a pantalla completa
- **Voz:** «Y pruébalo al atardecer: que alguien se acerque, se detenga y se aleje, y mira si su cara se distingue.»
- **Titular:** `PRUÉBALO AL ATARDECER` (blanco).
- **Visual:** el reloj de cielo pasa de atardecer a noche. El visitante se acerca, se detiene y se aleja; **por primera vez la vista de cámara llena el cuadro**: la cara se distingue con nitidez y el visitante saluda. Sin texto durante el *reveal* (≈ 0,8 s).
- **Cámara:** M → vista de cámara a pantalla completa.
- **Audio:** `tictac_reloj` (bajo) + `bomba_riser_hit` (*riser* de 6–8 s) · 3 pasos con `impacto_suave` (micro) · en el *reveal*, golpe grave y `check_ok`. Música: pico.

### Acto 6 — CIERRE

#### Beat 24 · G
- **Voz:** «Entonces, para ver bien de noche: sin vidrio delante, un poco inclinada, energía estable y la zona bien dibujada.»
- **Titular:** `ASÍ SE VE BIEN` (negro).
- **Visual:** timbre contento; 4 íconos en fila se encienden en verde (*vidrio, ángulo, energía, zona*); porche limpio con visitante nítido.
- **Cámara:** G, grúa de baja a alta y retroceso.
- **Audio:** `pop_titulo` (hero) · 4 × `check_ok` con tono ascendente.

#### Beat 25 · M
- **Voz:** «Y para no depender de la suerte: graba en tarjeta o nube y cuida la privacidad.»
- **Titular:** `NO DEPENDAS DE LA SUERTE` (negro).
- **Visual:** una moneda gira y cae; se tacha con un sello; aparecen los íconos de tarjeta, nube y escudo.
- **Cámara:** M.
- **Audio:** `moneda_cae` (hero) en «suerte» · `sello_goma` al tacharla · fragmento breve de `cierre_feliz`.

#### Beat 26 · M→G
- **Voz:** «El mismo truco sirve para un garaje o un patio: ilumina con infrarrojo, decide qué vigilar y guarda lo importante.»
- **Titular:** `ILUMINA, DECIDE, GUARDA` (negro).
- **Visual:** dos escenas rápidas (garaje, patio) con el mismo timbre; luego se arma la **tarjeta checklist** de 5 casillas verdes (§4.4), que quedará en pantalla hasta la mitad de b27.
- **Cámara:** M a G, cortes de ≈ 1,2 s.
- **Audio:** 2 × `whoosh_entrada` entre escenas · 5 × `check_ok` al marcar casillas.

#### Beat 27 · G · cierre y *loop*
- **Voz:** «Felicidades, ya puedes ver lo que tu timbre ve cuando tocan a medianoche. ¿Cuál de estos errores tenía el tuyo?»
- **Titular:** `¿CUÁL ERA EL TUYO?` (rojo → blanco).
- **Visual:** la tarjeta checklist se mantiene 2,5–3 s y baja; plano general del porche de noche con el timbre contento; el visitante toca y el ojo se enciende. **El último fotograma coincide con el primero de b1 sin la mancha** (reproducción en bucle).
- **Cámara:** G, retroceso lento hasta el encuadre inicial de b1.
- **Audio:** `timbre_ding_dong_arriba` (hero) · `cierre_feliz` · la música resuelve en mayor · fade-out de 1,2 s · ambiente de noche.

---

## 8. Ejecución

### 8.1 Calibración de metas (**reemplaza** la tabla de §0 y el punto 7 de §3.1)

La compuerta de WPM del QA se calcula como **palabras ÷ duración total**, pausas incluidas (0,41 s medias × 27 beats ≈ 11 s). Para llegar a 175–185 WPM con ≈ 495 palabras la voz debe hablar a ≈ 190–195 WPM efectivos, **sin** recortar las pausas (la compuerta `pausa_media` pide 0,37–0,47 s).

| Métrica | Hoy | Meta | Compuerta QA |
|---|---:|---:|---|
| Duración total | 177,9 s | 160–172 s | 136–177 s |
| WPM (QA) | 150,8 | 175–185 | 175–208 |
| Palabras | 447 | ≈ 495 | 436–559 |
| Frases | 50 | ≈ 35 | 28–50 |
| Palabras por frase | 8,94 | ≈ 14 | 10,7–15,9 |
| Duración del gancho | 7,13 s | ≈ 5–6,5 s | 3,2–6,9 s |
| SFX por minuto | 32 | 42–50 | 36,8–66,4 |
| Pausa media / máxima | 0,41 / 0,41 s | sin cambio | 0,37–0,47 / ≤ 0,62 |
| Puertas QA | 10/15 | 15/15 | — |
| Fórmula Stupy Doo | 65/100 | ≥ 85 | — |

Si la voz final supera 172 s: recortar b19 y b20 (opcionales) antes de acelerar más la voz.

### 8.2 Fases

| Fase | Trabajo | Esfuerzo | Comandos y entregables |
|---|---|---|---|
| **0 · Respaldo y línea base** | Guardar el estado actual, escuchar `mezcla.wav`, abrir `preview.png` y anotar impresiones | S | `node scripts/snapshots.mjs crear --proyecto=timbre_ciego_noche --etiqueta=pre_mejora_viral` · copiar `mezcla.wav` a `mezcla_v0.wav` |
| **1 · Guion y voz** | Reemplazar `guion.json` con el §7 (texto, `clase`, `pan`, `ancla`/`enSeg`, **sin strings sueltos**); grabar la voz propia (§6.2.1); llenar `textoReferencia`; generar | M | `node scripts/generar_audio.mjs --proyecto=timbre_ciego_noche --forzar` · `npm run qa -- --proyecto=timbre_ciego_noche` |
| **2 · Anclas** | Tiempos por palabra para sincronizar subtítulos y golpes | S | `npm run anclas:palabras -- --proyecto=timbre_ciego_noche` · `node scripts/generar_anclas_beats.mjs --proyecto=timbre_ciego_noche` |
| **3 · Material sonoro** | Generar los 18 SFX nuevos (§6.4.3) y la música original; los SFX van en `proyectos/timbre_ciego_noche/audio/sfx/` (el mezclador busca primero ahí; hoy está vacía) | M | `npm run sfx:base` o síntesis propia; registrar música en `libreria/audio/catalogo.json` |
| **4 · Parches de mezcla** | P1–P10 de §6.7 y mezcla | M | `npm run mezcla:pro -- --proyecto=timbre_ciego_noche --publicar` |
| **5 · Visual núcleo (acto 1)** | Utilería nueva (§5.9) y beats 1–8 con cámara, IR, vista de cámara y subtítulos | L | `npm run ver:beats -- --proyecto=timbre_ciego_noche --beats=1..8` y abrir `salida/timbre_ciego_noche/ver_beats.png` |
| **6 · Visual resto** | Beats 9–27 | L | `npm run ver:beats -- --proyecto=timbre_ciego_noche --beats=9..16` y `17..27` |
| **7 · QA y render** | Vista previa, QA, render incremental y exportación 1080×1920 | M | `npm run preview -- --proyecto=timbre_ciego_noche` · `npm run qa -- --proyecto=timbre_ciego_noche` · `node scripts/render_video.mjs --proyecto=timbre_ciego_noche --incremental --exigir-qa` |
| **8 · Derivados y publicación** | Cortos de 35–55 s, título, primer fotograma, comentario fijado | S | §2.4 |

**Orden y razón:** audio antes que visual, igual que indica `AGENTS.md`, porque `audio_tiempos.json` fija las duraciones reales de cada beat.

### 8.3 Si hay poco tiempo (versión mínima que más mueve la aguja)

1. Gancho nuevo + voz a ≈ 190 WPM con voz propia y `textoReferencia` (fases 1–2).
2. Subtítulos karaoke + titulares ≤ 4 palabras (portar de `cinturon_inercia`).
3. Un plano distinto por beat y empuje lento (sin necesidad de mundo vivo completo).
4. Vista de cámara «LO QUE VE» en b1, b3 y b23.
5. Música + corrección de P1/P3/P4 en la mezcla.
6. Tarjeta checklist y pregunta final.

### 8.4 Criterios de aceptación

- [ ] `qa_resultados.json`: 15/15 puertas, fórmula ≥ 85.
- [ ] Ningún beat repite encuadre con el anterior; ningún plano estático > 2 s; cero «colas muertas» > 0,6 s.
- [ ] El fotograma 0 se entiende sin audio y el titular es legible.
- [ ] Cada golpe visual coincide con un SFX o una palabra-ancla (±2 fotogramas).
- [ ] Subtítulos en todo el video, dentro de zona segura, ≥ 46 px.
- [ ] 25 o más SFX distintos; ninguno repetido en < 1,5 s; ≥ 1 hueco de silencio.
- [ ] Mezcla: −14 ±0,5 LUFS, TP ≤ −1,5 dBTP, voz inteligible en altavoz de celular.
- [ ] Cero contenido de terceros sin licencia (voz, música, SFX).
- [ ] Todas las afirmaciones técnicas verificadas (§10).
- [ ] Revisión humana de 5 fotogramas: inicio, mitad, dos al azar, final.

---

## 9. Métricas y pruebas posteriores a la publicación

Medir a las 24 h, 72 h y 7 días.

| Métrica | Referencia propia | Qué hacer si falla |
|---|---|---|
| Retención a los 3–5 s (se queda vs. desliza) | Compararla con tus otros videos | Cambiar fotograma 0, titular o gancho (opciones B/C) |
| Curva de retención en b9–b12 | Debe mantenerse sin caída brusca | Acortar o fusionar b9–b10; subir ritmo de cámara |
| Retención en la mitad (b13–b18) | | Mover un «wow» antes (p. ej. adelantar la prueba del celular) |
| Visualizaciones del final (b24–b27) | | Acortar el recap; adelantar la tarjeta checklist |
| **Like %** | El video fuente tuvo 3,66 % frente a 5,92 % de mediana TOP (`investigacion.md`) | Cambiar la pregunta final; reforzar la identificación («¿cuál era el tuyo?») |
| Guardados y compartidos por vista | | Mostrar la tarjeta checklist antes y con más duración |
| Comentarios | Fijar la pregunta; responder las primeras 2 h | Mover la «prueba del celular» al comentario fijado y a la descripción |
| Reproducciones en bucle | | Revisar la continuidad del último y primer fotograma |

**A/B:** título (2 variantes), primer fotograma (con y sin pantalla dividida) y gancho (A/B/C del §2.2). Cambiar una sola variable por vez.

---

## 10. Riesgos y cuidados

| Riesgo | Cuidado |
|---|---|
| **Voz clonada de un tercero** (`stupy_doo.wav`) | Reemplazar por voz propia o con licencia antes de publicar. Revisar si la plataforma pide etiquetar contenido sintético o voz generada |
| **Música de terceros** (`stupy_doo_audio_*_original.wav`) | No usarla. Música original (§6.3) |
| **Título y estructura parecidos al video fuente** | Usar un título propio (§2.4) y mantener el «ángulo nuevo» de `investigacion.md` |
| **Precisión técnica** | Antes de publicar, contrastar con la ficha técnica de al menos **dos modelos reales** (uno con sensor de calor y batería, otro alimentado por cables): color del filtro de corte IR, existencia de sensor de calor, voltaje y potencia, comportamiento del clic. No dar cifras que no hayas confirmado |
| **Seguridad eléctrica** (b13) | Los avisos en pantalla son obligatorios; no mostrar manipulación de cables energizados |
| **Privacidad y normas** (b18) | Mostrar el aviso sobre normas locales. El video no es asesoría legal |
| **Prueba del celular** (b22) | Presentarla como «puede verse o no según tu celular», nunca como diagnóstico del timbre |
| **Cifras ilustrativas** | Rotular «EJEMPLO ILUSTRATIVO» o quitarlas |
| **Marcas** | Sin logos ni nombres de fabricantes; el aparato es genérico |
| **Efectos de luz** (destellos, parpadeos de b14) | Evitar secuencias muy rápidas y de alto contraste que puedan molestar a personas fotosensibles; mantener los parpadeos breves y con baja saturación |
| **Brillo medio** | Vigilar que la noche cerrada no supere ≈ 25 % del tiempo para no romper la compuerta (> 0,55 o < 0,20) |

---

## Decisiones que necesito de ti

1. **¿Voz propia?** Define el calendario de la fase 1.
2. **¿3D con las mejoras o migrar a Papel 2D?** Este plan mantiene el 3D porque el objeto (el timbre y su corte transversal) lo aprovecha. `AGENTS.md` recomienda Papel 2D para nuevos *shorts*; si prefieres menor costo visual, dime y adapto el §5 a esa librería.
3. **¿Resolución final?** 1080×1920 nativo (más trabajo) o 720×1280 con escalado (§5.8).
4. **¿Apruebas el recorte de b19–b20** si la duración lo exige?
