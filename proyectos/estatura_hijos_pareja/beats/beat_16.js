// Beat 16 · «Los niños comieron mejor…» · hambre, alivio y freno. 
import { armarBeat } from '../utileria/montaje.js';
import { cena, montarEn, TODOS } from '../utileria/mundo.js';
import { posarFamilia, brillo, MESA } from '../utileria/familia.js';
import { palabras } from '../utileria/animar.js';
import { pan } from '../utileria/comida.js';
import { actua, parpadea, sube, gesto, mez, golpe, pulso, parado, camaraEntre } from '../utileria/movimiento.js';
import { crearVelo, crearJarabe, crearBrazo, muñecaDe, crearFila } from '../utileria/prop_b16.js';

const B = 'beat_16'; const w = palabras(B); let x = null; // piezas propias de la escena
const ver = (...ks) => { for (const [k, o] of Object.entries(x)) o.visible = ks.includes(k); };
/* Mesa de otro tiempo: solo un plato al centro. De la niña se ven el vestido y las manos; su cara se guarda para la 17. */
function mesaVieja(e, conNina = true) { e.solo('cuarto', ...(conNina ? ['nina'] : [])); e.cubiertos.visible = e.fuente.visible = e.servilletas.visible = e.vasos.visible = false; e.platos.children.forEach((p, i) => { p.visible = i === 1; }); if (conNina) e.extra.nina.cabeza.visible = e.extra.nina.cuello.visible = false; }
const porcion = (e, i, poca) => e.platos.children[i].children.forEach((o, k) => { o.visible = k < 2 || !!o.userData.nina === poca; });
const quietas = (z = -0.64, dx = 0.36) => ({ manoI: { en: [0.02 + dx, MESA + 0.045, z], dedos: [-0.12, 0, 1], palma: [0, -1, 0], pose: 'apoyada', codo: [0.8, -0.5, -0.4] }, manoD: { en: [0.02 - dx, MESA + 0.045, z], dedos: [0.12, 0, 1], palma: [0, -1, 0], pose: 'apoyada', codo: [-0.8, -0.5, -0.4] } });

/* La comida cae al plato, una cosa tras otra: puré, pollo y chícharos. El plato es propio: el de la mesa no se toca. */
const SIRVE = [1.00, 1.07, 1.14];
function servir(e, t) {
  x.plato.position.copy(e.platos.children[1].position); const hijos = x.plato.children; hijos.forEach((o, k) => { if (k < 2) return; if (o.userData.nina) { const q = 1 - sube(t, 0.96, 0.10); o.visible = q > 0.01; o.scale.setScalar(Math.max(0.01, q)); return; } const a = SIRVE[k - 2]; const q = sube(t, a, 0.15); o.visible = t > a; o.position.y = x.alturas[k] + 0.34 * (1 - q); const r = 0.10 * golpe(t, a + 0.13, 0.30, 5); o.scale.set(1 + r, 1 - r, 1 + r); });
}
const con = (m, dx, dy, dz) => ({ ...m, en: [m.en[0] + dx, m.en[1] + dy, m.en[2] + dz] });
const JARABE = [0.42, MESA + 0.17, -0.20];

