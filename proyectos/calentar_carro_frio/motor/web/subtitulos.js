// Subtítulos dinámicos: la frase grande en pantalla, con su palabra fuerte, y algunas palabras clave detrás del personaje, dentro del mundo 3D.
// Todo sale de la voz: frases cortadas por sentido, palabra fuerte nunca vacía («de», «la») y un sitio que no tape caras ni letreros.
import * as T from 'three';
import { buscarPalabra, cortarFrases, limpia, palabraFuerte, vacia } from './frases.js';

const LETRAS = { frase: 'Subtitulo', fuerte: 'SubtituloFuerte' };
const COLOR = { frase: '#ffffff', fuerte: '#ffd23f', borde: '#140a18', detras: '#fff3d6' };
const ANCHO = 920, BAJO = 1450, ALTO_LETRA = .72;

const entre = (a, b, k) => a + (b - a) * k, tope = (x) => Math.max(0, Math.min(1, x));
const rebote = (k) => { const x = tope(k) - 1; return 1 + 2.7 * x ** 3 + 1.7 * x ** 2; };
/** Cómo entra la palabra fuerte, `k` segundos después de decirse: { esc, y, x, giro }. */
const ENTRADAS = {
  golpe: (k) => ({ esc: entre(1.7, 1, 1 - (1 - tope(k / .16)) ** 3) }),
  rebote: (k) => ({ esc: entre(.4, 1, rebote(k / .3)) }),
  subida: (k) => ({ y: 170 * (1 - rebote(k / .3)), giro: -.09 * (1 - tope(k / .3)) }),
  temblor: (k) => { const f = Math.exp(-k * 6); return { esc: entre(1.35, 1, tope(k / .1)), x: 16 * f * Math.sin(k * 75), giro: .03 * f * Math.sin(k * 58) }; },
};
const TURNO = ['golpe', 'rebote', 'subida', 'temblor'];

