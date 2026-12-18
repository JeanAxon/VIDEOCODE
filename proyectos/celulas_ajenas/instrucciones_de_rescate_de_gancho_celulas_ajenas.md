# INSTRUCCIONES PARA EL LLM — RESCATE DE GANCHO Y RETENCIÓN (`celulas_ajenas`)

## 1. Contexto y diagnóstico real (datos de Facebook Reels)
El video publicado de `proyectos/celulas_ajenas/` fracasó por retención temprana, no por el tema ni por rechazo (`0,00 %` ocultamientos):
- **Retención a 3 s:** solo `21,2 %` (`56` de `264` vistas). El titular `"TU MAMÁ EN TU CORAZÓN"` sobre la silueta anatómica azul se percibe como frase emotiva genérica o lámina escolar, no como un misterio urgente.
- **Punto máximo de abandono (`0:08`):** coincide con el salto lento entre `beat_01` (`~6.9 s`) y `beat_02` (`"Mira lo que le pasó a Lydia..."`), donde hay casi `0.42 s` de pausa muerta y el primer golpe visual real (`sello_llenado`) ocurre recién en el segundo `10.3`.
- **Saturación de audio en `0.0 s`:** `bomba_riser_hit` (`-4 dB` en `0.0 s`) + `latido_grave` (`-4 dB` en `0.3 s`) + música a `-8 dB` ensucian las primeras sílabas de la voz.

## 2. Objetivo estricto de esta intervención
**NO rehagas los beats `05` al `24` ni reconstruyas modelos 3D.**
Tu misión es **reordenar, comprimir y acelerar los primeros 4 beats (`beat_01` a `beat_04`)** reutilizando los assets ya existentes (`documentoAdn3d`, `siluetaQuimera3d`, `corazonOrganico3d`, `celulaQuimerica3d`) para que:
1. El conflicto choque en el **segundo `0.5`** (no en el `10.3`).
2. Los primeros 3 beats duren entre **3.5 y 4.5 segundos** cada uno (ritmo rápido de apertura).
3. El espectador pase del escándalo real de Lydia Fairchild a su propio cuerpo antes del segundo **`10.0`**.

---

## 3. Paso previo obligatorio: respaldo
Antes de tocar cualquier archivo, crea un snapshot del proyecto:
```bash
node scripts/snapshots.mjs crear --proyecto=celulas_ajenas --etiqueta=pre_rescate_gancho
```

---

## 4. Cambios obligatorios en `guion.json` (y `proyecto.json`)

### 4.1 Ajustes globales de audio en `guion.json`
- En `musica`: bajar `volumenDb` de `-8` a **`-10`** para darle máxima inteligibilidad a la voz desde el frame 0.
- En `beat_01`, `beat_02`, `beat_03`: reducir `pausaPreSeg` a **`0.04`** y `pausaPostSeg` a **`0.14`** para eliminar silencios muertos en los cortes iniciales.

### 4.2 Nuevo guion de apertura (`beat_01` a `beat_04`)
Reemplaza los textos, `titularSugerido` y diseño de `sfx` de `beat_01` a `beat_04` por esta secuencia de alto impacto (verificando que cada SFX exista en `libreria/audio/sfx/catalogo_sfx.json` y anclando `enSeg` tras regenerar `anclasPalabras.js`):

#### `beat_01` (objetivo: `~3.8–4.2 s`)
- **`titularSugerido`:** `"NO ERAN SUS HIJOS"`
- **`texto`:** `"Ella dio a luz a tres hijos, pero el ADN juró que no era su madre."`
- **Dirección visual (`beats/beat_01.js`):**
  - `entra: null` (Frame 0 visible al 100 %, cero negro inicial).
  - Arranca directo con `documentoAdn3d` en primer plano inclinado.
  - Entre `t = 0.5 s` y `t = 0.8 s`, cae el sello 3D rojo **`NEGATIVO`** con impacto físico (`crearFXPantalla` + `shake` breve de `120 ms`) sobre las barras de ADN.
  - Movimiento continuo en Fase C (zoom sutil + parpadeo rojo en barras) hasta el corte.
- **SFX (sin tapar la primera sílaba):**
  - `enSeg: 0.04`: `banco_cc0/obturador_01` (`-9 dB`, `ui`) — limpio, sin subgrave encima de la voz.
  - `enSeg: <tBomba sello "juró" o "ADN">`: `sello_llenado` (`-5 dB`, `bomba`).
  - `enSeg: <duracion - 0.18>`: `escoba_barrido` (`-9 dB`, `trans`).

#### `beat_02` (objetivo: `~4.2–4.8 s`)
- **`titularSugerido`:** `"OTRO ADN EN ELLA"`
- **`texto`:** `"La acusaron de robarlos, pero cargaba el ADN de su gemela no nacida."`
- **Dirección visual (`beats/beat_02.js`):**
  - Transición `giro_2d` desde `documentoAdn3d` hacia `siluetaQuimera3d`.
  - Las dos capas de la silueta (cian `#00E5FF` y dorada `#FFD166`) se desdoblan lateralmente de inmediato (`0.4 s` a `1.4 s`) iluminando la zona ovárica en dorado, y vuelven a fundirse con órbita suave.
