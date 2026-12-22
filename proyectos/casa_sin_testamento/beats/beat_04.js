// beat_04 — «¿POR QUÉ SE TRABA?» · Acto 2.
// 3 micro-escenas con acción física real:
// 0.0–2.4 s ("¿Por qué pasa esto? sin un documento claro"): balanza de la ley + papel vacío volando.
// 2.4–4.5 s ("la ley reparte la misma casa en pedazos iguales"): tijeras metálicas gigantes CORTAN la casa real.
// 4.5–6.6 s ("entre todos los hijos"): 4 hermanos distintos aparecen en las 4 esquinas jalando su 25 %.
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

function armarBalanzaLey(padre) {
  const g = grupoPapel(padre, 360, 595);
  // Pedestal
  svgEl('rect', { x: -16, y: -120, width: 32, height: 245, rx: 10, fill: C_CASA.oro, stroke: C_CASA.tinta, 'stroke-width': 6 }, g);
  svgEl('rect', { x: -115, y: 112, width: 230, height: 34, rx: 12, fill: C_CASA.azul, stroke: C_CASA.tinta, 'stroke-width': 6 }, g);
  // Brazo oscilante
  const brazo = svgEl('g', { transform: 'translate(0, -108)' }, g);
  svgEl('rect', { x: -200, y: -12, width: 400, height: 24, rx: 10, fill: C_CASA.oroClaro, stroke: C_CASA.tinta, 'stroke-width': 5.5 }, brazo);
  // Platillo izq (papel sin firma)
  svgEl('line', { x1: -172, y1: 12, x2: -172, y2: 110, stroke: C_CASA.grisClaro, 'stroke-width': 5 }, brazo);
  svgEl('path', { d: 'M -230 110 Q -172 152 -114 110 Z', fill: C_CASA.azulClaro, stroke: C_CASA.tinta, 'stroke-width': 5.5 }, brazo);
  textoSvg(brazo, 'SIN PAPEL', { x: -172, y: 98, fs: 22, color: C_CASA.rojoClaro });
  // Platillo der (signo ?)
  svgEl('line', { x1: 172, y1: 12, x2: 172, y2: 110, stroke: C_CASA.grisClaro, 'stroke-width': 5 }, brazo);
  svgEl('path', { d: 'M 114 110 Q 172 152 230 110 Z', fill: C_CASA.azulClaro, stroke: C_CASA.tinta, 'stroke-width': 5.5 }, brazo);
  textoSvg(brazo, '???', { x: 172, y: 98, fs: 36, color: C_CASA.oroClaro });
  return { g, brazo };
}

function armarTijerasGigantes(padre) {
  const g = grupoPapel(padre, 360, 595);
  const hojaA = svgEl('g', {}, g);
  svgEl('polygon', { points: '0,0 185,-22 155,14 0,10', fill: C_CASA.grisClaro, stroke: C_CASA.tinta, 'stroke-width': 5.5 }, hojaA);
  svgEl('circle', { cx: -34, cy: -22, r: 24, fill: 'none', stroke: C_CASA.rojo, 'stroke-width': 11 }, hojaA);

  const hojaB = svgEl('g', {}, g);
  svgEl('polygon', { points: '0,0 185,22 155,-14 0,-10', fill: '#B8C4D4', stroke: C_CASA.tinta, 'stroke-width': 5.5 }, hojaB);
  svgEl('circle', { cx: -34, cy: 22, r: 24, fill: 'none', stroke: C_CASA.rojo, 'stroke-width': 11 }, hojaB);

  svgEl('circle', { cx: 0, cy: 0, r: 10, fill: C_CASA.tinta }, g);
  return { g, hojaA, hojaB };
}

function armarCuadranteConHijo(padre, { color, esTechoIzq, esTechoDer, camisaHijo, hx, hy }) {
  const g = grupoPapel(padre, 360, 595);
  sombraPapel(g, -82, -78, 164, 156, 16, 6, 8);
  svgEl('rect', { x: -82, y: -78, width: 164, height: 156, rx: 16, fill: C_CASA.papel, stroke: C_CASA.tinta, 'stroke-width': 6 }, g);
  if (esTechoIzq) {
    svgEl('polygon', { points: '-82,4 82,-78 82,4', fill: C_CASA.terracota, stroke: C_CASA.tinta, 'stroke-width': 5, 'stroke-linejoin': 'round' }, g);
  } else if (esTechoDer) {
    svgEl('polygon', { points: '-82,-78 82,4 -82,4', fill: C_CASA.terracota, stroke: C_CASA.tinta, 'stroke-width': 5, 'stroke-linejoin': 'round' }, g);
  } else {
    svgEl('rect', { x: -64, y: -56, width: 48, height: 46, rx: 8, fill: '#FCE7A2', stroke: C_CASA.tinta, 'stroke-width': 4.5 }, g);
  }
  svgEl('rect', { x: -58, y: 18, width: 116, height: 42, rx: 10, fill: color, stroke: C_CASA.tinta, 'stroke-width': 4.5 }, g);
  textoSvg(g, '25 %', { x: 0, y: 48, fs: 25, color: C_CASA.blanco, mono: true });

  const hijo = dibujarPersonaBusto(g, { x: hx, y: hy, s: 0.78, camisa: camisaHijo, expresion: 'enojado' });
  return { g, hijo };
}