function elPlato(e, camara, t) {
  if (t < w('enfermaron') - 0.06) {
    /* el plato casi vacío; en «mejor» se llena, vuelve el color y la cámara baja a mirarlo */
    mesaVieja(e); e.platos.children[1].visible = false; ver('velo', 'jarabe', 'plato'); servir(e, t); const q = quietas(); const entra = sube(t, 0.02, 0.36); const salta = pulso(t, 0.98, 0.30); const acerca = sube(t, 1.42, 0.30);
    e.extra.nina.posar({ pos: [0.02, 0.86, -1.0], inclina: 0.02 * pulso(t, 0.3, 0.7), manoI: con(q.manoI, 0.02 * (1 - entra) + 0.02 * salta - 0.03 * acerca, 0.045 * salta, -0.09 * (1 - entra) - 0.02 * salta), manoD: con(q.manoD, -0.02 * (1 - entra) - 0.02 * salta + 0.03 * acerca, 0.045 * salta, -0.09 * (1 - entra) - 0.02 * salta) }); x.jarabe.position.set(0.25, MESA, -0.06); x.jarabe.rotation.y = 0.5;
    const k = sube(t, 0.92, 0.36); const z = 0.05 * sube(t, 0, 0.9) * (1 - k); const c = camara(...camaraEntre(t, 0.92, 0.36, [[0.05, 3.04 - z, 0.50], [0.05, 1.13, -0.28], 38], [[0.06, 2.42, 0.99], [0.05, 1.13, -0.23], 38])); x.velo.poner(c, 0.30 * (1 - sube(t, 0.98, 0.26))); return;
  }
  if (t < w('crecían') - 0.06) { // una mano grande se lleva el frasco: ya no hace falta
    mesaVieja(e, false); ver('jarabe', 'adulta'); porcion(e, 1, false); const cierra = sube(t, 1.76, 0.16); const alza = sube(t, 1.90, 0.20); const va = sube(t, 2.20, 0.46); const llega = 1 - sube(t, 1.62, 0.24); const giro = -1.3 - 0.25 * va;
    const f = [JARABE[0] + 0.72 * va, JARABE[1] - 0.10 * (1 - alza) + 0.10 * va, JARABE[2] + 0.30 * va]; x.jarabe.position.set(f[0], f[1] - 0.07, f[2]); x.jarabe.rotation.y = giro; const d = { dedos: [-0.45, 0.05, -0.90], palma: [-0.88, -0.05, 0.42], escala: 1.12 }; const m = muñecaDe(f, { ...d, lado: 1 }, [0, -0.062, 0.082]); const lejos = [0.20 * llega, 0.02 * llega, 0.20 * llega];
    x.adulta.poner({ en: m.map((v, i) => v + lejos[i]), ...d, pose: ['placa', 'agarre', 0.12 + 0.43 * cierra], desde: [1.02 + 0.72 * va + lejos[0], MESA + 0.36 - 0.05 * (1 - alza) + 0.10 * va, 0.42 + 0.30 * va + lejos[2]] }); const z = 0.05 * sube(t, 1.7, 1.0); camara([0.78 - z, 1.88 - z, 1.42 - z], [0.36 - 0.10 * va, 1.21, -0.26], 32); return;
  }
  /* llegan más manos; después cada una toma lo suyo y el pan se va con quien lo pidió */
  mesaVieja(e); ver('verde', 'rojo', 'ocre', 'panes'); e.platos.children[0].visible = e.platos.children[2].visible = true; e.platos.children[0].position.set(-0.30, MESA, 0.10); e.platos.children[2].position.set(0.40, MESA, 0.10); for (const i of [0, 1, 2]) porcion(e, i, false);
  const lleva = sube(t, 3.36, 0.52); const alza = sube(t, 3.30, 0.18); const q = quietas(-0.60, 0.33); const toma = sube(t, 3.42, 0.34); e.extra.nina.posar({ pos: [0.02, 0.86, -1.0], inclina: 0.06 * toma, manoI: con(q.manoI, -0.07 * toma, 0.02 * toma, 0.10 * toma), manoD: con(q.manoD, 0.07 * toma, 0.02 * toma, 0.10 * toma) });
  const entra = (a, D, m, dx, dy, dz) => { const k = 1 - gesto(t, a, D, 0.5); return { ...m, en: [m.en[0] + dx * k, m.en[1] + dy * k, m.en[2] + dz * k], desde: [m.desde[0] + dx * k, m.desde[1] + dy * k, m.desde[2] + dz * k] }; }; const pica = (a) => 0.022 * pulso(t, a, 0.26);
  const verde = entra(2.74, 0.34, { en: [-0.50, MESA + 0.10 + pica(3.30) + pica(3.70), 0.20], dedos: [0.92, -0.22, -0.15], palma: [0.1, -1, 0], pose: 'copa', desde: [-0.98, MESA + 0.24, 0.46] }, -0.42, 0.06, 0.16); x.verde.poner(verde);
  x.rojo.poner(entra(2.80, 0.34, { en: [0.62, MESA + 0.10 + pica(3.48) + pica(3.88), 0.20], dedos: [-0.92, -0.22, -0.15], palma: [-0.1, -1, 0], pose: 'copa', desde: [1.10, MESA + 0.24, 0.46] }, 0.42, 0.06, 0.16));
  const o = [0.02 * lleva, 0.05 * alza + 0.05 * lleva, 0.75 * lleva]; x.ocre.poner(entra(2.82, 0.35, { en: [0.08 + o[0], MESA + 0.13 + o[1], 0.62 + o[2]], dedos: [-0.05, -0.30, -1], palma: [0, -1, 0.2], pose: 'copa', desde: [0.27 + o[0], MESA + 0.44 + o[1], 1.55 + o[2]] }, 0.05, 0.10, 0.55)); x.panes.position.set(0.055 + o[0], MESA + 0.045 + o[1], 0.44 + o[2]);
  const c = camaraEntre(t, 2.70, 0.46, [[0.05, 3.05, 0.80], [0.05, 1.13, 0.02], 41], [[0.05, 3.80, 1.20], [0.05, 1.13, 0.16], 41]); c[0][1] += 0.16 * sube(t, 3.2, 0.95); camara(...c);
}

