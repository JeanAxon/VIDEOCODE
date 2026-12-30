// Los lugares y las piezas de esta historia: el baño de los abuelos en corte, su calentador, el calentador gigante abierto,
// el gas hecho visible, el patio, el tubo en la azotea y el detector. En metros, suelo en y = 0, abiertos por delante (+z).
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Obra } from '@libreria/casa3d/obra.js';
import { crearMateriales } from '@libreria/casa3d/materiales.js';
import { crearChorroAgua, crearOlor, lamina } from './_reuso/piezas_directo/utileria/efectos.js';

let MAT; const M = () => (MAT ??= crearMateriales()), PI = Math.PI, LETRA = 'system-ui, "Segoe UI", Roboto, sans-serif';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const az = (i, s = 1) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };
const std = (color, roughness = .5, metalness = 0, extra = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const luz = (c, k = 1) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), toneMapped: false });
function pon(G, geo, mat, [x, y, z], [rx, ry, rz] = [0, 0, 0], sombra = true) { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = sombra && !mat.transparent; o.receiveShadow = !mat.isMeshBasicMaterial; G.add(o); return o; }
const caja = (w, h, d, r = .012) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.05, h / 2.05, d / 2.05));
const cil = (r0, r1, h, n = 32, abierto = false) => new T.CylinderGeometry(r0, r1, h, n, 1, abierto);
const tubo = (puntos, r, n = 40) => new T.TubeGeometry(new T.CatmullRomCurve3(puntos.map((p) => new T.Vector3(...p)), false, 'centripetal'), n, r, 14);
function letrero(G, texto, w, h, pos, { fondo = '#1f2a44', tinta = '#ffffff' } = {}) {
  const l = document.createElement('canvas'); l.width = 512; l.height = Math.round(512 * h / w); const g = l.getContext('2d');
  g.fillStyle = fondo; g.fillRect(0, 0, l.width, l.height); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = tinta; g.font = `800 ${Math.round(l.height * .62)}px ${LETRA}`; g.fillText(texto, l.width / 2, l.height * .55, l.width * .9);
  const map = new T.CanvasTexture(l); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, toneMapped: false })); o.position.set(...pos); G.add(o); return o;
}
/** Una fila de llamitas con vida: azules o amarillas. poner(t, fuerza, amarilla). */
function llamas(n, ancho, alto, { radio = ancho / n * .36 } = {}) {
  const G = new T.Group();
  const perfil = (k) => new T.LatheGeometry([[0, 0], [.55, .05], [1, .24], [.82, .46], [.42, .74], [0, 1]].map(([x, y]) => new T.Vector2(x * radio * k, y * alto * (k < 1 ? .62 : 1))), 20);
  const geoF = perfil(1), geoN = perfil(.52);
  const F = new T.MeshBasicMaterial({ color: '#2f8cff', transparent: true, opacity: .82, depthWrite: false, toneMapped: false });
  const N = new T.MeshBasicMaterial({ color: '#cdeaff', transparent: true, opacity: .95, depthWrite: false, toneMapped: false });
  const L = [];
  for (let i = 0; i < n; i += 1) { const g = new T.Group(); g.position.x = (i - (n - 1) / 2) * (ancho / n); const a = new T.Mesh(geoF, F), b = new T.Mesh(geoN, N); b.position.z = radio * .55; a.renderOrder = 3; b.renderOrder = 4; a.userData.sinContorno = b.userData.sinContorno = true; g.add(a, b); G.add(g); L.push(g); }
  const azul = new T.Color('#2f8cff'), azulN = new T.Color('#cdeaff'), ama = new T.Color('#ff8a1f'), amaN = new T.Color('#ffe27a');
  const poner = (t = 0, fuerza = 1, amarilla = 0) => {
    G.visible = fuerza > .02; F.color.copy(azul).lerp(ama, amarilla); N.color.copy(azulN).lerp(amaN, amarilla);
    L.forEach((g, i) => { const v = Math.sin(t * (9 + az(i) * 5) + i * 2.1), w = Math.sin(t * (6 + amarilla * 3) + i); g.scale.set(1 + .06 * w, Math.max(.02, fuerza) * (1 + .09 * v + amarilla * (.35 + .28 * w)), 1 + .06 * w); g.rotation.z = amarilla * .16 * Math.sin(t * 5 + i * 1.7) + .03 * v; });
  };
  poner(); return { grupo: G, poner };
}

