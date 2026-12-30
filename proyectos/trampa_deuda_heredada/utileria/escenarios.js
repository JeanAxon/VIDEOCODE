// Lugares y piezas de esta historia: el porche con la línea roja, la mecedora de él, el peñasco de la deuda, la póliza,
// lo que él dejó, el baúl de la herencia y la ventanilla de la aseguradora. En metros, apoyadas en y = 0, de frente a +z.
import * as T from 'three';
import { Obra } from '@libreria/casa3d/obra.js';
import { crearMateriales } from '@libreria/casa3d/materiales.js';

let MAT; const M = () => (MAT ??= crearMateriales()), PI = Math.PI, LETRA = 'system-ui, "Segoe UI", Roboto, sans-serif';
const c01 = (x) => Math.min(1, Math.max(0, x));
/** Dibujo plano: `f(g, w, h)` sobre un lienzo. */
function dibujo(padre, w, h, [x, y, z], f, { brilla = false, px = 768, rz = 0, ry = 0, rx = 0, doble = false } = {}) {
  const l = document.createElement('canvas'); l.width = px; l.height = Math.round(px * h / w); f(l.getContext('2d'), l.width, l.height);
  const map = new T.CanvasTexture(l); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  const mat = brilla ? new T.MeshBasicMaterial({ map, toneMapped: false, transparent: true }) : new T.MeshStandardMaterial({ map, roughness: .85, transparent: true, alphaTest: .05 });
  if (doble) mat.side = T.DoubleSide;
  const o = new T.Mesh(new T.PlaneGeometry(w, h), mat); o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); o.receiveShadow = !brilla; padre.add(o); return o;
}
const letra = (g, t, x, y, n, c, ancho = 1e4) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.font = `800 ${n}px ${LETRA}`; g.fillText(t, x, y, ancho); };
const liso = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const mate = (c, r = .8, m = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const malla = (padre, geo, mat, [x, y, z] = [0, 0, 0]) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; padre.add(o); return o; };

