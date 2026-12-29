// Lugares de dinero: sucursal de banco, fachada, zona de cajeros, bóveda y bolsa de valores. Los objetos sueltos están en finanzas.js.
//   En metros, suelo en y = 0, abiertos por delante (+Z) para que entren la cámara y la luz. Cada uno devuelve `sitios`: dónde se paran o se sientan las personas, [x, y, z].
import * as T from 'three';
import { azar, lienzo, lim, mez, paso } from '@libreria/piezas3d/malla.js';
import { aluminio, cano, chapa, crearArmador, cristal, cromo, plasticoNegro, reflejos } from '@libreria/piezas3d/metales.js';
import { LETRA, acabado, cj, cl, crearCajeroAutomatico, cz, letras, luzDe, pl, ponerFajos, ponerLingotes } from './finanzas.js';

const PI = Math.PI;
const girado = (a, x, y, z) => (g) => g.rotateY(a).translate(x, y, z);
const texto = (g, t, x, y, px, { color = '#fff', peso = 700, lado = 'center', ancho = 9999 } = {}) => { g.fillStyle = color; g.font = `${peso} ${px}px ${LETRA}`; g.textAlign = lado; g.textBaseline = 'middle'; g.fillText(t, x, y, ancho); };
const vidrio = (o = {}) => cristal({ entorno: 'estudio', tinte: '#dcebf0', opacidad: 0.16, ...o });
const bronce = () => new T.MeshStandardMaterial({ color: '#a97c45', metalness: 0.75, roughness: 0.42, envMap: reflejos('dia') });

/* ---------- muebles que comparten los lugares; cada uno se mete en el armador del lugar */
function silla(a, M, x, z, giro) {
  const q = girado(giro, x, 0, z); a.mete('base', M.asiento, q(cj(0.48, 0.09, 0.47, 0, 0.45, 0, 0.035)), q(cj(0.46, 0.46, 0.07, 0, 0.75, 0, 0.03).rotateX(-0.14).translate(0, -0.005, -0.13)));
  for (const s of [-1, 1]) a.mete('base', M.cromo, q(cano([[s * 0.25, 0.02, 0.24], [s * 0.25, 0.02, -0.2], [s * 0.25, 0.06, -0.24], [s * 0.25, 0.3, -0.24], [s * 0.25, 0.6, -0.26]], 0.012, 28, 10)), q(cano([[s * 0.25, 0.02, 0.24], [s * 0.25, 0.06, 0.255], [s * 0.25, 0.6, 0.235], [s * 0.25, 0.64, 0.19], [s * 0.25, 0.64, -0.2]], 0.012, 28, 10)));
  for (const s of [-1, 1]) a.mete('base', M.negro, q(cj(0.045, 0.025, 0.28, s * 0.25, 0.655, 0.02, 0.01))); a.mete('base', M.cromo, q(cj(0.5, 0.02, 0.03, 0, 0.4, 0.1, 0.005)), q(cj(0.5, 0.02, 0.03, 0, 0.4, -0.12, 0.005)));
}
function sillaEjecutiva(a, M, x, z, giro) {
  const q = girado(giro, x, 0, z); a.mete('base', M.piel, q(cj(0.54, 0.12, 0.52, 0, 0.47, 0, 0.05)), q(cj(0.52, 0.72, 0.11, 0, 0.9, 0, 0.05).rotateX(-0.12).translate(0, 0, -0.16)));
  a.mete('base', M.cromo, q(cl(0.03, 0.03, 0.3, 0, 0.27, 0, 16))); for (let i = 0; i < 5; i += 1) { const w = (i / 5) * PI * 2; const c = [0.3 * Math.sin(w), 0, 0.3 * Math.cos(w)]; a.mete('base', M.cromo, q(cano([[0, 0.12, 0], [c[0] * 0.5, 0.105, c[2] * 0.5], [c[0], 0.075, c[2]]], 0.018, 10, 8))); a.mete('base', M.negro, q(cz(0.032, 0.032, 0.04, c[0], 0.032, c[2], 16))); }
  for (const s of [-1, 1]) a.mete('base', M.negro, q(cano([[s * 0.27, 0.5, 0.05], [s * 0.31, 0.6, 0.05], [s * 0.31, 0.69, 0.05]], 0.015, 14, 8)), q(cj(0.06, 0.03, 0.28, s * 0.31, 0.7, 0.03, 0.012)));
}
/** Monitor con su pie, teclado y ratón, mirando hacia +Z antes de girar. */
function computadora(a, M, pantalla, x, y, z, giro, { teclas = true } = {}) {
  const q = girado(giro, x, y, z); a.mete('base', M.negro, q(cj(0.56, 0.34, 0.03, 0, 0.32, 0, 0.01)), q(cj(0.24, 0.012, 0.18, 0, 0.006, -0.02, 0.005)), q(cj(0.05, 0.2, 0.025, 0, 0.1, -0.03, 0.006))); a.mete('base', pantalla, q(pl(0.53, 0.31, 0, 0.32, 0.0165)));
  if (teclas) { a.mete('base', M.negro, q(cj(0.42, 0.018, 0.14, 0, 0.009, 0.26, 0.006)), q(cj(0.06, 0.025, 0.1, 0.29, 0.0125, 0.26, 0.012))); a.mete('base', M.gris, q(cj(0.4, 0.006, 0.12, 0, 0.02, 0.26, 0.002))); }
}
function planta(a, M, x, z, alto = 1.5) {
  a.mete('base', M.maceta, new T.LatheGeometry([[0, 0], [0.15, 0], [0.2, 0.36], [0.215, 0.38], [0.19, 0.385], [0.18, 0.34], [0, 0.34]].map((p) => new T.Vector2(...p)), 36).translate(x, 0, z)); a.mete('base', M.tierra, cl(0.18, 0.18, 0.01, x, 0.345, z, 28));
  for (let i = 0; i < 26; i += 1) { const w = i * 2.4; const l = alto * (0.45 + 0.35 * azar(i + 3)); const abre = 0.12 + 0.34 * azar(i + 20) * (1 - i / 52); const c = Math.cos(w); const s = Math.sin(w);
    a.mete('base', M.hoja, chapa(8, 2, (u, v) => { const an = 0.052 * Math.sin(PI * Math.min(1, u * 0.93 + 0.07)) ** 0.7 * (v - 0.5) * 2; const r = 0.03 + abre * u ** 1.7 * 1.4; const y = 0.34 + l * (u - 0.2 * u ** 4); return [x + c * r - s * an, y + 0.02 * Math.abs(v - 0.5), z + s * r + c * an]; }, { centro: [x, 0.34, z] })); }
}
/** Fila con postes cromados y cinta: puntos [x, z]. */
function fila(a, M, puntos) {
  puntos.forEach(([x, z], i) => { a.mete('base', M.cromo, new T.LatheGeometry([[0, 0], [0.165, 0], [0.165, 0.012], [0.05, 0.035], [0.024, 0.05], [0.024, 0.93], [0.034, 0.935], [0.034, 1], [0.028, 1.012], [0, 1.014]].map((p) => new T.Vector2(...p)), 32).translate(x, 0, z));
    const n = puntos[i + 1]; if (!n || n[2]) return; const g = new T.PlaneGeometry(1, 0.055, 12, 1); const p = g.attributes.position; for (let k = 0; k < p.count; k += 1) { const u = p.getX(k) + 0.5; p.setXYZ(k, mez(x, n[0], u), 0.955 + p.getY(k) - 0.045 * Math.sin(PI * u), mez(z, n[1], u)); } g.computeVertexNormals(); a.mete('base', M.cinta, g); });
}
const muebles = (color) => ({ cromo: cromo({ entorno: 'estudio' }), negro: plasticoNegro(), gris: acabado('pintura', '#4a525a'), asiento: acabado('tela', color), piel: acabado('pintura', '#24262b', { roughness: 0.5 }), maceta: acabado('piedra', '#e9e6df'), tierra: acabado('piedra', '#3c2a1d'), hoja: new T.MeshStandardMaterial({ color: '#3d7a45', roughness: 0.5, side: T.DoubleSide }), cinta: new T.MeshStandardMaterial({ color, roughness: 0.8, side: T.DoubleSide }) });
const pantallaTrabajo = (color) => luzDe(lienzo(640, 380, (g, w, h) => { g.fillStyle = '#eef3f6'; g.fillRect(0, 0, w, h); g.fillStyle = color; g.fillRect(0, 0, w, 52); texto(g, 'BANCO', 24, 28, 30, { lado: 'left', peso: 800 }); for (let i = 0; i < 7; i += 1) { g.fillStyle = i % 2 ? '#dfe7ec' : '#ffffff'; g.fillRect(24, 76 + i * 38, w - 48, 34); g.fillStyle = '#8896a1'; g.fillRect(40, 88 + i * 38, 120 + 130 * azar(i), 10); g.fillRect(w - 170, 88 + i * 38, 60 + 60 * azar(i + 9), 10); } }), 0.85);
const cartel = (titulo, frase, color, dibujo) => new T.MeshStandardMaterial({ roughness: 0.55, map: lienzo(600, 860, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, color); f.addColorStop(1, '#10202f'); g.fillStyle = f; g.fillRect(0, 0, w, h); dibujo(g, w, h); texto(g, titulo, w / 2, 620, 96, { peso: 800, ancho: w - 60 }); texto(g, frase, w / 2, 712, 42, { peso: 500, ancho: w - 70 }); }) });
const dibCasa = (g, w) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(w / 2 - 170, 300); g.lineTo(w / 2, 150); g.lineTo(w / 2 + 170, 300); g.fill(); g.fillRect(w / 2 - 125, 290, 250, 190); g.fillStyle = '#ffb52e'; g.fillRect(w / 2 - 34, 370, 68, 110); };
const dibBarras = (g, w) => { [90, 150, 215, 300].forEach((h, i) => { g.fillStyle = i === 3 ? '#ffb52e' : '#fff'; g.fillRect(w / 2 - 170 + i * 90, 480 - h, 64, h); }); };

