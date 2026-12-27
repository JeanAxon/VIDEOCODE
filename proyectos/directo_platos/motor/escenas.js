// ---------- cocina
let FLY, TOWER, BAG, SPONGE, POTS, EGG, CAL, boards, PH;
const AL = {};

const losa = () => {
  const t = cvt(512, 512, (x, a, b) => {
    x.fillStyle = '#0d3b47'; x.fillRect(0, 0, a, b);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) {
      x.fillStyle = (i + j) % 3 ? '#14697a' : '#17768a';
      x.beginPath(); x.roundRect(i * 128 + (j % 2 ? 64 : 0) - 64 + 4, j * 64 + 4, 120, 56, 8); x.fill();
      if (i === 0) { x.beginPath(); x.roundRect(4 * 128 + (j % 2 ? 64 : 0) - 64 + 4, j * 64 + 4, 120, 56, 8); x.fill(); }
    }
  });
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(7, 5);
  return t;
};

const PERFIL = [[0, 0], [.55, 0], [.62, .03], [.95, .09], [.95, .12], [.6, .07], [0, .05]];
function plato(par, p, mancha) {
  const g = new T.Group(); g.position.set(...p); par.add(g);
  lathe(PERFIL, mat({ color: 0xf4efe6, roughness: .22 }), [0, 0, 0], g);
  lathe([[.80, .105], [.86, .11]], mat({ color: 0x2f8fd0, roughness: .3 }), [0, 0, 0], g, false);
  if (mancha) {
    const s = mesh(new T.CircleGeometry(.34, 18), mat({ color: mancha, roughness: .2 }), [.18, .085, .1], g, false);
    s.rotation.x = -1.571; s.scale.y = .6;
  }
  return g;
}

function olla(par, color) {
  const g = new T.Group(); par.add(g);
  const m = mat({ color, roughness: .25, metalness: .6 });
  lathe([[0, 0], [.6, 0], [.68, .06], [.68, .62], [.74, .66], [.62, .66], [.62, .1], [0, .08]], m, [0, 0, 0], g);
  for (const q of [-1, 1]) { const a = mesh(new T.TorusGeometry(.17, .05, 10, 20, Math.PI), m, [q * .72, .48, 0], g); a.rotation.z = -q * 1.571; }
  const s = mesh(new T.CircleGeometry(.55, 24), mat({ color: 0x7a4a10, roughness: .15 }), [0, .42, 0], g, false); s.rotation.x = -1.571;
  return g;
}

