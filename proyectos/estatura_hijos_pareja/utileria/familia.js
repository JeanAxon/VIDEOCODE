// La familia a escala: estaturas, asientos, emociones de la suegra y el dedo. Todas las tandas parten de aquí.
import * as THREE from 'three';
import { crearPersona, alturaNatural } from './persona.js';
import { actuar } from './animar.js';
import { conIndice } from './agarres.js';
import { V3, aV3 } from './malla.js';
import { comedor, contraplano, silla, tenedor, MESA } from './comedor.js';

/** Centímetros de cada quien. Mandan estos números: la escala sale de ellos. */
export const ESTATURA = { novio: 163, hija: 160, hermano: 179, suegra: 155, nina: 118 };
/** Metros de escena por centímetro de persona (los muebles ya estaban hechos a este tamaño). */
export const U = 0.01688;
export const ESCALA = Object.fromEntries(Object.entries(ESTATURA).map(([q, cm]) => [q, (cm * U) / alturaNatural(q)]));
export const ROPA = { novio: 'camisa', hermano: 'sueter', hija: 'vestido', suegra: 'sueter', nina: 'vestido' };

const ASIENTO = 0.80; const Z = -1.02;
export const SITIO = { hija: [-0.80, ASIENTO, Z], novio: [0.0, ASIENTO, Z], hermano: [0.76, ASIENTO, Z], suegra: [-1.24, ASIENTO, 0.62] };
export const crearFamiliar = (q) => { const p = crearPersona(q, { ropa: ROPA[q] }); p.grupo.scale.setScalar(ESCALA[q]); return p; };
/** De pie, con los pies en el suelo: `alto` de la cadera ya a escala. */
export const dePie = (p, x, z, o = {}) => ({ pos: [x, p.alto * p.grupo.scale.y, z], ...o });

export const brillo = (p, s = -1) => p.brilloOjos({ luz: 1.0, ventana: [s * 0.5, 0.9, 0.9], reflejo: 0.9 });
export const VERGUENZA = { pena: 0.75, ceja: 0.25, boca: -0.55, ancho: 0.055, abre: 0.78, mira: [0, -0.15], luz: 0.2 };

/** Las seis emociones de la suegra: cara y cabeza. Las manos las pone cada escena. */
export const EMOCION = {
  enojo: { cabeza: [0.06, 0, 0], cara: { enojo: 1, ceja: -0.95, boca: -0.75, ancho: 0.072, abre: 0.60, abajo: 0.55, abreBoca: 0.075, dientes: 1, arriba: 0.45, mira: [0, 0.02] } },
  triunfo: { cabeza: [-0.16, 0.12, 0.08], cara: { ceja: 0.0, cejaI: 0.72, cejaD: -0.62, enojo: 0.25, boca: 0.75, ladeo: 1.4, ancho: 0.080, abre: 0.50, abajo: 0.45, mira: [0.05, -0.18] } },
  duda: { cabeza: [0.02, -0.06, -0.22], cara: { ceja: 0.10, cejaI: 0.20, cejaD: -0.75, pena: 0.35, boca: -0.22, ladeo: -0.7, linea: 1, ancho: 0.052, abreBoca: 0, dientes: 0, abreI: 1.02, abreD: 0.80, abajo: 0.15, mira: [-0.42, 0.02] } },
  ternura: { cabeza: [0.16, 0.06, 0.20], cara: { ceja: 0.35, pena: 0.60, boca: 0.75, ancho: 0.058, abre: 0.66, abajo: 0.55, mira: [0.04, -0.30] } },
  culpa: { cabeza: [0.30, 0.10, -0.06], cara: { ceja: 0.10, pena: 1.15, boca: -0.85, ancho: 0.050, abre: 0.52, abajo: 0, mira: [0.06, -0.42] } },
  risa: { cabeza: [-0.16, 0.04, 0.10], cara: { ceja: 0.75, pena: 0.15, boca: 0.95, ancho: 0.100, abre: 0.45, abajo: 1.8, abreBoca: 0.105, dientes: 1, arriba: 0.30, mira: [0, 0] } },
};

