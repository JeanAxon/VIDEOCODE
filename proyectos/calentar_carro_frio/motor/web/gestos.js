/* ---------- gestos con nombre y acciones con peso (personas en metros)
   Un gesto es un momento más de gente(): { t: .4, gesto: 'señalar', dura: 1.6, lado: 'D', ... }. Entra, se sostiene y vuelve a lo de antes (`queda: true`: no vuelve). */
const USOS = []; // gestos en marcha en este fotograma: `revisar` cuenta cuántas veces sale cada uno
const DEDOS = pz.POSES_MANO, CERRADO = DEDOS.uno.d[1];
const CUENTA = [DEDOS.puño, DEDOS.uno, DEDOS.dos, { d: [DEDOS.dos.d[0], [0, .05, .04, .02], [.02, .06, .05, -.16], CERRADO], p: DEDOS.dos.p }, { d: DEDOS.abierta.d, p: DEDOS.dos.p }, DEDOS.abierta];
const PUNTOS = new WeakMap();
/** Punto de la piel o del pelo (coordenadas de la cabeza) que encuentra un rayo de `desde` a `hacia`. */
function enPiel(p, clave, desde, hacia) {
  const m = PUNTOS.get(p) || new Map(); PUNTOS.set(p, m); if (m.has(clave)) return m.get(clave);
  const C = p.cabeza; C.updateWorldMatrix(true, true); const A = C.localToWorld(v3(...desde)), B = C.localToWorld(v3(...hacia)), r = new T.Raycaster(A, B.clone().sub(A).normalize(), 0, A.distanceTo(B));
  const h = r.intersectObject(C, true).find((x) => { for (let o = x.object; o && o !== C.parent; o = o.parent) if (!o.visible) return false; return true; });
  const q = h ? C.worldToLocal(h.point.clone()).toArray() : hacia; m.set(clave, q); return q;
}
/** Mano pegada a un punto de la cabeza: la sigue aunque gire o respire. q: qué parte de la mano toca (local de la mano; +x, el lado del pulgar). dedos y palma, mirando desde la cabeza. */
function enCabeza(p, s, punto, q, { dedos, palma, pose, codo }) {
  const c = pz.centroPuño({ en: [0, 0, 0], dedos, palma, escala: p.ficha.mano, lado: -s }, q), esc = p.cabeza.scale.y;
  return { loc: true, cab: 1, enCab: [punto[0] - c.x / esc, punto[1] - c.y / esc, punto[2] - c.z / esc], en: [s * .30, p.ficha.hombro[1] - .12, .38], dedos, palma, pose, codo };
}
const libre = (en, dedos, palma, pose, codo) => ({ loc: true, en, dedos, palma, pose, ...(codo && { codo }) });
/** s: 1 si actúa la izquierda, -1 la derecha. h: altura del hombro; L: largo del brazo. Devuelve { antes, llega, sigue: [[fracción de la pausa, cambios, segundos]] }. */
const GESTOS = {
  'señalar': (p, s, { h, L, M, S, o }) => {
    let d = v3(...(o.hacia || [s * .5, .05, 1])); if (o.a) d = p.marco.worldToLocal(v3(...o.a)).sub(v3(o.x, 0, o.z)).applyAxisAngle(v3(0, 1, 0), -o.giro).divideScalar(p.grupo.scale.y).sub(v3(0, p.alto, 0)).sub(S); d.normalize();
    const f = d.toArray(), en = S.clone().addScaledVector(d, L * .87).toArray(), ojo = [Math.max(-.6, Math.min(.6, Math.atan2(d.x, d.z) * .55)), d.y * .5];
    return { antes: { [M(s)]: libre([s * .24, h - .16, .26], [-s * .2, .3, .9], [-s * .5, -.8, 0], 'puño'), tuerce: -ojo[0] * .25 }, llega: { [M(s)]: libre(en, f, [-s * .25, -1, d.y], 'uno'), cabeza: [-ojo[1], ojo[0], 0], tuerce: ojo[0] * .12, inclina: .05, peso: s * .25 }, sigue: [[.35, { [M(s)]: libre(S.clone().addScaledVector(d, L * .79).toArray(), f, [-s * .25, -1, d.y], 'uno') }, .16], [.5, { [M(s)]: libre(en, f, [-s * .25, -1, d.y], 'uno') }, .18]] };
  },
  'encoger hombros': (p, s, { h }) => {
    const m = (l) => libre([l * .47, h - .30, .26], [l * .72, .12, .62], [-l * .1, 1, .12], 'abierta', [l * .35, -1, -.35]);
    return { antes: { hombros: -.012, baja: .012 }, llega: { manoI: m(1), manoD: m(-1), hombros: .062, cabeza: [.04, s * .10, s * .17], cara: CARA.duda }, sigue: [[.55, { hombros: .045, cabeza: [.06, -s * .10, s * .12] }, .4]] };
  },
  'taparse la nariz': (p, s, { M }) => {
    const n = enPiel(p, 'nariz', [0, p.ficha.nariz?.y ?? -.1, 1.2], [0, p.ficha.nariz?.y ?? -.1, 0]), punto = [n[0], n[1] - .012, n[2] - .012];
    return { antes: { cabeza: [-.10, 0, 0], hombros: .015 }, llega: { [M(s)]: enCabeza(p, s, punto, [.050, -.0275, .128], { dedos: [-s * .30, .72, -.62], palma: [-s * .95, -.1, .28], pose: pz.PINZA_CERRADA, codo: [s * .45, -1, .1] }), cabeza: [-.10, -s * .16, s * .05], inclina: -.07, hombros: .03, cara: ASCO, d: .50 }, sigue: [[.45, { cabeza: [-.06, s * .10, -s * .03] }, .4], [.75, { cabeza: [-.10, -s * .12, s * .05] }, .4]] };
  },
  'manos a la cabeza': (p) => {
    const fuera = p.ficha.infantil ? .045 : 0, m = (l) => enCabeza(p, l, enPiel(p, `sien${l}`, [l * 1.2, .52, .10], [0, .10, .0]).map((v, i) => (i ? v : v + l * fuera)), /* cabeza grande y brazo corto: sin separarla, la manga rozaba la mejilla */ [0, -.044, .10], { dedos: [-l * .50, .72, -.42], palma: [-l * .80, -.52, .05], pose: 'copa', codo: [l * 1, -.25, .25] });
    return { antes: { baja: .02, cabeza: [.08, 0, 0] }, llega: { manoI: m(1), manoD: m(-1), cabeza: [-.05, 0, 0], inclina: -.04, hombros: .02, cara: CARA.susto, d: .46 }, sigue: [[.40, { cabeza: [.03, .16, .03], inclina: .02 }, .4], [.70, { cabeza: [.03, -.16, -.03] }, .45]] };
  },
  'brazos cruzados': (p, s, { h, M }) => {
    const y = h - .20, z = (p.vestido?.radio || p.rTorso || (() => .31))(y) * p.ficha.hondo + (p.frente?.(y) || 0), a = p.ficha.rManga[0], x = p.ficha.hombro[0] * .56;
    return { antes: { inclina: .03 }, llega: { [M(-s)]: libre([s * x, y - .045, z + a * 1.25], [s * .88, .32, -.34], [0, -.2, -1], 'apoyada', [-s * .9, -.5, .35]), [M(s)]: libre([-s * x, y + .035, z + a * 2.6], [-s * .86, .22, -.46], [0, -.2, -1], 'apoyada', [s * .9, -.5, .42]), inclina: -.05, peso: s * .55, cabeza: [-.05, s * .12, s * .07], hombros: .012, cara: CARA.enojo }, sigue: [[.55, { cabeza: [-.02, -s * .08, -s * .05], peso: s * .3 }, .5]] };
  },
  'contar con los dedos': (p, s, { h, M, o, pausa }) => {
    const n = Math.min(5, o.hasta || 3), en = [s * .34, h + .02, .36], m = (i, dy = 0) => libre([en[0], en[1] + dy, en[2]], [-s * .10, 1, .10], [-s * .25, -.08, 1], CUENTA[i], [s * .5, -1, -.2]);
    return { antes: null, llega: { [M(s)]: m(0), cabeza: [.02, s * .16, 0] }, sigue: Array.from({ length: n }, (_, i) => [[i / n, { [M(s)]: m(i + 1, .035), cabeza: [.07, s * .16, -s * .04] }, .15], [(i + .45) / n, { [M(s)]: m(i + 1), cabeza: [-.01, s * (.16 - .05 * i), s * .03] }, .18]]).flat() };
  },
  ofrecer: (p, s, { h, M, o }) => {
    const m = (l) => libre([l * .20, h - .30, .58], [-l * .08, .04, 1], [-l * .12, 1, 0], { d: DEDOS.copa.d.map((d) => d.map((x, i) => (i === 3 ? x : x * .7))), p: DEDOS.abierta.p }, [l * .5, -1, -.2]), quieta = libre([-s * .06, h - .24, .34], [s * .8, .35, -.3], [0, -.1, -1], 'apoyada', [-s * .8, -.7, .1]);
    return { antes: { [M(s)]: libre([s * .22, h - .34, .26], [-s * .3, .1, .9], [-s * .3, 1, 0], 'relajada') }, llega: { [M(s)]: m(s), ...(o.dos ? { [M(-s)]: m(-s) } : { [M(-s)]: quieta }), inclina: .15, cabeza: [-.06, 0, s * .10], peso: s * .2, cara: CARA.feliz }, sigue: [[.45, { inclina: .19, cabeza: [.02, 0, s * .10] }, .3], [.65, { inclina: .14, cabeza: [-.05, 0, s * .06] }, .35]] };
  },
  rechazar: (p, s, { h, M }) => {
    const m = (z, x = .16) => libre([s * x, h + .02, z], [-s * .12, 1, .22], [-s * .05, -.22, 1], DEDOS.abierta, [s * .6, -1, -.1]);
    return { antes: { [M(s)]: m(.26), inclina: .02 }, llega: { [M(s)]: m(.52), inclina: -.10, tuerce: s * .20, cabeza: [.02, -s * .38, 0], peso: -s * .45, cara: CARA.enojo }, sigue: [[.18, { cabeza: [.02, -s * .12, 0], [M(s)]: m(.52, .10) }, .2], [.36, { cabeza: [.02, -s * .48, 0], [M(s)]: m(.52, .22) }, .2], [.56, { cabeza: [.02, -s * .18, 0], [M(s)]: m(.52, .10) }, .2], [.76, { cabeza: [.04, -s * .42, 0], [M(s)]: m(.53, .16) }, .22]] };
  },
  celebrar: (p, s, { h, L }) => {
    const m = (l, y, z = .10) => libre([l * .54, h + y, z], [-l * .12, 1, .05], [-l * .6, 0, .6], 'puño', [l * 1, -.2, .2]), pecho = (l) => libre([l * .38, h - .14, .24], [-l * .1, .8, .4], [-l * .8, 0, .3], 'puño', [l * .8, -.8, 0]);
    return { sale: .70, antes: { manoI: pecho(1), manoD: pecho(-1), baja: .045, inclina: .10, d: .30 }, llega: { manoI: m(1, L * .74), manoD: m(-1, L * .74), baja: 0, salta: .08, inclina: -.07, cabeza: [-.18, 0, 0], cara: CARA.risa, d: .34 }, sigue: [[0, { salta: 0, d: .20 }, .20], [.30, { baja: .025, manoI: m(1, L * .62, .12), manoD: m(-1, L * .62, .12), cabeza: [-.04, .06, .04] }, .24], [.80, { baja: 0, manoI: m(1, L * .72), manoD: m(-1, L * .72), cabeza: [-.12, -.08, -.05] }, .26]] };
  },
  pensar: (p, s, { h, M }) => {
    const y = -p.ficha.R * (p.ficha.cara?.alto ?? 1.1) * .84, q = enPiel(p, 'menton', [s * .05, y, 1.2], [s * .05, y, 0]), z = (p.vestido?.radio || p.rTorso || (() => .31))(h - .34) * p.ficha.hondo + (p.frente?.(h - .34) || 0);
    const m = (dy) => enCabeza(p, s, [q[0], q[1] - dy, q[2] + dy], [.0365, -.012, .180], { dedos: [-s * .22, .86, -.46], palma: [-s * .55, -.45, -.62], pose: 'uno', codo: [s * .28, -1, .30] });
    return { antes: { cabeza: [.05, 0, 0] }, llega: { [M(s)]: m(0), [M(-s)]: libre([s * .08, h - .40, z + .19], [s * .92, .08, .02], [0, .75, -.65], 'copa', [-s * 1, -.3, .35]), cabeza: [-.05, s * .20, s * .10], peso: -s * .5, cara: { ...CARA.duda, mira: [s * .30, .38] }, d: .54 }, sigue: [[.30, { [M(s)]: m(.035) }, .13], [.40, { [M(s)]: m(0) }, .13], [.55, { cabeza: [-.03, -s * .10, s * .05], cara: { ...CARA.duda, mira: [-s * .28, .34] } }, .45]] };
  },
  'limpiarse la frente': (p, s, { h, M }) => {
    const corto = p.ficha.infantil, y = p.ficha.R * (corto ? .30 : .66), q = (x0) => { const x = corto ? s * .30 + x0 * .3 : x0; return enPiel(p, `frente${x}`, [x, y, 1.2], [x, y, 0]); }, m = (x) => enCabeza(p, s, q(x), [0, .044, .075], { dedos: [-s * .96, .10, -.12 + s * x * .6], palma: [0, -.22, 1], pose: 'relajada', codo: [s * .9, .25, .35] });
    return { antes: { hombros: .02, cabeza: [.12, 0, 0] }, llega: { [M(s)]: m(-s * .10), cabeza: [.06, -s * .10, 0], cara: { ...CARA.triste, abre: .62, mira: [0, -.1] }, d: .56 }, sigue: [[0, { [M(s)]: m(s * .16), cabeza: [.02, s * .14, -s * .06] }, .36], [.46, { [M(s)]: libre([s * .48, h - .24, .36], [s * .35, -.7, .6], [0, -.6, -.7], 'relajada'), hombros: -.02, baja: .015, cabeza: [.10, s * .18, 0] }, .46]] };
  },
  saludar: (p, s, { h, M, pausa }) => {
    const m = (x) => libre([s * (.38 + .05 * x), h + .13, .20], [s * .42 * x, 1, .10], [0, -.05, 1], 'abierta', [s * .8, -1, -.15]), n = Math.max(2, Math.round(pausa / .24));
    return { antes: null, llega: { [M(s)]: m(-1), cabeza: [-.03, s * .06, s * .08], cara: CARA.feliz, peso: s * .25 }, sigue: Array.from({ length: n }, (_, i) => [i / n, { [M(s)]: m(i % 2 ? -1 : 1) }, .23]) };
  },
  aplaudir: (p, s, { h, pausa }) => {
    const m = (l, a) => libre([l * (.052 + a), h - .20 + .03 * a, .36], [-l * .22, .75, .62], [-l, .05, .05], 'abierta', [l, -.7, -.2]), n = Math.max(2, Math.round(pausa / .15) & ~1), k = (a) => ({ manoI: m(1, a), manoD: m(-1, a) });
    return { antes: null, llega: { ...k(.13), inclina: .04, cara: CARA.risa }, sigue: Array.from({ length: n }, (_, i) => [i / n, i % 2 ? { ...k(.12), cabeza: [-.02, 0, .02] } : { ...k(0), cabeza: [.03, 0, 0] }, .14]) };
  },
  explicar: (p, s, { h, M, pausa }) => { // lo que hacen las manos al conversar: una lleva la frase, la otra acompaña más tarde y más bajo
    const n = Math.max(2, Math.round(pausa / .55)), A = [[.30, -.24, .40, .5], [.42, -.18, .34, .9], [.20, -.20, .44, .1], [.36, -.30, .42, .7]], B = [[.24, -.38, .30, .3], [.30, -.33, .32, .7], [.22, -.40, .30, .2], [.34, -.34, .30, .8]];
    const m = (l, [x, y, z, a]) => libre([l * x, h + y, z], [-l * (.35 - .6 * a), .30, .9], [-l * (1 - a), a * .9, .25], a > .6 ? 'abierta' : 'relajada', [l * .6, -1, -.3]);
    return { antes: null, llega: { [M(s)]: m(s, A[0]), [M(-s)]: m(-s, B[0]), inclina: .04, cabeza: [.02, s * .06, 0] }, sigue: Array.from({ length: n }, (_, i) => { const j = (i + 1) % 4, f = i / n; return [[f, { [M(s)]: m(s, A[j]), cabeza: [j % 2 ? .06 : -.02, s * (j - 1.5) * .06, s * (j % 2 ? .05 : -.03)], tuerce: s * (j - 1.5) * .05, peso: (j - 1.5) * .25 }, .32], [f + .13 / Math.max(.6, pausa), { [M(-s)]: m(-s, B[j]) }, .36]]; }).flat() };
  },
  asentir: (p, s, { pausa }) => { const n = Math.max(2, Math.round(pausa / .22)); return { antes: null, llega: { cabeza: [-.05, 0, 0] }, sigue: Array.from({ length: n }, (_, i) => [i / n, { cabeza: [i % 2 ? -.03 : .17 * (1 - .5 * i / n), 0, s * .02] }, .20]) }; },
  negar: (p, s, { pausa }) => { const n = Math.max(3, Math.round(pausa / .24)); return { antes: null, llega: { cabeza: [.03, s * .28, 0], cara: CARA.triste }, sigue: Array.from({ length: n }, (_, i) => [i / n, { cabeza: [.03, (i % 2 ? s : -s) * .30 * (1 - .45 * i / n), 0] }, .23]) }; },
  carcajada: (p, s, { h, M, pausa }) => { // se dobla, se agarra la barriga y los hombros dan sacudidas
    const z = (p.rTorso || (() => .31))(.18) * p.ficha.hondo + (p.frente?.(.18) || 0), n = Math.max(3, Math.round(pausa / .17)), v = libre([s * .02, .20, z + .10], [-s, .1, .15], [0, 0, -1], 'apoyada', [s, -.2, .2]);
    return { antes: { inclina: -.10, cabeza: [-.16, 0, 0], hombros: .02 }, llega: { [M(s)]: v, inclina: .20, cabeza: [-.02, s * .10, s * .08], baja: .03, cara: CARA.risa }, sigue: Array.from({ length: n }, (_, i) => [i / n, { inclina: i % 2 ? .16 : .25, hombros: i % 2 ? .004 : .034, cabeza: [i % 2 ? -.10 : .05, s * .10, s * .08] }, .16]) };
  },
  'mirar la hora': (p, s, { h, M }) => { const m = libre([-s * .06, h - .22, .36], [-s * .95, .12, .10], [0, -.55, -.85], 'puño', [s, -.35, -.05]); return { antes: null, llega: { [M(s)]: m, cabeza: [.34, s * .02, 0], inclina: .05, cara: { ...CARA.duda, mira: [0, -.35] } }, sigue: [[.6, { cabeza: [.02, 0, 0], cara: CARA.susto }, .26]] }; },
  asomarse: (p, s, { h, M }) => { const otra = caido(p, -s); otra.en[1] += .09; return {
    antes: { peso: -s * .25, cabeza: [.05, 0, 0] },
    llega: { [M(-s)]: otra, peso: s * .95, lado: -s * .30, inclina: .10, cabeza: [0, -s * .10, -s * .06], [M(s)]: libre([s * .20, h - .10, .40], [-s * .15, .75, .55], [-s * .2, -.5, .85], 'apoyada'), cara: { ...CARA.susto, abreBoca: 0, dientes: 0, mira: [s * .25, .05] }, d: .55 },
    sigue: [[.35, { cabeza: [0, s * .34, -s * .06], cara: { ...CARA.susto, abreBoca: 0, dientes: 0, mira: [s * .40, 0] } }, .30], [.68, { cabeza: [.02, -s * .24, -s * .02], cara: { ...CARA.susto, abreBoca: 0, dientes: 0, mira: [-s * .35, 0] } }, .28]],
  }; },
};
const ASCO = { ...CARA.asco, mira: [.1, -.15] };
const AL_SALIR = { inclina: 0, lado: 0, tuerce: 0, cabeza: [0, 0, 0], hombros: 0, baja: 0, salta: 0, peso: 0, manoI: null, manoD: null, cara: CARA.calma };
/** Cambia cada momento con `gesto` por los suyos; al salir vuelve a lo que la persona hacía antes. */
function desplegar(p, u, claves) {
  let previa = {}; const r = [];
  for (const c of claves) {
    if (!c.gesto) { previa = { ...previa, ...c }; r.push(c); continue; }
    const { gesto, t = 0, dura = 2, lado = 'D', queda, cara: suya, hacia, a, hasta, dos: ambas, ...resto } = c, hacer = GESTOS[gesto]; if (!hacer) throw new Error(`gesto «${gesto}»: hay ${Object.keys(GESTOS).join(', ')}`);
    previa = { ...previa, ...resto }; const s = ladoDe(lado), F = p.ficha, [x, z] = previa.en || [0, 0], entra = .38, sale = .42, pausa = Math.max(.2, dura - entra - .18 - (queda ? 0 : sale));
    const g = hacer(p, s, { h: F.hombro[1], L: F.brazo[0] + F.brazo[1], S: v3(s * F.hombro[0], F.hombro[1], 0), M: (l) => (l > 0 ? 'manoI' : 'manoD'), pausa, o: { hacia, a, hasta, dos: ambas, x, z, giro: previa.giro || 0 } });
    const fuera = queda ? 0 : g.sale || sale, resta = Math.max(.2, pausa - (queda ? 0 : fuera - sale)); const pon = (t1, d, k) => { const m = { t: t1, d, ...resto, ...k }; if (suya !== undefined) m.cara = suya; else if (!m.cara) delete m.cara; r.push(m); }, tocado = new Set(), nota = (k) => Object.keys(k).forEach((q) => tocado.add(q));
    if (g.antes) { pon(t, .26, g.antes); nota(g.antes); } const T1 = t + (g.antes ? g.antes.d || .17 : 0); pon(T1, entra, g.llega); nota(g.llega);
    const T2 = T1 + (g.llega.d || entra); for (const [f, k, d] of g.sigue || []) { pon(T2 + f * resta, d, k); nota(k); }
    if (!queda) { const fin = { t: T2 + resta, d: fuera }; for (const k of tocado) if (k in AL_SALIR) fin[k] = previa[k] ?? AL_SALIR[k]; if (suya !== undefined) fin.cara = suya; r.push(fin); }
    if (u >= t && u <= t + dura) USOS.push({ p: p.nombre, gesto });
  }
  return r;
}