/** Porche de casa de pueblo: tablas, puerta, ventana encendida, postes, macetas y la línea roja pintada en el piso. familia: fachada */
export function crearPorche({ linea = true } = {}) {
  const G = new T.Group(), O = new Obra(M()), z = -1.55;
  O.losa('duela', [6.4, .12, 3.0], [0, -.12, -.1], '#a9784e').caja('madera', [6.4, .1, .08], [0, -.14, 1.42], '#6d482c');
  O.losa('estuco', [6.4, 3.3, .1], [0, 0, z - .05], '#d99a6c').caja('madera', [6.4, .16, .03], [0, 0, z + .015], '#7a4a2e');
  // puerta con marco, tableros y pomo
  O.caja('madera', [1.12, 2.2, .05], [-.98, 0, z + .025], '#f1e3c8').caja('madera', [.94, 2.08, .05], [-.98, 0, z + .06], '#2f6e6a');
  for (const [y, h] of [[.18, .62], [.92, .42], [1.46, .48]]) O.caja('madera', [.66, h, .025], [-.98, y, z + .09], '#3a827d');
  O.bola('cromo', .034, [-.62, 1.03, z + .12], '#d9b25a');
  // ventana con luz cálida
  O.caja('madera', [1.06, 1.06, .06], [.98, .95, z + .03], '#f1e3c8');
  for (const s of [-1, 1]) O.caja('madera', [.2, 1.06, .04], [.98 + s * .66, .95, z + .05], '#2f6e6a');
  O.caja('madera', [1.2, .06, .14], [.98, .89, z + .09], '#f1e3c8').caja('mate', [.5, .12, .14], [.98, .95, z + .12], '#a8552f');
  for (let i = 0; i < 9; i += 1) O.bola('hoja', .055, [.78 + i * .05, 1.1 + .02 * (i % 2), z + .13], '#5d8f3f').bola('mate', .028, [.79 + i * .05, 1.14 + .025 * ((i + 1) % 2), z + .16], i % 2 ? '#d9435a' : '#f0b23a');
  // postes, viga y escalón
  for (const s of [-1, 1]) O.caja('madera', [.12, 2.75, .12], [s * 1.72, 0, .9], '#f1e3c8').caja('madera', [.2, .1, .2], [s * 1.72, 0, .9], '#c9b391');
  O.caja('madera', [3.7, .14, .14], [0, 2.75, .9], '#f1e3c8').caja('madera', [6.4, .1, .5], [0, 3.0, z + .25], '#9b4a32');
  O.caja('madera', [1.4, .1, .34], [0, -.24, 1.62], '#8a5c39');
  // macetas
  for (const [x, q, k] of [[-1.55, -1.2, 1], [1.55, -1.2, .85], [1.6, .55, .7]]) {
    O.torno('loza', [[.02, 0], [.11 * k, 0], [.16 * k, .26 * k], [.14 * k, .28 * k]], [x, 0, q], '#b4603a');
    for (let i = 0; i < 14; i += 1) O.bola('hoja', .07 * k, [x + .1 * k * Math.cos(i * 2.4), .3 * k + .02 * i * k, q + .09 * k * Math.sin(i * 2.4)], i % 3 ? '#4f8a3e' : '#6fae45', [1, .8, 1]);
  }
  G.add(O.cerrar('porche'));
  const foco = new T.Mesh(new T.PlaneGeometry(.9, .9), new T.MeshBasicMaterial({ color: new T.Color('#ffd58f').multiplyScalar(1.15), toneMapped: false })); foco.position.set(.98, 1.48, z + .066); G.add(foco);
  const R = new Obra(M()); R.caja('madera', [.05, .9, .02], [.98, 1.03, z + .08], '#f1e3c8').caja('madera', [.9, .05, .02], [.98, 1.46, z + .08], '#f1e3c8'); G.add(R.cerrar('reja'));
  // el patio de enfrente
  const P = new Obra(M()); P.losa('cemento', [16, .05, 8], [0, -.3, 5.4], '#b99a72');
  for (let i = 0; i < 6; i += 1) P.caja('loseta', [.9, .03, .42], [(i % 2) * .08 - .04, -.26, 2.1 + i * .55], '#cdb89a');
  for (let i = 0; i < 40; i += 1) P.bola('hoja', .1, [(i % 2 ? 1 : -1) * (1.3 + (i % 5) * .28), -.22, 1.7 + (i % 8) * .42], '#7d9a48', [1, .7, 1]);
  G.add(P.cerrar('patio'));
  if (linea) {
    const roja = new T.MeshStandardMaterial({ color: '#e0202a', roughness: .5, emissive: '#7a0d12', emissiveIntensity: .7 });
    malla(G, new T.BoxGeometry(.075, .012, 2.85), roja, [0, .006, -.1]);
  }
  return G;
}

/** Peñasco con el letrero DEUDA. poner({ talla: 0..1 }) lo desinfla hasta desaparecer; poner({ rueda: 0..1 }) lo ladea. familia: roca */
export function crearPenasco({ texto = 'DEUDA', monto = '$48 000', radio = .34 } = {}) {
  const G = new T.Group(), cuerpo = new T.Group(); G.add(cuerpo);
  const geo = new T.IcosahedronGeometry(radio, 3), p = geo.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i += 1) {
    v.fromBufferAttribute(p, i); const k = 1 + .13 * Math.sin(v.x * 17 + 1.3) * Math.sin(v.y * 13 + .4) + .09 * Math.sin(v.z * 23 + v.x * 9) + .05 * Math.sin(v.y * 41);
    v.multiplyScalar(k); v.y = Math.max(v.y * .9, -radio * .72); p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const roca = new T.MeshStandardMaterial({ color: '#6f6a72', roughness: .95 });
  malla(cuerpo, geo, roca, [0, radio * .72, 0]);
  dibujo(cuerpo, radio * 1.55, radio * .98, [0, radio * .76, radio * 1.17], (g, w, h) => {
    liso(g, 0, 0, w, h, '#fbf0d6'); g.strokeStyle = '#b1141c'; g.lineWidth = w * .035; g.strokeRect(w * .03, w * .03, w * .94, h - w * .06);
    letra(g, texto, w / 2, h * .36, h * .37, '#b1141c', w * .86); letra(g, monto, w / 2, h * .74, h * .27, '#2a2228', w * .84);
  });
  const api = {
    grupo: G,
    poner({ talla = 1, rueda = 0 } = {}) { const k = c01(talla); cuerpo.scale.setScalar(Math.max(.001, k)); cuerpo.visible = k > .02; cuerpo.rotation.z = -rueda * .35; return api; },
  };
  return api;
}