/** Manos apoyadas en el borde de la mesa, a los lados del plato. */
export const apoyo = (x, s, pose = 'apoyada') => ({ en: [x + s * 0.30, MESA + 0.052, -0.72], dedos: [-s * 0.18, 0.03, 0.9], palma: [0, -1, 0], pose, codo: [s * 0.8, -0.7, -0.3] });
export const manos = (x) => ({ manoI: apoyo(x, 1), manoD: apoyo(x, -1) });
/** La derecha del hermano descansa en su muslo, bajo la mesa: sobre el mantel su manga atravesaba la del novio. */
const REGAZO = { en: [0.66, 0.96, -0.62], dedos: [0.05, -0.12, 1], palma: [0, -1, 0], pose: 'relajada', codo: [-0.12, -1, -0.5] };
/** Pies en el suelo, bajo la mesa. */
const sentado = (x) => ({ pies: [[x - 0.13, 0.085, Z + 0.74, -0.75], [x + 0.13, 0.085, Z + 0.74, 0.75]], rodillas: [[0, 1, 0.6], [0, 1, 0.6]] });
/** Punto a una fracción `s` del camino entre la cámara y algo: ahí va la yema para que en pantalla caiga justo encima. */
export const enLinea = (camara, objetivo, s) => aV3(camara).lerp(aV3(objetivo), s).toArray();
/** El dedo de la suegra: la yema queda en `punta` y mira hacia `hacia` (la cara de alguien o la cámara). */
export function dedoHacia(punta, hacia, { palma = [0.25, -1, 0], codo = [-0.3, -1, 0.2], pose = 'uno', mano = 1 } = {}) {
  const dd = aV3(hacia).sub(aV3(punta)).normalize(); return { en: conIndice(punta, dd, aV3(palma), { escala: 1.2 * ESCALA.suegra * mano, lado: 1 }).toArray(), dedos: dd.toArray(), palma, pose, codo };
}

/*
 * La mano ofrecida de la escena 19: la izquierda de ella, palma arriba, y la derecha de él, posada encima.
 * Los ángulos salen de un ajuste numérico sobre la piel real de las dos manos (hundimiento máximo 1,5 mm): no retocarlos a ojo.
 * Marco: Z = hacia donde apuntan los dedos de ella, Y = arriba, −X = el lado de él.
 */
const APRETON = {"ella":{"pose":{"d":[[0.168,0.587,0.364,0.06],[0.226,0.658,0.408,0],[0.216,0.647,0.401,-0.05],[0.189,0.635,0.394,-0.1]],"p":[[0.327,-0.841,-0.154],[-0.156,-0.742,0.559]]},"dedos":[0,0,1],"palma":[0,1,0]},"el":{"en":[-0.179,0.07,0.115],"pose":{"d":[[0,0.067,0.042,0.05],[0.183,0.283,0.176,0],[0.169,0.305,0.189,-0.04],[0.135,0.302,0.187,-0.09]],"p":[[-0.053,-0.114,0.878],[0.106,-0.028,0.994]]},"dedos":[1,0.002,-0.007],"palma":[0,-1,0]}};
/** centro: muñeca de ella; rumbo: hacia dónde apuntan sus dedos (x, z). k: 0 = mano abierta y la de él en el aire; 1 = apretón. */
export function darLaMano({ muneca = [-0.56, MESA + 0.125, -0.13], rumbo = [0.90, -0.43], k = 1, duda = [-0.015, 0.12, -0.015] } = {}) {
  const Z = V3(rumbo[0], 0, rumbo[1]).normalize(); const X = V3(0, 1, 0).cross(Z).negate(); const v = ([x, y, z]) => V3(0, 1, 0).multiplyScalar(y).addScaledVector(X, x).addScaledVector(Z, z); const o = aV3(muneca); const { ella, el } = APRETON;
  const abierta = { d: [[0.10, 0.22, 0.14, 0.16], [0.08, 0.20, 0.12, 0.04], [0.10, 0.22, 0.14, -0.08], [0.14, 0.26, 0.16, -0.22]], p: [[0.80, -0.32, 0.52], [0.52, -0.34, 0.78]] };
  return {
    ella: { en: o.clone().setY(o.y - 0.075 * (1 - k)).toArray(), dedos: v(ella.dedos).toArray(), palma: v(ella.palma).toArray(), pose: [abierta, ella.pose, k], codo: [-0.5, -0.8, 0.1] },
    el: { en: o.clone().add(v(el.en)).add(V3(...duda).multiplyScalar(1 - k)).toArray(), dedos: v(el.dedos).toArray(), palma: v(el.palma).toArray(), pose: ['relajada', el.pose, k], codo: [-0.8, -0.2, 0.1] },
  };
}

