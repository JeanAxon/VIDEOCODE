// «Dormir bien»: examen de cuatro posturas, cama vista desde arriba y corte lateral para la almohada.
const VIDEO = {
  fondo: 0x0d1430, ambiente: [0xaac0ff, 0x40302a], principal: 0xffe0b8, contraluz: [0x4a8cff, 0xffa85a],
  ella: { cloth: 0xc9a0ff }, el: { cloth: 0xfff2c8, beard: 0, must: 1 },
};

const E = {};
const grupo = () => extra(new T.Group());

/** Cojín abombado: esfera «cuadrada». */
function cojin(ancho, alto, fondo, color, pos, padre) {
  const g = new T.SphereGeometry(1, 48, 32);
  const p = g.attributes.position;
  const f = (v) => Math.sign(v) * Math.pow(Math.abs(v), .45);
  for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)) * ancho / 2, f(p.getY(i)) * alto / 2, p.getZ(i) * fondo / 2);
  g.computeVertexNormals();
  return mesh(g, mat({ color, roughness: .85 }), pos, padre);
}
const capsula = (a, b, r, color, padre) => {
  const va = v3(...a), vb = v3(...b), d = vb.clone().sub(va);
  const o = mesh(new T.CapsuleGeometry(r, d.length(), 8, 24), mat({ color, roughness: .8 }), null, padre);
  o.position.copy(va).addScaledVector(d, .5);
  o.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize());
  return o;
};

