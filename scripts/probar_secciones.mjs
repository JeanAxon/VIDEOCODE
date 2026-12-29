// Pruebas de las secciones de la interfaz (npm run probar:secciones): mover videos y que la cola y los agentes lo vean igual.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { crearAdministracion } from '../interfaz/administracion.mjs';
import { crearDatos } from '../interfaz/datos.mjs';
import { SECCIONES, mover } from '../interfaz/secciones.mjs';
import { anotarPublicado, apartarQuietos, calcularCola, ponerEnCola, quitarDeCola, textoCola } from './cola.mjs';
import { cupoLazo, diaTexto, leerPrediccion } from './lazo.mjs';
import { RAIZ_REPO } from './nucleo_proyectos.mjs';
import { estadoPrueba, marcarPrueba } from './pruebas.mjs';
import { SIN_DIA, leerRegistro } from './registro_canal.mjs';

const DIA = 86_400_000;
const hoy = diaTexto(Date.now());
const nombres = (l) => l.map((x) => x.id);

function taller(t) {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_secciones_'));
  t.after(() => fs.rmSync(raiz, { recursive: true, force: true }));
  const poner = (f, x) => { fs.mkdirSync(path.dirname(path.join(raiz, f)), { recursive: true }); fs.writeFileSync(path.join(raiz, f), typeof x === 'string' ? x : JSON.stringify(x)); };
  poner('reglas/lazo.json', { ...JSON.parse(fs.readFileSync(path.join(RAIZ_REPO, 'reglas/lazo.json'), 'utf8')), exentos: ['viejo', 'hecho', 'subido'] });
  for (const id of ['viejo', 'hecho', 'subido', 'plan', 'ensayo']) poner(`proyectos/${id}/proyecto.json`, { titulo: id });
  poner('proyectos/plan/prediccion.json', { lote: 1, tipo: 'formula', retencionPct: 25, cambio: 'x' });
  poner('proyectos/plan/AVANCE.md', 'x');
  poner('proyectos/una_idea/idea.json', { titulo: 'Una idea' });
  for (const id of ['hecho', 'subido', 'ensayo']) poner(`salida/${id}/${id}.mp4`, 'x');
  marcarPrueba('ensayo', { raiz });
  const administracion = crearAdministracion({ raiz });
  const rendimiento = { calcular: () => ({ porProyecto: new Map([['subido', { fecha: '2026-12-01' }]]) }) };
  const ficha = async (id) => (await crearDatos({ raiz, administracion, rendimiento }).biblioteca()).find((p) => p.id === id);
  const fase = async (id) => (await ficha(id)).fase;
  const llevar = async (id, destino, dia) => { const p = await ficha(id); return mover({ ...p.hechos, id, fase: p.fase, destinos: p.destinos }, destino, { dia, raiz }); };
  return { raiz, poner, administracion, ficha, fase, llevar };
}

test('cada video empieza en su sección', async (t) => {
  const { fase } = taller(t);
  const f = {};
  for (const id of ['viejo', 'hecho', 'subido', 'plan', 'ensayo', 'una_idea']) f[id] = await fase(id);
  assert.deepEqual(f, { viejo: 'archivado', hecho: 'por_publicar', subido: 'publicado', plan: 'produccion', ensayo: 'prueba', una_idea: 'idea' });
});

test('todo destino permitido funciona y deja el video justo ahí; todo destino con motivo se niega sin cambiar nada', async (t) => {
  const origen = taller(t);
  for (const id of ['viejo', 'hecho', 'subido', 'plan', 'una_idea']) {
    for (const primero of [null, ...SECCIONES]) for (const segundo of SECCIONES) {
      const x = taller(t);
      if (primero) { const d = (await origen.ficha(id)).destinos.find((o) => o.seccion === primero); if (!d || d.motivo) continue; await x.llevar(id, primero, hoy); }
      const antes = await x.ficha(id);
      const d = antes.destinos.find((o) => o.seccion === segundo);
      const paso = `${id}: ${antes.fase} → ${segundo}`;
      if (antes.fase === segundo) assert.equal(await x.llevar(id, segundo, hoy), false, paso);
      else if (!d || d.motivo) {
        const previo = JSON.stringify(leerRegistro(x.raiz));
        await assert.rejects(x.llevar(id, segundo, hoy), undefined, paso);
        assert.equal(JSON.stringify(leerRegistro(x.raiz)), previo, paso);
        assert.equal(await x.fase(id), antes.fase, paso);
      } else {
        await x.llevar(id, segundo, hoy);
        assert.equal(await x.fase(id), segundo, paso);
        // Y se puede deshacer: vuelve a la sección de la que salió.
        await x.llevar(id, antes.fase, antes.publicado || SIN_DIA);
        assert.equal(await x.fase(id), antes.fase, `${paso}, deshecho`);
      }
    }
  }
});

