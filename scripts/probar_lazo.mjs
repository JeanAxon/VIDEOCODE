// Pruebas del lazo de mejora y de la pasada única de capturas: npm run probar:lazo
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { calcularLazo, calcularPID, cupoLazo, diagnosticar, juzgarCambio, motivoPrediccion, predecir, retirar, leerConfig, actualizarLazo, compararModos, modoDe, redactar } from './lazo.mjs';
import { anotarModo } from './guardian_reparto.mjs';
import { crearCarpetas, diaCaptura, guardar, preparar, validar } from './rendimiento.mjs';

const config = { ...leerConfig(), exentos: ['viejo'], lotesEnMedicion: 0 };

function repo(ids = []) {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'lazo_'));
  const poner = (rel, x) => {
    fs.mkdirSync(path.dirname(path.join(raiz, rel)), { recursive: true });
    fs.writeFileSync(path.join(raiz, rel), typeof x === 'string' ? x : JSON.stringify(x));
  };
  poner('reglas/lazo.json', config);
  for (const id of ids) fs.mkdirSync(path.join(raiz, 'proyectos', id), { recursive: true });
  const publicar = (id, ret, dias = 8, extra = {}) => poner(`salida/${id}/rendimiento.json`, {
    publicaciones: [{ idPublicacion: id, fecha: '12/01/2026 10:00', vistas: 2000, duracionSeg: 100, retencionPct: ret, compartidos: 4, comentarios: 0, guardados: 2, datosHasta: new Date(2026, 11, 1 + dias, 10).toISOString(), ...extra }],
  });
  return { raiz, poner, publicar };
}
const plan = (id, tipo) => ({ id, tipo, retencionPct: 25, causa: 'gancho', cambio: 'x' });
const video = (ret, extra = {}) => ({ id: 'v', retencionPct: ret, vistas: 2000, causa: 'gancho', segura: false, ...extra });

test('el lote respeta el reparto y no abre otro sin cerrar el anterior', () => {
  const ids = ['a', 'b', 'c', 'd', 'e', 'f'];
  const { raiz, publicar } = repo(ids);
  for (const id of ['a', 'b', 'c']) assert.equal(predecir(plan(id, 'formula'), raiz).lote, 1);
  assert.throws(() => predecir(plan('d', 'formula'), raiz), /ya tiene 3/);
  predecir(plan('d', 'cambio'), raiz);
  predecir(plan('e', 'exploratorio'), raiz);
  assert.throws(() => predecir(plan('f', 'formula'), raiz), /No se abre un lote nuevo.*a, b, c, d, e/);
  for (const id of ['a', 'b', 'c', 'd']) publicar(id, 20);
  publicar('e', 20, 3); // solo Día 3: todavía no cierra
  assert.throws(() => predecir(plan('f', 'formula'), raiz), /falta medir e\./);
  publicar('e', 20, 7);
  assert.equal(predecir(plan('f', 'formula'), raiz).lote, 2);
});

test('sin límite, lo que no cabe de un tipo pasa al grupo siguiente sin frenar', () => {
  const { raiz, poner } = repo(['a', 'b', 'c', 'd', 'e']);
  poner('reglas/lazo.json', { ...config, lotesEnMedicion: null });
  for (const id of ['a', 'b', 'c']) assert.equal(predecir(plan(id, 'formula'), raiz).lote, 1);
  assert.equal(predecir(plan('d', 'formula'), raiz).lote, 2);
  assert.equal(predecir(plan('e', 'cambio'), raiz).lote, 1);
  assert.equal(cupoLazo(raiz).libres, Infinity);
});

test('con un lote en medición se produce el siguiente, pero no un tercero', () => {
  const tipos = ['formula', 'formula', 'formula', 'cambio', 'exploratorio'];
  const ids = Array.from({ length: 11 }, (_, i) => `v${String(i).padStart(2, '0')}`);
  const { raiz, poner, publicar } = repo(ids);
  poner('reglas/lazo.json', { ...config, lotesEnMedicion: 1 });
  ids.slice(0, 10).forEach((id, i) => assert.equal(predecir(plan(id, tipos[i % 5]), raiz).lote, i < 5 ? 1 : 2));
  assert.throws(() => predecir(plan('v10', 'formula'), raiz), /No se abre un lote nuevo/);
  for (const id of ids.slice(0, 5)) publicar(id, 20);
  assert.equal(predecir(plan('v10', 'formula'), raiz).lote, 3);
});

