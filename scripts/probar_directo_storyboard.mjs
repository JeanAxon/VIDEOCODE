// Storyboard de Flash 3D: que ningún plano se quede parado, que lo prometido no se pierda al montar y que la intención se vuelva cámara.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { EJEMPLO, INTENCIONES, fusionar, revisarStoryboard, tablaStoryboard } from './directo_storyboard.mjs';
import { cineDe, gestosDe, montar } from './directo_montar.mjs';
import { tocarCarro } from '../libreria/piezas3d/carro_puntos.js';

const web = new URL('../.agents/skills/vc-directo/base/web/', import.meta.url), gestos = gestosDe(fs.readFileSync(new URL('gestos.js', web), 'utf8')), cine = cineDe(fs.readFileSync(new URL('director.js', web), 'utf8'));
const voz = { dur: 12, lines: [0, 1, 2].map((i) => ({ words: ['uno', 'dos', 'tres', 'cuatro'].map((w, k) => [w, i * 4 + k, i * 4 + k + .8]) })) };
const sb = () => ({ historia: 'Beto quiere cuidar su carro, el humo lo ahoga y aprende a salir temprano', planos: [
  { en: [1], cuenta: 'Cree que está cuidando su carro', intencion: 'actuar', lugar: 'calle', pasa: [{ quien: 'beto', hace: 'acaricia el cofre', a: 'auto' }] },
  { en: [1, 'tres'], cuenta: 'El humo lo ahoga de golpe', intencion: 'asustar', causa: 'el motor lleva rato prendido', pasa: [{ quien: 'beto', hace: 'se tapa la nariz' }] },
  { en: [2], cuenta: 'Se sube y por fin arranca', intencion: 'perseguir', causa: 'ya no aguanta el humo', pasa: [{ quien: 'auto', hace: 'avanza por la calle', hasta: 'cuatro' }] },
  { en: [3], cuenta: 'La calle queda vacía y limpia', intencion: 'revelar', causa: 'el carro ya se fue', revela: 'la calle sin humo', pasa: [{ quien: 'beto', hace: 'toca el claxon', a: 'auto', t: 'tres' }] }] });
const ordenes = () => ({ reparto: { beto: 'vecino' }, cosas: { auto: { objeto: 'carro' } }, planos: [
  { gente: { beto: { mano: { a: 'auto', punto: 'cofre', como: 'acaricia' } } }, cosas: { auto: { en: [0, 0, 0] } } }, { gente: { beto: { gesto: 'taparse la nariz' } } },
  { gente: { beto: { maneja: 'auto' } }, cosas: { auto: { rueda: [[0, 0], [4, 0]] } } }, { gente: { beto: { maneja: 'auto' } }, cosas: { auto: { rueda: [[4, 0], [8, 0]], frena: true } } }] });
const dice = (cambia, extra = {}) => { const x = sb(); cambia(x); return revisarStoryboard(x, { voz, ...extra }).join('\n'); };
const montado = (o, s = sb()) => { const f = fusionar(o, s), r = montar(f.ordenes, { voz, gestos, cine }); return { ...r, errores: [...f.errores, ...r.errores], planos: f.ordenes.planos }; };

