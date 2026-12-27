// Cámara y actuación por nombre, y control de cruces, congelados y encuadres repetidos (sin gastar tokens).
const TAM = { detalle: 6.5, primer: 10, medio: 14, amplio: 21 };
const ALTO = { detalle: -.35, primer: -.75, medio: -1.25, amplio: -1.6 };
const CURVA = { suave: (k) => ss(0, 1, k), rebote: back, lineal: (k) => k };

/** Encuadre sobre un personaje o un punto [x,y,z]. az, el y rollo en grados. */
function enc(quien, tam = 'medio', o = {}) {
  const mira = Array.isArray(quien) ? quien : [quien.g.position.x, quien.g.position.y + ALTO[tam], quien.g.position.z];
  return { mira, d: TAM[tam], az: 0, el: 0, rollo: 0, fov: 30, ...o };
}
function camara(s) {
  const r = Math.PI / 180, [x, y, z] = s.mira;
  C.position.set(x + s.d * Math.sin(s.az * r) * Math.cos(s.el * r), y + s.d * Math.sin(s.el * r), z + s.d * Math.cos(s.az * r) * Math.cos(s.el * r));
  C.up.set(Math.sin(s.rollo * r), Math.cos(s.rollo * r), 0); C.fov = s.fov; C.lookAt(x, y, z); C.updateProjectionMatrix();
}
/** De un encuadre a otro. Nunca queda quieta del todo. */
function toma(u, a, b = a, dur = 1.5, curva = 'suave') {
  const k = CURVA[curva](cl(u / dur));
  const s = {};
  for (const n of ['d', 'az', 'el', 'rollo', 'fov']) s[n] = lerp(a[n], b[n], k);
  s.mira = a.mira.map((v, i) => lerp(v, b.mira[i], k));
  s.az += u * .7;
  camara(s);
}
const acercar = (u, s, dur = 2) => toma(u, s, { ...s, d: s.d * .76 }, dur);
const alejar = (u, s, dur = 2) => toma(u, { ...s, d: s.d * .7 }, s, dur);
const golpe = (u, s) => toma(u, { ...s, d: s.d * 1.4 }, s, .28, 'rebote');
const orbitar = (u, s, grados = 30, dur = 2.5) => toma(u, { ...s, az: s.az - grados / 2 }, { ...s, az: s.az + grados / 2 }, dur);
const grua = (u, s, desde = -18, dur = 2) => toma(u, { ...s, el: desde }, s, dur);
const travelling = (u, s, dx = 2, dur = 2.5) => toma(u, { ...s, mira: [s.mira[0] - dx / 2, s.mira[1], s.mira[2]] }, { ...s, mira: [s.mira[0] + dx / 2, s.mira[1], s.mira[2]] }, dur, 'lineal');
const barrido = (u, s, lado = 1) => toma(u, { ...s, az: s.az + 50 * lado, d: s.d * 1.1 }, s, .24);
const hombro = (u, desde, hacia, dur = 2) => { const l = Math.sign(desde.g.position.x - hacia.g.position.x) || 1; const s = enc(hacia, 'primer', { az: 32 * l, d: 12 }); toma(u, s, { ...s, d: 10.6 }, dur); };
const temblor = (u, fuerza = .14) => { const k = fuerza * Math.exp(-u * 5); C.position.x += k * Math.sin(u * 71); C.position.y += k * Math.cos(u * 57); };

const NEUTRO = { lx: 0, ly: 0, lid: .72, low: .12, tilt: 0, bi: 0, bo: 0, bl: 0, br: 0, mw: .2, sm: 0, op: 0, yaw: 0, pitch: 0, roll: 0, teeth: 1 };
const mezcla = (a, b, k) => {
  if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, k);
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => lerp(v, b[i], k));
  if (a && b && typeof a === 'object') return Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((n) => [n, a[n] === undefined ? b[n] : b[n] === undefined ? a[n] : mezcla(a[n], b[n], k)]));
  return k < .5 ? a : b;
};
/** Actuación por momentos: actuar(w, t, u, [[0, SMK], [.6, {...SHO, al: {...}}]]). Cada cambio entra con rebote. */
function actuar(c, t, u, claves) {
  const entera = (p) => ({ ...NEUTRO, ...rest(c.w), ...p });
  let pose = entera(claves[0][1]);
  for (const [t0, p] of claves.slice(1)) if (u > t0) pose = mezcla(pose, entera(p), back(cl((u - t0) / .32)));
  PO(c, t, pose);
}