function escenario() {
  mesh(new T.PlaneGeometry(60, 50), mat({ color: 0x16224a, roughness: .9 }), [0, 0, -6], room);

  // Cama vista desde arriba
  const cama = E.cama = grupo();
  mesh(rr(9.4, 1.5, .8, .5), mat({ color: 0x6b3f22, roughness: .5 }), [0, 2.5, -1.6], cama);
  mesh(rr(8.6, 11, .5, .4), mat({ color: 0xa9c4f0, roughness: .9 }), [0, -3.2, -1.55], cama);
  cojin(4.4, 3.0, .9, 0xf6f3ee, [0, .1, -1.05], cama);
  const cobija = E.cobija = new T.Group(); cama.add(cobija);
  cojin(9.2, 6.2, 1.5, 0x2f6fd0, [0, -6.3, 1.0], cobija);
  cojin(9.0, .75, .6, 0xf6f3ee, [0, -3.45, 1.55], cobija);
  for (let i = 0; i < 26; i++) mesh(new T.SphereGeometry(.07, 10, 8), mat({ color: 0xffd23f }), [-3.6 + (i % 7) * 1.2 + (i % 2) * .4, -4.4 - Math.floor(i / 7) * .85, 1.78], cobija);
  E.rodillas = new T.Group(); cobija.add(E.rodillas);
  cojin(2.4, 1.5, 1.4, 0x2f6fd0, [1.05, -3.45, 1.4], E.rodillas).rotation.z = -.35;
  // mesita con despertador
  const reloj = E.mini = new T.Group(); cama.add(reloj); reloj.position.set(2.25, 2.0, -.6);
  mesh(new T.CylinderGeometry(.45, .45, .3, 32), mat({ color: 0xe8443a }), [0, 0, 0], reloj).rotation.x = Math.PI / 2;
  mesh(new T.CircleGeometry(.36, 32), mat({ color: 0xffffff }), [0, 0, .17], reloj);
  mesh(rr(.05, .26, .03, .02), mat({ color: 0x111111 }), [0, .1, .2], reloj);
  mesh(rr(.19, .05, .03, .02), mat({ color: 0x111111 }), [.08, 0, .2], reloj);
  for (const q of [-1, 1]) mesh(new T.SphereGeometry(.15, 16, 12), mat({ color: 0xffc040, metalness: .8, roughness: .3 }), [q * .33, .43, 0], reloj);

  // Corte lateral: él acostado de costado sobre el colchón
  const lado = E.lado = grupo();
  mesh(rr(12, 1.5, 2.6, .35), mat({ color: 0xa9c4f0, roughness: .9 }), [1, -2.2, -.2], lado);
  mesh(rr(12.4, 9, 2.8, .2), mat({ color: 0x6b3f22 }), [1, -7.4, -.2], lado);
  E.almohadas = [[.22, 0xff5a4a], [1.0, 0xff8a7a], [.74, 0x8be28b]].map(([h, c]) => {
    const a = cojin(2.3, h, 2.0, c, [.35, -1.45 + h / 2, -.1], lado); return a;
  });
  E.tapa = new T.Group(); lado.add(E.tapa);
  cojin(4.2, 2.3, 1.5, 0x2f6fd0, [4.9, -.3, .7], E.tapa);

  // Piernas vistas de cerca (entre las rodillas / bajo las rodillas)
  const entre = E.entre = grupo();
  mesh(rr(9, 10, .4, .4), mat({ color: 0xa9c4f0, roughness: .9 }), [0, -1, -1.2], entre);
  const pierna = (dx, z, g) => { capsula([-1.7 + dx, 1.9, z], [.9 + dx, -.6, z], .48, 0xf2a62c, g); capsula([.9 + dx, -.6, z], [-.7 + dx, -3.4, z], .4, 0xf2a62c, g); mesh(new T.SphereGeometry(.4, 24, 16), mat({ color: 0xd9a080 }), [-.85 + dx, -3.75, z], g).scale.set(1.3, .8, .8); };
  pierna(-.75, 0, entre); E.otra = new T.Group(); entre.add(E.otra); pierna(.75, 1.0, E.otra);
  capsula([-2.5, 2.0, .1], [-1.0, 2.0, 1.0], .75, 0xf2a62c, entre);
  E.rodilla = cojin(1.5, 2.3, .7, 0x8be28b, [.9, -.65, .5], entre); E.rodilla.rotation.z = .1;

  const bajo = E.bajo = grupo();
  mesh(rr(12, 1.3, 2.4, .3), mat({ color: 0xa9c4f0, roughness: .9 }), [0, -2.6, -.2], bajo);
  mesh(rr(12.4, 9, 2.6, .2), mat({ color: 0x6b3f22 }), [0, -7.75, -.2], bajo);
  capsula([-2.6, -1.5, 0], [-.2, -.2, 0], .5, 0xf2a62c, bajo);
  capsula([-.2, -.2, 0], [1.9, -1.55, 0], .4, 0xf2a62c, bajo);
  mesh(new T.SphereGeometry(.42, 24, 16), mat({ color: 0xd9a080 }), [2.25, -1.4, 0], bajo).scale.set(.8, 1.4, .8);
  cojin(1.9, .8, 1.7, 0xfff2c8, [-3.4, -1.55, -.1], bajo);
  capsula([-3.0, -1.55, 0], [-2.5, -1.5, 0], .65, 0xf2a62c, bajo);
  E.cuna = cojin(1.9, 1.15, 1.8, 0x8be28b, [-.15, -1.35, .1], bajo);

  // Reloj grande: siete horas
  const hora = E.hora = grupo();
  mesh(new T.CylinderGeometry(1.9, 1.9, .5, 64), mat({ color: 0xf6f3ee }), [0, -.6, 0], hora).rotation.x = Math.PI / 2;
  mesh(new T.TorusGeometry(1.92, .2, 20, 64), mat({ color: 0xffc040, metalness: .9, roughness: .25 }), [0, -.6, .26], hora);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; mesh(new T.SphereGeometry(i % 3 ? .06 : .11, 12, 8), mat({ color: 0x222833 }), [Math.sin(a) * 1.55, -.6 + Math.cos(a) * 1.55, .3], hora); }
  const aguja = (l, g, c) => { const p = new T.Group(); p.position.set(0, -.6, .4); hora.add(p); mesh(rr(g, l, .08, g / 3), mat({ color: c }), [0, l / 2 - .1, 0], p); return p; };
  E.hh = aguja(1.0, .17, 0x222833); E.mm = aguja(1.45, .1, 0xe8443a);
  for (const q of [-1, 1]) mesh(new T.SphereGeometry(.55, 24, 16), mat({ color: 0xe8443a }), [q * 1.45, 1.25, -.1], hora);
}

