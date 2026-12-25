// El dinero que se va: un fajo atado al hilo rojo, el celular en el piso que se lo traga y el reloj de pared. Beats 18 y 19.
import * as THREE from 'three';
import { V3, aV3, mez, lim, malla, caja, cilindro, mate, lienzo } from './malla.js';
import { crearCelular, PUERTA } from './entrada.js';
import { crearHilo } from './sueter.js';

export const CEL = [0.05, -2.20]; const DE = V3(0.66, 0, -4.10); const A = V3(CEL[0], 0, CEL[1] - 0.10); const L = 0.26; const W = 0.115;
/** Punto del piso en el camino del dinero: 0 lejos, 1 el celular. */
export const camino = (u) => DE.clone().lerp(A, u); export const RUMBO = Math.atan2(A.x - DE.x, A.z - DE.z);
const cara = () => lienzo(512, 1160, (c, w, h) => { c.fillStyle = '#8fc79a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2f7d4a'; c.lineWidth = 20; c.strokeRect(26, 26, w - 52, h - 52); c.lineWidth = 6; c.strokeRect(54, 54, w - 108, h - 108); c.fillStyle = '#d9efd6'; c.beginPath(); c.ellipse(w / 2, h / 2, 150, 205, 0, 0, 7); c.fill(); c.lineWidth = 12; c.stroke(); c.save(); c.translate(w / 2, h / 2); c.rotate(-Math.PI / 2); c.fillStyle = '#2f7d4a'; c.font = '800 230px SoraVideo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 0, 12); c.restore(); c.fillStyle = '#2f7d4a'; for (const y of [170, h - 170]) { c.beginPath(); c.arc(w / 2, y, 44, 0, 7); c.fill(); } });
function pantallaEnviado() {
  const pintar = (c, w, h, t = 0, traga = 0) => { const f = c.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#2d6fb8'); f.addColorStop(1, '#0d2a52'); c.fillStyle = f; c.fillRect(0, 0, w, h); if (traga > 0) for (let i = 0; i < 4; i += 1) { const q = 1 - ((t * 1.3 + i / 4) % 1); c.strokeStyle = `rgba(255,255,255,${0.6 * traga * (1 - q)})`; c.lineWidth = 14; c.beginPath(); c.arc(w / 2, 330, 40 + 260 * q, 0, 7); c.stroke(); }
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(w / 2, 330, 128, 0, 7); c.fill(); c.strokeStyle = '#1f6fbf'; c.lineWidth = 34; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(w / 2 - 58, 334); c.lineTo(w / 2 - 14, 380); c.lineTo(w / 2 + 64, 284); c.stroke(); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '800 104px SoraVideo, sans-serif'; c.fillText('DINERO', w / 2, 650); c.font = '800 96px SoraVideo, sans-serif'; c.fillText('ENVIADO', w / 2, 764); };
  const tx = lienzo(512, 1040, (c, w, h) => pintar(c, w, h)); let ult = ''; tx.poner = (t, traga) => { const k = `${Math.round(t * 30)}_${traga.toFixed(2)}`; if (traga <= 0 && ult === '0') return; if (k !== ult) { ult = traga > 0 ? k : '0'; tx.repintar((c, w, h) => pintar(c, w, h, t, traga)); } }; return tx;
}
function relojGrande() {
  const g = new THREE.Group(); const t = lienzo(512, 512, (c) => { c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, 512, 512); c.translate(256, 256); c.fillStyle = '#2b2f38'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 66px SoraVideo, sans-serif'; for (let i = 1; i <= 12; i += 1) { const a = (i / 12) * Math.PI * 2; c.fillText(String(i), Math.sin(a) * 186, -Math.cos(a) * 186 + 4); } });
  const d = malla(new THREE.CircleGeometry(0.26, 60), mate('#ffffff', { map: t, roughness: 0.8, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.22 }), 0, 0, 0.03); d.castShadow = false; g.add(d, malla(new THREE.TorusGeometry(0.27, 0.026, 14, 70), mate('#8a5a34', { roughness: 0.5 }), 0, 0, 0.02));
  const ag = (l, w, z, k) => { const q = new THREE.Group(); q.add(caja(w, l, 0.008, mate(k), 0, l / 2 - 0.02, z, 0.003)); g.add(q); return q; }; const hora = ag(0.135, 0.022, 0.040, '#23262e'); const min = ag(0.200, 0.018, 0.050, '#c0392b'); g.add(cilindro(0.016, 0.016, 0.02, mate('#23262e'), 0, 0, 0.05)); g.minuto = (m) => { hora.rotation.z = -((9 + m / 60) / 12) * Math.PI * 2; min.rotation.z = -(m / 60) * Math.PI * 2; }; return g;
}
/** Todo junto, construido una vez. */
export function dinero(e) {
  if (e.dinero) return e.dinero; const tx = pantallaEnviado(); const cel = e.extra(crearCelular(tx)); cel.position.set(CEL[0], 0.013, CEL[1]); cel.rotation.set(-Math.PI / 2, 0, 0.10); cel.scale.setScalar(1.25);
  const verde = mate('#ffffff', { map: cara(), roughness: 0.85, side: THREE.DoubleSide }); const canto = mate('#cfe6cc', { roughness: 0.9 }); const canto2 = mate('#8fb894', { roughness: 0.9 }); const fajo = e.extra(new THREE.Group()); const hojas = []; const N = 14;
  for (let i = 0; i < N; i += 1) { const h = caja(W, 0.0056, L, i % 2 ? canto : canto2, 0.004 * Math.sin(i * 2.3), 0.004 + i * 0.0062, 0.005 * Math.sin(i * 3.7), 0.002); fajo.add(h); hojas.push(h); }
  const plano = (y = 0) => { const geo = new THREE.PlaneGeometry(W, L, 4, 18); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i += 1) p.setY(i, p.getY(i) + 0.022 * Math.sin((p.getZ(i) / L) * 4.2 + 0.5) * (y ? 0 : 1)); geo.computeVertexNormals(); return malla(geo, verde, 0, y, 0); };
  const tapa = plano(0.0062 * N + 0.004); fajo.add(tapa); const lazo = crearHilo(0.0075); fajo.add(lazo); const alto = 0.0062 * N + 0.004; const vuelta = [[-1, 0], [-1, 1], [1, 1], [1, 0], [-1, 0]].flatMap(([x, y], i, v) => (i < 4 ? [0, 0.5].map((q) => V3(mez(x, v[i + 1][0], q) * (W / 2 + 0.007), mez(y, v[i + 1][1], q) * (alto + 0.004) + 0.002, 0.03)) : [V3(x * (W / 2 + 0.007), 0.002, 0.03)])); lazo.poner(vuelta); const nudo = malla(new THREE.SphereGeometry(0.018, 20, 14), mate('#e0503c', { roughness: 1 }), 0, alto + 0.006, 0.03); fajo.add(nudo);
  const cima = (z, n) => 0.0062 * n + 0.004; nudo.scale.set(1.25, 0.85, 1.1);
  const hilo = e.extra(crearHilo(0.0095)); const sueltos = [0, 1, 2, 3].map(() => e.extra(plano())); const reloj = e.extra(relojGrande()); reloj.scale.setScalar(1.45); reloj.position.set(-0.98, 2.36, PUERTA.z + 0.12); reloj.minuto(8);
  const luz = e.extra(new THREE.PointLight('#8fc4ff', 0.9, 2.2, 1.8)); luz.position.set(CEL[0], 0.45, CEL[1] + 0.1);
  /**
   * u: dónde va el fajo (0 a 1 del camino) o null; pisa: null o el punto del hilo bajo el zapato (0 a 1); tira: temblor; vuelan: avance 0..1 de cada billete suelto.
   */
  const poner = (t, { u = null, pisa = null, tira = 0, vuelan = [], traga = 0, conReloj = true, minuto = 8 } = {}) => {
    cel.visible = luz.visible = true; tx.poner(t, traga); luz.intensity = 0.9 + 0.5 * traga; reloj.visible = conReloj; reloj.minuto(minuto); fajo.visible = hilo.visible = u !== null; const tm = tira * Math.sin(t * 61); const tn = tira * Math.sin(t * 43 + 1);
    if (u !== null) {
      const p = camino(u); fajo.position.set(p.x + 0.004 * tm, 0.004, p.z + 0.010 * tn); fajo.rotation.set(0, RUMBO + 0.05 * tn, 0); const fuera = vuelan.filter((k) => k > 0).length; hojas.forEach((h, i) => { h.visible = i < N - fuera; }); tapa.position.y = 0.0062 * (N - fuera) + 0.004; const s = (N - fuera) / N; nudo.position.y = cima(0.03, N - fuera) + 0.006; lazo.scale.y = nudo.position.y / (alto + 0.006); fajo.updateMatrixWorld(true);
      const sobre = [[0.03, 0.010], [0.075, 0.010], [L / 2 - 0.006, 0.011]].map(([z, d]) => fajo.localToWorld(V3(0, cima(z, N - fuera) + d, z))); const a = fajo.localToWorld(V3(0, alto * s * 0.45, L / 2 + 0.018)); const fin = V3(CEL[0] - 0.012, 0.000, CEL[1] - 0.100); const boca = V3(CEL[0] - 0.012, 0.036, CEL[1] - 0.116); /* entra por arriba de la pantalla: en medio tapaba la palomita */ const q = pisa === null ? null : camino(pisa).setY(0.012);
      const pts = q ? [...sobre, a, a.clone().lerp(q, 0.5).setY(0.012).add(V3(0.018 * (1 - tira), 0, 0)), q, q.clone().lerp(boca, 0.5).add(V3(0.006 * tm, 0.016 + 0.006 * tn, 0)), boca, fin] : [...sobre, a, a.clone().lerp(boca, 0.5).add(V3(0.006 * tm, 0.01 + 0.008 * tn, 0)), boca, fin]; hilo.poner(pts);
    }
    sueltos.forEach((b, i) => { const k = vuelan[i] ?? 0; b.visible = k > 0 && k < 1 && u !== null; if (!b.visible) return; const o = camino(u).setY(0.10); const f = V3(CEL[0], 0.02, CEL[1] - 0.02); const lado = i % 2 ? -1 : 1; const c = new THREE.CatmullRomCurve3([o, o.clone().lerp(f, 0.35).add(V3(0.10 * lado, 0.40, 0)), o.clone().lerp(f, 0.82).add(V3(0.05 * lado, 0.36, 0)), f, f.clone().add(V3(0, -0.40, 0.02))]); const v = c.getPoint(k); const d = c.getTangent(Math.min(0.999, k)); b.position.copy(v); b.up.set(0, 1, 0.001); b.lookAt(v.clone().add(d)); b.rotateZ(0.7 * lado * Math.sin(k * Math.PI) * (1 - lim((k - 0.6) / 0.2))); });
  };
  e.dinero = { cel, fajo, hilo, reloj, poner }; return e.dinero;
}
void aV3;
