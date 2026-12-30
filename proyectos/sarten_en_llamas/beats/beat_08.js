// 08 · «Al aceite prendido nunca le eches agua. La jarra entera se lo habría lanzado a la cara.» Lo real, en color; lo que habría pasado, en azul y congelado.
import { beat, toma, ABRAZO, CARAS, pasos, conJarra, enJarra, suave, golpe, mez, dice, lim } from '../utileria/escena.js';
import { crearNube, crearVeloAzul } from '../utileria/prop_b08.js';
import { crearChorro } from '../utileria/prop_b14.js';

const id = 'beat_08', QUEMA = { quema: 1, hervor: 0.6 }, NUNCA = dice(id, 'nunca'), AGUA = dice(id, 'agua'), VAPOR = 2.77, QUIETA = 4.22, VUELVE = 4.60, O = Math.PI / 2; // VAPOR: el siseo del guion
const crece = (t) => 0.62 * (1 - Math.exp(-Math.max(0, t - VAPOR) / 0.20)) + 0.38 * suave(3.15, QUIETA, t), vuelve = (t) => suave(VUELVE, VUELVE + 0.36, t);
/** Segundo de los remolinos: corre, se frena hasta pararse y al final va hacia atrás. */
const reloj = (t) => (t < 3.7 ? t : 3.7 + 0.21 * (1 - Math.exp(-(t - 3.7) / 0.21))) - 0.9 * vuelve(t);