/** Calentador de gas de pared con su tubo de humos, llama en la ventanilla y tuberías. Origen: abajo al centro, pegado al muro. poner({ ducto: 0..1, llama: 0..1, amarilla: 0..1, tubos, t }). familia: calentador */
export function crearCalentador({ tubos = 1.1, ducto = .85 } = {}) {
  const G = new T.Group(), blanco = std('#eef0ee', .32, .05), gris = std('#3a3f47', .5, .2), lata = std('#b9c2c9', .34, .75), cobre = std('#c07a46', .35, .8), amarillo = std('#f2b21d', .45, .2);
  pon(G, caja(.46, .68, .23, .045), blanco, [0, .34, .115]);
  pon(G, caja(.40, .15, .02, .008), std('#dfe3e2', .4), [0, .11, .236]);
  pon(G, caja(.26, .16, .02, .03), gris, [0, .37, .236]); pon(G, caja(.225, .125, .006, .02), std('#0b1220', .25), [0, .37, .248], [0, 0, 0], false);
  const fl = llamas(6, .2, .082); fl.grupo.position.set(0, .318, .256); G.add(fl.grupo);
  const brillo = new T.Mesh(new T.PlaneGeometry(.22, .06), new T.MeshBasicMaterial({ color: '#2f8cff', transparent: true, opacity: .35, depthWrite: false, toneMapped: false })); brillo.position.set(0, .325, .2525); brillo.userData.sinContorno = true; G.add(brillo);
  for (const x of [-.11, .11]) { pon(G, cil(.036, .04, .035, 28), lata, [x, .11, .258], [PI / 2, 0, 0]); pon(G, caja(.008, .042, .012, .003), gris, [x, .115, .279], [0, 0, x * 3]); }
  pon(G, new T.SphereGeometry(.009, 12, 10), luz('#3ddc84'), [0, .19, .25], [0, 0, 0], false);
  for (let i = 0; i < 7; i += 1) pon(G, caja(.3, .006, .004, .002), gris, [0, .56 + i * .014, .232], [0, 0, 0], false);
  const bajos = new T.Group(); G.add(bajos);
  for (const [x, c] of [[-.14, cobre], [.14, cobre], [0, lata]]) pon(bajos, cil(.022, .022, tubos, 16), c, [x, -tubos / 2, .09]);
  pon(bajos, caja(.022, .11, .03, .008), amarillo, [0, -.2, .135], [0, 0, PI / 2]);
  const D = new T.Group(); G.add(D);
  pon(D, cil(.105, .12, .06, 36), lata, [0, .71, .115]);
  pon(D, cil(.082, .082, ducto, 36), lata, [0, .72 + ducto / 2, .115]);
  for (let i = 1; i < 4; i += 1) pon(D, new T.TorusGeometry(.083, .007, 8, 36), lata, [0, .72 + ducto * i / 4, .115], [PI / 2, 0, 0]);
  const boca = pon(G, new T.CircleGeometry(.082, 32), std('#15181d', .8), [0, .682, .115], [-PI / 2, 0, 0], false);
  const api = { grupo: G, poner({ ducto: d = 1, llama = 1, amarilla = 0, t = 0 } = {}) {
    D.position.y = (1 - d) * .75; D.position.x = (1 - d) * .32; D.rotation.z = -(1 - d) * .55; D.visible = d > .04; boca.visible = d < .98;
    fl.poner(t, llama, amarilla); brillo.visible = llama > .05; brillo.material.color.set(amarilla > .5 ? '#ff9a2a' : '#2f8cff'); return api;
  } };
  return api.poner();
}

/** Cuarto abierto por delante: suelo, pared del fondo y zoclo. */
function cuarto(G, { ancho = 14, fondo = 1.5, alto = 5, pared, zocalo, piso, suelo = 'loseta', muro = 'estuco' }) {
  const O = new Obra(M()), z0 = -fondo, largo = fondo + 14;
  O.losa(suelo, [ancho, .05, largo], [0, -.05, z0 + largo / 2], piso).losa(muro, [ancho, alto, .08], [0, 0, z0 - .04], pared).caja('madera', [ancho, .11, .03], [0, 0, z0 + .015], zocalo);
  G.add(O.cerrar('cuarto')); return z0;
}

/** Baño de los abuelos en corte: azulejo, muro de la regadera a media altura, cortina recogida, toalla, ventana alta y tapete. familia: baño */
export function crearBanoAbuelo() {
  const G = new T.Group(), z = cuarto(G, { pared: '#a9cfd0', zocalo: '#e8e2d4', piso: '#c9a98a', muro: 'azulejo' }), O = new Obra(M());
  // muro de la regadera: tapa hasta los hombros
  O.caja('azulejo', [1.3, 1.08, .09], [-.95, 0, .02], '#e6f0ee').caja('laca', [1.36, .045, .14], [-.95, 1.08, .02], '#8a5a3c');
  O.caja('cromo', [.05, 2.05, .05], [-1.62, 0, .02], '#c9d0d5');
  // regadera
  O.tubo('cromo', [[-.95, 1.7, z + .02], [-.95, 2.12, z + .05], [-.95, 2.18, z + .3], [-.95, 2.1, z + .5]], .022, '#c9d0d5', { seg: 30 }).cilindro('cromo', .1, .05, .07, [-.95, 2.02, z + .5], '#c9d0d5');
  for (const x of [-1.07, -.83]) O.cilindro('cromo', .035, .035, .05, [x, 1.5, z + .03], '#c9d0d5', { rx: PI / 2, centro: true });
  // repisa con jabón y botellas
  O.caja('laca', [.42, .025, .13], [-1.45, 1.62, z + .07], '#f4efe4').cilindro('laca', .04, .04, .2, [-1.57, 1.645, z + .07], '#e0884a').cilindro('laca', .035, .035, .15, [-1.45, 1.645, z + .07], '#5f9a6c').caja('laca', [.09, .045, .06], [-1.31, 1.645, z + .07], '#f2c6d0');
  // toalla colgada en el muro de la regadera, por debajo de las cabezas
  O.cilindro('cromo', .012, .012, .34, [-.52, 1.0, .09], '#c9d0d5', { rz: PI / 2, centro: true }).mullido('tela', [.3, .6, .05], [-.52, .41, .095], '#c9534a', { infla: .1 });
  // ventana alta
  O.caja('madera', [.62, .5, .04], [-.12, 2.3, z + .012], '#f1ece0').caja('mate', [.52, .4, .012], [-.12, 2.35, z + .036], '#a8d6f0').caja('madera', [.03, .4, .02], [-.12, 2.35, z + .046], '#f1ece0');
  // tapete
  O.mullido('tela', [.85, .03, .5], [-.95, 0, .55], '#d9a94e', { infla: .08 });
  G.add(O.cerrar('bano')); return G;
}

