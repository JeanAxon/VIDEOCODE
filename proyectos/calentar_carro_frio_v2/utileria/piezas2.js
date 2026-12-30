import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Obra } from '@libreria/casa3d/obra.js';
import { crearMateriales } from '@libreria/casa3d/materiales.js';

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ss = (a, b, v) => { const k = cl((v - a) / (b - a)); return k * k * (3 - 2 * k); }, V = (...p) => new T.Vector3(...p);
const limpio = (m) => { m.userData.desgaste = 0; return m; }, M = (color, o = {}) => limpio(new T.MeshStandardMaterial({ color, roughness: .55, ...o }));
const ACERO = () => M('#a9b0ba', { metalness: .85, roughness: .32 }), OSCURO = () => M('#3b4049', { metalness: .7, roughness: .42 }), CORTE = () => M('#c9483a', { roughness: .5 });
const pon = (g, geo, mat, [x, y, z] = [0, 0, 0], [a, b, c] = [0, 0, 0]) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(a, b, c); m.castShadow = !mat.transparent; m.receiveShadow = true; g.add(m); return m; };
const caja = (w, h, d, r = .012) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), cil = (a, b, h, n = 40) => new T.CylinderGeometry(a, b, h, n);
function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
const placa = (texto, ancho, alto, fondo, tinta) => { const map = lienzo(512, Math.round(512 * alto / ancho), (x, w, h) => { x.fillStyle = fondo; x.fillRect(0, 0, w, h); x.fillStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = h * .72; do { x.font = `900 ${s}px Montserrat, sans-serif`; s -= 3; } while (x.measureText(texto).width > w * .88); x.fillText(texto, w / 2, h / 2 + 3); }); return new T.Mesh(new T.PlaneGeometry(ancho, alto), limpio(new T.MeshStandardMaterial({ map, roughness: .5 }))); };

/** Medidor redondo del tablero, con aguja. tipo: 'temperatura' (frío a caliente) o 'segundos' (0 a 30). marco: color del carro. familia: medidor */
export function crearRelojTablero({ tipo = 'temperatura', marco = '#27508c', nombre = '', tablero = false } = {}) {
  const g = new T.Group(), temp = tipo === 'temperatura', A0 = temp ? 2.2 : 0, ABRE = temp ? 4.4 : Math.PI;
  pon(g, caja(.62, .62, .12, .1), M(marco, { metalness: .35, roughness: .3 }), [0, .31, -.05]);
  if (tablero) { // el tablero del carro alrededor: llena el cuadro y no flota
    pon(g, caja(2.6, 3.4, .2, .09), M('#2b2622', { roughness: .85 }), [0, .3, -.2]); for (const y of [.86, -.2]) pon(g, caja(2.6, .035, .05, .012), M(marco, { metalness: .4, roughness: .3 }), [0, y, -.09]);
    for (const x of [-.3, .3]) { pon(g, caja(.46, .26, .06, .05), M('#15171b'), [x, 1.08, -.09]); for (let i = 0; i < 4; i += 1) pon(g, caja(.4, .022, .03, .008), OSCURO(), [x, 1.0 + i * .053, -.045], [.4, 0, 0]); }
    for (const [x, c] of [[-.24, '#46c46f'], [0, '#f2b632'], [.24, '#e23a2c']]) pon(g, cil(.045, .05, .05, 32), M(c, { roughness: .3, emissive: c, emissiveIntensity: .15 }), [x, -.38, -.08], [Math.PI / 2, 0, 0]);
  }
  pon(g, new T.TorusGeometry(.255, .026, 20, 72), ACERO(), [0, .31, .02]);
  const map = lienzo(1024, 1024, (x) => {
    x.fillStyle = '#14171d'; x.fillRect(0, 0, 1024, 1024); x.translate(512, 512);
    const en = (k) => (temp ? -A0 : 0) + ABRE * k - Math.PI / 2;
    if (temp) for (const [a, b, c] of [[0, .3, '#3d9bff'], [.3, .72, '#e9edf2'], [.72, 1, '#ff7a2a']]) { x.beginPath(); x.lineWidth = 60; x.strokeStyle = c; x.arc(0, 0, 420, en(a) + .015, en(b) - .015); x.stroke(); }
    else { x.beginPath(); x.lineWidth = 60; x.strokeStyle = '#46c46f'; x.arc(0, 0, 420, en(0), en(1)); x.stroke(); }
    for (let i = 0; i <= (temp ? 10 : 6); i += 1) { const a = en(i / (temp ? 10 : 6)); x.save(); x.rotate(a); x.fillStyle = '#fff'; x.fillRect(320, -6, 56, 12); x.restore(); }
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 96px Montserrat, sans-serif';
    if (temp) { x.fillStyle = '#6db6ff'; x.fillText('FRÍO', -150, 300); x.fillStyle = '#ff9a55'; x.fillText('CALOR', 170, 300); if (nombre) { x.fillStyle = '#fff'; x.font = '900 104px Montserrat, sans-serif'; x.fillText(nombre, 0, -150); } }
    else { x.fillText('0', 0, -230); x.fillText('30', -95, 270); x.font = '800 96px Montserrat, sans-serif'; x.fillText('SEG', -210, 6); }
  });
  pon(g, new T.CircleGeometry(.245, 72), new T.MeshStandardMaterial({ map, roughness: .6, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: .35 }), [0, .31, .022]);
  const aguja = new T.Group(); aguja.position.set(0, .31, .04); g.add(aguja); const roja = M('#ff3b2f', { emissive: '#a01008', emissiveIntensity: .6 });
  pon(aguja, new T.ConeGeometry(.012, .2, 12), roja, [0, .095, 0]); pon(aguja, cil(.03, .034, .03, 28), OSCURO(), [0, 0, 0], [Math.PI / 2, 0, 0]);
  const poner = ({ k = 0, t = 0 } = {}) => { aguja.rotation.z = (temp ? A0 : 0) - ABRE * cl(k) + (temp ? Math.sin(t * 31) * .008 : 0); }; poner(); return { grupo: g, poner };
}

