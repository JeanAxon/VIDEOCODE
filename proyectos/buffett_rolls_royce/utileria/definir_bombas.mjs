// Post-procesador de anclasPalabras.js del proyecto buffett_rolls_royce.
// Marca la(s) palabra(s) bomba de cada beat (clave: "bomba") y escribe tBomba.
// Uso (desde cualquier carpeta): node proyectos/buffett_rolls_royce/utileria/definir_bombas.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RUTA_ANCLAS = path.join(AQUI, 'anclasPalabras.js');
const RUTA_GUION = path.join(AQUI, '..', 'guion.json');

/** Palabra(s) bomba por beat (texto normalizado, sin acentos). */
const BOMBAS_TEXTO = {
  1: 'CIEGO',
  2: 'HÁBITOS',
  3: 'ABURRIDA',
  4: 'PINBALL',
  5: 'TRESCIENTOS',
  6: 'TRABAJE',
  7: 'CHÓFER',
  8: 'MANIVELA',
  9: 'ESCAPÓ',
  10: 'CASA',
  11: 'DESAYUNO',
  12: 'DIFERENCIA',
  13: 'CUENTAS',
  14: 'MIDES',
  15: 'EMPEZAR',
  16: 'TIEMPO',
  17: 'PROMESA',
  18: 'CINCUENTA',
  19: 'PRUEBA',
  20: 'PORTADA',
  21: 'HÁBITO',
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
    : Number(((datos.duracionSeg || 6) * 0.4).toFixed(3));
  datos.tBomba = Number(respaldo.toFixed(3));
  console.warn(`[definir_bombas] "${BOMBAS_TEXTO[n]}" no apareció en beat_${String(n).padStart(2, '0')}; tBomba=${datos.tBomba} (respaldo SFX)`);
}

fs.writeFileSync(RUTA_ANCLAS, `// AUTOGENERADO por scripts/generar_anclas_palabras.mjs + post-proceso definir_bombas.mjs (claves de bomba y tBomba).\nexport const ANCLAS = ${JSON.stringify(anclas, null, 2)};\n`, 'utf8');
console.log(`[definir_bombas] OK: ${marcadas}/${Object.keys(BOMBAS_TEXTO).length} beats con palabra bomba marcada. Escrito: ${RUTA_ANCLAS}`);
