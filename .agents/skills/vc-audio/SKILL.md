---
name: vc-audio
description: Estación 2 de VIDEOCODE: sintetiza voz con Qwen3-TTS incremental, genera anclas de palabras, ejecuta la Compuerta 1 (QA guion+audio), audita niveles y masteriza mezcla_pro.wav. Úsala para generar, corregir o depurar audio, ritmo WPM, pausas o mezcla de un proyecto.
---

# Estación 2: Audio, Anclas y Compuerta 1 — VIDEOCODE

Convierte `proyectos/<id>/guion.json` en locución, tiempos exactos por palabra y mezcla masterizada, **sin tocar gráficos ni escenas**.

## Flujo de Compuerta 1 (orden exacto)

```bash
# 1. Pre-vuelo (0 tokens)
npm run pre:vuelo -- --proyecto=<id>

# 2. Síntesis incremental Qwen3-TTS + mezcla base
npm run audio -- --proyecto=<id>

# 3. Alineación de palabras (escribe utileria/anclasPalabras.js)
npm run anclas:palabras -- --proyecto=<id>

# 4. Compuerta 1: QA de guion + audio (sale con código 2 si hay fallos)
node scripts/auditoria_qa.mjs --proyecto=<id> --solo-guion-audio
```

**Compuerta 1 en verde** significa `salida/<id>/qa_guion_audio.json` con `resumen.estado_general === "aprobado"` (cero `reglas_fallo` y cero `reglas_alerta`).

> El código de salida 2 solo indica **fallos** de puertas duras. Un informe con `reglas_alerta > 0` sale con código 0 pero **no** está en verde: lee siempre `qa_guion_audio.json.resumen`, no solo el exit code.

## Masterización final (antes de renderizar MP4)

```bash
npm run auditar:audio -- --proyecto=<id>
npm run mezcla:pro -- --proyecto=<id> --publicar
```

`mezcla:pro --publicar` ejecuta antes las compuertas de publicación (`verificarCompuertasPublicacion`). `--forzar` las salta, pero queda registrado en `salida/_agente/forzados.jsonl`.

> **Escucha humana obligatoria:** `mezcla_pro.wav` requiere escucha humana final antes de publicar el video.

## Reglas de caché y ritmo (ahorra re-síntesis)

- **Caché incremental SHA-256 (`salida/<id>/cache_audio/hashes_audio.json`):** reutiliza segmentos y beats ya sintetizados. El hash incluye `texto` + parámetros efectivos de voz/preset: cambiar cualquiera de ellos sí invalida. No incluye `velocidadVoz` global ni SFX.
- **Ajustar WPM sin re-sintetizar:** modifica `velocidadVoz` (rango vigente en `reglas/limites_duros.json`, aplica `atempo` sobre el WAV base y **no invalida la caché TTS**). No recortes palabras a ciegas solo para cuadrar WPM.
- **SFX:** cambiar SFX tampoco invalida la caché TTS.
- **Forma única de un efecto:** `{ "nombre", "enSeg", "volumenDb" }`, con `enSeg` relativo al beat. `mezcla:pro` iguala el volumen de origen, sube lo que quedaría tapado y baja lo que pisaría la voz: usa `volumenDb` entre −16 y −2 solo para dar más o menos importancia, no para compensar grabaciones flojas.
- **Repetidos:** solo alternan con sonidos que significan lo mismo (`EQUIVALENTES` en `scripts/efectos_sonido.mjs`); `"sinRotar": true` lo evita.
- **Copia de escucha:** `npm run mezcla:pro -- --proyecto=<id> --salida=<ruta.wav>` no toca la mezcla del proyecto.
- **Pausas:** el QA mide `pausaPreSeg + pausaPostSeg` por beat (tope y media en `reglas/limites_duros.json`).
- **Música:** los videos nuevos usan la firma sonora del canal (motivo «Salto»): `salto_intriga` (dinero y fraudes), `salto_calida` (familia e historia) o `salto_juguetona` (curiosidades y recetas), en `musica.pista`. `mezcla:pro` la compone a la medida del guion. Los videos hechos conservan su pista. No cambies las notas del motivo ni crees scripts generadores de música en un proyecto.
- **Nunca leas `utileria/anclasPalabras.js` completo** (55–60 KB generados): consúltalo filtrado por beat si hace falta.

## Diseño de sonido (videos nuevos, obligatorio antes de `cerrar`)

Con las escenas decididas, escribe `proyectos/<id>/sonidos.json` pensando en tres capas:

1. **Lugar:** un ambiente continuo por sitio donde ocurre la historia. Cambia de ambiente al cambiar de lugar; en un fondo abstracto, ninguno.
2. **Lo que se ve:** pasos, ropa, puertas, billetes, teclas. Suena lo que se mueve en pantalla, en el instante en que se mueve.
3. **Acentos:** golpe, tensión o silencio en la palabra clave. Un silencio antes del giro vale más que otro efecto.

```json
{
  "necesidades": [
    { "nombre": "recibo_cajero", "buscar": "receipt printer", "categoria": "papel_oficina", "descripcion": "Recibo que sale del cajero", "variantes": 2 }
  ],
  "ambientes": [{ "nombre": "ambiente_calle", "desde": "beat_01", "hasta": "beat_04", "volumenDb": 0 }]
}
```

