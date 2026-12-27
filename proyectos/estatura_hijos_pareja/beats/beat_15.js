// Beat 15 · «Pero en cien años los hombres de Latinoamérica ganaron unos once centímetros…» · asombro; ella: vergüenza.
import { armarBeat } from '../utileria/montaje.js';
import { cena, montarEn, TODOS } from '../utileria/mundo.js';
import { posarFamilia, dePie, brillo, EMOCION, U, MESA } from '../utileria/familia.js';
import { pellizcar } from '../utileria/agarres.js';
import { V3 } from '../utileria/malla.js';
import { crearMuneco, CM } from '../utileria/papel.js';
import { tanda2, enFila, yDe } from '../utileria/prop_b07.js';
import { crearFoto, camaraRetrato, rayaPunteada } from '../utileria/prop_b10.js';
import { crearCintaCostura, crearSombrero, crearBanda } from '../utileria/prop_b15.js';
import { FINAL14, ULTIMO14 } from './beat_14.js';
import { actua, parpadea, sube, gesto, mez, golpe, manoEntre, camaraEntre } from '../utileria/movimiento.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import * as THREE from 'three';

let B = null; const PARED = [-1.75, 2.55, -2.655]; // sitio de la foto más antigua del comedor
const quitar = (e) => { for (const k of ['vasos', 'platos', 'servilletas', 'cubiertos', 'fuente', 'tenedor']) e[k].visible = false; };
const guardar = () => { for (const o of B.todo) o.visible = false; };
const enPared = () => { B.retrato.visible = true; B.retrato.position.set(...PARED); B.retrato.rotation.set(0, 0, 0); };

/* retrato en sepia: el bisabuelo, con el aire de familia del hermano y sombrero de época */
function retratar(e) {
  const A = 0.52 / 0.68; const y1 = 3.22; const y0 = 1.62; B.retrato.retratar(e, camaraRetrato({ y0, y1, ancho: (y1 - y0) * A, zPlano: 0.2 }), () => { e.solo('hermano'); guardar(); B.telon.visible = true; e.hermano.cabeza.add(B.sombrero); B.sombrero.visible = true; e.hermano.tono(1).posar(dePie(e.hermano, 0, 0.2, { giro: 0.10, cabeza: [0, -0.06, 0], cara: { ceja: 0.15, boca: 0.10, ancho: 0.050, abre: 0.88, mira: [0.02, 0] } })); brillo(e.hermano); });
  B.sombrero.visible = false; B.telon.visible = false;
}

/* 1 · abre con el último encuadre de la 14; ella alza la vista hacia la foto más antigua y la foto llena el cuadro */
const FILA14 = [['papa', 'papa', 163, -0.455], ['mama', 'mama', 160, -0.290], ['hijo', 'hijo', 168, -0.083], ['hija155', 'hija', 155, 0.083], ['nieto168', 'hijo', 168, 0.290], ['nieta155', 'hija', 155, 0.455]];
function alzaLaVista(e, camara, t) {
  guardar(); retratar(e); guardar(); e.solo('novio', 'hija', 'hermano', 'cuarto', 'sillas', 'tanda2'); const q = tanda2(e); quitar(e); enPared(); const EJE = enFila(FINAL14.pos, FINAL14.mira, 2.65);
  for (const [n, tipo, cm, x] of FILA14) q.muñeco(n, tipo, cm, EJE.en(x), 0); q.raya(0, EJE.en(-0.60, yDe(161.5), -0.02), EJE.en(0.60, yDe(161.5), -0.02), '#e0452c', 0.008);
  const hija = parpadea(t, actua(t, ULTIMO14.hija, [0.04, 0.32, { lado: 0, giro: -0.30, cabeza: [-0.22, -0.38, -0.04], cara: { ceja: 0.95, abre: 1.06, boca: 0.10, ancho: 0.042, abreBoca: 0.040, mira: [-0.34, 0.26] } }]), 0.06); posarFamilia(e, t + ANCLAS.beat_14.duracion /* sigue la misma respiración */, { novio: ULTIMO14.novio, hija, hermano: ULTIMO14.hermano });
  /* sigue su mirada y vuela hasta la foto */
  const c = camaraEntre(t, 0.50, 0.44, [FINAL14.pos, FINAL14.mira, FINAL14.fov], [[PARED[0] + 0.05, PARED[1] - 0.02, PARED[2] + 1.62], [PARED[0], PARED[1] - 0.07, PARED[2]], 34]); camara(c[0], c[1], c[2] - 1.5 * sube(t, 0.98, 0.5)); if (t > 0.94) e.hija.grupo.visible = false;
}

