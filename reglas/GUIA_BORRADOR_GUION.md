# Guía de redacción de guion en 2 fases (`borrador_guion.md` → `guion.json`)

Separa la escritura narrativa natural (Fase A) de la compilación técnica (Fase B) para evitar guiones acartonados y ahorrar tokens en Compuerta 1.

## Fase A — Escritura narrativa (`proyectos/<id>/borrador_guion.md`)

Escribe en español hablado natural, directo y conversacional. Usa este formato limpio:

```markdown
---
perfil: stupy_doo                # stupy_doo (por defecto, estricto) | editorial2d | ingenieria_3d | hibrido | corto_dinamico
estilo: papel2d                 # opcional
voz_perfil: reel_qwen3_natural  # perfil de PERFILES_VOZ_RECOMENDADOS
voz_referencia: voz_propia     # sin esta línea, los videos nuevos usan vozVideosNuevos de libreria/audio/catalogo.json
referencias_emocion:            # opcional: solo si algún beat usa [emocion: ...]
  gancho: voz_propia
musica_pista: misterio                  # opcional: sin esta línea ya usa misterio, que se adapta al guion
musica_volumen_db: -10
---

## Beat 01 | Titular corto [emocion: gancho]
<!-- Comentarios HTML y líneas "> Nota:" se ignoran al compilar -->
> Nota: escena visual sugerida (no se lee en voz).
Texto hablado natural del primer beat.

## Beat 02 | Titular opcional
Texto hablado natural del segundo beat (los corchetes `[emocion: ...]` son opcionales).
```

### Las 5 reglas narrativas que mueven retención y comentarios
1. **Inicio universal y rápido (beats 1–3):** cero jerga jurídica/técnica fría ni país excluyente; primera frase de **≤ 16 palabras** con escena cotidiana concreta.
2. **Regla de los 0–4 segundos (Todo Público):** el Beat 01 debe explicar en español de calle **qué situación cotidiana ocurre, qué error comete la persona y qué pierde**, sin asumir que el espectador sabe de bancos, leyes ni tecnicismos. Si usas un término de dominio (`beneficiario`, `fideicomiso`, `aval`, `póliza`, `sucesión`, `embargo`, `hipoteca`, `buró`, etc.), tradúcelo al instante con palabras comunes o muévelo después de dejar clara la situación.
   - **Validez geográfica real:** prohibido presentar trámites bancarios o legales propios de un solo país como si ocurrieran igual en toda Latinoamérica/España; usar únicamente situaciones universales reales o aclarar el alcance sin confundir al espectador. Única excepción: la práctica discutible de casa y oficios (regla 5).
   - **Prueba de lectura en frío:** antes de sintetizar audio, validar que alguien sin conocimientos del tema entienda en los primeros 4 segundos qué está pasando y por qué le importa.
3. **Ritmo vivo por beat (hablado cómodo y ágil):** frases cortas (**< 26 palabras**), preferir beats ágiles de **`14–24` palabras** (`~4.5–7.5 s`) y evitar bloques de **`> 26` palabras** que alargan demasiado un plano y aumentan el riesgo de corte en Qwen3-TTS; cero relleno artificial para cuadrar cuotas.
4. **Re-enganches en el arco:** incluye giros de curiosidad **declarativos** (contraste, umbral concreto, bucle abierto con contenido) repartidos en los beats intermedios (proporcional en `corto_dinamico`). Sin preguntas en el texto hablado: la regla de solo puntos (regla 7) y la prohibición de CTA (regla 5) mandan sobre el detector `reenganches_arco`; un re-enganche válido cierra la mini-pregunta del beat y abre la siguiente dentro de la misma frase (ver `references/auditoria-fase-a.md` de la skill `vc-guion`).
5. **Comentarios por psicología, nunca por ruego (tramo 25%–88%):** **prohibido** romper la narrativa con CTAs obvios (*"cuéntame en comentarios"*, *"dime qué aparato..."*, *"escribe abajo"*). Integra dentro de la historia al menos uno de estos 6 disparadores sutiles: (a) prueba verificable en 5 segundos, (b) fricción de hábito familiar/identidad, (c) afirmación con umbral/cifra concreta que invite a contrastar o corregir, (d) contraste de dos bandos sin romper la cuarta pared, (e) mención de pasada de un segundo caso (bucle abierto), o (f) práctica discutible (solo casa y oficios, ver abajo).
   - **Práctica discutible (casa y oficios; decisión del dueño, 2026-12-26):** cuenta como normal algo que mucha gente hace de verdad y que en otros lugares, o según otros del oficio, se hace distinto. Se dice sin aclararlo ni disculparse: quien lo hace de otra forma sale a corregir. Ejemplo medido: en el video del drenaje de Stupy Doo, mandar la lluvia al mismo tubo del baño provocó las correcciones más votadas (921, 819 y 317 me gusta).
     - **Una sola por video**, dentro de la historia y en el tramo 25–88 %. Si el tema no trae ninguna, no se fuerza: usa otro disparador.
     - **Nunca un dato falso.** La práctica debe existir y funcionar; anota en `investigacion.md` quién la hace así y quién no, con su fuente.
     - **Nunca en dinero, leyes ni salud, ni si imitarla puede herir a alguien** (electricidad, gas, estructura): ahí se aclara siempre.
     - Márcala en el beat con `<!-- disparador: practica_discutible -->` y en `> Nota:` escribe qué se discutirá. La descripción puede decir que cambia según el lugar; la voz no. El control final (`formula_engagement_disparador_comentarios`) no lee la marca: di «en tu casa» en ese beat o en otro del tramo 25–88 %, donde suene natural.
