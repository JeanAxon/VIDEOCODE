// Ropa de época sobre los personajes de persona.js: romano, campesino medieval y mandil. Se usan igual que crearPersona:
//   persona('novio', { crear: crearRomano }) · persona('hijo', { crear: crearCampesino }) · persona('madre', { crear: crearConMandil })
// La tela se apoya en las piernas en cada pose, así que no asoman los muslos. Tipos adultos de persona.js.
import * as T from 'three';
import { mesh, mat, cvt } from '../motor/web/formas.js';
import { tela, crearZapato } from './ropa.js';
import { crearFaldaViva, ahora } from './falda_viva.js';
import { medirTelas, orillar } from './tejidos.js';
import { crearPersona } from './persona.js';
import { plegar, uvFalda, mapaTorso, mapaMangaCorta, mapaManga, mapaPierna, mapaFalda, mapaDelantal, mapaPeto, mapaCapucha } from './pliegues.js';

const V = (x, y) => new T.Vector2(x, y), lim = (x) => Math.min(1, Math.max(0, x)), sua = (x) => { x = lim(x); return x * x * (3 - 2 * x); };
const YC = .15; // altura de la cintura sobre la cadera
const cueroDe = (color) => mat({ color, roughness: .65 });
/** Cada pose hace caer la tela. Varias prendas en la misma persona se suman. */
function alPosar(p, vivas) {
  p.moldear?.(); // busto y barriga, también en esta prenda
  const antes = p.posar.bind(p), v = new T.Vector3();
  p.posar = (o = {}) => { const r = antes(o), pies = p.piernas.map((m) => m.pie.getWorldPosition(v).toArray()); for (const x of vivas) x.caer(pies, null, o.piso ?? null, o.rodillas, ahora(), o.asiento ?? null); return r; };
  p.posar(); medirTelas(p.grupo); if (p.pliegues !== 1) p.plegar?.(); return p;
}
/**
 * Cuerpo y falda de una pieza, ceñidos con cinturón. sobra: tela que cae sobre el cinturón. largo: 1 = rodilla.
 * adorno(x, y, bajo): metros dentro (+) o fuera (-) del segundo color; bajo: metros hasta el borde, o null en el cuerpo.
 */
