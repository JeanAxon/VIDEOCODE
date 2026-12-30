// Bicicletas a la medida de quien las monta: urbana, de paseo, de montaña e infantil. Miran hacia +X, en metros, con las ruedas en y = 0.
// Pedales, cadena, manillar, ruedas y pata se mueven con `poner({...})`. Para subir a una persona: montar.js. familia: bicicleta
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { lienzo, lim, mez, sombraApoyo, suave } from './malla.js';
import { aluminio, barra, cano, caucho, chapa, crearArmador, cromo, foco, mover, pesoDe, pinturaMetal, plasticoNegro, reflejos, torno } from './metales.js';

/** R: rueda; goma: grosor de la llanta; ejes: [trasero, delantero]; bb: eje de pedales; biela: largo; echado: inclinación del cuerpo; baja: cuánto quedan los puños por debajo del hombro. */
export const BICICLETAS = {
  urbana: { R: 0.340, goma: 0.019, ejes: [-0.50, 0.55], bb: [-0.06, 0.285], biela: 0.160, echado: 0.20, baja: 0.27, puno: [0.255, 0.35], cuadro: 'alto', color: '#1f6f78', salpicaderas: true, parrilla: true },
  paseo: { R: 0.335, goma: 0.023, ejes: [-0.52, 0.57], bb: [-0.05, 0.285], biela: 0.155, echado: 0.07, baja: 0.25, puno: [0.265, 0.75], cuadro: 'bajo', color: '#e0a3a0', salpicaderas: true, parrilla: true, canasta: true, cubrecadena: true },
  montana: { R: 0.345, goma: 0.029, ejes: [-0.51, 0.60], bb: [-0.06, 0.300], biela: 0.165, echado: 0.38, baja: 0.29, puno: [0.300, 0.10], cuadro: 'caido', color: '#d9521e', tacos: true },
  infantil: { R: 0.235, goma: 0.024, ejes: [-0.36, 0.40], bb: [-0.03, 0.215], biela: 0.105, echado: 0.10, baja: 0.17, puno: [0.205, 0.40], cuadro: 'caido', color: '#e2b21c', cubrecadena: true, salpicaderas: true },
};
/** Medidas de quien la usa, en metros. Sin persona: un adulto de 1,68 m o un niño de 1,20 m. */
const CUERPO = { adulto: { pierna: 0.71, brazo: 0.445, hombro: [0.133, 0.40], cadera: 0.071, tobillo: 0.053, muslo: 0.066, mano: 0.71 }, nino: { pierna: 0.45, brazo: 0.28, hombro: [0.097, 0.265], cadera: 0.063, tobillo: 0.039, muslo: 0.056, mano: 0.64 } };
export const cuerpoDe = (p) => { const F = p.ficha; const e = p.grupo.scale.y; return { pierna: (F.pierna[0] + F.pierna[1]) * e, brazo: (F.brazo[0] + F.brazo[1]) * e, hombro: [F.hombro[0] * e, F.hombro[1] * e], cadera: F.cadera * e, tobillo: F.tobillo * e, muslo: F.rMuslo[1] * e, mano: F.mano * e }; };

const ANG = (72 * Math.PI) / 180; // tubo del sillín
const DIR = (70 * Math.PI) / 180; // tubo de dirección
/** Distancia del pie (sobre el pedal) a la punta que pisa: el pedal queda bajo la parte ancha. */
export const pisaDe = (c) => ({ delante: 0.105 * (c.mano / 0.71), alto: c.tobillo + 0.007 });
/** Altura de la cadera para que la pierna quede casi estirada con el pedal abajo, medida desde el eje de pedales a lo largo del tubo. */
export function caderaPara(c, biela, estira = 0.955) {
  const q = pisaDe(c); const lejos = (d) => { let m = 0; for (let i = 0; i < 48; i += 1) { const a = (i / 48) * Math.PI * 2; const p = inclinaPie(a); const x = Math.cos(a) * biela - q.delante * Math.cos(p) + q.alto * Math.sin(p); const y = Math.sin(a) * biela + q.delante * Math.sin(p) + q.alto * Math.cos(p); m = Math.max(m, Math.hypot(x + Math.cos(ANG) * d, y - Math.sin(ANG) * d)); } return m; };
  let a = 0.1; let b = 1.4; for (let i = 0; i < 30; i += 1) { const m = (a + b) / 2; if (lejos(m) < c.pierna * estira) a = m; else b = m; } return (a + b) / 2;
}
/** Cuánto baja la punta del pie según dónde va el pedal (ángulo desde +X hacia arriba): plano al frente, de puntas al subir por detrás. */
export const inclinaPie = (a) => 0.16 - 0.15 * Math.cos(a) - 0.05 * Math.sin(a);

