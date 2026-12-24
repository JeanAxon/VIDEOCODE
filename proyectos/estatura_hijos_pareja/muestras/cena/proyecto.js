// Muestra «La cena en 3D»: una sola mesa, filmada de cara en cara. Las piezas están en utileria/.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { prepararBase, armarBeat } from './utileria/montaje.js';
import { cargarLetra } from './utileria/rotulos.js';
import { crearPersona } from './utileria/persona.js';
import { actuar, palabras, sube, viaje } from './utileria/animar.js';
import { conIndice } from './utileria/agarres.js';
import { comedor, silla, tenedor, MESA } from './utileria/comedor.js';
import manifiesto from './proyecto.json';

await cargarLetra();
const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x5f9187, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 });
prepararBase(base);

const w = palabras('beat_01'); const BAJITO = w('bajito'); const PORQUE = w('porque'); const NIETOS = w('nietos'); const LO = w('Lo'); const CON = w('con', 2); const NOVIO = w('novio');
const ASIENTO = 0.80; const Z = -1.02;
const SITIO = { hija: [-0.74, ASIENTO, Z], novio: [0.0, ASIENTO, Z], hermano: [0.76, ASIENTO, Z], suegra: [-1.32, ASIENTO + 0.06, 0.62] };
const ESCALA = { hija: 0.92, novio: 0.935, hermano: 1.03, suegra: 0.93 };
/** Manos apoyadas en el borde de la mesa, a los lados del plato. */
const apoyo = (x, s, pose = 'relajada') => ({ en: [x + s * 0.24, MESA + 0.045, -0.60], dedos: [-s * 0.55, -0.12, 0.8], palma: [0, -1, 0], pose, codo: [s * 0.8, -0.7, -0.3] });
const manos = (x) => ({ manoI: apoyo(x, 1), manoD: apoyo(x, -1) });
const brillo = (p, s = -1) => p.brilloOjos({ luz: 1.0, ventana: [s * 0.5, 0.9, 0.9], reflejo: 0.9 });
const VERGUENZA = { pena: 0.75, ceja: 0.25, boca: -0.55, ancho: 0.055, abre: 0.78, mira: [0, -0.15], luz: 0.2 };

/** Toda la familia en su sitio; cada toma solo cambia lo suyo. `rubor` 0..1 enciende la cara del novio. */
function familia(e, t, { rubor = 0, novio = {}, hija = {}, hermano = {}, suegra = {}, dedo = null } = {}) {
  actuar(e.novio, t, [{ pos: SITIO.novio, giro: -0.10, inclina: 0.05, cabeza: [0.10, -0.35, 0], cara: VERGUENZA, ...manos(0), ...novio }], { parpadea: [1.3, 3.2, 6.4], fase: 0.2 });
  e.novio.tono([1 + 0.10 * rubor, 1 - 0.50 * rubor, 1 - 0.52 * rubor]); brillo(e.novio);
  actuar(e.hija, t, [{ pos: SITIO.hija, giro: 0.05, inclina: 0.03, cabeza: [0.02, -0.55, 0], cara: { ceja: 0.7, abre: 1, boca: -0.3, ancho: 0.04, abreBoca: 0.035, mira: [-0.2, 0.05] }, ...manos(-0.74), ...hija }], { parpadea: [0.9, 4.1], fase: 0.6 }); brillo(e.hija);
  actuar(e.hermano, t, [{ pos: SITIO.hermano, giro: -0.22, inclina: 0.02, cabeza: [0.14, -0.40, -0.03], cara: { ceja: 0.5, pena: 0.3, boca: -0.35, ancho: 0.055, abre: 0.9, mira: [-0.2, -0.15] }, ...manos(0.76), ...hermano }], { parpadea: [2.0, 5.6], fase: 0.9 }); brillo(e.hermano);
  e.tenedor.position.set(-0.47, MESA + 0.014, -0.40); e.tenedor.rotation.set(0, Math.PI, 0);
  const p = dedo || [-0.46, 1.74, 0.12]; const dd = [0.90, 0.10, -0.42]; const dp = [0.1, -1, 0.05];
  actuar(e.suegra, t, [{ pos: SITIO.suegra, giro: 1.05, lado: 0, pies: [[-0.80, 0.09, 0.98], [-0.94, 0.09, 0.74]], rodillas: [[0.87, 0.6, 0.5], [0.87, 0.6, 0.5]], inclina: 0.10, cabeza: [0.02, 0.10, 0], cara: { enojo: 0.85, ceja: -0.1, boca: -0.3, ancho: 0.06, abre: 0.8, abreBoca: 0.05, dientes: 1, arriba: 0.35, mira: [0.15, 0] }, manoD: { en: conIndice(p, dd, dp, { escala: 1.2 * ESCALA.suegra, lado: 1 }).toArray(), dedos: dd, palma: dp, pose: 'uno', codo: [-0.2, -1, 0.3] }, manoI: { en: [-0.86, MESA + 0.05, 0.16], dedos: [0.7, -0.1, -0.6], palma: [0, -1, 0], pose: 'relajada', codo: [-0.3, -0.6, -0.6] }, ...suegra }], { parpadea: [1.0, 4.8], fase: 0.4 }); brillo(e.suegra, 1);
}
const habla = (t, a, b) => (t > a && t < b ? 0.035 + 0.05 * Math.abs(Math.sin(t * 10.5)) : 0.012);

