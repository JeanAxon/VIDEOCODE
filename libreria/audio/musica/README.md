# Música de fondo — VIDEOCODE

Carpeta limpia para tus nuevas pistas de música de fondo.

## Cómo agregar una pista nueva
1. Guarda el archivo en `libreria/audio/musica/<nombre>.wav` (ideal: WAV estéreo 44.1/48 kHz, loop limpio, ~115–120 BPM, timbre cálido).
2. Regístrala en `libreria/audio/catalogo.json` dentro de `"musica"`, por ejemplo:
   ```json
   "principal_v1": {
     "nombre": "Fondo principal v1",
     "archivo": "libreria/audio/musica/principal_v1.wav",
     "bpm": 117,
     "loop": true,
     "volumenDb": -20
   }
   ```
3. En cualquier `guion.json` podrás usar `"musica": { "pista": "principal_v1" }` sin escribir rutas largas.

## Música de los videos nuevos

Desde el 2026-12-29 es `stupy_doo_audio_1_original`, por orden del dueño (es de otro canal: puede traer un reclamo). `misterio` queda para cuando pida música a medida.

`misterio` (aprobada por el dueño el 2026-12-27): acordes menores que flotan, pulso apagado y un boom grande. El WAV es una muestra de 48 s para la mezcla base; la mezcla final la compone a la medida de cada guion con `scripts/musica_misterio.mjs`.

## Firma «Salto» (solo si el guion la nombra)

`salto_intriga`, `salto_calida` y `salto_juguetona` llevan el mismo motivo de cuatro notas (La, Do, Sol, Fa), aprobado por el dueño. Estos WAV son muestras de 32 s para la mezcla base: la mezcla final compone la música a la medida de cada guion con `scripts/firma_sonora.mjs`.
