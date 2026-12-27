// Uso: node --test scripts/probar_pausas.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { compilarBorradorAGuion, parsearBorradorMarkdown } from './compilar_guion.mjs';
import { aplicarPausas, avisosPausas, leerPausas, leerWav, quitarPausas, textoParaVoz } from './pausas_voz.mjs';

const SR = 24000;
/** Voz de mentira: un tono por palabra, en los segundos dados. */
function voz(ruta, seg, palabras) {
  const n = Math.round(seg * SR), b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (const [a, z] of palabras) for (let i = Math.round(a * SR); i < z * SR; i += 1) b.writeInt16LE(Math.round(9000 * Math.sin(i * 0.15)), 44 + i * 2);
  fs.writeFileSync(ruta, b);
}
/** Silencios de más de 40 ms del WAV. */
function silencios(ruta) {
  const { x } = leerWav(ruta), s = []; let ini = null; const paso = 120;
  for (let i = 0; i + paso <= x.length; i += paso) {
    const calla = x.subarray(i, i + paso).every((v) => Math.abs(v) < 300);
    if (calla && ini === null) ini = i; if (!calla && ini !== null) { if (i - ini > 0.04 * SR) s.push((i - ini) / SR); ini = null; }
  }
  return s;
}
function caso(marcas) {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'pausas-'));
  const A = [[0.1, 0.5], [0.58, 0.9], [1.4, 1.8], [1.8, 2.2]], B = [[0.1, 0.6], [0.6, 1]];
  voz(path.join(raiz, 'a.wav'), 2.4, A); voz(path.join(raiz, 'b.wav'), 1.2, B);
  const beat = (id, w, dur, ini) => ({ id, archivoVoz: w, duracionVozSeg: dur, pausaPreSeg: 0.1, pausaPostSeg: 0.2, inicioFrame: ini * 30, frames: 30, inicioSeg: ini, duracionSeg: 1, finSeg: ini + 1 });
  const tiempos = { fps: 30, beats: [beat('a', 'a.wav', 2.4, 0), beat('b', 'b.wav', 1.2, 3)], sfx: [{ beatId: 'b', enSeg: 3.5 }] };
  const anclas = () => ({ a: { palabras: [['uno', A[0]], ['dos.', A[1]], ['tres', A[2]], ['cuatro.', A[3]]].map(([txt, [t0, t1]]) => ({ txt, t0: t0 + 0.1, t1: t1 + 0.1 })) }, b: { palabras: [['cinco', B[0]], ['seis.', B[1]]].map(([txt, [t0, t1]]) => ({ txt, t0: t0 + 0.1, t1: t1 + 0.1 })) } });
  const guion = { beats: [{ id: 'a', pausas: marcas }, { id: 'b' }] }, an = anclas();
  return { raiz, tiempos, guion, anclas, an, hechas: aplicarPausas({ guion, tiempos, anclas: an, raiz }) };
}
const cerca = (a, b, m = 0.03) => assert.ok(Math.abs(a - b) <= m, `${a} no está cerca de ${b}`);