/* la fila del siglo: los primeros escalones suben, los últimos casi no */
const MIRAN = { novio: { giro: 0.05, inclina: 0.10, cabeza: [0.16, 0.12, 0], cara: { ceja: 0.3, pena: 0.1, boca: 0, abre: 0.85, mira: [0.10, -0.35] } }, hija: { inclina: 0.06, cabeza: [0.14, 0.40, 0], cara: { ceja: 0.4, boca: 0.1, abre: 0.9, mira: [0.2, -0.3] } }, hermano: { inclina: 0.08, cabeza: [0.20, -0.22, 0], cara: { ceja: 0.5, pena: 0.1, boca: 0, abre: 0.88, mira: [-0.1, -0.35] } } };
const VE = (q, o) => ({ ...MIRAN[q], ...o, cara: { ...MIRAN[q].cara, ...(o.cara || {}) } });
function laFila(e, camara, t) {
  e.solo(...TODOS); ver('fila'); e.fuente.visible = e.servilletas.visible = e.vasos.visible = e.cubiertos.visible = e.tenedor.visible = false; e.platos.children[3].visible = false;
  /* los hombres se levantan en ola; el hilo corre de coronilla en coronilla y al final ya casi no sube */
  const hilo = t < 4.32 ? -1 : t < 4.80 ? 6.2 * sube(t, 4.30, 0.30) : mez(6.2, 10, sube(t, 4.80, 0.94)); x.fila.enLinea(hilo, (m, i) => { parado(t, m, 4.06 + i * 0.030, 0.30); }); x.fila.hilo.visible = hilo > 0.1;
  const novio = parpadea(t, actua(t, VE('novio', { cabeza: [0.16, -0.10, 0], cara: { mira: [-0.12, -0.35] } }), [4.28, 0.30, MIRAN.novio], [4.90, 0.40, { cabeza: [0.14, 0.20, 0.02], cara: { ...MIRAN.novio.cara, mira: [0.16, -0.32] } }], [5.60, 0.34, MIRAN.novio]), 4.92, 5.64);
  const hermano = parpadea(t, actua(t, VE('hermano', { cabeza: [0.18, -0.34, 0], cara: { mira: [-0.2, -0.32] } }), [5.10, 0.40, { cabeza: [0.16, -0.14, 0], cara: { ...MIRAN.hermano.cara, ceja: 0.75, mira: [0, -0.32] } }], [5.62, 0.34, MIRAN.hermano]), 5.58); const hija = parpadea(t, MIRAN.hija, 4.34);
  posarFamilia(e, t, { hija, novio, hermano, suegra: { giro: 1.95, inclina: 0.06, manoD: null } }); const X = mez(x.fila.x(2.6), x.fila.x(8.2), sube(t, 4.70, 1.40)); camara([X, 1.72, 2.86], [X, 1.50, 0.34], 32);
}
function ellaNoLaMira(e, camara, t) {
  e.solo(...TODOS); ver('fila'); e.reves.visible = true; e.fuente.visible = e.servilletas.visible = e.vasos.visible = e.cubiertos.visible = e.tenedor.visible = false; for (const i of [1, 2]) e.platos.children[i].visible = false; x.fila.ultimos(4, [0.00, 0.92], [0.08, 0.50], 1.50); x.fila.hilo.visible = false;
  const suegra = parpadea(t, actua(t, { giro: 1.45, inclina: 0.03, cabeza: [0.00, 0.06, -0.02], cara: { ceja: 0.35, pena: 0.35, boca: -0.12, ancho: 0.052, abre: 0.92, mira: [0.10, -0.10] } }, [6.22, 0.26, { inclina: 0.05, cabeza: [0.08, 0.02, -0.04], cara: { ceja: 0.2, pena: 0.65, boca: -0.30, ancho: 0.050, abre: 0.78, mira: [0.02, -0.22] } }], [6.72, 0.34, { inclina: 0.12, cabeza: [0.26, 0.02, -0.05], cara: { ceja: 0.15, pena: 0.95, boca: -0.55, ancho: 0.048, abre: 0.50, mira: [0.02, -0.45] } }]), 6.72, 7.26);
  posarFamilia(e, t, { suegra: { ...suegra, manoD: null, manoI: null } }); const z = 0.16 * sube(t, 6.62, 0.46) + 0.03 * sube(t, 7.1, 0.5); camara([1.58 - z, 2.10, 0.86], [-1.14, 1.76, 0.62], 33);
}