/** Un cilindro de motor abierto por la mitad: computadora con sensor, inyector, pistón y depósito de aceite. familia: corte */
export function crearCilindroAbierto() {
  const g = new T.Group(), R = .3, Y0 = .78, Y1 = 1.55, acero = ACERO(), oscuro = OSCURO(), rojo = CORTE(); acero.side = T.DoubleSide;
  pon(g, new T.CylinderGeometry(R, R, Y1 - Y0, 64, 1, true, Math.PI / 2, Math.PI), acero, [0, (Y0 + Y1) / 2, 0]); // media camisa, abierta hacia el público
  for (const s of [1, -1]) { pon(g, caja(.13, Y1 - Y0, .34, .01), oscuro, [s * (R + .07), (Y0 + Y1) / 2, -.17]); pon(g, caja(.12, Y1 - Y0 - .02, .012, .004), rojo, [s * (R + .07), (Y0 + Y1) / 2, .003]); for (const y of [.95, 1.16, 1.37]) pon(g, caja(.05, .1, .02, .008), M('#2c6fb3', { roughness: .25 }), [s * (R + .07), y, .004]); }
  pon(g, caja(.9, .2, .5, .04), oscuro, [0, Y1 + .1, -.12]); pon(g, caja(.9, .19, .012, .004), rojo, [0, Y1 + .1, .134]);
  const iny = new T.Group(); iny.position.set(-.1, Y1 + .02, .06); iny.rotation.z = .16; g.add(iny); pon(iny, cil(.035, .035, .26, 28), M('#f2b632', { roughness: .35 }), [0, .2, .06]); pon(iny, cil(.02, .012, .1, 24), acero, [0, .03, .06]);
  pon(g, cil(.026, .026, .3, 24), M('#f4f1ea', { roughness: .3 }), [.14, Y1 + .2, .06]); pon(g, cil(.018, .01, .08, 20), acero, [.14, Y1 - .01, .06]);
  const pc = new T.Group(); pc.position.set(.04, 2.0, .02); g.add(pc); pon(pc, caja(.52, .26, .16, .03), M('#20262f', { metalness: .4, roughness: .4 })); for (let i = 0; i < 7; i += 1) pon(pc, caja(.03, .05, .1, .006), M('#d6b04a', { metalness: .8, roughness: .3 }), [-.21 + i * .07, .14, 0]);
  const pant = placa('COMPUTADORA', .42, .1, '#0c1116', '#7ef0a6'); pant.position.set(0, .03, .082); pc.add(pant);
  const cable = (pts, c, r = .012) => pon(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...p))), 40, r, 12), M(c, { roughness: .4 })); cable([[-.2, 1.96, .02], [-.32, 1.95, .05], [-.2, 1.88, .08], [-.17, 1.83, .1]], '#f2b632'); cable([[.28, 1.98, .02], [.5, 1.96, .02], [.55, 1.6, .02], [.5, 1.3, .02]], '#3d9bff');
  const sens = M('#bfe0ff', { emissive: '#2f8cff', emissiveIntensity: 0, roughness: .2 }); pon(g, cil(.05, .05, .1, 28), acero, [.5, 1.26, .02], [0, 0, Math.PI / 2]); pon(g, new T.SphereGeometry(.052, 28, 20), sens, [.56, 1.26, .02]);
  const halo = pon(g, new T.CircleGeometry(.2, 48), new T.MeshBasicMaterial({ color: '#4fa6ff', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, map: lienzo(128, 128, (x) => { const d = x.createRadialGradient(64, 64, 2, 64, 64, 63); d.addColorStop(0, '#fff'); d.addColorStop(1, '#000'); x.fillStyle = d; x.fillRect(0, 0, 128, 128); }) }), [.56, 1.26, .08]);
  const pist = new T.Group(); g.add(pist); pon(pist, cil(R - .008, R - .008, .2, 64), M('#ccd2da', { metalness: .8, roughness: .28 })); for (const y of [.03, .065]) pon(pist, new T.TorusGeometry(R - .006, .006, 10, 72), oscuro, [0, y, 0], [Math.PI / 2, 0, 0]);
  const biela = pon(g, caja(.07, 1, .06, .02), acero); const cig = new T.Group(); cig.position.set(0, .5, 0); g.add(cig); pon(cig, cil(.05, .05, .5, 32), acero, [0, 0, 0], [Math.PI / 2, 0, 0]); pon(cig, caja(.1, .2, .06, .03), oscuro, [0, .05, -.06]); pon(cig, cil(.035, .035, .16, 28), acero, [0, .1, 0], [Math.PI / 2, 0, 0]);
  for (const s of [1, -1]) { pon(g, caja(.05, .78, .5, .02), oscuro, [s * .52, .41, -.12]); pon(g, caja(.048, .76, .012, .004), rojo, [s * .52, .41, .134]); } pon(g, caja(1.09, .06, .5, .02), oscuro, [0, .03, -.12]); pon(g, caja(1.04, .74, .03, .01), M('#565d68', { metalness: .5, roughness: .5 }), [0, .43, -.36]); pon(g, caja(1.09, .058, .012, .004), rojo, [0, .03, .134]);
  const aceite = pon(g, new T.BoxGeometry(.985, 1, .46, 40, 1, 12), new T.MeshPhysicalMaterial({ color: '#3a1f06', roughness: .1, clearcoat: 1, transparent: true, opacity: .96 }), [0, .15, -.12]); const base = aceite.geometry.attributes.position.array.slice(), osc = new T.Color('#3a1d05'), agu = new T.Color('#8a5518');
  const rot = placa('ACEITE', .34, .085, '#14171d', '#f2c14e'); rot.position.set(-.08, .1, .145); g.add(rot);
  const gasolina = new T.MeshPhysicalMaterial({ color: '#ffb21f', emissive: '#c25a00', emissiveIntensity: .45, roughness: .08, clearcoat: 1 }); const perfil = [[0, -.5], [.3, -.42], [.42, -.18], [.36, .1], [.16, .36], [0, .62]].map((p) => new T.Vector2(...p)), gota = new T.LatheGeometry(new T.SplineCurve(perfil).getPoints(24), 28);
  const chorro = Array.from({ length: 90 }, (_, i) => { const m = new T.Mesh(gota, gasolina); m.userData = { f: (i * .618) % 1, a: (i * 2.4) % 6.28, r: Math.sqrt((i * .377) % 1), doble: i % 2 }; g.add(m); return m; });
  const resbalan = [-.17, -.05, .08, .19].map((x, i) => { const m = new T.Mesh(gota, gasolina); m.userData = { x, i }; g.add(m); return m; }), caen = Array.from({ length: 5 }, (_, i) => { const m = new T.Mesh(gota, gasolina); m.userData.i = i; g.add(m); return m; });
  const estela = resbalan.map(() => { const m = new T.Mesh(new T.CylinderGeometry(.003, .027, 1, 20).scale(1, 1, .35), gasolina); g.add(m); return m; }), aro = pon(g, new T.TorusGeometry(.08, .006, 10, 48), gasolina, [0, .3, -.06], [Math.PI / 2, 0, 0]);
  /** t: segundos · giro: vueltas del cigüeñal en radianes · sensor, chorro (1 normal, 2 doble), resbala, cae, mezcla: de 0 a 1 */
  const poner = ({ t = 0, giro = 0, sensor = 0, chorro: ch = 0, resbala = 0, cae = 0, mezcla = 0 } = {}) => {
    const px = Math.sin(giro) * .1, py = .5 + Math.cos(giro) * .1, y = py + Math.sqrt(.52 ** 2 - px ** 2); cig.rotation.z = -giro; pist.position.y = y; biela.scale.y = Math.hypot(px, y - py); biela.position.set(px / 2, (y + py) / 2, .02); biela.rotation.z = Math.atan2(px, y - py);
    sens.emissiveIntensity = sensor * 2.4 * (.85 + .15 * Math.sin(t * 9)); halo.material.opacity = sensor * .8; halo.scale.setScalar(.7 + sensor * .5 + .06 * Math.sin(t * 9)); const techo = Y1 - .03, tapa = y + .1;
    for (const m of chorro) { const q = m.userData, f = (q.f + t * 2.6) % 1, cuanto = q.doble ? cl(ch - 1) : cl(ch), l = f * (techo - tapa - .02), an = (q.doble ? .26 : .13) * f * q.r; m.visible = cuanto > .02; m.position.set(-.11 + f * .05 + Math.cos(q.a) * an, techo - l, .08 + Math.sin(q.a) * an * .6); m.scale.setScalar(.022 * cuanto * (1 - f * .3)); }
    resbalan.forEach((m, k) => { const f = ss(0, 1, cl(resbala * 1.25 - m.userData.i * .07)), Y = techo - .04 - f * (techo - .1 - .82), z = -Math.sqrt(R * R - m.userData.x ** 2) + .02, e = estela[k]; m.visible = resbala > .01 && f < .995; e.visible = false; m.position.set(m.userData.x, Y, z); m.scale.set(.07, .085, .045); const L = Math.min(.2, techo - Y); e.scale.y = Math.max(.01, L); e.position.set(m.userData.x, Y + L / 2 + .012, z - .004); });
    const alto = .24 + .07 * mezcla; caen.forEach((m) => { const i = m.userData.i, f = (t * .95 + i / 5) % 1; m.visible = cae > .05 && i / 5 < cae + .2; m.position.set((i - 2) * .13 + .02, .74 - f * f * (.74 - .06 - alto), .06); m.scale.setScalar(.075); });
    const f0 = (t * .95) % 1; aro.visible = false; aro.position.set(((Math.floor(t * 4.75) * 2) % 5 - 2) * .13, .06 + alto + .004, .04); aro.scale.setScalar(.5 + ((f0 * 5) % 1) * 1.1);
    aceite.scale.y = alto; aceite.position.y = .06 + alto / 2; aceite.material.color.copy(osc).lerp(agu, mezcla); const P = aceite.geometry.attributes.position; for (let i = 0; i < P.count; i += 1) if (base[i * 3 + 1] > 0) P.array[i * 3 + 1] = base[i * 3 + 1] + (Math.sin(base[i * 3] * 14 + t * 5) + Math.sin(base[i * 3 + 2] * 19 - t * 4)) * .012 * (1 + 2 * cae); P.needsUpdate = true; aceite.geometry.computeVertexNormals();
  }; poner(); return { grupo: g, poner };
}