/* 2 · de ese marco, ya sobre la mesa, salen siete hombres: del primero al último hay 11 cm */
const PRIMERO = 160; const N = 7; const cmDe = (i) => PRIMERO + (11 * i) / (N - 1); const Z = 0.36; const xDe = (i) => -0.46 + i * 0.205;
const PAR = [0.22, 0.54]; const ZP = Z + 0.12; // sitio del primero y del último al compararlos
function fila(e, camara, t) {
  guardar(); retratar(e); guardar(); e.solo(...TODOS); quitar(e); e.suegra.grupo.visible = e.hija.grupo.visible = false; /* ella queda fuera de cuadro toda la toma */ const junta = t >= 3.03; const R = B.retrato; R.visible = !junta; R.position.set(-0.80, MESA + 0.452, 0.16); R.rotation.set(-0.10, 0.34, 0);
  const asombro = { ceja: 1.0, abre: 1.06, boca: 0.30, ancho: 0.046, abreBoca: 0.050, dientes: 0 }; const mira = (x, y = -0.30, o = {}) => ({ ...asombro, mira: [x, y], ...o });
  const novio = junta ? actua(t, { giro: 0.04, inclina: 0.02, cabeza: [0.06, 0.22, 0], cara: mira(0.12, -0.36) }, [3.16, 0.32, { inclina: -0.02, cabeza: [-0.02, 0.24, 0.04], cara: mira(0.12, -0.26, { ceja: 1.15 }) }], [4.02, 0.34, { giro: 0.12, cabeza: [-0.04, 0.52, 0.06], cara: mira(0.30, 0.02, { boca: 0.5, abreBoca: 0.03 }) }]) : actua(t, { giro: 0, inclina: 0.02, cabeza: [0.08, -0.30, 0], cara: mira(-0.25, -0.25) }, [1.40, 0.40, { inclina: 0.06, cabeza: [0.14, -0.10, 0], cara: mira(-0.1) }], [2.10, 0.45, { cabeza: [0.14, 0.25, 0], cara: mira(0.2) }]);
  const hermano = junta ? actua(t, { giro: -0.20, inclina: 0.06, cabeza: [0.12, -0.16, 0], cara: mira(-0.12, -0.36) }, [3.22, 0.32, { cabeza: [0.06, -0.16, -0.04], cara: mira(-0.12, -0.28, { ceja: 1.15 }) }], [4.12, 0.34, { giro: -0.26, cabeza: [0.08, -0.46, -0.05], cara: mira(-0.30, -0.08, { boca: 0.5, abreBoca: 0.03 }) }]) : { giro: -0.25, inclina: 0.06, cabeza: [0.14, -0.20, 0], cara: mira(-0.1) };
  posarFamilia(e, t, { hija: {}, novio: parpadea(t, novio, 2.12, 4.04), hermano: parpadea(t, hermano, 2.46, 4.14) }); e.hija.grupo.visible = false;
  B.hombres.forEach((m, i) => {
    m.scale.setScalar(1); m.rotation.order = 'YXZ'; m.rotation.x = 0; m.rotation.z = 0; m.visible = true;
    /* al comparar, el primero se pone junto al último; los demás salen del cuadro */
    if (junta) { m.visible = i === 0 || i === N - 1; const k = gesto(t, 3.0, 0.40, 0.7); if (i === 0) m.colocar(mez(PAR[0] - 0.16, PAR[0], k), MESA + 0.001, ZP, 0); else m.colocar(mez(PAR[1] + 0.16, PAR[1], k), MESA + 0.001, ZP, 0); m.rotation.z = (i ? -1 : 1) * 0.03 * golpe(t, 3.34, 0.5, 2.4); return; }
    /* el primero salta de la foto; los demás se abren desde él como una tira de papel */
    if (!i) { const k = sube(t, 1.20, 0.34); const s = mez(0.30, 1, k); m.scale.setScalar(s); m.colocar(mez(-0.77, xDe(0), k), MESA + 0.001 + mez(0.22, 0, k * k) + 0.10 * Math.sin(Math.PI * k), mez(0.215, Z, k), mez(0.34, 0.15, k)); m.rotation.z = 0.05 * golpe(t, 1.52, 0.5, 2.4); return; }
    const a = i < 5 ? 1.50 + (i - 1) * 0.075 : 2.06 + (i - 5) * 0.20; const k = sube(t, a, 0.17); m.visible = t > a; m.colocar(mez(xDe(i - 1), xDe(i), k), MESA + 0.001, Z - 0.014 * (1 - k), mez(i > 1 ? 0 : 0.15, 0, k)); m.rotation.z = -0.045 * golpe(t, a + 0.14, 0.45, 2.4);
  });
  if (junta) {
    const a = yDe(PRIMERO); const b = yDe(cmDe(N - 1)); const z = Z + 0.095; const cx = (PAR[0] + PAR[1]) / 2; const abre = sube(t, 3.36, 0.30); B.banda.visible = abre > 0.01; B.abajo.visible = B.arriba.visible = true; B.banda.position.set(cx, a + ((b - a) * abre) / 2, z); B.banda.scale.set(0.56, Math.max(1e-3, (b - a) * abre), 1); B.banda.material.opacity = 0.72 + 0.28 * Math.max(0, golpe(t, 4.0, 0.7, 1.4)); B.abajo.position.set(cx - 0.10, a, z + 0.004); B.arriba.position.set(cx, b, z + 0.004);
    const traza = (g, k) => { const n = g.children.length; g.children.forEach((o, i) => { o.visible = i < n * k; }); }; traza(B.abajo, sube(t, 3.12, 0.26)); traza(B.arriba, sube(t, 3.26, 0.30));
    /* cámara baja: las dos figuras quedan delante y las caras de los dos se ven por encima */
    camara([cx, 1.46, ZP + 2.2], [cx, 1.397, ZP], 40.5);
  } else camara(...camaraEntre(t, 1.90, 0.95, [[-0.36, 1.80, 3.70], [-0.42, 1.47, Z], 34], [[0.60, 1.80, 3.35], [0.46, 1.50, Z], 36]));
}

