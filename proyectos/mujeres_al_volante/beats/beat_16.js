// Beat 16 · «Mándaselo a tu pareja y decidan hoy quién no toma en la próxima. Y que no le toque siempre a la misma persona.»
// El primer encuadre con los papeles cambiados: él, sobrio, de pie y con las llaves; el carro apagado y sin nadie dentro.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { llaves, botella, vaso, celular, rodajaLimon, sombraApoyo } from '../utileria/objetos.js';
import { manoCon, sujetar } from '../utileria/agarres.js';
import { caja, madera, mate } from '../utileria/malla.js';
import { lucesNoche } from '../utileria/lugar.js';
import { yemaEn } from '../utileria/laboratorio.js';
import { decorado, persona, entrar, gesto, NARANJA, AZUL, XEL, XELLA } from '../utileria/escena.js';
import { palabras, sube, curva, pulso, onda } from '../utileria/animar.js';
import { poses, viva, abrir, mecerLlaves, mecerPelo, golpe, camina } from '../utileria/accion.js';

const w = palabras('beat_16'); const CHOCA = w('misma'); const FIN = CHOCA - 0.02; const MESA = 1.0;
/* 1 · mesa de casa: ella le pasa el celular, él pulsa ENVIAR; luego ella lanza las llaves, que giran y lo señalan */
const TOCA = 1.02; const LANZA = 1.52; const PARA = 2.26;
const TEL = [{ p: [0.20, -0.02, 0.04] }, { t: 0.04, d: 0.46, p: [0.0, -0.02, 0.10] }, { t: 0.56, d: 0.30, p: [-0.12, -0.05, 0.14] }, { t: 1.22, d: 0.34, p: [-0.13, -0.27, 0.20] }]; // x, z y giro sobre la mesa
const telA = (t) => poses(t, TEL).p;
const APUNTA = -Math.PI / 2 + 0.04; const llaveA = (t) => { const s = Math.min(1, Math.max(0, (t - LANZA) / (PARA - LANZA))); const k = 1 - (1 - s) ** 2.2; const va = sube(t, 1.14, LANZA - 1.14); return { c: [0.62 - 0.22 * va - 0.38 * k, 0.10 - 0.04 * k], giro: APUNTA + 0.5 - 0.5 * k + Math.PI * 2 * (k - 1) }; }; // mano hasta LANZA; después desliza y gira sola
const plana = (x, z, s, alto = 0.044) => ({ en: [x, MESA + alto, z], dedos: [-s, -0.02, s * 0.12], palma: [0, -1, 0], codo: [s * 0.4, 0.3, z > 0 ? 1 : -1] });
const EL_MESA = { pos: [-0.86, 0.62, 0], giro: Math.PI / 2, inclina: 0.24, piso: null, cara: {} }; const DEDO = { dedos: [0.72, -0.52, -0.46], palma: [0.10, -0.80, 0.55], codo: [-0.4, 0.4, 1], pose: 'uno' };
/* 2 · el brindis: cada uno enseña lo suyo, cogen impulso y chocan justo en «misma» */
const VASO = [{ p: [-0.17, 1.74, 0.46] }, { t: w('Y') - 0.04, d: 0.30, q: 0.6, p: [-0.13, 1.80, 0.50] }, { t: 4.72, d: 0.24, p: [-0.17, 1.785, 0.49] }, { t: CHOCA - 0.15, d: 0.15, p: [-0.07, 1.80, 0.52] }];
const BOTE = [{ p: [0.27, 1.73, 0.47] }, { t: 3.44, d: 0.30, q: 0.6, p: [0.24, 1.82, 0.50] }, { t: 4.62, d: 0.32, p: [0.235, 2.03, 0.52] }, { t: CHOCA - 0.15, d: 0.15, p: [0.034, 2.025, 0.52] }];
const rebota = (t) => (t < CHOCA ? 0 : Math.exp(-(t - CHOCA) * 13) * Math.abs(Math.sin((t - CHOCA) * 24))); // se separan un pelo y vuelven a tocarse
const llave2 = (s) => { const k = sube(s, w('toque') - 0.12, 0.30) * (1 - sube(s, 4.86, 0.3)); return [-0.43 + 0.012 * onda(s, 1.3), 1.93 + 0.03 * k + 0.006 * k * onda(s, 0.33), 0.72 + 0.035 * k * onda(s, 0.66)]; }; // las balancea hacia nosotros, como en el beat 01
const EL2 = [
  { inclina: 0.0, cara: gesto('complicidad', { cabeza: [0.02, 0.04, 0.04], abreI: 0.88, abreD: 0.8, cejaI: 0.5, cejaD: 0.2, boca: 0.6, mira: [0.10, -0.16] }) },
  { t: w('Y') + 0.02, d: 0.28, q: 0.5, cara: gesto('complicidad', { cabeza: [-0.04, 0.06, 0.08], abreI: 0.88, abreD: 0.8, cejaI: 0.8, cejaD: 0.2, mira: [0.24, 0.0] }) },
  { t: w('toque') - 0.06, d: 0.26, q: 0.5, cara: gesto('complicidad', { cabeza: [-0.08, 0.02, 0.13], abreI: 0.9, abreD: 0.75, cejaI: 1.15, cejaD: 0.1, boca: 1.0, mira: [0.26, 0.0] }) },
  { t: 4.74, d: 0.24, inclina: -0.03, cara: gesto('complicidad', { cabeza: [-0.02, 0.08, 0.06], abreI: 0.95, abreD: 0.95, cejaI: 0.6, cejaD: 0.4, boca: 1.0, mira: [0.26, 0.02] }) },
  { t: CHOCA - 0.10, d: 0.22, q: 0.6, inclina: 0.0, cara: gesto('triunfo', { cabeza: [-0.04, 0.10, 0.06], boca: 1.05, abreBoca: 0.03, ceja: 0.4, mira: [0.26, 0.0] }) },
  { t: 5.56, d: 0.30, cara: gesto('triunfo', { cabeza: [0.0, 0.10, 0.10], boca: 1.15, abreBoca: 0.035, ceja: 0.55, mira: [0.26, -0.02] }) },
];
const ELLA2 = [
  { inclina: -0.02, cara: gesto('complicidad', { cabeza: [0.04, -0.04, -0.04], abreI: 0.85, abreD: 0.85, cejaD: 0.2, boca: 0.5, mira: [-0.20, -0.06] }) },
  { t: 3.42, d: 0.28, q: 0.5, cara: gesto('complicidad', { cabeza: [0.0, -0.06, -0.08], abreI: 0.85, abreD: 0.85, cejaD: 0.3, mira: [-0.26, 0.0] }) },
  { t: w('toque') + 0.08, d: 0.26, cara: gesto('complicidad', { cabeza: [0.06, -0.08, -0.05], abreI: 0.8, abreD: 0.8, cejaI: 1.0, cejaD: 0.3, mira: [-0.30, -0.18] }) },
  { t: 4.64, d: 0.26, inclina: -0.05, cara: gesto('complicidad', { cabeza: [-0.04, -0.08, -0.04], abreI: 0.95, abreD: 0.95, cejaI: 0.8, cejaD: 0.5, boca: 1.0, mira: [-0.26, 0.02] }) },
  { t: CHOCA - 0.10, d: 0.22, q: 0.6, inclina: -0.02, cara: gesto('triunfo', { cabeza: [-0.04, -0.10, -0.06], boca: 1.05, abreBoca: 0.035, mira: [-0.26, 0.0] }) },
  { t: 5.62, d: 0.30, cara: gesto('triunfo', { cabeza: [-0.02, -0.10, -0.12], boca: 1.15, abreBoca: 0.04, ceja: 0.7, mira: [-0.26, 0.0] }) },
];

