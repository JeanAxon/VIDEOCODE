// DORMIR BIEN, segunda puesta: una almohadería. Ella vende; él llega con el cuello torcido.
// Las posturas las hace un muñeco de madera sobre el mostrador: los personajes nunca se acuestan.
// Plan (parte · tamaño · ángulo · movimiento · qué pasa)
// 1  medio frente-izq golpe: él entra torcido, ella mira | primer de él contrapicado: se frota el cuello | amplio grúa: tienda
// 2  amplio con muñeco, travelling | detalle muñeco picado: boca abajo | detalle cabeza girada, acercar | primer de ella: sello | primer él: dolor
// 3  detalle muñeco boca arriba, órbita | medio los dos, ella presenta | detalle rodillas: entra la almohada
// 4  primer él ronca, contrapicado | medio ella se tapa los oídos | detalle muñeco con Z
// 5  detalle muñeco de lado, barrido | primer él aliviado | hombro de ella hacia él
// 6-7 almohada alta / baja / correcta: detalle línea de columna, cambiando ángulo, con reacciones
// 9  detalle entre las rodillas, picado | medio él la abraza
// 10 primer él se toca el pecho | pizarra del estómago: órbita, izquierdo y derecho
// 11 primer reloj | medio ella lo planta | primer él ojeras
// 12 medio tarjeta médica | amplio él con torre de almohadas | detalle campana | muñeco cambia tres posturas | dos caras, cierre

const VIDEO = {
  fondo: 0x1d3a46, ambiente: [0xcfe4f4, 0x4a3020], principal: 0xffe2bd, contraluz: [0x55c8ff, 0xffa050],
  ella: { cloth: 0x9fe0c8 }, el: { cloth: 0xa8b8ff },
};

const P2 = {};
const V = (x, y, z) => v3(x, y, z);
/** Punto del mundo pasado a las coordenadas del cuerpo de un personaje en su sitio. */
const L = (c, x, y, z) => { const th = c === w ? .42 : -.42, px = c === w ? WX : MX, dx = x - px; return [dx * Math.cos(th) - z * Math.sin(th), y, dx * Math.sin(th) + z * Math.cos(th)]; };

const COL = ['#ffd9a0', '#ff9f8a', '#9fd8ff', '#c9a6ff', '#b8e6a0', '#fff1d0', '#ffc2dd'];
const tela = (c) => mat({ color: c, roughness: .85 });
function almohada(ancho, alto, fondo, color, padre) {
  const o = mesh(new T.SphereGeometry(.5, 24, 16), tela(color), [0, 0, 0], padre);
  const p = o.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const s = (v) => Math.sign(v) * Math.pow(Math.abs(v * 2), .45) / 2; const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, s(x), y * (.55 + .45 * (1 - Math.pow(Math.abs(x * 2), 3)) * (1 - Math.pow(Math.abs(z * 2), 3))) * 1.15, s(z)); }
  o.geometry.computeVertexNormals(); o.scale.set(ancho, alto, fondo); return o;
}
const barra = (padre, r, m) => mesh(new T.CylinderGeometry(r, r, 1, 16), m, [0, 0, 0], padre);
const bola = (padre, r, m, p = [0, 0, 0]) => mesh(new T.SphereGeometry(r, 20, 14), m, p, padre);
function unir(o, a, b) { const d = b.clone().sub(a), l = d.length(); o.position.copy(a).addScaledVector(d, .5); o.scale.set(1, l, 1); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }

/** Muñeco de madera sobre un colchoncito. Todo se mide desde la cara de arriba del colchón. */
function crearMuneco() {
  const g = extra(new T.Group()); g.position.set(0, -2.86, 1.62);
  const madera = mat({ color: 0xd9a066, roughness: .5 }), pijama = mat({ color: 0xe8574a, roughness: .7 }), oscuro = mat({ color: 0x2a1610 }), pant = mat({ color: 0x3f5f9a, roughness: .7 });
  mesh(rr(3.1, .2, 1.15, .08), tela(0xf2ead8), [.15, -.1, 0], g);
  mesh(rr(3.25, .12, 1.25, .05), mat({ color: 0x7a4a2a }), [.15, -.26, 0], g);
  for (const x of [-1.25, 1.55]) mesh(new T.BoxGeometry(.14, .34, 1.0), mat({ color: 0x5a3520 }), [x, -.47, 0], g);
  const torso = new T.Group(); g.add(torso);
  const perfil = [[.02, -.5], [.27, -.46], [.31, -.3], [.27, -.1], [.33, .08], [.41, .27], [.39, .42], [.2, .5], [.02, .52]].map(([a, b]) => new T.Vector2(a, b));
  const tronco = mesh(new T.LatheGeometry(perfil, 32), pijama, [0, 0, 0], torso); tronco.rotation.z = Math.PI / 2; tronco.scale.z = .62;
  mesh(new T.SphereGeometry(1, 24, 16), pant, [.45, 0, 0], torso).scale.set(.2, .31, .2);
  for (const x of [-.25, -.03, .19]) bola(torso, .045, mat({ color: 0xfff4d0 }), [x, 0, .25]);
  const cuelloM = barra(g, .1, madera);
  const cabeza = new T.Group(); g.add(cabeza);
  bola(cabeza, .29, madera);
  for (const y of [-.1, .1]) { bola(cabeza, .045, oscuro, [-.05, y, .275]); bola(cabeza, .07, madera, [.03, y * 2.9, 0]); }
  mesh(new T.ConeGeometry(.07, .2, 12), mat({ color: 0xb8763f }), [.05, 0, .35], cabeza).rotation.x = Math.PI / 2;
  mesh(rr(.045, .15, .03, .015), mat({ color: 0x8c2f2a }), [.15, 0, .25], cabeza);
  const pelo = mesh(new T.SphereGeometry(.31, 24, 14, 0, 6.2832, 0, 1.05), oscuro, [0, 0, 0], cabeza); pelo.rotation.z = Math.PI / 2;
  mesh(new T.SphereGeometry(.305, 24, 14, 0, 6.2832, 0, 1.45), oscuro, [0, 0, 0], cabeza).rotation.x = -Math.PI / 2;
  const piernas = [0, 1].map(() => ({ a: barra(g, .12, pant), b: barra(g, .1, pant), k: bola(g, .125, pant), p: bola(g, .13, madera) }));
  const brazos = [0, 1].map(() => ({ a: barra(g, .095, pijama), b: barra(g, .085, pijama), k: bola(g, .095, pijama), m: bola(g, .11, madera) }));
  const almC = almohada(.72, .3, .85, 0x9fd8ff, g), almR = almohada(.5, .4, .95, 0xc9a6ff, g), almE = almohada(.55, .12, .7, 0xffd23f, g);
  const mLinea = new T.MeshBasicMaterial({ color: 0x40e080, depthTest: false, transparent: true });
  const linea = [0, 1].map(() => { const o = barra(g, .035, mLinea); o.renderOrder = 9; o.castShadow = false; return o; });
  const nudos = [0, 1, 2].map(() => { const o = bola(g, .075, mLinea); o.renderOrder = 9; o.castShadow = false; return o; });
  const dolor = glow([-.66, .3, .55], 0xff2a20, 1.3, g, .85);
  P2.mun = { g, torso, cabeza, piernas, brazos, cuelloM, almC, almR, almE, linea, nudos, mLinea, dolor };
}
/** giro: -PI/2 boca arriba, PI/2 boca abajo, 0 de lado. h: alto de la almohada de la cabeza. */
function muneco({ giro = 0, cara = giro, h = .14, rodillas = 0, entre = 0, linea = 0, mal = null, dolor = 0, x = 0, y = 0, z = 0, esc = 1 } = {}) {
  const M = P2.mun; M.g.visible = true; M.g.position.set(x, -2.86 + y, 1.62 + z); M.g.scale.setScalar(esc);
  const lado = Math.max(0, Math.cos(giro)), ty = .23 + .17 * lado;
  const hy = .27 + Math.max(0, h) * (.25 + .75 * Math.max(lado, giro < 0 ? .55 : 0));
  M.torso.position.set(-.15, ty, 0); M.torso.rotation.x = giro;
  M.cabeza.position.set(-.98, hy, 0); M.cabeza.rotation.x = cara;
  M.almC.visible = h > 0; M.almC.position.set(-.98, h / 2, 0); M.almC.scale.set(.72, Math.max(.04, h), .85);
  const prono = Math.max(0, Math.sin(giro)), supino = Math.max(0, -Math.sin(giro)), suma = prono + supino + lado || 1;
  const cadera = V(.3, ty, 0);
  unir(M.cuelloM, V(-.6, ty, 0), V(-.9, hy, 0));
  M.piernas.forEach((q, i) => {
    const s = i ? 1 : -1, dz = s * .2 * (1 - lado), dy = s * lado * (.04 + .17 * entre);
    const sube = entre * lado * .14;
    const k = V(.95 - .1 * lado, Math.max(.13, .16 + lado * .1) + rodillas * .42 + dy + sube, dz + lado * .46), p = V(1.52 - .18 * lado, .14 + dy * .6 + lado * .06 + sube * .7, dz), c = cadera.clone(); c.z = dz; c.y += dy * .5;
    unir(q.a, c, k); unir(q.b, k, p); q.k.position.copy(k); q.p.position.copy(p);
  });
  M.almR.visible = rodillas > .02; M.almR.position.set(.95, .2 * rodillas, 0); M.almR.scale.set(.5, .4 * rodillas + .001, .95);
  M.almE.visible = entre > .02; M.almE.position.set(.9, .26 + .14 * lado, lerp(1.5, .46 * lado, cl(entre))); M.almE.scale.set(.62, .17, .55);
  const mezcla = (a, b, c) => V(0, 0, 0).addScaledVector(V(...a), prono / suma).addScaledVector(V(...b), supino / suma).addScaledVector(V(...c), lado / suma);
  M.brazos.forEach((q, i) => {
    const s = i ? 1 : -1;
    const h = mezcla([-.45, ty, s * .4], [-.45, ty, s * .4], i ? [-.45, ty + .34, .1] : [-.45, .14, .12]);
    const k = mezcla([-.62, .12, s * .7], [-.08, .12, s * .52], i ? [-.08, ty + .14, .4] : [-.55, .1, .42]);
    const f = mezcla([-1.1, .14, s * .58], [.34, .12, s * .55], i ? [-.42, .24, .56] : [-.9, .1, .5]);
    unir(q.a, h, k); unir(q.b, k, f); q.k.position.copy(k); q.m.position.copy(f);
  });
  const pts = [V(-.98, hy, .5), V(-.62, ty, .5), V(.38, ty, .5)];
  M.linea.forEach((o, i) => { o.visible = linea > 0; unir(o, pts[i], pts[i + 1]); });
  M.nudos.forEach((o, i) => { o.visible = linea > 0; o.position.copy(pts[i]); });
  M.mLinea.color.set((mal ?? Math.abs(hy - ty) > .09) ? 0xff4038 : 0x40e080);
  M.dolor.visible = dolor > 0; M.dolor.material.opacity = .85 * dolor;
}

