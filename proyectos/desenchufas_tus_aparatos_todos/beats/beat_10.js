// Parte 10: va a salir de viaje y aún está todo puesto; saca las dos clavijas, llega la tormenta y el pulso muere en el enchufe vacío.
import { parte } from '../utileria/montaje.js';
import { crearSala, crearGuia, PISO_CLAVIJA } from '../utileria/sala.js';
import { crearMano3 } from '../utileria/mano.js';
import { crearElla, POSES, MALETA_ELLA } from '../utileria/persona.js';
import { crearMaleta } from '../utileria/maleta.js';
import { crearTormenta } from '../utileria/tormenta.js';
import { crearFlujo } from '../utileria/flujo.js';
import { enMundo } from '../utileria/materiales.js';
import { PISO_DECO, rutaDeco, rutaPulso } from '../utileria/prop_b10.js';
import { va, llega, cae, mez, camino, lim, golpe, toma } from '../utileria/ritmo.js';

export default parte('beat_10', (m) => {
  const s = crearSala(m); const ella = crearElla(); const maleta = crearMaleta().asa(1); const mano = crearMano3(); const guia = crearGuia(m); const cielo = crearTormenta(m.casa.ventanas.sala); const pulso = crearFlujo('hilo', { color: '#FFFFFF', escala: 3, velocidad: 1.4 }); m.grupo.add(ella.grupo, maleta, mano, pulso);
  s.meterTv(0); const dentroTv = s.clavijaTv.position.toArray(); const dentroDeco = s.clavijaDeco.position.toArray(); pulso.poner(rutaPulso(m.SITIOS.enchufeB[0], 1.06, m.SITIOS.enchufeB[1] + 0.03));
  /** Sale, se suelta y cae con un saltito. */
  const saca = (t, t0, de, piso) => { const tira = 0.006 * va(t, t0 - 0.10, t0) + 0.085 * llega(t, t0, t0 + 0.18); const suelta = t0 + 0.22; const c = cae(t, suelta, suelta + 0.24); const l = lim((t - suelta) / 0.24); const salto = 0.010 * Math.max(0, Math.sin(Math.PI * lim((t - suelta - 0.24) / 0.13))); return { p: [mez(de[0], piso[0], l), mez(de[1], piso[1], c) + salto, mez(de[2] + tira, piso[2], l)], suelta, l }; };
  return (t, w) => {
    const c3 = w('Desconectar') - 0.35; const c4 = w('viaje') - 0.10; const c5 = w('protege') - 0.03; const tA = w('Desconectar') + 0.05; const tB = tA + 0.66; m.casa.puf.visible = false;
    const n = toma(t, [{ tipo: 'PM', hasta: c3 }, { tipo: 'PD', hasta: c4 }, { tipo: 'PM', hasta: c5 }, { tipo: 'PG' }]); const conElla = n === 0 || n === 2; ella.grupo.visible = maleta.visible = conElla; mano.visible = n === 1;
    const A = saca(t, tA, dentroTv, PISO_CLAVIJA); const B = saca(t, tB, dentroDeco, PISO_DECO); s.clavijaTv.position.set(...A.p); s.cablear(); s.clavijaDeco.position.set(...B.p); s.clavijaDeco.updateMatrixWorld(true); const rd = rutaDeco(s.clavijaDeco.salida, s.deco.entrada, mez(-1, 1, va(B.l, 0.1, 0.95))); s.cableDeco.poner(rd); s.chorro.poner(rd);
    s.tv.encender(0).reposo(1 - va(t, tA + 0.02, tA + 0.12)); s.deco.encender(1 - va(t, tB + 0.02, tB + 0.14)); s.hilo.actualizar(t, { corte: lim((t - tA) / 0.45) }); s.chorro.actualizar(t, { corte: lim((t - tB) / 0.45) });
    const rayo = Math.max(golpe(t, w('picos') + 0.04, 0.34), 0.6 * golpe(t, w('picos') + 0.24, 0.3)); cielo.poner(t, { nubes: 0.12 + 0.72 * va(t, 5.0, 6.5) + 0.12 * va(t, 7.2, 8.3), rayo, gotas: 0 }); pulso.actualizar(t, { fuerza: t < w('picos') + 0.06 ? 0 : 1 - va(t, w('picos') + 0.48, w('picos') + 0.70), llega: lim((t - w('picos') - 0.06) / 0.34), corte: lim((t - w('picos') - 0.34) / 0.42) * 0.97 });
    if (conElla) {
      // Entra con la maleta inclinada sobre las ruedas y la endereza al decir «lejos».
      const dx = -0.55 * (1 - va(t, -0.35, 1.05)); const tum = 0.20 * (1 - va(t, w('lejos') + 0.02, w('lejos') + 0.44)); const zr = -0.0775; maleta.rotation.x = -tum; maleta.position.set(MALETA_ELLA[0] + dx, 0.0225 - (0.0225 * Math.cos(tum) - zr * Math.sin(-tum) * -1), MALETA_ELLA[2] + zr - (zr * Math.cos(tum) - 0.0225 * Math.sin(tum)) * 1); maleta.position.y = 0.0225 - (0.0225 * Math.cos(tum) + zr * Math.sin(tum)); if (tum < 0.001) maleta.position.y = 0;
      const ag = enMundo(maleta.agarre); const asida = { ...POSES.conMaleta.manoI, en: [ag.x - 0.080, ag.y + 0.060, ag.z - 0.010] }; const paso = 0.012 * Math.abs(Math.sin(t * 6.2)) * (1 - va(t, 0.7, 1.05)); const P = POSES.conMaleta;
      const base = { ...P, pos: [P.pos[0] + dx, P.pos[1] + paso, P.pos[2]], pies: P.pies.map(([x, y, z]) => [x + dx, y, z]), manoI: asida }; const libre = { en: [-0.745, 0.86, 1.13], dedos: [0.12, -1, 0.12], palma: [-1, -0.1, 0], pose: 'relajada' };
      ella.actua(t, [base, { t: w('lejos') + 0.5, d: 0.34, manoI: libre, cabeza: [0.10, -0.30, 0.02], cara: { ceja: 0.35, boca: 0.02, abre: 1.0, mira: [-0.3, -0.15] } }, { t: c4 - 0.02, d: 0.30, manoI: asida, cabeza: [0.10, 0.30, 0.04], cara: { ceja: 0.15, boca: 0.40, mira: [0.3, -0.3] } }], { parpadea: [0.9, 3.5] });
    }
    // Una sola toma: entra, la cámara se corre a la izquierda y asoma el enchufe con lo que sigue puesto, y abre cuando suelta la maleta.
    if (n === 0) { camino(m, t, [[0, [-0.80, 1.22, 3.55], [-0.86, 1.02, 1.0], 37], [1.15, [-0.86, 1.18, 3.45], [-0.88, 0.98, 1.0], 37], [2.05, [-2.20, 0.90, 3.85], [-0.93, 0.74, 0.6], 37], [2.75, [-2.20, 0.90, 3.78], [-0.93, 0.74, 0.6], 37], [3.4, [-1.75, 1.0, 4.3], [-0.85, 0.74, 0.9], 37], [c3, [-1.72, 1.0, 4.2], [-0.85, 0.74, 0.9], 37]]); m.luz.enfocar([-0.80, 0.9, 0.85], 1.10); }
    else if (n === 1) {
      const pasa = va(t, A.suelta + 0.04, tB - 0.12); const ido = va(t, B.suelta + 0.02, B.suelta + 0.42); const tv = [dentroTv[0], dentroTv[1], dentroTv[2] + (t < A.suelta ? A.p[2] - dentroTv[2] : 0.091)]; const de = [dentroDeco[0], dentroDeco[1], dentroDeco[2] + (t < B.suelta ? B.p[2] - dentroDeco[2] : 0.091)]; const q = mez(tv, de, pasa); q[2] += 0.05 * Math.sin(Math.PI * pasa);
      guia.ir([q[0] + 0.32 * ido, q[1] + 0.20 * ido, q[2] + 0.42 * ido]); mano.agarrar(guia, 'clavija', { gira: 1.7, en: [0, -0.004, 0], abre: -0.4 + 1.4 * Math.max(va(t, A.suelta - 0.02, A.suelta + 0.08) * (1 - va(t, tB - 0.16, tB - 0.04)), va(t, B.suelta - 0.02, B.suelta + 0.08)), codo: [-0.28 + 0.3 * ido, 0.52 + 0.2 * ido, 0.80 + 0.4 * ido] });
      // Cámara a ras del piso: las clavijas caen hacia ella y luego alza la vista a la ventana. La 4 lo ve desde arriba.
      const sube = w('tormenta') - 0.12; camino(m, t, [[c3, [-1.16, 0.07, 1.02], [-0.84, 0.33, 0.04], 46], [sube, [-1.18, 0.07, 1.10], [-0.86, 0.32, 0.04], 46], [c4 - 0.06, [-1.22, 0.62, 1.85], [-1.20, 1.46, 0.0], 44], [c4, [-1.22, 0.62, 1.83], [-1.20, 1.46, 0.0], 44]]); const k = va(t, sube, c4); m.luz.enfocar(mez([-0.80, 0.2, 0.12], [-1.2, 1.5, 0.1], k), mez(0.40, 0.75, k));
    } else if (n === 2) { const k = va(t, c4, c5); m.mirar(mez([-0.34, 1.30, 3.30], [-0.38, 1.28, 3.05], k), [-0.82, 1.08, 1.05], 34); m.luz.enfocar([-0.76, 1.1, 1.05], 0.6); }
    else { camino(m, t, [[c5, [-1.12, 0.74, 1.75], [-0.72, 0.06, 0.12], 37], [c5 + 0.35, [-1.06, 0.78, 1.95], [-0.72, 0.09, 0.12], 37], [c5 + 0.98, [-0.86, 1.10, 4.25], [-0.90, 0.80, 0], 37], [9.13, [-0.87, 1.10, 4.15], [-0.91, 0.80, 0], 37]]); const k = va(t, c5 + 0.35, c5 + 0.98); m.luz.enfocar(mez([-0.70, 0.2, 0.2], [-0.85, 0.9, 0.3], k), mez(0.55, 1.3, k), { noche: 0.35 * k }); }
  };
});
