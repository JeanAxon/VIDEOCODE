import {
  tramo,
  ease,
  mezcla,
  componerEscenaCine,
  crearEscenarioCine,
  crearPersonajeCine,
  crearPropEstudio,
  crearTrazoAnimado,
  crearGloboDialogo2D,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

// BEAT 12 — Símbolos raros y vacío: ???### tampoco sirve como comprobante real
export const beat12 = componerEscenaCine({
  numero: 12,
  anclas: ANCLAS,
  subtitulos: true,
  transicion: false,
  atmosfera: { emocion: 'revelacion_editorial', dof: 'heroe', rayosLuz: true },
  planos: [
    // PLANO 1 (PD Comprobante con símbolos raros y tachón)
    {
      id: 'pd_simbolos_raros',
      tipo: 'PD',
      desde: 0.0,
      hasta: 4.8,
      camara: { modo: 'holandes', zoom: [1.0, 1.14], angulo: [-1.8, 1.8], orig: [360, 560] },
      construir({ capas, paleta }) {
        const sala = crearEscenarioCine(capas, 'sala_casa', { hora: 'dia', emocion: 'revelacion_editorial', paleta, semilla: 121 });
        const doc = crearPropEstudio(capas.heroe, 'contrato_legal', { color: '#FEF3C7' });
        const globo = crearGloboDialogo2D(capas.frente, { x: 360, y: 365, texto: '??? ###', color: '#B45309' });
        const tachon = crearTrazoAnimado(capas.frente, {
          tipo: 'tachon',
          x1: 245,
          y1: 500,
          x2: 475,
          y2: 650,
          color: '#EF4444',
          grosor: 11,
        });
        return { sala, doc, globo, tachon };
      },
      render(o, t, p) {
        o.sala.actualizar(t, p);
        o.doc.poner({ x: 360, y: 575, s: mezcla(1.26, 1.38, p), r: 0 });
        o.globo.actualizar?.(tramo(p, 0.08, 0.35, ease.back));
        o.tachon.actualizar?.(tramo(p, 0.35, 0.82, ease.out));
      },
    },

    // PLANO 2 (PM Comprobante sin respaldo): protagonista mirando documento que no aclara el pago
    {
      id: 'pm_comprobante_dudoso',
      tipo: 'PM',
      desde: 4.8,
      hasta: 9.8,
      camara: { modo: 'dolly', zoom: [1.02, 1.14], y: [0, -14], orig: [360, 560] },
      construir({ capas, paleta }) {
        const oficina = crearEscenarioCine(capas, 'oficina_escritorio', { hora: 'dia', emocion: 'revelacion_editorial', paleta, semilla: 122 });
        const prota = crearPersonajeCine(capas.heroe, {
          id: 'b12_prota',
          x: 215,
          y: 840,
          escala: 1.26,
          mirar: 1,
          rol: 'casual',
          camisa: '#2D6CDF',
          pelo: '#231A16',
          expresionInicial: 'incomodo',
        });
        const doc = crearPropEstudio(capas.heroe, 'contrato_legal', { color: '#F1F5F9' });
        const circulo = crearTrazoAnimado(capas.frente, {
          tipo: 'circulo',
          cx: 485,
          cy: 565,
          rx: 105,
          ry: 120,
          color: '#F59E0B',
          grosor: 8,
        });
        return { oficina, prota, doc, circulo };
      },
      render(o, t, p) {
        o.oficina.actualizar(t, p);
        o.prota.poner({ x: mezcla(210, 224, p), y: 840, escala: 1.26 });
        o.prota.pensar(t);
        o.doc.poner({ x: 485, y: 565 + Math.sin(t * 2.2) * 5, s: 1.15, r: -3 });
        o.circulo.actualizar?.(tramo(p, 0.2, 0.78, ease.out));
      },
    },
  ],
});
