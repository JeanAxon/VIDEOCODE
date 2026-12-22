# PLAN DE ACCIÓN — `celular_cuando_falleces` (si falleces hoy nadie podrá tocar tu teléfono)

> **Para el agente IA ejecutor en VIDEOCODE.** Proyecto **sin hacer**: solo existía `IDEA.md` (35 líneas). Este plan lo reemplaza como fuente ejecutable; `IDEA.md` queda como histórico.
> **Estado al escribir este plan (2026-12-20):** Fase A narrativa redactada en [`borrador_guion.md`](borrador_guion.md) y auditada con el motor: `npm run compilar:guion -- --proyecto=celular_cuando_falleces --solo-auditar` → **0 errores, 0 avisos** (17 beats · 356 palabras · ~125,7 s estimados pre-TTS, sobre el mínimo editorial de 90 s · cero preguntas habladas · cero aperturas comodín tipo «ahora viene lo que casi nadie entiende» · **en el texto hablado solo hay puntos: ni comas ni dos puntos ni ningún otro signo** · voz personal y directa en segunda persona, como chisme a un conocido; gancho del beat 01: «Si falleces hoy nadie podrá tocar tu teléfono»). **Todavía no hay** `proyecto.json`, `guion.json`, audio, `escenas.json` ni beats: no se ha gastado TTS ni un token visual.
> **Regla de oro:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json) y el código del motor (`scripts/auditoria_qa.mjs`, `scripts/compilar_guion.mjs`) mandan sobre cualquier doc, incluido este plan. Lee primero `APRENDIZAJES.md` y la [`reglas/GUIA_BORRADOR_GUION.md`](../../reglas/GUIA_BORRADOR_GUION.md); para la ruta visual, [`reglas/GUIA_MODO_FABRICA.md`](../../reglas/GUIA_MODO_FABRICA.md) y [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md). Flujo de **2 compuertas**: guion+audio aprobados antes de animar un solo frame.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 20/12/2026, 16:39:19)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=celular_cuando_falleces` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-17`, `--visto=mp4`.

**Progreso:** **7/8 pasos listos** · **Gasto:** 403,431 tokens (estimados) · 26% menos vs. `cuenta_congelada` (545,827)

### ▶ SIGUIENTE PASO: `C2.0` — Base visual + esqueletos (`--modo=papel2d`) + utilería
```bash
npm run esqueleto:beat -- --proyecto=celular_cuando_falleces --modo=papel2d --todos
```

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 17 beats · música: fondo_adictivo_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 22/22 · Stupy Doo 100/100 (VERDE) |
| [ ] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería | modo:papel2d · index:OK · proyecto.js:OK · utilería:0 · beats:17/17 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash 9f9414048429) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash d4b741cb9360) |
| [x] | C2.3 | Tanda visual beats 13..17 + visión | revisado con visión (hash 8342e429a21e) |
| [x] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 36/38 (75/100) · mezcla_pro:OK · mp4:OK y verificado |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Por qué este proyecto y qué se corrigió de la idea original

### 0.1 Elección con datos (inventario real, 2026-12-20)

Hay 17 proyectos reales en solo idea (0 beats, sin `guion.json`, sin salida). Se descartan:

| Candidato | Motivo de descarte o elección |
|---|---|
| `cuenta_conjunta_trampa` (#1 del reporte anterior) | **Duplicado ya hecho**: el tema vive como `trampa_cuenta_conjunta` (20 beats, MP4 renderizado). |
| `seguro_beneficiario_olvidado`, `ducha_electrica_por_dentro`, `calefon_gas_por_dentro` | Ya tienen planes maestros de ~380–405 líneas: no necesitan «armar el plan», necesitan ejecutarse. |
| `huevos_calcio*`, `perro_baltico`, `guitarra_electrica_por_dentro`, `haz_que_importe_todo` | Curiosidades/biografías con RPM bajo en el canal (`$0.01–$0.08/1k` según el cruce de rendimiento). |
| `trampa_deuda_heredada` | Tema muy cercano a un video ya publicado. |
| `transferencia_desconocida_trampa`, `terreno_sin_registrar` | Buenos, pero con hermano directo ya publicado (`transferencia_equivocada`, 12,2k vistas) o gancho en forma de pregunta blanda. |
| **`celular_cuando_falleces`** | **Elegido**: mismo ADN que el hit del canal (`cuenta_congelada`, 97,6k vistas: muerte + familia + dinero/recuerdos atrapados), universalidad máxima (todo el mundo tiene fotos en el teléfono), disparador de debate iPhone vs Android integrado en la historia, y encaja con la plantilla `ui_movil` del Modo Fábrica. Distinto de `celular_robado_banco` (robo ≠ fallecimiento). |

### 0.2 Correcciones aplicadas a `IDEA.md` (pule)

1. **Estructura 21 beats / ~155 s (modelo legado) → 17 beats / 356 palabras / ~126 s estimados (≥90 s por regla nueva, §0.2.9).** El proyecto es nuevo, así que aplica el perfil vigente `stupy_doo` (ver §1). Si el dueño quiere 145–170 s (zona de RPM del perfil legado), debe decidirlo **antes** del scaffold y cambiar de perfil a propósito (§8, riesgo R-1); no mezclar perfiles.
2. **«Ni ellos pueden saltarse el cifrado sin orden judicial» → «nadie recibe tu código secreto».** La frase original era inexacta y técnica para los beats 1–3. La vía real no es «la tienda»: es la solicitud legal a la plataforma, y sin preparación previa no entrega el código del teléfono.
3. **Límite que faltaba en la voz:** el contacto de legado **no abre el teléfono ni entrega contraseñas bancarias** (confirmado en ayuda oficial de Apple). Ahora es el beat 11, no solo una nota al pie.
4. **Fotos solo en el teléfono:** el acceso de legado cubre datos en la nube/copia de seguridad; una foto que nunca salió del teléfono no está garantizada. Lo recogen el beat 13 («una foto solo en el teléfono puede quedar encerrada») y el beat 16 («copia en la nube»), más el aviso de descripción.
5. **Redes:** el contacto heredero de Facebook **no inicia sesión ni lee mensajes** (beat 14, ya concreto en Facebook). Generalizar a «todas las redes» sería inventar.
6. **Se eliminó «algunos pueden borrarse»** al adivinar el código: depende de ajustes de cada modelo. Queda solo «se bloquean por más tiempo», que es lo seguro.
7. **Cierre:** prohibido «felicidades»/«ya puedes» en el perfil vigente (`reglasStupyDooLiterales.cierreRitual: false` y `auditoria_qa.mjs:976-995`). El cierre es una razón concreta para compartir (beat 16), y el aviso legal va solo en la descripción.
8. **Antídotos anti-QA-débil** (de `APRENDIZAJES.md` y la auditoría del motor): primera frase = el gancho exacto «Si falleces hoy nadie podrá tocar tu teléfono» (8 palabras, sin coma por la regla de puntuación), ~2 frases cortas por beat, ≥3 re-enganches sin preguntas **dentro** de la frase y con contenido (beat 6 «casi nadie sabe el precio de ese silencio…», beat 10 «ese que casi nadie conoce hasta necesitarlo», beat 12 «la parte que casi nadie asegura fuera del teléfono»), disparadores sutiles en tramo medio (beat 11 «en tu casa», beat 12 «haz la prueba…» y umbral concreto «hasta diez contactos» en beat 9), conectores `pero`/`entonces` ≥1,2 % (borrador: 6 ocurrencias ≈ 1,7 %). **Cero preguntas habladas en todo el guion** (decisión editorial 2026-12-20): la retención la sostienen frases incompletas declarativas, contrastes y bucles abiertos, nunca interrogantes ni CTAs obvios. **Cero aperturas comodín** («ahora viene lo que casi nadie entiende», «pero ojo» al inicio): anuncian sin decir, el espectador las salta y al inicio queman el arranque; todo beat abre con hecho, consecuencia o acción. **En el texto hablado solo se permiten puntos**: ni comas ni dos puntos ni signos de interrogación o exclamación en ninguna línea hablada (las listas van como frases cortas cerradas con punto); lo verifica el aviso `puntuacion_solo_puntos` de `scripts/compilar_guion.mjs`.
9. **Densidad útil sin relleno (regla nueva 2026-12-20, §reglas):** se eliminó el beat de suscripciones como escena repetida (su información quedó absorbida por la prueba del beat 12) y cada beat restante aporta un hecho verificable, mecanismo, acción o límite nuevo: qué sí recupera cada llave (beats 8–9), qué no entrega (beat 10), llave impresa fuera del teléfono (beats 11 y 16), permiso de descarga en Facebook (beat 14) y borrado de cuenta inactiva tras dos años (beat 15). Nada de beats espejo con sinónimos: si un beat no enseña nada nuevo, se fusiona o se corta.
10. **Voz personal y directa (corrección 2026-12-20):** se narra en segunda persona como chisme a un conocido de principio a fin (anécdota del beat 02, consecuencia «si tu familia se pone a adivinar tu código, peor todavía» en el beat 05, imperativo «hazme caso» en el beat 12, cierre «mándaselo hoy a tu mamá» en el beat 17). Prohibidas la exposición impersonal de manual y el narrador frío en tercera persona.

---

## 1. Ficha editorial y perfil del motor

- **ID / Carpeta:** `celular_cuando_falleces` · `proyectos/celular_cuando_falleces/`
- **Modo:** `papel2d` · **Ruta de producción:** **Modo Fábrica** (`escenas/1`, `construirBeatsDeclarativos`): `escenas.json` declarativo, **0 archivos en `beats/`** y 0 `utileria/` custom salvo `anclasPalabras.js` generado. Solo se permite un beat `custom` ★ si el styleframe lo exige (§5.3).
- **Perfil:** `stupy_doo` (defecto para proyectos nuevos; este id **no** está en `proyectosLegados`). Rangos exactos: leer `perfiles.stupy_doo` de `limites_duros.json` al ejecutar; objetivos operativos de este plan dentro de esos rangos: 17 beats, ~356 palabras, duración final 120–130 s tras TTS (mínimo editorial 90 s), `velocidadVoz` objetivo del perfil (1,08), WPM total dentro de rango ajustando **solo** `velocidadVoz` (nunca recortar palabras a ciegas: eso re-sintetiza).
- **Resolución:** 720×1280 · 30 fps.
- **Concepto visual rector:** *«el teléfono bloqueado sobre la mesa»* — un único objeto ancla (smartphone) que nace bloqueado (beat 01), se abre en capas (fotos/correo dentro), recibe la llave de legado sin entregar el código (beats 08–11) y termina abierto en fotos familiares (beat 16, mismo encuadre, estado heredado).
- **Rigor editorial:** cero logos/marcas a la vista (teléfonos genéricos, sin manzana ni «G»); los nombres **iPhone/Android/Google** solo se hablan, nunca se dibujan. Cero cifras sin verificar en `fuentes.md`. Aviso legal solo en descripción.
- **Música:** pista oficial ya existente `fondo_adictivo_v1` a −10 dB (frontmatter del borrador). Prohibido generar música con scripts locales.
- **Voz:** `narrador_principal` (referencia existente `libreria/audio/voces/narrador_principal.wav`), sin crear variantes.

### 1.1 Metadatos obligatorios de `proyecto.json` (puerta de QA, borrador listo para firmar)

Al crear el scaffold (§4, Fase 0) se escriben tal cual, **salvo** las dos revisiones, que deben firmar una persona o un segundo modelo con fecha real antes de sintetizar audio. No inventar la firma: sin ella, `pre:vuelo`/QA nuevo falla a propósito.

```json
{
  "ideaCentral": "Si falleces sin preparar el acceso, tu familia pierde las fotos y recuerdos guardados tras el código de tu celular, aunque tenga tu certificado de defunción.",
  "operacionMental": [
    "entender que el código no se comparte pero el acceso sí puede prepararse en vida",
    "distinguir qué abre cada llave (nube, Google, redes) y qué no (teléfono y banco)"
  ],
  "lecturaEnFrio": "Cuando alguien fallece, su teléfono queda bloqueado con las fotos adentro y su familia no conoce el código. El error es no preparar el acceso en vida y pierde los recuerdos.",
  "lecturaEnFrioRevision": { "revisor": "PENDIENTE", "metodo": "humano", "aprobado": true, "fecha": "AAAA-MM-DD" },
  "rubricaEngagement": {
    "nivel": 3,
    "disparadorComentarios": "Contraste iPhone vs Android (beats 8–9), prueba verificable en ajustes (beat 12) y fricción familiar «guardado en tu casa» (beat 11): cada quien revisa su propio sistema.",
    "razonCompartir": "Enviarlo a la pareja o familia para activar el acceso juntos hoy, antes de que las fotos queden encerradas.",
    "revisor": "PENDIENTE",
    "fecha": "AAAA-MM-DD"
  },
  "descripcionPublicacion": {
    "promesa": "Qué pasa con tu celular, tus fotos y tus cuentas cuando falleces, y cómo dejar acceso a tu familia sin darles tu código hoy.",
    "avisoLegal": "Contenido informativo general. Las opciones de acceso y legado digital varían según plataforma, versión y país; verifica el nombre actual de cada función en la ayuda oficial antes de activarla."
  }
}
```

### 1.2 Ficha de publicación (Facebook Reels)

- **Título (afirmativo, sin pregunta blanda):** `Si falleces hoy nadie podrá tocar tu teléfono`
- **Comentario fijado (minuto 1, lo publica el dueño, no se habla en el video):** `¿iPhone o Android? Tu opción se llama Contacto de legado (Apple) o Administrador de cuentas inactivas (Google). ¿Cuál activan hoy en tu familia? 👇` — **No** prometer «menú exacto»: los nombres de menú cambian por versión e idioma; se nombra la función, no la ruta de toques.
- **Cadencia:** 1 Reel/día máximo. Fecha concreta: `node scripts/calendario_publicacion.mjs --planificar=celular_cuando_falleces --fecha=AAAA-MM-DD` antes de renderizar (dos publicaciones el mismo día bloquean `render`/`mezcla:pro`).

---

## 2. Fuentes verificadas y pendientes

### 2.1 Ya verificado en ayuda oficial (2026-12-20) — registrar en `fuentes.md` del proyecto

| Afirmación del guion | Fuente oficial | Estado |
|---|---|---|
| Contacto de legado (Apple): la persona designada accede a ciertos datos de la cuenta (fotos iCloud, mensajes, notas, archivos, copia del dispositivo) con **llave de acceso + certificado de defunción** | Apple Support, «How to add a Legacy Contact for your Apple Account» y «Request access to a deceased family member's Apple Account» | ✅ Verificado. La ruta de ajustes en español se confirma en dispositivo (§2.2) |
| El contacto de legado **no** accede a películas/música/libros comprados, suscripciones, datos de pago ni al **llavero iCloud (contraseñas, passkeys, tarjetas)** | Misma página oficial de Apple (lista de datos inaccesibles) | ✅ Verificado → sostiene el beat 11 |
| Administrador de cuentas inactivas (Google): se elige un plazo de inactividad, hasta 10 contactos de confianza, avisa antes de actuar y permite compartir datos concretos o solo notificar | Google Account Help, «About Inactive Account Manager» | ✅ Verificado. El plazo concreto lo elige el usuario (el blog de Google de 2021 cita 3/6/12/18 meses: **no** se habla en la voz porque las opciones pueden variar; ver §2.2) |
| Facebook: contacto heredero **no inicia sesión, no lee mensajes**, no borra amigos; sí puede publicar nota fijada, cambiar foto/portada, descargar lo compartido si se activó y pedir la baja; si nadie eligió nada, el perfil principal se conmemora | Meta Transparency Center, «Memorialization» + ayuda de Facebook | ✅ Verificado → sostiene el beat 14 para Facebook |

### 2.2 Pendiente `[VERIFICAR]` antes de cerrar el guion con audio (Fase 0)

- [ ] Nombres **exactos en español** de la función en la UI actual: iOS «Contacto de legado» y Google «Administrador de cuentas inactivas» (Ajustes > …). Si el nombre vigente difiere, se cambia la palabra hablada de los beats 08–09 y se re-audita el borrador (sigue costando 0 tokens, aún no hay audio).
- [ ] Plazos que ofrece hoy la UI de Google en español (no afirmar «tres, seis, doce o dieciocho meses» en voz sin verlos).
- [ ] Ruta de conmemoración en la UI actual de Meta (Centro de cuentas > Datos personales > Control de la cuenta > Conmemoración, o equivalente vigente).
- [ ] Confirmar que la copia de seguridad/fotos en nube están activas como paso recomendado (beat 15) en ambos sistemas, sin prometer recuperación de fotos solo-locales.

### 2.3 Decisión pre-TTS sobre el beat de redes — **resuelta en el guion**

El borrador ya dice «En Facebook el contacto heredero…» (beat 14): «contacto heredero» con poderes es la función de Facebook; en Instagram la solicitud de conmemoración existe, pero no se le atribuyen esos poderes. Al ejecutor solo le queda verificar la ruta de menú vigente (§2.2) y registrarla en `fuentes.md`.

---

## 3. Fase A — Guion cerrado (Compuerta 1, 0 tokens visuales)

### 3.1 Resumen cuantitativo (medido por el motor, no estimado a mano)

- Comando ya corrido: `npm run compilar:guion -- --proyecto=celular_cuando_falleces --solo-auditar`
- Resultado: **17 beats · 356 palabras · ~125,7 s estimados (177,5 WPM + 5,4 s de pausas) · 0 errores · 0 avisos · 0 signos de interrogación en el texto hablado · único signo de puntuación hablado: el punto**. Duración sobre el mínimo editorial nuevo de 90 s.
- Conectores de giro: `pero` ×5 + `entonces` ×1 = 6/356 ≈ **1,7 %** (objetivo ≥ 1,2 %).
- Re-enganches del arco (sin preguntas y sin apertura comodín): beat 06 («casi nadie sabe el precio…»), beat 10 («ese que casi nadie conoce hasta necesitarlo») y beat 12 («la parte que casi nadie asegura fuera del teléfono»), siempre tras el hecho, nunca como anuncio al inicio.
- Disparadores sutiles en tramo medio (25 %–88 %): beat 11 («en tu casa»), beat 12 («hazme caso y revisa qué suscripciones te cobran», prueba verificable en ajustes) y contraste A/B iPhone/Android (beats 08–09) con umbral concreto verificable («hasta diez contactos», beat 09).
- Sin jerga fría ni país en beats 1–3; primera frase de 10 palabras; cierre sin ritual literal y sin disclaimer hablado.
- ⚠️ La duración final manda la real tras `npm run audio`: si el total sale del rango del perfil, se ajusta **solo** `velocidadVoz` dentro del rango del JSON (no invalida caché) y se re-audita. Si aun así no cabe, se recorta texto y se re-audita **antes** de cualquier re-síntesis.

### 3.2 Tabla de beats: texto cerrado + estado físico heredado

El texto es el de [`borrador_guion.md`](borrador_guion.md) (única fuente; si cambia una palabra ahí, cambia aquí). Prohibidos saltos físicos entre beats: el teléfono nunca «se abre» sin que la llave lo explique.

| Beat | Texto (resumen de control) | Pal. | Antes → Después (estado físico) |
|---|---|---:|---|
| 01 | Si falleces hoy nadie podrá tocar tu teléfono… tras un código que nadie conoce. | 17 | Frame 0: teléfono bloqueado sobre la mesa familiar → bloqueo como problema único |
| 02 | Te cuento lo de un conocido. Murió su papá y nadie pudo abrir el teléfono para buscar fotos. | 18 | Anécdota cercana → el candado siembra el problema con un caso conocido |
| 03 | Sin esa llave preparada cada plataforma te pide un trámite distinto pero ninguna te entrega el código. | 17 | Esperanza de rescate externo → mito tachado: ninguna plataforma da el código |
| 04 | Adentro quedan tus fotos y videos de años… y el correo donde te llegan tus cuentas. | 21 | Exterior cerrado → **rayos X**: se ve lo atrapado (foto/mensaje/correo) |
| 05 | Si tu familia se pone a adivinar tu código peor todavía… pero nadie consigue abrirlo. | 20 | Intentos a ciegas → candado más cerrado (contador de intentos) |
| 06 | Tú no compartes tu código porque es tuyo. Pero casi nadie sabe el precio hasta que tu familia lo paga. | 20 | Dilema planteado → balanza privacidad vs recuerdos |
| 07 | Tu familia puede recibir acceso sin entregar tu código hoy… opción que tu teléfono ya trae en ajustes. | 21 | Giro: ajustes del sistema → interruptor grande encendiéndose |
| 08 | Si usas iPhone, el contacto de legado guarda una llave… con llave y certificado recupera fotos de iCloud y mensajes. | 23 | Interruptor Apple → **llave guardada** con alcance concreto (no el código) |
| 09 | Si tienes Android, elige tu plazo y hasta diez contactos. Google te avisa un mes antes, pero tú decides qué recibe cada uno. | 23 | Interruptor Google → aviso con plazo y datos elegidos por contacto |
| 10 | Esa llave no abre tu teléfono… no entrega contraseñas ni pagos ni suscripciones, y el banco sigue su trámite, ese que casi nadie conoce hasta necesitarlo. | 26 | Expectativa «abre todo» → exclusiones concretas + banco por su propio trámite |
| 11 | Deja en papel guardado en tu casa dónde están tus fotos… llave impresa sin escribir contraseñas. | 18 | Solución digital → papel familiar legible (mapa, no contraseñas) |
| 12 | Hazme caso y revisa qué suscripciones te cobran… cuida tu correo de recuperación como llave maestra, la parte que casi nadie asegura fuera del teléfono. | 25 | Papel → prueba en ajustes: dos interruptores tangibles (cobro / correo) |
| 13 | Tu copia en la nube vale tanto como la llave… foto que solo vive en tu teléfono queda encerrada ahí. | 21 | Teléfono → foto subiendo a la nube vs foto encerrada |
| 14 | En Facebook tú eliges quién lo cuida… no entra como tú ni lee tus mensajes, pero sí descarga lo compartido si diste permiso. | 23 | Teléfono → perfil «Recordando» con nota fijada y permiso de descarga |
| 15 | Si nunca activas tu cuenta inactiva puede borrarse tras dos años… correos y recuerdos guardados en esa cuenta. | 22 | Cuenta dormida → calendario de dos años: lo que se pierde |
| 16 | Hazte esta lista de dos minutos. Legado activo. Llave impresa fuera del teléfono. Copia en la nube. Papel sin contraseñas. | 20 | Lista guardable de 4 acciones → tarjeta de cierre con checks |
| 17 | Mándaselo hoy a tu pareja o a tu mamá y que tus fotos no mueran por un código sin preparar. | 20 | Mismo encuadre del beat 01 → teléfono ya abierto en fotos familiares |

### 3.3 Cierre obligatorio de Compuerta 1 (en orden, sin saltarse pasos)

```bash
# 0) Solo tras firmar las revisiones de §1.1 y resolver §2.2–2.3:
node scripts/snapshots.mjs crear --proyecto=celular_cuando_falleces --etiqueta=antes_guion_definitivo
npm run compilar:guion -- --proyecto=celular_cuando_falleces
npm run pre:vuelo -- --proyecto=celular_cuando_falleces
npm run audio -- --proyecto=celular_cuando_falleces
npm run anclas:palabras -- --proyecto=celular_cuando_falleces
node scripts/auditoria_qa.mjs --proyecto=celular_cuando_falleces --solo-guion-audio
```

- [ ] `qa_guion_audio.json` con `resumen.estado_general === "aprobado"` (0 fallos y 0 alertas). Código de salida 2 = no seguir.
- [ ] Anti-bucle de audio: `npm run audio` es incremental (caché SHA-256 por beat). Si un beat falla, leer stderr y `.agentmesh/runs/*.json`, corregir la causa y reintentar **una** vez. Nunca reintentar en bucle ni reescribir el `guion.json` entero.
- [ ] El `guion.json` resultante se congela (queda su hash en el QA). Tocar texto después = re-auditar Compuerta 1 antes de `mezcla:pro --publicar` o `render`.

---

## 4. Fase 0 — Scaffold del proyecto (antes de compilar; no existe aún)

Copiar la estructura de la demo declarativa `proyectos/_pruebas/demo_guion_2fases/` como plantilla (es la referencia viva del Modo Fábrica) y adaptar solo el id/rutas:

| Archivo a crear | Origen / contenido |
|---|---|
| `proyecto.json` | Plantilla de la demo + metadatos de §1.1 firmados. `modo: "papel2d"`, `perfil: "stupy_doo"`, 720×1280, 30 fps. |
| `index.html` | El de la demo (mismo lienzo y montaje), sin tocar el motor. |
| `proyecto.js` | El de la demo cambiando: id/ruta de salida `salida/celular_cuando_falleces/audio_tiempos.json` y el log de error. Imports idénticos (`construirBeatsDeclarativos`, `precargarFuentes`). |
| `fuentes.md` | Tabla de §2.1 con las URL oficiales y fecha de verificación + casillas de §2.2 resueltas con evidencia (captura de nombre de función en UI, sin datos personales). |

> No crear `beats/` ni `utileria/` a mano: `anclasPalabras.js` lo genera `npm run anclas:palabras` y las escenas van en `escenas.json`.

---

## 5. Fase B — Dirección visual Modo Fábrica (Compuerta 2)

### 5.1 Contrato visual (de la plantilla y la guía de fábrica)

1. **Frame 0 (`entra: null`):** teléfono bloqueado sobre la mesa al 100 %, titular visible desde `t=0`. Nada de iris negro inicial.
2. **Progresión:** objeto cotidiano reconocible → apertura/rayos X (beat 04) → interruptores de ajustes (beats 08–10) → **retorno a lo sólido** familiar (beats 12–16). Prohibido abrir en esquema técnico abstracto.
3. **Máximo 2 capas de texto simultáneas** (titular + karaoke; sello `bomba` solo en beats clave). Prohibido fabricar tarjetitas HUD con texto pequeño. Fuentes legibles, zonas seguras de `limites_duros.json` (titular arriba, héroe centro, subtítulos abajo, nunca sobre la zona prohibida de Shorts).
4. **4 capas activas** (`fondo`, `medio`, `heroe`, `frente`) con fondo vivo (partículas ambientales de la plantilla, no `<div>` congelados) y movimiento continuo: el detector de congelamiento de `ver:beats` exige 0 beats congelados por tanda.
5. **Higiene Fábrica:** `paleta: "tema"`, cero emojis Unicode en escenas, cero transición `X5`, velos protectores vía `ui.velos` si la plantilla los monta, curvas deterministas (prohibidos `Math.random`, `Date.now`, `performance.now`, `requestAnimationFrame` en código del proyecto).
6. **Variedad anti-monotonía:** el smartphone es el mismo prop, pero cada beat cambia plantilla/fondo/acción (ver tabla §5.2); si el QA marca similitud entre beats, se cambia la plantilla del beat repetido, no se reescribe el guion.

### 5.2 Mapa de escenas `escenas/1` (a escribir en `escenas.json` tras Compuerta 1)

Verificar los valores exactos de `escenaPantalla`/campos contra el catálogo cerrado (`libreria/papel2d/catalogoFabrica.js`, resumido en la guía) al crear el archivo; esta tabla fija plantilla, fondo y evento por beat, no inventa enums:

| Beat | Plantilla | Fondo | Evento visual único (causa-efecto en ~1 s sin audio) |
|---|---|---|---|
| 01 | `custom` ★ | `alerta_nocturna` | Pantalla de bloqueo real sobre la mesa; al decir «código» se enciende un punto y cae el sello `SIN ACCESO` |
| 02 | `custom` ★ | `estudio_limpio` | La misma pantalla de bloqueo recibe un toque con onda y shake de rechazo; cae la tarjeta `Ingresa tu código` |
| 03 | `mito_tachado` | `estudio_limpio` | Afirmación «LA PLATAFORMA TE DA TU CÓDIGO» tachada con X |
| 04 | `cadena_pasos` | `rejilla_tecnica` | Tres nodos encadenados: fotos y videos → mensajes sin leer → tu correo |
| 05 | `paso_candado` | `alerta_nocturna` | Contador de intentos sube; el candado se cierra más |
| 06 | `balanza_debate` | `papel_editorial` | Dos columnas: `TU PRIVACIDAD` vs `SUS RECUERDOS` |
| 07 | `ui_movil` | `estudio_limpio` | Interruptor de ajustes se enciende (la salida) |
| 08 | `paso_candado` | `estudio_limpio` | Paso 1/2 (sistema Apple): llave a un sobre |
| 09 | `medidor_impacto` | `rejilla_tecnica` | Cronómetro del plazo elegido: avisa un mes antes con `AVISO PREVIO` |
| 10 | `mito_tachado` | `papel_editorial` | «ESA LLAVE ABRE TODO» tachado; candado sigue cerrado |
| 11 | `documento_sello` | `papel_editorial` | Hoja grande: `TU PAPEL SIN CONTRASEÑAS` con llave impresa |
| 12 | `cadena_pasos` | `rejilla_tecnica` | Prueba en ajustes: dos nodos suscripción → correo de recuperación |
| 13 | `ui_movil` | `estudio_limpio` | Foto subiendo a la nube; otra foto queda encerrada en el teléfono |
| 14 | `documento_sello` | `alerta_nocturna` | Perfil conmemorativo `RECORDANDO` con nota fijada |
| 15 | `medidor_impacto` | `rejilla_tecnica` | Cronómetro de dos años: la cuenta inactiva se borra |
| 16 | `cierre_resumen` | `estudio_limpio` | Tarjeta guardable: 4 checks (legado / llave impresa / nube / papel) |
| 17 | `portada_gancho` | `papel_editorial` | Retorno al encuadre del beat 01, ya abierto en fotos |

Transiciones: cortes limpios y `match_cut` al volver al teléfono (beats 04, 17); prohibida `X5`. Tema/postproceso: el de la demo (`editorial_crema` / `ninguno`) salvo que el styleframe pida otro; un solo tema para todo el video.

### 5.3 Compuerta de Styleframes (obligatoria, con el usuario)

Antes de animar el resto de cada escena/tanda: `npm run ver:beats -- --proyecto=celular_cuando_falleces --beats=A..B` y mostrar los **frames iniciales** al usuario para validar estética, metáfora y legibilidad. Solo tras su visto bueno se pulen fases/cámara de esa tanda. Los beats 01 y 02 ya usan beats ★ `custom` con pantalla de bloqueo real (`beats/beat_01.js` y `beats/beat_02.js`, registrados en `proyecto.js` vía `modulosCustom`), aprobados como ajuste previo a la aprobación de styleframes. Cualquier otro beat `custom` nuevo requiere visto bueno expreso del usuario en esta compuerta.

### 5.4 Mapa de SFX (nombres exactos del catálogo cerrado; ligados a eventos en `escenas.json`)

> Los SFX **no** van en el borrador (ya están fuera) ni sueltos en `beat.sfx`: van dentro de los eventos de cada elemento escénico y se sincronizan con `npm run sincronizar:sfx -- --proyecto=celular_cuando_falleces`. Densidades y curva: las del perfil en `limites_duros.json` (curva **decreciente**: arranque fuerte, cierre sin relleno). Total sincronizado en `escenas.json`: **46 SFX en 17 beats** (3 por beat al inicio, 2–3 al cierre, incluidos los eventos de entrada del teléfono donde aplica; la tabla lista principal y apoyo por beat). Ningún SFX más de 4 veces ni presente en >25 % de los beats.

| Beat | SFX principal (evento) | SFX de apoyo |
|---|---|---|
| 01 | `pop_titulo` (bomba) | `whoosh_corto` (sello) + `whoosh_entrada` (entrada) |
| 02 | `click_ui` (bomba) | `glitch_error` (notificación) + `telefono_vibra` (toque rechazado) |
| 03 | `pop_titulo` (bomba) | `tachon_marcador` (tachado) + `whoosh_corto` (entrada) |
| 04 | `vidrio_notificacion` (bomba) | `click_ui` (paso mensajes) + `alerta_ping` (paso correo) |
| 05 | `tictac_reloj` (bomba) | `glitch_error` (acción) + `apriete_tuerca` (contador) |
| 06 | `impacto_suave` (bomba) | `whoosh_corto` (lado privacidad) + `pop_titulo` (lado recuerdos) |
| 07 | `pop_titulo` (bomba) | `vidrio_toque` (interruptor) + `whoosh_entrada` (entrada) |
| 08 | `llave_abrir` (bomba) | `vidrio_toque` (acción) + `click_ui` (entrada) |
| 09 | `alerta_ping` (bomba) | `vidrio_toque` (umbral aviso previo) + `whoosh_entrada` (entrada) |
| 10 | `glitch_error` (bomba) | `tachon_marcador` (tachado) + `impacto_suave` (entrada) |
| 11 | `pagina_voltea` (bomba) | `sello_llenado` (sello) |
| 12 | `click_ui` (bomba) | `vidrio_toque` (paso suscripciones) + `alerta_ping` (paso correo) |
| 13 | `whoosh_entrada` (bomba) | `alerta_ping` (notificación de copia) |
| 14 | `sello_goma` (bomba) | `impacto_suave` (sello RECORDANDO) |
| 15 | `glitch_error` (bomba) | `tictac_reloj` (umbral dos años) |
| 16 | `sello_llenado` (bomba) | `pagina_voltea` (punto 1) + `cierre_feliz` (punto 4) |
| 17 | `cierre_feliz` (bomba) | `sello_goma` (sello) |

Todos los nombres anteriores existen en `libreria/audio/sfx/catalogo_sfx.json` (verificado al escribir este plan). Si `sincronizar:sfx` rechaza alguno, se sustituye por otro del catálogo de la misma categoría, nunca se crea un WAV nuevo para este proyecto.

### 5.5 Producción por tandas (sin aprobar en ráfaga)

Tandas de 6 + 6 + 5 (máximo 6 por tanda):

```bash
npm run esqueleto:beat -- --proyecto=celular_cuando_falleces --modo=papel2d --todos   # solo si el ejecutor opta por beats custom; en Fábrica pura se omite
npm run sincronizar:sfx -- --proyecto=celular_cuando_falleces
npm run audio -- --proyecto=celular_cuando_falleces        # reutiliza caché de voz; solo cambian SFX
npm run pre:vuelo -- --proyecto=celular_cuando_falleces
npm run ver:beats -- --proyecto=celular_cuando_falleces --beats=1..6
# → abrir salida/celular_cuando_falleces/ver_beats.png, validar styleframes con el usuario
node scripts/estado_plan.mjs --proyecto=celular_cuando_falleces --visto=1-6
npm run ver:beats -- --proyecto=celular_cuando_falleces --beats=7..12
node scripts/estado_plan.mjs --proyecto=celular_cuando_falleces --visto=7-12
npm run ver:beats -- --proyecto=celular_cuando_falleces --beats=13..17
node scripts/estado_plan.mjs --proyecto=celular_cuando_falleces --visto=13-17
```

- [ ] Cada tanda: abrir `ver_beats.png` con visión antes de `--visto`. `--visto` exige evidencia vigente (rango exacto + hash SHA-1 de cada beat + PNG en disco + 0 congelados); si editas un beat, su aprobación caduca y se re-ve esa tanda.
- [ ] Si aparece un beat congelado o similitud excesiva: corregir la escena en `escenas.json` (nueva acción/fondo), no tocar el guion.

---

## 6. Cierre: QA completo, mezcla pro, render y medición

```bash
node scripts/calendario_publicacion.mjs --planificar=celular_cuando_falleces --fecha=AAAA-MM-DD
npm run pre:vuelo -- --proyecto=celular_cuando_falleces && npm run qa -- --proyecto=celular_cuando_falleces && npm run auditar:audio -- --proyecto=celular_cuando_falleces && npm run mezcla:pro -- --proyecto=celular_cuando_falleces --publicar && npm run render:rapido -- --proyecto=celular_cuando_falleces && npm run auditar:video -- --proyecto=celular_cuando_falleces && npm run hecho -- --proyecto=celular_cuando_falleces --con-render && npm run tokens:runs && npm run aprendizajes
node scripts/estado_plan.mjs --proyecto=celular_cuando_falleces --visto=mp4
```

**Definición de «hecho» (todo debe cumplirse):**

- [ ] Compuerta 1 verde (`qa_guion_audio.json` aprobado) y QA completo verde (`qa_resultados.json` modo completo, 0 fallos, reglas críticas de saturación/contraste aprobadas). `--forzar` no es ruta normal y queda registrado: no usarlo.
- [ ] Escucha humana completa de `salida/celular_cuando_falleces/mezcla_pro.wav` y revisión del MP4 final (hoja de contacto, cortes clave, 0 solapes, 0 recortes, subtítulos karaoke legibles). La mezcla pro no sustituye esta escucha.
- [ ] `verificar_hecho` con render en verde y `--visto=mp4` registrado.
- [ ] Gasto real importado (`tokens:runs`) y memoria regenerada (`aprendizajes`); si hubo re-ronda de corrección, anotar el motivo en el proyecto.
- [ ] Publicación: 1 solo Reel ese día, con el título, aviso legal y comentario fijado de §1.2.

**Medición posterior (crear `resultados_publicacion.md` en esta carpeta a las 24 h, 48 h y día 7):** vistas, % retención, guardados/1k, compartidos/1k y comentarios/1k, comparados con la línea base del canal (`cuenta_congelada`: 97,6k, 32,1 % retención). Señales de alarma ya aprendidas: retención <21 % en el primer lote o <1,2 compartidos/1k sin comentarios → el techo es el empaque, no se «arregla» publicando otro el mismo día. La comparación iPhone vs Android en comentarios es, a la vez, la validación del disparador.

---

## 7. Riesgos y decisiones abiertas

| ID | Riesgo / decisión | Impacto si se ignora | Mitigación en este plan |
|---|---|---|---|
| R-1 | **Duración:** el reporte de rendimiento sugiere 145–170 s (RPM del perfil legado), pero el perfil vigente para ids nuevos exige 90–130 s | Plan ejecutado contra el perfil equivocado; QA bloquea | Decisión explícita en §0.2.1: se ejecuta `stupy_doo` (~125 s). Cambiar a un perfil largo exige re-planificar beats/palabras **antes** del scaffold |
| R-2 | Nombres de función en español no vistos en UI actual (§2.2) | Decir un nombre que el espectador no encuentra; comentarios de corrección | Verificación en dispositivo en Fase 0; si difiere, ajustar palabra hablada y re-auditar borrador (0 tokens) |
| R-3 | Beat 14 «redes» generaliza Facebook (§2.3) | Afirmación inexacta para Instagram | Decisión pre-TTS: validar por escrito o cambiar a «En Facebook…» |
| R-4 | Tono sensible (fallecimiento) | Rechazo de la audiencia por dramatismo gráfico | Mesa familiar cálida, sin funeral ni dramatismo gráfico; el teléfono como objeto, nunca el cuerpo |
| R-5 | Consejo de seguridad mal leído («deja tu código») | Daño real al espectador | Beat 11 + 12 explícitos: **nunca** compartir código ni escribir contraseñas; solo llave de legado y mapa sin contraseñas |
| R-6 | Monotonía: smartphone en casi todos los beats | QA de variedad/similitud en alerta; retención baja | Tabla §5.2 alterna 7 plantillas y 4 fondos; corregir escenas, no el texto |
| R-7 | Deriva de duración tras TTS real (≠ estimación 124 s) | Fuera de rango del perfil | Ajustar solo `velocidadVoz` dentro del rango del JSON; prohibido recortar a ciegas; si no cabe, recorte editorial + re-auditoría previa a re-sintetizar |

---

## 8. Checklist de ejecución (resumen para el ejecutor)

- [ ] **Fase 0:** firmar `lecturaEnFrioRevision` y `rubricaEngagement`; resolver §2.2 y decidir §2.3; crear scaffold (§4) y `fuentes.md`.
- [ ] **Compuerta 1:** compilar → `pre:vuelo` → `audio` → `anclas` → `auditoria_qa --solo-guion-audio` aprobado (§3.3).
- [ ] **Compuerta 2:** `escenas.json` según §5.2/5.4 → `sincronizar:sfx` → `audio` (caché) → `pre:vuelo` → tandas 1–6 / 7–12 / 13–17 con styleframes validados por el usuario y `--visto` por tanda (§5.5).
- [ ] **Cierre:** calendario → QA completo → `auditar:audio` → `mezcla:pro --publicar` → `render:rapido` → `auditar:video` + `hecho --con-render` → escucha humana → `--visto=mp4` → `tokens:runs` + `aprendizajes` (§6).
- [ ] **Publicar:** 1 Reel/día, título/aviso/comentario fijado de §1.2, y abrir `resultados_publicacion.md` para la medición 24 h / 48 h / día 7.

> Nada de este plan autoriza a inventar cifras, menús ni plazos: todo dato nuevo que entre al guion pasa antes por `fuentes.md` con su fuente oficial.
