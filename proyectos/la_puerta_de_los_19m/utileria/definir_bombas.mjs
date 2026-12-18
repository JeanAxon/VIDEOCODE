// Post-procesador de anclasPalabras.js del proyecto `la_puerta_de_los_19m`.
// Marca la(s) palabra(s) bomba de cada beat (clave: "bomba") y escribe tBomba.
// Uso: node proyectos/la_puerta_de_los_19m/utileria/definir_bombas.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RUTA_ANCLAS = path.join(AQUI, 'anclasPalabras.js');
const RUTA_GUION = path.join(AQUI, '..', 'guion.json');

/** Palabra(s) bomba por beat (aparecen literalmente en el texto de guion.json). */
const BOMBAS_TEXTO = {
  1: 'MILLONES',
  2: 'ESCONDÍA',
  3: 'NADA',
  4: 'PISOS',
  5: 'OBSESIÓN',
  6: 'DEVORABA',
  7: 'BRUTAL',
  8: 'CARA',
  9: 'NO',
  10: 'FUTURO',
  11: 'RECHAZADO',
  12: 'WHATSAPP',
  13: 'CERO',
  14: 'IMPARABLES',
  15: 'COMPRARLO',
  16: 'PUERTA',
  17: 'COMIDA',
  18: 'EXACTAMENTE',
  19: 'EDIFICIO',
  20: 'NO',
};

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '');
}

const fuente = fs.readFileSync(RUTA_ANCLAS, 'utf8');
const inicio = fuente.indexOf('{');
const fin = fuente.lastIndexOf('}');
if (inicio < 0 || fin <= inicio) throw new Error('No se encontró el objeto ANCLAS en anclasPalabras.js');
const anclas = JSON.parse(fuente.slice(inicio, fin + 1));
const guion = JSON.parse(fs.readFileSync(RUTA_GUION, 'utf8'));
const sfxPorBeat = new Map((guion.beats || []).map((b) => [b.id, b]));

let marcadas = 0;
for (const [id, datos] of Object.entries(anclas)) {
  const n = Number(String(id).replace('beat_', '')) || 0;
  const objetivo = String(BOMBAS_TEXTO[n] || '').split(' ').filter(Boolean);
  if (!objetivo.length) continue;
  const tokens = objetivo.map(norm);

  let iCoincide = -1;
  const palabras = datos.palabras || [];
  for (let i = 0; i + tokens.length <= palabras.length; i += 1) {
    let ok = true;
    for (let j = 0; j < tokens.length; j += 1) {
      if (norm(palabras[i + j].txt) !== tokens[j]) { ok = false; break; }
    }
    if (ok) { iCoincide = i; break; }
  }

  if (iCoincide >= 0) {
    for (let j = 0; j < tokens.length; j += 1) palabras[iCoincide + j].clave = 'bomba';
    datos.tBomba = Number(palabras[iCoincide].t0.toFixed(3));
    marcadas += 1;
    continue;
  }

  const gb = sfxPorBeat.get(id) || {};
  const sfxBomba = (gb.sfx || []).find((s) => s.nombre === 'bomba_riser_hit');
  const respaldo = sfxBomba && typeof sfxBomba.enSeg === 'number'
    ? sfxBomba.enSeg
    : Number(((datos.duracion || 6) * 0.45).toFixed(3));
  datos.tBomba = Number(respaldo.toFixed(3));
  console.warn(`[definir_bombas] "${BOMBAS_TEXTO[n]}" no apareció en beat_${String(n).padStart(2, '0')}; tBomba=${datos.tBomba} (respaldo)`);
}

fs.writeFileSync(
  RUTA_ANCLAS,
  `// AUTOGENERADO por scripts/generar_anclas_palabras.mjs + post-proceso definir_bombas.mjs.\nexport const ANCLAS = ${JSON.stringify(anclas, null, 2)};\n`,
  'utf8'
);
console.log(`[definir_bombas] OK: ${marcadas}/${Object.keys(BOMBAS_TEXTO).length} beats con palabra bomba marcada. Escrito: ${RUTA_ANCLAS}`);