/** Agua de la regadera: tres chorros que caen. Origen en la boca de la regadera. poner({ t, abierta }). familia: agua */
export function crearAguaRegadera() {
  const G = new T.Group(), L = [-.055, 0, .055].map((x, i) => { const c = crearChorroAgua({ radio: .011 }); c.grupo.position.x = x; G.add(c.grupo); return c; });
  const api = { grupo: G, poner({ t = 0, abierta = 1 } = {}) { G.visible = abierta > .5; L.forEach((c, i) => c.poner(t + i * .13, { de: [0, 0, 0], a: [(i - 1) * .09, -.95, (i % 2) * .04] })); return api; } };
  return api.poner();
}

/** El gas hecho visible: nubes moradas traslúcidas que avanzan desde el origen hasta (dx, dy, dz). poner({ avanza: 0..1, fuerza: 0..1, dx, dy, dz, tam, t }). familia: humo */
export function crearNubeGas({ n = 16, tono = '#a983e6', sombra = '#452274' } = {}) {
  const G = new T.Group(), L = [];
  for (let i = 0; i < n; i += 1) { const h = lamina({ ancho: .5, alto: .5, tono, sombra, fuerza: .7, bola: true, hebras: 0, semilla: .13 + i * .29 }); h.o.userData.sinContorno = true; G.add(h.o); L.push(h); }
  const api = { grupo: G, poner({ avanza = 1, fuerza = 1, dx = -1.5, dy = 0, dz = .2, tam = 1, t = 0 } = {}) {
    G.visible = avanza > .005 && fuerza > .005;
    L.forEach(({ o, u }, i) => {
      const f = i / (n - 1), a = i * 2.4 + t * (.5 + .3 * az(i)), r = (.04 + .2 * f) * tam, nace = cl((avanza * 1.08 - f) * 5);
      o.position.set(dx * f + Math.cos(a) * r * .8, dy * f + Math.sin(a * 1.3) * r * .7 + .06 * Math.sin(PI * f), dz * f + (az(i, 3) - .5) * .25 * tam);
      o.scale.setScalar(Math.max(.001, (.45 + .9 * f + .25 * az(i, 2)) * tam * (.4 + .6 * nace))); o.visible = nace > .01;
      u.uT.value = t * .8 + i; u.uEdad.value = .28 + .12 * Math.sin(t * .7 + i); u.uFuerza.value = fuerza * nace * (.74 + .2 * az(i, 4));
    });
    return api;
  } };
  G.userData.efecto = { min: [-1.7, -.3, -.2], max: [.3, .6, .4] };
  return api.poner();
}

