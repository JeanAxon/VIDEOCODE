// Recorre un encargo completo con un `agy` simulado: conversación, vueltas, captura real y corte cuando ya no hay fallas.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ESCUELA, buscar, esFalloDelServidor } from './escuela.mjs';

const id = '99_prueba_automatica'; const dir = path.join(ESCUELA, 'ejercicios', id);
const correr = (args, bin = '') => spawnSync('node', [path.join(ESCUELA, '../../../scripts/escuela.mjs'), ...args], { encoding: 'utf8', env: { ...process.env, PATH: `${bin}:${process.env.PATH}` }, timeout: 900_000 });

test('encuentra la conversación en cualquier nivel', () => { assert.equal(buscar({ a: { conversation_id: 'x1' } }, /^(conversation|session)_?id$/i), 'x1'); assert.equal(buscar({}, /x/), undefined); });
test('rechaza esfuerzo alto y ejercicios que no existen', () => { assert.match(correr(['--ejercicio=01_alcancia', '--capturar', '--esfuerzo=high']).stderr, /Esfuerzo permitido/); assert.match(correr(['--ejercicio=../x', '--capturar']).stderr, /No existe el ejercicio/); });
test('distingue un fallo del servidor de una pieza rota', () => { assert.ok(esFalloDelServidor('La pieza no se dibuja: Failed to load resource: 504 (Outdated Optimize Dep)')); assert.ok(!esFalloDelServidor('La pieza no se dibuja: crear is not a function')); });
test('encargo completo con agy simulado', () => {
  const bin = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-')); fs.mkdirSync(dir, { recursive: true });
  try {
    fs.writeFileSync(path.join(dir, 'encargo.md'), 'prueba');
    // turno 1: pieza rota · 2: la arregla pero flota · 3: la apoya · 4: no ve fallas
    fs.writeFileSync(path.join(bin, 'agy'), `#!/usr/bin/env node
const fs = require('fs'); const d = ${JSON.stringify(dir)}; const a = process.argv.slice(2); fs.appendFileSync(d + '/llamadas.txt', JSON.stringify(a) + '\\n'); const n = fs.readFileSync(d + '/llamadas.txt', 'utf8').trim().split('\\n').length;
const p = (y) => "import * as THREE from 'three'; import { bola, mate } from '../../material/malla.js'; export function crear() { const g = new THREE.Group(); g.add(bola(0.2, mate('#e88'), 0, " + y + ", 0)); return g; }";
if (n === 1) fs.writeFileSync(d + '/pieza.js', 'export const nada = 1;'); if (n === 2) fs.writeFileSync(d + '/pieza.js', p(0.5)); if (n === 3 || n === 5) fs.writeFileSync(d + '/pieza.js', p(0.2)); console.log(JSON.stringify({ conversation_id: 'abc', usage: { total: 10 } }));`, { mode: 0o755 });
    const r = correr([`--ejercicio=${id}`, '--encargar'], bin); assert.equal(r.status, 0, r.stderr);
    const llamadas = fs.readFileSync(path.join(dir, 'llamadas.txt'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
    assert.equal(llamadas.length, 4); assert.ok(!llamadas[0].includes('--conversation')); for (const l of llamadas.slice(1)) assert.equal(l[l.indexOf('--conversation') + 1], 'abc');
    for (const l of llamadas) { assert.equal(l[l.indexOf('--effort') + 1], 'medium'); assert.ok(!l.includes('--dangerously-skip-permissions')); }
    assert.match(llamadas[1].at(-1), /no se dibuja/); assert.match(llamadas[2].at(-1), /debe apoyar en y = 0/); assert.doesNotMatch(llamadas[3].at(-1), /debe apoyar/);
    assert.ok(fs.statSync(path.join(dir, 'vista_2.png')).size > 20000); assert.ok(fs.existsSync(path.join(dir, 'giro_2.png'))); assert.ok(!fs.existsSync(path.join(dir, 'vista_3.png')));
    // una pieza rota no se traga la corrección de quien dirige, ni con una sola vuelta
    fs.writeFileSync(path.join(dir, 'pieza.js'), 'export const nada = 1;');
    const d = correr([`--ejercicio=${id}`, '--devolver=la oreja está mal'], bin); assert.equal(d.status, 0, d.stderr);
    const despues = fs.readFileSync(path.join(dir, 'llamadas.txt'), 'utf8').trim().split('\n').map((l) => JSON.parse(l)).slice(4);
    assert.equal(despues.length, 2); assert.match(despues[0].at(-1), /no se dibuja/); assert.match(despues[1].at(-1), /la oreja está mal/);
    fs.copyFileSync(path.join(dir, 'vista_2.png'), path.join(os.tmpdir(), 'escuela_vista.png'));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(bin, { recursive: true, force: true }); }
});
