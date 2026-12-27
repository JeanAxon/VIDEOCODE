// Beat 02 · «El novio se puso rojo…» · él: de la vergüenza a la dignidad · ella no lo cree.
import { armarBeat } from '../utileria/montaje.js';
import { cena, montarEn, TODOS } from '../utileria/mundo.js';
import { posarFamilia, apoyo, MESA, V3 } from '../utileria/familia.js';
import { GESTO, SUEGRA_QUIETA } from '../utileria/gestos.js';
import { escribirCon, ofrecerPluma, pellizcar } from '../utileria/agarres.js';
import { camaraNovio, sujetaHoja, MANO_ESCRIBE } from '../utileria/planos_cuenta.js';
import { actua, parpadea, golpe, sube, gesto, mez, camaraEntre, recorre, manoEntre, redacta, manoQueEscribe } from '../utileria/movimiento.js';

/* 1 · el rojo sube y él traga saliva */
function seSonroja(e, camara, t) {
  e.solo(...TODOS); const T = GESTO.tragaSaliva;
  const novio = parpadea(t, actua(t, { giro: 0, cabeza: [0.02, -0.02, 0], cara: { ceja: 0.75, pena: 0.3, boca: -0.25, ancho: 0.045, abre: 1.04, abreBoca: 0.02, mira: [0, -0.02] } }, [0.50, 0.40, { cabeza: [0.06, -0.06, 0.02], cara: { ...T.cara, abre: 0.95, mira: [-0.10, -0.10] } }], [0.92, 0.22, { cabeza: [0.15, -0.09, 0.03], cara: { ...T.cara, boca: -0.85, ancho: 0.038, abre: 0.66, mira: [0.15, -0.30] } }], [1.16, 0.24, T]), 0.40);
  posarFamilia(e, t, { rubor: 0.90 + 0.10 * sube(t, 0.15, 1.05), novio, suegra: SUEGRA_QUIETA }); const z = 0.10 * sube(t, 0, 2.2); camara([0.10, 2.02, 1.18 - z], [0.0, 1.90, -0.8], 30);
}

/* 2 · la mano se abre, el tenedor cae, pega en el borde del plato y queda en el mantel */
const SUELTA = 2.36; const PEGA = 2.70;
const LLEVA = { dedos: [0.30, -0.42, 0.86], palma: [0.35, -0.90, -0.10], codo: [-0.9, -0.5, -0.2], asoma: 0.150 };
function sueltaElTenedor(e, camara, t) {
  e.solo('hija', 'cuarto', 'sillas', 'tenedor', 'novio'); e.platos.children[3].visible = false; e.servilletas.visible = false; e.vasos.children.forEach((o, i) => { o.visible = i !== 0 && i !== 1 && i < 6; });
  // el tenedor se agarra como la pluma: su «punta» son los dientes
  const cojo = { visible: true, poner: (punta, cola) => { const d = V3(...(cola.toArray?.() || cola)).normalize().negate(); e.tenedor.position.set(...(punta.toArray?.() || punta)).addScaledVector(d, -0.215); e.tenedor.quaternion.setFromUnitVectors(V3(0, 0, 1), d); } };
  const lleva = (s) => escribirCon(e.hija, -1, cojo, [-0.775, MESA + 0.215 + 0.025 * sube(s, 1.9, 0.35), -0.20], LLEVA);
  const abierta = { en: [-0.98, MESA + 0.40, -0.52], dedos: [0.35, -0.05, 1], palma: [0.35, -1, 0.1], pose: 'abierta', codo: [-0.9, -0.5, -0.2] };
  const m0 = lleva(Math.min(t, SUELTA)); const manoD = manoEntre(m0, abierta, sube(t, SUELTA - 0.05, 0.24), [0, 0.03, -0.02]); const suelto = [e.tenedor.position.toArray(), e.tenedor.quaternion.clone()];
  const G = GESTO.incredula; const hija = parpadea(t, actua(t, { lado: 0, giro: 0.12, inclina: 0.03, cabeza: [0.06, -0.10, 0.02], cara: { ceja: 0.25, abre: 0.92, boca: -0.1, ancho: 0.044, mira: [-0.25, -0.05] } }, [2.10, 0.30, { ...G, inclina: -0.03, cara: { ...G.cara, abreBoca: 0.070, mira: [0.10, -0.02] } }], [2.50, 0.22, { cara: { ...G.cara, mira: [0.10, -0.12] } }], [2.72, 0.24, { cabeza: [0.10, 0.02, 0.05], cara: { ...G.cara, abreBoca: 0.060, mira: [0.12, -0.42] } }], [3.04, 0.26, { cabeza: [-0.02, 0.22, 0.03], cara: { ...G.cara, pena: 0.7, abreBoca: 0.05, mira: [0.35, 0.0] } }]), 3.0);
  posarFamilia(e, t, { rubor: 0.95, hija: { ...hija, manoD, manoI: { en: [-0.42, MESA + 0.052, -0.72], dedos: [-0.18, 0.03, 0.9], palma: [0, -1, 0], pose: 'apoyada', codo: [0.8, -0.7, -0.3] } } });
  if (t < SUELTA) lleva(t); else recorre(e.tenedor, t, [[SUELTA, ...suelto], [2.60, [-0.80, MESA + 0.265, -0.20], [0.75, 0.55, 0.35], 'cae'], [PEGA, [-0.785, MESA + 0.088, -0.175], [0.30, 0.75, 0.25], 'recta'], [2.83, [-0.765, MESA + 0.160, -0.10], [-0.30, 1.05, -0.5], 'sube'], [2.97, [-0.745, MESA + 0.016, -0.03], [0.02, 1.30, 0], 'cae'], [3.04, [-0.742, MESA + 0.034, -0.025], [-0.06, 1.35, 0.1], 'sube'], [3.11, [-0.740, MESA + 0.014, -0.02], [0, 1.38, 0], 'cae']]);
  const s = 0.010 * golpe(t, PEGA, 0.30, 12); const z = 0.12 * sube(t, 1.9, 1.5); camara([-0.62, 1.62 + s, 1.80 - z], [-0.79, 1.60 + s, -0.8], 34);
}