/** Calentador gigante abierto por delante: quemador, serpentín con aletas, campana y tubo; el sensor y la llave van aparte. poner({ llama, amarilla, humo, reves, cerrada, tapado, t }). familia: calentador */
export function crearCalentadorCorte() {
  const G = new T.Group(), blanco = std('#e9ecea', .35, .05), dentro = std('#2b3040', .7, .1), lata = std('#b9c2c9', .34, .75), cobre = std('#d0824a', .3, .85), oscuro = std('#22262d', .5, .5), rojo = std('#d9372c', .4, .2), aleta = std('#cfd6dc', .42, .6);
  // patas y caja abierta
  for (const x of [-.58, .58]) pon(G, caja(.08, .36, .3, .02), oscuro, [x, .18, -.02]);
  pon(G, caja(1.4, 1.5, .06, .02), dentro, [0, 1.11, -.24]);
  for (const x of [-.73, .73]) pon(G, caja(.09, 1.56, .5, .035), blanco, [x, 1.11, -.02]);
  pon(G, caja(1.52, .09, .5, .035), blanco, [0, .36, -.02]);
  // quemador y llamas
  pon(G, caja(1.0, .09, .26, .03), oscuro, [0, .63, 0]);
  const fl = llamas(9, .9, .27); fl.grupo.position.set(0, .675, .03); G.add(fl.grupo);
  // serpentín y aletas
  for (let i = 0; i < 19; i += 1) pon(G, caja(.012, .3, .26, .004), aleta, [-.54 + i * .06, 1.18, -.02]);
  pon(G, tubo([[-.74, 1.06, 0], [-.45, 1.09, .13], [.45, 1.09, .13], [.62, 1.14, .13], [.5, 1.2, .13], [-.45, 1.2, .13], [-.62, 1.25, .13], [-.45, 1.3, .13], [.45, 1.3, .13], [.74, 1.32, 0]], .032, 120), cobre, [0, 0, 0]);
  // campana hacia el tubo
  for (const s of [-1, 1]) pon(G, caja(.66, .05, .42, .015), lata, [s * .41, 1.7, -.02], [0, 0, -s * .5]);
  // tubo de humos, en corte
  pon(G, cil(.17, .17, .75, 36, true), std('#9aa4ad', .4, .7, { side: T.BackSide }), [0, 2.23, -.02]);
  for (const s of [-1, 1]) pon(G, caja(.035, .75, .09, .012), lata, [s * .17, 2.23, .0]);
  pon(G, new T.TorusGeometry(.175, .022, 10, 40), lata, [0, 2.6, -.02], [PI / 2, 0, 0]);
  // tubería del gas y cable del sensor hasta la llave
  pon(G, tubo([[-1.2, .55, .08], [-.9, .55, .14], [-.72, .57, .2], [-.5, .6, .06]], .038), std('#f2b21d', .4, .5), [0, 0, 0]);
  pon(G, cil(.075, .075, .09, 24), lata, [-.95, .55, .15], [PI / 2, 0, 0]);
  pon(G, tubo([[.34, 1.76, .23], [.62, 1.55, .26], [.66, .9, .28], [.3, .46, .3], [-.5, .42, .28], [-.93, .52, .2]], .011, 90), std('#e0533f', .5), [0, 0, 0]);
  // humos: suben por el tubo o regresan por delante de la campana
  const humos = []; for (let i = 0; i < 12; i += 1) { const h = lamina({ ancho: .3, alto: .3, tono: '#d8d2e8', sombra: '#6f5a94', fuerza: .7, bola: true, hebras: 0, semilla: .2 + i * .37 }); h.o.userData.sinContorno = true; G.add(h.o); humos.push(h); }
  // hollín y nido que tapan el tubo
  const tapon = new T.Group(); tapon.position.set(0, 2.52, .02); G.add(tapon);
  for (let i = 0; i < 46; i += 1) { const a = az(i, 1) * PI * 2, r = az(i, 2) * .13; pon(tapon, cil(.008, .006, .17 + .1 * az(i, 3), 6), std(i % 3 ? '#7a5a34' : '#a9854e', .9), [Math.cos(a) * r, (az(i, 4) - .5) * .12, Math.sin(a) * r], [az(i, 5) * 3, az(i, 6) * 3, PI / 2 + (az(i, 7) - .5)]); }
  const api = { grupo: G, poner({ llama = 1, amarilla = 0, humo = 1, reves = 0, cerrada = 0, tapado = 0, t = 0 } = {}) {
    const viva = llama * cl(1 - (cerrada - .4) * 1.8);
    fl.poner(t, viva, amarilla);
    tapon.visible = tapado > .02; tapon.scale.setScalar(Math.max(.001, tapado));
    const hay = humo * (viva > .05 || cerrada < .99 ? 1 : 1 - cl((cerrada - .99) * 100));
    humos.forEach(({ o, u }, i) => {
      const k = (t * .32 + i / humos.length) % 1, s = i % 2 ? 1 : -1;
      const sube = [(az(i) - .5) * .14, 1.55 + k * 1.3, .1];
      const vuelve = [s * k * .85, 2.3 - .15 * Math.sin(k * PI) - k * .75, .14 + k * .35];
      o.position.set(sube[0] + (vuelve[0] - sube[0]) * reves, sube[1] + (vuelve[1] - sube[1]) * reves, sube[2] + (vuelve[2] - sube[2]) * reves);
      o.scale.setScalar(.45 + k * .9); o.visible = hay > .02; u.uT.value = t + i; u.uEdad.value = .25; u.uFuerza.value = hay * viva * .75 * Math.sin(PI * cl(k * .9 + .08)) * (1 + .5 * amarilla);
    });
    return api;
  } };
  return api.poner();
}

/** La pieza diminuta: sensor de la salida de humos, con su luz y un aro que la señala. Origen en su centro. poner({ alerta: 0..1, aro: 0..1, t }). familia: sensor */
export function crearSensorHumos() {
  const G = new T.Group(), oscuro = std('#22262d', .5, .5), lata = std('#b9c2c9', .34, .75);
  pon(G, cil(.07, .07, .055, 28), oscuro, [0, 0, 0], [PI / 2, 0, 0]); pon(G, cil(.052, .052, .018, 28), lata, [0, 0, .035], [PI / 2, 0, 0]);
  const led = luz('#3ddc84'); pon(G, new T.SphereGeometry(.022, 16, 12), led, [0, 0, .05], [0, 0, 0], false);
  const aro = pon(G, new T.TorusGeometry(.13, .012, 10, 48), luz('#ffd23f'), [0, 0, .05], [0, 0, 0], false);
  const api = { grupo: G, poner({ alerta = 0, aro: a = 0, t = 0 } = {}) { const late = .5 + .5 * Math.sin(t * 9); led.color.set(alerta > .5 ? (late > .4 ? '#ff3b2f' : '#7a120c') : '#3ddc84'); aro.visible = a > .05; aro.scale.setScalar((.85 + .25 * late) * a); return api; } };
  return api.poner();
}

