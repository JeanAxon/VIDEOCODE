// Catapulta: aldea, banco de carpintero y manual de ingeniería irónico. «Tú» es él; la esposa es ella.
// segundo(parte) · tamaño · ángulo · movimiento · qué pasa
// 1a medio frente golpe: el vecino se lleva la gallina / 1b primer -20 acercar: él indignado
// 2a dos frente: ella propone hablar / 2b primer 18 golpe: él levanta los puños
// 3a detalle 20 grúa: cuchara sobre tronco / 3b medio -15 orbitar: él salta (golpea la palanca)
// 4a amplio el-10 grúa: la piedra sube / 4b primer golpe: le cae en la cabeza
// 5a detalle -25 acercar: catapulta sin cuerda / 5b medio 15: él se encoge de hombros
// 6a primer él la mira / 6b primer ella, acercar lento
// 7a primer ella -12: tijeras, se queda calva / 7b medio ella 20: brazos cruzados
// 8a detalle catapulta con cuerda / 8b amplio el-12: catapulta enorme
// 9a amplio castillo con bandera blanca / 9b primer él con corona
// 10a medio él: rechaza / 10b detalle: la gallina ofrecida / 10c primer: tira la cuerda
// 11a amplio: piedra hacia atrás / 11b casa que se derrumba
// 12a medio vecino con gallina / 12b primer él orgulloso
// 13 dos: cierre con pregunta
const VIDEO = {
  fondo: 0x8cc4ee, ambiente: [0xcfe6ff, 0x6a5232], principal: 0xfff0d2, contraluz: [0x9fd4ff, 0xffb060],
  ella: { cloth: 0x7fd0b0 }, el: { cloth: 0xb8e070, must: 1 },
};

const O3 = {};
const madera = () => mat({ color: 0x8a5a2e, roughness: .75 });
const madera2 = () => mat({ color: 0x5c3a1c, roughness: .8 });
const piedraM = () => mat({ color: 0x8d8a86, roughness: .95, flatShading: true });
const caja = (ancho, alto, fondo, m, pos, padre) => mesh(new T.BoxGeometry(ancho, alto, fondo), m, pos, padre);
const bola = (r, m, pos, padre) => mesh(new T.SphereGeometry(r, 24, 16), m, pos, padre);
const cil = (r, l, m, pos, padre) => mesh(new T.CylinderGeometry(r, r, l, 16), m, pos, padre);
const roca = (r, padre) => mesh(new T.DodecahedronGeometry(r, 0), piedraM(), [0, 0, 0], padre);

function gallina() {
  const g = new T.Group(), b = mat({ color: 0xfaf6ee, roughness: .8 }), r = mat({ color: 0xd8262c }), a = mat({ color: 0xffa21c });
  bola(.36, b, [0, 0, 0], g).scale.set(1.2, 1, .95);
  bola(.2, b, [.36, .34, 0], g);
  const pico = mesh(new T.ConeGeometry(.08, .2, 10), a, [.6, .32, 0], g); pico.rotation.z = -1.57;
  for (let i = 0; i < 3; i++) bola(.065, r, [.28 + i * .08, .55 - Math.abs(i - 1) * .03, 0], g);
  bola(.05, r, [.52, .2, 0], g);
  for (const q of [-1, 1]) { bola(.035, mat({ color: 0x111111 }), [.46, .4, q * .15], g); cil(.025, .24, a, [q * .06, -.42, q * .12], g); bola(.2, b, [-.04, 0, q * .26], g).scale.set(1.2, .75, .4); }
  for (let i = -1; i <= 1; i++) { const c = mesh(new T.ConeGeometry(.09, .42, 10), b, [-.48, .18 + i * .09, 0], g); c.rotation.z = .85 - i * .3; }
  return g;
}

function vecino() {
  const g = new T.Group(), piel = mat({ color: 0xc98a63 }), ropa = mat({ color: 0x7a3fa8 }), negro = mat({ color: 0x1a0d06 });
  mesh(new T.ConeGeometry(.9, 2.2, 20), ropa, [0, -1.1, 0], g);
  bola(.55, piel, [0, .35, 0], g);
  const gorro = mesh(new T.ConeGeometry(.55, .8, 16), mat({ color: 0xc0392b }), [0, 1.05, 0], g); gorro.rotation.z = -.2;
  for (const q of [-1, 1]) { bola(.08, mat({ color: 0xffffff }), [q * .2, .45, .5], g); bola(.04, negro, [q * .2, .45, .57], g); const bg = cil(.06, .36, negro, [q * .16, .18, .52], g); bg.rotation.z = q * 1.25; }
  for (const q of [-1, 1]) { const br = cil(.15, 1.1, ropa, [q * .7, -.6, .35], g); br.rotation.z = q * 1.2; bola(.19, piel, [q * 1.22, -.8, .4], g); const ce = cil(.035, .3, negro, [q * .2, .66, .52], g); ce.rotation.z = q * 1.1; }
  const risa = mesh(new T.TorusGeometry(.17, .045, 8, 20, Math.PI), mat({ color: 0x5a1010 }), [0, .06, .55], g); risa.rotation.z = Math.PI;
  bola(.13, piel, [0, .3, .56], g);
  return g;
}

