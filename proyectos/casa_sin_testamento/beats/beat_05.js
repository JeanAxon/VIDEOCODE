// beat_05 — «UN SOLO NO FRENA TODO» · Acto 2.
// 3 micro-escenas llenas de acción física:
// 0.0–2.8 s ("todos mandan sobre el mismo techo"): techo gigante con 4 flechas tirando a 4 rumbos, tambaleándose.
// 2.8–5.1 s ("si cuatro hermanos quieren vender"): 3 hermanos verdes empujan la casa sobre ruedas con líneas de velocidad.
// 5.1–7.9 s ("uno solo dice que no, nadie mueve un ladrillo"): hermano rojo cae con muro de ladrillo y candado, chocan en seco.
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

function armarTechoCaos(padre) {
  const g = grupoPapel(padre, 360, 595);
  // Techo enorme
  const gTecho = svgEl('g', {}, g);
  svgEl('polygon', { points: '-215,58 0,-128 215,58', fill: C_CASA.terracota, stroke: C_CASA.tinta, 'stroke-width': 8, 'stroke-linejoin': 'round' }, gTecho);
  svgEl('rect', { x: -175, y: 58, width: 350, height: 34, rx: 10, fill: C_CASA.papel, stroke: C_CASA.tinta, 'stroke-width': 6 }, gTecho);
  textoSvg(gTecho, 'MISMO TECHO', { x: 0, y: 26, fs: 32, color: C_CASA.blanco });

  // 4 flechas grandes apuntando en 4 direcciones opuestas
  const flechas = [
    [-230, -20, -180, C_CASA.azul],
    [230, -20, 0, C_CASA.verde],
    [0, -172, -90, C_CASA.ambar],
    [0, 146, 90, C_CASA.rojo],
  ];
  for (const [fx, fy, rot, col] of flechas) {
    const fl = svgEl('g', { transform: `translate(${fx}, ${fy}) rotate(${rot})` }, g);
    svgEl('polygon', { points: '-36,-16 8,-16 8,-34 46,0 8,34 8,16 -36,16', fill: col, stroke: C_CASA.tinta, 'stroke-width': 5, 'stroke-linejoin': 'round' }, fl);
  }
  return { g, gTecho };
}

function armarTrenEmpuje(padre) {
  const g = grupoPapel(padre, 360, 625);
  // Pista
  svgEl('rect', { x: -310, y: 112, width: 620, height: 26, rx: 12, fill: C_CASA.azul, stroke: C_CASA.tinta, 'stroke-width': 5.5 }, g);

  // Grupo móvil (3 hermanos + casa con ruedas)
  const gMovil = svgEl('g', {}, g);
  // 3 hermanos empujando detrás
  dibujarPersonaBusto(gMovil, { x: -245, y: 42, s: 0.85, camisa: C_CASA.verde, expresion: 'feliz' });
  dibujarPersonaBusto(gMovil, { x: -180, y: 42, s: 0.85, camisa: C_CASA.verde, expresion: 'feliz' });
  dibujarPersonaBusto(gMovil, { x: -115, y: 42, s: 0.85, camisa: C_CASA.verde, expresion: 'feliz' });
  // Casa sobre plataforma con ruedas
  const gMiniCasa = svgEl('g', { transform: 'translate(22, -2) scale(0.76)' }, gMovil);
  dibujarCasaBase(gMiniCasa, { colorTecho: C_CASA.terracota, colorFachada: C_CASA.papel, conChimenea: false });
  svgEl('rect', { x: -72, y: 80, width: 144, height: 18, rx: 8, fill: C_CASA.verde, stroke: C_CASA.tinta, 'stroke-width': 4.5 }, gMovil);
  svgEl('circle', { cx: -44, cy: 102, r: 16, fill: C_CASA.grisClaro, stroke: C_CASA.tinta, 'stroke-width': 5 }, gMovil);
  svgEl('circle', { cx: 44, cy: 102, r: 16, fill: C_CASA.grisClaro, stroke: C_CASA.tinta, 'stroke-width': 5 }, gMovil);
  // Letrero VENDER ->
  svgEl('rect', { x: -74, y: -136, width: 192, height: 48, rx: 12, fill: C_CASA.verde, stroke: C_CASA.tinta, 'stroke-width': 5 }, gMovil);
  textoSvg(gMovil, 'VENDER →', { x: 22, y: -102, fs: 25, color: C_CASA.blanco });

  // Muro de ladrillo rojo + hermano enojado diciendo NO
  const gMuro = svgEl('g', { transform: 'translate(205, -24)' }, g);
  sombraPapel(gMuro, -68, -124, 136, 260, 14, 6, 8);
  svgEl('rect', { x: -68, y: -124, width: 136, height: 260, rx: 14, fill: C_CASA.rojo, stroke: C_CASA.tinta, 'stroke-width': 6.5 }, gMuro);
  // Líneas de ladrillo
  for (let ly = -82; ly <= 104; ly += 46) {
    svgEl('line', { x1: -66, y1: ly, x2: 66, y2: ly, stroke: C_CASA.tinta, 'stroke-width': 4 }, gMuro);
  }
  textoSvg(gMuro, 'NO', { x: 0, y: 18, fs: 56, color: C_CASA.blanco });
  dibujarPersonaBusto(gMuro, { x: 0, y: -158, s: 0.92, camisa: C_CASA.rojo, expresion: 'enojado' });

  // 3 ladrillos sueltos que salen disparados en el choque
  const ladrillos = [];
  for (let i = 0; i < 3; i += 1) {
    const l = svgEl('rect', { x: -24, y: -12, width: 48, height: 24, rx: 4, fill: C_CASA.rojo, stroke: C_CASA.tinta, 'stroke-width': 4 }, g);
    ladrillos.push(l);
  }

  return { g, gMovil, gMuro, ladrillos };
}