6. **Cierre compartible y limpio:** termina con una razón práctica o emocional para enviarlo a familia/pareja; **nunca** metas un disclaimer legal hablado (va en la descripción).
7. **Puntuación hablada: solo puntos y separación real de ideas (obligatoria, 2026-12-20).** En el texto que se lee en voz solo se permiten **puntos** para cerrar frases. Nada de comas, dos puntos, punto y coma, signos de interrogación o exclamación, puntos suspensivos, comillas, paréntesis ni guiones en el texto hablado de cada beat. **Regla crítica de ritmo (no borrar comas a la fuerza):** nunca quites una coma dejando dos ideas, una condición+consecuencia o un inciso pegados de corrido en la misma frase porque Qwen3-TTS lo lee atropellado sin respiro. Cada idea, paso, aclaración o inciso va en **su propia frase corta cerrada con punto** (objetivo ≤ 14 palabras por frase; y el **promedio** del guion entre **10.7–15.9** palabras/frase según `limites_duros.json.palabrasPorFrase` — puerta QA `palabras_por_frase`: escribir todo en frases de 6–8 palabras pasa esta regla y falla la puerta por promedio bajo; apunta a promedio ≈ 11–14). Toda lista se escribe como frases cortas seguidas cerradas con punto. Lo verifica el auditor de Fase A con `puntuacion_solo_puntos` y `frase_sin_separar_por_puntos` (`scripts/compilar_guion.mjs`). **Ninguna frase de menos de 7 palabras** (2026-12-27): la voz del canal (`voz_propia`) las dice planas, sin subir ni rematar. Complétala o únela a la de al lado; el auditor avisa con `frase_corta_plana`.
   - **Mal (comas borradas → ideas pegadas sin respiro):** «Cuando el dueño real reporta el robo su banco revierte ese abono. Entonces pierdes lo que mandaste algo que casi nadie sabe hasta perderlo.»
   - **Bien (cada idea separada limpiamente con punto):** «El dueño real reporta el robo y su banco revierte ese abono. Entonces pierdes el dinero que ya habías mandado.»