function sayo(p, { color, franja, largo, sobra, adorno, cinto, tipo }) {
  let torso, falda; p.grupo.traverse((o) => { if (o.geometry?.type !== 'LatheGeometry') return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (b.max.y > .6 && b.min.y > -.1) torso = o; if (b.min.y < -.45) falda = o; });
  const F = p.ficha, R = p.rTorso, k = Math.max(R(.08) / .288, R(.42) / .297), paño = plegar(tela(color, { tipo, franja, side: T.DoubleSide }), mapaFalda());
  const s = (r) => k * (.292 + (r - .292) * sobra);
  const perfil = [[k * .27, YC - .03], [k * .292, YC - .012], [s(.318), YC + .012], [s(.334), YC + .045], [s(.334), YC + .09], [Math.max(s(.326), R(.32) + .008), .32], [Math.max(s(.322), R(.45) + .008), .45], [R(.6) + .008, .6], ...F.torso.filter(([, y]) => y > .64).map(([x, y]) => [x + .004, y])];
  const g = new T.LatheGeometry(new T.SplineCurve(perfil.map(([x, y]) => V(x, y))).getPoints(80), 288), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i), y = a.getY(i), z = a.getZ(i), r = Math.hypot(x, z), t = Math.atan2(x, z), baja = 1 - sua((y - YC) / .42), alto = sua((y - YC + .03) / .05);
    const q = (r + sobra * alto * baja * (.011 * Math.sin(t * 13 + 1.4 * Math.sin(t * 3)) + .006 * Math.sin(t * 23 + 2)) + .006 * (1 - baja) * Math.sin(t * 5 + y * 16)) / r;
    a.setXYZ(i, x * q, y - .012 * sobra * alto * (1 - sua((y - YC) / .09)) * (1 + Math.sin(t * 7)), z * q);
  }
  g.computeVertexNormals(); torso.geometry = g; torso.material = plegar(tela(color, { tipo, franja, side: T.DoubleSide }), mapaTorso(perfil.map(([, y]) => y), F.cuello)); orillar(torso, (i, x, y) => [1, adorno(x / k, y, null)]);
  const cuero = cueroDe(cinto), banda = mesh(new T.LatheGeometry([[.296, -.026], [.312, -.022], [.315, 0], [.312, .022], [.296, .026]].map(([x, y]) => V(x * k, y)), 96), cuero, [0, YC - .022, 0], p.torso); banda.scale.z = F.hondo;
  // de la cintura al borde: caída recta con pliegues que nacen del cinturón
  const COL = 160, L = F.pierna[0] * .96 * largo, pts = Array.from({ length: 30 }, (_, i) => V(k * (.286 + .034 * sua(i / 12)), YC - .02 - i / 29 * (L + YC - .02))); pts.push(V(k * .312, -L + .004), V(k * .308, -L + .008));
  const h = new T.LatheGeometry(pts, COL), b = h.attributes.position, filas = pts.length;
  for (let i = 0; i < b.count; i++) { const x = b.getX(i), y = b.getY(i), z = b.getZ(i), t = Math.atan2(x, z), cae = sua((YC - y) / .5), o = 1 - (1 - F.hondo) * (1 - .35 * cae) * Math.cos(t) ** 2, r = Math.hypot(x, z) * o + (.004 + .013 * cae) * (Math.sin(t * 14 + .8 * Math.sin(t * 3)) + .4 * Math.sin(t * 25 + 1)); b.setXYZ(i, Math.sin(t) * r, y, Math.cos(t) * r); }
  uvFalda(h, YC - .02, -L); const caida = mesh(h, paño, null, p.grupo); caida.userData.falda = true; orillar(caida, (i) => { const j = i % filas, d = Math.max(0, 1 - j / 29) * (L + YC); return [d, adorno(b.getX(i - j + 4) / k, -1, d)]; }); falda.visible = false; falda.geometry = new T.BufferGeometry();
  p.vestido = { k, radio: (y) => { let r = R(Math.min(y, F.cuello * .95)); for (let i = 1; i < perfil.length; i++) if (y >= perfil[i - 1][1] && y <= perfil[i][1]) r = perfil[i - 1][0] + (perfil[i][0] - perfil[i - 1][0]) * (y - perfil[i - 1][1]) / (perfil[i][1] - perfil[i - 1][1]); return Math.max(r, k * .3) + .006; }, bajo: (y) => k * (.286 + .034) + .022 };
  p.moldear?.(caida, p.grupo); return { cuero, k, F, viva: crearFaldaViva(p, { largo: 1, vuelo: 1, tela: caida, torso: p.torso }) };
}
const nudo = (p, cuero, k, F) => { const g = new T.Group(); g.position.set(.05, YC - .022, .318 * k * F.hondo); p.torso.add(g); mesh(new T.SphereGeometry(.026, 20, 16), cuero, [0, 0, 0], g).scale.set(1.1, 1, .6); for (const [x, l, q] of [[-.012, .15, -.1], [.016, .12, .14]]) { const c = mesh(new T.CapsuleGeometry(.0105, l, 6, 12), cuero, [x + q * l * .5, -l / 2, .004], g); c.rotation.z = q; c.scale.z = .5; } };
/** La manga cuelga del brazo: por debajo queda más tela que por encima. */
const mangas = (p, color, tipo, radios) => { const e = p.ficha.rManga[0] / .098, lana = plegar(tela(color, { tipo, orilla: 'y', side: T.DoubleSide }), mapaMangaCorta()), vieja = p.brazos[0].manga.material; p.torso.traverse((o) => { if (o.material === vieja) o.material = lana; }); for (const m of p.brazos) { m.manga.material = lana; const antes = m.manga.poner; m.manga.poner = (via) => antes(via, radios.map((r) => r * e), (u, d) => .006 * sua((u - .15) / .4) * Math.sin(5 * Math.atan2(d.x, d.z + .4 * d.y) + 9 * u) + .003 * Math.exp(-(((u - .93) / .03) ** 2)) + (tipo === 'lino' ? .026 : .006) * sua((u - .2) / .7) * Math.max(0, -d.y)); } };
/** Quita el zapato que trae la persona y devuelve el grupo del pie, para ponerle otro. */
const descalzar = (q) => { for (const o of q.pie.children) o.visible = false; const G = new T.Group(); q.pie.add(G); return G; };

