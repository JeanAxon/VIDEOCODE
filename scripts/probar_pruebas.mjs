// Pruebas de los videos de prueba (npm run probar:pruebas), en una carpeta temporal.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { anotarPublicado, calcularCola, textoCola } from './cola.mjs';
import { anotarRevision, anotarVideo, huellaVideo } from './directo_graves.mjs';
import { aplicaReparto, atenderHook } from './guardian_reparto.mjs';
import { cupoLazo, motivoPrediccion } from './lazo.mjs';
import { prepararAuto } from './modo_chat.mjs';
import { esAuto } from './modo_rapido.mjs';
import { RAIZ_REPO } from './nucleo_proyectos.mjs';
import { estadoPrueba, exigirOficial, listarPruebas, marcarPrueba, pasarAOficial } from './pruebas.mjs';
import { leerReceta } from './recetas_gancho.mjs';

function taller(t) {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_pruebas_'));
  t.after(() => fs.rmSync(raiz, { recursive: true, force: true }));
  const poner = (f, x) => { fs.mkdirSync(path.dirname(path.join(raiz, f)), { recursive: true }); fs.writeFileSync(path.join(raiz, f), typeof x === 'string' ? x : JSON.stringify(x)); };
  poner('reglas/lazo.json', { ...JSON.parse(fs.readFileSync(path.join(RAIZ_REPO, 'reglas/lazo.json'), 'utf8')), exentos: [], lotesEnMedicion: 0 });
  poner('reglas/reparto.json', { exentos: [] });
  fs.copyFileSync(path.join(RAIZ_REPO, 'reglas/estilos.json'), path.join(raiz, 'reglas/estilos.json'));
  // El plan está lleno: un lote completo sin medir.
  for (const n of [1, 2, 3, 4, 5]) poner(`proyectos/v${n}/prediccion.json`, { lote: 1, tipo: n < 4 ? 'formula' : n === 4 ? 'cambio' : 'exploratorio', retencionPct: 25, cambio: 'x' });
  return { raiz, poner };
}
const informe = (dibujo) => `HISTORIA · todo lo prometido se ve\n\nDIBUJO\n${dibujo}`;

test('una prueba se hace con el plan lleno, y no toca cupo, predicción, receta, reparto ni cola', async (t) => {
  const { raiz } = taller(t);
  assert.equal(cupoLazo(raiz).libres, 0);
  await assert.rejects(prepararAuto(['un tema'], { proyecto: 'normal', raiz }), /Caben 0/);
  await prepararAuto(['un tema'], { proyecto: 'libre', raiz, recetas: [null], prueba: true });
  assert.equal(estadoPrueba('libre', raiz), 'prueba');
  assert.equal(esAuto('libre', raiz), true);
  assert.equal(motivoPrediccion('libre', raiz), null);
  assert.match(motivoPrediccion('otro', raiz), /Falta la predicción/);
  assert.equal(aplicaReparto('libre', raiz), false);
  assert.equal(aplicaReparto('otro', raiz), true);
  assert.equal(leerReceta('libre', raiz), null);
  const cola = calcularCola(raiz);
  assert.deepEqual(cola.pruebas, ['libre']);
  assert.match(textoCola(cola), /DE PRUEBA.*libre/);
  assert.ok(![...cola.publicar, ...cola.terminar].some((x) => x.id === 'libre'));
  assert.deepEqual(listarPruebas(raiz).map((p) => p.idea), ['un tema']);
});

test('una prueba no se publica, y un video oficial no se disfraza de prueba', (t) => {
  const { raiz } = taller(t);
  marcarPrueba('p', { raiz });
  assert.throws(() => exigirOficial('p', raiz), /no se publica/);
  assert.throws(() => anotarPublicado('p', '2026-12-01', raiz), /no se publica/);
  exigirOficial('v1', raiz);
  assert.throws(() => marcarPrueba('v1', { raiz }), /es un video oficial/);
  const hook = (tool_name, tool_input) => atenderHook({ hook_event_name: 'PreToolUse', tool_name, tool_input }, raiz)?.hookSpecificOutput.permissionDecisionReason;
  assert.match(hook('Write', { file_path: 'proyectos/v1/prueba.json', content: '{}' }), /npm run prueba/);
  assert.match(hook('Bash', { command: 'echo {} > proyectos/v1/prueba.json' }), /npm run prueba/);
});

test('3D: pasa a oficial solo con el video al día y sin graves; entonces entra en la cola y se mide', async (t) => {
  const { raiz, poner } = taller(t);
  const o = { raiz };
  const revisar = (dibujo) => anotarRevision('p', informe(dibujo), huellaVideo('p', raiz), raiz);
  const grabar = () => anotarVideo('p', huellaVideo('p', raiz), raiz);
  marcarPrueba('p', o);
  poner('proyectos/p/motor/escenas.js', 'a');
  poner('proyectos/p/guion.json', { titulo: 'P', beats: [] });
  await assert.rejects(pasarAOficial('p', o), /Todavía no hay video/);
  poner('salida/p/p.mp4', 'x');
  grabar(); // hecho sin revisar, como puede hacerse una prueba
  await assert.rejects(pasarAOficial('p', o), /Falta la revisión/);
  revisar('1.0–2.0 s · cabeza de ana cortada');
  await assert.rejects(pasarAOficial('p', o), /cortada/);
  poner('proyectos/p/motor/escenas.js', 'b');
  revisar('sin avisos');
  await assert.rejects(pasarAOficial('p', o), /versión anterior/);
  grabar();
  await pasarAOficial('p', o);
  assert.equal(estadoPrueba('p', raiz), 'oficial');
  exigirOficial('p', raiz);
  assert.equal(motivoPrediccion('p', raiz), null);
  assert.deepEqual(calcularCola(raiz).publicar.map((x) => x.id), ['p']);
  anotarPublicado('p', '2026-01-01', raiz);
  assert.deepEqual(calcularCola(raiz).medir.map((x) => x.id), ['p']);
});

test('2D: pasa a oficial solo con el cierre terminado', async (t) => {
  const { raiz, poner } = taller(t);
  marcarPrueba('p', { raiz });
  poner('salida/p/p.mp4', 'x');
  await assert.rejects(pasarAOficial('p', { raiz }), /npm run cerrar/);
  poner('salida/p/cierre.json', { fase: 'terminado' });
  await pasarAOficial('p', { raiz });
  assert.equal(estadoPrueba('p', raiz), 'oficial');
});
