// Beat 5 · Polvo de piedra: el mismo gesto, ahora de lino → suben las pirámides → mortero desde arriba → se talla y presume.
import { suave } from '@libreria/piezas3d/index.js';
import { palabra, duracionDe, S } from '../utileria/mundo.js';
import { GESTOS, mezclar } from '../utileria/actuaciones.js';
import { epocas, actuar, empuñar, alinear, frotar, RODILLA } from '../utileria/epocas.js';
import { crearPatio, crearMazo, MORTERO } from '../utileria/patio_egipcio.js';

const ID = 'beat_05'; const P = (x, n) => palabra(ID, x, n); const FIN = duracionDe(ID);
const T = { despues: P('después'), vives: P('vives'), junto: P('junto'), pir: P('pirámides'), mueles: P('Mueles'), cascara: P('cáscara'), huevo: P('huevo'), piedra: P('piedra'), volc: P('volcánica'), tallas: P('tallas'), dientes: P('dientes') };
export const planos = [
  { t: 0, tipo: 'PG_ESTABLECIMIENTO', de: [[0.60, 1.26, 2.05], [0, 1.16, 0.14]], a: [[0.62, 1.42, 4.05], [0, 1.27, 0]], fov: 34 },
  { t: T.mueles, tipo: 'CENITAL', de: [[0.03, 2.02, 1.14], [0.0, 0.74, 0.625]], a: [[0.03, 1.90, 1.09], [0.0, 0.74, 0.615]], fov: 34 },
  { t: T.tallas, tipo: 'PP_EMOCION', de: [[-0.16, 1.30, 1.95], [0, 1.17, 0.14]], a: [[-0.10, 1.29, 1.62], [0, 1.20, 0.14]], fov: 33 },
];
const PRESUME = { ...GESTOS.sonrisa, ceja: 1.0 };
let mazo;
export default { id: ID, duracion: FIN, perezoso: true, preparar() { const e = epocas(); e.lugar('patio', crearPatio); if (!mazo) mazo = e.llevar(crearMazo()); }, actualizar(ctx, t) {
  const e = epocas(); const { m, p } = e; const patio = e.lugares.patio; e.entrar('patio', 'lino'); const cam = m.base.camara; const i = m.camara(t, planos, FIN);
  let gesto = GESTOS.sonrisa; let boca = true;
  if (i === 0) {
    /* deja de frotarse, se sacude la arena del hombro y señala las pirámides */
    const ds = S(t, T.despues - 0.55, T.despues - 0.05); const sen = S(t, T.vives + 0.25, T.junto + 0.25); const v = Math.sin(t * 21); const sac = Math.sin((t - T.despues) * 17) * ds * (1 - sen);
    const hombro = { en: [-0.02 + 0.03 * sac, 1.045 + 0.018 * sac, 0.255], dedos: [0.86, 0.12, -0.38], palma: [0.10, -0.80, -0.55], codo: [-0.9, -0.5, 0.3], pose: 'relajada' }; const senala = { tipo: 'indice', punta: [-0.60, 1.30 + 0.015 * Math.sin(t * 9), 0.16], dedos: [-0.72, 0.62, -0.28], palma: [0.45, 0.20, 0.87], codo: [-0.5, -0.9, 0.1] };
    gesto = sen > 0 ? mezclar('feliz', PRESUME, sen) : mezclar('frota', { ...GESTOS.feliz, mira: [0.30, -0.20] }, ds);
    actuar(p, { inclina: [0.02, 0.03 * sen], gira: [0.02 + 0.05 * ds * (1 - sen), 0.02 * v * (1 - ds) + 0.38 * ds * (1 - sen) - 0.16 * sen, 0.05 * ds - 0.10 * sen], gesto, alza: 0.02 * ds, der: sen > 0 ? { a: hombro, b: senala, k: sen, arco: 0.16 } : { a: frotar(v), b: hombro, k: ds, arco: 0.10 }, izq: RODILLA[1] });
    e.migas.poner(t, T.despues - 0.05, T.vives + 0.25, [0.24, 1.00, 0.12], ['#e9b04a', '#fff0c0', '#d99a3a'], { ancho: 0.06, sale: [0.18, 0.35, 0.30], tam: 1.3, tinta: false });
    patio.acomodar(cam, { sube: [S(t, T.pir - 0.55, T.pir + 0.05), S(t, T.pir - 0.32, T.pir + 0.25), S(t, T.pir - 0.10, T.pir + 0.42)] });
    e.soplo2.cortina(0.80 * (1 - S(t, -0.10, 0.36)), cam, ['#f6dda0', '#e6b963'], 0.55);
  } else if (i === 1) {
    boca = false; const baja = S(t, T.huevo - 0.30, T.huevo + 0.02); const golpea = t > T.huevo ? 1 : 0; const giro = (t - T.huevo) * 13; const sube = Math.sin(Math.PI * S(t, T.piedra - 0.22, T.piedra + 0.34)); const r = 0.034 * golpea;
    const punta = [MORTERO.x + 0.03 + r * Math.cos(giro), MORTERO.y + 0.066 + 0.16 * (1 - baja) + 0.11 * sube, MORTERO.z - 0.010 + r * Math.sin(giro)]; const A = [-0.22, 0.95, -0.24]; const L = Math.hypot(...A); const q = punta.map((x, k) => x + (A[k] / L) * 0.20);
    actuar(p, { inclina: [0.24, 0], gira: [0.42, 0, 0], gesto: GESTOS.concentrado, der: empuñar(0, q, A, [0.92, 0.1, 0.35], [-0.9, -0.3, -0.2]), izq: { en: [0.315, 0.775, 0.44], dedos: [-0.55, -0.12, 0.82], palma: [-0.10, -1, -0.1], codo: [0.9, -0.2, -0.1], pose: 'apoyada' } }); alinear(mazo, [q[0] - 0.022, q[1], q[2] - 0.006], A); /* el mango entra en el hueco de la palma */
    patio.acomodar(cam, { conMesa: true }); patio.moler({ cae: S(t, T.mueles - 0.05, T.cascara + 0.32) , rompe: S(t, T.huevo - 0.02, T.huevo + 0.26), piedra: S(t, T.piedra - 0.30, T.piedra + 0.02), muele: S(t, T.volc - 0.12, T.volc + 0.50), v: golpea ? giro * 0.5 : 0 });
    e.soplo2.poner(S(t, T.huevo - 0.02, T.huevo + 0.40), cam, { en: [MORTERO.x, MORTERO.y + 0.15, MORTERO.z], abre: 0.15, tam: 0.020, tonos: ['#fffaf0', '#e8dcc4'], sem: 3 }); e.soplo.poner((t - T.volc + 0.10) / 0.95, cam, { en: [MORTERO.x, MORTERO.y + 0.16, MORTERO.z], dir: [0, 0.08, 0.02], abre: 0.20, tam: 0.021, tonos: ['#dedadb', '#b4b0b5'], sem: 8 });
  } else {
    const v = Math.sin((t - T.tallas) * 24); const fin = S(t, T.dientes - 0.05, T.dientes + 0.16); gesto = mezclar('frota', PRESUME, fin);
    actuar(p, { inclina: [0.04, 0], gira: [-0.03 + 0.015 * v * (1 - fin), 0.05 - 0.04 * v * (1 - fin), -0.10 * fin], gesto, alza: 0.02, der: { a: frotar(v), b: { ...frotar(0, 1), punta: [-0.36, -0.10, 0.42], dedos: [0.18, 0.96, 0.10], palma: [0.30, -0.05, 0.95] }, k: fin, arco: 0.05 }, izq: RODILLA[1] });
    if (fin < 0.5) e.enYema([-0.045 + 0.030 * v, -0.243, 0.352], '#c9c5c8');
    const b = p.enCabeza([0, -0.25, 0.40]); e.soplo.poner((t - T.tallas - 0.05) / 1.0, cam, { en: b.toArray(), dir: [0.02, 0.03, 0.05], abre: 0.22, abajo: true, tam: 0.026, tonos: ['#e2dfe0', '#b9b5ba'], sem: 5 });
    patio.acomodar(cam); const c = S(t, FIN - 0.30, FIN); if (c > 0) e.soplo2.cortina(suave(c), cam, ['#dedadb', '#b9b5ba'], -0.4);
  }
  if (i !== 1) e.hilera(gesto); m.marcarBoca(boca); m.subtitulo(ID, t);
} };
