// 17 · Juego serio: se dice al oído. Fuera el pastel y la huella. Él espera con una etiqueta vacía, y el hijo le tapa la boca a tiempo.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, pulso, mezclar } from '../utileria/animar.js';
import { enPie, CARAS } from '../utileria/elenco.js';
import { pellizcar, indiceEn } from '../utileria/agarres.js';
import { V3, mez, lim, malla, tejido, mate, bola } from '../utileria/malla.js';
import * as THREE from 'three';
import { planoCon, construirCon, brillo, COLORES } from '../utileria/actores.js';
import { ventana } from '../utileria/ventana.js';
import { posarEl, PARTIDO, habla } from '../utileria/llamada.js';
import { LADO, CAM_PARTIDA, cuartoRojo } from '../utileria/agenda.js';
import { etiquetaTela, aguja } from '../utileria/etiqueta_cuello.js';
import { posarEn, dice } from '../utileria/acciones_16_19.js';
import { posarConTelefono, PECHO } from '../utileria/elenco.js';
import { indiceIzq } from '../utileria/cuadros_14.js';

const w = palabras('beat_17'); const CALLA = w('primero') + 0.02; const B = [0.0, 1.40, -1.60];
/** Un paño del mismo punto rojo con las dos etiquetas que no sirven, y los hoyitos que dejan. */
function muestra(e) {
  if (e.muestrario) return e.muestrario; const g = e.extra(new THREE.Group()); const lana = tejido('#d2402f', { rx: 9, ry: 9 }); const p = malla(new THREE.PlaneGeometry(1.5, 1.9, 60, 76), lana); p.rotation.x = -Math.PI / 2; const q = p.geometry.attributes.position; for (let i = 0; i < q.count; i += 1) q.setZ(i, 0.012 * Math.sin(q.getX(i) * 6 + q.getY(i) * 2.2) + 0.008 * Math.sin(q.getY(i) * 7)); p.geometry.computeVertexNormals(); g.add(p); g.position.set(...B);
  const oscuro = mate('#7a1f16', { roughness: 1 }); const lugares = [V3(0, 0.034, -0.20), V3(0, 0.034, 0.05)]; for (const l of lugares) for (let i = 0; i < 22; i += 1) { const k = i / 22; const per = k * 2 * (0.30 + 0.20); const [x, z] = per < 0.30 ? [per - 0.15, -0.10] : per < 0.50 ? [0.15, per - 0.40] : per < 0.80 ? [0.65 - per, 0.10] : [-0.15, 0.90 - per]; g.add(bola(0.0045, oscuro, l.x + x, 0.012, l.z + z, 1, 0.4, 1)); }
  const pastel = e.extra(etiquetaTela('pastel', 0.33, 0.22)); const huella = e.extra(etiquetaTela('huella', 0.33, 0.22)); e.muestrario = { g, lugares, pastel, huella }; return e.muestrario;
}
const costura = (e) => e.costura || (e.costura = { vacia: e.extra(etiquetaTela('vacia', 0.30, 0.19), e.gris), aguja: e.extra(aguja(), e.gris) });
export function crear(e) {
  const plano = planoCon(e); const M = e.madre; const H = e.hijo; const O = e.otro;
  /** Él con la etiqueta en blanco en una mano y la aguja en la otra. espera: 0..1 levanta la aguja; cae: se le baja la etiqueta. */
  const conAguja = (t, { espera = 0, cae = 0, cara = {} } = {}) => { cuartoRojo(e); e.suyo.visible = false; const C = costura(e); C.vacia.visible = C.aguja.visible = true;
    posarEl(e, t, { pos: [0, 0], giro: -0.02, inclina: 0.05 * espera + 0.05 * cae, cabeza: [0.06 + 0.10 * cae, 0.04, 0.04 + 0.05 * espera], cara }, { oreja: null, respira: 0.5, manos: () => {
      C.vacia.position.copy(O.torso.localToWorld(V3(0.14, 0.60 - 0.16 * cae, 0.56))); C.vacia.rotation.set(-0.08 - 0.35 * cae, -0.10, -0.05 - 0.25 * cae); C.vacia.updateMatrixWorld(true); const punta = O.torso.localToWorld(V3(-0.16 - 0.08 * espera, 0.62 + 0.16 * espera - 0.06 * cae, 0.56)); C.aguja.position.copy(punta); C.aguja.rotation.set(0.10, 0, 0.75 - 0.35 * espera); C.aguja.updateMatrixWorld(true);
      return { manoI: pellizcar(O, 1, C.vacia.localToWorld(V3(0.135, -0.050, 0)), { dedos: [-0.72, 0.62, 0.15], palma: [-0.35, -0.20, 0.92], codo: [0.9, -1, 0.1] }), manoD: pellizcar(O, -1, C.aguja.localToWorld(V3(0, 0.135, 0)), { dedos: [0.62, 0.72, 0.15], palma: [0.35, -0.20, 0.92], codo: [-0.9, -1, 0.1] }) }; } }); };
  return armarBeat({
    id: 'beat_17', construir: construirCon(e), ambiente: 0.34,
    rotulos: [{ texto: 'NO LA DIGAS|TÚ PRIMERO', de: w('nunca') - 0.04, y: 124, px: 62, ...COLORES.azul }],
    planos: [
      plano({ tipo: 'PP', en: 'Elíjanla' }, (camara, t) => {
        e.lado('dia', { madre: true, hijo: true }); e.bolsa.visible = false; const acerca = sube(t, -0.15, 0.55); const oye = gesto(t, w('en'), 0.30, 0.8); const rie = sube(t, w('persona') + 0.22, 0.36); const j = 0.012 * Math.sin((t - 1.1) * 21) * rie * (1 - sube(t, 1.75, 0.2)); const S = [0.40, enPie(H) - 0.05, -1.62]; const P = [-0.49 + 0.04 * acerca, enPie(M) + 0.035, -1.52];
        posarEn(H, t, { pos: S, giro: -0.10, lado: 0.12 * acerca, inclina: 0.03 + j, cabeza: [0.06 - 0.06 * lim(oye) + j * 2, mez(0.10, -0.06, rie), 0.10 * acerca + 0.04 * rie], cara: mezclar(mezclar({ boca: 0.3, ancho: 0.060, linea: 1, abre: 0.92, ceja: 0.25, mira: [-0.45, -0.10] }, { boca: 0.25, ancho: 0.046, abreBoca: 0.026, abre: 1.20, ceja: 0.95, mira: [-0.10, 0.12], dientes: 0 }, lim(oye)), { ...CARAS.alegre, abreBoca: 0.042, ceja: 0.55, abre: 0.62, abajo: 0.5, mira: [-0.30, -0.05] }, rie) }, { fase: 0.7 }); brillo(H);
        posarEn(M, t, { pos: P, giro: 1.02, inclina: 0.05 * acerca, cabeza: [-0.10, 0.22, 0.02], cara: { boca: 0.30 + 0.3 * rie, ancho: 0.050, abreBoca: 0.004 + dice(t, 0.10, w('y') - 0.05, 0.022), dientes: 0.4, abre: mez(0.85, 0.70, rie), ceja: 0.45, abajo: 0.25, mira: [0.10, 0.10] } }, { manos: () => { const b = M.punto([0, -0.20, 0.36]); return { manoD: { en: [b.x - 0.02, b.y - 0.17, b.z + 0.17], dedos: [0.22, 1, -0.12], palma: [0.25, 0, -1], pose: 'copa', codo: [-0.5, -1, 0.3] }, manoI: { en: H.torso.localToWorld(V3(-0.30, 0.60, 0.14)).toArray(), dedos: [0.8, 0.35, -0.3], palma: [0.2, -0.7, -0.6], pose: 'copa', codo: [0.2, -1, 0.2] } }; } }); brillo(M);
        camara(...viaje(t, [[0, [0.02, 2.44, 1.85], [0.0, 2.24, -1.55], 34], [w('un'), [0.03, 2.46, 1.35], [0.02, 2.28, -1.55], 34]]));
      }),
      plano({ tipo: 'PD', en: 'un' }, (camara, t) => {
        e.lado('dia', { madre: true }); const Q = muestra(e); Q.g.visible = true; M.cabeza.visible = false; const tirones = [w('cumpleaños') + 0.18, w('mascota') + 0.20]; const cosas = [Q.pastel, Q.huella]; let mano = null;
        cosas.forEach((c, i) => { const a = tirones[i]; const tensa = sube(t, a - 0.12, 0.14); const va = lim((t - a) / 0.36); const v = va ** 1.7; const base = V3(...B).add(Q.lugares[i]); c.visible = va < 1; c.position.copy(base).add(V3(0.64 * v, 0.02 * tensa + 0.26 * v, 0.04 * v)); c.rotation.set(-Math.PI / 2, 0.10 * tensa + 0.65 * v, -0.10 * tensa - 0.35 * v); c.updateMatrixWorld(true); const esq = c.localToWorld(V3(0.150, 0.0, 0)); if (i === 0 ? t < tirones[0] + 0.42 : t >= tirones[0] + 0.42) mano = esq; });
        const llega = t < tirones[0] + 0.42 ? sube(t, w('un') - 0.20, 0.34) : sube(t, tirones[0] + 0.42, 0.22);
        posarEn(M, t, { pos: [0.10, enPie(M), -2.30], giro: 0, inclina: 0.22 }, { respira: 0.3, manos: () => ({ manoI: pellizcar(M, 1, mano.clone().add(V3(0.24, 0.12, -0.10).multiplyScalar(1 - llega)), { dedos: [-0.72, -0.45, 0.52], palma: [-0.35, -0.86, -0.30], codo: [0.9, 0.2, -0.2] }) }) });
        camara(...viaje(t, [[w('un') - 0.06, [B[0], B[1] + 1.36, B[2] + 0.42], [B[0] + 0.01, B[1], B[2] - 0.045], 34], [w('Y'), [B[0], B[1] + 1.26, B[2] + 0.38], [B[0] + 0.01, B[1], B[2] - 0.045], 34]]));
      }),
      plano({ tipo: 'PG', en: 'Y' }, (camara, t) => {
        const V = ventana(e); const sale = sube(t, w('digas') + 0.10, 0.44); const espera = sube(t, w('nunca') - 0.10, 0.45);
        if (sale < 1) V.pintar((cam2) => { conAguja(t, { espera, cara: { boca: 0.70, ancho: 0.072, linea: 1 } }); cam2([0.03, 2.02, 4.1], [0.0, 1.94, 0], 34); }, 0.20);
        e.lado('dia', { madre: true, hijo: sale > 0, celular: true }); e.bolsa.visible = false; e.pantalla.reloj(20 + t); const toma = sube(t, w('la') - 0.05, 0.30); const dedo = gesto(t, CALLA - 0.24, 0.30, 0.5); const d = lim(dedo); const cae = sube(t, CALLA + 0.22, 0.40);
        posarConTelefono(M, t, { pos: LADO, giro: 0.26, inclina: 0.03 * toma, cabeza: [0.04 - 0.05 * toma + 0.03 * d, 0.10 + 0.14 * d, 0.03 + 0.03 * cae], cara: mezclar(mezclar({ boca: 0.15, ancho: 0.056, linea: 1, abre: 0.95, ceja: 0.25, mira: [0.25, 0] }, { boca: 0.10, ancho: 0.052, abreBoca: 0.040, abre: 1.05, ceja: 0.55, dientes: 0.6, mira: [0.20, 0.08] }, toma * (1 - d)), { boca: mez(0.0, 0.55, cae), ancho: mez(0.046, 0.066, cae), abreBoca: 0, linea: 1, abre: mez(1.18, 0.92, cae), ceja: mez(0.90, 0.45, cae), mira: [0.45, 0.10] }, d), manoI: PECHO }, { oreja: e.celular, parpadea: [CALLA + 0.45] }); brillo(M);
        if (sale > 0) { const x = mez(1.55, 0.16, sube(t, w('digas') + 0.16, 0.46)); const tip = M.punto([-0.055, -0.225, 0.40]); posarEn(H, t, { pos: [x, enPie(H), -2.05], giro: -0.55, inclina: 0.04, cabeza: [0.12, -0.22, 0.06], cara: { boca: mez(0.10, 0.60, cae), ancho: 0.062, linea: 1, abre: mez(1.08, 0.90, cae), ceja: 0.55, mira: [-0.45, -0.18] } }, { fase: 0.7, manos: () => ({ manoI: indiceIzqEn(H, tip.clone().add(V3(0.34, -0.16, 0.10).multiplyScalar(1 - dedo)), { dedos: [-0.86, 0.40, -0.30], palma: [-0.32, -0.10, -0.94], codo: [0.6, -1, 0.3] }) }) }); brillo(H); }
        const c = camara(...viaje(t, [[w('Y') - 0.06, ...CAM_PARTIDA], [w('digas') + 0.05, ...CAM_PARTIDA], [CALLA + 0.05, [-0.17, 2.36, 1.75], [-0.24, 2.30, -1.9], 34], [w('se'), [-0.17, 2.36, 1.50], [-0.24, 2.30, -1.9], 34]])); if (sale < 1) V.poner(c, { ...PARTIDO, x: PARTIDO.x + 620 * sale, giro: -0.10 - 0.25 * sale });
      }),
      plano({ tipo: 'PM', en: 'se' }, (camara, t) => {
        const cae = sube(t, w('regalas') - 0.02, 0.42); conAguja(t, { espera: 1 - 0.35 * cae, cae, cara: { boca: mez(0.35, -0.70, cae), ancho: mez(0.064, 0.052, cae), linea: 1 } }); camara(...viaje(t, [[w('se') - 0.06, [0.06, 2.16, 5.0], [0.02, 2.06, 0], 34], [w.fin, [0.05, 2.16, 4.5], [0.02, 2.08, 0], 34]]));
      }, { ambiente: 0.20 }),
    ],
  });
}
void pulso; void habla; void indiceEn;
/** Yema del índice izquierdo en un punto del mundo. */
function indiceIzqEn(p, punto, o) { return indiceIzq(p, punto, o); }
