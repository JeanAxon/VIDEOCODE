import {
  tramo,
  ease,
  mezcla,
  componerEscenaCine,
  crearEscenarioCine,
  crearEscenarioSalaBanco,
  crearPersonajeCine,
  crearManosPOV,
  crearPropEstudio,
  crearGloboDialogo2D,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

// BEAT 14 — Si ya te bloquearon: POV guardando comprobante → Sala del Banco entregando prueba al agente (180° intacta)
export const beat14 = componerEscenaCine({
  numero: 14,
  anclas: ANCLAS,
  subtitulos: true,
  transicion: false,
  atmosfera: { emocion: 'cotidiano_calido', dof: 'heroe', rayosLuz: true },
  planos: [
    // PLANO 1 (POV guardando captura/comprobante del acuerdo)
    {
      id: 'pov_guardar_chat',
      tipo: 'POV',
      desde: 0.0,
      hasta: 4.5,
      camara: { modo: 'povPaso', zoom: [1.0, 1.14], pasos: 1.8, amplitud: 5, orig: [360, 560] },
      construir({ capas, paleta }) {
        const sala = crearEscenarioCine(capas, 'sala_casa', { hora: 'dia', emocion: 'cotidiano_calido', paleta, semilla: 141 });
        const doc = crearPropEstudio(capas.heroe, 'contrato_legal', { color: '#DCFCE7' });
        const globo = crearGloboDialogo2D(capas.frente, { x: 360, y: 365, texto: 'CHAT + RECIBO', color: '#15803D' });
        const manos = crearManosPOV(capas.frente, { manga: '#2D6CDF' });
        return { sala, doc, globo, manos };
      },
      render(o, t, p) {
        o.sala.actualizar(t, p);
        o.doc.poner({ x: 360, y: mezcla(585, 545, p), s: mezcla(1.18, 1.32, p), r: 0 });
        o.globo.actualizar?.(tramo(p, 0.12, 0.4, ease.back));
        o.manos.animar(t, { modo: 'caminar' });
      },
    },

    // PLANO 2 (PM Sala del banco): Protagonista (mirar: 1) entrega comprobante al Agente (mirar: -1)
    {
      id: 'pm_entrega_comprobante_banco',
      tipo: 'PM',
      desde: 4.5,
      hasta: 9.2,
      camara: { modo: 'dolly', zoom: [1.0, 1.14], y: [0, -14], orig: [360, 560] },
      construir({ capas }) {
        const sala = crearEscenarioSalaBanco(capas, { conCajeros: true, conPostesFila: false });
        const prota = crearPersonajeCine(capas.heroe, {
          id: 'b14_prota',
          x: 215,
          y: 835,
          escala: 1.2,
          mirar: 1,
          rol: 'casual',
          camisa: '#2D6CDF',
          pelo: '#231A16',
          expresionInicial: 'neutral',
        });
        const agente = crearPersonajeCine(capas.heroe, {
          id: 'b14_agente',
          x: 515,
          y: 835,
          escala: 1.2,
          mirar: -1,
          rol: 'ejecutivo',
          camisa: '#475569',
          corbata: '#1E293B',
          lentes: true,
          expresionInicial: 'neutral',
        });
        const doc = crearPropEstudio(capas.heroe, 'contrato_legal', { color: '#DCFCE7' });
        return { sala, prota, agente, doc };
      },
      render(o, t, p) {
        o.prota.poner({ x: mezcla(205, 238, p), y: 835, escala: 1.2 });
        o.prota.hablar(t, { intensidad: 0.75 });
        o.agente.poner({ x: mezcla(520, 495, p), y: 835, escala: 1.2 });
        o.agente.pensar(t);
        const qEntrega = tramo(p, 0.15, 0.78, ease.inOut);
        o.doc.poner({ x: mezcla(295, 425, qEntrega), y: 655 - Math.sin(qEntrega * Math.PI) * 28, s: 0.68, r: mezcla(-8, 6, qEntrega) });
      },
    },
  ],
});