function ocultar() {
  for (const c of [w, m]) { c.g.rotation.set(0, 0, 0); c.g.position.set(0, 0, 0); }
  E.cobija.visible = true; E.tapa.visible = true; E.mini.visible = false; E.otra.visible = true; E.cuna.visible = true; E.rodillas.visible = false;
}

// ---------- ayudas
const vista = (x, y, d, px = 0, py = 0) => cam(x + px, y + py, d, x, y, 0);
const acerca = (u, a, b, dur = 2) => lerp(a, b, ss(0, dur, u));
const pp = (p) => { const q = p.clone().project(C); return [(q.x + 1) * 540, (1 - q.y) * 960]; };
const enCabeza = (c, x = 0, y = 0, z = 0) => pp(loc(c, x, y - .36, z));

const DORM = { lid: 0, low: .5, sm: .2, mw: .2, blink: 1, noblink: 1 };
const RONCA = { lid: 0, low: .3, op: .55, mw: .17, bi: .06, bo: -.02, noblink: 1, teeth: .5 };
const DOLOR = { lid: .25, low: .7, tilt: .25, bi: .14, sm: -.4, mw: .24, op: .12, teeth: 1.8 };
const tapados = { p: [.7, -4.4, 0], f: [0, -1, 0], n: [0, 0, 1] };
const AR = { p: [-.8, -4.4, 0], f: [0, -1, 0], n: [0, 0, 1] };

/** Él en la cama. modo: abajo | arriba | lado. */
function acostado(t, modo, cara = {}, x = 0) {
  E.cama.visible = true; m.g.position.x = x;
  if (modo === 'abajo') {
    m.g.rotation.y = Math.PI;
    PO(m, t, { ...DOLOR, ...cara, yaw: 2.0, roll: .12, ar: { p: [-1.55, -1.1, -.35], f: [0, 1, 0], n: [0, 0, 1], e: [-2.1, -2.7, -.2], h: 'open' }, al: { p: [1.55, -1.1, -.35], f: [0, 1, 0], n: [0, 0, 1], e: [2.1, -2.7, -.2], h: 'open' } });
  } else if (modo === 'lado') {
    m.g.rotation.y = 1.15; m.g.rotation.z = -.1;
    E.rodillas.visible = false;
    PO(m, t, { ...DORM, ...cara, roll: -.06, ar: { p: [-.5, -2.55, 1.05], f: [.3, 1, .1], n: [1, 0, 0], e: [-1.0, -3.3, .3], h: 'relax' }, al: tapados });
  } else PO(m, t, { ...DORM, ...cara, ar: AR, al: tapados });
}
function ellaAlLado(t, cara, x = -1.75, giro = .25) {
  w.g.visible = true; w.g.position.set(x, -.25, .1); w.g.rotation.y = giro; w.g.rotation.z = -.08;
  PO(w, t, { ...cara, ar: { p: [-.55, -4.4, 0] }, al: { p: [.55, -4.4, 0] } });
}