/** Vivo cosido donde la túnica toca el cuello: tapa la unión. */
function ribeteCuello(p, color) {
  const F = p.ficha, rn = F.rCuello + .006, alto = (r) => { let a = F.cuello * .72, b = F.cuello; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (p.rTorso(m) + .006 > r) a = m; else b = m; } return a; };
  const l = Array.from({ length: 48 }, (_, i) => { const t = i / 48 * Math.PI * 2, x = Math.sin(t) * rn, z = Math.cos(t) * rn; return new T.Vector3(x, alto(Math.hypot(x, z / F.hondo)), z); }); mesh(new T.TubeGeometry(new T.CatmullRomCurve3(l, true), 120, .0095, 12, true), tela(color, { tipo: 'lino' }), null, p.torso);
}
/** Romano: túnica hasta la rodilla con dos franjas, cinturón y sandalias. familia: romano */
export function crearRomano(tipo = 'novio', { color = '#ece0c4', franja = '#8c2338', largo = 1, ...o } = {}) {
  const p = crearPersona(tipo, { ...o, ropa: 'vestido' }), raya = (x) => .024 - Math.abs(Math.abs(x) - .135), F0 = p.ficha;
  const { cuero, k, F, viva } = sayo(p, { color, franja, largo, sobra: 1, cinto: '#5b3417', tipo: 'lino', adorno: (x) => raya(x) });
  ribeteCuello(p, color);
  nudo(p, cuero, k, F); mangas(p, color, 'lino', [.104, .112, .122, .134]);
  for (const q of p.piernas) {
    const G = descalzar(q), piel = q.canilla.material, bola = (x, y, z, r, a = 1, b = 1, c = 1) => mesh(new T.SphereGeometry(r, 24, 18), piel, [x, y, z], G).scale.set(a, b, c);
    bola(0, -.03, .055, .058, .86, .72, 2.05); bola(0, -.03, -.03, .05, .9, 1, 1); bola(q.s * -.004, -.052, .135, .05, 1.08, .55, 1);
    [[-.036, .176, .021], [-.008, .184, .0165], [.014, .178, .015], [.032, .168, .0135], [.047, .154, .012]].forEach(([x, z, d]) => bola(q.s * x, -.064, z, d, 1, .9, 1.25));
    const s = new T.Shape(); s.absellipse(0, 0, .066, .15, 0, Math.PI * 2); mesh(new T.ExtrudeGeometry(s, { depth: .014, bevelEnabled: false, curveSegments: 40 }), cuero, [0, -.072, .062], G).rotation.x = Math.PI / 2;
    for (const [z, y, r, rz, x] of [[.115, -.05, .06, .62, 0], [.05, -.034, .06, .86, .25], [-.02, .03, .056, .86, 1.45]]) { const c = mesh(new T.TorusGeometry(r, .0085, 10, 40), cuero, [0, y, z], G); c.scale.y = rz; c.rotation.x = x; }
  }
  return alPosar(p, [viva]);
}

