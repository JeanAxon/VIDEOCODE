// Beat 01 · «No te cases con ese bajito…» · él: humillación · ella: miedo disfrazado de enojo.
import { armarBeat } from '../utileria/montaje.js';
import { cena, montarEn, TODOS } from '../utileria/mundo.js';
import { posarFamilia, dedoHacia, V3, MESA, EMOCION, VERGUENZA } from '../utileria/familia.js';
import { POSES_MANO } from '../utileria/mano.js';
import { GESTO } from '../utileria/gestos.js';
import { palabras } from '../utileria/animar.js';
import { actua, parpadea, habla, golpe, gesto, sube, pulso, mez, camaraEntre } from '../utileria/movimiento.js';

const B = 'beat_01'; const w = palabras(B);
/* 1 · somos el novio: el dedo viene derecho al lente. pose aprobada por el dueño: `sube` 0.60 */
const UNO = { d: [[-0.04, 0.03, 0.02, 0.02], ...POSES_MANO.uno.d.slice(1)], p: [[0.02, -0.74, 0.70], [-0.88, -0.36, 0.34]] };
function dedoAlLente(e, camara, t) {
  e.solo(...TODOS); e.reves.visible = e.luces.relleno.visible = true;
  // estocada en «No» y otra en «ese»; entre las dos el brazo recoge un poco para tomar impulso. La cámara no deja de acercarse.
  const lanza = gesto(t, -0.04, 0.22, 1.2) - 0.70 * sube(t, 0.36, 0.30) + 0.80 * gesto(t, 0.72, 0.20, 1.2); const cerca = sube(t, 0.02, 1.15);
  const v = { az: 0.60, el: 0.10, dist: 1.75 - 0.30 * cerca, fov: 34, mx: 0, my: -0.13, d: 0.92 - 0.41 * lanza, sx: -0.05, sy: -0.35 - 0.05 * lanza, giro: -0.08, sube: 0.60, palma: [0.12, -1, 0], estira: 1.9, inclina: 0.09 + 0.05 * lanza, codo: [-0.5, -1, 0.3], pose: UNO };
  const lejos = v.dist - v.d; v.estira = 1.9 * lejos - 1.0 * Math.max(0, lejos - 0.95); /* brazo siempre recto: si sobra largo, el codo cuelga bajo la mano */
  const cara = V3(-0.90, 1.90, 0.24); const haciaCam = V3(Math.cos(v.el) * 0.648, 0, Math.cos(v.el) * -0.762).applyAxisAngle(V3(0, 1, 0), v.az - 0.60).setY(Math.sin(v.el)).normalize();
  const ojo = cara.clone().addScaledVector(haciaCam, v.dist); const D = haciaCam.clone().negate(); const R = D.clone().cross(V3(0, 1, 0)).normalize(); const A = R.clone().cross(D); const h = Math.tan((v.fov * Math.PI) / 360);
  const mira = cara.clone().addScaledVector(R, v.mx).addScaledVector(A, v.my); const D2 = mira.clone().sub(ojo).normalize(); const R2 = D2.clone().cross(V3(0, 1, 0)).normalize(); const A2 = R2.clone().cross(D2);
  const enPantalla = (x, y, z) => ojo.clone().addScaledVector(D2, z).addScaledVector(R2, (x * z * h * 9) / 16).addScaledVector(A2, y * z * h);
  const punta = enPantalla(v.sx, v.sy, v.d); const rumbo = D2.clone().multiplyScalar(-Math.cos(v.sube) * Math.cos(v.giro)).addScaledVector(R2, Math.sin(v.giro)).addScaledVector(A2, Math.sin(v.sube)); const p = R2.clone().multiplyScalar(v.palma[0]).addScaledVector(A2, v.palma[1]).addScaledVector(D2, v.palma[2]);
  const boca = habla(B, t, 0, w('bajito')); const niega = 0.05 * Math.sin((t / 0.42) * Math.PI * 2) * pulso(t, 0.05, 1.0);
  posarFamilia(e, t, { suegra: { giro: 2.28, inclina: v.inclina, cabeza: [0.02 + 0.03 * lanza, niega, 0], cara: { ...EMOCION.enojo.cara, abreBoca: 0.035 + 0.055 * boca, ancho: 0.066 + 0.010 * boca }, manoD: { ...dedoHacia(punta.toArray(), punta.clone().add(rumbo).toArray(), { palma: p.toArray(), codo: v.codo, pose: v.pose }), estira: v.estira }, /* apoyada en la mesa, con el codo hacia fuera: en el regazo el brazo cruzaba el torso */ manoI: { en: [-0.95, MESA + 0.052, 0.13], dedos: [0.88, -0.05, -0.36], palma: [0, -1, 0], pose: 'relajada', codo: [-0.62, -0.60, -0.55] } } });
  for (const q of ['novio', 'hija', 'hermano']) e[q].grupo.visible = false;
  /* misma pose; la cámara avanza de verdad hacia ella mientras la yema viene al lente: la mano duplica su tamaño */
  camara(ojo.toArray(), mira.clone().addScaledVector(A2, -0.20 - 0.075 * cerca).toArray(), 47 - 2 * cerca);
}

