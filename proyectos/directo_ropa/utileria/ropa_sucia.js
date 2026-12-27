import * as T from 'three';
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js';
import { mesh, mat, rr, cvt } from '../motor/web/formas.js';

const bola = (r, m, p, g) => mesh(new T.SphereGeometry(r, 28, 20), m, p, g);
const ruido = (x, y, z) => Math.sin(x * 9 + 1.3 * Math.sin(y * 7)) * .5 + Math.sin(y * 13 + z * 8) * .3 + Math.sin(z * 17 + x * 6) * .2;

/**
 * Mancha de grasa líquida que empapa la tela: no es un muñeco, es una capa con la misma forma que la prenda y la cara dibujada en ella.
 * const g = crearGrasa(); g.enTela(prenda, [u, v], tam) o g.enBulto(malla, [x, y, z], [rx, ry, rz], tam) → capa; g.dibujar(t, {...}) cada fotograma. familia: mancha
 */
export function crearGrasa() {
  const N = 640, lienzo = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
  const M = lienzo(), C = lienzo(), B = lienzo(), m = M.getContext('2d'), c = C.getContext('2d'), b = B.getContext('2d');
  const map = new T.CanvasTexture(C), bump = new T.CanvasTexture(B); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  const material = new T.MeshPhysicalMaterial({ map, bumpMap: bump, bumpScale: 5, transparent: true, depthWrite: false, roughness: .2, clearcoat: 1, clearcoatRoughness: .08, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const X = 320, Y = 262;
  /** humor: feliz|enojo|susto|mareo|debil · abre 0 a .35 · k: tamaño · escurre: largo de los chorros · suelta: 0 a 1, se parte en gotas · gira: endereza la cara */
  const dibujar = (t = 0, { humor = 'feliz', abre = 0, mira = [0, 0], k = 1, escurre = 1, suelta = 0, gira = 0 } = {}) => {
    m.clearRect(0, 0, N, N); m.fillStyle = m.strokeStyle = '#fff'; m.lineCap = 'round'; const R = 150 * k;
    m.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2, r = R * (1 + .075 * Math.sin(3 * a + 1) + .055 * Math.sin(5 * a + 2.2) + .03 * Math.sin(8 * a) + .012 * Math.sin(a * 4 + t * 3)); m.lineTo(X + Math.cos(a) * r * 1.16, Y + Math.sin(a) * r); } m.fill();
    [[-.62, .62, 30], [-.18, 1.05, 24], [.3, .45, 34], [.72, .85, 22]].forEach(([q, l, w], i) => { const x = X + q * R, y0 = Y + R * .55, y1 = y0 + R * .42 + l * 105 * k * escurre * (1 + .06 * Math.sin(t * 1.7 + i * 2)); m.lineWidth = w * k; m.beginPath(); m.moveTo(x, y0); m.lineTo(x, y1); m.stroke(); m.beginPath(); m.ellipse(x, y1, w * .62 * k, w * .8 * k, 0, 0, 7); m.fill(); });
    [[-1.42, -.5, 15], [1.45, -.3, 18], [1.28, .75, 11], [-1.36, .62, 12], [-.5, -1.35, 10], [.75, -1.26, 13]].forEach(([x, y, r]) => { m.beginPath(); m.ellipse(X + x * 150 * k, Y + y * 150 * k, r, r * .85, 0, 0, 7); m.fill(); });
    for (let i = 0; i < 22 * suelta; i++) { const a = i * 2.4, r = R * 1.1 + 24 + (i * 37 % 60) * suelta; m.beginPath(); m.arc(X + Math.cos(a) * r, Y + Math.sin(a) * r * .8 + 60 * ((t * .5 + i * .37) % 1), 6 + i % 4 * 3, 0, 7); m.fill(); }
    c.clearRect(0, 0, N, N);
    const tinta = (color, alfa, blur) => { c.save(); c.globalAlpha = alfa; c.filter = blur ? `blur(${blur}px)` : 'none'; c.drawImage(M, 0, 0); c.restore(); c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = color; c.fillRect(0, 0, N, N); c.restore(); };
    tinta('#6e4a1e', .5, 13); c.save(); const H = tinta.capa ||= lienzo(), h = H.getContext('2d'); h.clearRect(0, 0, N, N); h.drawImage(M, 0, 0); h.globalCompositeOperation = 'source-atop';
    const g = h.createRadialGradient(X, Y, R * .2, X, Y, R * 1.35); g.addColorStop(0, '#e2a026'); g.addColorStop(.7, '#cf8a14'); g.addColorStop(1, '#a8660a'); h.fillStyle = g; h.fillRect(0, 0, N, N); h.globalCompositeOperation = 'source-over'; c.globalAlpha = .93; c.drawImage(H, 0, 0); c.restore();
    b.fillStyle = '#000'; b.fillRect(0, 0, N, N); b.save(); b.filter = 'blur(9px)'; b.drawImage(M, 0, 0); b.restore();
    // cara, dibujada en el propio líquido
    c.save(); c.translate(X, Y - 4); c.rotate(gira); c.scale(k, k); const ab = Math.min(1, abre * 3.2), s = humor === 'susto' ? Math.max(.7, ab) : ab, oy = { debil: .4, enojo: .78, susto: 1.18 }[humor] || 1;
    for (const q of [-1, 1]) { c.fillStyle = '#fffaf0'; c.strokeStyle = '#6e3f06'; c.lineWidth = 6; c.beginPath(); c.ellipse(q * 50, -34, 34, 38 * oy, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#1a0c04'; c.beginPath(); c.arc(q * 50 + mira[0] * 14, -34 - mira[1] * 15 * oy, humor === 'susto' ? 13 : 17, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(q * 50 + mira[0] * 14 - 5, -40 - mira[1] * 15 * oy, 5, 0, 7); c.fill();
      const [d, e] = { enojo: [16, -4], susto: [-12, 14], debil: [-15, -4], mareo: [10, 0] }[humor] || [-4, 6]; c.strokeStyle = '#2a1404'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(q * 24, -86 - e + d); c.lineTo(q * 80, -86 - e - d * .6); c.stroke(); }
    if (s > .06) { c.fillStyle = '#2a0606'; c.beginPath(); c.ellipse(0, 52, humor === 'susto' ? 30 : 42, 8 + s * 36, 0, 0, 7); c.fill(); if (s > .3) { c.fillStyle = '#d8586a'; c.beginPath(); c.ellipse(0, 58 + s * 22, 24, 13 * s, 0, 0, 7); c.fill(); } }
    else { c.strokeStyle = '#2a1404'; c.lineWidth = 10; c.beginPath(); if (humor === 'feliz') c.arc(0, 28, 38, .5, Math.PI - .5); else c.arc(0, 88, 36, Math.PI + .5, -.5); c.stroke(); }
    c.restore(); map.needsUpdate = bump.needsUpdate = true;
  };
  const capa = (g, padre) => { const o = new T.Mesh(g, material); o.renderOrder = -1; o.receiveShadow = true; o.visible = false; padre.add(o); return o; };
  /** Comparte los vértices de la prenda: se arruga y ondea con ella. centro en [u, v] de la tela; tam: fracción del ancho. */
  const enTela = (malla, [u0, v0], tam) => { const o = malla.geometry, g = new T.BufferGeometry(), a = o.attributes.uv, uv = new Float32Array(a.count * 2), ind = [], [tu, tv] = Array.isArray(tam) ? tam : [tam, tam];
    for (let i = 0; i < a.count; i++) { uv[i * 2] = (a.getX(i) - u0) / tu + .5; uv[i * 2 + 1] = (a.getY(i) - v0) / tv + .59; }
    for (let i = 0; i < o.index.count; i += 3) { const q = [0, 1, 2].map((j) => o.index.getX(i + j)); if (q.some((n) => uv[n * 2] > -.2 && uv[n * 2] < 1.2 && uv[n * 2 + 1] > -.2 && uv[n * 2 + 1] < 1.2)) ind.push(...q); }
    g.setAttribute('position', o.attributes.position); g.setAttribute('normal', o.attributes.normal); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(ind); return capa(g, malla); };
  /** Proyectada sobre una prenda con volumen (un bulto, el torso). */
  const enBulto = (malla, pos, giro, tam, hondo = .3) => { const suelta = new T.Mesh(malla.geometry); suelta.updateMatrixWorld(true); const g = new DecalGeometry(suelta, new T.Vector3(...pos), new T.Euler(...giro), new T.Vector3(...(Array.isArray(tam) ? tam : [tam, tam]), hondo)), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * .0015, p.getY(i) + n.getY(i) * .0015, p.getZ(i) + n.getZ(i) * .0015); return capa(g, malla); };
  dibujar(); return { grupo: new T.Mesh(new T.PlaneGeometry(.4, .4).translate(0, .2, 0), material), material, dibujar, enTela, enBulto };
}

/** Gota de grasa ya suelta de la tela (para flotar en agua o en una burbuja), con cara. familia: mancha */
export function crearGotaGrasa({ color = '#cf8a14' } = {}) {
  const grupo = new T.Group(), cuerpo = new T.Group(); grupo.add(cuerpo); cuerpo.position.y = .16;
  const m = new T.MeshPhysicalMaterial({ color, roughness: .22, clearcoat: 1, clearcoatRoughness: .15 });
  const g = new T.SphereGeometry(.15, 72, 48), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), a = Math.atan2(y, x), w = Math.min(1, Math.hypot(x, y) / .1), gota = (c, an, l) => l * Math.exp(-(((a - c) / an) ** 2));
    const k = 1 + (.05 * Math.sin(a * 3 + 1) + .035 * Math.sin(a * 5 + 2) + gota(-1.5, .5, .08)) * w;
    p.setXYZ(i, x * k * 1.12, y * k * .92, p.getZ(i) * .42);
  }
  g.computeVertexNormals(); mesh(g, m, null, cuerpo);
  for (const [x, y, r] of [[.2, .1, .022], [-.215, -.02, .024], [.115, -.235, .02], [-.125, -.25, .016]]) bola(r, m, [x, y, 0], cuerpo).scale.z = .45;
  const blanco = mat({ color: '#fffdf5', roughness: .2 }), negro = mat({ color: '#120804', roughness: .2 });
  const ojos = [-1, 1].map((q) => {
    const o = new T.Group(); o.position.set(q * .052, .035, .052); cuerpo.add(o); bola(.041, blanco, null, o).scale.z = .6;
    const pupila = bola(.02, negro, [0, 0, .021], o); pupila.scale.z = .5;
    const ceja = mesh(new T.CapsuleGeometry(.0075, .05, 6, 12), negro, [q * .052, .092, .066], cuerpo); ceja.rotation.z = Math.PI / 2;
    return { q, o, pupila, ceja };
  });
  const boca = bola(.05, mat({ color: '#2a0506', roughness: .5 }), [0, -.05, .052], cuerpo);
  const lengua = bola(.03, mat({ color: '#e0566a', roughness: .4 }), [0, -.065, .06], cuerpo);
  const sonrisa = mesh(new T.TorusGeometry(.042, .0065, 10, 28, Math.PI), negro, [0, -.035, .064], cuerpo);
  /** humor: feliz | enojo | susto | mareo | debil · abre: 0 a .35 (habla) */
  const expresar = ({ humor = 'feliz', abre = 0, mira = [0, 0] } = {}) => {
    const k = Math.min(1, abre * 3.2), habla = k > .06 || humor === 'susto', s = humor === 'susto' ? Math.max(.75, k) : k;
    boca.visible = habla; lengua.visible = habla && s > .35; sonrisa.visible = !habla;
    boca.scale.set(humor === 'susto' ? .75 : 1, .18 + s * .85, .3); lengua.scale.set(1, .5 * s, .35);
    sonrisa.rotation.z = humor === 'feliz' ? Math.PI : 0; sonrisa.position.y = humor === 'feliz' ? -.03 : -.075;
    for (const { q, o, pupila, ceja } of ojos) {
      o.scale.y = { debil: .35, feliz: .95, enojo: .75, susto: 1.2, mareo: 1 }[humor];
      pupila.position.x = mira[0] * .017; pupila.position.y = mira[1] * .017;
      ceja.rotation.z = Math.PI / 2 + q * ({ enojo: .5, feliz: -.12, susto: -.35, mareo: .3, debil: -.45 }[humor]);
      ceja.position.y = .092 + ({ susto: .018, enojo: -.012 }[humor] || 0);
    }
  };
  expresar(); return { grupo, cuerpo, expresar };
}

