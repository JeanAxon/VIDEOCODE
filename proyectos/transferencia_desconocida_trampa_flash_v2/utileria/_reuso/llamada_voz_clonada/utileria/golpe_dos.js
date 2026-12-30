// El segundo golpe (20): saco claro para el mismo hombre, maletín con el fajo de ella, el billete de la comisión y la llamada de NÚMERO DESCONOCIDO.
import * as THREE from 'three';
import { V3, mez, lim, malla, caja, bola, cilindro, mate, paño, tubo, lienzo } from './malla.js';
import { tela } from './ropa.js';
import { disfraces } from './disfraces.js';
import { crearCelular } from './entrada.js';
import { dinero } from './dinero_hilo.js';

const billeteTx = () => lienzo(1160, 512, (c, w, h) => { c.fillStyle = '#8fc79a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2f7d4a'; c.lineWidth = 20; c.strokeRect(26, 26, w - 52, h - 52); c.lineWidth = 6; c.strokeRect(54, 54, w - 108, h - 108); c.fillStyle = '#d9efd6'; c.beginPath(); c.ellipse(w / 2, h / 2, 205, 150, 0, 0, 7); c.fill(); c.lineWidth = 12; c.stroke(); c.fillStyle = '#2f7d4a'; c.font = '800 230px SoraVideo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', w / 2, h / 2 + 12); for (const x of [170, w - 170]) { c.beginPath(); c.arc(x, h / 2, 44, 0, 7); c.fill(); } }); // igual que los de dinero_hilo.js
/** Billete suelto, algo curvado. Centro en el origen; mira a +Z. */
export function billete(tx = billeteTx()) { const geo = new THREE.PlaneGeometry(0.27, 0.118, 24, 4); const p = geo.attributes.position; for (let i = 0; i < p.count; i += 1) p.setZ(i, 0.012 * Math.sin((p.getX(i) / 0.27 + 0.5) * Math.PI) + 0.003 * Math.sin(p.getX(i) * 40)); geo.computeVertexNormals(); return malla(geo, mate('#ffffff', { map: tx, roughness: 0.85, side: THREE.DoubleSide })); }
/** Maletín abierto hacia la cámara. `.abrir(k)`. Origen en la base, al centro. */
export const MALETIN = { w: 0.92, h: 0.15, d: 0.54 };
function maletin() {
  const { w, h, d } = MALETIN; const g = new THREE.Group(); const cuero = mate('#8a5a36', { roughness: 0.5, clearcoat: 0.25 }); const forro = paño('#efe3c8', { rx: 8, ry: 5 }); const oro = new THREE.MeshStandardMaterial({ color: '#d9b25a', metalness: 0.9, roughness: 0.3 }); const e = 0.024;
  g.add(caja(w, e, d, cuero, 0, e / 2, 0, 0.008), caja(w - 2 * e, 0.012, d - 2 * e, forro, 0, e + 0.006, 0, 0.004)); for (const s of [-1, 1]) g.add(caja(w, h, e, cuero, 0, h / 2, s * (d / 2 - e / 2), 0.010), caja(e, h, d, cuero, s * (w / 2 - e / 2), h / 2, 0, 0.010));
  const tapa = new THREE.Group(); tapa.position.set(0, h, -d / 2 + 0.01); tapa.add(caja(w, 0.026, d, cuero, 0, 0.062, d / 2 - 0.01, 0.012), caja(w - 0.06, 0.012, d - 0.06, forro, 0, 0.043, d / 2 - 0.01, 0.004)); for (const s of [-1, 1]) tapa.add(caja(w, 0.07, e, cuero, 0, 0.035, d / 2 - 0.01 + s * (d / 2 - e / 2), 0.008), caja(e, 0.07, d, cuero, s * (w / 2 - e / 2), 0.035, d / 2 - 0.01, 0.008), caja(0.07, 0.06, 0.018, oro, s * 0.27, 0.03, d - 0.002, 0.006)); g.add(tapa);
  g.add(tubo([V3(-0.10, h * 0.6, d / 2), V3(-0.09, h * 0.6, d / 2 + 0.065), V3(0.09, h * 0.6, d / 2 + 0.065), V3(0.10, h * 0.6, d / 2)], [0.017, 0.017], cuero, 40, 14)); g.tapa = tapa; g.abrir = (k) => { tapa.rotation.x = -1.66 * Math.min(k, 1.03); /* más atrás se metía en el pecho de quien lo abre */ }; return g;
}
/** NÚMERO DESCONOCIDO, de día: suena y se contesta. `.poner({ ondas, toca, seg })`; seg >= 0: ya contestó. */
function pantallaDesconocido() {
  const pintar = (c, W, H, { ondas = 0, toca = 0, seg = -1 } = {}) => {
    const f = c.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#4a5563'); f.addColorStop(1, '#1b222b'); c.fillStyle = f; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.font = '800 84px SoraVideo, sans-serif'; c.fillText('NÚMERO', W / 2, 110); c.font = '800 66px SoraVideo, sans-serif'; c.fillText('DESCONOCIDO', W / 2, 192, W - 24);
    if (seg < 0) for (let i = 0; i < 2; i += 1) { const q = (ondas * 1.2 + i / 2) % 1; c.strokeStyle = `rgba(255,255,255,${0.5 * (1 - q)})`; c.lineWidth = 9; c.beginPath(); c.arc(W / 2, 450, 180 + 54 * q, 0, 7); c.stroke(); } else { c.fillStyle = '#9fe0b4'; c.font = '800 60px SoraVideo, sans-serif'; c.fillText(`00:${String(Math.floor(seg)).padStart(2, '0')}`, W / 2, 726); }
    c.save(); c.beginPath(); c.arc(W / 2, 450, 180, 0, 7); c.fillStyle = '#8b96a3'; c.fill(); c.clip(); c.fillStyle = '#dfe4ea'; c.beginPath(); c.arc(W / 2, 410, 68, 0, 7); c.fill(); c.beginPath(); c.ellipse(W / 2, 626, 128, 124, 0, 0, 7); c.fill(); c.restore();
    if (seg < 0) for (const [x, k] of [[128, '#e2483a'], [384, '#2fa866']]) { c.fillStyle = k; c.beginPath(); c.arc(x, 868, 88 + (x > 200 ? 14 * toca : 0), 0, 7); c.fill(); c.save(); c.translate(x, x > 200 ? 868 : 900); c.rotate(x > 200 ? -2.3 : 0); c.strokeStyle = '#fff'; c.lineWidth = 24; c.lineCap = 'round'; c.beginPath(); c.arc(0, x > 200 ? 26 : 26, 50, Math.PI * 1.18, Math.PI * 1.82); c.stroke(); c.restore(); }
    else { c.fillStyle = '#e2483a'; c.beginPath(); c.arc(W / 2, 910, 66, 0, 7); c.fill(); }
  };
  const tx = lienzo(512, 1040, (c, W, H) => pintar(c, W, H)); let ult = ''; tx.poner = (o) => { const q = JSON.stringify(o, (k, v) => (typeof v === 'number' ? Math.round(v * 30) : v)); if (q !== ult) { ult = q; tx.repintar((c, W, H) => pintar(c, W, H, o)); } }; return tx;
}
export const CONTESTA = [0.25, 0.5 - 868 / 1040];
/** Todas las piezas, construidas una vez. `saco()` se lo pone; hay que llamarlo antes de posarlo. */
export function golpeDos(e) {
  if (e.golpeDos) return e.golpeDos; const p = e.otro; const antes = new Set(p.grupo.children); const d = disfraces({ otro: p, extras: e.extras }); const claro = tela('#d9c49c', { rx: 17, ry: 10, side: THREE.DoubleSide }); const solapa = tela('#c4ac80', { rx: 9, ry: 6, side: THREE.DoubleSide }); const { cuerpo, solapas, boton, corbata: cor } = d.piezas; cuerpo.material = claro; for (const q of solapas) q.material = solapa; boton.material = mate('#6d4a26', { roughness: 0.4 });
  cor.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.map = null; m.material.color.set('#3f7fa6'); } }); for (const m of p.grupo.children) if (!antes.has(m) && m.isMesh) m.material.color.copy(claro.color);
  const tx = billeteTx(); const m = e.extra(maletin(), e.gris); const D = dinero(e); e.extras.push({ set visible(v) { if (!v) D.fajo.scale.setScalar(1); } }); const b = e.extra(billete(tx)); const pant = pantallaDesconocido(); const cel = e.extra(crearCelular(pant));
  e.golpeDos = { maletin: m, /** El mismo fajo de la 18, más grande, en `pos`. */ fajo(pos, giro = 0, vuelco = 0) { D.poner(0, { u: 0 }); D.cel.visible = D.reloj.visible = D.hilo.visible = false; D.fajo.scale.setScalar(1.75); D.fajo.position.set(...pos); D.fajo.rotation.set(vuelco, Math.PI / 2 + giro, 0, 'YXZ'); D.fajo.updateMatrixWorld(true); return D.fajo; }, billete: b, pant, cel, saco() { d.saco(1); d.etiqueta.visible = false; } }; return e.golpeDos;
}
void bola; void cilindro; void mez; void lim;