test('un video que nació como prueba solo llega a «Por publicar» si pasa sus revisiones', async (t) => {
  const { raiz, poner, ficha, fase, llevar } = taller(t);
  assert.match((await ficha('ensayo')).destinos.find((d) => d.seccion === 'publicado').motivo, /Por publicar/);
  await assert.rejects(llevar('ensayo', 'por_publicar'), /no pasa las revisiones/);
  assert.equal(await fase('ensayo'), 'prueba');
  // En producción sigue siendo una prueba, pero la cola ya manda terminarla.
  await llevar('ensayo', 'produccion');
  assert.equal(estadoPrueba('ensayo', raiz), 'prueba');
  assert.deepEqual(nombres(calcularCola(raiz).terminar), ['ensayo', 'plan'].sort());
  assert.deepEqual(calcularCola(raiz).pruebas, []);
  poner('salida/ensayo/cierre.json', { ok: true, fase: 'terminado' });
  await llevar('ensayo', 'por_publicar');
  assert.equal(estadoPrueba('ensayo', raiz), 'oficial');
  assert.equal(await fase('ensayo'), 'por_publicar');
  assert.deepEqual(nombres(calcularCola(raiz).publicar), ['ensayo']);
  // Vuelve a prueba y de ahí a donde estaba, porque el video es el mismo; si cambia, otra vez las revisiones.
  await llevar('ensayo', 'prueba');
  await llevar('ensayo', 'por_publicar');
  assert.equal(estadoPrueba('ensayo', raiz), 'oficial');
  await llevar('ensayo', 'prueba');
  fs.rmSync(path.join(raiz, 'salida/ensayo/cierre.json'));
  fs.utimesSync(path.join(raiz, 'salida/ensayo/ensayo.mp4'), new Date(), new Date(Date.now() + 5000));
  await assert.rejects(llevar('ensayo', 'por_publicar'), /no pasa las revisiones/);
});

test('un video del plan apartado deja libre su sitio y lo recupera al volver', async (t) => {
  const { raiz, llevar } = taller(t);
  const { libres } = cupoLazo(raiz);
  for (const s of ['archivado', 'prueba']) {
    await llevar('plan', s);
    assert.equal(cupoLazo(raiz).libres, libres + 1, s);
    await llevar('plan', 'produccion');
    assert.equal(cupoLazo(raiz).libres, libres, s);
    assert.ok(!leerPrediccion('plan', raiz).retirado);
  }
  // Lo que él acaba de poner en producción no se aparta solo por estar quieto.
  assert.deepEqual(apartarQuietos(raiz, Date.now() + 10 * DIA), []);
});

test('la cola y los agentes ven lo mismo que la interfaz, y al revés', async (t) => {
  const { raiz, ficha, fase, llevar } = taller(t);
  assert.throws(() => ponerEnCola(['subido', 'inventado'], { raiz }), /No existe/);
  await llevar('viejo', 'produccion');
  ponerEnCola(['una_idea'], { puesto: 1, raiz });
  // La interfaz enseña cada video con el mismo puesto que leen los agentes, y no lo saca de su sección.
  const { lista } = calcularCola(raiz);
  assert.equal(lista[0].id, 'una_idea');
  for (const [i, x] of lista.entries()) assert.equal((await ficha(x.id)).cola.puesto, i + 1);
  assert.match(textoCola(calcularCola(raiz)), /LA COLA[^]*1\. Hacerlo: una_idea/);
  assert.equal(await fase('una_idea'), 'idea');
  quitarDeCola(['una_idea'], raiz);
  assert.equal((await ficha('una_idea')).cola, null);
  // Archivar o apartar como prueba lo saca de la cola.
  for (const s of ['archivado', 'prueba']) { ponerEnCola(['plan'], { puesto: 1, raiz }); await llevar('plan', s); assert.equal((await ficha('plan')).cola, null, s); await llevar('plan', 'produccion'); }
  assert.ok(nombres(calcularCola(raiz).terminar).includes('viejo'));
  await llevar('viejo', 'publicado', SIN_DIA);
  assert.equal((await ficha('viejo')).publicado, null);
  await llevar('viejo', 'archivado'); // archivar no olvida que se publicó
  await llevar('viejo', 'publicado');
  assert.equal(leerRegistro(raiz).publicados.viejo, SIN_DIA);
  anotarPublicado('plan', hoy, raiz);
  assert.equal(await fase('plan'), 'publicado');
  assert.deepEqual(nombres(calcularCola(raiz).esperar), ['plan']);
});

test('fechas imposibles, falta de día y un registro dañado: no se cambia nada', async (t) => {
  const { raiz, fase, llevar } = taller(t);
  await assert.rejects(llevar('hecho', 'publicado'), /Falta el día/);
  await assert.rejects(llevar('hecho', 'publicado', '2999-01-01'), /no ha llegado/);
  await assert.rejects(llevar('hecho', 'inventada'), /no puede ir/);
  assert.equal(await fase('hecho'), 'por_publicar');
  const f = path.join(raiz, 'reglas/cola.json');
  fs.writeFileSync(f, '{roto');
  assert.throws(() => leerRegistro(raiz), /No se cambió nada/);
  assert.equal(fs.readFileSync(f, 'utf8'), '{roto');
});
