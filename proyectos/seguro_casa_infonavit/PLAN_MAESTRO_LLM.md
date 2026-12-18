# PLAN MAESTRO LLM — `proyectos/seguro_casa_infonavit/`

> **Para el agente LLM ejecutor.** Este documento contiene TODAS las decisiones (tema, hechos verificados, guion exacto, dirección de arte, audio, comandos, QA y publicación) para producir un short que supere a `cuenta_congelada`. No re-decidas lo que está cerrado aquí; ejecuta. Si algo contradice a `AGENTS.md` del repo, manda `AGENTS.md`.
>
> **Estado de la carpeta:** solo contiene este `.md` a propósito (una carpeta sin `proyecto.json`/`index.html`/`guion.json` es inocua para `listarProyectos` y `pre:vuelo`). Tu primer entregable es crear `guion.json` y `proyecto.json` desde los bloques de las secciones 6 y 7.
>
> **Fecha de redacción:** 3 de diciembre de 2026. Hechos investigados ese día (fuentes en el Anexo D).

---

## 0. Reglas de ejecución (léelas completas antes de tocar nada)

### 0.1 Orden de lectura obligatorio (≈ 8 000 tokens en total; no escanees más)
1. `AGENTS.md` y `APRENDIZAJES.md` (raíz).
2. `mapa/INDICE.md` → solo `mapa/04_libreria.md` y `mapa/05_scripts.md`.
3. `reglas/ESTUDIO_PAPEL2D.md` (motor `@libreria/papel2d/index.js`: 4 capas con parallax, subtítulos karaoke, cámara `camaraCapas`, transiciones X1–X6).
4. **Proyecto de referencia de arquitectura (copiar patrón, NO estética):** `proyectos/cuenta_congelada/` → `utileria/hielada.js` (paleta `C`, tablas `BOMBAS`/`TITULO`/`TRANSICIONES`/`FONDO_BEAT`, fábrica `crearBeat`), `utileria/fuentes.js`, `utileria/definir_bombas.mjs`, `beats/beat_01.js`, `proyecto.js`, `actualizar_estado.mjs`.
5. `salida/cuenta_congelada/qa_resultados.json` (lo que falló: ver 1.2).

### 0.2 Reglas no negociables del repo
- Todo código, rutas, variables, eventos y comentarios **en español**.
- Lienzo `720×1280 @ 30 fps`. Determinismo total: prohibido `Math.random()`, `Date.now()`, `performance.now()`, `requestAnimationFrame`, CSS `transition`. Usa `hash01(semilla)` y `tramo(t,a,b,ease.x)`.
- Zonas seguras (y): Titular 64–236 · Bomba 240–340 · Héroe x 36–674, y 350–845 · Subtítulos karaoke 872–960 · **prohibido** y > 980 o x > 674.
- Nada de emojis ni símbolos raros en texto renderizado (salen en tofu): checks, cruces, flechas, candados y teléfonos se dibujan en SVG.
- **Transición X5 prohibida** (sus cortinillas llevan violeta fijo). X1–X4 y X6 aceptan `color`.
- Sin logos ni marcas reales: se nombra "Infonavit", "Afore", "IMSS", "SARTEL" **solo como texto**; edificios, apps y teléfonos son genéricos.
- Antes de invocar cualquier modelo: `npm run pre:vuelo` (0 tokens). Para editar un beat: `node scripts/contexto_beat.mjs seguro_casa_infonavit beat_NN`. Antes de cambios grandes: `node scripts/snapshots.mjs crear --proyecto=seguro_casa_infonavit --etiqueta=<motivo>`.
- **Tamaño de tarea:** lotes de 4–6 beats por corrida (<8 min). Los timeouts de 15 min y los fallos quemaron 43 % de los tokens (APRENDIZAJES). Nunca pidas los 25 beats de una vez.
- Si el trabajo se delega vía agentmesh, consulta `mesh_models` antes y no reintentes a ciegas.

### 0.3 Qué NO debes hacer
- No inventes cifras, plazos, teléfonos ni requisitos. Todo dato del guion está en la tabla 4.1 con su estado; si dice `VERIFICAR`, confírmalo en la fuente oficial **antes** de renderizar (si no puedes, quita la frase o márcala en pantalla como "según el Infonavit").
- No uses la frase "cuatro papeles" ni el concepto hielo/congelador/copo; no uses la paleta fría, Inter ni `fondo_hielo_v1.wav` (huella distinta, ver 1.3).
- No hagas pausas largas ni rellenes con `duracionMinSeg` (ver 1.2: así se rompió el WPM).
- No toques proyectos ajenos ni `.agentmesh/`.

---

## 1. Diagnóstico de `cuenta_congelada` y decisiones derivadas

### 1.1 Datos reales del usuario (Facebook)
Ganó ~1 USD (≈ 9.8 mil vistas); retención media ~19 %; **la mayor caída ocurre en el segundo ~4**; casi sin comentarios y 0 seguidores nuevos; audiencia: México ≈ 55 %, EE. UU. ≈ 13 %. Si el usuario aporta la curva de Insights, úsala; si no, estas hipótesis guían el diseño.

### 1.2 Qué falló (con evidencia del repo) → qué se corrige
| # | Problema | Evidencia | Corrección en este proyecto |
|---|---|---|---|
| 1 | Gancho abstracto, en tercera persona y sin tensión: "Cuando alguien fallece, su cuenta del banco se congela…" | `guion.json` beat_01; caída en s≈4 | Gancho en 2.ª persona, con pérdida concreta (tu casa) y un **bucle abierto** que se cierra recién en el beat 9 (sec. 5) |
| 2 | WPM 162 (fallo) | `qa_resultados.json`; la voz real va a ≈190–209 wpm (beat_01: 17 palabras en 4.88 s) → el WPM cayó por **relleno** (`duracionMinSeg` > voz; beat_21 pedía 12.5 s para ≈50 palabras) | `duracionMinSeg` ≈ duración de voz; pausas 0.06/0.30; palabras cortas |
| 3 | SFX/beat 6.62 (límite 6.5) | QA | Curva explícita de SFX por beat (sec. 6), total ≈ 128, máx. 6/beat |
| 4 | Conectores de giro 0.67 % (mín. 1.2 %) | QA | El guion trae 7 "pero/entonces" (≈ 1.5 %) |
| 5 | Sin cierre ritual | QA (no contiene "felicidades"/"ya puedes") | Beat 25 contiene ambas |
| 6 | Explicativo sin personaje ni objeto-héroe constante | beats | Objeto héroe fijo ("la casita") + 2 botones que se iluminan; la familia aparece como siluetas |
| 7 | Cero motivo para comentar/seguir/guardar | métricas del usuario | Teléfonos y datos **en pantalla** (se guarda/captura), hoja "para tu familia", pregunta real en el primer comentario (sec. 11) |
| 8 | Tema "dato general" sin urgencia | — | Tema con **plazo de 5 días hábiles** y un trámite que la familia debe iniciar |

### 1.3 Huella distinta (Facebook detecta duplicados por audio + imagen)
Guion nuevo, música nueva (`fondo_casita_v1.wav`), tipografía nueva (**Poppins 900/800** registrada bajo la familia "Montserrat"), paleta nueva (cálida/talavera), concepto nuevo (LA CASITA Y SUS DOS BOTONES). La voz sigue siendo `narrador_principal` (única disponible).

---

## 2. Elección del tema (más potencial, misma rama)

**Rama:** dinero + muerte + trámites que la familia no sabe hacer.
**Tema elegido:** *El seguro por fallecimiento que ya viene en tu crédito Infonavit (Autoseguro por Defunción): cancela la deuda, pero no se activa solo; más el "segundo botón": registrar beneficiarios en tu Afore.*

### 2.1 Matriz de decisión (1–5; ponderada)
| Criterio (peso) | Autoseguro Infonavit + Afore (**elegido**) | Afore perdida / sin reclamar | Casa sin testamento | Dinero no reclamado EE. UU. | Seguro de vida ligado a tarjeta |
|---|---:|---:|---:|---:|---:|
| Tamaño de audiencia en la página (MX 55 %) ×3 | 5 | 4 | 4 | 2 | 3 |
| Pérdida personal/emocional (la casa) ×3 | 5 | 3 | 5 | 2 | 3 |
| Sorpresa ("existe y no se activa solo") ×3 | 5 | 3 | 3 | 4 | 3 |
| Acción inmediata y concreta ×2 | 5 | 4 | 3 | 4 | 2 |
| Verificable con fuente oficial ×2 | 4 | 4 | 3 | 4 | 2 |
| Reenvío a familiares ("mándaselo a…") ×3 | 5 | 4 | 4 | 3 | 3 |
| Diferencia frente a `cuenta_congelada` ×1 | 5 | 3 | 3 | 4 | 3 |
| **Total (máx. 85)** | **81** | 61 | 58 | 52 | 44 |

**Por qué supera al video anterior:** (a) objeto de mayor valor emocional: la casa; (b) una creencia equivocada concreta ("la familia hereda la deuda / pierde la casa"); (c) un **plazo** (5 días hábiles) que crea urgencia; (d) dos acciones medibles (llamar a Infonatel; registrar beneficiarios) con datos que la gente captura de pantalla; (e) 7+ millones de personas con crédito/afiliación en el segmento (no cites esta cifra sin verificar). Riesgos: audiencia mayoritariamente de México (EE. UU. 13 % queda fuera salvo que tenga crédito Infonavit); información que puede cambiar (por eso el beat 24 y la verificación 4.1). Siguiente tema si funciona (sin hacer serie): "casa sin testamento" o "dinero no reclamado".

> **Honestidad sobre viralidad:** nada garantiza viralidad. Este plan maximiza las señales que Facebook premia (retención en 3 s y a mitad, vistas completas, envíos por mensaje, guardados) y reduce los errores medidos del video previo.

---