test('un storyboard bien hecho pasa, y su tabla dice qué se oye y qué pasa', () => {
  assert.equal(dice(() => {}), ''); const t = tablaStoryboard(sb(), voz); assert.match(t, /\*\*beto\*\* acaricia el cofre/); assert.match(t, /0\.0–.*uno dos/);
});
test('estar, mirar o explicar no es una acción; la cámara cuenta solo si descubre algo', () => {
  for (const hace of ['espera junto al carro', 'mira a cámara', 'está parado', 'explica por qué']) assert.match(dice((x) => { x.planos[0].pasa[0].hace = hace; }), /no pasa nada/, hace);
  assert.match(dice((x) => { x.planos[0].pasa = []; x.planos[0].revela = 'la calle entera'; }), /pide una intención que descubra/); assert.equal(dice((x) => { Object.assign(x.planos[0], { pasa: [], revela: 'la calle entera', intencion: 'situar' }); }), '');
});
test('más de tres segundos sin nada nuevo se dicen con su segundo; una acción que avanza lleva "hasta"', () => {
  assert.match(dice((x) => { delete x.planos[2].pasa[0].hasta; }), /plano 3: .* s sin nada nuevo/); assert.match(dice((x) => { x.planos.splice(1, 1); }), /plano 1: 4\.0 s sin nada nuevo/);
});
test('«después» no es una causa, y dos planos no repiten la misma acción', () => {
  assert.match(dice((x) => { x.planos[1].causa = 'después del saludo inicial'; }), /es un orden, no un motivo/); assert.match(dice((x) => { x.planos[1].pasa = x.planos[0].pasa; }), /repite la acción/);
});
test('la idea elegida en el plan tiene que verse en su frase', () => {
  const plan = (idea) => ({ direccion: { alternativas: [{ frase: 'uno dos', ideas: [idea, 'b', 'c'], elegida: 1 }] } });
  assert.equal(dice(() => {}, { plan: plan('Beto acaricia el cofre como a una mascota') }), ''); assert.match(dice(() => {}, { plan: plan('un reloj gigante aplasta la banqueta') }), /no está en el storyboard/);
});
test('lo prometido y no movido no se monta: es lo que pasó con «calentar_carro_frio»', () => {
  assert.deepEqual(montado(ordenes()).errores, []);
  const parado = ordenes(); parado.planos[0].gente.beto = { en: [0, 2], cara: 'feliz' }; assert.match(montado(parado).errores.join(), /plano 1: promete «beto acaricia el cofre» con «auto» y no lo toca/);
  const quieto = ordenes(); quieto.planos[2].cosas.auto = { en: [0, 0, 0] }; quieto.planos[2].gente = {}; assert.match(montado(quieto).errores.join(), /plano 3: promete «auto avanza/);
  const falta = ordenes(); falta.planos.pop(); assert.match(montado(falta).errores.join(), /van uno a uno/);
});
test('lo decidido no se escribe dos veces, y la intención pone la cámara', () => {
  const { planos } = montado(ordenes()); assert.equal(planos[0].cuenta, sb().planos[0].cuenta); assert.deepEqual(planos[0].con, ['beto', 'auto']); assert.match(planos[1].camara, /golpe/); assert.match(planos[3].camara, /alejar/);
  const suya = ordenes(); suya.planos[1].camara = 'medio 20 5 orbitar'; assert.equal(montado(suya).planos[1].camara, 'medio 20 5 orbitar');
  const otra = ordenes(); otra.planos[0].cuenta = 'otra cosa distinta aquí'; assert.match(montado(otra).errores.join(), /ya lo decide storyboard/);
});
test('todas las intenciones son cámaras que el montaje entiende', () => {
  for (const [n, I] of Object.entries(INTENCIONES)) if (!I.dos && !I.partida) { const s = sb(); s.planos[0].intencion = n; if (I.revela) s.planos[0].revela = 'algo nuevo'; assert.deepEqual(montado(ordenes(), s).errores, [], n); }
  assert.match(montado(ordenes(), (() => { const s = sb(); s.planos[0].intencion = 'comparar'; return s; })()).errores.join(), /partida/);
});
test('al volante, con la mano y rodando: sitio, giro y continuidad salen solos', () => {
  const r = montado(ordenes()), orden = (n) => Function('at', 't', 'u', `return ${r.escenas.split('escenaDe(t, u, ')[n].split('));\n')[0]}`)(() => 0, 0, 0);
  assert.equal(orden(1).personas[0].mano[0].como, 'acaricia'); assert.equal(orden(3).personas[0].maneja, 'auto'); assert.deepEqual(orden(4).cosas[0].rueda.a, [8, 0]); assert.match(r.escenas, /pz\.crearCarro/);
  const a = tocarCarro('cofre', { en: [1, 2], giro: Math.PI / 2 }); assert.ok(Math.abs(a.punto[2] - .5) < 1e-6 && Math.hypot(a.pie[0] - a.punto[0], a.pie[1] - a.punto[2]) < .7);
  const mal = ordenes(); mal.planos[0].gente.beto.mano.punto = 'antena'; assert.match(montado(mal).errores.join(), /no hay «antena»/); mal.cosas.auto = 'silla'; assert.match(montado(mal).errores.join(), /no es un carro/);
});
test('con un carro, la cámara no se mete dentro: quien maneja, por el parabrisas; quien toca, desde el otro lado', () => {
  const s = sb(); Object.assign(s.planos[2], { intencion: 'sentir', pasa: [{ quien: 'beto', hace: 'arranca', a: 'auto' }] }); const { escenas } = montado(ordenes(), s), cam = (n) => Function('at', 't', 'u', `return ${escenas.split('escenaDe(t, u, ')[n].split('));\n')[0]}`)(() => 0, 0, 0).camara;
  assert.ok(Math.abs(cam(3).az - 90) <= 12 && cam(3).el < 6); assert.ok(cam(1).el >= 15 && cam(1).d >= 3.5); assert.deepEqual(cam(4).a, ['auto']);
});
test('el ejemplo que se deja al empezar cumple sus propias reglas de forma', () => { assert.deepEqual(revisarStoryboard(EJEMPLO).filter((e) => !/no está|palabra/.test(e)), []); });
