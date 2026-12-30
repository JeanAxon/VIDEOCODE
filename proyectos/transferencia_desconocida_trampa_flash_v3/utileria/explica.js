// Lo que explica la trampa: la maqueta con el camino del dinero, la cebolla con la que ensaya el llanto y la nota del periódico. En metros, base en y = 0.
import * as T from 'three';
import { Obra } from '@libreria/casa3d/obra.js';
import { crearMateriales } from '@libreria/casa3d/materiales.js';

let MAT; const M = () => (MAT ??= crearMateriales()), PI = Math.PI, v = (x, y, z) => new T.Vector3(x, y, z);
const lienzo = (w, h, f, px = 512) => { const l = document.createElement('canvas'); l.width = px; l.height = Math.round(px * h / w); f(l.getContext('2d'), l.width, l.height); const m = new T.CanvasTexture(l); m.colorSpace = T.SRGBColorSpace; m.anisotropy = 8; return m; };
const plano = (w, h, map, brilla = false) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), brilla ? new T.MeshBasicMaterial({ map, toneMapped: false }) : new T.MeshStandardMaterial({ map, roughness: .85 })); o.receiveShadow = !brilla; return o; };
const letra = (g, t, x, y, n, c, ancho = 1e4, lado = 'center') => { g.textAlign = lado; g.textBaseline = 'middle'; g.fillStyle = c; g.font = `800 ${n}px F`; g.fillText(t, x, y, ancho); };

/**
 * Maqueta del camino del dinero: la casa de la víctima delante, tu puesto en medio y la puerta de él al fondo.
 * poner({ tu: 0..1 (aparece tu puesto), rastro: 0..1 (huellas encendidas), lupa: 0..1 o null, billete: 0..1 o null, cortado: 0..1 (se apagan las huellas entre tú y él) }).
 * Sin `tu`, el camino va directo de la víctima a él; con `tu`, pasa por tu puesto. familia: maqueta
 */