test('la predicción es obligatoria en videos nuevos y no se escribe después de medir', () => {
  const { raiz, publicar } = repo(['nuevo', 'viejo', 'otro']);
  assert.match(motivoPrediccion('nuevo', raiz), /Falta la predicción/);
  assert.equal(motivoPrediccion('viejo', raiz), null);
  assert.equal(motivoPrediccion('_pruebas/x', raiz), null);
  predecir(plan('nuevo', 'formula'), raiz);
  assert.equal(motivoPrediccion('nuevo', raiz), null);
  publicar('nuevo', 5);
  assert.throws(() => retirar('nuevo', raiz), /también cuenta/);
  publicar('otro', 5);
  assert.throws(() => predecir(plan('otro', 'formula'), raiz), /después de medir/);
  assert.throws(() => predecir({ ...plan('viejo', 'formula') }, raiz), /anterior al lazo/);
});

test('P, I y D eligen una sola orden', () => {
  const caida = [...Array(5).fill(video(30, { causa: 'ninguna' })), ...Array(5).fill(video(18))];
  const pid = calcularPID(caida, config);
  assert.equal(pid.D.cambio, -12);
  assert.match(pid.orden, /^FRENA/);
  assert.equal(pid.I.candidataRegla, false); // sin causa confirmada no hay regla
  assert.match(calcularPID(Array(10).fill(video(18)), config).orden, /^CORRIGE GANCHO/);
  assert.match(calcularPID(Array(10).fill(video(30, { causa: 'ninguna' })), config).orden, /^MANTÉN/);
  assert.match(calcularPID([], config).orden, /^Aún no hay/);
  assert.equal(calcularPID(Array(5).fill(video(18, { segura: true })), config).I.candidataRegla, true);
});

test('la causa solo es segura con el % a los 20 s o una caída tardía', () => {
  const v = { retencionPct: 15, mayorCaidaSeg: null, comp1k: 2, vistas: 5000 };
  assert.deepEqual(diagnosticar(v, config.meta), { causa: 'gancho', segura: false });
  assert.deepEqual(diagnosticar({ ...v, mayorCaidaSeg: 40 }, config.meta), { causa: 'mitad', segura: true });
  assert.deepEqual(diagnosticar({ ...v, mayorCaidaSeg: 8 }, config.meta), { causa: 'gancho', segura: false });
  assert.deepEqual(diagnosticar({ ...v, mayorCaidaSeg: 8, ret20sPct: 12 }, config.meta), { causa: 'gancho', segura: true });
  assert.deepEqual(diagnosticar({ ...v, mayorCaidaSeg: 4, ret20sPct: 38 }, config.meta), { causa: 'mitad', segura: true });
  assert.equal(diagnosticar({ ...v, retencionPct: 30, comp1k: 0.5 }, config.meta).causa, 'cierre');
  assert.equal(juzgarCambio({ retencionPct: 26, prediccion: { tipo: 'cambio' } }, 20, config).decision, 'repetir para confirmar');
  assert.equal(juzgarCambio({ retencionPct: 22, prediccion: { tipo: 'cambio' } }, 20, config).decision, 'no concluyente');
});

test('una pasada junta varios proyectos, no relee capturas y no pierde lo rellenado', () => {
  const { raiz, poner, publicar } = repo(['a', 'b']);
  assert.equal(crearCarpetas(raiz), 2);
  assert.equal(crearCarpetas(raiz), 0);
  publicar('a', 20, 3);
  poner('proyectos/a/rendimiento/Screenshot_20261208-101500.png', 'uno');
  poner('proyectos/a/rendimiento/Screenshot_20261208-101600.png', 'dos');
  poner('proyectos/b/rendimiento/2026-12-09.jpg', 'tres');
  let videos = preparar(raiz);
  assert.deepEqual(videos.map((v) => [v.proyecto, v.fecha, v.capturas.length]), [['a', '2026-12-08', 2], ['b', '2026-12-09', 1]]);
  assert.equal(videos[0].publicado, '2026-12-01');

  const ruta = path.join(raiz, 'salida/_aprendizaje/lote_capturas.json');
  const lote = JSON.parse(fs.readFileSync(ruta, 'utf8'));
  Object.assign(lote.videos[0], { vistas: 3000, segundosMedios: 30, ret3sPct: 60, mayorCaidaSeg: 2, compartidos: 6 });
  fs.writeFileSync(ruta, JSON.stringify(lote));
  assert.equal(preparar(raiz)[0].vistas, 3000);

  const r = guardar(raiz);
  assert.deepEqual(r.guardados, ['a']);
  assert.equal(r.pendientes[0].v.proyecto, 'b');
  videos = preparar(raiz);
  assert.deepEqual(videos.map((v) => v.proyecto), ['b']);

  const a = calcularLazo(raiz).videos.find((v) => v.id === 'a');
  assert.deepEqual([a.ventana, a.vistas, a.retencionPct, a.comp1k, a.mayorCaidaSeg], ['dia7', 3000, 30, 2, 2]);
  actualizarLazo(raiz);
  assert.match(fs.readFileSync(path.join(raiz, 'RENDIMIENTO.md'), 'utf8'), /\| `a` \| 2026-12-01 \| 7 \| 3000 \| 30 \| 60 \| — \| 2 \|/);
});

