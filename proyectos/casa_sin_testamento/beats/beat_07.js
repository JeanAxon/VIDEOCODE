// beat_07 — «GASTOS QUE NO ESPERAN» · Acto 2 (Modo Oscuro Stupy Doo).
// 0.0–1.8 s ("cuentas no se detienen"): sirena/reloj de cobros VENCIDO + billetes volando.
// 1.8–5.3 s ("impuestos, agua, luz y reparaciones"): 4 tarjetas de recibos caen al compás de cada palabra.
// 5.3–8.1 s ("solo uno termina cargando con todo"): 2 hermanos se esfuman y 1 solo sostiene toda la torre temblando.
import {
  ease,
  tramo,
  mezcla,
  llegadaConPeso,
  crearAnillo,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CASA,
  PALETA_POR_BEAT,
  transicionBeatNumero,
  poblarFondoCasa,
  grupoPapel,
  ponerGrupo,
  sombraPapel,
  textoSvg,
  svgEl,
  dibujarPersonaBusto,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCasa.js';

function armarAlertaCuentas(padre) {
  const g = grupoPapel(padre, 360, 585);
  svgEl('circle', { cx: 0, cy: 0, r: 175, fill: '#2E1418', stroke: C_CASA.rojo, 'stroke-width': 7 }, g);
  textoSvg(g, '$$$', { x: 0, y: -14, fs: 86, color: C_CASA.ambar, mono: true });
  svgEl('rect', { x: -150, y: 24, width: 300, height: 58, rx: 14, fill: C_CASA.rojo, stroke: C_CASA.tinta, 'stroke-width': 5 }, g);
  textoSvg(g, 'NO SE DETIENEN', { x: 0, y: 63, fs: 28, color: C_CASA.blanco });
  return g;
}

function armarTorreRecibos(padre) {
  const g = grupoPapel(padre, 360, 610);
  const crearRecibo = (y, icono, texto, color) => {
    const r = svgEl('g', { transform: `translate(0, ${y})` }, g);
    sombraPapel(r, -215, -36, 430, 72, 16, 6, 8);
    svgEl('rect', { x: -215, y: -36, width: 430, height: 72, rx: 16, fill: color, stroke: C_CASA.tinta, 'stroke-width': 5.5 }, r);
    svgEl('circle', { cx: -165, cy: 0, r: 24, fill: C_CASA.papel, stroke: C_CASA.tinta, 'stroke-width': 4 }, r);
    textoSvg(r, icono, { x: -165, y: 9, fs: 24, color: C_CASA.tinta });
    textoSvg(r, texto, { x: -115, y: 11, fs: 30, color: C_CASA.blanco, ancla: 'start' });
    return r;
  };
  const r1 = crearRecibo(10, '$', 'IMPUESTOS', C_CASA.azul);
  const r2 = crearRecibo(-74, 'H2O', 'AGUA', '#0284C7');
  const r3 = crearRecibo(-158, 'KW', 'LUZ', C_CASA.ambar);
  const r4 = crearRecibo(-242, 'FIX', 'REPARACIONES', C_CASA.rojo);

  // 1 solo hermano cargando toda la pila abajo (5.4 s)
  const gUno = svgEl('g', { transform: 'translate(0, 145)' }, g);
  dibujarPersonaBusto(gUno, { x: 0, y: 0, s: 1.22, camisa: C_CASA.terracota, expresion: 'sorpresa' });
  svgEl('rect', { x: -92, y: 64, width: 184, height: 38, rx: 10, fill: C_CASA.rojo, stroke: C_CASA.tinta, 'stroke-width': 4 }, gUno);
  textoSvg(gUno, 'SOLO UNO', { x: 0, y: 91, fs: 22, color: C_CASA.blanco });

  // 2 hermanos alejándose a los costados
  const gOtros = svgEl('g', { transform: 'translate(0, 155)' }, g);
  const oIzq = dibujarPersonaBusto(gOtros, { x: -185, y: 0, s: 0.92, camisa: C_CASA.gris, expresion: 'feliz' });
  const oDer = dibujarPersonaBusto(gOtros, { x: 185, y: 0, s: 0.92, camisa: C_CASA.gris, expresion: 'feliz' });

  return { g, r1, r2, r3, r4, gUno, gOtros, oIzq, oDer };
}

export const beat07 = montarBeatPlanoSecuencia({
  numero: 7,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[7].fondo,
  velos: { color: C_CASA.azulFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'GASTOS QUE NO ESPERAN',
    palabraAcento: 'ESPERAN',
    colorAcento: C_CASA.rojo,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
  },
  bomba: {
    texto: 'CARGA UNO SOLO',
    fondo: C_CASA.rojo,
    color: C_CASA.blanco,
  },
  transicion: transicionBeatNumero(7),
  camara(t) {
    return {
      zoom: [1.0, 1.05],
      punch: [
        { t: 2.32, amp: 0.05 },
        { t: 4.32, amp: 0.07 },
        { t: 6.22, amp: 0.08 },
      ],
      sacudidas: [[6.22, 0.16, 8]],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCasa(capas, 7, { semilla: 107 });
    const alerta = armarAlertaCuentas(capas.heroe);
    const torre = armarTorreRecibos(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C_CASA.rojo, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, alerta, torre, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);

    // SUB-ESCENA 1 (0.0 -> 2.15 s): Alerta $$$ NO SE DETIENEN palpitando
    const q1In = llegadaConPeso(tramo(t, 0.05, 0.55, ease.lineal), 0.14);
    const q1Out = tramo(t, 1.95, 2.25, ease.in);
    ponerGrupo(o.alerta, {
      x: 360,
      y: 590,
      s: mezcla(0.6, 1.0, q1In) * (1 + 0.04 * Math.sin(t * 10)),
      r: Math.sin(t * 7) * 3,
      op: 1 - q1Out,
    });

    // SUB-ESCENA 2 & 3 (2.15 -> 8.07 s): 4 recibos caen exactos + 1 hermano carga todo mientras otros se van
    const qCarga = tramo(t, 5.55, 6.35, ease.out);
    const temblor = qCarga > 0.1 ? Math.sin(t * 16) * 5 * qCarga : 0;
    ponerGrupo(o.torre.g, {
      x: 360 + temblor * 0.5,
      y: mezcla(640, 585, qCarga),
      op: tramo(t, 2.15, 2.32, ease.out),
    });

    const caer = (el, tIni, yFin, rot) => {
      const q = llegadaConPeso(tramo(t, tIni, tIni + 0.42, ease.lineal), 0.14);
      el.setAttribute('transform', `translate(0, ${mezcla(-480, yFin, q).toFixed(1)}) rotate(${(rot + temblor * 0.4).toFixed(1)})`);
      el.style.opacity = String(tramo(t, tIni, tIni + 0.12, ease.out));
    };
    caer(o.torre.r1, 2.25, 62, -1.5);
    caer(o.torre.r2, 3.12, -8, 1.8);
    caer(o.torre.r3, 3.74, -78, -1.6);
    caer(o.torre.r4, 4.24, -148, 2.0);

    // Hermano solo aparece cargando en 5.65 s
    const qUno = llegadaConPeso(tramo(t, 5.65, 6.20, ease.lineal), 0.15);
    o.torre.gUno.setAttribute('transform', `translate(0, ${mezcla(340, 174, qUno).toFixed(1)}) scale(${mezcla(0.7, 0.96, qUno).toFixed(3)})`);
    o.torre.gUno.style.opacity = String(tramo(t, 5.65, 5.85, ease.out));

    // Otros dos hermanos se alejan hacia afuera desvaneciéndose
    const qVan = tramo(t, 5.75, 7.10, ease.inOut);
    o.torre.oIzq.setAttribute('transform', `translate(${mezcla(-150, -340, qVan).toFixed(1)}, 0) scale(0.92)`);
    o.torre.oDer.setAttribute('transform', `translate(${mezcla(150, 340, qVan).toFixed(1)}, 0) scale(0.92)`);
    o.torre.gOtros.style.opacity = String(tramo(t, 5.5, 5.8, ease.out) * (1 - qVan * 0.85));

    o.anillo.poner(t, 6.22, { x: 360, y: 695, r0: 45, r1: 240, dur: 0.4, col: C_CASA.rojo });
    o.fx.flash(t / duracion, { inicio: 6.20 / duracion, duracion: 0.04, color: '#FFE8E5' });
  },
});
