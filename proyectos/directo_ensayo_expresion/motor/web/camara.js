// Cámara y actuación por nombre, y control de cruces, congelados y encuadres repetidos (sin gastar tokens).
const TAM = { detalle: 6.5, primer: 10, medio: 14, amplio: 21 };
const TAM_M = { detalle: 1.3, primer: 2.0, medio: 3.3, amplio: 5.4 }, ALTO_M = { detalle: -.06, primer: -.12, medio: -.36, amplio: -.86 };
const CA = () => (MUNDO === 'm' ? C2 : C);
const ALTO = { detalle: -.35, primer: -.75, medio: -1.25, amplio: -1.6 };
const CURVA = { suave: (k) => ss(0, 1, k), rebote: back, lineal: (k) => k };

/** Encuadre sobre un personaje o un punto [x,y,z]. az, el y rollo en grados. */
function enc(quien, tam = 'medio', o = {}) {
  if (MUNDO === 'm') { // en metros: la persona se posa antes de pedir el encuadre
    const p = quien.cabeza ? quien.cabeza.getWorldPosition(v3(0, 0, 0)) : v3(...quien), baja = quien.cabeza ? ALTO_M[tam] : 0;
    return { mira: [p.x, p.y + baja, p.z], d: TAM_M[tam], az: 0, el: 0, rollo: 0, fov: 30, ...o };
  }
  const mira = Array.isArray(quien) ? quien : [quien.g.position.x, quien.g.position.y + ALTO[tam], quien.g.position.z];
  return { mira, d: TAM[tam], az: 0, el: 0, rollo: 0, fov: 30, ...o };
}
function camara(s) {
  const r = Math.PI / 180, [x, y, z] = s.mira, C = CA();
  C.position.set(x + s.d * Math.sin(s.az * r) * Math.cos(s.el * r), y + s.d * Math.sin(s.el * r), z + s.d * Math.cos(s.az * r) * Math.cos(s.el * r));
  C.up.set(Math.sin(s.rollo * r), Math.cos(s.rollo * r), 0); C.fov = s.fov; C.lookAt(x, y, z); C.updateProjectionMatrix(); alPublico();
}
/** Ángulo del plano para la luz: uno solo por plano, así las sombras no se mueven cuando se mueve la cámara. */
let AZ_LUZ = 0;
/** De un encuadre a otro. Nunca queda quieta del todo. */
function toma(u, a, b = a, dur = 1.5, curva = 'suave') {
  AZ_LUZ = dur < .6 ? b.az : (a.az + b.az) / 2;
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
const temblor = (u, fuerza = .14) => { const C = CA(), k = fuerza * (MUNDO === 'm' ? .2 : 1) * Math.exp(-u * 5); C.position.x += k * Math.sin(u * 71); C.position.y += k * Math.cos(u * 57); };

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
/** Marca un objeto para que el control avise si una cabeza, una mano u otro sólido se mete dentro. */
const solido = (p, nombre) => { const o = raizDe(p); o.userData.solido = nombre; SOLIDOS.push(o); return p; };

/** Contacto, alcance y cruces de un fotograma en metros. Avisa desde 2 cm. */
function medirContacto(M, hay, avisa) {
  const MANO = { I: 'izquierda', D: 'derecha' }, BRAZO = { I: 'izquierdo', D: 'derecho' }, cm = (h) => h * 100, tocan = new Set();
  for (const { p, lado, obj, nombre, margen } of TOQUES) {
    if (!hay.includes(p)) continue; const mano = p.brazos[lado === 'I' ? 1 : 0].mano, { hueco, hundido } = M.contacto(mano, obj), dice = (que, mide = 0) => avisa(`mano {} de ${p.nombre} ${que}`, mide, MANO[lado]);
    if (hueco === null) { dice(`en ${nombre}, que no se ve`); continue; } if (cm(hueco) >= margen) { dice(`sin tocar ${nombre}: hueco de`, cm(hueco)); continue; }
    tocan.add(mano); if (cm(hundido) >= margen) dice(`hundida en ${nombre}`, cm(hundido));
  }
  const solidos = SOLIDOS.filter((o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; });
  for (const p of hay) {
    for (const l of ['I', 'D']) if (p.falta?.[l] >= 2 && !tocan.has(p.brazos[l === 'I' ? 1 : 0].mano)) avisa(`brazo {} de ${p.nombre} no llega al punto pedido: faltan`, p.falta[l], BRAZO[l]); // si aun así toca lo que sujeta, no se nota
    for (const { quien, prenda, h } of M.enSuRopa(p)) if (cm(h) >= 2) avisa(`${quien.replace(/ \S+$/, ' {}')} de ${p.nombre} atraviesa ${prenda}`, cm(h), quien.split(' ').at(-1));
    const c = p.cabeza.getWorldPosition(v3(0, 0, 0));
    for (const o of solidos) {
      const nombre = o.userData.solido, h = M.metido([c, ...[[.07, 0, 0], [-.07, 0, 0], [0, .07, 0], [0, 0, .07], [0, 0, -.07]].map((d) => c.clone().add(v3(...d)))], o); if (cm(h) >= 2) avisa(`la cabeza de ${p.nombre} se mete en ${nombre}`, cm(h));
      for (const l of ['I', 'D']) if (!TOQUES.some((q) => q.p === p && q.lado === l && raizDe(q.obj) === o)) { const k = M.metido(M.piel(p.brazos[l === 'I' ? 1 : 0].mano), o); if (cm(k) >= 2) avisa(`mano {} de ${p.nombre} se mete en ${nombre}`, cm(k), MANO[l]); }
    }
  }
  solidos.forEach((a, i) => { for (const b of solidos.slice(i + 1)) if (!JUNTOS.has([a.id, b.id].sort().join('-'))) { const h = M.cruce(a, b); if (cm(h) >= 2) avisa(`${a.userData.solido} y ${b.userData.solido} se cruzan`, cm(h)); } });
}

/* ---------- lo que promete historia.json, mirado en el dibujo */
/** Persona u objeto de escenas.js por el nombre de su variable. */
const porNombre = (n) => { if (!/^[\p{L}_$][\p{L}\d_$]*(\.[\p{L}_$][\p{L}\d_$]*|\[\d+\])*$/u.test(n)) return null; try { return eval(n) || null; } catch { return null; } };
/** Cabeza en pantalla, en píxeles: { x, y, r }. */
const caraEn = (o) => {
  const deMetros = Boolean(o.cabeza), nodo = o.cabeza || o.f; if (!nodo) return null; const C = CA(), c = deMetros ? nodo.getWorldPosition(v3(0, 0, 0)) : nodo.localToWorld(v3(0, .05, 0));
  const r = deMetros ? o.ficha.R * (o.ficha.esc || 1) * o.grupo.scale.y : 1.05, lado = v3(1, 0, 0).applyQuaternion(C.quaternion), a = c.clone().project(C), b = c.clone().addScaledVector(lado, r).project(C);
  return a.z > 1 ? null : { x: (a.x + 1) * W / 2, y: (1 - a.y) * H / 2, r: Math.hypot((b.x - a.x) * W, (b.y - a.y) * H) / 2 };
};
/** Mira cada plano con la tabla en la mano. `anotar(t, qué)` junta los avisos por plano. */
function crearPromesas(historia, M, anotar) {
  const F = filasHistoria(historia, VO), voces = dichasHistoria(historia, VO).map((d) => ({ ...d, vista: false, motivo: '' })), mejor = new Map(), faltas = [], mundoAhora = () => [...PIEZAS, ...[...S2.children].filter((o) => !PIEZAS.includes(o))].filter((o) => o.visible);
  const nombreDe = (r) => GENTE.find((p) => p.marco === r)?.nombre || r.userData.solido || nombres.find((n) => raizDe(porNombre(n) || {}) === r) || 'otra cosa';
  const nombres = [...new Set(F.flatMap((p) => [...p.objetos, ...Object.keys(p.personas)]))];
  if (F.length !== shots.length) faltas.push(`historia.json tiene ${F.length} planos y escenas.js ${shots.length}`);
  F.forEach((p, i) => { if (shots[i] && Math.abs(shots[i][0] - p.ini) > .1) faltas.push(`el plano ${p.n} empieza en ${shots[i][0].toFixed(1)} s y historia.json dice ${p.ini.toFixed(1)} s`); });
  for (const n of nombres) if (!porNombre(n)) faltas.push(`historia.json nombra «${n}», que no es una variable de escenas.js`);
  const mirar = (n) => {
    const o = porNombre(n); if (!o) return { bien: true };
    if (MUNDO !== 'm') return { bien: !(o === w || o === m) || (o.g.visible && Boolean(caraEn(o))), motivo: 'está apagado' };
    const v = M.seVe(o, CA(), mundoAhora()); if (!v.hay) return { bien: false, motivo: 'está apagado', nota: 0 };
    const nota = v.dentro * v.libre; if (!v.dentro) return { bien: false, motivo: 'está fuera de cuadro', nota };
    if (v.libre < .08) return { bien: false, motivo: `lo tapa ${v.tapa ? nombreDe(v.tapa) : 'algo'}`, nota }; if (v.alto < .035) return { bien: false, motivo: 'se ve diminuto', nota };
    return { bien: nota >= .02 || v.alto >= .12, motivo: 'casi no asoma', nota };
  };
  return {
    faltas,
    fotograma(t, n) {
      const p = F[n]; if (!p) return; if (MUNDO?.svg) return;
      for (const q of [...p.objetos, ...Object.keys(p.personas)]) { const k = `${n}|${q}`; if (mejor.get(k)?.bien) continue; const r = mirar(q); if (!mejor.has(k) || r.bien || r.nota > mejor.get(k).nota) mejor.set(k, { ...r, n, q }); }
      for (const d of voces) if (!d.vista && t >= d.t - .1 && t <= d.t + .36) { const l = d.muestra.map(mirar); d.vista = l.some((x) => x.bien); d.motivo = l.find((x) => !x.bien)?.motivo; d.mirada = true; }
      const detalle = /^detalle/.test(p.encuadre || '');
      for (const [q, o] of Object.entries(p.personas)) {
        const persona = porNombre(q), c = persona && caraEn(persona); if (!c || detalle || o.cara === false) continue;
        const fuera = Math.max(c.r - c.y, c.y + c.r - H, c.r - c.x, c.x + c.r - W) / (2 * c.r); if (fuera > .2) anotar(t, `cabeza de ${q} cortada`);
      }
    },
    cerrar() {
      for (const { bien, motivo, n, q } of mejor.values()) if (!bien) faltas.push(`plano ${n + 1} (${F[n].ini.toFixed(1)} s): promete «${q}» y ${motivo}`);
      for (const d of voces) if (d.mirada && !d.vista) faltas.push(`voz ${d.t.toFixed(1)} s: dice «${d.palabra}» y ${d.muestra.join(' o ')} no se ve a tiempo (${d.motivo})`);
      return faltas;
    },
  };
}
/** Letras encima de una cara: compara lo escrito en este fotograma con cada cabeza encendida. */
function textoEnCara(t, anotar) {
  ROTULOS.length = 0; if (AL.f) AL.f(); if (!ROTULOS.length) return;
  const gente = MUNDO === 'm' ? GENTE.filter((p) => p.marco.visible).map((p) => [p.nombre, p]) : [['ella', w], ['él', m]].filter(([, c]) => c.g.visible);
  for (const [nombre, o] of gente) { const c = caraEn(o); if (!c) continue; for (const r of ROTULOS) { const dx = Math.min(r.x + r.an, c.x + c.r * .8) - Math.max(r.x, c.x - c.r * .8), dy = Math.min(r.y + r.al, c.y + c.r) - Math.max(r.y, c.y - c.r); if (dx > c.r * .3 && dy > c.r * .25) anotar(t, `el texto «${r.s}» tapa la cara de ${nombre}`); } }
}

/** Dos de cada tres fotogramas solo miran dónde están cabezas y manos: sin rehacer piel, mangas ni cara, tardan mucho menos. */
function aligerar() {
  const l = []; const quita = (o, k) => { if (typeof o[k] === 'function') l.push([o, k, Object.hasOwn(o, k), o[k]]); };
  for (const p of GENTE) { p.grupo.traverse((o) => { quita(o, 'poner'); quita(o, 'unir'); }); quita(p, 'expresar'); }
  return (si) => { for (const [o, k, propia, f] of l) if (si) o[k] = () => o; else if (propia) o[k] = f; else delete o[k]; };
}

window.revisar = async () => {
  const reloj = performance.now(), M = crearMedidor(await import(/* @vite-ignore */ '/node_modules/three-mesh-bvh/build/index.module.js')); let cuenta = 0;
  for (const p of GENTE) { p.posar(); p.marco.updateMatrixWorld(true); M.vestir(p); }
  const ligero = aligerar(), contar = contarGestos();
  const paso = 1 / 15, avisos = new Map(), firmas = [];
  const visto = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const tabla = await fetch('../../historia.json').then((r) => (r.ok && /json/.test(r.headers.get('content-type') || '') ? r.json() : null)).catch(() => null);
  let enPlano = 0; // un aviso por fallo y plano, con lo peor que llegó a medir
  const anotar = (t, que, cm = 0, lado = '') => { const r = avisos.get(que) || []; const u = r[r.length - 1]; if (u && u[2] === enPlano) { u[1] = t; u[3] = Math.max(u[3], cm); u[4].add(lado); } else r.push([t, t, enPlano, cm, new Set([lado])]); avisos.set(que, r); };
  const promesas = tabla && crearPromesas(tabla, M, anotar);
  globalThis.GOLPES_FISICA?.clear();
  const tocados = () => new Set(TOQUES.map((q) => raizDe(q.obj)));
  const vigia = crearVigia({ M, anotar, visto, piezas: () => PIEZAS, persona: (o) => GENTE.some((p) => p.marco === o), juntos: (a, b) => JUNTOS.has([a.id, b.id].sort().join('-')),
    tocado: (o) => [...tocados()].some((x) => { for (let q = x; q; q = q.parent) if (q === o) return true; for (let q = o; q; q = q.parent) if (q === x) return true; return false; }),
    nombre: (r, o) => o.userData.fisica?.nombre || o.userData.solido || GENTE.find((p) => p.marco === r)?.nombre || (tabla?.planos || []).flatMap((p) => p.objetos || []).find((n) => raizDe(porNombre(n) || {}) === r) || (() => { const c = new T.Box3().setFromObject(o).getCenter(v3(0, 0, 0)); return `la pieza en (${c.x.toFixed(1)}, ${c.y.toFixed(1)}, ${c.z.toFixed(1)})`; })() });
  let antes = null, camAntes = null, plano = -1, svgAntes = null, svgDesde = 0;
  for (let t = 0; t < VO.dur; t += paso) {
    let n = 0; shots.forEach((s, i) => { if (t >= s[0] - 1e-4) n = i; });
    const medir = n !== plano || cuenta++ % 3 === 0; ligero(!medir);
    conPasado(n, shots[n], t); enPlano = n;
    if (MUNDO?.svg) { // 2D: solo se comprueba que no se quede quieto
      if (MUNDO.svg !== svgAntes) { svgAntes = MUNDO.svg; svgDesde = t; } else if (t - svgDesde > 2) anotar(t, 'dibujo 2D congelado 2 s');
      if (/NaN|undefined|Infinity/.test(MUNDO.svg)) anotar(t, 'dibujo 2D con números rotos');
      antes = camAntes = null; firmas.length = 0; plano = n; continue;
    }
    if (medir) { (MUNDO === 'm' ? S2 : S).updateMatrixWorld(true); CA().updateMatrixWorld(); promesas?.fotograma(t, n); textoEnCara(t, anotar); }
    if (MUNDO === 'm') {
      S2.updateMatrixWorld(true); const C = CA(), hay = GENTE.filter((p) => visto(p.marco));
      const puntos = hay.map((p) => ({ p, cabeza: p.cabeza.getWorldPosition(v3(0, 0, 0)), manos: p.brazos.map((b) => b.mano.getWorldPosition(v3(0, 0, 0))) }));
      puntos.forEach((a, i) => { for (const b of puntos.slice(i + 1)) if (a.cabeza.distanceTo(b.cabeza) < .34) anotar(t, `las cabezas de ${a.p.nombre} y ${b.p.nombre} se cruzan`); for (const q of puntos) if (a.manos.some((x) => x.distanceTo(q.cabeza) < .11)) anotar(t, `mano de ${a.p.nombre} dentro de la cabeza de ${q.p.nombre}`); });
      { const usos = USOS.filter((q, i) => USOS.findIndex((x) => x.p === q.p && x.gesto === q.gesto) === i);
        for (const { p } of puntos) if (!usos.some((q) => q.p === p.nombre) && !TOQUES.some((q) => q.p === p) && dosManosAbiertas(p.hecho, (l) => p.grupo.worldToLocal(p.brazos[l === 'manoI' ? 1 : 0].mano.getWorldPosition(v3(0, 0, 0))).y)) usos.push({ p: p.nombre, gesto: 'las dos manos abiertas' });
        for (const { gesto, vez } of contar(t, usos)) anotar(t, `«${gesto}» sale ya ${vez} veces en el video: cambia el gesto`); }
      if (medir) medirContacto(M, hay, (...que) => anotar(t, ...que)); // 5 veces por segundo
      vigia.fotograma(t, n);
      for (const a of puntos) { const f = a.cabeza.clone().project((C.updateMatrixWorld(), C)); if (Math.abs(f.x) > 1.5 || Math.abs(f.y) > 1.5) anotar(t, `${a.p.nombre} está encendido pero fuera de cuadro`); }
      const firma = puntos.flatMap((a) => [a.cabeza, ...a.manos]);
      if (n === plano && antes && antes.length === firma.length && firma.some((x, i) => x.distanceTo(antes[i]) > .24)) anotar(t, 'salto brusco de la animación');
      antes = firma; firmas.push([t, firma.map((x) => x.clone())]);
      const viejo = firmas[firmas.length - 31];
      if (viejo && firma.length && firmas.slice(-31).every(([, f]) => f.length === firma.length && f.every((x, i) => x.distanceTo(viejo[1][i]) < .05))) anotar(t, 'personajes congelados 2 s');
      if (n !== plano) { const cam = { pos: C.position.clone(), dir: C.getWorldDirection(v3(0, 0, 0)), m: 1 }; if (camAntes?.m && cam.pos.distanceTo(camAntes.pos) < .3 && cam.dir.angleTo(camAntes.dir) < .14) anotar(t, 'encuadre igual al del plano anterior'); camAntes = cam; plano = n; firmas.length = 0; }
      continue;
    }
    S.updateMatrixWorld(true);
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
      if (camAntes && !camAntes.m && cam.pos.distanceTo(camAntes.pos) < 1.4 && cam.dir.angleTo(camAntes.dir) < .14) anotar(t, 'encuadre igual al del plano anterior');
      camAntes = cam; plano = n;
    }
  }
  ligero(false);
  const breve = /cortada$|tapa la cara/; // lo que dura un instante mientras la cámara se mueve no cuenta
  const lineas = [...avisos].flatMap(([que, r]) => r.filter(([a, z]) => !breve.test(que) || z - a >= .3).map(([a, z, , cm, lados]) => ({ a, texto: `${a.toFixed(1)}–${z.toFixed(1)} s · ${que.replace('{}', [...lados].sort().reverse().join(' y '))}${cm ? ` ${cm.toFixed(0)} cm` : ''}` })));
  const deTabla = promesas ? promesas.cerrar() : ['falta historia.json: no se compara lo prometido con lo dibujado'], historia = `HISTORIA · ${deTabla.length ? `${deTabla.length} avisos\n${deTabla.join('\n')}` : 'todo lo prometido se ve'}\n\nDIBUJO\n`;
  // golpes de fisica.js, para ponerles sonido: empiezan con ♪ y no son avisos
  const veces = {}; const golpes = [...(globalThis.GOLPES_FISICA?.values() || [])].filter((g) => g.t >= 0 && g.t < VO.dur).sort((a, b) => a.t - b.t).filter((g) => g.fuerza >= .2 && (veces[g.nombre] = (veces[g.nombre] || 0) + 1) <= 3).slice(0, 30).map((g) => { const i = VO.lines.findLastIndex((l) => l.words[0][1] <= g.t), l = VO.lines[Math.max(0, i)]; return `♪ golpe a los ${g.t.toFixed(2)} s · ${g.nombre} (${g.material}) contra ${g.que}, fuerza ${g.fuerza.toFixed(1)} · parte ${Math.max(0, i) + 1}, a ${(g.t - l.words[0][1]).toFixed(2)} s de su primera palabra`; });
  const sonidos = golpes.length ? `\n${golpes.join('\n')}` : '';
  const tardo = `\n(${VO.dur.toFixed(0)} s de video revisados en ${((performance.now() - reloj) / 1000).toFixed(0)} s)`;
  return historia + (lineas.length ? lineas.sort((x, y) => x.a - y.a).slice(0, 300).map((l) => l.texto).join('\n') + (lineas.length > 300 ? `\n… y ${lineas.length - 300} avisos más` : '') + tardo : `sin avisos${tardo}`) + sonidos;
};
