// Beat 04: Metáfora del triángulo de estafa — Cuenta robada -> Tu cuenta (puente) -> Estafador.
import { tramo, ease, llegadaConPeso, respirarSutil, mezcla } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_TRAMPA,
  montarBeatPlanoSecuencia,
  poblarFondoTrampa,
  grupoPapel,
  ponerGrupo,
  svgEl,
  textoSvg,
  dibujarBovedaBanco,
  dibujarBillete,
} from '../utileria/escenaTrampa.js';

export const beat04 = montarBeatPlanoSecuencia({
  numero: 4,
  anclas: ANCLAS,
  fondo: C_TRAMPA.azulFondo,
  titular: { texto: 'EL TRIÁNGULO OCULTO', palabraAcento: 'TRIÁNGULO', colorAcento: C_TRAMPA.cian },
  bomba: { texto: 'ERES EL PUENTE', fondo: C_TRAMPA.cian, color: C_TRAMPA.negro },
  construir({ capas }) {
    const fondo = poblarFondoTrampa(capas, 4, { semilla: 404 });

    // Líneas del triángulo en capa medio
    const gTri = grupoPapel(capas.medio, 360, 585);
    const l1 = svgEl('line', { x1: -185, y1: -110, x2: 0, y2: 145, stroke: C_TRAMPA.cian, 'stroke-width': 7, 'stroke-dasharray': '14 10' }, gTri);
    const l2 = svgEl('line', { x1: 0, y1: 145, x2: 185, y2: -110, stroke: C_TRAMPA.rojo, 'stroke-width': 7, 'stroke-dasharray': '14 10' }, gTri);
    const l3 = svgEl('line', { x1: 185, y1: -110, x2: -185, y2: -110, stroke: 'rgba(255,255,255,0.22)', 'stroke-width': 4, 'stroke-dasharray': '8 8' }, gTri);

    // Vértice 1: Cuenta robada (arriba-izq)
    const gRobada = grupoPapel(capas.heroe, 175, 475);
    dibujarBovedaBanco(gRobada, { etiqueta: 'ROBADA', color: C_TRAMPA.ambar, escala: 0.85 });

    // Vértice 2: Tu cuenta (abajo-centro, puente iluminado)
    const gTuya = grupoPapel(capas.heroe, 360, 725);
    dibujarBovedaBanco(gTuya, { etiqueta: 'TU CUENTA', color: C_TRAMPA.cian, escala: 0.96 });

    // Vértice 3: Estafador (arriba-der)
    const gEstaf = grupoPapel(capas.heroe, 545, 475);
    svgEl('circle', { cx: 0, cy: 0, r: 74, fill: '#2B111A', stroke: C_TRAMPA.rojo, 'stroke-width': 5 }, gEstaf);
    svgEl('circle', { cx: 0, cy: -18, r: 24, fill: C_TRAMPA.rojoClaro }, gEstaf);
    svgEl('path', { d: 'M -40 36 C -40 4, 40 4, 40 36 Z', fill: C_TRAMPA.rojoClaro }, gEstaf);
    textoSvg(gEstaf, 'ESTAFADOR', { x: 0, y: 98, fs: 22, color: C_TRAMPA.rojoClaro, peso: 900 });

    // Billete circulando en capa frente
    const gFlujo = grupoPapel(capas.frente, 175, 475);
    dibujarBillete(gFlujo, { monto: '$500', color: C_TRAMPA.verde, ancho: 108, alto: 54 });

    return { fondo, l1, l2, l3, gRobada, gTuya, gEstaf, gFlujo };
  },
  render(o, t, { tBomba }) {
    o.fondo.actualizar(t);
    const pIn = tramo(t, 0.05, 0.5, llegadaConPeso);
    const resp = respirarSutil(t, 2.4, 5);

    ponerGrupo(o.gRobada, { x: 175, y: 475 + resp, s: 0.9 + 0.1 * pIn, op: 1 });
    ponerGrupo(o.gTuya, { x: 360, y: 725 - resp * 0.7, s: 0.95 + (t >= tBomba ? 0.08 : 0) + Math.sin(t * 4) * 0.02, op: 1 });
    ponerGrupo(o.gEstaf, { x: 545, y: 475 + resp, s: 0.9 + 0.1 * pIn, op: 1 });

    o.l1.setAttribute('stroke-dashoffset', (-t * 58).toFixed(1));
    o.l2.setAttribute('stroke-dashoffset', (-t * 58).toFixed(1));

    // Recorrido continuo en dos tramos: robada -> tuya -> estafador
    const ciclo = (t * 0.52) % 1;
    let fx;
    let fy;
    if (ciclo < 0.5) {
      const u = ease.inOut(ciclo * 2);
      fx = mezcla(175, 360, u);
      fy = mezcla(475, 725, u);
    } else {
      const u = ease.inOut((ciclo - 0.5) * 2);
      fx = mezcla(360, 545, u);
      fy = mezcla(725, 475, u);
    }
    ponerGrupo(o.gFlujo, { x: fx, y: fy, s: 0.92, r: Math.sin(t * 5) * 8, op: 1 });
  },
});
