// Beat 10: Incluso en error honesto — dos bancos conectados por canal institucional sin intermediarios.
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

export const beat10 = montarBeatPlanoSecuencia({
  numero: 10,
  anclas: ANCLAS,
  fondo: '#0C1628',
  titular: { texto: 'AUN SI FUE ERROR HONESTO', palabraAcento: 'HONESTO', colorAcento: C_TRAMPA.cian },
  bomba: { texto: 'RECLAMO ENTRE BANCOS', fondo: C_TRAMPA.cian, color: C_TRAMPA.negro },
  construir({ capas }) {
    const fondo = poblarFondoTrampa(capas, 10, { semilla: 1010 });

    // Puente institucional entre Banco A y Banco B
    const gPuente = grupoPapel(capas.medio, 360, 585);
    const arco = svgEl('path', {
      d: 'M -180 20 C -120 -150, 120 -150, 180 20',
      fill: 'none',
      stroke: C_TRAMPA.cian,
      'stroke-width': 10,
      'stroke-dasharray': '16 10',
      'stroke-linecap': 'round',
    }, gPuente);
    textoSvg(gPuente, 'CANAL OFICIAL', { x: 0, y: -128, fs: 24, color: C_TRAMPA.cianClaro, peso: 900 });

    const gBancoA = grupoPapel(capas.heroe, 175, 650);
    dibujarBovedaBanco(gBancoA, { etiqueta: 'SU BANCO', color: C_TRAMPA.cian, escala: 0.92 });

    const gBancoB = grupoPapel(capas.heroe, 545, 650);
    dibujarBovedaBanco(gBancoB, { etiqueta: 'TU BANCO', color: C_TRAMPA.verde, escala: 0.92 });

    // Billete viajando por el arco institucional
    const gViaje = grupoPapel(capas.frente, 360, 490);
    dibujarBillete(gViaje, { monto: '$500', color: C_TRAMPA.cian, ancho: 112, alto: 56 });

    return { fondo, arco, gBancoA, gBancoB, gViaje };
  },
  render(o, t) {
    o.fondo.actualizar(t);
    const pIn = tramo(t, 0.05, 0.48, llegadaConPeso);
    const resp = respirarSutil(t, 2.3, 4);

    ponerGrupo(o.gBancoA, { x: 175, y: 650 + resp, s: 0.92 + 0.08 * pIn, op: 1 });
    ponerGrupo(o.gBancoB, { x: 545, y: 650 - resp, s: 0.92 + 0.08 * pIn, op: 1 });
    o.arco.setAttribute('stroke-dashoffset', (t * 62).toFixed(1));

    // Trayectoria parabólica desde Tu Banco (der) hacia Su Banco (izq)
    const u = ease.inOut((t * 0.42) % 1);
    const x = mezcla(535, 185, u);
    const y = 605 - Math.sin(u * Math.PI) * 140;
    ponerGrupo(o.gViaje, { x, y, s: 0.94, r: Math.cos(u * Math.PI) * 14, op: 1 });
  },
});
