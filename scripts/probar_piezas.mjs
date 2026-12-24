// Pruebas de la compuerta de piezas (sin navegador): npm run probar:piezas
import test from 'node:test';
import assert from 'node:assert/strict';
import { admiteAcabadoMuneco, aplicaPiezas, encargo, referenciasCitadas, revisarConfig, revisarJuicio } from './piezas.mjs';
import { resumirMediciones } from './auditoria_visual.mjs';

const pieza = (id, acepta, extra = {}) => ({ id, acepta, beat: 'beat_01', seg: 1, ...extra });
const cuatro = [pieza('piel', ['piel']), pieza('grasa', ['grasa']), pieza('hilo', ['hilo', 'sutura']), pieza('mano', ['mano'])];
const caps = cuatro.map((p) => ({ id: p.id, imagen: `ciega_${p.id}.png`, conReferencia: false }));
const bien = Object.fromEntries(cuatro.map((p) => [`ciega_${p.id}.png`, { que_es: `una ${p.acepta[0]}`, parece_otra_cosa: null, grave: false }]));

test('piezas.json exige piezas suficientes, palabras y momento', () => {
  assert.equal(revisarConfig(null).length, 1);
  assert.deepEqual(revisarConfig({ referencia: null, piezas: cuatro }), []);
  assert.equal(revisarConfig({ piezas: cuatro.slice(0, 2) }).length, 1);
  assert.equal(revisarConfig({ piezas: [...cuatro, pieza('x', [''])] }).length, 1);
  assert.equal(revisarConfig({ piezas: [...cuatro, pieza('x', ['x'], { recorte: [0.5, 0, 0.8, 1] })] }).length, 1);
});

test('no se puede callar la referencia ni declararla sin usarla', () => {
  assert.deepEqual(referenciasCitadas(['ver Referencias/fb_1/video.mp4 y Referencias/fb_1']), ['fb_1']);
  assert.equal(revisarConfig({ referencia: null, piezas: cuatro }, ['fb_1']).length, 1);
  assert.equal(revisarConfig({ referencia: 'Referencias/fb_1/video.mp4', piezas: cuatro }, ['fb_1']).length, 1);
});

test('solo pasa lo que se reconoce', () => {
  assert.deepEqual(revisarJuicio(cuatro, caps, bien), []);
  const con = (cambio) => revisarJuicio(cuatro, caps, { ...bien, 'ciega_piel.png': { ...bien['ciega_piel.png'], ...cambio } });
  assert.match(con({ que_es: 'un tronco de madera' })[0], /no se reconoce/);
  assert.match(con({ parece_otra_cosa: 'madera' })[0], /parece otra cosa/);
  assert.match(con({ grave: true })[0], /grave/);
  assert.equal(con({ grave: undefined }).length, 1);
  assert.match(revisarJuicio(cuatro, caps, null)[0], /Sin juzgar/);
});

test('el acabado de muñeco solo se perdona en su estilo, y nunca tapa otro defecto', () => {
  assert.equal(admiteAcabadoMuneco('estudio_3d', null), true);
  assert.equal(admiteAcabadoMuneco('estudio_3d', 'Referencias/x/video.mp4'), false);
  assert.equal(admiteAcabadoMuneco('3d_procedural', null), false);
  const con = (cambio, muneco) => revisarJuicio(cuatro, caps, { ...bien, 'ciega_mano.png': { ...bien['ciega_mano.png'], acabado_muneco: 'piel de vinilo', ...cambio } }, { muneco });
  assert.deepEqual(con({}, true), []);
  assert.match(con({}, false)[0], /no lo admite/);
  assert.match(con({ grave: true }, true)[0], /grave/);
  assert.match(con({ parece_otra_cosa: 'un guante' }, true)[0], /parece otra cosa/);
});

test('el encargo no enseña juicios anteriores ni cita pasos que no existen', () => {
  const sin = encargo('x', caps);
  assert.match(sin, /no lo abras/);
  assert.doesNotMatch(sin, /paso 2|acabado_muneco/i);
  assert.match(sin, /`diferencias`/);
  assert.match(encargo('x', caps, true), /"acabado_muneco": null/);
  assert.match(encargo('x', [{ ...caps[0], conReferencia: true, par: 'par_piel.png' }]), /Paso 2/);
});

test('con referencia se piden diferencias concretas', () => {
  const c = caps.map((x) => ({ ...x, conReferencia: x.id === 'piel' }));
  assert.equal(revisarJuicio(cuatro, c, bien).length, 1);
});

test('no aplica a pruebas ni a videos anteriores', () => {
  assert.equal(aplicaPiezas('_pruebas/algo'), false);
  assert.equal(aplicaPiezas('policoria_dos_pupilas'), false);
  assert.equal(aplicaPiezas('cuenta_congelada'), false);
  assert.equal(aplicaPiezas('como_sacar_punto_sutura'), true);
});

test('la auditoría visual no aprueba si no midió nada', () => {
  const vacio = { beat: 'beat_01', t: 0, rotulos: [], rostros: [], apoyos: [] };
  assert.equal(resumirMediciones([vacio]).fallos.length, 1);
  assert.equal(resumirMediciones([{ ...vacio, apoyos: [{ plano: 'a', id: 'x', conApoyo: true }] }]).fallos.length, 0);
});