export const beat05 = montarBeatPlanoSecuencia({
  numero: 5,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[5].fondo,
  velos: { color: C_CASA.azulFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'UN SOLO NO FRENA TODO',
    palabraAcento: 'NO',
    colorAcento: C_CASA.rojo,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
  },
  bomba: {
    texto: 'TODO PARADO',
    fondo: C_CASA.rojo,
    color: C_CASA.blanco,
  },
  transicion: transicionBeatNumero(5),
  camara(t) {
    return {
      zoom: [1.0, 1.06],
      punch: [
        { t: 3.38, amp: 0.05 },
        { t: 5.62, amp: 0.10 },
      ],
      sacudidas: [[5.62, 0.22, 12]],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCasa(capas, 5, { semilla: 105 });
    const techo = armarTechoCaos(capas.heroe);
    const tren = armarTrenEmpuje(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C_CASA.rojo, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, techo, tren, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);

    // SUB-ESCENA 1 (0.0 -> 2.85 s): Techo gigante tambaleándose por 4 flechas
    const q1Out = tramo(t, 2.68, 3.00, ease.in);
    const q1In = llegadaConPeso(tramo(t, 0.05, 0.58, ease.lineal), 0.12);
    ponerGrupo(o.techo.g, {
      x: 360,
      y: mezcla(600, 320, q1Out),
      s: mezcla(0.84, 1.0, q1In),
      op: 1 - q1Out,
    });
    const wob = Math.sin(t * 7.5) * 10;
    o.techo.gTecho.setAttribute('transform', `rotate(${wob.toFixed(1)})`);

    // SUB-ESCENA 2 & 3 (2.9 -> 7.9 s): 3 hermanos empujando la casa + choque contra muro NO en 5.62 s
    const q2In = llegadaConPeso(tramo(t, 2.90, 3.35, ease.lineal), 0.12);
    ponerGrupo(o.tren.g, {
      x: 360,
      y: mezcla(860, 625, q2In),
      op: tramo(t, 2.90, 3.08, ease.out),
    });

    // Empuje hacia la derecha hasta el choque en 5.62 s, luego rebote/squash
    const qAv = tramo(t, 3.05, 5.55, ease.in);
    const tChoque = 5.62;
    const reb = t > tChoque ? Math.sin((t - tChoque) * 8.5) * 14 * Math.exp(-(t - tChoque) * 1.4) : 0;
    const empujeC = t > tChoque + 0.6 ? Math.max(0, Math.sin((t - tChoque) * 4.5)) * 10 : 0;
    const xMovil = mezcla(-135, 2, qAv) - Math.abs(reb) + empujeC;
    const sx = t > tChoque && t < tChoque + 0.25 ? 0.90 : 1.0;
    o.tren.gMovil.setAttribute('transform', `translate(${xMovil.toFixed(1)}, 0) scale(${sx.toFixed(3)}, ${(2 - sx).toFixed(3)})`);

    // Muro rojo cae con peso en 5.25 -> 5.62 s
    const qMuro = llegadaConPeso(tramo(t, 5.18, 5.58, ease.lineal), 0.14);
    const vibM = t > tChoque ? Math.sin((t - tChoque) * 24) * 6 * Math.exp(-(t - tChoque) * 3.5) : 0;
    o.tren.gMuro.setAttribute('transform', `translate(${(205 + vibM).toFixed(1)}, ${mezcla(-440, -24, qMuro).toFixed(1)})`);
    o.tren.gMuro.style.opacity = String(tramo(t, 5.18, 5.32, ease.out));

    // Ladrillos volando tras el impacto (5.62 -> 7.9 s)
    const qLad = tramo(t, tChoque, tChoque + 1.1, ease.out);
    const opLad = tramo(t, tChoque, tChoque + 0.08, ease.out) * (1 - tramo(t, tChoque + 1.4, tChoque + 2.0, ease.out));
    const dirs = [[-130, -180], [40, -220], [-65, -245]];
    o.tren.ladrillos.forEach((l, i) => {
      const [dx, dy] = dirs[i];
      const lx = 135 + dx * qLad;
      const ly = -30 + dy * qLad + 170 * qLad * qLad;
      l.setAttribute('transform', `translate(${lx.toFixed(1)}, ${ly.toFixed(1)}) rotate(${(qLad * 280 * (i % 2 === 0 ? -1 : 1)).toFixed(1)})`);
      l.style.opacity = String(opLad);
    });

    o.anillo.poner(t, tChoque, { x: 495, y: 615, r0: 45, r1: 255, dur: 0.45, col: C_CASA.rojo });
    o.fx.lineasImpacto(t / duracion, { inicio: (tChoque - 0.03) / duracion, duracion: 0.10, color: C_CASA.rojo });
  },
});
