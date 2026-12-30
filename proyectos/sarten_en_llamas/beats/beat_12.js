// 12 · «El fuego de Carmen se queda sin aire y se apaga en silencio.» La raya naranja de la otra puerta es ahora la rendija de la tapa; se estrecha, azulea y muere.
import { beat, toma, pasos, actua, acerca, suave, mez, lim } from '../utileria/escena.js';
import { manoTapa } from '../utileria/agarres.js';
import { crearHilosHumo } from '../utileria/prop_b12.js';

const APAGA = 2.30, SITIO = [-4.17, -4.07], G = -2.10;
/** Lo que queda de vida: busca salida, se encoge, azulea y se apaga. */
const vida = (t) => (t < 1.4 ? 1 : 1 - suave(1.4, APAGA, t)) * (0.86 + 0.14 * Math.sin(t * 9) + 0.10 * Math.sin(t * 23)), azul = (t) => suave(1.48, 1.68, t);

export default beat('beat_12', (C) => {
  const { A, carmen, nieto, W } = C, cara = (n) => A.cara(n), hilos = crearHilosHumo(); A.pieza(hilos.grupo);
  const escena = (t, o = {}) => { const v = lim(vida(t)); C.preparar({ ver: [hilos], t, hora: 'azul', personas: ['carmen'], sarten: { quema: 1, hervor: 0 }, brillo: 1.2, tapa: { desliza: 1, rendija: 0.9 * (1 - suave(1.45, 2.30, t)), puesta: true }, ...o, fuego: { intensidad: 0.65 * v, rendija: 0.85 * v, asoman: v < 0.04 ? 0 : 0.35 * v, azul: azul(t), humo: 0 } }); const T = C.tapa.grupo.position; hilos.poner({ centro: T.toArray(), y: T.y - 0.004, t, nace: 1.95, viento: o.viento, k: (o.hilo ?? 1) * suave(1.95, 2.25, t) * (1 - 0.55 * suave(3.0, 3.8, t)) }); };
  const agarra = (u, extra) => { const q = pasos(carmen, u, [[-2, SITIO, G], [-1, SITIO, G]]), b = { ...q, cara: cara('determinado'), ve: C.aceite(), inclina: 0.21, cabeza: [-0.10, 0, 0], ...extra }; actua(carmen, u + 2, b); return { b, m: manoTapa(carmen, C.tapa, { hacia: q.giro + 0.10 - C.tapa.grupo.rotation.y }) }; };
  return { caras: () => [carmen, nieto], planos: [
    [0, { tipo: 'PD' }, (t, u) => { // A: las lenguas buscan salida por el canto
      C.situar(); escena(t); const { b, m } = agarra(u); actua(carmen, u + 2, { ...b, manoD: m }); C.enguantar();
      const c = toma(u, [[0, [-4.06, 1.075, -4.98], [-4.62, 1.005, -4.40], 26], [1.22, [-4.02, 1.13, -5.02], [-4.64, 1.045, -4.36], 34]], { pulso: 0.002 }); C.camaraEn(c.de, c.a, c.fov);
    }],
    [1.22, { tipo: 'PD' }, (t, u) => { // B: pegados al canto; naranja, azul, nada, y un hilo de humo gris
      C.situar(); escena(t); const { b, m } = agarra(u); actua(carmen, u + 2, { ...b, manoD: m }); C.enguantar();
      const c = toma(u, [[0, [-4.30, 1.055, -4.88], [-4.62, 1.005, -4.44], 27], [1.20, [-4.27, 1.095, -4.98], [-4.645, 1.050, -4.45], 38]], { pulso: 0.002 }); C.camaraEn(c.de, c.a, c.fov);
    }],
    [2.42, { tipo: 'PM' }, (t, u) => { // C: ya sin fuego, luz de casa en la cara; se endereza, baja la manopla y el nieto se asoma
      C.situar(); escena(t, { hilo: 1.5, viento: [-0.02, 0.10], personas: ['carmen', 'nieto'], naranja: { en: W(-4.95, 1.75, -4.75), fuerza: 0.9, tono: '#fff0dc' } }); const k = suave(0.10, 0.62, u), s = 1 - suave(0.42, 1.02, u), extra = { inclina: mez(0.21, -0.02, k), cabeza: mez([-0.10, 0, 0], [0.10, 0, 0], k) }, { b, m } = agarra(u, extra), cambia = [{ t: 2.35, d: 0.35, cara: cara('calma') }, { t: 2.95, d: 0.35, cara: cara('alivio') }];
      actua(carmen, u + 2, b, cambia); actua(carmen, u + 2, { ...b, ...(s > 0.001 && { manoD: acerca(carmen, 'D', m, s, 0.05) }) }, cambia); C.enguantar();
      A.camina(nieto, u, { de: C.piso([0.72, -1.12]), a: C.piso([-0.42, -1.30]), t0: 0.15, t1: 1.15, ritmo: 'normal', giro1: -1.9 }, [[0, cara('preocupado')], [1.0, cara('sorpresa')]]);
      const c = toma(u, [[0, [-5.62, 1.40, -4.72], [-4.06, 1.27, -4.03], 42], [1.5, [-5.66, 1.42, -4.74], [-4.06, 1.30, -3.97], 44]]); C.corte(); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
  ] };
});
