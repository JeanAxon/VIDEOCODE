// Post-procesador de anclasPalabras.js del proyecto titulo_de_adorno.
// Marca la(s) palabra(s) bomba de cada beat (clave: "bomba"), escribe tBomba
// y reposiciona bomba_riser_hit en guion.json a (tBomba - 0.02 s).
// Uso: node proyectos/titulo_de_adorno/utileria/definir_bombas.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '..', '..', '..');
const RUTA_ANCLAS = path.join(AQUI, 'anclasPalabras.js');
const RUTA_GUION = path.join(AQUI, '..', 'guion.json');

/** Palabra bomba literal por número de beat. */
const BOMBAS_TEXTO = {
  1: 'molesta',
  2: 'espalda',
  3: 'muleta',
  4: 'Carlos',
  5: 'ingeniero',
  6: 'guardia',
  7: 'transforma',
  8: 'etiqueta',
  9: 'autoestima',
  10: 'adorno',
  11: 'vales',
  12: 'miedo',
  13: 'costó',
  14: 'pleitesía',
  15: 'validación',
  16: 'brillantes',
  17: 'nombre',
  18: 'demuestra',
  19: 'resultados',
  20: 'esconder',
  21: 'ego',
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
if (inicio < 0 || fin <= inicio) {
  throw new Error('No se encontró el objeto ANCLAS en anclasPalabras.js');
}

const anclas = JSON.parse(fuente.slice(inicio, fin + 1));
const guion = JSON.parse(fs.readFileSync(RUTA_GUION, 'utf8'));
const beatsGuionPorId = new Map((guion.beats || []).map((b) => [b.id, b]));

let marcadas = 0;
let sfxReposicionados = 0;

for (const [id, datos] of Object.entries(anclas)) {
  const n = Number(String(id).replace('beat_', '')) || 0;
  const objetivo = String(BOMBAS_TEXTO[n] || '').split(' ').filter(Boolean);
  if (!objetivo.length) continue;
  const tokens = objetivo.map(norm);

  const palabras = datos.palabras || [];
  let iCoincide = -1;
  for (let i = 0; i + tokens.length <= palabras.length; i += 1) {
    let ok = true;
    for (let j = 0; j < tokens.length; j += 1) {
      if (norm(palabras[i + j].txt) !== tokens[j]) {
        ok = false;
        break;
      }
    }
    if (ok) {
      iCoincide = i;
      break;
    }
  }

  const gb = beatsGuionPorId.get(id);

  if (iCoincide >= 0) {
    for (let j = 0; j < tokens.length; j += 1) {
      palabras[iCoincide + j].clave = 'bomba';
    }
    datos.tBomba = Number(palabras[iCoincide].t0.toFixed(3));
    marcadas += 1;
  } else {
    const sfxBomba = (gb?.sfx || []).find((s) => s.nombre === 'bomba_riser_hit');
    const respaldo =
      sfxBomba && typeof sfxBomba.enSeg === 'number'
        ? sfxBomba.enSeg
        : Number(((datos.duracionSeg || 6) * 0.4).toFixed(3));
    datos.tBomba = Number(respaldo.toFixed(3));
    console.warn(
      `[definir_bombas] "${BOMBAS_TEXTO[n]}" no apareció en ${id}; tBomba=${datos.tBomba} (respaldo)`
    );
  }

  if (gb && Array.isArray(gb.sfx)) {
    const sfxBomba = gb.sfx.find((s) => s.nombre === 'bomba_riser_hit');
    if (sfxBomba && Number.isFinite(datos.tBomba)) {
      const nuevoEnSeg = Math.max(0.26, Number((datos.tBomba - 0.02).toFixed(3)));
      if (sfxBomba.enSeg !== nuevoEnSeg || sfxBomba.enProgreso !== undefined) {
        delete sfxBomba.enProgreso;
        sfxBomba.enSeg = nuevoEnSeg;
        sfxReposicionados += 1;
      }
    }
  }
}

fs.writeFileSync(
  RUTA_ANCLAS,
  `// AUTOGENERADO por scripts/generar_anclas_palabras.mjs + post-proceso definir_bombas.mjs (claves de bomba y tBomba).\nexport const ANCLAS = ${JSON.stringify(anclas, null, 2)};\n`,
  'utf8'
);

if (sfxReposicionados > 0) {
  fs.writeFileSync(RUTA_GUION, `${JSON.stringify(guion, null, 2)}\n`, 'utf8');
  console.log(
    `[definir_bombas] Reposicionados ${sfxReposicionados} bomba_riser_hit en guion.json (tBomba - 0.02 s). Regenerando mezcla.wav desde caché...`
  );
  execFileSync(
    process.execPath,
    [path.join(RAIZ, 'scripts', 'generar_audio.mjs'), '--proyecto=titulo_de_adorno'],
    { cwd: RAIZ, stdio: 'inherit' }
  );
}

console.log(
  `[definir_bombas] OK: ${marcadas}/${Object.keys(BOMBAS_TEXTO).length} beats con palabra bomba marcada. Escrito: ${RUTA_ANCLAS}`
);