// ---------- rótulos
function sello(u, texto, y, color, t0 = 0) {
  const a = ap(u, t0); if (a <= 0) return;
  const s = lerp(2.2, 1, cl((u - t0) / .16));
  X.save(); X.translate(540, y); X.rotate(-.14); X.scale(s, s); X.globalAlpha = a; X.font = '800 112px F'; X.textAlign = 'center'; X.textBaseline = 'middle';
  const an = X.measureText(texto).width + 70;
  X.fillStyle = 'rgba(255,255,255,.94)'; X.fillRect(-an / 2, -90, an, 180); X.strokeStyle = color; X.lineWidth = 14; X.strokeRect(-an / 2 + 14, -76, an - 28, 152);
  X.fillStyle = color; X.fillText(texto, 0, 6); X.restore();
}
const cabe = (texto, tam) => { X.font = `800 ${tam}px F`; return Math.min(tam, tam * 920 / X.measureText(texto).width); };
const cabecera = (u, chico, grande, color, t0 = 0) => { if (chico) titulo(u, chico, 215, 52, '#fff', t0); titulo(u, grande, 345, cabe(grande, 104), color, t0); };
function punto([x, y], t, r = 60) {
  const k = 1 + .18 * Math.sin(t * 9);
  const g = X.createRadialGradient(x, y, 4, x, y, r * k); g.addColorStop(0, 'rgba(255,50,30,.95)'); g.addColorStop(.6, 'rgba(255,60,30,.45)'); g.addColorStop(1, 'rgba(255,60,30,0)');
  X.fillStyle = g; X.beginPath(); X.arc(x, y, r * k, 0, 6.3); X.fill();
}
function zetas(t, [x, y], grande = 1) {
  for (let i = 0; i < 3; i++) { const k = (t * .7 + i / 3) % 1; tx('Z', x + 40 + k * 170 * grande, y - k * 300 * grande, (50 + k * 80) * grande, '#bfe4ff', Math.sin(k * 3.14)); }
}
/** Línea de la columna sobre el corte lateral: recta = verde, doblada = roja. */
function columna(u, bien) {
  const cabeza = pp(m.f.localToWorld(v3(0, 0, .6)));
  const cuello = pp(loc(m, 0, -1.45, .9));
  const cadera = pp(loc(m, 0, -3.3, .9));
  const color = bien ? '#4dff88' : '#ff4a3a';
  X.save(); X.globalAlpha = ap(u, .1); X.lineCap = X.lineJoin = 'round';
  for (const [g, c] of [[30, '#140a18'], [16, color]]) { X.strokeStyle = c; X.lineWidth = g; X.beginPath(); X.moveTo(...cadera); X.lineTo(...cuello); X.lineTo(...cabeza); X.stroke(); }
  for (const p of [cadera, cuello, cabeza]) { X.fillStyle = '#fff'; X.beginPath(); X.arc(p[0], p[1], 15, 0, 6.3); X.fill(); }
  X.restore();
}
/** Corte lateral. alt: 0 baja, 1 alta, 2 correcta. */
function lateral(t, alt, cara = {}) {
  E.lado.visible = true;
  E.almohadas.forEach((a, i) => { a.visible = i === alt; });
  m.g.rotation.z = Math.PI / 2; m.g.position.set(-.05, .02, 0);
  PO(m, t, { ...DORM, ...(alt === 2 ? {} : { bi: .12, sm: -.3, low: .7, tilt: .2 }), ...cara, roll: alt === 0 ? .4 : alt === 1 ? -.4 : 0, ar: AR, al: tapados });
  w.g.visible = false;
  luzEn(.8);
}

function barras(u, destaca) {
  const filas = [['Lado izquierdo', 0.0, '#4dff88'], ['Boca arriba', 0.6, '#ffd23f'], ['Lado derecho', 1.2, '#ff6a4a']];
  X.save(); X.globalAlpha = ap(u, .05); X.fillStyle = 'rgba(12,18,44,.94)'; X.beginPath(); X.roundRect(60, 430, 960, 760, 40); X.fill();
  X.textAlign = 'center'; X.fillStyle = '#fff'; X.font = '800 52px F'; X.fillText('Tiempo con ácido en el esófago', 540, 520);
  X.fillStyle = '#bfd4ff'; X.font = '800 36px F'; X.fillText('57 pacientes · % de la noche (mediana)', 540, 575);
  filas.forEach(([n, v, c], i) => {
    const y = 670 + i * 180, k = ss(.15 + i * .15, .7 + i * .15, u);
    X.globalAlpha = ap(u, .05) * (destaca === undefined || destaca === i ? 1 : .65);
    X.textAlign = 'left'; X.fillStyle = '#fff'; X.font = '800 46px F'; X.fillText(n, 110, y);
    X.fillStyle = '#26315c'; X.beginPath(); X.roundRect(110, y + 24, 660, 56, 20); X.fill();
    X.fillStyle = c; X.beginPath(); X.roundRect(110, y + 24, Math.max(18, 660 * v / 1.2 * k), 56, 20); X.fill();
    X.textAlign = 'right'; X.font = '800 58px F'; X.fillText(`${v.toFixed(1)} %`, 975, y + 74);
  });
  X.restore();
}