export function crearCamino() {
  const G = new T.Group(), O = new Obra(M()), P = { ella: [-.40, .98], tu: [-.08, .02], el: [.40, -1.12] };
  O.caja('madera', [1.7, .07, 3.3], [0, 0, 0], '#6a4a30').caja('mate', [1.58, .02, 3.18], [0, .065, 0], '#7fa06a');
  const casa = (q, [x, z], c, techo, puerta) => q.en(x, .085, z, 0, (k) => { k.caja('estuco', [.52, .4, .42], [0, 0, 0], c).caja('madera', [.13, .24, .02], [.1, 0, .212], puerta).caja('vidrio', [.12, .12, .015], [-.12, .15, .212], '#ffe3a0'); for (const s of [-1, 1]) k.caja('madera', [.36, .035, .5], [s * .135, .47, 0], techo, { rz: -s * .62 }); });
  casa(O, P.ella, '#e6c9a4', '#b5563f', '#7a4c2a'); casa(O, P.el, '#5a5570', '#2c2a3a', '#8a2f2f');
  for (const [x, z, s] of [[.55, 1.15, 1], [-.6, -.75, 1.1], [-.3, -1.3, .85], [.62, .38, .75]]) O.cilindro('madera', .025, .03, .16 * s, [x, .085, z], '#6d4a2c').bola('hoja', .15 * s, [x, .085 + .26 * s, z], '#4f8a48', [1, 1.05, 1]);
  G.add(O.cerrar('maqueta'));
  // tu puesto, aparte: aparece cuando él lo necesita
  const tuyo = new T.Group(), Q = new Obra(M()); Q.caja('madera', [.54, .2, .24], [0, 0, .05], '#bb9366').caja('madera', [.6, .03, .3], [0, .2, .05], '#d3b083'); for (const s of [-1, 1]) Q.caja('madera', [.03, .5, .03], [s * .26, 0, -.08], '#86633f');
  for (let i = 0; i < 6; i += 1) Q.caja('tela', [.1, .02, .34], [-.25 + i * .1, .5, .02], i % 2 ? '#f4ecdc' : '#d8503a', { rx: .2, r: 0 }); for (let i = 0; i < 9; i += 1) Q.bola('laca', .035, [-.2 + i * .05, .255, .05 + .03 * (i % 2)], ['#e8782a', '#f2c230', '#b7303f'][Math.floor(i / 3)]);
  tuyo.add(Q.cerrar('tuyo')); tuyo.position.set(P.tu[0], .085, P.tu[1]); G.add(tuyo);
  const rotulo = (t, c, [x, z], y, padre = G) => { const w = t.length > 4 ? .8 : .42, k = plano(w, .2, lienzo(w, .2, (g, a, b) => { g.fillStyle = c; g.beginPath(); g.roundRect(0, 0, a, b, 26); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.roundRect(9, 9, a - 18, b - 18, 20); g.stroke(); letra(g, t, a / 2, b * .55, b * .62, '#fff', a - 40); }), true); k.material.transparent = true; k.position.set(x, y, z); k.rotation.x = -.35; padre.add(k); return k; };
  rotulo('LA VÍCTIMA', '#a8452f', P.ella, .86); rotulo('ÉL', '#5b3f8d', P.el, .88); rotulo('TÚ', '#1f5c8a', [0, 0], .74, tuyo);
  const a = v(P.ella[0] + .1, .1, P.ella[1] - .34), b = v(P.el[0] - .02, .1, P.el[1] + .36), c = v(P.tu[0], .1, P.tu[1] + .3), d = v(P.tu[0] + .36, .1, P.tu[1] + .1);
  const directa = new T.QuadraticBezierCurve3(a, v(.1, .1, -.2), b), ida = new T.QuadraticBezierCurve3(a, v(-.1, .1, .55), c), vuelta = new T.QuadraticBezierCurve3(d, v(.5, .1, -.3), b);
  const encendida = new T.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false }), apagada = new T.MeshStandardMaterial({ color: '#55704a', roughness: 1 });
  const huella = (q) => { const o = new T.Mesh(new T.CylinderGeometry(.034, .034, .012, 20), encendida); o.position.copy(q); G.add(o); return o; };
  const D = Array.from({ length: 13 }, (_, i) => huella(directa.getPoint(i / 12))), I = Array.from({ length: 7 }, (_, i) => huella(ida.getPoint(i / 6))), W = Array.from({ length: 7 }, (_, i) => huella(vuelta.getPoint(i / 6)));
  // la lupa de quien investiga
  const lupa = new T.Group(), aro = new T.Mesh(new T.TorusGeometry(.17, .024, 14, 40), new T.MeshStandardMaterial({ color: '#d9dee4', roughness: .25, metalness: .8 })), vidrio = new T.Mesh(new T.CircleGeometry(.16, 36), new T.MeshBasicMaterial({ color: '#cfeaff', transparent: true, opacity: .28, depthWrite: false })), mango = new T.Mesh(new T.CylinderGeometry(.026, .032, .3, 16).translate(0, -.33, 0), new T.MeshStandardMaterial({ color: '#8a2f2f', roughness: .5 })); mango.rotation.z = .6; aro.castShadow = mango.castShadow = true; lupa.add(aro, vidrio, mango); lupa.rotation.x = -.3; G.add(lupa);
  const bill = plano(.34, .16, lienzo(.34, .16, (g, w, h) => { g.fillStyle = '#d6ecd8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2f7d4f'; g.lineWidth = 16; g.strokeRect(14, 14, w - 28, h - 28); letra(g, '$900', w / 2, h * .55, h * .6, '#2f7d4f'); }), true); bill.material.side = T.DoubleSide; bill.rotation.x = -.35; G.add(bill);
  const lugar = (k, tu) => (!tu ? directa.getPoint(k) : k < .5 ? ida.getPoint(k * 2) : vuelta.getPoint(k * 2 - 1));
  const api = { grupo: G, poner({ tu = 0, rastro = 0, lupa: L = null, billete: B = null, cortado = 0 } = {}) {
    const s = tu > .01; tuyo.visible = s; tuyo.scale.setScalar(Math.max(.01, tu)); D.forEach((o, i) => { o.visible = !s; o.material = rastro * 13 > i ? encendida : apagada; }); I.forEach((o, i) => { o.visible = s; o.material = rastro * 14 > i ? encendida : apagada; }); W.forEach((o, i) => { o.visible = s; o.material = rastro * 14 > i + 7 && cortado * 7 <= i ? encendida : apagada; });
    lupa.visible = L !== null; if (L !== null) { const q = lugar(L, s); lupa.position.set(q.x, q.y + .26, q.z + .14); } bill.visible = B !== null; if (B !== null) { const q = lugar(B, s); bill.position.set(q.x, q.y + .2 + .1 * Math.sin(PI * ((B * (s ? 2 : 1)) % 1)), q.z + .06); } return api;
  } };
  return api.poner({ tu: 1, rastro: 1 });
}

