// Beat 17 · «La suegra bajó la mirada…» · tristeza vieja.
import { armarBeat } from '../utileria/montaje.js';
import { cena, montarEn, TODOS } from '../utileria/mundo.js';
import { posarFamilia, dePie, brillo, SITIO, MESA } from '../utileria/familia.js';
import { palabras } from '../utileria/animar.js';
import { pellizcar } from '../utileria/agarres.js';
import { actua, parpadea, sube, gesto, mez, pulso, golpe, manoEntre, camaraEntre } from '../utileria/movimiento.js';
import { V3 } from '../utileria/malla.js';
import { marcoDe, lentesEn, lentesEntre, medioPan, sombraDedo, crearPatio } from '../utileria/prop_b17.js';

const B = 'beat_17'; const w = palabras(B); let x = null; const ver = (...ks) => { for (const [k, o] of Object.entries(x)) for (const q of [o].flat()) q.visible = ks.includes(k); };
const VIEJA = { ceja: 0.10, pena: 1.10, boca: -0.65, ancho: 0.048, abre: 0.50, mira: [0.03, -0.45] };

const mezV = (a, b, k) => a.map((v, i) => mez(v, b[i], k));

/* 1 · baja la mirada y se quita los lentes: los dedos toman la varilla y ya no la sueltan */
function seLosQuita(e, camara, t) {
  e.solo(...TODOS); ver(); e.reves.visible = true; const g = 0.90; const m = marcoDe(SITIO.suegra, g);
  const pose = parpadea(t, actua(t, { giro: g, inclina: 0.05, cabeza: [0.13, 0.05, -0.03], cara: { ...VIEJA, pena: 0.85, boca: -0.45, abre: 0.68, mira: [0.04, -0.30] } }, [0.04, 0.32, { inclina: 0.08, cabeza: [0.24, 0.03, -0.05], cara: VIEJA }], [1.18, 0.42, { inclina: 0.10, cabeza: [0.28, 0.02, -0.07], cara: { ...VIEJA, abre: 0.36, pena: 1.2, boca: -0.75 } }]), 0.72);
  const posa = (manoD) => posarFamilia(e, t, { suegra: { ...pose, manoI: null, manoD } }); posa(null);
  /* punto que pellizcan, en coordenadas de los lentes: de la varilla a la bisagra */
  const fin = [m.P(0.48, 0.05, 1.53 - 0.03 * sube(t, 1.2, 0.5)), m.D(1, 0.10, 0), { cae: 0.30, ladeo: 0.10 }]; const o = e.suegra.lentes; o.updateWorldMatrix(true, true); const a = o.worldToLocal(e.suegra.punto([-0.36, 0.02, 0.30])); const q = lentesEn(e.suegra, ...fin); const L = m.D(0, 0.035, 0); const b = o.worldToLocal(V3(q.der.x + L[0], q.der.y - 0.005, q.der.z + L[2]));
  const k = sube(t, 0.50, 0.52); const en = lentesEntre(e.suegra, ...fin, k); const toma = en(a.clone().lerp(b, sube(t, 0.50, 0.40))); const u = sube(t, 0.52, 0.44);
  const mano = pellizcar(e.suegra, -1, toma.toArray(), { dedos: mezV(m.D(-0.15, 0.55, 0.80), m.D(0.25, 0.62, 0.72), u), palma: mezV(m.D(-0.65, 0.65, -0.35), m.D(-0.55, 0.60, -0.45), u), codo: mezV(m.D(0.1, -0.8, -1), m.D(0.1, -0.7, -1), u) });
  const baja = { en: m.P(0.36, -0.44, 1.22), dedos: m.D(0.35, 0.30, 0.75), palma: m.D(-0.55, 0.60, -0.35), pose: 'relajada', codo: m.D(0.1, -0.8, -1) }; posa(t < 0.36 ? manoEntre(baja, mano, sube(t, -0.06, 0.42), m.D(0.10, -0.04, 0)) : mano); lentesEntre(e.suegra, ...fin, k);
  const z = 0.10 * sube(t, 0.9, 0.8); camara(m.P(2.85 - z, 0.12, 1.86), m.P(0.1, 0.0, 1.61), 31);
}