8. **Cierre sin ritual ni disclaimer hablado:** prohibido cerrar con «felicidades»/«ya puedes» o con avisos tipo «esto es informativo / no es asesoría». El aviso legal vive en la descripción; el cierre da una razón concreta para compartir con familia/pareja.
9. **Duración libre y densidad útil (obligatoria, decisión editorial 2026-12-21):** no hay duración ni cantidad de palabras mínima o máxima. Cada beat debe aportar al menos un hecho verificable, un mecanismo explicado, una acción concreta del espectador o un límite que no sabía: si quitar un beat no empobrece la utilidad del video, ese beat es relleno y se fusiona o se elimina. Prohibido estirar con escenas repetidas, sinónimos de la misma idea o adjetivos sin dato: se alarga sumando información útil (qué sí, qué no, qué hacer, en qué orden), no palabras.
10. **Anti-receta (obligatoria, decisión editorial 2026-12-20):** prohibido aplicar la misma plantilla en todos los beats (pregunta obligada → respuesta, «si… pero… entonces…» encadenado, dos frases simétricas por beat como molde, lista final calcada). Varía estructura, longitud y entrada de cada beat con intención; cumple las puertas del motor sin recitarlas. Los ganchos y re-enganches son **declarativos y sutiles, sin preguntas ni CTA**: bucles abiertos que ya llevan contenido, contrastes de dos bandos, umbrales concretos verificables, pruebas de 5 segundos y fricción de hábito familiar. **Prohibidas como apertura de beat las frases comodín que anuncian un hecho sin decirlo** («ahora viene lo que casi nadie entiende», «lo que nadie te dice», «pero ojo» al inicio, «prepárate para esto»): el espectador las reconoce al instante, las salta y abandona antes de que llegue el dato; ponerlas al inicio es peligroso porque quema los primeros segundos del beat sin información. Todo beat abre con el hecho, la consecuencia o la acción (sujeto y verbo concretos en las primeras palabras); si una fórmula de re-enganche se usa, va dentro de la frase **después** del contenido («casi nadie sabe el precio de ese silencio hasta que la familia lo paga»), nunca como anuncio vacío. Un dato concreto verificado («hasta diez contactos», «tras dos años») vale más que tres adjetivos: si una frase solo suena bien y no enseña nada, se corta.
11. **Voz personal y directa, como contando un chisme a alguien conocido (obligatoria, 2026-12-20):** narra en segunda persona de principio a fin, como si le contaras de tú a tú a alguien que conoces: consecuencias directas («si haces esto, pasa esto», «si se pone a adivinarlo, peor todavía»), una anécdota cercana de arranque o de puente («te cuento lo de un conocido…», siempre como ilustración del mecanismo, nunca como evidencia ni con datos inventados), imperativos hablados al espectador («hazme caso y revisa…», «deja en papel…») y cierre personal («mándaselo a tu mamá»). Prohibidas la exposición impersonal de manual («se recomienda», «evítense», «las familias deben…») y el narrador documental frío en tercera persona: cada bloque debe sonar a conversación con un conocido, sin perder un solo dato verificable, sin preguntas y sin aperturas comodín.

> **Perfil `stupy_doo` (por defecto, solo videos nuevos):** los proyectos existentes listados en `proyectosLegados` (`reglas/limites_duros.json`) conservan su perfil histórico y no se reevalúan con estas reglas. Cualquier id nuevo usa el perfil vigente; si quieres aplicarlo a un id existente, añade `usarReglasNuevas: true` en `proyecto.json` o `guion.json`. Duración y palabras libres; voz adaptable según el tipo de video en **150–205 WPM** (`velocidadVoz` **1.0–1.12**, objetivo 1.08). El Beat 01 dura **≤ 7.0 s** (mínimo 3.2 s), tiene **≤ 25 palabras** y abre con situación cotidiana/conflicto, no con fórmula meta («aprende cómo…», «en este video…»). Pausas: media **0.32–0.70 s** (ágiles en reels rápidos, más amplias en explicativos pausados), máximo **1.2 s** por beat y al menos **1 pausa larga de 0.8–1.2 s** en revelación. SFX: **20–30 por minuto**, **1–3 por beat** y curva decreciente (inicio ≥ clímax, cierre sin relleno). Mezcla con **LRA ≥ 3 LU**. Un solo Reel publicado por día.

> **Metadatos obligatorios en `proyecto.json` (puerta de QA):**
> - `ideaCentral`: una frase con la única idea que debe quedar clara.
> - `operacionMental`: una operación mental por cada 45 s como máximo (`string` o lista).
> - `lecturaEnFrio`: ≤ 40 palabras que respondan qué situación ocurre, qué error comete la persona y qué pierde alguien sin contexto del tema.
> - `lecturaEnFrioRevision`: `{revisor, metodo: "humano"|"segundo_modelo", aprobado: true, fecha: "YYYY-MM-DD"}`. Sin una revisión registrada (no vale un booleano suelto) la puerta `lectura_en_frio_revisada` falla en proyectos nuevos.
> - `rubricaEngagement`: `{nivel: 2|3, disparadorComentarios, razonCompartir, revisor, fecha: "YYYY-MM-DD"}` (nivel ≥ 2; texto concreto, no marcador vacío).
> - `descripcionPublicacion`: `{promesa, avisoLegal}` no vacíos. El aviso legal vive en la descripción de publicación, no se habla ni se escribe como cierre en el guion.
> - `perfil`: nombre del perfil activo si el proyecto no es `stupy_doo`.

