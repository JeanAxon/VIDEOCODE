// Utilería de las escenas 06 a 09 y 14: cinta de costura, raya, franja del margen, muñecos propios y toma de comparación.
// Todo vive en un extra del comedor (`tanda2`), así que `e.solo(...)` lo esconde en las demás escenas.
import * as THREE from 'three';
import { V3, aV3, lienzo, mate, malla, caja } from './malla.js';
import { crearMuneco, CM } from './papel.js';
import { crearServilleta } from './cuenta.js';
import { MESA } from './comedor.js';
import { pellizcar, agarrarCanto } from './agarres.js';
import { levanta, deGolpe } from './movimiento.js';

export const COLOR = { papa: '#1f8f7c', hombre: '#74409a', hijo: '#c4472f', promedio: '#e0452c' };
/** Altura en la escena de tantos centímetros de papel, con los pies en la mesa. */
export const yDe = (cm) => MESA + cm * CM;

/** Cinta métrica de costura de 200 cm a la escala del papel. `tender(puntos, eje)`: del cero a la punta; `eje` es el ancho. */
function crearCinta() {
  const W = 192; const H = 4096; const px = H / 200; const mapa = lienzo(W, H, (g) => {
    g.fillStyle = '#f2c230'; g.fillRect(0, 0, W, H); g.fillStyle = g.strokeStyle = '#2a1a12'; g.fillRect(0, 0, 5, H); g.fillRect(W - 5, 0, 5, H); g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 1; i < 200; i += 1) { const y = H - i * px; const l = i % 10 === 0 ? 46 : i % 5 === 0 ? 38 : 22; g.fillRect(0, y - 2, l, i % 5 ? 3 : 5); g.fillRect(W - l, y - 2, l, i % 5 ? 3 : 5); if (i % 10 === 0) { g.font = '800 58px SoraVideo, sans-serif'; g.save(); g.translate(W / 2, y); g.scale(0.86, 1); g.fillText(String(i), 0, 3); g.restore(); } }
  }); mapa.anisotropy = 16;
  const N = 90; const geo = new THREE.PlaneGeometry(1, 1, 1, N); const m = malla(geo, mate('#ffffff', { map: mapa, roughness: 0.75, specularIntensity: 0.25, side: THREE.DoubleSide })); m.frustumCulled = false; const largo = 200 * CM; const ancho = 0.026;
  m.tender = (puntos, eje = [1, 0, 0]) => { const c = new THREE.CatmullRomCurve3(puntos.map(aV3), false, 'centripetal'); const L = c.getLength(); const e = aV3(eje).normalize().multiplyScalar(ancho / 2); const p = geo.attributes.position; const uv = geo.attributes.uv; for (let i = 0; i <= N; i += 1) { const q = c.getPointAt(i / N); for (const s of [0, 1]) { const k = i * 2 + s; const v = q.clone().addScaledVector(e, s ? 1 : -1); p.setXYZ(k, v.x, v.y, v.z); uv.setXY(k, s, Math.min(1, ((i / N) * L) / largo)); } } p.needsUpdate = uv.needsUpdate = true; geo.computeVertexNormals(); m.visible = true; return m; };
  /** Recta, con el cero en la mesa: aquí se mide. */
  m.recta = (x, z, giro = 0, hasta = 200) => m.tender([[x, MESA, z], [x, yDe(hasta / 2), z], [x, yDe(hasta), z]], [Math.cos(giro), 0, -Math.sin(giro)]);
  return m;
}