/** Techo que solo se ve desde abajo: no quita el sol ni estorba a una cámara alta. Con lámparas cuadradas. */
function techar(a, color, ancho, fondo, y, z, lamparas, brillo = 0.5) {
  a.parte('techo'); const abajo = (w, d, x, h, q) => pl(w, d).rotateX(PI / 2).translate(x, h, q); a.mete('techo', acabado('pintura', color, { losa: [1.2, 1.2], roughness: 0.85, clearcoat: 0, emissive: color, emissiveIntensity: brillo }) /* luz rebotada del piso */, abajo(ancho, fondo, 0, y, z));
  const luz = luzDe(lienzo(8, 8, (g) => { g.fillStyle = '#fff4e0'; g.fillRect(0, 0, 8, 8); }), 1.25); for (const [x, q] of lamparas) { a.mete('techo', luz, abajo(1.1, 0.5, x, y - 0.012, q)); a.mete('techo', aluminio(), cj(1.18, 0.02, 0.04, x, y - 0.01, q - 0.27, 0), cj(1.18, 0.02, 0.04, x, y - 0.01, q + 0.27, 0)); }
}
const sinSombra = (a) => a.grupoDe('techo').traverse((o) => { o.castShadow = false; });

/** Sucursal de banco por dentro, con ventanillas, fila, sala de espera, escritorio del asesor y cajero: crearSucursalBanco({ color, nombre: 'BANCO', turno }). poner({ turno: 'A 27', ventanilla: 3 }) cambia la pantalla de turnos; con un número, van pasando. familia: banco */
export function crearSucursalBanco({ color = '#12608f', nombre = 'BANCO', turno = 'A 27', ventanilla = 3 } = {}) {
  const a = crearArmador(); const M = muebles(color); const pared = acabado('pintura', '#ece8df', { roughness: 0.8, clearcoat: 0 }); const panel = acabado('madera', '#b98a58', { vertical: true }); const marmol = acabado('marmol', '#f1efea'); const pin = acabado('pintura', color); const alu = aluminio(); const cris = vidrio(); const [X, Z, H] = [6.4, 4.2, 3.6]; techar(a, '#f3f1ec', X * 2, Z * 2, H, 0, [-4.2, -0.2, 3.8].flatMap((x) => [-0.4, 2.2].map((q) => [x, q])));
  a.mete('base', acabado('marmol', '#dcd7cc', { losa: [0.8, 0.8], vena: '#b3aa9b' }), cj(X * 2, 0.04, Z * 2, 0, -0.02, 0, 0)); a.mete('base', pared, cj(X * 2, H, 0.15, 0, H / 2, -Z - 0.075, 0), cj(0.15, H, Z * 2 + 0.15, -X - 0.075, H / 2, -0.075, 0), cj(0.15, H, Z * 2 + 0.15, X + 0.075, H / 2, -0.075, 0));
  a.mete('base', M.gris, cj(X * 2, 0.1, 0.02, 0, 0.05, -Z + 0.01, 0.004), cj(0.02, 0.1, Z * 2, -X + 0.01, 0.05, 0, 0.004), cj(0.02, 0.1, Z * 2, X - 0.01, 0.05, 0, 0.004));
  for (let i = 0; i < 16; i += 1) a.mete('base', panel, cj(0.485, H - 0.12, 0.04, -1.55 + i * 0.5, H / 2 + 0.05, -Z + 0.02, 0.006)); // muro de duelas tras las cajas
  a.mete('base', letras(nombre, { w: 2048, h: 420, color, separa: 24 }), pl(2.7, 0.555, 2.2, 3.12, -Z + 0.046)); a.mete('base', luzDe(lienzo(64, 8, (g) => { g.fillStyle = '#ffe9c4'; g.fillRect(0, 0, 64, 8); }), 1.3), cj(7.9, 0.03, 0.06, 2.2, H - 0.06, -Z + 0.08, 0));
  // mostrador con cuatro ventanillas
  const zc = -1.7; const x0 = -1.3; const paso1 = 1.75; const xf = x0 + paso1 * 4; const xm = (x0 + xf) / 2;
  a.mete('base', panel, cj(xf - x0, 0.98, 0.5, xm, 0.55, zc, 0.01)); a.mete('base', M.gris, cj(xf - x0 - 0.06, 0.08, 0.46, xm, 0.04, zc, 0)); a.mete('base', marmol, cj(xf - x0 + 0.1, 0.05, 0.72, xm, 1.065, zc + 0.03, 0.012)); a.mete('base', pin, cj(xf - x0, 0.09, 0.012, xm, 0.86, zc + 0.254, 0.004));
  a.mete('base', pin, cj(xf - x0 + 0.1, 0.34, 0.14, xm, 2.27, zc + 0.05, 0.02)); const luz = luzDe(lienzo(64, 8, (g) => { g.fillStyle = '#fff3dc'; g.fillRect(0, 0, 64, 8); }), 1.2); a.mete('base', luz, cj(xf - x0 - 0.2, 0.012, 0.07, xm, 2.096, zc + 0.05, 0));
  const pt = pantallaTrabajo(color); const sitios = { cajeras: [], clientes: [] };
  for (let i = 0; i <= 4; i += 1) { const x = x0 + i * paso1; a.mete('base', alu, cj(0.05, 1.02, 0.07, x, 1.59, zc + 0.05, 0.008)); if (i > 0 && i < 4) a.mete('base', panel, cj(0.03, 0.42, 0.34, x, 1.3, zc + 0.24, 0.01)); }
  for (let i = 0; i < 4; i += 1) {
    const x = x0 + (i + 0.5) * paso1; a.mete('base', cris, cj(paso1 - 0.06, 0.82, 0.012, x, 1.68, zc + 0.05, 0)); a.mete('base', alu, cj(paso1 - 0.05, 0.02, 0.03, x, 1.27, zc + 0.05, 0.004)); a.mete('base', M.negro, cj(0.34, 0.012, 0.24, x, 1.092, zc + 0.1, 0.004)); a.mete('base', alu, cz(0.06, 0.06, 0.02, x, 1.62, zc + 0.058, 28));
    a.mete('base', luzDe(lienzo(512, 200, (g, w, h) => { g.fillStyle = '#0d1a24'; g.fillRect(0, 0, w, h); texto(g, `CAJA ${i + 1}`, w / 2, h / 2 + 6, 118, { peso: 800 }); }), 1.1), pl(0.62, 0.24, x, 2.27, zc + 0.1215)); computadora(a, M, pt, x + 0.52, 1.09, zc - 0.12, PI, { teclas: false }); sillaEjecutiva(a, M, x, zc - 0.95, 0);
    sitios.cajeras.push([x, 0, zc - 0.62]); sitios.clientes.push([x, 0, zc + 0.75]);
  }
  a.mete('base', M.cromo, cano([[x0 + 1.2, 1.09, zc + 0.3], [x0 + 1.22, 1.13, zc + 0.31], [x0 + 1.27, 1.21, zc + 0.33]], 0.004, 10, 8));
  // fila
  fila(a, M, [[-0.7, 0.6], [1.2, 0.6], [3.1, 0.6], [-0.7, 1.7, 1], [1.2, 1.7], [3.1, 1.7]]); sitios.fila = [[-0.2, 0, 1.15], [0.7, 0, 1.15], [1.6, 0, 1.15], [2.5, 0, 1.15]];
  // asesor
  const [dx, dz] = [-4.15, -1.5]; a.mete('base', acabado('tela', '#53626e'), cj(3.2, 0.012, 3.2, dx, -0.0032, dz + 0.05, 0.004)); a.mete('base', acabado('madera', '#9a6b40'), cj(1.7, 0.045, 0.8, dx, 0.745, dz, 0.012), cj(1.5, 0.4, 0.025, dx, 0.5, dz + 0.22, 0.004)); for (const s of [-1, 1]) a.mete('base', M.gris, cj(0.05, 0.72, 0.7, dx + s * 0.78, 0.362, dz, 0.008));
  computadora(a, M, pt, dx - 0.45, 0.768, dz + 0.02, PI - 0.35); sillaEjecutiva(a, M, dx, dz - 0.85, 0); silla(a, M, dx - 0.42, dz + 0.95, PI + 0.12); silla(a, M, dx + 0.42, dz + 0.95, PI - 0.12);
  a.mete('base', acabado('pintura', '#fbfaf6'), cj(0.21, 0.006, 0.297, dx + 0.12, 0.771, dz + 0.16, 0.001), cj(0.21, 0.02, 0.297, dx + 0.58, 0.778, dz - 0.1, 0.002).rotateY(0)); a.mete('base', M.negro, cj(0.2, 0.045, 0.05, dx + 0.32, 0.79, dz + 0.32, 0.006)); a.mete('base', letras('ASESOR', { w: 512, h: 120 }), pl(0.17, 0.038, dx + 0.32, 0.79, dz + 0.3455));
  sitios.asesor = [dx, 0, dz - 0.82]; sitios.visitas = [[dx - 0.42, 0, dz + 0.92], [dx + 0.42, 0, dz + 0.92]];
  // espera, carteles y plantas
  for (let i = 0; i < 4; i += 1) silla(a, M, -X + 0.45, 1.05 + i * 0.68, PI / 2); sitios.espera = [0, 1, 2, 3].map((i) => [-X + 0.47, 0, 1.05 + i * 0.68]); planta(a, M, -X + 0.42, 0.35); planta(a, M, X - 0.5, -0.75, 1.7);
  const marco = (mat, x, giro, z) => { const q = girado(giro, x, 0, z); a.mete('base', alu, q(cj(0.98, 1.38, 0.03, 0, 1.75, 0, 0.008))); a.mete('base', mat, q(pl(0.92, 1.32, 0, 1.75, 0.0165))); };
  marco(cartel('TU CASA', 'Créditos a tu medida', color, dibCasa), -4.9, 0, -Z + 0.016); marco(cartel('AHORRA', 'Un poco cada mes', '#23805a', dibBarras), -3.4, 0, -Z + 0.016);
  // pantalla de turnos
  const tx = lienzo(900, 520, () => {}); const q = girado(PI / 2, -X + 0.03, 0, 2.05); a.mete('base', M.negro, q(cj(1.5, 0.88, 0.05, 0, 2.35, 0, 0.012))); a.mete('base', luzDe(tx, 1), q(pl(1.44, 0.82, 0, 2.35, 0.0265)));
  a.cerrar(); sinSombra(a); const caj = crearCajeroAutomatico({ color, banco: nombre }); caj.grupo.position.set(X - 0.4, 0, 1.1); caj.grupo.rotation.y = -PI / 2; a.grupo.add(caj.grupo); sitios.cajero = [X - 1.25, 0, 1.1];
  let antes = ''; const poner = (v = {}) => { const e = typeof v === 'number' ? { turno: `A ${27 + Math.floor(v)}`, ventanilla: 1 + ((2 + Math.floor(v)) % 4) } : { turno, ventanilla, ...v }; const k = `${e.turno}|${e.ventanilla}`; if (k === antes) return; antes = k; tx.repintar((g, w, h) => { g.fillStyle = '#0c1c29'; g.fillRect(0, 0, w, h); g.fillStyle = color; g.fillRect(0, 0, w, 104); texto(g, 'TURNO', 250, 56, 62, { peso: 800 }); texto(g, 'CAJA', 690, 56, 62, { peso: 800 }); texto(g, e.turno, 250, 310, 210, { color: '#ffcf6b', peso: 800, ancho: 440 }); texto(g, String(e.ventanilla), 690, 310, 250, { peso: 800 }); }); };
  poner(); return { grupo: a.grupo, poner, cajero: caj, sitios };
}