/* 3 · respira, se endereza, pide la pluma con la palma abierta y el hermano se la acuesta encima */
const PASA = 5.12; const PALMA = [0.29, 1.46, -0.40];
const DOY = { codo: [-0.2, -1, 0.3], estira: 1, asoma: 0.105 };
function leDaLaPluma(e, camara, t) {
  e.solo(...TODOS, 'pluma'); const G = GESTO.digno;
  const palma = { en: PALMA, dedos: [0.25, 0.10, 1], palma: [-0.10, 1, 0.05], pose: 'abierta', codo: [0.5, -1, -0.3] }; const canto = { en: [0.33, 1.34, -0.50], dedos: [0.12, 0.05, 1], palma: [-1, 0.05, 0.05], pose: 'relajada', codo: [0.7, -0.9, -0.3] }; // la toma por el extremo del clip, como un lápiz al revés: el cuerpo de la pluma queda a la vista
  let T1 = null; const alReves = { visible: true, poner: (x, c) => { const d = V3(...(c.toArray?.() || c)).normalize(); e.pluma.poner(V3(...(x.toArray?.() || x)).addScaledVector(d, e.pluma.largo), d.clone().negate()); T1 = [e.pluma.position.clone(), e.pluma.quaternion.clone()]; } };
  const suya = escribirCon(e.novio, 1, alReves, [0.20, 1.46, -0.24], { dedos: [-0.55, 0.05, 0.80], palma: [-0.35, -0.90, 0.10], codo: [0.7, -1, -0.2], asoma: 0.09 }); const deCanto = { ...canto, en: [0.27, 1.49, -0.47], dedos: [-0.25, 0.10, 0.95] };
  const mano = (s) => actua(s, { manoI: apoyo(0, 1) }, [3.98, 0.26, { manoI: canto }], [4.20, 0.30, { manoI: palma }], [PASA - 0.02, 0.14, { manoI: deCanto }], [PASA + 0.08, 0.16, { manoI: suya }]).manoI;
  const da = (s) => { const llega = sube(s, 4.16, 0.66); const baja = sube(s, 4.93, 0.18); const x = [0, 1, 2].map((i) => mez(mez([0.68, 1.02, -0.62][i], [0.27, 1.535, -0.27][i], llega), [0.262, 1.498, -0.285][i], baja) + (i === 1 ? 0.11 * Math.sin(Math.PI * llega) : 0)); return ofrecerPluma(e.hermano, -1, e.pluma, x, { ...DOY, cola: [0.80, mez(0.58, 0.40, baja), 0.06], hacia: [-0.4, 0.2, 0.6] }); };
  let m = da(Math.min(t, PASA)); e.pluma.visible = t > 4.24; if (t > PASA) { const v = sube(t, PASA, 0.24); e.pluma.position.lerp(T1[0], v); e.pluma.quaternion.slerp(T1[1], v); e.pluma.updateMatrixWorld(true); m = manoEntre({ ...m, estira: 1 }, { en: [0.70, 1.47, -0.42], dedos: [-0.45, -0.1, 0.8], palma: [-0.2, -1, 0], pose: 'relajada', codo: [-0.2, -1, 0.3] }, sube(t, PASA + 0.02, 0.36), [0.04, 0.05, 0]); }
  const novio = parpadea(t, actua(t, { giro: 0.02, inclina: 0.13, lado: 0, cabeza: [0.24, -0.06, 0.04], cara: { ...GESTO.tragaSaliva.cara, abre: 0.55, mira: [0, -0.42] } }, [3.42, 0.48, { inclina: -0.05, cabeza: [-0.06, 0.02, 0], cara: { ...G.cara, abre: 0.92, abreBoca: 0.012 } }, { modo: 'suave' }], [3.98, 0.34, { giro: 0.12, inclina: -0.03, cabeza: [0.04, 0.42, 0.02], cara: { ...G.cara, ceja: 0.35, mira: [0.25, 0.02] } }], [4.45, 0.3, { cara: { ...G.cara, mira: [0.22, -0.10] } }], [5.14, 0.26, { cabeza: [0.09, 0.36, 0.02], cara: { ...G.cara, boca: 0.45, mira: [0.20, -0.02] } }]), 3.72, 4.42);
  const hermano = actua(t, { giro: -0.22, inclina: 0.02, cabeza: [0.10, -0.30, -0.03], cara: { ...GESTO.penaAjena.cara, mira: [-0.25, -0.05] } }, [4.10, 0.34, { cabeza: [0.16, -0.22, -0.04], cara: { ...GESTO.ayuda.cara, mira: [-0.05, -0.30] } }], [4.48, 0.34, GESTO.ayuda], [5.16, 0.24, { cabeza: [0.02, -0.42, -0.06], cara: { ...GESTO.ayuda.cara, boca: 0.8, mira: [-0.24, 0.02] } }]);
  posarFamilia(e, t, { rubor: 0.95 - 0.60 * sube(t, 3.45, 0.9), novio: { ...novio, manoI: mano(t) }, hermano: { ...hermano, manoD: m }, suegra: SUEGRA_QUIETA });
  camara(...camaraEntre(t, 3.36, 1.0, [[0.16, 1.94, 2.15], [0.10, 1.80, -0.8], 34], [[0.42, 2.02, 2.55], [0.38, 1.78, -0.8], 34]));
}