## 3. Ficha técnica
- **ID:** `seguro_casa_infonavit` · **Carpeta:** `proyectos/seguro_casa_infonavit/` · **Salida:** `salida/seguro_casa_infonavit/`
- **Formato:** 720×1280, 30 fps · **Beats:** 25 · **Palabras:** 468 · **Duración objetivo:** 150–165 s (estimada 151 s; real manda `audio_tiempos.json`; rango QA 136–177 s).
- **Idioma/mercado:** español neutro de México, tuteo; público: trabajadores con crédito Infonavit y afiliados a Afore (MX; también mexicanos en EE. UU.).
- **Títulos de publicación (elige uno; ver sec. 11):**
  1. "Tu casa del Infonavit tiene un seguro escondido y tu familia no sabe que existe"
  2. "Si mueres debiendo tu casa del Infonavit, la deuda se cancela… pero solo si tu familia hace esto"
  3. "El plazo de 5 días que tu familia no puede perder si tienes crédito Infonavit"
- **Concepto:** LA CASITA Y SUS DOS BOTONES: una casita de papel con un botón de seguridad escondido tras un cristal ("EN CASO DE FALLECIMIENTO") que nadie presiona; los pasos son "cómo se presiona"; el segundo botón es "Beneficiarios de tu Afore".

---

## 4. Verificación de hechos (antes de escribir/renderizar)

### 4.1 Tabla de afirmaciones del guion
Estado: **OK** = respaldado por ≥ 2 medios que citan al Infonavit/CONSAR/Amafore (consultados 2026-12-03); **VERIFICAR** = confirmar en sitio oficial o suavizar. Fuentes en Anexo D.

| Beat | Afirmación | Estado | Cómo verificar / nota |
|---|---|---|---|
| 1,3 | Todos los créditos Infonavit incluyen seguro por fallecimiento ("Autoseguro por Defunción") que liquida el saldo | OK | infonavit.org.mx → "Seguro por fallecimiento". Verificar que aplica a créditos antiguos |
| 4,6 | No es cancelación automática; hay que solicitarlo | OK | Medios + abogada citada; confirmar texto oficial |
| 6 | "Pueden llegar avisos de cobro" | VERIFICAR | Caso regional (La Voz, Coahuila). Se dice "pueden" |
| 7 | No necesita estar al corriente | OK | El Imparcial 2026-10-04 cita al Infonavit; confirmar |
| 8 | Cubre el total de la deuda | OK | |
| 9 | Llamar a Infonatel 800 008 3900 → número de caso | OK | Un medio escribió 800-009-3900 (typo); usa 800 008 3900 tras confirmar |
| 10 | 5 días hábiles para subir documentos o el caso se cancela | OK | Infonavit vía Expansión/Fox |
| 11 | Acta de defunción + ID del fallecido + ID y acta de nacimiento de quien tramita (+ carta de crédito conyugal si aplica; apostilla si murió en el extranjero) | OK | |
| 12 | Cita en Centro de Servicio Infonavit con originales y copias | OK | Confirmar si hoy se puede hacer 100 % en línea |
| 13 | Luego se tramita cancelar la hipoteca | OK | |
| 14 | Crédito conyugal/mancomunado: solo se liquida la parte del fallecido | VERIFICAR | N+ lo afirma |
| 15 | Banco: otras reglas y plazo para avisar (CONDUSEF cita 180 días naturales y estar al corriente) | OK (genérico) | No digas "180" en voz; si lo pones en pantalla, verifícalo |
| 16 | Se hereda la casa, no la deuda | OK | |
| 17 | Testamento facilita el trámite | OK | |
| 19 | >90 % de trabajadores sin beneficiarios en Afore (Amafore) | OK | Infobae 2026-06-25; Amafore/SURA |
| 20 | Sin designar decide la ley; beneficiarios legales pasan por IMSS/ISSSTE | OK | Designados/sustitutos van directo a la Afore |
| 21 | Registro gratis en app; hasta 5 personas con porcentajes | OK | Ruta "Mi Perfil → Modificar datos → Beneficiarios" (puede variar por Afore) |
| 22 | SARTEL 55 1328 5000 con CURP, sin costo | OK | Confirmar número en CONSAR |

### 4.2 Reglas de redacción legal
- Verbos de alcance honesto: "puede", "pueden", "según el Infonavit". Nunca "garantizado".
- Beat 24 obligatorio: "información general, no asesoría legal".
- No des montos reales de deuda. El contador de la casita muestra un monto **ilustrativo** con etiqueta `EJEMPLO`.
- Fovissste, créditos bancarios y cofinanciamientos tienen reglas propias: el video solo menciona el caso bancario (beat 15).
- Si al verificar una fila cambia (p. ej. plazo distinto de 5 días), edita guion, subtítulos y utilería **antes** de generar audio.

---

## 5. Guion maestro (texto exacto = campo `texto` del `guion.json`)

**Métricas:** 468 palabras · 37 frases (12.6 pal./frase) · "pero"+"entonces" = 7 (1.5 %) · gancho 17 palabras (≈ 5.1 s) · cierre con "felicidades" y "ya puedes". Voz ≈ 3.3 palabras/s → duración estimada ≈ 151 s, WPM ≈ 185.

Escritura: segunda persona, palabras cortas (suben el WPM sin acelerar la voz), una idea por frase, sin jerga. Cifras habladas en letra; teléfonos **solo en pantalla** (el TTS lee mal los dígitos).

| # | Acto | Texto (locución) | Titular (acento) | Bomba |
|---|---|---|---|---|
| 1 | Gancho | Si mueres debiendo tu casa del Infonavit, la deuda se cancela. Pero solo si alguien la pide. | SI MUERES DEBIENDO TU CASA (MUERES) | CANCELA |
| 2 | Gancho | Mucha gente cree lo contrario: que la familia hereda la deuda, o peor, que se queda sin casa. | MUCHOS CREEN LO CONTRARIO (CONTRARIO) | SIN CASA |
| 3 | Gancho | Pero todos los créditos del Infonavit traen un seguro por fallecimiento. Se llama Autoseguro por Defunción. | UN SEGURO ESCONDIDO (ESCONDIDO) | SEGURO |
| 4 | Gancho | Y aquí está el problema: no se activa solo. Alguien de tu familia tiene que pedirlo, y muchos no saben cómo. | NO SE ACTIVA SOLO (SOLO) | SOLO |
| 5 | Gancho | Te digo los pasos, el plazo que no puedes perder, y un segundo botón que casi nadie presiona. | LO QUE VAS A SABER (SABER) | PLAZO |
| 6 | Trampa | Si nadie avisa, el crédito sigue en pie. Entonces pueden llegar avisos de cobro, justo cuando la familia está de luto. | SI NADIE AVISA (NADIE) | COBRO |
| 7 | Trampa | Pero escucha esto: el seguro se puede pedir aunque el crédito no estuviera al corriente. | AUNQUE ESTÉ ATRASADO (ATRASADO) | AUNQUE |
| 8 | Trampa | Cubre el total de lo que se debe. Es un seguro que ya está en tu crédito: solo falta que tu familia sepa que existe. | YA ESTÁ EN TU CRÉDITO (CRÉDITO) | TOTAL |
| 9 | Pasos | Paso uno: tu familia llama a Infonatel y pide un número de caso por Autoseguro por Defunción. | 1. LLAMA A INFONATEL (LLAMA) | LLAMA |
| 10 | Pasos | Paso dos: tienen cinco días hábiles para subir los documentos al portal. Si se pasan, el caso se cancela solo. | 2. SOLO 5 DÍAS HÁBILES (5 DÍAS) | CINCO |
| 11 | Pasos | Necesitan cuatro documentos: acta de defunción, identificación de quien falleció, y la identificación y acta de nacimiento de quien hace el trámite. | LOS CUATRO DOCUMENTOS (CUATRO) | CUATRO |
| 12 | Pasos | Paso tres: van a su cita en el Centro de Servicio Infonavit con los documentos originales y copias. | 3. ACUDE A TU CITA (CITA) | CITA |
| 13 | Pasos | Paso cuatro: cuando el seguro libera la deuda, piden cancelar la hipoteca, para que la casa quede limpia. | 4. CANCELA LA HIPOTECA (HIPOTECA) | HIPOTECA |
| 14 | Matiz | Un detalle importante: si el crédito era de pareja, solo se liquida la parte de quien falleció. | ¿CRÉDITO DE PAREJA? (PAREJA) | PAREJA |
| 15 | Matiz | Si tu crédito es de un banco, cambia: el seguro tiene otras reglas y un plazo para avisar. Pide tu póliza y léela hoy. | ¿Y SI ES DE BANCO? (BANCO) | BANCO |
| 16 | Casa | Y la casa, ¿de quién es? Lo que se hereda es la casa, no la deuda. | LA CASA SÍ SE HEREDA (CASA) | DEUDA |
| 17 | Casa | Pero para que la casa pase a tus herederos con menos trámites, ayuda dejar un testamento. | DEJA UN TESTAMENTO (TESTAMENTO) | TESTAMENTO |
| 18 | Afore | Ahora sí, el segundo botón: tu Afore, el ahorro de todos los años que cotizaste. | EL SEGUNDO BOTÓN (SEGUNDO) | AFORE |
| 19 | Afore | Más del noventa por ciento de los trabajadores no ha designado beneficiarios en su Afore. | MÁS DEL 90 % (90 %) | NOVENTA |
| 20 | Afore | Entonces, si no lo haces tú, decide la ley, y tu familia tiene que pasar primero por el IMSS o el ISSSTE. | DECIDE LA LEY (LEY) | LEY |
| 21 | Afore | Registrar beneficiarios es gratis, y se hace desde la app AforeMóvil en unos minutos. | REGÍSTRALOS GRATIS (GRATIS) | GRATIS |
| 22 | Afore | Pero ¿y si no sabes en cuál Afore estás? Llama a SARTEL, sin costo, con tu CURP en la mano. | ¿NO SABES TU AFORE? (AFORE) | SARTEL |
| 23 | Cierre | Ahora haz esto: en una hoja escribe tu número de seguridad social, tu crédito Infonavit, tu Afore y estos dos teléfonos. Y guárdala donde tu familia la encuentre. | LA HOJA PARA TU FAMILIA (HOJA) | HOJA |
| 24 | Cierre | Confirma los requisitos vigentes con el Infonavit: esto es información general, no asesoría legal. | INFORMACIÓN GENERAL (GENERAL) | CONFIRMA |
| 25 | Cierre | Felicidades: ya sabes lo que tu familia necesitaría saber. Y ya puedes mandárselo a quien lleve los papeles de tu casa. | FELICIDADES (FELICIDADES) | FELICIDADES |