/** Llave roja del gas: gira un cuarto de vuelta para cerrar. Origen en su eje. poner({ cerrada: 0..1 }). familia: llave */
export function crearLlaveGas() {
  const G = new T.Group(), rojo = std('#d9372c', .4, .2), llave = new T.Group(); G.add(llave);
  pon(llave, caja(.27, .055, .04, .02), rojo, [.085, 0, 0]); pon(llave, cil(.032, .032, .05, 20), rojo, [0, 0, .005], [PI / 2, 0, 0]);
  const api = { grupo: G, poner({ cerrada = 0 } = {}) { llave.rotation.z = -cerrada * PI / 2; return api; } };
  return api.poner();
}

/** Cocina de la abuela: mueble con estufa encendida, olla, alacenas y azulejo. La estufa queda en x = -0.45. familia: cocina */
export function crearCocinaAbuela() {
  const G = new T.Group(), z = cuarto(G, { pared: '#f0d9a8', zocalo: '#8a5a34', piso: '#b98a62' }), O = new Obra(M());
  O.caja('laca', [1.9, .86, .6], [-.55, 0, z + .31], '#4f8f86').caja('madera', [1.96, .05, .66], [-.55, .86, z + .33], '#c9a06a');
  for (let i = 0; i < 4; i += 1) O.caja('laca', [.42, .66, .02], [-1.25 + i * .47, .12, z + .62], '#5fa096').caja('cromo', [.12, .018, .02], [-1.25 + i * .47, .68, z + .64], '#dfe4e6');
  O.caja('laca', [.66, .035, .5], [-.45, .91, z + .34], '#2b3038'); for (const x of [-.6, -.3]) O.cilindro('hierro', .1, .1, .02, [x, .945, z + .34], '#14171c');
  O.torno('cromo', [[0, 0], [.11, 0], [.12, .16], [.135, .17], [0, .17]], [-.3, .965, z + .34], '#b9c2c9'); for (let i = 0; i < 4; i += 1) O.cilindro('cromo', .022, .022, .03, [-.67 + i * .15, .8, z + .64], '#dfe4e6', { rx: PI / 2, centro: true });
  for (const x of [-1.15, -.55, .05]) O.caja('madera', [.56, .62, .3], [x, 1.85, z + .15], '#8a5f3e').caja('cromo', [.02, .12, .02], [x + .2, 1.92, z + .31], '#dfe4e6');
  O.caja('madera', [.5, .025, .18], [.95, 1.35, z + .09], '#8a5f3e'); for (let i = 0; i < 3; i += 1) O.cilindro('loza', .055, .06, .15, [.8 + i * .15, 1.375, z + .09], ['#e0884a', '#f1f0ea', '#5f9a6c'][i]);
  G.add(O.cerrar('cocina'));
  const f = llamas(5, .18, .055); f.grupo.position.set(-.6, .962, z + .42); G.add(f.grupo);
  return G;
}

/** Muro bajo el techo de la azotea, para mirar de cerca el tubo que sale. familia: muro */
export function crearMuroAzotea() {
  const G = new T.Group(), O = new Obra(M());
  O.caja('estuco', [1.55, .88, .75], [0, 0, 0], '#e8c58f').caja('madera', [1.6, .07, .8], [0, .84, 0], '#6a452c').caja('estuco', [9, .05, 6], [0, -.06, 0], '#c9a070');
  G.add(O.cerrar('muro')); return G;
}

/** Recámara de noche: cama con colcha, cabecera, buró con lámpara y ventana con luna. La cama queda en x = -0.5, con el colchón a 0.5. familia: recámara */
export function crearCuartoNoche() {
  const G = new T.Group(), z = cuarto(G, { pared: '#5d6b9a', zocalo: '#d8d2e2', piso: '#6d4c36', suelo: 'duela' }), O = new Obra(M());
  O.caja('madera', [1.35, .3, 1.35], [-.5, .02, -.75], '#7a5236').caja('madera', [1.4, 1.0, .07], [-.5, 0, z + .06], '#7a5236').mullido('tela', [1.3, .2, 1.3], [-.5, .3, -.75], '#e9e2d4').mullido('tela', [1.34, .09, .7], [-.5, .43, -.42], '#b9566a').mullido('tela', [.55, .15, .32], [-.8, .5, -1.2], '#f4efe4').mullido('tela', [.55, .15, .32], [-.2, .5, -1.2], '#f4efe4');
  O.caja('madera', [.4, .55, .36], [.45, 0, -1.25], '#8a5f3e').cilindro('loza', .07, .09, .04, [.45, .55, -1.25], '#c9a06a').cilindro('cromo', .012, .012, .22, [.45, .59, -1.25], '#c9d0d5').torno('tela', [[.14, 0], [.08, .15], [0, .15]], [.45, .78, -1.25], '#f2d79a');
  O.caja('madera', [.66, .72, .04], [1.2, 1.35, z + .012], '#efe6d4').caja('mate', [.56, .62, .012], [1.2, 1.4, z + .036], '#22305a').bola('loza', .07, [1.33, 1.85, z + .045], '#f3ecc8', [1, 1, .2]).caja('madera', [.03, .62, .02], [1.2, 1.4, z + .046], '#efe6d4');
  G.add(O.cerrar('recamara')); return G;
}

