// Un solo mundo para todos los beats: protagonista, bosque y boca se construyen una vez; cada beat decide qué se ve.
import * as THREE from 'three';
import { crearMaterialToon as toon } from '@motor/materiales.js';
import { V3, suave, mez, azar, bola } from '@libreria/piezas3d/index.js';
import { ANCLAS } from './anclasPalabras.js';
import { crearProtagonista, crearPierna, aTinta, crearSubtitulo } from './protagonista.js';
import { crearBosque } from './bosque_rio.js';
import { crearBoca, piedraMano } from './diente_gigante.js';
import { calavera, vidrio, rayitas } from './craneo.js';
import { plano, sinTinta } from './tinta.js';

const limpia = (s) => s.normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
/** Segundo en que empieza una palabra. n: cuál de las repetidas. */
export function palabra(beat, txt, n = 0) { const q = ANCLAS[beat].palabras.filter((p) => limpia(p.txt) === limpia(txt)); if (!q[n]) throw new Error(`[anclas] «${txt}» no está en ${beat}`); return q[n].t0; }
export const duracionDe = (beat) => ANCLAS[beat].duracion;
export const S = (t, a, b) => suave((t - a) / (b - a));

let m = null;
export function iniciarMundo(base, contenedor) {
  m = { base, contenedor, subs: {} };
  m.construir = () => {
    if (m.g) return m; const g = new THREE.Group(); base.escena.add(g); m.g = g;
    base.luzHemisferica.color.set('#ffffff'); base.luzHemisferica.groundColor.set('#c9b79c'); base.luzHemisferica.intensity = 1.25; base.luzSol.intensity = 2.15;
    m.bosque = crearBosque(); g.add(m.bosque.g); m.exterior = new THREE.Group(); g.add(m.exterior);
    const p = crearProtagonista({ escalaCabeza: 0.52, piel: '#d98f63', pelo: '#5a2f1c' }); aTinta(p.raiz, toon, p.cab.ojos.map((o) => o.globo.malla)); m.exterior.add(p.raiz); m.p = p; Object.values(p.trajes).forEach((q) => { if (q.pernera) q.pernera = p.piernas[0].f.material; }); p.vestir('piel');
    /* cabeza de cristal */
    const cal = calavera(); p.cabeza.add(cal); const cuero = sinTinta(new THREE.Mesh(p.cab.g.children[0].geometry, vidrio())); cuero.renderOrder = 5; p.cabeza.add(cuero);
    m.cristal = (k, t) => { const si = k !== null; p.cab.g.visible = p.pelos.visible = p.barba.visible = p.bigote.visible = !si; if (si) { p.arrugas.visible = false; cal.poner(k, t); } cal.visible = cuero.visible = si; };
    /* diente malo que asoma en la sonrisa, con el tapón de brea encima */
    const diente = new THREE.Group(); { const q = new THREE.SphereGeometry(1, 28, 20); const v = q.attributes.position; const e = (x) => Math.sign(x) * Math.abs(x) ** 0.55; for (let i = 0; i < v.count; i += 1) v.setXYZ(i, e(v.getX(i)) * 0.0200, e(v.getY(i)) * 0.0215, e(v.getZ(i)) * 0.0120); q.computeVertexNormals(); const mt = toon('#efe7d8'); const z0 = p.cab.zCara(0.083, -0.25); for (let n = 0; n < 6; n += 1) { const x = -0.0335 * n; const d = new THREE.Mesh(q, mt); d.position.set(x, 1.5 * ((0.083 + x) ** 2 - 0.083 ** 2), p.cab.zCara(0.083 + x, -0.25) - z0); d.scale.set(0.84, 0.84, 0.9); diente.add(d); } /* hilera de abajo: suelto parecía una bolita */ const mb = toon('#17120f'); diente.add(sinTinta(bola(0.0140, mb, 0.000, 0.006, 0.0085, 1.08, 0.86, 0.42)), sinTinta(bola(0.0062, mb, -0.008, 0.002, 0.0100, 1, 1, 0.45)), sinTinta(bola(0.0055, mb, 0.008, 0.000, 0.0100, 1, 1.2, 0.45))); } const tapon = diente.children.slice(6); const caries = [sinTinta(bola(0.0125, toon('#7a4320'), 0.001, 0.007, 0.0085, 1.1, 0.8, 0.42)), sinTinta(bola(0.0070, toon('#3a1c0e'), 0.001, 0.007, 0.0115, 1.1, 0.8, 0.45))]; diente.add(...caries); diente.modo = (cual) => { tapon.forEach((q) => { q.visible = cual === 'tapon'; }); caries.forEach((q) => { q.visible = cual === 'caries'; }); }; diente.modo('tapon'); p.cabeza.add(diente); m.dienteTapado = diente;
    /* fondo de la boca plano: sus pliegues salían como rayas negras en V */
    p.cab.g.children.filter((o) => o.isMesh && o.material.isMeshBasicMaterial && o.poner && o.geometry.attributes.position.count === 672).forEach((o) => { const poner = o.poner; o.poner = (fn) => { poner(fn); const q = o.geometry.attributes.position; let z = 9; for (let i = 480; i < 576; i += 1) z = Math.min(z, q.getZ(i)); for (let i = 480; i < 672; i += 1) q.setZ(i, z); const n = o.geometry.attributes.normal; for (let i = 0; i < n.count; i += 1) n.setXYZ(i, 0, 0, 1); }; });
    p.cab.g.traverse((o) => { if (o.isMesh && o.material.color?.getHexString() === 'b9504c') m.lengua = o; });
    p.cab.g.traverse((o) => { if (o.isMesh && o.material.isMeshToonMaterial && o.material.map && o.material.color.getHexString() === 'f3ece2') { o.receiveShadow = false; o.material.emissive.set('#8a8478'); } }); /* dientes de arriba: sin luz propia salían grises */
    m.piernaSuelta = crearPierna(); aTinta(m.piernaSuelta, toon); m.piernaSuelta.mordida(true); m.exterior.add(m.piernaSuelta);
    m.piedra = piedraMano(); p.g.add(m.piedra); m.brea = new THREE.Group(); p.g.add(m.brea);
    m.golpe = rayitas(9, 0.33, 0.43, '#ffd23f'); g.add(m.golpe); m.golpeBoca = rayitas(7, 0.62, 0.95, '#ffd23f'); m.golpeBoca.children.forEach((q) => q.scale.set(2.2, 1, 2.2)); g.add(m.golpeBoca);
    m.polvo = Array.from({ length: 14 }, (_, i) => { const q = new THREE.Group(); const c = plano(i % 2 ? '#ecd6ab' : '#e0c390'); for (const [x, z, r] of [[0, 0, 1], [-0.85, 0.25, 0.68], [0.8, 0.35, 0.74], [0.15, -0.65, 0.7]]) q.add(sinTinta(bola(r, c, x, 0, z))); m.exterior.add(q); return q; });
    m.boca = crearBoca(); g.add(m.boca.g);
    /* marcas para la auditoría: dónde está la boca del personaje */
    const caja = document.createElement('div'); caja.dataset.vcPersonaje = 'protagonista'; caja.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;pointer-events:none'; const b = document.createElement('div'); b.dataset.vcBoca = 'protagonista'; b.style.cssText = 'position:absolute'; caja.appendChild(b); contenedor.appendChild(caja); m.marca = { caja, b };
    const rot = document.createElement('div'); rot.style.cssText = 'position:absolute;left:0;top:150px;width:720px;text-align:center;font:900 62px/1.1 "Archivo Black","Inter","Arial Black",sans-serif;color:#fff3d0;-webkit-text-stroke:14px #2b1a10;paint-order:stroke fill;pointer-events:none;z-index:49;letter-spacing:-.5px'; contenedor.appendChild(rot); m.rotulo = rot;
    return m;
  };
  /** Apaga todo lo opcional y deja un lugar. lugar: 'bosque' | 'boca'. */
  m.lugar = (cual) => { const b = cual === 'bosque'; m.bosque.g.visible = m.exterior.visible = b; m.boca.g.visible = !b; m.dienteTapado.modo('tapon'); m.lengua.material.visible = true; m.golpe.visible = m.golpeBoca.visible = m.dienteTapado.visible = m.piedra.visible = m.brea.visible = m.piernaSuelta.visible = false; m.polvo.forEach((q) => { q.visible = false; }); m.rotulo.textContent = ''; if (b) { m.p.raiz.rotation.set(0, 0, 0); m.p.raiz.position.set(0, 0, 0); m.cristal(null); } else m.boca.reposo(); };
  /** planos: [{ t, tipo, de: [pos, mira], a: [pos, mira], fov }]. Devuelve el plano activo. */
  m.camara = (t, planos, fin, sacude = 0) => {
    let i = 0; while (i < planos.length - 1 && t >= planos[i + 1].t) i += 1; const q = planos[i]; const k = suave((t - q.t) / ((planos[i + 1]?.t ?? fin) - q.t)); const r = base.rigCamara; const de = q.de; const a = q.a || q.de;
    r.posicion.set(...de[0]).lerp(V3(...a[0]), k); r.objetivo.set(...de[1]).lerp(V3(...a[1]), k); if (sacude) { r.objetivo.x += sacude * Math.sin(t * 61); r.objetivo.y += sacude * 0.7 * Math.sin(t * 73 + 1); } base.camara.fov = mez(q.fov, q.fovA ?? q.fov, k); r.zoom = 1; r.aplicar(); base.camara.updateProjectionMatrix(); base.camara.updateMatrixWorld(true); return i;
  };
  m.subtitulo = (beat, t) => { if (!m.subs[beat]) { const antes = contenedor.lastChild; const f = crearSubtitulo(contenedor, ANCLAS[beat].palabras); m.subs[beat] = { f, el: contenedor.lastChild === antes ? null : contenedor.lastChild }; } for (const [k, s] of Object.entries(m.subs)) if (s.el) s.el.style.display = k === beat ? 'block' : 'none'; m.subs[beat].f(t); };
  m.marcarBoca = (si) => { m.marca.caja.style.display = si ? 'block' : 'none'; if (!si) return; const P = [[-0.12, -0.21, 0.30], [0.12, -0.31, 0.30]].map((q) => m.p.enCabeza(q).project(base.camara)); const x = P.map((v) => (v.x * 0.5 + 0.5) * 720); const y = P.map((v) => (0.5 - v.y * 0.5) * 1280); Object.assign(m.marca.b.style, { left: `${Math.min(...x)}px`, top: `${Math.min(...y)}px`, width: `${Math.abs(x[1] - x[0])}px`, height: `${Math.abs(y[1] - y[0])}px` }); };
  m.haciaCamara = (o, p, escala = 1) => { o.visible = true; o.position.copy(p); o.quaternion.copy(base.camara.quaternion); o.scale.setScalar(escala); };
  /** Nube de polvo que se abre a ras de suelo desde (x,z). k 0..1 */
  m.polvareda = (k, x, z, r = 0.9) => m.polvo.forEach((q, i) => { const a = (i / 14) * 6.283; const e = 1 - (1 - k) ** 3; q.visible = k > 0 && k < 1; q.position.set(x + Math.cos(a) * r * (0.45 + 0.75 * e), 0.05, z + Math.sin(a) * r * 1.35 * (0.45 + 0.75 * e)); const s = (0.06 + 0.05 * azar(i)) * Math.sin(Math.PI * Math.min(1, 0.15 + k * 0.85)); q.scale.set(s * 1.3, s * 0.35, s); });
  /** Derribado de espaldas en la arena; cae 0..1. */
  m.tumbar = (cae, t, gesto) => {
    const p = m.p; const reb = cae >= 1 ? 0 : (1 - cae); const late = Math.max(0, Math.sin(t * 7.2)) ** 3; p.raiz.rotation.x = -Math.PI / 2; p.raiz.position.set(0, 0.20 + 0.75 * reb, 0);
    p.posar({ inclina: [-0.03, 0.05], gira: [0.02 + 0.02 * late, 0.10, -0.16 + 0.02 * Math.sin(t * 5)], gesto, arrugas: true, patas: [{ R: [-0.19, 0.20, 0.10 + 0.5 * reb], T: [-0.27, -0.18, 0.02 + 0.4 * reb], pie: [0, -0.7, 0] }, { R: [0.24, 0.24, 0.30 + 0.35 * reb], T: [0.24, -0.08, 0.03 + 0.5 * reb], pie: [0, 0.6, 0] }],
      der: { en: [mez(-0.69, -0.45, reb), mez(1.17, 1.35, reb), -0.06 + 0.3 * reb], dedos: [-0.9, 0.45, 0.05], palma: [0, 0, 1], codo: [-0.2, -1, 0.1], pose: 'relajada' }, izq: { libre: { en: [mez(0.70, 0.45, reb), mez(1.10, 1.3, reb), -0.06 + 0.3 * reb], dedos: [0.92, 0.36, 0.05], palma: [0, 0, 1], codo: [0.2, -1, 0.1], pose: 'relajada' } } });
  };
  return m;
}
export const mundo = () => m.construir();