/* 2 · era ella: la niña levanta la cara y tiene sus mismos ojos; luego parte un pan pequeño para que dure */
function laNina(e, camara, t) {
  e.solo('nina', 'cuarto', 'sillas', 'tenedorNina'); e.extra.nina.cabeza.visible = e.extra.nina.cuello.visible = true; /* la 16 se la esconde */ e.cubiertos.visible = e.fuente.visible = e.servilletas.visible = e.vasos.visible = false; e.platos.children[1].children.forEach((o, i) => { o.visible = i < 2 || !!o.userData.nina; });
  const p = e.extra.nina; const cara = { pena: 0.9, ceja: 0.2, boca: -0.5, ancho: 0.045, abre: 0.9, mira: [0, 0.05] }; const PAN = [0.02, 1.350, -0.535];
  /* las manos bajan al regazo, suben con el pan entero, lo parten y ella guarda una mitad */
  const abre = sube(t, 2.56, 0.18) + 0.10 * golpe(t, 2.72, 0.3, 4); const jala = pulso(t, 2.46, 0.20); const trae = sube(t, 2.24, 0.26); const guarda = sube(t, 3.02, 0.36); const y0 = -0.26 * (1 - trae); const z0 = -0.14 * (1 - trae);
  const mitad = (s) => [PAN[0] + s * (0.032 * abre), PAN[1] + y0 - 0.008 * jala - (s < 0 ? 0.085 * guarda : 0), PAN[2] + z0 + (s < 0 ? 0.02 * guarda : 0)];
  const quieta = (s) => ({ en: [0.02 + s * 0.365, MESA + 0.045, -0.64], dedos: [-s * 0.12, 0, 1], palma: [0, -1, 0], pose: 'apoyada', codo: [s * 0.8, -0.5, -0.4] }); const regazo = (s) => ({ en: [0.02 + s * 0.30, MESA - 0.04, -0.83], dedos: [-s * 0.40, 0.05, 0.85], palma: [-s * 0.45, -0.75, -0.2], pose: 'relajada', codo: [s * 0.9, -0.6, -0.3] });
  const agarra = (s) => { const c = mitad(s); return { en: [c[0] + s * 0.203, c[1] - 0.050, c[2] - 0.120], dedos: [-s * 0.50, 0.18, 0.80], palma: [-s * 0.80, -0.35, -0.42], pose: ['copa', 'placa', 0.7], codo: [s * 0.9, -0.6, -0.3] }; };
  const mano = (s) => (t < 2.24 ? manoEntre(quieta(s), regazo(s), sube(t, 2.04, 0.20), [0, 0.05, 0]) : manoEntre(regazo(s), agarra(s), sube(t, 2.20, 0.18)));
  ver(...(t >= 2.24 ? ['pan'] : [])); const r = parpadea(t, actua(t, { inclina: 0.04, cabeza: [0.26, 0, 0.02], cara: { ...cara, abre: 0.60, mira: [0, -0.42] } }, [1.78, 0.21, { inclina: 0, cabeza: [-0.04, 0, 0], cara }], [2.08, 0.34, { inclina: 0.04, cabeza: [0.16, 0, 0], cara: { ...cara, abre: 0.70, mira: [0, -0.42] } }], [2.50, 0.26, { cabeza: [0.14, 0, 0.03], cara: { ...cara, abre: 0.72, boca: -0.4, mira: [0, -0.40] } }], [3.00, 0.34, { cabeza: [0.17, -0.10, 0.05], cara: { ...cara, abre: 0.62, boca: -0.55, mira: [-0.16, -0.44] } }]), 2.10, 3.02);
  p.posar({ pos: [0.02, 0.86, -1.0], ...r, manoI: mano(1), manoD: mano(-1) }); brillo(p); x.pan.forEach((o, i) => { const s = i ? -1 : 1; o.position.set(...mitad(s)); o.rotation.set(0.25, -s * 0.16 * abre, s * (0.16 * abre - 0.10 * jala * (1 - abre))); });
  const c = camaraEntre(t, 1.72, 0.27, [[0.1, 1.95, 2.3], [0.02, 1.44, -0.9], 30], [[0.1, 1.95, 2.3], [0.02, 1.62, -0.9], 30]); const v = sube(t, 2.10, 0.50); camara([c[0][0], c[0][1], 2.3 - 0.2 * v - 0.10 * sube(t, 2.9, 0.6)], [c[1][0], c[1][1] - 0.12 * v, c[1][2]], 30);
}