function buildRoom() {
  room = new T.Group(); S.add(room);
  mesh(new T.PlaneGeometry(40, 30), mat({ map: losa(), roughness: .35 }), [0, 2, -5], room);
  mesh(new T.PlaneGeometry(40, 20), mat({ color: 0x24120c, roughness: .6 }), [0, -7.2, 2], room).rotation.x = -1.571;
  room.win = []; room.bul = [];
  const marco = mat({ color: 0x5a2c14, roughness: .5 });
  for (const x of [-3.5, 3.5]) {
    const luz = new T.MeshBasicMaterial({ color: new T.Color(0xff9a2e).multiplyScalar(.75) });
    mesh(new T.PlaneGeometry(2.5, 3.6), luz, [x, 1.1, -4.92], room, false);
    for (const d of [-1.3, 0, 1.3]) mesh(new T.BoxGeometry(d ? .2 : .1, 3.9, .2), marco, [x + d, 1.1, -4.86], room);
    for (const d of [-1.85, 0, 1.85]) mesh(new T.BoxGeometry(2.8, .18, .24), marco, [x, 1.1 + d, -4.86], room);
    room.win.push([luz, luz.color.clone()], [glow([x, 1.1, -4.6], 0xff8a2a, 6, room, .22)]);
  }
  // repisa con frascos y sartenes colgadas
  mesh(new T.BoxGeometry(4.4, .16, .7), marco, [0, 2.45, -4.6], room);
  [0xd8452f, 0xf0b429, 0x3f9c5a, 0xe8e0d0].forEach((c, i) => {
    lathe([[0, 0], [.32, 0], [.34, .1], [.34, .7], [.24, .8], [.24, .92], [0, .92]], mat({ color: c, roughness: .3 }), [-1.5 + i, 2.53, -4.55], room);
  });
  for (const x of [-1.2, 1.2]) {
    const m = mat({ color: 0x1c1c22, metalness: .7, roughness: .3 });
    mesh(new T.CylinderGeometry(.55, .5, .12, 32), m, [x, .5, -4.75], room).rotation.x = 1.571;
    mesh(new T.BoxGeometry(.13, .9, .1), m, [x, 1.3, -4.75], room);
  }
  // mesón de madera
  const mad = mat({ color: 0x9a5528, roughness: .45 });
  mesh(new T.BoxGeometry(8.4, .24, 3.2), mad, [0, -3.68, 2.2], room);
  mesh(new T.BoxGeometry(8.2, 3.4, 2.9), mat({ color: 0x1d5560, roughness: .5 }), [0, -5.5, 2.15], room);
  for (const x of [-2.7, 0, 2.7]) mesh(new T.BoxGeometry(.9, .09, .1), mat({ color: 0xffd9a0, metalness: 1, roughness: .25 }), [x, -4.5, 3.66], room);
  // lámpara
  const pant = mat({ color: 0xc23a28, roughness: .35, side: T.DoubleSide });
  lathe([[.1, .55], [.35, .45], [.9, 0]], pant, [0, 3.7, -2.4], room, false);
  mesh(new T.CylinderGeometry(.025, .025, 4), mat({ color: 0x111111 }), [0, 6.2, -2.4], room, false);
  room.bul.push([glow([0, 3.6, -2.3], 0xffc070, 3.6, room, .7)]);

  // pila de platos sucios
  TOWER = new T.Group(); TOWER.position.set(0, -3.55, 1.75); room.add(TOWER);
  const manchas = [0xb3261a, 0xd9960f, 0x5a7d1e, 0x7a3b12];
  TOWER.platos = [];
  for (let i = 0; i < 11; i++) {
    const p = plato(TOWER, [.09 * Math.sin(i * 2.7), i * .14, .07 * Math.cos(i * 3.1)], manchas[i % 4]);
    p.rotation.set(.04 * Math.sin(i * 1.9), i, .05 * Math.cos(i * 2.3));
    p.scale.setScalar(.82);
    TOWER.platos.push(p);
  }
  const met = mat({ color: 0xd8dce6, metalness: 1, roughness: .25 });
  const ten = new T.Group(); ten.position.set(.45, 1.62, .1); ten.rotation.z = -.9; TOWER.add(ten);
  mesh(new T.CapsuleGeometry(.04, .9, 6, 10), met, null, ten);
  for (let i = -1; i < 2; i++) mesh(new T.CapsuleGeometry(.018, .28, 4, 8), met, [i * .07, .66, 0], ten);

  FLY = new T.Group(); S.add(FLY);
  const ala = new T.MeshStandardMaterial({ color: 0xdfeaff, transparent: true, opacity: .65, side: T.DoubleSide });
  FLY.alas = [-1, 1].map((q) => { const a = mesh(new T.CircleGeometry(.11, 14), ala, [q * .09, .08, 0], FLY, false); a.scale.y = .55; return a; });
  mesh(new T.SphereGeometry(.09, 14, 12), mat({ color: 0x14140c, roughness: .3 }), null, FLY).scale.z = 1.4;
  for (const q of [-1, 1]) mesh(new T.SphereGeometry(.035, 8, 8), mat({ color: 0x8a1010 }), [q * .05, .03, .11], FLY);

  BAG = new T.Group(); S.add(BAG);
  const bolsa = mat({ color: 0x14301f, roughness: .28, metalness: .2 });
  lathe([[0, -1.25], [.45, -1.2], [.62, -.9], [.5, -.45], [.16, -.12], [.09, 0], [.2, .2], [0, .14]], bolsa, [0, 0, 0], BAG);

  SPONGE = new T.Group(); S.add(SPONGE);
  mesh(rr(.62, .34, .2, .07), mat({ color: 0xffd23f, roughness: .9 }), null, SPONGE);
  mesh(rr(.62, .12, .22, .04), mat({ color: 0x2f9c4a, roughness: 1 }), [0, .22, 0], SPONGE);
  for (let i = 0; i < 6; i++) mesh(new T.SphereGeometry(.07 + .03 * (i % 3), 12, 10), mat({ color: 0xf4fbff, roughness: .1 }), [-.3 + i * .12, .3 + .05 * (i % 2), .1], SPONGE);

  POTS = new T.Group(); room.add(POTS);
  POTS.ollas = [0xc8ccd6, 0xd8452f, 0x3a6fd8].map((c, i) => { const o = olla(POTS, c); o.position.set([-1.5, .15, 1.55][i], -3.55, [1.7, 1.2, 1.9][i]); return o; });
  EGG = plato(room, [0, -3.55, 3.05]);
  const cl_ = mesh(new T.SphereGeometry(.34, 24, 16), mat({ color: 0xfffdf4, roughness: .25 }), [0, .08, 0], EGG); cl_.scale.set(1.25, .22, 1);
  const ye = mesh(new T.SphereGeometry(.15, 20, 14), mat({ color: 0xffb400, roughness: .12 }), [.04, .15, .03], EGG); ye.scale.y = .6;
  EGG.scale.setScalar(.75);
}