- **Momentos de la música (`"musica"` en `sonidos.json`):** la firma sigue la historia. `duda` cuando aparece el problema (el motivo queda sin su última nota) y `respuesta` cuando llega el remedio o la revelación (la música calla un instante y el motivo se completa). El beat 1 es siempre el gancho. Sin esta lista se deduce del texto; escríbela para clavar el giro en su palabra: `"musica": [{ "momento": "duda", "beat": "beat_02" }, { "momento": "respuesta", "beat": "beat_02", "palabra": "Camina" }]`. De 3 a 8 cambios por minuto; `palabra#2` es la segunda vez que se dice.
- Para oír otra versión sin tocar el guion: `npm run mezcla:pro -- --proyecto=<id> --musica=salto_calida --salida=<ruta.wav>`.
- Mira primero lo que hay: `grep -i "billete\|moneda" libreria/audio/sfx/catalogo_sfx.json`. En `necesidades` va **solo lo que falta**; si no falta nada, `[]`.
- `npm run efectos:cubrir -- --proyecto=<id>` busca (Freesound si hay `FREESOUND_API_KEY` en `.env.local`, Openverse con 10 búsquedas al día, Wikimedia Commons y YouTube con licencia Creative Commons), descarga, recorta y añade al banco. `buscar` va en inglés y con 1 o 2 palabras. `"ambiente": true` para fondos de 6 s o más.
- Para elegir a mano: `npm run efectos:buscar -- --texto="..."` y `npm run efectos:traer -- --id=... --nombre=... --categoria=... --descripcion="..." --desde=3 --hasta=5`.
- Usa el nombre sin número (`paso_madera`): la mezcla alterna sus tomas sola.
- Un agente no oye: da al dueño `salida/_efectos/escuchar.html` si descargaste algo y retira lo que rechace con `npm run efectos:quitar -- --nombre=...`.
- Si YouTube pide «confirmar que no eres un bot», el buscador deja de usarlo. No lo rodees con cookies ni otras vías: espera unas horas o usa otra fuente. Volver a correr `efectos:cubrir` solo busca lo que falta.
- YouTube con licencia estándar se rechaza siempre: no lo rodees con `descargar:referencia`. Si la mezcla deja `salida/<id>/creditos_sonido.txt`, ese texto va en la descripción.
- Los videos de `reglas/mezcla_anterior.json` conservan su sonido: no les apliques esto.

## Verificación objetiva antes de publicar (no sustituye el oído)

```bash
npm run auditar:audio -- --proyecto=<id>
npm run auditar:audio -- --proyecto=<id> --json
ffprobe -v error -show_entries format=duration:stream=codec_name,sample_rate,channels -of json salida/<id>/mezcla_pro.wav
```

`auditar:audio` escribe `salida/<id>/auditoria_audio.json` y mide pico real, LUFS, relación voz/música con ducking, solapamiento de subtítulos karaoke, efectos perdidos o tapados y WPM + `velocidadVoz` dentro de rango. Si un número falla, corrige la causa y repite; no ajustes el umbral.

## Diagnóstico rápido

| Síntoma | Causa probable | Acción |
|---|---|---|
| `npm run audio` termina con código 1 | Fallo de TTS en un beat o del worker | Leer `stderr`; los beats ya generados quedan en caché; corregir la causa y reintentar una vez |
| WPM fuera de rango | Ritmo del guion o `velocidadVoz` | Ajustar pausas o `velocidadVoz` dentro de [min..max]; no re-sintetiza |
| `anclas:palabras` avisa que falta `faster_whisper` | Dependencia ausente | Aplica el Plan B por sílabas: no es fatal, pero revisa las anclas de beats clave |
| Compuerta 1 falla en `pausa_media` / `pausa_maxima` | Pausas por beat fuera del perfil | Ajustar `pausaPreSeg` / `pausaPostSeg` del beat |
| `mezcla:pro --publicar` bloquea | Compuertas de publicación sin verde | Resolver QA/lint/calendario; `--forzar` solo con motivo (se registra) |
| `auditar:audio` marca true peak o LUFS | Niveles de mezcla o masterización | Ajustar ganancia o masterización y confirmar a oído |
| `mezcla:pro` se detiene por un efecto sin archivo | Nombre mal escrito o fuera del catálogo | Corregir el nombre con `catalogo_sfx.json`; nunca borrar el efecto para pasar |
| `audio_efectos_audibles` en rojo | Efecto tapado, más fuerte que la voz o mezcla anticuada | Moverlo a una pausa o elegir otro más agudo (los subgraves no suenan en un teléfono); si está anticuada, repetir `mezcla:pro` |
| Subtítulos solapados | Anclas de palabras desalineadas | Revisar `anclasPalabras.js` filtrado por beat y regenerar anclas |

## Protocolo anti-bucle si falla `npm run audio`

Si Qwen3-TTS termina con código 1, **los beats ya generados quedan en caché**. Nunca reintentes en bucle ni reescribas `guion.json` entero:
1. Lee `stderr` y diagnostica la causa real:
   - Falta paquete Python (`qwen_tts`, `torch`, `soundfile`, `numpy`) o `VIDEOCODE_PYTHON_TTS`/`--python` mal apuntado.
   - Sin CUDA o sin VRAM → **detente y avisa al usuario**. La voz se genera en la GPU de Google Colab (`AGENTS.md`, regla 7). **Prohibido** generar en la PC (CPU o GPU): el script lo bloquea salvo permiso del dueño en su ventana (`npm run permiso:local`).
   - Modelo `Qwen/Qwen3-TTS-12Hz-0.6B-Base` sin caché local o sin red → define `VIDEOCODE_TTS_MODEL=<ruta>`.
   - Voz de referencia `libreria/audio/voces/narrador_principal.wav`+`.json` ausente/inválida o `texto` vacío.
   - Si falla `faster_whisper`, `anclas:palabras` cae automáticamente a Plan B por sílabas (no es fatal).
2. Corrige la causa, corre `npm run pre:vuelo -- --proyecto=<id>` y reintenta `npm run audio -- --proyecto=<id>` **una sola vez** aprovechando la caché.