function planos({ at, add }) {
  // 1 gancho
  add(0, (t, u) => { acostado(t, 'abajo'); w.g.visible = false; vista(0, -1.5, acerca(u, 19.5, 17.5)); AL.f = () => { cabecera(u, '¿CÓMO SE DUERME', '¿BIEN?', '#ffd23f', -1); }; });
  add(at(1, 'y'), (t, u) => { acostado(t, 'abajo'); w.g.visible = false; vista(.1, -1.0, acerca(u, 11.5, 10.5, 1.2), 2, .6); AL.f = () => { punto(pp(v3(0, -1.45, .5)), t, 110); titulo(u, '¡CRAC!', 430, 130, '#ff6a4a', .35); }; });

  // 2 boca abajo
  add(at(2, 'boca'), (t, u) => { acostado(t, 'abajo'); w.g.visible = false; vista(.1, -.8, acerca(u, 13, 12, 1), -3.5, -1.2); AL.f = () => cabecera(u, 'POSTURA 1', 'BOCA ABAJO', '#fff', -1); });
  add(at(2), (t, u) => { acostado(t, 'abajo'); w.g.visible = false; vista(0, -1.4, acerca(u, 20, 19), -4, 1); AL.f = () => cabecera(u, 'POSTURA 1', 'BOCA ABAJO', '#fff'); });
  add(at(2, 'gira'), (t, u) => { acostado(t, 'abajo', { lid: .5, low: .2 }); w.g.visible = false; vista(0, -.5, acerca(u, 10, 9), -1.2, -.4); AL.f = () => { titulo(u, 'cabeza girada', 330, 76, '#ffd23f', .1); titulo(u, 'HORAS', 450, 110, '#fff', .4); }; });
  add(at(2, 'sufren'), (t, u) => { acostado(t, 'abajo'); w.g.visible = false; E.cobija.position.y = -1.3; vista(0, -1.9, acerca(u, 17, 16), 2.5, 1.5); AL.f = () => { punto(pp(v3(0, -1.45, .5)), t, 90); if (u > .5) punto(pp(v3(0, -3.6, .7)), t, 120); titulo(u, 'cuello', 330, 80, '#ff8a7a', .05); titulo(u, '+ espalda baja', 440, 80, '#ff8a7a', .55); }; });
  add(at(2, 'reprobado'), (t, u) => { acostado(t, 'abajo', { lid: .15, sm: -.5 }); w.g.visible = false; vista(0, -1.3, acerca(u, 15.5, 15, .5)); AL.f = () => sello(u, 'REPROBADO', 1040, '#d8231b', .05); });

  // 3 boca arriba
  add(at(3), (t, u) => { acostado(t, 'arriba'); w.g.visible = false; vista(0, -1.5, acerca(u, 19, 17.8), 1.5, .5); AL.f = () => cabecera(u, 'POSTURA 2', 'BOCA ARRIBA', '#fff'); });
  add(at(3, 'espalda'), (t, u) => { acostado(t, 'arriba', { sm: .45, mw: .27 }); w.g.visible = false; vista(0, -.55, acerca(u, 9.6, 9)); AL.f = () => titulo(u, 'la espalda descansa', 330, 76, '#4dff88', .1); });
  add(at(3, 'sobre'), (t, u) => { E.bajo.visible = true; w.g.visible = m.g.visible = false; E.cuna.visible = u > .25; E.cuna.position.x = lerp(3.5, -.15, back((u - .25) / .6)); vista(-.3, -.9, acerca(u, 22, 20), 1, 2); AL.f = () => { cabecera(u, 'almohada', 'BAJO LAS RODILLAS', '#8be28b', .1); }; });

  // 4 ronquidos
  add(at(4), (t, u) => { acostado(t, 'arriba', { ...RONCA, op: .35 + .25 * Math.abs(Math.sin(t * 3)) }); w.g.visible = false; vista(0, -.6, acerca(u, 12, 9.5, 1.5), -.8, -1.2); AL.f = () => { zetas(t, enCabeza(m, .7, .1, .8), .8); titulo(u, '¿RONCAS?', 300, 120, '#ff8a7a', .2); }; });
  add(at(4, 'así'), (t, u) => { acostado(t, 'arriba', { ...RONCA, op: .35 + .25 * Math.abs(Math.sin(t * 3)) }, 1.0); ellaAlLado(t, { ...ANG, lid: .75, lx: .9, yaw: .5, mw: .2 }, -1.65, .35); vista(-.2, -1.3, acerca(u, 20, 18.8)); AL.f = () => { zetas(t, enCabeza(m, .3, .1, .8), .6); cabecera(u, 'boca arriba empeoran', 'RONQUIDOS Y APNEA', '#ff8a7a', .2); fuente(u, 'Sleep Foundation'); }; });

  // 5 de lado
  add(at(5), (t, u) => { acostado(t, 'lado'); w.g.visible = false; vista(0, -1.4, acerca(u, 19, 17.5), -1.8, .6); AL.f = () => cabecera(u, 'POSTURA 3', 'DE LADO', '#fff'); });
  add(at(5, 'mejor'), (t, u) => { acostado(t, 'lado', { sm: .4 }, 1.0); ellaAlLado(t, { ...DORM, sm: .45, roll: .12, noblink: 1 }); vista(-.2, -1.3, acerca(u, 19.5, 18.5), 0, 1.5); AL.f = () => { sello(u, 'APROBADO', 1090, '#128a3a', .25); titulo(u, 'mejor si roncas', 330, 84, '#4dff88', .1); }; });

  // 6 almohada
  add(at(6), (t, u) => { const i = Math.floor(u / .35) % 3; lateral(t, i); vista(1.0, -.5, acerca(u, 20, 18.5), -1, 1.5); AL.f = () => cabecera(u, 'todo depende de', 'LA ALMOHADA', '#ffd23f'); });

  // 7 alta / baja
  add(at(7), (t, u) => { lateral(t, 1); vista(1.0, -.4, acerca(u, 18.5, 18)); AL.f = () => { columna(u, false); cabecera(u, 'MUY ALTA', 'cuello doblado', '#ff8a7a'); }; });
  add(at(7, 'dobla'), (t, u) => { lateral(t, 1); vista(.8, -.1, acerca(u, 11.5, 11)); AL.f = () => { columna(u + 1, false); punto(pp(loc(m, 0, -1.4, 1)), t, 85); titulo(u, '✕ MUY ALTA', 330, 90, '#ff8a7a', 0); }; });
  add(at(7, 'baja') - .35, (t, u) => { lateral(t, 0); vista(1.0, -.4, acerca(u, 18, 17.4), 2, 1); AL.f = () => { columna(u, false); cabecera(u, 'MUY BAJA', 'la cabeza cae', '#ff8a7a'); }; });

  // 8 correcta
  add(at(8), (t, u) => { lateral(t, 2, { sm: .4 }); E.almohadas[2].position.x = lerp(-3.4, .35, back(u / .55)); vista(1.0, -.4, acerca(u, 19, 17.5), -1.5, .8); AL.f = () => cabecera(u, 'LA CORRECTA', 'llena el hueco', '#8be28b'); });
  add(at(8, 'entre'), (t, u) => { lateral(t, 2, { sm: .45 }); E.almohadas[2].position.x = .35; vista(.6, -.6, acerca(u, 11, 10.3)); AL.f = () => { const a = pp(v3(.35, -.6, 1.4)), b = pp(v3(.35, -1.25, 1.4)); tx('↕', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 40, 130, '#fff', ap(u, .1)); titulo(u, 'cabeza ↔ colchón', 330, 80, '#8be28b', .1); }; });
  add(at(8, 'columna'), (t, u) => { lateral(t, 2, { sm: .45 }); E.almohadas[2].position.x = .35; vista(1.1, -.4, acerca(u, 17.5, 16.8), 0, 2.5); AL.f = () => { columna(u, true); cabecera(u, 'columna', 'DERECHA ✓', '#4dff88'); zetas(t, enCabeza(m, 0, .9, 0), .7); }; });

  // 9 rodillas
  add(at(9), (t, u) => { E.entre.visible = true; w.g.visible = m.g.visible = false; const k = back((u - .5) / .7); E.otra.position.x = lerp(-.55, .25, ss(.4, .9, u)); E.rodilla.position.x = lerp(4.5, .35, k); vista(0, -.9, acerca(u, 20, 18.5), 0, 0); AL.f = () => cabecera(u, 'y una delgada', 'ENTRE RODILLAS', '#8be28b'); });
  add(at(9, 'rodillas'), (t, u) => { E.entre.visible = true; w.g.visible = m.g.visible = false; E.otra.position.x = .25; E.rodilla.position.x = .35; vista(.2, -.7, acerca(u, 13, 12.2), 3, -1.5); AL.f = () => { titulo(u, 'cadera alineada ✓', 330, 80, '#4dff88', .1); fuente(u, 'Sleep Foundation'); }; });

  // 10 ácido
  const burbujas = (t) => { for (let i = 0; i < 9; i++) { const k = (t * .55 + i / 9) % 1; const p = pp(v3(Math.sin(i * 2.3 + t * 2) * .22, lerp(-3.0, -1.25, k), 1.2)); X.fillStyle = `rgba(150,255,60,${.9 * Math.sin(k * 3.14)})`; X.beginPath(); X.arc(p[0], p[1], 14 + (i % 3) * 8, 0, 6.3); X.fill(); } };
  add(at(10), (t, u) => { acostado(t, 'arriba', { ...DOLOR, lid: .8, low: .2, op: .3, ly: -.4 }); w.g.visible = false; E.cobija.position.y = -.8; vista(0, -1.4, acerca(u, 15, 13.5), 1.2, .8); AL.f = () => { burbujas(t); titulo(u, '¿ÁCIDO DE NOCHE?', 320, 100, '#b8ff4a', .05); }; });
  add(at(10, 'estudio'), (t, u) => { acostado(t, 'arriba', DORM); w.g.visible = m.g.visible = false; vista(0, -1.5, 19); AL.f = () => { barras(u); titulo(u, 'UN ESTUDIO', 310, 96, '#fff', 0); fuente(u, 'Schuitenmaker et al., Am J Gastroenterology'); }; });
  add(at(10, 'izquierdo'), (t, u) => { acostado(t, 'lado', { sm: .45 }); w.g.visible = false; vista(0, -1.2, acerca(u, 14, 13), 1, 1); AL.f = () => { cabecera(u, 'ganó el lado', 'IZQUIERDO', '#4dff88'); sello(u, '0.0 %', 1100, '#128a3a', .5); fuente(u, 'Schuitenmaker et al., Am J Gastroenterology'); }; });
  add(at(10, 'derecho'), (t, u) => { acostado(t, 'arriba', DORM); w.g.visible = m.g.visible = false; vista(0, -1.5, 19); AL.f = () => { barras(u + 1, u < .9 ? 2 : 1); fuente(u + 1, 'Schuitenmaker et al., Am J Gastroenterology'); }; });

  // 11 horas
  const agujas = (t, k = 0) => { E.hora.position.y = .45; E.mm.rotation.z = lerp(-t * 5, -6.2832 * Math.round(t * 5 / 6.2832), k); E.hh.rotation.z = lerp(-t * .45, -6.2832 * 7 / 12, k); };
  add(at(11), (t, u) => { E.hora.visible = true; w.g.visible = m.g.visible = false; agujas(t); E.hora.rotation.z = .04 * Math.sin(t * 40) * (u < .9 ? 1 : 0); vista(0, -.8, acerca(u, 22, 20), -2, 1); AL.f = () => cabecera(u, 'la postura no basta', '¿Y LAS HORAS?', '#ffd23f'); });
  add(at(11, 'adulto'), (t, u) => { E.hora.visible = true; w.g.visible = m.g.visible = false; agujas(t, ss(0, .5, u)); E.hora.rotation.z = 0; vista(0, -.6, acerca(u, 18.5, 17.5)); AL.f = () => { cabecera(u, 'un adulto', 'MÍNIMO 7 h', '#4dff88'); fuente(u, 'CDC · sueño en adultos'); }; });

  // 12 cierre
  add(at(12), (t, u) => { acostado(t, 'arriba', { lid: .85, low: .1, sm: -.2, bi: .1, tilt: .15, op: habla(t, .6), noblink: 0, ly: -.2 }); w.g.visible = false; vista(0, -.8, acerca(u, 13, 12), -2, .3); AL.f = () => { titulo(u, '¿dolor o ronquidos fuertes?', 310, 62, '#fff', .05); titulo(u, 'VE AL MÉDICO', 440, 104, '#ff8a7a', .7); }; });
  add(at(12, 've'), (t, u) => { acostado(t, 'arriba', { lid: 1, sm: -.3, bi: .12, tilt: .2, op: .1, noblink: 0, lx: .5 }); w.g.visible = false; vista(.2, -.45, acerca(u, 8.8, 8.3), 1.6, -.6); AL.f = () => titulo(u, 'VE AL MÉDICO', 290, 104, '#ff8a7a', 0); });
  const opcion = (modo, rot) => (t, u) => { acostado(t, modo, modo === 'abajo' ? {} : { sm: .4 }); w.g.visible = false; vista(0, -1.3, acerca(u, 16.5, 15.5, .8), rot, .4); AL.f = () => cabecera(u, '¿TÚ AMANECES…', rot < 0 ? 'DE LADO?' : rot > 0 ? '¿BOCA ABAJO?' : '¿BOCA ARRIBA?', '#ffd23f'); };
  add(at(12, 'lado'), opcion('lado', -1.5));
  add(at(12, 'arriba'), opcion('arriba', 0));
  add(at(12, 'abajo'), opcion('abajo', 1.5));
  add(at(12, 'abajo') + .85, (t, u) => {
    E.cama.visible = true; m.g.position.set(.75, -.1, .2); m.g.rotation.set(0, Math.PI, .5);
    PO(m, t, { ...DORM, yaw: 2.0, ar: { p: [-2.3, -2.0, -.2], f: [-1, .2, 0], n: [0, 0, 1], h: 'open' }, al: { p: [2.2, -1.0, -.3], f: [.4, 1, 0], n: [0, 0, 1], h: 'open' } });
    ellaAlLado(t, { ...ANG, lid: .55, lx: .8, yaw: .25 }, -2.0, .2);
    vista(-.2, -1.4, acerca(u, 20.5, 19.5));
    AL.f = () => { titulo(u, '¿Y TÚ CÓMO', 250, 96, '#fff', 0); titulo(u, 'AMANECES?', 370, 120, '#ffd23f', 0); zetas(t, enCabeza(m, 0, .8, 0), .7); };
  });
}
