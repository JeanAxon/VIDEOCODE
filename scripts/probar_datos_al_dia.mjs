// Pruebas de la puesta al día de datos al pedir un tema: npm run probar:datos
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { leerConfig } from './lazo.mjs';
import { ponerAlDia } from './datos_al_dia.mjs';
import { listarRendimiento } from './aprendizajes.mjs';
import { reconocer } from './rendimiento.mjs';

const ahora = new Date(2026, 11, 20).getTime();
function repo() {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'datos_'));
  const poner = (rel, x) => { const f = path.join(raiz, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof x === 'string' ? x : JSON.stringify(x)); };
  poner('reglas/lazo.json', leerConfig());
  const publicar = (id, dia, leido) => {
    poner(`proyectos/${id}/x.txt`, '');
    poner(`salida/${id}/rendimiento.json`, { publicaciones: [{ idPublicacion: id, fecha: `12/${dia}/2026 10:00`, vistas: 2000, duracionSeg: 100, retencionPct: 20, datosHasta: new Date(2026, 11, leido, 10).toISOString() }] });
  };
  return { raiz, poner, publicar };
}

test('lee un reporte nuevo una sola vez, y otra vez si cambia', () => {
  const { raiz, poner, publicar } = repo();
  publicar('a', '01', 12);
  let veces = 0;
  const pasar = (bien = true) => ponerAlDia({ raiz, ahora, refrescar: () => { veces += 1; return bien; } }).lineas;
  assert.deepEqual(pasar(), []);
  assert.equal(veces, 0); // sin reportes no trabaja
  poner('Reportes de rendimiento/uno.csv', 'x');
  assert.match(pasar(false)[0], /No pude leer/);
  assert.match(pasar()[0], /Leí lo nuevo/); // el fallo no se dio por leído
  assert.deepEqual(pasar(), []);
  assert.equal(veces, 2);
  poner('Reportes de rendimiento/dos.csv', 'y');
  assert.match(pasar()[0], /Leí lo nuevo/);
  assert.ok(fs.existsSync(path.join(raiz, 'RENDIMIENTO.md')));
});

test('avisa de capturas sin leer y de videos que ya pueden actualizarse', () => {
  const { raiz, poner, publicar } = repo();
  publicar('medido', '01', 12);
  publicar('falta', '05', 7);
  publicar('reciente', '18', 19);
  publicar('con_captura', '05', 7);
  poner('proyectos/con_captura/rendimiento/20261219.png', 'img');
  const { lineas, orden } = ponerAlDia({ raiz, ahora, refrescar: () => true });
  assert.equal(lineas.length, 2);
  assert.match(lineas[0], /capturas sin leer de con_captura\./);
  assert.match(lineas[1], /Hay datos de falta, pero son de antes de cumplir 7 días/);
  assert.ok(orden);
});

test('un reel hecho fuera no se cuenta como propio aunque hable de lo mismo', () => {
  const { raiz, poner } = repo();
  poner('proyectos/cuenta_congelada/proyecto.json', { titulo: 'La cuenta congelada del banco', duracionSeg: 100 });
  poner('proyectos/tarjeta_clonada/proyecto.json', { titulo: 'Tarjeta clonada en el cajero', duracionSeg: 80 });
  poner('reglas/publicaciones_proyecto.json', { publicaciones: { 1: 'cuenta_congelada' } });
  const reel = (id, titulo, dur) => `${id},${titulo},${dur},12/10/2026 10:00,1000,20`;
  poner('Reportes de rendimiento/x_Contenido_Resumen.csv', ['Identificador de la publicación,Título,Duración (segundos),Hora de publicación,Visualizaciones,Segundos en promedio reproducidos',
    reel(1, 'La cuenta congelada del banco', 100), reel(2, 'Cuenta congelada del banco', 100), reel(3, 'Tarjeta clonada en el cajero', 80), reel(4, 'Tarjeta clonada en el cajero', 55)].join('\n'));
  const ver = () => Object.fromEntries(listarRendimiento(raiz).filas.map((f) => [f.idPublicacion, f.proyecto]));
  assert.deepEqual(ver(), { 1: 'cuenta_congelada', 2: null, 3: 'tarjeta_clonada', 4: null });
  const pasar = () => ponerAlDia({ raiz, ahora, refrescar: () => true }).lineas.join(' ');
  assert.match(pasar(), /No reconozco 2 reel.*\(2, se parece a cuenta_congelada\)/);
  assert.match(pasar(), /No reconozco 2 reel/); // lo recuerda hasta que se conteste
  reconocer('2=fuera', raiz);
  reconocer('4=fuera', raiz);
  assert.doesNotMatch(pasar(), /No reconozco/);
  assert.throws(() => reconocer('4=no_existe', raiz), /No existe el proyecto/);
});

test('un fallo se dice y no frena', () => {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'datos_'));
  assert.match(ponerAlDia({ raiz }).lineas[0], /No pude revisar/);
});