const telaTunica = (sucia) => cvt(1024, 1024, (x) => {
  const f = new Path2D('M380 60 Q512 130 644 60 L980 250 L900 450 L735 370 L770 980 L254 980 L289 370 L124 450 L44 250 Z');
  x.fillStyle = '#f0e3c4'; x.fill(f); x.save(); x.clip(f);
  x.fillStyle = '#a8324a'; x.fillRect(0, 880, 1024, 44); x.fillRect(0, 938, 1024, 14);
  x.strokeStyle = '#a8324a'; x.lineWidth = 26; x.beginPath(); x.moveTo(372, 56); x.quadraticCurveTo(512, 134, 652, 56); x.stroke();
  x.globalAlpha = .1; x.strokeStyle = '#6a4a20'; x.lineWidth = 2; for (let i = 0; i < 1024; i += 9) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 1024); x.moveTo(0, i); x.lineTo(1024, i); x.stroke(); }
  if (sucia) { x.fillStyle = '#7a5a30'; x.globalAlpha = .22; for (let i = 0; i < 26; i++) { x.beginPath(); x.ellipse(300 + (i * 173) % 440, 240 + (i * 311) % 700, 16 + i % 5 * 9, 10 + i % 4 * 7, i, 0, 7); x.fill(); } }
  x.restore();
});
/** Túnica antigua extendida, colgada o en las manos; ondear(t) mueve la tela. familia: tunica */
export function crearTunica({ sucia = true, ancho = 1 } = {}) {
  const grupo = new T.Group(), g = new T.PlaneGeometry(ancho, ancho, 90, 90);
  const m = mat({ map: telaTunica(sucia), alphaTest: .5, side: T.DoubleSide, roughness: .9 });
  const o = mesh(g, m, [0, ancho * .46, 0], grupo), p = g.attributes.position, b = p.array.slice();
  const gx = .205 * ancho, gy = .405 * ancho, r2 = (x) => Math.min(1, Math.max(0, x)), sua = (x) => { x = r2(x); return x * x * (3 - 2 * x); };
  /** Cuelga de los hombros (agarres): pliegues que nacen de cada mano, mangas caídas y bajo que ondea. */
  const ondear = (t = 0, f = 1) => {
    for (let i = 0; i < p.count; i++) {
      let x = b[i * 3], y = b[i * 3 + 1]; const l = Math.sign(x) || 1, c = r2(.5 - y / ancho), alto = sua((y + .03 * ancho) / (.05 * ancho)), dx = Math.max(0, Math.abs(x) - gx - .02 * ancho);
      let z = 0; const an = 1.02 * alto * sua(dx / (.09 * ancho)); if (dx > 0 && an > 0) { const ry = y - gy, sn = Math.sin(an), cs = Math.cos(an), nx = dx * cs + ry * sn * .6, ny = -dx * sn + ry * cs; x = l * (gx + .02 * ancho + nx); y = gy + ny; z += .03 * an; }
      const d = Math.hypot(Math.abs(b[i * 3]) - gx, b[i * 3 + 1] - gy) / ancho, ang = Math.atan2(gy - b[i * 3 + 1], gx - Math.abs(b[i * 3]));
      z += f * (.016 * Math.sin(ang * 13) * sua(d / .12) * (1 - r2((d - .3) / .5)) + .03 * c * Math.sin(b[i * 3] / ancho * 21 + 1.2 * Math.sin(b[i * 3 + 1] * 4)) * sua(c * 1.6) + .035 * c * c * Math.sin(t * 2.6 + b[i * 3 + 1] * 5 + b[i * 3] * 3));
      y -= .035 * ancho * alto * Math.max(0, 1 - (Math.abs(b[i * 3]) / gx) ** 2) * sua((b[i * 3 + 1] - .3 * ancho) / (.1 * ancho));
      p.setXYZ(i, x, y, z);
    }
    p.needsUpdate = true; g.computeVertexNormals();
  };
  ondear(); return { grupo, ondear, tela: o, agarres: [[gx, gy + ancho * .46, 0], [-gx, gy + ancho * .46, 0]] };
}