/* 3 · el patio: pequeña en el cuadro; las sombras de los dedos la señalan como ella señaló al novio */
const DEDOS = [[-0.40, 2.12, -0.40, 0.50], [-0.52, 1.36, 0.05, 0.46], [0.42, 2.16, Math.PI + 0.42, 0.50], [0.54, 1.38, Math.PI - 0.05, 0.46]]; const LLEGAN = [4.18, 4.34, 4.26, 4.42];
function laEscuela(e, camara, t) {
  e.solo('nina'); e.extra.nina.cabeza.visible = e.extra.nina.cuello.visible = true; ver('patio', 'dedos'); const p = e.extra.nina; const Z = -1.12; const h = sube(t, 4.20, 0.36); const encoge = sube(t, 4.98, 0.40);
  const abraza = (s) => ({ en: [s * (-0.10 - 0.012 * encoge), 1.02 + 0.02 * encoge + (s > 0 ? 0.035 : 0), Z + 0.31 + (s > 0 ? 0.05 : 0)], dedos: [-s * 0.95, 0.28, 0.0], palma: [0, -0.1, -1], pose: 'copa', codo: [s * 0.9, -0.9, 0.1] });
  const T = { pena: 1.1, ceja: 0.25, boca: -0.6, ancho: 0.040, abre: 0.82 }; const r = parpadea(t, actua(t, { inclina: 0.10, cabeza: [0.08, -0.16, 0.03], cara: { ...T, abre: 0.80, mira: [-0.1, -0.15] } }, [3.60, 0.24, { inclina: 0.13, cabeza: [0.16, -0.10, 0.06], cara: { ...T, abre: 0.70, mira: [0, -0.35] } }], [4.22, 0.20, { cabeza: [0.08, 0.16, 0.02], cara: { ...T, abre: 0.98, mira: [0.25, 0.12] } }], [4.44, 0.20, { inclina: 0.18, cabeza: [0.16, 0, 0.06], cara: { ...T, mira: [0, 0.10] } }], [4.80, 0.18, { cabeza: [0.17, -0.12, 0.06], cara: { ...T, mira: [-0.28, 0.08] } }], [5.02, 0.34, { inclina: 0.23, cabeza: [0.30, 0.02, 0.08], cara: { ...T, pena: 1.25, abre: 0.50, boca: -0.8, mira: [0, -0.42] } }]), 4.24, 5.02);
  p.posar(dePie(p, 0, Z, { ...r, manoI: abraza(1), manoD: abraza(-1), pies: [[-0.075, 0.066, Z + 0.02, 0.18], [0.075, 0.066, Z + 0.02, -0.18]] })); brillo(p);
  /* cada sombra entra desde su lado, crece y vuelve a pinchar */
  x.dedos.forEach((o, i) => { const [a, y, g, k] = DEDOS[i]; const s = 1 - gesto(t, LLEGAN[i], 0.24, 1.0); const pica = 0.07 * pulso(t, 4.80 + i * 0.09, 0.24) + 0.06 * pulso(t, 5.20 + i * 0.05, 0.22); const d = -1.5 * s + pica; o.señala(a + Math.cos(g) * d, y + Math.sin(g) * d, x.patio.z + 0.003, g, k * (1 - 0.3 * Math.max(0, s))); o.visible = t > LLEGAN[i]; });
  const c = camaraEntre(t, 4.08, 0.54, [[0.5, 2.6, 11.4], [0.25, 1.42, -1.2], 34], [[0.1, 1.75, 5.1], [0, 0.72, -1.2], 34]); c[0][2] -= 0.35 * sube(t, 3.58, 0.5) * (1 - h) + 0.30 * sube(t, 4.75, 0.8); camara(...c);
}

