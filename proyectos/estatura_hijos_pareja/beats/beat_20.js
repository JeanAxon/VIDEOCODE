// Beat 20 · «Mándaselo a quien ya le puso…» · alivio.
import { armarBeat } from '../utileria/montaje.js';
import { cena, montarEn, TODOS } from '../utileria/mundo.js';
import { posarFamilia, dedoHacia, dePie, brillo, V3, EMOCION, SITIO, ESTATURA, U, MESA } from '../utileria/familia.js';
import { POSES_MANO } from '../utileria/mano.js';
import { palabras } from '../utileria/animar.js';
import { actua, parpadea, sube, gesto, mez, pulso, golpe, manoEntre, camaraEntre } from '../utileria/movimiento.js';
import { indiceEn, pellizcar, centroPuño, escalaDe } from '../utileria/agarres.js';
import { marcoDe } from '../utileria/prop_b17.js';
import { crearCelular } from '../utileria/prop_b20.js';
import { crearPuntillas, crearCintaPared } from '../utileria/prop_b20_puntillas.js';

const B = 'beat_20'; const w = palabras(B); let x = null; const ver = (...ks) => { for (const [k, o] of Object.entries(x)) o.visible = ks.includes(k); };
/** Celular en la mano: la palma va detrás de la pantalla, a la altura de su mitad de abajo. */
function sostiene(persona, s, cel, centro, frente, { dedos, ...o }) { cel.position.set(...centro); cel.up.set(0, 1, 0); cel.lookAt(centro[0] + frente[0], centro[1] + frente[1], centro[2] + frente[2]); const palma = frente; const q = centroPuño({ en: [0, 0, 0], dedos, palma, escala: escalaDe(persona), lado: s < 0 ? 1 : -1 }, [0.0, -0.052, 0.075]); return { en: [centro[0] - q.x, centro[1] - 0.06 - q.y, centro[2] - q.z], dedos, palma, pose: 'placa', ...o }; }

