import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { prepararBase } from '../utileria/montaje.js';
import { cargarLetra } from '../utileria/rotulos.js';
import * as T from '../utileria/trajes.js'; import * as O from '../utileria/objetos.js'; import * as L from '../utileria/lugares.js'; import { CARA } from '../utileria/gestos.js';
await cargarLetra(); await document.fonts.load('800 40px SoraVideo');
const base = crearEscenaBase({ contenedor: document.getElementById('app'), colorFondo: 0x15101f, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 }); prepararBase(base);
const per = (lugar, traje, cara, op, cam = [[0.15, 2.25, 3.6], [0, 2.08, 0], 32]) => () => { const g = L[lugar](); const p = T.vestir(traje, op); const { cabeza, ...c } = CARA[cara]; p.posar({ cara: c, cabeza, giro: 0.2 }); g.add(p.grupo); return [g, ...cam]; };
const obj = (fn, cam = [[0, 1.6, 4.2], [0, 0.6, 0], 34], amb) => () => { const g = L.bodegon(amb); fn(g); return [g, ...cam]; };
const V = [
  per('cueva', 'cueva', 'susto', undefined, [[0.3, 2.2, 4.6], [-0.2, 2.0, 0], 36]), per('cueva', 'ellaCueva', 'descaro'), per('egipto', 'egipto', 'triunfo'), per('roma', 'roma', 'descaro'), per('roma', 'roma', 'triunfo', 'vecino'),
  per('casaVieja', 'chaleco', 'triunfo', ['el', { extra: 'bombin' }]), per('casaVieja', 'ellaEpoca', 'triunfo'), per('estudioParis', 'pintor', 'complicidad'), per('pueblo', 'pueblo', 'triunfo'), per('bano', 'hoy', 'susto'), per('bano', 'bata', 'susto'),
  () => { const g = L.boca(); const e = O.encia(); e.c.poner({ hueco: 1 }); e.m[1].poner({ hueco: 1, brea: 1 }); e.m[3].poner({ manchas: 1 }); g.add(e); const b = O.bicho(); b.position.set(-0.4, 1.4, 1); g.add(b); const s = O.escudo(); s.fuerza(1); g.add(s); return [g, [0.6, 1.5, 8.2], [0, 0.1, 0], 34]; },
  obj((g) => { const m = O.mortero(); g.add(m); m.mano.position.set(0.3, 0.5, 0); m.mano.rotation.z = -0.4; const h = O.lluvia(O.geoHoja, new THREE.MeshPhysicalMaterial({ color: '#4fae4a', side: 2, roughness: 0.5 }), 12, { r: 0.45 }); h.caer(1); g.add(h); }),
  obj((g) => { const a = O.ladrillo(); a.position.set(-0.5, 0.27, 0); a.rotation.y = 0.4; const b = O.lata(); b.position.set(0.8, 0, 0); const c = O.monton('#c0573a'); c.position.set(0.1, 0, 1.1); g.add(a, b, c); }),
  obj((g) => { const k = 7; const f = O.frasco(); f.tapa.position.y = 0.2; f.scale.setScalar(k); f.position.x = -0.8; const c = O.cepillo(); c.pasta(1); c.scale.setScalar(k); c.position.set(0.2, 1.1, 0.3); c.rotation.y = 0.5; const t = O.tuboPasta(); t.scale.setScalar(k); t.position.set(1.05, 0.3, 0); t.apretar(0.4); t.chorro(1); g.add(f, c, t); }, [[0, 1.8, 6], [0.1, 1.1, 0], 34]),
  obj((g) => { const k = 6; const a = O.copa(); a.scale.setScalar(k); a.position.x = -0.9; const b = O.vasoAgua(); b.scale.setScalar(k); b.position.x = 0.3; const p = O.paleta(); p.scale.setScalar(2.4); p.position.set(0.9, 1.5, -0.6); const s = O.silex(0.4); s.position.set(-0.1, 1.9, 0); const br = O.paloBrea(); br.scale.setScalar(2); br.position.set(1.1, 0.2, 0.6); const go = O.gota(); go.scale.setScalar(0.12); go.position.set(-0.9, 2.1, 0.3); g.add(a, b, p, s, br, go); }, [[0, 1.9, 6], [0.05, 1.0, 0], 34]),
];
let act = null; window.irAFrame = (f) => { const i = Math.round(f / 30); act?.removeFromParent(); const [g, pos, mira, fov] = V[i](); act = g; base.escena.add(g); base.escena.environmentIntensity = 0.2; const c = base.camara; c.position.set(...pos); c.fov = fov; c.near = 0.03; c.far = 60; c.updateProjectionMatrix(); c.lookAt(...mira); const a = performance.now(); base.renderizar(); window.__ms = performance.now() - a; };
window.__VIDEOCODE_LISTO__ = true;