/* 3 · la suegra tiene la cinta estirada junto al novio, se da cuenta y la enrolla despacio */
const pinza = (e, s, p, o) => pellizcar(e.suegra, s, p, o);
function cinta(e, camara, t) {
  guardar(); retratar(e); guardar(); e.solo(...TODOS); quitar(e); enPared(); const eje = [0.92, 0, 0.38]; const N0 = { ceja: 0.55, cejaI: 0.25, boca: -0.08, ancho: 0.050, abre: 0.88, mira: [-0.30, 0.02] };
  const novio = parpadea(t, actua(t, { giro: -0.12, inclina: 0.03, cabeza: [0.04, -0.20, 0.0], cara: { ...N0, ceja: 0.8, abre: 1.0, mira: [-0.24, 0.10] } }, [4.84, 0.36, { giro: -0.20, inclina: -0.02, cabeza: [0.02, -0.30, 0.04], cara: N0 }], [5.62, 0.30, { cabeza: [-0.04, -0.24, 0.07], cara: { ...N0, ceja: 0.75, mira: [-0.12, 0.12] } }], [6.10, 0.36, { cabeza: [0.02, -0.42, 0.04], cara: { ...N0, boca: 0.18 } }], [7.04, 0.36, { cabeza: [0.06, -0.42, 0.09], cara: { ...N0, pena: 0.4, boca: 0.40, abajo: 0.2 } }]), 5.64, 7.06);
  if (t < 6.36) {
    /* la mano de arriba jala la cinta desde la de abajo */
    const ya = mez(1.66, 2.26, sube(t, 4.52, 0.62)) + 0.010 * golpe(t, 5.12, 0.5, 2.4); const A = V3(-0.47, ya, mez(-0.262, -0.30, sube(t, 4.52, 0.62))); const D = V3(-0.47, 1.40, -0.24); B.cinta.tender([[-0.475, ya + 0.07, A.z - 0.01], A, [-0.47, (ya + 1.44) / 2, -0.262], D, [-0.462, 1.32, -0.225], [-0.44, 1.20, -0.16], [-0.42, MESA + 0.035, -0.06], [-0.36, MESA + 0.034, 0.08]], eje);
    const alta = pinza(e, 1, A.toArray(), { dedos: [0.72, 0.42, -0.52], palma: [0.45, -0.30, 0.55], codo: [-0.2, -1, -0.4], estira: 1.55 }); const baja = pinza(e, -1, D.toArray(), { dedos: [0.80, 0.05, -0.55], palma: [-0.45, -0.2, -0.75], codo: [-0.2, -1, 0.4], estira: 1.45 });
    const mide = { ceja: 0.05, enojo: 0.35, cejaI: 0.35, boca: -0.12, ladeo: 0.6, ancho: 0.046, abre: 0.74, mira: [0.12, 0.10] }; const cuenta = { ceja: 0.60, pena: 1.05, boca: -0.45, ancho: 0.046, abre: 0.96, mira: [0.22, -0.14] };
    const suegra = parpadea(t, actua(t, { giro: 1.75, inclina: 0.16, cabeza: [0.06, -0.06, 0.02], cara: { ...mide, mira: [0.12, -0.05] } }, [4.72, 0.42, { cabeza: [-0.06, -0.12, 0.10], cara: mide }], [5.50, 0.28, { cabeza: [-0.02, -0.14, 0.14], cara: { ...mide, abre: 0.62 } }], [5.94, 0.24, { cabeza: [0.10, -0.42, 0.06], cara: cuenta }]), 5.96);
    posarFamilia(e, t, { novio, suegra: { ...suegra, manoI: alta, manoD: baja } }); e.hija.grupo.visible = false; e.sillas.children[0].visible = true;
    if (t >= 5.99) { e.reves.visible = e.luces.relleno.visible = true; camara([0.72, 1.98, 1.55], [-1.12, 1.74, 0.60], 40 - 2 * sube(t, 6.0, 0.36)); } else camara([0.35, 2.02, 4.90], [-0.72, 1.68, -0.1], 38 + 1.4 * (1 - sube(t, 4.67, 0.6)));
    return;
  }
  /* rollo en la izquierda, cola colgando de la derecha: da vueltas y la cola se acorta */
  const v = 2.4 + 1.8 * sube(t, 6.30, 0.60) + 1.3 * sube(t, 6.96, 0.72); const da = Math.PI * 2 * v; const m = 0.007; const mx = m * (Math.cos(da) - Math.cos(Math.PI * 8.4)); const my = m * (Math.sin(da) - Math.sin(Math.PI * 8.4)); const j = 1 - v / 4.2; const w = sube(t, 6.98, 0.70); // j: cola de más al empezar; w: la punta se despega de la mesa y sube
  const c = [-0.66 + mx, 1.50 + my, 0.34]; const punta = V3(-0.45, 1.46, 0.42); const cola2 = [[-0.55, 1.44, 0.36], punta, [-0.42, 1.36, 0.43], [-0.415, mez(1.24, 1.30, w), 0.42], [-0.412, mez(MESA + 0.036, 1.25, w), mez(0.45, 0.42, w)], [-0.408, mez(MESA + 0.034, 1.20, w), mez(0.58 + 0.14 * Math.max(0, j), 0.425, w)]].map((p) => V3(...(p.isVector3 ? p.toArray() : p)));
  const rollo2 = B.cinta.rollo(c, [1, 0, 0], [0, 1, 0], v, 0.012, 0.0085, -Math.PI / 2 + 0.2); const mide = (ps) => ps.slice(1).reduce((s, p, i) => s + p.distanceTo(ps[i]), 0); const Lr = mide(rollo2); const L = Lr + mide([rollo2.at(-1), ...cola2]);
  B.cinta.tender([...rollo2, ...cola2], (k) => { const q = Math.min(1, Math.max(0, (k * L - Lr - 0.26) / 0.14)); return [0.12 + 0.88 * q, 0, 1 - 0.9 * q]; }); // la cola se voltea dentro de los dedos: cuelga de cara a la cámara
  const rollo = pinza(e, 1, [-0.690 + mx, 1.515 + my, 0.325], { dedos: [0.85, 0.05, 0.10], palma: [0.10, -0.55, 0.80], codo: [-0.3, -1, -0.5], estira: 1.1 }); const cola = pinza(e, -1, punta.toArray(), { dedos: [0.70, -0.20, -0.45], palma: [-0.35, -0.75, -0.40], codo: [-0.2, -1, 0.5], estira: 1.1 });
  const K = { ...EMOCION.culpa.cara, boca: -0.45, pena: 0.95, abre: 0.66, mira: [0.24, -0.38] }; const suegra = parpadea(t, actua(t, { giro: 1.30, inclina: 0.12, cabeza: [0.08, -0.38, 0.05], cara: { ...K, abre: 0.84, mira: [0.26, -0.16] } }, [6.38, 0.40, { inclina: 0.16, cabeza: [0.18, -0.34, 0.05], cara: K }], [7.06, 0.40, { inclina: 0.18, cabeza: [0.26, -0.28, 0.0], cara: { ...K, abre: 0.54, boca: -0.6 } }]), 6.42, 7.10);
  posarFamilia(e, t, { novio, suegra: { ...suegra, manoI: rollo, manoD: cola } }); e.hija.grupo.visible = false;
  camara(...camaraEntre(t, 6.90, 0.85, [[0.35, 2.00, 4.50], [-0.85, 1.58, 0.1], 41], [[0.25, 1.96, 4.10], [-0.80, 1.55, 0.14], 39]));
}