export const beat04 = montarBeatPlanoSecuencia({
  numero: 4,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[4].fondo,
  velos: { color: C_CASA.azulFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: '¿POR QUÉ SE TRABA?',
    palabraAcento: 'TRABA?',
    colorAcento: C_CASA.azul,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
  },
  bomba: {
    texto: '4 PEDAZOS',
    fondo: C_CASA.azul,
    color: C_CASA.blanco,
  },
  transicion: transicionBeatNumero(4),
  camara(t) {
    return {
      zoom: [1.0, 1.05],
      punch: [
        { t: 3.10, amp: 0.06 },
        { t: 4.18, amp: 0.09 },
      ],
      sacudidas: [[4.18, 0.16, 9]],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCasa(capas, 4, { semilla: 104 });
    const balanza = armarBalanzaLey(capas.heroe);

    const q1 = armarCuadranteConHijo(capas.heroe, { color: C_CASA.azul, esTechoIzq: true, camisaHijo: C_CASA.azul, hx: -92, hy: -44 });
    const q2 = armarCuadranteConHijo(capas.heroe, { color: C_CASA.verde, esTechoDer: true, camisaHijo: C_CASA.verde, hx: 92, hy: -44 });
    const q3 = armarCuadranteConHijo(capas.heroe, { color: C_CASA.ambar, camisaHijo: C_CASA.ambar, hx: -92, hy: 44 });
    const q4 = armarCuadranteConHijo(capas.heroe, { color: C_CASA.terracota, camisaHijo: C_CASA.terracota, hx: 92, hy: 44 });

    const tijeras = armarTijerasGigantes(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C_CASA.azul, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, balanza, q1, q2, q3, q4, tijeras, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);

    // SUB-ESCENA 1 (0.0 -> 2.75 s): Balanza de la ley inclinándose con SIN PAPEL vs ???
    const q1Out = tramo(t, 2.55, 2.90, ease.in);
    const q1In = llegadaConPeso(tramo(t, 0.05, 0.65, ease.lineal), 0.12);
    ponerGrupo(o.balanza.g, {
      x: mezcla(360, -360, q1Out),
      y: 605,
      s: mezcla(0.84, 1.0, q1In),
      op: 1 - q1Out,
    });
    const angBal = Math.sin(t * 3.8) * 14 + tramo(t, 1.5, 2.4, ease.out) * -12;
    o.balanza.brazo.setAttribute('transform', `translate(0, -108) rotate(${angBal.toFixed(1)})`);

    // SUB-ESCENA 2 (2.8 -> 4.3 s): Casa entra unida y tijeras la cortan físicamente
    const qCasaIn = llegadaConPeso(tramo(t, 2.75, 3.25, ease.lineal), 0.12);
    const qSep = llegadaConPeso(tramo(t, 4.10, 4.65, ease.lineal), 0.16);
    const qHijos = llegadaConPeso(tramo(t, 4.95, 5.45, ease.lineal), 0.15);

    const dx = mezcla(82, 134, qSep) + qHijos * 14;
    const dy = mezcla(78, 114, qSep) + qHijos * 10;
    const vib = qHijos > 0.1 ? Math.sin(t * 9) * 6 : 0;
    const rot = mezcla(0, 6, qSep);
    const opCasa = tramo(t, 2.75, 2.95, ease.out);

    ponerGrupo(o.q1.g, { x: 360 - dx - vib, y: 600 - dy, s: mezcla(0.7, 1.0, qCasaIn), r: -rot, op: opCasa });
    ponerGrupo(o.q2.g, { x: 360 + dx + vib, y: 600 - dy, s: mezcla(0.7, 1.0, qCasaIn), r: rot, op: opCasa });
    ponerGrupo(o.q3.g, { x: 360 - dx + vib, y: 600 + dy, s: mezcla(0.7, 1.0, qCasaIn), r: rot * 0.8, op: opCasa });
    ponerGrupo(o.q4.g, { x: 360 + dx - vib, y: 600 + dy, s: mezcla(0.7, 1.0, qCasaIn), r: -rot * 0.8, op: opCasa });

    // Los 4 hermanos aparecen en las esquinas jalando en 5.0 s ("entre todos los hijos")
    for (const q of [o.q1, o.q2, o.q3, o.q4]) {
      q.hijo.style.opacity = String(tramo(t, 4.95, 5.20, ease.out));
    }

    // Tijeras recorren y cortan entre 3.15 y 4.45 s
    const qTij = tramo(t, 3.15, 4.35, ease.inOut);
    const opTij = tramo(t, 3.10, 3.28, ease.out) * (1 - tramo(t, 4.35, 4.65, ease.out));
    const corteAng = Math.abs(Math.sin(t * 20)) * 22;
    o.tijeras.hojaA.setAttribute('transform', `rotate(${(-corteAng).toFixed(1)})`);
    o.tijeras.hojaB.setAttribute('transform', `rotate(${corteAng.toFixed(1)})`);
    ponerGrupo(o.tijeras.g, {
      x: mezcla(115, 560, qTij),
      y: 600,
      s: 1.15,
      op: opTij,
    });

    o.anillo.poner(t, 4.18, { x: 360, y: 600, r0: 45, r1: 275, dur: 0.44, col: C_CASA.azul });
    o.fx.flash(t / duracion, { inicio: 4.16 / duracion, duracion: 0.05, color: '#E8F2FF' });
  },
});