function catapulta(conCuerda) {
  const g = new T.Group(), m = madera(), o = madera2();
  for (const z of [-.42, .42]) { caja(1.9, .16, .14, m, [0, 0, z], g); for (const x of [-.7, .7]) { const r = cil(.24, .1, o, [x, -.04, z * 1.28], g); r.rotation.x = 1.5708; bola(.06, m, [x, -.04, z * 1.45], g); } }
  for (const x of [-.85, .85]) caja(.14, .12, .95, o, [x, .02, 0], g);
  for (const z of [-.38, .38]) caja(.14, .95, .12, m, [.25, .52, z], g);
  caja(.2, .2, 1, o, [.25, 1.0, 0], g);
  const brazo = new T.Group(); brazo.position.set(.05, .2, 0); g.add(brazo);
  caja(1.55, .13, .16, m, [.72, 0, 0], brazo);
  const copa = mesh(new T.SphereGeometry(.26, 20, 12, 0, 6.2832, Math.PI / 2, Math.PI / 2), mat({ color: 0x6b4522, side: T.DoubleSide }), [1.6, .14, 0], brazo);
  const piedra = roca(.2, brazo); piedra.position.set(1.6, .16, 0);
  const cuerda = new T.Group(); g.add(cuerda);
  const pelo = mat({ color: 0x3a1a0c, roughness: .6 });
  for (let i = 0; i < 7; i++) { const t = mesh(new T.TorusGeometry(.15, .035, 8, 24), pelo, [.05, .2, -.3 + i * .1], cuerda); t.rotation.y = (i % 2 ? .35 : -.35); }
  cuerda.visible = conCuerda;
  return { g, brazo, piedra, cuerda, copa };
}
// ángulo del brazo: cargada (hacia atrás) y disparada
const CARGADA = 2.85, SUELTA = 1.5;

