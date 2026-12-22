// beat_08 — «LA SALIDA PELIGROSA» · Acto 3 (Modo Oscuro Stupy Doo).
// 0.0–2.4 s ("rompe más familias"): casa-corazón familiar se parte en dos con rayo rojo.
// 2.4–4.6 s ("padres intentan evitar este problema"): padres esquivan roca JUICIO entregando llave.
// 4.6–6.8 s ("poniendo la casa a nombre de un solo hijo"): escritura tacha a 3 hijos y marca 1 SOLO HIJO.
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

function armarFamiliaRota(padre) {
  const g = grupoPapel(padre, 360, 595);
  const izq = svgEl('g', {}, g);
  sombraPapel(izq, -228, -138, 220, 276, 20, 6, 8);
  svgEl('rect', { x: -228, y: -138, width: 220, height: 276, rx: 20, fill: '#2B151B', stroke: C_CASA.carmesi, 'stroke-width': 6 }, izq);
  dibujarPersonaBusto(izq, { x: -118, y: -10, s: 1.25, camisa: C_CASA.terracota, expresion: 'enojado' });

  const der = svgEl('g', {}, g);
  sombraPapel(der, 8, -138, 220, 276, 20, 6, 8);
  svgEl('rect', { x: 8, y: -138, width: 220, height: 276, rx: 20, fill: '#2B151B', stroke: C_CASA.carmesi, 'stroke-width': 6 }, der);
  dibujarPersonaBusto(der, { x: 118, y: -10, s: 1.25, camisa: C_CASA.azul, expresion: 'enojado' });

  const rayo = svgEl('polyline', {
    points: '0,-172 -26,-84 26,-26 -30,40 24,104 -14,174',
    fill: 'none', stroke: C_CASA.ambar, 'stroke-width': 13, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }, g);
  return { g, izq, der, rayo };
}

function armarPadresAtajo(padre) {
  const g = grupoPapel(padre, 360, 600);
  dibujarPersonaBusto(g, { x: -165, y: 12, s: 1.15, camisa: C_CASA.azul, pelo: C_CASA.gris, expresion: 'sorpresa' });
  dibujarPersonaBusto(g, { x: -65, y: 12, s: 1.15, camisa: C_CASA.terracota, pelo: C_CASA.gris, expresion: 'sorpresa' });
  // Flecha curva "ATAJO" hacia casita
  svgEl('path', { d: 'M -5 -26 Q 75 -112 145 -30', fill: 'none', stroke: C_CASA.ambar, 'stroke-width': 10, 'stroke-linecap': 'round' }, g);
  svgEl('polygon', { points: '132,-48 164,-18 122,-14', fill: C_CASA.ambar }, g);
  const gCasaA = svgEl('g', { transform: 'translate(168, 20) scale(0.76)' }, g);
  dibujarCasaBase(gCasaA, { colorTecho: C_CASA.terracota, colorFachada: C_CASA.papel, conChimenea: false });
  return { g, gCasaA };
}

