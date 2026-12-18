// Post-procesador de anclasPalabras.js del proyecto telefono_segunda_mano.
// Marca la palabra bomba de cada beat (clave: "bomba"), escribe tBomba en el inicio real de la
// palabra (medido por faster_whisper) y alinea el SFX `bomba_riser_hit` del guion para que su
// golpe caiga sobre esa palabra. Soporta bombas de una o varias palabras (ej. "MISMO PRECIO").
// Uso (desde cualquier carpeta): node proyectos/telefono_segunda_mano/utileria/definir_bombas.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RUTA_ANCLAS = path.join(AQUI, 'anclasPalabras.js');
const RUTA_GUION = path.join(AQUI, '..', 'guion.json');
const SFX_BOMBA = 'bomba_riser_hit';
// La muestra dura 0.40 s: sube (riser) durante 0.27 s y el golpe cae en el ms 270.
const GOLPE_SFX_SEG = 0.27;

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

let marcadas = 0;
let alineados = 0;
const fallidas = [];

for (const beat of guion.beats || []) {
  const datos = anclas[beat.id];
  if (!datos) {
    fallidas.push(`${beat.id}: sin anclas`);
    continue;
  }
  const tokensObjetivo = String(beat.bomba || '')
    .trim()
    .split(/\s+/)
    .map(norm)
    .filter(Boolean);
  const objetivoUnido = norm(beat.bomba);
  const palabras = datos.palabras || [];
  for (const p of palabras) if (p.clave === 'bomba') p.clave = null;

  let iInicio = -1;
  let largoCoincidencia = 1;

  if (tokensObjetivo.length > 1) {
    for (let i = 0; i <= palabras.length - tokensObjetivo.length; i++) {
      const ok = tokensObjetivo.every((tok, k) => norm(palabras[i + k].txt) === tok);
      if (ok) {
        iInicio = i;
        largoCoincidencia = tokensObjetivo.length;
        break;
      }
    }
  }

  if (iInicio < 0) {
    const primero = tokensObjetivo[0] || objetivoUnido;
    iInicio = palabras.findIndex((p) => norm(p.txt) === primero);
  }

  if (iInicio < 0 && objetivoUnido) {
    iInicio = palabras.findIndex((p) => {
      const t = norm(p.txt);
      return t.length >= 3 && (t.includes(objetivoUnido) || objetivoUnido.includes(t));
    });
  }

  if (iInicio >= 0) {
    for (let k = 0; k < largoCoincidencia && iInicio + k < palabras.length; k++) {
      palabras[iInicio + k].clave = 'bomba';
    }
    datos.tBomba = Number(palabras[iInicio].t0.toFixed(3));
    marcadas += 1;
  } else {
    fallidas.push(`${beat.id}: "${beat.bomba}" no apareció en la transcripción`);
    continue;
  }

  const sfxBomba = (beat.sfx || []).find((s) => s.nombre === SFX_BOMBA);
  if (sfxBomba) {
    const enSeg = Number(Math.max(0, datos.tBomba - GOLPE_SFX_SEG).toFixed(3));
    if (sfxBomba.enSeg !== enSeg || sfxBomba.enProgreso !== undefined) {
      delete sfxBomba.enProgreso;
      sfxBomba.enSeg = enSeg;
      alineados += 1;
    }
  }
}

if (fallidas.length) {
  console.error(`[definir_bombas] FALLO: ${fallidas.length} beat(s) sin bomba anclada:\n  ${fallidas.join('\n  ')}`);
  process.exit(1);
}

fs.writeFileSync(
  RUTA_ANCLAS,
  `// AUTOGENERADO por scripts/generar_anclas_palabras.mjs + post-proceso definir_bombas.mjs (claves de bomba y tBomba).\nexport const ANCLAS = ${JSON.stringify(anclas, null, 2)};\n`,
  'utf8'
);
if (alineados > 0) {
  fs.writeFileSync(RUTA_GUION, `${JSON.stringify(guion, null, 2)}\n`, 'utf8');
}
console.log(
  `[definir_bombas] OK: ${marcadas}/${(guion.beats || []).length} beats con palabra bomba marcada` +
    ` | ${SFX_BOMBA} alineado al golpe en ${alineados} beat(s). Escrito: ${RUTA_ANCLAS}`
);
