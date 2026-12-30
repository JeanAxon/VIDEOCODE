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
  const p = ELENCO[o.quien]; if (o.camina || o.acostado) return cabezaDe(p).toArray();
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
  const mira = (v) => (v === undefined || v === null || v === 'camara' || Array.isArray(v) ? v : otro(v) ? cabezaPrevista(otro(v), casa) : enSuMano(v, plano, casa) || centroDe(v));
  const paso = ({ t: a, cara: c, ve, ...r }) => ({ ...(a !== undefined && { t: a }), ...(c && { cara: cara(c, voz) }), ...(ve !== undefined && { ve: mira(ve) }), ...r, ...(r.a && { a: ((q) => [q[0], Math.max(q[1], 1.1), q[2]])(typeof r.a === 'string' ? mira(r.a) : r.a) }) }); /* se señala con el brazo cómodo, no hacia la rodilla */
  const luego = (o.luego || []).map((x) => { const r = paso(x); if (r.gesto === 'señalar' && r.a && !r.lado && !o.tiene) { const s = o.sitio ? casa.sitio(o.sitio) : { en: enCasa(casa, o.en), giro: o.giro }; r.lado = (r.a[0] - s.en[0]) * Math.cos(s.giro) - (r.a[2] - s.en[1]) * Math.sin(s.giro) > 0 ? 'I' : 'D'; } return r; }); /* señala con la mano de ese lado */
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
  if (!o.tiene) { if (o.recibe !== undefined) { const c = cabezaPrevista(o, casa), d = girada([-.17, 0, .29], s.giro); claves[0].manoD = { en: [c[0] + d[0], c[1] - .49, c[2] + d[2]], dedos: girada([.15, .1, 1], s.giro), palma: [0, 1, 0], pose: 'abierta' }; } /* la mano espera desde el corte: saliendo de la rodilla el brazo se estiraba de más */ gente(p, u, claves); return; }
  const cosa = ELENCO[o.tiene.cosa], r = raizDe(cosa), B = cajaDe(r), L = o.tiene.lado || 'D', cy = cabezaPrevista(o, casa)[1];
  const en = (x, y, z) => { const d = girada([x, 0, z], s.giro); return [s.en[0] + d[0], cy + y, s.en[1] + d[2]]; };
  if (o.tiene.oreja) { // el teléfono, pegado a la oreja: la mano sigue a la cabeza ya posada
    const l = ladoDe(L), e = p.grupo.scale.y, R = p.ficha.R * (p.ficha.esc || 1) * e; gente(p, u, claves); const c = cabezaDe(p), d = girada([l * (R * (p.ficha.calvo ? .84 : 1.08) + .015), -R * .36, R * .12], s.giro);
    const m = asir(p, L, [c.x + d[0], c.y + d[1], c.z + d[2]], { giro: s.giro, dedos: [-l * .25, .75, .35], palma: [-l, .1, -.1] }); gente(p, u, claves.map((x) => ({ ...x, [`mano${L}`]: m }))); empuñar(p, o.tiene, new T.Quaternion().setFromAxisAngle(v3(0, 1, 0), s.giro + l * Math.PI / 2)); return;
  }
  if (Math.max(B.an, B.fo) > (o.tiene.enseña ? .36 : .3)) { r.rotation.set(0, s.giro, 0); lleva(p, u, cosa, en(0, o.tiene.enseña ? -.46 : -.52, .16 + B.fo / 2), B.an, claves, { alto: B.al / 2, nombre: o.tiene.cosa }); return; }
  const hasta = o.tiene.hasta ?? Infinity; if (hasta < 1e6) claves.push({ t: hasta }), claves.sort((a, b) => (a.t || 0) - (b.t || 0)); /* lo suelta cuando sale de viaje */
  gente(p, u, claves.map((c) => ({ ...c, [`mano${L}`]: (c.t || 0) >= hasta ? null : asir(p, L, o.tiene.enseña ? en(ladoDe(L) * .17, -.42, .38) : en(ladoDe(L) * .08, -.36, .34), { giro: s.giro }) }))); if (u < hasta) empuñar(p, o.tiene, new T.Quaternion().setFromAxisAngle(v3(0, 1, 0), s.giro));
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
/** La cámara: encuadre a uno, a varios o a una cosa; se mueve sin quedarse quieta y aparta lo que tape en toda la toma. */
function camaraPlano(u, c, plano, casa) {
  const dur = c.dur, corto = c.cabe ? 1.1 : 1.4, quienes = c.a.map((n) => plano.personas.find((q) => q.quien === n));
  colgante(casa, quienes.some((q) => q?.camina)); // se decide por plano entero: no parpadea
  if (c.mov === 'seguir') { recorrido(u, [{ t: 0, ...seguir(quienes[0].paso, { detras: c.delante ? -2.3 : 1.7, lado: c.lado ?? .35, fov: c.fov || 50 }) }], { luz: c.az }); return; }
  if (c.pos) { // quien camina: la cámara espera en un punto libre del cuarto y lo sigue con la mirada
    const P = quienes[0].paso.pos, q = (x, y) => { const [a, b] = enCasa(casa, x); return [a, y, b]; }, s = pz.encuadreDe({ pos: q(c.pos, 1.45), mira: [P[0], 1.02, P[2]], fov: c.fov }); AZ_LUZ = c.az; camara(s); casa?.ver([q(c.pos, 1.45)], q(c.hasta, 1.02)); return;
  }
  const cab = c.a.map((n, i) => (quienes[i] ? cabezaDe(ELENCO[n]).toArray() : centroDe(n)));
  if (c.mov === 'hombro') { hombro(u, ELENCO[c.a[0]], ELENCO[c.a[1]], dur); casa?.ver([CA().position.toArray()], ELENCO[c.a[1]]); return; }
  const k = c.fov ? .268 / Math.tan(c.fov * Math.PI / 360) : 1, medio = cab.reduce((s, q) => s.map((v, i) => v + q[i] / cab.length), [0, 0, 0]);
  let s; if (cab.length > 1) { const an = Math.max(...cab.map((q) => Math.hypot(q[0] - medio[0], q[2] - medio[2]))), d = Math.max(TAM_M[c.tam], (an + .42) / (.268 * W / H)) * k; s = enc([medio[0], medio[1] + ALTO_M[c.tam], medio[2]], c.tam, { d }); }
  else if (quienes[0]) s = enc(ELENCO[c.a[0]], c.tam, { d: TAM_M[c.tam] * k }); else { const r = raizDe(porNombre(c.a[0])), b = new T.Box3().setFromObject(r).getSize(v3(0, 0, 0)); s = enc(cab[0], c.tam, { d: Math.max(b.x, b.y * .6, b.z, .12) * { detalle: 2.6, primer: 3.8, medio: 6, amplio: 9 }[c.tam] * k * 1.6 }); }
  s = { ...s, az: c.az, el: c.el, fov: c.fov || 30, ...(c.d && { d: c.d }), ...(c.rollo && { rollo: c.rollo }) };
  if (casa) { const tope = (y) => Math.asin(cl((y - s.mira[1]) / s.d, -1, 1)) * 180 / Math.PI; s.el = Math.max(tope(.3), Math.min(tope(2.35), s.el)); if (c.mov === 'grua') s.el = Math.max(s.el, tope(.3) + 14); } // ni por encima del techo ni bajo el piso
  const [a, b, curva] = { acercar: [s, { ...s, d: s.d * .84 }], alejar: [{ ...s, d: s.d * .84 }, s], orbitar: [{ ...s, az: s.az - 9 }, { ...s, az: s.az + 9 }], grua: [{ ...s, el: s.el - 14 }, s], quieta: [s, { ...s, d: s.d * .96 }], golpe: [{ ...s, d: s.d * corto }, s, 'rebote'] }[c.mov];
  toma(u, a, b, c.mov === 'golpe' ? .28 : dur, curva);
  casa?.ver([pz.posicionDe(a), pz.posicionDe(b)], quienes[0] && cab.length === 1 ? ELENCO[c.a[0]] : s.mira, { fijos: plano.cosas.map((q) => q.sobre).filter(Boolean) });
  if (casa) { const o = casa.grupo.getObjectByName('lampara_cocina'); if (o?.visible) { const caja = new T.Box3().setFromObject(o).expandByScalar(.2); caja.min.y -= .1; if ([a, b].some((q) => { const P = v3(...pz.posicionDe(q)); return caja.containsPoint(P) || quienes.filter(Boolean).some((p) => { const C = v3(...cabezaPrevista(p, casa)), r = new T.Ray(P, C.clone().sub(P).normalize()), h = r.intersectBox(caja, v3(0, 0, 0)); return caja.containsPoint(C) || (h && h.distanceTo(P) < C.distanceTo(P)); }); })) colgante(casa, true); } }
  if (casa) sillasFuera([a, b].map((q) => pz.posicionDe(q)), quienes.filter((q) => q && !q.camina), plano, casa);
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
/** Un plano completo. `antesDeCamara` es el código propio del plano, si lo lleva. */
function escenaDe(t, u, o, antesDeCamara) {
  if (o.partida) { // cada mitad es un plano completo con su lugar, su luz y su cámara
    const { otra, corte, linea } = o.partida, x = MITAD ? otra : { ...o, partida: undefined, titulo: undefined, fuente: undefined }; escenaDe(t, u, x, MITAD ? null : antesDeCamara);
    const K = CA(); K.updateMatrixWorld(true); K.matrixWorldInverse.copy(K.matrixWorld).invert(); const l = x.camara.a.map((n) => (x.personas.some((p) => p.quien === n) ? cabezaDe(ELENCO[n]).clone().add(v3(0, -(x.camara.baja || 0), 0)) : v3(...centroDe(n))).project(K)), m = (k) => l.reduce((s, q) => s + q[k], 0) / l.length;
    MITADES = { corte, linea: Array.isArray(linea) ? lerp(linea[0], linea[1], ss(0, 1, cl((u - .3) / .8))) : linea, centro: [(m('x') + 1) * W / 2, (1 - m('y')) * H / 2] };
    AL.f = () => { for (const q of o.titulo || []) titulo(u, q.texto, q.y ?? 150, q.tam ?? 84, q.color ?? '#ffd23f', q.t ?? .15); if (o.fuente) fuente(u, o.fuente); }; return;
  }
  const casa = o.casa && ELENCO.casa; if (casa) casa.centrar(o.casa.centro);
  const vivo = (v) => (Array.isArray(v) ? lerp(v[0], v[1], ss(0, 1, cl((u - .25) / .9))) : v), estado = (e = {}) => Object.fromEntries(Object.entries(e).map(([k, v]) => [k, vivo(v)]));
  const ver = [...(casa ? [casa] : []), ...(o.lugar ? ELENCO[`_${o.lugar}`].ver : []), ...o.personas.map((p) => ELENCO[p.quien]), ...o.cosas.map((c) => ELENCO[c.cosa])], fondo = o.lugar ? ELENCO[`_${o.lugar}`].fondo : casa ? cieloDe(o.casa.hora) : undefined;
  const abrir = (a) => mundo({ luz: a ? { modo: o.luz, a } : o.luz, ...(fondo !== undefined && { fondo }), ver }); abrir();
  if (casa) casa.poner({ hora: o.casa.hora, t, ...estado(o.casa.estado) });
  for (const c of o.cosas) { const q = ELENCO[c.cosa], r = raizDe(q); if (q.poner) q.poner({ ...(['laptop', 'celular', 'tableta', 'monitor', 'tv'].includes(q.tipo) && { encendido: 1 }), ...estado(c.poner), t }); /* las pantallas salen encendidas */ if (c.sobre || c.en) { const [x, z] = c.sobre ? [c.x, c.z] : [c.en[0], c.en[2]], [a, b] = enCasa(casa, [x, z]); r.position.set(a, c.sobre ? alturaDe(casa, c.sobre, x, z) - cajaDe(r).y0 : c.en[1], b); r.rotation.y = c.giro || 0; r.updateMatrixWorld(true); } }
  for (const p of [...o.personas].sort((a, b) => Boolean(b.camina) - Boolean(a.camina))) actuarPlano(t, u, p, o, casa);
  for (const c of o.cosas) raizDe(ELENCO[c.cosa]).userData.aposta = Boolean(c.viaja); // va por el aire a propósito
  for (const c of o.cosas) if (c.viaja) viajar(u, c, o, casa);
  const anda = o.personas.find((p) => p.paso); if (anda) { const P = ELENCO[anda.quien].grupo.getWorldPosition(v3(0, 0, 0)); abrir([P.x, 1.1, P.z]); }
  antesDeCamara?.(); if (o.camara) camaraPlano(u, o.camara, o, casa);
  if (o.camara) { const K = CA(); K.updateMatrixWorld(true); K.matrixWorldInverse.copy(K.matrixWorld).invert(); for (const p of o.personas) if (!o.camara.a.includes(p.quien)) { const f = cabezaDe(ELENCO[p.quien]).project(K); if (Math.abs(f.x) > 1.4 || Math.abs(f.y) > 1.4 || f.z > 1) ELENCO[p.quien].marco.visible = false; } } // sigue ahí, pero fuera de cuadro no se dibuja
  if (o.titulo || o.fuente) AL.f = () => { for (const q of o.titulo || []) titulo(u, q.texto, q.y ?? 260, q.tam ?? 92, q.color ?? '#ffd23f', q.t ?? .15); if (o.fuente) fuente(u, o.fuente); };
}