function escenario() {
  // cielo, suelo y lomas
  const cielo = cvt(64, 512, (x, a, b) => { const g = x.createLinearGradient(0, 0, 0, b); g.addColorStop(0, '#3f86d8'); g.addColorStop(.55, '#9fd2f2'); g.addColorStop(1, '#ffe9c2'); x.fillStyle = g; x.fillRect(0, 0, a, b); });
  mesh(new T.PlaneGeometry(90, 60), new T.MeshBasicMaterial({ map: cielo, toneMapped: false }), [0, 2, -32], room, false);
  const suelo = mesh(new T.PlaneGeometry(90, 120), mat({ color: 0x6d9a3c, roughness: 1 }), [0, -6, -14], room); suelo.rotation.x = -1.5708;
  for (const [x, z, r, c] of [[-11, -24, 8, 0x5d8a3a], [10, -26, 10, 0x4e7c36], [0, -28, 7, 0x6c9844]]) bola(r, mat({ color: c, roughness: 1 }), [x, -8, z], room).scale.y = .6;
  for (const [x, y, z] of [[-8, 7, -28], [6, 9, -29], [11, 3, -28]]) for (let i = 0; i < 4; i++) bola(1 - (i % 2) * .3, mat({ color: 0xffffff, roughness: 1, emissive: 0x888888 }), [x + i * 1.1, y + (i % 2) * .4, z], room);
  for (const [x, z] of [[-6, -10], [6.2, -9], [-9, -16], [8.5, -15], [4.6, -13]]) { cil(.22, 2, madera2(), [x, -5, z], room); mesh(new T.ConeGeometry(1.2, 2.6, 10), mat({ color: 0x2f6b34, roughness: 1 }), [x, -3, z], room); }
  // castillo
  const c = new T.Group(); c.position.set(2.6, -2.6, -19); room.add(c);
  const muro = mat({ color: 0xbdb4a4, roughness: .9 }), tejado = mat({ color: 0xb5402f });
  caja(5, 3, 2, muro, [0, 0, 0], c);
  for (let i = 0; i < 6; i++) caja(.5, .5, 2, muro, [-2.2 + i * .88, 1.7, 0], c);
  for (const q of [-1, 1]) { cil(.95, 5, muro, [q * 2.8, 1, 0], c); mesh(new T.ConeGeometry(1.25, 1.9, 16), tejado, [q * 2.8, 4.4, 0], c); caja(.35, .6, .2, mat({ color: 0x2a2018 }), [q * 2.8, 2, .95], c); }
  caja(1.1, 1.7, .2, madera2(), [0, -.65, 1.02], c);
  O3.soldados = [-1.5, 0, 1.5].map((x) => { const g = new T.Group(); g.position.set(x, 2.1, .9); c.add(g); bola(.42, mat({ color: 0xc98a63 }), [0, 0, 0], g); mesh(new T.SphereGeometry(.47, 20, 10, 0, 6.2832, 0, 1.4), mat({ color: 0x8d97a5, metalness: .7, roughness: .35 }), [0, .06, 0], g); for (const q of [-1, 1]) bola(.07, mat({ color: 0x111111 }), [q * .15, 0, .4], g); bola(.11, mat({ color: 0x3a1010 }), [0, -.2, .36], g); return g; });
  O3.bandera = extra(new T.Group()); O3.bandera.position.set(2.6, .4, -18.6);
  cil(.08, 3, madera2(), [0, 0, 0], O3.bandera); O3.tela = mesh(new T.PlaneGeometry(2.2, 1.3), mat({ color: 0xffffff, side: T.DoubleSide, emissive: 0x555555 }), [1.15, .9, 0], O3.bandera);
  // tu casa
  O3.casa = new T.Group(); O3.casa.position.set(-4.2, -4.4, -9); room.add(O3.casa);
  O3.paredes = caja(3, 3, 2.4, mat({ color: 0xe8d3a6, roughness: .9 }), [0, 0, 0], O3.casa);
  O3.techo = mesh(new T.ConeGeometry(2.6, 2, 4), mat({ color: 0xa8641e, roughness: 1, flatShading: true }), [0, 2.45, 0], O3.casa); O3.techo.rotation.y = .785;
  O3.puerta = caja(.8, 1.6, .1, madera2(), [0, -.7, 1.23], O3.casa);
  // banco de carpintero
  const banco = O3.banco = new T.Group(); room.add(banco);
  solido(caja(7.6, .34, 1.9, madera(), [0, -3.75, 1.55], banco), 'el banco');
  for (let i = 0; i < 9; i++) caja(.8, 2.6, .12, i % 2 ? madera2() : mat({ color: 0x6e4520, roughness: .85 }), [-3.36 + i * .84, -5.2, 2.42], banco);
  // objetos
  O3.cat = catapulta(false); extra(O3.cat.g); O3.cat.g.scale.setScalar(.82);
  O3.grande = catapulta(true); extra(O3.grande.g); O3.grande.g.scale.setScalar(3.1); O3.grande.g.position.set(-.2, -5.1, -4.5);
  O3.gallina = extra(gallina());
  O3.vecino = extra(vecino());
  // cuchara gigante sobre un tronco
  O3.palanca = extra(new T.Group());
  const tronco = cil(.26, .9, madera2(), [0, 0, 0], O3.palanca); tronco.rotation.x = 1.5708;
  O3.cuchara = new T.Group(); O3.cuchara.position.y = .33; O3.palanca.add(O3.cuchara);
  caja(1.9, .1, .22, mat({ color: 0xd8a25a, roughness: .6 }), [0, 0, 0], O3.cuchara);
  const cazo = bola(.34, mat({ color: 0xd8a25a, roughness: .6 }), [-1.05, 0, 0], O3.cuchara); cazo.scale.set(1.2, .35, 1);
  O3.roca = extra(roca(.34)); O3.roca2 = extra(roca(.7));
  O3.estrellas = extra(new T.Group());
  for (let i = 0; i < 4; i++) mesh(new T.OctahedronGeometry(.14), mat({ color: 0xffe23a, emissive: 0xaa8800 }), [Math.cos(i * 1.57) * .85, 0, Math.sin(i * 1.57) * .85], O3.estrellas);
  // tijeras
  O3.tijeras = extra(new T.Group()); O3.hojas = [];
  for (const q of [-1, 1]) { const h = new T.Group(); O3.tijeras.add(h); caja(.09, .85, .04, mat({ color: 0xd8dde6, metalness: .9, roughness: .25 }), [0, .42, q * .03], h); mesh(new T.TorusGeometry(.17, .05, 10, 20), mat({ color: 0x222222 }), [q * .1, -.18, 0], h); O3.hojas.push(h); }
  O3.mechones = extra(new T.Group());
  for (let i = 0; i < 14; i++) { const s = bola(.17, mat({ color: 0x3a1a0c, roughness: .6 }), [0, 0, 0], O3.mechones); s.scale.set(.5, 1.5, .5); }
  // corona
  O3.corona = new T.Group(); const oro = mat({ color: 0xffc52e, metalness: .9, roughness: .28 });
  mesh(new T.CylinderGeometry(.62, .56, .34, 24, 1, true), mat({ color: 0xffc52e, metalness: .9, roughness: .28, side: T.DoubleSide }), [0, 0, 0], O3.corona);
  for (let i = 0; i < 7; i++) { const a = i * .898; mesh(new T.ConeGeometry(.13, .34, 8), oro, [Math.cos(a) * .6, .32, Math.sin(a) * .6], O3.corona); bola(.06, mat({ color: 0xd2203a }), [Math.cos(a) * .6, 0, Math.sin(a) * .6], O3.corona); }
  O3.corona.position.set(0, 1.45, .12); O3.corona.scale.setScalar(1.15); m.f.add(O3.corona); extra(O3.corona);
  // polvo
  O3.polvo = extra(new T.Group());
  for (let i = 0; i < 16; i++) mesh(new T.SphereGeometry(.6, 14, 10), mat({ color: 0xcbb690, transparent: true, opacity: .5, roughness: 1, depthWrite: false }), [0, 0, 0], O3.polvo, false);
  O3.pelo = w.f.children[1];
}

function ocultar() {
  O3.pelo.visible = true; O3.banco.visible = true;
  O3.cat.cuerda.visible = false; O3.cat.piedra.visible = true; O3.cat.brazo.rotation.z = CARGADA; O3.grande.brazo.rotation.z = CARGADA; O3.grande.piedra.visible = true;
  O3.casa.visible = true; O3.paredes.scale.y = 1; O3.paredes.position.y = 0; O3.techo.position.set(0, 2.45, 0); O3.techo.rotation.set(0, .785, 0); O3.puerta.visible = true;
  O3.palanca.rotation.set(0, 0, 0); O3.cuchara.rotation.z = 0;
}