const tubito = (a, b, r, r2 = r, lados = 14) => barra(a, b, r, r2, lados);
const codo = (p, r) => { const g = new THREE.SphereGeometry(r, 14, 10); return g.translate(...p); };
const toro = (R, r, seg = 72, lados = 12) => new THREE.TorusGeometry(R, r, lados, seg);

/**
 * tipo: urbana paseo montana infantil. para: la persona que la va a usar (sillín y manillar salen a su medida).
 * poner({ avance, pedaleo, fase0, direccion, ladeo, pata, luz }) es absoluto: avance en metros; pedaleo, metros pedaleados (si va sola sin pedalear, déjalo quieto);
 * direccion y ladeo en radianes (+ = hacia su izquierda, como en carro.js), pata y luz de 0 a 1.
 */
export function crearBicicleta({ tipo = 'urbana', color = null, para = null, entorno = 'dia', canasta = null, sombra = true } = {}) {
  const c = BICICLETAS[tipo]; if (!c) throw new Error(`crearBicicleta: no existe el tipo «${tipo}». Hay: ${Object.keys(BICICLETAS).join(', ')}`);
  const q = para ? cuerpoDe(para) : CUERPO[tipo === 'infantil' ? 'nino' : 'adulto']; const e = { entorno }; const A = crearArmador(); const { R, goma: rg, ejes: [xT, xD], bb } = c; const esc = R / 0.34;
  const M = { pintura: pinturaMetal(color || c.color, { ...e, metal: 0.35 }), cromo: cromo(e), aluminio: aluminio(e), negro: plasticoNegro(e), goma: caucho(), cadena: aluminio({ ...e, color: '#4c4a47', roughness: 0.45 }), cuero: new THREE.MeshPhysicalMaterial({ color: tipo === 'montana' || tipo === 'infantil' ? '#1d1e21' : '#7a4526', roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4 }), puño: new THREE.MeshStandardMaterial({ color: tipo === 'montana' || tipo === 'infantil' ? '#202226' : '#6b3c22', roughness: 0.75 }), faro: foco('#fff3d6'), piloto: foco('#ff2a1c', '#a3170f'), ambar: foco('#ff8a1c', '#e8791a') };

  /* ---- medidas que dependen de la persona */
  const d = caderaPara(q, c.biela); const cadera = [bb[0] - Math.cos(ANG) * d, bb[1] + Math.sin(ANG) * d]; const hundido = q.muslo + 0.014; const ySillin = cadera[1] - hundido; const xSillin = cadera[0] + 0.005;
  const ho = [cadera[0] + Math.sin(c.echado) * q.hombro[1], cadera[1] + Math.cos(c.echado) * q.hombro[1]]; const zP = Math.max(c.puno[0], q.hombro[0] * 1.75); const yP = ho[1] - Math.min(c.baja, q.brazo * 0.68);
  const alcance = q.brazo * 0.90; const xP = ho[0] + Math.sqrt(Math.max(0.01, alcance ** 2 - (ho[1] - yP) ** 2 - (zP - q.hombro[0]) ** 2)) + 0.075 * q.mano;
  const u = [-Math.cos(DIR), Math.sin(DIR)]; const x0 = xD - 0.048 * esc; const enEje = (y) => [x0 + (u[0] / u[1]) * (y - R), y, 0]; // eje de dirección
  const yCor = R + (R + rg + 0.032) * u[1]; const yCab = yCor + (tipo === 'infantil' ? 0.10 : 0.145); const ca = enEje(yCor + 0.012); const cb = enEje(yCab); const yTija = yP - 0.02;

  /* ---- partes */
  A.parte('direccion', { eje: enEje(R), fuera: [0.35, 0.1, 0] }); A.parte('ruedaD', { eje: [xD, R, 0], en: 'direccion', fuera: [0.35, 0, 0] }); A.parte('ruedaT', { eje: [xT, R, 0], fuera: [-0.4, 0, 0] });
  A.parte('bielas', { eje: [...bb, 0], fuera: [0, -0.1, 0.35] }); const zPedal = Math.max(0.118, q.cadera * 1.35); for (const [n, s] of [['pedalD', 1], ['pedalI', -1]]) A.parte(n, { eje: [bb[0] + s * c.biela, bb[1], s * zPedal], en: 'bielas', fuera: [0, 0, s * 0.12] });
  A.parte('sillin', { fuera: [-0.05, 0.3, 0] }); A.parte('pata', { eje: [bb[0] - 0.05, bb[1] - 0.01, -0.055], fuera: [0, -0.1, -0.2] });

  /* ---- cuadro */
  const rT = tipo === 'montana' ? 0.0205 : 0.0165; const enSil = (k) => [bb[0] - Math.cos(ANG) * k, bb[1] + Math.sin(ANG) * k, 0]; const kTope = d - hundido / Math.sin(ANG); const kQ = Math.min(kTope - 0.09, c.cuadro === 'alto' ? 0.35 : c.cuadro === 'bajo' ? 0.40 : (tipo === 'infantil' ? 0.20 : 0.36)); const Q = enSil(kQ); const B = [...bb, 0];
  const cuadro = [tubito(B, Q, rT), tubito(ca, cb, rT * 1.28), codo(B, rT * 1.35), barra([bb[0], bb[1], -0.036], [bb[0], bb[1], 0.036], rT * 1.4, rT * 1.4, 20)]; const aro = (p, r, l) => { const v = [u[0] * l / 2, u[1] * l / 2]; return barra([p[0] - v[0], p[1] - v[1], 0], [p[0] + v[0], p[1] + v[1], 0], r, r, 20); };
  const enCab = (k) => [mez(ca[0], cb[0], k), mez(ca[1], cb[1], k), 0];
  if (c.cuadro === 'bajo') { // de paso bajo: dos tubos curvos paralelos; se sube sin levantar la pierna
    const curvo = (k, kS, y) => cano([enCab(k), [mez(enCab(k)[0], bb[0], 0.38), mez(enCab(k)[1], y, 0.56), 0], [mez(enCab(k)[0], bb[0], 0.74), y, 0], enSil(kS)], rT * (k < 0.4 ? 1.1 : 0.85), 40, 14); cuadro.push(curvo(0.22, 0.03, bb[1] + 0.035), curvo(0.80, 0.17, bb[1] + 0.15));
  } else cuadro.push(tubito(enCab(0.84), enSil(kQ - 0.022), rT), tubito(enCab(0.2), B, rT * 1.12));
  for (const s of [-1, 1]) { const zE = s * 0.062; cuadro.push(cano([[bb[0] - 0.02, bb[1], s * 0.026], [bb[0] - 0.12, mez(bb[1], R, 0.25), s * 0.043], [xT, R, zE]], 0.0088, 18, 10), cano([[Q[0], Q[1] - 0.015, s * 0.016], [mez(Q[0], xT, 0.22), mez(Q[1], R, 0.22), s * 0.040], [xT, R, zE]], 0.0074, 18, 10)); }
  A.mete('base', M.pintura, cuadro); A.mete('base', M.cromo, aro(ca, rT * 1.5, 0.016), aro(cb, rT * 1.5, 0.018), barra([Q[0] - 0.006, Q[1] - 0.004, -0.021], [Q[0] - 0.006, Q[1] - 0.004, 0.021], 0.006, 0.006, 8), barra([xT, R, -0.078], [xT, R, 0.078], 0.0075, 0.0075, 10));

  /* ---- sillín: ancho atrás, nariz fina, con muelles en la de paseo */
  const largoS = 0.265 * Math.max(0.8, esc); const ancho = (tipo === 'paseo' ? 0.105 : 0.078) * Math.max(0.85, esc); const asiento = (() => {
    const perfil = (v) => mez(ancho, 0.021, suave(v / 0.62)) * Math.sqrt(lim(1 - ((v - 0.5) * 2) ** 8)); // v: 0 atrás, 1 punta
    return chapa(28, 36, (k, w) => { const v = 0.004 + 0.992 * w; const a = k * Math.PI * 2; const cs = Math.cos(a); const sn = Math.sin(a); const an = Math.max(0.0008, perfil(v)); const alto = 0.030 * Math.min(1, an / 0.03) ** 0.6; const lomo = 0.010 * Math.cos((v - 0.1) * 5) - 0.004; return [xSillin - 0.115 + v * largoS, ySillin - 0.016 + lomo + (sn > 0 ? 0.016 : 0.9 * (0.7 + 0.5 * lim(an / ancho))) * sn * (sn > 0 ? 1 : alto) * Math.min(1, an / 0.03) ** 0.5, Math.sign(cs) * Math.abs(cs) ** 0.8 * an]; }, { centro: (p) => [p[0], ySillin - 0.02, 0] });
  })(); A.mete('sillin', M.cuero, asiento);
  const cuelloS = enSil(kTope - 0.045); A.mete('sillin', M.cromo, tubito(enSil(kQ - 0.10), cuelloS, 0.0128), barra([cuelloS[0], cuelloS[1], -0.024], [cuelloS[0], cuelloS[1], 0.024], 0.013, 0.013, 12)); for (const s of [-1, 1]) { A.mete('sillin', M.cromo, cano([[xSillin - 0.085 * esc, ySillin - 0.028, s * 0.045], [cuelloS[0] - 0.03, cuelloS[1] + 0.004, s * 0.022], [cuelloS[0] + 0.04, cuelloS[1] + 0.004, s * 0.022], [xSillin + 0.115 * esc, ySillin - 0.024, s * 0.008]], 0.0036, 20, 8)); if (tipo === 'paseo') A.mete('sillin', M.cromo, cano(Array.from({ length: 41 }, (_, i) => { const w = (i / 40) * Math.PI * 8; return [xSillin - 0.075 + 0.013 * Math.cos(w), ySillin - 0.062 + 0.040 * (i / 40), s * 0.052 + 0.013 * Math.sin(w)]; }), 0.0026, 120, 6)); }

  /* ---- horquilla, potencia y manillar: siguen a la dirección */
  const corona = enEje(yCor); for (const s of [-1, 1]) A.mete('direccion', tipo === 'montana' ? M.negro : M.pintura, cano([[corona[0], corona[1], s * 0.020], [corona[0] + 0.006, corona[1] - 0.012, s * 0.046], [mez(corona[0], x0, 0.6), mez(corona[1], R, 0.6), s * 0.054], [mez(corona[0], x0, 0.88) + 0.004, mez(corona[1], R, 0.86), s * 0.056], [xD, R, s * 0.058]], tipo === 'montana' ? 0.0155 : 0.0105, 30, 12)); A.mete('direccion', tipo === 'montana' ? M.negro : M.pintura, barra([corona[0], corona[1], -0.05], [corona[0], corona[1], 0.05], 0.0135, 0.0135, 12)); A.mete('direccion', M.cromo, barra([xD, R, -0.072], [xD, R, 0.072], 0.0065, 0.0065, 10));
  const tope = enEje(yTija); const xBarra = Math.max(xP + 0.01, tope[0] + 0.035); A.mete('direccion', M.cromo, tubito(enEje(yCab - 0.02), tope, 0.0118), codo(tope, 0.0145), tubito(tope, [xBarra, yP, 0], 0.0118), barra([xBarra, yP, -0.028], [xBarra, yP, 0.028], 0.0165, 0.0165, 16));
  const gira = c.puno[1]; const medioP = 0.056 * Math.max(0.8, q.mano / 0.71); const ejePuno = (s) => [-Math.sin(gira), -0.05, s * Math.cos(gira)]; const enPuno = (s, k) => { const j = ejePuno(s); return [xP + j[0] * k, yP + j[1] * k, s * zP + j[2] * k]; };
  for (const s of [-1, 1]) { const i = enPuno(s, -medioP - 0.03); A.mete('direccion', M.cromo, cano([[xBarra, yP, 0], [xBarra + 0.002, yP, s * 0.035], [mez(xBarra, i[0], 0.45) + 0.020 * Math.sin(gira), mez(yP, i[1], 0.5) + 0.006, mez(0.035 * s, i[2], 0.62)], i, enPuno(s, medioP)], 0.0112, 40, 12)); A.mete('direccion', M.puño, tubito(enPuno(s, -medioP), enPuno(s, medioP + 0.006), 0.0162, 0.0168, 16)); for (let k = -4; k <= 4; k += 1) { const p = enPuno(s, k * medioP * 0.22); const j = ejePuno(s); A.mete('direccion', M.puño, tubito(p, p.map((x, w) => x + j[w] * 0.004), 0.0178, 0.0178, 16)); }
    // palanca de freno delante del puño y su cable
    const f = enPuno(s, -medioP - 0.012); const delante = [Math.cos(gira), 0, s * Math.sin(gira)]; const l1 = enPuno(s, medioP * 0.75); A.mete('direccion', M.negro, codo([f[0] + delante[0] * 0.012, f[1] - 0.004, f[2]], 0.013)); A.mete('direccion', M.aluminio, cano([[f[0] + delante[0] * 0.016, f[1] - 0.006, f[2]], [mez(f[0], l1[0], 0.35) + delante[0] * 0.050, f[1] - 0.014, mez(f[2], l1[2], 0.35)], [l1[0] + delante[0] * 0.052, l1[1] - 0.016, l1[2]]], 0.0042, 16, 8));
    const fin = s > 0 ? [corona[0] + 0.03, corona[1] + 0.01, 0.012] : [ca[0] + 0.03, ca[1] + 0.05, -0.02]; A.mete('direccion', M.negro, cano([[f[0] + delante[0] * 0.02, f[1] - 0.004, f[2] - s * 0.008], [f[0] + 0.085, f[1] - 0.015, f[2] * 0.55], [corona[0] + 0.075, mez(yP, corona[1], 0.45), s * 0.03], fin], 0.0026, 30, 6)); }
  A.mete('direccion', M.cromo, new THREE.SphereGeometry(0.021, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(...enPuno(-1, -medioP - 0.052).map((x, i) => x + (i === 1 ? 0.012 : 0)))); // timbre
  const canastaSi = canasta ?? c.canasta; const yF = canastaSi ? yCor - 0.02 : Math.min(yCab - 0.02, yCor + 0.09); const xF = enEje(yF)[0] + (canastaSi ? 0.065 : 0.055); { const z = (g) => g.translate(xF, yF, 0); A.mete('direccion', M.negro, z(torno([[0.012, -0.030], [0.027, -0.012], [0.031, 0.012], [0.031, 0.018]], 24)), tubito([enEje(yF)[0], yF, 0], [xF - 0.02, yF, 0], 0.006)); A.mete('direccion', M.faro, z(torno([[0.029, 0.016], [0.022, 0.024], [0, 0.027]], 24))); }

  /* ---- canasta de mimbre */
  if (canastaSi) {
    const tx = lienzo(256, 128, (g) => { g.fillStyle = '#8a5f35'; g.fillRect(0, 0, 256, 128); for (let j = 0; j < 8; j += 1) for (let i = 0; i < 16; i += 1) { const cl = (i + j) % 2; const f = g.createLinearGradient(0, j * 16, 0, j * 16 + 16); f.addColorStop(0, '#6b4524'); f.addColorStop(0.45, cl ? '#d3a468' : '#b98a50'); f.addColorStop(1, '#5e3b1d'); g.fillStyle = f; g.fillRect(i * 16 + (cl ? -2 : 2), j * 16 + 1, cl ? 20 : 12, 14); } }); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(5, 1.5); M.mimbre = new THREE.MeshStandardMaterial({ map: tx, bumpMap: tx, bumpScale: 1.2, roughness: 0.8, side: THREE.DoubleSide }); M.junco = new THREE.MeshStandardMaterial({ color: '#a87844', roughness: 0.75 });
    const alto = 0.19; const y0 = yCor + 0.05; const planta = (w, k) => { const a = w * Math.PI * 2; const s4 = (x) => Math.sign(x) * Math.abs(x) ** 0.5; return [mez(0.098, 0.122, k) * s4(Math.cos(a)), mez(0.135, 0.172, k) * s4(Math.sin(a))]; }; const xc = enEje(y0 + alto * 0.7)[0] + 0.155; const en = (w, k) => { const [x, z] = planta(w, k); return [xc + x, y0 + alto * k, z]; };
    A.mete('direccion', M.mimbre, chapa(48, 4, (w, k) => en(w, k), { centro: [xc, y0 + 0.1, 0] }), chapa(48, 2, (w, k) => { const [x, z] = planta(w, 0); return [xc + x * k, y0 + 0.004, z * k]; }, { centro: [xc, y0 - 1, 0], uv: (w, k, p) => [p[0] * 1.5, p[2] * 4] })); for (const k of [0, 1]) A.mete('direccion', M.junco, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => new THREE.Vector3(...en(i / 48, k))), true), 96, k ? 0.0085 : 0.006, 8, true)); for (const s of [-1, 1]) A.mete('direccion', M.cromo, tubito(enEje(y0 + alto * 0.8), [xc - 0.112, y0 + alto * 0.8, s * 0.05], 0.004), tubito([xD, R, s * 0.066], [xc - 0.02, y0, s * 0.075], 0.0035));
  }

  /* ---- ruedas */
  const rueda = (parte, x) => {
    const g = [toro(R - rg, rg, 96, 14)]; if (c.tacos) for (let i = 0; i < 60; i += 1) for (const s of [-1, 0, 1]) { const w = ((i + (s ? 0.5 : 0)) / 60) * Math.PI * 2; const b = s * 0.72; const t = new THREE.BoxGeometry(0.0075, 0.018, 0.013); t.rotateX(b); t.translate(0, R - rg + (rg + 0.0015) * Math.cos(b), (rg + 0.0015) * Math.sin(b)); t.rotateZ(w); g.push(t); }
    A.mete(parte, M.goma, g.map((o) => o.translate(x, R, 0))); const rA = R - rg * 2 - 0.004; const aroR = chapa(96, 10, (w, v) => { const a = w * Math.PI * 2; const b = v * Math.PI * 2; const r = rA + 0.009 * Math.cos(b); return [x + r * Math.cos(a), R + r * Math.sin(a), 0.0125 * Math.sin(b)]; }, { centro: (p) => { const l = Math.hypot(p[0] - x, p[1] - R); return [x + ((p[0] - x) / l) * rA, R + ((p[1] - R) / l) * rA, 0]; } }); A.mete(parte, tipo === 'montana' ? M.negro : M.cromo, aroR);
    const bu = 0.017; A.mete(parte, M.cromo, barra([x, R, -0.036], [x, R, 0.036], 0.0115, 0.0115, 16), ...[-1, 1].map((s) => barra([x, R, s * 0.029], [x, R, s * 0.033], 0.021, 0.021, 20)));
    const n = tipo === 'infantil' ? 20 : 32; const radios = []; for (let i = 0; i < n; i += 1) { const s = i % 2 ? 1 : -1; const a = (i / n) * Math.PI * 2; const b = a + ((i >> 1) % 2 ? 1 : -1) * 0.95; radios.push(barra([x + bu * Math.cos(b), R + bu * Math.sin(b), s * 0.031], [x + rA * Math.cos(a), R + rA * Math.sin(a), s * 0.002], 0.0013, 0.0013, 5)); } A.mete(parte, M.aluminio, radios);
    for (const w of [0.4, 0.4 + Math.PI]) A.mete(parte, M.ambar, new RoundedBoxGeometry(0.024, 0.058, 0.010, 2, 0.004).translate(rA * 0.70, 0, 0).rotateZ(w).translate(x, R, 0));
  }; rueda('ruedaD', xD); rueda('ruedaT', xT);
  const lodo = (x, a0, a1) => chapa(40, 8, (w, v) => { const a = mez(a0, a1, w); const b = mez(-1.25, 1.25, v); const r = R + 0.006 + 0.016 * Math.cos(b); return [x + r * Math.cos(a), R + r * Math.sin(a), (rg + 0.013) * Math.sin(b)]; }, { centro: [x, R, 0] }); M.lodo = pinturaMetal(color || c.color, { ...e, metal: 0.35, side: THREE.DoubleSide });
  if (c.salpicaderas) { A.mete('direccion', M.lodo, lodo(xD, 0.35, 2.75)); A.mete('base', M.lodo, lodo(xT, 0.62, 3.35)); for (const s of [-1, 1]) { const f = (x, w) => tubito([x, R, s * 0.066], [x + (R + 0.012) * Math.cos(w), R + (R + 0.012) * Math.sin(w), s * (rg + 0.010)], 0.0022, 0.0022, 6); A.mete('direccion', M.cromo, f(xD, 2.55)); A.mete('base', M.cromo, f(xT, 3.05), f(xT, 2.45)); } }
  { const w = c.salpicaderas ? 2.75 : null; const p = w ? [xT + (R + 0.035) * Math.cos(w), R + (R + 0.035) * Math.sin(w)] : [enSil(kQ + 0.05)[0] - 0.026, enSil(kQ + 0.05)[1]]; A.mete('base', M.piloto, new RoundedBoxGeometry(0.022, 0.042, 0.052, 3, 0.008).translate(p[0], p[1], 0)); }
  if (c.parrilla) { const y = R * 2 + 0.050; const xa = Q[0] - 0.055; const xb = xT - 0.13; for (const s of [-1, 1]) A.mete('base', M.cromo, cano([[xa, y, s * 0.030], [xa - 0.05, y, s * 0.062], [xb + 0.04, y, s * 0.062], [xb, y, s * 0.036], [xb, y, 0]], 0.0050, 40, 8), tubito([xT, R, s * 0.068], [xT - 0.03, y, s * 0.062], 0.0042), tubito([xa, y, s * 0.030], [enSil(kQ - 0.03)[0], enSil(kQ - 0.03)[1], s * 0.014], 0.0040)); for (const k of [0.2, 0.5, 0.8]) A.mete('base', M.cromo, tubito([mez(xa, xb, k), y, -0.062], [mez(xa, xb, k), y, 0.062], 0.0035)); A.mete('base', M.cromo, tubito([mez(xa, xb, 0.05), y, 0], [xb, y, 0], 0.0035)); }

  /* ---- transmisión */
  const rP = 0.088 * esc; const rA2 = 0.036 * esc; const zC = 0.047; const dientes = (r, n, x, y) => { const g = [toro(r, 0.0032, n * 2, 6).translate(x, y, zC)]; for (let i = 0; i < n; i += 1) g.push(new THREE.BoxGeometry(0.0055, 0.008, 0.0026).translate(0, r + 0.004, 0).rotateZ((i / n) * Math.PI * 2).translate(x, y, zC)); return g; };
  A.mete('bielas', M.aluminio, dientes(rP, 34, ...bb), ...Array.from({ length: 5 }, (_, i) => { const w = (i / 5) * Math.PI * 2; return barra([bb[0], bb[1], zC], [bb[0] + rP * Math.cos(w), bb[1] + rP * Math.sin(w), zC], 0.0062, 0.0045, 8); }), barra([bb[0], bb[1], -0.066], [bb[0], bb[1], 0.066], 0.0125, 0.0125, 14)); A.mete('ruedaT', M.cadena, dientes(rA2, 15, xT, R));
  { const dx = xT - bb[0]; const dy = R - bb[1]; const l = Math.hypot(dx, dy); const b = Math.atan2(dy, dx); const g = Math.acos((rP - rA2) / l); const pts = []; const sentido = (c1, r, a, z, n) => { for (let i = 0; i <= n; i += 1) { const w = mez(a, z, i / n); pts.push(new THREE.Vector3(c1[0] + r * Math.cos(w), c1[1] + r * Math.sin(w), zC)); } }; sentido(bb, rP + 0.003, b + g, b + Math.PI * 2 - g, 28); sentido([xT, R], rA2 + 0.003, b - g, b + g, 14); const via = new THREE.CurvePath(); for (let i = 0; i < pts.length; i += 1) via.add(new THREE.LineCurve3(pts[i], pts[(i + 1) % pts.length])); const n = 120; for (let i = 0; i < n; i += 1) { const p = via.getPointAt(i / n); const w = via.getPointAt(((i + 1) / n) % 1); const t = new THREE.BoxGeometry(p.distanceTo(w) * (i % 2 ? 1.12 : 0.86), i % 2 ? 0.0068 : 0.0052, i % 2 ? 0.0075 : 0.0040); t.rotateZ(Math.atan2(w.y - p.y, w.x - p.x)); t.translate((p.x + w.x) / 2, (p.y + w.y) / 2, zC); A.mete('base', M.cadena, t); } }
  if (c.cubrecadena) { const forma = new THREE.Shape(); const r1 = rP + 0.020; const r2 = rA2 + 0.022; forma.absarc(bb[0], bb[1], r1, -0.5, Math.PI / 2 + 0.05, false); forma.absarc(xT + 0.03, R, r2, Math.PI / 2 + 0.05, Math.PI + 0.3, false); forma.lineTo(bb[0] - 0.04, bb[1] + 0.012); forma.absarc(bb[0], bb[1], 0.034, Math.PI, -0.5, true); A.mete('base', M.pintura, new THREE.ExtrudeGeometry(forma, { depth: 0.003, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.0025, bevelSegments: 2, curveSegments: 24 }).translate(0, 0, zC + 0.0085)); }
  for (const [n, s] of [['pedalD', 1], ['pedalI', -1]]) { const x = bb[0] + s * c.biela; const zB = s * 0.068; A.mete('bielas', M.aluminio, chapa(12, 10, (w, v) => { const b = w * Math.PI * 2; const an = mez(0.0145, 0.0105, v); return [mez(bb[0] - s * 0.010, x + s * 0.010, v), bb[1] + an * Math.sin(b), zB + 0.0065 * Math.cos(b)]; }, { centro: (p) => [p[0], bb[1], zB] }), codo([x, bb[1], zB], 0.0115), codo([...bb, zB], 0.0145)); A.mete(n, M.cromo, barra([x, bb[1], zB], [x, bb[1], s * (zPedal + 0.03)], 0.0055, 0.0055, 8)); A.mete(n, M.negro, new RoundedBoxGeometry(0.078, 0.019, 0.084, 3, 0.006).translate(x, bb[1], s * zPedal)); for (const k of [-1, 1]) A.mete(n, M.ambar, new RoundedBoxGeometry(0.006, 0.011, 0.050, 2, 0.002).translate(x + k * 0.039, bb[1], s * zPedal)); }
  A.mete('pata', M.aluminio, cano([[bb[0] - 0.05, bb[1] - 0.010, -0.055], [bb[0] - 0.065, bb[1] * 0.55, -0.105], [bb[0] - 0.075, 0.012, -0.150], [bb[0] - 0.050, 0.006, -0.158]], 0.0062, 20, 8));

  const cuerpo = A.cerrar(); const grupo = new THREE.Group(); grupo.name = `bicicleta_${tipo}`; grupo.add(cuerpo); if (sombra) { const s = sombraApoyo(1, 0.62); s.scale.set((xD - xT) / 2 + R * 1.05, 0.17, 1); s.position.set((xD + xT) / 2, 0.006, 0); grupo.add(s); }
  const ejeDir = new THREE.Vector3(u[0], u[1], 0).normalize(); let estado = {}; let kEx = 0; let ajuste = [0, 0];
  /** Radianes girados por la biela: casi dos vueltas de rueda por cada vuelta de pedal. */
  const fase = (m) => m / R / 2.1;
  const poner = ({ avance = 0, pedaleo = avance, fase0 = 0, direccion = 0, ladeo = 0, pata = 0, luz = 0 } = {}) => {
    estado = { avance, pedaleo, fase0, direccion, ladeo, pata, luz, fase: fase0 + fase(pedaleo) }; A.explotar(kEx); A.grupoDe('sillin').position.x += ajuste[0]; A.grupoDe('sillin').position.y += ajuste[1]; const f = estado.fase; A.grupoDe('ruedaD').rotation.z = A.grupoDe('ruedaT').rotation.z = -avance / R; A.grupoDe('bielas').rotation.z = -f; for (const [n, s] of [['pedalD', 1], ['pedalI', -1]]) A.grupoDe(n).rotation.z = f - inclinaPie(-f + (s > 0 ? 0 : Math.PI)) * (1 - pata);
    A.grupoDe('direccion').quaternion.setFromAxisAngle(ejeDir, direccion); cuerpo.rotation.x = -ladeo; A.grupoDe('pata').rotation.z = -1.45 * (1 - pata); A.grupoDe('pata').rotation.x = 0; M.faro.emissiveIntensity = 0.1 + 3 * luz; M.piloto.emissiveIntensity = 0.15 + 1.6 * luz; return grupo;
  };
  poner();
  const giraDir = (p) => { const o = new THREE.Vector3(...enEje(R)); return p.sub(o).applyAxisAngle(ejeDir, estado.direccion || 0).add(o); };
  return {
    /** Sube o baja el sillín para otra persona. Devuelve dónde le queda la cadera. */
    ajustar(p) { const k = cuerpoDe(p); const w = caderaPara(k, c.biela); const h = [bb[0] - Math.cos(ANG) * w, bb[1] + Math.sin(ANG) * w, 0]; const dy = h[1] - k.muslo - 0.014 - ySillin; ajuste = [-dy / Math.tan(ANG), dy]; poner(estado); return h; },
    ruedas: [[xD, 1], [xT, 1]].map(([x]) => ({ x, z: 0, R, ancho: 0.05 })), suspension: { f: 2.6, z: 0.5, recorrido: 0.012, llanta: 0.2 },
    grupo, cuerpo, tipo, poner, explotar(k = 0) { kEx = k; poner(estado); return grupo; }, materiales: M, parte: (n) => A.grupoDe(n), peso: pesoDe(grupo), get estado() { return estado; },
    medidas: { largo: xD - xT + R * 2, alto: yP + 0.03, R, biela: c.biela, bb, zPedal, echado: c.echado, pasoLibre: c.cuadro === 'bajo', tuboAlto: Math.max(enCab(0.84)[1], enSil(kQ)[1]), sillin: [xSillin, ySillin], cadera: [cadera[0], cadera[1], 0], trasera: [xT, R * 2 + 0.08] },
    /** Puntos en medidas de la bicicleta, con el manillar ya girado. s = 1 su derecha (+Z), −1 su izquierda. */
    puno: (s) => ({ en: giraDir(new THREE.Vector3(xP, yP, s * zP)), eje: new THREE.Vector3(...ejePuno(s)).normalize().applyAxisAngle(ejeDir, estado.direccion || 0) }), potencia: () => giraDir(new THREE.Vector3(xBarra, yP, 0)),
    /** Ángulo del pedal (desde +X hacia arriba) y su centro. */
    pedal: (s, f = estado.fase) => { const a = -f + (s > 0 ? 0 : Math.PI); return { angulo: a, en: new THREE.Vector3(bb[0] + Math.cos(a) * c.biela, bb[1] + Math.sin(a) * c.biela, s * zPedal) }; },
    cambiarEntorno(m) { for (const x of Object.values(M)) if (x.envMap) { x.envMap = reflejos(m); x.needsUpdate = true; } },
  };
}