Cada **bomba** aparece literalmente en el texto de su beat (requisito de `definir_bombas.mjs`). Mantén `BOMBAS` (utilería) = `BOMBAS_TEXTO` (script).

### 5.1 Palabras de reserva (si la duración real < 148 s tras generar audio)
Inserta como beats extra solo si hace falta, sin romper la curva (y vuelve a correr pre-vuelo):
- **R1 (tras el beat 22, 22 palabras):** "Y ojo: si cambiaste de trabajo, puedes tener más de una Afore. Revisa cuántas cuentas hay a tu nombre." (VERIFICAR: medios 2026 lo reportan).
- **R2 (tras el beat 17, 14 palabras):** "Y si ya tienes testamento, revísalo cada vez que cambie tu familia." (consejo general, sin dato).
No agregues R3+ ni datos nuevos sin fuente.

### 5.2 Ganchos alternativos (no publicar varios el mismo día)
- A (principal, el del beat 1).
- B: "Si estás pagando tu casa del Infonavit, ya tienes un seguro de vida. Pero tu familia no lo sabe." (18 palabras; fórmula Stupy "Si… ya tienes… pero").
- C: "Tu casa del Infonavit tiene un botón que cancela la deuda. Y nadie en tu familia sabe dónde está." (18 palabras).
Si cambias el gancho, reajusta bomba/titular del beat 1 y el SFX.

### 5.3 Cómo lograr WPM ≥ 175 y 150+ s a la vez
1. `duracionMinSeg` de cada beat ≈ duración de voz + pausas (tabla de la sec. 6); **nunca más**.
2. Tras `generar_audio`, calcula `suma(duracionVozSeg)/palabras`. Si la voz va < 185 wpm de habla, acorta frases sustituyendo palabras largas por cortas antes de recortar contenido.
3. Si el QA marca WPM 172–174 con todo lo demás ≥ 85/100, acepta con `actualizar_estado.mjs --visto=qa` y documenta en la bitácora; no aceleres artificialmente la voz.

---

## 6. `guion.json` listo para copiar

> Esquema idéntico al de `cuenta_congelada`. `sfx` usa `enSeg` (absoluto) o `enProgreso` (0–1 del beat). La pista `fondo_casita_v1.wav` se genera en la sec. 9.2 antes del audio. Curva SFX: 5/beat al inicio, 6/beat en beats 15–22 (≈ 60–90 %), 3–4 en el cierre. Total = 127.