// brazos
const bz = (x, y, z, h = 'open', f = [0, 1, .2], n = [0, 0, 1]) => ({ p: [x, y, z], f, n, h });
const ARRIBA = { ar: bz(-1.9, -1.15, .5), al: bz(1.9, -1.15, .5) };
const PUNOS = { ar: bz(-1.25, -1.9, 1.0, 'fist'), al: bz(1.25, -1.9, 1.0, 'fist') };
const HOMBROS = { ar: bz(-1.85, -2.35, .7, 'open', [-1, .1, .3], [0, 1, 0]), al: bz(1.85, -2.35, .7, 'open', [1, .1, .3], [0, 1, 0]) };
const CRUZADOS = { ar: bz(.3, -2.75, .85, 'relax', [1, .2, 0], [0, 0, -1]), al: bz(-.3, -3.0, .95, 'relax', [-1, .15, 0], [0, 0, -1]) };
const SENALA = { ar: bz(-1.0, -2.2, 1.6, 'point', [-.2, .1, 1], [0, -1, 0]) };
const SENALA2 = { al: bz(1.0, -2.2, 1.6, 'point', [.2, .1, 1], [0, -1, 0]) };
const UNA = { al: bz(1.7, -1.4, .8, 'point', [0, 1, 0]) };

const arco = (o, a, b, alto, k) => { const q = cl(k); o.position.set(lerp(a[0], b[0], q), lerp(a[1], b[1], q) + alto * 4 * q * (1 - q), lerp(a[2], b[2], q)); o.rotation.set(q * 7, q * 4, 0); o.visible = true; return o; };
const poner = (o, x, y, z, ry = 0, s = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(s); return o; };
const enBanco = (conCuerda = false, x = 0) => { poner(O3.cat.g, x, -3.32, 1.55, -.25, .82); O3.cat.cuerda.visible = conCuerda; };
const calva = () => { O3.pelo.visible = false; };
const polvo = (u, x, y, z, s = 1) => { O3.polvo.visible = true; O3.polvo.children.forEach((p, i) => { const a = i * 2.4, r = (.4 + (i % 5) * .4) * s * cl(u * 2); p.position.set(x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * .8 + u * .4, z + (i % 3) * .3); p.scale.setScalar(s * (.3 + cl(u * 3) * (1 - cl((u - 1.2) / 1.4)))); }); };
const estrellas = (t, c) => { O3.estrellas.visible = true; O3.estrellas.position.set(c.g.position.x, .95, .1); O3.estrellas.rotation.y = t * 5; };
const saltito = (c, u, t0, alto = .45) => { const q = cl((u - t0) / .5); c.g.position.y = alto * 4 * q * (1 - q) - .18 * Math.sin(cl((u - t0 + .25) / .25) * Math.PI) * (u < t0 ? 1 : 0); };
const boca = (t, p) => ({ ...p, op: (p.op || 0) + habla(t) });
const texto = (u, s, y = 290, tam = 92, color = '#ffffff', t0 = .05) => titulo(u, s, y, tam, color, t0);