function escenario() {
  mesh(new T.PlaneGeometry(40, 30), mat({ color: 0x2b5966, roughness: .9 }), [0, 0, -5], room);
  const madera = mat({ color: 0x8a5a34, roughness: .65 });
  for (let f = 0; f < 4; f++) {
    const y = -3.4 + f * 1.9;
    mesh(new T.BoxGeometry(14, .14, 1.0), madera, [0, y, -4.5], room);
    for (let i = 0; i < 9; i++) {
      const x = -5.6 + i * 1.4 + (f % 2) * .5, n = 1 + ((i + f) % 3 === 0 ? 1 : 0);
      for (let j = 0; j < n; j++) almohada(1.15, .5, .8, COL[(i * 3 + f * 2 + j) % COL.length], room).position.set(x, y + .36 + j * .45, -4.45);
    }
  }
  const letrero = cvt(1024, 256, (x) => { x.fillStyle = '#6b4a32'; x.fillRect(0, 0, 1024, 256); x.strokeStyle = '#4a2f1e'; x.lineWidth = 26; x.strokeRect(13, 13, 998, 230); x.fillStyle = '#c4a074'; x.font = '800 120px F'; x.textAlign = 'center'; x.fillText('ALMOHADAS', 512, 172); });
  mesh(new T.PlaneGeometry(4.6, 1.15), mat({ map: letrero, roughness: .7 }), [0, 1.75, -3.6], room);
  for (const x of [-3.3, 3.3]) {
    mesh(new T.CylinderGeometry(.02, .02, 3, 8), mat({ color: 0x20140c }), [x, 3.6, -2.4], room);
    mesh(new T.ConeGeometry(.55, .5, 24, 1, true), mat({ color: 0xffb040, side: T.DoubleSide }), [x, 1.95, -2.4], room);
    glow([x, 1.7, -2.3], 0xffcf80, 2.6, room, .7);
  }
  const mostrador = solido(mesh(new T.BoxGeometry(12, 4, 1.95), mat({ color: 0x9a6238, roughness: .55 }), [0, -5.52, 1.55], room), 'el mostrador');
  mostrador.name = 'mostrador';
  mesh(new T.BoxGeometry(12, .1, 2.05), mat({ color: 0xc68a54, roughness: .4 }), [0, -3.55, 1.56], room);
  for (let i = -5; i <= 5; i++) mesh(new T.BoxGeometry(.06, 3.6, .04), mat({ color: 0x6e4424 }), [i * .95, -5.5, 2.54], room);
  almohada(1.5, .65, 1.0, 0xc9a6ff, room).position.set(-3.5, -3.2, 1.7);
  almohada(1.4, .6, .95, 0xffd23f, room).position.set(3.6, -3.22, 1.6);
  almohada(1.2, .5, .9, 0x9fd8ff, room).position.set(3.5, -2.72, 1.55);
  crearMuneco();

  // Pizarra con el estómago: el líquido queda siempre horizontal y el estómago gira.
  P2.est = cvt(512, 512, () => {});
  const piz = extra(new T.Group()); piz.position.set(0, -2.2, 1.65); P2.piz = piz;
  mesh(rr(2.55, 2.55, .12, .14), mat({ color: 0x6e4424 }), [0, 0, -.07], piz);
  mesh(new T.PlaneGeometry(2.35, 2.35), new T.MeshBasicMaterial({ map: P2.est }), [0, 0, .02], piz);
  for (const x of [-.8, .8]) mesh(new T.BoxGeometry(.14, .5, .6), mat({ color: 0x5a3520 }), [x, -1.28, -.2], piz);

  // Despertador
  const rel = extra(new T.Group()); rel.position.set(0, -2.45, 1.6); P2.rel = rel;
  const rojo = mat({ color: 0xe8453a, roughness: .35, metalness: .2 });
  mesh(new T.CylinderGeometry(.85, .85, .45, 40), rojo, [0, 0, 0], rel).rotation.x = Math.PI / 2;
  const esfera = cvt(512, 512, (x) => { x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#7ee0a0'; x.beginPath(); x.moveTo(256, 256); x.arc(256, 256, 250, -Math.PI / 2, -Math.PI / 2 + 7 / 12 * 6.2832); x.fill(); x.fillStyle = '#241018'; x.font = '800 56px F'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * 6.2832 - Math.PI / 2; x.fillText(String(i), 256 + 200 * Math.cos(a), 256 + 200 * Math.sin(a)); } });
  mesh(new T.CircleGeometry(.75, 48), new T.MeshBasicMaterial({ map: esfera }), [0, 0, .24], rel);
  P2.aguja = new T.Group(); P2.aguja.position.z = .27; rel.add(P2.aguja);
  mesh(new T.BoxGeometry(.07, .55, .02), mat({ color: 0x241018 }), [0, .24, 0], P2.aguja);
  for (const s of [-1, 1]) { bola(rel, .27, mat({ color: 0xffc040, metalness: .8, roughness: .3 }), [s * .55, .82, 0]); mesh(new T.BoxGeometry(.14, .45, .2), rojo, [s * .45, -.85, 0], rel).rotation.z = s * .4; }

  const peana = (padre, y, alto, r) => mesh(new T.CylinderGeometry(r, r * 1.2, alto, 28), mat({ color: 0x6e4424 }), [0, y, -.1], padre);
  P2.peanaPiz = peana(piz, -1.95, .9, .35); P2.peanaRel = peana(rel, -1.52, .9, .3);

  // Tarjeta de consulta médica
  const cons = cvt(512, 384, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 384); x.fillStyle = '#2f7fd8'; x.fillRect(206, 40, 100, 220); x.fillRect(146, 100, 220, 100); x.font = '800 74px F'; x.textAlign = 'center'; x.fillText('MÉDICO', 256, 345); });
  const tar = extra(new T.Group()); P2.tar = tar;
  mesh(rr(1.55, 1.18, .08, .06), mat({ color: 0x2f7fd8 }), [0, 0, -.05], tar);
  mesh(new T.PlaneGeometry(1.45, 1.09), new T.MeshBasicMaterial({ map: cons }), [0, 0, .01], tar);

  peana(tar, -1.35, 1.6, .14);

  // Campana de mostrador
  const cam_ = extra(new T.Group()); cam_.position.set(.1, -3.5, 1.9); P2.campana = cam_;
  const oro = mat({ color: 0xffc040, metalness: 1, roughness: .25 });
  mesh(new T.CylinderGeometry(.46, .5, .12, 32), mat({ color: 0x241018 }), [0, .06, 0], cam_);
  mesh(new T.SphereGeometry(.4, 32, 16, 0, 6.2832, 0, Math.PI / 2), oro, [0, .12, 0], cam_);
  P2.boton = mesh(new T.CylinderGeometry(.08, .08, .2, 16), oro, [0, .6, 0], cam_);

  // Torre de almohadas que se lleva
  const torre = extra(new T.Group()); P2.torre = torre;
  [0xc9a6ff, 0xffd23f, 0x9fd8ff, 0xff9f8a].forEach((c, i) => almohada(1.55, .46, .85, c, torre).position.set(i % 2 ? .07 : -.07, i * .43, 0));
}

function ocultar() { P2.mun.g.scale.setScalar(1); }