/** Fachada clásica de banco con columnas, frontón, escalones y puerta de bronce: crearFachadaBanco({ nombre: 'BANCO', color }). poner(0..1) abre las puertas. familia: banco */
export function crearFachadaBanco({ nombre = 'BANCO', color = '#d9d0bf' } = {}) {
  const a = crearArmador(); const piedra = acabado('piedra', color); const sillar = acabado('piedra', color, { losa: [0.9, 0.45] }); const br = bronce(); const cris = cristal({ entorno: 'dia', tinte: '#1d2c36', opacidad: 0.82 }); const cb = vidrio({ opacidad: 0.3, entorno: 'dia', tinte: '#38505c' }); const W = 5.6; const y0 = 0.48; const hc = 4.6;
  a.mete('base', acabado('piedra', '#a9a59c', { losa: [1.2, 1.2] }), cj(W * 2 + 4, 0.12, 5.6, 0, -0.06, 1.2, 0)); for (let i = 0; i < 3; i += 1) a.mete('base', piedra, cj(W * 2 + 0.9 - i * 0.6, 0.16, 3.1 - i * 0.36, 0, 0.08 + i * 0.16, 0.55 - i * 0.18, 0.015));
  // muro con hueco de puerta y ventanas
  const zm = -0.75; const T0 = y0 + hc; const muro = new T.Shape([[-W, y0], [W, y0], [W, T0], [-W, T0]].map((p) => new T.Vector2(...p))); const hueco = (x, y, w, h) => muro.holes.push(new T.Path([[x - w / 2, y], [x - w / 2, y + h], [x + w / 2, y + h], [x + w / 2, y]].map((p) => new T.Vector2(...p)))); hueco(0, y0 + 0.01, 1.9, 3); for (const x of [-3.7, 3.7]) hueco(x, y0 + 0.95, 1.2, 2.25);
  a.mete('base', sillar, new T.ExtrudeGeometry(muro, { depth: 0.4, bevelEnabled: false }).translate(0, 0, zm - 0.4)); for (const s of [-1, 1]) a.mete('base', sillar, cj(0.4, hc, 1.6, s * (W - 0.2), y0 + hc / 2, zm - 1.2, 0)); a.mete('base', new T.MeshStandardMaterial({ color: '#2a2320', roughness: 1 }), cj(2.8, 3.4, 0.05, 0, y0 + 1.7, zm - 1.7, 0));
  for (const x of [-3.7, 3.7]) { a.mete('base', cris, pl(1.2, 2.25, x, y0 + 2.075, zm - 0.25)); a.mete('base', br, cj(0.05, 2.25, 0.05, x, y0 + 2.075, zm - 0.23, 0.005), ...[-0.55, 0.2].map((y) => cj(1.2, 0.05, 0.05, x, y0 + 2.075 + y, zm - 0.23, 0.005))); a.mete('base', piedra, cj(1.5, 0.12, 0.26, x, y0 + 0.9, zm + 0.02, 0.02), cj(1.5, 0.2, 0.2, x, y0 + 3.3, zm + 0.02, 0.02)); for (const s of [-1, 1]) a.mete('base', piedra, cj(0.14, 2.3, 0.1, x + s * 0.67, y0 + 2.07, zm + 0.02, 0.015)); for (let i = -2; i <= 2; i += 1) a.mete('base', br, cl(0.012, 0.012, 2.22, x + i * 0.21, y0 + 2.07, zm - 0.12, 10)); }
  for (const s of [-1, 1]) a.mete('base', piedra, cj(0.24, 3.05, 0.2, s * 1.07, y0 + 1.52, zm + 0.03, 0.02)); a.mete('base', piedra, cj(2.7, 0.3, 0.34, 0, y0 + 3.18, zm + 0.05, 0.03)); a.mete('base', br, cj(1.9, 0.07, 0.09, 0, y0 + 2.5, zm - 0.2, 0.01)); a.mete('base', cris, pl(1.9, 0.5, 0, y0 + 2.77, zm - 0.22));
  for (const [n, s] of [['izq', -1], ['der', 1]]) { a.parte(n, { eje: [s * 0.94, 0, zm - 0.2] }); a.mete(n, br, cj(0.09, 2.44, 0.06, s * 0.9, y0 + 1.24, zm - 0.2, 0.01), cj(0.09, 2.44, 0.06, s * 0.055, y0 + 1.24, zm - 0.2, 0.01), cj(0.92, 0.12, 0.06, s * 0.48, y0 + 2.4, zm - 0.2, 0.01), cj(0.92, 0.4, 0.06, s * 0.48, y0 + 0.24, zm - 0.2, 0.01)); a.mete(n, cb, pl(0.8, 1.92, s * 0.48, y0 + 1.4, zm - 0.2)); a.mete(n, cromo(), cano([[s * 0.13, y0 + 0.95, zm - 0.17], [s * 0.13, y0 + 0.97, zm - 0.09], [s * 0.13, y0 + 1.37, zm - 0.09], [s * 0.13, y0 + 1.39, zm - 0.17]], 0.013, 24, 10)); }
  // columnas estriadas, un poco más delgadas arriba
  const xs = [-5.0, -3.0, -1.35, 1.35, 3.0, 5.0]; const zc = 0.55; const h1 = hc - 0.62;
  for (const x of xs) {
    a.mete('base', piedra, cj(0.86, 0.14, 0.86, x, y0 + 0.07, zc, 0.015), new T.LatheGeometry([[0, 0.14], [0.4, 0.14], [0.42, 0.18], [0.4, 0.225], [0.36, 0.235], [0.355, 0.26], [0.375, 0.29], [0.36, 0.325], [0.32, 0.335]].map((p) => new T.Vector2(...p)), 40).translate(x, y0, zc), new T.LatheGeometry([[0.27, 0], [0.295, 0.02], [0.295, 0.05], [0.275, 0.065], [0.29, 0.1], [0.36, 0.165], [0.4, 0.19]].map((p) => new T.Vector2(...p)), 40).translate(x, y0 + 0.3 + h1, zc), cj(0.86, 0.1, 0.86, x, T0 - 0.05, zc, 0.012));
    a.mete('base', piedra, chapa(120, 10, (u, v) => { const w = u * PI * 2; const r = mez(0.325, 0.272, v ** 1.4) * (1 - 0.045 * Math.abs(Math.sin(w * 10)) ** 0.7); return [x + r * Math.sin(w), y0 + 0.32 + (h1 - 0.02) * v, zc + r * Math.cos(w)]; }, { centro: (p) => [x, p[1], zc] }));
    for (const s of [-1, 1]) a.mete('base', piedra, cz(0.105, 0.105, 0.78, x + s * 0.32, T0 - 0.155, zc, 28));
  }
  // entablamento, frontón y nombre
  a.mete('base', piedra, cj(W * 2 + 0.1, 0.22, 1.9, 0, T0 + 0.11, 0.1, 0.02), cj(W * 2, 0.62, 1.8, 0, T0 + 0.53, 0.1, 0.01), cj(W * 2 + 0.7, 0.16, 2.5, 0, T0 + 0.92, 0.1, 0.03)); for (let i = 0; i < 44; i += 1) a.mete('base', piedra, cj(0.13, 0.1, 0.1, -W + 0.13 + (i * (W * 2 - 0.26)) / 43, T0 + 0.8, 1.04, 0));
  a.mete('base', letras(nombre, { w: 2048, h: 300, color: '#3a2410', separa: 60 }), pl(4.6, 0.6, 0, T0 + 0.52, 1.003));
  const tri = (w, h) => new T.Shape([[-w, 0], [w, 0], [0, h]].map((p) => new T.Vector2(...p))); a.mete('base', piedra, new T.ExtrudeGeometry(tri(W + 0.05, 1.5), { depth: 1.6, bevelEnabled: false }).translate(0, T0 + 1, -0.75));
  const an = Math.atan2(1.5, W + 0.05); const l = (W + 0.4) / Math.cos(an); // la cornisa sigue el borde del triángulo for (const s of [-1, 1]) a.mete('base', piedra, cj(l + 0.06, 0.17, 2.4, 0, 0, 0, 0.02).rotateZ(-s * an).translate((s * (W + 0.4)) / 2, T0 + 1 + 1.5 * (1 - (W + 0.4) / 2 / (W + 0.05)) + 0.06, 0.1)); a.mete('base', br, cz(0.36, 0.36, 0.08, 0, T0 + 1.58, 0.87)); a.mete('base', letras('$', { w: 256, h: 256, color: '#f6e3b8', alto: 0.95 }), pl(0.56, 0.56, 0, T0 + 1.58, 0.9115));
  for (const s of [-1, 1]) { a.mete('base', br, cj(0.05, 0.34, 0.05, s * 1.5, y0 + 2.2, zm + 0.04, 0.01), cj(0.05, 0.05, 0.2, s * 1.5, y0 + 2.36, zm + 0.1, 0.01), cj(0.2, 0.03, 0.2, s * 1.5, y0 + 2.42, zm + 0.2, 0.01)); a.mete('base', luzDe(lienzo(8, 8, (g) => { g.fillStyle = '#ffe7b8'; g.fillRect(0, 0, 8, 8); }), 0.9), cl(0.075, 0.055, 0.28, s * 1.5, y0 + 2.265, zm + 0.2, 20)); }
  a.cerrar(); const poner = (u = 0) => { const k = paso(lim(u), 0, 1); a.grupoDe('izq').rotation.y = 1.45 * k; a.grupoDe('der').rotation.y = -1.45 * k; };
  poner(0); return { grupo: a.grupo, poner, sitios: { entrada: [0, y0, 0.1], acera: [0, 0, 3] } };
}

