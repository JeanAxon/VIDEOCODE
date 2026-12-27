// Pruebas de la cola del canal (npm run probar:cola), en una carpeta temporal.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { anotarPublicado, apartarQuietos, calcularCola, pasarAPruebas, ponerPrimero, siguientePaso, textoCola } from './cola.mjs';
import { cupoLazo, diaTexto, leerPrediccion } from './lazo.mjs';
import { RAIZ_REPO } from './nucleo_proyectos.mjs';

const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_cola_'));
after(() => fs.rmSync(raiz, { recursive: true, force: true }));
const escribir = (f, x) => { fs.mkdirSync(path.dirname(path.join(raiz, f)), { recursive: true }); fs.writeFileSync(path.join(raiz, f), JSON.stringify(x)); };
const video = (id) => { escribir(`proyectos/${id}/prediccion.json`, { lote: 1, tipo: 'formula', retencionPct: 25, cambio: 'x' }); escribir(`proyectos/${id}/proyecto.json`, { titulo: `Título ${id}` }); };
const lazo = JSON.parse(fs.readFileSync(path.join(RAIZ_REPO, 'reglas/lazo.json'), 'utf8'));
escribir('reglas/lazo.json', { ...lazo, exentos: ['antiguo'] });
for (const id of ['uno', 'dos', 'tres', 'antiguo']) video(id);
const nombres = (l) => l.map((x) => x.id);

test('lo empezado sale por terminar y lo anterior al lazo no sale', () => {
  assert.deepEqual(nombres(calcularCola(raiz).terminar).sort(), ['dos', 'tres', 'uno']);
});

test('el dueño puede poner uno primero', () => {
  ponerPrimero('tres', raiz);
  ponerPrimero('uno', raiz);
  assert.deepEqual(nombres(calcularCola(raiz).terminar).slice(0, 2), ['uno', 'tres']);
  assert.match(siguientePaso(calcularCola(raiz)), /Termina «uno»/);
  assert.throws(() => ponerPrimero('nadie', raiz), /No existe/);
});

test('un publicado espera su semana y después toca medirlo antes que nada', () => {
  const hoy = Date.now();
  anotarPublicado('dos', diaTexto(hoy), raiz);
  assert.deepEqual(nombres(calcularCola(raiz, hoy).esperar), ['dos']);
  const luego = calcularCola(raiz, hoy + 8 * 86_400_000);
  assert.deepEqual(nombres(luego.medir), ['dos']);
  assert.match(textoCola(luego), /^AHORA TOCA: Mira si «dos»/);
  // Sus capturas valen en cualquier momento: primero hay que leerlas y con eso queda medido.
  fs.mkdirSync(path.join(raiz, 'proyectos/dos/rendimiento'), { recursive: true });
  fs.writeFileSync(path.join(raiz, 'proyectos/dos/rendimiento/a.png'), 'x');
  assert.match(siguientePaso(calcularCola(raiz, hoy)), /Lee las capturas de «dos»/);
  escribir('proyectos/dos/rendimiento/datos.json', { publicado: diaTexto(hoy), capturasLeidas: [{ archivo: 'a.png' }], lecturas: [{ fecha: diaTexto(hoy), vistas: 100, retencionPct: 30 }] });
  const medida = calcularCola(raiz, hoy);
  assert.deepEqual([...nombres(medida.medir), ...nombres(medida.esperar)], []);
  for (const mala of ['ayer', '2026-02-31', '2999-01-01']) assert.throws(() => anotarPublicado('uno', mala, raiz));
});

test('un video del plan quieto y sin publicar pasa solo a pruebas y libera su sitio; los publicados y los recientes, no', () => {
  const dia = 86_400_000;
  const luego = Date.now() + 4 * dia;
  assert.deepEqual(apartarQuietos(raiz), []);
  const reciente = new Date(luego - dia);
  fs.utimesSync(path.join(raiz, 'proyectos/uno/proyecto.json'), reciente, reciente);
  const antes = cupoLazo(raiz).libres;
  assert.deepEqual(apartarQuietos(raiz, luego), ['tres']);
  assert.equal(leerPrediccion('tres', raiz).retirado, true);
  assert.equal(cupoLazo(raiz).libres, antes + 1);
  assert.deepEqual(calcularCola(raiz, luego).pruebas, ['tres']);
  assert.deepEqual(apartarQuietos(raiz, luego), []);
  pasarAPruebas('uno', 'lo pide el dueño', raiz);
  assert.throws(() => pasarAPruebas('dos', 'x', raiz), /ya está publicado/);
  assert.throws(() => pasarAPruebas('uno', 'x', raiz), /ya es de prueba/);
});