/* ---------- acciones con peso: el peso pasa de una pierna a otra, las rodillas amortiguan y los brazos compensan */
/** Manos a los lados de un bulto de `ancho` metros centrado en `centro`. */
function palmas(p, centro, ancho, giro = 0) {
  const e = pz.escalaDe(p), M = (l) => { const s = ladoDe(l), d = girada([s * (ancho / 2 + .044 * e), 0, 0], giro), k = girada([-s * .1, -.12, 1], giro), h = girada([-s, 0, 0], giro), q = pz.centroPuño({ en: [0, 0, 0], dedos: k, palma: h, escala: e }, [0, 0, .07]); return { en: [centro[0] + d[0] - q.x, centro[1] + d[1] - q.y, centro[2] + d[2] - q.z], dedos: k, palma: h, pose: 'apoyada', codo: girada([s, -.25, -.35], giro) }; };
  return { manoI: M('I'), manoD: M('D') };
}
/** Deja el bulto entre las dos palmas ya posadas. alto: del origen del bulto al sitio de las palmas. */
function sostener(p, obj, alto = 0, nombre) {
  const o = raizDe(obj), A = enHueco(p, 'I', [0, -.02, .07]), B = enHueco(p, 'D', [0, -.02, .07]), d = A.clone().sub(B);
  o.rotation.set(0, Math.atan2(-d.z, d.x), 0); o.position.copy(A.add(B).multiplyScalar(.5)).add(v3(0, -alto, 0)); o.updateMatrixWorld(true); toca(p, 'I', obj, nombre); toca(p, 'D', obj, nombre); return obj;
}
const RITMO = 1.16;
/** Un ciclo son dos pisadas: cuánto sube cada pie, hacia qué pierna va el peso (-1 a 1) y el rebote del último pisotón. */
const pisada = (u) => {
  const sube = (f) => { f = ((f % 1) + 1) % 1; return f < .25 ? ss(0, .25, f) : f < .31 ? 1 : f < .43 ? 1 - ((f - .31) / .12) ** 2 : 0; }, c = u / RITMO, m = ((c * 2 - .86) % 1 + 1) % 1; // cada pie cae en .43 de su vuelta
  return { D: sube(c), I: sube(c + .5), peso: Math.sin((c + .035) * Math.PI * 2), golpe: m < .08 ? m / .08 : Math.exp(-(m - .08) * 7) * Math.cos((m - .08) * 9), cual: Math.floor(c * 2) };
};
/** Pisa en el sitio (uvas, ropa, barro). fuerza: 0 quieto, 1 entero. alza: metros que sube el pie. Devuelve la pisada, para salpicar a tiempo (`golpe`, `cual`). */
function pisa(p, u, { en = [0, 0], giro = 0, piso = 0, fuerza = 1, alza = .24, cabeza = [.15, 0], cara: c = CARA.risa } = {}) {
  const e = p.grupo.scale.y, F = p.ficha, flojo = (o) => ({ ...o, D: o.D * fuerza, I: o.I * fuerza, peso: o.peso * fuerza, golpe: o.golpe * fuerza }), q = flojo(pisada(u)), tarde = flojo(pisada(u - .09)), an = e * F.cadera * 1.12, azar = Math.abs(Math.sin(q.cual * 12.9898) * 43758.5453) % 1;
  const P = (x, y, z) => { const [a, , b] = girada([x, 0, z], giro); return [en[0] + a, piso + y, en[1] + b]; };
  const pies = [[-1, q.D], [1, q.I]].map(([l, h]) => [...P(l * an + .012 * l * h, F.tobillo * e + alza * (.88 + .24 * azar) * h, .02 + .05 * h), giro + l * .14, .55 * h * (1 - .4 * h)]);
  const mano = (l, o) => ({ loc: true, en: [l * (.46 - .06 * o), .1 + .2 * o - .025 * tarde.golpe, .03 + .32 * o], dedos: [-l * (.25 + .2 * o), -.35 + .75 * o, .85], palma: [-l, -.1, .1], pose: 'relajada' }), lado = -.085 * q.peso;
  p.posar({ piso: .004, pos: P(.062 * q.peso, p.alto * e - .03 - .04 * q.golpe + .012 * Math.max(q.D, q.I), -.02), giro: giro + .05 * q.peso, inclina: .10 + .05 * Math.max(q.D, q.I) + .05 * q.golpe, lado, tuerce: -.1 * q.peso, cabeza: [cabeza[0] + .06 * tarde.golpe, cabeza[1] + .05 * tarde.peso, -lado * .8 + .03 * tarde.peso], pies, rodillas: [-1, 1].map((l) => girada([l * .22, .25, 1], giro)), manoI: mano(1, tarde.D), manoD: mano(-1, tarde.I), cara: { ...c } });
  return q;
}
/** Levanta un bulto del suelo: se agacha, agarra, hace fuerza, sube con las piernas y lo acomoda contra el cuerpo. de: centro del bulto en el suelo; hasta: altura final; ancho: lo que mide entre las palmas; pesa: 0 a 1. */
function levanta(p, u, obj, { de = [0, .15, .42], hasta = .82, ancho = .4, fondo = .3, alto = 0, giro = 0, t = .2, dura = 2.4, pesa = 1, nombre, cara: c } = {}) {
  const k = dura / 2.4, T = (x) => t + x * k, cerca = fondo / 2 + .25, F = girada([0, 0, 1], giro), pie = [de[0] - F[0] * cerca, de[2] - F[2] * cerca], D = (.62 + .2 * pesa) * k, sube = pz.curva((u - T(1)) / D), cargado = u >= T(.64), duda = pesa * .012 * Math.sin(Math.max(0, u - T(.7)) * 38) * (ss(T(.7), T(.8), u) - ss(T(1.05), T(1.25), u));
  const lejos = cerca + .02 * sube, C = [pie[0] + F[0] * lejos, de[1] + (hasta - de[1]) * sube + .02 * Math.sin(Math.PI * ss(T(1.75), T(2.2), u)) * pesa + duda * .4, pie[1] + F[2] * lejos];
  const agarre = palmas(p, C, ancho, giro), rod = [-1, 1].map((l) => girada([l * .30, .2, .9], giro)), hondo = Math.min(.43, .60 - de[1] * .9), esfuerzo = c || { ...CARA.enojo, abre: .45, abajo: .8, dientes: 1, abreBoca: .03, ancho: .1, linea: 0, pena: .5 };
  gente(p, u, [{ en: pie, giro, cara: c || CARA.calma, cabeza: [.18, 0, 0], abre: .05, rodillas: rod },
    { t: T(0), d: .62 * k, baja: hondo, inclina: .92, cabeza: [-.25, 0, 0], ...agarre },
    { t: T(.66), d: .30 * k, inclina: .84, hombros: .02 * pesa, cara: esfuerzo, peso: .25 * pesa },
    { t: T(1), d: D, seco: true, baja: .05 + .03 * pesa, inclina: .10, cabeza: [.05, 0, 0], peso: -.3 * pesa },
    { t: T(1.72), d: .45 * k, baja: .02, inclina: -.09 * pesa, cabeza: [.10, 0, 0], hombros: 0, peso: .12 * pesa, cara: c || { ...CARA.feliz, abre: .9 } }].map((m) => ({ ...m, ...(u >= T(.5) && agarre) })), { respira: .6 });
  if (cargado) sostener(p, obj, alto, nombre); else { const o = raizDe(obj); o.position.set(de[0], de[1] - alto, de[2]); o.rotation.set(0, giro, 0); }
  return obj;
}
/** Camina cargando un bulto pesado delante: pasos cortos, espalda hacia atrás y el peso sobre la pierna que pisa. */
function carga(p, u, obj, { de, a, t0 = 0, t1 = 3, altura = .82, ancho = .4, fondo = .3, alto = 0, pesa = 1, nombre, cabeza = [.06, 0, 0], cara: c = { ...CARA.enojo, abre: .7, enojo: .4, pena: .5 } } = {}) {
  const e = p.grupo.scale.y, y = p.alto * e, paso = e * (1 - .32 * pesa), r = pz.caminar(u, { de, a, t0, t1, alto: y, tobillo: p.ficha.tobillo * e, paso, separa: .13 * e, F: p.ficha }), g = r.giro, D = Math.hypot(a[0] - de[0], a[1] - de[1]), an = Math.hypot(r.pos[0] - de[0], r.pos[2] - de[1]), vivo = Math.min(1, an / .15, (D - an) / .15) || 0;
  const f = an / paso * Math.PI * 2, W = -Math.sin(f) * vivo * pesa, bote = Math.max(0, Math.cos(f * 2 - .9)) * vivo * pesa, L = girada([1, 0, 0], g), F = girada([0, 0, 1], g), pos = [r.pos[0] + L[0] * .035 * W, r.pos[1] - .035 * pesa - .018 * bote, r.pos[2] + L[2] * .035 * W];
  const C = [pos[0] + F[0] * (fondo / 2 + .20), altura - .022 * Math.max(0, Math.cos(f * 2 - 1.5)) * vivo * pesa, pos[2] + F[2] * (fondo / 2 + .20)];
  p.posar({ ...r, pos, piso: .004, inclina: -.10 * pesa + .03 * bote, lado: -.07 * W, tuerce: .05 * W, cabeza: [cabeza[0] + .05 * bote, cabeza[1], cabeza[2] + .05 * W], ...palmas(p, C, ancho, g), cara: { ...c } });
  return sostener(p, obj, alto, nombre);
}
/** Empuja algo pesado por el suelo: apoya las manos, se inclina, primero no cede y luego avanza a tirones. de y a: [x, z] del origen del objeto; fondo: de su origen a la cara que se empuja; alto: altura de las manos. */
function empuja(p, u, obj, { de, a, t0 = .7, t1 = 3.5, fondo = .3, alto = .8, ancho = .34, pesa = 1, nombre, cara: c = { ...CARA.enojo, abre: .5, abajo: .7, dientes: 1, abreBoca: .03, ancho: .1, linea: 0 } } = {}) {
  const e = p.grupo.scale.y, D = Math.hypot(a[0] - de[0], a[1] - de[1]), g = Math.atan2(a[0] - de[0], a[1] - de[1]), F = girada([0, 0, 1], g), L = girada([1, 0, 0], g), paso = e * .72, y = p.alto * e, dist = fondo + .50, atras = ([x, z]) => [x - F[0] * dist, z - F[2] * dist];
  const r = pz.caminar(u, { de: atras(de), a: atras(a), t0, t1, alto: y, tobillo: p.ficha.tobillo * e, paso, separa: .17 * e, F: p.ficha }), an = (r.pos[0] - atras(de)[0]) * F[0] + (r.pos[2] - atras(de)[1]) * F[2], vivo = Math.max(0, Math.min(1, an / .12, (D - an) / .12)), f = an / paso * Math.PI * 2;
  const s = an - .030 * pesa * Math.sin(f * 2) * vivo, W = -Math.sin(f) * vivo, fuerza = ss(t0 - .65, t0 - .15, u) * (1 - .55 * ss(t1, t1 + .35, u)), tiembla = pesa * .006 * Math.sin(u * 41) * ss(t0 - .4, t0 - .2, u) * (1 - ss(t0 + .1, t0 + .4, u));
  const O = [de[0] + F[0] * s, de[1] + F[2] * s], o = raizDe(obj); o.position.x = O[0]; o.position.z = O[1]; o.updateMatrixWorld(true);
  const E = pz.escalaDe(p), M = (l) => { const k = ladoDe(l), dd = girada([-k * .10, .93, .30], g), h = girada([0, -.30, .95], g), q = pz.centroPuño({ en: [0, 0, 0], dedos: dd, palma: h, escala: E, lado: -k }, [0, -.046, .06]); return { en: [O[0] - F[0] * fondo + L[0] * k * ancho / 2 - q.x, alto - q.y, O[1] - F[2] * fondo + L[2] * k * ancho / 2 - q.z], dedos: dd, palma: h, pose: 'apoyada', codo: girada([k * .8, -.55, -.2], g) }; };
  const pos = [r.pos[0] + L[0] * .028 * W - F[0] * .10 * fuerza, y - .05 - .10 * fuerza - .012 * Math.max(0, Math.cos(f * 2)) * vivo + tiembla, r.pos[2] + L[2] * .028 * W - F[2] * .10 * fuerza];
  const pies = r.pies.map((q, i) => { const d = (i ? .10 : -.16) * (1 - vivo) - .16; return [q[0] + F[0] * d, q[1], q[2] + F[2] * d, q[3], q[4]]; });
  p.posar({ ...r, pos, pies, giro: g, piso: .004, inclina: .30 + .34 * fuerza + .05 * Math.sin(f * 2) * vivo, lado: -.06 * W, tuerce: .06 * W, hombros: .02 * fuerza, cabeza: [-.22 + .16 * Math.max(0, Math.sin(f * 2)) * vivo, 0, .04 * W], manoI: M('I'), manoD: M('D'), cara: { ...c } });
  toca(p, 'I', obj, nombre); toca(p, 'D', obj, nombre); return obj;
}
/** Un empujón de `empujar()` (fisica.js): lleva las manos a la cara del objeto, acompaña el arranque sin mover los pies y las retira. Antes: cosa.poner(t, …). */
function empujon(p, u, cosa, { ancho = .34, cara: c = { ...CARA.enojo, abre: .5, abajo: .7 } } = {}) {
  const q = cosa.contacto(), F = [q.dir[0], 0, q.dir[1]], g = Math.atan2(F[0], F[2]), L = girada([1, 0, 0], g), e = p.grupo.scale.y, E = pz.escalaDe(p);
  const vuelve = 1 - ss(q.dura + .25, q.dura + .7, q.u), va = ss(-.45, -.02, q.u) * vuelve, fuerza = ss(-.1, q.dura * .8, q.u) * vuelve, avance = q.avance * vuelve;
  const x = q.cara[0] - F[0] * (q.avance + .60 * e) + q.atras[0], z = q.cara[2] - F[2] * (q.avance + .60 * e) + q.atras[1], y = p.alto * e - .03 - .07 * fuerza, meter = avance * .5;
  const mano = (l) => { const k = ladoDe(l), dd = girada([-k * .10, .93, .30], g), h = girada([0, -.30, .95], g), h0 = pz.centroPuño({ en: [0, 0, 0], dedos: dd, palma: h, escala: E, lado: -k }, [0, -.046, .06]);
    const toque = [q.cara[0] + L[0] * k * ancho / 2 - h0.x, q.alto - h0.y, q.cara[2] + L[2] * k * ancho / 2 - h0.z], reposo = [x + L[0] * k * .24 + F[0] * .19, 1.23 * e, z + L[2] * k * .24 + F[2] * .19];
    return { en: reposo.map((v, i) => v + (toque[i] - v) * va), dedos: dd, palma: h, pose: va > .9 ? 'apoyada' : 'relajada', codo: girada([k * .8, -.55, -.2], g) }; };
  const pies = [-1, 1].map((l) => [x + L[0] * l * .13 * e + F[0] * l * .14, p.ficha.tobillo * e, z + L[2] * l * .13 * e + F[2] * l * .14, g + l * .1, 0]); // un pie adelante: firme
  gente(p, u, [{ en: [x, z], giro: g, pos: [x + F[0] * meter, y, z + F[2] * meter], piso: .004, pies, inclina: .08 + .3 * fuerza, cabeza: [-.15 * fuerza, 0, 0], manoI: mano('I'), manoD: mano('D'), cara: c }]);
  if (q.u >= 0 && q.u <= q.dura) { toca(p, 'I', q.obj, q.nombre); toca(p, 'D', q.obj, q.nombre); }
}

