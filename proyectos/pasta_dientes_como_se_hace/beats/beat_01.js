// Beat 1 · El mordisco: general → mordisco → la cara se congela → cristal y rayo → cenital, derribado.
import { mez, suave, V3 } from '@libreria/piezas3d/index.js';
import { mundo, palabra, duracionDe, S } from '../utileria/mundo.js';
import { GESTOS, mezclar } from '../utileria/actuaciones.js';

const ID = 'beat_01'; const P = (x, n) => palabra(ID, x, n); const FIN = duracionDe(ID);
const T = { cav: P('cavernícola'), muerde: P('muerdes'), acabas: P('acabas'), cazar: P('cazar'), pero: P('Pero'), dolor: P('dolor'), atraviesa: P('atraviesa'), hasta: P('hasta'), cabeza: P('cabeza') };
export const planos = [
  { t: 0, tipo: 'PG_ESTABLECIMIENTO', de: [[0.36, 1.10, 4.75], [-0.26, 0.79, 0]], a: [[0.28, 1.06, 4.30], [-0.22, 0.82, 0]], fov: 35 },
  { t: T.muerde - 0.12, tipo: 'PM_ACCION', de: [[2.0, 1.36, 2.1], [-0.06, 1.10, 0.14]], a: [[1.55, 1.34, 2.0], [-0.09, 1.12, 0.16]], fov: 35 },
  { t: T.pero, tipo: 'PP_EMOCION', de: [[0.25, 1.30, 2.45], [0.02, 1.20, 0.12]], a: [[0.18, 1.24, 1.90], [0.02, 1.21, 0.16]], fov: 31 },
  { t: T.atraviesa, tipo: 'ORBITA_REVELACION', de: [[1.75, 1.32, 1.25], [0.02, 1.24, 0.17]], a: [[1.50, 1.29, 1.10], [0.02, 1.26, 0.17]], fov: 30 },
  { t: T.cabeza, tipo: 'CENITAL_REMATE', de: [[0.10, 5.0, -0.25], [0.10, 0, -0.53]], a: [[0.10, 5.3, -0.25], [0.10, 0, -0.53]], fov: 43 },
];

function actuar(p, t, mano) { // antojo → mordisco → gusto → latigazo → dolor
  const sube = S(t, 0.50, T.muerde - 0.02); const baja = S(t, T.acabas - 0.26, T.acabas + 0.18); const golpe = S(t, T.pero, T.pero + 0.14); const duele = S(t, T.dolor - 0.16, T.dolor + 0.14); const tiemble = duele * (0.006 * Math.sin(t * 47) + 0.004 * Math.sin(t * 71)); const late = duele * Math.max(0, Math.sin((t - T.dolor) * 7.2)) ** 3;
  const abre = 0.155 * S(t, T.cav + 0.18, T.muerde) * (1 - S(t, T.muerde + 0.18, T.muerde + 0.32)); const mastica = S(t, T.acabas - 0.12, T.acabas + 0.06) * (1 - golpe); const m = Math.sin((t - T.acabas) * 11.5); const tira = S(t, T.muerde + 0.40, T.muerde + 0.66) * (1 - baja);
  const feliz = { ...GESTOS.feliz, boca: 0.85 * (1 - S(t, 0.7, T.muerde)) + mastica * 0.65, abreBoca: abre + mastica * 0.016 * Math.max(0, m), ladeo: mastica * 0.35 * Math.sin((t - T.acabas) * 5.75), ceja: 0.45 - 0.4 * mastica, abre: mez(1.05, 0.62, Math.max(tira, mastica * 0.9)), abajo: 0.25 + 0.35 * mastica, mira: [-0.22 * (1 - sube) - 0.02, -0.10 * (1 - mastica)] };
  const g = mezclar(mezclar(feliz, 'susto', golpe), { ...GESTOS.dolor, abreBoca: 0.098 + 0.02 * late, abreD: 0.62 - 0.5 * late }, duele); const respira = 0.008 * Math.sin(t * 2.4);
  p.posar({
    inclina: [mez(mez(0.04 + 0.10 * sube * (1 - baja), -0.16, golpe * (1 - duele)), 0.26 + 0.03 * late, duele) + respira + tiemble, mez(0, -0.10, duele)],
    gira: [mez(-0.02 + 0.03 * mastica - 0.16 * tira, -0.10, golpe) + 0.20 * duele + 0.03 * late, mez(-0.10 * (1 - sube), 0.05, golpe) + tiemble * 2, mez(0.02 * mastica * m, -0.27, duele) + tiemble],
    gesto: g, arrugas: duele > 0.5, alza: 0.05 * duele + 0.02 * golpe + 0.012 * late, pieAlza: 0.13 * golpe * (1 - S(t, T.dolor + 0.15, T.dolor + 0.45)) + 0.02 * late,
    pierna: { boca: sube * (1 - baja), lejos: 0.03 * tira, G: [mez(mez(-0.36, -0.13, sube), -0.33, golpe), mez(mez(mez(0.66, 0.84, S(t, 0, 0.35)), 0.74, sube), 0.80, golpe) + 0.012 * Math.sin(t * 3), mez(0.34, 0.37, sube)], A: [mez(-0.22, -0.30, golpe), 0.95, mez(0.18, 0.45, golpe)], F: [mez(0.35, mez(0.85, -0.55, baja), sube * (1 - golpe)), 0, 1], mordida: t > T.muerde + 0.32 },
    izq: { mejilla: S(t, T.dolor - 0.34, T.dolor) * mano },
  });
}

