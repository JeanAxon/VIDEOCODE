// Beat 2 · Una piedra afilada: cenital que cae → el hoyo → raspa con la piedra → saca lo podrido.
import { mez, suave, azar, V3 } from '@libreria/piezas3d/index.js';
import { mundo, palabra, duracionDe, S } from '../utileria/mundo.js';
import { GESTOS, mezclar } from '../utileria/actuaciones.js';
import { rodar } from './beat_01.js';

const ID = 'beat_02'; const P = (x, n) => palabra(ID, x, n); const FIN = duracionDe(ID); const CAIDA = duracionDe('beat_01') - palabra('beat_01', 'cabeza');
const T = { trece: P('trece'), tienes: P('tienes'), hoyo: P('hoyo'), entonces: P('Entonces'), raspas: P('raspas'), piedra: P('piedra'), sacar: P('sacar'), podrido: P('podrido') };
export const planos = [
  { t: 0, tipo: 'CENITAL_REMATE', de: [[0.10, 5.3, -0.25], [0.10, 0, -0.53]], a: [[0.0, 1.55, -1.02], [0.0, 0.42, -1.27]], fov: 43 },
  { t: T.tienes, tipo: 'DETALLE_HEROE', de: [[-0.6, 6.0, 8.6], [0.1, 0.8, 0]], a: [[-0.35, 4.6, 5.3], [0.04, 0.62, 0.12]], fov: 40 },
  { t: T.entonces, tipo: 'PM_ACCION', de: [[1.25, 1.30, 2.75], [-0.02, 0.98, 0.18]], a: [[1.10, 1.30, 2.35], [-0.02, 1.02, 0.18]], fov: 35 },
  { t: T.sacar - 0.06, tipo: 'DETALLE_HEROE', de: [[1.7, 4.7, 5.9], [0.05, 0.75, 0.1]], a: [[1.3, 4.6, 5.3], [0.05, 0.75, 0.1]], fov: 40 },
];
export default { id: ID, duracion: FIN, preparar() { mundo(); }, actualizar(ctx, t) {
  const m = mundo(); const B = m.boca; let i = 0; while (i < 3 && t >= planos[i + 1].t) i += 1; let sac = 0;
  if (i === 0) {
    m.lugar('bosque'); m.tumbar(1, t + 6, mezclar('grito', { ...GESTOS.grito, abreBoca: 0.20, ancho: 0.125 }, S(t, 0.9, T.tienes))); rodar(m, CAIDA + t); m.polvareda((CAIDA + t - 0.13) / 0.62, 0, -0.72);
    if (t >= T.trece - 0.22) { m.rotulo.textContent = 'hace 13 000 años'; const k = S(t, T.trece - 0.22, T.trece); m.rotulo.style.transform = `translateY(${mez(-60, 0, k)}px) scale(${mez(0.7, 1, k)})`; m.rotulo.style.opacity = k; }
  } else if (i === 2) {
    m.lugar('bosque'); const r = S(t, T.entonces, T.raspas - 0.05); const golpes = [T.raspas, T.raspas + 0.32, T.piedra, T.piedra + 0.28]; let emp = 0; let dol = 0; for (const g of golpes) { emp += Math.exp(-(((t - g - 0.10) / 0.075) ** 2)); dol += Math.max(0, 1 - Math.abs(t - g - 0.16) / 0.2); } dol = Math.min(1, dol);
    /* la punta raspa el diente de atrás por delante de la lengua; el puño cierra la piedra con el pulgar encima */
    const gesto = mezclar(mezclar('concentrado', 'raspa', S(t, T.entonces + 0.1, T.raspas - 0.1)), { ...GESTOS.raspa, abreD: 0.25, pena: 0.9, ceja: 0.4 }, dol * 0.9); const lejos = 1 - r; const zd = m.p.cab.zCara(0.083, -0.25) - 0.026; const yd = -0.241 - gesto.abreBoca * 0.40;
    const D = V3(0.62, 0.34, -0.70).normalize(); const punta = V3(0.083, yd + 0.014, zd + 0.016).addScaledVector(D, -0.030 * (1 - emp) * r - 0.40 * lejos); punta.y -= 0.12 * lejos; const palma = V3(0.30, 0.10, 0.95).addScaledVector(D, -D.dot(V3(0.30, 0.10, 0.95))).normalize(); const puño = punta.clone().addScaledVector(D, -0.335);
    m.p.posar({ inclina: [0.05 - 0.07 * dol, 0.02], gira: [-0.13 - 0.05 * dol, 0.10 + 0.015 * Math.sin(t * 50) * dol, 0.12], gesto, arrugas: dol > 0.4, alza: 0.03 * dol, pieAlza: 0.03 + 0.15 * dol,
      der: { cabeza: true, tipo: 'puño', pose: AGARRA_PIEDRA, punta: puño.toArray(), dedos: palma.clone().cross(D).toArray(), palma: palma.toArray(), codo: [-0.7, -1, -0.1] }, izq: { en: [0.225, 0.675, 0.300], pose: dol > 0.5 ? 'copa' : 'apoyada' } });
    m.dienteTapado.visible = gesto.abreBoca > 0.05; m.dienteTapado.modo('caries'); m.lengua.material.visible = false; /* recogida hacia atrás: que nada rojo toque la punta */ m.dienteTapado.position.set(0.083, yd, zd);
    const inv = m.p.g.matrixWorld.clone().invert(); const a = m.p.enCabeza(puño.clone().addScaledVector(palma, -0.034).toArray()).applyMatrix4(inv); const b = m.p.enCabeza(punta.toArray()).applyMatrix4(inv); m.piedra.visible = true; m.piedra.position.copy(b); m.piedra.quaternion.setFromUnitVectors(V3(0, 1, 0), a.clone().sub(b).normalize()); sac = 0.006 * dol;
  } else {
    m.lugar('boca');
    if (i === 1) { const h = suave((t - T.hoyo + 0.10) / 0.42); B.malo.poner({ hoyo: h * (1 + 0.10 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - T.hoyo - 0.25) / 0.3)))), podrido: 1, mancha: 0.75 * S(t, T.tienes + 0.05, T.hoyo) }); sac = 0.05 * Math.max(0, 1 - Math.abs(t - T.hoyo - 0.1) / 0.25); } else {
      const s = t - T.sacar; const sale = S(t, T.podrido - 0.10, T.podrido + 0.10); const cava = S(t, T.sacar - 0.06, T.sacar + 0.12); const mueve = Math.sin(s * 17) * (1 - sale); B.malo.poner({ hoyo: 1, podrido: 1 - S(t, T.podrido - 0.05, T.podrido + 0.28), mancha: 0 });
      B.piedra.visible = true; B.piedra.position.set(0.02 + 0.14 * mueve + 0.7 * sale, mez(1.9, 0.34 + 0.10 * Math.cos(s * 17), cava) + 1.5 * sale, 0.27); B.piedra.rotation.set(0.32, 0, -0.52 + 0.10 * mueve - 0.25 * sale); B.malo.rotation.z = 0.012 * mueve;
      B.virutas.forEach((v, n) => { const t0 = n === 0 ? T.podrido - 0.04 : T.sacar + 0.10 + n * 0.050; const q = t - t0; v.visible = q > 0; if (q <= 0) return; const dir = n === 0 ? [-1.0, 3.5, 1.5] : [-1.9 + 1.8 * azar(n), 2.6 + 1.4 * azar(n + 9), 1.0 + 1.6 * azar(n + 4)]; v.position.set(HX + dir[0] * q, 0.95 + dir[1] * q - 3.6 * q * q, 0.3 + dir[2] * q); const e = n === 0 ? 0.36 : 1.5 + 0.7 * azar(n + 2); v.scale.setScalar(e * Math.min(1, q * 14)); v.rotation.set(q * 7 + n, q * 5, q * 9); });
    }
  }
  m.camara(t, planos, FIN, sac); if (i % 2 === 0) m.bosque.acomodar(i === 0 ? 'cenital' : 'sentado', t, m.base.camara); m.marcarBoca(i === 2); m.subtitulo(ID, t);
} };
const HX = -0.05;
/* los cuatro dedos se cierran sobre la piedra y el pulgar la aprieta por delante, a la vista */
const AGARRA_PIEDRA = { d: [[0.80, 0.85, 0.75, 0.06], [0.84, 0.85, 0.75, 0.0], [0.84, 0.87, 0.76, -0.05], [0.80, 0.88, 0.76, -0.12]], p: [[0.62, -0.68, 0.30], [0.72, -0.55, 0.44]] };
