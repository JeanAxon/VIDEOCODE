// Bata lila de la madre, encima de una pijama clara: dice «otra noche» de un vistazo. Se cuelga del mismo cuerpo, como el suéter que se teje.
import * as THREE from 'three';
import { V3, lim, mez, suave, malla, mate, caja, tubo, crearTubo } from './malla.js';
import { superficie, liston } from './tela_plana.js';
import { tela } from './ropa.js';
import { crear } from './elenco.js';

const LILA = '#9c84c4'; const CLARO = '#cdbce4'; const PIJAMA = '#efe8da';
/** Superficie por filas: fn(i/N, j/M) → punto. */
const paño = (N, M, fn, mat) => { const pos = []; const uv = []; const ind = []; for (let i = 0; i <= N; i += 1) for (let j = 0; j <= M; j += 1) { pos.push(...fn(i / N, j / M)); uv.push(i / N, j / M); if (i < N && j < M) { const a = i * (M + 1) + j; const b = a + M + 1; ind.push(a, b, a + 1, b, b + 1, a + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ind); g.computeVertexNormals(); return malla(g, mat); };

/** La madre con pijama y bata. Es otro cuerpo con la misma ficha: la de día no se toca. */
export function madreDeNoche() {
  const p = crear('madre', 'camisa'); const F = p.ficha; const h = F.hondo; const pij = tela(PIJAMA, { rx: 15, ry: 9 }); const hilo = mate('#cfc4b0', { roughness: 1 });
  p.torso.traverse((m) => { for (let q = m; q; q = q.parent) if (q === p.cabeza) return; if (!m.isMesh || m === p.cuello) return; const c = m.material.color; if (m.material.map) m.material = pij; else if (c.b > c.r + 0.05) m.material = hilo; });
  const pant = tela('#d9d0e6', { rx: 11, ry: 6 }); for (const m of p.piernas) m.muslo.material = pant;
  const g = new THREE.Group(); p.torso.add(g); const t = tela(LILA, { rx: 16, ry: 14, side: THREE.DoubleSide }); const t2 = tela(CLARO, { rx: 5, ry: 5, side: THREE.DoubleSide });
  const alto = F.cuello - 0.045; const bajo = -0.76; const cin = 0.27;
  const R = (y) => (y > 0.03 ? p.rTorso(Math.min(y, F.cuello - 0.03)) + 0.036 - 0.014 * Math.exp(-(((y - cin) / 0.07) ** 2)) : mez(p.rTorso(0.03) + 0.036, 0.352, suave((0.03 - y) / 0.75)));
  const Z = (y) => mez(h, 0.86, suave(-y / 0.7)); const e = (y) => mez(-0.42, 0.60, suave((y - cin - 0.02) / (alto - cin)));
  g.add(paño(150, 90, (u, v) => { const y = mez(alto, bajo, v); const a = e(y) + u * (Math.PI * 2 - 2 * e(y)); const f = suave((0.18 - y) / 0.6); const r = R(y) + 0.014 * u + f * 0.020 * Math.sin(a * 9 + 0.8 * Math.sin(y * 5)); return [Math.sin(a) * r, y + 0.006 * Math.sin(a * 2), Math.cos(a) * r * Z(y)]; }, t));
  // solapa: una sola hoja plana del cinturón a la nuca, apoyada en la bata y con ribete; antes eran rollos
  const sobre = (a, y, d) => { const r = R(y) + d; return V3(Math.sin(a) * r, y, Math.cos(a) * r * Z(y)); }; const ribete = tela('#8f76bb', { rx: 8, ry: 1 });
  for (const s of [-1, 1]) {
    const dentro = new THREE.CatmullRomCurve3([V3(e(cin - 0.01), cin - 0.01, 0), V3(e(0.42), 0.42, 0), V3(e(0.58), 0.58, 0), V3(e(alto - 0.03), alto - 0.03, 0), V3(1.05, alto + 0.045, 0), V3(1.9, alto + 0.062, 0), V3(Math.PI, alto + 0.066, 0)], false, 'centripetal'); const fuera = new THREE.CatmullRomCurve3([V3(e(cin - 0.01) + 0.20, cin - 0.01, 0), V3(e(0.42) + 0.36, 0.42, 0), V3(e(0.58) + 0.46, 0.575, 0), V3(1.10, alto - 0.085, 0), V3(1.50, alto - 0.055, 0), V3(2.1, alto - 0.045, 0), V3(Math.PI, alto - 0.040, 0)], false, 'centripetal');
    const P = (v, u, d = 0) => { const q = dentro.getPoint(v).lerp(fuera.getPoint(v), u); return sobre(s * q.x, q.y, 0.008 + 0.012 * Math.sin(Math.PI * lim(u * 0.55 + 0.05)) + 0.0045 * Math.sin(v * 21 + u * 4) * u + (s < 0 ? 0.008 * (1 - suave((v - 0.35) / 0.25)) : 0) + d); };
    g.add(superficie(90, 14, (v, u) => P(v, u), t2)); g.add(tubo(Array.from({ length: 46 }, (_, i) => P(i / 45, 1, 0.001)), [0.0042, 0.0042], ribete, 140, 8), tubo(Array.from({ length: 46 }, (_, i) => P(i / 45, 0, -0.002)), [0.0042, 0.0042], ribete, 140, 8));
  }
  // cinturón: tira plana con dos dobleces y arrugas, vuelta que lo aprieta y dos puntas que cuelgan de canto a canto
  const yC = (a) => cin + 0.006 * Math.sin(2 * a + 1); g.add(superficie(160, 12, (u, v) => { const a = u * Math.PI * 2; const junta = 1 - 0.42 * Math.exp(-(((Math.atan2(Math.sin(a - 0.12), Math.cos(a - 0.12))) / 0.22) ** 2)); const canto = v < 0.04 || v > 0.96 ? -0.010 : 0; const r = R(cin) + 0.020 + canto + 0.0040 * Math.sin(v * 13 + 1.4 * Math.sin(a * 3)); return [Math.sin(a) * r, yC(a) + 0.043 * junta * (v * 2 - 1), Math.cos(a) * r * h]; }, t2)); for (const v of [-1, 1]) g.add(tubo(Array.from({ length: 61 }, (_, i) => { const a = (i / 60) * Math.PI * 2; const junta = 1 - 0.42 * Math.exp(-(((Math.atan2(Math.sin(a - 0.12), Math.cos(a - 0.12))) / 0.22) ** 2)); const r = R(cin) + 0.017; return V3(Math.sin(a) * r, yC(a) + 0.041 * junta * v, Math.cos(a) * r * h); }), [0.0034, 0.0034], ribete, 160, 6));
  const zc = (R(cin) + 0.026) * h; const xN = 0.036; const alFrente = (q) => [q.x * 0.6, 0.05, 1];
  for (const [x, l, k] of [[-0.030, 0.31, 1], [0.088, 0.25, -1]]) { const pts = [V3(xN, cin + 0.004, zc + 0.004), V3(mez(xN, x, 0.45), cin - 0.055, zc + 0.020), V3(x, cin - l * 0.55, zc + 0.020 + 0.006 * k), V3(x + 0.010 * k, cin - l, zc + 0.030)]; const ancho = (u) => mez(0.022, 0.036, suave(u / 0.35)); const rel = (u, v) => 0.0075 * Math.cos(v * 2.6 + k) * (1 - 0.5 * u) + 0.0030 * Math.sin(u * 15 + v * 2); g.add(liston(pts, ancho, alFrente, t2, { relieve: rel, grueso: 0.007 })); const fin = pts[3]; g.add(caja(0.074, 0.006, 0.013, ribete, fin.x, fin.y + 0.012, fin.z + 0.002, 0.002)); }
  g.add(liston([V3(xN - 0.012, cin + 0.046, zc - 0.012), V3(xN - 0.008, cin + 0.036, zc + 0.016), V3(xN, cin + 0.002, zc + 0.033), V3(xN + 0.010, cin - 0.034, zc + 0.022), V3(xN + 0.012, cin - 0.046, zc - 0.004)], (u) => mez(0.030, 0.037, Math.sin(Math.PI * u)), alFrente, t2, { grueso: 0.010, relieve: (u, v) => 0.0050 * Math.cos(v * 7 + u * 3) - 0.010 * v * v }));
  // mangas anchas con vuelta clara
  const mt = tela(LILA, { rx: 7, ry: 5, side: THREE.DoubleSide }); const mangas = [-1, 1].map((s) => { const m = { tubo: crearTubo(mt, { seg: 64, lados: 48, tapa: [1, 0.1], alLargo: true }), puño: new THREE.Group() }; const c = paño(48, 8, (u, v) => { const a = u * Math.PI * 2; const r = 0.065 + 0.005 * Math.sin(Math.PI * v) + 0.004 * v; return [Math.sin(a) * r, mez(-0.055, 0.045, v), Math.cos(a) * r]; }, t2); m.puño.add(c); p.grupo.add(m.tubo, m.puño); void s; return m; });
  for (const b of p.brazos) { b.manga.visible = false; if (b.puño) b.puño.visible = false; }
  p.capas.push({ manga(s, via, gros, pl) { mangas[s < 0 ? 0 : 1].tubo.poner(via, gros.map((v, i) => v + (i > 3 ? 0.013 : 0.013)), pl); }, puño(s, q) { const m = mangas[s < 0 ? 0 : 1].puño; m.position.copy(q.position); m.quaternion.copy(q.quaternion); } });
  p.posar(); return p;
}