export default { id: ID, duracion: FIN, preparar() { mundo(); }, actualizar(ctx, t) {
  const m = mundo(); m.lugar('bosque'); const cen = t >= T.cabeza; const rx = t >= T.atraviesa && !cen;
  if (cen) {
    const cae = suave((t - T.cabeza) / 0.17); const reb = cae < 1 ? cae : 1 - 0.10 * Math.sin(Math.PI * Math.min(1, (t - T.cabeza - 0.17) / 0.16)); m.tumbar(reb, t, mezclar('susto', 'grito', S(t, T.cabeza, T.cabeza + 0.2)));
    rodar(m, t - T.cabeza); m.polvareda((t - T.cabeza - 0.13) / 0.62, 0, -0.72);
  } else actuar(m.p, t, rx ? 0 : 1);
  if (rx) m.cristal(S(t, T.atraviesa + 0.16, T.cabeza - 0.10), t);
  const sac = t > T.pero && t < T.pero + 0.44 ? 0.03 * (1 - (t - T.pero) / 0.44) : cen && t > T.cabeza + 0.15 ? 0.05 * Math.max(0, 1 - (t - T.cabeza - 0.15) / 0.3) : 0;
  m.camara(t, planos, FIN, sac); m.bosque.acomodar(cen ? 'cenital' : 'sentado', t, m.base.camara, { moscaT: t > T.cav && t < T.muerde ? (t - T.cav) / 0.8 : -1 });
  if (rx && t > T.hasta) m.haciaCamara(m.golpe, m.p.enCabeza([0, 0.10, 0.02]), 0.9 + 0.12 * Math.sin(t * 24));
  m.marcarBoca(!rx && !cen); m.subtitulo(ID, t);
} };
/** La pierna mordida rueda lejos de la mano. s: segundos desde la caída. */
export function rodar(m, s) { const k = 1 - (1 - Math.min(1, s / 1.1)) ** 3; const o = m.piernaSuelta; o.visible = true; const x = mez(0.52, 0.86, k); const alto = 0.10 + 0.5 * Math.max(0, 1 - s / 0.18); o.position.set(x, alto, mez(-0.98, -0.42, k)); o.rotation.set(0, 0, 0); o.rotateOnWorldAxis(V3(0, 1, 0), 0); o.quaternion.setFromAxisAngle(V3(1, 0, 0), -Math.PI / 2); o.rotateY(mez(-4.2, 0.35, k)); o.rotateOnWorldAxis(V3(0, 1, 0), mez(0.9, -0.5, k)); }