/** Media cebolla recién cortada, con sus capas. Origen en el centro; el corte mira a +z. familia: verdura */
export function crearCebolla() {
  const G = new T.Group(), piel = new T.Mesh(new T.SphereGeometry(.052, 32, 20, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: '#7d2a5c', roughness: .4 }));
  const corte = new T.Mesh(new T.CircleGeometry(.052, 40), new T.MeshStandardMaterial({ map: lienzo(1, 1, (g, w) => { g.fillStyle = '#f8eef4'; g.fillRect(0, 0, w, w); for (let i = 1; i < 7; i += 1) { g.strokeStyle = i === 6 ? '#7d2a5c' : '#b0578f'; g.globalAlpha = i === 6 ? 1 : .55; g.lineWidth = i === 6 ? 13 : 2 + (i % 3) * 2; g.beginPath(); for (let k = 0; k <= 60; k += 1) { const a = k * Math.PI / 30, q = i * w * .076 * (1 + (i === 6 ? 0 : .07 * Math.sin(a * 2 + i) + .04 * Math.sin(a * 5 + i * 2))); g.lineTo(w / 2 + q * Math.cos(a) * .94, w / 2 + (i === 6 ? 0 : w * .03) + q * Math.sin(a)); } g.stroke(); g.globalAlpha = 1; } }, 256), roughness: .35 }));
  const raiz = new T.Mesh(new T.ConeGeometry(.017, .055, 14), piel.material); raiz.position.set(0, .068, -.012); for (const o of [piel, corte, raiz]) { o.castShadow = true; G.add(o); } return G;
}

/** Hoja de periódico de pie con la nota de la comerciante. Sin nombre de medio. familia: papel */
export function crearNota() {
  const G = new T.Group(), O = new Obra(M()); O.caja('mate', [.92, 1.24, .014], [0, .5, -.009], '#d9d2c0'); for (const x of [-.34, .34]) O.caja('madera', [.05, 1.72, .04], [x, 0, -.04], '#7a4a2a').caja('madera', [.05, .04, .5], [x, 0, -.04], '#6a3f22'); O.caja('madera', [.98, .04, .07], [0, .46, -.02], '#8f5a34'); G.add(O.cerrar('nota'));
  const p = plano(.9, 1.22, lienzo(.9, 1.22, (g, w, h) => {
    g.fillStyle = '#f3eddd'; g.fillRect(0, 0, w, h); letra(g, 'NOTICIAS', w / 2, h * .06, h * .055, '#2a2622'); g.fillStyle = '#2a2622'; g.fillRect(w * .06, h * .1, w * .88, 6);
    letra(g, 'QUISO DEVOLVER', w / 2, h * .165, h * .07, '#1d1a17', w * .88); letra(g, 'LO AJENO', w / 2, h * .24, h * .07, '#1d1a17', w * .88); letra(g, 'y acabó investigada', w / 2, h * .305, h * .042, '#8a2a24', w * .88);
    g.fillStyle = '#c9b48c'; g.fillRect(w * .1, h * .36, w * .8, h * .33); for (let i = 0; i < 10; i += 1) { g.fillStyle = i % 2 ? '#f4ecdc' : '#c0563f'; g.fillRect(w * (.16 + i * .068), h * .39, w * .068, h * .05); } g.fillStyle = '#8f6a44'; g.fillRect(w * .16, h * .58, w * .68, h * .11);
    const e = (c, x, y, a, b) => { g.fillStyle = c; g.beginPath(); g.ellipse(x * w, y * h, a * w, b * h, 0, 0, 7); g.fill(); }; e('#8d8a90', .5, .5, .085, .065); e('#4a6fae', .5, .6, .13, .05); e('#c98f6b', .5, .508, .06, .045); g.fillStyle = '#8f6a44'; g.fillRect(w * .16, h * .6, w * .68, h * .09); for (let i = 0; i < 9; i += 1) e(['#d9772e', '#e0b93a', '#a8362f'][i % 3], .22 + i * .07, .592, .026, .018);
    g.fillStyle = '#8b8375'; for (const x of [.1, .53]) for (let i = 0; i < 9; i += 1) g.fillRect(w * x, h * (.735 + i * .026), w * (i === 8 ? .22 : .37), h * .009);
  }, 1024)); p.position.set(0, 1.12, .001); G.add(p); return G;
}
