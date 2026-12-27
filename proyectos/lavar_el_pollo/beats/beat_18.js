// Parte 18: se lo mandan una a la otra → el pollo, acusado por última vez → como al principio, sin gritos: se miran las manos y las esconden.
import * as THREE from 'three';
import { alturaDe, casa, V } from '../utileria/casa.js';
import { cara, entre } from '../utileria/caras.js';
import { crearCelular } from '../utileria/celular.js';
import { MESON } from '../utileria/cocina_casa.js';
import { mirarPalmas } from '../utileria/manos.js';
import { polloEnCharola } from '../utileria/prop_b15.js';
import { conCelular, crearTimbre } from '../utileria/prop_b18.js';
import { subtitulo } from '../utileria/subtitulos.js';
import { golpes, lerp, parpadea, pulso } from '../utileria/vida.js';
import { anclas, sube } from '../utileria/tiempos.js';
const A = anclas('beat_18'); const T = { discute: A('discute'), domingo: A('domingo'), la: A('la'), mires: A('mires'), mirense: A('mírense'), manos: A('manos') };
/** Las dos manos detrás de la espalda, una sobre la otra sin meterse. */
const atras = (p) => { const m = mirarPalmas(p, 1); m.manoD.en[2] -= 0.068; m.manoD.en[1] -= 0.02; return m; };
export default {
  id: 'beat_18',
  actualizar(ctx, t) {
    const C = casa(ctx); const { suegra: s, nuera: n } = C;
    if (t < T.la - 0.05) { // espalda con espalda: cada una escribe a escondidas y suenan los dos
      C.limpio({ pollo: false, ensalada: false, llave: false }); C.plano({ tipo: 'PM', nombre: 'a_escondidas' }); const envia = golpes(t, [0.20, 0.42, 0.64, T.discute + 0.05], 0.18); const suena = sube(t, T.domingo + 0.02, 0.14); const mira = sube(t, T.domingo + 0.16, 0.24); const espia = (a) => sube(t, a, 0.16) * (1 - sube(t, a + 0.34, 0.16)); const e1 = espia(1.36); const e2 = espia(1.74); const ji = 0.010 * Math.sin(t * 26) * sube(t, T.discute + 0.14, 0.1) * (1 - sube(t, T.domingo - 0.1, 0.12)); const vibra = suena * (1 - sube(t, T.domingo + 0.7, 0.2)) * 0.007 * Math.sin(t * 60);
      const ls = { pos: [-0.36, alturaDe(s), -0.42], giro: -0.86 }; const ln = { pos: [0.36, alturaDe(n), -0.42], giro: 0.86 }; const cs = C.tener('celular18s', () => crearCelular({ pantalla: 'mensaje' })); const cn = C.tener('celular18n', () => crearCelular({ pantalla: 'mensaje', color: '#2fa7a0' })); const ms = conCelular(s, cs, ls, { y: 1.88, toca: envia, vibra }); const mn = conCelular(n, cn, ln, { y: 1.96, toca: envia, vibra: -vibra }); for (const c of [cs, cn]) c.alumbrar(0.5 + 0.7 * suena);
      const mal = cara('maldad', { mira: [-0.10, -0.42], abreBoca: 0.02 }); s.posar({ ...ls, inclina: 0.06, cabeza: lerp([0.22 - 0.10 * e1 + ji, 0.02 + 0.34 * e1, 0.05], [0.02, 0.62, 0.04], mira), cara: parpadea(entre({ ...mal, mira: [-0.10 + 0.75 * e1, -0.42 + 0.40 * e1] }, cara('risa_nerviosa', { rubor: 0.3, mira: [0.62, 0] }), mira), t, 1.2), ...ms }); n.posar({ ...ln, inclina: 0.06, cabeza: lerp([0.22 - 0.10 * e2 - ji, -0.02 - 0.34 * e2, -0.05], [0.02, -0.62, -0.04], mira), cara: parpadea(entre({ ...mal, mira: [-0.10 - 0.55 * e2, -0.42 + 0.40 * e2] }, cara('risa_nerviosa', { rubor: 0.3, mira: [-0.62, 0] }), mira), t, 0.3), ...mn }); C.ojos();
      for (const [k, c] of [['timbreS', cs], ['timbreN', cn]]) { const r = C.tener(k, crearTimbre); r.grupo.position.copy(c.grupo.position); r.grupo.position.z += 0.02; r.poner(suena, t); } C.cam([0, 2.36, 3.72 - 0.10 * sube(t, 0, 2.4)], [0, 2.06, -0.2], 44, 3.7, { nitida: 1.1 }); subtitulo('beat_18', t, { y: 1130 }); return;
    }
    if (t < T.mires + 0.26) { // el acusado de siempre, a su altura, con dos caras que lo examinan
      C.limpio({ pollo: false, ensalada: false, llave: false }); C.plano({ tipo: 'PP', nombre: 'acusado' }); const ch = polloEnCharola(C); ch.grupo.position.set(0.92, MESON, 0.82); ch.grupo.rotation.set(0, -0.30, 0); C.apoyados.push(['charola', ch.grupo, [C.cocina]]); const u = t - T.la; const k = sube(t, T.la - 0.05, 0.45); const q = Math.sin(u * 3.4); const c1 = sube(t, T.la + 0.22, 0.32); const c2 = sube(t, T.la + 0.52, 0.32); const ven = sube(t, T.mires - 0.10, 0.20); const olf = 0.012 * Math.sin(t * 21) * (1 - ven);
      const baja = 0.26 + 0.12 * k; const agacha = (p, x) => ({ pos: [x, alturaDe(p) - baja, -0.13], pies: [[x - 0.13, 0.09, -0.16], [x + 0.13, 0.09, -0.16]], rodillas: [[-1, 0.2, 0.3], [1, 0.2, 0.3]], inclina: 0.24, ...atras(p) });
      s.posar({ ...agacha(s, 0.51 + 0.03 * c1), giro: 0.14, cabeza: [-0.04 + 0.08 * c1 - 0.06 * ven + olf * c1, 0.24 + 0.12 * ven, 0.14 + 0.06 * q - 0.10 * ven], cara: parpadea(cara('duda', { mira: [0.28 + 0.25 * ven, -0.42 + 0.44 * ven], enojo: 0.4 * (1 - ven) }), t, 0.5) }); const an = agacha(n, 1.33 - 0.03 * c2); an.pos[1] -= 0.07; n.posar({ ...an, giro: -0.14, cabeza: [-0.04 + 0.08 * c2 - 0.06 * ven - olf * c2, -0.24 - 0.12 * ven, -0.14 + 0.06 * q + 0.10 * ven], cara: parpadea(cara('duda', { mira: [-0.28 - 0.25 * ven, -0.42 + 0.44 * ven], enojo: 0.4 * (1 - ven) }), t, 1.4) }); C.ojos();
      C.cam([0.92, 1.93, 2.74 - 0.14 * sube(t, T.la, 1.4)], [0.92, 1.83, 0.3], 43, 2.2, { nitida: 1.1 }); subtitulo('beat_18', t, { y: 1130 }); return;
    }
    // el mismo sitio y punto de vista del primer fotograma, sin pleito: se miran las palmas y las esconden a la vez
    C.limpio({ enTarja: true, pollo: false, agua: false }); C.plano({ tipo: 'PM', nombre: 'fregadero' }); const alza = sube(t, T.mirense - 0.18, 0.34); const guarda = sube(t, T.manos + 0.02, 0.44); const rie = sube(t, T.manos + 0.10, 0.26); const jaja = rie * 0.014 * Math.sin(t * 24); const vaiven = Math.sin((t - T.mirense - 0.12) * 11) * sube(t, T.mirense + 0.10, 0.12) * (1 - rie); const ojea = pulso(t, 4.62, 0.42);
    const pon = (p) => { const m = mirarPalmas(p, guarda); if (guarda > 0 && guarda < 1) for (const [k, q] of [['manoI', 1], ['manoD', -1]]) m[k].en = new THREE.CatmullRomCurve3([V(...mirarPalmas(p, 0)[k].en), ...(q === (p === n ? -1 : 1) ? [V(q * 0.33, 0.42, 0.27), V(q * 0.365, 0.28, 0), V(q * 0.33, 0.16, -0.30)] : [V(q * 0.44, 0.40, 0.27), V(q * 0.46, 0.26, -0.02), V(q * 0.42, 0.14, -0.31)]), V(...atras(p)[k].en)]).getPoint(guarda).toArray(); if (guarda >= 1) Object.assign(m, atras(p)); else if (guarda > 0) { const g = Math.sin(Math.PI * guarda); for (const [k, q] of [['manoI', 1], ['manoD', -1]]) m[k].dedos = lerp(m[k].dedos, [q * 0.15, -0.55, 0.20], 0.8 * g); } if (alza >= 1) return m; const baja = (q) => ({ loc: true, en: [q * 0.33, 0.12, 0.02], dedos: [0, -1, 0.05], palma: [-q, 0, 0.1], pose: 'relajada', codo: [q * 0.7, -0.6, -0.5] }); const z = (a, b) => ({ ...b, en: lerp(a.en, b.en, alza), dedos: lerp(a.dedos, b.dedos, alza), palma: lerp(a.palma, b.palma, alza) }); return { manoI: z(baja(1), m.manoI), manoD: z(baja(-1), m.manoD) }; };
    const c1 = entre(cara('neutra', { mira: [0, -0.35] }), cara('duda', { mira: [0, -0.48], pena: 0.6 }), alza); s.posar({ pos: C.SUEGRA.pos, giro: 0.10, inclina: 0.05, cabeza: lerp([0.20 + 0.06 * alza - 0.06 * ojea, 0.02 + 0.16 * vaiven + 0.16 * ojea, 0.03], [0.02 + jaja, 0.22, 0.08], rie), cara: entre(c1, cara('risa_nerviosa', { mira: [0.45, 0.02] }), rie), ...pon(s) }); n.posar({ pos: C.NUERA.pos, giro: -0.14, inclina: 0.05, cabeza: lerp([0.22 + 0.06 * alza - 0.06 * ojea, -0.02 + 0.16 * vaiven - 0.16 * ojea, -0.03], [0.02 - jaja, -0.22, -0.08], rie), cara: entre(c1, cara('risa_nerviosa', { mira: [-0.45, 0.02] }), rie), ...pon(n) }); C.ojos();
    const foco = C.camaraGancho(0, C.base.camara); C.cam(C.base.camara.position.toArray(), [0.02, 1.88, 0.20], 45, foco, { nitida: 0.95 }); subtitulo('beat_18', t, { y: 1130 });
  },
};
