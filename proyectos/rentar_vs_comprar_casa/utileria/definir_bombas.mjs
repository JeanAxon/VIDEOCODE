// Genera proyectos/rentar_vs_comprar_casa/utileria/bombas.js a partir de guion.json.
// Español obligatorio. Determinista (sin Math.random / Date.now). No toca proyecto.json.
// Uso: node proyectos/rentar_vs_comprar_casa/utileria/definir_bombas.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ_PROYECTO = path.resolve(__dirname, '..');
const RUTA_GUION = path.join(RAIZ_PROYECTO, 'guion.json');
const RUTA_SALIDA = path.join(__dirname, 'bombas.js');

// Paleta oficial (espejo de utileria/llave.js C) para respaldos.
const C = {
  terracota: '#D93829',
  azulFuerte: '#1D4ED8',
  esmeralda: '#119E59',
  dorado: '#EAB308',
  tinta: '#161B26',
  blanco: '#FFFFFF',
};

function leerGuion() {
  return JSON.parse(fs.readFileSync(RUTA_GUION, 'utf8'));
}

function normalizarBomba(beat) {
  const b = beat.bomba || {};
  const texto = String(b.texto || beat.palabraAcento || '').trim();
  return {
    texto,
    fondo: b.fondo || C.terracota,
    color: b.color || C.blanco,
    fs: Number.isFinite(Number(b.fs)) ? Number(b.fs) : 64,
  };
}

export function construirBombas() {
  const guion = leerGuion();
  const beats = Array.isArray(guion.beats) ? guion.beats : [];
  const bombas = {};
  for (const beat of beats) {
    bombas[beat.id] = normalizarBomba(beat);
  }
  return bombas;
}

export function escribirBombas() {
  const bombas = construirBombas();
  const total = Object.keys(bombas).length;
  const contenido =
    `// AUTOGENERADO por proyectos/rentar_vs_comprar_casa/utileria/definir_bombas.mjs\n` +
    `// No editar a mano: edita guion.json (campo "bomba") y vuelve a ejecutar.\n` +
    `export const BOMBAS = ${JSON.stringify(bombas, null, 2)};\n` +
    `export default BOMBAS;\n`;
  fs.mkdirSync(path.dirname(RUTA_SALIDA), { recursive: true });
  fs.writeFileSync(RUTA_SALIDA, contenido, 'utf8');
  return { ruta: RUTA_SALIDA, total };
}

const esInvocacionDirecta =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (esInvocacionDirecta) {
  const { ruta, total } = escribirBombas();
  // eslint-disable-next-line no-console
  console.log(`[definir_bombas] ${total} bombas escritas -> ${ruta}`);
}