/* 1 · la hija le pone el celular delante: lo que se ve es el primer segundo de este video */
function mandaselo(e, camara, t) {
  if (t < w('estatura') - 0.06) {
    e.solo(...TODOS); ver('celular'); e.reves.visible = e.luces.relleno.visible = true; e.hermano.grupo.visible = e.novio.grupo.visible = false; /* la cámara está en el sitio del novio */
    /* sube el celular con la pantalla hacia nosotros; luego lo gira hacia ella por el camino corto */
    const sale = 1 - gesto(t, -0.10, 0.44, 0.6); const k = sube(t, 0.70, 0.42); const mezV = (a, b) => a.map((v, i) => mez(v, b[i], k)); const c = mezV([-0.70, 1.61, -0.42], [-0.86, 1.61, -0.22]); const centro = [c[0] + 0.20 * sale + 0.07 * Math.sin(Math.PI * k), c[1] - 0.34 * sale, c[2] - 0.10 * sale - 0.03 * Math.sin(Math.PI * k)];
    const az = mez(Math.atan2(0.68, -0.66), Math.atan2(-0.36, 0.93), k); const r = mez(0.948, 0.997, k); const frente = [r * Math.sin(az), mez(0.28, 0.10, k), r * Math.cos(az)]; const manoI = sostiene(e.hija, 1, x.celular, centro, frente, { dedos: mezV([-0.35, 0.93, 0.05], [-0.30, 0.94, -0.10]), codo: [0.6, -1, 0], estira: mez(1, 1.1, k) });
    const hija = actua(t, { lado: 0, giro: -0.30, inclina: 0.05, cabeza: [0.08, -0.12, 0], cara: { ceja: 0.4, boca: 0.8, abre: 0.8, abajo: 0.4 } }); const suya = { ceja: 0.35, pena: 0.2, boca: 0.15, ancho: 0.050, abre: 0.85, mira: [0, -0.12] };
    const suegra = parpadea(t, actua(t, { giro: 2.90, inclina: 0.0, cabeza: [0.0, -0.05, 0.0], cara: { ...suya, boca: -0.05, mira: [0.10, 0] } }, [0.12, 0.32, { inclina: 0.04, cabeza: [0.04, 0.02, 0.04], cara: suya }], [0.92, 0.26, { cabeza: [0.10, 0.02, 0.10], cara: { ceja: 0.95, pena: 0.2, boca: 0.15, ancho: 0.048, abreBoca: 0.060, abre: 1.05, mira: [0, -0.16] } }], [1.24, 0.26, { inclina: 0.09, cabeza: [0.14, 0.02, 0.06], cara: { ceja: 1.1, pena: 0.2, boca: 0.2, ancho: 0.052, abreBoca: 0.075, abre: 1.10, mira: [0, -0.16] } }]), 0.10, 0.94);
    posarFamilia(e, t, { hija: { ...hija, manoI, manoD: null }, novio: { giro: -0.3, cabeza: [0, -0.5, 0] }, suegra: { ...suegra, manoD: null, manoI: null } }); const z = 0.06 * sube(t, 0.6, 0.8); camara([0.58 - z, 2.15, -1.62 + z], [-0.98, 1.66, -0.02], 40); return;
  }
  // se reconoce: se tapa media cara y suelta la risa
  e.solo(...TODOS); ver(); e.reves.visible = true; const g = 0.92; const m = marcoDe(SITIO.suegra, g); const R = { ...EMOCION.risa, cabeza: [0.02, 0.02, 0.10] }; const rie = sube(t, 2.24, 0.2) * (1 - 0.5 * sube(t, 2.9, 0.4)); const ja = Math.sin((t - 2.24) * Math.PI * 2 * 3.6) * rie;
  const pose = actua(t, { giro: g, inclina: 0.05, cabeza: [0.10, 0.02, 0.02], cara: { ceja: 1.1, pena: 0.2, boca: 0.2, ancho: 0.052, abreBoca: 0.070, abre: 1.06, mira: [0, -0.16] } }, [1.60, 0.24, { inclina: 0.0, cabeza: [-0.04, 0.04, 0.0], cara: { ceja: 0.9, pena: 0.6, boca: 0.5, ancho: 0.075, abreBoca: 0.030, dientes: 1, arriba: 0.3, abre: 0.80, abajo: 0.6, mira: [0.05, 0.05] } }], [1.82, 0.34, { inclina: 0.02, ...R }], [2.62, 0.34, { cabeza: [0.12, -0.04, 0.14] }]);
  const base = { ...pose, inclina: pose.inclina + 0.016 * ja, cabeza: [pose.cabeza[0] + 0.022 * ja, pose.cabeza[1], pose.cabeza[2]], cara: { ...pose.cara, abreBoca: pose.cara.abreBoca + 0.010 * ja }, manoI: null }; posarFamilia(e, t, { suegra: { ...base, manoD: null } }); const cara = e.suegra.punto([-0.20, 0.10, 0.46]);
  const tapa = { en: [cara.x - m.D(0, 0.01, 0)[0], cara.y - 0.19, cara.z - m.D(0, 0.01, 0)[2]], dedos: m.D(-0.10, 0.42, 0.90), palma: m.D(-1, 0.10, 0), pose: { d: [[0.06, 0.16, 0.10, 0.12], [0.05, 0.14, 0.10, 0.02], [0.07, 0.16, 0.10, -0.08], [0.12, 0.20, 0.12, -0.20]], p: [[0.80, -0.20, 0.55], [0.50, -0.20, 0.85]] }, codo: m.D(0.3, -0.9, -1) };
  const baja = { en: m.P(0.46, -0.34, 1.12), dedos: m.D(0.10, 0.40, 0.85), palma: m.D(-0.9, 0.2, 0.1), pose: 'relajada', codo: m.D(0.3, -0.9, -1) }; const manoD = manoEntre(baja, tapa, sube(t, 1.70, 0.40), m.D(0.12, -0.04, 0)); posarFamilia(e, t, { suegra: { ...base, manoD } }); const z = 0.14 * sube(t, 1.46, 0.6) - 0.14 + 0.12 * sube(t, 2.3, 0.9); camara(m.P(2.75 - z, 0.03, 1.94), m.P(0.1, 0, 1.78), 28);
}

