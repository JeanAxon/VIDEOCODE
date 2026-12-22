// Beat 06: Trampa opuesta — gastarlo te hunde el medidor de saldo en rojo negativo con ancla pesada.
import { tramo, ease, llegadaConPeso, respirarSutil, mezcla } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_TRAMPA,
  FUENTE_MONO,
  montarBeatPlanoSecuencia,
  poblarFondoTrampa,
  grupoPapel,
  ponerGrupo,
  svgEl,
  textoSvg,
  sombraPapel,
} from '../utileria/escenaTrampa.js';

export const beat06 = montarBeatPlanoSecuencia({
  numero: 6,
  anclas: ANCLAS,
  fondo: '#0D1526',
  titular: { texto: 'GASTARLO TAMPOCO TE SALVA', palabraAcento: 'TAMPOCO', colorAcento: C_TRAMPA.coral },
  bomba: { texto: 'SALDO EN NEGATIVO', fondo: C_TRAMPA.rojo, color: C_TRAMPA.blanco },
  construir({ capas }) {
    const fondo = poblarFondoTrampa(capas, 6, { semilla: 606 });

    // Termómetro/medidor vertical de saldo cayendo bajo cero
    const gMed = grupoPapel(capas.heroe, 360, 585);
    sombraPapel(gMed, -210, -180, 420, 360, 26, 10, 12);
    svgEl('rect', { x: -210, y: -180, width: 420, height: 360, rx: 26, fill: C_TRAMPA.chasis, stroke: C_TRAMPA.coral, 'stroke-width': 4 }, gMed);

    // Línea de $0
    svgEl('line', { x1: -170, y1: -10, x2: 170, y2: -10, stroke: C_TRAMPA.grisClaro, 'stroke-width': 3, 'stroke-dasharray': '10 8' }, gMed);
    textoSvg(gMed, '$0', { x: -145, y: -22, fs: 24, color: C_TRAMPA.grisClaro, peso: 900, fuente: FUENTE_MONO });

    // Barra dinámica de saldo
    const barra = svgEl('rect', { x: -65, y: -115, width: 130, height: 105, rx: 12, fill: C_TRAMPA.verde }, gMed);
    const txtNivel = textoSvg(gMed, '+$500', { x: 0, y: 158, fs: 44, color: C_TRAMPA.verdeClaro, peso: 900, fuente: FUENTE_MONO });

    // Ancla pesada tirando hacia abajo en capa frente
    const gAncla = grupoPapel(capas.frente, 535, 650);
    svgEl('circle', { cx: 0, cy: -52, r: 16, fill: 'none', stroke: C_TRAMPA.rojo, 'stroke-width': 7 }, gAncla);
    svgEl('line', { x1: 0, y1: -36, x2: 0, y2: 46, stroke: C_TRAMPA.rojo, 'stroke-width': 9, 'stroke-linecap': 'round' }, gAncla);
    svgEl('line', { x1: -32, y1: -14, x2: 32, y2: -14, stroke: C_TRAMPA.rojo, 'stroke-width': 8, 'stroke-linecap': 'round' }, gAncla);
    svgEl('path', { d: 'M -48 16 C -48 62, 48 62, 48 16', fill: 'none', stroke: C_TRAMPA.rojo, 'stroke-width': 10, 'stroke-linecap': 'round' }, gAncla);

    return { fondo, gMed, barra, txtNivel, gAncla };
  },
  render(o, t, { tBomba }) {
    o.fondo.actualizar(t);
    const pIn = tramo(t, 0.05, 0.45, llegadaConPeso);
    const pCaida = tramo(t, tBomba - 0.25, tBomba + 0.75, ease.inOut);

    ponerGrupo(o.gMed, { x: 360, y: 585 + respirarSutil(t, 2.2, 4), s: 0.92 + 0.08 * pIn, op: 1 });

    // La barra baja desde +120 arriba de y=-10 hasta -120 debajo de y=-10
    const val = Math.round(mezcla(500, -500, pCaida));
    if (val >= 0) {
      const h = Math.max(8, (val / 500) * 102);
      o.barra.setAttribute('y', (-10 - h).toFixed(1));
      o.barra.setAttribute('height', h.toFixed(1));
      o.barra.setAttribute('fill', C_TRAMPA.verde);
      o.txtNivel.textContent = `+$${val}`;
      o.txtNivel.setAttribute('fill', C_TRAMPA.verdeClaro);
    } else {
      const h = Math.max(8, (Math.abs(val) / 500) * 102);
      o.barra.setAttribute('y', '-10');
      o.barra.setAttribute('height', h.toFixed(1));
      o.barra.setAttribute('fill', C_TRAMPA.rojo);
      o.txtNivel.textContent = `-$${Math.abs(val)}`;
      o.txtNivel.setAttribute('fill', C_TRAMPA.rojo);
    }

    ponerGrupo(o.gAncla, {
      x: 545,
      y: mezcla(510, 685, pCaida) + Math.sin(t * 3.4) * 7,
      s: 0.95,
      r: Math.sin(t * 2.8) * 9,
      op: 1,
    });
  },
});