```json
{
  "voz": {
    "motor": "qwen3tts",
    "modelo": "Qwen/Qwen3-TTS-12Hz-0.6B-Base",
    "referenciaWav": "libreria/audio/voces/narrador_principal.wav",
    "referenciaJson": "libreria/audio/voces/narrador_principal.json",
    "textoReferencia": null,
    "idioma": "es",
    "perfil": "narrador_principal"
  },
  "musica": {
    "pista": "fondo_casita_v1",
    "archivo": "libreria/audio/musica/fondo_casita_v1.wav",
    "loop": true,
    "volumenDb": -12,
    "ducking": { "threshold": 0.12, "ratio": 1.4, "attack": 30, "release": 250 },
    "fadeInSeg": 0.4,
    "fadeOutSeg": 1.2
  },
  "beats": [
    { "id": "beat_01", "titularSugerido": "SI MUERES DEBIENDO TU CASA", "texto": "Si mueres debiendo tu casa del Infonavit, la deuda se cancela. Pero solo si alguien la pide.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 5.4,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -6, "clase": "titulo" },
        { "nombre": "odometro_rodar", "enProgreso": 0.2, "volumenDb": -10, "clase": "ui" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.56, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "alerta_ping", "enProgreso": 0.88, "volumenDb": -9, "clase": "ui" },
        { "nombre": "whoosh_entrada", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans" } ] },
    { "id": "beat_02", "titularSugerido": "MUCHOS CREEN LO CONTRARIO", "texto": "Mucha gente cree lo contrario: que la familia hereda la deuda, o peor, que se queda sin casa.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 5.7,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "latido_grave", "enProgreso": 0.4, "volumenDb": -11, "clase": "tension" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.84, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "tachon_marcador", "enProgreso": 0.88, "volumenDb": -9, "clase": "letra" },
        { "nombre": "whoosh_corto", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans" } ] },
    { "id": "beat_03", "titularSugerido": "UN SEGURO ESCONDIDO", "texto": "Pero todos los créditos del Infonavit traen un seguro por fallecimiento. Se llama Autoseguro por Defunción.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 5.1,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "barrido_papel", "enProgreso": 0.3, "volumenDb": -10, "clase": "movimiento" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.5, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "sello_goma", "enProgreso": 0.54, "volumenDb": -8, "clase": "sello" },
        { "nombre": "barrido_papel", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans", "pan": 0.5 } ] },
    { "id": "beat_04", "titularSugerido": "NO SE ACTIVA SOLO", "texto": "Y aquí está el problema: no se activa solo. Alguien de tu familia tiene que pedirlo, y muchos no saben cómo.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 6.6,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "alerta_ping", "enProgreso": 0.25, "volumenDb": -9, "clase": "ui" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.4, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "clank_metal", "enProgreso": 0.44, "volumenDb": -9, "clase": "metal" },
        { "nombre": "click_ui", "enProgreso": 0.82, "volumenDb": -11, "clase": "ui" },
        { "nombre": "whoosh_corto", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans", "tonoSt": -2 } ] },
    { "id": "beat_05", "titularSugerido": "LO QUE VAS A SABER", "texto": "Te digo los pasos, el plazo que no puedes perder, y un segundo botón que casi nadie presiona.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 5.6,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "click_ui", "enProgreso": 0.22, "volumenDb": -11, "clase": "ui" },
        { "nombre": "tictac_reloj", "enProgreso": 0.4, "volumenDb": -11, "clase": "ambiente" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.45, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "click_ui", "enProgreso": 0.8, "volumenDb": -11, "clase": "ui" },
        { "nombre": "whoosh_entrada", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans" } ] },
    { "id": "beat_06", "titularSugerido": "SI NADIE AVISA", "texto": "Si nadie avisa, el crédito sigue en pie. Entonces pueden llegar avisos de cobro, justo cuando la familia está de luto.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 6.6,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "tictac_reloj", "enProgreso": 0.25, "volumenDb": -11, "clase": "ambiente" },
        { "nombre": "rasgado_ticket", "enProgreso": 0.5, "volumenDb": -9, "clase": "trans" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.68, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "impacto_suave", "enProgreso": 0.72, "volumenDb": -8, "clase": "impacto" },
        { "nombre": "whoosh_corto", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans" } ] },
    { "id": "beat_07", "titularSugerido": "AUNQUE ESTÉ ATRASADO", "texto": "Pero escucha esto: el seguro se puede pedir aunque el crédito no estuviera al corriente.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 4.8,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "glitch_error", "enProgreso": 0.2, "volumenDb": -11, "clase": "ui" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.5, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "cierre_feliz", "enProgreso": 0.85, "volumenDb": -10, "clase": "ui" },
        { "nombre": "barrido_papel", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans", "pan": -0.4 } ] },
    { "id": "beat_08", "titularSugerido": "YA ESTÁ EN TU CRÉDITO", "texto": "Cubre el total de lo que se debe. Es un seguro que ya está en tu crédito: solo falta que tu familia sepa que existe.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 7.8,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.2, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "odometro_rodar", "enProgreso": 0.24, "volumenDb": -10, "clase": "ui" },
        { "nombre": "sello_llenado", "enProgreso": 0.45, "volumenDb": -9, "clase": "sello" },
        { "nombre": "click_ui", "enProgreso": 0.75, "volumenDb": -11, "clase": "ui" },
        { "nombre": "whoosh_entrada", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans" } ] },
    { "id": "beat_09", "titularSugerido": "1. LLAMA A INFONATEL", "texto": "Paso uno: tu familia llama a Infonatel y pide un número de caso por Autoseguro por Defunción.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 5.4,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.34, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "alerta_ping", "enProgreso": 0.38, "volumenDb": -8, "clase": "ui" },
        { "nombre": "tecla_maquina", "enProgreso": 0.6, "volumenDb": -11, "clase": "ui" },
        { "nombre": "click_ui", "enProgreso": 0.85, "volumenDb": -11, "clase": "ui" },
        { "nombre": "whoosh_corto", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans", "tonoSt": 2 } ] },
    { "id": "beat_10", "titularSugerido": "2. SOLO 5 DÍAS HÁBILES", "texto": "Paso dos: tienen cinco días hábiles para subir los documentos al portal. Si se pasan, el caso se cancela solo.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 6.3,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.3, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "tictac_reloj", "enProgreso": 0.4, "volumenDb": -11, "clase": "ambiente" },
        { "nombre": "click_ui", "enProgreso": 0.5, "volumenDb": -11, "clase": "ui" },
        { "nombre": "tachon_marcador", "enProgreso": 0.88, "volumenDb": -9, "clase": "letra" },
        { "nombre": "rasgado_ticket", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans" } ] },
    { "id": "beat_11", "titularSugerido": "LOS CUATRO DOCUMENTOS", "texto": "Necesitan cuatro documentos: acta de defunción, identificación de quien falleció, y la identificación y acta de nacimiento de quien hace el trámite.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 6.9,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.14, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "pagina_voltea", "enProgreso": 0.3, "volumenDb": -10, "clase": "papel" },
        { "nombre": "sello_goma", "enProgreso": 0.5, "volumenDb": -8, "clase": "sello" },
        { "nombre": "pagina_voltea", "enProgreso": 0.7, "volumenDb": -10, "clase": "papel" },
        { "nombre": "whoosh_entrada", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans" } ] },
    { "id": "beat_12", "titularSugerido": "3. ACUDE A TU CITA", "texto": "Paso tres: van a su cita en el Centro de Servicio Infonavit con los documentos originales y copias.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 5.7,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.34, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "anillo_tintineo", "enProgreso": 0.38, "volumenDb": -10, "clase": "ui" },
        { "nombre": "puerta_boveda", "enProgreso": 0.6, "volumenDb": -10, "clase": "metal" },
        { "nombre": "sello_goma", "enProgreso": 0.82, "volumenDb": -8, "clase": "sello" },
        { "nombre": "barrido_papel", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans", "pan": 0.4 } ] },
    { "id": "beat_13", "titularSugerido": "4. CANCELA LA HIPOTECA", "texto": "Paso cuatro: cuando el seguro libera la deuda, piden cancelar la hipoteca, para que la casa quede limpia.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 5.7,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "llave_abrir", "enProgreso": 0.3, "volumenDb": -9, "clase": "metal" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.56, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "clank_metal", "enProgreso": 0.6, "volumenDb": -9, "clase": "metal" },
        { "nombre": "confeti_pop", "enProgreso": 0.88, "volumenDb": -9, "clase": "ui" },
        { "nombre": "whoosh_corto", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans" } ] },
    { "id": "beat_14", "titularSugerido": "¿CRÉDITO DE PAREJA?", "texto": "Un detalle importante: si el crédito era de pareja, solo se liquida la parte de quien falleció.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 5.4,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "alerta_ping", "enProgreso": 0.2, "volumenDb": -9, "clase": "ui" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.52, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "rasgado_ticket", "enProgreso": 0.56, "volumenDb": -9, "clase": "trans" },
        { "nombre": "impacto_suave", "enProgreso": 0.8, "volumenDb": -8, "clase": "impacto" },
        { "nombre": "whoosh_entrada", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans" } ] },
    { "id": "beat_15", "titularSugerido": "¿Y SI ES DE BANCO?", "texto": "Si tu crédito es de un banco, cambia: el seguro tiene otras reglas y un plazo para avisar. Pide tu póliza y léela hoy.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 7.5,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.22, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "clank_metal", "enProgreso": 0.26, "volumenDb": -9, "clase": "metal" },
        { "nombre": "tictac_reloj", "enProgreso": 0.5, "volumenDb": -11, "clase": "ambiente" },
        { "nombre": "pagina_voltea", "enProgreso": 0.7, "volumenDb": -10, "clase": "papel" },
        { "nombre": "click_ui", "enProgreso": 0.88, "volumenDb": -11, "clase": "ui" },
        { "nombre": "barrido_papel", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans", "pan": -0.5 } ] },
    { "id": "beat_16", "titularSugerido": "LA CASA SÍ SE HEREDA", "texto": "Y la casa, ¿de quién es? Lo que se hereda es la casa, no la deuda.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 5.1,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "llave_abrir", "enProgreso": 0.35, "volumenDb": -9, "clase": "metal" },
        { "nombre": "tachon_marcador", "enProgreso": 0.78, "volumenDb": -9, "clase": "letra" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.82, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "succion_vacio", "enProgreso": 0.86, "volumenDb": -9, "clase": "metal" },
        { "nombre": "cierre_feliz", "enProgreso": 0.92, "volumenDb": -10, "clase": "ui" },
        { "nombre": "whoosh_corto", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans" } ] },
    { "id": "beat_17", "titularSugerido": "DEJA UN TESTAMENTO", "texto": "Pero para que la casa pase a tus herederos con menos trámites, ayuda dejar un testamento.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 5.1,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "pagina_voltea", "enProgreso": 0.3, "volumenDb": -10, "clase": "papel" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.74, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "sello_goma", "enProgreso": 0.78, "volumenDb": -8, "clase": "sello" },
        { "nombre": "tecla_maquina", "enProgreso": 0.9, "volumenDb": -11, "clase": "ui" },
        { "nombre": "whoosh_entrada", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans" } ] },
    { "id": "beat_18", "titularSugerido": "EL SEGUNDO BOTÓN", "texto": "Ahora sí, el segundo botón: tu Afore, el ahorro de todos los años que cotizaste.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 4.8,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "whoosh_corto", "enProgreso": 0.2, "volumenDb": -10, "clase": "movimiento" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.5, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "moneda_cae", "enProgreso": 0.6, "volumenDb": -10, "clase": "ui", "pan": 0.3 },
        { "nombre": "moneda_cae", "enProgreso": 0.75, "volumenDb": -10, "clase": "ui", "pan": -0.3 },
        { "nombre": "barrido_papel", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans", "pan": 0.5 } ] },
    { "id": "beat_19", "titularSugerido": "MÁS DEL 90 %", "texto": "Más del noventa por ciento de los trabajadores no ha designado beneficiarios en su Afore.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 4.8,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "solari_flip", "enProgreso": 0.25, "volumenDb": -9, "clase": "ui" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.3, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "odometro_rodar", "enProgreso": 0.4, "volumenDb": -10, "clase": "ui" },
        { "nombre": "impacto_suave", "enProgreso": 0.7, "volumenDb": -8, "clase": "impacto" },
        { "nombre": "whoosh_entrada", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans" } ] },
    { "id": "beat_20", "titularSugerido": "DECIDE LA LEY", "texto": "Entonces, si no lo haces tú, decide la ley, y tu familia tiene que pasar primero por el IMSS o el ISSSTE.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 6.9,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.34, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "sello_goma", "enProgreso": 0.38, "volumenDb": -8, "clase": "sello" },
        { "nombre": "tictac_reloj", "enProgreso": 0.6, "volumenDb": -11, "clase": "ambiente" },
        { "nombre": "clank_metal", "enProgreso": 0.75, "volumenDb": -9, "clase": "metal" },
        { "nombre": "rasgado_ticket", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans" } ] },
    { "id": "beat_21", "titularSugerido": "REGÍSTRALOS GRATIS", "texto": "Registrar beneficiarios es gratis, y se hace desde la app AforeMóvil en unos minutos.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 4.5,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.36, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "click_ui", "enProgreso": 0.5, "volumenDb": -11, "clase": "ui" },
        { "nombre": "click_ui", "enProgreso": 0.65, "volumenDb": -11, "clase": "ui" },
        { "nombre": "cierre_feliz", "enProgreso": 0.88, "volumenDb": -10, "clase": "ui" },
        { "nombre": "whoosh_corto", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans", "tonoSt": 2 } ] },
    { "id": "beat_22", "titularSugerido": "¿NO SABES TU AFORE?", "texto": "Pero ¿y si no sabes en cuál Afore estás? Llama a SARTEL, sin costo, con tu CURP en la mano.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 6.3,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "alerta_ping", "enProgreso": 0.3, "volumenDb": -9, "clase": "ui" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.62, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "tecla_maquina", "enProgreso": 0.7, "volumenDb": -11, "clase": "ui" },
        { "nombre": "anillo_tintineo", "enProgreso": 0.88, "volumenDb": -10, "clase": "ui" },
        { "nombre": "whoosh_entrada", "enProgreso": 0.97, "volumenDb": -9, "clase": "trans" } ] },
    { "id": "beat_23", "titularSugerido": "LA HOJA PARA TU FAMILIA", "texto": "Ahora haz esto: en una hoja escribe tu número de seguridad social, tu crédito Infonavit, tu Afore y estos dos teléfonos. Y guárdala donde tu familia la encuentre.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.4, "duracionMinSeg": 8.8,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.3, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "tecla_maquina", "enProgreso": 0.5, "volumenDb": -11, "clase": "ui" },
        { "nombre": "sello_goma", "enProgreso": 0.82, "volumenDb": -8, "clase": "sello" } ] },
    { "id": "beat_24", "titularSugerido": "INFORMACIÓN GENERAL", "texto": "Confirma los requisitos vigentes con el Infonavit: esto es información general, no asesoría legal.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.3, "duracionMinSeg": 4.5,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -8, "clase": "titulo" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.1, "volumenDb": -8, "clase": "bomba" },
        { "nombre": "sello_goma", "enProgreso": 0.7, "volumenDb": -9, "clase": "sello" } ] },
    { "id": "beat_25", "titularSugerido": "FELICIDADES", "texto": "Felicidades: ya sabes lo que tu familia necesitaría saber. Y ya puedes mandárselo a quien lleve los papeles de tu casa.", "pausaPreSeg": 0.06, "pausaPostSeg": 0.5, "duracionMinSeg": 6.9,
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7, "clase": "titulo" },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.08, "volumenDb": -7, "clase": "bomba" },
        { "nombre": "confeti_pop", "enProgreso": 0.12, "volumenDb": -8, "clase": "ui" },
        { "nombre": "cierre_feliz", "enProgreso": 0.8, "volumenDb": -9, "clase": "ui" } ] }
  ]
}
```

**Nota:** total de SFX del bloque ≈ 127 (≈ 50/min a 151 s; ≈ 5.1/beat). `beat_15` y `beat_16` traen 7: si el QA marca `sfx_por_beat` (> 6.5 de promedio) quita un `click_ui`/`whoosh_corto` de cada uno; el promedio global es lo que puntúa.

### 6.1 Alinear SFX a palabras reales (recomendado, 0 tokens)
Tras `anclas:palabras`, crea `utileria/alinear_sfx.mjs` (patrón de `definir_bombas.mjs`) que lea `anclasPalabras.js` y reescriba en `guion.json` el `bomba_riser_hit` de cada beat con `enSeg = tBomba − 0.02` (quitando `enProgreso`), y mueva de la misma forma el SFX "gemelo" (el que sigue a ≤ 0.06 s). Después vuelve a correr `generar_audio` (reutiliza voces de caché y re-mezcla). Objetivo: golpe visual en [−0.10, +0.03] s del SFX.