/** Campesino medieval: sayo corto de lana con ribete, camisa de lino, capucha caída, calzas, botas y bolsa al cinto. familia: campesino */
export function crearCampesino(tipo = 'hijo', { color = '#8a5a2b', ribete = '#5d3a1a', capucha = '#4d6b3c', calzas = '#4a5261', largo = .66, ...o } = {}) {
  const p = crearPersona(tipo, { ...o, ropa: 'vestido' }), F0 = p.ficha;
  const { cuero, k, F, viva } = sayo(p, { color, franja: ribete, largo, sobra: .35, cinto: '#3f2614', tipo: 'lana', adorno: (x, y, d) => (d === null ? -1 : .045 - d) });
  mangas(p, color, 'lana', [.102, .100, .094, .098]); const lino = tela('#e9dcc0', { tipo: 'lino' }), lana = plegar(tela(calzas, { tipo: 'lana' }), mapaPierna(), .7);
  for (const m of p.brazos) m.carne.material = plegar(tela('#e9dcc0', { tipo: 'lino' }), mapaManga()); // manga de la camisa, ceñida hasta la muñeca
  for (const q of p.piernas) {
    q.muslo.material = q.canilla.material = q.entera.material = lana; const G = descalzar(q); G.add(crearZapato({ tobillo: F.tobillo, L: 1.4, tipo: 'mocasin', color: '#4b2d18' }));
    const caña = mesh(new T.LatheGeometry([[.050, -.03], [.066, 0], [.067, .05], [.071, .085], [.078, .092], [.080, .078], [.074, .062]].map(([x, y]) => V(x, y)), 48), mat({ color: '#4b2d18', roughness: .7, side: T.DoubleSide }), [0, 0, -.012], G); caña.scale.z = 1.08;
  }
  // capucha caída: rollo de tela alrededor del cuello y la bolsa por detrás
  const paño = tela(capucha, { tipo: 'lana', side: T.DoubleSide }), rc = F.rCuello, yc = F0.cuello, anillo = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2, d = Math.cos(a); return new T.Vector3(Math.sin(a) * (rc + .078), yc - .052 - .040 * Math.max(0, d) + .030 * Math.max(0, -d), d * (rc + .066) - .006); });
  const g = new T.TubeGeometry(new T.CatmullRomCurve3(anillo, true), 160, .046, 22, true), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), t = Math.atan2(x, z), q = 1 + .035 * Math.sin(t * 9 + y * 40); a.setXYZ(i, x * q, y, z * q); } g.computeVertexNormals(); mesh(g, plegar(tela(capucha, { tipo: 'lana', side: T.DoubleSide }), mapaCapucha()), null, p.torso);
  const atras = new T.SphereGeometry(.125, 40, 30), b = atras.attributes.position; for (let i = 0; i < b.count; i++) { const x = b.getX(i), y = b.getY(i), z = b.getZ(i), pico = lim(-y / .125); b.setXYZ(i, x * (1 - .72 * pico ** 1.5) * 1.1, y * 1.25 + .006 * Math.sin(x * 60), z * .5 * (1 - .4 * pico) + .006 * Math.sin(y * 50 + x * 30)); } atras.computeVertexNormals();
  mesh(atras, paño, [0, yc - .15, -(p.rTorso(yc - .16) * F.hondo + .030)], p.torso).rotation.x = .10;
  // escote de lino con cordón cruzado
  const pecho = (x, y, e) => { const r = p.rTorso(y) + .010 + e; return new T.Vector3(x, y, F.hondo * Math.sqrt(Math.max(.0001, r * r - x * x))); };
  const y1 = yc - .10, y0 = yc - .30, pt = [], ix = []; for (let j = 0; j <= 16; j++) for (let i = 0; i <= 8; i++) { const v = pecho((i / 4 - 1) * (.004 + .040 * (1 - j / 16)), y1 + (y0 - y1) * j / 16, .010); pt.push(v.x, v.y, v.z); if (j && i) { const n = j * 9 + i; ix.push(n - 10, n - 1, n - 9, n - 9, n - 1, n); } }
  const esc = new T.BufferGeometry(); esc.setAttribute('position', new T.Float32BufferAttribute(pt, 3)); esc.setIndex(ix); esc.setAttribute('uv', new T.Float32BufferAttribute(pt.flatMap((_, i) => (i % 3 === 2 ? [] : [pt[i]])), 2)); esc.computeVertexNormals(); const li = lino.clone(); li.side = T.DoubleSide; mesh(esc, li, null, p.torso);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const y = y1 - .035 - i * .036, w = .034 - i * .006; mesh(new T.TubeGeometry(new T.CatmullRomCurve3([pecho(-s * w, y, .012), pecho(0, y - .014, .017), pecho(s * w, y - .028, .012)]), 12, .0042, 8), cuero, null, p.torso); }
  // hebilla y bolsa
  const z = .316 * k * F.hondo; mesh(new T.TorusGeometry(.024, .006, 10, 28), mat({ color: '#b08a3c', metalness: .75, roughness: .35 }), [0, YC - .022, z], p.torso).scale.set(1.15, 1, 1);
  const an = -.95, bolsa = new T.Group(); bolsa.position.set(Math.sin(an) * .332 * k, YC - .075, Math.cos(an) * .332 * k * F.hondo + .012); bolsa.rotation.y = an; p.torso.add(bolsa); const piel = cueroDe('#7a4a24'); mesh(new T.SphereGeometry(.058, 28, 22), piel, [0, -.045, .012], bolsa).scale.set(1, 1.05, .62); mesh(new T.CylinderGeometry(.030, .036, .03, 24), piel, [0, .014, .010], bolsa).scale.z = .62; mesh(new T.TorusGeometry(.033, .005, 8, 24), cuero, [0, .004, .010], bolsa).rotation.x = Math.PI / 2;
  return alPosar(p, [viva]);
}