function pizarra(ang) {
  const x = P2.est.c.getContext('2d');
  x.fillStyle = '#17303a'; x.fillRect(0, 0, 512, 512);
  const forma = () => {
    x.save(); x.translate(256, 256); x.rotate(ang); x.beginPath();
    x.moveTo(-42, -205); x.lineTo(2, -205); x.lineTo(2, -112);
    x.bezierCurveTo(40, -175, 150, -130, 140, -10); x.bezierCurveTo(132, 110, 20, 165, -100, 120);
    x.lineTo(-92, 62); x.bezierCurveTo(-20, 85, 20, 40, 0, -10); x.bezierCurveTo(-40, -30, -42, -60, -42, -100); x.closePath(); x.restore();
  };
  forma(); x.fillStyle = '#ffc7b8'; x.fill();
  x.save(); forma(); x.clip(); x.fillStyle = '#9ad13a'; x.beginPath(); x.moveTo(0, 272); for (let i = 0; i <= 512; i += 16) x.lineTo(i, 268 + 3 * Math.sin(i / 34)); x.lineTo(512, 512); x.lineTo(0, 512); x.fill(); x.restore();
  forma(); x.lineWidth = 14; x.strokeStyle = '#ff6a58'; x.lineJoin = 'round'; x.stroke();
  P2.est.needsUpdate = true;
}
const verPizarra = (ang, e = 1) => { P2.piz.visible = true; P2.piz.scale.setScalar(e); P2.piz.position.y = -3.5 + (e < 1 ? 2.35 * e : 1.3); P2.peanaPiz.visible = e < 1; pizarra(ang); };
const reloj = (t, horas, salto = 0, e = 1) => { P2.rel.visible = true; P2.rel.scale.setScalar(e); P2.rel.position.set(0, -3.5 + (e < 1 ? 1.95 * e : 1.07) + salto, 1.6); P2.peanaRel.visible = e < 1; P2.aguja.rotation.z = -horas / 12 * 6.2832; };
const nadie = () => { w.g.visible = m.g.visible = false; };

// Gestos (las manos van en coordenadas del cuerpo)
const cuello = (t) => ({ al: { p: [.82 + .05 * Math.sin(t * 9), -1.38 + .05 * Math.cos(t * 9), -.28], f: [-1, .35, 0], n: [0, 0, 1], e: [1, -.6, .1], h: 'open' } });
const pecho = { al: { p: [.25, -2.45, .85], f: [-1, .25, 0], n: [0, 0, -1], e: [1, -.6, 0], h: 'open' } };
const oidos = { ar: { p: [-1.16, -.5, .2], f: [.1, 1, 0], n: [1, 0, 0], e: [-1, -.7, .2], h: 'open' }, al: { p: [1.16, -.5, .2], f: [-.1, 1, 0], n: [-1, 0, 0], e: [1, -.7, .2], h: 'open' } };
const menton = { ar: { p: [-.3, -1.68, 1.0], f: [.5, 1, 0], n: [0, 0, -1], e: [-.9, -1, .4], h: 'relax' } };
const senala = (lado, y = -2.6) => lado > 0 ? { al: { p: [1.0, y, 1.15], f: [.5, -.35, .8], n: [0, -1, 0], e: [1, -.5, -.3], h: 'point' } } : { ar: { p: [-1.0, y, 1.15], f: [-.5, -.35, .8], n: [0, -1, 0], e: [-1, -.5, -.3], h: 'point' } };
const arriba = (lado) => lado > 0 ? { al: { p: [1.45, -1.3, .55], f: [.1, 1, 0], n: [0, 0, 1], e: [1, -.8, 0], h: 'point' } } : { ar: { p: [-1.45, -1.3, .55], f: [-.1, 1, 0], n: [0, 0, 1], e: [-1, -.8, 0], h: 'point' } };
const abre = { ar: { p: [-1.45, -2.55, .9], f: [-.6, .2, .6], n: [0, 1, 0], h: 'open' }, al: { p: [1.45, -2.55, .9], f: [.6, .2, .6], n: [0, 1, 0], h: 'open' } };
const pulgar = { al: { p: [1.0, -2.3, 1.0], f: [0, .2, 1], n: [-1, 0, 0], h: 'fist' } };

const dolido = { ...SAD, roll: .22, lx: .3 };

