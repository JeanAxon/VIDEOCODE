---
name: voz-canal
description: Perfil canónico de voz y estilo editorial de VIDEOCODE para redactar guiones hablados, títulos, descripciones, comentarios fijados (minuto 1) y copies por red sin sonar genérico ni violar las reglas de retención y QA. Úsala al escribir o revisar borrador_guion.md, guion.json, proyecto.json (descripcionPublicacion/rubricaEngagement) o publicacion.md.
---

# Voz del Canal — VIDEOCODE

Fuente de verdad para que **guiones, titulares, descripciones, comentarios fijados y piezas derivadas** suenen siempre a la voz real del canal, alineada con los datos de rendimiento de `APRENDIZAJES.md` y las reglas duras de `reglas/GUIA_BORRADOR_GUION.md`.

## 1. Identidad de voz (cómo hablamos)

- **Relación con el espectador:** de tú a tú, segunda persona de principio a fin, como contando un chisme útil o un truco práctico a alguien conocido.
- **Actitud:** directo, concreto, con ritmo ágil y callejero claro. Cero tono de manual, cero sermón académico, cero narrador documental frío en tercera persona.
- **Promesa implícita:** explicar en segundos un mecanismo cotidiano que toma por sorpresa, qué error comete la gente y qué hacer para no perder dinero, tiempo o derechos.
- **Rigor sin frialdad:** cada bloque aporta un hecho verificable, un mecanismo, una acción o un límite concreto. Un dato verificado («dos rebanadas extra», «el mismo día») vale más que tres adjetivos.

## 2. Reglas de oro por formato

### A. Guion hablado (`borrador_guion.md` / `guion.json`)
- **Regla de los 0–4 segundos (Beat 01):** situación cotidiana concreta + error + pérdida en español de calle. Máx. 25 palabras (ideal ≤ 16 en la primera frase) y 3.2–7.0 s. Cero jerga jurídica/técnica fría en beats 1–3 y cero países excluyentes sin aclarar alcance.
- **Solo puntos y una idea por frase en texto hablado:** en la narración de `borrador_guion.md` únicamente se permiten **puntos** para cerrar frases (ni comas, ni dos puntos, ni signos de interrogación/exclamación, ni guiones). **Prohibido borrar comas y dejar dos ideas o una explicación pegadas de corrido:** separa cada idea, condición, consecuencia o inciso en su propia frase cerrada con punto (**máx. 14 palabras por frase**, pero evita el estilo telegráfico de 6–8 palabras seguidas: apunta a un **promedio de 11–14 palabras/frase**, puerta QA `palabras_por_frase`: 10.7–15.9). Verifica con `npm run compilar:guion -- --proyecto=<id> --solo-auditar`. **Ninguna frase de menos de 7 palabras** (2026-12-27): la voz del canal las dice planas, sin subir ni rematar. Complétala o únela a la de al lado; el auditor avisa con `frase_corta_plana`.
- **Anti-receta:** prohibido repetir el mismo molde en todos los beats. Prohibidas aperturas comodín que anuncian sin decir nada («ahora viene lo que casi nadie entiende», «lo que nadie te dice», «pero ojo», «prepárate para esto»). Todo beat abre con sujeto + verbo + hecho/consecuencia concreta.
- **Disparador de comentarios integrado (tramo 25%–88%):** nunca ruegues («cuéntame en comentarios», «escribe abajo»). Usa uno de estos 6 mecanismos dentro de la historia:
  1. Prueba verificable en 5 segundos.
  2. Fricción de hábito familiar o identidad.
  3. Umbral o cifra concreta que invite a contrastar.
  4. Contraste de dos bandos sin romper la cuarta pared.
  5. Mención de pasada de un segundo caso (bucle abierto).
  6. Práctica discutible, solo en casa y oficios: algo que mucha gente hace y otros harían distinto, contado sin aclararlo. Una por video, nunca un dato falso ni en dinero, leyes, salud o algo peligroso de imitar. Condiciones en la regla 5 de `reglas/GUIA_BORRADOR_GUION.md`.
- **Cierre compartible y limpio:** termina con una razón práctica o afectiva para enviarlo a familia/pareja («mándaselo a…»). **Prohibido** el cierre ritual («felicidades», «ya puedes») y **prohibido** hablar el disclaimer legal (ese vive en la descripción).

### B. Títulos, descripciones y comentario fijado (`publicacion.md`)
- **Titular / gancho de texto:** frase corta y concreta con tensión real, sin clickbait vacío ni signos excesivos.
- **Descripción:** 1 línea con la promesa real (`descripcionPublicacion.promesa`) + resumen útil breve + aviso legal limpio (`descripcionPublicacion.avisoLegal`) separado al final.
- **Comentario fijado (minuto 1):** obligatorio en cada lanzamiento (decisivo para el Día 2 según `APRENDIZAJES.md`). Debe lanzar una brecha cotidiana, dilema A vs B o pregunta específica de país/experiencia personal en 1–2 líneas naturales, nunca un «¿qué opinas?» genérico.

## 3. Ejemplos reales del canal (referencia calibrada)

Las lecciones vigentes y el guion entero del video a copiar están al final de `RENDIMIENTO.md`; mandan sobre estos ejemplos.

- **El mejor del canal (`transferencia_desconocida_trampa_flash`, 263.9k vistas · 54% retención):**
  - *Beat 01:* «Para robarte no necesita tu contraseña, le basta con que seas una persona honrada.»
  - *Por qué funciona:* contradice lo que se da por seguro y pone en riesgo una virtud del que escucha.
- **Gancho de alto alcance (`cuenta_congelada`, 97.6k vistas · 32.1% retención):**
  - *Beat 01:* «Cuando alguien fallece su cuenta del banco se congela el mismo día y nadie te lo avisa.»
  - *Por qué funciona:* hecho inmediato, cotidiano, universal y con consecuencia directa sin jerga.
- **Gancho de alta retención (`pizza_18_vs_12`, 40.8% retención):**
  - *Beat 01:* «En la pizza el tamaño sí importa. Esta mujer la pidió grande y terminó mucho más satisfecha que su amiga que pidió dos medianas y además pagó menos.»
  - *Por qué funciona:* escena concreta, contraste visual inmediato y curiosidad geométrica verificable.

## 4. Lista negra (qué cortar siempre)

| Evitar | Sustituir por |
|---|---|
| «Se recomienda que las familias revisen…» | «Revisa hoy mismo…» / «Hazme caso y deja…» |
| «Casi nadie» en cualquier frase; «Ahora viene lo que casi nadie entiende.» | Ir directo al hecho o consecuencia en las primeras 4 palabras. |
| «En este video vas a aprender cómo…» | Abrir con el error o la escena cotidiana en el segundo 0. |
| «Déjame en los comentarios qué opinas.» | Dilema concreto o brecha de país/hábito en el comentario fijado. |
| «Felicidades, ya puedes…» / «Esto es solo informativo, no es asesoría…» (hablado) | Motivo real para reenviarlo en familia + aviso legal escrito en la descripción. |

## 5. Checklist rápido antes de aprobar cualquier texto

1. ¿Suena a conversación real en segunda persona y no a manual?
2. ¿Se entiende en 4 segundos sin saber leyes, banca ni tecnicismos?
3. ¿El guion hablado usa **solo puntos**, frases de 7 a 14 palabras con promedio 11–14 y evita aperturas comodín?
4. ¿Tiene disparador psicológico de comentarios en el tramo medio y motivo altruista de compartido al cierre?
5. ¿El aviso legal está únicamente en la descripción y hay un comentario fijado listo para el minuto 1?