/** Cochera pegada a la cocina, abierta por delante: portón que sube a la izquierda y puerta con vidrio en medio. familia: lugar */
export function crearCocheraCocina() {
  const mats = crearMateriales(), O = new Obra(mats), g = new T.Group(), Z0 = -2.7, Z1 = 1.5, P = Z1 - Z0, zc = (Z0 + Z1) / 2;
  O.losa('estuco', [8, .1, P + 1.6], [-4, -.1, zc + .8], '#9a978f'); O.losa('estuco', [7, .1, P + 6], [-11.5, -.105, zc], '#5d6166'); O.losa('loseta', [4.4, .1, P + 1.6], [2.2, -.1, zc + .8]);
  O.losa('estuco', [8, 2.9, .14], [-4, 0, Z0 - .07], '#b9b6ac'); O.losa('estuco', [4.4, 2.9, .14], [2.2, 0, Z0 - .07], '#f0cf8e'); O.losa('estuco', [.14, 2.9, P], [4.4, 0, zc], '#f0cf8e');
  O.losa('estuco', [.14, 2.9, 2.6], [0, 0, Z0 + 1.3], '#e6dcc4'); O.losa('estuco', [.14, .78, 1.02], [0, 2.12, .41], '#e6dcc4'); O.losa('estuco', [.14, 2.9, .1], [0, 0, .98], '#e6dcc4'); O.losa('estuco', [.14, .5, P], [-8, 2.4, zc], '#b9b6ac');
  O.caja('madera', [.18, 2.14, .06], [0, 0, -.12], '#7a4f30'); O.caja('madera', [.18, 2.14, .06], [0, 0, .94], '#7a4f30'); O.caja('madera', [.18, .06, 1.12], [0, 2.1, .41], '#7a4f30');
  O.caja('madera', [.06, .95, .98], [0, .06, .41], '#a9683c'); O.caja('madera', [.06, .18, .98], [0, 1.9, .41], '#a9683c'); for (const z of [.0, .82]) O.caja('madera', [.06, .92, .16], [0, 1.0, z], '#a9683c'); O.bola('hierro', .035, [-.07, 1.0, .82], '#d8b45a'); O.bola('hierro', .035, [.07, 1.0, .82], '#d8b45a');
  O.caja('madera', [1.7, .05, .34], [-3.2, 1.75, Z0 + .18], '#8a6342'); for (const [x, c, h] of [[-3.8, '#c8452f', .24], [-3.5, '#2f7fb0', .3], [-3.1, '#e0b23c', .2], [-2.7, '#4f8f5a', .27]]) O.cilindro('laca', .09, .09, h, [x, 1.8, Z0 + .18], c);
  O.caja('laca', [2.3, .86, .55], [3.1, 0, Z0 + .3], '#3f7f86'); O.losa('madera', [2.36, .05, .62], [3.1, .86, Z0 + .33], '#a9743f'); O.caja('laca', [2.3, .62, .34], [3.1, 1.75, Z0 + .19], '#3f7f86'); for (let i = 0; i < 4; i += 1) { O.caja('laca', [.53, .72, .02], [2.24 + i * .575, .08, Z0 + .585], '#4c929a'); O.caja('laca', [.53, .54, .02], [2.24 + i * .575, 1.79, Z0 + .37], '#4c929a'); O.bola('hierro', .016, [2.44 + i * .575, .66, Z0 + .605], '#e2c46a'); }
  O.caja('laca', [.62, 1.75, .6], [1.15, 0, Z0 + .33], '#e8ece9'); O.caja('laca', [.58, .5, .02], [1.15, 1.2, Z0 + .64], '#f4f7f4'); O.caja('laca', [.58, 1.1, .02], [1.15, .06, Z0 + .64], '#f4f7f4'); O.cilindro('hierro', .012, .012, .3, [1.38, 1.28, Z0 + .67], '#8d949b'); for (const [x, c] of [[2.4, '#d8553a'], [2.62, '#e8b23c'], [3.7, '#f1ede2']]) O.cilindro('laca', .07, .075, .17, [x, .91, Z0 + .3], c);
  O.caja('laca', [.02, .16, .1], [-.085, 1.2, -.3], '#f4f1ea'); O.cilindro('laca', .028, .028, .02, [-.1, 1.28, -.3], '#37b35a', { rz: Math.PI / 2 }); g.add(O.cerrar('cochera'));
  const vidrio = new T.Mesh(new T.BoxGeometry(.015, .92, .68), new T.MeshPhysicalMaterial({ color: '#cfe6f2', transparent: true, opacity: .16, roughness: .05 })); vidrio.position.set(0, 1.46, .41); g.add(vidrio);
  const hojas = Array.from({ length: 6 }, (_, i) => { const m = new T.Mesh(caja(.07, .4, P - .1, .02), M('#e9e6dd', { roughness: .5 })); m.castShadow = m.receiveShadow = true; m.userData.i = i; g.add(m); return m; });
  /** porton: 0 cerrado, 1 abierto */
  const poner = ({ porton = 0 } = {}) => hojas.forEach((m) => { const s = m.userData.i * .4 + .2 + porton * 2.45, curva = s - 2.4; if (curva <= 0) { m.position.set(-7.95, s, zc); m.rotation.z = 0; } else { m.position.set(-7.95 + curva + .05, 2.55, zc); m.rotation.z = Math.PI / 2; } }); poner(); return { grupo: g, poner };
}

