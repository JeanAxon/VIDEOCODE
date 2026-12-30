// 13 · «Cenan pan con queso y nadie destapa ni mueve el sartén hasta que enfría.» La cena sencilla, la tentación y el sartén quieto.
import { beat, toma, actua, desvio, foco, suave, golpe, mez, lim, dice } from '../utileria/escena.js';
import { manoEn } from '../utileria/agarres.js';
import { crearEmparedado, crearPlatoBarro, crearTablaPan, GRUESO } from '../utileria/prop_b13.js';

const id = 'beat_13', PARTE = 0.40, DA = [0.58, 1.06], DESTAPA = dice(id, 'destapa'), MUEVE = dice(id, 'mueve'); // PARTE: el crujido del guion
/** Mano que lleva medio emparedado: la sujeta por la orilla de corteza, dedos por debajo y pulgar en el canto, con el corte y el queso a la vista. `en`: centro del corte; `hacia`: ±1, a qué lado del corte crece el pan. */
export const manoMedia = (p, lado, en, giro, afuera) => { const s = lado === 'I' ? 1 : -1, c = Math.cos(giro), n = Math.sin(giro), g = ([x, y, z]) => [x * c + z * n, y, z * c - x * n], atras = g([0, 0, -0.026]); return manoEn(p, lado, [en[0] + afuera[0] * 0.054 + atras[0], en[1] + GRUESO * 0.12, en[2] + afuera[1] * 0.054 + atras[2]], { dedos: g([-s * 0.16, 0.06, 0.98]), palma: g([-s * 0.34, 0.94, -0.06]), q: [0.012, -0.040, 0.088], pose: 'placa', codo: g([s * 0.8, -0.8, -0.2]) }); };