const SOLIDOS = [];
/** Marca un objeto para que el control avise si una cabeza o una mano se mete dentro. */
const solido = (o, nombre) => { o.userData.solido = nombre; SOLIDOS.push(o); return o; };

window.revisar = () => {
  const paso = 1 / 15, avisos = new Map(), firmas = [];
  const visto = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const anotar = (t, que) => { const r = avisos.get(que) || []; const u = r[r.length - 1]; if (u && t - u[1] < .5) u[1] = t; else r.push([t, t]); avisos.set(que, r); };
  let antes = null, camAntes = null, plano = -1;
  for (let t = 0; t < VO.dur; t += paso) {
    let n = 0; shots.forEach((s, i) => { if (t >= s[0] - 1e-4) n = i; });
    reset(); AL.f = null; shots[n][1](t, t - shots[n][0]); S.updateMatrixWorld(true);
    const gente = [['ella', w], ['él', m]].filter(([, c]) => visto(c.g)).map(([nombre, c]) => {
      const brazos = c.arms.map((A) => {
        const puntos = [9, 14, 19, 24].map((i) => { let x = 0, y = 0, z = 0; for (let j = 0; j < 16; j++) { const k = (i * 17 + j) * 3; x += A.t.p[k]; y += A.t.p[k + 1]; z += A.t.p[k + 2]; } return c.b.localToWorld(v3(x / 16, y / 16, z / 16)); });
        return { mano: A.h.localToWorld(v3(0, .3, 0)), puntos };
      });
      return { nombre, c, cabeza: c.f.localToWorld(v3(0, .05, 0)), pecho: c.b.localToWorld(v3(0, -2.7, -.2)), brazos };
    });
    for (const p of gente) {
      const r = p.c.h.rotation;
      if (Math.abs(r.y) > .75 || Math.abs(r.x) > .45 || Math.abs(r.z) > .35) anotar(t, `cuello forzado (${p.nombre})`);
      if (Math.abs(p.c.g.rotation.x) > .2 || Math.abs(p.c.g.rotation.z) > .2) anotar(t, `cuerpo tumbado, el personaje no tiene piernas (${p.nombre})`);
      for (const q of gente) {
        for (const b of p.brazos) {
          if ([b.mano, ...b.puntos].some((x) => x.distanceTo(q.cabeza) < 1.0)) anotar(t, `brazo o mano de ${p.nombre} atraviesa la cabeza de ${q.nombre}`);
          if (p !== q && [b.mano, ...b.puntos].some((x) => x.distanceTo(q.pecho) < .8)) anotar(t, `brazo de ${p.nombre} atraviesa el torso de ${q.nombre}`);
        }
        if (p !== q && p.cabeza.distanceTo(q.cabeza) < 2.2) anotar(t, 'las dos cabezas se cruzan');
      }
      for (const o of SOLIDOS.filter(visto)) {
        const caja = new T.Box3().setFromObject(o).expandByScalar(-.12);
        if (caja.containsPoint(p.cabeza)) anotar(t, `cabeza de ${p.nombre} dentro de ${o.userData.solido}`);
        if (p.brazos.some((b) => caja.containsPoint(b.mano))) anotar(t, `mano de ${p.nombre} dentro de ${o.userData.solido}`);
      }
    }
    const firma = gente.flatMap((p) => [p.cabeza, ...p.brazos.map((b) => b.mano)]);
    if (n === plano && antes && antes.length === firma.length && firma.some((x, i) => x.distanceTo(antes[i]) > .9)) anotar(t, 'salto brusco de la animación');
    antes = firma;
    firmas.push([t, firma.map((x) => x.clone())]);
    const viejo = firmas[firmas.length - 31];
    if (viejo && firma.length && viejo[1].length === firma.length && firmas.slice(-31).every(([, f]) => f.length === firma.length && f.every((x, i) => x.distanceTo(viejo[1][i]) < .22))) anotar(t, 'personajes congelados 2 s');
    if (n !== plano) {
      const cam = { pos: C.position.clone(), dir: C.getWorldDirection(v3(0, 0, 0)) };
      if (camAntes && cam.pos.distanceTo(camAntes.pos) < 1.4 && cam.dir.angleTo(camAntes.dir) < .14) anotar(t, 'encuadre igual al del plano anterior');
      camAntes = cam; plano = n;
    }
  }
  const lineas = [...avisos].flatMap(([que, r]) => r.map(([a, z]) => ({ a, texto: `${a.toFixed(1)}–${z.toFixed(1)} s · ${que}` })));
  return lineas.length ? lineas.sort((x, y) => x.a - y.a).slice(0, 40).map((l) => l.texto).join('\n') : 'sin avisos';
};