/** Mecedora vacía con el sombrero de él. poner({ mece: -1..1 }). familia: silla */
export function crearMecedora({ sombrero = true } = {}) {
  const G = new T.Group(), m = new T.Group(); G.add(m); const O = new Obra(M()), c = '#8a4f2c';
  for (const s of [-1, 1]) {
    O.tubo('madera', [[s * .27, .14, -.46], [s * .27, .035, -.2], [s * .27, .02, .08], [s * .27, .07, .42]], .022, c);
    O.caja('madera', [.045, .46, .045], [s * .27, .03, .2], c).caja('madera', [.05, 1.08, .05], [s * .27, .04, -.22], c, { rx: -.07 });
    O.caja('madera', [.07, .035, .5], [s * .29, .66, -.01], c).caja('madera', [.035, .2, .035], [s * .29, .47, .2], c);
  }
  O.caja('madera', [.6, .045, .5], [0, .45, 0], '#9b5c35').caja('madera', [.56, .09, .04], [0, 1.0, -.27], c).caja('madera', [.56, .06, .035], [0, .62, -.245], c);
  for (let i = -2; i <= 2; i += 1) O.caja('madera', [.055, .38, .022], [i * .1, .66, -.258], '#a2643a', { rx: -.05 });
  O.mullido('tela', [.5, .07, .42], [0, .495, .01], '#b9466a');
  m.add(O.cerrar('mecedora'));
  if (sombrero) {
    const S = new Obra(M()); S.cilindro('tela', .19, .19, .018, [0, .565, .03], '#caa368').torno('tela', [[.108, 0], [.11, .07], [.088, .115], [.03, .12], [.001, .118]], [0, .578, .03], '#c49b5e').cilindro('tela', .113, .113, .032, [0, .586, .03], '#3a2a22');
    m.add(S.cerrar('sombrero'));
  }
  const api = { grupo: G, poner({ mece = 0 } = {}) { m.rotation.x = mece * .09; return api; } };
  return api;
}

/** Mesita redonda con mantel, para apoyar el frasco. alto .72. familia: mesa */
export function crearMesita() {
  const G = new T.Group(), O = new Obra(M());
  O.cilindro('madera', .24, .24, .035, [0, .7, 0], '#a86b3f').cilindro('madera', .028, .035, .7, [0, 0, 0], '#7a4a2a').cilindro('madera', .17, .17, .03, [0, 0, 0], '#7a4a2a');
  O.cilindro('tela', .255, .245, .014, [0, .735, 0], '#f4ead6'); G.add(O.cerrar('mesita')); return G;
}

/** Póliza de seguro de vida ligada al crédito; poner({ sella: 0..1 }) estampa CUBIERTO. Se sostiene de frente. familia: papel */
export function crearPoliza() {
  const G = new T.Group();
  const O = new Obra(M()); O.caja('mate', [.32, .42, .008], [0, 0, -.006], '#f7f3e6'); G.add(O.cerrar('poliza'));
  dibujo(G, .31, .41, [0, .21, 0], (g, w, h) => {
    liso(g, 0, 0, w, h, '#f7f3e6'); liso(g, 0, 0, w, h * .2, '#0f7d48'); letra(g, 'SEGURO DE VIDA', w / 2, h * .075, h * .062, '#fff', w * .9); letra(g, 'del crédito', w / 2, h * .15, h * .048, '#d8f3dc', w * .8);
    g.fillStyle = '#0f9d58'; g.beginPath(); g.moveTo(w * .5, h * .25); g.lineTo(w * .7, h * .3); g.quadraticCurveTo(w * .69, h * .5, w * .5, h * .57); g.quadraticCurveTo(w * .31, h * .5, w * .3, h * .3); g.closePath(); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = w * .03; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * .42, h * .39); g.lineTo(w * .48, h * .45); g.lineTo(w * .6, h * .34); g.stroke();
    letra(g, 'PAGA EL SALDO', w / 2, h * .66, h * .068, '#14351f', w * .9); for (let i = 0; i < 5; i += 1) liso(g, w * .12, h * (.73 + i * .045), w * (i === 4 ? .45 : .76), h * .012, '#9aa59c');
  });
  const sello = new T.Group(); sello.position.set(0, .13, .012); G.add(sello);
  dibujo(sello, .27, .095, [0, 0, 0], (g, w, h) => { liso(g, 0, 0, w, h, '#ffffff'); g.strokeStyle = '#b1141c'; g.lineWidth = h * .11; g.strokeRect(h * .07, h * .07, w - h * .14, h * .86); letra(g, 'CUBIERTO', w / 2, h * .54, h * .6, '#b1141c', w * .86); }, { rz: .16 });
  const api = { grupo: G, poner({ sella = 0 } = {}) { sello.visible = sella > .02; sello.scale.setScalar(sella > .02 ? 1 + 1.2 * (1 - c01(sella)) : 1); return api; } };
  return api.poner();
}