// ---------- tableros de 100 platos
function buildBoard() {
  board = new T.Group(); board.position.set(100, 0, 0); S.add(board);
  mesh(new T.PlaneGeometry(40, 40), mat({ color: 0x123f4a, roughness: .9 }), [0, 0, -.6], board);
  boards = [0, 1].map(() => {
    const g = new T.Group(); board.add(g);
    mesh(rr(3.25, 3.25, .12, .16), mat({ color: 0x0a2229, roughness: .7 }), [0, 0, -.2], g);
    const geo = new T.CylinderGeometry(.125, .09, .06, 20); geo.rotateX(1.5708);
    g.pts = [];
    for (let i = 0; i < 100; i++) {
      const m = mat({ color: 0x2b4a52, roughness: .3, emissive: 0x000000 });
      const p = mesh(geo, m, [-1.35 + (i % 10) * .3, 1.35 - Math.floor(i / 10) * .3, 0], g);
      mesh(new T.TorusGeometry(.07, .012, 6, 20), mat({ color: 0x0a2229 }), [0, 0, .035], p, false);
      g.pts.push(p);
    }
    return g;
  });
}
function llenar(g, n, color, k) {
  g.visible = true;
  g.pts.forEach((p, i) => {
    const on = i < n * k;
    p.material.color.set(on ? color : 0x2b4a52);
    p.material.emissive.set(on ? color : 0x000000);
    p.material.emissiveIntensity = .28;
    p.scale.setScalar(on ? 1 + .25 * Math.max(0, 1 - (n * k - i) / 8) : .9);
  });
}

// ---------- calendario y teléfono
function calendario() {
  const g = new T.Group(); g.position.set(200, 0, 0); S.add(g);
  mesh(new T.PlaneGeometry(40, 40), mat({ color: 0x123f4a, roughness: .9 }), [0, 0, -2], g);
  g.tx = cvt(720, 900, () => {});
  g.hoja = new T.Group(); g.add(g.hoja);
  mesh(rr(3.6, 4.5, .1, .15), mat({ color: 0xfbf7ee }), null, g.hoja);
  mesh(new T.PlaneGeometry(3.45, 4.31), new T.MeshBasicMaterial({ map: g.tx }), [0, 0, .08], g.hoja, false);
  g.draw = (n) => {
    const x = g.tx.c.getContext('2d');
    x.fillStyle = '#fbf7ee'; x.fillRect(0, 0, 720, 900);
    x.fillStyle = '#c0392b'; x.fillRect(0, 0, 720, 150);
    x.fillStyle = '#fff'; x.font = '800 62px F'; x.textAlign = 'center'; x.fillText('QUIÉN COCINÓ', 360, 100);
    ['LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES'].forEach((d, i) => {
      const y = 260 + i * 138;
      x.textAlign = 'left'; x.fillStyle = '#1b1420'; x.font = '800 56px F'; x.fillText(d, 60, y);
      if (i < n) { x.fillStyle = '#0c8fb4'; x.textAlign = 'right'; x.fillText('ELLA ✓', 665, y); }
      x.fillStyle = '#ddd3c4'; x.fillRect(50, y + 36, 620, 5);
    });
    g.tx.needsUpdate = true;
  };
  return g;
}
function telefono() {
  const g = new T.Group(); g.position.set(300, 0, 0); S.add(g);
  mesh(new T.PlaneGeometry(40, 40), mat({ color: 0x123f4a, roughness: .9 }), [0, 0, -5], g);
  for (const [a, b, c, s] of [[-3, 3, 0xff8a2a, 5], [3, 1, 0x25c8ff, 6], [-2.5, -3.5, 0xffc060, 4]]) glow([a, b, -4], c, s, g, .5);
  const p = g.p = new T.Group(); g.add(p);
  mesh(rr(3.5, 6.9, .22, .45), mat({ color: 0x0c0a12, roughness: .25, metalness: .4 }), null, p);
  g.tx = cvt(700, 1400, () => {});
  mesh(rr(3.22, 6.6, .01, .34), new T.MeshBasicMaterial({ map: g.tx }), [0, 0, .13], p, false);
  g.draw = (u) => {
    const x = g.tx.c.getContext('2d');
    x.fillStyle = '#10202a'; x.fillRect(0, 0, 700, 1400);
    x.fillStyle = '#1b3644'; x.fillRect(0, 0, 700, 190);
    x.fillStyle = '#fff'; x.textAlign = 'left'; x.font = '800 48px F'; x.fillText('Casa', 60, 130);
    const globo = (y, s, mio, a) => {
      if (a <= 0) return;
      const q = back(a); x.font = '800 42px F';
      const wd = Math.max(...s.map((l) => x.measureText(l).width)) + 64, h = s.length * 56 + 44;
      const bx = mio ? 666 - wd : 34;
      x.save(); x.translate(mio ? bx + wd : bx, y + h); x.scale(q, q); x.translate(mio ? -wd : 0, -h);
      x.fillStyle = mio ? '#0c7f6a' : '#2a4656'; x.beginPath(); x.roundRect(0, 0, wd, h, 34); x.fill();
      x.fillStyle = '#fff'; s.forEach((l, i) => x.fillText(l, 32, 68 + i * 56)); x.restore();
    };
    globo(300, ['Dejaste el plato', 'en el fregadero'], 1, ss(.3, .7, u));
    globo(520, ['¿A quién le', 'toca hoy?'], 1, ss(2.2, 2.6, u));
    if (u > 3.2) {
      const n = 1 + (Math.floor(u * 3) % 3);
      x.fillStyle = '#2a4656'; x.beginPath(); x.roundRect(34, 740, 180, 92, 40); x.fill();
      x.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { x.globalAlpha = i < n ? 1 : .3; x.beginPath(); x.arc(80 + i * 44, 786, 12, 0, 7); x.fill(); } x.globalAlpha = 1;
    }
    g.tx.needsUpdate = true;
  };
  return g;
}