---

## 7. `proyecto.json` listo para copiar
Duraciones estimadas = `duracionMinSeg`; los reales los sobrescribe `scripts/sincronizar_duraciones_beats.mjs` tras el audio.

```json
{
  "id": "seguro_casa_infonavit",
  "titulo": "Si mueres debiendo tu casa del Infonavit, la deuda se cancela, pero solo si tu familia lo pide",
  "descripcion": "Short vertical (720x1280, 30 fps) sobre el Autoseguro por Defunción del Infonavit (que no se activa solo), sus pasos y plazo, y el segundo botón: registrar beneficiarios en la Afore. Concepto LA CASITA Y SUS DOS BOTONES (papel 2D cinético, paleta talavera cálida). Informativo, no es asesoría legal.",
  "resolucion": { "ancho": 720, "alto": 1280 },
  "fps": 30,
  "duracionSeg": 151.0,
  "estado": "activo",
  "beats": [
    { "id": "beat_01", "archivo": "beats/beat_01.js", "duracionSeg": 5.4, "titulo": "Gancho: se cancela si alguien la pide" },
    { "id": "beat_02", "archivo": "beats/beat_02.js", "duracionSeg": 5.7, "titulo": "El miedo: heredar deuda o perder casa" },
    { "id": "beat_03", "archivo": "beats/beat_03.js", "duracionSeg": 5.1, "titulo": "Existe el Autoseguro por Defuncion" },
    { "id": "beat_04", "archivo": "beats/beat_04.js", "duracionSeg": 6.6, "titulo": "No se activa solo" },
    { "id": "beat_05", "archivo": "beats/beat_05.js", "duracionSeg": 5.6, "titulo": "Promesa: pasos, plazo, segundo boton" },
    { "id": "beat_06", "archivo": "beats/beat_06.js", "duracionSeg": 6.6, "titulo": "Si nadie avisa: el credito sigue" },
    { "id": "beat_07", "archivo": "beats/beat_07.js", "duracionSeg": 4.8, "titulo": "Aunque no estuviera al corriente" },
    { "id": "beat_08", "archivo": "beats/beat_08.js", "duracionSeg": 7.8, "titulo": "Cubre el total; ya esta en tu credito" },
    { "id": "beat_09", "archivo": "beats/beat_09.js", "duracionSeg": 5.4, "titulo": "Paso 1: llamar a Infonatel" },
    { "id": "beat_10", "archivo": "beats/beat_10.js", "duracionSeg": 6.3, "titulo": "Paso 2: cinco dias habiles" },
    { "id": "beat_11", "archivo": "beats/beat_11.js", "duracionSeg": 6.9, "titulo": "Los cuatro documentos" },
    { "id": "beat_12", "archivo": "beats/beat_12.js", "duracionSeg": 5.7, "titulo": "Paso 3: la cita" },
    { "id": "beat_13", "archivo": "beats/beat_13.js", "duracionSeg": 5.7, "titulo": "Paso 4: cancelar la hipoteca" },
    { "id": "beat_14", "archivo": "beats/beat_14.js", "duracionSeg": 5.4, "titulo": "Credito de pareja" },
    { "id": "beat_15", "archivo": "beats/beat_15.js", "duracionSeg": 7.5, "titulo": "Si es de banco" },
    { "id": "beat_16", "archivo": "beats/beat_16.js", "duracionSeg": 5.1, "titulo": "Se hereda la casa, no la deuda" },
    { "id": "beat_17", "archivo": "beats/beat_17.js", "duracionSeg": 5.1, "titulo": "Deja un testamento" },
    { "id": "beat_18", "archivo": "beats/beat_18.js", "duracionSeg": 4.8, "titulo": "El segundo boton: tu Afore" },
    { "id": "beat_19", "archivo": "beats/beat_19.js", "duracionSeg": 4.8, "titulo": "Mas del 90 por ciento sin beneficiarios" },
    { "id": "beat_20", "archivo": "beats/beat_20.js", "duracionSeg": 6.9, "titulo": "Si no lo haces tu, decide la ley" },
    { "id": "beat_21", "archivo": "beats/beat_21.js", "duracionSeg": 4.5, "titulo": "Registralos gratis" },
    { "id": "beat_22", "archivo": "beats/beat_22.js", "duracionSeg": 6.3, "titulo": "Donde esta tu Afore: SARTEL" },
    { "id": "beat_23", "archivo": "beats/beat_23.js", "duracionSeg": 8.8, "titulo": "La hoja para tu familia" },
    { "id": "beat_24", "archivo": "beats/beat_24.js", "duracionSeg": 4.5, "titulo": "Informacion general" },
    { "id": "beat_25", "archivo": "beats/beat_25.js", "duracionSeg": 6.9, "titulo": "Felicidades y enviar" }
  ]
}
```

---

## 8. Dirección de arte: LA CASITA Y SUS DOS BOTONES

### 8.1 Idea rectora
Una **casita de papel** (techo plano con tinaco, puerta, ventana: la casa de interés social mexicana) es el héroe constante. En su pared hay una **caja de emergencia con cristal** y un **botón rosa** rotulado `AUTOSEGURO POR DEFUNCIÓN`; está cubierto de polvo/telarañas: nadie lo presiona. El video enseña **cómo se presiona** (pasos 1–4). Luego aparece un **segundo botón cobalto** `BENEFICIARIOS` junto a una **alcancía de barro** (la Afore). La familia son **siluetas de papel** (`crearSilueta`); la persona fallecida es **solo una silueta punteada** que se desvanece, jamás una imagen dramática. Tono: cálido, claro, respetuoso, sin sensacionalismo.
Un **contador ilustrativo de deuda** (odómetro, fuente mono) cuelga sobre la casita y baja a `$ 0` al final; siempre con etiqueta `EJEMPLO`.

### 8.2 Paleta propia (`utileria/casita.js`, constante `C`)
```js
export const C = {
  solPastel: '#FFE08A',      // acto 1 y 6 (fondo)
  duraznoRosado: '#FFD1C2',  // acto 2 (fondo, trampa)
  turquesaPalido: '#C5ECE6', // acto 3 (fondo, pasos)
  crema: '#FFF3D6',          // acto 4 (fondo, casa)
  talaveraPalido: '#D6E4FF', // acto 5 (fondo, Afore)
  rosa: '#E91E75',           // botón 1 AUTOSEGURO / acento principal
  cobalto: '#1F4FBF',        // botón 2 BENEFICIARIOS / ley / institución
  turquesa: '#12A9A0',       // pasos / teléfono
  nopal: '#2E9E4F',          // solución, "libre de deuda", checks
  terracota: '#E8704A',      // casita, alcancía
  rojo: '#E5392E',           // deuda, plazo, peligro (uso escaso)
  amarillo: '#FFD23F',       // énfasis, bombas
  tinta: '#1A1423',          // contornos y texto
  blanco: '#FFFFFF',
};
```
Brillo medio objetivo > 0.55, contraste ≤ 0.25, saturación 0.17–0.42, nada de fondos oscuros ni gris medio. Rojo y rosa ocupan < 10 % del área. Rotación de fondos por acto (sin degradados oscuros). Evita estereotipos (sin sombreros ni mariachis); el `papel picado` es un **adorno sutil** del fondo (tiras en `fondo`, opacidad .35), no protagonista.

### 8.3 Tipografía
`utileria/fuentes.js`: registrar **Poppins** bajo la familia "Montserrat" (como hace `cuenta_congelada` con Inter): `['Montserrat', '/libreria/fuentes/poppins-900.woff2','900']`, `['Montserrat', '/libreria/fuentes/poppins-800.woff2','800']`, más `JetBrains Mono` 800/700 para cifras, teléfonos y contador. Así titular, bomba, subtítulos y componentes cambian sin tocar la librería.

### 8.4 Utilería a crear en `utileria/casita.js` (copiar el patrón de `hielada.js`)
Tablas: `FONDO_BEAT` (por acto, ver 8.2), `BOMBAS` (= sec. 5, color de fondo: `amarillo` salvo rojo en 2/4/6/10/14/20; texto `tinta`), `TITULO` (titular y acento de sec. 5), `TRANSICIONES` (8.7) y la fábrica **`crearBeat(n, { construir, render, camara })`** (copiar de `hielada.js`: crea escena, titular, bomba, subtítulos karaoke; aplica cámara y transición). Tabla `BOMBAS_TEXTO` idéntica en `utileria/definir_bombas.mjs`.

