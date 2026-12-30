// 14 · «Mándaselo a quien te cocina con amor porque también correría por agua.» El nieto envía el video y la abraza; ella sirve agua con la misma jarra y mira a cámara.
import { beat, toma, pasos, actua, acerca, suave, mez, lim, dice } from '../utileria/escena.js';
import { manosJarra, manoEn } from '../utileria/agarres.js';
import { crearChorro } from '../utileria/prop_b14.js';
import { telefonoPropio } from '../utileria/prop_b11.js';
import { crearCelular } from '../utileria/_reuso/lavar_el_pollo/utileria/celular.js';

const id = 'beat_14', ENVIA = 0.36, VIERTE = 0.75, CORRERIA = dice(id, 'correría'), GC = 1.18, GJ = 1.36, CARMEN = [-3.36, -2.36], VASO = [-2.72, -2.34], NIDO = [-3.25, -2.03], GN = 2.15; // VIERTE: el agua del guion

export default beat(id, (C) => {
  const { A, carmen, nieto, W } = C, cara = (n) => A.cara(n), chorro = crearChorro(), T = telefonoPropio(A, crearCelular); A.pieza(chorro.grupo); const Y = C.P.vasos[0][1];
  const lleno = (t) => 0.10 + 0.80 * lim((t - VIERTE - 0.12) / 3.08);
  /** Jarra colocada por su pico: el pico se queda sobre el vaso mientras se inclina. */
  const jarra = (t) => { const k = suave(VIERTE - 0.36, VIERTE + 0.06, t), i = mez(0.16, 0.86 + 0.10 * lleno(t), k), dy = 0.214 * Math.cos(i) - 0.082 * Math.sin(i), dz = 0.214 * Math.sin(i) + 0.082 * Math.cos(i), s = Math.sin(GJ), c = Math.cos(GJ), p = W(VASO[0] - 0.024 * s, Y + mez(0.165, 0.137, k), VASO[1] - 0.024 * c); return { pico: p, en: [p[0] - s * dz, p[1] - dy, p[2] - c * dz], giro: GJ, inclina: i, nivel: mez(0.80, 0.60, lim((t - VIERTE) / 3)), ola: 0.06 * Math.sin(t * 9) * k }; };
  const mesa = (t) => { C.situar('mesa'); const j = jarra(t); C.preparar({ t, hora: 'noche', centro: 'mesa', sarten: { quema: 1, hervor: 0 }, tapa: { desliza: 1, rendija: 0 }, jarra: j, vasos: { agua: [0.86, lleno(t)] }, telefono: false, ver: [chorro, T] }); C.vasos[0].grupo.position.set(...W(-2.50, Y, -2.50)); C.vasos[1].grupo.position.set(...W(VASO[0], Y, VASO[1]));
    chorro.poner({ de: [j.pico[0], j.pico[1] - 0.004, j.pico[2]], a: W(VASO[0] + 0.004, Y + 0.010 + 0.088 * lleno(t), VASO[1]), t, sale: lim((t - VIERTE) / 0.12), grueso: 0.0058 }); return j; };
  /** Carmen sirve con la izquierda y, desde el abrazo, rodea al nieto con la derecha. */
  const sirve = (t, u, k, cuerpo, cambios) => { const q = pasos(carmen, u + 2, [[0, CARMEN, GC], [1, CARMEN, GC]]), m = manosJarra(carmen, C.jarra, GC, { soloAsa: true, asa: 'I' }), b = { ...q, ...cuerpo, ...m }; actua(carmen, u, b, cambios); if (k <= 0) return; const h = manoEn(carmen, 'D', W(-3.254, 0.90, -1.953), { dedos: [0.86, -0.22, 0.28], palma: [0.10, -0.12, -1], q: [0, -0.022, 0.085], pose: 'apoyada', codo: [-0.7, -0.5, 0.7] }); actua(carmen, u, { ...b, manoD: acerca(carmen, 'D', h, k, 0.05) }, cambios); };
  const abraza = (k) => ({ manoI: manoEn(nieto, 'I', W(-3.474, 0.93, -2.32), { dedos: [-0.35, 0.05, -0.94], palma: [0.95, 0, -0.30], q: [0, -0.022, 0.085], pose: 'apoyada', codo: [-1, -0.3, 0.3] }), manoD: manoEn(nieto, 'D', W(-3.232, 0.92, -2.283), { dedos: [0.45, 0.08, -0.89], palma: [-0.89, 0, -0.45], q: [0, -0.022, 0.085], pose: 'apoyada', codo: [0.9, -0.5, 0.4] }), k });
  return { caras: () => [carmen, nieto], planos: [
    [0, { tipo: 'PM' }, (t, u) => { // A: toca «enviar», deja el teléfono y la abraza mientras ella sirve
      mesa(t); const q = pasos(nieto, u, [[0.80, [-3.32, -1.90], 1.25], [1.22, NIDO, GN], [4, NIDO, GN]]), baja = suave(0.55, 0.86, u), k = suave(0.92, 1.38, u), en = mez(W(-2.98, 0.815, -1.79), W(-2.945, Y + 0.0065, -1.83), baja); T.grupo.position.set(...en); T.grupo.rotation.set(-Math.PI / 2 + 0.45 * (1 - baja), 1.25 + Math.PI, 0, 'YXZ'); T.grupo.updateMatrixWorld(true);
      const pal = manoEn(nieto, 'I', [en[0] - 0.012, en[1] - 0.007, en[2] - 0.01], { dedos: [0.92, 0.06, 0.38], palma: [0, 1, 0], q: [0, -0.024, 0.082], pose: 'apoyada' }), lado = manoEn(nieto, 'I', [en[0] - 0.05, en[1] + 0.035, en[2] - 0.02], { dedos: [0.9, -0.3, 0.3], palma: [0, -1, -0.2], pose: 'relajada' }), pica = 0.030 * (1 - suave(ENVIA - 0.14, ENVIA, u) + suave(ENVIA + 0.05, ENVIA + 0.2, u)), dedo = A.aprieta(nieto, 'D', [en[0] + 0.006, en[1] + 0.008 + pica, en[2] + 0.004], { giro: 1.25, dedos: [0.35, -0.75, 0.55], palma: [0.2, -0.6, -0.8] }), a = abraza(k);
      const b = { ...q, cara: cara('feliz'), ve: k > 0 ? carmen : en, inclina: 0.06 + 0.04 * k, cabeza: [0, 0, 0.10 * k] }; let mI = mez3(pal, lado, suave(0.70, 0.86, u)), mD = dedo; if (u > 0.5) { actua(nieto, u + 1, { ...b, manoI: mI, manoD: dedo }); mD = acerca(nieto, 'D', a.manoD, suave(0.62, 1.30, u), 0.02); if (k > 0) { const r = 0.30 * Math.sin(Math.PI * k); mI = acerca(nieto, 'I', { ...a.manoI, en: [a.manoI.en[0] - r, a.manoI.en[1], a.manoI.en[2] + r] }, k, 0.03); } } // la izquierda rodea a Carmen por fuera, no la atraviesa
      actua(nieto, u + 1, { ...b, manoI: mI, manoD: mD }, [{ t: 2.15, d: 0.3, cara: cara('tierno') }]);
      sirve(t, u, suave(0.95, 1.45, u), { cara: cara('tierno'), ve: C.vasos[1], inclina: 0.10 + 0.05 * k, cabeza: [0.04 * k, 0, -0.26 * k] }, [{ t: 0.95, d: 0.3, cara: cara('feliz'), ve: nieto }]);
      const c = toma(u, [[0, [-1.16, 1.50, -1.06], [-3.10, 0.92, -2.19], 50], [1.90, [-1.24, 1.49, -1.11], [-3.10, 0.93, -2.20], 49]]); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
    [1.90, { tipo: 'PM' }, (t, u) => { // B: más cerca, sin soltar el abrazo; mira la jarra, alza una ceja y mira a la cámara
      mesa(t); const q = pasos(nieto, u + 2, [[0, NIDO, GN], [1, NIDO, GN]]), a = abraza(1), y = CORRERIA - 1.90; T.grupo.position.set(...W(-2.945, Y + 0.0065, -1.83)); T.grupo.rotation.set(-Math.PI / 2, 1.25 + Math.PI, 0, 'YXZ');
      actua(nieto, u + 1, { ...q, cara: cara('tierno'), ve: carmen, inclina: 0.10, cabeza: [0, 0, 0.10], manoI: a.manoI, manoD: a.manoD }, [{ t: 1 + y + 0.35, d: 0.3, cara: cara('feliz'), ve: 'camara', inclina: 0.19 }]);
      sirve(t, u + 2, 1, { cara: cara('feliz'), ve: nieto, inclina: 0.15, cabeza: [0.04, 0, -0.26] }, [{ t: 2.12, d: 0.25, cara: A.cara('tierno', 0, { cejaI: 0.75, cejaD: -0.10, ladeo: 0.25 }), ve: C.jarra }, { t: 2 + y + 0.30, d: 0.28, cara: cara('tierno'), ve: 'camara' }, { t: 2 + y + 0.66, d: 0.3, cara: cara('feliz') }]);
      const c = toma(u, [[0, [-1.36, 1.44, -1.24], [-3.10, 1.10, -2.23], 46], [2.03, [-1.46, 1.43, -1.30], [-3.10, 1.11, -2.23], 45]]); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
  ] };
  function mez3(a, b, k) { return k <= 0 ? a : k >= 1 ? b : { ...b, en: mez(a.en, b.en, k), dedos: mez(a.dedos, b.dedos, k), palma: mez(a.palma, b.palma, k), pose: k > 0.5 ? b.pose : a.pose }; }
});
