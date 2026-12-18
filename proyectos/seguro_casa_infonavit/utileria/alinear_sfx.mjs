// Alinea el SFX `bomba_riser_hit` y su SFX gemelo (≤ 0.06 s después) al tBomba real de anclasPalabras.js.
// Uso: node proyectos/seguro_casa_infonavit/utileria/alinear_sfx.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RUTA_ANCLAS = path.join(AQUI, 'anclasPalabras.js');
const RUTA_GUION = path.join(AQUI, '..', 'guion.json');

const fuente = fs.readFileSync(RUTA_ANCLAS, 'utf8');
const inicio = fuente.indexOf('{');
const fin = fuente.lastIndexOf('}');
if (inicio < 0 || fin <= inicio) throw new Error('No se encontró el objeto ANCLAS en anclasPalabras.js');
const anclas = JSON.parse(fuente.slice(inicio, fin + 1));
const guion = JSON.parse(fs.readFileSync(RUTA_GUION, 'utf8'));

let alineados = 0;
for (const beat of guion.beats || []) {
  const datos = anclas[beat.id];
  if (!datos || typeof datos.tBomba !== 'number') continue;
  const dur = Number(datos.duracionSeg || beat.duracionMinSeg || 6);
  const sfxLista = beat.sfx || [];
  const idxBomba = sfxLista.findIndex((s) => s.nombre === 'bomba_riser_hit');
  if (idxBomba < 0) continue;

  const sBomba = sfxLista[idxBomba];
  const tOrigBomba = typeof sBomba.enSeg === 'number'
    ? sBomba.enSeg
    : Number(sBomba.enProgreso || 0.4) * dur;

  const nuevoTBomba = Math.max(0.05, Number((datos.tBomba - 0.02).toFixed(3)));
  delete sBomba.enProgreso;
  sBomba.enSeg = nuevoTBomba;

  // Buscar SFX gemelo dentro de los siguientes <= 0.06 s del tOrigBomba
  for (let i = 0; i < sfxLista.length; i += 1) {
    if (i === idxBomba) continue;
    const otro = sfxLista[i];
    const tOtro = typeof otro.enSeg === 'number'
      ? otro.enSeg
      : Number(otro.enProgreso || 0) * dur;
    const delta = tOtro - tOrigBomba;
    if (delta > 0 && delta <= 0.065) {
      delete otro.enProgreso;
      otro.enSeg = Math.max(0.06, Number((nuevoTBomba + delta).toFixed(3)));
    }
  }
  alineados += 1;
}

fs.writeFileSync(RUTA_GUION, `${JSON.stringify(guion, null, 2)}\n`, 'utf8');
console.log(`[alinear_sfx] OK: ${alineados} beats alineados a tBomba real en guion.json.`);