/* 2 · la vara vuelve a su dueña: la mide el novio con la cinta de ella, clavada en la pared */
const PZ = -2.28; const ALTURA = ESTATURA.suegra * U;
function laMiden(e, camara, t) {
  e.solo('novio', 'hija', 'hermano', 'suegra', 'cuarto'); ver('cinta', 'puntillas'); e.mesa.visible = false; e.fotos.visible = false; const p = gesto(t, 3.72, 0.30, 0.7); const u = Math.min(1, p); const sx = -0.30; const cx = sx + 0.47; const y = ALTURA + 0.004; const s = e.suegra; const ja = (f) => Math.sin(t * Math.PI * 2 * 3.4 + f) * sube(t, 3.92, 0.2);
  /* la cinta está clavada en la pared con una chincheta y cae desenrollándose hasta el piso */
  const pared = x.cinta.pegar(e.cuarto, cx); x.cinta.caer(Math.min(1, gesto(t, 3.24, 0.24, 0.0)));
  const talon = 0.72 * p + 0.03 * golpe(t, 4.02, 0.5, 5); const tobillo = 0.004 + x.puntillas.doblar(talon); const alza = tobillo - 0.088; /* la altura sale del zapato doblado: la punta nunca deja el suelo */ const ps = dePie(s, sx, PZ); ps.pos = [sx, ps.pos[1] + alza, PZ]; const pie = (k) => [sx + k * 0.125, tobillo, PZ + 0.02 - 0.04 * u, k * mez(0.12, 0.62, u), talon];
  const suya = parpadea(t, actua(t, { cabeza: [0.04, 0.12, 0], cara: { ceja: 0.35, pena: 0.2, boca: 0.55, ancho: 0.066, abre: 0.85, abajo: 0.3, mira: [0.22, 0.12] } }, [3.36, 0.18, { cabeza: [0, 0.05, 0], cara: { ceja: 0.45, pena: 0.2, boca: 0.75, ancho: 0.070, abre: 0.85, abajo: 0.4, mira: [0.10, 0.10] } }], [3.74, 0.32, { cabeza: [-0.10, 0.10, 0.05], cara: { ...EMOCION.risa.cara, abre: 0.62, abajo: 0.9 } }]), 3.38); s.tono(1).posar({ ...ps, ...suya, inclina: 0.012 * ja(0), pies: [pie(-1), pie(1)] }); x.puntillas.calzar();
  const r = sube(t, 3.86, 0.26); const rie = { ceja: 0.7, boca: 1, ancho: 0.080, abre: 0.82, abajo: 0.6, abreBoca: mez(0.02, 0.075, r), dientes: 1, arriba: 0.3 }; const nx = 0.86; const n = e.novio; const dedo = 1 - sube(t, 3.22, 0.28);
  n.tono(1).posar({ ...dePie(n, nx, PZ + 0.24), giro: -0.75, inclina: 0.012 * ja(1.2), cabeza: [mez(0.02, -0.04, r) + 0.012 * ja(1.2), -0.10, 0.03], cara: { ...rie, mira: [-0.1, 0.05] }, manoD: indiceEn(n, [cx + 0.060 + 0.10 * dedo, y + 0.16 * dedo, pared + 0.030 + 0.12 * dedo], { dedos: [-0.80, 0.02, -0.60], palma: [0, -1, 0], codo: [0.2, -1, 0.3] }), manoI: null });
  const hx = -1.22; const h = e.hermano; h.tono(1).posar({ ...dePie(h, hx, PZ + 0.10), giro: 0.35, inclina: 0.02 + 0.016 * ja(2.4), lado: -0.03, cabeza: [0.02 + 0.014 * ja(2.4), 0.35, -0.04], cara: { ...rie, mira: [0.15, -0.05] }, manoI: null, manoD: null });
  const a = e.hija; a.tono(1).posar({ ...dePie(a, 1.78, PZ + 0.12), giro: -0.45, inclina: 0.012 * ja(3.6), cabeza: [mez(0.02, -0.06, r) + 0.014 * ja(3.6), -0.15, 0.06], cara: { ...rie, mira: [-0.15, 0] }, manoI: null, manoD: null }); for (const q of [s, n, h, a]) brillo(q); const z = 0.35 * sube(t, 3.3, 1.2); camara([0.27, 2.05, 8.2 - z], [0.27, 1.16, PZ], 38);
}