test('las señas salen del texto y recuerdan su sitio', () => {
  assert.deepEqual(leerPausas('Y el culpable [pausa larga] era el trapo. [pausa] Lávalo hoy.'), { texto: 'Y el culpable era el trapo. Lávalo hoy.', pausas: [{ tras: 3, tipo: 'larga' }, { tras: 6, tipo: 'pausa' }] });
  assert.deepEqual(leerPausas('Era el trapo [pausa].'), { texto: 'Era el trapo.', pausas: [{ tras: 3, tipo: 'pausa' }] });
  assert.deepEqual(leerPausas('Sin señas.'), { texto: 'Sin señas.' });
  assert.equal(leerPausas('Algo [raro] aquí.').texto, 'Algo [raro] aquí.');
});
test('el guion compilado lleva el texto limpio y las pausas aparte', () => {
  const g = compilarBorradorAGuion(parsearBorradorMarkdown('---\nperfil: stupy_doo\n---\n\n## Beat 01 | A\nHola a todos.\n\n## Beat 02 | B\nEra el trapo. [pausa larga]\n'));
  assert.equal(g.beats[1].texto, 'Era el trapo.'); assert.deepEqual(g.beats[1].pausas, [{ tras: 3, tipo: 'larga' }]); assert.equal(g.beats[0].pausas, undefined);
});
test('dentro de una frase abre silencio, mueve lo que sigue y no recorta la voz', () => {
  const { raiz, tiempos, an } = caso([{ tras: 1, tipo: 'larga' }]);
  const s = silencios(path.join(raiz, tiempos.beats[0].archivoVoz)); cerca(s[1], 0.65);
  cerca(an.a.palabras[1].t0, 0.6 + 0.65); cerca(an.a.palabras[0].t1, 0.6); cerca(tiempos.beats[0].duracionVozSeg, 2.4 + 0.65 - 0.08);
  cerca(tiempos.beats[0].suspenso[0][1] - tiempos.beats[0].suspenso[0][0], 0.65, 0.05);  // sin contar el borde donde muere la palabra
  cerca(tiempos.sfx[0].enSeg, tiempos.beats[1].inicioSeg + 0.5, 0.001);
  assert.equal(tiempos.framesTotales, tiempos.beats[1].inicioFrame + tiempos.beats[1].frames);
});
test('si la voz lo dijo de corrido no se corta, y lo dice', () => {
  const { tiempos, hechas } = caso([{ tras: 3, tipo: 'larga' }]);
  assert.equal(tiempos.beats[0].archivoVoz, 'a.wav'); assert.equal(hechas[0].deCorrido, true);
});
test('a la voz se le pide la pausa con una coma; el texto en pantalla no cambia', () => {
  assert.equal(textoParaVoz(leerPausas('Y el culpable era [pausa larga] el trapo. [pausa] Lávalo [seguido] hoy.')), 'Y el culpable era, el trapo. Lávalo hoy.');
  assert.equal(textoParaVoz({ texto: ' Igual que siempre. ' }), 'Igual que siempre.');
});
test('tras un punto lo alarga o lo acorta, sin sumar al que ya había', () => {
  const larga = caso([{ tras: 2, tipo: 'larga' }]); cerca(silencios(path.join(larga.raiz, larga.tiempos.beats[0].archivoVoz))[2], 1); assert.equal(larga.tiempos.beats[0].suspenso, undefined);
  const junta = caso([{ tras: 2, tipo: 'seguido' }]); cerca(silencios(path.join(junta.raiz, junta.tiempos.beats[0].archivoVoz))[2], 0.12); assert.ok(junta.tiempos.beats[0].duracionVozSeg < 2.1);
});
test('al final de una parte manda el silencio hasta la voz siguiente', () => {
  for (const [tipo, seg] of [['larga', 1], ['pausa', 0.7], ['seguido', 0.12]]) {
    const { tiempos, an } = caso([{ tras: 4, tipo }]), [a, b] = tiempos.beats;
    cerca(b.inicioSeg + an.b.palabras[0].t0 - (a.inicioSeg + an.a.palabras[3].t1), seg, 0.06);
  }
});
test('repetir da lo mismo, y quitar las señas devuelve la voz original', () => {
  const c = caso([{ tras: 1, tipo: 'pausa' }, { tras: 4, tipo: 'larga' }]), foto = JSON.stringify(c.tiempos), otra = c.anclas();
  let habia = quitarPausas(c.tiempos); assert.equal(c.tiempos.beats[0].archivoVoz, 'a.wav');
  aplicarPausas({ guion: c.guion, tiempos: c.tiempos, anclas: otra, raiz: c.raiz, habia }); assert.equal(JSON.stringify(c.tiempos), foto); assert.deepEqual(otra, c.an);
  habia = quitarPausas(c.tiempos); aplicarPausas({ guion: { beats: [{ id: 'a' }, { id: 'b' }] }, tiempos: c.tiempos, anclas: c.anclas(), raiz: c.raiz, habia });
  assert.equal(c.tiempos.beats[0].archivoVoz, 'a.wav'); cerca(c.tiempos.beats[1].inicioSeg, 2.7, 0.04);
});
test('avisa de lo monótono, lo excesivo y lo mal puesto', () => {
  const b = (id, texto) => ({ id, ...leerPausas(texto) }), relleno = [1, 2, 3, 4].map((i) => b(`r${i}`, 'Una frase normal de este video.'));
  assert.match(avisosPausas([...relleno, b('z', 'Otra frase normal.')]).join(), /iguales/);
  assert.match(avisosPausas([b('x', 'Mira esto que sale. [pausa larga]'), ...relleno]).join(), /arranque/);
  assert.match(avisosPausas([...relleno, b('z', 'Y era el [pausa larga] trapo de la cocina.')]).join(), /pegada/);
  assert.equal(avisosPausas([...relleno, b('z', 'Y el culpable era [pausa larga] el trapo de la cocina.')]).length, 0);
});