// ---------- planos
function reset() {
  for (const o of [w.g, m.g, board, CAL, PH, BAG, SPONGE, FLY, POTS, EGG]) o.visible = false;
  boards[0].visible = boards[1].visible = false;
  for (const b of boards) { b.position.set(0, -.2, 0); b.scale.setScalar(1); }
  room.visible = w.g.visible = m.g.visible = TOWER.visible = true;
  w.g.position.set(WX, 0, 0); m.g.position.set(MX, 0, 0); w.g.rotation.y = .42; m.g.rotation.y = -.42;
  TOWER.position.set(0, -3.55, 1.75); TOWER.rotation.set(0, 0, 0); TOWER.scale.setScalar(1);
  key.position.set(-5, 6, 9); key.target.position.set(0, -1, 0);
  for (const c of [w, m]) for (const a of c.arms) a.prop.visible = false;
}
const luzEn = (x) => { key.position.set(x - 4, 6, 10); key.target.position.set(x, 0, 0); };
const solo = (c) => { w.g.visible = c === w; m.g.visible = c === m; if (c) TOWER.visible = false; };
const mosca = (t, x = 0, y = -1.6, z = 2.3, r = .7) => {
  FLY.visible = true;
  FLY.position.set(x + r * Math.sin(t * 3.1), y + .28 * Math.sin(t * 5.3), z + .35 * Math.cos(t * 3.1));
  FLY.rotation.set(0, Math.cos(t * 3.1) > 0 ? 1.3 : -1.3, .2 * Math.sin(t * 9));
  FLY.alas.forEach((a, i) => { a.rotation.y = (i ? 1 : -1) * (.3 + .9 * Math.abs(Math.sin(t * 61))); });
};
const lavar = (c, u, donde = [0, -2.35, 1.7]) => {
  const q = c.w ? -1 : 1;
  const x = q * .35 + .3 * Math.cos(u * 7), y = donde[1] + .24 * Math.sin(u * 7);
  SPONGE.visible = true;
  c.g.updateMatrixWorld();
  SPONGE.position.copy(loc(c, x, y + .38, donde[2] + .1));
  SPONGE.rotation.set(.2, c.g.rotation.y, .3 * Math.sin(u * 7));
  return { p: [x, y, donde[2]], f: [-q * .2, 1, .3], n: [0, .1, 1], h: 'grip', e: [q, -.7, .1] };
};