Componentes SVG (todos con `objeto(padre, html, w, h, {sombra})` y método `poner({x,y,s,r,op})`; trazo `tinta` 6 px; sombra desplazada):
| Función | Qué dibuja / estados |
|---|---|
| `crearCasita(padre)` | Casa de papel con tinaco, puerta y ventana. Métodos: `animo('calma'/'preocupada'/'libre')` (cambia color de ventana/puerta y nube/confeti), `rotulo(texto)` |
| `crearCajaBoton(padre,{color,rotulo})` | Caja con cristal + botón. `polvo(q)`, `presionar(q)` (se hunde), `luz(q)` (verde nopal), `romperCristal(q)` |
| `crearContadorDeuda(padre)` | Odómetro mono `$ 000 000` con chip `EJEMPLO`; `valor(v)`; tinta roja → nopal al llegar a 0 |
| `crearSiluetaFamilia(padre,{n})` | Siluetas (adulto/niña/niño) + silueta punteada que se desvanece (`recuerdo(q)`) |
| `crearTelefono(padre,{numero})` | Teléfono fijo/móvil genérico con pantalla mono; `timbre(t)`, `digitos(q)` (el número se escribe en pantalla) |
| `crearSemana5(padre)` | Cinta L–M–M–J–V con casillas que se marcan; `marcar(i)`, `vencer()` (sello rojo `CANCELADO`) |
| `crearCuatroDocs(padre)` | 4 documentos (acta defunción, ID fallecido, ID tramitante, acta nacimiento) que vuelan a una carpeta; `entrar(i,q)` |
| `crearVentanilla(padre)` | Edificio/ventanilla genérico "CENTRO DE SERVICIO" (sin logo) + ticket (`crearTicket`) |
| `crearCandadoHipoteca(padre)` | Cadena + candado `HIPOTECA`; `abrir(q)` |
| `crearCasaMitad(padre)` | Casa partida en dos mitades; la izquierda se pinta nopal (liquidada), la otra queda |
| `crearPoliza(padre)` | Documento con lupa y reloj (plazo) para beat 15 |
| `crearAncla(padre)` | Pelota-cadena `DEUDA` que se corta y cae (beat 16) |
| `crearAlcancia(padre)` | Alcancía de barro (cochinito) con monedas; `monedas(q)` |
| `crearWaffle100(padre)` | Cuadrícula 10×10 de personitas: 90 grises (`sin beneficiario`), 10 nopal; `llenar(q)` |
| `crearDosCarriles(padre)` | Camino largo con 3 paradas (IMSS/ISSSTE, resolución, Afore) vs camino recto directo; una figurita recorre cada uno |
| `crearAppBeneficiarios(padre)` | Pantalla de app genérica: `Mi Perfil › Modificar datos › Beneficiarios`, 5 ranuras con porcentajes; `agregar(i)` |
| `crearHoja(padre)` | Hoja con renglones que se escriben (trazo `stroke-dashoffset`): NSS · Infonavit · Afore · 800 008 3900 · 55 1328 5000 (mono) |
| `crearSello(padre,{texto})` | Reusa `crearSelloCircular` con textos `INFORMACIÓN GENERAL`, `FELICIDADES`, `LIBRE DE DEUDA` |
| `crearPapelPicado(padre)` | Tiras de banderines para `fondo` (adorno sutil) |

Los **números/teléfonos en pantalla** se dibujan en JetBrains Mono ≥ 54 px y deben quedar **estáticos y legibles ≥ 1.2 s** (es lo que la gente captura y guarda).

### 8.5 Reglas por beat
- Un solo golpe visual por palabra clave, dentro de [−0.10, +0.03] s del SFX (usa `sfx('nombre', fallback)` y `tBomba` como en `cuenta_congelada/beats/beat_01.js`).
- Titular asentado y quieto en ≤ 0.35 s; fotograma 0 **nunca** cubierto (`X6_INICIAL` solo en beat 1) y **ya con casita + contador + botón visibles** en f0.
- **Nada estático > 2.0 s**: respiración de la casita, polvo flotante, papel picado, contador, parpadeo de botón.
- Sin objetos bajo y = 860 (chocan con subtítulos); notas laterales en etiqueta vertical pegada al margen.
- La casita es el **ancla visual**: aparece (grande o reducida) en los actos 1–4 y 6; en el acto 5 la sustituyen la alcancía y el segundo botón (la casita queda en miniatura arriba a la izquierda como "botón 1 ✓").
- Cámara: no repetir la misma dos beats seguidos; `punch` en `tBomba` (amp .06–.09); `sacudidas` solo en impactos (beats 2, 6, 14, 20).

### 8.6 Storyboard (visual · animación · sincronía)
Convención: `tB` = `tBomba`. Fondo = color de acto. "Héroe" = zona x 36–674, y 350–845.

**Acto 1 — gancho (fondo `solPastel`)**
1. **Casita grande** centrada (heroe), contador `$ 480 000 EJEMPLO` sobre el techo ya rodando; botón rosa polvoso en la pared. Silueta punteada de persona junto a la puerta se desvanece (f0–f1.5 s, sin dramatismo). En `tB` ("cancela") el contador baja a `$ 0` con sello nopal `SE CANCELA` y confeti breve; en "alguien la pide" el botón **parpadea** y una mano de papel duda frente a él. Cámara: zoom 1.06→1.0, punch en tB. Salida X1 `rosa` der.
2. Fondo de gris cálido con **dos nubes de pensamiento**: (a) la familia con ancla `DEUDA` colgada, (b) la casita con cartel `SE VENDE` → ambos con tachón rojo al decir "sin casa" (`tachon_marcador`). `sacudidas` en tB. Salida X2 `blanco`.
3. La caja del botón **se enciende** (quita polvo con un trapito) y revela el rótulo `AUTOSEGURO POR DEFUNCIÓN` (letras que se estampan con `sello_goma` en tB "seguro"). Cámara closeup a la caja (zoom 1.24). Salida X3 `rosa`.
4. Casita pequeña a la izquierda; a la derecha el botón con **candado "NO SE ACTIVA SOLO"**; las siluetas de la familia pasan de largo sin verlo (signos `?` sobre sus cabezas). En tB ("solo") un cartel rojo `SOLO` cae sobre el botón. Salida X1 `turquesa` izq.
5. **Mapa de la promesa**: 3 fichas que entran una a una: `PASOS` (4 escalones), `PLAZO` (reloj/semana, borde rojo), `2.º BOTÓN` (botón cobalto tapado con `???`). En tB ("plazo") la ficha de plazo palpita en rojo. Sin números pequeños. Salida X4 `blanco`.

**Acto 2 — la trampa (fondo `duraznoRosado`)**
6. La casita se **apaga** (color gris, ventana oscura); un reloj de pared gira rápido; del buzón vuelan **sobres rojos `AVISO DE COBRO`** que se apilan frente a la puerta (uno por 4 frames desde tB−0.5). Silueta familiar de espaldas, cabizbaja. `sacudidas` en tB. Cuidado de tono: sin música dramática, sin lágrimas.
7. Contador de deuda con una **barra `PAGOS ATRASADOS`** en rojo que se llena; luego aparece una **llave dorada** que pasa por encima y el botón se pone **verde** a pesar de la barra. Bomba "aunque" = el botón brilla. `cierre_feliz` al final.
8. Contador baja a `$ 0` mientras un sello `CUBRE EL TOTAL`; la caja del botón aparece **dentro del recibo del crédito** (zoom a un documento "CRÉDITO" donde se ve la caja ya incluida). La familia mira el recibo con lupa. Salida X1 `blanco` der.

**Acto 3 — los pasos (fondo `turquesaPalido`)**
9. **Teléfono grande** (y 420–800) con pantalla `800 008 3900` (mono, 60 px) que se escribe dígito a dígito; icono de timbre. Chip `INFONATEL`. Un globo `NÚMERO DE CASO` aparece al final. Número estático ≥ 1.5 s.
10. **Semana de 5 casillas** L–V; se marcan una por una (check nopal) y sobre la 6.ª aparece un sello rojo `CANCELADO` tachado a modo de advertencia; cuenta regresiva visual con aro rojo pulsante en tB ("cinco"). Titular acento rojo.
11. **Cuatro documentos** entran volando a una carpeta en orden (1 acta defunción, 2 ID fallecido, 3 ID tramitante, 4 acta nacimiento), cada uno con casilla que se marca en su palabra. Chip pequeño `+ carta de crédito conyugal si aplica`.
12. **Ventanilla genérica** (`CENTRO DE SERVICIO`) con ticket de turno `crearTicket`; la silueta entra con una carpeta; se estampan `ORIGINAL` y `COPIA`. En tB ("cita") el ticket cambia a `SU TURNO`.
13. **Candado `HIPOTECA`** abre con llave (`llave_abrir`), la cadena cae; la casita vuelve a **color pleno** y una banda `LIBRE DE DEUDA` se estampa. Confeti en `confeti_pop`.
14. **Casa partida** en dos mitades: la mitad del fallecido se pinta nopal (`SE LIQUIDA`), la otra queda con el contador menor. Dos llaves distintas. `rasgado_ticket` en la costura en tB.
15. **Edificio de banco genérico** + póliza con lupa y reloj; cartel `OTRAS REGLAS` y un chip `LEE TU PÓLIZA`. (Si verificas el plazo de CONDUSEF, puedes añadir chip `AVISA A TIEMPO`; no pongas "180" sin confirmar.)

**Acto 4 — la casa (fondo `crema`)**
16. Casita con **ancla `DEUDA`** atada; unas tijeras de papel cortan la cadena y el ancla cae fuera del cuadro (`succion_vacio`) justo en tB ("deuda"); la casita queda ligera y sube un poco. Siluetas de herederos se acercan.
17. **Testamento**: documento con sello y pluma firmando (`ponerFirma`), flecha de la casita hacia `HEREDEROS` con menos "escalones" (compara 2 caminos: sin testamento = escalera larga con 5 peldaños; con testamento = 2). Bomba "testamento" = sello.

**Acto 5 — segundo botón (fondo `talaveraPalido`)**
18. Casita se reduce arriba a la izquierda con check nopal; entra la **alcancía de barro** y el **botón cobalto** `BENEFICIARIOS`; monedas caen en la alcancía (`moneda_cae`). Bomba "Afore" = rótulo en la alcancía.
19. **Waffle 10×10**: 90 personitas grises se encienden de a golpes (odómetro) y 10 en nopal; cifra gigante `90 %` (mono) sobre el waffle; debajo: `SIN BENEFICIARIOS`. Cámara pullBack para ver todo el waffle.
20. **Dos carriles**: izquierda (sin designar) camino largo con 3 paradas (`IMSS / ISSSTE` → `RESOLUCIÓN` → `AFORE`) y reloj; derecha (designado) camino recto a `AFORE`. Una figurita recorre cada uno; la izquierda se atasca. Bomba "ley" = balanza/martillo de papel sobre el camino largo.
21. **App genérica**: pantalla con `Mi Perfil › Modificar datos › Beneficiarios`; 5 ranuras con avatares y porcentajes que se llenan (`click_ui`); sello `GRATIS`. Cuidado: sin logos reales; texto `AforeMóvil` solo como rótulo.
22. **Teléfono** con `55 1328 5000` (mono 60 px) y una **tarjeta CURP genérica**; chip `SIN COSTO`. Número estático ≥ 1.5 s.

