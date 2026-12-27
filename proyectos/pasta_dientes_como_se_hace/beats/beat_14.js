// Beat 14 · La tiza lo atrapa: la tiza limpia el sarro → chupa las bolitas y las apaga → sopla la tiza y vuelca polvo perlado → las bolitas pasan y el diente se enciende.
import { V3, mez, lim, azar } from '@libreria/piezas3d/index.js';
import { palabra, duracionDe, S } from '../utileria/mundo.js';
import { GESTOS, mezclar } from '../utileria/actuaciones.js';
import { CAIDA, DE_PIE, empuñar } from '../utileria/epocas.js';
import { veinte, crearBote, crearPerlitas } from '../utileria/siglo_veinte.js';
import { fluor, X } from '../utileria/fluor.js';
import { crearCuenco, orientar } from '../utileria/aseo_objetos.js';

const ID = 'beat_14'; const P = (x, n) => palabra(ID, x, n); const FIN = duracionDe(ID); const EN = [0.36, 0, 0];
const T = { pero: P('Pero'), tiza: P('tiza'), talla: P('talla'), dientes: P('dientes'), atrapa: P('atrapa'), y: P('y'), lo: P('lo'), arruina: P('arruina'), entonces: P('Entonces'), cambias: P('cambias'), ese: P('ese'), polvo: P('polvo'), otro: P('otro'), que: P('que', 1), deja: P('deja'), libre: P('libre') };
export const planos = [
  { t: 0, tipo: 'DETALLE_RAS', de: [[X - 1.3, 3.5, 4.9], [X + 0.02, 0.98, 0.15]], a: [[X - 0.7, 3.3, 4.6], [X + 0.02, 1.05, 0.15]], fov: 40 },
  { t: T.atrapa - 0.06, tipo: 'PP_TIZA', de: [[X + 1.1, 3.0, 5.9], [X + 0.05, 1.32, 0.3]], a: [[X + 0.7, 2.8, 5.2], [X + 0.05, 1.36, 0.3]], fov: 40 },
  { t: T.entonces - 0.06, tipo: 'PM_ACCION', de: [[0.52, 1.72, 2.55], [0.38, 1.44, 0.24]], a: [[0.44, 1.70, 2.28], [0.38, 1.45, 0.24]], fov: 33 },
  { t: T.que - 0.04, tipo: 'DETALLE_HEROE', de: [[X + 0.9, 4.1, 5.7], [X + 0.02, 1.10, 0.15]], a: [[X + 0.4, 3.5, 4.7], [X + 0.02, 1.05, 0.15]], fov: 40 },
];
const SOPLA = { ...GESTOS.concentrado, boca: -0.1, abreBoca: 0.034, ancho: 0.044, ceja: 0.6, abre: 0.75, mira: [0, -0.26], pena: 0, enojo: 0.35, aprieta: 0.2 };
const NT = [[-0.06, 1.52, 0.12, 0.06, 1.50, 0.75], [0.42, 1.20, 0.42, 0.05, -1.54, -0.75], [0.44, 1.18, -0.16, 0.05, -1.55, -0.40], [-0.46, 1.20, 0.20, 0.05, 1.54, 0.90]]; /* montón de tizas sobre el diente: sitio y giro (x, z, y) */
let cuenco; let bote; let perlitas;
export default { id: ID, duracion: FIN, perezoso: true, preparar() { const { a } = veinte(); fluor(); if (cuenco) return; cuenco = a.c.poner(crearCuenco()); cuenco.mezcla(0); bote = a.c.poner(crearBote()); perlitas = crearPerlitas(); cuenco.add(perlitas); }, actualizar(ctx, t) {
  let k = 0; while (k < 3 && t >= planos[k + 1].t) k += 1;
  if (k === 2) {
    const v = veinte(); const { a } = v; const { m, c, e } = a; const cam = m.base.camara; v.entrar({ en: EN, t }); m.camara(t, planos, FIN); c.acomodar(cam); const C = [EN[0] + 0.01, 1.150, 0.50]; cuenco.visible = true; cuenco.position.set(...C); const toma = S(t, T.entonces - 0.30, T.entonces + 0.12); const s0 = T.entonces + 0.14; const sop = S(t, s0 - 0.04, s0 + 0.10) * (1 - S(t, T.ese - 0.18, T.ese)); const queda = 1 - S(t, s0 + 0.04, s0 + 0.52);
    const [masa, monton] = cuenco.children.slice(-3, -1); masa.visible = false; monton.visible = queda > 0.03; monton.scale.set(0.35 + 0.65 * queda, 0.15 + 1.25 * queda, 0.35 + 0.65 * queda);
    e.soplo.poner(lim((t - s0) / 0.95), cam, { en: [C[0] + 0.02, C[1] + 0.13, C[2] + 0.02], dir: [0.36, 0.17, 0.12], abre: 0.10, tam: 0.052, tonos: ['#ffffff', '#cfd8de'], sem: 4, escalona: 0.9 });
    /* el bote entra, se inclina y caen perlas */
    const trae = S(t, T.cambias + 0.20, T.ese + 0.04); const inc = S(t, T.ese - 0.02, T.polvo + 0.10); const Y = V3(mez(0.10, 0.93, inc), mez(1, -0.26, inc), 0.12).normalize(); const boca = V3(C[0] - 0.030, 1.375 + 0.006 * Math.sin(t * 26) * inc, C[2] + 0.01); const Q = boca.clone().addScaledVector(Y, -0.105).lerp(V3(EN[0] - 0.26, 1.18, 0.40), 1 - trae); orientar(bote, Q, Y, [0, 0, 1]); bote.visible = trae > 0.02; bote.scale.setScalar(1.35);
    e.migas.poner(t, T.polvo - 0.02, T.que + 0.02, [boca.x + 0.012, boca.y - 0.004, boca.z], ['#f6f0ff', '#d9cdf5', '#d3e6fa'], { ancho: 0.012, dura: 0.23, sale: [0.10, -0.12, 0.0], tam: 1.55 }); perlitas.nivel(S(t, T.polvo + 0.16, T.que + 0.10));
    const g = mezclar(mezclar(GESTOS.concentrado, SOPLA, sop), { ...GESTOS.feliz, mira: [-0.05, -0.26], ceja: 0.7 }, S(t, T.ese, T.polvo + 0.15)); const ag = Q.clone().addScaledVector(Y, -0.062);
    v.actuar({ patas: DE_PIE, inclina: [0.02 + 0.10 * sop, 0], gira: [0.16 + 0.10 * sop, 0.04 - 0.08 * inc, -0.05 * inc], gesto: g, cachetes: 0.45 * S(t, T.entonces - 0.05, s0 - 0.02) * (1 - S(t, s0 + 0.05, s0 + 0.30)), der: { a: CAIDA[0], b: empuñar(0, a.L(ag), Y.toArray(), [0.10, -0.35, -0.90], [-0.95, -0.7, 0]), k: trae, arco: 0.04 }, izq: { a: CAIDA[1], b: { en: [0.182, 0.852, 0.375], dedos: [-0.12, 0.02, 1], palma: [-1, -0.22, -0.05], codo: [0.95, -0.4, -0.3], pose: 'copa' }, k: Math.max(0.999, toma), arco: 0 } }); e.dientes('blanco', 0.5); m.marcarBoca(true); m.subtitulo(ID, t); return;
  }
  const F = fluor(); const { m, e } = F; const cam = m.base.camara; F.entrar(); m.camara(t, planos, FIN); F.mirar(cam);
  if (k === 0) {
    /* tres trozos caen y friegan de lado a lado; el sarro desaparece y detrás bajan las bolitas */
    const baja = S(t, -0.25, T.tiza - 0.08); const w = (t - 0.15) * 8.6; const Z = [0.46, -0.16]; const GY = [-0.92, 0.62]; F.tizas.slice(0, 2).forEach((q, i) => { const x = 0.34 * Math.sin(w + i * 2.4) * baja + (i ? 0.16 : -0.10); const z = Z[i]; const y = F.sup(lim(x, -0.6, 0.6), z); q.visible = true; q.position.set(x, y + q.userData.r * 0.92 + 2.6 * (1 - baja), z); q.rotation.set(0.12 * Math.sin(w * 2 + i), GY[i], (i ? 1 : -1) * Math.PI / 2 + 0.06 * Math.cos(w + i)); });
    F.placas.forEach((q, i) => { const s = 1 - S(t, 0.55 + i * 0.20, 0.80 + i * 0.20); q.visible = s > 0.02; q.children.forEach((o, n) => { const r0 = o.geometry.parameters.radius; o.scale.set(s, 0.16 * s, s); o.userData.r0 = r0 + n * 0; }); });
    F.polvo.poner(t, 0.12, (i, t0) => { const j = i % 2; const x = 0.34 * Math.sin((t0 - 0.15) * 8.6 + j * 2.4) + (j ? 0.16 : -0.10) + 0.9 * (azar(i * 13) - 0.5); return [x, F.sup(lim(x, -0.7, 0.7), Z[j]) + 0.03, Z[j] + 0.16]; });
    F.bolitas.slice(0, 9).forEach((b, i) => { const u = lim((t - T.talla + 0.10 - i * 0.045) / 1.0); b.visible = u > 0; b.position.set(-1.0 + 0.27 * i + 0.10 * Math.sin(t * 4 + i), mez(4.6, 1.85 + 0.45 * azar(i + 2), 1 - (1 - u) ** 2), 0.3 + 0.9 * azar(i * 3)); });
  } else if (k === 1) {
    /* cada bolita iba al diente; la tiza la atrae, se pega y se apaga */
    const hunde = S(t, T.arruina + 0.32, T.entonces - 0.10); const golpes = F.tizas.map(() => 0); const ult = 13; const pega = (i) => (i === ult ? T.lo - 0.05 : mez(T.atrapa + 0.02, T.y + 0.05, i / (ult - 1)));
    for (let i = 0; i <= ult; i += 1) { const s = t - pega(i); if (s > 0) golpes[i === ult ? 3 : i % 4] += Math.exp(-s * 14) * Math.sin(s * 40); }
    F.tizas.forEach((q, i) => { const [x, y, z, rx, rz, ry] = NT[i]; const persigue = i === 3 ? S(t, T.y - 0.05, T.lo - 0.05) : 0; q.visible = true; q.position.set(x + 0.012 * Math.sin(t * 2.1 + i) + 0.16 * persigue, y + 0.012 * Math.sin(t * 2.7 + i * 2) - 0.03 * hunde + 0.04 * golpes[i], z + 0.05 * persigue); q.rotation.set(rx + 0.03 * Math.sin(t * 1.7 + i), ry + 0.04 * Math.sin(t * 1.3 + i) + 0.10 * golpes[i], rz + 0.05 * hunde); });
    for (let i = 0; i <= ult; i += 1) { const b = F.bolitas[i]; const j = i === ult ? 3 : i % 4; const q = F.tizas[j]; const n = Math.floor(i / 4); const f = [0.10, 0.95, -0.75, -0.10][n] + 0.2 * azar(i); const h = [0.34, -0.10, 0.12, -0.34][n] * q.userData.l; const ancla = V3(Math.sin(f), 0, Math.cos(f)).multiplyScalar(q.userData.r + b.userData.r * 0.42); ancla.y = h; if (i === ult) ancla.set(0.02, -0.36 * q.userData.l, q.userData.r + b.userData.r * 0.42); ancla.applyQuaternion(q.quaternion).add(q.position); const tp = pega(i); const dura = i === ult ? 0.70 : 0.42; const u = lim((t - tp + dura) / dura); b.visible = u > 0; const de = V3(-0.9 + 1.9 * azar(i * 7 + 1), 4.2, 0.4 + 0.8 * azar(i)); const meta = i === ult ? V3(0.42, 1.18, 0.62) : V3(de.x * 0.5, 1.2, 0.4); const libre = de.clone().lerp(meta, Math.min(1, u * 1.15)); b.position.copy(libre.lerp(ancla, u ** 3)); const gr = S(t, T.arruina - 0.06 + 0.028 * i, T.arruina + 0.20 + 0.028 * i); b.apagar(gr); const s = t - tp; const pop = s > 0 ? 1 + 0.28 * Math.exp(-s * 11) * Math.cos(s * 26) : 1; b.scale.setScalar(pop * (1 - 0.12 * gr)); if (gr > 0 && gr < 1) b.position.x += 0.018 * Math.sin(t * 70 + i); }
  } else {
    /* los granos redondos giran sin pegarse; las bolitas pasan entre ellos y encienden el diente */
    const a0 = (t - T.que) * 1.5; F.perlas.forEach((q, i) => { const f = i * 2.39996 + a0 * (i % 2 ? 1 : 0.75); const R = 0.85 + 0.75 * azar(i + 6); q.visible = true; q.position.set(Math.cos(f) * R, 1.45 + 1.60 * (i / 33) + 0.08 * Math.sin(t * 4 + i), 0.10 + Math.sin(f) * R * 0.75); if (q.position.z > 0.9) q.position.y += 0.25; });
    F.anclas.forEach((q, i) => { const lleg = mez(T.que + 0.18, T.libre + 0.06, ((i * 5) % 14) / 13); const u = lim((t - lleg + 0.50) / 0.50); const b = F.bolitas[i]; b.visible = u > 0; const x = 0.42 * Math.sin(u * 6.283 + i) * (1 - u); b.position.copy(V3(q.x * 0.6 + x, 4.6, q.z + 0.6).lerp(q, u ** 1.5)); b.position.x += x * 0.8; const s = t - lleg; const ap = s > 0 ? 1 - 0.30 * Math.exp(-s * 12) * Math.cos(s * 30) : 1; b.scale.set(1 / Math.sqrt(ap), ap, 1 / Math.sqrt(ap)); });
    F.capa.poner(S(t, T.deja - 0.10, T.libre + 0.32)); const d = t - T.libre - 0.02; F.destello(0, [0.02, 0.86, 1.05], d > 0 ? 0.42 * Math.sin(Math.PI * lim(d / 0.62)) : 0, cam, d * 1.2); const d2 = d - 0.22; F.destello(1, [0.56, 0.42, 1.0], d2 > 0 ? 0.42 * Math.sin(Math.PI * lim(d2 / 0.5)) : 0, cam, d2);
  }
  m.marcarBoca(false); m.subtitulo(ID, t);
} };