/* 3 · el fotograma 0 otra vez: la misma cámara; el dedo viene, gira y vuelve a su dueña */
const UNO = { d: [[-0.04, 0.03, 0.02, 0.02], ...POSES_MANO.uno.d.slice(1)], p: [[0.02, -0.74, 0.70], [-0.88, -0.36, 0.34]] };
function alEspejo(e, camara, t) {
  e.solo(...TODOS); ver(); e.reves.visible = e.luces.relleno.visible = true; const lanza = gesto(t, 4.52, 0.22, 1.2); const gira = sube(t, 4.84, 0.24);
  const v = { az: 0.60, el: 0.10, dist: 1.75, fov: 34, my: -0.13, d: 0.92 - 0.41 * lanza, sx: -0.05, sy: -0.35 - 0.05 * lanza, giro: -0.08, sube: 0.60 }; const lejos = v.dist - v.d; const estira = 1.9 * lejos - 1.0 * Math.max(0, lejos - 0.95);
  const cara = V3(-0.90, 1.90, 0.24); const haciaCam = V3(Math.cos(v.el) * 0.648, 0, Math.cos(v.el) * -0.762).setY(Math.sin(v.el)).normalize(); const ojo = cara.clone().addScaledVector(haciaCam, v.dist); const D = haciaCam.clone().negate(); const R = D.clone().cross(V3(0, 1, 0)).normalize(); const A = R.clone().cross(D); const h = Math.tan((v.fov * Math.PI) / 360);
  const mira = cara.clone().addScaledVector(A, v.my); const D2 = mira.clone().sub(ojo).normalize(); const R2 = D2.clone().cross(V3(0, 1, 0)).normalize(); const A2 = R2.clone().cross(D2); const en = (a, b, z) => ojo.clone().addScaledVector(D2, z).addScaledVector(R2, (a * z * h * 9) / 16).addScaledVector(A2, b * z * h); const dir = (a, b, z) => R2.clone().multiplyScalar(a).addScaledVector(A2, b).addScaledVector(D2, z);
  const [viene, aMedias, seSeñala] = [ // viene al lente · gira a medio camino · se señala
    () => { const p = en(v.sx, v.sy, v.d); const r = dir(Math.sin(v.giro), Math.sin(v.sube), -Math.cos(v.sube) * Math.cos(v.giro)); return { ...dedoHacia(p.toArray(), p.clone().add(r).toArray(), { palma: dir(0.12, -1, 0).toArray(), codo: [-0.5, -1, 0.3], pose: UNO }), estira }; },
    () => { const p = en(0.10, -0.36, 1.05); const r = dir(0.62, 0.72, 0.10); return { ...dedoHacia(p.toArray(), p.clone().add(r).toArray(), { palma: dir(0.10, 0.05, 1).toArray(), codo: [-0.6, -1, 0.1], pose: UNO }), estira: 1.05 }; },
    () => { const p = en(0.12, -0.52, 2.00); const r = dir(0.60, 0.20, 0.77); return { ...dedoHacia(p.toArray(), p.clone().add(r).toArray(), { palma: dir(-0.77, -0.05, 0.62).toArray(), codo: dir(-0.8, -0.6, -0.2).toArray(), pose: UNO }), estira: 1.0 }; },
  ].map((f) => f());
  const toca = 0.045 * (pulso(t, 5.60, 0.20) + pulso(t, 5.82, 0.20)); const hacia = dir(0.60, 0.20, 0.77).normalize(); const quieta = { ...seSeñala, en: seSeñala.en.map((v, i) => v + toca * hacia.getComponent(i)) }; /* el brazo se recoge primero y la mano voltea después: si van juntos, la muñeca se dobla hacia atrás */
  const brazo = manoEntre(aMedias, quieta, sube(t, 5.12, 0.26)); const mano = manoEntre(aMedias, quieta, sube(t, 5.24, 0.30)); const dedo = t < 5.12 ? manoEntre(viene, aMedias, gira, [0, -0.075, 0]) : { ...mano, en: brazo.en, codo: brazo.codo, estira: brazo.estira };
  const caras = [{ ceja: 0.25, cejaI: 0.2, boca: 0.55, ladeo: 0.6, ancho: 0.066, abre: 0.72, abajo: 0.4, mira: [0, 0.02] }, { ceja: 0.45, pena: 0.2, boca: 0.75, ancho: 0.072, abre: 0.74, abajo: 0.55, mira: [0, -0.10] }, { ceja: 0.55, pena: 0.25, boca: 0.95, ancho: 0.084, abre: 0.72, abajo: 0.80, abreBoca: 0.030, arriba: 0.3, dientes: 1, mira: [0, 0.02] }];
  const suegra = parpadea(t, actua(t, { giro: 2.28, inclina: 0.09, cabeza: [0.02, 0, 0], cara: caras[0] }, [4.86, 0.23, { cabeza: [0.05, 0, 0.05], cara: caras[1] }], [5.20, 0.34, { cabeza: [0.02, 0, 0.10], cara: caras[2] }], [5.78, 0.30, { cabeza: [0.05, 0.02, 0.13], cara: { ...caras[2], abre: 0.60, abajo: 1.0 } }]), 5.20);
  posarFamilia(e, t, { suegra: { ...suegra, manoD: dedo, /* igual que en el primer fotograma de la 01 */ manoI: { en: [-0.95, MESA + 0.052, 0.13], dedos: [0.88, -0.05, -0.36], palma: [0, -1, 0], pose: 'relajada', codo: [-0.62, -0.60, -0.55] } } });
  for (const q of ['novio', 'hija', 'hermano']) e[q].grupo.visible = false; camara(ojo.toArray(), mira.clone().addScaledVector(A2, -0.20).toArray(), 47);
}

export const beat20 = armarBeat({
  id: B, ambiente: 0.34,
  construir(ctx, { grupo }) { const c = cena(); x = { celular: crearCelular(), cinta: crearCintaPared(), puntillas: crearPuntillas(c.suegra) }; grupo.add(...Object.values(x)); ver(); return { grupo, ...c, suelto: grupo }; },
  rotulos: [{ texto: 'MÍDETE|PRIMERO', de: w('propia'), a: 6.4, y: 122, px: 74 }],
  planos: [
    { tipo: 'PM', en: 'Mándaselo', cuadros: [['20a', 'el_video_en_el_celular', 0.5], ['20b', 'se_lo_ensena', 1.2], ['20c', 'se_tapa_la_cara', 2.2]], montar: montarEn(mandaselo) },
    { tipo: 'PG', en: 'Y', cuadros: [['20d', 'la_miden', 3.55], ['20e', 'de_puntillas', 4.2]], montar: montarEn(laMiden) },
    { tipo: 'POV', en: 'con', cuadros: [['20f', 'el_dedo_vuelve', 4.8], ['20g', 'gira', 5.1], ['20h', 'midete_primero', 5.7]], montar: montarEn(alEspejo) },
  ],
});