/** Mesa de pruebas para comparar dos llamas; la cubierta queda a 0.95. familia: mesa */
export function crearMesaPrueba() {
  const G = new T.Group(), z = cuarto(G, { pared: '#33406b', zocalo: '#1c2340', piso: '#4a4f66', suelo: 'cemento' }), O = new Obra(M());
  O.caja('madera', [1.7, .07, .42], [0, .88, -.05], '#a9744a'); for (const x of [-.76, .76]) O.caja('madera', [.08, .88, .3], [x, 0, -.05], '#7b4f31');
  G.add(O.cerrar('mesa')); return G;
}

/** Tubo de humos que sale por el techo con su gorro, un pájaro que llega y arma su nido en la boca. poner({ pajaro: 0..1, nido: 0..1, t }). familia: azotea */
export function crearTuboTecho() {
  const G = new T.Group(), lata = std('#c3ccd3', .32, .75), teja = std('#b5533a', .8);
  pon(G, caja(1.7, .1, .9, .03), std('#8d5a48', .85), [0, -.05, 0]);
  for (let f = 0; f < 4; f += 1) for (let i = 0; i < 9; i += 1) pon(G, cil(.095, .095, .26, 14), teja, [-.76 + i * .19 + (f % 2) * .09, .0, -.32 + f * .21], [PI / 2 - .12, 0, 0]);
  pon(G, cil(.17, .2, .09, 36), lata, [0, .12, 0]); pon(G, cil(.11, .11, .85, 36), lata, [0, .55, 0]);
  for (const y of [.35, .68]) pon(G, new T.TorusGeometry(.113, .01, 8, 36), lata, [0, y, 0], [PI / 2, 0, 0]);
  for (let i = 0; i < 3; i += 1) { const a = i / 3 * PI * 2 + .5; pon(G, cil(.011, .011, .2, 8), lata, [Math.cos(a) * .12, 1.06, Math.sin(a) * .12]); }
  pon(G, new T.ConeGeometry(.24, .13, 36), lata, [0, 1.22, 0]);
  const nido = new T.Group(); nido.position.set(0, 1.0, 0); G.add(nido);
  for (let i = 0; i < 90; i += 1) { const a = az(i, 1) * PI * 2, r = .05 + az(i, 2) * .1; pon(nido, cil(.007, .005, .14 + .09 * az(i, 3), 6), std(i % 3 ? '#8a6434' : '#c09a58', .9), [Math.cos(a) * r, (az(i, 4) - .45) * .12, Math.sin(a) * r], [(az(i, 5) - .5) * .7, -a, PI / 2 + (az(i, 6) - .5) * .6]); }
  const ave = new T.Group(); G.add(ave); const pluma = std('#8a5a3c', .8), pecho = std('#d98a4a', .8);
  pon(ave, new T.SphereGeometry(.09, 28, 20).scale(1.3, 1, 1), pluma, [0, 0, 0]); pon(ave, new T.SphereGeometry(.07, 24, 18).scale(1.15, .85, .95), pecho, [.02, -.025, .02]);
  pon(ave, new T.SphereGeometry(.058, 24, 18), pluma, [.105, .07, 0]); pon(ave, new T.ConeGeometry(.022, .06, 12), std('#f2b21d', .5), [.175, .065, 0], [0, 0, -PI / 2]);
  for (const s of [-1, 1]) pon(ave, new T.SphereGeometry(.012, 12, 10), std('#14110f', .2), [.135, .09, s * .038]);
  pon(ave, caja(.13, .016, .08, .008), pluma, [-.15, .025, 0], [0, 0, -.35]);
  const alas = [-1, 1].map((s) => { const a = new T.Group(); a.position.set(-.01, .03, s * .07); pon(a, new T.SphereGeometry(.08, 20, 14).scale(1.1, .14, .7), std('#6d432b', .8), [-.01, 0, s * .045]); ave.add(a); return { a, s }; });
  const api = { grupo: G, poner({ pajaro = 0, nido: n = 0, t = 0 } = {}) {
    nido.visible = n > .02; nido.scale.setScalar(Math.max(.001, n));
    ave.visible = pajaro > .01; const k = cl(pajaro), vuela = k < .98;
    ave.position.set(.95 - .8 * k, 1.55 - .42 * k + (vuela ? .06 * Math.sin(t * 9) : 0), .12); ave.rotation.y = PI; ave.scale.setScalar(1.15);
    for (const { a, s } of alas) a.rotation.x = vuela ? s * (.2 + .9 * Math.sin(t * 17)) : s * -.12;
    return api;
  } };
  return api.poner();
}