/** Contrato de crédito con las dos firmas; poner({ marca: 0..1 }) rodea la firma del aval. familia: papel */
export function crearContratoAval({ quien = 'AVAL: TÚ' } = {}) {
  const G = new T.Group();
  const O = new Obra(M()); O.caja('mate', [.34, .44, .008], [0, 0, -.006], '#f7f3e6'); G.add(O.cerrar('contrato'));
  dibujo(G, .33, .43, [0, .22, 0], (g, w, h) => {
    liso(g, 0, 0, w, h, '#f7f3e6'); letra(g, 'CRÉDITO', w / 2, h * .1, h * .1, '#1d3a8a', w * .9);
    for (let i = 0; i < 6; i += 1) liso(g, w * .1, h * (.2 + i * .05), w * (i === 5 ? .5 : .8), h * .012, '#9aa0ad');
    g.strokeStyle = '#1b2a55'; g.lineWidth = w * .012; for (const y of [.6, .83]) { g.beginPath(); for (let i = 0; i < 40; i += 1) { const x = w * (.18 + i * .016), k = h * y + Math.sin(i * .9) * h * .022 * Math.sin(i * .13 + 1); i ? g.lineTo(x, k) : g.moveTo(x, k); } g.stroke(); liso(g, w * .14, h * (y + .035), w * .72, h * .006, '#555'); }
    letra(g, 'ÉL', w / 2, h * .675, h * .055, '#333'); letra(g, quien, w / 2, h * .915, h * .07, '#b1141c', w * .9);
  });
  const aro = new T.Mesh(new T.TorusGeometry(.15, .011, 10, 60), new T.MeshBasicMaterial({ color: '#e0202a', toneMapped: false })); aro.position.set(0, .075, .014); aro.scale.set(1, .46, 1); G.add(aro);
  const api = { grupo: G, poner({ marca = 0 } = {}) { aro.visible = marca > .02; const k = marca > .02 ? 1 + .6 * (1 - c01(marca)) : 1; aro.scale.set(k, .46 * k, 1); return api; } };
  return api.poner();
}

/** Reloj de arena grande; poner({ cae: 0..1 }). familia: reloj */
export function crearRelojArena({ alto = .62 } = {}) {
  const G = new T.Group(), k = alto / .62, O = new Obra(M());
  O.cilindro('madera', .19 * k, .19 * k, .045 * k, [0, 0, 0], '#7a4a2a').cilindro('madera', .19 * k, .19 * k, .045 * k, [0, .575 * k, 0], '#7a4a2a');
  for (let i = 0; i < 3; i += 1) O.cilindro('madera', .014 * k, .014 * k, .53 * k, [.165 * k * Math.cos(i * PI * 2 / 3 + .5), .045 * k, .165 * k * Math.sin(i * PI * 2 / 3 + .5)], '#9b5c35');
  G.add(O.cerrar('reloj'));
  const vidrio = new T.MeshStandardMaterial({ color: '#cfeaf2', roughness: .08, transparent: true, opacity: .28, depthWrite: false, side: T.DoubleSide });
  const perfil = [[.13, .045], [.135, .1], [.11, .19], [.02, .29], [.014, .31], [.02, .33], [.11, .43], [.135, .52], [.13, .575]].map(([x, y]) => new T.Vector2(x * k, y * k));
  const arena = mate('#e8b04a', .9);
  const abajo = malla(G, new T.ConeGeometry(.115 * k, .16 * k, 32).translate(0, .08 * k, 0), arena, [0, .05 * k, 0]);
  const arriba = malla(G, new T.ConeGeometry(.115 * k, .16 * k, 32).rotateX(PI).translate(0, .08 * k, 0), arena, [0, .315 * k, 0]);
  const hilo = malla(G, new T.CylinderGeometry(.006 * k, .006 * k, .25 * k, 8), arena, [0, .19 * k, 0]);
  const v = new T.Mesh(new T.LatheGeometry(perfil, 48), vidrio); v.renderOrder = 3; G.add(v);
  const api = { grupo: G, poner({ cae = 0 } = {}) { const q = c01(cae); arriba.scale.setScalar(Math.max(.05, 1 - q * .95)); abajo.scale.set(1, Math.max(.08, q), 1); hilo.visible = q > .01 && q < .98; return api; } };
  return api.poner();
}