/** Prenda hecha bola, para golpear, remojar o amontonar. familia: ropa */
export function crearBulto({ color = '#f0e3c4', franja = '#a8324a', semilla = 1 } = {}) {
  const grupo = new T.Group(), g = new T.SphereGeometry(.2, 150, 100), p = g.attributes.position, col = [], A = new T.Color(color), B = new T.Color(franja), c = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = ruido(x * 2.2 + semilla, y * 2.2, z * 2.2 + semilla * 2), fx = x * 5 + z * 9 + semilla + .9 * Math.sin(y * 14 + x * 7), fz = z * 6 - x * 13 + semilla * 3 + .8 * Math.sin(x * 11), pliegue = Math.abs(Math.sin(fx * 1.7)) ** .6 * .5 + Math.abs(Math.sin(fz * 1.3)) ** .6 * .5, k = .93 + n * .13 + .17 * (pliegue - .5);
    p.setXYZ(i, x * k * 1.15, Math.max(-.085, y * k * .55) + .085, z * k * .9);
    { const w = Math.abs(Math.sin(x * 11 + z * 9 + semilla)); c.copy(A).lerp(B, Math.min(1, Math.max(0, (w - .925) / .03)) * .92).multiplyScalar(.62 + .42 * pliegue + .1 * n); } col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); mesh(g, mat({ vertexColors: true, roughness: .92 }), null, grupo); return grupo;
}