/* 4 · guarda al niño de papel entre las manos; el novio la ve y deja de defenderse */
function loGuarda(e, camara, t) {
  e.solo(...TODOS, 'papel'); ver(); e.muñecos('nino'); e.reves.visible = true; e.fuente.visible = e.servilletas.visible = e.vasos.visible = false; const DEFIENDE = { ceja: 0.05, enojo: 0.35, pena: 0.1, boca: -0.32, ancho: 0.052, abre: 0.76, mira: [-0.28, -0.02] };
  const novio = parpadea(t, actua(t, { giro: -0.20, inclina: 0, cabeza: [0.02, -0.34, 0.02], cara: DEFIENDE }, [6.58, 0.26, { giro: -0.35, inclina: 0.10, cabeza: [0.10, -0.42, 0.15], cara: { ceja: 0.60, pena: 1.0, boca: 0.15, ancho: 0.052, abre: 0.94, mira: [-0.28, -0.05] } }]), 6.60, 7.02);
  const el = t >= w('nieto') - 0.06; const g = el ? 1.98 : 0.95; const m = marcoDe(SITIO.suegra, g); const cierra = sube(t, 5.54, 0.34); const pecho = sube(t, 6.06, 0.46); const f = 0.50 - 0.035 * pecho; const n = m.P(f, 0, el ? 1.20 : 1.225 + 0.015 * pecho); e.M.nino.colocar(...n, g);
  const mano = (s) => ({ en: m.P(f - 0.06, s * (0.138 + 0.09 * (1 - cierra)), n[1] + 0.065 - 0.03 * (1 - cierra)), dedos: m.D(0.42, -s * 0.20, 0.85), palma: m.D(0.12, -s * 1, 0.05), pose: ['relajada', 'copa', cierra], codo: m.D(-0.3, s * 0.8, -1), estira: 1.05 });
  const suegra = parpadea(t, actua(t, { giro: g, inclina: 0.06, cabeza: [0.17, 0, 0.02], cara: { ...VIEJA, boca: -0.5, abre: 0.62, mira: [0, -0.42] } }, [5.60, 0.34, { inclina: 0.08, cabeza: [0.24, 0, 0.06], cara: { ...VIEJA, boca: -0.35, abre: 0.58, mira: [0, -0.42] } }], [6.10, 0.40, { inclina: 0.11, cabeza: [0.27, 0, 0.11], cara: { ...VIEJA, boca: -0.25, abre: 0.46, mira: [0, -0.44] } }]), 5.72);
  posarFamilia(e, t, { novio, hija: { cabeza: [0.10, -0.50, 0.08], cara: { ceja: 0.35, pena: 0.8, boca: -0.2, abre: 0.85, mira: [-0.2, -0.15] } }, suegra: { ...suegra, giro: g, manoI: mano(1), manoD: mano(-1) } });
  lentesEn(e.suegra, [-0.83, MESA + 0.055, 0.02], [0.85, 0, 0.5], { cae: 0 }); // los lentes esperan sobre el mantel
  if (el) { e.reves.visible = false; e.suegra.grupo.visible = e.M.nino.visible = false; const z = 0.12 * sube(t, 6.56, 0.6); camara([-0.74 + 0.2 * z, 2.28, 2.35 - z], [-0.26, 1.74, -0.8], 36); } else { const c = camaraEntre(t, 5.52, 0.44, [m.P(2.45, 0.10, 1.72), m.P(0.1, 0, 1.36), 31], [m.P(2.95, 0.10, 1.95), m.P(0.1, 0, 1.53), 31]); camara(...c); }
}

export const beat17 = armarBeat({
  id: B, ambiente: 0.34,
  construir(ctx, { grupo }) { x = { patio: crearPatio(), dedos: DEDOS.map(() => sombraDedo()), pan: [medioPan(1), medioPan(-1)] }; grupo.add(...Object.values(x).flat()); ver(); return { grupo, ...cena(), suelto: grupo }; },
  planos: [
    { tipo: 'PP', en: 'La', cuadros: [['17a', 'mano_a_los_lentes', 0.4], ['17b', 'sin_lentes', 1.1]], montar: montarEn(seLosQuita) },
    { tipo: 'CEN', en: 'niña', cuadros: [['17c', 'la_nina', 2.0], ['17d', 'parte_el_pan', 2.8]], montar: montarEn(laNina) },
    { tipo: 'PG', en: 'escuela', cuadros: [['17e', 'patio', 3.85], ['17f', 'sombras_de_dedos', 4.7]], montar: montarEn(laEscuela) },
    { tipo: 'PM', en: 'temía', cuadros: [['17g', 'guarda_al_nino', 6.0], ['17h', 'el_novio_entiende', 6.85]], montar: montarEn(loGuarda) },
  ],
});
