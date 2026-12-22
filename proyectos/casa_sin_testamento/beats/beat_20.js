// beat_20 — «RESTO DE LATAM» · Acto 5 · DISPARADOR DE COMENTARIOS POR PAÍS (Modo Oscuro Índigo Stupy Doo).
// 0.0–4.3 s ("resto de Latinoamérica las reglas y costos cambian por país"): mosaico de países + etiqueta ¿Y EN TU PAÍS?.
// 4.3–8.4 s ("Revisa con un notario local qué opción protege mejor a tus padres"): notaría iluminada + escudo sobre padres.
import {
  ease,
  tramo,
  mezcla,
  llegadaConPeso,
  crearAnillo,
} from '@libreria/papel2d/index.js';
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

function armarMosaicoLatam(padre) {
  const g = grupoPapel(padre, 360, 595);
  const paises = [
    [-145, -108, 'COLOMBIA', C_CASA.oro],
    [145, -108, 'ECUADOR', C_CASA.azulMapa],
    [-145, -12, 'PERÚ', C_CASA.rojo],
    [145, -12, 'ARGENTINA', '#38BDF8'],
    [-145, 84, 'CHILE', C_CASA.terracota],
    [145, 84, '¿TU PAÍS?', C_CASA.verde],
  ];
  const fichas = [];
  for (const [x, y, txt, col] of paises) {
    const fg = svgEl('g', { transform: `translate(${x}, ${y})` }, g);
    sombraPapel(fg, -128, -36, 256, 72, 16, 5, 7);
    svgEl('rect', { x: -128, y: -36, width: 256, height: 72, rx: 16, fill: col, stroke: C_CASA.tinta, 'stroke-width': 5.5 }, fg);
    textoSvg(fg, txt, { x: 0, y: 11, fs: 26, color: col === C_CASA.oro ? C_CASA.tinta : C_CASA.blanco });
    fichas.push({ el: fg, x, y });
  }
  return { g, fichas };
}

function armarNotarioLocal(padre) {
  const g = grupoPapel(padre, 360, 595);
  sombraPapel(g, -252, -164, 504, 328, 24, 8, 10);
  svgEl('rect', { x: -252, y: -164, width: 504, height: 328, rx: 24, fill: C_CASA.papel, stroke: C_CASA.verde, 'stroke-width': 7 }, g);
  svgEl('rect', { x: -222, y: -136, width: 444, height: 56, rx: 12, fill: C_CASA.tinta }, g);
  textoSvg(g, 'NOTARIO LOCAL', { x: 0, y: -98, fs: 28, color: C_CASA.oroClaro });

  dibujarPersonaBusto(g, { x: -120, y: 10, s: 1.08, camisa: C_CASA.azul, pelo: C_CASA.gris, expresion: 'feliz' });
  dibujarPersonaBusto(g, { x: 120, y: 10, s: 1.08, camisa: C_CASA.terracota, pelo: C_CASA.gris, expresion: 'feliz' });
  svgEl('circle', { cx: 0, cy: 10, r: 44, fill: C_CASA.verde, stroke: C_CASA.tinta, 'stroke-width': 5 }, g);
  textoSvg(g, 'OK', { x: 0, y: 26, fs: 46, color: C_CASA.blanco });

  svgEl('rect', { x: -206, y: 84, width: 412, height: 56, rx: 14, fill: C_CASA.verde, stroke: C_CASA.tinta, 'stroke-width': 4.5 }, g);
  textoSvg(g, 'PROTEGE A TUS PADRES', { x: 0, y: 121, fs: 26, color: C_CASA.blanco });
  return g;
}

export const beat20 = montarBeatPlanoSecuencia({
  numero: 20,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[20].fondo,
  velos: { color: C_CASA.arenaFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'RESTO DE LATAM',
    palabraAcento: 'LATAM',
    colorAcento: C_CASA.azulMapa,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
  },
  bomba: false,
  transicion: transicionBeatNumero(20),
  camara(t) {
    return {
      zoom: [1.0, 1.05],
      punch: [{ t: 5.08, amp: 0.07 }],
    };
  },
  construir({ capas }) {
    const amb = poblarFondoCasa(capas, 20, { semilla: 120 });
    const mosaico = armarMosaicoLatam(capas.heroe);
    const notario = armarNotarioLocal(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C_CASA.verde, grosor: 7 });
    return { amb, mosaico, notario, anillo };
  },
  render(o, t) {
    o.amb.animar(t);

    // SUB-ESCENA 1 (0.0 -> 4.35 s): Mosaico de países de Latinoamérica entrando escalonados
    const q1Out = tramo(t, 4.12, 4.45, ease.in);
    ponerGrupo(o.mosaico.g, { x: 360, y: 605, op: 1 - q1Out });
    o.mosaico.fichas.forEach((f, i) => {
      const q = llegadaConPeso(tramo(t, 0.15 + i * 0.32, 0.55 + i * 0.32, ease.lineal), 0.16);
      const pul = i === 5 ? 1 + 0.06 * Math.sin(t * 7) : 1;
      f.el.setAttribute('transform', `translate(${f.x}, ${f.y}) scale(${(mezcla(0.01, 1.0, q) * pul).toFixed(3)})`);
    });

    // SUB-ESCENA 2 (4.35 -> 8.37 s): Notario local protegiendo a tus padres
    const q2In = llegadaConPeso(tramo(t, 4.35, 4.88, ease.lineal), 0.14);
    ponerGrupo(o.notario, {
      x: 360,
      y: mezcla(860, 600, q2In) + Math.sin(t * 2.5) * 4,
      s: mezcla(0.75, 1.0, q2In),
      op: tramo(t, 4.35, 4.52, ease.out),
    });

    o.anillo.poner(t, 5.08, { x: 360, y: 610, r0: 45, r1: 245, dur: 0.42, col: C_CASA.verde });
  },
});