export default beat(id, (C) => {
  const { A, carmen, W } = C, cara = (n) => (n === 'alarma' ? CARAS(A).alarma : A.cara(n)), nube = crearNube(), velo = crearVeloAzul(), hebras = [0, 1, 2].map(() => crearChorro()); for (const p of [nube, velo, ...hebras]) A.pieza(p.grupo);
  const pose = (t, k = crece(t) * (1 - vuelve(t))) => nube.poner({ en: C.aceite(), hacia: [0.27, 0.05], k, abre: suave(2.95, 3.95, t) * (1 - vuelve(t)), t: reloj(t), gotas: 0.42 * (1 - Math.exp(-Math.max(0, Math.min(t, QUIETA) - VAPOR) / 0.55)) * (1 - vuelve(t)) });
  return { caras: () => [carmen], rotulo: [[NUNCA, 2.34, 'NUNCA<br>AGUA']], planos: [
    [0, { tipo: 'PM' }, (t, u) => { // A: aleja la jarra del fuego y niega; en «agua» el color se enfría
      C.situar(); const q = pasos(carmen, u, [[0.10, [-3.66, -4.18], -0.32], [0.62, [-3.60, -4.12], 0.36], [3, [-3.60, -4.12], 0.36]]), f = suave(AGUA - 0.02, AGUA + 0.42, t), n = t < NUNCA ? 0 : Math.sin((t - NUNCA) * 8.6) * golpe(t, NUNCA, 0.12, 0.62, 0.30), j = { ...ABRAZO, y: ABRAZO.y - 0.03 * suave(0.2, 0.7, u), ola: 0.35 * Math.cos(u * 12) * Math.exp(-u * 1.8) };
      C.preparar({ t, fuego: { intensidad: 0.92, humo: 0.35 }, sarten: QUEMA, estufa: 1, personas: ['carmen'], brillo: 1.2, ver: [velo] }); velo.poner(f);
      conJarra(u, q, j, { cara: cara('duda'), ve: enJarra(q, j, 0.12, 0.02), inclina: 0.03, cabeza: [0.02, 0.30 * n, 0] }, [{ t: 0.48, d: 0.30, cara: cara('alarma'), ve: 'camara' }, { t: AGUA - 0.05, d: 0.25, cara: cara('susto'), ve: C.aceite() }]);
      const c = toma(u, [[0, [-3.02, 1.46, -2.52], [-3.84, 1.36, -4.2], 45], [2.36, [-3.04, 1.45, -2.80], [-3.80, 1.37, -4.2], 43]]); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
    [2.36, { tipo: 'PD' }, (t, u) => { // B: imaginado; la jarra se vacía, el agua desaparece y revienta en vapor
      C.situar(); const i = mez(0.72, 1.42, suave(0, 0.42, u)), giro = -O + 0.28, pico = W(-4.52, 1.36, -4.29), dy = 0.214 * Math.cos(i) - 0.082 * Math.sin(i), dz = 0.214 * Math.sin(i) + 0.082 * Math.cos(i), en = [pico[0] - Math.sin(giro) * dz, pico[1] - dy, pico[2] - Math.cos(giro) * dz], ac = C.aceite();
      C.preparar({ t: t, fuego: { intensidad: 0.95, salto: 0.6 * suave(VAPOR, VAPOR + 0.15, t), humo: 0.1 }, sarten: QUEMA, estufa: 1, personas: [], ver: [velo, nube, ...hebras], brillo: 1.4, jarra: { en, giro, inclina: i, nivel: mez(1, 0.42, suave(0.1, 0.95, u)), ola: 0.3 * Math.sin(u * 15) * Math.exp(-u * 2) } }); velo.poner(1); pose(t);
      hebras.forEach((h, n) => { const l = [0, 0.011, -0.012][n]; h.poner({ de: [pico[0] + 0.022, pico[1] + 0.016, pico[2] - 0.006 + l], a: [ac[0] - 0.010 + [0, 0.030, -0.034][n], ac[1], ac[2] + l * 3.4], t, sale: lim((u - 0.03 - 0.03 * n) / 0.27) ** 1.3, grueso: [0.0125, 0.0070, 0.0058][n], rompe: 1, fase: n * 2.1 }); });
      const c = toma(u, [[0, [-3.92, 1.36, -3.42], [-4.66, 1.19, -4.32], 44], [0.95, [-3.84, 1.40, -3.34], [-4.64, 1.26, -4.32], 47]], { golpe: 0.8 * golpe(t, VAPOR, 0.04, 0.08, 0.35) }); C.camaraEn(c.de, c.a, c.fov);
    }],
    [3.28, { tipo: 'PM' }, (t, u) => { // C: la nube sube hacia ella y se para a medio metro; todo retrocede y la jarra sigue llena
      C.situar(); const v = vuelve(t), q = pasos(carmen, t - VUELVE, [[-9, [-3.66, -4.18], -1.28], [0.06, [-3.66, -4.18], -1.28], [0.44, [-3.66, -4.18], -0.30], [3, [-3.66, -4.18], -0.30]]), j = { ...ABRAZO, ola: 0.10 * Math.sin(t * 16) * (1 - v) }, arde = suave(3.3, 3.9, t) * (1 - v);
      C.preparar({ t: reloj(t), fuego: { intensidad: 0.95, salto: 0.5 * (1 - v), humo: 0.1 }, sarten: QUEMA, estufa: 1, personas: ['carmen'], ver: [velo, nube], brillo: 1.2, naranja: { en: W(-4.10, 1.30, -4.02), fuerza: 1.5 * arde } }); velo.poner(1 - suave(VUELVE + 0.05, VUELVE + 0.42, t)); pose(t);
      conJarra(u, q, j, { cara: cara('susto'), ve: W(-4.30, 1.42, -4.26), inclina: -0.10 * suave(0, 0.5, u) + 0.12 * v }, [{ t: VUELVE - 3.28 + 0.12, d: 0.22, cara: cara('alarma'), ve: enJarra(q, j, 0.12, 0.02) }]);
      const c = toma(u, [[0, [-5.94, 1.30, -3.40], [-4.28, 1.33, -4.24], 48], [1.25, [-5.80, 1.38, -3.04], [-4.15, 1.36, -4.24], 47], [1.82, [-5.72, 1.38, -3.00], [-3.98, 1.34, -4.22], 42]]); C.corte(); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
  ] };
});
