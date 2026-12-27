// Edad Media: catapulta, castillo y corona. Vienen de directo_catapulta, con más detalle.
import * as T from 'three';
import { cvt, glow, lerp, mat, mesh } from '../motor/web/formas.js';
import { azar, barniz, bola, caja, cil, enMetros, madera, sillares, superficie, tela, torno, tubo } from '../motor/web/detalle.js';

const hierro = () => mat({ color: 0x4a4c52, metalness: .85, roughness: .5 });
/** Piedra irregular, tallada a golpes. */
function piedraTosca(radio, padre, pos) {
  const g = new T.IcosahedronGeometry(radio, 3), p = g.attributes.position, r = azar(5), planos = [...Array(16)].map(() => new T.Vector3(r() - .5, r() - .5, r() - .5).normalize()), v = new T.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const n of planos) { const d = v.dot(n) - radio * .84; if (d > 0) v.addScaledVector(n, -d * .92); } p.setXYZ(i, v.x, v.y * .94, v.z); }
  g.computeVertexNormals(); return mesh(g, mat({ color: 0x918d87, roughness: 1, flatShading: true }), pos, padre);
}
/** Rueda de radios con llanta y cubo de hierro; eje en z. */
function rueda(radio, claro, fe, padre, pos) {
  const g = new T.Group(); g.position.set(...pos); padre.add(g);
  const ga = torno([[.72, -.034], [.74, -.04], [.985, -.04], [.985, .04], [.74, .04], [.72, .034], [.72, -.034]].map(([a, b]) => [a * radio, b]), claro, g, { suave: false }); ga.rotation.x = Math.PI / 2; // aro de madera
  const ll = new T.CylinderGeometry(radio, radio, .08, 56, 1, true); ll.rotateX(Math.PI / 2); mesh(ll, mat({ color: 0x4a4c52, metalness: .85, roughness: .5, side: T.DoubleSide }), null, g);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, s = caja(radio * .72, .036, .04, claro, [Math.cos(a) * radio * .4, Math.sin(a) * radio * .4, 0], g, .009); s.rotation.z = a; const c = bola(.0085, fe, [Math.cos(a + .39) * radio * .84, Math.sin(a + .39) * radio * .84, .042], g); c.scale.z = .6; }
  for (const [r, l, m] of [[.062, .13, claro], [.066, .03, fe], [.03, .17, fe]]) cil(r, l, m, null, g).rotation.x = Math.PI / 2;
  return g;
}
/** Catapulta de madera con ruedas de radios, herrajes y torno; lanza hacia +x. poner(q): 0 cargada, 1 disparada; `piedra.visible = false` al soltarla; `cuerda` muestra las madejas (de directo_catapulta). */
export function crearCatapulta({ cuerda = true, tiro = 0 } = {}) {
  const g = new T.Group(), m = madera(0x9a6533, { relieve: .003 }), mv = madera(0x9a6533, { alta: true, relieve: .003, semilla: 8 }), o = madera(0x64401f, { relieve: .003, semilla: 5 }), fe = hierro(), cano = mat({ color: 0x3a1a0c, roughness: .8 }), soga = mat({ color: 0xc9a468, roughness: .95 });
  const perno = (x, y, z, s) => { const p = cil(.026, .02, fe, [x, y, z], g); p.rotation.x = Math.PI / 2; bola(.014, fe, [x, y, z + s * .012], g); };
  for (const s of [-1, 1]) {
    caja(1.95, .17, .13, m, [0, 0, s * .42], g, .018);
    for (const x of [-.7, .7]) rueda(.25, m, fe, g, [x, -.04, s * .56]);
    caja(.15, .98, .12, mv, [.25, .55, s * .39], g, .018);
    // tornapuntas, placas y pernos
    const t = caja(.72, .09, .085, m, [.56, .37, s * .39], g, .015); t.rotation.z = -.93; const t2 = caja(.5, .08, .075, m, [.06, .27, s * .47], g, .015); t2.rotation.z = .87;
    caja(.2, .13, .02, fe, [.25, .1, s * .492], g, .006); caja(.19, .11, .02, fe, [.25, .93, s * .457], g, .006);
    for (const x of [.18, .32]) { perno(x, .1, s * .505, s); perno(x, .93, s * .47, s); } for (const x of [-.88, .88]) perno(x, .02, s * .488, s);
    const anillo = mesh(new T.TorusGeometry(.13, .032, 12, 36), fe, [.05, .2, s * .345], g); anillo.visible = cuerda;
  }
  for (const x of [-.7, .7]) cil(.035, 1.16, fe, [x, -.04, 0], g).rotation.x = Math.PI / 2;
  for (const x of [-.86, .86]) caja(.14, .13, .8, o, [x, .02, 0], g, .018);
  // tope acolchado con correas
  caja(.19, .2, 1.02, o, [.27, 1.03, 0], g, .025); const cuero = barniz(0x6d2f1c, { clearcoat: .3, roughness: .6 }); caja(.11, .2, .5, cuero, [.165, 1.03, 0], g, .05); for (const z of [-.19, 0, .19]) caja(.27, .235, .035, mat({ color: 0x2e1a12, roughness: .7 }), [.25, 1.03, z], g, .015);
  // torno trasero con soga y manivelas
  cil(.05, .98, o, [-.62, .17, 0], g).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { caja(.13, .2, .07, mv, [-.62, .15, s * .42], g, .015); for (const a of [.4, 1.97]) { const p = cil(.017, .34, m, [-.62, .17, s * .52], g); p.rotation.z = a; } }
  for (let i = 0; i < 9; i++) mesh(new T.TorusGeometry(.058, .012, 8, 28), soga, [-.62, .17, -.1 + i * .025], g);
  const brazo = new T.Group(); brazo.position.set(.05, .2, 0); g.add(brazo);
  { const v = mesh(new T.BoxGeometry(1.5, .13, .16, 12, 1, 1), m, [.7, 0, 0], brazo), p = v.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 - .28 * (p.getX(i) + .75) / 1.5; p.setY(i, p.getY(i) * k); p.setZ(i, p.getZ(i) * k); } v.geometry.computeVertexNormals(); }
  for (const x of [.32, .62, 1.3]) { const k = 1 - .28 * (x + .05) / 1.5; caja(.045, .14 * k, .172 * k, fe, [x, 0, 0], brazo, .006); }
  for (let i = 0; i < 6; i++) { const t = mesh(new T.TorusGeometry(.074, .012, 8, 24), soga, [.94 + i * .024, 0, 0], brazo); t.rotation.y = Math.PI / 2; }
  // cuchara: se abre hacia arriba cuando está cargada
  const cz = new T.Group(); cz.position.set(1.62, -.14, 0); cz.rotation.x = Math.PI; brazo.add(cz);
  torno([[0, -.255], [.1, -.24], [.19, -.18], [.25, -.08], [.265, 0], [.255, .015], [.235, .005], [.215, -.07], [.16, -.15], [.08, -.2], [0, -.21]], madera(0x7a4d26, { relieve: .002 }), cz); mesh(new T.TorusGeometry(.262, .013, 8, 48), fe, [0, -.025, 0], cz).rotation.x = Math.PI / 2;
  const piedra = piedraTosca(.205, brazo, [1.62, -.17, 0]);
  const madejas = new T.Group(); g.add(madejas); madejas.visible = cuerda;
  { const pts = []; for (let i = 0; i <= 150; i++) { const q = i / 150, a = q * 6.2832 * 11; pts.push([.05 + .105 * Math.cos(a), .2 + .105 * Math.sin(a), -.32 + .64 * q]); } mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), 700, .024, 8), cano, null, madejas); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.2832; tubo([[.05 + .07 * Math.cos(a), .2 + .07 * Math.sin(a), -.33], [.05 + .09 * Math.cos(a + 1), .2 + .09 * Math.sin(a + 1), 0], [.05 + .07 * Math.cos(a + 2), .2 + .07 * Math.sin(a + 2), .33]], .026, cano, madejas); } }
  const poner = (q) => { brazo.rotation.z = lerp(2.85, 1.62, q); };
  poner(0); const grupo = enMetros(g, 1.2); poner(tiro);
  return { grupo, poner, brazo, piedra, cuerda: madejas };
}
/** Tejas en hileras para un tejado cónico. */
function tejas(color) {
  const r = azar(3), t = cvt(1024, 512, (x) => { x.fillStyle = '#5a1f16'; x.fillRect(0, 0, 1024, 512); for (let f = 0; f < 12; f++) for (let i = -1; i < 25; i++) { const c = new T.Color(color).multiplyScalar(.72 + r() * .55); x.fillStyle = c.getStyle(); x.beginPath(); x.roundRect(i * 42.67 + (f % 2) * 21, f * 43 - 14, 40, 54, [0, 0, 18, 18]); x.fill(); x.strokeStyle = 'rgba(40,10,5,.55)'; x.lineWidth = 3; x.stroke(); } });
  t.wrapS = T.RepeatWrapping; return mat({ map: t, bumpMap: t, bumpScale: .05, roughness: .85 });
}
/** Castillo de sillares con dos torres almenadas, portón con herrajes, antorchas, soldados asomados y bandera al viento, blanca si se rinden. ondear(t) mueve la tela (de directo_catapulta). */
export function crearCastillo({ soldados = true, bandera = 0xffffff } = {}) {
  const c = new T.Group(), piedra = 0xc4bbaa, muro = sillares(piedra, 1.6, .95, { relieve: .05 }), torre = sillares(piedra, 2, 1.55, { relieve: .05, semilla: 9 }), corona = sillares(0xb5ab99, 2.2, .25, { relieve: .04 }), liso = sillares(piedra, .24, .2, { relieve: .03 }), clara = mat({ color: 0xd4ccbd, roughness: .9 }), tejado = tejas(0xc04a35), negro = mat({ color: 0x17120f, roughness: 1 }), fe = hierro(), ve = madera(0x6b4423, { alta: true, relieve: .02 }), osc = madera(0x4a2f1a, { relieve: .02 });
  mesh(new T.BoxGeometry(5, 3, 2), muro, [0, 0, 0], c); caja(5.1, .22, 2.12, clara, [0, 1.42, 0], c, .05); caja(5.1, .28, 2.2, clara, [0, -1.38, 0], c, .06);
  for (const x of [-1.98, -1.32, -.66, 0, .66, 1.32, 1.98]) { caja(.44, .52, .3, liso, [x, 1.76, -.86], c, .03); caja(.5, .08, .36, clara, [x, 2.04, -.86], c, .02); }
  for (const x of [-.95, -.6, .6, .95]) { caja(.27, .52, .3, liso, [x, 1.76, .86], c, .03); caja(.32, .08, .36, clara, [x, 2.04, .86], c, .02); } // huecos para los soldados
  for (const s of [-1, 1]) {
    const x = s * 2.8; cil(1, 5, torre, [x, 1, 0], c, .93); cil(1.1, .3, clara, [x, -1.37, 0], c, 1.03);
    cil(.93, .2, clara, [x, 3.32, 0], c, 1.12); cil(1.12, .3, corona, [x, 3.55, 0], c);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, b = caja(.3, .3, .2, liso, [x + Math.cos(a) * 1.03, 3.84, Math.sin(a) * 1.03], c, .025); b.rotation.y = -a + Math.PI / 2; }
    cil(.8, .55, torre, [x, 3.9, 0], c); mesh(new T.ConeGeometry(1.24, 1.95, 56), tejado, [x, 5.1, 0], c); mesh(new T.TorusGeometry(1.235, .045, 10, 64), mat({ color: 0x7a2c20 }), [x, 4.13, 0], c).rotation.x = Math.PI / 2; cil(.03, .5, fe, [x, 6.2, 0], c); bola(.085, mat({ color: 0xffc52e, metalness: 1, roughness: .3 }), [x, 6.12, 0], c);
    const banderin = new T.Shape(); banderin.moveTo(0, .13); banderin.lineTo(.5, 0); banderin.lineTo(0, -.13); mesh(new T.ShapeGeometry(banderin), mat({ color: 0xd8382c, side: T.DoubleSide }), [x + .03, 6.33, 0], c);
    // ventanas con arco y saeteras
    const arco = (an, al, m, z, y) => { const f = new T.Shape(); f.moveTo(-an, -al); f.lineTo(an, -al); f.lineTo(an, al * .4); f.absarc(0, al * .4, an, 0, Math.PI); f.closePath(); return mesh(new T.ExtrudeGeometry(f, { depth: .12, bevelEnabled: false, curveSegments: 16 }), m, [x, y, z], c); };
    arco(.27, .37, clara, .87, 2.1); arco(.19, .3, negro, .885, 2.1); caja(.035, .7, .04, fe, [x, 2.13, 1.01], c, .008); caja(.38, .035, .04, fe, [x, 2.12, 1.01], c, .008); caja(.66, .09, .2, clara, [x, 1.69, .98], c, .02);
    caja(.1, .66, .1, negro, [x, .3, .945], c, .02); caja(.32, .09, .1, negro, [x, .32, .945], c, .02);
    // antorcha
    caja(.07, .34, .07, osc, [s * 1.05, .3, 1.12], c, .015).rotation.x = .35; torno([[.05, 0], [.09, .06], [.1, .12]], mat({ color: 0x4a4c52, metalness: .85, roughness: .5, side: T.DoubleSide }), c).position.set(s * 1.05, .42, 1.18);
    for (const [e, col] of [[1, 0xff7a1a], [.6, 0xffd94a]]) { const f = mesh(new T.ConeGeometry(.08 * e, .3 * e, 16), new T.MeshBasicMaterial({ color: col }), [s * 1.05, .64 - (1 - e) * .06, 1.18 + (1 - e) * .09], c, false); f.name = 'llama'; } glow([s * 1.05, .64, 1.3], 0xff8a2a, .9, c, .5);
  }
  // portón con dovelas, tablas, herrajes y escalón
  const hoja = (an, al, m, z, fondo) => { const f = new T.Shape(); f.moveTo(-an, -1.5); f.lineTo(an, -1.5); f.lineTo(an, al); f.absarc(0, al, an, 0, Math.PI); f.closePath(); return mesh(new T.ExtrudeGeometry(f, { depth: fondo, bevelEnabled: false, curveSegments: 28 }), m, [0, 0, z], c); };
  hoja(.62, -.28, negro, .98, .06);
  for (let i = 0; i < 11; i++) { const a = (i + .5) / 11 * Math.PI, d = caja(.24, .185, .24, i === 5 ? clara : liso, [Math.cos(a) * .72, -.28 + Math.sin(a) * .72, 1.05], c, .025); d.rotation.z = a; }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) caja(i % 2 ? .22 : .3, .29, .24, liso, [s * .73, -1.36 + i * .3, 1.05], c, .025);
  for (let i = 0; i < 7; i++) { const x = -.51 + i * .17, h = 1.22 + Math.sqrt(Math.max(0, .6 ** 2 - (Math.abs(x) + .06) ** 2)); caja(.16, h, .07, ve, [x, -1.5 + h / 2, 1.07], c, .012); }
  for (const y of [-1.15, -.45]) { caja(1.16, .09, .035, fe, [0, y, 1.115], c, .01); for (let i = 0; i < 7; i++) bola(.025, fe, [-.51 + i * .17, y, 1.135], c); }
  mesh(new T.TorusGeometry(.085, .018, 10, 28), mat({ color: 0xd8b04a, metalness: 1, roughness: .35 }), [.14, -.83, 1.13], c); caja(1.75, .12, .5, clara, [0, -1.46, 1.35], c, .03);
  const tropa = soldados ? [-1.5, 0, 1.5].map((x, k) => {
    const g = new T.Group(); g.position.set(x, 2.02, .66); c.add(g); const piel = mat({ color: [0xc98a63, 0xe0a57c, 0x9a6242][k], roughness: .7 }), acero = mat({ color: 0xa3adba, metalness: .9, roughness: .3, side: T.DoubleSide });
    bola(.36, piel, [0, 0, 0], g, [.95, 1.05, .95]); bola(.075, piel, [0, -.03, .35], g, [.8, 1, 1]);
    torno([[.375, .06], [.37, .18], [.31, .34], [.17, .5], [.02, .62]], acero, g); torno([[.37, .05], [.4, .06], [.4, .1], [.37, .12]], acero, g); caja(.07, .24, .04, acero, [0, .03, .385], g, .015); bola(.04, acero, [0, .64, 0], g);
    for (const s of [-1, 1]) { bola(.062, mat({ color: 0xffffff, roughness: .3 }), [s * .135, .01, .295], g, [1, 1.1, .6]); bola(.034, negro, [s * .13, .005, .33], g, [1, 1, .6]); const ce = caja(.12, .026, .03, mat({ color: 0x2a160c }), [s * .14, .1, .325], g, .01); ce.rotation.z = -s * .35; }
    bola(.075, mat({ color: 0x3a1010 }), [0, -.2, .285], g, [.85, 1.1, .5]);
    bola(.4, tela([0x9c2f2a, 0x2f5a9c, 0x9c2f2a][k], { rep: 8, relieve: .01 }), [0, -.6, -.03], g, [1.05, .8, .7]);
    cil(.026, 1.7, osc, [.45, .1, .05], g); const punta = mesh(new T.ConeGeometry(.07, .26, 4), acero, [.45, 1.06, .05], g); punta.scale.z = .4;
    return g;
  }) : [];
  let mastil = null, ondear = () => {};
  if (bandera !== null && bandera !== false) {
    mastil = new T.Group(); mastil.position.set(0, 3, -.2); c.add(mastil); cil(.05, 3.1, osc, [0, .05, 0], mastil); bola(.09, mat({ color: 0xffc52e, metalness: 1, roughness: .3 }), [0, 1.64, 0], mastil);
    const f = (t) => (u, v) => [.05 + u * 1.42, 1.5 - v * .92 - .07 * u * u + .03 * Math.sin(u * 7 - t * 5), u * .16 * Math.sin(u * 7.5 - t * 5 + v * .8)], geo = superficie(40, 14, f(0)); mesh(geo, tela(bandera, { rep: 24, relieve: .004, emissive: bandera, emissiveIntensity: .08 }), null, mastil); ondear = (t) => geo.poner(f(t));
  }
  return { grupo: enMetros(c, 1.6), soldados: tropa, bandera: mastil, ondear };
}
/** Corona de rey, dorada, con puntas, perlas y gemas talladas; la cabeza entra por debajo. `forro`: un color de terciopelo para llenarla cuando no la lleva nadie (de directo_catapulta). */
export function crearCorona({ color = 0xffc52e, gema = 0xd2203a, forro = null } = {}) {
  const g = new T.Group(), N = 8, oro = mat({ color, metalness: 1, roughness: .22, side: T.DoubleSide }), perla = barniz(0xfff6ea, { roughness: .2 });
  const alto = (a) => { const q = Math.abs(((a / 6.28318 * N) % 1) - .5) * 2; return .26 + .36 * (1 - q) ** 1.55; }; // punta a mitad de cada tramo
  const R = (y) => .56 + .13 * y;
  for (const d of [0, -.022]) mesh(superficie(N * 24, 12, (u, v) => { const a = u * 6.28318, y = alto(a) * v, r = R(y) + d + .012 * Math.sin(v * 3.14); return [r * Math.cos(a), y, r * Math.sin(a)]; }, { cerrada: true, reves: d === 0 }), oro, null, g);
  tubo([...Array(N * 16)].map((_, i) => { const a = i / (N * 16) * 6.28318, y = alto(a); return [(R(y) - .011) * Math.cos(a), y, (R(y) - .011) * Math.sin(a)]; }), .0145, oro, g, true);
  for (const [y, r] of [[.015, .022], [.19, .014]]) mesh(new T.TorusGeometry(R(y) + .004, r, 12, 96), oro, [0, y, 0], g).rotation.x = Math.PI / 2;
  for (let i = 0; i < 64; i++) { const a = i / 64 * 6.28318; bola(.0135, oro, [(R(.19) + .02) * Math.cos(a), .215, (R(.19) + .02) * Math.sin(a)], g); }
  const talla = (rad, col, a, y, sal) => {
    const e = new T.Group(); e.position.set((R(y) + sal) * Math.cos(a), y, (R(y) + sal) * Math.sin(a)); e.rotation.y = -a + Math.PI / 2; g.add(e);
    const j = mesh(new T.CylinderGeometry(rad * .55, rad, rad * .55, 8), barniz(col, { flatShading: true, roughness: .08, emissive: col, emissiveIntensity: .18 }), null, e); j.rotation.x = Math.PI / 2; j.scale.z = 1.2;
    const m = mesh(new T.TorusGeometry(rad * 1.04, rad * .17, 10, 32), oro, [0, 0, -rad * .2], e); m.scale.y = 1.2; for (let i = 0; i < 4; i++) { const q = i * 1.5708 + .785; bola(rad * .15, oro, [Math.cos(q) * rad * .95, Math.sin(q) * rad * 1.1, rad * .1], e); }
  };
  for (let i = 0; i < N; i++) { const a = (i + .5) / N * 6.28318, b = i / N * 6.28318; talla(.056, gema, a, .105, .02); talla(.034, 0x2f8fe0, b, .105, .018); talla(.03, 0x2fb36a, a, .34, .02); bola(.043, perla, [(R(.62) - .011) * Math.cos(a), .65, (R(.62) - .011) * Math.sin(a)], g); }
  if (forro) mesh(new T.SphereGeometry(.555, 40, 20, 0, 6.2832, 0, 1.5708), tela(forro, { rep: 30, relieve: .0006 }), [0, .03, 0], g).scale.y = .8;
  return enMetros(g, .16);
}
