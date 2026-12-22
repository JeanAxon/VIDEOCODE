// beat_16 — «DUEÑOS HASTA EL FINAL» · Acto 4 (Modo Oscuro Esmeralda Stupy Doo).
// 0.0–1.5 s ("¿Qué garantiza esa frase?"): escudo esmeralda brillante se despliega protegiendo la casa y a los padres.
// 1.5–4.7 s ("nadie puede vender@2.22, hipotecar@3.14 ni sacar@3.68"): 3 amenazas rojas chocan y rebotan contra el escudo.
// 4.7–6.3 s ("mientras sigan con vida"): brillo dorado corona la casa con sello 100 % PROTEGIDOS.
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
  dibujarCasaBase,
  dibujarPersonaBusto,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCasa.js';

function armarEscudoHogar(padre) {
  const g = grupoPapel(padre, 360, 595);
  // Escudo gigante esmeralda
  svgEl('path', {
    d: 'M 0 -215 L 205 -150 L 185 52 C 165 148 85 198 0 226 C -85 198 -165 148 -185 52 L -205 -150 Z',
    fill: '#103526',
    stroke: C_CASA.verde,
    'stroke-width': 10,
    'stroke-linejoin': 'round',
  }, g);
  const gCasaE = svgEl('g', { transform: 'translate(0, -18) scale(0.82)' }, g);
  dibujarCasaBase(gCasaE, { colorTecho: C_CASA.terracota, colorFachada: C_CASA.papel, conChimenea: false });
  dibujarPersonaBusto(g, { x: -110, y: 66, s: 0.78, camisa: C_CASA.azul, pelo: C_CASA.gris, expresion: 'feliz' });
  dibujarPersonaBusto(g, { x: 110, y: 66, s: 0.78, camisa: C_CASA.terracota, pelo: C_CASA.gris, expresion: 'feliz' });

  const gCrown = svgEl('g', { transform: 'translate(0, 152)' }, g);
  sombraPapel(gCrown, -172, -32, 344, 64, 14, 5, 7);
  svgEl('rect', { x: -172, y: -32, width: 344, height: 64, rx: 14, fill: C_CASA.verde, stroke: C_CASA.tinta, 'stroke-width': 5 }, gCrown);
  textoSvg(gCrown, '100 % PROTEGIDOS', { x: 0, y: 10, fs: 27, color: C_CASA.blanco });
  return { g, gCrown };
}

function armarProyectil(padre, texto) {
  const g = grupoPapel(padre, 360, 595);
  svgEl('rect', { x: -96, y: -30, width: 192, height: 60, rx: 14, fill: C_CASA.rojo, stroke: C_CASA.tinta, 'stroke-width': 5 }, g);
  textoSvg(g, `X ${texto}`, { x: 0, y: 10, fs: 22, color: C_CASA.blanco });
  return g;
}

export const beat16 = montarBeatPlanoSecuencia({
  numero: 16,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[16].fondo,
  velos: { color: C_CASA.mentaFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'DUEÑOS HASTA EL FINAL',
    palabraAcento: 'FINAL',
    colorAcento: C_CASA.verde,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
  },
  bomba: {
    texto: 'ESCUDO TOTAL',
    fondo: C_CASA.verde,
    color: C_CASA.tinta,
  },
  transicion: transicionBeatNumero(16),
  camara(t) {
    return {
      zoom: [1.0, 1.06],
      punch: [
        { t: 2.22, amp: 0.06 },
        { t: 3.14, amp: 0.06 },
        { t: 3.68, amp: 0.07 },
      ],
      sacudidas: [[3.68, 0.14, 7]],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCasa(capas, 16, { semilla: 116 });
    const escudo = armarEscudoHogar(capas.heroe);
    const pVender = armarProyectil(capas.frente, 'VENDER');
    const pHip = armarProyectil(capas.frente, 'HIPOTECAR');
    const pSacar = armarProyectil(capas.frente, 'DESALOJO');
    const anillo = crearAnillo(capas.frente, { color: C_CASA.verde, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, escudo, pVender, pHip, pSacar, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);

    const qIn = llegadaConPeso(tramo(t, 0.05, 0.65, ease.lineal), 0.14);
    ponerGrupo(o.escudo.g, {
      x: 360,
      y: 598 + Math.sin(t * 2.5) * 4,
      s: mezcla(0.72, 1.0, qIn),
    });

    // Proyectiles rebotando contra el escudo a los tiempos exactos de cada palabra
    const rebotar = (el, tHit, lado, yBase) => {
      const qLlega = tramo(t, tHit - 0.35, tHit, ease.in);
      const qReb = tramo(t, tHit, tHit + 0.65, ease.out);
      const xStart = lado < 0 ? -120 : 840;
      const xHit = lado < 0 ? 158 : 562;
      const x = t < tHit ? mezcla(xStart, xHit, qLlega) : mezcla(xHit, xStart, qReb);
      const y = yBase + (t >= tHit ? qReb * 130 : 0);
      const r = t >= tHit ? lado * qReb * 55 : 0;
      const op = tramo(t, tHit - 0.38, tHit - 0.22, ease.out) * (1 - tramo(t, tHit + 0.45, tHit + 0.70, ease.out));
      ponerGrupo(el, { x, y, r, op });
    };
    rebotar(o.pVender, 2.22, -1, 495);
    rebotar(o.pHip, 3.14, 1, 560);
    rebotar(o.pSacar, 3.68, -1, 635);

    // Sello 100 % PROTEGIDOS brilla en 4.65 s ("mientras sigan con vida")
    const qCr = llegadaConPeso(tramo(t, 4.65, 5.10, ease.lineal), 0.18);
    o.escudo.gCrown.setAttribute('transform', `translate(0, 152) scale(${mezcla(0.01, 1.0, qCr).toFixed(3)})`);
    o.escudo.gCrown.style.opacity = String(tramo(t, 4.65, 4.80, ease.out));

    o.anillo.poner(t, 3.68, { x: 360, y: 598, r0: 95, r1: 280, dur: 0.42, col: C_CASA.verde });
    o.fx.flash(t / duracion, { inicio: 4.70 / duracion, duracion: 0.04, color: '#D6FFE8' });
  },
});