export const beat16 = armarBeat({
  id: B, ambiente: 0.34,
  construir(ctx, { grupo }) {
    const panes = pan(); panes.position.set(0.055, MESA + 0.045, 0.44); panes.rotation.y = 0.3; panes.scale.setScalar(0.85);
    const c = cena(); const plato = c.platos.children[1].clone(); const alturas = plato.children.map((o) => o.position.y);
    x = { plato, velo: crearVelo(), jarabe: crearJarabe(), adulta: crearBrazo({ s: -1, piel: '#b87650', manga: '#4f7fa8', escala: 1.12, larga: true }), verde: crearBrazo({ s: 1, piel: '#d39a72', manga: '#1f8f7c', escala: 0.98 }), rojo: crearBrazo({ s: -1, piel: '#b87650', manga: '#c4472f', escala: 0.98 }), ocre: crearBrazo({ s: -1, piel: '#c98a63', manga: '#e39a22', escala: 0.98 }), panes, fila: crearFila() }; grupo.add(...Object.values(x)); ver(); Object.defineProperty(x, 'alturas', { value: alturas }); return { grupo, ...c, suelto: grupo };
  },
  rotulos: [{ texto: 'EN VARIOS PAÍSES|CASI SE FRENÓ', de: w('estirón'), a: 7.6, y: 124, px: 60 }],
  planos: [
    { tipo: 'CEN', en: 'Los', cuadros: [['16a', 'plato_casi_vacio', 0.5], ['16b', 'plato_lleno', 1.3], ['16c', 'se_va_el_jarabe', 2.1], ['16d', 'mas_ninos', 3.2]], montar: montarEn(elPlato) },
    { tipo: 'PD', en: 'varios', cuadros: [['16e', 'la_fila_sube', 4.6], ['16f', 'casi_sin_escalon', 6.0]], montar: montarEn(laFila) },
    { tipo: 'PR', en: 'casi', cuadros: [['16g', 'ella_detras', 6.5], ['16h', 'baja_los_ojos', 7.1]], montar: montarEn(ellaNoLaMira) },
  ],
});