/** Zona de cajeros automáticos de 24 horas, con tres cajeros: crearZonaCajeros({ color, cuantos: 3 }). `.cajeros[i].poner(...)` maneja cada uno. familia: cajero */
export function crearZonaCajeros({ color = '#12608f', cuantos = 3, banco = 'BANCO' } = {}) {
  const a = crearArmador(); const M = muebles(color); const pin = acabado('pintura', color); const alu = aluminio(); const X = cuantos * 0.75 + 0.55; const zf = -1.4; const claro = luzDe(lienzo(64, 8, (g) => { g.fillStyle = '#eaf5ff'; g.fillRect(0, 0, 64, 8); }), 1.3);
  a.mete('base', acabado('marmol', '#c9cac8', { losa: [0.6, 0.6], vena: '#9b9d9f' }), cj(X * 2, 0.04, 4, 0, -0.02, 0.3, 0)); a.mete('base', acabado('pintura', '#e9ebec', { losa: [1.2, 1.4], roughness: 0.6 }), cj(X * 2, 3, 0.15, 0, 1.5, zf - 0.475, 0), cj(0.12, 3, 3.6, -X - 0.06, 1.5, 0, 0));
  a.mete('base', pin, cj(X * 2, 0.62, 0.42, 0, 2.38, zf - 0.19, 0.02)); a.mete('base', claro, cj(X * 2 - 0.1, 0.02, 0.1, 0, 2.06, zf - 0.02, 0)); a.mete('base', letras('CAJEROS 24 HORAS', { w: 2048, h: 260 }), pl(X * 1.5, X * 1.5 * 0.127, 0, 2.38, zf + 0.0215));
  const mampara = acabado('pintura', '#dbe4e9'); techar(a, '#eef0f1', X * 2, 3.8, 3, 0.1, [[-1, 0.4], [1, 0.4]]); const cajeros = []; const sitios = { clientes: [] }; const xs = Array.from({ length: cuantos }, (_, i) => (i - (cuantos - 1) / 2) * 1.5); for (let i = 0; i <= cuantos; i += 1) { const x = (i - cuantos / 2) * 1.5; a.mete('base', mampara, cj(0.035, 1.86, 1.0, x, 0.95, zf + 0.1, 0.012)); a.mete('base', pin, cj(0.05, 1.9, 0.05, x, 0.95, zf + 0.6, 0.012)); a.mete('base', alu, cj(0.06, 0.03, 0.09, x, 0.015, zf + 0.6, 0.004)); }
  // puerta y ventanal a la derecha
  for (const z of [-1.75, -0.35, 0.75, 1.75]) a.mete('base', alu, cj(0.06, 2.7, 0.06, X, 1.35, z, 0.008)); for (const y of [0.03, 2.2, 2.68]) a.mete('base', alu, cj(0.06, 0.06, 3.5, X, y, 0, 0.008)); a.mete('base', vidrio({ opacidad: 0.2 }), cj(0.01, 2.62, 3.44, X, 1.36, 0, 0)); a.mete('base', M.cromo, cano([[X - 0.03, 0.95, 0.62], [X - 0.08, 0.97, 0.62], [X - 0.08, 1.33, 0.62], [X - 0.03, 1.35, 0.62]], 0.013, 24, 10));
  // cesto de recibos, cámara y aviso
  a.mete('base', alu, new T.LatheGeometry([[0, 0], [0.15, 0], [0.15, 0.6], [0.14, 0.61], [0.135, 0.6], [0.135, 0.5], [0, 0.5]].map((p) => new T.Vector2(...p)), 36).translate(-X + 0.35, 0, -0.35)); for (let i = 0; i < 7; i += 1) a.mete('base', M.maceta, cj(0.06, 0.002, 0.1, 0, 0, 0, 0).rotateX(azar(i) - 0.5).rotateY(azar(i + 4) * 6).rotateZ(azar(i + 8) - 0.5).translate(-X + 0.35 + (azar(i + 1) - 0.5) * 0.12, 0.53 + i * 0.008, -0.35 + (azar(i + 2) - 0.5) * 0.12));
  a.mete('base', M.maceta, cj(0.1, 0.03, 0.1, -X + 0.05, 2.72, -0.4, 0.01)); a.mete('base', M.negro, new T.SphereGeometry(0.05, 24, 16).translate(-X + 0.08, 2.69, -0.4)); a.mete('base', cartel('CUBRE', 'el teclado con la mano', '#b0402f', (g, w) => { for (let i = 0; i < 12; i += 1) { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(w / 2 - 150 + (i % 3) * 106, 120 + Math.floor(i / 3) * 96, 88, 78, 14); g.fill(); } }), pl(0.7, 1, 0, 1.6, 0).rotateY(PI / 2).translate(-X + 0.004, 0, 0.75));
  a.cerrar(); sinSombra(a); xs.forEach((x, i) => { const c = crearCajeroAutomatico({ color, banco, pantalla: ['bienvenida', 'menu', 'pin'][i % 3] }); c.grupo.position.set(x, 0, zf - 0.02); a.grupo.add(c.grupo); cajeros.push(c); sitios.clientes.push([x, 0, zf + 0.85]); });
  return { grupo: a.grupo, cajeros, sitios };
}