let mio = null;
/** Devuelve la utilería, vacía y lista para colocar. Llamar justo después de `e.solo(..., 'tanda2')`. */
export function tanda2(e) {
  if (!mio) {
    const g = new THREE.Group(); const cinta = crearCinta(); g.add(cinta);
    const papel = lienzo(256, 256, (c) => { c.fillStyle = '#4f7f76'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#588a80'; for (let i = 0; i < 4; i += 1) c.fillRect(i * 64, 0, 30, 256); }); papel.wrapS = papel.wrapT = THREE.RepeatWrapping; papel.repeat.set(5, 1);
    const telon = malla(new THREE.PlaneGeometry(12, 8), mate('#ffffff', { map: papel, roughness: 0.95 }), 0, 3, -2.55); telon.castShadow = false; g.add(telon); // la misma pared sin zócalo: fondo limpio de las tomas cercanas
    const franja = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffd45c', transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false })); g.add(franja);
    const rayas = Array.from({ length: 6 }, () => { const r = caja(1, 1, 1, mate('#ffffff', { roughness: 0.8, emissive: new THREE.Color('#000000') }), 0, 0, 0, 0.02); r.castShadow = false; g.add(r); return r; });
    const hojaLuz = crearServilleta(); hojaLuz.children[1].material = hojaLuz.children[1].material.clone(); Object.assign(hojaLuz.children[1].material, { map: hojaLuz.children[0].material.map, emissiveMap: hojaLuz.children[0].material.map, emissiveIntensity: 0.34 }); g.add(hojaLuz);
    const gente = {}; mio = { grupo: g, cinta, telon, franja, rayas, hojaLuz, gente }; e.extra.tanda2 = g; e.grupo.add(g);
    /** Muñeco propio: `mide` pliega el mismo papel hasta esos centímetros; `hunde` lo deja a medio salir de la hoja; `sale: [segundo del beat, inicio, duración]` lo hace brotar; `ladea`: vaivén de papel. */
    mio.muñeco = (nombre, tipo, cm, [x, y, z], giro = 0, { mide = cm, hunde = 0, pliega = null, sale = null, ladea = 0 } = {}) => { const m = (gente[nombre] ||= (() => { const n = crearMuneco(tipo, { cm, raya: 0.26 }); g.add(n); return n; })()); m.visible = true; m.colocar(x, y, z, giro); const f = `${mide}|${hunde}|${pliega}`; if (m.userData.f !== f) { m.userData.f = f; if (pliega !== null) m.plegar(pliega); else m.plegarHasta(mide); m.hundir(hunde); } m.rotation.order = 'YXZ'; m.rotation.x = 0; m.rotation.z = ladea; m.children.at(-1).position.y = 0.0015 - (y > MESA + 0.02 ? y - MESA : 0); /* en el aire, su sombra se queda en la mesa */ if (sale) { m.userData.f = null; levanta(m, ...deGolpe(...sale)); } return m; };
    /** Raya recta y fina entre dos puntos del mundo. */
    mio.raya = (i, a, b, color, grueso = 0.005) => { const r = rayas[i]; const A = aV3(a); const B = aV3(b); r.visible = true; r.material.color.set(color); r.material.emissive.set(color).multiplyScalar(0.25); r.position.copy(A).add(B).multiplyScalar(0.5); r.scale.set(A.distanceTo(B), grueso, grueso * 0.5); r.quaternion.setFromUnitVectors(V3(1, 0, 0), B.sub(A).normalize()); return r; };
  }
  mio.grupo.visible = true; for (const o of mio.grupo.children) o.visible = false; return mio;
}

/** Puntos sobre la mesa a la misma distancia de la cámara: ahí las alturas se comparan sin trampa. */
export function enFila(camara, mira, D) {
  const f = V3(mira[0] - camara[0], 0, mira[2] - camara[2]).normalize(); const giro = Math.atan2(-f.x, -f.z);
  return { giro, en: (lado, y = MESA, d = 0) => [camara[0] + f.x * (D + d) - f.z * lado, y, camara[2] + f.z * (D + d) + f.x * lado] };
}

/* Toma de comparación: cámara horizontal, píxeles por centímetro fijos. En pantalla, Y(cm) y X(px) son exactos. */
export const PPC = 10.4; export const CENTRO = 157; const X0 = 0.20; const Z0 = 0.25; const FOV = 20;
export const enPantalla = (cm, centro = CENTRO) => 640 - (cm - centro) * PPC;
const xDe = (px) => X0 + ((px - 360) / PPC) * CM;
export function contraCinta(e, camara, { centro = CENTRO } = {}) {
  e.solo('tanda2'); e.mesa.visible = true; const q = tanda2(e); q.telon.visible = true; q.cinta.recta(xDe(92), Z0 + 0.008); const D = ((1280 / PPC) * CM) / 2 / Math.tan((FOV * Math.PI) / 360); camara([X0, yDe(centro), Z0 + D], [X0, yDe(centro), Z0], FOV);
  return { ...q, parar: (nombre, tipo, cm, px, o = {}) => q.muñeco(nombre, tipo, cm, [xDe(px), MESA, Z0 - (o.atras || 0)], o.giro || 0, o), nivel: (i, cm, a, b, color) => q.raya(i, [xDe(a), yDe(cm), Z0 + 0.012], [xDe(b), yDe(cm), Z0 + 0.012], color), escalon: (i, px, a, b, color) => q.raya(i, [xDe(px), yDe(a), Z0 + 0.012], [xDe(px), yDe(b), Z0 + 0.012], color, 0.006), luz: (a, b, op = 0.5) => { const f = q.franja; f.visible = true; f.position.set(X0, yDe((a + b) / 2), Z0 - 0.03); f.scale.set(0.6, (b - a) * CM, 1); f.rotation.y = 0; f.material.opacity = op; } };
}

/** La derecha de la suegra sostiene la cinta por la punta. */
export const sostieneCinta = (e, punto, o = {}) => pellizcar(e.suegra, -1, punto, { dedos: [0.80, 0.15, -0.35], palma: [-0.30, -0.35, -0.85], codo: [-0.3, -1, 0.3], estira: 1.1, ...o });
/** Una mano detrás del hombro de papel: s = 1 izquierda, −1 derecha. */
export const porElHombro = (persona, s, m, o = {}) => { m.updateMatrixWorld(true); const h = m.alto(); const p = m.localToWorld(V3(s * 0.112 * h, 0.735 * h, 0)); return agarrarCanto(persona, s, p, { dedos: [-s * 0.15, -0.10, 1], palma: [-s, -0.25, 0.05], codo: [s * 0.9, -0.7, -0.2], estira: 1.35, hondo: 0.08, ...o }); };