/* 2 · sobre el hombro de ella: la yema llega a un palmo de la mejilla y él se encoge */
function sobreElHombro(e, camara, t) {
  e.solo(...TODOS); for (const o of e.suegra.ojos) o.pestanas.visible = false; /* desde atrás asomaban sueltas en el aro */ const k = 1 - 0.13 * (1 - gesto(t, 1.00, 0.20, 1.0)) - 0.06 * pulso(t, 1.52, 0.34); const dx = -0.9 * (1 - k); const dz = 0.45 * (1 - k);
  const novio = parpadea(t, actua(t, { giro: -0.10, inclina: 0.03, cabeza: [0.02, -0.45, 0], cara: { ...VERGUENZA, abre: 1.0, ceja: 0.6, mira: [-0.25, 0.05] } }, [1.08, 0.16, { inclina: 0.05, cabeza: [0.06, -0.45, 0], cara: VERGUENZA }], [1.52, 0.30, { inclina: 0.02, giro: -0.05, cabeza: [0.13, -0.36, 0.07], cara: { ...VERGUENZA, pena: 1, abre: 0.62, mira: [-0.12, -0.45] } }]), 1.40);
  posarFamilia(e, t, { rubor: 0.42 + 0.2 * sube(t, 1.1, 0.8), novio, hija: actua(t, { lado: 0.16, giro: 0.05, inclina: 0, cabeza: [0.02, -0.55, 0], cara: { ceja: 0.7, abre: 1, boca: -0.3, ancho: 0.04, abreBoca: 0.035, mira: [-0.2, 0.05] } }), suegra: { inclina: 0.24 + 0.05 * (k - 1), manoD: { ...dedoHacia([-0.55 + dx, 2.10, -0.20 + dz], [dx, 2.17, -0.47 + dz], { palma: [0.1, -0.7, -0.7], codo: [-0.2, -1, 0.3] }), estira: 1.35 } } });
  const z = sube(t, 1.0, 1.4); camara([-1.05 + 0.05 * z, 2.72 - 0.03 * z, 2.15 - 0.16 * z], [-0.18 + 0.02 * z, 1.80 + 0.02 * z, -0.8], 36);
}

/* 3 · avance rápido al marco, que se acaba de asentar en la pared; los tres parpadean a la vez */
function nietos(e, camara, t) {
  e.solo('cuarto', 'marco'); e.fotos.visible = false; const m = e.extra.marco; m.rotation.z = 0.055 * golpe(t, 2.02, 0.62, 2.6); m.pintar({ cierra: Math.max(pulso(t, w('iguales') + 0.02, 0.24), pulso(t, 3.36, 0.22)) }, e.ambiente);
  const c = m.position; const z = 6.3 + 2.6 * (1 - gesto(t, 1.96, 0.24, 0.6)) - 0.55 * sube(t, 2.30, 1.5); camara([c.x + 0.25 * (z / 6.3), c.y - 0.05, c.z + z], [c.x, c.y, c.z], 30);
}

