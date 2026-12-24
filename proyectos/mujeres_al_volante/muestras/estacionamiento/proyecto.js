// Muestra «Pareja en 3D de noche»: dos adultos junto al carro apagado. Las piezas están en utileria/.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { prepararBase, armarBeat } from './utileria/montaje.js';
import { cargarLetra } from './utileria/rotulos.js';
import { crearPersona } from './utileria/persona.js';
import { actuar, palabras, sube, viaje } from './utileria/animar.js';
import { centroPuño } from './utileria/agarres.js';
import { lugar, carro, llaves, botella } from './utileria/noche.js';
import { V3 } from './utileria/malla.js';
import manifiesto from './proyecto.json';

await cargarLetra();
const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x15101f, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 });
prepararBase(base);

const w = palabras('beat_01'); const TU = w('tú'); const SE = w('Se'); const CON = w('con', 2);
const XEL = -0.56; const XELLA = 0.60; const GEL = 0.62; const GELLA = -0.60; const YEL = 1.33; const YELLA = 1.29;
const BURLA = { boca: 0.9, ancho: 0.082, ladeo: 0.7, abre: 0.70, ceja: 0.35, cejaI: 0.5, mira: [0.28, -0.02], luz: 0.1 };
const HARTA = { boca: -0.45, ancho: 0.060, ladeo: -0.4, abre: 0.62, enojo: 0.55, ceja: -0.1, mira: [-0.28, 0.06], luz: 0.1 };
const CRUZADOS = {
  manoD: { loc: true, en: [0.10, 0.36, 0.30], dedos: [1, 0.22, -0.25], palma: [-0.1, 0, -1], pose: 'copa', codo: [-0.8, -0.8, 0.2] },
  manoI: { loc: true, en: [-0.10, 0.30, 0.25], dedos: [-1, 0.25, -0.25], palma: [0.1, 0, -1], pose: 'copa', codo: [0.8, -0.8, 0.2] },
};
const ESC = 1.42;

/** Él sostiene las llaves en `punto` (la pinza de los dedos) y la botella abajo o en alto. */
function posarEl(e, t, { punto, cabeza, cara, inclina = 0.02, bot = [-0.74, 1.88, 0.56] }) {
  const dedos = [0.62, 0.05, 0.55]; const palma = [0.1, -1, 0.05];
  const Z = V3(...dedos).normalize(); const Y = V3(...palma).multiplyScalar(-1); Y.addScaledVector(Z, -Y.dot(Z)).normalize(); const M = new THREE.Matrix4().makeBasis(Y.clone().cross(Z), Y, Z);
  const en = V3(...punto).sub(V3(-0.030, -0.066, 0.118).multiplyScalar(ESC).applyMatrix4(M)); // mano izquierda: el pulgar va del otro lado
  const bd = [0.35, 0, 0.95]; const bp = [0.95, 0, -0.35]; const manoB = { en: bot, dedos: bd, palma: bp, pose: 'agarre', codo: [-0.7, -0.8, 0] };
  actuar(e.el, t, [{ pos: [XEL, YEL, 0], giro: GEL, inclina, cabeza, cara, manoI: { en: en.toArray(), dedos, palma, pose: 'lapiz', codo: [0.35, -1, 0.1] }, manoD: manoB }], { parpadea: [1.2, 3.9] });
  e.llaves.position.set(punto[0], punto[1] + 0.012, punto[2]); e.llaves.rotation.set(0, 0.25, 0.20 * Math.sin(t * 5.4) * Math.exp(-0.25 * t));
  e.botella.position.copy(centroPuño({ ...manoB, escala: ESC })); e.botella.rotation.set(0, 0, 0.06);
  e.el.brilloOjos({ luz: 1.0, ventana: [-0.5, 0.9, 0.9], reflejo: 0.9 });
}
const posarElla = (e, t, x = {}) => { e.ella.grupo.visible = true; actuar(e.ella, t, [{ pos: [XELLA, YELLA, 0], giro: GELLA, inclina: -0.03, cabeza: [0.02, -0.10, 0.06], cara: HARTA, ...CRUZADOS, ...x }], { parpadea: [0.9, 3.55], fase: 0.4 }); e.ella.brilloOjos({ luz: 1.0, ventana: [0.5, 0.9, 0.9], reflejo: 0.9 }); };