/**
 * Mandil encima de lo que lleve la persona (camisa, suéter, vestido, túnica o sayo): peto, tirantes, cintas con moño y bolsillo.
 * ponerMandil(p, { color, ribete, largo, peto, bolsillo }) → p
 */
export function ponerMandil(p, { color = '#e9dfc8', ribete = '#b5522f', largo = .92, peto = true, bolsillo = true } = {}) {
  const F = p.ficha, R = p.vestido?.radio || ((y) => Math.max(p.rTorso(Math.max(.02, y)), p.rTorso(.06) * 1.045) + .012), H = F.hondo, paño = plegar(tela(color, { side: T.DoubleSide }), mapaPeto()), hilo = tela(ribete, { rx: 1, ry: 10 }), yc = F.cuello, YT = YC - .01;
  const en = (a, y, e = .008) => { const r = R(y) + e; return new T.Vector3(Math.sin(a) * r, y, Math.cos(a) * r * H); }, tubo = (l, r, m, padre, n = 60) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(l), n, r, 10), m, null, padre);
  const hoja = (fn, n, m, mt, padre) => { const g = new T.PlaneGeometry(1, 1, n, m), q = g.attributes.position; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const v = fn(i / n * 2 - 1, j / m); q.setXYZ(j * (n + 1) + i, v.x, v.y, v.z); } g.computeVertexNormals(); return mesh(g, mt, null, padre); };
  if (peto) {
    const y1 = yc * .80, an = (y) => .98 - .42 * sua((y - YT) / (y1 - YT) * 1.1), borde = [];
    hoja((u, v) => { const y = y1 + (YT - .01 - y1) * v; return en(u * an(y), y); }, 40, 36, paño, p.torso);
    for (let j = 0; j <= 12; j++) { const y = YT + (y1 - YT) * j / 12; borde.push(en(-an(y), y)); } for (let i = 1; i < 10; i++) borde.push(en((i / 5 - 1) * an(y1), y1)); for (let j = 12; j >= 0; j--) { const y = YT + (y1 - YT) * j / 12; borde.push(en(an(y), y)); }
    tubo(borde, .0085, hilo, p.torso, 180);
    for (const s of [-1, 1]) tubo([en(s * an(y1) * .94, y1 - .008, .010), en(s * .5, y1 + (yc - y1) * .45, .014), new T.Vector3(s * F.rCuello * 1.45, yc + .004, F.rCuello * .72), new T.Vector3(s * F.rCuello * 1.42, yc + .022, -F.rCuello * .35), new T.Vector3(s * F.rCuello * .7, yc + .012, -F.rCuello * 1.28), new T.Vector3(0, yc + .006, -F.rCuello * 1.42)], .011, hilo, p.torso, 70);
  }
  // cintas alrededor de la cintura y moño atrás
  const cinta = mesh(new T.LatheGeometry([[0, -.020], [.010, -.016], [.012, 0], [.010, .016], [0, .020]].map(([x, y]) => V(R(YT) + .004 + x, y)), 96), hilo, [0, YT, 0], p.torso); cinta.scale.z = H;
  const m = new T.Group(); m.position.set(0, YT, -(R(YT) + .022) * H - .006); p.torso.add(m); mesh(new T.SphereGeometry(.022, 18, 14), hilo, null, m).scale.z = .7;
  for (const s of [-1, 1]) { const lazo = mesh(new T.TorusGeometry(.040, .0095, 10, 30), hilo, [s * .046, .008, 0], m); lazo.scale.set(1.15, .62, .8); lazo.rotation.z = s * .25; tubo([new T.Vector3(s * .006, -.01, 0), new T.Vector3(s * .03, -.07, -.012), new T.Vector3(s * .045, -.16, -.006)], .0095, hilo, m, 20); }
  // delantero: cae desde la cintura y se apoya en las piernas, por encima de la otra ropa
  const A = 1.12, L = F.pierna[0] * largo, pts = Array.from({ length: 34 }, (_, i) => V(1, YT - i / 33 * (L + YT))), g = new T.LatheGeometry(pts, 84, -A, A * 2), b = g.attributes.position, base = p.vestido ? p.vestido.bajo : (y) => Math.max(R(.03), F.cadera + F.rMuslo[0]) + .012, filas = pts.length, col = b.count / filas;
  for (let i = 0; i < b.count; i++) { const y = b.getY(i), t = Math.atan2(b.getX(i), b.getZ(i)), cae = sua((YT - y) / .5), r0 = R(YT) + .008 + (base(y) + .008 - R(YT)) * sua((YT - y) / .16), o = 1 - (1 - H) * (1 - .35 * cae) * Math.cos(t) ** 2, r = r0 * o + .010 * cae * Math.sin(t * 9 + .6 * Math.sin(t * 4)); b.setXYZ(i, Math.sin(t) * r, y, Math.cos(t) * r); }
  const ancho = 2 * A * (R(YT) + .05), alto = L + YT, dibujo = cvt(1024, Math.round(1024 * alto / ancho), (x, w, h) => {
    const m = w / ancho, marco = (d, c, l, guion) => { x.strokeStyle = c; x.lineWidth = l * m; x.setLineDash(guion ? [.0065 * m, .004 * m] : []); x.strokeRect(d * m, -9, w - 2 * d * m, h - d * m + 9); };
    x.fillStyle = color; x.fillRect(0, 0, w, h); marco(.011, ribete, .022); marco(.026, 'rgba(40,24,10,.45)', .002, true);
    if (bolsillo) { const a = .22 * m, y = .16 * m, q = .15 * m; x.fillStyle = 'rgba(60,40,20,.10)'; x.fillRect(w / 2 - a / 2 - 3, y + 6, a + 6, q + 4); x.fillStyle = color; x.fillRect(w / 2 - a / 2, y, a, q); x.setLineDash([]); x.strokeStyle = ribete; x.lineWidth = .007 * m; x.strokeRect(w / 2 - a / 2, y, a, q); x.fillStyle = ribete; x.fillRect(w / 2 - a / 2, y, a, .018 * m); x.strokeStyle = 'rgba(40,24,10,.5)'; x.lineWidth = .002 * m; x.setLineDash([.0065 * m, .004 * m]); x.strokeRect(w / 2 - a / 2 + .009 * m, y - 9, a - .018 * m, q); x.beginPath(); x.moveTo(w / 2, y + .018 * m); x.lineTo(w / 2, y + q); x.stroke(); }
  }), paño2 = plegar(tela('#ffffff', { claro: 1.19, blanco: 0, side: T.DoubleSide, map: dibujo }), mapaDelantal(.4, { reves: true }));
  const delante = mesh(g, paño2, null, p.grupo); delante.userData.mandil = true; p.moldear?.(delante, p.grupo);
  return alPosar(p, [crearFaldaViva(p, { largo: 1, vuelo: 1, tela: delante, torso: p.torso, holgura: p.vestido || faldaPropia(p) ? .056 : .024 })]);
}
const faldaPropia = (p) => { let hay = false; p.grupo.traverse((o) => { if (o.geometry?.type === 'LatheGeometry' && o.geometry.boundingBox?.min.y < -.45) hay = true; }); return hay; };
/** Persona de hoy con mandil: { ropa, mandil: { color, ribete, largo, peto, bolsillo } }. familia: mandil */
export function crearConMandil(tipo = 'madre', { ropa = 'camisa', mandil = {}, ...o } = {}) { return ponerMandil(crearPersona(tipo, { ...o, ropa }), mandil); }