const RUIDO = `float hh(vec3 p){ p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); } float hr(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hh(i), hh(i + vec3(1,0,0)), f.x), mix(hh(i + vec3(0,1,0)), hh(i + vec3(1,1,0)), f.x), f.y), mix(mix(hh(i + vec3(0,0,1)), hh(i + vec3(1,0,1)), f.x), mix(hh(i + vec3(0,1,1)), hh(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
/** Hielo que crece sobre el propio carro: donde: 'parabrisas' | 'llanta'. poner({ cubre: 0..1, limpia: 0..1 }): limpia va de un lado al otro. */
export function crearHieloCarro(carro, { donde = 'parabrisas' } = {}) {
  const raiz = carro.grupo, uniforms = { uCubre: { value: 0 }, uLimpia: { value: 0 }, uLlanta: { value: donde === 'llanta' ? 1 : 0 } }, mat = M('#a8d3f3', { transparent: true, roughness: .22, emissive: '#5fa8e6', emissiveIntensity: .12, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
  mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, uniforms); s.vertexShader = `varying vec3 vH;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vH; uniform float uCubre, uLimpia, uLlanta;\n${RUIDO}`).replace('#include <color_fragment>', `#include <color_fragment>
    float n = hr(vH * 9.) * .5 + hr(vH * 26.) * .32 + hr(vH * 70.) * .18; float borde = uLlanta > .5 ? 0. : 1. - clamp(min((vH.y - .98) / .18, (.8 - abs(vH.z)) / .3), 0., 1.); if (n > uCubre * 1.15 + borde * uCubre * .4 - .05) discard;
    if (uLlanta < .5 && vH.z < mix(-.95, .45, uLimpia) + (hr(vH * 14.) - .5) * .09 && uLimpia > .001) discard; float veta = hr(vH * 9.) * .5 + hr(vH * 30.) * .3 + hr(vH * vec3(8., 60., 8.)) * .2; diffuseColor.rgb *= .62 + .6 * veta; diffuseColor.a *= clamp(.5 + .75 * veta, 0., .97);`); };
  const FINO = 5, enTiras = (h) => { // el vidrio en trozos pequeños, ordenados de un lado al otro: lo ya raspado deja de existir y se ve a través
    const P = h.attributes.position, L = [], v = (i) => V().fromBufferAttribute(P, i); for (let i = 0; i < P.count; i += 3) { const a = v(i), ab = v(i + 1).sub(a).divideScalar(FINO), ac = v(i + 2).sub(a).divideScalar(FINO), q = (r, s) => a.clone().addScaledVector(ab, r).addScaledVector(ac, s); for (let r = 0; r < FINO; r += 1) for (let s = 0; s < FINO - r; s += 1) { L.push([q(r, s), q(r + 1, s), q(r, s + 1)]); if (r + s < FINO - 1) L.push([q(r + 1, s), q(r + 1, s + 1), q(r, s + 1)]); } }
    const z = (t) => Math.max(t[0].z, t[1].z, t[2].z); L.sort((a, b) => z(a) - z(b)); const n = new T.BufferGeometry(); n.setAttribute('position', new T.Float32BufferAttribute(L.flat().flatMap((p) => [p.x, p.y, p.z]), 3)); n.computeVertexNormals(); n.userData.zs = L.map(z); return n; };
  mat.customProgramCacheKey = () => 'hielo_carro'; mat.userData.desgaste = 0; const piezas = []; raiz.updateMatrixWorld(true); const inv = raiz.matrixWorld.clone().invert();
  if (donde === 'llanta') for (const nombre of ['ruedaDer', 'ruedaAtrasDer']) { const e = carro.parte(nombre); e.traverse((o) => { if (o.isMesh) piezas.push([o.parent, o.geometry, o.matrix, 1.012]); }); }
  else raiz.traverse((o) => { if (!o.isMesh || o.material !== carro.materiales.vidrio) return; const G = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, m = inv.clone().multiply(o.matrixWorld), P = G.attributes.position, sal = [], a = V(), b = V(), c = V(); for (let i = 0; i < P.count; i += 3) { a.fromBufferAttribute(P, i).applyMatrix4(m); b.fromBufferAttribute(P, i + 1).applyMatrix4(m); c.fromBufferAttribute(P, i + 2).applyMatrix4(m); const x = (a.x + b.x + c.x) / 3, N = b.clone().sub(a).cross(c.clone().sub(a)).normalize(); if (x > .2 && Math.abs(N.x) > .3 && Math.abs(N.y) > .4) for (const q of [a, b, c]) sal.push(q.x + .006, q.y + .009, q.z); } if (sal.length) { const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(sal, 3)); piezas.push([raiz, enTiras(h), new T.Matrix4(), 1]); } });
  const mallas = piezas.map(([padre, geo, m, e]) => { const q = new T.Mesh(geo, mat); q.applyMatrix4(m); q.scale.multiplyScalar(e); q.castShadow = false; q.receiveShadow = true; q.raycast = () => {}; padre.add(q); return q; });
  const poner = ({ cubre = 0, limpia = 0 } = {}) => { uniforms.uCubre.value = cubre; uniforms.uLimpia.value = limpia; for (const q of mallas) { q.visible = cubre > .001; const zs = q.geometry.userData.zs; if (zs) { const borde = limpia > .001 ? -.95 + 1.4 * limpia - .05 : -9, k = zs.findIndex((z) => z > borde); q.geometry.setDrawRange((k < 0 ? zs.length : k) * 3, Infinity); } } }; poner(); return { grupo: new T.Group(), poner };
}

/** Lluvia helada: rayas finas que caen en una caja de 7 x 4 x 5 metros. familia: efecto */
export function crearLluviaHelada({ n = 420 } = {}) {
  const g = new T.Group(), m = new T.InstancedMesh(new T.CylinderGeometry(.0035, .0035, .2, 5), new T.MeshBasicMaterial({ color: '#dcecf8', transparent: true, opacity: .55, depthWrite: false }), n), X = new T.Matrix4(), Q = new T.Quaternion().setFromEuler(new T.Euler(0, 0, -.13)), U = V(1, 1, 1); m.frustumCulled = false; g.add(m);
  const poner = (t) => { for (let i = 0; i < n; i += 1) { const a = (i * .7548) % 1, b = (i * .5698) % 1, c = (i * .3141) % 1, y = 4 - ((t * 6.5 / 4 + c) % 1) * 4; X.compose(V(a * 7 - 3.5 - y * .13, y, b * 5 - 2.5), Q, U); m.setMatrixAt(i, X); } m.instanceMatrix.needsUpdate = true; }; poner(0); return { grupo: g, poner };
}

/** Bolsa de papel de la panadería; con pan asoman tres barras. familia: objeto */
export function crearBolsaPan({ pan = true } = {}) {
  const g = new T.Group(), papel = M('#c99a63', { roughness: .9, side: T.DoubleSide }), W = .2, H = .27, D = .11, S = new T.Shape(); S.moveTo(-W / 2, -D / 2); S.lineTo(W / 2, -D / 2); S.lineTo(W / 2, D / 2); S.lineTo(-W / 2, D / 2); S.closePath();
  const pts = [], n = 60; for (let j = 0; j <= 14; j += 1) for (let i = 0; i <= n; i += 1) { const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = (Math.abs(c) ** 7 + Math.abs(s) ** 7) ** (-1 / 7), v = j / 14, ar = (Math.sin(a * 5 + v * 9) + Math.sin(a * 11 - v * 14)) * .0025 * v; pts.push(c * k * (W / 2 + ar + v * .006), v * H + (j === 14 ? (i % 4 < 2 ? .006 : -.004) : 0), s * k * (D / 2 + ar)); }
  const idx = []; for (let j = 0; j < 14; j += 1) for (let i = 0; i < n; i += 1) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); geo.setIndex(idx); geo.computeVertexNormals(); pon(g, geo, papel); pon(g, new T.BoxGeometry(W, .004, D), papel, [0, .002, 0]);
  const et = placa('PAN', .11, .055, '#c99a63', '#7a3d17'); et.position.set(0, .13, D / 2 + .008); g.add(et);
  if (pan) [[-.055, .1, .12], [.005, .14, -.04], [.06, .08, -.16]].forEach(([x, alto, giro], i) => { const b = new T.Group(); b.position.set(x, H + alto - .13, (i - 1) * .015); b.rotation.z = giro; g.add(b); pon(b, new T.CapsuleGeometry(.031, .3, 10, 24), M('#b5672a', { roughness: .9 })); for (let k = 0; k < 5; k += 1) for (const q of [1, -1]) { const c = pon(b, new T.SphereGeometry(.02, 18, 12), M('#f6e2b8', { roughness: .95 }), [0, -.05 + k * .052, q * .0225], [0, 0, .75]); c.scale.set(1.25, .3, .5); } });
  return g;
}

/** Foto antigua de papel, con un carro de hace décadas y su dueño. familia: objeto */
export function crearFotoCarro() {
  const g = new T.Group(), map = lienzo(768, 600, (x, w, h) => { x.fillStyle = '#f3ead2'; x.fillRect(0, 0, w, h); const c = x.createLinearGradient(0, 40, 0, 540); c.addColorStop(0, '#d9bd8c'); c.addColorStop(1, '#a87f4e'); x.fillStyle = c; x.fillRect(40, 40, 688, 500); x.fillStyle = '#8c6a42'; x.fillRect(40, 400, 688, 140); x.fillStyle = '#c7a570'; for (const [a, b, s] of [[70, 150, 150], [560, 120, 140]]) x.fillRect(a, b, s, 260); x.fillStyle = '#5a3a20';
    x.beginPath(); x.moveTo(150, 440); x.quadraticCurveTo(140, 350, 220, 340); x.lineTo(270, 335); x.quadraticCurveTo(310, 250, 390, 250); x.lineTo(460, 250); x.quadraticCurveTo(520, 255, 545, 335); x.quadraticCurveTo(640, 340, 640, 440); x.closePath(); x.fill(); x.fillStyle = '#e6d2a4'; x.beginPath(); x.moveTo(300, 332); x.quadraticCurveTo(330, 272, 385, 270); x.lineTo(405, 270); x.lineTo(405, 332); x.closePath(); x.fill(); x.beginPath(); x.moveTo(420, 270); x.lineTo(455, 270); x.quadraticCurveTo(495, 275, 515, 332); x.lineTo(420, 332); x.closePath(); x.fill();
    for (const X of [240, 555]) { x.fillStyle = '#2c1c0e'; x.beginPath(); x.arc(X, 440, 50, 0, 7); x.fill(); x.fillStyle = '#d9c79c'; x.beginPath(); x.arc(X, 440, 24, 0, 7); x.fill(); } x.fillStyle = '#3d2814'; x.beginPath(); x.arc(115, 268, 26, 0, 7); x.fill(); x.fillRect(90, 298, 50, 110); x.fillRect(92, 400, 20, 80); x.fillRect(118, 400, 20, 80); });
  pon(g, caja(.2, .156, .004, .002), M('#f3ead2')); pon(g, new T.PlaneGeometry(.2, .156), new T.MeshStandardMaterial({ map, roughness: .5 }), [0, 0, .0026]); return g;
}

/** Varilla para medir el aceite, con aro naranja y una gota colgando en la punta. poner({ gota: 0..1 }). familia: herramienta */
export function crearVarillaAceite() {
  const g = new T.Group(), aceite = new T.MeshPhysicalMaterial({ color: '#d9a441', roughness: .06, clearcoat: 1, transparent: true, opacity: .92 }); pon(g, new T.TorusGeometry(.026, .007, 14, 36), M('#ff7a1f', { roughness: .4 }), [0, .03, 0]); pon(g, cil(.008, .008, .03, 16), M('#ff7a1f'), [0, -.008, 0]); pon(g, caja(.012, .42, .004, .0015), ACERO(), [0, -.23, 0]); pon(g, caja(.016, .13, .009, .004), aceite, [0, -.375, 0]);
  const gota = pon(g, new T.LatheGeometry([[0, -.5], [.3, -.42], [.42, -.18], [.36, .1], [.16, .36], [0, .62]].map((p) => new T.Vector2(...p)), 24), aceite); const poner = ({ gota: k = 0 } = {}) => { const f = k % 1, cae = ss(.45, 1, f); gota.position.set(0, -.455 - cae * cae * .75, 0); gota.scale.setScalar(.055 * ss(0, .4, f)); }; poner(); return { grupo: g, poner };
}

/** Cuchara sopera de metal; el mango queda en el origen. familia: utensilio */
export function crearCucharaMetal() { const g = new T.Group(), m = ACERO(); pon(g, caja(.012, .13, .004, .0018), m, [0, .02, 0]); const c = pon(g, new T.SphereGeometry(.024, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), m, [0, .105, 0], [-Math.PI / 2, 0, 0]); c.scale.set(.8, .4, 1.25); m.side = T.DoubleSide; return g; }

/** Broche del cinturón: la lengüeta entra en su hebilla. poner({ entra: 0..1 }). familia: objeto */
export function crearBroche({ asiento = false } = {}) {
  const g = new T.Group(), negro = M('#23262c', { roughness: .45 }), cinta = M('#2f343d', { roughness: .95 }); pon(g, caja(.13, .15, .05, .016), negro, [0, .1, 0]); pon(g, caja(.085, .05, .02, .008), M('#e23a2c', { roughness: .35, emissive: '#5a0a04', emissiveIntensity: .5 }), [0, .135, .02]); pon(g, caja(.095, .012, .03, .004), M('#08090b'), [0, .176, 0]); pon(g, caja(.095, .1, .008, .002), cinta, [0, -.02, 0]);
  if (asiento) { const piel = M('#8b5f43', { roughness: .8 }); for (let i = -3; i <= 3; i += 1) pon(g, caja(.33, 2.4, .16, .06), piel, [i * .335, .2, -.16]); }
  const len = new T.Group(); g.add(len); pon(len, caja(.072, .075, .005, .002), ACERO(), [0, 0, 0]); pon(len, caja(.12, .045, .016, .006), negro, [0, .052, 0]); pon(len, caja(.1, .5, .006, .002), cinta, [.02, .31, -.004], [0, 0, -.08]); const poner = ({ entra = 0 } = {}) => { const k = ss(0, 1, entra); len.position.set((1 - k) * .05, .175 + (1 - k) * .17, 0); len.rotation.z = (1 - k) * -.28; }; poner(); return { grupo: g, poner };
}

/** Manual del carro, todavía en su plástico, con polvo encima. familia: objeto */
export function crearManualNuevo() { const g = new T.Group(), map = lienzo(480, 640, (x) => { x.fillStyle = '#1d4a86'; x.fillRect(0, 0, 480, 640); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '900 92px Montserrat, sans-serif'; x.fillText('MANUAL', 240, 190); x.fillStyle = '#f2c14e'; x.font = '900 58px Montserrat, sans-serif'; x.fillText('DE TU CARRO', 240, 275); x.fillStyle = '#e9eef5'; x.beginPath(); x.moveTo(80, 470); x.quadraticCurveTo(90, 420, 150, 415); x.quadraticCurveTo(180, 365, 240, 365); x.quadraticCurveTo(310, 365, 335, 415); x.quadraticCurveTo(400, 420, 400, 470); x.closePath(); x.fill(); x.fillStyle = '#10263f'; for (const X of [150, 330]) { x.beginPath(); x.arc(X, 472, 34, 0, 7); x.fill(); } });
  pon(g, caja(.17, .23, .026, .004), M('#f4efe2', { roughness: .9 }), [.002, 0, 0]); pon(g, new T.PlaneGeometry(.172, .232), new T.MeshStandardMaterial({ map, roughness: .4 }), [0, 0, .0135]); pon(g, caja(.19, .25, .034, .01), new T.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .05, roughness: .08, clearcoat: 1 })); return g; }

/** Tazón de cereal con leche. familia: plato */
export function crearTazon() { const g = new T.Group(); pon(g, new T.LatheGeometry([[0, 0], [.04, 0], [.045, .008], [.075, .045], [.085, .07], [.08, .07], [.07, .046], [.04, .014], [0, .012]].map((p) => new T.Vector2(...p)), 48), M('#3f86c4', { roughness: .25, side: T.DoubleSide })); pon(g, cil(.075, .072, .006, 40), M('#fbf7ec', { roughness: .3 }), [0, .055, 0]); for (let i = 0; i < 16; i += 1) { const a = i * 2.4, r = .062 * Math.sqrt((i + .5) / 16); pon(g, new T.TorusGeometry(.0085, .0042, 8, 16), M(i % 3 ? '#d99a3d' : '#d8553a'), [Math.cos(a) * r, .06, Math.sin(a) * r], [1.3 + (i % 3) * .2, i, 0]); } return g; }

/** Entrada para carros en un día gris: asfalto mojado, barda de ladrillo y seto. familia: lugar */
export function crearEntradaGris() {
  const O = new Obra(crearMateriales()), g = new T.Group(); O.losa('estuco', [40, .1, 26], [-4, -.23, 3], '#565e66'); O.losa('estuco', [13, 1.9, .2], [-14.7, -.1, -4.2], '#a4694f'); O.losa('estuco', [13.2, .1, .34], [-14.7, 1.8, -4.2], '#d5cdbd');
  for (let i = 0; i < 9; i += 1) O.bola('tela', .55 + .1 * (i % 3), [-20.4 + i * 1.35, 2.0, -4.7], i % 2 ? '#55734f' : '#4a6846'); O.losa('estuco', [8.2, .35, .3], [-4, 2.86, -2.7], '#8f5a41'); O.losa('estuco', [4.6, .35, .3], [2.2, 2.86, -2.7], '#8f5a41'); g.add(O.cerrar('entrada')); return { grupo: g };
}

/** Taza alta de café con el asa a la derecha: la mano agarra el asa. familia: utensilio */
export function crearTazaAlta({ color = '#f4efe4' } = {}) {
  const g = new T.Group(), m = M(color, { roughness: .28, side: T.DoubleSide }); pon(g, new T.LatheGeometry([[0, 0], [.036, 0], [.04, .006], [.042, .06], [.043, .138], [.0385, .138], [.038, .012], [0, .01]].map((p) => new T.Vector2(...p)), 48), m, [-.026, 0, 0]);
  pon(g, new T.TorusGeometry(.036, .007, 14, 36, Math.PI * 1.24), m, [.022, .072, 0], [0, 0, -Math.PI * .62]); pon(g, cil(.038, .038, .004, 36), M('#4a2a16', { roughness: .15 }), [-.026, .122, 0]); return g;
}

/** Viste de carro antiguo a un sedán: faros redondos, parrilla y defensas cromadas, calaveras redondas y tapones con cara blanca. familia: auto */
export function crearVestidoAntiguo(carro, { color = '#d9c79a' } = {}) {
  const raiz = carro.grupo, cromo = M('#e6e9ee', { metalness: .95, roughness: .14 }), negro = M('#15171b', { roughness: .6 }), pintura = M(color, { roughness: .3 }), blanco = M('#f4f0e4', { roughness: .8 }), luz = M('#fff3cf', { emissive: '#ffe2a0', emissiveIntensity: .7, roughness: .2 }), rojo = M('#c4161c', { emissive: '#7a0508', emissiveIntensity: .5, roughness: .2 });
  for (const m of [cromo, negro, pintura, blanco, luz, rojo]) m.userData.desgaste = 0;
  raiz.updateMatrixWorld(true); const inv = raiz.matrixWorld.clone().invert(), g = new T.Group(), caja3 = (o) => { const b = new T.Box3(), v = V(); o.traverse((q) => { if (!q.isMesh || !q.geometry?.attributes.position) return; const P = q.geometry.attributes.position, m = inv.clone().multiply(q.matrixWorld); for (let i = 0; i < P.count; i += 1) b.expandByPoint(v.fromBufferAttribute(P, i).applyMatrix4(m)); }); return b; };
  const H = Math.PI / 2, rayo = new T.Raycaster(), planchas = []; raiz.traverse((o) => { if (o.isMesh && o.visible && o.geometry?.attributes.position && !o.material.transparent) planchas.push(o); });
  const toca = (d, y, z) => { const a = V(d * 6, y, z).applyMatrix4(raiz.matrixWorld), b = V(0, y, z).applyMatrix4(raiz.matrixWorld); rayo.set(a, b.sub(a).normalize()); const h = rayo.intersectObjects(planchas, false)[0]; return h ? h.point.applyMatrix4(inv).x : d * 2.2; }; // dónde empieza la carrocería a esa altura
  for (const s of [1, -1]) { // faros saltones y calaveras, cada uno sobre su trozo de carrocería
    const f = toca(1, .66, s * .66), a = toca(-1, .74, s * .66); pon(g, cil(.165, .19, .4, 40), pintura, [f - .12, .66, s * .66], [0, 0, -H]); pon(g, new T.TorusGeometry(.158, .024, 16, 48), cromo, [f + .08, .66, s * .66], [0, H, 0]); pon(g, new T.SphereGeometry(.15, 32, 20).scale(.38, 1, 1), luz, [f + .075, .66, s * .66]);
    pon(g, cil(.09, .09, .14, 32), rojo, [a - .02, .74, s * .66], [0, 0, H]); pon(g, new T.TorusGeometry(.092, .016, 14, 40), cromo, [a - .09, .74, s * .66], [0, H, 0]); }
  const f = toca(1, .62, 0), a = toca(-1, .74, 0); pon(g, caja(.12, .3, .9, .05), negro, [f, .62, 0]); for (let i = 0; i < 12; i += 1) pon(g, caja(.03, .28, .022, .008), cromo, [f + .07, .62, -.385 + i * .07]); for (const y of [.47, .77]) pon(g, caja(.05, .03, .92, .012), cromo, [f + .07, y, 0]);
  for (const [d, x] of [[1, toca(1, .36, 0) + .06], [-1, toca(-1, .4, 0) - .06]]) { const pts = [-.9, -.6, -.3, 0, .3, .6, .9].map((z) => V(Math.abs(z) > .8 ? x - d * .22 : Math.abs(z) > .5 ? x - d * .05 : x, .38, z)); pon(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, .062, 18), cromo); for (const z of [-.34, .34]) pon(g, caja(.07, .22, .07, .03), cromo, [x + d * .04, .4, z]); }
  for (const n of ['ruedaDer', 'ruedaAtrasDer', 'ruedaIzq', 'ruedaAtrasIzq']) { let e; try { e = carro.parte(n); } catch { e = null; } if (!e) continue; const b = caja3(e), c = b.getCenter(V()), s = Math.sign(c.z), z = s > 0 ? b.max.z : b.min.z, r = (b.max.y - b.min.y) / 2; pon(g, new T.RingGeometry(r * .62, r * .8, 56), blanco, [c.x, c.y, z + s * .004], [0, s > 0 ? 0 : Math.PI, 0]); const t = pon(g, new T.SphereGeometry(r * .62, 40, 20).scale(1, 1, .16), cromo, [c.x, c.y, z - s * .012]); t.castShadow = false; }
  raiz.add(g); return { grupo: new T.Group() };
}
