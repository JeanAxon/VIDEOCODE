// Subtítulos: cómo se corta la voz en frases y qué palabra manda. Solo cuentas, sin navegador: lo usan subtitulos.js y scripts/directo_montar.mjs.
const VACIAS = new Set('a al ante aun aunque cada como con cuando de del desde donde e el él ella en entre era es esa ese eso esta este esto está fue ha han hasta hay la las le les lo los más me mi mis muy ni no o para pero por porque que qué se ser si sí sin sobre son su sus tan te ti tu tú tus un una uno unos y ya yo puede hay tiene algo ahora entonces además también muchos muchas toda todo todos todas siempre traen sea cuál quién'.split(' '));
const ENLACES = new Set('a con de del desde en hasta para pero por porque que si sin y o'.split(' '));
export const limpia = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}$%]/gu, '');
export const vacia = (s) => VACIAS.has(limpia(s));
/** Corta una parte de la voz en frases que se leen de un golpe: respeta comas y pausas, y nunca acaba en «de» o «un». */
export function cortarFrases(palabras) {
  const tramos = [[]];
  palabras.forEach((q, i) => { tramos.at(-1).push(q); if (/[,.:;!?]$/.test(q[0]) || (palabras[i + 1]?.[1] ?? 0) - q[2] > .35) tramos.push([]); });
  return tramos.filter((l) => l.length).flatMap((l) => {
    const mejor = [{ costo: 0, desde: 0 }];
    for (let j = 1; j <= l.length; j++) for (let i = 0; i < j; i++) {
      const g = l.slice(i, j), largo = g.map((q) => q[0]).join(' ').length, fin = j === l.length;
      const costo = mejor[i].costo + 5 + Math.max(0, largo - 26) * 20 + Math.abs(largo - 18) * .3 + (!fin && vacia(l[j - 1][0]) ? 30 : 0) + (g.every((q) => vacia(q[0])) ? 15 : 0) - (!fin && ENLACES.has(limpia(l[j][0])) ? 4 : 0);
      if (!mejor[j] || costo < mejor[j].costo) mejor[j] = { costo, desde: i };
    }
    const partes = []; for (let j = l.length; j > 0; j = mejor[j].desde) partes.unshift(l.slice(mejor[j].desde, j));
    return partes;
  });
}
/** La palabra que manda en la frase: la que pida el guion, una cifra o la más larga con significado. */
export function palabraFuerte(g, pedidas = new Set()) {
  const nota = (q) => (pedidas.has(q) ? 1e3 : 0) + (/\d/.test(q[0]) ? 100 : 0) + (vacia(q[0]) ? -50 : 0) + limpia(q[0]).length;
  return g.reduce((k, q, i) => (nota(q) >= nota(g[k]) ? i : k), 0);
}
const llana = (s) => limpia(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** La palabra de la voz que pide [parte, "palabra", vez], o null. */
export function buscarPalabra(lineas, [parte, palabra, vez = 1]) {
  return (lineas.find((l) => Number(/(\d+)$/.exec(l.id)?.[1]) === parte)?.words || []).filter((q) => llana(q[0]) === llana(palabra))[vez - 1] || null;
}
/**
 * Las palabras que irán detrás del personaje si nadie las pide: como mucho 5, una por tramo del video, dichas en un plano cercano de una sola
 * persona. cerca: [{ ini, fin }], esos planos. escritas: textos que ya llevan los objetos. Devuelve [[parte, "palabra", vez], ...].
 */
export function elegirDetras(voz, cerca, escritas = []) {
  const ya = new Set(escritas.flatMap((x) => String(x).split(/\s+/)).map(llana)), tramo = Math.max(12, voz.dur / 5), porTramo = new Map();
  for (const l of voz.lines) for (const g of cortarFrases(l.words)) {
    const q = g[palabraFuerte(g)], s = llana(q[0]), p = cerca.find((x) => q[1] >= x.ini + .1 && q[1] <= x.fin - .8); if (!p || s.length < 4 || s.length > 11 || ya.has(s) || vacia(q[0])) continue;
    const n = Math.floor(q[1] / tramo), nota = s.length + Math.min(3, p.fin - q[1]), antes = porTramo.get(n);
    if (!antes || nota > antes.nota) porTramo.set(n, { nota, t: q[1], pide: [Number(/(\d+)$/.exec(l.id)[1]), s, l.words.filter((x) => llana(x[0]) === s).indexOf(q) + 1] });
  }
  return [...porTramo.values()].sort((a, b) => a.t - b.t).filter((x, i, l) => !i || x.t - l[i - 1].t > 5).map((x) => x.pide);
}
