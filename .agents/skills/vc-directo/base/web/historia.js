// La historia, plano por plano (historia.json), comparada con la voz. Lo usan --paso=historia (sin navegador) y `revisar`.
/* { "nombra": { "calzones": "calzones", "piedra": ["rio"], "baño": "-es un olor" },     palabra de la voz: qué objeto la enseña, o «-motivo» de no enseñarla
     "planos": [ { "en": [11, "calzones"],            como at(parte, palabra, vez); [1] = donde empieza la parte
       "se_ve": "...", "lugar": "cuarto de lavado", "encuadre": "primer 16 0",             tamaño, az, el
       "personas": { "hoy": { "ropa": "camisa", "donde": "junto a la lavadora", "hace": "enseña los calzones", "gesto": "" } },
       "objetos": ["calzones"], "estado": { "mancha": "en el trapo" },
       "causa": "qué del plano anterior provoca este", "une": "solo si cambia el lugar o la época",
       "cambia": { "mancha": "motivo" } } ] }
   Los nombres de personas y objetos son las variables de escenas.js. */
export const limpia = (s) => String(s).toLowerCase().replace(/[^\p{L}\d]/gu, '');
const plano = (s) => limpia(s).normalize('NFD').replace(/\p{M}/gu, '');
export const lista = (x) => (Array.isArray(x) ? x : x ? [x] : []);
const s1 = (t) => t.toFixed(1);

/** Filas con su segundo de inicio y de fin. Sin voz, los tiempos quedan en null. */
export function filas(historia, voz) {
  if (!Array.isArray(historia?.planos) || !historia.planos.length) throw new Error('historia.json necesita "planos": [...]');
  const r = historia.planos.map((p, i) => {
    const [parte, palabra, vez = 1] = lista(p.en); let ini = null;
    if (!Number.isInteger(parte)) throw new Error(`historia.json, plano ${i + 1}: "en" va como [parte, "palabra"]`);
    if (voz) {
      const l = voz.lines[parte - 1]; if (!l) throw new Error(`historia.json, plano ${i + 1}: no hay parte ${parte}`);
      const w = palabra === undefined ? l.words[0] : l.words.filter((x) => limpia(x[0]) === limpia(palabra))[vez - 1];
      if (!w) throw new Error(`historia.json, plano ${i + 1}: no está «${palabra}»${vez > 1 ? ` ${vez} veces` : ''} en la parte ${parte}`);
      ini = Math.max(0, w[1] - .05);
    }
    return { ...p, n: i + 1, ini, personas: p.personas || {}, objetos: lista(p.objetos), estado: p.estado || {}, cambia: p.cambia || {} };
  });
  r.forEach((p, i) => { p.fin = voz ? r[i + 1]?.ini ?? voz.dur : null; });
  return r;
}
/** Cada vez que la voz dice una palabra de "nombra": [{ palabra, t, muestra: [nombres] }]. */
export function dichas(historia, voz) {
  const n = new Map(Object.entries(historia.nombra || {}).filter(([, v]) => !String(v).startsWith('-')).map(([k, v]) => [plano(k), lista(v)]));
  return voz.lines.flatMap((l) => l.words).filter((w) => n.has(plano(w[0]))).map((w) => ({ palabra: limpia(w[0]), t: w[1], muestra: n.get(plano(w[0])) }));
}
/** Menos de 35 cm entre dos puntos «[x,z]» no se nota en un corte. */
const cercaDe = (a, b) => { const [p, q] = [a, b].map((s) => /^\[(-?[\d.]+),(-?[\d.]+)\]$/.exec(s)); return Boolean(p && q) && Math.hypot(p[1] - q[1], p[2] - q[2]) <= .35; };
const enCuadro = (e) => { const [tam, az = 0, el = 0] = String(e || '').trim().split(/\s+/); return { tam, az: Number(az) || 0, el: Number(el) || 0 }; };
const igual = (a, b) => a.tam === b.tam && Math.abs(a.az - b.az) <= 5 && Math.abs(a.el - b.el) <= 5;