function define() {
  const id = Object.fromEntries(VO.lines.map((l) => [l.id, l]));
  const limpia = (s) => s.toLowerCase().replace(/[^a-záéíóúñü]/g, '');
  const at = (b, k = 0, veces = 1) => {
    const l = id[`beat_${String(b).padStart(2, '0')}`];
    if (typeof k === 'number') return l.words[k][1];
    let n = 0;
    for (const x of l.words) if (limpia(x[0]) === k && ++n === veces) return x[1];
    throw new Error(`No está «${k}» en la parte ${b}`);
  };
  const add = (t, f) => shots.push([Math.max(0, t - .05), f]);
  const FUENTE = 'Gallup 2019 · 3.062 personas en pareja · EE. UU.';
  const fuente = (u, s = FUENTE) => tx(s, 540, 1545, 32, '#d6f4ff', ap(u, .2));
  const titulo = (u, s, y, sz, c, t0 = 0) => tx(s, 540, y, sz, c, ap(u, t0), pop(u, t0));
  const habla = (t, k = 1) => talk(t) * k;
  const dos = (u, d0 = 19.5, d1 = 18.3, y = -1.5) => cam(0, -.3, lerp(d0, d1, ss(0, 2.5, u)), 0, y, 0);

  // 1
  add(0, (t, u) => {
    PO(w, t, { ...mx(SMK, ANG, ss(1.6, 2, u)), lx: .8, yaw: .12, al: { p: [.75, -2.1, 1.75], f: [1, .35, .5], n: [0, -1, .2], h: 'point', e: [1, -1, 0] } });
    PO(m, t, { ...mx({ lid: .8, mw: .18 }, SHO, ss(2.6, 3, u)), lx: -.8, yaw: -.1 });
    mosca(t, 0, -1.55);
    dos(u, 20.5, 18.6);
    AL.f = () => { titulo(u, '¿QUIÉN LAVA', 250, 120, '#fff'); titulo(u, 'LOS PLATOS?', 385, 120, YE, .12); };
  });
  add(at(1, 'así'), (t, u) => {
    solo(m);
    PO(m, t, { ...SHO, lx: -.5, ly: -.3, yaw: -.12, pitch: -.05 });
    cu(m, lerp(9.8, 8.6, back(ss(0, .3, u))), -.85);
    AL.f = () => titulo(u, '¿TUYOS?', 300, 140, YE, at(1, 'tuyos') - at(1, 'así'));
  });
  // 2
  add(at(2), (t, u) => {
    solo(m);
    PO(m, t, { ...SMK, op: habla(t, .8), lx: .2, yaw: -.1, pitch: .08, ar: { p: [-.15, -2.15, 1.35], f: [.75, .55, -.25], n: [0, 0, -1], h: 'point', e: [-1, -.6, .2] } });
    cu(m, lerp(12.4, 11.2, u / 2), -1.3, -.05, .08);
  });
  add(at(2, 'platos'), (t, u) => {
    solo(null);
    mosca(t, 0, -1.75, 2.4, .9);
    TOWER.rotation.z = .025 * Math.sin(u * 8) * Math.exp(-u);
    cam(lerp(.7, -.5, u / 2.5), -1.0, lerp(12.8, 11.4, u / 2.5), 0, -2.55, 1.75);
    AL.f = () => titulo(u, '¿SEGURO?', 330, 140, '#fff', at(2, 'siempre') - at(2, 'platos'));
  });
  // 3
  add(at(3), (t, u) => {
    PO(w, t, { ...ANG, lx: .9, yaw: .2 });
    PO(m, t, { ...ANG, lx: -.9, yaw: -.2 });
    dos(u);
    AL.f = () => titulo(u, 'EL PROBLEMA', 300, 118, '#fff', .2);
  });
  add(at(3, 'casi'), (t, u) => {
    PO(w, t, { ...mx(SMK, LAU, .3), lx: .3, yaw: -.1, pitch: .08, ar: { p: [-.2, -2.2, 1.3], f: [.75, .5, -.2], n: [0, 0, -1], h: 'point', e: [-1, -.6, .2] } });
    PO(m, t, { ...SMK, lx: -.3, yaw: .1, pitch: .08, al: { p: [.2, -2.25, 1.3], f: [-.75, .5, -.2], n: [0, 0, -1], h: 'point', e: [1, -.6, .2] } });
    dos(u, 18.8, 17.6);
    AL.f = () => { tx('YO HAGO MÁS', 300, 300, 66, CY, ap(u, .2), pop(u, .2)); tx('NO, YO', 790, 390, 80, OR, ap(u, .9), pop(u, .9)); };
  });
  // 4
  add(at(4), (t, u) => {
    solo(null); room.visible = false; board.visible = true; luzEn(100);
    boards[0].scale.setScalar(1.45); boards[0].position.y = -.66;
    const t0 = at(4, 'mitad') - at(4);
    llenar(boards[0], 50, 0x25c8ff, ss(t0, t0 + .9, u));
    cam(100 + lerp(1.4, -.6, ss(0, 5, u)), -.42, lerp(24, 22.6, ss(0, 5, u)), 100, -.42, 0);
    AL.f = () => {
      if (u < t0) titulo(u, '3.000 PERSONAS', 320, 100, '#fff', .3);
      else { tx('ELLAS', 540, 280, 84, CY); titulo(u, `${Math.round(50 * ss(t0, t0 + .9, u))} %`, 440, 160, '#fff', t0); tx('“LAVO YO”', 540, 530, 60, '#fff', ap(u, t0)); }
      fuente(u);
    };
  });
  // 5
  add(at(5), (t, u) => {
    solo(null); room.visible = false; board.visible = true; luzEn(100);
    const k = back(cl(u / .45));
    boards[0].position.set(lerp(0, -1.72, k), -.5, 0); boards[1].position.set(lerp(7, 1.72, k), -.5, 0);
    boards[0].scale.setScalar(1.02); boards[1].scale.setScalar(1.02);
    const t0 = at(5, 'solo') - at(5);
    llenar(boards[0], 50, 0x25c8ff, 1); llenar(boards[1], 34, 0xff8a1c, ss(t0, t0 + .8, u));
    cam(100, -.42, lerp(24.6, 23.6, ss(0, 4, u)), 100, -.42, 0);
    AL.f = () => {
      tx('“LOS LAVA ELLA”', 540, 300, 76, '#fff');
      tx('ELLAS', 290, 500, 64, CY); tx('50 %', 290, 610, 104, '#fff');
      tx('ELLOS', 790, 500, 64, OR, ap(u, .3)); tx(`${Math.round(34 * ss(t0, t0 + .8, u))} %`, 790, 610, 104, '#fff', ap(u, t0), pop(u, t0));
      fuente(u);
    };
  });
  add(at(5, 'estuvo'), (t, u) => {
    solo(w);
    PO(w, t, { lid: .5, low: .2, br: .1, sm: .08, mw: .18, lx: .95, yaw: -.2, roll: .06 });
    cu(w, lerp(10, 9.2, u / 1.5), -.9, .1);
  });
  // 6
  add(at(6), (t, u) => {
    solo(null); room.visible = false; board.visible = true; luzEn(100);
    boards[0].scale.setScalar(1.45); boards[0].position.y = -.66;
    llenar(boards[0], 23, 0xff8a1c, ss(.5, 1.4, u));
    cam(100 + lerp(-1.2, .5, ss(0, 3.5, u)), -.42, 23, 100, -.42, 0);
    AL.f = () => { tx('ELLOS', 540, 280, 84, OR); titulo(u, `${Math.round(23 * ss(.5, 1.4, u))} %`, 440, 160, '#fff', .5); tx('“LAVO YO”', 540, 530, 60, '#fff', ap(u, .8)); fuente(u); };
  });
  add(at(6, 'en'), (t, u) => {
    solo(m);
    PO(m, t, { ...LAU, op: .1 + habla(t, .6), lid: .5, yaw: -.1, pitch: .1, ar: { p: [-.5, -2.0, 1.5], f: [-.1, 1, .2], n: [0, 0, 1], h: 'fist', e: [-1, -.7, 0] } });
    cu(m, lerp(11.8, 10.8, u / 1.6), -1.2, -.1);
  });
  // 7
  add(at(7), (t, u) => {
    solo(w);
    PO(w, t, { ...LAU, op: .2 + .07 * Math.sin(u * 22), yaw: -.12, pitch: .14 + .05 * Math.sin(u * 22), roll: -.08, noblink: 1, al: { p: [.18, -1.95, 1.05], f: [-.7, .8, .1], n: [-.4, 0, -1], h: 'relax', e: [1, -.7, .2] } });
    cu(w, lerp(10.4, 9.4, u), -.95);
  });
  add(at(7, 'apenas'), (t, u) => {
    solo(null); room.visible = false; board.visible = true; luzEn(100);
    boards[0].scale.setScalar(1.45); boards[0].position.y = -.66;
    llenar(boards[0], 14, 0x25c8ff, ss(.2, 1, u));
    cam(100, -.42, lerp(24, 22.4, ss(0, 3, u)), 100, -.42, 0);
    AL.f = () => { tx('ELLAS', 540, 280, 84, CY); titulo(u, `${Math.round(14 * ss(.2, 1, u))} %`, 440, 160, '#fff', .2); tx('“LAVA ÉL”', 540, 530, 60, '#fff', ap(u, .7)); fuente(u); };
  });
  // 8
  add(at(8), (t, u) => {
    solo(m); TOWER.visible = false;
    const brazo = lavar(m, u);
    PO(m, t, { ...LAU, op: .08, lid: .45, lx: 0, ly: -.5, yaw: -.05, pitch: -.1, ar: brazo, al: { p: [.55, -2.4, 1.7], f: [-.5, .7, .3], n: [-1, 0, 0], h: 'grip', e: [1, -.7, 0] } });
    cu(m, lerp(12.6, 11.8, u / 3), -1.5, -.05);
    AL.f = () => titulo(u, 'PLATOS INVISIBLES', 300, 90, '#fff', at(8, 'invisibles') - at(8));
  });
  add(at(8, 'o', 2), (t, u) => {
    PO(w, t, { lid: .55, br: .12, lx: .95, yaw: .08, mw: .16 });
    PO(m, t, { lid: .9, lx: lerp(-.9, .7, ss(.3, .6, u)), yaw: .05, mw: .14, sm: .15, op: .04 });
    dos(u, 19, 17.8);
  });
  // 9
  add(at(9), (t, u) => {
    solo(null); room.visible = false; CAL.visible = true; luzEn(200);
    const t0 = at(9, 'cocinó') - at(9);
    const n = Math.max(0, Math.min(5, Math.floor((u - t0) / .3) + 1));
    CAL.draw(u < t0 ? 0 : n);
    CAL.hoja.rotation.set(-.08, lerp(-.3, .12, ss(0, 3, u)), .03); CAL.hoja.position.y = .35;
    cam(200, 0, lerp(17.6, 16.8, ss(0, 3, u)), 200, 0, 0);
    AL.f = () => titulo(u, '5 CENAS', 300, 140, YE, at(9, 'cinco') - at(9));
  });
  // 10
  add(at(10), (t, u) => {
    solo(m); TOWER.visible = false;
    const sube = back(ss(.9, 1.4, u));
    const px = -.75, py = lerp(-3.3, -1.75, sube);
    PO(m, t, { ...mx({ lid: .6, mw: .17, sm: -.05 }, FAKE, ss(1.6, 2, u)), op: 0, lx: .1, yaw: -.08, pitch: .06, ar: { p: [px, py, 1.5], f: [.2, 1, .2], n: [.3, 0, 1], h: 'fist', e: [-1, -.8, 0] } });
    BAG.visible = true; m.g.updateMatrixWorld(); BAG.position.copy(loc(m, px, py + .25, 1.75)); BAG.rotation.z = .12 * Math.sin(u * 4);
    cu(m, lerp(13, 11.8, u / 2.5), -1.35, -.2);
  });
  // 11
  add(at(11), (t, u) => {
    solo(w);
    PO(w, t, { lid: .55, low: .15, mw: .16, sm: -.08, br: .08, lx: .1, yaw: -.08 });
    cu(w, lerp(9.6, 8.6, u / 1.5), -.85);
    AL.f = () => titulo(u, '1 MINUTO', 300, 140, CY, at(11, 'minuto') - at(11));
  });
  // 12
  add(at(12), (t, u) => {
    solo(w);
    PO(w, t, { ...FAKE, lx: -.6, ly: .4, yaw: .15, roll: .08, al: { p: [.55, -2.2, 1.1], f: [-.2, 1, .1], n: [0, 0, 1], h: 'open', e: [1, -.7, 0] } });
    cu(w, lerp(11, 10, u / 2), -1.1);
  });
  add(at(12, 'usó'), (t, u) => {
    solo(null); TOWER.visible = false; POTS.visible = true;
    const t1 = at(12, 'huevo') - at(12, 'usó');
    POTS.ollas.forEach((o, i) => { const k = ss(i * .18, i * .18 + .3, u); o.position.y = -3.55 + 4 * (1 - k) * (1 - k); o.visible = k > 0; });
    EGG.visible = u > t1; EGG.scale.setScalar(.85 * back(ss(t1, t1 + .3, u)));
    cam(0, lerp(1.5, 1.2, u / 2.5), lerp(19, 17.8, u / 2.5), 0, -2.6, 2);
    AL.f = () => { titulo(u, '3 OLLAS', 360, 140, '#fff', .45); titulo(u, '1 HUEVO', 520, 140, YE, t1); };
  });
  // 13
  add(at(13), (t, u) => {
    solo(w); TOWER.visible = true; TOWER.position.set(-3.1, -3.55, 2.1);
    const brazo = lavar(w, u * .8);
    PO(w, t, { ...SAD, lid: .45, ly: -.6, pitch: -.14, yaw: .06, al: brazo, ar: { p: [-.55, -2.4, 1.7], f: [.5, .7, .3], n: [1, 0, 0], h: 'grip', e: [-1, -.7, 0] } });
    cu(w, lerp(13.4, 12.2, u / 3), -1.55, .05);
    AL.f = () => titulo(u, 'NO ES CHISTE', 300, 108, '#fff', .3);
  });
  add(at(13, 'la'), (t, u) => {
    PO(w, t, { ...ANG, op: .06 + .1 * Math.abs(Math.sin(u * 10)), lx: .9, yaw: .25, al: { p: [.6, -2.1, 1.6], f: [.6, .8, .3], n: [0, 0, 1], h: 'open', e: [1, -1, 0] } });
    PO(m, t, { ...ANG, op: .05 + .1 * Math.abs(Math.cos(u * 9)), lx: -.9, yaw: -.25, ar: { p: [-.6, -2.1, 1.6], f: [-.6, .8, .3], n: [0, 0, 1], h: 'open', e: [-1, -1, 0] } });
    dos(u, 19.2, 17.6);
    AL.f = () => { titulo(u, 'MÁS PELEAS', 300, 128, YE, .25); fuente(u, 'Council on Contemporary Families · 2018'); };
  });
  // 14
  add(at(14), (t, u) => {
    PO(w, t, { ...ANG, lx: .9, yaw: lerp(.3, .1, ss(.8, 1.2, u)), op: .04 + .09 * Math.abs(Math.sin(u * 11)) });
    PO(m, t, { ...ANG, lx: -.9, yaw: -.2, op: .04 + .09 * Math.abs(Math.cos(u * 8)) });
    mosca(t, 0, -1.55);
    cam(lerp(-.9, .9, u / 2.4), -.3, 19, 0, -1.5, 0);
  });
  add(at(14, 'los'), (t, u) => {
    solo(null);
    mosca(t, 0, -1.7, 2.5, .8);
    TOWER.scale.set(1, 1 + .18 * back(ss(.1, .5, u)), 1);
    cam(-.3, lerp(-1.4, -.6, u / 1.6), lerp(11.6, 10.4, u / 1.6), 0, -2.35, 1.75);
    AL.f = () => titulo(u, 'SIGUEN AHÍ', 330, 130, '#fff', .2);
  });
  // 15
  add(at(15), (t, u) => {
    PO(w, t, { lid: .8, sm: .12, mw: .2, lx: .5, yaw: -.15 });
    PO(m, t, { lid: .8, sm: .05, mw: .18, lx: -.5, yaw: .15 });
    dos(u, 20.5, 18.4);
    AL.f = () => { const a = at(15, 'ensucia') - at(15); titulo(u, 'QUIEN COCINA', 280, 100, CY, at(15, 'cocina') - at(15)); titulo(u, 'ENSUCIA CON CUIDADO', 400, 76, '#fff', a); };
  });
  add(at(15, 'y'), (t, u) => {
    solo(m); TOWER.visible = true; TOWER.position.set(3.3, -3.55, 2.0);
    const k = back(ss(.2, .6, u));
    SPONGE.visible = true; m.g.updateMatrixWorld(); SPONGE.position.copy(loc(m, -.4, lerp(-4.2, -1.55, k), 1.75)); SPONGE.rotation.set(.2, -.42, .1);
    PO(m, t, { ...mx(SHO, SAD, ss(.6, 1, u)), lx: -.4, ly: -.6, yaw: -.1, pitch: -.1, ar: { p: [-.4, lerp(-3.3, -1.9, k), 1.6], f: [.1, 1, .2], n: [0, 0, 1], h: 'grip', e: [-1, -.7, 0] } });
    cu(m, lerp(14, 13, u / 2), -.7, -.1);
    AL.f = () => { titulo(u, 'QUIEN COME,', 280, 104, OR, .1); titulo(u, 'LAVA', 440, 170, YE, at(15, 'lava') - at(15, 'y')); };
  });
  // 16
  add(at(16), (t, u) => {
    solo(null); room.visible = false; PH.visible = true; luzEn(300);
    PH.draw(u);
    PH.p.rotation.set(-.05, lerp(.24, -.08, ss(0, 3.4, u)), -.03);
    cam(300, 0, lerp(19, 17.6, ss(0, 3.6, u)), 300, .4, 0);
    AL.f = () => titulo(u, 'MÁNDASELO', 245, 108, YE, .15);
  });
  add(at(16, 'pregúntale'), (t, u) => {
    const k = ss(1.0, 1.3, u);
    PO(w, t, { ...mx(SMK, FAKE, k), lx: lerp(.8, .1, k), yaw: lerp(.25, .08, k), al: { p: [.7, -2.15, 1.7], f: [1, .4, .5], n: [0, -1, .2], h: 'point', e: [1, -1, 0] } });
    PO(m, t, { ...mx(SHO, FAKE, k), lx: lerp(-.8, -.1, k), yaw: lerp(-.2, -.08, k) });
    mosca(t, 0, -1.55);
    dos(u, 21, 18.6);
    AL.f = () => { const a = at(16, 'toca') - at(16, 'pregúntale'); titulo(u, 'COMENTA:', 250, 92, '#fff', a); titulo(u, '¿QUIEN COCINÓ', 385, 100, YE, a + .2); titulo(u, 'O QUIEN COMIÓ?', 505, 100, YE, a + .3); };
  });
}