export const beat16 = armarBeat({
  id: 'beat_16', ambiente: 0.16,
  rotulos: [...[['0', 180, 112, 92, NARANJA, w('Y') - 0.04], ['CERVEZAS', 180, 190, 46, NARANJA, w('Y') + 0.02], ['2', 540, 112, 92, AZUL, 3.46], ['CERVEZAS', 540, 190, 46, AZUL, 3.52]].map(([texto, x, y, px, color, de]) => ({ texto, x, y, px, color, de, a: FIN })), { texto: '¿A QUIÉN|LE TOCA?', de: FIN, y: 150, px: 78, color: '#ffd23f' }],
  construir(ctx, { grupo }) {
    const casa = new THREE.Group(); { const l = lucesNoche(casa, { clave: 1.5, naranja: 0.7, azul: 0.6, relleno: 0.9 }); l.clave.position.set(1.0, 5.2, 1.4); l.clave.shadow.radius = 7; const foco = new THREE.SpotLight('#ffd49a', 9, 5, 0.55, 0.8, 1.6); foco.position.set(0, 3.0, -0.2); foco.target.position.set(0, MESA, 0); casa.add(foco, foco.target); for (const x of [-0.62, -0.31, 0, 0.31, 0.62]) casa.add(caja(0.302, 0.06, 1.9, madera('#8a5a35', 1, 2), x, MESA - 0.03, 0, 0.008)); casa.add(caja(4, 0.05, 4, mate('#2b2438', { roughness: 0.9 }), 0, 0, 0)); }
    const otra = decorado({ sitioCarro: [-0.55, 0, -2.55], luces: { clave: 2.5, naranja: 2.2, azul: 3.0, relleno: 0.85 } }); { const k = otra.luces.clave.shadow; k.radius = 6; k.intensity = 0.55; } grupo.add(casa, otra);
    const el = persona('el'); const ella = persona('ella'); const ll = llaves(0.88); const bo = botella({ nivel: 0.35 }); const va = vaso(0.72); const li = rodajaLimon(); li.position.set(0.050, 0.105, 0); li.rotation.y = 0.5; va.add(li); const ce = celular().estado({ modo: 'enviar' }); const so = sombraApoyo(0.12, 0.6); const so2 = sombraApoyo(0.10, 0.5);
    return { sets: { casa, otra }, actores: [el, ella, ll, bo, va, ce, so, so2], el, ella, ll, bo, va, ce, so, so2, marcas: { rostros: [el, ella] } };
  },
  planos: [
    { tipo: 'PD', en: 'Mándaselo', cuadros: [['b16_p1', 'el celular pasa a él', 0.52], ['b16_p2', 'las llaves apuntan a él', 2.6]], montar(e, camara, t) { // mesa de casa, desde arriba
      const { el, ella, ll, ce, so, so2 } = e; entrar(e, 'casa', [el, ella, ll, ce, so, so2]); const y = MESA; const pulsa = t >= TOCA && t < TOCA + 0.14; ce.estado({ modo: 'enviar', ...(pulsa ? { pulsa: 1 } : t >= TOCA + 0.14 ? { listo: 1 } : {}) });
      const ponTel = ([x, z, g]) => { ce.position.set(x, y + 0.008, z); ce.rotation.set(-Math.PI / 2, 0, g); ce.updateMatrixWorld(true); }; const T = telA(t);
      /* el índice de él: se calcula una vez sobre el botón, con el celular quieto */
      if (!e.boton) { ponTel(telA(TOCA)); const m = ce.localToWorld(new THREE.Vector3(0.004, -0.0766, 0.012)).toArray(); e.boton = yemaEn(el, 'D', m, [m[0] - 0.14, m[1] + 0.12, m[2] + 0.10], (en) => el.posar({ ...EL_MESA, manoD: { en, ...DEDO } })); }
      ponTel(T); so.position.set(T[0], y + 0.001, T[1]); so.scale.set(0.8, 1.2, 1);
      const L = llaveA(t); const dir = [-Math.sin(L.giro), -Math.cos(L.giro)]; ll.position.set(L.c[0] + dir[0] * 0.13, y + 0.014, L.c[1] + dir[1] * 0.13); ll.rotation.set(-Math.PI / 2, 0, L.giro); ll.encarar(0); ll.tintinear(0.10 * (sube(t, LANZA, 0.1) - sube(t, PARA - 0.10, 0.22))); so2.position.set(L.c[0] - dir[0] * 0.02, y + 0.0012, L.c[1]); so2.scale.set(1.5, 0.9, 1);
      /* manos de él: la izquierda recibe el celular y lo aparta; la derecha pulsa y al final se abre: le toca */
      const llega = 1 - sube(t, 0.10, 0.36); const suya = T[0] < 0.001 ? T : [0, -0.02, 0.1]; const manoI = plana(suya[0] - 0.255 - 0.16 * llega, suya[1] - 0.015 - 0.03 * llega, -1); manoI.pose = 'relajada';
      const q = plana(-0.40, 0.24, -1); const pon = sube(t, 0.62, 0.28); const baja = sube(t, TOCA - 0.12, 0.12) * (1 - sube(t, TOCA + 0.12, 0.12)); const quita = sube(t, TOCA + 0.18, 0.34); const k = pon * (1 - quita); const M = (n) => camina(q[n], DEDO[n], k); const fin = plana(-0.37, 0.09, -1); const f = sube(t, 1.50, 0.40);
      const manoD = { en: camina(camina(q.en, fin.en, f), e.boton, k).map((v, i) => v + (i === 1 ? 0.035 * k * (1 - baja) + 0.04 * Math.sin(Math.PI * pon) * (1 - quita) : 0)), dedos: M('dedos'), palma: M('palma'), codo: M('codo'), pose: k > 0 ? ['relajada', 'uno', Math.min(1, k * 1.4)] : 'relajada' };
      const si = sube(t, w('toma') + 0.10, 0.30); if (si > 0) { manoD.en[1] += 0.05 * si; manoD.palma = camina(manoD.palma, [0.55, -0.55, -0.5], si); manoD.pose = ['relajada', 'abierta', si]; }
      el.posar({ ...EL_MESA, inclina: 0.24 + 0.006 * onda(t, 3.1), manoI, manoD });
      /* manos de ella: empuja el celular y retrocede; la otra lanza las llaves y remata con un toque */
      const suelta = sube(t, 0.60, 0.36); const suTel = t < 0.56 ? T : [0, -0.02, 0]; const eD = plana(suTel[0] + 0.225 + 0.175 * suelta, suTel[1] - 0.20 * suelta, 1); eD.pose = 'relajada';
      const C = llaveA(Math.min(t, LANZA)).c; const va2 = sube(t, LANZA, 0.22); const vuelve = sube(t, PARA - 0.06, 0.26); const x0 = C[0] + 0.20; const eI = plana(x0 + (0.46 - x0) * va2 - 0.13 * vuelve, 0.16 - 0.04 * vuelve, 1); eI.en[1] += 0.03 * va2 * (1 - vuelve); eI.pose = ['relajada', 'abierta', va2];
      ella.posar({ pos: [0.82, 0.62, 0], giro: -Math.PI / 2, inclina: 0.24 + 0.006 * onda(t, 3.1, 0.4), piso: null, cara: {}, manoD: eD, manoI: eI });
      const c = curva((t - 1.1) / 0.9); camara([0, 2.72 - 0.10 * c, 0.16], [0, MESA, 0.10 - 0.05 * c], 40);
    } },
    { tipo: 'PM', en: 'Y', cuadros: [['b16_p3', 'papeles cambiados', 4.1], ['b16_p4', '¿a quién le toca?', 5.65]], montar(e, camara, t) { // como el primer plano del video, al revés
      const { el, ella, ll, bo, va } = e; entrar(e, 'otra', [el, ella, ll, bo, va]); const r = rebota(t); const V = poses(t, VASO).p.slice(); const B = poses(t, BOTE).p.slice(); V[0] -= 0.010 * r; B[0] += 0.016 * r; const K = llave2(t);
      el.posar({ pos: [XEL, el.alto, 0], giro: 0.45, ...abrir(viva(poses(t, EL2), t, { ojos: [3.90, 5.46] })), manoD: manoCon(el, 'D', 'llaves', K, [-0.10, -0.05, 1], [0, -1, 0], [-0.6, -1, -0.1]), manoI: manoCon(el, 'I', 'vaso', V, [0.10, 0.10, 0.98], [-0.98, 0, 0.10], [0.5, -1, 0]) });
      ella.posar({ pos: [XELLA, ella.alto, 0], giro: -0.45, ...abrir(viva(poses(t, ELLA2), t, { ojos: [4.02, 5.52], fase: 0.4 })), manoD: manoCon(ella, 'D', 'botella', B, [-0.30, 0.10, 0.94], [0.94, 0, 0.30], [-0.6, -1, 0]) }); mecerPelo(ella, t, 3.0, (s) => { const p = poses(s, ELLA2); return [p.cara.cabeza[1] - 0.5 * p.cara.cabeza[2], 0, p.inclina]; });
      sujetar(el, 'D', ll, 'llaves', { mira: [0, 0, 1] }); ll.encarar(-0.2); mecerLlaves(ll, t, 2.7, llave2, { x0: [0.03, 0], tope: 0.45, topeZ: 0.30 }); sujetar(el, 'I', va, 'vaso'); va.translateY(0.035); va.rotateY(Math.PI); /* el borde asoma sobre la mano y el limón queda al otro lado: choca vidrio con vidrio */ sujetar(ella, 'D', bo, 'botella');
      const g = golpe(t, CHOCA, 0.008); const k = curva((t - 4.3) / 1.1); camara([-0.04, 2.02 + g, 3.50 - 0.08 * k], [-0.02, 1.90 + g, 0], 44);
    } },
  ],
});
