// La biblioteca 2D como actores del plano secuencia: personajes que actúan, lugares y cosas que se piden por su nombre.
// Los dibujos viven en personajes2d y escenarios2d; aquí solo se colocan. Nombres admitidos: PERSONAJE, LUGAR y COSA en catalogo.js.
import * as d2 from '../personajes2d/index.js';
import { escenario, objeto } from '../escenarios2d/index.js';
import { acento, svgEl, lim, nuevoId } from './estilo.js';

const SUELO = 240, TALLA = 0.6; // pies en y = 240: una persona adulta ocupa ~490, como los objetos héroe
const mezclaBoca = (a, b, p) => (p <= 0 ? a : [a, b, p]);
const GESTOS = {
  calma: () => ({}),
  alegre: () => ({ boca: ['calma', 'sonrisa', 1] }),
  triste: () => ({ ceja: 1, boca: 'seria', cabecea: 10 }),
  enojo: () => ({ ceja: -1, parpado: 0.45, boca: 'dientes' }),
  susto: () => ({ ceja: 1, ojo: 1.15, boca: 'abierta', sudor: 1 }),
  duda: () => ({ ceja: 0.65, parpado: 0.25, boca: 'seria', ladea: 8, mx: 0.45 }),
  sorpresa: () => ({ ceja: 1, ojo: 1.2, boca: 'abierta' }),
  pensativo: () => ({ ceja: 0.35, boca: 'media', cabecea: -6, mx: 0.55, my: -0.4 }),
  picaro: () => ({ ceja: -0.35, parpado: 0.35, boca: ['media', 'sonrisa', 0.85], mx: 0.4 }),
  cansado: () => ({ ceja: 0.7, parpado: 0.65, boca: 'seria', cabecea: 12 }),
  habla: (t, ctx) => {
    if (ctx?.anclas?.[ctx.idBeat]) return { boca: d2.bocaVoz(ctx.anclas, ctx.idBeat, ctx.tLocal ?? 0, { base: 'calma' }) };
    return { boca: mezclaBoca('calma', 'abierta', 0.42 + 0.4 * Math.sin(t * 13) * Math.sin(t * 3.1 + 1)) };
  },
};
const abajo = [d2.caido(-1), d2.caido(1)];
const MIRA_ANG = { frente: 10, izquierda: -36, derecha: 36 };
const POSES = {
  parado: (_, g) => ({ guinada: g, brazos: abajo }),
  camina: (t, g) => d2.caminar(t * 1.05, { guinada: g === 10 ? 40 : g }),
  telefono: (_, g) => ({ guinada: g, brazos: [abajo[0], d2.alOido(1, d2.movil())] }),
  brazos_cruzados: (_, g) => ({ guinada: g === 10 ? 0 : g * 0.5, brazos: d2.cruzados }),
  manos_a_la_cabeza: (_, g) => ({ guinada: g === 10 ? 0 : g * 0.4, brazos: [d2.alaCabeza(-1), d2.alaCabeza(1)] }),
  senalar: (_, g) => ({ guinada: g, brazos: [abajo[0], d2.senala(1)] }),
  explicar: (t, g) => ({ guinada: g, brazos: d2.explica(t) }),
  dudar: (_, g) => ({ guinada: g, brazos: d2.duda(1) }),
  celebrar: (t, g) => ({ guinada: g === 10 ? 0 : g * 0.4, brazos: d2.celebra(t) }),
  rechazar: (_, g) => ({ guinada: g, brazos: [abajo[0], d2.rechaza(1)] }),
  aplaudir: (t, g) => ({ guinada: g === 10 ? 0 : g * 0.4, brazos: d2.aplaude(t) }),
  sentado: (_, g) => d2.sentar({ guinada: g === 10 ? 28 : g, brazos: 'regazo' }),
  estira: (t) => d2.poseEstirar(0.5 - 0.5 * Math.cos(t * 1.6), { guinada: 0 }),
  sentadilla: (t) => d2.poseSentadilla(0.5 - 0.5 * Math.cos(t * 2.4), { guinada: 40 }),
  lagartija: (t) => d2.poseLagartija(0.5 - 0.5 * Math.cos(t * 2.4), { guinada: 90 }),
  abdominal: (t) => d2.poseAbdominal(0.5 - 0.5 * Math.cos(t * 2.4), { guinada: 90 }),
  acostado: (t) => d2.poseAcostado({ dormido: true, guinada: 90, t }),
  gatea: (t) => d2.gatear(t),
};

