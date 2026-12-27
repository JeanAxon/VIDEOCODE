// Beat 4 · Otro hoyo: el hueso rebota en el tapón → se pudre el vecino → sonríe y se frota → la cámara lo rodea y entra arena.
import { mez, suave, V3 } from '@libreria/piezas3d/index.js';
import { mundo, palabra, duracionDe, S } from '../utileria/mundo.js';
import { GESTOS, mezclar } from '../utileria/actuaciones.js';
import { PASO } from '../utileria/diente_gigante.js';

const ID = 'beat_04'; const P = (x, n) => palabra(ID, x, n); const FIN = duracionDe(ID);
const T = { tapon: P('tapón'), aguanta: P('aguanta'), pero: P('pero'), pudriendo: P('pudriendo'), lado: P('lado'), te: P('Te'), limpiar: P('limpiarlos'), antes: P('antes'), otro: P('otro') };
export const planos = [
  { t: 0, tipo: 'DETALLE_HEROE', de: [[-1.0, 4.4, 5.6], [0.05, 0.85, 0.1]], a: [[-0.8, 4.3, 5.5], [0.05, 0.85, 0.1]], fov: 40 },
  { t: T.pero, tipo: 'TRAVELLING_LATERAL', de: [[-0.8, 4.3, 5.5], [0.05, 0.85, 0.1]], a: [[PASO + 0.5, 4.5, 4.7], [PASO + 0.02, 0.72, 0.12]], fov: 40 },
  { t: T.te, tipo: 'PM_ACCION', de: [[0.12, 1.30, 2.75], [0, 1.10, 0.12]], a: [[0.10, 1.29, 2.35], [0, 1.14, 0.14]], fov: 33 },
  { t: T.antes, tipo: 'ORBITA_REVELACION', de: [[0.10, 1.29, 2.35], [0, 1.14, 0.14]], fov: 33 },
];
export default { id: ID, duracion: FIN, preparar() { mundo(); }, actualizar(ctx, t) {
  const m = mundo(); const B = m.boca; let i = 0; while (i < 3 && t >= planos[i + 1].t) i += 1; let sac = 0;
  if (i < 2) {
    m.lugar('boca'); B.malo.poner({ hoyo: 1, podrido: 0 }); B.ponerTapon(1); B.ponerFibras([1, 1, 1], 1);
    /* dos golpes: en «tapón» y en «aguanta»; el segundo sale despedido */
    const g = [T.tapon, T.aguanta]; const alto = (q) => { if (q < g[0]) return mez(0, 2.4, suave((g[0] - q) / 0.30) ** 1.2); if (q < g[1]) return 1.1 * Math.sin(Math.PI * ((q - g[0]) / (g[1] - g[0]))); return 7 * (q - g[1]) + 2 * (q - g[1]) ** 2; }; const a = alto(t); B.hueso.visible = a < 6; B.hueso.position.set(0.05 + 0.10 * a, 1.36 + a, 0.32 + 0.12 * a); B.hueso.rotation.set(0.30, 0.3, -0.42 - (t > g[1] ? (t - g[1]) * 2.2 : 0));
    for (const q of g) { const s = t - q; if (s >= 0 && s < 0.26) { m.haciaCamara(m.golpeBoca, V3(0.0, 1.25, 0.6), 0.9 + s * 2.6); B.malo.position.y = -0.05 * (1 - s / 0.26); sac = 0.06 * (1 - s / 0.26); } }
    B.vecino.poner({ hoyo: S(t, T.lado - 0.24, T.lado + 0.28), podrido: 1, mancha: 1.0 * S(t, T.pudriendo - 0.18, T.lado - 0.10) * (1 + 0.04 * Math.sin(t * 16)) }); if (t > T.lado) B.vecino.rotation.z = 0.02 * Math.sin(t * 40) * Math.max(0, 1 - (t - T.lado) / 0.4);
    m.camara(t, planos, FIN, sac);
  } else {
    m.lugar('bosque'); const r = S(t, T.antes, FIN - 0.05); const fro = S(t, T.limpiar - 0.20, T.limpiar + 0.02); const v = Math.sin((t - T.limpiar) * 21); const ras = i === 3 ? 1 : fro;
    m.p.raiz.rotation.y = r * 2.55; const gesto = mezclar('sonrisa', 'frota', fro); const lado = 0.030 * v * ras;
    m.p.posar({ inclina: [0.03, 0], gira: [-0.05 + 0.012 * v * fro, 0.05 - 0.03 * v * fro, 0.05 * Math.sin(t * 3)], gesto, alza: 0.02 * fro, der: { cabeza: true, tipo: 'indice', punta: [-0.045 + lado - 0.34 * (1 - fro), -0.238 - 0.30 * (1 - fro), 0.345 + 0.10 * (1 - fro)], dedos: [0.80, 0.34, -0.42], palma: [0.25, -0.62, -0.72], codo: [-0.9, -0.6, 0.2] }, izq: {} });
    m.dienteTapado.visible = true; m.dienteTapado.position.set(0.083, -0.241 - gesto.abreBoca * 0.40, m.p.cab.zCara(0.083, -0.25) - 0.026);
    m.camara(t, planos, FIN); if (i === 3) { const a = mez(0.043, 2.86, r); const R = mez(2.21, 1.95, r); const c = m.base.rigCamara; const y = mez(1.29, 1.24, r); c.posicion.set(Math.sin(a) * R, y, 0.14 + Math.cos(a) * R); const o = V3(0, 1.14, 0.14).applyAxisAngle(V3(0, 1, 0), 0); c.objetivo.copy(o); c.aplicar(); m.base.camara.updateMatrixWorld(true); }
    m.bosque.acomodar(i === 3 ? 'giro' : 'sentado', t, m.base.camara, { arenaK: S(t, T.antes + 0.35, T.otro + 0.15) });
  }
  m.marcarBoca(i > 1); m.subtitulo(ID, t);
} };
