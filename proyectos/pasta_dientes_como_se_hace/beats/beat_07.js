// Beat 7 · El enjuague romano: talla y presume → el espejo lo delata → mira al horizonte y trae una copa → huele, duda y se llena los cachetes.
import { V3, mez, lim } from '@libreria/piezas3d/index.js';
import { palabra, duracionDe, S } from '../utileria/mundo.js';
import { GESTOS, mezclar } from '../utileria/actuaciones.js';
import { epocas, actuar, empuñar, alinear, frotar, crearReflejo, CAIDA, DE_PIE, ALTO } from '../utileria/epocas.js';
import { crearTerraza, crearEspejo, crearCopa, crearVapor } from '../utileria/terraza_romana.js';

const ID = 'beat_07'; const P = (x, n) => palabra(ID, x, n); const FIN = duracionDe(ID);
const T = { mejor: P('mejor'), pero: P('pero'), sonrisa: P('sonrisa'), amarilla: P('amarilla'), entonces: P('Entonces'), copias: P('copias'), pueblo: P('pueblo'), lejano: P('lejano'), te: P('te'), enjuagas: P('enjuagas'), boca: P('boca'), orina: P('orina') };
export const planos = [
  { t: 0, tipo: 'PM_ACCION', de: [[-0.22, 1.66, 2.35], [0, 1.50, 0.12]], a: [[-0.14, 1.65, 1.95], [0, 1.53, 0.14]], fov: 33 },
  { t: T.pero, tipo: 'PP_ESPEJO', de: [[0.12, 1.70, 1.95], [0.15, 1.52, 0.16]], a: [[0.17, 1.69, 1.68], [0.185, 1.55, 0.18]], fov: 33 },
  { t: T.entonces, tipo: 'PG_ESTABLECIMIENTO', de: [[0.35, 1.62, 3.15], [0.05, 1.18, -0.95]], a: [[0.28, 1.58, 2.55], [0.05, 1.22, -0.95]], fov: 34 },
  { t: T.te, tipo: 'PP_EMOCION', de: [[0.22, 1.66, 2.0], [0, 1.52, 0.16]], a: [[0.12, 1.65, 1.55], [0, 1.56, 0.16]], fov: 33 },
];
const CAIDO = { ...GESTOS.susto, boca: -0.75, abreBoca: 0.066, ancho: 0.135, ceja: 0.6, abre: 1.15, arriba: 0.42, pena: 1.0, mira: [0.5, -0.1] };
const IDEA = { ...GESTOS.feliz, ceja: 1.0, abre: 1.15 };
const HUELE = { ...GESTOS.concentrado, boca: -0.35, ceja: 0.2, abre: 0.80, mira: [0, -0.25], pena: 0.5, enojo: 0.3, ancho: 0.080 };
const LLENO = { ...GESTOS.concentrado, boca: -0.15, ladeo: 0, abreBoca: 0, ancho: 0.052, ceja: 1.15, abre: 1.30, mira: [0, 0.05], pena: 0.6, enojo: 0, aprieta: 0.7 };
let espejo; let copa; let vapor; let ref;
export default { id: ID, duracion: FIN, perezoso: true, preparar() { const e = epocas(); e.lugar('terraza', crearTerraza); if (!espejo) { ref = crearReflejo(); espejo = e.llevar(crearEspejo(ref.textura)); copa = e.llevar(crearCopa()); vapor = e.llevar(crearVapor()); } }, actualizar(ctx, t) {
  const e = epocas(); const { m, p } = e; const cam = m.base.camara; const ter = () => e.lugares.terraza.acomodar(cam); let k = 0; while (k < 3 && t >= planos[k + 1].t) k += 1;
  if (k === 0) {
    e.entrar('terraza', 'toga', { pie: true }); m.camara(t, planos, FIN); ter(); const fin = S(t, T.mejor - 0.12, T.mejor + 0.12); const v = Math.sin(t * 19); const gesto = mezclar('frota', { ...GESTOS.sonrisa, ceja: 1.0 }, fin); e.dientes('amarillo', 0.45);
    actuar(p, { patas: DE_PIE, inclina: [0.02, 0.02 * v * (1 - fin)], gira: [-0.02 - 0.08 * fin, 0.05 - 0.05 * v * (1 - fin), 0.05 * v * (1 - fin) - 0.08 * fin], gesto, alza: 0.02 + 0.015 * v * (1 - fin), der: { a: frotar(v), b: { ...frotar(0), punta: [-0.40, -0.12, 0.40], dedos: [0.20, 0.96, 0.05], palma: [0.45, 0, 0.9] }, k: fin }, izq: CAIDA[1] });
    if (fin < 0.5) e.enYema([-0.045 + 0.030 * v, -0.243, 0.352], '#fbfaf6'); e.soplo.poner(lim((t - 0.12) / 1.3), cam, { en: p.enCabeza([0, -0.27, 0.40]).toArray(), dir: [0, -0.03, 0.04], abajo: true, abre: 0.17, tam: 0.018, tonos: ['#ffffff', '#ddd8d0'], sem: 2 }); e.hilera(gesto); m.marcarBoca(true);
  } else if (k === 1) {
    /* girado hacia el espejo que sube con la mano izquierda; el reflejo se dibuja desde el propio espejo */
    const giro = 0.62; e.entrar('terraza', 'toga', { pie: true, giro, en: [-0.10, 0, 0] }); m.camara(t, planos, FIN); ter(); const sube = S(t, T.pero, T.sonrisa - 0.02); const cae = S(t, T.amarilla - 0.08, T.amarilla + 0.22); const gesto = mezclar({ ...GESTOS.sonrisa, mira: [0.15, -0.05] }, { ...CAIDO, mira: [0.15, -0.05] }, cae); e.dientes('amarillo', 1);
    const c = V3(0.055, mez(0.62, 0.985, sube), 0.50); const A = V3(0.10, 0.99, -0.02).normalize(); actuar(p, { patas: DE_PIE, inclina: [0.04 * cae, 0], gira: [0.03 + 0.05 * cae, 0.12, 0.05 * Math.sin(t * 2) + 0.05 * cae], gesto, der: CAIDA[0], izq: empuñar(1, c.toArray(), A.toArray(), [-0.80, 0, -0.45], [0.9, -0.7, 0.1]) }); e.hilera(gesto);
    /* cara del espejo: a medio camino entre sus ojos y la cámara */
    espejo.visible = true; espejo.position.copy(c); p.raiz.updateMatrixWorld(true); const w = p.g.localToWorld(espejo.centro.clone().add(c)); const ojos = p.enCabeza([0, -0.05, 0.30]); const n = ojos.sub(w).normalize().multiplyScalar(0.55).add(cam.position.clone().sub(w).normalize()).normalize(); const nl = n.clone().transformDirection(p.g.matrixWorld.clone().invert()); nl.addScaledVector(A, -nl.dot(A)).normalize(); const x = A.clone().cross(nl); espejo.quaternion.setFromRotationMatrix(cam.matrixWorld.clone().makeBasis(x, A, nl));
    const cara = p.enCabeza([0, -0.13, 0.30]); const dir = p.enCabeza([0.10, -0.10, 1.5]).sub(cara).normalize(); ref.cam.fov = 30; ref.cam.position.copy(cara).addScaledVector(dir, mez(0.86, 0.66, cae)); ref.cam.lookAt(cara); ref.dibujar(m.base, [espejo]); m.marcarBoca(true);
  } else if (k === 2) {
    /* de espaldas en el murete, mano de visera; en «lejano» se vuelve con la copa */
    const vu = S(t, T.lejano - 0.30, T.lejano + 0.18); const giro = Math.PI * (1 - vu) + 0.10; e.entrar('terraza', 'toga', { pie: true, giro, en: [0.05, 0, -0.98] }); m.camara(t, planos, FIN); ter(); const busca = Math.sin((t - T.entonces) * 2.6); const gesto = mezclar(GESTOS.concentrado, { ...IDEA, abreBoca: 0.05 }, vu);
    const visera = { cabeza: true, en: [-0.30, 0.085, 0.36], dedos: [0.92, 0.12, 0.10], palma: [0.05, -0.95, -0.25], codo: [-0.9, 0.1, 0.1], pose: 'apoyada' }; const A = [0.02, 1, 0.02]; const alta = empuñar(1, [0.36, 1.10, 0.27], A, [-0.95, 0, 0.2], [0.8, -0.8, 0.1]); const baja = empuñar(1, [0.26, 0.60, 0.33], A, [-0.95, 0, 0.2], [0.8, -0.7, -0.1]);
    actuar(p, { patas: DE_PIE, inclina: [0.10 * (1 - vu), 0], gira: [-0.04, 0.24 * busca * (1 - vu), -0.06 * vu], gesto, der: { a: visera, b: { en: [-0.34, 0.70, 0.24], dedos: [-0.4, 0.5, 0.75], palma: [0.2, 0.85, -0.4], codo: [-0.8, -0.8, 0], pose: 'relajada' }, k: vu }, izq: { a: baja, b: alta, k: vu, arco: 0.05 } });
    const mano = V3(0.26, 0.60, 0.33).lerp(V3(0.36, 1.10, 0.27), vu); mano.z += 0.05 * Math.sin(Math.PI * vu); mano.x += 0.04 * Math.sin(Math.PI * vu); alinear(copa, mano, A); copa.liquido(1); if (vu > 0.6) { vapor.visible = true; vapor.poner(t, mano.x, mano.y + 0.17, mano.z, 0.18); } if (vu > 0.5) { e.dientes('amarillo', 1); e.hilera(gesto); } m.marcarBoca(vu > 0.6);
  } else {
    e.entrar('terraza', 'toga', { pie: true }); m.camara(t, planos, FIN); ter(); const huele = S(t, T.te, T.te + 0.22); const bebe = S(t, T.enjuagas + 0.12, T.enjuagas + 0.40); const baja = S(t, T.boca - 0.02, T.boca + 0.26); const lleno = S(t, T.boca - 0.10, T.boca + 0.22); const tic = lim((t - T.orina) / 0.10) * (0.5 + 0.5 * Math.sin((t - T.orina) * 46));
    let gesto = mezclar(GESTOS.concentrado, HUELE, huele); gesto = mezclar(gesto, { ...GESTOS.concentrado, boca: 0, abreBoca: 0.045, ancho: 0.070, abre: 0.25, arriba: 0.3, pena: 0.6 }, bebe); gesto = mezclar(gesto, LLENO, lleno); if (lleno > 0.6) { gesto.abreI = mez(1.30, 1.02, tic); gesto.abreD = 1.30; }
    /* la copa va de debajo de la nariz a los labios, inclinada, y baja */
    const giraC = [mez(0.10, -0.16, bebe * (1 - baja)), 0.04, 0.04 + 0.02 * Math.sin(t * 38) * lim((t - T.orina) / 0.1)]; const incl = 0.62 * bebe * (1 - baja); p.cintura.rotation.set(0, 0, 0); p.cabeza.rotation.set(...giraC); const labio = p.enCabeza([0, -0.262, 0.335]); labio.y -= ALTO; const A = V3(0, Math.cos(incl), -Math.sin(incl)); const borde = V3(0, 0.165, 0).applyAxisAngle(V3(1, 0, 0), -incl).add(V3(0, 0, -0.093).applyAxisAngle(V3(1, 0, 0), -incl)); const enBoca = labio.clone().sub(borde).add(V3(0, 0, 0.012)); const nariz = V3(0.02, 0.880, 0.405); const abajo = V3(0.27, 0.74, 0.36); const mano = nariz.clone().lerp(enBoca, bebe).lerp(abajo, baja);
    gesto.mira = [0, Math.max(-0.25, gesto.mira[1])]; actuar(p, { patas: DE_PIE, gira: giraC, gesto, cachetes: lleno * (1 + 0.10 * Math.sin(t * 17)), alza: 0.05 * lleno, der: CAIDA[0], izq: empuñar(1, mano.toArray(), A.toArray(), [-0.75, 0, -0.55], [0.9, -0.7, 0.2]) }); alinear(copa, mano, A); copa.liquido(1 - lleno); if (bebe < 0.5) { vapor.visible = true; vapor.poner(t, mano.x, mano.y + 0.17, mano.z + 0.03, 0.20); } m.marcarBoca(true);
  }
  m.subtitulo(ID, t);
} };
