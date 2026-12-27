// Parte 04: el experimento. La pelea se vuelve una pantallita entre trescientas → cámara de vigilancia → la barra.
import * as THREE from 'three';
import { alturaDe, casa, rotulo, V, vigilancia } from '../utileria/casa.js';
import { cara, entre } from '../utileria/caras.js';
import { enCintura, muñecaEn, POSES, trozar } from '../utileria/manos.js';
import { amoldar, asentar, deCabeza, superficie } from '../utileria/contacto.js';
import { crearMuroPantallas, MURO } from '../utileria/muro_pantallas.js';
import { crearMuslos } from '../utileria/muslos.js';
import { crearEquipo, crearHojaRota, pasarBata } from '../utileria/prop_b04.js';
import { subtitulo } from '../utileria/subtitulos.js';
import { lerp, mezclaMano, parpadea, pulso } from '../utileria/vida.js';
import { MESON } from '../utileria/cocina_casa.js';
import { anclas, sube } from '../utileria/tiempos.js';
import { ENTERO, pelea } from './beat_03.js';
const A = anclas('beat_04'); const T = { trescientas: A('trescientas'), decian: A('decían'), como: A('como'), las: A('las'), cocinaban: A('cocinaban'), muslos: A('unos', 2), y: A('y'), preparaban: A('preparaban'), una: A('una'), ens: A('ensalada') };
const Y0 = 100; const ALTO = 0.8 * 0.915; const ANCHO = 0.6 * 0.89;
/** La pantalla del centro es la cocina de verdad, vuelta a tomar en cada fotograma. */
function crearPantallaViva() {
  const rt = new THREE.WebGLRenderTarget(768, Math.round((768 * ALTO) / ANCHO), { type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); const cam = new THREE.PerspectiveCamera(40, ANCHO / ALTO, 0.1, 40); const m = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO, ALTO), new THREE.MeshBasicMaterial({ map: rt.texture })); m.fuera = true; return Object.assign(m, { rt, cam });
}
export default {
  id: 'beat_04',
  actualizar(ctx, t) {
    const C = casa(ctx); const { suegra: s, nuera: n } = C; const R = C.base.renderizador;
    if (t < T.las) { // de una pelea a trescientas casas
      const yo = sube(t, T.decian - 0.05, 0.35); C.limpio({ dentro: true, sinFondo: true, pollo: false, enTarja: true }); C.plano({ tipo: 'PG', nombre: 'trescientas' }); pelea(C, t, 1);
      if (yo > 0.02) s.posar({ pos: [0.54, alturaDe(s), -0.18], giro: -Math.PI * 1.5 + 0.25 + (Math.PI / 2 - 0.25) * yo, cabeza: [-0.12, 0, 0.05], cara: cara('orgullo', { abre: 0.6 }), manoI: enCintura(s, 1), manoD: { loc: true, en: [-0.36 - 0.09 * Math.sin(Math.PI * yo) + 0.02 * Math.sin(t * 7), 0.13 + 1.12 * yo, 0.08 + 0.04 * yo], dedos: lerp([0.55, -0.45, 0.55], [-0.05, 1, 0], yo), palma: lerp([0.8, 0, -0.4], [0, 0, 1], yo), pose: yo > 0.4 ? POSES.plana : 'relajada', codo: [-0.9, -0.2, -0.2] } });
      const muro = C.tener('muro', () => Object.assign(crearMuroPantallas({ renderizador: R, reflejos: C.reflejos }), { fuera: true })); muro.grupo.visible = false; const viva = C.tener('viva', crearPantallaViva); viva.visible = false; C.cam(ENTERO.pos, ENTERO.mira, ENTERO.fov, null, { camara: viva.cam });
      const antes = R.getRenderTarget(); const tm = R.toneMapping; R.toneMapping = THREE.NoToneMapping; R.setRenderTarget(viva.rt); R.clear(); R.render(ctx.escena, viva.cam); R.setRenderTarget(antes); R.toneMapping = tm;
      muro.grupo.visible = viva.visible = true; C.cocina.visible = C.dentro.visible = C.piso.visible = s.grupo.visible = n.grupo.visible = false; C.ensalada.grupo.visible = C.tabla.visible = C.llave.visible = false; muro.grupo.position.set(0, Y0, 0); const c = muro.lugar(MURO.centro); viva.position.set(c.x, Y0 + c.y, 0.056);
      muro.poner({ t, mano: t < T.como ? 0 : muro.ola(Math.min(1.3, (t - T.como) / 0.9)) });
      const equipo = C.tener('equipo', () => crearEquipo(Y0 - 5.55)); equipo.mover(t, sube(t, T.como + 0.05, 0.35));
      const cerca = ALTO / 2 / Math.tan((20 * Math.PI) / 180); const lejos = sube(t, 0.12, T.trescientas - 0.12); const entra = sube(t, T.decian - 0.45, 0.6) * (1 - 0.78 * sube(t, T.como - 0.15, 0.7)); const z = cerca * (26 / cerca) ** (lejos * (1 - 0.62 * entra)); const q = (z - cerca) / (26 - cerca); const y = Y0 + c.y + (1.6 - c.y) * q; equipo.grupo.visible = z > 12;
      C.cam([c.x * (1 - q), y, z + 0.056], [c.x * (1 - q), y, 0], 40, z, { nitida: 40, radio: 0.5, dentroDe: viva }); rotulo('300', sube(t, T.trescientas, 0.22) * (1 - sube(t, T.decian - 0.45, 0.25)), { alto: 34, tam: 168 }); subtitulo('beat_04', t); return;
    }
    const charola = (x, z) => { const m = C.tener('muslos', () => crearMuslos()); m.grupo.position.set(x, MESON, z); m.grupo.updateMatrixWorld(true); return m; };
    /** Cada mano sobre su muslo (0: derecha, 2: izquierda), con el ajuste medido: palma y yemas en la piel. */
    const sobre = (m, i, sn, codo = [sn * 0.9, -0.5, -0.2]) => { const g = m.grupo.position; const x = i ? g.x + m.piezas[2].position.x + 0.014 : g.x - 0.206; const q = i ? { dedos: [-0.236, 0.153, 0.96], palma: [-0.298, -0.951, 0.078], pose: { d: [[0.05, 0.05, 0.03, 0.13], [0.2, 0.25, 0.15, 0.03], [0.35, 0.45, 0.27, -0.07], [0.7, 0.05, 0.03, -0.19]], p: POSES.sobre.p } } : { dedos: [-0.052, 0.15, 0.987], palma: [-0.013, -0.989, 0.149], pose: { d: [[0.35, 0.8, 0.5, 0.13], [0.35, 0.3, 0.2, 0.03], [0.6, 0.8, 0.5, -0.07], [0.8, 0.3, 0.2, -0.19]], p: POSES.sobre.p } }; return amoldar(s, sn, { ...q, codo, en: [x, 1.535, g.z - (i ? 0.091 : 0.121)] }, superficie([m.grupo])); };
    if (t < T.muslos) { // desde el techo: acomoda muslos, descubre la cámara, se arregla el pelo y saluda
      C.limpio({ nuera: false, pollo: false, ensalada: false, prueba: 1 }); C.plano({ tipo: 'PM', nombre: 'vigilancia' }); const m = charola(0.62, 0.66); vigilancia(true, t); const k = sube(t, T.las + 0.10, 0.26); const pelea2 = sube(t, T.las + 0.22, 0.34); const q = sube(t, T.cocinaban - 0.06, 0.30); const gesto = { pos: [0.18, alturaDe(s, 0.045), -0.12], giro: 0.25, inclina: 0.10 - 0.08 * k, cabeza: lerp([0.22, 0.20, 0], [-0.52, 0.12, 0.16 + 0.05 * Math.sin(t * 6)], k), cara: parpadea(entre(cara('orgullo', { abre: 0.6, mira: [0.1, -0.3] }), cara('burla', { ladeo: 0.4, abre: 0.85, ceja: 0.6, mira: [0.10, 0.30] }), k), t, 1.8) };
      s.posar(gesto); const nP = s.direccion([0.82, 0.50, 0.26]).normalize(); const D = s.direccion([-0.48, 0.86, -0.12]); D.addScaledVector(nP, -D.dot(nP)).normalize(); const pasa = 0.022 * Math.sin(t * 8); const pelo = s.punto([0.355, 0.235, 0.105]).addScaledVector(D, pasa); const P = nP.clone().negate(); const peina = amoldar(s, 1, { en: muñecaEn(s, 1, pelo, [0, -0.022, 0.085], D, P), dedos: D.toArray(), palma: P.toArray(), pose: POSES.sobre, codo: [1, -0.2, 0.1] }, deCabeza(s)); /* peina por encima: yemas y palma sobre los rizos */ const saluda = { en: [-0.13, 2.32, 0.46], dedos: [-0.15 + 0.32 * Math.sin(t * 13), 0.9, 0.2], palma: [0.1, 0.35, 0.95], pose: POSES.plana, codo: [-0.8, -0.8, 0] };
      s.posar({ ...gesto, manoI: asentar(s, 1, mezclaMano(sobre(m, 2, 1), peina, pelea2, 0.10), deCabeza(s), { soloFuera: true, N: V(1, 0, 0.1) }), manoD: mezclaMano(sobre(m, 0, -1), saluda, q, 0.06) }); C.ojos();
      C.cam([0.75, 4.35, 1.75], [0.16, 2.02, 0.02], 44, 2.6, { nitida: 1.4, rango: 5, radio: 3 }); subtitulo('beat_04', t); return;
    }
    // la barra de lado: muslos crudos y, a un palmo, la lechuga. Se dan un codazo y la bata de la científica tapa el cuadro
    C.limpio({ pollo: false, ensalada: true, llave: false, prueba: 1 }); C.plano({ tipo: 'PM', nombre: 'barra' }); const m = charola(0.66, 0.66); const dx = 1.42 - C.ensalada.grupo.position.x; C.ensalada.grupo.position.x += dx; C.tabla.position.x += dx; const mueve = m.piezas[2]; mueve.position.x = 0.175 + 0.010 * Math.sin(t * 6); m.grupo.updateMatrixWorld(true); const c1 = pulso(t, T.preparaban + 0.12, 0.30); const c2 = pulso(t, T.una - 0.12, 0.30); const mir = sube(t, T.y + 0.02, 0.25); const enoja = sube(t, T.preparaban + 0.2, 0.2);
    s.posar({ pos: [0.60 + 0.03 * c1 - 0.02 * c2, alturaDe(s, 0.045), -0.08], giro: 0.05, inclina: 0.16, lado: -0.09 * c1 + 0.06 * c2, cabeza: [0.26 - 0.10 * mir, 0.42 * mir, 0.06 * c2], cara: parpadea(entre(cara('orgullo', { abre: 0.7, mira: [0.35 * mir, -0.35] }), cara('furia', { abreBoca: 0.02, dientes: 0, mira: [0.35, -0.1] }), enoja * 0.75), t, 0.6), manoD: sobre(m, 0, -1), manoI: sobre(m, 2, 1, [0.55, -0.8, -0.35]) });
    const hx = 1.36; const tira = 0.022 * sube(t, T.y + 0.1, 0.4); const rompe = sube(t, T.preparaban - 0.06, 0.16); const sep = 0.085 * rompe; const cae = 0.05 * sube(t, T.una, 0.4); const Y = 1.83 - cae; const hoja = C.tener('hojaRota', crearHojaRota); hoja.poner(sep); hoja.grupo.position.set(hx + 0.13, Y, 0.60); const mano = 0.095 + sep + tira * (1 - rompe) * 0.25;
    n.posar({ pos: [hx + 0.02 * c1 - 0.03 * c2, alturaDe(n), -0.10], inclina: 0.16, lado: -0.06 * c1 + 0.09 * c2, cabeza: [0.24 - 0.08 * enoja, -0.40 * enoja, -0.05 * c1], cara: parpadea(entre(cara('duda', { mira: [0, -0.40] }), cara('furia', { abreBoca: 0.02, dientes: 0, mira: [-0.35, -0.1] }), enoja * 0.8), t, 1.4), ...trozar(n, [hx - mano, Y + 0.03, 0.63], [hx + mano, Y + 0.03, 0.63]), manoD: { ...trozar(n, [hx - mano, Y + 0.03, 0.63], [hx + mano, Y + 0.03, 0.63]).manoD, codo: [-0.45, -0.85, -0.3] } }); C.ojos();
    const x = 0.62 + 0.50 * sube(t, T.muslos + 0.08, 0.80); C.cam([x + 0.02, 2.42, 2.95], [x, 1.93, 0.25], 40, 2.7, { nitida: 1.1 }); pasarBata(C, Math.min(1, Math.max(0, (t - T.ens - 0.36) / 0.52))); subtitulo('beat_04', t);
  },
};
