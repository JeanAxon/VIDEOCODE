// La mesa de la familia junto a la puerta abierta (22): mantel, platos, pan, sillas, Carlitos y la pareja del hijo. Tablero en y = MESA.
// El mantel, el plato y la silla vienen de la mesa de `estatura_hijos_pareja/utileria/comedor.js`.
import * as THREE from 'three';
import { V3, malla, caja, cilindro, tubo, mate, madera, grano, lienzo, paño, mez, suave } from './malla.js';
import { pan as hacerPan, cesta } from './comida.js';
import { crear, enPie } from './elenco.js';
import { actuar } from './animar.js';
import { panaderia } from './panaderia.js';
import { pantallaChat } from './chat.js';
import { crearCelular } from './entrada.js';
export const MESA = 1.13; export const CENTRO = [0, -1.42]; const W = 2.5; const D = 0.96;
const torno = (pts, mat, x, y, z) => malla(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 48), mat, x, y, z);
function caidaMantel(CX, W, D, cuadro) {
  const LARGO = 0.98; const NK = 22; const puntos = []; const lado = (x0, z0, x1, z1, nx, nz, n) => { for (let i = 0; i <= n; i += 1) puntos.push({ x: mez(x0, x1, i / n), z: mez(z0, z1, i / n), nx, nz, esq: 0 }); }; const esquina = (x, z, a0) => { for (let i = 1; i < 26; i += 1) { const a = a0 + (i / 26) * Math.PI / 2; puntos.push({ x, z, nx: Math.sin(a), nz: Math.cos(a), esq: Math.sin((i / 26) * Math.PI) }); } };
  const X0 = CX - W / 2; const X1 = CX + W / 2; const Z = D / 2; lado(X0, Z, X1, Z, 0, 1, 260); esquina(X1, Z, 0); lado(X1, Z, X1, -Z, 1, 0, 170); esquina(X1, -Z, Math.PI / 2); lado(X1, -Z, X0, -Z, 0, -1, 200); esquina(X0, -Z, Math.PI); lado(X0, -Z, X0, Z, -1, 0, 170); esquina(X0, Z, -Math.PI / 2); puntos.push({ ...puntos[0] });
  // pliegue: lomo redondo y valle angosto, cada uno con su ancho y su hondura
  const az = (i) => { const v = Math.sin(i * 41.7 + 8.3) * 7531.1; return v - Math.floor(v); }; const pliegue = (s) => { const f = s * 5.6 + 0.35 * Math.sin(s * 2.3) + 0.22 * Math.sin(s * 5.1 + 1); const i = Math.floor(f); const u = f - i; const amp = 0.45 + 0.75 * mez(az(i), az(i + 1), suave(u)); return amp * (Math.abs(Math.sin(Math.PI * u)) ** 0.62 - 0.55); };
  const pos = []; const uv = []; const col = []; const ind = []; let s = 0; let u = 0; const A = NK + 1;
  puntos.forEach((p, i) => { if (i) { const d = Math.hypot(p.x - puntos[i - 1].x, p.z - puntos[i - 1].z); u += d; s += d + (p.esq ? 0.012 : 0); } const h = pliegue(s);
    for (let j = 0; j <= NK; j += 1) { const k = j / NK; const abre = suave(k * 1.5) * (0.4 + 0.6 * k); const canto = 0.012 * Math.sin(Math.min(1, k * 9) * Math.PI / 2); const fuera = canto + 0.020 * k + 0.058 * abre * h * (1 - 0.6 * p.esq) + 0.085 * p.esq * k + 0.006 * Math.sin(k * 9 + s * 3) * k; const tx = -p.nz; const corre = 0.016 * abre * Math.sin(s * 9.3 + 1.2 * k); const y = MESA + 0.001 - LARGO * k * (1 + 0.05 * p.esq) + (k > 0.9 ? 0.008 * h : 0) - 0.004 * (1 - Math.cos(Math.min(1, k * 9) * Math.PI / 2)); pos.push(p.x + p.nx * fuera + tx * corre * (p.esq ? 0 : 1), y, p.z + p.nz * fuera + p.nx * corre * (p.esq ? 0 : 1)); uv.push(u * 2.4, -k * LARGO * 2.4); const c = mez(1, mez(0.60, 1.05, suave((h + 0.55) / 0.85)), abre); col.push(c, c * 0.985, c * 0.97); } });
  for (let i = 0; i < puntos.length - 1; i += 1) for (let j = 0; j < NK; j += 1) { const a = i * A + j; const b = a + A; ind.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(ind); geo.computeVertexNormals();
  const t = cuadro.clone(); t.needsUpdate = true; return malla(geo, mate('#ffffff', { map: t, vertexColors: true, roughness: 1, specularIntensity: 0.10, bumpMap: grano('tela', 9, 9), bumpScale: 0.5, side: THREE.DoubleSide }));
}
function silla(x, z, giro = 0) { const g = new THREE.Group(); const m = madera('#8b5430'); g.position.set(x, 0, z); g.rotation.y = giro; g.add(caja(0.62, 0.07, 0.56, m, 0, 0.66, 0)); for (const s of [-1, 1]) g.add(tubo([V3(s * 0.29, 0, -0.27), V3(s * 0.29, 0.7, -0.27), V3(s * 0.31, 1.72, -0.36)], [0.032, 0.034, 0.028], m, 20, 12), cilindro(0.028, 0.026, 0.66, m, s * 0.27, 0.33, 0.24)); g.add(caja(0.70, 0.15, 0.05, m, 0, 1.68, -0.355, 0.03)); for (const s of [-1, 0, 1]) g.add(tubo([V3(s * 0.15, 0.7, -0.28), V3(s * 0.155, 1.64, -0.35)], [0.018, 0.018], m, 10, 10)); return g; }
function mesa() {
  const g = new THREE.Group(); const cuadro = lienzo(256, 256, (c) => { c.fillStyle = '#fbf5ea'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(47,127,147,.50)'; for (let i = 0; i < 2; i += 1) { c.fillRect(i * 128, 0, 64, 256); c.fillRect(0, i * 128, 256, 64); } }); cuadro.wrapS = cuadro.wrapT = THREE.RepeatWrapping; const t = cuadro.clone(); t.repeat.set(W * 2.4, D * 2.4); t.needsUpdate = true;
  const tapa = malla(new THREE.PlaneGeometry(W, D), paño('#ffffff', { map: t, sheen: 0 }), 0, MESA, 0); tapa.rotation.x = -Math.PI / 2; g.add(tapa, caja(W - 0.03, 0.06, D - 0.03, madera('#7a4a2a'), 0, MESA - 0.035, 0), caidaMantel(0, W, D, cuadro));
  const loza = mate('#fdfbf6', { roughness: 0.2, clearcoat: 0.8 }); const borde = mate('#d9822b', { roughness: 0.25, clearcoat: 0.8 }); const plato = (x, z, con) => { g.add(torno([[0, 0.012], [0.15, 0.012], [0.215, 0.034], [0.22, 0.040], [0.212, 0.042], [0.15, 0.022], [0, 0.02]], loza, x, MESA, z)); const a = malla(new THREE.TorusGeometry(0.205, 0.006, 8, 60), borde, x, MESA + 0.040, z); a.rotation.x = Math.PI / 2; g.add(a); if (con !== null) { const b = hacerPan(); b.position.set(x, MESA + 0.060, z); b.rotation.set(0.2, con, 0); g.add(b); } };
  plato(-0.78, 0.06, 0.4); plato(0.22, 0.20, null); plato(1.0, 0.20, -0.5);
  const agua = new THREE.MeshPhysicalMaterial({ color: '#c8324a', roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.86 }); const vidrio = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.26, side: THREE.DoubleSide }); for (const [x, z] of [[-1.06, -0.12], [0.46, -0.06], [-0.42, 0.26]]) g.add(torno([[0, 0.01], [0.052, 0.01], [0.062, 0.15], [0, 0.15]], agua, x, MESA, z), torno([[0, 0.002], [0.057, 0.002], [0.074, 0.21]], vidrio, x, MESA, z));
  // canasta con bolillos
  const ces = cesta(0.245, 0.170, 0.135); ces.position.set(-0.12, MESA, -0.02); g.add(ces); for (const [x, y, z, r] of [[-0.24, 0.13, -0.04, 0.3], [0.0, 0.13, -0.06, -0.4], [-0.12, 0.14, 0.07, 0.1], [-0.11, 0.21, 0.0, 1.0]]) { const b = hacerPan(); b.scale.setScalar(1.15); b.position.set(x, MESA + y, z); b.rotation.set(0.3, r, 0); g.add(b); }
  g.position.set(CENTRO[0], 0, CENTRO[1]); return g;
}
/** Sentado (o de pie si `alto` es null). pose como en `actuar`, con pos = [x, z]. */
export const ASIENTO = 0.80;
export function enMesa(p, t, pose, { alto = ASIENTO, sube = 0, ...o } = {}) { const [x, z] = pose.pos; const y = alto === null ? enPie(p) + sube : alto; return actuar(p, t, [{ ...pose, pos: [x, y, z], ...(alto === null ? {} : { pies: [[x - 0.15, 0.09, z + 0.40], [x + 0.15, 0.09, z + 0.40]] }) }], o); }
/** Construye una vez. `encender()` pone la casa de día, la puerta abierta, la mesa y a los cuatro. */
export function mesaFamilia(e) {
  if (e.mesaFamilia) return e.mesaFamilia; const g = e.extra(new THREE.Group()); g.add(mesa(), silla(-0.62, -2.62), silla(0.62, -2.62)); const N = crear('carlitos', 'casa'); e.extra(N.grupo); e.marcas.rostros.push(N); const P = panaderia(e).pareja;
  const panes = [0, 1, 2].map(() => { const b = e.extra(hacerPan()); b.scale.setScalar(1.15); return b; }); const mordida = e.extra(new THREE.Group()); { const b = hacerPan(); b.scale.setScalar(1.15); mordida.add(b); }
  const chat = pantallaChat(e.foto); const cel = e.extra(crearCelular(chat)); const chat2 = pantallaChat(e.foto); const cel2 = e.extra(crearCelular(chat2));
  // cachetes llenos: dos bultos casi hundidos en la cara del hijo
  const H = e.hijo; const piel = mate(H.ficha.piel, { roughness: 0.55, sheen: 0.22, sheenColor: new THREE.Color('#ff7a55') }); const cach = e.extra(new THREE.Group(), H.cabeza); for (const s of [-1, 1]) { const z = H.zCara(s * 0.165, -0.205); const c = malla(new THREE.SphereGeometry(0.105, 40, 30), piel, s * 0.165, -0.205, z - 0.086); c.scale.set(1, 0.92, 1); cach.add(c); }
  const m = { grupo: g, nino: N, pareja: P, panes, mordida, chat, cel, chat2, cel2, cachetes: cach, encender({ nino = true, pareja = true, hijo = true } = {}) { e.lado('dia', { madre: true, hijo }); e.bolsa.visible = true; e.bolsa.position.set(0.86, MESA, CENTRO[1] - 0.16); e.bolsa.rotation.set(0, -0.15, 0); e.casa.abrir(1); e.lDia.contra.intensity = 3.4; g.visible = true; N.grupo.visible = nino; P.grupo.visible = pareja; return m; } }; e.mesaFamilia = m; return m;
}
void cilindro;