function armarEscrituraUnHijo(padre) {
  const g = grupoPapel(padre, 360, 595);
  sombraPapel(g, -225, -172, 450, 344, 22, 8, 10);
  svgEl('rect', { x: -225, y: -172, width: 450, height: 344, rx: 22, fill: C_CASA.papel, stroke: C_CASA.tinta, 'stroke-width': 6.5 }, g);
  svgEl('rect', { x: -200, y: -148, width: 400, height: 52, rx: 12, fill: C_CASA.tinta }, g);
  textoSvg(g, 'PROPIETARIO EN ESCRITURA', { x: 0, y: -112, fs: 23, color: C_CASA.oroClaro });

  // 4 nombres, 3 tachados y 1 resaltado en rojo
  const filas = [
    [-44, 'HIJO 1 (TITULAR)', true],
    [18, 'HIJO 2', false],
    [76, 'HIJO 3', false],
    [134, 'HIJO 4', false],
  ];
  const tachones = [];
  for (const [y, txt, activo] of filas) {
    if (activo) {
      svgEl('rect', { x: -188, y: y - 30, width: 376, height: 50, rx: 12, fill: C_CASA.rojoClaro, stroke: C_CASA.carmesi, 'stroke-width': 4.5 }, g);
      textoSvg(g, txt, { x: 0, y: y + 5, fs: 26, color: C_CASA.tinta });
    } else {
      textoSvg(g, txt, { x: -160, y: y + 4, fs: 24, color: C_CASA.gris, ancla: 'start' });
      const tL = svgEl('line', { x1: -174, y1: y - 4, x2: 170, y2: y - 4, stroke: C_CASA.carmesi, 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
      tachones.push(tL);
    }
  }
  return { g, tachones };
}

export const beat08 = montarBeatPlanoSecuencia({
  numero: 8,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[8].fondo,
  velos: { color: C_CASA.pergamino, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'LA SALIDA PELIGROSA',
    palabraAcento: 'PELIGROSA',
    colorAcento: C_CASA.carmesi,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
  },
  bomba: {
    texto: '1 SOLO HIJO',
    fondo: C_CASA.carmesi,
    color: C_CASA.blanco,
  },
  transicion: transicionBeatNumero(8),
  camara(t) {
    return {
      zoom: [1.0, 1.06],
      punch: [
        { t: 1.22, amp: 0.08 },
        { t: 5.42, amp: 0.09 },
      ],
      sacudidas: [
        [1.22, 0.16, 9],
        [5.42, 0.18, 10],
      ],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCasa(capas, 8, { semilla: 108 });
    const rota = armarFamiliaRota(capas.heroe);
    const atajo = armarPadresAtajo(capas.heroe);
    const unHijo = armarEscrituraUnHijo(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C_CASA.carmesi, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, rota, atajo, unHijo, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);

    // SUB-ESCENA 1 (0.0 -> 2.45 s): Familia partida por rayo ("rompe más familias")
    const qRompe = llegadaConPeso(tramo(t, 1.05, 1.55, ease.lineal), 0.16);
    const q1Out = tramo(t, 2.25, 2.55, ease.in);
    ponerGrupo(o.rota.g, { x: 360, y: 600, op: 1 - q1Out });
    o.rota.izq.setAttribute('transform', `translate(${(-32 * qRompe).toFixed(1)}, 0) rotate(${(-7 * qRompe).toFixed(1)})`);
    o.rota.der.setAttribute('transform', `translate(${(32 * qRompe).toFixed(1)}, 0) rotate(${(7 * qRompe).toFixed(1)})`);
    o.rota.rayo.style.opacity = String(tramo(t, 1.05, 1.25, ease.out));

    // SUB-ESCENA 2 (2.45 -> 4.65 s): Padres intentando evitar el problema con un atajo
    const q2In = llegadaConPeso(tramo(t, 2.42, 2.90, ease.lineal), 0.12);
    const q2Out = tramo(t, 4.48, 4.78, ease.in);
    ponerGrupo(o.atajo.g, {
      x: mezcla(760, 360, q2In) - q2Out * 720,
      y: 605,
      op: tramo(t, 2.42, 2.60, ease.out) * (1 - q2Out),
    });

    // SUB-ESCENA 3 (4.65 -> 6.83 s): Escritura con 3 hermanos tachados y 1 SOLO HIJO
    const q3In = llegadaConPeso(tramo(t, 4.65, 5.15, ease.lineal), 0.14);
    ponerGrupo(o.unHijo.g, {
      x: 360,
      y: mezcla(880, 600, q3In),
      s: mezcla(0.84, 1.0, q3In),
      op: tramo(t, 4.65, 4.82, ease.out),
    });
    o.unHijo.tachones.forEach((l, idx) => {
      const qt = tramo(t, 5.25 + idx * 0.25, 5.55 + idx * 0.25, ease.out);
      l.setAttribute('x2', String(mezcla(-174, 170, qt).toFixed(1)));
    });

    o.anillo.poner(t, 5.42, { x: 360, y: 555, r0: 45, r1: 245, dur: 0.42, col: C_CASA.carmesi });
    o.fx.lineasImpacto(t / duracion, { inicio: 5.40 / duracion, duracion: 0.09, color: C_CASA.carmesi });
  },
});