/** detras y fuertes: [[parte, "palabra", vez], ...]: las que van detrás de la persona y las que mandan en su frase. */
export async function crearSubtitulos({ X, voz, detras = [], fuertes = [] }) {
  await Promise.all([[LETRAS.frase, 'montserrat-800'], [LETRAS.fuerte, 'montserrat-900']].map(async ([n, f]) => document.fonts.add(await new FontFace(n, `url(/libreria/fuentes/${f}.woff2)`).load())));
  const letra = (tam, fuerte) => `${tam}px ${fuerte ? LETRAS.fuerte : LETRAS.frase}`;
  const mide = (s, tam, fuerte) => { X.font = letra(tam, fuerte); return X.measureText(s).width; };
  const cabe = (s, tam, fuerte, ancho = ANCHO) => Math.min(tam, Math.floor(tam * ancho / mide(s, tam, fuerte)));

  const pide = (l) => { const s = new Set(l.map((x) => { const q = buscarPalabra(voz.lines, x); if (!q) throw new Error(`subtitulos: no está «${x[1]}» en la parte ${x[0]}`); return q; })); return s; };
  const alFondo = pide(detras), mandan = new Set([...alFondo, ...pide(fuertes)]);
  const grupos = voz.lines.flatMap((l) => cortarFrases(l.words)).map((g, n) => { const k = palabraFuerte(g, mandan); return Object.assign(g, { k, fondo: alFondo.has(g[k]), junta: !mandan.has(g[k]) && vacia(g[k][0]), entrada: TURNO[n % TURNO.length] }); });
  grupos.forEach((g, i) => { g.antes = grupos[i - 1]?.[grupos[i - 1].k]; g.end = Math.min(grupos[i + 1]?.[0][1] ?? 1e9, g.at(-1)[2] + .6); });

  /** Renglones ya medidos: cada palabra con su sitio respecto al centro y la base del bloque. */
  function componer(g) {
    const renglones = [];
    const texto = (l) => l.map((q) => q[0]).join(' ');
    if (g.fondo || g.junta) { // la palabra grande va en el mundo, no cabe (pantalla partida) o no la hay («por eso»): aquí, la frase entera
      let corte = g.length; const total = texto(g).length;
      if (total > 15) corte = g.map((_, i) => i).slice(1).reduce((m, i) => { const mal = (j) => Math.abs(texto(g.slice(0, j)).length - total / 2) + (limpia(g[j - 1][0]).length < 4 ? 6 : 0); return mal(i) < mal(m) ? i : m; }, 1);
      for (const l of [g.slice(0, corte), g.slice(corte)]) if (l.length) renglones.push({ l, tam: 96 });
      const tam = Math.min(...renglones.map((r) => cabe(texto(r.l), 96))); for (const r of renglones) r.tam = tam;
    } else {
      const antes = g.slice(0, g.k), despues = g.slice(g.k + 1);
      if (antes.length) renglones.push({ l: antes, tam: cabe(texto(antes), 88) });
      const s = g[g.k][0].replace(/[,.:;]$/, '').toUpperCase();
      renglones.push({ l: [g[g.k]], s, tam: cabe(s, 190, true, 900), fuerte: true });
      if (despues.length) renglones.push({ l: despues, tam: cabe(texto(despues), 88) });
    }
    let y = 0; const piezas = [];
    for (const r of [...renglones].reverse()) {
      const hueco = mide(' ', r.tam, r.fuerte), anchos = r.l.map((q) => mide(r.s || q[0], r.tam, r.fuerte)), ancho = anchos.reduce((a, b) => a + b) + hueco * (r.l.length - 1);
      let x = -ancho / 2; r.l.forEach((q, i) => { piezas.push({ s: r.s || q[0], x: x + anchos[i] / 2, y, ancho: anchos[i], tam: r.tam, fuerte: r.fuerte, clave: q === g[g.k], dicha: q[1], t: g.fondo || g.junta ? g[0][1] : g.indexOf(q) < g.k ? Math.min(q[1], g[0][1] + g.indexOf(q) * .06) : q[1] }); x += anchos[i] + hueco; });
      y -= r.tam * ALTO_LETRA + 34;
    }
    g.piezas = piezas; g.alto = -y - 34; g.ancho = Math.max(...renglones.map((r) => r.l.reduce((a, q) => a + mide(r.s || q[0], r.tam, r.fuerte), 0) + mide(' ', r.tam, r.fuerte) * (r.l.length - 1)));
  }
  grupos.forEach(componer);

  const mallas = [];
  /** Letrero dentro del mundo: la sombra es suave y va un poco detrás; las letras escriben profundidad y por eso la persona las tapa. */
  function letrero(s) {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 2048; c.height = 640; x.font = letra(400, true); const tam = Math.floor(400 * 1880 / Math.max(1880, x.measureText(s).width));
    x.font = letra(tam, true); const ancho = x.measureText(s).width; x.textAlign = 'center';
    const textura = (pintar) => { x.clearRect(0, 0, c.width, c.height); pintar(); const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); const q = new T.CanvasTexture(k); q.colorSpace = T.SRGBColorSpace; q.anisotropy = 8; return q; };
    const base = 320 + tam * ALTO_LETRA / 2;
    const letras = textura(() => { x.lineJoin = 'round'; x.strokeStyle = COLOR.borde; x.lineWidth = tam * .1; x.strokeText(s, 1024, base); x.fillStyle = COLOR.detras; x.fillText(s, 1024, base); });
    const sombra = textura(() => { x.save(); x.shadowColor = 'rgba(15,6,20,.9)'; x.shadowBlur = 46; x.shadowOffsetY = 14; x.fillStyle = '#140a18'; x.fillText(s, 1024, base); x.restore(); });
    const plano = new T.PlaneGeometry(1, 640 / 2048), g = new T.Group();
    const a = new T.Mesh(plano, new T.MeshBasicMaterial({ map: letras, color: new T.Color(1.5, 1.45, 1.35), alphaTest: .35, alphaToCoverage: true })), b = new T.Mesh(plano, new T.MeshBasicMaterial({ map: sombra, transparent: true, opacity: .6, depthWrite: false }));
    b.position.z = -.01; g.add(a, b); g.visible = false; g.name = 'subtitulo_detras';
    return { g, parte: ancho / 2048, altoLetra: tam * ALTO_LETRA / 2048 }; // de lo ancho del plano, cuánto ocupan de verdad
  }

  /**
   * Elige el sitio de una frase mirando sus planos. mirar(t) → { cajas: [{ x, y, w, h, peso }], cabezas: [{ x, y, r, hondo, radio }], camara, corte,
   * titulo (hasta dónde baja; 0 si no hay), linea, libre(xs, y, d) } en píxeles y metros. linea: altura de la raya si la pantalla está partida en filas.
   */
  function colocar(g, mirar, escena, dur) {
    const fin = Math.min(g.end, dur), planos = [];
    for (let t = g[0][1] + .02; t < fin;) { // cada 0,2 s, porque la gente y las cosas se mueven; cuenta el peor momento
      const v = mirar(t), sale = Math.min(v.corte, fin), momentos = [v];
      for (let r = t + .2; r < sale - .05; r += .2) momentos.push(mirar(r));
      if (sale - .04 > t) momentos.push(mirar(sale - .04)); planos.push({ sale, momentos }); t = sale + .02;
    }
    const L = g.fondo && !planos.some((p) => p.momentos.some((v) => v.linea)) ? detrasDe(g, mirar) : null;
    if (g.fondo !== Boolean(L) || planos.some((p) => p.momentos.some((v) => v.linea))) { g.fondo = Boolean(L); g.junta = planos.some((p) => p.momentos.some((v) => v.linea)); componer(g); }
    if (L) { escena.add(L.g); mallas.push(L); }
    g.bases = planos.map(({ sale, momentos }) => { // un sitio por plano: al cortar, la frase se aparta si allí estorba
      const linea = momentos.at(-1).linea; if (linea) return [sale, linea + g.alto / 2]; // sobre la raya no tapa ninguna cara
      const choque = (base) => Math.max(...momentos.map((z) => z.cajas.reduce((s, c) => { const a = Math.min(540 + g.ancho / 2, c.x + c.w) - Math.max(540 - g.ancho / 2, c.x), h = Math.min(base, c.y + c.h) - Math.max(base - g.alto, c.y); return s + (a > 0 && h > 0 ? a * h * c.peso : 0); }, 0))) / (g.ancho * g.alto);
      const arriba = Math.max(170, ...momentos.map((v) => v.titulo + 45)), ocupado = g.fondo || alFondo.has(g.antes); // arriba está, o acaba de estar, la palabra de detrás
      return [sale, [[BAJO, 0], [BAJO - 130, .05], [BAJO - 330, .08], ...(ocupado ? [] : [[arriba + g.alto, .1]])].map(([b, pena]) => [b, choque(b) + pena]).sort((a, b) => a[1] - b[1])[0][0]];
    });
  }
  /** La palabra dentro del mundo, o null si ahí no se leería: dos personas, un título, poco aire sobre la cabeza, una pared pegada o un plano que se corta ya. */
  function detrasDe(g, mirar) {
    const q = g[g.k], { corte } = mirar(q[1] + .02), m = mirar(Math.min(q[1] + .4, corte - .04)); if (!m.camara || m.cabezas.length !== 1 || m.titulo || corte - q[1] < .6) return null;
    const L = letrero(limpia(q[0]).toUpperCase()), C = m.camara, d = Math.max(...m.cabezas.map((c) => c.hondo + c.radio * 1.2)), porPx = 2 * d * Math.tan(C.fov * Math.PI / 360) / 1920;
    const planoPx = 900 / L.parte, altoPx = Math.min(330, planoPx * L.altoLetra), esc = altoPx / (planoPx * L.altoLetra), alta = m.cabezas[0].y - m.cabezas[0].r;
    const centro = Math.max(150 + altoPx / 2, alta - altoPx * .22); // la cabeza solo muerde el pie de las letras
    if (centro + altoPx / 2 - alta > altoPx * .5 || centro > 1100 || !m.libre([-400, -200, 0, 200, 400].map((x) => 540 + x * esc), centro, d)) return null;
    return Object.assign(L, { y: (960 - centro) * porPx, d, ancho: planoPx * esc * porPx, t: q[1], fin: Math.min(corte, Math.max(g.end, q[2] + .8)), salto: altoPx * porPx, tan: Math.tan(C.fov * Math.PI / 360) });
  }

  return {
    grupos,
    /** Antes de posar el plano: coloca las frases que se ven en el segundo t, si aún no tienen sitio. Devuelve si tuvo que mirar otros momentos. */
    preparar(t, mirar, escena, dur) {
      const l = grupos.filter((g) => !g.bases && g[0][1] < dur && t >= g[0][1] - .02 && t < Math.max(g.end, g[g.k][2] + .8)); for (const g of l) colocar(g, mirar, escena, dur); return l.length > 0;
    },
    /** Antes de dibujar el mundo: enciende la palabra que toca. Sube desde detrás de la persona. */
    mundo(t, C) {
      for (const L of mallas) {
        L.g.visible = t >= L.t - .02 && t < L.fin - .001; if (!L.g.visible) continue;
        const k = rebote((t - L.t + .02) / .3), z = Math.tan(C.fov * Math.PI / 360) / L.tan; // va con la cámara: nunca se sale del cuadro
        L.g.quaternion.copy(C.quaternion); L.g.position.set(0, L.y * z - L.salto * 1.1 * (1 - k), -L.d).applyMatrix4(C.matrixWorld); L.g.scale.setScalar(L.ancho * z * entre(.8, 1, k));
      }
    },
    /** Encima del cuadro: la frase entra de un golpe y la palabra fuerte, justo cuando se dice. */
    pantalla(t) {
      const g = grupos.find((q) => t >= q[0][1] - .02 && t < q.end); if (!g) return;
      const base = (g.bases?.find(([sale]) => t < sale - .001) || g.bases?.at(-1))?.[1] ?? BAJO;
      X.save(); X.textAlign = 'center'; X.lineJoin = 'round';
      for (const paso of ['borde', 'letra']) for (const p of g.piezas) {
        const k = t - p.t + .02; if (k < 0) continue;
        const e = p.fuerte ? ENTRADAS[g.entrada](k) : { esc: entre(.75, 1, rebote(k / .16)) }, cy = p.tam * ALTO_LETRA / 2;
        X.save(); X.translate(540 + p.x + (e.x || 0), base + p.y - cy + (e.y || 0)); X.rotate(e.giro || 0); X.scale(e.esc ?? 1, e.esc ?? 1); X.globalAlpha = tope(k / .06); X.font = letra(p.tam, p.fuerte);
        if (paso === 'borde') { X.strokeStyle = COLOR.borde; X.lineWidth = p.tam * (p.fuerte ? .15 : .2); X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 18; X.shadowOffsetY = 8; X.strokeText(p.s, 0, cy); }
        else { X.fillStyle = p.clave && t >= p.dicha - .02 ? COLOR.fuerte : COLOR.frase; X.fillText(p.s, 0, cy); }
        X.restore();
      }
      X.restore();
    },
  };
}