export const beat15 = armarBeat({
  id: 'beat_15', ambiente: 0.34,
  construir: (ctx, { grupo }) => {
    const c = cena(); const telon = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ color: '#b9a88c' })); telon.position.set(0, 2.4, -1.6); const largo = 0.58;
    B = { retrato: crearFoto({ ancho: 0.52, alto: 0.68, paspartu: 0.045, moldura: 0.065, sepia: true, color: '#4e2c18' }), telon, sombrero: crearSombrero(), hombres: Array.from({ length: N }, (_, i) => crearMuneco('hombre', { cm: cmDe(i), raya: 0.26 })), cinta: crearCintaCostura(), banda: crearBanda(), abajo: rayaPunteada(largo - 0.20, { color: '#1f4fa8' }), arriba: rayaPunteada(largo, { color: '#d8402f' }) };
    B.sombrero.position.set(0, 0.17, 0.0); B.sombrero.rotation.x = -0.10; B.sombrero.visible = false; B.todo = [B.retrato, telon, ...B.hombres, B.cinta, B.banda, B.abajo, B.arriba]; grupo.add(...B.todo); guardar(); return { grupo, ...c, suelto: grupo };
  },
  rotulos: [{ texto: 'HOMBRES NACIDOS|DE 1896 A 1996', de: 1.29, a: 3.02, y: 136, px: 60 }, { texto: '+ 11 CM', de: 3.09, a: 4.62, y: 112, px: 100, color: '#ffd23f' }, { texto: '1896', de: 3.09, a: 4.62, en: [PAR[0], MESA, ZP], dy: 150, px: 52 }, { texto: '1996', de: 3.09, a: 4.62, en: [PAR[1], MESA, ZP], dy: 150, px: 52 }],
  planos: [
    { tipo: 'PM', en: 'Pero', cuadros: [['15a', 'alza_la_vista', 0.4], ['15b', 'la_foto_mas_antigua', 1.0]], montar: montarEn(alzaLaVista) },
    { tipo: 'PD', en: 'hombres', cuadros: [['15c', 'salen_del_marco', 1.9], ['15d', 'llega_al_ultimo', 2.7], ['15e', 'once_centimetros', 3.7]], montar: montarEn(fila) },
    { tipo: 'PM', en: 'Ese', cuadros: [['15f', 'la_cinta_junto_al_novio', 5.4], ['15g', 'se_da_cuenta', 6.2], ['15h', 'enrolla_la_cinta', 6.9]], montar: montarEn(cinta) },
  ],
});