/** Degradados que usan los dibujos: van una sola vez en la página. */
function ponerDefs(g) {
  const svg = g.ownerSVGElement;
  if (svg.querySelector('[data-vc-defs="biblioteca2d"]')) return;
  const cajon = svgEl('g', { 'data-vc-defs': 'biblioteca2d' }); cajon.innerHTML = d2.DEFS_ESCENA; svg.insertBefore(cajon, svg.firstChild);
}
function pintar(g, svg, quien) {
  if (/NaN|undefined|Infinity/.test(svg)) throw new Error(`[biblioteca2d] ${quien}: dibujo con números rotos.`);
  g.innerHTML = svg;
}
/** Retrato circular limpio para `plano: "cara"` (sin caja cuadrada tipo tarjeta). */
function retratoCircular(g, r, borde) {
  const id = nuevoId('retc'), clip = svgEl('clipPath', { id }, g);
  svgEl('circle', { cx: 0, cy: 0, r }, clip);
  svgEl('circle', { cx: 6, cy: 12, r, fill: '#03050C', opacity: '0.42' }, g);
  const marco = svgEl('g', { 'clip-path': `url(#${id})` }, g), dentro = svgEl('g', {}, marco);
  if (borde) svgEl('circle', { cx: 0, cy: 0, r, fill: 'none', stroke: borde, 'stroke-width': 4 }, g);
  return { dentro, caja: { x: -r, y: -r, w: r * 2, h: r * 2 } };
}
/** Fondo radial cinematográfico para retratos `plano: "cara"`. */
function fondoRetrato(donde, w, h, color) {
  const id = nuevoId('ret'), defs = svgEl('defs', {}, donde);
  const gr = svgEl('radialGradient', { id, cx: '50%', cy: '42%', r: '66%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': color ? color.suave || '#34416E' : '#323E66', 'stop-opacity': '0.95' }, gr);
  svgEl('stop', { offset: '62%', 'stop-color': '#1D2542', 'stop-opacity': '1' }, gr);
  svgEl('stop', { offset: '100%', 'stop-color': '#0E1326', 'stop-opacity': '1' }, gr);
  svgEl('rect', { x: -w / 2, y: -h / 2, width: w, height: h, fill: `url(#${id})` }, donde);
}

export function actorPersonaje(g, def) {
  ponerDefs(g);
  const color = def.acento ? acento(def.acento) : null, base = d2.FICHAS[def.quien];
  const extras = {};
  if (def.peinado && base.tipo === 'persona') extras.peinado = def.peinado;
  if (def.lentes !== undefined && base.tipo === 'persona') extras.lentes = Boolean(def.lentes);
  if (color && base.tipo === 'persona') extras.colores = { ropa: color.base, ropaOsc: color.oscuro, puno: color.oscuro };
  const quien = d2.crear({ base: def.quien, nombre: def.quien, ...extras });
  const cambios = [], esPersona = base.tipo === 'persona', deCara = esPersona && def.plano === 'cara';
  const marco = deCara ? retratoCircular(g, 215, color ? color.base : 'rgba(244,241,234,0.4)') : null;
  const donde = marco ? marco.dentro : svgEl('g', {}, g);
  if (deCara) fondoRetrato(donde, 440, 440, color);
  const lienzo = deCara ? svgEl('g', {}, donde) : donde;
  const talla = esPersona ? (base.prenda === 'enterizo' ? 0.85 : TALLA) : 1.1;
  const tumbado = ['lagartija', 'abdominal', 'acostado', 'gatea'].includes(def.hace);
  const ancho = !esPersona || tumbado ? 620 : 300;
  const guinadaBase = MIRA_ANG[def.mira] ?? 10;
  return {
    caja: marco ? marco.caja : { x: -ancho / 2, y: esPersona && !tumbado ? -270 : -150, w: ancho, h: (esPersona && !tumbado ? 270 : 150) + SUELO + 20 },
    /** Cambia gesto y/o postura en el instante `t` (acepta `{ gesto, hace }` en la acción o usa `al_accionar`). */
    accionar(t, _dur, ev) { cambios.push({ t, gesto: ev?.gesto || null, hace: ev?.hace || null }); },
    actualizar(t, ctx) {
      let hace = def.hace || 'parado', gestoNom = def.gesto || 'calma', ultimoT = null, conBrinco = false;
      for (const c of cambios) {
        if (c.t > t) continue;
        ultimoT = c.t;
        if (c.hace || c.gesto) {
          if (c.hace && POSES[c.hace]) hace = c.hace;
          if (c.gesto && GESTOS[c.gesto]) gestoNom = c.gesto;
          conBrinco = ['susto', 'sorpresa', 'alegre', 'celebrar'].includes(c.gesto || c.hace);
        } else {
          const fallback = def.al_accionar || 'susto';
          if (POSES[fallback]) hace = fallback;
          if (GESTOS[fallback]) gestoNom = fallback;
          conBrinco = ['susto', 'sorpresa', 'alegre', 'celebrar'].includes(fallback);
        }
      }
      const gesto = (GESTOS[gestoNom] || GESTOS.calma)(t, ctx);
      const brinco = ultimoT !== null && conBrinco ? Math.sin(Math.PI * lim((t - ultimoT) / 0.32)) * 16 : 0;
      if (deCara) {
        const giroBase = def.mira === 'izquierda' ? -16 : def.mira === 'derecha' ? 16 : 0;
        pintar(lienzo, d2.primerPlano(quien, { ...gesto, gira: giroBase + 5 * Math.sin(t * 0.8) }, { x: 0, y: -18 - brinco * 0.45, e: 1.14 }), def.quien);
        return;
      }
      const pose = !esPersona
        ? (base.tipo === 'ave' ? d2.volar(t) : hace === 'camina' ? d2.trotar(t) : { guinada: 50, sentado: 1, cola: Math.sin(t * 6) * 0.6 })
        : (POSES[hace] || POSES.parado)(t, guinadaBase);
      if (esPersona) pose.cabeza = { ...(pose.cabeza || {}), ...gesto };
      pintar(lienzo, d2.cuerpo(quien, pose, { x: 0, y: SUELO - brinco, e: talla, t: esPersona && hace !== 'camina' ? t : null }), def.quien);
    },
  };
}