/** Patio de la casa: muro con ventana, alero de tejas, macetas y piso de barro. Con `calentador` cuelga uno afuera. familia: patio */
export function crearPatioAbuelos({ calentador = true } = {}) {
  const G = new T.Group(), z = cuarto(G, { ancho: 14, alto: 2.7, pared: '#e8c58f', zocalo: '#8a5a34', piso: '#b06a48' }), O = new Obra(M());
  O.caja('madera', [9, .1, .34], [0, 2.7, z + .1], '#6a452c'); for (let i = 0; i < 40; i += 1) O.cilindro('mate', .1, .1, .42, [-4.3 + i * .22, 2.84, z + .12], i % 2 ? '#b5533a' : '#a84a33', { rx: PI / 2 - .2, centro: true });
  O.caja('madera', [1.0, .95, .05], [-1.45, 1.05, z + .02], '#2f6b6a').caja('mate', [.86, .81, .012], [-1.45, 1.12, z + .048], '#9fc4d8').caja('madera', [.05, .81, .02], [-1.45, 1.12, z + .058], '#2f6b6a').caja('madera', [.86, .05, .02], [-1.45, 1.5, z + .058], '#2f6b6a').caja('madera', [1.14, .07, .14], [-1.45, 1.0, z + .08], '#c9a06a');
  for (const [x, f] of [[-2.35, '#e0533f'], [1.75, '#f0c22e'], [2.3, '#c9579a']]) { O.torno('mate', [[0, 0], [.13, 0], [.19, .3], [.21, .32], [.17, .34], [0, .33]], [x, 0, z + .35], '#b5623f'); for (let i = 0; i < 9; i += 1) O.bola('hoja', .085, [x + (az(i, 1) - .5) * .3, .43 + az(i, 2) * .18, z + .35 + (az(i, 3) - .5) * .2], '#4f8a3e', [1.1, .8, 1]); for (let i = 0; i < 5; i += 1) O.bola('laca', .035, [x + (az(i, 4) - .5) * .32, .55 + az(i, 5) * .13, z + .42 + az(i, 6) * .08], f); }
  G.add(O.cerrar('patio'));
  if (calentador) { const c = crearCalentador({ tubos: 1.0, ducto: .32 }); c.grupo.position.set(.55, 1.05, z + .01); G.add(c.grupo); pon(G, new T.ConeGeometry(.17, .1, 32), std('#b9c2c9', .34, .75), [.55, 2.2, z + .125]); }
  return G;
}

/** Quemador de muestra: base con perillas, llama azul o amarilla con hollín y su cartel. poner({ t, hollin }). familia: quemador */
export function crearQuemador({ amarilla = 0, texto = 'AZUL: BIEN' } = {}) {
  const G = new T.Group(), oscuro = std('#2b3038', .5, .5), lata = std('#b9c2c9', .34, .75);
  pon(G, caja(.4, .06, .1, .01), oscuro, [0, -.025, .08]); pon(G, caja(.56, .12, .26, .04), lata, [0, .06, 0]); pon(G, caja(.48, .05, .18, .02), oscuro, [0, .145, 0]);
  const fl = llamas(5, .44, .26); fl.grupo.position.set(0, .165, .02); G.add(fl.grupo);
  const tizne = []; for (let i = 0; i < 16; i += 1) { const m = pon(G, new T.SphereGeometry(1, 16, 12), std('#141210', .95), [(az(i, 1) - .5) * .5, .03 + az(i, 2) * .09, .131], [0, 0, 0], false); tizne.push([m, .018 + .03 * az(i, 3)]); }
  letrero(G, texto, .5, .12, [0, -.11, .12], { fondo: amarilla ? '#b3261e' : '#1f6b45' });
  const api = { grupo: G, poner({ t = 0, hollin = amarilla } = {}) { fl.poner(t, 1, amarilla); for (const [m, r] of tizne) { m.visible = hollin > .02; m.scale.set(r * hollin * 1.3, r * hollin * .8, .004); } return api; } };
  return api.poner();
}