/** Montaña de ropa sucia de semanas; crecer(k de 0 a 1). familia: ropa */
export function crearMonteRopa({ prendas = 46 } = {}) {
  const grupo = new T.Group(), tonos = [['#e8dcc0', '#a8324a'], ['#5f7fa8', '#e8dcc0'], ['#a8563a', '#3a2a20'], ['#7a8a58', '#e8dcc0'], ['#c9a050', '#7a3020'], ['#8a6a8e', '#e8dcc0']];
  const moldes = tonos.map(([a, b], i) => crearBulto({ color: a, franja: b, semilla: i * 1.7 + 1 })), piezas = [];
  for (let i = 0; i < prendas; i++) {
    const h = 1 - Math.sqrt(1 - i / prendas), r = (1 - h) * .62 * Math.sqrt(((i * 37) % 17) / 17 * .7 + .3), a = i * 2.4, o = moldes[i % 6].clone();
    o.position.set(Math.cos(a) * r, h * 1.35, Math.sin(a) * r * .8); o.rotation.set((i % 5 - 2) * .14, a, (i % 3 - 1) * .2); o.scale.setScalar(1.25 - h * .3); grupo.add(o); piezas.push([o, o.scale.x, o.position.y]);
  }
  const crecer = (k = 1) => piezas.forEach(([o, s, y], i) => { const q = Math.min(1, Math.max(0, k * prendas * 1.1 - i)); o.visible = q > 0; o.scale.setScalar(s * (.3 + .7 * q)); o.position.y = y + (1 - q) * .5; });
  crecer(); return { grupo, crecer };
}

