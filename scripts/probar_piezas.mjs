// Pruebas de la compuerta de piezas (sin navegador): npm run probar:piezas
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { admiteAcabadoMuneco, aplicaPiezas, encargo, referenciasCitadas, revisarConfig, revisarJuicio } from './piezas.mjs';
import { resumirMediciones } from './auditoria_visual.mjs';
import { RAIZ_REPO } from './nucleo_proyectos.mjs';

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
  assert.deepEqual(referenciasCitadas(['ver referencias/fb_2/video.mp4']), ['fb_2']);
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

test('un parecido perdonado por el dueño vale solo para su pieza, y nunca tapa un defecto grave ni lo irreconocible', () => {
  const con = (cambio, parecidos) => revisarJuicio(cuatro, caps, { ...bien, 'ciega_piel.png': { ...bien['ciega_piel.png'], parece_otra_cosa: 'plástico', ...cambio } }, { parecidos });
  assert.deepEqual(con({}, ['piel']), []);
  assert.equal(con({}, ['mano']).length, 1);
  assert.match(con({ grave: true }, ['piel'])[0], /grave/);
  assert.match(con({ que_es: 'una piedra' }, ['piel'])[0], /no se reconoce/);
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
  // Proyecto inventado: la prueba no depende de ningún video del canal.
  const id = `test_piezas_${process.pid}`;
  const dir = path.join(RAIZ_REPO, 'proyectos', id);
  fs.mkdirSync(dir);
  try {
    assert.equal(aplicaPiezas(id), false);
    fs.writeFileSync(path.join(dir, 'piezas.json'), '{}');
    assert.equal(aplicaPiezas(id), true);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('la auditoría visual no aprueba si no midió nada', () => {
  const vacio = { beat: 'beat_01', t: 0, rotulos: [], rostros: [], apoyos: [] };
  assert.equal(resumirMediciones([vacio]).fallos.length, 1);
  assert.equal(resumirMediciones([{ ...vacio, apoyos: [{ plano: 'a', id: 'x', conApoyo: true }] }]).fallos.length, 0);
});

test('una captura con ruido de la gráfica conserva su juicio; un cambio visible, no', async () => {
  const { igualALaVista } = await import('./piezas.mjs');
  const { spawnSync: correr } = await import('node:child_process');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'piezas_ruido_'));
  const [w, h] = [160, 120]; const base = Buffer.alloc(w * h * 3, 120);
  const guardar = (nombre, tocar, ancho = w) => {
    const px = Buffer.from(base); tocar(px); const f = path.join(dir, `${nombre}.png`);
    assert.equal(correr('ffmpeg', ['-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${ancho}x${(w * h) / ancho}`, '-i', '-', f], { input: px }).status, 0); return f;
  };
  try {
    const a = guardar('a', () => {});
    assert.equal(igualALaVista(a, guardar('ruido', (p) => { for (let i = 0; i < 15; i += 1) p[i * 999] += 7; })), true);
    assert.equal(igualALaVista(a, guardar('punto', (p) => { p[3000] += 40; })), false, 'un solo píxel que salta a la vista');
    assert.equal(igualALaVista(a, guardar('tono', (p) => { for (let i = 0; i < p.length; i += 1) p[i] += 2; })), false, 'un cambio leve en toda la pieza');
    assert.equal(igualALaVista(a, guardar('girada', () => {}, 120)), false, 'otro tamaño');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
