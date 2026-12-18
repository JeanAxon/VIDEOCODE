// Post-procesador de anclasPalabras.js del proyecto seguro_casa_infonavit.
// Marca la(s) palabra(s) bomba de cada beat (clave: "bomba") y escribe tBomba.
// Uso: node proyectos/seguro_casa_infonavit/utileria/definir_bombas.mjs
// NOTA: este mapa debe mantenerse sincronizado con BOMBAS en casita.js.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RUTA_ANCLAS = path.join(AQUI, 'anclasPalabras.js');
const RUTA_GUION = path.join(AQUI, '..', 'guion.json');

/** Palabra(s) bomba por beat (aparecen literalmente en el texto de su beat). */
const BOMBAS_TEXTO = {
  1: 'CANCELA', 2: 'SIN CASA', 3: 'SEGURO', 4: 'SOLO', 5: 'PLAZO',
  6: 'COBRO', 7: 'AUNQUE', 8: 'TOTAL', 9: 'LLAMA', 10: 'CINCO',
  11: 'CUATRO', 12: 'CITA', 13: 'HIPOTECA', 14: 'PAREJA', 15: 'BANCO',
  16: 'DEUDA', 17: 'TESTAMENTO', 18: 'AFORE', 19: 'NOVENTA', 20: 'LEY',
  21: 'GRATIS', 22: 'SARTEL', 23: 'HOJA', 24: 'CONFIRMA', 25: 'FELICIDADES',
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
    : Number(((gb.duracionMinSeg || 6) * 0.4).toFixed(3));
  datos.tBomba = Number(respaldo.toFixed(3));
  console.warn(`[definir_bombas] "${BOMBAS_TEXTO[n]}" no apareció en beat_${String(n).padStart(2, '0')}; tBomba=${datos.tBomba} (respaldo SFX)`);
}

fs.writeFileSync(RUTA_ANCLAS, `// AUTOGENERADO por scripts/generar_anclas_palabras.mjs + post-proceso definir_bombas.mjs (claves de bomba y tBomba).\nexport const ANCLAS = ${JSON.stringify(anclas, null, 2)};\n`, 'utf8');
console.log(`[definir_bombas] OK: ${marcadas}/${Object.keys(BOMBAS_TEXTO).length} beats con palabra bomba marcada. Escrito: ${RUTA_ANCLAS}`);
