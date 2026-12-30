// Fotografías comunes a todos los modos: tabla completa, luces que vuelven a su sitio y `foto` que se hereda en 2D y Pesado.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { FOTOGRAFIAS, NOMBRES_FOTO, curvasDeColor, errorDeFoto, fotografiaDe, iluminar, teñirLuces } from '../motor/fotografias.js';
import { POSTPROCESO_PRESETS } from '../motor/postProceso.js';
import { crearTimeline } from '../motor/timeline.js';
import { fotoDeEscenas } from '../libreria/laboratorio2d/director.js';
import { conFotografia, elegirFoto } from '../scripts/foto_automatica.mjs';
import { crearLuces } from '../libreria/piezas3d/luces.js';

const claves = Object.keys(FOTOGRAFIAS.hogar).filter((k) => k !== 'vin');
test('las ocho tienen todos sus valores, su acabado en el motor y curvas dentro de rango', () => {
  assert.equal(NOMBRES_FOTO.length, 8);
  for (const n of NOMBRES_FOTO) {
    for (const k of claves) assert.notEqual(FOTOGRAFIAS[n][k], undefined, `${n}.${k}`);
    assert.ok(POSTPROCESO_PRESETS[`foto_${n}`]); const c = curvasDeColor(n);
    for (const t of c.tablas) { const v = t.split(' ').map(Number); assert.equal(v.length, 17); assert.ok(v.every((x) => x >= 0 && x <= 1)); assert.ok(v.every((x, i) => !i || x >= v[i - 1] - .002), `${n}: la curva retrocede`); assert.ok(v[16] > .8, `${n}: el blanco se apaga`); }
  }
  assert.match(errorDeFoto('terror'), /intriga/); assert.equal(errorDeFoto(undefined), ''); assert.ok(fotografiaDe({ nombre: 'intriga', hora: 'noche' }).expo >= .9);
});
const escena = () => { const S = new T.Scene(), sol = new T.DirectionalLight(0xffffff, 2), hemi = new T.HemisphereLight(0xffffff, 0x888888, 1); sol.castShadow = true; S.add(sol, hemi); return { S, sol, hemi }; };
test('las luces de cualquier escena se tiñen y vuelven exactas; sin fotografía no se tocan', () => {
  const { S, sol, hemi } = escena(), foto = () => JSON.stringify([sol.color, sol.intensity, hemi.color, hemi.groundColor, hemi.intensity, S.environmentIntensity]), antes = foto();
  teñirLuces(S, null)(); assert.equal(foto(), antes); const volver = teñirLuces(S, 'intriga'); assert.notEqual(foto(), antes); assert.ok(hemi.intensity < 1); volver(); assert.equal(foto(), antes);
});
test('las luces de la librería se colocan solas y entonces no se tiñen dos veces', () => {
  const S = new T.Scene(), l = crearLuces(S, { relieve: true }); l.poner('manana'); l.seguir(0); const antes = l.sol.intensity; iluminar(l, S, null, 0); assert.equal(l.sol.intensity, antes);
  iluminar(l, S, { nombre: 'intriga', hora: 'manana' }, 0); assert.equal(l.sol.intensity, FOTOGRAFIAS.intriga.si); teñirLuces(S, 'intriga'); assert.equal(l.sol.intensity, FOTOGRAFIAS.intriga.si);
  iluminar({ poner() {}, seguir() {} }, S, { nombre: 'intriga' }, 0); // un video con sus propias luces no falla
});
test('en cualquier modo: la del proyecto, la del beat desde su sitio, y las luces se devuelven al pasar de fotograma', () => {
  const { S, sol } = escena(), vistas = [], beat = (id, mas = {}) => ({ id, duracion: 1, actualizar: (ctx) => vistas.push([id, ctx.foto, sol.intensity]), ...mas });
  const base = { escena: S, camara: new T.PerspectiveCamera(), registrarActualizador(f) { base.f = f; }, alActualizar(f) { base.f = f; } };
  const l = crearTimeline(base, null, [beat('beat_01'), beat('beat_02', { foto: 'intriga' }), beat('beat_03')], { manifiesto: { id: 'x', foto: 'hogar', beats: [] }, cargarTiemposAudio: false });
  const ir = l.actualizarEnTiempo; vistas.length = 0;
  for (const t of [2.5, .5, 1.5]) ir(t); assert.deepEqual(vistas, [['beat_03', 'intriga', 2], ['beat_01', 'hogar', 2], ['beat_02', 'intriga', 2]]);
});
test('escenas.json (2D): arriba del todo o en un beat', () => {
  const e = { foto: 'dinero', beats: [{ id: 'beat_01' }, { id: 'beat_02' }, { id: 'beat_03', foto: 'revelacion' }] };
  assert.deepEqual(['beat_01', 'beat_02', 'beat_03'].map((id) => fotoDeEscenas(e, id).foto), ['dinero', undefined, 'revelacion']); assert.deepEqual(fotoDeEscenas({ beats: [{ id: 'beat_01' }] }, 'beat_01'), {});
});

const guion = (textos) => ({ beats: textos.map((texto, i) => ({ id: `beat_0${i + 1}`, texto })) });
const ESTAFA = ['Un desconocido te llama y dice que ganaste.', 'Es una estafa: te pide el código del banco.', 'La trampa funciona porque tienes prisa.', 'En dos minutos vacían tu cuenta.', 'Pero hay una salida: cuélgale y llama tú al banco.', 'Mándaselo a tu mamá.'];
test('Pesado y 2D la eligen solos: por el tema, y se abre donde empieza la salida', () => {
  assert.deepEqual((({ foto, giro }) => [foto, giro])(elegirFoto({ titulo: 'La llamada del banco', ...guion(ESTAFA) })), ['intriga', 'beat_05']);
  assert.equal(elegirFoto({ titulo: 'Paga el mínimo de tu tarjeta de crédito', ...guion(['El banco cobra interés.']) }).foto, 'dinero');
  assert.equal(elegirFoto({ titulo: 'El formulario 1040', ...guion(['Trae una pregunta nueva.']) }).foto, 'hogar'); assert.equal(elegirFoto().foto, 'hogar');
  const triste = elegirFoto({ titulo: 'x', ...guion(['a', 'b', 'c', 'd', 'En la oficina ya cuelga la foto de otro empleado.']) }); assert.equal(triste.giro, null);
});
test('no toca un video empezado ni una fotografía puesta a mano, y se rehace si cambia el guion', () => {
  const m = { titulo: 'La llamada del banco', beats: [{ id: 'beat_01' }, { id: 'beat_05', titulo: 'x' }] }, g = guion(ESTAFA), n = conFotografia(m, g);
  assert.deepEqual([n.foto, n.fotoAutomatica, n.beats[1].foto], ['intriga', true, 'revelacion']);
  assert.equal(conFotografia(m, g, { empezado: true }), m); const mano = { ...m, foto: null }; assert.equal(conFotografia(mano, g), mano);
  const otra = conFotografia(n, guion(['Tu tarjeta de crédito cobra interés.'])); assert.deepEqual([otra.foto, otra.beats[1].foto], ['dinero', undefined]);
  assert.equal(conFotografia(m, guion(['x']), { previo: n, empezado: true }).beats[1].foto, 'revelacion'); // al reescribir el guion con escenas hechas, se conserva
});