export default beat(id, (C) => {
  const { A, carmen, nieto, W } = C, cara = (n) => A.cara(n), pan = crearEmparedado(), platos = [crearPlatoBarro(), crearPlatoBarro(0.095)], tabla = crearTablaPan(); for (const p of [pan, ...platos, tabla]) A.pieza(p.grupo);
  const Y = C.P.plato[1], silla = (n) => { const s = C.casa.sitio(n); return { en: s.en, giro: s.giro, sienta: s.alto }; };
  const mesa = (t, o = {}) => { C.situar('mesa'); C.preparar({ t, hora: 'azul', centro: 'mesa', sarten: { quema: 1, hervor: 0 }, tapa: { desliza: 1, rendija: 0 }, telefono: false, ver: [pan, ...platos, tabla], sillas: { silla2: 0.1, silla4: 0.1 }, ...o }); platos[0].grupo.position.set(...W(-1.98, Y, -2.36)); platos[1].grupo.position.set(...W(-1.98, Y, -1.84)); tabla.grupo.position.set(...W(-2.05, Y, -2.10)); tabla.grupo.rotation.y = 0; tabla.grupo.position.x = W(-1.86, 0, 0)[0]; };
  /** Coloca una mitad y la hace seguir a la mano ya posada. */
  const sigue = (p, lado, mano, i, en, r) => { const d = desvio(p, lado, mano); pan.poner(i, en.map((v, k) => v + d[k]), r); };
  return { caras: () => [carmen, nieto], planos: [
    [0, { tipo: 'PM' }, (t, u) => { // A: parte el pan y le da la mitad al nieto
      mesa(t); const c4 = silla('silla4'), n2 = silla('silla2'), k = suave(PARTE - 0.12, PARTE + 0.12, u), d = suave(...DA, u), alto = Y + 0.085 + 0.02 * Math.sin(u * 3);
      const iz = mez(W(-1.98 + 0.045 * k, alto, -2.36), W(-1.95, Y + 0.13, -2.04), d), de = W(-1.98 - 0.055 * k, alto, -2.36), mi = manoMedia(carmen, 'I', iz, c4.giro, [1, 0]), md = manoMedia(carmen, 'D', [de[0], de[1] - 0.018, de[2]], c4.giro, [-1, 0]), ma = manoMedia(nieto, 'D', iz, n2.giro, [1, 0]), mn = manoEn(nieto, 'I', W(-2.05, Y + 0.06, -1.74), { dedos: [0.4, -0.1, -0.9], palma: [0, -1, 0], pose: 'apoyada' }), lleg = suave(0.62, 1.04, u);
      ma.en = mez(W(-1.84, Y + 0.10, -1.72), ma.en, lleg);
      actua(carmen, u + 1, { ...c4, cara: cara('tierno'), ve: iz, inclina: 0.10 + 0.32 * d, manoI: mi, manoD: md }, [{ t: 1 + 0.62, d: 0.25, cara: cara('feliz'), ve: nieto }]); actua(nieto, u + 1, { ...n2, cara: cara('esperanza'), ve: iz, inclina: 0.12 + 0.18 * lleg, manoD: ma, manoI: mn }, [{ t: 1 + 0.45, d: 0.25, cara: cara('feliz') }]);
      sigue(carmen, 'I', mi, 1, iz, [0, 0.10 * k, -0.22 * k * (1 - d)]); sigue(carmen, 'D', md, 0, de, [0, -0.10 * k, 0.22 * k]);
      const c = toma(u, [[0, [-0.60, 1.24, -1.62], [-1.94, 1.02, -2.50], 42], [0.62, [-0.55, 1.25, -1.62], [-1.94, 1.02, -2.52], 43], [1.28, [-0.08, 1.34, -1.10], [-1.98, 0.98, -2.04], 52]]); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
    [1.30, { tipo: 'PG' }, (t, u) => { // B: él señala el sartén; ella dice que no con el dedo
      mesa(t); const c4 = silla('silla4'), n2 = silla('silla2'), x = MUEVE - 1.30, w = suave(x - 0.22, x + 0.02, u), o = Math.sin((u - x) * 15) * w, en = W(-1.90, Y + 0.15, -1.72), de = W(-2.03, Y + 0.085, -2.40), mn = manoMedia(nieto, 'D', en, n2.giro, [1, 0]), md = manoMedia(carmen, 'D', de, c4.giro, [-1, 0]);
      const no = manoEn(carmen, 'I', mez(W(-1.80, Y + 0.05, -2.36), W(-1.68 + 0.045 * o, 1.06, -2.36), w), { dedos: mez([-0.3, -0.1, 0.95], [0.34 * o, 1, 0.12], w), palma: mez([0, -1, 0], [-0.25, -0.05, 1], w), q: [0, -0.02, 0.08], pose: w > 0.4 ? 'uno' : 'apoyada' });
      const g = golpe(u, 0.02, 0.26, 0.72, 0.26), seña = manoEn(nieto, 'I', mez(W(-2.10, Y + 0.03, -1.74), W(-2.32, 1.17, -1.80), g), { dedos: mez([-0.1, -0.1, -1], [-0.72, 0.03, -0.69], g), palma: mez([0, -1, 0], [0.25, -0.95, -0.2], g), q: [0, -0.02, 0.08], pose: g > 0.4 ? 'uno' : 'apoyada' });
      actua(nieto, u, { ...n2, cara: cara('feliz'), ve: carmen, inclina: 0.06, manoD: mn, manoI: seña }, [{ t: 0.20, d: 0.25, cara: cara('picaro'), ve: W(C.P.tapaCerrada) }, { t: 1.16, d: 0.25, cara: cara('risa'), ve: carmen }]);
      actua(carmen, u, { ...c4, cara: cara('feliz'), ve: nieto, inclina: 0.05, manoD: md, manoI: no, cabeza: [0, 0.12 * o, 0] }, [{ t: 0.42, d: 0.22, cara: cara('duda'), ve: W(C.P.tapaCerrada) }, { t: x - 0.12, d: 0.25, cara: cara('tierno'), ve: nieto }]);
      sigue(nieto, 'D', mn, 1, en, [0, 0.1, 0.1]); sigue(carmen, 'D', md, 0, de, [0, -0.1, 0.1]);
      const c = toma(u, [[0, [0.40, 1.52, -0.24], [-1.98, 0.98, -2.05], 53], [1.5, [0.26, 1.50, -0.32], [-1.98, 0.99, -2.05], 52]]); C.camaraEn(c.de, c.a, c.fov, [-1.98, 1.0, -2.1]);
    }],
    [2.80, { tipo: 'PG' }, (t, u) => { // C: el sartén tapado, idéntico; detrás comen y ríen, ya de noche
      mesa(t, { hora: 'noche' }); const c4 = silla('silla4'), n2 = silla('silla2'), m1 = golpe(u, 0.10, 0.32, 0.22, 0.30), m2 = golpe(u, 0.72, 0.32, 0.20, 0.30), en = mez(W(-1.96, Y + 0.13, -1.72), W(-1.98, 1.02, -1.62), m1), de = mez(W(-2.02, Y + 0.10, -2.40), W(-1.99, 1.15, -2.56), m2), mn = manoMedia(nieto, 'D', en, n2.giro, [1, 0]), md = manoMedia(carmen, 'D', de, c4.giro, [-1, 0]);
      actua(nieto, u, { ...n2, cara: cara('risa'), ve: carmen, manoD: mn }, [{ t: 0.12, d: 0.2, cara: cara('feliz') }, { t: 0.75, d: 0.3, cara: cara('risa') }]); actua(carmen, u, { ...c4, cara: cara('risa'), ve: nieto, inclina: -0.05, manoD: md }, [{ t: 0.55, d: 0.3, cara: cara('alivio') }, { t: 1.10, d: 0.3, cara: cara('feliz') }]);
      sigue(nieto, 'D', mn, 1, en, [0, 0.1, 0.1]); sigue(carmen, 'D', md, 0, de, [0, -0.1, 0.1]);
      const c = toma(u, [[0, [-5.56, 1.36, -5.06], [-3.90, 1.00, -3.80], 40], [1.6, [-5.48, 1.34, -4.98], [-3.90, 0.99, -3.77], 38]]); C.corte(); C.camaraEn(c.de, c.a, c.fov, [-1.98, 1.0, -2.1]); foco(mez(1.25, 2.6, suave(0.2, 0.8, u)), { zona: 1.3, rango: 4.5, radio: 5 });
    }],
  ] }; void lim; void DESTAPA;
});