/** Avisos de la tabla. `cosas`: palabras del guion que nombran algo que se puede ver (las da el inventario). */
export function controlar(historia, voz, cosas = []) {
  const F = filas(historia, voz), avisos = [], di = (p, que) => avisos.push(`plano ${p.n}${p.ini === null ? '' : ` (${s1(p.ini)} s)`} · ${que}`);
  const ropa = new Map(), estado = new Map(), gestos = new Map(), cuadros = [];
  F.forEach((p, i) => {
    const a = F[i - 1];
    for (const k of ['se_ve', 'lugar', 'encuadre']) if (!p[k]) di(p, `falta "${k}"`);
    if (a && !p.causa) di(p, 'nada del plano anterior lo provoca: falta "causa"');
    if (a && p.lugar !== a.lugar && p.lugar !== a.tambien && p.tambien !== a.lugar && !p.une) di(p, `pasa de «${a.lugar}» a «${p.lugar}» sin nada que los una: falta "une"`);
    if (a && p.ini !== null && p.ini <= a.ini) di(p, 'empieza antes que el anterior');
    for (const [q, o] of Object.entries(p.personas)) {
      if (!o.ropa || !o.donde || !o.hace) di(p, `de «${q}» falta ropa, donde o hace`);
      if (ropa.has(q) && ropa.get(q) !== o.ropa && !p.cambia[q]) di(p, `«${q}» cambia de ropa sin motivo: «${ropa.get(q)}» → «${o.ropa}»`);
      ropa.set(q, o.ropa);
      const antes = a && a.lugar === p.lugar && a.personas[q]?.donde;
      if (antes && antes !== o.donde && !cercaDe(antes, o.donde) && !p.cambia[q]) di(p, `«${q}» cambia de sitio en el corte sin motivo: «${antes}» → «${o.donde}»`);
      if (/ (y|mientras|a la vez) /.test(` ${o.hace || ''} `)) di(p, `«${q}» hace dos cosas a la vez («${o.hace}»): dos personajes o dos planos`);
      if (o.gesto) { const l = gestos.get(o.gesto) || []; gestos.set(o.gesto, l); if (!(a?.personas[q]?.gesto === o.gesto)) l.push(p.n); if (l.length > 2 && l.at(-1) === p.n) di(p, `gesto «${o.gesto}» por ${l.length}.ª vez (planos ${l.join(', ')})`); }
    }
    for (const [k, v] of Object.entries(p.estado)) { if (estado.has(k) && estado.get(k) !== v && !p.cambia[k]) di(p, `«${k}» cambia sin motivo: «${estado.get(k)}» → «${v}»`); estado.set(k, v); }
    if (p.encuadre) {
      const e = enCuadro(p.encuadre), otros = cuadros.filter((x) => igual(x.e, e)).map((x) => x.n);
      if (otros.length >= 2) di(p, `encuadre «${p.encuadre}» por ${otros.length + 1}.ª vez (planos ${otros.join(', ')})`); else if (otros.includes(p.n - 1)) di(p, 'mismo encuadre que el plano anterior');
      cuadros.push({ n: p.n, e });
    }
  });
  const uno = (w) => plano(w).replace(/(?<=\p{L}{3})(?:es|s)$/u, ''), sabidas = new Set(Object.keys(historia.nombra || {}).flatMap((k) => [plano(k), uno(k)])); // «huevos» ya está dicho si se dijo «huevo»
  if (voz) {
    const faltan = new Map(); // palabras sin decir qué las enseña: una línea por palabra
    for (const w of voz.lines.flatMap((l) => l.words)) if (cosas.includes(plano(w[0])) && !sabidas.has(plano(w[0])) && !sabidas.has(uno(w[0]))) faltan.set(limpia(w[0]), [...(faltan.get(limpia(w[0])) || []), s1(w[1])]);
    for (const [w, t] of faltan) avisos.push(`voz ${t.join(', ')} s · dice «${w}» y "nombra" no dice qué se ve`);
    for (const { palabra, t, muestra } of dichas(historia, voz)) {
      const hay = F.filter((p) => p.ini <= t + .3 && p.fin > t), tiene = (p) => muestra.some((m) => p.objetos.includes(m) || p.personas[m]);
      if (hay.some(tiene)) continue;
      const luego = F.find((p) => p.ini > t && tiene(p));
      avisos.push(`voz ${s1(t)} s · dice «${palabra}» y no se ve${luego && luego.ini - t < 4 ? `: sale ${s1(luego.ini - t)} s tarde (plano ${luego.n})` : ''}`);
    }
  }
  return avisos;
}