export function actorLugar(g, def) {
  ponerDefs(g);
  g.setAttribute('data-vc-ambiente', 'lugar');
  const enTarjeta = def.marco === 'tarjeta';
  if (enTarjeta) {
    const id = nuevoId('bib'), w = 680, h = 760, clip = svgEl('clipPath', { id }, g);
    svgEl('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 28 }, clip);
    svgEl('rect', { x: -w / 2 + 8, y: -h / 2 + 14, width: w, height: h, rx: 28, fill: '#03050C', opacity: '0.45' }, g);
    const marco = svgEl('g', { 'clip-path': `url(#${id})` }, g), dentro = svgEl('g', {}, marco);
    svgEl('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 28, fill: 'none', stroke: 'rgba(244,241,234,0.22)', 'stroke-width': 2.5 }, g);
    const ficha = { lugar: def.lugar, ...(def.hora ? { hora: def.hora } : {}), ...(def.clima ? { clima: def.clima } : {}) };
    dentro.setAttribute('transform', 'translate(-360 -760)');
    const vivo = ['lluvia', 'tormenta', 'nieve'].includes(def.clima);
    let puesto = false;
    return { caja: { x: -w / 2, y: -h / 2, w, h }, alFondo: true, actualizar(t) { if (vivo || !puesto) pintar(dentro, escenario(ficha, t), def.lugar); puesto = true; } };
  }
  // Por defecto: escena animada 2D a pantalla completa (sin tarjeta ni borde flotante sobre el fondo oscuro).
  const id = nuevoId('esc'), clip = svgEl('clipPath', { id }, g);
  svgEl('rect', { x: -480, y: -960, width: 960, height: 2200 }, clip);
  const marco = svgEl('g', { 'clip-path': `url(#${id})` }, g), dentro = svgEl('g', {}, marco);
  const ficha = { lugar: def.lugar, camara: { ancho: 960, largo: 2100 }, ...(def.hora ? { hora: def.hora } : {}), ...(def.clima ? { clima: def.clima } : {}) };
  dentro.setAttribute('transform', 'translate(-480 -810)');
  const vivo = ['lluvia', 'tormenta', 'nieve'].includes(def.clima);
  let puesto = false;
  return { caja: { x: -290, y: -390, w: 580, h: 740 }, alFondo: true, actualizar(t) { if (vivo || !puesto) pintar(dentro, escenario(ficha, t), def.lugar); puesto = true; } };
}

const DE_CERCA = {
  reloj: () => d2.reloj(3, 15), fajo: () => d2.fajo(8, 0, 0, 1), boligrafo: () => d2.boligrafo, cinta_metrica: () => d2.cintaMetrica(0.3), billete: () => d2.billete(0, 0, 1),
};
export function actorCosa(g, def) {
  ponerDefs(g);
  const lienzo = svgEl('g', {}, g), hecho = DE_CERCA[def.cosa] ? DE_CERCA[def.cosa]() : objeto(def.cosa, {}, 0);
  pintar(lienzo, hecho, def.cosa);
  for (const el of lienzo.querySelectorAll('text')) el.setAttribute('data-vc-ambiente', 'letra del objeto');
  const b = lienzo.getBBox(), k = Math.min(420 / Math.max(1, b.height), 520 / Math.max(1, b.width));
  lienzo.setAttribute('transform', `scale(${k.toFixed(4)}) translate(${(-b.x - b.width / 2).toFixed(2)} ${(-b.y - b.height / 2).toFixed(2)})`);
  return { caja: { x: -b.width * k / 2, y: -b.height * k / 2, w: b.width * k, h: b.height * k } };
}
