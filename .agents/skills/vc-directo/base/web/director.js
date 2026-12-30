// Director: dibuja un plano entero a partir de sus órdenes. Las escribe scripts/directo_montar.mjs desde planos.json; aquí se cumplen.
// Todo lo que ya sabe hacer la base (gente, sienta, camina, asir, toma, casa.ver…) se llama desde aquí en el orden que toca.
const ELENCO = {};
const enCasa = (casa, [x, z]) => (casa ? [x + casa.grupo.position.x, z + casa.grupo.position.z] : [x, z]);
const AGUA = { fregadero: 'aguaCocina', lavabo: 'aguaLavabo', pileta: 'aguaPileta' }, ALTURAS = new Map();
/** Altura real de un mueble en ese punto. */
function alturaDe(casa, mueble, x, z) {
  const k = `${mueble}|${x}|${z}`; if (ALTURAS.has(k)) return ALTURAS.get(k); const o = casa.muebles[mueble]; o.updateWorldMatrix(true, true); const [a, b] = enCasa(casa, [x, z]);
  const h = new T.Raycaster(v3(a, 1.3, b), v3(0, -1, 0)).intersectObject(o, true)[0]; if (!h) throw new Error(`en (${x}, ${z}) no hay superficie de «${mueble}»`); ALTURAS.set(k, h.point.y); return h.point.y;
}
const ALTO_CABEZA = new WeakMap();
/** Manos en los muslos con los codos abiertos: al ladearse, los brazos no entran en el cuerpo. */
const reposo = (p, alto, l) => { const m = enMuslo(p, alto, l); return { ...m, en: [m.en[0] + l * .07, m.en[1], m.en[2] + .05], codo: [l * 2.5, -.2, .2] }; };
/** Dónde tendrá la cabeza alguien, aunque aún no se haya posado en este fotograma: así dos pueden mirarse. */
function cabezaPrevista(o, casa) {
  const p = ELENCO[o.quien]; if (o.camina || o.acostado || o.maneja) return cabezaDe(p).toArray();
  if (!ALTO_CABEZA.has(p)) { gente(p, 0, [{ en: [0, 0] }]); ALTO_CABEZA.set(p, cabezaDe(p).y); }
  const s = o.sitio ? casa.sitio(o.sitio) : { en: enCasa(casa, o.en), alto: o.asiento }, y = ALTO_CABEZA.get(p); return [s.en[0], s.alto ? s.alto + .17 * p.grupo.scale.y + y - p.alto * p.grupo.scale.y : y, s.en[1]];
}
/** Dónde está algo que alguien sujeta quieto delante del pecho: se calcula, para no mirar a donde estaba en el fotograma anterior. */
function enSuMano(n, plano, casa) {
  const q = plano.personas.find((x) => x.tiene?.cosa === n && !x.camina && !x.acostado); if (!q) return null; const c = cabezaPrevista(q, casa), g = q.sitio ? casa.sitio(q.sitio).giro : q.giro, d = girada([ladoDe(q.tiene.lado || 'D') * .08, 0, .34], g); return [c[0] + d[0], c[1] - .36, c[2] + d[2]];
}
/** Una persona en su sitio, con su cara, su mirada y lo que hace. */
function actuarPlano(t, u, o, plano, casa) {
  const p = ELENCO[o.quien], voz = o.habla ? habla(t) : 0, otro = (n) => plano.personas.find((q) => q.quien === n);
  const mira = (v) => (v === undefined || v === null || v === 'camara' || Array.isArray(v) ? v : otro(v) ? cabezaPrevista(otro(v), casa) : enSuMano(v, plano, casa) || cabezaODentro(v));
  const paso = ({ t: a, cara: c, ve, ...r }) => ({ ...(a !== undefined && { t: a }), ...(c && { cara: cara(c, voz) }), ...(ve !== undefined && { ve: mira(ve) }), ...r, ...(r.a && { a: ((q) => [q[0], Math.max(q[1], 1.1), q[2]])(typeof r.a === 'string' ? mira(r.a) : r.a) }) }); /* se señala con el brazo cómodo, no hacia la rodilla */
  const luego = (o.luego || []).map((x) => { const r = paso(x); if (r.gesto === 'señalar' && r.a && !r.lado && !o.tiene) { const s = o.sitio ? casa.sitio(o.sitio) : { en: enCasa(casa, o.en), giro: o.giro }; r.lado = (r.a[0] - s.en[0]) * Math.cos(s.giro) - (r.a[2] - s.en[1]) * Math.sin(s.giro) > 0 ? 'I' : 'D'; } return r; }); /* señala con la mano de ese lado */
  if (o.maneja) { alVolante(p, t, u, o, voz, mira); return; }
  if (o.camina) {
    const { de, a, por = [], giro1, ...r } = o.camina, q = (x) => enCasa(casa, x), caras = [[0, cara(o.cara, voz)], ...(o.luego || []).filter((x) => x.cara).map((x) => [x.t, cara(x.cara, voz)])];
    o.paso = camina(p, u, { ...r, de: q(de), a: q(a), por: por.map(q), ...(giro1 !== undefined && { giro1 }), ...(o.tiene && { [`mano${o.tiene.lado || 'D'}`]: llevando(p, o.tiene.lado || 'D') }) }, caras);
    if (o.tiene) empuñar(p, o.tiene, p.grupo.getWorldQuaternion(new T.Quaternion())); return;
  }
  if (o.acostado) { const s = casa.sitio(o.sitio); acostado(p, u, { ...s, postura: o.acostado }, [{ cara: cara(o.cara, voz) }, ...luego]); return; }
  const s = o.sitio ? casa.sitio(o.sitio) : { en: enCasa(casa, o.en), giro: o.giro, ...(o.asiento && { alto: o.asiento }) };
  if (o.seSienta) { sienta(p, u, { en: s.en, giro: s.giro, alto: s.alto, t: .15, cara: cara(o.cara, voz), luego: luego.filter((x) => x.t > 1.2 && !x.gesto) }); return; }
  const base = { en: s.en, giro: s.giro, cara: cara(o.cara, voz), ...(s.alto && { sienta: s.alto, manoI: reposo(p, s.alto, 1), manoD: reposo(p, s.alto, -1) }), ...(o.ve !== undefined && { ve: mira(o.ve) }), ...(o.pose || {}) }, mas = [];
  if (o.toca === 'agua') { // las dos manos bajo el chorro
    const P = casa.punto(AGUA[o.sitio]), k = .012 * Math.sin(t * 9); Object.assign(base, { inclina: s.inclina, baja: s.baja });
    for (const [n, l] of [['manoI', 1], ['manoD', -1]]) { const d = girada([l * (.045 + k), -.02, -.06], s.giro); base[n] = { en: P.map((v, i) => v + d[i]), dedos: girada([-l * .25, -.35, .9], s.giro), palma: girada([-l * .9, .4, 0], s.giro), pose: 'relajada' }; }
  } else if (o.toca) {
    Object.assign(base, { inclina: s.inclina, baja: s.baja, [`mano${s.mano}`]: asir(p, s.mano, casa.punto(o.toca), { giro: s.giro }) });
    if (o.suelta) mas.push({ t: o.suelta, [`mano${s.mano}`]: null, inclina: 0, baja: 0 });
  }
  const claves = [base, ...mas, ...luego].sort((a, b) => (a.t || 0) - (b.t || 0));
  if (o.mano) { conManos(p, u, o, s, claves, casa); return; }
  if (!o.tiene) { if (o.recibe !== undefined) { const c = cabezaPrevista(o, casa), d = girada([-.17, 0, .29], s.giro); claves[0].manoD = { en: [c[0] + d[0], c[1] - .49, c[2] + d[2]], dedos: girada([.15, .1, 1], s.giro), palma: [0, 1, 0], pose: 'abierta' }; } /* la mano espera desde el corte: saliendo de la rodilla el brazo se estiraba de más */ gente(p, u, claves); return; }
  const cosa = ELENCO[o.tiene.cosa], r = raizDe(cosa), B = cajaDe(r), L = o.tiene.lado || 'D', cy = cabezaPrevista(o, casa)[1];
  const en = (x, y, z) => { const d = girada([x, 0, z], s.giro); return [s.en[0] + d[0], cy + y, s.en[1] + d[2]]; };
  if (o.tiene.oreja) { alOido(p, u, cosa, claves, { lado: L, nombre: o.tiene.cosa }); return; }
  if (Math.max(B.an, B.fo) > (o.tiene.enseña ? .36 : .3)) { r.rotation.set(0, s.giro, 0); lleva(p, u, cosa, en(0, o.tiene.enseña ? -.46 : -.52, .16 + B.fo / 2), B.an, claves, { alto: B.al / 2, nombre: o.tiene.cosa }); return; }
  if (o.bebe !== undefined) { // la taza sube a la boca, se inclina y vuelve
    const l = ladoDe(L), boca = asir(p, L, en(l * .02, -.155, .185), { giro: s.giro, dedos: [-l * .94, .05, .34], palma: [-l * .34, 0, -.94], codo: [l * 1, -.7, .1] }), pecho = asir(p, L, en(l * .08, -.36, .34), { giro: s.giro }), T0 = o.bebe, dura = 1.1;
    gente(p, u, [...claves.map((c) => ({ ...c, [`mano${L}`]: pecho })), { t: T0, d: .5, [`mano${L}`]: boca, inclina: -.04 }, { t: T0 + .5 + dura, d: .5, [`mano${L}`]: pecho, inclina: 0 }].sort((a, b) => (a.t || 0) - (b.t || 0))); empuñar(p, o.tiene, new T.Quaternion().setFromAxisAngle(v3(0, 1, 0), s.giro)); return;
  }
  const hasta = o.tiene.hasta ?? Infinity; if (hasta < 1e6) claves.push({ t: hasta }), claves.sort((a, b) => (a.t || 0) - (b.t || 0)); /* lo suelta cuando sale de viaje */
  gente(p, u, claves.map((c) => ({ ...c, [`mano${L}`]: (c.t || 0) >= hasta ? null : asir(p, L, o.tiene.enseña ? en(ladoDe(L) * .17, -.42, .38) : en(ladoDe(L) * .08, -.36, .34), { giro: s.giro }) }))); if (u < hasta) empuñar(p, o.tiene, new T.Quaternion().setFromAxisAngle(v3(0, 1, 0), s.giro));
}
/* ---------- manos sobre las cosas y gente al volante */
const TALLA = new WeakMap();
/** Al volante de un carro. El carro va un poco más grande que la gente: su talla no cambia al subirse. */
function alVolante(p, t, u, o, voz, mira) {
  const v = ELENCO[o.maneja], k = raizDe(v).scale.y; if (!v.chofer) throw new Error(`«${o.maneja}» no tiene volante: usa { "objeto": "carro" }`); if (!TALLA.has(p)) TALLA.set(p, p.grupo.scale.y);
  const c = [...(o.luego || [])].reverse().find((x) => x.cara && (x.t || 0) <= u)?.cara || o.cara, f = mira && mira(o.ve); let gira = null;
  if (f && f !== 'camara') { const C = cabezaDe(p), g = Math.atan2(f[0] - C.x, f[2] - C.z) - (raizDe(v).rotation.y + Math.PI / 2); gira = [cl(Math.atan2(Math.sin(g), Math.cos(g)), -.9, .9), 0]; } else if (f === 'camara') gira = [Math.sin(CA().position.x - cabezaDe(p).x) * .5, 0];
  p.grupo.scale.setScalar(TALLA.get(p) / k); pz.conducir(p, v, t, { cara: cara(c, voz), mira: gira }); juntos(p, v);
}
const VAIVEN = { apoya: [0, 0, 0, 1], acaricia: [.11, 0, 0, .55], limpia: [.17, .05, 0, 1], raspa: [.05, .13, 0, 1.9], empuja: [0, 0, -.02, .5], golpea: [0, 0, .13, 1.7], frota: [.05, .05, 0, 1.6] }; // a lo ancho, a lo alto, separada de la superficie, veces por segundo
const RAYO = new T.Raycaster();
/** Punto real de la superficie que se toca y hacia dónde mira: el pedido solo dice por dónde. */
function superficie(cosa, punto, n) {
  const r = raizDe(ELENCO[cosa]); RAYO.set(v3(...punto).addScaledVector(n, .45), n.clone().negate()); RAYO.far = .9; r.updateWorldMatrix(true, true); const h = RAYO.intersectObject(r, true).find((x) => x.object.visible && x.object.isMesh); RAYO.far = Infinity;
  if (!h) return { p: v3(...punto), n }; const m = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : n; if (m.dot(n) < 0) m.negate(); return { p: h.point.clone(), n: m.dot(n) > .5 ? m : n };
}
/** La mano de ese momento sobre la cosa, ya con su vaivén. */
function manoSobre(p, u, m, s, casa, cy) {
  const L = m.lado || 'D', c = raizDe(ELENCO[m.a]), w = m.mundo ? (() => { const [x, z] = enCasa(casa, [m.mundo[0], m.mundo[2]]); return [x, m.mundo[1], z]; })() : Array.isArray(m.punto) ? (c.updateWorldMatrix(true, false), c.localToWorld(v3(...m.punto)).toArray()) : centroDe(m.a), adelante = v3(...girada([0, 0, 1], s.giro));
  const n = m.normal ? v3(...girada(m.normal, c.rotation.y)).normalize() : Array.isArray(m.punto) || m.mundo ? v3(0, 1, 0) : adelante.clone().negate(), S = superficie(m.a, w, n), F = adelante.clone().addScaledVector(S.n, -adelante.dot(S.n)); if (F.lengthSq() < .15) F.set(0, 1, 0).addScaledVector(S.n, -S.n.y); F.normalize();
  const X = F.clone().cross(S.n).normalize(), [a, b, d, veces] = VAIVEN[m.como || 'apoya'], q = Math.max(0, u - m.t) * veces * Math.PI * 2, P = S.p.clone().addScaledVector(X, a * Math.sin(q)).addScaledVector(F, b * Math.sin(q + (a ? Math.PI / 2 : 0))), alza = m.como === 'golpea' ? d * Math.max(0, Math.sin(q)) : d;
  const T2 = superficie(m.a, P.toArray(), n); P.copy(T2.p).addScaledVector(S.n, alza + (m.con ? .05 : .012)); const dedos = F.toArray(), palma = S.n.clone().negate().toArray(), g = pz.centroPuño({ en: [0, 0, 0], dedos, palma, escala: pz.escalaDe(p), lado: -ladoDe(L) }, m.con ? HUECO : [0, -.03, .085]);
  const en = [P.x - g.x, P.y - g.y, P.z - g.z], lejos = Math.hypot(en[0] - s.en[0], en[1] - (cy - .3), en[2] - s.en[1]);
  return { mano: { en, dedos, palma, pose: m.con ? 'agarre' : 'apoyada', codo: girada([ladoDe(L) * .8, -.6, -.4], s.giro) }, inclina: cl((lejos - .44) * 1.5, 0, .5) + (m.como === 'empuja' ? .12 : 0), toca: alza < .03 };
}
/** De pie, con una o las dos manos trabajando sobre algo. */
function conManos(p, u, o, s, claves, casa) {
  const cy = cabezaPrevista(o, casa)[1], hechas = o.mano.map((m) => ({ ...m, ...manoSobre(p, u, m, s, casa, cy) })), l = [...claves];
  for (const m of hechas) { const k = `mano${m.lado || 'D'}`; l.push({ t: m.t, d: .34, [k]: m.mano, inclina: m.inclina }); if (m.hasta !== undefined) l.push({ t: m.hasta, d: .4, [k]: null, inclina: 0 }); }
  gente(p, u, l.sort((a, b) => (a.t || 0) - (b.t || 0)));
  for (const m of hechas) { if (m.con) empuñar(p, { cosa: m.con, lado: m.lado || 'D' }, new T.Quaternion().setFromAxisAngle(v3(0, 1, 0), s.giro)); if (m.toca && u > m.t + .4 && (m.hasta === undefined || u < m.hasta)) toca(p, m.lado || 'D', m.con ? ELENCO[m.con] : ELENCO[m.a], m.con || m.a, 4); }
}
/** Mano delante del pecho mientras se camina. */
function llevando(p, L) {
  if (!ALTO_CABEZA.has(p)) { gente(p, 0, [{ en: [0, 0] }]); ALTO_CABEZA.set(p, cabezaDe(p).y); }
  const e = p.grupo.scale.y, m = asir(p, L, [ladoDe(L) * .1, ALTO_CABEZA.get(p) - .40 - p.alto * e, .32]); return { ...m, loc: true, en: m.en.map((x) => x / e) };
}
function empuñar(p, { cosa, lado: L = 'D', enseña }, giro) {
  const B = cajaDe(raizDe(ELENCO[cosa])), f = v3(0, 0, 1).applyQuaternion(giro); empuña(p, L, ELENCO[cosa], { en: enseña && B.an > .12 ? [B.cx + ladoDe(L) * B.an * (B.al > B.an ? .46 : .36), B.y0 + B.al * (B.al > B.an ? .48 : .08), B.cz] : [B.cx, B.y0 + B.al * .45, B.cz], rueda: Math.atan2(f.x, f.z) + (enseña ? 0 : Math.PI), nombre: cosa });
}
const CAJAS = new WeakMap();
/** Medidas propias de un objeto, sin su giro. */
function cajaDe(r) {
  if (CAJAS.has(r)) return CAJAS.get(r); const q = r.quaternion.clone(), p = r.position.clone(); r.quaternion.identity(); r.position.set(0, 0, 0); r.updateMatrixWorld(true); const b = new T.Box3().setFromObject(r); r.quaternion.copy(q); r.position.copy(p); r.updateMatrixWorld(true);
  const c = { an: b.max.x - b.min.x, al: b.max.y - b.min.y, fo: b.max.z - b.min.z, y0: b.min.y, cx: (b.max.x + b.min.x) / 2, cz: (b.max.z + b.min.z) / 2 }; CAJAS.set(r, c); return c;
}
const centroDe = (n) => { const r = raizDe(porNombre(n) || {}); if (!r?.isObject3D) throw new Error(`no hay nada llamado «${n}» para mirarlo`); r.updateWorldMatrix(true, true); return new T.Box3().setFromObject(r).getCenter(v3(0, 0, 0)).toArray(); };
/** La cabeza de un animal o, de una cosa, su centro. */
const cabezaODentro = (n) => (ELENCO[n]?.cabezaEn ? ELENCO[n].cabezaEn().toArray() : centroDe(n));
/** Mueve una pieza con su `poner`. Las hay que reciben un solo objeto, poner({ t, … }), y las que reciben antes el reloj, poner(t, { … }) o poner(t, fuerza). */
const FORMAS = new WeakMap();
function ponerPieza(q, t, o) {
  if (!FORMAS.has(q)) { const [, a = '', b = ''] = /^[^(]*\(\s*(\{|[\w$]*)[^,)]*(?:,\s*([^=)]*))?/.exec(q.poner.toString()) || []; FORMAS.set(q, a === 't' || a === 'seg' ? (/\{|^q\b|^pose\b/.test(b) ? 'reloj' : 'fuerza') : 'todo'); }
  const f = FORMAS.get(q); if (f === 'todo') q.poner({ ...o, t }); else if (f === 'reloj') q.poner(t, o); else q.poner(t, o.fuerza ?? 1);
}

/* ---------- animales: sitio, camino, postura, gesto y mirada por orden */
const PASO_ANIMAL = { paseo: [.6, 0], normal: [1, 0], prisa: [1.6, .4], trote: [2.3, .8], corre: [3.4, 1] }, SENTIR = { neutro: { orejas: 0, cola: .3 }, alegre: { orejas: .4, cola: 1.1 }, tierno: { orejas: -.2, cola: .5 }, triste: { orejas: -.9, cola: 0 }, enojado: { orejas: -.7, cola: .1 }, sorpresa: { orejas: 1, cola: 0 }, sueno: { orejas: -.3, cola: 0 } };
/** Coloca al animal y devuelve dónde está. `ojo`: la cámara, cuando ya está puesta y la mira. */
function animar(t, u, c, o, casa, ojo) {
  const a = ELENCO[c.cosa], g = a.grupo, insecto = Boolean(a.largo), k = insecto ? Math.max(.02, a.largo * 5) : 1, S = SENTIR[c.cara || 'neutro'], P = { gesto: c.cara || 'neutro', ...S }; if (insecto) { delete P.orejas; delete P.cola; }
  let [x, z] = enCasa(casa, [c.en[0], c.en[2]]), y = c.en[1], giro = c.giro || 0;
  if (c.sobre) { const l = [[0, 0], [.09, 0], [-.09, 0], [0, .09], [0, -.09]].map(([p, q]) => { try { return alturaDe(casa, c.sobre, c.x + p, c.z + q); } catch { return -1; } }), y0 = l[0]; y = Math.max(...l.filter((h) => h < y0 + .2)); } // no se hunde en la rendija entre dos cojines
  if (c.camina) {
    const L = [c.camina.de, ...(c.camina.por || []), c.camina.a].map((q) => enCasa(casa, q)), T0 = [0]; for (let i = 1; i < L.length; i++) T0.push(T0[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
    const total = T0.at(-1), [v0, trote] = PASO_ANIMAL[c.camina.ritmo || 'normal'], v = c.camina.t1 ? Math.max(v0 * k * .6, total / Math.max(.3, c.camina.t1)) : v0 * k, freno = Math.min(total, v * .5), tf = (total - freno) / v, s = u < tf ? v * u : Math.min(total, total - freno + (() => { const w = Math.min(1, (u - tf) * v / (2 * freno)); return freno * (2 * w - w * w); })());
    const en = (m) => { m = cl(m, 0, total); let i = 1; while (i < L.length - 1 && m > T0[i]) i++; const q = (m - T0[i - 1]) / Math.max(1e-6, T0[i] - T0[i - 1]); return L[i - 1].map((n, j) => lerp(n, L[i][j], q)); }, q = .22 * Math.max(k, .3), A = en(s - q), B = en(s + q);
    [x, z] = en(s); if (Math.hypot(B[0] - A[0], B[1] - A[1]) > 1e-4) giro = Math.atan2(B[0] - A[0], B[1] - A[1]); if (s < total - 1e-4) Object.assign(P, { avance: s / (insecto ? 1 : g.scale.x), ...(!insecto && { trote }) });
  }
  if (c.hace === 'vuela') { P.vuela = 1; y += (.06 * Math.sin(t * 2.6) + .03 * Math.sin(t * 4.1 + 1)) * k; } else if (c.hace === 'salta') { const T1 = a.tiempoSalto(), j = (u - (c.t ?? .4)) / T1; if (j > 0 && j < 1) Object.assign(P, { salto: j, largoSalto: 0 }); }
  else if (c.hace && c.hace !== 'quieto' && !P.avance) { const e = c.entra ? ss(0, 1, cl((u - (c.t ?? .3)) / .7)) : 1; if (c.hace === 'dormido') Object.assign(P, { [insecto ? 'dormido' : 'tumbado']: e, dormido: e }); else P[c.hace] = e; }
  if (c.habla) P.boca = cl(habla(t) * 2.4); Object.assign(P, c.poner);
  g.position.set(x, y, z); g.rotation.set(0, giro, 0); ponerPieza(a, t, P); g.updateMatrixWorld(true);
  const f = c.ve === 'camara' ? ojo : c.ve && (Array.isArray(c.ve) ? c.ve : o.personas.some((p) => p.quien === c.ve) ? cabezaPrevista(o.personas.find((p) => p.quien === c.ve), casa) : cabezaODentro(c.ve));
  if (f && c.hace !== 'dormido' && c.hace !== 'muerto') { const C = a.cabezaEn(), dx = f[0] - C.x, dz = f[2] - C.z, G = 180 / Math.PI, lado = Math.atan2(dx * Math.cos(giro) - dz * Math.sin(giro), dx * Math.sin(giro) + dz * Math.cos(giro)) * G; P.mira = [cl(lado, -65, 65), cl(Math.atan2(f[1] - C.y, Math.hypot(dx, dz)) * G, -30, 40)]; ponerPieza(a, t, P); g.updateMatrixWorld(true); }
}

/* ---------- deportes y caídas por orden: quien lanza o patea va primero; quien recibe, después, con el mismo vuelo */
function jugar(u, o, casa) {
  const vuelos = {}, suyo = (n) => o.personas.find((q) => q.quien === n), en2 = (p) => enCasa(casa, p.en), pto = (q) => { const [x, z] = enCasa(casa, [q[0], q[2]]); return [x, q[1], z]; };
  for (const q of [...o.personas].filter((x) => x.juega).sort((a, b) => Boolean(a.juega.de) - Boolean(b.juega.de))) {
    const p = ELENCO[q.quien], j = q.juega, en = en2(q), bola = j.cosa && ELENCO[j.cosa], r = j.a && suyo(j.a), radio = bola?.radio || .037;
    const meta = () => (Array.isArray(j.a) ? pto(j.a) : r?.juega?.que === 'batea' ? pz.puntoDeBateo(ELENCO[j.a], { en: en2(r), lanzador: en, radio }) : r ? pz.puntoDeAtrapar(ELENCO[j.a], { en: en2(r), giro: r.giro }) : cabezaODentro(j.a));
    if (j.que === 'lanza') vuelos[j.cosa] = lanza(p, u, bola, { en, a: meta(), t: j.t, ...(j.estilo && { estilo: j.estilo }), nombre: j.cosa });
    else if (j.que === 'patea') { const a = meta(), g = Math.atan2(a[0] - en[0], a[2] - en[1]), P = p.alto * p.grupo.scale.y * 1.3; juntos(bola, p); vuelos[j.cosa] = patea(p, u, bola, { pelota: j.pelota ? enCasa(casa, j.pelota) : [en[0] + Math.sin(g) * P, en[1] + Math.cos(g) * P], a, t: j.t }); }
    else if (j.que === 'atrapa') atrapa(p, u, bola, { en, giro: q.giro, viene: vuelos[j.cosa], nombre: j.cosa });
    else if (j.que === 'batea') batea(p, u, ELENCO[j.bate], bola, { en, lanzador: en2(suyo(j.de)), viene: vuelos[j.cosa], a: j.a ? pto(j.a) : (() => { const l = en2(suyo(j.de)); return [en[0] + (l[0] - en[0]) * 4, 5, en[1] + (l[1] - en[1]) * 4 - 3]; })(), ...(j.falla && { falla: true }) });
    else if (j.que === 'ejercicio') { const de = (k) => ELENCO[`${q.quien}_${k}`]; ejercita(p, u, j.cual, { en, giro: q.giro, t: j.t, reps: j.reps ?? null, ...(j.ritmo && { ritmo: j.ritmo }), ...(j.cansa !== undefined && { cansa: j.cansa }), ...(q.cara !== 'calma' && { cara: q.cara }), ...(j.con === 'mancuernas' && { mancuernas: [de('mancuerna_i'), de('mancuerna_d')] }), ...(['barra', 'dominadas'].includes(j.con) && { [j.con]: de(j.con) }), ...(j.estera && { estera: de('colchoneta'), piso: j.piso || 0 }) }); }
    else if (j.que === 'cae') cae(p, u, { en, giro: q.giro, hacia: j.hacia, t: j.t, ...(j.levanta !== undefined && { levanta: j.levanta }), ...(q.cara !== 'calma' && { cara: q.cara }) });
  }
}

/** La cámara: encuadre a uno, a varios o a una cosa; se mueve sin quedarse quieta y aparta lo que tape en toda la toma. */
function camaraPlano(u, c, plano, casa) {
  const dur = c.dur, quienes = c.a.map((n) => plano.personas.find((q) => q.quien === n));
  colgante(casa, quienes.some((q) => q?.camina)); // se decide por plano entero: no parpadea
  const asomar = (ojos) => { // un lugar listo aparta los muebles del lado de la cámara y lo suelto que quede delante de alguien
    const caras = plano.personas.map((q) => cabezaDe(ELENCO[q.quien])), caja = new T.Box3(), rayo = new T.Ray(), toque = v3(0, 0, 0);
    for (const x of ELENCO[`_${plano.lugar}`]?.ver || []) { x.ver?.(ojos); for (const o of x.sueltos || []) { caja.setFromObject(o).expandByScalar(.12); if (ojos.some((q) => { const P = v3(...q); return caja.containsPoint(P) || caras.some((c) => [0, .5, 1].some((baja) => [-.35, 0, .35].some((lado) => { const d = v3(c.x + lado, c.y - baja, c.z).sub(P), l = d.length(); rayo.set(P, d.normalize()); return rayo.intersectBox(caja, toque) && toque.distanceTo(P) < l - .3; }))); })) o.visible = false; } }
  };
  if (c.libre) { // puesta a mano: de un punto a otro, mirando a algo que puede moverse
    const L = c.libre, donde = (n) => { if (Array.isArray(n)) { const [x, z] = enCasa(casa, [n[0], n[2]]); return [x, n[1], z]; } return conPeso(n, ELENCO[n]?.cabeza ? cabezaDe(ELENCO[n]).toArray() : centroDe(n)); };
    const e = (pos, mira, fov) => ({ ...pz.encuadreDe({ pos: donde(pos), mira: donde(mira), fov }) }), a = e(L.desde, L.mira, L.fov || 36), b = e(L.hasta || L.desde, L.miraHasta || L.mira, L.fovHasta || L.fov || 36); if (c.pulso) PULSO = { u, k: .55 }; toma(u, a, b, dur, 'cine'); PULSO = null; asomar([pz.posicionDe(a), pz.posicionDe(b)]); return;
  }
  if (c.mov === 'seguir') { recorrido(u, [{ t: 0, ...seguir(quienes[0].paso, { detras: c.delante ? -2.3 : 1.7, lado: c.lado ?? .35, fov: c.fov || 50 }) }], { luz: c.az }); asomar([CA().position.toArray()]); return; }
  if (c.pos) { // quien camina: la cámara espera en un punto libre del cuarto y lo sigue con la mirada
    const P = conPeso(c.a[0], quienes[0].paso.pos), q = (x, y) => { const [a, b] = enCasa(casa, x); return [a, y, b]; }, s = pz.encuadreDe({ pos: q(c.pos, 1.45), mira: [P[0], 1.02, P[2]], fov: c.fov }); AZ_LUZ = c.az; camara(s); casa?.ver([q(c.pos, 1.45)], q(c.hasta, 1.02)); return;
  }
  const entrena = (q) => q?.juega?.que === 'ejercicio' && ['medio', 'amplio'].includes(c.tam), centroGira = (q) => { const [x, z] = enCasa(casa, q.en), p = ELENCO[q.quien]; return [x, pz.DATOS_EJERCICIO[q.juega.cual].ve[0] * cl(p.alto * p.grupo.scale.y / .86, .5, 1.15), z]; }; // quien entrena se ve entero y la cámara no sube y baja con su cabeza
  const cab = c.a.map((n, i) => conPeso(n, entrena(quienes[i]) ? centroGira(quienes[i]) : quienes[i] ? cabezaDe(ELENCO[n]).toArray() : cabezaODentro(n))), bicho = c.a.map((n) => (ELENCO[n]?.cabezaEn && !ELENCO[n].cabeza ? ELENCO[n] : null));
  if (c.mov === 'ojos') { // en los ojos del primero, mirando al segundo: sigue a su cabeza sin copiar cada cabeceo
    const s = ojos(ELENCO[c.a[0]], { mira: cab[1], fov: Math.hypot(...cab[1].map((v, i) => v - cab[0][i])) < .8 ? 42 : 58 }); recorrido(u, [{ t: 0, ...s, pos: conPeso('ojos', s.pos), mira: conPeso('mirada', s.mira) }], { mano: .35, luz: c.az }); asomar([CA().position.toArray()]); casa?.ver([CA().position.toArray()], quienes[1] ? ELENCO[c.a[1]] : cab[1]); return;
  }
  if (c.mov === 'hombro') { hombro(u, ELENCO[c.a[0]], ELENCO[c.a[1]], dur); asomar([CA().position.toArray()]); casa?.ver([CA().position.toArray()], ELENCO[c.a[1]]); return; }
  const k = c.fov ? .268 / Math.tan(c.fov * Math.PI / 360) : 1, peso = (i) => (cab.length === 2 ? [.54, .46][i] : 1 / cab.length), medio = cab.reduce((s, q, n) => s.map((v, i) => v + q[i] * peso(n)), [0, 0, 0]); /* de dos, manda el primero */
  let s; if (cab.length === 1 && bicho[0]) { // un animal: su tamaño manda; de cerca, la cara, y si no, el cuerpo entero
    const b = bicho[0], m = b.largo ? Math.max(b.alto, b.largo) : b.alto * 1.6, cara1 = ['detalle', 'primer'].includes(c.tam), G = b.grupo.position; s = enc(cara1 ? cab[0] : [(G.x + cab[0][0]) / 2, G.y + b.alto * .5, (G.z + cab[0][2]) / 2], c.tam, { d: Math.max(.12, m * { detalle: 1.7, primer: 2.7, medio: 5, amplio: 8.5 }[c.tam]) * k });
  } else if (cab.length > 1 && bicho.some(Boolean)) { // persona y animal: caben la cabeza de una y el suelo del otro
    const ys = cab.map((q) => q[1]), alto = Math.max(...ys) + .24, bajo = Math.min(...ys) - .3, an = Math.max(...cab.map((q, i) => Math.hypot(q[0] - medio[0], q[2] - medio[2]) + (bicho[i]?.especie && !bicho[i].largo ? bicho[i].alto * .75 : 0))); s = enc([medio[0], (alto + bajo) / 2, medio[2]], c.tam, { d: Math.max((alto - bajo) / .47, (an + .3) / (.268 * W / H), TAM_M[c.tam]) * k }); c = { ...c, d: c.propia ? c.d : undefined };
  } else if (cab.length > 1) { const an = Math.max(...cab.map((q) => Math.hypot(q[0] - medio[0], q[2] - medio[2]))), d = Math.max(TAM_M[c.tam], Math.min(6.2, (an + .27) / (.268 * W / H))) * k; s = enc([medio[0], medio[1] + ALTO_M[c.tam], medio[2]], c.tam, { d }); }
  else if (entrena(quienes[0])) s = enc(centroGira(quienes[0]), c.tam, { d: pz.DATOS_EJERCICIO[quienes[0].juega.cual].ve[1] * k });
  else if (quienes[0]?.juega?.que === 'cae') { const [x, z] = enCasa(casa, quienes[0].en); s = enc([x, .62, z], c.tam, { d: Math.max(4.6, TAM_M[c.tam]) * k }); } // la cámara espera el golpe: no baja con la cabeza
  else if (quienes[0]) s = enc(ELENCO[c.a[0]], c.tam, { d: TAM_M[c.tam] * k }); else { const r = raizDe(porNombre(c.a[0])), b = new T.Box3().setFromObject(r).getSize(v3(0, 0, 0)); const m = Math.max(b.x, b.y * .6, b.z, .12); s = enc(cab[0], c.tam, { d: Math.min(m * { detalle: 2.6, primer: 3.8, medio: 6, amplio: 9 }[c.tam] * 1.6, Math.max(14, m * 3)) * k }); } /* algo grande no manda la cámara a la otra acera */
  if (bicho[0] && cab.length === 1) c = { ...c, d: c.propia ? c.d : undefined }; // la distancia de un animal sale de su tamaño
  if (bicho.some(Boolean) && c.tope && s.d > c.tope * .97) { const m = s.d * Math.tan((c.fov || 30) * Math.PI / 360); c = { ...c, fov: Math.min(66, 2 * Math.atan(m / (c.tope * .97)) * 180 / Math.PI) }; s.d = c.tope * .97; } // el cuarto no da para más: la lente se abre
  s = { ...s, az: c.az, el: c.el, fov: c.fov || 30, ...(c.d && { d: c.d }), ...(c.rollo && { rollo: c.rollo }) };
  if (c.abajo) s.el = Math.max(-20, Math.asin(cl((.3 - s.mira[1]) / s.d, -1, 0)) * 180 / Math.PI); // desde el suelo, hacia arriba
  if (casa) { const tope = (y) => Math.asin(cl((y - s.mira[1]) / s.d, -1, 1)) * 180 / Math.PI; s.el = Math.max(tope(.3), Math.min(tope(2.35), s.el)); if (c.mov === 'grua') s.el = Math.max(s.el, tope(.3) + 14); } // ni por encima del techo ni bajo el piso
  const cerca = c.a.length > 1 ? .92 : entrena(quienes[0]) ? .95 : .84; // con dos, acercarse más corta la cabeza de uno
  const zoom = 1 + sinPrisa(cerca - 1, dur, .08), giro = sinPrisa(18, dur, 8), sube = sinPrisa(14, dur, 6); // en un plano corto la cámara recorre menos, no va más deprisa
  if (c.pulso) PULSO = { u, k: .55 };
  const [a, b] = { barrido: [s, { ...s, d: s.d * zoom }], acercar: [s, { ...s, d: s.d * zoom }], alejar: [{ ...s, d: s.d * zoom }, s], orbitar: [{ ...s, az: s.az - giro / 2 }, { ...s, az: s.az + giro / 2 }], grua: [{ ...s, el: s.el - sube }, s], quieta: [s, { ...s, d: s.d * (1 + sinPrisa(-.04, dur, .015)) }], golpe: [{ ...s, d: s.d * (c.cabe ? 1.08 : 1.16) }, s] }[c.mov];
  if (c.mov === 'golpe') toma(u, a, b, .5, 'llega'); else toma(u, a, b, dur, 'cine'); PULSO = null; asomar([pz.posicionDe(a), pz.posicionDe(b)]);
  casa?.ver([pz.posicionDe(a), pz.posicionDe(b)], quienes[0] && cab.length === 1 ? ELENCO[c.a[0]] : s.mira, { fijos: plano.cosas.map((q) => q.sobre).filter(Boolean) });
  if (casa) { const o = casa.grupo.getObjectByName('lampara_cocina'); if (o?.visible) { const caja = new T.Box3().setFromObject(o).expandByScalar(.2); caja.min.y -= .1; if ([a, b].some((q) => { const P = v3(...pz.posicionDe(q)); return caja.containsPoint(P) || quienes.filter(Boolean).some((p) => { const C = v3(...cabezaPrevista(p, casa)), r = new T.Ray(P, C.clone().sub(P).normalize()), h = r.intersectBox(caja, v3(0, 0, 0)); return caja.containsPoint(C) || (h && h.distanceTo(P) < C.distanceTo(P)); }); })) colgante(casa, true); } }
  if (casa) sillasFuera([a, b].map((q) => pz.posicionDe(q)), quienes.filter((q) => q && !q.camina), plano, casa);
}
/** Lo que va sobre cualquier encuadre: barrido (llega girando, con estela), temblor de un golpe y cambio de enfoque. */
function remate(u, c) {
  const K = CA(), DUR = .45, GIRO = 26;
  if (c.mov === 'barrido' && u < DUR) { const k = u / DUR, s = c.az > 0 ? -1 : 1, ancho = 2 * Math.atan(Math.tan(K.fov * Math.PI / 360) * W / H) * 180 / Math.PI; K.rotateOnWorldAxis(v3(0, 1, 0), s * GIRO * (1 - k) ** 3 * Math.PI / 180); BARRE = 3 * GIRO * (1 - k) ** 2 / DUR / 60 / ancho; }
  if (c.temblor !== undefined && u >= c.temblor) { const x = u - c.temblor, k = Math.exp(-x * 4.5); temblor(x, .1); K.rotateZ(.006 * k * Math.sin(x * 47)); K.rotateX(.0045 * k * Math.sin(x * 61)); }
  if (c.enfoque !== undefined) { // solo se ve nítido uno de los dos; al llegar la palabra pasa al otro
    K.updateMatrixWorld(true); const M = K.matrixWorld.clone().invert(), z = c.a.slice(0, 2).map((n) => -v3(...(ELENCO[n]?.cabeza ? cabezaDe(ELENCO[n]).toArray() : cabezaODentro(n))).applyMatrix4(M).z); ENFOQUE = Math.max(.1, lerp(z[0], z[1], ss(0, 1, cl((u - Math.min(c.enfoque, Math.max(.2, c.dur - .9))) / .55))));
  }
}
/** La lámpara que cuelga sobre la mesa: fuera cuando taparía una cara. */
function colgante(casa, fuera) { const o = casa?.grupo.getObjectByName('lampara_cocina'); if (o) o.visible = !fuera; }
/** Quita las sillas vacías que quedan entre la cámara y la cara o el pecho de quien se mira. */
function sillasFuera(ojos, quienes, plano, casa) {
  const caja = new T.Box3(), rayo = new T.Ray(), toque = v3(0, 0, 0);
  for (const n of ['silla1', 'silla2', 'silla3', 'silla4', 'sillaEstudio']) {
    const o = casa.muebles[n]; if (!o || plano.personas.some((p) => p.sitio === n || (p.sitio === 'escritorio' && n === 'sillaEstudio'))) continue; caja.setFromObject(o);
    if (ojos.some((q) => caja.containsPoint(v3(...q)) || quienes.some((p) => { const c = cabezaDe(ELENCO[p.quien]); return [0, .3, .5].some((baja) => { const d = v3(c.x, c.y - baja, c.z).sub(v3(...q)), l = d.length(); rayo.set(v3(...q), d.normalize()); return rayo.intersectBox(caja, toque) && toque.distanceTo(rayo.origin) < l; }); }))) o.visible = false;
  }
}
/** Algo que va de uno a otro en arco. En pantalla partida, en cada mitad sale o entra por la línea. */
function viajar(u, c, o, casa) {
  if (u < c.t && o.personas.some((p) => p.tiene?.cosa === c.cosa)) return; // aún en la mano
  const r = raizDe(ELENCO[c.cosa]), B = cajaDe(r), az = (o.camara?.az || 0) * Math.PI / 180, F = [Math.sin(az), 0, Math.cos(az)], D = [Math.cos(az), 0, -Math.sin(az)], mio = (n) => Array.isArray(n) || o.personas.some((p) => p.quien === n) || !ELENCO[n]?.cabeza;
  const punto = (n) => { if (Array.isArray(n)) { const [x, z] = enCasa(casa, [n[0], n[2]]); return [x, n[1], z]; } const p = o.personas.find((q) => q.quien === n); if (!p) return centroDe(n); const q = cabezaPrevista(p, casa); return q.map((v, i) => v + F[i] * .42 - (i === 1 ? .38 : 0)); };
  let [a, b] = c.viaja.map((n) => (n === 'arriba' ? n : mio(n) ? punto(n) : null)); if (a === 'arriba') a = b && b.map((v, i) => v + D[i] * .16 + (i === 1 ? .72 : 0)); let k = cl((u - c.t) / c.dura); const parte = !a || !b;
  if (parte) { const s = MITAD ? -1 : 1, m = a || b, borde = o.filas ? [m[0], m[1] - s * .95, m[2]] : m.map((v, i) => v + D[i] * s * .8); if (a) { b = borde; k = cl(k * 2); } else { a = borde; k = cl(k * 2 - 1); } }
  const q = ss(0, 1, k), arco = parte ? .08 : .22; const lado = a[1] - b[1] > .5 ? (parte ? .42 : .24) : 0; /* al caer rodea la cara */ r.position.set(...a.map((v, i) => lerp(v, b[i], q) + D[i] * lado * Math.sin(Math.PI * q ** .7) + (i === 1 ? arco * Math.sin(Math.PI * q) - B.al / 2 : 0)));
  r.rotation.set(0, az + .28 * Math.sin(Math.PI * q) * Math.sin(u * 5), .10 * Math.sin(Math.PI * q) * Math.sin(u * 7)); r.visible = parte ? (c.viaja[0] !== 'arriba' && mio(c.viaja[0]) ? k < 1 : k > 0) : u >= c.t - .05; r.updateMatrixWorld(true);
}
/** Un vehículo que avanza por el suelo: arranca con peso, las ruedas giran lo que recorre y, si frena, se detiene sin golpe. */
function rodarPor(t, u, c, q, r, casa, mas) {
  const { a, t: t0 = 0, dura, frena, lanzado } = c.rueda, A = enCasa(casa, [c.en[0], c.en[2]]), B = enCasa(casa, a), k = cl((u - t0) / dura), s = frena && lanzado ? 1 - (1 - k) ** 2 : frena ? ss(0, 1, k) : lanzado ? k : k ** 1.7, largo = Math.hypot(B[0] - A[0], B[1] - A[1]);
  r.position.x = lerp(A[0], B[0], s); r.position.z = lerp(A[1], B[1], s); if (q.poner) ponerPieza(q, t, { ...mas, avance: s * largo * (c.rueda.atras ? -1 : 1) / r.scale.x, ...(frena && k > .5 && k < 1 && { frenos: 1 }) });
}
/** Al empezar un plano con cámara lenta: devuelve el [t, u] de la acción. */
function ralentizar(t, u, L) { REAL = { t, u, k: velocidad(u, L) }; const v = aLento(u, L); return [t - u + v, v]; }
/** Un plano completo. `antesDeCamara` es el código propio del plano, si lo lleva. */
function escenaDe(t, u, o, antesDeCamara) {
  if (o.partida) { // cada mitad es un plano completo con su lugar, su luz y su cámara
    const { otra, corte, linea } = o.partida, x = MITAD ? otra : { ...o, partida: undefined, titulo: undefined, fuente: undefined }; escenaDe(t, u, x, MITAD ? null : antesDeCamara);
    const K = CA(); K.updateMatrixWorld(true); K.matrixWorldInverse.copy(K.matrixWorld).invert(); const l = x.camara.a.map((n) => (x.personas.some((p) => p.quien === n) ? cabezaDe(ELENCO[n]).clone().add(v3(0, -(x.camara.baja || 0), 0)) : v3(...centroDe(n))).project(K)), m = (k) => l.reduce((s, q) => s + q[k], 0) / l.length;
    MITADES = { corte, linea: Array.isArray(linea) ? lerp(linea[0], linea[1], ss(0, 1, cl((u - .3) / .8))) : linea, centro: [(m('x') + 1) * W / 2, (1 - m('y')) * H / 2] };
    AL.f = () => { for (const q of o.titulo || []) titulo(u, q.texto, q.y ?? 150, q.tam ?? 84, q.color ?? '#ffd23f', q.t ?? .15); if (o.fuente) fuente(u, o.fuente); }; return;
  }
  FOTO_PLANO = o.foto ? { ...o.foto, hora: o.luz } : null;
  const casa = o.casa && ELENCO.casa; if (casa) casa.centrar(o.casa.centro);
  const vivo = (v) => (Array.isArray(v) ? lerp(v[0], v[1], ss(0, 1, cl((u - .25) / .9))) : v), estado = (e = {}) => Object.fromEntries(Object.entries(e).map(([k, v]) => [k, vivo(v)]));
  const lejos = o.lugar && ELENCO[`_${o.lugar}`].lejos; C2.near = lejos ? .08 : .03; C2.far = lejos || 80; C2.updateProjectionMatrix(); // un campo o una ciudad llegan al horizonte
  const ver = [...(casa ? [casa] : []), ...(o.lugar ? ELENCO[`_${o.lugar}`].ver : []), ...o.personas.map((p) => ELENCO[p.quien]), ...o.cosas.map((c) => ELENCO[c.cosa])], fondo = o.lugar ? ELENCO[`_${o.lugar}`].fondo : casa ? cieloDe(o.casa.hora) : undefined;
  RAPIDO = Boolean(o.lugar && ELENCO[`_${o.lugar}`].rapido); const abrir = (a) => mundo({ luz: a ? { modo: o.luz, a } : o.luz, ...(fondo !== undefined && { fondo }), ver }); abrir();
  if (casa) casa.poner({ hora: o.casa.hora, t, ...estado(o.casa.estado) });
  if (o.lugar) for (const x of ELENCO[`_${o.lugar}`].ver) if (x.poner && (x.vivo || o.pon)) ponerPieza(x, t, estado(o.pon));
  for (const c of o.cosas) if (!c.animal) { const q = ELENCO[c.cosa], r = raizDe(q); if (q.poner && !c.enJuego) ponerPieza(q, t, { ...(['laptop', 'celular', 'tableta', 'monitor', 'tv'].includes(q.tipo) && { encendido: 1 }), ...estado(c.poner) }); /* las pantallas salen encendidas */ if (c.sobre || c.en) { const [x, z] = c.sobre ? [c.x, c.z] : [c.en[0], c.en[2]], [a, b] = enCasa(casa, [x, z]); r.position.set(a, c.sobre ? alturaDe(casa, c.sobre, x, z) - cajaDe(r).y0 : c.en[1], b); r.rotation.y = c.giro || 0; if (c.rueda) rodarPor(t, u, c, q, r, casa, estado(c.poner)); r.updateMatrixWorld(true); } }
  for (const c of o.cosas) if (c.animal) animar(t, u, { ...c, poner: estado(c.poner) }, o, casa);
  if (o.cosas.some((c) => c.animal && o.cosas.some((q) => q.animal && q.cosa === c.ve))) for (const c of o.cosas) if (c.animal) animar(t, u, { ...c, poner: estado(c.poner) }, o, casa); // el que mira a otro animal, cuando ya están los dos en su sitio
  for (const p of [...o.personas].sort((a, b) => Boolean(b.camina || b.maneja) - Boolean(a.camina || a.maneja))) if (!p.juega) actuarPlano(t, u, p, o, casa);
  jugar(u, o, casa);
  for (const c of o.cosas) raizDe(ELENCO[c.cosa]).userData.aposta = Boolean(c.viaja || ELENCO[c.cosa].flota || c.hace === 'vuela'); // va por el aire a propósito
  for (const c of o.cosas) { const r = raizDe(ELENCO[c.cosa]); if (r.userData.lugar) { const b = o.camara?.a.includes(c.cosa) && new T.Box3().setFromObject(r).getSize(v3(0, 0, 0)); r.userData.enfocado = b ? Math.max(b.x, b.z) / 2 : 0; } } // un barco o un auto que se mira no es fondo: sale nítido
  for (const c of o.cosas) if (c.viaja) viajar(u, c, o, casa);
  const anda = o.personas.find((p) => p.paso); if (anda) { const P = ELENCO[anda.quien].grupo.getWorldPosition(v3(0, 0, 0)); abrir([P.x, 1.1, P.z]); }
  for (const p of o.personas) if (p.rayos) pz.rayosX(ELENCO[p.quien], { ...estado(typeof p.rayos === 'object' && !Array.isArray(p.rayos) ? Object.fromEntries(Object.entries(p.rayos).filter(([k]) => k === 'barrido')) : { barrido: p.rayos }), ...(typeof p.rayos === 'object' && !Array.isArray(p.rayos) && Object.fromEntries(Object.entries(p.rayos).filter(([k]) => k !== 'barrido'))), t });
  antesDeCamara?.(); const reloj = REAL ? REAL.u : u; if (o.camara) { camaraPlano(reloj, o.camara, o, casa); remate(reloj, o.camara); }
  for (const c of o.cosas) if (c.animal && c.ve === 'camara') animar(t, u, { ...c, poner: estado(c.poner) }, o, casa, CA().position.toArray());
  { let a = null; if (o.lugar) for (const x of ELENCO[`_${o.lugar}`].ver) a = x.ponerAstro?.(o.astro || null) || a; if (a) FOTO_PLANO = { ...FOTO_PLANO, hora: o.luz, astro: { ...a, noche: !o.astro.sol } }; } // la luna o el sol del plano: se ven en el cielo y alumbran
  if (o.lugar) for (const x of ELENCO[`_${o.lugar}`].ver) x.ante?.(CA(), luces2.sol); // una ciudad enciende solo lo que se ve
  if (o.camara) { const K = CA(); K.updateMatrixWorld(true); K.matrixWorldInverse.copy(K.matrixWorld).invert(); for (const p of o.personas) if (!o.camara.a.includes(p.quien)) { const f = cabezaDe(ELENCO[p.quien]).project(K); if (Math.abs(f.x) > 1.4 || Math.abs(f.y) > 1.4 || f.z > 1) ELENCO[p.quien].marco.visible = false; } } // sigue ahí, pero fuera de cuadro no se dibuja
  if (o.titulo || o.fuente) AL.f = () => { for (const q of o.titulo || []) titulo(reloj, q.texto, q.y ?? 260, q.tam ?? 92, q.color ?? '#ffd23f', q.t ?? .15); if (o.fuente) fuente(reloj, o.fuente); };
}