/** Comedor, sillas, luz de domingo y los cuatro. */
export function crearCena() {
  const grupo = new THREE.Group(); const cuarto = comedor(); const sillas = new THREE.Group(); sillas.add(silla(SITIO.hija[0], Z - 0.02), silla(SITIO.novio[0], Z - 0.02), silla(SITIO.hermano[0], Z - 0.02), silla(SITIO.suegra[0], SITIO.suegra[2], 1.05)); const reves = contraplano(); reves.visible = false; grupo.add(cuarto, sillas, reves);
  const luz = (color, i, desde, hacia, sombra) => { const l = new THREE.DirectionalLight(color, i); l.position.set(...desde); l.target.position.set(...hacia); if (sombra) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -3.4, right: 3.4, top: 3.6, bottom: -3, near: 0.3, far: 18 }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.018; l.shadow.radius = 5; } grupo.add(l, l.target); return l; };
  const luces = { sol: luz('#fff0d6', 2.5, [3.4, 5.4, 4.6], [0, 1.4, -0.5], true), contra: luz('#ffc98a', 1.3, [2.6, 3.6, -2.4], [0, 1.9, -0.6]), cielo: luz('#9fd0e6', 0.8, [-4.2, 3.0, 2.6], [0, 1.6, -0.5]) }; grupo.add(new THREE.HemisphereLight('#fff3df', '#a86a48', 0.75));
  const relleno = luz('#ffe2bd', 1.5, [0.8, 3.2, -4.2], [-0.9, 1.7, 0.4]); relleno.visible = false; luces.relleno = relleno; // solo en contraplanos, cuando ella queda a contraluz
  const e = { grupo, cuarto, sillas, reves, luces, ...cuarto.userData }; for (const q of ['novio', 'hermano', 'hija', 'suegra']) { e[q] = crearFamiliar(q); grupo.add(e[q].grupo); }
  e.tenedor = tenedor(); grupo.add(e.tenedor); return e;
}

/** Todos sentados; cada toma cambia solo lo suyo. `rubor` 0..1 enciende la cara del novio. */
export function posarFamilia(e, t, { rubor = 0, novio = {}, hija = {}, hermano = {}, suegra = {}, dedo = null } = {}) {
  actuar(e.novio, t, [{ pos: SITIO.novio, giro: -0.10, inclina: 0.05, cabeza: [0.06, -0.45, 0], cara: VERGUENZA, ...sentado(0), ...manos(0), ...novio }], { fase: 0.2 }); e.novio.tono([1 + 0.10 * rubor, 1 - 0.50 * rubor, 1 - 0.52 * rubor]); brillo(e.novio);
  actuar(e.hija, t, [{ pos: SITIO.hija, giro: 0.05, inclina: 0.0, lado: 0.10, cabeza: [0.02, -0.55, 0], cara: { ceja: 0.7, abre: 1, boca: -0.3, ancho: 0.04, abreBoca: 0.035, mira: [-0.2, 0.05] }, ...sentado(-0.80), ...manos(-0.80), ...hija }], { fase: 0.6 }); brillo(e.hija);
  actuar(e.hermano, t, [{ pos: SITIO.hermano, giro: -0.22, inclina: 0.02, cabeza: [0.14, -0.40, -0.03], cara: { ceja: 0.5, pena: 0.3, boca: -0.35, ancho: 0.055, abre: 0.9, mira: [-0.2, -0.15] }, ...sentado(0.76), ...manos(0.76), manoD: REGAZO, ...hermano }], { fase: 0.9 }); brillo(e.hermano);
  e.tenedor.position.set(-0.47, MESA + 0.014, -0.40); e.tenedor.rotation.set(0, 0, 0);
  const punta = dedo || [-0.16, 1.80, 0.02]; const cara = e.novio.punto([0, -0.05, 0.3]);
  actuar(e.suegra, t, [{ pos: SITIO.suegra, giro: 2.2, pies: [[-0.98, 0.09, 0.12], [-0.76, 0.09, 0.34]], rodillas: [[0.6, 0.6, -0.5], [0.6, 0.6, -0.5]], inclina: 0.24, ...EMOCION.enojo, manoD: dedoHacia(punta, cara), manoI: { en: [-0.90, MESA + 0.05, 0.30], dedos: [0.7, -0.1, -0.6], palma: [0, -1, 0], pose: 'relajada', codo: [-0.3, -0.6, 0.6] }, ...suegra }], { fase: 0.4 }); brillo(e.suegra, 1);
}

/** Suelo a coronilla, medido en la malla del cráneo (sin moño ni rizos). Devuelve centímetros. */
export function medirDePie(p) { p.grupo.updateMatrixWorld(true); const craneo = new THREE.Box3().setFromObject(p.cabeza.children[0], true).max.y; const piso = Math.min(...p.piernas.map((m) => new THREE.Box3().setFromObject(m.pie, true).min.y)); return { cm: Number(((craneo - piso) / U).toFixed(1)), piso: Number(piso.toFixed(3)) }; }
export { MESA, V3 };