const beat01 = armarBeat({
  id: 'beat_01', ambiente: 0.16,
  rotulos: [{ texto: 'SE TOMÓ DOS', de: 0, a: 1.84, y: 120, px: 72, color: '#ffb347' }, { texto: 'ELLA, NINGUNA', de: SE, a: 4.42, y: 120, px: 70, color: '#ff7fa6' }],
  construir(ctx, { grupo }) {
    grupo.add(lugar()); const c = carro(); c.position.set(1.15, 0, -2.75); grupo.add(c);
    const luz = (color, i, desde, hacia, sombra) => { const l = new THREE.DirectionalLight(color, i); l.position.set(...desde); l.target.position.set(...hacia); if (sombra) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -3.4, right: 3.4, top: 3.6, bottom: -3, near: 0.3, far: 18 }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.018; l.shadow.radius = 5; } grupo.add(l, l.target); };
    luz('#ffd9a8', 2.5, [1.2, 5.6, 5.4], [0, 1.6, 0], true); luz('#ff7a2e', 2.6, [-4.5, 3.4, -3.2], [0, 2, 0]); luz('#3fc4e8', 2.6, [4.5, 3.2, -3.0], [0, 2, 0]); grupo.add(new THREE.HemisphereLight('#a99ad8', '#4a3550', 0.75));
    const el = crearPersona('el', { ropa: 'camisa' }); const ella = crearPersona('ella', { ropa: 'vestido' }); const ll = llaves(0.98); const bo = botella(); grupo.add(el.grupo, ella.grupo, ll, bo);
    return { el, ella, llaves: ll, botella: bo, marcas: { rostros: [el, ella] } };
  },
  planos: [
    { tipo: 'PM', en: 'Hasta', montar(e, camara, t) { // él, botella y llaves; ella ya lo mira harta
      const s = sube(t, 0, 0.35); posarEl(e, t, { punto: [0.06, 2.02 + 0.20 * s, 0.66], cabeza: [-0.06, 0.12, -0.06], cara: { ...BURLA, abreBoca: 0.05 * s, dientes: 1, arriba: 0.2 } }); posarElla(e, t);
      camara(...viaje(t, [[0, [-0.15, 2.42, 5.6], [0.0, 2.06, 0], 34], [1.84, [-0.05, 2.40, 5.1], [0.0, 2.08, 0], 34]]));
    } },
    { tipo: 'PP', en: 'mejor', montar(e, camara, t) { // desde el lugar de ella: se le echa encima
      const k = sube(t, TU - 0.1, 0.3); posarEl(e, t, { punto: [0.24, 2.24, 0.66], inclina: 0.05 + 0.05 * k, cabeza: [-0.10 + 0.06 * k, 0.0, 0.10], cara: { ...BURLA, mira: [0.08, 0], enojo: 0.15 * k, abreBoca: 0.03 + 0.04 * k, dientes: 1, arriba: 0.2 }, bot: [-0.80, 1.7, 0.5] }); posarElla(e, t); e.ella.grupo.visible = false;
      camara(...viaje(t, [[1.84, [1.05, 2.56, 2.95], [-0.30, 2.37, 0.12], 34], [3.0, [0.85, 2.55, 2.6], [-0.30, 2.37, 0.12], 34]]));
    } },
    { tipo: 'PP', en: 'Se', montar(e, camara, t) { // reacción de ella: ceja arriba y mirada a las llaves
      const k = sube(t, SE + 0.45, 0.35); posarEl(e, t, { punto: [0.02, 2.24, 0.70], cabeza: [0, 0.1, 0], cara: BURLA }); posarElla(e, t, { cabeza: [0.04, 0.08, 0.10 * k], cara: { ...HARTA, cejaI: 0.9 * k, mira: [-0.20 - 0.12 * k, 0.05 - 0.12 * k] } });
      camara(...viaje(t, [[3.0, [-0.55, 2.45, 3.3], [0.44, 2.26, 0], 32], [4.6, [-0.42, 2.44, 2.95], [0.44, 2.27, 0], 32]]));
    } },
    { tipo: 'PG', en: ['con', 2], montar(e, camara, t) { // los dos de cuerpo entero junto al carro apagado; las llaves siguen en su mano
      posarEl(e, t, { punto: [0.02, 2.26, 0.74], cabeza: [0.05, 0.16, 0], cara: { ...BURLA, mira: [0.3, -0.05] } }); posarElla(e, t, { cabeza: [0.04, 0.02, 0.05], cara: { ...HARTA, mira: [-0.32, -0.12] } });
      camara(...viaje(t, [[4.4, [0.5, 1.25, 8.6], [0.12, 1.42, 0], 32], [6.0, [0.15, 1.45, 7.2], [0.05, 1.52, 0], 32]]));
    } },
  ],
});
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([beat01], manifiesto), { fpsPorDefecto: 30 });