/** Bóveda de banco con puerta redonda de acero, cajas de seguridad, oro y dinero: crearBovedaBanco({ llena: 1 }). poner(0..1) gira el volante, guarda los cerrojos y abre. familia: boveda */
export function crearBovedaBanco({ llena = 1 } = {}) {
  const a = crearArmador(); const acero = aluminio({ entorno: 'dia', color: '#b4bbc0', roughness: 0.42, metalness: 0.78 }); const crom = cromo({ entorno: 'estudio' }); const oscuro = acabado('pintura', '#626c75', { metalness: 0.45, envMap: reflejos('dia') }); const lat = bronce(); const hor = acabado('piedra', '#a5a7a8', { losa: [1.4, 1] }); const cy = 1.32; const R = 1.12; const [X, H, F] = [2.9, 3.2, 3.2];
  a.mete('base', acabado('marmol', '#bfc1c1', { losa: [0.8, 0.8], vena: '#8d9194' }), cj(X * 2, 0.04, F + 4.2, 0, -0.02, (4.2 - F) / 2 - 0.2, 0));
  const muro = new T.Shape([[-X, 0], [X, 0], [X, H + 0.12], [-X, H + 0.12]].map((p) => new T.Vector2(...p))); muro.holes.push(new T.Path().absarc(0, cy, R + 0.02, 0, PI * 2, true)); a.mete('base', hor, new T.ExtrudeGeometry(muro, { depth: 0.45, bevelEnabled: false, curveSegments: 64 }).translate(0, 0, -0.45));
  // marco escalonado, con remaches
  const anillo = (r1, r2, z, d) => { const s = new T.Shape().absarc(0, 0, r2, 0, PI * 2); s.holes.push(new T.Path().absarc(0, 0, r1, 0, PI * 2, true)); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelOffset: -0.012, bevelSegments: 2, curveSegments: 72 }).translate(0, cy, z); };
  a.mete('base', acero, anillo(R, R + 0.2, 0, 0.07), anillo(R - 0.06, R + 0.03, -0.46, 0.3)); a.mete('base', oscuro, anillo(R, R + 0.03, -0.17, 0.18)); for (let i = 0; i < 28; i += 1) { const w = (i / 28) * PI * 2; a.mete('base', crom, new T.SphereGeometry(0.021, 14, 10).translate((R + 0.11) * Math.cos(w), cy + (R + 0.11) * Math.sin(w), 0.085)); }
  // cuarto
  a.mete('base', hor, cj(0.15, H, F, -X + 0.075, H / 2, -0.45 - F / 2, 0), cj(0.15, H, F, X - 0.075, H / 2, -0.45 - F / 2, 0), cj(X * 2, H, 0.15, 0, H / 2, -0.45 - F - 0.075, 0), cj(X * 2, 0.12, F, 0, H + 0.06, -0.45 - F / 2, 0)); a.mete('base', luzDe(lienzo(8, 8, (g) => { g.fillStyle = '#fff2d8'; g.fillRect(0, 0, 8, 8); }), 1.6), cj(3.4, 0.03, 0.3, 0, H - 0.02, -1.9, 0));
  a.mete('base', acero, cj(1.5, 0.05, 0.8, 0, 0.19, -0.35, 0.01), cj(1.5, 0.16, 0.3, 0, 0.08, 0.2, 0.01)); // paso sobre el borde
  const zb = -0.45 - F; for (let i = 0; i < 11; i += 1) for (let j = 0; j < 8; j += 1) { const x = (i - 5) * 0.46; const y = 0.36 + j * 0.34; a.mete('base', acero, cj(0.44, 0.32, 0.03, x, y, zb + 0.015, 0.006)); a.mete('base', lat, cz(0.022, 0.022, 0.014, x + 0.12, y, zb + 0.036, 16), cj(0.1, 0.035, 0.006, x - 0.08, y + 0.07, zb + 0.032, 0.002)); }
  // estantes con dinero y mesa con oro
  const fajos = []; const oros = []; for (const s of [-1, 1]) { for (const y of [0.5, 1.05, 1.6]) { a.mete('base', oscuro, cj(0.62, 0.035, 2.3, s * (X - 0.47), y, -2.0, 0.006)); for (let c = 0; c < 6; c += 1) for (let p = 0; p < 3; p += 1) { const alto = 5 + Math.floor(azar(c * 7 + p * 3 + y * 11 + s) * 11); for (let k = 0; k < alto; k += 1) fajos.push([s * (X - 0.47) + (p - 1) * 0.18, y + 0.018 + k * 0.0137, -3.0 + c * 0.39 + (azar(k + c * 9) - 0.5) * 0.008, (azar(k * 3 + c) - 0.5) * 0.08]); } } for (const z of [-3.12, -0.88]) for (const x of [-1, 1]) a.mete('base', oscuro, cj(0.04, 1.62, 0.04, s * (X - 0.47) + x * 0.29, 0.81, z, 0.006)); }
  a.mete('base', oscuro, cj(1.3, 0.05, 0.8, 0, 0.72, -2.35, 0.01)); for (const x of [-1, 1]) for (const z of [-1, 1]) a.mete('base', oscuro, cj(0.05, 0.7, 0.05, x * 0.58, 0.35, -2.35 + z * 0.33, 0.006)); for (let y = 0; y < 5; y += 1) for (let i = 0; i < 4 - Math.floor(y / 2); i += 1) for (let k = 0; k < 9 - y; k += 1) oros.push([(i - (3 - Math.floor(y / 2)) / 2) * 0.24, 0.746 + y * 0.0425, -2.35 + (k - (8 - y) / 2) * 0.062, 0]);
  // puerta: a la derecha está la bisagra
  const eje = [R + 0.34, 0, 0.2]; const puerta = a.parte('puerta', { eje }); a.mete('puerta', acero, cz(R + 0.09, R + 0.06, 0.2, 0, cy, 0.2, 80), cz(R - 0.075, R - 0.09, 0.3, 0, cy, -0.05, 80)); a.mete('puerta', oscuro, cz(R - 0.13, R - 0.13, 0.03, 0, cy, 0.31, 80)); a.mete('puerta', crom, new T.TorusGeometry(R - 0.02, 0.018, 12, 90).translate(0, cy, 0.302), new T.TorusGeometry(0.52, 0.014, 12, 72).translate(0, cy, 0.327));
  for (let i = 0; i < 20; i += 1) { const w = (i / 20) * PI * 2; a.mete('puerta', crom, new T.SphereGeometry(0.02, 14, 10).translate((R - 0.21) * Math.cos(w), cy + (R - 0.21) * Math.sin(w), 0.325)); } a.mete('puerta', oscuro, cz(R - 0.2, R - 0.2, 0.02, 0, cy, -0.205, 72)); for (let i = 0; i < 6; i += 1) { const w = (i / 6) * PI * 2; a.mete('puerta', lat, cj(0.5, 0.05, 0.03, 0.5, 0, 0, 0.01).rotateZ(w).translate(0, cy, -0.225)); }
  for (const s of [-1, 1]) { a.mete('puerta', acero, cj(0.62, 0.2, 0.1, R + 0.09, cy + s * 0.55, 0.26, 0.03)); a.mete('base', acero, cl(0.085, 0.085, 0.3, eje[0], cy + s * 0.55 - 0.26, 0.2), cj(0.24, 0.26, 0.24, eje[0] + 0.1, cy + s * 0.55 - 0.26, 0.09, 0.02)); a.mete('puerta', crom, cl(0.092, 0.092, 0.2, eje[0], cy + s * 0.55, 0.2)); }
  a.cerrar(); const hija = (hacer, x, y, z) => { const m = crearArmador(); hacer(m); m.cerrar(); m.grupo.position.set(x - eje[0], y, z - eje[2]); puerta.add(m.grupo); return m.grupo; };
  const volante = hija((m) => { m.mete('base', crom, cz(0.06, 0.085, 0.16, 0, 0, 0.08), new T.TorusGeometry(0.29, 0.02, 14, 64).translate(0, 0, 0.15)); for (let i = 0; i < 5; i += 1) { const w = (i / 5) * PI * 2; m.mete('base', crom, cl(0.013, 0.017, 0.38, 0, 0.19, 0.15, 14).rotateZ(w), new T.SphereGeometry(0.032, 18, 14).translate(-0.385 * Math.sin(w), 0.385 * Math.cos(w), 0.15)); } }, 0, cy, 0.325);
  const dial = hija((m) => { m.mete('base', lat, cz(0.085, 0.09, 0.05, 0, 0, 0.025)); m.mete('base', crom, cz(0.03, 0.036, 0.05, 0, 0, 0.07), cj(0.01, 0.05, 0.004, 0, 0.055, 0.052, 0.001)); }, 0, cy + 0.68, 0.325);
  const cerrojos = Array.from({ length: 16 }, (_, i) => { const w = ((i + 0.5) / 16) * PI * 2; const b = new T.Mesh(cl(0.036, 0.036, 0.26, 0, 0, 0, 20), crom); b.castShadow = true; b.rotation.z = w - PI / 2; puerta.add(b); return [b, w]; });
  if (llena) a.grupo.add(ponerFajos(fajos), ponerLingotes(oros));
  const poner = (u = 0) => { const k = lim(u); dial.rotation.z = PI * 1.5 * paso(k, 0, 0.18); volante.rotation.z = -PI * 1.6 * paso(k, 0.12, 0.42); const q = mez(R - 0.1, R - 0.24, paso(k, 0.24, 0.44)); for (const [b, w] of cerrojos) b.position.set(q * Math.cos(w) - eje[0], cy + q * Math.sin(w), -0.08 - eje[2]); puerta.rotation.y = 1.9 * paso(k, 0.46, 1); };
  poner(0); return { grupo: a.grupo, poner, sitios: { frente: [-0.3, 0, 1.4], dentro: [0, 0, -1.5] } };
}

