// Túnica de hombre: una sola pieza recta hasta la rodilla, ablusada sobre el cinturón, manga ancha, dos franjas y sandalias.
import * as T from 'three';
import { mesh, mat } from '../motor/web/formas.js';
import { tela } from './_reuso/llamada_voz_clonada/utileria/ropa.js';
import { crearFaldaViva } from './falda_viva.js';
const V = (x, y) => new T.Vector2(x, y), sua = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

/** Pinta tela y franjas (a ±x0 del centro, por delante y por detrás) con colores de vértice. */
function pintar(g, color, franja, donde) {
  const n = g.attributes.position.count, c = new Float32Array(n * 3), A = new T.Color(color), B = new T.Color(franja), q = new T.Color();
  for (let i = 0; i < n; i++) { q.copy(A).lerp(B, donde(i)); c.set([q.r, q.g, q.b], i * 3); }
  g.setAttribute('color', new T.BufferAttribute(c, 3));
}
/**
 * vestirTunica(persona, {color, franja, largo, calzado, calzas}) sobre una persona con ropa 'vestido'. La tela cae sola en cada pose.
 * calzado: 'sandalia' | 'descalzo'. calzas: () => true cuando lleva medias de lana y zapato (época medieval). familia: ropa
 */
export function vestirTunica(p, { color = '#ece0c4', franja = '#8c2338', largo = 1, calzado = 'sandalia', calzas = null } = {}) {
  let torso, falda; p.grupo.traverse((o) => { if (o.geometry?.type !== 'LatheGeometry') return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (b.max.y > .6 && b.min.y > -.1) torso = o; if (b.min.y < -.45) falda = o; });
  const F = p.ficha, YC = .15, R = p.rTorso, paño = tela('#ffffff', { rx: 15, ry: 9, side: T.DoubleSide, vertexColors: true }), X0 = .135, ancho = .021, raya = (x) => 1 - sua((Math.abs(Math.abs(x) - X0) - ancho) / .013);
  // cuerpo: recto y suelto, con la tela que sobra cayendo sobre el cinturón
  const perfil = [[.27, YC - .03], [.292, YC - .012], [.318, YC + .012], [.334, YC + .045], [.334, YC + .09], [.326, .32], [.322, .45], [R(.62) + .008, .62], ...F.torso.filter(([, y]) => y > .66).map(([x, y]) => [x + .004, y])];
  const g = new T.LatheGeometry(new T.SplineCurve(perfil.map(([x, y]) => V(x, y))).getPoints(80), 288), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), r = Math.hypot(x, z), t = Math.atan2(x, z), baja = 1 - sua((y - YC) / .42), alto = sua((y - YC + .03) / .05), k = (r + alto * baja * (.011 * Math.sin(t * 13 + 1.4 * Math.sin(t * 3)) + .006 * Math.sin(t * 23 + 2)) + .006 * (1 - baja) * Math.sin(t * 5 + y * 16)) / r; a.setXYZ(i, x * k, y - .012 * alto * (1 - sua((y - YC) / .09)) * (1 + Math.sin(t * 7)), z * k); }
  g.computeVertexNormals(); pintar(g, color, franja, (i) => raya(a.getX(i)) * (1 - sua((a.getY(i) - F.cuello + .05) / .03))); torso.geometry = g; torso.material = paño;
  // cinturón de cuero con su nudo
  const cuero = mat({ color: '#5b3417', roughness: .65 }), cinto = mesh(new T.LatheGeometry([[.296, -.026], [.312, -.022], [.315, 0], [.312, .022], [.296, .026]].map(([x, y]) => V(x, y)), 96), cuero, [0, YC - .022, 0], p.torso); cinto.scale.z = F.hondo;
  const nudo = new T.Group(); nudo.position.set(.05, YC - .022, .318 * F.hondo); p.torso.add(nudo); mesh(new T.SphereGeometry(.026, 20, 16), cuero, [0, 0, 0], nudo).scale.set(1.1, 1, .6); for (const [x, l, q] of [[-.012, .15, -.1], [.016, .12, .14]]) { const c = mesh(new T.CapsuleGeometry(.0105, l, 6, 12), cuero, [x + q * l * .5, -l / 2, .004], nudo); c.rotation.z = q; c.scale.z = .5; }
  // de la cintura a la rodilla: caída recta con pliegues que nacen del cinturón
  const COL = 216, L = F.pierna[0] * .96 * largo, pts = Array.from({ length: 30 }, (_, i) => V(.286 + .034 * sua(i / 12), YC - .02 - i / 29 * (L + YC - .02))); pts.push(V(.312, -L + .004), V(.308, -L + .008));
  const h = new T.LatheGeometry(pts, COL), b = h.attributes.position;
  for (let i = 0; i < b.count; i++) { const x = b.getX(i), y = b.getY(i), z = b.getZ(i), t = Math.atan2(x, z), cae = sua((YC - y) / .5), o = 1 - (1 - F.hondo) * (1 - .35 * cae) * Math.cos(t) ** 2, r = Math.hypot(x, z) * o + (.004 + .013 * cae) * (Math.sin(t * 14 + .8 * Math.sin(t * 3)) + .4 * Math.sin(t * 25 + 1)); b.setXYZ(i, Math.sin(t) * r, y, Math.cos(t) * r); }
  const filas = pts.length; pintar(h, color, franja, (i) => { const j = i - i % filas; return raya(b.getX(j + 4)); });
  const caida = mesh(h, paño, null, p.grupo); caida.userData.tunica = true; falda.visible = false; falda.geometry = new T.BufferGeometry(); const viva = crearFaldaViva(p, { largo: 1, vuelo: 1, tela: caida, torso: p.torso });
  // manga recta y ancha hasta el codo
  const lana = tela(color, { rx: 3, ry: 5, side: T.DoubleSide });
  for (const m of p.brazos) { m.manga.material = lana; const antes = m.manga.poner; m.manga.poner = (via) => antes(via, [.104, .112, .122, .134], (u, d) => .006 * sua((u - .15) / .4) * Math.sin(5 * Math.atan2(d.x, d.z + .4 * d.y) + 9 * u) + .003 * Math.exp(-(((u - .93) / .03) ** 2))); }
  // piernas y pies
  const piel = p.piernas[0].canilla.material.clone(), pie = piel.clone(), P0 = piel.color.clone(), LANA = new T.Color('#4a5261'), CUERO = new T.Color('#5b3417'), epoca = () => { const m = !!calzas?.(); piel.color.copy(m ? LANA : P0); pie.color.copy(m ? CUERO : P0); };
  for (const q of p.piernas) {
    for (const o of [q.muslo, q.canilla]) { o.material = piel; o.onBeforeRender = epoca; }
    for (const o of q.pie.children) o.visible = false; const G = new T.Group(); q.pie.add(G); // la persona no se restaura por partes: basta apagar el zapato una vez
    const bola = (x, y, z, r, a_ = 1, b_ = 1, c_ = 1) => { const o = mesh(new T.SphereGeometry(r, 24, 18), pie, [x, y, z], G); o.scale.set(a_, b_, c_); o.onBeforeRender = epoca; };
    bola(0, -.03, .055, .058, .86, .72, 2.05); bola(0, -.03, -.03, .05, .9, 1, 1); bola(q.s * -.004, -.052, .135, .05, 1.08, .55, 1);
    [[-.036, .176, .021], [-.008, .184, .0165], [.014, .178, .015], [.032, .168, .0135], [.047, .154, .012]].forEach(([x, z, d]) => bola(q.s * x, -.064, z, d, 1, .9, 1.25));
    if (calzado === 'sandalia') {
      const s = new T.Shape(); s.absellipse(0, 0, .066, .15, 0, Math.PI * 2); const suela = mesh(new T.ExtrudeGeometry(s, { depth: .014, bevelEnabled: false, curveSegments: 40 }), cuero, [0, -.072, .062], G); suela.rotation.x = Math.PI / 2;
      for (const [z, y, r, rz, x] of [[.115, -.05, .06, .62, 0], [.05, -.034, .06, .86, .25], [-.02, .03, .056, .86, 1.45]]) { const c = mesh(new T.TorusGeometry(r, .0085, 10, 40), cuero, [0, y, z], G); c.scale.y = rz; c.rotation.x = x; }
    }
  }
  const posar = p.posar.bind(p); p.posar = (o) => { posar(o); viva.caer(p.piernas.map((m) => { const v = m.pie.getWorldPosition(new T.Vector3()); return [v.x, v.y, v.z]; })); return p; }; p.posar();
  return p;
}