const beat01 = armarBeat({
  id: 'beat_01', ambiente: 0.34,
  rotulos: [{ texto: '«CON ESE|BAJITO NO»', de: 0, a: PORQUE - 0.05, y: 128, px: 66, color: '#fff3dc', fondo: '#8f2436' }, { texto: 'DELANTE DE ÉL', de: LO, a: CON - 0.05, y: 120, px: 64, color: '#fff3dc', fondo: '#8f2436' }],
  construir(ctx, { grupo }) {
    grupo.add(comedor(), silla(SITIO.hija[0], Z - 0.02), silla(SITIO.novio[0], Z - 0.02), silla(SITIO.hermano[0], Z - 0.02), silla(SITIO.suegra[0], SITIO.suegra[2], 1.05));
    const luz = (color, i, desde, hacia, sombra) => { const l = new THREE.DirectionalLight(color, i); l.position.set(...desde); l.target.position.set(...hacia); if (sombra) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -3.4, right: 3.4, top: 3.6, bottom: -3, near: 0.3, far: 18 }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.018; l.shadow.radius = 5; } grupo.add(l, l.target); };
    luz('#fff0d6', 2.5, [3.4, 5.4, 4.6], [0, 1.4, -0.5], true); luz('#ffc98a', 1.3, [2.6, 3.6, -2.4], [0, 1.9, -0.6]); luz('#9fd0e6', 0.8, [-4.2, 3.0, 2.6], [0, 1.6, -0.5]); grupo.add(new THREE.HemisphereLight('#fff3df', '#a86a48', 0.75));
    const e = {}; for (const [q, ropa] of [['novio', 'camisa'], ['hermano', 'sueter'], ['hija', 'vestido'], ['suegra', 'sueter']]) { e[q] = crearPersona(q, { ropa }); e[q].grupo.scale.setScalar(ESCALA[q]); grupo.add(e[q].grupo); }
    e.tenedor = tenedor(); grupo.add(e.tenedor); e.marcas = { rostros: [e.novio, e.hermano, e.hija, e.suegra] }; return e;
  },
  planos: [
    { tipo: 'PM', en: 'No', montar(e, camara, t) { // la suegra suelta la frase y lo señala
      const k = sube(t, BAJITO - 0.1, 0.25); familia(e, t, { dedo: [-0.46 + 0.04 * k, 1.72, 0.14 - 0.03 * k], suegra: { inclina: 0.14 + 0.06 * k, cara: { enojo: 0.85, ceja: -0.1, boca: -0.3, ancho: 0.062, abre: 0.8, abreBoca: habla(t, 0, PORQUE), dientes: 1, arriba: 0.35, mira: [0.15, 0] } } });
      camara(...viaje(t, [[0, [0.55, 2.35, 6.1], [-0.58, 1.84, 0], 34], [PORQUE, [0.45, 2.32, 5.7], [-0.58, 1.86, 0], 34]]));
    } },
    { tipo: 'PP', en: 'porque', montar(e, camara, t) { // el novio encaja la frase junto al hermano, que le saca la cabeza
      const k = sube(t, NIETOS, 0.5); familia(e, t, { rubor: 0.15 + 0.45 * k, novio: { cabeza: [0.06 + 0.14 * k, -0.30 + 0.15 * k, 0.04 * k], cara: { ...VERGUENZA, mira: [-0.15 * (1 - k), -0.05 - 0.2 * k] } }, hermano: { cabeza: [0.20, -0.62, -0.05] } });
      camara(...viaje(t, [[PORQUE, [0.05, 2.22, 3.3], [0.32, 2.0, -1], 34], [LO, [0.15, 2.20, 2.9], [0.32, 2.02, -1], 34]]));
    } },
    { tipo: 'PG', en: 'Lo', montar(e, camara, t) { // toda la mesa: ella lo dice con él ahí sentado
      familia(e, t, { rubor: 0.65, suegra: { cara: { enojo: 0.85, ceja: -0.1, boca: -0.3, ancho: 0.06, abre: 0.8, abreBoca: habla(t, LO, CON), dientes: 1, arriba: 0.35, mira: [0.15, 0] } } });
      camara(...viaje(t, [[LO, [0.55, 3.0, 7.9], [-0.30, 1.72, -0.4], 34], [CON, [0.45, 2.9, 7.4], [-0.30, 1.72, -0.4], 34]]));
    } },
    { tipo: 'PP', en: ['con', 2], montar(e, camara, t) { // él, rojo, mira a cámara; los dos hermanos lo miran a él
      const r = sube(t, CON + 0.1, 0.9); const k = sube(t, NOVIO + 0.3, 0.4); familia(e, t, { rubor: 0.65 + 0.35 * r, novio: { giro: 0, cabeza: [0.16 - 0.12 * k, -0.18 + 0.18 * k, 0.03], cara: { ...VERGUENZA, abre: 0.72 + 0.2 * k, mira: [-0.1 * (1 - k), -0.22 * (1 - k)] } }, hija: { cabeza: [0.02, 0.62, 0.03], cara: { pena: 0.8, ceja: 0.4, boca: -0.4, ancho: 0.045, mira: [0.25, 0] } }, hermano: { cabeza: [0.20, -0.62, -0.05] } });
      camara(...viaje(t, [[CON, [0.02, 2.16, 3.4], [0.02, 1.98, -1], 34], [8.05, [0.02, 2.14, 2.8], [0.02, 1.99, -1], 34]]));
    } },
  ],
});
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([beat01], manifiesto), { fpsPorDefecto: 30 });