**Acto 6 — cierre (fondo `solPastel`)**
23. **La hoja** (`crearHoja`) con 5 renglones que se escriben en orden con la voz (NSS, Infonavit, Afore, dos teléfonos); al final se dobla y entra a un **cajón** rotulado `PARA MI FAMILIA` (la familia lo mira). Cámara closeup.
24. **Sello** `INFORMACIÓN GENERAL · NO ES ASESORÍA LEGAL` y una lupa sobre `infonavit.org.mx` (texto genérico, sin logo). Beat corto y limpio.
25. Casita **a color pleno** con ambos botones verdes, contador `$ 0`, familia sonriendo, sello `FELICIDADES` y confeti. En los últimos 2 s: texto grande `MÁNDASELO A QUIEN LLEVA LOS PAPELES DE TU CASA` (zona segura) y chip `GUÁRDALO`. Opcional: corte de 0.5 s al encuadre del frame 0 (casita + botón) para invitar a repetir.

### 8.7 Transiciones y cámara (sin repetir tipo seguido; X5 prohibida)
```js
export const TRANSICIONES = {
  1: { tipo: 'X1', color: C.rosa, dir: 'der' },   2: { tipo: 'X2', color: C.blanco },
  3: { tipo: 'X3', color: C.rosa },                4: { tipo: 'X1', color: C.turquesa, dir: 'izq' },
  5: { tipo: 'X4', color: C.blanco },              6: { tipo: 'X2', color: C.rojo },
  7: { tipo: 'X1', color: C.nopal, dir: 'der' },   8: { tipo: 'X3', color: C.turquesa },
  9: { tipo: 'X1', color: C.blanco, dir: 'izq' },  10: { tipo: 'X4', color: C.blanco },
  11: { tipo: 'X2', color: C.turquesa },           12: { tipo: 'X1', color: C.amarillo, dir: 'der' },
  13: { tipo: 'X3', color: C.nopal },              14: { tipo: 'X2', color: C.blanco },
  15: { tipo: 'X1', color: C.terracota, dir: 'izq' }, 16: { tipo: 'X4', color: C.blanco },
  17: { tipo: 'X1', color: C.cobalto, dir: 'der' }, 18: { tipo: 'X2', color: C.blanco },
  19: { tipo: 'X3', color: C.cobalto },            20: { tipo: 'X1', color: C.blanco, dir: 'izq' },
  21: { tipo: 'X4', color: C.blanco },             22: { tipo: 'X2', color: C.amarillo },
  23: { tipo: 'X1', color: C.nopal, dir: 'der' },  24: { tipo: 'X3', color: C.amarillo },
};
```
Cámaras sugeridas (`camaraCapas`): 1 zoom [1.06,1.0] · 2 rot [0.6,−0.6] + sacudida · 3 closeup caja · 4 pan lateral suave · 5 foco (blur fondo) · 6 zoom [1.0,1.08] · 7 whip leve · 8 closeup recibo · 9 zoom [1.05,1.0] · 10 punch + zoom · 11 pan sobre la carpeta · 12 roll 2° · 13 pullBack · 14 sacudida en costura · 15 pan izq · 16 closeup tijeras · 17 zoom [1.0,1.06] · 18 pullBack · 19 pullBack grande · 20 pan siguiendo figurita · 21 closeup pantalla · 22 zoom [1.04,1.0] · 23 closeup hoja · 24 fija · 25 zoom [1.0,1.1].

---

## 9. Ingeniería de audio

### 9.1 Voz
`narrador_principal` (única). Textos y pausas de la sec. 6: `pausaPreSeg 0.06`, `pausaPostSeg 0.3` (0.4 en beat 23, 0.5 en beat 25). Teléfonos y cifras exactas **no se locutan**; se ven en pantalla. Sustituye palabras largas por cortas si el WPM de voz baja de 185.

### 9.2 Música nueva `fondo_casita_v1.wav` (huella distinta a `fondo_hielo_v1`)
Crear `scripts/generar_fondo_casita.py` copiando `scripts/generar_fondo_hielo.py` (composición 100 % original, sin samples ni melodías reconocibles) y cambiando semilla, tempo, tonalidad y timbres. Salida: `libreria/audio/musica/fondo_casita_v1.wav`, 44.1/48 kHz, ≥ 170 s (en loop).
| Parámetro | Valor |
|---|---|
| Tempo | **116 BPM** (fórmula: 112–123) |
| Tonalidad | **Re mayor**, progresión I–V–vi–IV (cálida, esperanzadora); sección de tensión suave en vi–IV para actos 2 |
| Timbres | marimba/vibráfono sintético en patrón sincopado, bajo redondo, palmas/shaker suaves, pad cálido; sin cuerdas dramáticas |
| Centroide espectral | ≈ 600–720 Hz (cálido; evitar > 740) |
| Dinámica | entra callada (−31 dB aprox. en los primeros 5 s) y sube ≈ 5 dB; sin crescendo musical (el crescendo lo hacen los SFX); fade-out 1.2 s |
| Voz/fondo | separación ≈ 6 dB en el cuerpo; ducking del `guion.json` |
Verificar con `scripts/extraer_fondo_espectral.py` o la auditoría de audio del QA si existe; no uses otro BPM por beat.

### 9.3 SFX
- Usa los 38 de `libreria/audio/sfx/` (sec. 6). 
- **Opcionales de alto impacto** (tier 2): crear `utileria/generar_sfx_proyecto.mjs` (patrón `scripts/generar_sfx_base.mjs`) que escriba en `proyectos/seguro_casa_infonavit/audio/sfx/` (se resuelve antes que la librería): `boton_presion` (click mecánico + relé), `cristal_romper_suave`, `timbre_telefono`, `pluma_firma`, `caja_ding`. Luego sustituye en el guion: `boton_presion` en beat 1 (≈ 0.9), 9 (marca) y 25; `timbre_telefono` en beats 9 y 22; `pluma_firma` en 17; `cristal_romper_suave` en 3. Si no los generas, el plan funciona con la librería.
- Curva: 5/beat al inicio, 6/beat en beats 15–22, 3–4 en 23–25 (aterrizaje: voz −5 dB, SFX a la mitad). Cortes con SFX = 100 %.

### 9.4 Mezcla y masterización
`npm run mezcla:pro -- --proyecto=seguro_casa_infonavit --publicar` → −14 LUFS integrados, pico ≤ −1.5 dBTP. Voz ≈ −20 dBFS RMS, fondo ≈ −26 dBFS. Revisa que no haya clipping en `bomba_riser_hit` coincidiendo con la voz (baja 1–2 dB si compite).

---

## 10. Plan de ejecución y QA

### 10.1 Fases (comandos desde `C:\Users\Jean\Desktop\VIDEOCODE`)
**Fase 0 — Preparación (0 tokens de modelo de video)**
1. `npm run pre:vuelo` (debe pasar limpio antes de empezar).
2. Verificar hechos `VERIFICAR` de la tabla 4.1 (búsqueda en infonavit.org.mx, consar.gob.mx; guarda notas en `proyectos/seguro_casa_infonavit/FUENTES.md`).
3. Crear `proyecto.json` y `guion.json` (secs. 6 y 7). `npm run pre:vuelo -- --proyecto=seguro_casa_infonavit`.
4. Crear `scripts/generar_fondo_casita.py` y generar la música. Crear `utileria/fuentes.js` (Poppins).
5. (Opcional) copiar `cuenta_congelada/actualizar_estado.mjs` → `seguro_casa_infonavit/actualizar_estado.mjs` cambiando `ID`, `TOTAL_BEATS = 25`, `RUTA_MUSICA`, `RUTA_MD` y la lista `ACTOS` (1–5, 6–8, 9–15, 16–17, 18–22, 23–25). Genera el `TRASPASO_*.md` vivo para retomar sesiones sin releer todo.

**Fase 1 — Audio primero**
6. `node scripts/generar_audio.mjs --proyecto=seguro_casa_infonavit` (≈ 2.5 min/beat; reanuda por caché; si falla un beat, corre otra vez, no `--forzar`).
7. Medir: duración total, `suma(duracionVozSeg)`, WPM. Aplicar 5.3 si hace falta. `node scripts/sincronizar_duraciones_beats.mjs --proyecto=seguro_casa_infonavit`.
8. `npm run anclas:palabras -- --proyecto=seguro_casa_infonavit` → luego `node proyectos/seguro_casa_infonavit/utileria/definir_bombas.mjs` (**siempre en ese orden**).
9. (Recomendado) `utileria/alinear_sfx.mjs` (6.1) y re-correr `generar_audio` para re-mezclar.

**Fase 2 — Esqueletos y utilería**
10. `node scripts/generar_esqueleto_beat.mjs --proyecto=seguro_casa_infonavit --todos` (o `--beat=beat_NN`).
11. Crear `utileria/casita.js` (paleta, tablas, `crearBeat`, componentes de 8.4). Primero tablas + `crearBeat` + `crearCasita` + `crearCajaBoton` + `crearContadorDeuda` (cubren beats 1–8); luego el resto por lotes.
12. Rellenar beats en **lotes**: [1–5] → [6–8] → [9–13] → [14–17] → [18–22] → [23–25]. Tras cada lote: `npm run pre:vuelo -- --proyecto=seguro_casa_infonavit` y `npm run ver:beats -- --proyecto=seguro_casa_infonavit --beats=A..B`, **abrir `salida/seguro_casa_infonavit/ver_beats.png` con visión**, corregir solapes/recortes y (si usas el plan vivo) `actualizar_estado.mjs --visto=A-B`.
13. `proyecto.js` e `index.html`: copiar de `cuenta_congelada` cambiando importaciones (25 beats), `fondoHex` inicial `#FFE08A` y `precargarFuentesProyecto`.