> **Regla dura sobre SFX en Fase A:** **prohibido inventar SFX al redactar el guion.** Deja el borrador sin efectos sonoros (`compilar:guion` genera `sfx: []` por defecto); los SFX se añaden en Compuerta 2 ligados a elementos animados reales.

## Fase B — Compilación y Compuerta 1 (0 tokens visuales)

Ejecuta en orden:

```bash
# 1) Auditoría narrativa instantánea (0 tokens, sin gastar TTS)
npm run compilar:guion -- --proyecto=<id> --solo-auditar
# 2) Corrige los avisos narrativos que aporten claridad y compila a guion.json
npm run compilar:guion -- --proyecto=<id>
# 3) Valida sintaxis, límites y coherencia antes de sintetizar
npm run pre:vuelo -- --proyecto=<id>
# 4) Sintetiza voz + mezcla base y alinea palabras karaoke
npm run audio -- --proyecto=<id>
npm run anclas:palabras -- --proyecto=<id>
# 5) Cierra Compuerta 1 (en --solo-guion-audio los SFX son informativos y no bloquean)
node scripts/auditoria_qa.mjs --proyecto=<id> --solo-guion-audio
# 6) Congela el guion: qa_guion_audio.json guarda guionHash (SHA-256 de guion.json).
#    Si editas guion.json después, mezcla:pro --publicar y render bloquean hasta re-auditar.
```

> **Publicación bloqueada hasta QA completo en verde:** `render` y `mezcla:pro --publicar` exigen `salida/<id>/qa_guion_audio.json` **y** `salida/<id>/qa_resultados.json` (modo `completo`, 0 fallos y reglas críticas `saturacion_visual`/`contraste_visual` aprobadas). `--forzar` queda registrado en `salida/_agente/forzados.jsonl` y en la bitácora de `APRENDIZAJES.md`, y no se considera ruta normal de publicación. `npm run aprendizajes` escribe además `rendimiento.json` por proyecto emparejado y avisa si hay más de una publicación el mismo día (límite: 1 Reel/día).

> **Calendario editorial (1 publicación/día):** planifica antes de publicar con `node scripts/calendario_publicacion.mjs --planificar=<id> --fecha=YYYY-MM-DD` (registra en `salida/_calendario_publicacion.json`). `--verificar=<id> --fecha=...` consulta sin escribir y `--listar [--json]` muestra el calendario. Dos publicaciones el mismo día bloquean `render` y `mezcla:pro --publicar`; `--forzar` exige registrarlo en la bitácora.

> **Auditorías post-render (perfil estricto):** `npm run auditar:video -- --proyecto=<id>` genera `frame_0.png`, `hoja_contacto.png/json`, `auditoria_flashes.json` (≤ 3 flashes/s), `auditoria_similitud_visual.json` (SSIM/pHash entre beats consecutivos), `auditoria_contraste.json` (WCAG 1.4.3: ≥ 4.5:1 normal / ≥ 3:1 grande) y `auditoria_video.json`. `npm run hecho -- --proyecto=<id> --con-render` las exige en proyectos nuevos (los legados están exentos). Comandos sueltos: `npm run hoja:contacto`, `npm run auditar:flashes`, `npm run auditar:similitud`, `npm run auditar:contraste`.

> **Variante accesible de movimiento reducido:** `npm run mezcla:pro -- --proyecto=<id> --movimiento-reducido` (SFX a −6 dB, salida `mezcla_pro_movimiento_reducido.wav`) y `npm run render -- --proyecto=<id> --movimiento-reducido` (`<id>_movimiento_reducido.mp4`, sin flashes/animaciones CSS). Añadir `"movimientoReducido": true` en `proyecto.json` activa la variante por defecto en ambos comandos.

> **Tokens y costo:** el registro de tokens separa medición real (`npm run tokens:runs`, requiere `.agentmesh/runs/`) de estimación por cambios de código. Hasta que existan runs reales importados, el gasto debe leerse como estimado, no como costo exacto. Al registrar consumo usa `--presupuesto=produccion` (por defecto) o `--presupuesto=exploracion` para separar el gasto de exploración del de producción en `salida/_agente/`.