test('las capturas de otra publicación del mismo video no se mezclan', () => {
  const { raiz, poner, publicar } = repo(['a']);
  publicar('a', 13);
  const lecturas = [{ fecha: '2026-12-09', vistas: 477, retencionPct: 8, ret20sPct: 12 }];
  poner('proyectos/a/rendimiento/datos.json', { publicado: '2026-12-04', lecturas });
  assert.deepEqual([calcularLazo(raiz).videos[0].retencionPct, calcularLazo(raiz).videos[0].ret20sPct], [13, null]);
  const pub = (idPublicacion, fecha, vistas) => ({ idPublicacion, fecha, vistas, duracionSeg: 100, retencionPct: 13, datosHasta: '2026-12-08T12:00:00Z' });
  poner('salida/a/rendimiento.json', { publicaciones: [pub('x', '12/01/2026 10:00', 648), pub('y', '12/04/2026 10:00', 474)] });
  assert.equal(calcularLazo(raiz).videos[0].ret20sPct, 12); // manda la publicación que el dueño capturó
  publicar('a', 13);
  poner('proyectos/a/rendimiento/datos.json', { publicado: '2026-12-01', lecturas });
  assert.equal(calcularLazo(raiz).videos[0].ret20sPct, 12);
});

test('una captura del séptimo día de calendario cuenta como Día 7', () => {
  const { raiz, poner } = repo(['a']);
  const con = (fecha) => { poner('proyectos/a/rendimiento/datos.json', { publicado: '12/01/2026 17:00', lecturas: [{ fecha, vistas: 10, retencionPct: 20 }] }); return calcularLazo(raiz).videos[0].ventana; };
  assert.equal(con('2026-12-08'), 'dia7');
  assert.equal(con('2026-12-07'), 'dia2');
});

test('valida los datos leídos de la captura', () => {
  const base = { publicado: '2026-12-01', vistas: 10 };
  assert.deepEqual(validar(base), []);
  assert.match(validar({ ...base, vistas: '97,727' })[0], /número/);
  assert.match(validar({ ...base, retencionPct: 140 })[0], /100/);
  assert.match(validar({ publicado: '2026-12-01' })[0], /sin datos/);
  assert.deepEqual(validar({ ilegible: true }), []);
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'cap_')), 'IMG-20261224-WA0003.jpg');
  fs.writeFileSync(f, '');
  assert.equal(diaCaptura(f), '2026-12-24');
});

test('el informe compara por modo, sin concluir con menos de 3 medidos ni mezclar gastos estimados', () => {
  const ids = ['f1', 'f2', 'f3', 'p1', 'p2', 'x', 'sin_publicar', 'sin_publicar_v2'];
  const { raiz, poner, publicar } = repo(ids);
  for (const id of ['f1', 'f2', 'f3', 'sin_publicar', 'sin_publicar_v2']) poner(`proyectos/${id}/directo.json`, {});
  anotarModo('p1', 'pesado', 'chat', raiz);
  poner('proyectos/p2/proyecto.json', { modo: 'pesado' });
  poner('proyectos/x/proyecto.json', { modo: 'papel2d' });
  publicar('f1', 20); publicar('f2', 30); publicar('f3', 40); publicar('p1', 10); publicar('p2', 12); publicar('x', 15);
  const medida = { sesion: 's1', tokens: 20e6, usd: 4 };
  poner('proyectos/sin_publicar/medicion.json', medida);
  poner('proyectos/sin_publicar_v2/medicion.json', medida);
  poner('salida/p1/gasto_tokens.json', { tokens: 1, usd: 1 });
  assert.equal(modoDe('x', raiz), 'Sin dato del modo');
  let lazo = calcularLazo(raiz);
  const flash = lazo.modos.find((m) => m.modo === 'Flash 3D'), pesado = lazo.modos.find((m) => m.modo === 'Pesado');
  assert.deepEqual([flash.videos, flash.medidos, flash.retencion, flash.comp1k, flash.conGasto, flash.tokensM, flash.usd], [3, 3, 30, 2, 1, 20, 4]);
  assert.deepEqual([pesado.videos, pesado.medidos, pesado.conGasto], [2, 2, 0]);
  assert.match(compararModos(lazo.modos), /sin conclusión \(Pesado: 2 medidos/);
  assert.match(redactar(lazo), /\| Pesado \| 2 \| 2 \| 11 \| 2 \| sin medir \|/);
  anotarModo('x', 'pesado', 'chat', raiz);
  lazo = calcularLazo(raiz);
  assert.match(compararModos(lazo.modos), /retiene 18 puntos más que Pesado/);
});