/* 4 y 5 · un solo avance: de toda la mesa congelada a la cara roja */
const DEDO = { largo: [[-0.09, 1.95, 0.02], [0.50, 2.03, -0.22]], corto: [[-0.31, 1.97, -0.12], [0.1, 2.0, -0.28]] };
function avance(e, camara, t) {
  e.solo(...TODOS); const lee = w('novio'); const k = sube(t, 4.55, 0.8); const d = [0, 1].map((i) => DEDO.largo[i].map((q, j) => mez(q, DEDO.corto[i][j], k)));
  const novio = parpadea(t, actua(t, { giro: -0.10, inclina: 0.05, cabeza: [0.06, -0.45, 0], cara: VERGUENZA }, [lee - 0.05, 0.55, { cabeza: [0.16, -0.10, 0.02], cara: { ...GESTO.tragaSaliva.cara, abre: 0.62, mira: [0.05, -0.42] } }, { modo: 'suave' }], [6.20, 0.22, { cabeza: [0.21, -0.10, 0.02], cara: { ...GESTO.tragaSaliva.cara, boca: -0.85, ancho: 0.040, abre: 0.50, mira: [0.05, -0.45] } }], [6.44, 0.24, { cabeza: [0.15, -0.09, 0.03], cara: { ...GESTO.tragaSaliva.cara, abre: 0.62, mira: [0.05, -0.42] } }]), 5.02);
  const hermano = actua(t, { giro: -0.22, inclina: 0.02, cabeza: [0.14, -0.62, -0.03], cara: { ceja: 0.9, pena: 0.1, boca: -0.2, ancho: 0.050, abre: 1.05, mira: [-0.30, -0.05] } }, [4.38, 0.4, { cabeza: [0.14, -0.40, -0.03], cara: GESTO.penaAjena.cara }]);
  const hija = actua(t, { lado: 0.20, inclina: -0.05, giro: 0.05, cabeza: [0.02, -0.55, 0], cara: { ceja: 0.7, abre: 1, boca: -0.3, ancho: 0.04, abreBoca: 0.035, mira: [-0.2, 0.05] } }, [4.72, 0.5, { cabeza: [0.06, 0.38, 0.02], cara: { ceja: 0.6, pena: 0.8, abre: 0.95, boca: -0.4, ancho: 0.045, abreBoca: 0, mira: [0.25, -0.05] } }]);
  posarFamilia(e, t, { rubor: 0.65 + 0.25 * sube(t, 4.6, 1.2), novio, hermano, hija, suegra: { inclina: 0.10, manoD: { ...dedoHacia(d[0], d[1], { palma: [0.1, mez(-0.7, -0.9, k), mez(-0.7, -0.3, k)] }), estira: mez(1.30, 1.45, k) } } });
  // quieta un instante, coge velocidad y frena en su cara
  const lejos = [[0.35, 2.9, 7.9 - 0.25 * sube(t, 3.6, 1.2)], [-0.27, 1.72, -0.4], 34]; const cerca = [[-0.03, 2.10, 2.35 - 0.14 * sube(t, 5.9, 1.0)], [-0.03, 1.86, -0.8], 34]; camara(...camaraEntre(t, 4.22, 1.78, lejos, cerca));
}

export const beat01 = armarBeat({
  id: B, ambiente: 0.34, construir: (ctx, { grupo }) => ({ grupo, ...cena(), suelto: grupo }),
  rotulos: [{ texto: 'CON ESE|BAJITO NO', de: 0, a: 1.04, y: 122, px: 74 }],
  planos: [
    { tipo: 'POV', en: 'No', cuadros: [['01a', 'dedo_al_lente', 0.1]], montar: montarEn(dedoAlLente) },
    { tipo: 'OTS', en: 'bajito', cuadros: [['01b', 'sobre_el_hombro', 1.22]], montar: montarEn(sobreElHombro) },
    { tipo: 'PD', en: 'nietos', cuadros: [['01c', 'nietos_con_bigote', 2.18]], montar: montarEn(nietos) },
    { tipo: 'PG', en: 'Lo', cuadros: [['01d', 'mesa_congelada', 3.96], ['01e', 'cara_roja', 6.2]], montar: montarEn(avance) },
  ],
});