/* ---------- deportes y caídas (libreria/personajes3d/deportes.js). `t`, en segundos del plano; cada una declara qué toca, para que `revisar` lo mida */
/** Lanza `bola` hacia `a` [x, y, z] y la suelta en `t`. `recoge: true`: antes la toma del suelo. Devuelve el vuelo: { suelta, llega, golpes, fin, en(t) }. */
function lanza(p, u, bola, o = {}) { const r = pz.lanza(p, u, bola, o); if (r.enMano) for (const l of r.manos) toca(p, l, bola, o.nombre || 'la pelota'); return r; }
/** Atrapa con las dos manos lo que `viene` de lanza, patea o batea, que debe ir a pz.puntoDeAtrapar(p, { en, giro }). Va después de quien la lanzó. */
function atrapa(p, u, bola, o = {}) { const r = pz.atrapa(p, u, bola, o); if (r.tiene) for (const l of ['I', 'D']) toca(p, l, bola, o.nombre || 'la pelota', 3); return r; }
/** Patea `bola`, quieta en `pelota` [x, z], hacia `a`, en el segundo `t`. Empieza dos pasos atrás, en `desde`. */
const patea = (p, u, bola, o = {}) => pz.patea(p, u, bola, o);
/** Batea lo que `viene` de lanza hacia `a`; quien lanza apunta a pz.puntoDeBateo(p, { en, lanzador }). `falla: true`: le pasa de largo. */
function batea(p, u, bate, bola, o = {}) { const r = pz.batea(p, u, bate, bola, o); for (const l of r.sujeta) toca(p, o.lado === 'I' ? (l === 'I' ? 'D' : 'I') : l, bate, 'el bate'); return r; }
/** Se cae en `t` hacia 'atras', 'frente' o 'lado' y, con `levanta`, se pone de pie. Devuelve { golpes, enSuelo, dePie, fin }. */
const cae = (p, u, o = {}) => pz.cae(p, u, o);
/** Hace un ejercicio por nombre (pz.EJERCICIOS_HECHOS) con el cuerpo centrado en `en`. mancuernas: [izquierda, derecha] · barra · dominadas · estera: las coloca. Devuelve { rep, fase, k, fin, golpes }. */
function ejercita(p, u, que, { en = [0, 0], giro = 0, piso = 0, estera = null, ...o } = {}) {
  const q = pz.DATOS_EJERCICIO[pz.nombreDeEjercicio(que)], k = q.corre * cl(p.alto * p.grupo.scale.y / .86, .4, 1.2), desde = [en[0] - Math.sin(giro) * k, en[1] - Math.cos(giro) * k];
  if (estera) { const m = raizDe(estera); m.position.set(en[0], piso, en[1]); m.rotation.y = giro; m.updateMatrixWorld(true); }
  const r = pz.ejercicio(p, u, que, { ...o, en: desde, giro, piso: piso + (estera?.alto || 0) });
  ['I', 'D'].forEach((l, i) => { if (o.mancuernas) toca(p, l, o.mancuernas[i], 'la mancuerna'); if (o.barra) toca(p, l, o.barra, 'la barra'); if (o.dominadas) toca(p, l, o.dominadas, 'la barra de dominadas'); }); return r;
}