function planos({ at, add }) {
  const D = (n, k = 0, v = 1) => at(n, k, v);
  // 1
  add(0, (t, u) => {
    const k = ss(.35, 2.6, u), x = lerp(-.1, -1.7, k), salto = .25 * Math.abs(Math.sin(u * 9));
    poner(O3.vecino, x, -1.45 + salto, -.3, -.2, 1.25); O3.vecino.rotation.z = .12;
    poner(O3.gallina, x - .15, -2.15 + salto, .75, 3.14, 1.35); O3.gallina.rotation.z = .25 * Math.sin(t * 25);
    w.g.visible = false; m.g.position.x = 1.7;
    actuar(m, t, u, [[0, { ...SMK, lx: -.6 }], [.45, { ...SHO, lx: -.9, yaw: -.45, ...ARRIBA }], [1.7, boca(t, { ...ANG, lx: -.9, yaw: -.4, ...SENALA })]]);
    golpe(u, enc([0, -1.4, 0], 'amplio', { d: 18.5, az: 4 }));
    AL.f = () => { texto(u, 'TE ROBARON', 270, 104); texto(u, 'UNA GALLINA', 390, 104, '#ffd23f', .2); };
  });
  add(D(1, 6), (t, u) => {
    PO(w, t, { ...SHO });
    actuar(m, t, u, [[0, boca(t, { ...ANG, lx: -.6, ...PUNOS })], [.8, { ...SAD, lx: 0, ...HOMBROS }]]);
    
    w.g.visible = false;
    acercar(u, enc(m, 'primer', { az: -20, el: -4, d: 13 }), 1.8);
    AL.f = () => texto(u, '(hombre tranquilo)', 250, 66, '#ffd23f', .5);
  });
  // 2
  add(D(2), (t, u) => {
    actuar(w, t, u, [[0, boca(t, { ...SMK, lx: .8, ...HOMBROS })], [1.1, { ...LAU, lx: .6, ...SENALA2 }]]);
    actuar(m, t, u, [[0, { ...SMK, lx: -.7 }], [.9, { ...ANG, lx: -.8, ...CRUZADOS }]]);
    enBanco();
    O3.cat.g.visible = false; poner(O3.gallina, 0, -3.1, 1.55, 3.14, .9).visible = false;
    travelling(u, enc([0, -1.5, 0], 'amplio', { d: 18.5, az: -8 }), .8, 2);
    AL.f = () => texto(u, '¿HABLARLO?', 300, 110);
  });
  add(D(2, 'pero'), (t, u) => {
    actuar(m, t, u, [[0, { ...SMK, lx: 0, ...CRUZADOS }], [.55, boca(t, { ...FAKE, lx: .1, ...UNA })], [1.5, { ...LAU, ...ARRIBA }]]);
    w.g.visible = false;
    golpe(u, enc(m, 'medio', { az: 18, el: 6 }));
    AL.f = () => { texto(u, 'PASO 1:', 220, 74); texto(u, 'NO HABLAR', 320, 100, '#ffd23f', .2); };
  });
  // 3
  add(D(3), (t, u) => {
    PO(w, t, { ...SMK }); PO(m, t, { ...SMK });
    w.g.visible = m.g.visible = false;
    poner(O3.palanca, 0, -3.3, 1.55, -.15); O3.cuchara.rotation.z = lerp(0, .24, back(cl((u - .7) / .4)));
    arco(O3.roca, [0, 1.2, 1.55], [-1.02, -3.08, 1.55], 0, ss(0, .6, u));
    grua(u, enc([-.1, -2.7, 1.5], 'primer', { az: 20, el: 14, d: 9 }), 32, 1.6);
    AL.f = () => { texto(u, 'PASO 2:', 330, 80); texto(u, 'CIENCIA', 450, 120, '#ffd23f', .2); };
  });
  add(D(3, 'y'), (t, u) => {
    poner(O3.palanca, -.1, -3.2, 1.55, -.05, 1.4);
    const golpeo = .75;
    O3.cuchara.rotation.z = u < golpeo ? .24 : lerp(.24, -.34, back(cl((u - golpeo) / .18)));
    if (u < golpeo) poner(O3.roca, -1.45, -2.85, 1.55); else arco(O3.roca, [-1.45, -2.85, 1.55], [-.4, 3.4, 1.2], 0, (u - golpeo) / .5);
    actuar(m, t, u, [[0, { ...SMK, lx: -.5, ...PUNOS }], [.35, { ...ANG, lx: -.6, ...ARRIBA }], [golpeo, { ...ANG, lid: .2, ...SENALA }], [1.2, { ...SHO, ly: .8, pitch: .28, ...ARRIBA }]]);
    saltito(m, u, .3, 1.5);
    w.g.visible = false; m.g.position.x = 1.1;
    actuar(w, t, u, [[0, { ...SMK, lx: .8 }], [golpeo + .2, { ...SHO, ly: .8, pitch: .2, lx: .4 }]]);
    orbitar(u, enc([0, -1.6, .6], 'amplio', { d: 18, az: -14, el: 4 }), 14, 2);
    if (u > golpeo) temblor(u - golpeo);
    AL.f = () => texto(u, '¡HOP!', 320, 130, '#ffd23f', golpeo);
  });
  // 4
  add(D(4), (t, u) => {
    actuar(w, t, u, [[0, { ...SHO, ly: .9, pitch: .3, lx: .3 }], [.9, { ...LAU, ly: .9, pitch: .3, ...HOMBROS }]]);
    actuar(m, t, u, [[0, { ...LAU, ly: .9, pitch: .3, lx: -.2 }], [.8, { ...FAKE, ly: .9, pitch: .3, ...ARRIBA }]]);
    arco(O3.roca, [-.8, -1.5, .8], [1.66, 3.6, .3], 1.2, u / 1.5);
    poner(O3.palanca, .1, -3.3, 1.55, -.15); O3.cuchara.rotation.z = -.34;
    grua(u, enc([0, -.4, 0], 'amplio', { d: 21 }), -14, 1.8);
    AL.f = () => texto(u, 'preciosa', 300, 96, '#ffffff', .3);
  });
  add(D(4, 'y'), (t, u) => {
    const cae = .42;
    if (u < cae) arco(O3.roca, [1.66, 3.8, .2], [1.66, .9, .2], 0, u / cae); else arco(O3.roca, [1.66, .9, .2], [3.6, -3.5, 1.4], .8, (u - cae) / .8);
    if (u > cae) { m.g.position.y = -.35 * Math.sin(cl((u - cae) / .35) * Math.PI); estrellas(t, m); }
    actuar(m, t, u, [[0, { ...SHO, ly: .9, pitch: .3 }], [cae, { ...SAD, lid: .05, mw: .24, op: .2, roll: .22 }], [1.3, { ...SAD, lid: .4, lx: .5, roll: -.15, ...HOMBROS }], [2.3, boca(t, { ...FAKE, lx: 0, ...UNA })]]);
    w.g.visible = false;
    golpe(u, enc(m, 'medio', { az: -6 }));
    if (u > cae) temblor(u - cae, .28);
    AL.f = () => { texto(u, '¡PONK!', 300, 140, '#ff7a3c', cae); };
  });
  // 5
  add(D(5), (t, u) => {
    PO(w, t, { ...SMK }); PO(m, t, { ...SMK }); w.g.visible = m.g.visible = false;
    enBanco(false);
    O3.cat.brazo.rotation.z = lerp(CARGADA, SUELTA, back(cl((u - 1.1) / .35))) ;
    O3.cat.piedra.visible = u < 2;
    acercar(u, enc([0, -2.6, 1.5], 'primer', { az: -25, el: 12, d: 10.8 }), 2.4);
    AL.f = () => { texto(u, 'PASO 3:', 330, 80); texto(u, 'CUERDA', 450, 120, '#ffd23f', .2); };
  });
  add(D(5, 'no'), (t, u) => {
    enBanco(false);
    actuar(m, t, u, [[0, { ...SMK, lx: -.3 }], [.25, boca(t, { ...SAD, lx: 0, ...HOMBROS })]]);
    PO(w, t, { ...SMK, lx: .8 });
    toma(u, enc(m, 'medio', { az: 15, el: -6 }), enc(m, 'medio', { az: 8, d: 12.5 }), 1.4);
    AL.f = () => texto(u, 'NO HAY', 300, 120, '#ff7a3c', .25);
  });
  // 6
  add(D(6), (t, u) => {
    enBanco(false);
    actuar(m, t, u, [[0, { ...SMK, lx: 0 }], [.45, { ...SMK, lx: -.95, ly: .35, yaw: -.5 }], [1.3, { ...FAKE, lx: -.9, ly: .4, yaw: -.55, ...SENALA }]]);
    PO(w, t, { ...SMK, lx: .5 }); w.g.visible = false;
    acercar(u, enc(m, 'primer', { az: -28 }), 2);
  });
  add(D(6, 'pelo'), (t, u) => {
    enBanco(false);
    actuar(w, t, u, [[0, { ...SMK, lx: .8 }], [.35, { ...SHO, lx: .9, yaw: .3 }], [1.0, { ...ANG, lx: .9, yaw: .25, ...CRUZADOS }]]);
    PO(m, t, { ...FAKE, lx: -.8 }); m.g.visible = false;
    acercar(u, enc(w, 'primer', { az: 16, el: 3, d: 11 }), 1.6);
    AL.f = () => texto(u, '...', 290, 150, '#ffd23f', .5);
  });
  // 7
  add(D(7), (t, u) => {
    actuar(w, t, u, [[0, { ...SHO, lx: .7 }], [1.0, { ...ANG, lx: .6, ...PUNOS }], [2.2, { ...SAD, lx: .2, ...CRUZADOS }]]);
    PO(m, t, { ...LAU }); m.g.visible = false;
    toma(u, enc(w, 'medio', { az: -14, d: 13 }), enc(w, 'medio', { az: 8, d: 12 }), 3);
    AL.f = () => { texto(u, 'DATO REAL', 290, 104, '#ffd23f'); fuente(u, 'Apiano, Guerras púnicas'); };
  });
  add(D(7, 'las'), (t, u) => {
    const corta = 1.0;
    if (u > corta) calva();
    O3.tijeras.visible = u < 2.3; O3.tijeras.position.set(-1.62 + lerp(-1.9, .1, ss(0, .7, u)), lerp(.2, 1.0, ss(0, .7, u)), .9); O3.tijeras.rotation.set(0, 0, -.9); O3.tijeras.scale.setScalar(1.25);
    O3.hojas.forEach((h, i) => { h.rotation.z = (i ? 1 : -1) * .4 * Math.abs(Math.sin(u * 14)); });
    { O3.mechones.visible = u > .5; O3.mechones.children.forEach((s, i) => { const v = Math.max(0, u - .5 - (i % 3) * .35), a = i * 2.1; s.position.set(-1.62 + Math.cos(a) * (.6 + v * .9), .5 + Math.sin(a) * .5 + v * (1 + (i % 3)) - 4 * v * v, .7 + (i % 4) * .2); s.rotation.z = a + v * 6; }); }
    actuar(w, t, u, [[0, { ...SHO, lx: -.8, ly: .7 }], [corta, { ...SHO, lx: 0, mw: .16 }], [2.0, { ...ANG, lx: .9, yaw: .25, ...CRUZADOS }]]);
    PO(m, t, { ...LAU }); m.g.visible = false;
    golpe(u, enc(w, 'medio', { az: 6, d: 12.6, el: 2 }));
    if (u > corta) temblor(u - corta);
    AL.f = () => fuente(u, 'Apiano, Guerras púnicas');
  });
  add(D(7, 'a'), (t, u) => {
    calva();
    actuar(w, t, u, [[0, { ...ANG, lx: .9, yaw: .35, ...CRUZADOS }], [1.0, { ...ANG, lx: .2, yaw: -.1, ...HOMBROS }]]);
    PO(m, t, { ...FAKE, lx: -.5 }); m.g.visible = false;
    acercar(u, enc(w, 'primer', { az: -18, el: -8 }), 1.8);
    AL.f = () => texto(u, 'nadie preguntó', 290, 80, '#ff9ac0');
  });
  add(D(7, 'para'), (t, u) => {
    calva(); PO(w, t, { ...SMK }); PO(m, t, { ...SMK }); w.g.visible = m.g.visible = false;
    enBanco(true); O3.cat.brazo.rotation.z = lerp(CARGADA, 2.3, .5 + .5 * Math.sin(u * 7));
    acercar(u, enc([.05, -2.8, 1.5], 'detalle', { d: 7.6, az: 14, el: 16 }), 1.4);
    AL.f = () => texto(u, 'pelo 100 % esposa', 420, 76, '#ffd23f', .15);
  });
  // 8
  add(D(8), (t, u) => {
    calva(); enBanco(true);
    actuar(w, t, u, [[0, { ...ANG, lx: .8, ...CRUZADOS }], [1.8, { ...ANG, lx: -.8, yaw: -.4, ...CRUZADOS }]]);
    actuar(m, t, u, [[0, boca(t, { ...LAU, lx: -.5, ...SENALA })], [1.3, { ...FAKE, lx: -.9, yaw: -.3, ...HOMBROS }], [2.4, { ...LAU, lx: -.2, ...PUNOS }]]);
    orbitar(u, enc([0, -1.9, .5], 'amplio', { d: 17.5, el: 10, az: 6 }), 18, 3.2);
    AL.f = () => texto(u, 'brazo ✓  cuerda ✓', 300, 82, '#ffffff', .3);
  });
  add(D(8, 'por'), (t, u) => {
    calva(); PO(w, t, { ...SMK }); PO(m, t, { ...SMK }); w.g.visible = m.g.visible = false;
    const k = back(cl(u / .9));
    O3.banco.visible = false; poner(O3.grande.g, -.5, -5.3, -4.5, -.3, lerp(1, 3.5, k)); poner(O3.gallina, 2.3, -5.4 + .2 * Math.abs(Math.sin(t * 9)), -.5, 2.6, 1.2); O3.grande.brazo.rotation.z = lerp(CARGADA, 2.0, ss(.8, 2, u));
    grua(u, enc([0, -2.2, -4.5], 'amplio', { d: 31, az: 10 }), -6, 1.6);
    if (u < .9) temblor(u, .2);
    AL.f = () => { texto(u, 'PASO 4:', 270, 80); texto(u, 'MÁS GRANDE', 380, 110, '#ffd23f', .2); };
  });
  // 9
  add(D(9), (t, u) => {
    calva(); PO(w, t, { ...SMK }); PO(m, t, { ...SMK }); w.g.visible = m.g.visible = false;
    O3.bandera.visible = true; O3.soldados.forEach((g, i) => { g.position.y = 2.1 + .3 * Math.abs(Math.sin(t * 8 + i * 2)); }); O3.tela.rotation.y = .35 * Math.sin(t * 7); O3.bandera.position.y = lerp(-2, .4, back(cl((u - .5) / .7)));
    toma(u, enc([2.8, -.6, -19], 'amplio', { d: 31, az: -10, el: 6 }), enc([2.7, -.3, -19], 'amplio', { d: 19, az: 2, el: 2 }), 2.6);
    AL.f = () => { texto(u, '«NOS RENDIMOS»', 330, 92, '#ffffff', 1.0); fuente(u, 'Asedio de Stirling, 1304'); };
  });
  add(D(9, 'y'), (t, u) => {
    calva(); O3.corona.visible = true; poner(O3.grande.g, -.2, -5.1, -4.5, -.2, 3.1);
    actuar(m, t, u, [[0, { ...FAKE, lx: 0, ...CRUZADOS }], [.4, boca(t, { ...SMK, lx: .2, ...SENALA2 })], [1.7, { ...LAU, ...ARRIBA }], [2.7, boca(t, { ...FAKE, ...UNA })]]);
    PO(w, t, { ...ANG }); w.g.visible = false;
    toma(u, enc(m, 'medio', { az: 16, el: -10 }), enc(m, 'medio', { az: -4, el: -6, d: 12 }), 3);
    AL.f = () => { texto(u, '«PRIMERO LA PRUEBO»', 270, 74, '#ffd23f', .5); fuente(u, 'Asedio de Stirling, 1304'); };
  });
  // 10
  add(D(10), (t, u) => {
    calva(); enBanco(true);
    actuar(m, t, u, [[0, { ...ANG, lx: 0, ...CRUZADOS }], [.5, boca(t, { ...ANG, yaw: .35, lid: .3, ...SENALA })], [1.0, { ...ANG, yaw: -.35, lid: .3, ...SENALA }]]);
    PO(w, t, { ...ANG }); w.g.visible = false;
    golpe(u, enc(m, 'primer', { az: 22, el: 4, d: 11 }));
    AL.f = () => { texto(u, 'PASO 5:', 270, 80); texto(u, 'SIN PIEDAD', 380, 110, '#ff7a3c', .2); };
  });
  add(D(10, 'rechazas', 2), (t, u) => {
    calva();
    poner(O3.vecino, .1, -2.3, -1.2, 0, 1.0); poner(O3.gallina, lerp(.85, .2, ss(0, .5, u)), -2.6, lerp(-.6, .4, ss(0, .5, u)), 3.14 + .2 * Math.sin(t * 18), 1.1);
    PO(w, t, { ...SMK }); PO(m, t, { ...ANG }); w.g.visible = m.g.visible = false;
    acercar(u, enc([.2, -2.2, -.5], 'primer', { az: -10, el: 6, d: 11 }), 1.2);
    AL.f = () => texto(u, '¿perdón?', 330, 100, '#ffffff', .2);
  });
  add(D(10, 'y'), (t, u) => {
    calva(); enBanco(true, .15);
    actuar(m, t, u, [[0, { ...LAU, lx: -.5, al: bz(-.5, -2.6, 1.5, 'fist') }], [.55, { ...ANG, al: bz(1.8, -1.3, .9, 'fist') }]]);
    actuar(w, t, u, [[0, { ...ANG, lx: .8 }], [.7, { ...SHO, lx: .8, yaw: .25 }]]); w.g.visible = false;
    O3.cat.brazo.rotation.z = lerp(CARGADA, .15, back(cl((u - .6) / .3)));
    O3.cat.piedra.visible = u < .7;
    if (u >= .7) { arco(O3.roca, [-.2, -2.4, 1.0], [-5.5, 3.5, -7], 2.2, (u - .7) / .9); }
    orbitar(u, enc([0, -1.8, .8], 'amplio', { d: 16.5, az: 12, el: 3 }), 12, 1.8);
    if (u > .6) temblor(u - .6, .2);
  });
  // 11
  add(D(11), (t, u) => {
    calva(); poner(O3.grande.g, 1.8, -5.1, -4.5, -.2, 2.2); O3.grande.brazo.rotation.z = .2; O3.grande.piedra.visible = false;
    arco(O3.roca2, [1, -.5, -4], [-4.2, -1.6, -9], 4.2, u / 1.5);
    actuar(w, t, u, [[0, { ...LAU, lx: .5 }], [.5, { ...SHO, lx: -.9, yaw: -.45, ly: .5 }]]);
    actuar(m, t, u, [[0, { ...LAU, ...ARRIBA }], [.8, { ...SHO, lx: -.9, yaw: -.45, ly: .4, ...PUNOS }]]);
    toma(u, enc([0, -.4, -1], 'amplio', { d: 24, az: 8 }), enc([-1.8, -.4, -3], 'amplio', { d: 26, az: 14 }), 1.6);
    AL.f = () => texto(u, '¿hacia atrás?', 280, 96, '#ffffff', .4);
  });
  add(D(11, 'y'), (t, u) => {
    calva(); PO(w, t, { ...SHO }); PO(m, t, { ...SHO }); w.g.visible = m.g.visible = false;
    const cae = .45, v = u - cae;
    if (u < cae) arco(O3.roca2, [-2.5, 3.5, -7], [-4.2, -2.4, -8.6], 0, u / cae);
    else {
      const k = back(cl(v / .5));
      O3.paredes.scale.y = lerp(1, .28, k); O3.paredes.position.y = lerp(0, -1.08, k);
      O3.techo.position.set(lerp(0, .9, k), lerp(2.45, -.6, k), 0); O3.techo.rotation.set(0, .785, lerp(0, -.55, k)); O3.puerta.visible = false;
      polvo(v, -4.2, -4.9, -7.6, .75);
    }
    acercar(u, enc([-4.2, -2.8, -9], 'amplio', { d: 22, az: 10, el: 8 }), 2.4);
    if (u > cae) temblor(v, .4);
    AL.f = () => { texto(u, '¡CRAAAC!', 360, 140, '#ff7a3c', cae); texto(u, '(era tu casa)', 480, 66, '#ffffff', 1.2); };
  });
  // 12
  add(D(12), (t, u) => {
    calva(); poner(O3.vecino, 0, -2.2, -1.4, .1 * Math.sin(t * 6), 1); poner(O3.gallina, .9, -2.45, -.9, -.5, 1); O3.vecino.position.y += .18 * Math.abs(Math.sin(t * 6)); O3.gallina.position.y += .18 * Math.abs(Math.sin(t * 6));
    actuar(w, t, u, [[0, { ...ANG, lx: .9, ...CRUZADOS }], [1.0, { ...LAU, lx: .8, ...SENALA2 }]]);
    actuar(m, t, u, [[0, { ...SAD, lx: -.7 }], [1.2, { ...SAD, lx: -.7, ...HOMBROS }]]);
    travelling(u, enc([0, -1.5, 0], 'amplio', { d: 18, az: -10 }), 1, 2);
    AL.f = () => texto(u, 'vecino: 1 gallina', 300, 82, '#ffffff', .2);
  });
  add(D(12, 'tú'), (t, u) => {
    calva(); enBanco(true); O3.cat.piedra.visible = false;
    actuar(m, t, u, [[0, boca(t, { ...FAKE, ...SENALA })], [.9, { ...LAU, ...ARRIBA }]]);
    PO(w, t, { ...ANG }); w.g.visible = false;
    golpe(u, enc(m, 'medio', { az: -20, el: -10 }));
    AL.f = () => texto(u, '¡GANASTE!', 300, 140, '#ffd23f', .6);
  });
  // 13
  add(D(13), (t, u) => {
    calva(); enBanco(true); O3.cat.piedra.visible = false; poner(O3.grande.g, -.2, -5.1, -4.5, -.2, 3.1);
    actuar(w, t, u, [[0, boca(t, { ...SMK, lx: 0, ...SENALA2 })], [1.6, { ...ANG, lx: .8, ...CRUZADOS }], [3.0, { ...LAU, lx: 0, ...HOMBROS }]]);
    actuar(m, t, u, [[0, { ...LAU, ...PUNOS }], [1.2, { ...SHO, lx: -.8 }], [2.4, { ...FAKE, lx: 0, ...SENALA }], [3.8, { ...SAD, lx: 0, ...HOMBROS }]]);
    alejar(u, enc([0, -1.5, 0], 'amplio', { d: 21.5, az: 0 }), 3);
    AL.f = () => { texto(u, '¿TÚ LO HARÍAS', 260, 96); texto(u, 'MEJOR, INGENIERO?', 370, 90, '#ffd23f', .2); };
  });
}