/** Calzones de lunares, para tender o sostener. familia: calzones */
export function crearCalzones({ color = '#ffffff', lunar = '#e8384f' } = {}) {
  const grupo = new T.Group(), t = cvt(512, 420, (x) => {
    const f = new Path2D('M30 40 L482 40 L500 330 L300 350 L256 230 L212 350 L12 330 Z'); x.fillStyle = color; x.fill(f); x.save(); x.clip(f);
    x.fillStyle = lunar; for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { x.beginPath(); x.arc(i * 64 + (j % 2) * 32, 90 + j * 48, 13, 0, 7); x.fill(); } x.fillRect(0, 34, 512, 30); x.restore();
  });
  const g = new T.PlaneGeometry(.44, .36, 44, 30), p = g.attributes.position, b = p.array.slice(), o = mesh(g, mat({ map: t, alphaTest: .5, side: T.DoubleSide, roughness: .85 }), [0, .18, 0], grupo);
  /** pinza 0: extendidos entre dos manos · 1: colgando de un solo punto de la pretina */
  const caer = (pinza = 0, t = 0) => { for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1], c = .5 - y / .36, q = Math.abs(x) / .22; p.setXYZ(i, x * (1 - pinza * (.5 - .22 * c)), y - pinza * .13 * q * (1 - .35 * c) - (1 - pinza) * .012 * (1 - q * q) * (1 - c), .012 * Math.sin(x * 38 + y * 6) * (.3 + c) + pinza * .035 * Math.sin(q * 5.2) * (.4 + c * .6) + .014 * c * Math.sin(t * 3 + x * 5)); } p.needsUpdate = true; g.computeVertexNormals(); };
  caer(); return { grupo, tela: o, caer, agarres: [[.195, .325, 0], [-.195, .325, 0]], centro: [0, .325, 0] };
}

/** Trapo de cocina a cuadros, colgando y con grasa. familia: trapo */
export function crearTrapoColgado({ color = '#e06a2c' } = {}) {
  const grupo = new T.Group(), t = cvt(400, 480, (x) => { x.fillStyle = '#fff6e6'; x.fillRect(0, 0, 400, 480); x.fillStyle = color; x.globalAlpha = .55; for (let i = 0; i < 10; i += 2) { x.fillRect(i * 40, 0, 40, 480); x.fillRect(0, i * 48, 400, 48); } });
  const g = new T.PlaneGeometry(.38, .46, 44, 50), p = g.attributes.position, b = p.array.slice(), o = mesh(g, mat({ map: t, side: T.DoubleSide, roughness: .9 }), [0, .23, 0], grupo);
  /** Cuelga de un pellizco en el centro de arriba: se frunce ahí y se abre hacia abajo. */
  const caer = (t = 0) => { for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1], c = .5 - y / .46, q = Math.abs(x) / .19, a = Math.min(1, .2 + 1.05 * Math.sqrt(Math.max(0, c))); p.setXYZ(i, x * a, y - .09 * q * (1 - c), .034 * Math.sin(x * 46) * (1 - .55 * c) * Math.min(1, .25 + c * 3) + .02 * c * Math.sin(t * 2.7 + x * 4)); } p.needsUpdate = true; g.computeVertexNormals(); };
  caer(); return { grupo, tela: o, caer, centro: [0, .425, 0] };
}