/** Detector de monóxido de pared: disco blanco con rejilla, letras CO y luz que parpadea al sonar. Origen en el centro. poner({ suena: 0..1, t }). familia: detector */
export function crearDetector() {
  const G = new T.Group(), blanco = std('#f2f3f0', .35), gris = std('#9aa1a8', .5);
  pon(G, cil(.15, .165, .06, 48), blanco, [0, 0, .03], [PI / 2, 0, 0]); pon(G, cil(.12, .13, .02, 48), std('#e3e6e4', .4), [0, 0, .07], [PI / 2, 0, 0]);
  for (let i = 0; i < 5; i += 1) pon(G, caja(.13 - Math.abs(i - 2) * .02, .007, .006, .002), gris, [0, -.028 - i * .017, .082], [0, 0, 0], false);
  letrero(G, 'CO', .1, .055, [0, .045, .0815], { fondo: '#e3e6e4', tinta: '#22262c' });
  const led = luz('#3ddc84'); pon(G, new T.SphereGeometry(.014, 14, 10), led, [0, .098, .08], [0, 0, 0], false);
  const ondas = [0, 1, 2].map(() => pon(G, new T.TorusGeometry(.19, .006, 8, 48), new T.MeshBasicMaterial({ color: '#ff5a3c', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), [0, 0, .05], [0, 0, 0], false));
  const api = { grupo: G, poner({ suena = 0, t = 0 } = {}) { led.color.set(suena > .5 ? (Math.sin(t * 14) > 0 ? '#ff3b2f' : '#6e100b') : '#3ddc84'); ondas.forEach((o, i) => { const k = (t * 1.6 + i / 3) % 1; o.visible = suena > .05; o.scale.setScalar(1 + k * .9); o.material.opacity = suena * (1 - k) * .8; }); return api; } };
  return api.poner();
}

/** Maceta chica de barro con planta y gancho para colgar: se lleva en la mano. familia: maceta */
export function crearMacetaColgante() {
  const G = new T.Group(), barro = std('#c4673f', .8), hoja = std('#4f8a3e', .7), flor = std('#e0533f', .5);
  pon(G, new T.LatheGeometry([[0, 0], [.055, 0], [.085, .11], [.095, .12], [.08, .13], [0, .12]].map(([x, y]) => new T.Vector2(x, y)), 28), barro, [0, 0, 0]);
  for (let i = 0; i < 12; i += 1) pon(G, new T.SphereGeometry(.038, 14, 10).scale(1.2, .55, .8), hoja, [(az(i, 1) - .5) * .15, .14 + az(i, 2) * .09, (az(i, 3) - .5) * .13], [az(i, 4), az(i, 5) * 3, az(i, 6) - .5]);
  for (let i = 0; i < 4; i += 1) pon(G, new T.SphereGeometry(.022, 14, 10), flor, [(az(i, 7) - .5) * .14, .19 + az(i, 8) * .07, .03 + az(i, 9) * .05]);
  // dos asas de barro a los lados: la mano cierra sobre la barra vertical
  for (const x of [-.122, .122]) {
    pon(G, new T.CylinderGeometry(.016, .016, .13, 16), barro, [x, .11, 0]);
    for (const y of [.05, .125]) pon(G, new T.CylinderGeometry(.011, .011, Math.abs(x) - .05, 12), barro, [x / 2 + Math.sign(x) * .025, y, 0], [0, 0, PI / 2]);
  }
  return G;
}

/** Pinzas de electricista con mangos rojos: se llevan en la mano. familia: herramienta */
export function crearPinzasMano() {
  const G = new T.Group(), acero = std('#aab3bb', .3, .85), rojo = std('#d9372c', .45);
  for (const s of [-1, 1]) { pon(G, tubo([[s * .012, .0, 0], [s * .045, -.07, 0], [s * .034, -.14, 0]], .014, 20), rojo, [0, 0, 0]); pon(G, caja(.018, .1, .016, .006), acero, [s * .012, .055, 0], [0, 0, s * .1]); }
  pon(G, cil(.018, .018, .024, 20), acero, [0, .005, 0], [PI / 2, 0, 0]);
  const grande = new T.Group(); for (const h of [...G.children]) grande.add(h); grande.scale.setScalar(1.3); G.add(grande);
  return G;
}

/** El olor que se le pone al gas de cocina: hebras verdes que suben de la estufa. poner({ fuerza, t }). familia: olor */
export function crearOlorGas() {
  const o = crearOlor({ ancho: .5, alto: .75 });
  const api = { grupo: o.grupo, poner({ fuerza = 1, t = 0 } = {}) { o.poner(t, { fuerza }); return api; } };
  return api.poner();
}

/** Taller donde se abre el calentador gigante: muro con tablero de herramientas, repisas y piso de cemento. familia: taller */
export function crearTallerFondo() {
  const G = new T.Group(), z = cuarto(G, { pared: '#33436e', zocalo: '#1a2142', piso: '#6b6f80', suelo: 'cemento', fondo: 1.3 }), O = new Obra(M());
  for (const x of [-1.75, 1.75]) {
    O.caja('madera', [.95, 1.0, .05], [x, 1.35, z + .025], '#a9744a');
    for (let i = 0; i < 3; i += 1) { O.cilindro('cromo', .018, .018, .46 - i * .07, [x - .27 + i * .27, 1.62 + i * .06, z + .075], '#c3ccd3'); O.caja('laca', [.07, .17, .035], [x - .27 + i * .27, 1.48 + i * .05, z + .08], ['#d9372c', '#f2b21d', '#2f8c5a'][i]); }
    O.caja('madera', [.95, .06, .3], [x, .82, z + .16], '#7b4f31').caja('laca', [.42, .2, .24], [x - .18, .88, z + .16], '#b3362c').cilindro('laca', .085, .085, .24, [x + .25, .88, z + .16], '#5f86b8');
    for (const s of [-1, 1]) O.caja('madera', [.06, .82, .24], [x + s * .42, 0, z + .14], '#5f3d27');
  }
  G.add(O.cerrar('taller')); return G;
}

/** Las dos llamas de muestra lado a lado: azul bien y amarilla con hollín. poner({ t, hollin }). familia: quemador */
export function crearParQuemadores() {
  const G = new T.Group(), a = crearQuemador(), b = crearQuemador({ amarilla: 1, texto: 'AMARILLA: MAL' });
  a.grupo.position.x = -.31; b.grupo.position.x = .31; G.add(a.grupo, b.grupo);
  const api = { grupo: G, poner({ t = 0, hollin = 1 } = {}) { a.poner({ t }); b.poner({ t, hollin }); return api; } };
  return api.poner();
}

/** Punto invisible al que mira la cámara para encuadrar dos cosas a la vez. familia: utileria */
export function crearFoco() {
  const G = new T.Group(), m = new T.Mesh(new T.SphereGeometry(.06, 8, 6), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); G.add(m); return G;
}
