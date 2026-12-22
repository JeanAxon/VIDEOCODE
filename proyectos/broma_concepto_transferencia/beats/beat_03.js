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

// BEAT 03 — El escáner invisible: programas automáticos revisan millones de conceptos
export const beat03 = componerEscenaCine({
  numero: 3,
  anclas: ANCLAS,
  subtitulos: true,
  transicion: false,
  atmosfera: { emocion: 'tecnico_preciso', dof: 'heroe', rayosLuz: true },
  planos: [
    // PLANO 1 (PG Oficina de seguridad): Analista frente al monitor del escenario
    {
      id: 'pg_oficina_seguridad',
      tipo: 'PG',
      desde: 0.0,
      hasta: 4.5,
      camara: { modo: 'tracking', zoom: [1.0, 1.12], x: [-16, 18], orig: [360, 560] },
      construir({ capas, paleta }) {
        const oficina = crearEscenarioCine(capas, 'oficina_escritorio', { hora: 'dia', emocion: 'tecnico_preciso', paleta, semilla: 31 });
        const analista = crearPersonajeCine(capas.heroe, {
          id: 'b3_analista',
          x: 235,
          y: 825,
          escala: 1.18,
          mirar: 1,
          rol: 'ejecutivo',
          camisa: '#475569',
          corbata: '#1E293B',
          lentes: true,
          expresionInicial: 'neutral',
        });
        const reloj = crearPropEstudio(capas.medio, 'reloj_pared', { color: '#334155' });
        return { oficina, analista, reloj };
      },
      render(o, t, p) {
        o.oficina.actualizar(t, p);
        o.analista.poner({ x: mezcla(225, 255, p), y: 825, escala: 1.18 });
        o.analista.pensar(t);
        o.reloj.poner({ x: 525, y: 365, s: 0.78 });
        o.reloj.fijarMinutos?.(t * 25);
      },
    },

    // PLANO 2 (PD Escáner sobre comprobante/documento): línea láser roja escaneando el concepto
    {
      id: 'pd_escaner_palabras',
      tipo: 'PD',
      desde: 4.5,
      hasta: 9.25,
      camara: { modo: 'holandes', zoom: [1.02, 1.14], angulo: [-1.8, 1.8], orig: [360, 560] },
      construir({ capas, paleta }) {
        const oficina = crearEscenarioCine(capas, 'oficina_escritorio', { hora: 'tarde', emocion: 'tecnico_preciso', paleta, semilla: 32 });
        const doc = crearPropEstudio(capas.heroe, 'contrato_legal', { color: '#F8FAFC' });
        const globo = crearGloboDialogo2D(capas.frente, { x: 360, y: 350, texto: 'ESCANEO', color: '#0284C7' });
        const trazo = crearTrazoAnimado(capas.frente, {
          tipo: 'subrayado',
          x1: 230,
          y1: 580,
          x2: 490,
          y2: 580,
          color: '#EF4444',
          grosor: 10,
        });
        return { oficina, doc, globo, trazo };
      },
      render(o, t, p) {
        o.oficina.actualizar(t, p);
        o.doc.poner({ x: 360, y: 565, s: mezcla(1.32, 1.46, p), r: 0 });
        o.globo.actualizar?.(tramo(p, 0.1, 0.38, ease.back));
        o.trazo.actualizar?.(tramo(p, 0.18, 0.85, ease.inOut));
      },
    },
  ],
});