const iniciar = async () => {
  await document.fonts.load('800 60px F'); await load(); VO = await (await fetch('voz.json')).json();
  R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H, false);
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  S = new T.Scene(); S.background = new T.Color(0x081e26); C = new T.PerspectiveCamera(30, W / H, .5, 80); env();
  hemi = new T.HemisphereLight(0x9ad0e8, 0x4a2410, 1.1); S.add(hemi);
  key = new T.DirectionalLight(0xffd9b0, 3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
  key.shadow.bias = -.0006; key.shadow.normalBias = .03; key.shadow.radius = 4; S.add(key, key.target);
  rimC = new T.DirectionalLight(0x2cc4ff, 2.6); rimC.position.set(8, 3, -6); rimM = new T.DirectionalLight(0xff9a3a, 2.8); rimM.position.set(-8, 3, -6); S.add(rimC, rimM);
  buildRoom(); buildBoard(); CAL = calendario(); PH = telefono();
  w = new Char('W', { cloth: 0xffb0ff }); m = new Char('M', { cloth: 0x80c8ff }); S.add(w.g, m.g);
  mkCaps(); define(); shots.sort((a, b) => a[0] - b[0]);
  window.irAFrame = (f, fps) => { window.frame(f / fps, 0); };
  window.duracion = VO.dur;
  window.__VIDEOCODE_LISTO__ = true;
};

window.frame = (t, q = .92) => {
  let s = shots[0]; for (const x of shots) if (t >= x[0] - 1e-4) s = x;
  reset(); AL.f = null; s[1](t, t - s[0]);
  C.updateMatrixWorld(); R.render(S, C); X.drawImage(R.domElement, 0, 0);
  const g = X.createRadialGradient(540, 900, 700, 540, 960, 1250); g.addColorStop(0, 'rgba(3,10,16,0)'); g.addColorStop(1, 'rgba(3,10,16,.5)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  if (AL.f) AL.f(); caps(t);
  return q ? O.toDataURL('image/jpeg', q) : 0;
};
iniciar();