/** Caja de madera con lo que él dejó: casita, reloj, herramientas. La tapa sirve de apoyo a .46. familia: caja */
export function crearLoQueDejo({ texto = 'LO QUE ÉL DEJÓ' } = {}) {
  const G = new T.Group(), O = new Obra(M());
  O.caja('madera', [.8, .42, .56], [0, 0, 0], '#b07b48').caja('madera', [.84, .045, .6], [0, .42, 0], '#8a5c39');
  for (const s of [-1, 1]) O.caja('madera', [.05, .43, .04], [s * .37, 0, .27], '#7a4a2a').caja('hierro', [.02, .1, .2], [s * .41, .2, 0], '#3b3f46');
  G.add(O.cerrar('caja'));
  dibujo(G, .66, .19, [0, .23, .292], (g, w, h) => { liso(g, 0, 0, w, h, '#fbf0d6'); g.strokeStyle = '#5a3a22'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); letra(g, texto, w / 2, h * .54, h * .44, '#3a2416', w * .9); });
  const C = new Obra(M());
  C.caja('estuco', [.22, .15, .18], [-.55, 0, .12], '#efe0c2'); C.caja('madera', [.16, .04, .21], [-.605, .165, .12], '#b4502f', { rz: .62 }).caja('madera', [.16, .04, .21], [-.495, .165, .12], '#b4502f', { rz: -.62 }).caja('madera', [.05, .09, .012], [-.55, 0, .215], '#5a3a22');
  C.cilindro('cromo', .065, .065, .035, [.55, 0, .14], '#d9b25a').cilindro('loza', .05, .05, .008, [.55, .036, .14], '#fbf7ea');
  C.caja('madera', [.3, .04, .05], [.56, 0, .3], '#8a5c39', { giro: .5 }).caja('hierro', [.07, .07, .13], [.68, 0, .235], '#5a5f68', { giro: .5 });
  G.add(C.cerrar('cosas_de_el'));
  return G;
}

/** Baúl de la herencia: poner({ abre: 0..1, sale: 0..1 }) levanta la tapa y saca una casita chica y una piedra enorme. familia: caja */
export function crearBaulHerencia() {
  const G = new T.Group(), O = new Obra(M());
  O.caja('madera', [.82, .38, .48], [0, 0, 0], '#8a4f2c').caja('madera', [.74, .04, .4], [0, .38, 0], '#2c1a10');
  for (const x of [-.3, 0, .3]) O.caja('hierro', [.045, .39, .49], [x, 0, 0], '#4a4f58');
  G.add(O.cerrar('baul'));
  dibujo(G, .6, .17, [0, .19, .25], (g, w, h) => { liso(g, 0, 0, w, h, '#f1dfae'); g.strokeStyle = '#5a3a22'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); letra(g, 'HERENCIA', w / 2, h * .54, h * .6, '#4a2c14', w * .9); });
  const bisagra = new T.Group(); bisagra.position.set(0, .41, -.24); G.add(bisagra);
  const L = new Obra(M()); L.caja('madera', [.84, .07, .5], [0, 0, .25], '#9b5c35'); for (const x of [-.3, 0, .3]) L.caja('hierro', [.047, .076, .51], [x, 0, .25], '#4a4f58'); bisagra.add(L.cerrar('tapa'));
  const casa = new T.Group(); G.add(casa);
  const C = new Obra(M()); C.caja('estuco', [.17, .12, .14], [0, 0, 0], '#efe0c2').caja('madera', [.125, .032, .17], [-.042, .128, 0], '#b4502f', { rz: .62 }).caja('madera', [.125, .032, .17], [.042, .128, 0], '#b4502f', { rz: -.62 }).caja('madera', [.04, .07, .01], [0, 0, .072], '#5a3a22'); casa.add(C.cerrar('casita'));
  const piedra = crearPenasco({ texto: 'DEUDAS', monto: 'más grandes', radio: .27 }); G.add(piedra.grupo);
  const api = {
    grupo: G,
    poner({ abre = 0, sale = 0 } = {}) {
      bisagra.rotation.x = -c01(abre) * 1.9;
      const s = c01(sale), a = c01(s * 2), b = c01(s * 2 - .8);
      casa.visible = s > .02; casa.position.set(-.25 - .24 * a, .4 * (1 - a) + .3 * Math.sin(PI * a), .05 + .25 * a);
      piedra.grupo.visible = b > .02; piedra.grupo.position.set(.14 + .38 * b, .4 * (1 - b) + .35 * Math.sin(PI * b), .02 + .25 * b); piedra.poner({ talla: .35 + .65 * b });
      return api;
    },
  };
  return api.poner();
}