/* 4 · desdobla la servilleta y la pluma toca el papel */
const P = { texto: 'P', x: -0.43, y: 0.29, alto: 0.135, an: 0.76, de: 6.12, a: 6.43 };
const AGARRA = { dedos: [-0.20, -0.30, 0.92], palma: [0.10, -1, -0.25], codo: [1, -0.5, -0.2], estira: 1.5 };
function laPlumaToca(e, camara, t) {
  e.solo(...TODOS, 'pluma', 'hoja'); e.despejar(); e.tenedor.visible = false; e.vasos.children[0].visible = e.vasos.children[1].visible = false; e.platos.children[0].position.x -= 0.10;
  const angulo = (s) => 2.85 * (1 - sube(s, 5.50, 0.52)) + 0.10 * Math.max(0, golpe(s, 6.0, 0.3, 3)); const libre = 5.80; const pinza = (s) => { e.ponerHoja({ x: -0.22, giro: Math.PI + 0.10, dobla: angulo(s) }); return pellizcar(e.novio, 1, e.hoja.punto(-0.30, 0.49), AGARRA); };
  let manoI = pinza(Math.min(t, libre)); e.ponerHoja({ x: -0.22, giro: Math.PI + 0.10, dobla: angulo(t) }); if (t > libre) manoI = manoEntre(manoI, sujetaHoja(e), sube(t, libre, 0.34), [0.05, 0.04, 0]);
  const punta = redacta(e.hoja, t, [P]); const manoD = manoQueEscribe(e.novio, e, t, punta, { ...MANO_ESCRIBE, dedos: [0.15, -0.42, 0.90], palma: [0.45, -0.85, -0.25], codo: [-1, -0.6, -0.3], estira: 1.35 }, { antes: [0.62, -0.30, 0.10], llega: [5.66, 0.46], luego: [0.36, -0.04, 0.02], sale: [6.44, 0.46] });
  posarFamilia(e, t, { suegra: SUEGRA_QUIETA, novio: { inclina: 0.16, giro: 0, ...GESTO.digno, manoD, manoI } }); const z = sube(t, 5.9, 0.9); camaraNovio(e, camara, { fov: 49 - 3 * z, x: -0.20, mira: [-0.22, MESA + 0.06, 0.04] });
}

export const beat02 = armarBeat({
  id: 'beat_02', ambiente: 0.34, construir: (ctx, { grupo }) => ({ grupo, ...cena(), suelto: grupo }),
  planos: [
    { tipo: 'PP', en: 'El', cuadros: [['02a', 'se_pone_rojo', 1.4]], montar: montarEn(seSonroja) },
    { tipo: 'PD', en: 'hija', cuadros: [['02b', 'suelta_el_tenedor', 2.6]], montar: montarEn(sueltaElTenedor) },
    { tipo: 'PM', en: 'Entonces', cuadros: [['02c', 'le_da_la_pluma', 4.9]], montar: montarEn(leDaLaPluma) },
    { tipo: 'CEN', en: 'cuenta', cuadros: [['02d', 'la_pluma_toca_el_papel', 6.6]], montar: montarEn(laPlumaToca) },
  ],
});