/** Sala de bolsa de valores con pantallas de precios y puestos de trabajo: crearBolsaValores({ tendencia: 'sube' | 'baja' }). poner(segundo) mueve los precios; poner({ t, tendencia }). familia: bolsavalores */
export function crearBolsaValores({ tendencia = 'sube', nombre = 'BOLSA DE VALORES' } = {}) {
  const a = crearArmador(); const M = muebles('#27506e'); const pared = acabado('pintura', '#1d2733', { roughness: 0.7 }); const alu = aluminio({ entorno: 'estudio' }); const X = 6; const Z = 4.2; const zf = -Z; techar(a, '#2a333d', X * 2, Z * 2, 4.6, 0, [-3.6, 0, 3.6].flatMap((x) => [-0.6, 2.2].map((q) => [x, q])), 0.16);
  a.mete('base', acabado('piedra', '#47515c', { losa: [1, 1], roughness: 0.3, clearcoat: 0.4 }), cj(X * 2, 0.04, Z * 2, 0, -0.02, 0, 0)); a.mete('base', pared, cj(X * 2, 4.6, 0.15, 0, 2.3, zf - 0.075, 0), cj(0.15, 4.6, Z * 2, -X - 0.075, 2.3, 0, 0), cj(0.15, 4.6, Z * 2, X + 0.075, 2.3, 0, 0));
  const tG = lienzo(1024, 560, () => {}); const tT = lienzo(512, 720, () => {}); const tC = lienzo(4096, 128, () => {}); tC.wrapS = T.RepeatWrapping; tC.repeat.x = 0.55;
  a.mete('base', M.negro, cj(5.3, 2.9, 0.1, 0, 2.45, zf + 0.05, 0.02)); a.mete('base', luzDe(tG, 1), pl(5.12, 2.8, 0, 2.45, zf + 0.102)); for (const s of [-1, 1]) { const q = girado(-s * 0.32, s * 4.15, 0, zf + 0.42); a.mete('base', M.negro, q(cj(2.1, 2.9, 0.1, 0, 2.45, 0, 0.02))); a.mete('base', luzDe(tT, 1), q(pl(2, 2.8, 0, 2.45, 0.052))); a.mete('base', alu, q(cl(0.05, 0.05, 1.05, 0, 0.525, 0, 16))); }
  a.mete('base', M.negro, cj(X * 2 - 0.5, 0.42, 0.12, 0, 4.2, zf + 0.12, 0.02)); a.mete('base', luzDe(tC, 1.1), pl(X * 2 - 0.6, 0.34, 0, 4.2, zf + 0.182)); a.mete('base', letras(nombre, { w: 2048, h: 200, color: '#dfe8ef', separa: 14 }), pl(3.6, 0.35, 0, 0.72, zf + 0.004));
  // puestos: dos filas con tres pantallas cada uno
  const sitios = { puestos: [] }; const madera = acabado('madera', '#6b4a31'); const mini = [0, 1, 2].map((k) => luzDe(lienzo(512, 300, (g, w, h) => { g.fillStyle = '#0a141d'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.08)'; for (let i = 1; i < 6; i += 1) { g.beginPath(); g.moveTo(0, i * 50); g.lineTo(w, i * 50); g.stroke(); } g.strokeStyle = ['#3fd68c', '#ffb52e', '#57b6ff'][k]; g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 40; i += 1) { const y = 210 - i * 2.4 + 60 * (azar(i + k * 50) - 0.5) - 20 * Math.sin(i / 5 + k); if (i) g.lineTo(i * 12.8, y); else g.moveTo(0, y); } g.stroke(); }), 0.95));
  for (const [z, xs] of [[-1.5, [-3.2, 0, 3.2]], [1.1, [-3.2, 0, 3.2]]]) for (const x of xs) {
    a.mete('base', madera, cj(2.1, 0.05, 0.8, x, 0.745, z, 0.012)); a.mete('base', M.gris, cj(0.05, 0.72, 0.7, x - 0.98, 0.36, z, 0.008), cj(0.05, 0.72, 0.7, x + 0.98, 0.36, z, 0.008), cj(1.9, 0.45, 0.03, x, 0.48, z - 0.3, 0.006));
    [-1, 0, 1].forEach((k) => computadora(a, M, mini[k + 1], x + k * 0.585, 0.77, z - 0.18 + Math.abs(k) * 0.07, -k * 0.28, { teclas: k === 0 })); sillaEjecutiva(a, M, x, z + 0.85, PI); sitios.puestos.push([x, 0, z + 0.82]); a.mete('base', M.maceta, new T.LatheGeometry([[0, 0], [0.032, 0], [0.038, 0.09], [0.034, 0.09], [0.03, 0.01], [0, 0.01]].map((p) => new T.Vector2(...p)), 24).translate(x + 0.75, 0.77, z + 0.22));
  }
  a.cerrar(); sinSombra(a); const SIGLAS = ['ORO', 'MAÍZ', 'CAFÉ', 'GAS', 'TRIGO', 'PLATA', 'COBRE', 'AZÚCAR', 'BANCA', 'ENERGÍA'];
  let antes = ''; const poner = (v = {}) => {
    const e = typeof v === 'number' ? { t: v, tendencia } : { t: 0, tendencia, ...v }; const s = e.tendencia === 'baja' ? -1 : 1; tC.offset.x = (e.t * 0.02) % 1; const k = Math.floor(e.t * 2 + 1e-6); const clave = `${k}|${s}`; if (clave === antes) return; antes = clave; const V = '#35d487'; const RO = '#ff5a4d'; const N = 34;
    const cierre = (i) => 0.5 + s * 0.34 * ((i - k * 0.15) / N - 0.5) * 1.6 + 0.1 * (azar(i * 3.7) - 0.5) + 0.05 * Math.sin(i / 3);
    tG.repintar((g, w, h) => { g.fillStyle = '#07111a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.09)'; g.lineWidth = 2; for (let i = 1; i < 8; i += 1) { g.beginPath(); g.moveTo(0, i * 70); g.lineTo(w, i * 70); g.stroke(); } for (let i = 0; i < N; i += 1) { const c0 = cierre(i + k); const c1 = cierre(i + k + 1); const x = 24 + i * 28.6; const y = (q) => h - 40 - lim(q, 0.02, 0.98) * (h - 80); const sube = c1 > c0; g.fillStyle = g.strokeStyle = sube ? V : RO; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 9, y(Math.max(c0, c1) + 0.05)); g.lineTo(x + 9, y(Math.min(c0, c1) - 0.05)); g.stroke(); g.fillRect(x, Math.min(y(c0), y(c1)), 18, Math.max(5, Math.abs(y(c0) - y(c1)))); } texto(g, 'ÍNDICE', 40, 56, 44, { lado: 'left', peso: 800 }); texto(g, `${s > 0 ? '▲ +' : '▼ −'}${(2.1 + 0.3 * azar(k)).toFixed(2)} %`, 230, 56, 48, { lado: 'left', peso: 800, color: s > 0 ? V : RO }); });
    tT.repintar((g, w, h) => { g.fillStyle = '#07111a'; g.fillRect(0, 0, w, h); SIGLAS.forEach((n, i) => { const d = (azar(i * 5 + k) - 0.5) * 3 + s * 1.4; g.fillStyle = i % 2 ? '#0d1b27' : '#112433'; g.fillRect(0, i * 72, w, 72); texto(g, n, 24, i * 72 + 38, 38, { lado: 'left' }); texto(g, `${d > 0 ? '▲' : '▼'} ${Math.abs(d).toFixed(2)}`, w - 24, i * 72 + 38, 40, { lado: 'right', color: d > 0 ? V : RO, peso: 800 }); }); });
    tC.repintar((g, w, h) => { g.fillStyle = '#04090e'; g.fillRect(0, 0, w, h); SIGLAS.forEach((n, i) => { const d = (azar(i * 7 + 2) - 0.5) * 3 + s * 1.3; texto(g, n, 20 + i * 409, h / 2 + 5, 74, { lado: 'left', peso: 700, ancho: 200 }); texto(g, `${d > 0 ? '▲' : '▼'}${Math.abs(d).toFixed(1)}`, 232 + i * 409, h / 2 + 5, 70, { lado: 'left', color: d > 0 ? V : RO, peso: 800, ancho: 160 }); }); });
  };
  poner(); return { grupo: a.grupo, poner, sitios };
}