/** Dos anillos de boda enormes entrelazados, en un cojín sobre pedestal (apoyo .7). familia: adorno */
export function crearAnillos() {
  const G = new T.Group(), oro = mate('#e8bc4a', .28, .85), O = new Obra(M());
  O.cilindro('madera', .15, .19, .62, [0, 0, 0], '#7a4a2a').mullido('tela', [.52, .11, .34], [0, .62, 0], '#7d2948'); G.add(O.cerrar('cojin'));
  const a = malla(G, new T.TorusGeometry(.13, .026, 20, 60), oro, [-.075, .855, 0]); a.rotation.y = .42;
  const b = malla(G, new T.TorusGeometry(.13, .026, 20, 60), oro, [.075, .855, .02]); b.rotation.y = -.42;
  return G;
}

/** Ventanilla de la aseguradora: mostrador, vidrio bajo y letrero. Quien atiende va detrás (z < 0). familia: mostrador */
export function crearVentanilla({ texto = 'ASEGURADORA' } = {}) {
  const G = new T.Group(), O = new Obra(M());
  O.losa('loseta', [8, .05, 7], [0, -.05, .8], '#d8d2c4').losa('estuco', [8, 3.4, .1], [0, 0, -1.6], '#7fa9a2').caja('madera', [8, .14, .03], [0, 0, -1.53], '#3d5a55');
  O.caja('madera', [1.5, .86, .4], [0, 0, 0], '#9a6a44').caja('laca', [1.62, .05, .52], [0, .86, .02], '#e9e4d8');
  for (let i = 0; i < 6; i += 1) O.caja('madera', [.2, .7, .02], [-.6 + i * .24, .08, .205], '#8a5c39');
  for (const s of [-1, 1]) O.caja('cromo', [.035, 1.3, .035], [s * .76, .91, -.14], '#b9c1c8').caja('mate', [.5, .1, .06], [s * 1.3, 1.5, -1.5], '#e9e4d8').caja('mate', [.5, .1, .06], [s * 1.3, 1.9, -1.5], '#e9e4d8');
  G.add(O.cerrar('ventanilla'));
  dibujo(G, 1.5, .3, [0, 2.28, -.12], (g, w, h) => { liso(g, 0, 0, w, h, '#14433a'); g.strokeStyle = '#f3ead2'; g.lineWidth = 8; g.strokeRect(12, 12, w - 24, h - 24); letra(g, texto, w / 2, h * .54, h * .54, '#f3ead2', w * .9); }, { px: 1024 });
  return G;
}

/** Cartel que se sostiene o flota: un número grande y dos palabras. familia: cartel */
export function crearCartelCaso({ n = '1', texto = 'AVAL', color = '#b1141c', poste = 0 } = {}) {
  const G = new T.Group();
  const O = new Obra(M()); O.caja('madera', [.62, .3, .03], [0, 0, -.018], '#7a4a2a');
  if (poste) O.caja('madera', [.05, poste, .03], [0, -poste, -.035], '#7a4a2a').cilindro('madera', .14, .14, .03, [0, -poste, -.035], '#7a4a2a'); G.add(O.cerrar('cartel'));
  dibujo(G, .59, .27, [0, .15, 0], (g, w, h) => {
    liso(g, 0, 0, w, h, '#fbf0d6'); g.fillStyle = color; g.beginPath(); g.arc(h * .52, h * .5, h * .38, 0, 7); g.fill(); letra(g, n, h * .52, h * .53, h * .52, '#fff'); letra(g, texto, (w + h) / 2, h * .53, h * .34, '#2a2228', w - h - 24);
  });
  return G;
}
