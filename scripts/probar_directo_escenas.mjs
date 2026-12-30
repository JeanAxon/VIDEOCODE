// Lo que se comprueba en la PC antes de dibujar, y la postura de reposo de los personajes. Sin navegador: npm run probar:directo
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import * as arbolDeMallas from 'three-mesh-bvh';
import { comprobarEscenas } from './directo_escenas.mjs';
import { crearMedidor } from '../.agents/skills/vc-directo/base/web/contacto.js';

const RAIZ = path.resolve(import.meta.dirname, '..'), BASE = path.join(RAIZ, '.agents/skills/vc-directo/base');
const revisar = (codigo) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'escenas-'));
  try { fs.mkdirSync(path.join(d, 'motor')); fs.cpSync(path.join(BASE, 'web'), path.join(d, 'motor/web'), { recursive: true }); fs.writeFileSync(path.join(d, 'motor/escenas.js'), codigo); return comprobarEscenas(d); } finally { fs.rmSync(d, { recursive: true }); }
};
const CASA = "import { crearCasaHabitable } from './casa.js';\nlet casa;\n";

test('una escena correcta no da avisos', () => assert.deepEqual(revisar(`${CASA}// casa.centrar('comedor') en un comentario no cuenta\nfunction escenario() { casa = crearCasaHabitable(); casa.centrar('cocina').poner(); casa.ruta('calle', 'fregadero'); gente(1, 1, [{ gesto: 'pensar' }]); }`), []));
test('un nombre que ya usa el motor se dice con su línea', () => assert.match(revisar('// uno\nlet O = [0, 0];').join(), /línea 2: «O» ya existe/));
test('un cuarto, un sitio o un gesto que no existen', () => { const r = revisar(`${CASA}casa.centrar('comedor'); casa.sitio('nevera');\nconst g = { gesto: 'pensando' };`); assert.equal(r.length, 3); assert.match(r[0], /línea 3: .*«comedor»/); });
test('un paréntesis sin cerrar', () => assert.equal(revisar('function escenario() { mesh(1; }').length, 1));

test('de pie y en reposo, los antebrazos no entran en el cuerpo', async () => {
  const pincel = new Proxy({}, { get: (o, k) => (k in o ? o[k] : /Gradient$/.test(String(k)) ? () => ({ addColorStop() {} }) : /ImageData$/.test(String(k)) ? (a, b, w, h) => ({ data: new Uint8ClampedArray(4 * (w ?? a) * (h ?? b)) }) : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
  globalThis.document = { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => pincel }) };
  const { crearPersona } = await import('../libreria/piezas3d/index.js'), M = crearMedidor(arbolDeMallas), mal = [];
  for (const [quien, ropa] of [['madre', 'sueter'], ['suegraRizos', 'camisa'], ['vecino', 'camisa'], ['hija', 'camisa']]) {
    const p = crearPersona(quien, { ropa }); p.posar({}); M.vestir(p);
    for (const pose of [{}, { inclina: 0.08 }, { tuerce: 0.1 }]) { p.posar(pose); p.grupo.updateMatrixWorld(true); for (const x of M.enSuRopa(p)) if (/brazo/.test(x.quien) && x.h >= 0.01) mal.push(`${quien} ${ropa}: ${x.quien} ${(x.h * 100).toFixed(1)} cm`); }
  }
  assert.deepEqual(mal, []);
});
