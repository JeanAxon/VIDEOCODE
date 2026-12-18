// Post-procesador de anclasPalabras.js del proyecto construir_terreno_suegros.
// Marca la palabra bomba de cada beat (clave: "bomba"), escribe tBomba en el inicio real de la
// palabra (medido por faster_whisper) y alinea el SFX `bomba_riser_hit` del guion para que su
// golpe caiga sobre esa palabra. La palabra bomba se lee de guion.json (campo `bomba`): no hay
// mapa manual que mantener sincronizado.
// Uso (desde cualquier carpeta): node proyectos/construir_terreno_suegros/utileria/definir_bombas.mjs
// Orden tras cambiar el guion o la voz: npm run audio -> npm run anclas:palabras -> definir_bombas -> npm run audio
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
  const objetivo = norm(beat.bomba);
  const palabras = datos.palabras || [];
  for (const p of palabras) if (p.clave === 'bomba') p.clave = null;

  // Primera palabra de la locución que coincide exactamente con la bomba (sin acentos ni signos).
  let iCoincide = palabras.findIndex((p) => norm(p.txt) === objetivo);
  if (iCoincide < 0 && objetivo) {
    // Respaldo: la bomba contiene la palabra transcrita o viceversa (por ejemplo, un apócope).
    iCoincide = palabras.findIndex((p) => {
      const t = norm(p.txt);
      return t.length >= 3 && (t.includes(objetivo) || objetivo.includes(t));
    });
  }

  if (iCoincide >= 0) {
    palabras[iCoincide].clave = 'bomba';
    datos.tBomba = Number(palabras[iCoincide].t0.toFixed(3));
    marcadas += 1;
  } else {
    fallidas.push(`${beat.id}: "${beat.bomba}" no apareció en la transcripción`);
    continue;
  }

  // El golpe del SFX bomba cae sobre la palabra: se sustituye la fracción fija por un tiempo exacto.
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