function planos({ at, add }) {
  const D = (tam, o) => enc([.12, -2.55, 1.6], tam, o);
  const rot = (t, texto, y = 300, tam = 100, color = '#fff', t0 = 0) => titulo(t, texto, y, tam, color, t0);

  // 1 · gancho
  add(0, (t, u) => {
    actuar(m, t, u, [[0, { ...dolido, ...cuello(t) }], [.7, { ...ANG, roll: .25, op: habla(t), ...cuello(t) }]]);
    actuar(w, t, u, [[0, { lx: .7 }], [.45, { ...SHO, lx: .8, yaw: .25, op: habla(t) }], [1.0, { ...SMK, lx: .8, op: habla(t), ...menton }]]);
    golpe(u, enc([0, -1.5, 0], 'medio', { d: 15.5, az: -12, el: 3 }));
    AL.f = () => { rot(u, 'DUERME MAL', 290, 130, YE, .05); };
  });
  add(at(1, 'y'), (t, u) => {
    actuar(m, t, u, [[0, { ...SAD, roll: .25, ...cuello(t), op: habla(t) }], [.55, { ...ANG, roll: -.04, lid: .2, ...cuello(t), op: habla(t) }], [1.0, { ...SAD, roll: .28, ...cuello(t), op: habla(t) }]]);
    PO(w, t, { ...SHO, lx: .8, yaw: .3 });
    acercar(u, enc(m, 'primer', { az: -26, el: -9, rollo: -5, d: 9 }), 1.6);
    if (u > .45 && u < 1.0) temblor(u - .45, .12);
    AL.f = () => { rot(u, '¡CRAC!', 340, 120, '#ff6a58', .5); };
  });

  // 2 · boca abajo
  add(at(2), (t, u) => {
    actuar(w, t, u, [[0, { ...FAKE, lx: .3, op: habla(t), ...senala(1) }], [1.0, { ...SMK, ly: -.5, lx: .6, op: habla(t), ...senala(1) }], [1.65, { ...LAU, lid: .6, op: habla(t), lx: .8, ...abre }]]);
    actuar(m, t, u, [[0, { ...SAD, roll: .2, lx: -.4, ly: -.3 }], [.9, { ...SHO, lx: -.5, ly: -.4 }], [1.6, { ...SAD, lx: -.5, ly: -.2, ...menton, roll: -.1 }]]);
    muneco({ giro: lerp(0, Math.PI / 2, ss(.5, 1.0, u)), h: .14 });
    travelling(u, enc([0, -1.7, .8], 'amplio', { d: 17, az: 9, el: 7 }), 1.2, 2);
    AL.f = () => { rot(u, 'POSTURA 1', 260, 92, CY); rot(u, 'BOCA ABAJO', 380, 120, '#fff', at(2, 'boca') - at(2)); };
  });
  add(at(2, 'para'), (t, u) => {
    nadie();
    muneco({ giro: Math.PI / 2, cara: lerp(Math.PI / 2, 0, back(cl((u - .7) / .5))), h: .14 });
    toma(u, D('primer', { d: 11.5, az: -24, el: 46 }), D('primer', { d: 9.8, az: -8, el: 38 }), 2.2);
    AL.f = () => { rot(u, 'para respirar', 560, 78, '#e8f4ff', .1); rot(u, 'GIRA LA CABEZA', 670, 108, YE, .75); fuente(u, 'Sleep Foundation'); };
  });
  add(at(2, 'horas'), (t, u) => {
    PO(m, t, { ...SAD, roll: .25, lx: .2, ly: -.2, ...cuello(t) });
    actuar(w, t, u, [[0, { ...SMK, lx: .8 }], [.6, { ...SHO, yaw: .25, lx: .9 }]]);
    toma(u, enc(m, 'primer', { az: -4, el: 10, d: 11.5 }), enc(m, 'primer', { az: -14, el: 4, d: 9.6 }), 1.6);
    AL.f = () => { rot(u, 'HORAS ENTERAS', 320, 108, '#fff', .05); };
  });
  add(at(2, 'y'), (t, u) => {
    nadie();
    muneco({ giro: Math.PI / 2, cara: 0, h: .14, linea: 1, mal: true, dolor: cl(u / .4) * (.75 + .25 * Math.sin(t * 9)) });
    acercar(u, D('primer', { d: 11, az: 16, el: 16 }), 1.8);
    AL.f = () => { rot(u, 'CUELLO', 560, 110, '#ff6a58', at(2, 'cuello') - at(2, 'y')); rot(u, '+ ESPALDA BAJA', 690, 100, '#ff6a58', at(2, 'espalda') - at(2, 'y')); };
  });
  add(at(2, 'reprobado'), (t, u) => {
    actuar(w, t, u, [[0, { ...ANG, lx: .4, op: habla(t), ...arriba(1) }], [.3, { ...SMK, lx: .5, op: habla(t), ...senala(1, -3.0) }]]);
    PO(m, t, { ...(u > .2 ? SHO : SAD), roll: .18, lx: -.6 });
    muneco({ giro: Math.PI / 2, cara: 0, h: .14 });
    golpe(u, enc([0, -1.7, .6], 'medio', { d: 14, az: -16, el: 9, rollo: 4 }));
    temblor(u, .2);
    AL.f = () => { X.save(); X.translate(540, 390); X.rotate(-.14); X.translate(-540, -390); rot(u, 'REPROBADO', 420, 140, '#ff4038', .02); X.restore(); };
  });

  // 3 · boca arriba
  add(at(3), (t, u) => {
    nadie();
    muneco({ giro: lerp(Math.PI / 2, -Math.PI / 2, ss(.1, .8, u)), h: .2 });
    orbitar(u, D('primer', { d: 11, el: 46 }), 40, 2.4);
    AL.f = () => { rot(u, 'POSTURA 2', 430, 92, CY); rot(u, 'BOCA ARRIBA', 560, 120, '#fff', at(3, 'boca') - at(3)); };
  });
  add(at(3, 'la'), (t, u) => {
    actuar(w, t, u, [[0, { ...LAU, lid: .5, op: habla(t), lx: .5, ...senala(1) }], [1.0, { ...SMK, op: habla(t), ly: -.4, lx: .5, ...abre }]]);
    actuar(m, t, u, [[0, { lx: -.5, ly: -.5, roll: .12 }], [.7, { ...SMK, lx: -.5, ly: -.3, sm: .5, ...menton }]]);
    muneco({ giro: -Math.PI / 2, h: .2, linea: 1, mal: false });
    toma(u, enc([0, -1.6, .8], 'medio', { d: 15.5, az: -22, el: 12 }), enc([0, -1.7, .8], 'medio', { d: 13.8, az: -12, el: 9 }), 2);
    AL.f = () => { rot(u, 'la espalda DESCANSA', 330, 88, '#7ee0a0', .2); fuente(u, 'Sleep Foundation'); };
  });
  add(at(3, 'sobre'), (t, u) => {
    nadie();
    const k = ss(.1, .55, u), e = ss(.55, 1.1, u);
    muneco({ giro: -Math.PI / 2, h: .2, rodillas: k });
    if (u < 1.15) { P2.mun.almR.visible = u > .45; P2.mun.almR.position.set(.95, .2, (1 - e) * 1.3); P2.mun.almR.scale.set(.5, .4, .95); }
    toma(u, enc([.75, -2.55, 1.6], 'primer', { d: 9.5, az: 28, el: 14 }), enc([.6, -2.55, 1.6], 'primer', { d: 8.4, az: 10, el: 10 }), 2);
    AL.f = () => { rot(u, 'ALMOHADA BAJO', 540, 100, YE, .3); rot(u, 'LAS RODILLAS', 660, 100, YE, at(3, 'rodillas') - at(3, 'sobre')); };
  });

  // 4 · ronquidos
  add(at(4), (t, u) => {
    actuar(m, t, u, [[0, { ...SMK, lx: -.5, pitch: .05 }], [.55, { lid: 0, op: .18 + .14 * Math.sin(t * 7), pitch: .28, roll: .12, mw: .14, teeth: .3 }]]);
    actuar(w, t, u, [[0, { lx: .8, op: habla(t), ...arriba(1) }], [.9, { ...SHO, lx: .9, op: habla(t), ...arriba(1) }]]);
    acercar(u, enc(m, 'primer', { az: -18, el: -12, d: 10.5 }), 2);
    AL.f = () => { rot(u, '¿RONCAS?', 320, 140, '#ff6a58', at(4, 'roncas') - at(4)); if (u > .7) for (let i = 0; i < 3; i++) { const k = ((u * .8 + i * .33) % 1); tx('Z', 700 + k * 190, 640 - k * 260, 50 + k * 80, CY, 1 - k * .6); } };
  });
  add(at(4, 'así'), (t, u) => {
    actuar(w, t, u, [[0, { lx: .8, lid: .9 }], [.15, { ...ANG, lid: .15, ...oidos }], [1.2, { ...ANG, lx: .9, lid: .7, ...oidos, roll: -.14 }]]);
    actuar(m, t, u, [[0, { lid: 0, op: .25, pitch: .3, roll: .12 }], [1.3, { lid: 0, op: .05, pitch: .15, roll: -.08 }]]);
    muneco({ giro: -Math.PI / 2, h: .2 });
    golpe(u, enc([0, -1.4, 0], 'medio', { d: 15, az: 14, el: 4, rollo: -3 }));
    temblor((u % .9), .09);
    AL.f = () => { rot(u, '¡¡RRRONNN!!', 340, 130, YE, .1); };
  });
  add(at(4, 'y'), (t, u) => {
    nadie();
    muneco({ giro: -Math.PI / 2, h: .2 });
    alejar(u, D('primer', { d: 12, az: -14, el: 40 }), 1.6);
    AL.f = () => {
      rot(u, 'ASÍ SUELE', 500, 90); rot(u, 'EMPEORAR', 620, 130, '#ff6a58', at(4, 'empeorar') - at(4, 'y'));
      for (let i = 0; i < 3; i++) { const k = ((u * .9 + i * .33) % 1); tx('Z', 300 + k * 140, 880 - k * 180, 45 + k * 70, CY, 1 - k * .6); }
      fuente(u, 'Sleep Foundation');
    };
  });

  // 5 · de lado
  add(at(5), (t, u) => {
    nadie();
    muneco({ giro: lerp(-Math.PI / 2, 0, back(cl((u - .15) / .5))), h: .2 });
    barrido(u, D('primer', { d: 10.5, az: -10, el: 18 }));
    AL.f = () => { rot(u, 'POSTURA 3', 500, 92, CY); rot(u, 'DE LADO', 630, 150, '#7ee0a0', at(5, 'de') - at(5)); };
  });
  add(at(5, 'suele'), (t, u) => {
    actuar(m, t, u, [[0, { lx: -.6, ly: -.4 }], [.35, { ...LAU, op: .12 }], [1.2, { ...SMK, lx: -.6, sm: .6, ...pulgar }]]);
    actuar(w, t, u, [[0, { ...SMK, lx: .8, op: habla(t) }], [.8, { ...LAU, lid: .55, op: habla(t), ...senala(1) }]]);
    toma(u, enc([0, -1.35, .2], 'medio', { d: 15.5, az: -17, el: 4 }), enc([0, -1.3, .1], 'medio', { d: 14, az: -10, el: 2 }), 2);
    AL.f = () => { rot(u, 'la mejor para', 300, 84, '#fff', .15); rot(u, 'QUIEN RONCA', 420, 112, '#7ee0a0', .6); fuente(u, 'Sleep Foundation'); };
  });

  // 6 · la almohada
  add(at(6), (t, u) => {
    actuar(w, t, u, [[0, { ...ANG, lid: .85, sm: .1, op: habla(t), ...arriba(1) }], [.9, { ...SMK, op: habla(t), lx: .6, ...abre }]]);
    actuar(m, t, u, [[0, { ...SHO, lx: -.7 }], [.8, { lx: .9, yaw: .4, ly: .4, lid: 1 }]]);
    grua(u, enc([0, -1.1, -.4], 'amplio', { d: 16, az: -7, el: 6 }), -14, 1.6);
    AL.f = () => { rot(u, 'PERO…', 290, 110, '#fff', .02); rot(u, 'LA ALMOHADA', 420, 122, YE, at(6, 'almohada') - at(6)); };
  });

  // 7 · alta y baja
  add(at(7), (t, u) => {
    nadie();
    muneco({ giro: 0, h: lerp(.2, .85, back(cl((u - .15) / .7))), linea: 1, dolor: cl((u - .6) / .3) });
    acercar(u, enc([-.35, -2.3, 1.6], 'primer', { d: 10.5, el: 3 }), 2);
    AL.f = () => { rot(u, 'MUY ALTA', 520, 135, '#ff6a58', .1); rot(u, 'el cuello se dobla', 640, 70, '#fff', at(7, 'cuello') - at(7)); };
  });
  add(at(7, 'cuello'), (t, u) => {
    nadie();
    muneco({ giro: 0, h: .85 + .09 * Math.sin(u * 5), linea: 1, dolor: .7 + .3 * Math.sin(t * 9) });
    acercar(u, enc([-.75, -2.15, 1.6], 'detalle', { d: 9, az: 20, el: 8, rollo: 5 }), 1.6);
    AL.f = () => { rot(u, 'MUY ALTA', 270, 135, '#ff6a58', 0); rot(u, 'el cuello se dobla', 380, 70, '#fff', .02); };
  });
  add(at(7, 'muy', 2), (t, u) => {
    nadie();
    muneco({ giro: 0, h: lerp(.85, 0, ss(.05, .35, u)), linea: 1, dolor: cl((u - .4) / .3) });
    golpe(u, enc([-.55, -2.6, 1.6], 'primer', { d: 8.6, az: -22, el: 12, rollo: -6 }));
    AL.f = () => { rot(u, 'MUY BAJA', 520, 135, '#ff6a58', .05); rot(u, 'se cae', 640, 80, '#fff', at(7, 'cae') - at(7, 'muy', 2)); };
  });

  // 8 · la correcta
  add(at(8), (t, u) => {
    actuar(w, t, u, [[0, { ...SMK, lx: .7, op: habla(t), ...senala(1, -2.3) }], [1.3, { ...LAU, lid: .5, op: habla(t), ...senala(1) }]]);
    actuar(m, t, u, [[0, { ...SAD, roll: .2, lx: -.6, ly: -.4 }], [.9, { ...SHO, lx: -.6, ly: -.5 }], [2.0, { ...SMK, lx: -.6, ly: -.4, ...menton }]]);
    muneco({ giro: 0, h: lerp(0, .2, back(cl((u - .3) / .5))) });
    orbitar(u, enc([0, -1.7, .8], 'medio', { d: 14.5, az: 4, el: 14 }), 20, 2.6);
    AL.f = () => { rot(u, 'LA CORRECTA', 320, 130, '#7ee0a0', .1); };
  });
  add(at(8, 'el'), (t, u) => {
    nadie();
    muneco({ giro: 0, h: .2, linea: 1, mal: u < .5 });
    toma(u, enc([-.4, -2.45, 1.6], 'detalle', { d: 9.6, az: 14, el: 4 }), enc([-.35, -2.45, 1.6], 'detalle', { d: 8.6, az: 2, el: 2 }), 1.8);
    AL.f = () => { rot(u, 'LLENA EL HUECO', 520, 108, '#fff', .15); fuente(u, 'Sleep Foundation'); };
  });
  add(at(8, 'la', 2), (t, u) => {
    actuar(m, t, u, [[0, { ...SMK, lx: -.3 }], [.4, { ...LAU, op: .2, roll: 0, pitch: -.1 }], [1.2, { ...LAU, lid: .4, roll: -.14, ...pulgar }], [1.9, { ...SMK, lx: -.4, roll: .1, pitch: .12 }]]);
    PO(w, t, { ...SMK, op: habla(t), lx: .8 });
    alejar(u, enc(m, 'primer', { az: -30, el: 2, d: 12 }), 1.4);
    AL.f = () => {  };
  });

  add(at(8, 'la', 2) + 1.0, (t, u) => {
    nadie();
    muneco({ giro: 0, h: .2, linea: 1, mal: false });
    orbitar(u, enc([0, -2.45, 1.6], 'primer', { d: 11, az: -14, el: 12 }), 26, 2.2);
    AL.f = () => { rot(u, 'COLUMNA DERECHA', 520, 90, '#7ee0a0', .05); };
  });

  // 9 · entre las rodillas
  add(at(9), (t, u) => {
    nadie();
    muneco({ giro: 0, h: .2, entre: ss(.6, 1.2, u) });
    toma(u, enc([.2, -2.5, 1.6], 'primer', { d: 11.5, az: -20, el: 36 }), enc([.35, -2.5, 1.6], 'primer', { d: 10, az: -6, el: 24 }), 2.2);
    AL.f = () => { rot(u, '+ UNA DELGADA', 500, 100, YE, at(9, 'delgada') - at(9)); rot(u, 'ENTRE LAS RODILLAS', 620, 88, '#fff', at(9, 'entre') - at(9)); fuente(u, 'Sleep Foundation'); };
  });
  add(at(9, 'rodillas'), (t, u) => {
    actuar(m, t, u, [[0, { ...SHO, lx: -.5, ly: -.3 }], [.3, { ...LAU, op: .1, ...pecho }]]);
    actuar(w, t, u, [[0, { ...SMK, lx: .8 }], [.25, { ...LAU, lid: .55, roll: .1, lx: .8 }]]);
    muneco({ giro: 0, h: .2, entre: 1 });
    acercar(u, enc([0, -1.5, .4], 'medio', { d: 15, az: 17, el: 2 }), 1.2);
    AL.f = () => {};
  });

  // 10 · ácido
  add(at(10), (t, u) => {
    actuar(m, t, u, [[0, { ...SAD, lid: .9, op: .1, ...pecho }], [.55, { ...ANG, lid: .15, op: .25, pitch: -.15, ...pecho }], [1.0, { ...SAD, lx: -.5, ...pecho }], [1.3, { ...SHO, lx: -.3, roll: .15, pitch: .1, ...pecho }], [1.75, { ...SAD, lx: -.7, ly: -.3, roll: -.14, op: .2, ...menton }]]);
    PO(w, t, { lx: .8, sm: 0, op: habla(t), yaw: .2 });
    acercar(u, enc(m, 'primer', { az: -15, el: -4, d: 11 }), 2);
    AL.f = () => { rot(u, '¿TE SUBE', 270, 110, '#fff', .1); rot(u, 'EL ÁCIDO?', 395, 130, '#9ad13a', at(10, 'ácido') - at(10)); };
  });
  add(at(10, 'en'), (t, u) => {
    actuar(w, t, u, [[0, { ...SMK, lx: .7, op: habla(t), ...senala(1, -2.2) }], [1.2, { lx: .1, op: habla(t), ...arriba(1) }]]);
    actuar(m, t, u, [[0, { ...SAD, lx: -.6, ly: -.2, ...pecho }], [1.2, { ...SHO, lx: -.6 }]]);
    verPizarra(0, .66);
    travelling(u, enc([0, -1.6, .8], 'amplio', { d: 17, az: -10, el: 5 }), 1.0, 2.4);
    AL.f = () => { rot(u, '57 PACIENTES', 330, 112, CY, at(10, 'cincuenta') - at(10, 'en')); fuente(u, 'Schuitenmaker et al., Am J Gastroenterology'); };
  });
  add(at(10, 'el', 2), (t, u) => {
    nadie();
    verPizarra(Math.PI / 2 * ss(.1, .8, u));
    toma(u, enc([0, -2.2, 1.65], 'primer', { d: 12, az: -18, el: 6 }), enc([0, -2.2, 1.65], 'primer', { d: 10.2, az: -6, el: 2 }), 2);
    AL.f = () => { rot(u, 'LADO IZQUIERDO', 430, 108, '#7ee0a0', .2); rot(u, 'el ácido se queda abajo', 1290, 66, '#fff', 1.0); };
  });
  add(at(10, 'al'), (t, u) => {
    nadie();
    verPizarra(lerp(Math.PI / 2, -Math.PI / 2, ss(.05, .6, u)));
    golpe(u, enc([-.1, -2.2, 1.65], 'primer', { d: 9.4, az: 17, el: 8, rollo: 3 }));
    AL.f = () => { rot(u, 'DERECHO', 430, 130, '#ff6a58', .15); rot(u, 'llega al tubo', 1290, 72, '#ff6a58', .7); };
  });
  add(at(10, 'y', 2), (t, u) => {
    actuar(w, t, u, [[0, { lx: .6, op: habla(t), ...senala(1, -2.2) }], [.7, { ...SMK, lx: .5, op: habla(t), ...pulgar }], [1.6, { ...LAU, lid: .55, roll: .1, lx: .7, ...abre }]]);
    actuar(m, t, u, [[0, { ...SHO, lx: -.6, ly: -.2 }], [.8, { ...SMK, lx: -.5, ...menton }], [1.7, { ...LAU, op: .1, roll: -.12, ...pulgar }]]);
    verPizarra(Math.PI / 2, .66);
    golpe(u, enc([0, -1.5, .6], 'medio', { d: 14.5, az: 8, el: 3 }));
    AL.f = () => { rot(u, 'GANA EL IZQUIERDO', 330, 100, '#7ee0a0', .15); };
  });

  // 11 · horas
  add(at(11), (t, u) => {
    nadie();
    reloj(t, 0, Math.sin(cl(u / .35) * Math.PI) * .25);
    P2.rel.rotation.z = u < 1.0 ? .07 * Math.sin(t * 40) * (1 - u) : 0;
    acercar(u, enc([0, -2.3, 1.6], 'primer', { d: 11, az: 12, el: 8 }), 2);
    AL.f = () => { rot(u, 'LA POSTURA NO', 430, 100); rot(u, 'REEMPLAZA LAS HORAS', 550, 82, YE, at(11, 'reemplaza') - at(11)); };
  });
  add(at(11, 'un'), (t, u) => {
    actuar(w, t, u, [[0, { ...ANG, lid: .8, lx: .5, op: habla(t), ...senala(1, -2.5) }], [1.1, { ...SMK, lx: .6, op: habla(t), ...abre }]]);
    actuar(m, t, u, [[0, { ...SHO, lx: -.6 }], [.9, { ...SAD, lid: .35, lx: -.3, ly: -.4, roll: .12 }]]);
    reloj(t, 7 * ss(.1, 1.6, u), 0, .66);
    toma(u, enc([0, -1.4, .8], 'medio', { d: 15, az: -6, el: -7 }), enc([0, -1.5, .8], 'medio', { d: 13.8, az: -16, el: -3 }), 2);
    AL.f = () => { rot(u, 'AL MENOS 7 h', 310, 135, '#7ee0a0', at(11, 'al') - at(11, 'un')); fuente(u, 'CDC · sueño en adultos'); };
  });

  // 12 · médico y cierre
  add(at(12), (t, u) => {
    actuar(w, t, u, [[0, { lx: .8, op: habla(t), ...senala(1, -2.7) }], [.9, { ...SMK, sm: .15, lx: .8, op: habla(t), ...menton }], [1.9, { ...ANG, lid: .85, sm: 0, lx: .8, yaw: .2, op: habla(t), ...arriba(1) }], [2.8, { ...SMK, lx: .1, op: habla(t), ...senala(1, -2.7) }]]);
    actuar(m, t, u, [[0, { ...SAD, lx: -.6 }], [1.1, { lx: -.6, ly: .1, pitch: -.12, ...menton }], [2.0, { ...SHO, lx: -.6 }], [2.8, { ...SAD, lx: -.4, ly: -.3, roll: .14, ...cuello(t) }]]);
    P2.tar.visible = true; P2.tar.scale.setScalar(.8); P2.tar.position.set(.05, lerp(-3.9, -2.02, back(cl(u / .5))), 1.9); P2.tar.rotation.y = -.05;
    acercar(u, enc([.1, -1.3, .4], 'medio', { d: 15.5, az: -8, el: 2 }), 2.4);
    AL.f = () => { rot(u, '¿DOLOR O RONQUIDOS', 270, 82, '#fff', .1); rot(u, 'FUERTES?', 380, 100, '#ff6a58', at(12, 'fuertes') - at(12)); };
  });
  const torre = (salto = 0) => { P2.torre.visible = true; P2.torre.position.set(1.55, -3.2 + salto, 1.45); P2.torre.rotation.y = -.25; };
  const carga = { ar: { p: [-1.45, -2.6, 1.1], f: [.4, 0, 1], n: [1, 0, 0], h: 'open' }, al: { p: [1.45, -2.6, 1.1], f: [-.4, 0, 1], n: [-1, 0, 0], h: 'open' } };
  add(at(12, 'y'), (t, u) => {
    actuar(m, t, u, [[0, { ...LAU, lid: .5, ...carga }], [.8, { ...SMK, lx: -.6, ...carga, roll: -.1 }]]);
    actuar(w, t, u, [[0, { ...SHO, lx: .9 }], [.5, { ...LAU, op: habla(t) + .05, lx: .8, ...abre }]]);
    torre(Math.abs(Math.sin(cl(u / .5) * Math.PI)) * .18);
    golpe(u, enc([.2, -1.4, .4], 'amplio', { d: 15.5, az: -9, el: 4 }));
    AL.f = () => { rot(u, '¿Y TÚ?', 310, 150, YE, .05); };
  });
  add(at(12, 'cómo'), (t, u) => {
    actuar(w, t, u, [[0, { ...SMK, lx: .5, ...senala(1, -2.7) }], [.5, { ...LAU, lid: .55, lx: .1, ...abre }]]);
    actuar(m, t, u, [[0, { lx: -.6, ly: -.5 }], [.4, { ...SHO, lx: -.4, ly: -.2 }]]);
    P2.campana.visible = true;
    const toque = Math.max(0, Math.sin(cl((u - .25) / .25) * Math.PI));
    P2.boton.position.y = .6 - .1 * toque; P2.campana.scale.setScalar(1 + .12 * toque);
    acercar(u, enc([0, -1.9, .9], 'medio', { d: 14, az: 10, el: 10 }), 1.2);
    AL.f = () => { rot(u, '¡DING!', 390, 100, YE, .3); rot(u, '¿CÓMO AMANECES?', 270, 84, '#fff', .05); };
  });
  add(at(12, 'de'), (t, u) => {
    nadie();
    const a = at(12, 'boca') - at(12, 'de'), b = at(12, 'o', 2) - at(12, 'de');
    const giro = u < a ? 0 : u < b ? lerp(0, -Math.PI / 2, ss(a, a + .3, u)) : lerp(-Math.PI / 2, Math.PI / 2, ss(b, b + .35, u));
    muneco({ giro, cara: u < b ? giro : lerp(-Math.PI / 2, 0, ss(b, b + .35, u)), h: .2 });
    orbitar(u, enc([.12, -2.1, 1.6], 'primer', { d: 11, el: 20 }), -24, 2.6);
    AL.f = () => {
      rot(u, '¿CÓMO AMANECES?', 320, 88);
      rot(u, 'DE LADO', 450, 84, u < a ? YE : '#fff', 0);
      rot(u, 'BOCA ARRIBA', 560, 84, u >= a && u < b ? YE : '#fff', a);
      rot(u, 'BOCA ABAJO', 670, 84, u >= b ? YE : '#fff', b);
    };
  });
  add(at(12, 'abajo') + .4, (t, u) => {
    actuar(w, t, u, [[0, { ...SMK, lx: .1 }], [.45, { ...LAU, lid: .5, ...senala(1, -2.4) }]]);
    actuar(m, t, u, [[0, { lx: .1, ...carga }], [.6, { ...LAU, roll: .14, ...carga }]]);
    torre();
    acercar(u, enc([.25, -1.2, .2], 'medio', { d: 16.5, az: -3, el: 6 }), 1.6);
    AL.f = () => { rot(u, 'COMENTA', 280, 140, YE, .05); rot(u, '¿lado, arriba o abajo?', 400, 72, '#fff', .2); };
  });
}