- **SFX:**
  - `enSeg: 0.08`: `puerta_golpe_cara` (`-8 dB`, `impacto`).
  - `enSeg: <tBomba "gemela">`: `babilonia_gong_oro` (`-6 dB`, `bomba`).
  - `enSeg: <duracion - 0.18>`: `banco_cc0/whoosh_aire_01` (`-9 dB`, `trans`).

#### `beat_03` (objetivo: `~4.2–4.8 s`)
- **`titularSugerido`:** `"TÚ TAMBIÉN LO TIENES"`
- **`texto`:** `"Creerás que fue un caso único, pero hoy tu corazón guarda células vivas de tu mamá."`
- **Dirección visual (`beats/beat_03.js`):**
  - Dolly Zoom frontal rápido hacia el torso y cráneo de `siluetaQuimera3d`.
  - El pecho se vuelve translúcido revelando `corazonOrganico3d` latiendo fuerte con puntos dorados (`celulaQuimerica3d`) encendiéndose en corazón y cerebro.
- **SFX:**
  - `enSeg: 0.08`: `banco_cc0/interruptor_01` (`-8 dB`, `ui`).
  - `enSeg: <tBomba "corazón" o "mamá">`: `latido_grave` (`-5 dB`, `impacto`).
  - `enSeg: <tBomba + 0.25>`: `banco_cc0/brillo_cristal_01` (`-7 dB`, `musical`).
  - `enSeg: <duracion - 0.18>`: `whoosh_entrada` (`-9 dB`, `trans`).

#### `beat_04` (objetivo: `~4.0–4.6 s`)
- **`titularSugerido`:** `"VIVEN EN TU CEREBRO"`
- **`texto`:** `"Y no solo ahí: esas células ajenas también viven dentro de tu cerebro ahora mismo."`
- **Dirección visual (`beats/beat_04.js`):**
  - Cámara sube desde el corazón hacia el cráneo translúcido de `siluetaQuimera3d` y prepara el Dolly-In continuo hacia el torrente sanguíneo de `beat_05` (`microquimerismo`).
- **SFX:**
  - `enSeg: 0.08`: `banco_cc0/pop_entrada_01` (`-8 dB`, `ui`).
  - `enSeg: <tBomba "cerebro">`: `disco_drop` (`-6 dB`, `bomba`).
  - `enSeg: <duracion - 0.18>`: `succion_vacio` (`-8 dB`, `trans`).

---

## 5. Reglas técnicas y de continuidad obligatorias
1. **Continuidad con `beat_05`:** verifica que el estado final de cámara y escena de `beat_04` empalme sin saltos con el estado inicial de `beat_05` (transición Macro → Micro al torrente vascular).
2. **Zonas seguras (`720×1280`):** mantén Titular en `y: 64..236`, Héroe en `y: 340..856` y Subtítulos en `y: 872..960`. Cero solapes y cero recortes en bordes.
3. **Determinismo:** prohibido usar `Math.random`, `Date.now`, `performance.now`, `requestAnimationFrame` o transición `X5`.
4. **Sincronización real:** después de regenerar audio (`audio` + `anclas:palabras`), actualiza `duracionSeg` en `proyecto.json` y los `enSeg` de `sfx` y `tBomba` en `beats/beat_01.js`..`beat_04.js` usando los tiempos reales de `anclasPalabras.js`.

---

## 6. Secuencia de verificación y render
Ejecuta en orden y detente si algún paso falla:

1. **Pre-vuelo, TTS y anclas de palabras:**
```powershell
npm.cmd run pre:vuelo -- --proyecto=celulas_ajenas; if ($LASTEXITCODE -eq 0) { npm.cmd run audio -- --proyecto=celulas_ajenas }; if ($LASTEXITCODE -eq 0) { npm.cmd run anclas:palabras -- --proyecto=celulas_ajenas }
```
2. **Revisar visualmente la tanda inicial (`1..6`):**
```powershell
npm.cmd run ver:beats -- --proyecto=celulas_ajenas --beats=1..6
```
Inspecciona `salida/celulas_ajenas/ver_beats.png` y `ver_beats_revisor3d.json` para confirmar:
- `beat_01` muestra el documento de ADN + sello `NEGATIVO` nítido y visible desde Frame 0.
- `0` beats congelados y `0` frames vacíos.
3. **QA completo, mezcla pro y render MP4:**
```powershell
npm.cmd run qa -- --proyecto=celulas_ajenas; if ($LASTEXITCODE -eq 0) { npm.cmd run mezcla:pro -- --proyecto=celulas_ajenas --publicar }; if ($LASTEXITCODE -eq 0) { npm.cmd run render:rapido -- --proyecto=celulas_ajenas }
```
4. **Reporte final:** indícame qué puertas de QA pasaron, la nueva duración exacta de `beat_01` a `beat_04` y si `beat_01` quedó listo para revisión humana.