**Fase 3 — QA y render**
14. `node scripts/auditoria_diseno_2d.mjs --proyecto=seguro_casa_infonavit` (si aplica a papel2d) y `node scripts/auditoria_qa.mjs --proyecto=seguro_casa_infonavit` → **Stupy Doo ≥ 85/100**.
15. `npm run mezcla:pro -- --proyecto=seguro_casa_infonavit --publicar`.
16. `node scripts/render_video.mjs --proyecto=seguro_casa_infonavit --incremental` (primer render completo; luego solo beats cambiados).
17. Verificar el MP4: fotograma 0, 25 %, 50 %, 75 %, último; teléfonos legibles; sin recortes en y > 980. Portada (11.4).
18. `npm run tokens:runs` y `npm run aprendizajes`; `node scripts/actualizar_mapa.mjs` si agregaste módulos o scripts.

### 10.2 Presupuesto de esfuerzo (para no quemar tokens)
Máx. 2 rondas de corrección por lote. Si un beat falla 2 veces, simplifica la animación (no el contenido). Respaldo con `snapshots.mjs` antes de cada lote grande. No reescribas `proyecto.js` completo para editar un beat.

### 10.3 Puertas de QA (todas deben pasar o documentarse)
| Puerta | Meta | Cómo se cumple aquí |
|---|---|---|
| Duración | 136–177 s | ≈ 151 s |
| WPM | 175–208 | sin relleno; palabras cortas; ver 5.3 |
| Palabras | 436–559 | 468 |
| Palabras/frase | 10.7–15.9 | 12.6 |
| Pausa máx./media | ≤ 0.62 / 0.37–0.47 | 0.3–0.5 (revisar media tras audio) |
| Gancho (beat 1) | 3.2–6.9 s | ≈ 5.1 s |
| SFX/min | 36.8–66.4 | ≈ 50 |
| SFX/beat | 3.5–6.5 | ≈ 5.1 |
| Cortes con SFX | ≥ 50 % | 100 % |
| Brillo / contraste / saturación | > 0.55 / ≤ 0.25 / 0.17–0.42 | fondos pastel + tinta |
| Conectores de giro | ≥ 1.2 % | 1.5 % |
| Cierre ritual | "felicidades" o "ya puedes" | beat 25 |
| Curva SFX | crescendo 60–90 %, aterrizaje 90–100 % | ratio ≥ 1.3 (antes 1.02) |
Extra no medido por QA pero obligatorio: titular quieto ≤ 0.35 s; zonas seguras; sin `Math.random`; sin emojis; X5 no usada.

---

## 11. Publicación y distribución en Facebook

### 11.1 Título (≈ 60–90 caracteres: objeto + negación + promesa; sin cifras en el título)
Primera opción recomendada: **"Tu casa del Infonavit tiene un seguro escondido y tu familia no sabe que existe"**.

### 11.2 Descripción (copiar y revisar datos oficiales antes)
```
Si estás pagando tu casa con crédito Infonavit, el crédito trae un seguro por fallecimiento (Autoseguro por Defunción). No se activa solo: alguien de tu familia tiene que pedirlo.

En el video: los 4 pasos, el plazo de 5 días hábiles y el segundo botón que casi nadie presiona: los beneficiarios de tu Afore.

Los teléfonos y datos están en el primer comentario. Confirma los requisitos vigentes con el Infonavit y tu Afore. Información general, no es asesoría legal.

#Infonavit #Afore #FinanzasPersonales #Mexico #Herencia
```

### 11.3 Primer comentario (fijarlo desde la página, inmediatamente)
```
Datos para guardar (confírmalos en los sitios oficiales):
• Infonatel (seguro por fallecimiento): 800 008 3900
• SARTEL (saber en qué Afore estás, con CURP): 55 1328 5000
• Beneficiarios Afore: app AforeMóvil › Mi Perfil › Modificar datos › Beneficiarios

¿Tu familia ya sabía que este seguro existe, o es la primera vez que lo escuchas?
```
La pregunta es genuina y de respuesta abierta (no pidas "comenta SÍ" ni uses sorteos: Facebook penaliza el *engagement bait*). Responde cada comentario en los primeros 60 minutos con información útil; si alguien cuenta un caso real, no des asesoría legal: remite a Infonavit/CONSAR/PROFEDET.

### 11.4 Portada
Exporta el fotograma 0 (casita + contador + botón) a `salida/seguro_casa_infonavit/portada_frame0_1080x1920.png` y una variante con titular legible en tercio superior (`SI MUERES DEBIENDO TU CASA`) para feed 4:5. Texto grande, dentro de zonas seguras.

### 11.5 Señales que debe provocar (y dónde está el diseño)
| Señal | Mecanismo en el video |
|---|---|
| Retención 3 s | Gancho en 2.ª persona con pérdida + bucle abierto; f0 lleno de acción; golpe visual en el 3.º–4.º segundo (bomba "cancela") |
| Retención media | Promesa del beat 5 (pasos/plazo/2.º botón) paga en 9–13 y 18–22; sorpresa en cada acto (beat 7 "aunque no estuviera al corriente"; beat 19 waffle 90 %) |
| Vista completa / repetición | Hoja final + `MÁNDASELO…`; corte opcional al frame 0 |
| Envíos por mensaje | "mándaselo a quien lleve los papeles de tu casa"; tema que se manda a cónyuge/padres |
| Guardados | Teléfonos estáticos en pantalla y en el primer comentario; "la hoja para tu familia" |
| Comentarios | Pregunta del primer comentario; casos (pareja, banco, Fovissste) invitan a preguntar |
| Seguidores | Valor evidente + promesa de página en la descripción del perfil: "Lo que tu familia necesita saber de tus papeles" (solo si el usuario quiere; no implica hacer serie) |

### 11.6 Horario y primeras horas
Publica en la franja de mayor actividad de **su** audiencia (revisa Insights: horas activas; si no hay dato, prueba tarde-noche de México). Diciembre: ancla emocional de reuniones familiares ("cuando se junte la familia, díselo"). Primera hora: responder comentarios, compartir en 2–3 grupos/páginas relevantes **solo donde las reglas lo permitan** (sin spam). No publiques este video y una versión casi idéntica el mismo día.

### 11.7 Medición (registrar en `proyectos/seguro_casa_infonavit/METRICAS.md`)
A la 1 h, 8 h, 24 h y 72 h anotar: vistas, retención a 3 s, retención media y curva (¿dónde cae?), compartidos, guardados, comentarios, seguidores nuevos, ingresos. Metas orientativas (no garantías): retención media ≥ 30 % (antes 19 %), sin caída pronunciada en s≈4, envíos ≥ 0.4 % de las vistas, guardados > 0.5 %. Con la curva real, ajustar solo el gancho y el beat donde caiga más y publicar variante como video distinto **otro día**.

---

## 12. Checklist final (todo marcado antes de publicar)
- [ ] Tabla 4.1 sin filas `VERIFICAR` abiertas (o frases suavizadas/quitadas).
- [ ] `guion.json` y `proyecto.json` creados; `pre:vuelo` limpio.
- [ ] Música `fondo_casita_v1.wav` generada; Poppins registrada; paleta nueva aplicada.
- [ ] Audio generado; WPM y duración revisados; anclas + bombas en orden.
- [ ] 25 beats revisados con `ver_beats.png` por lote (visión).
- [ ] Teléfonos `800 008 3900` y `55 1328 5000` correctos, estáticos ≥ 1.2 s, dentro de zona segura.
- [ ] Beat 24 (información general) presente y legible.
- [ ] QA Stupy Doo ≥ 85/100; mezcla −14 LUFS publicada; render final verificado.
- [ ] Portada, título, descripción y primer comentario preparados.
- [ ] Gasto de tokens registrado y `APRENDIZAJES.md` regenerado.

---

## Anexos

### A. Frases y ideas prohibidas
"Se paga solo" / "se borra automáticamente" · "garantizado" · "tu familia no tendrá que hacer nada" · cualquier monto real de deuda · logos o nombres de Afores específicas · "cuatro papeles" / hielo / congelador · pedir "comenta SÍ" / "comparte o te pasará algo".

### B. Próximos temas si este funciona (videos distintos, no serie)
1) Casa sin testamento/escrituras (qué pasa y qué cuesta en México; verificar por estado). 2) Dinero olvidado a tu nombre (cuentas, seguros). 3) Qué hacer en las primeras 72 h cuando fallece alguien con crédito.

### C. Contexto recogido del repo (para el ejecutor)
`cuenta_congelada`: 21 beats, 165.7 s, 448 palabras, QA 80/100 (falló WPM 162.2, SFX/beat 6.62, conectores 0.67 %, cierre ritual). Voz real ≈ 190–209 wpm. `listarProyectos` ignora carpetas sin `proyecto.json`/`index.html`/`guion.json`. La transición X5 usa violeta fijo. El motor acepta `C` propio por proyecto (ver `hielada.js`).

### D. Fuentes consultadas (2026-12-03; confirma en el sitio oficial antes de publicar)
- Infonavit, Autoseguro/seguro por fallecimiento: El Imparcial 2026-10-04 y 2026-10-19; N+ ("Infonavit: quién se queda con la casa"); Expansión 2024-03-08; Fox Sports 2025-03-25; Forbes México; IDC Online 2024-03-05; Vanguardia (casa del Infonavit si fallece el titular).
- Crédito conyugal (solo se liquida la parte del acreditado): N+ (nota anterior).
- Cobros tras el fallecimiento sin aviso: Periódico La Voz (Monclova), "Familias enfrentan requerimientos de pago".
- Crédito bancario y plazo para avisar: Expansión 2024-10-31 y El Imparcial 2024-10-23 (citan a CONDUSEF).
- Afore: Infobae 2026-06-25 y 2026-09-22; El Imparcial 2025-11-01 y 2026-06-16; Vanguardia/CONSAR; UnoTV (Amafore: SARTEL gratuito con CURP; Afores no reclamadas no van a Beneficencia).
- Más del 90 % sin beneficiarios: Amafore vía Infobae; SURA vía IDC Online 2024-06-11.
