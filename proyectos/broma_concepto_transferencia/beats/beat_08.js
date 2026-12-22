import {
  tramo,
  ease,
  mezcla,
  componerEscenaCine,
  crearEscenarioCine,
  crearPersonajeCine,
  crearPropEstudio,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

// BEAT 08 — Quién revisa tu caso: oficina saturada de expedientes + reloj (raccord directo hacia Beat 09)
export const beat08 = componerEscenaCine({
  numero: 8,
  anclas: ANCLAS,
  subtitulos: true,
  transicion: false,
  atmosfera: { emocion: 'tecnico_preciso', dof: 'heroe', rayosLuz: true },
  planos: [
    // PLANO 1 (PG Reveal vertical): oficina interna con pila creciente de expedientes
    {
      id: 'pg_fila_expedientes',
      tipo: 'PG',
      desde: 0.0,
      hasta: 4.4,
      camara: { modo: 'revealVertical', zoom: [1.0, 1.12], y: [-24, 10], orig: [360, 560] },
      construir({ capas, paleta }) {
        const oficina = crearEscenarioCine(capas, 'oficina_escritorio', { hora: 'dia', emocion: 'tecnico_preciso', paleta, semilla: 81 });
        const analista = crearPersonajeCine(capas.medio, {
          id: 'b8_analista',
          x: 205,
          y: 830,
          escala: 1.12,
          mirar: 1,
          rol: 'ejecutivo',
          camisa: '#475569',
          corbata: '#1E293B',
          lentes: true,
          expresionInicial: 'incomodo',
        });
        const reloj = crearPropEstudio(capas.medio, 'reloj_pared', { color: '#334155' });
        const doc1 = crearPropEstudio(capas.heroe, 'contrato_legal', { color: '#E2E8F0' });
        const doc2 = crearPropEstudio(capas.heroe, 'contrato_legal', { color: '#CBD5E1' });
        const doc3 = crearPropEstudio(capas.heroe, 'contrato_legal', { color: '#FEF3C7' });
        return { oficina, analista, reloj, doc1, doc2, doc3 };
      },
      render(o, t, p) {
        o.oficina.actualizar(t, p);
        o.analista.poner({ x: 205, y: 830, escala: 1.12 });
        o.analista.pensar(t);
        o.reloj.poner({ x: 525, y: 350, s: 0.82 });
        o.reloj.fijarMinutos?.(t * 45);

        const q1 = tramo(p, 0.05, 0.35, ease.out);
        const q2 = tramo(p, 0.28, 0.6, ease.out);
        const q3 = tramo(p, 0.52, 0.85, ease.out);
        o.doc1.poner({ x: 475, y: mezcla(440, 710, q1), s: 0.72, r: -6, op: q1 });
        o.doc2.poner({ x: 495, y: mezcla(400, 665, q2), s: 0.72, r: 5, op: q2 });
        o.doc3.poner({ x: 480, y: mezcla(360, 620, q3), s: 0.74, r: -3, op: q3 });
      },
    },

    // PLANO 2 (PM Dolly-in continuo): los 3 expedientes PERMANECEN y llega el tuyo encima de la pila
    {
      id: 'pm_tu_caso_pila',
      tipo: 'PM',
      desde: 4.4,
      hasta: 8.8,
      camara: { modo: 'dolly', zoom: [1.04, 1.18], y: [0, -14], orig: [360, 560] },
      construir({ capas, paleta }) {
        const oficina = crearEscenarioCine(capas, 'oficina_escritorio', { hora: 'tarde', emocion: 'tecnico_preciso', paleta, semilla: 82 });
        const reloj = crearPropEstudio(capas.medio, 'reloj_pared', { color: '#334155' });
        const doc1 = crearPropEstudio(capas.heroe, 'contrato_legal', { color: '#E2E8F0' });
        const doc2 = crearPropEstudio(capas.heroe, 'contrato_legal', { color: '#CBD5E1' });
        const doc3 = crearPropEstudio(capas.heroe, 'contrato_legal', { color: '#FEF3C7' });
        const docTuyo = crearPropEstudio(capas.heroe, 'contrato_legal', { color: '#FCA5A5' });
        return { oficina, reloj, doc1, doc2, doc3, docTuyo };
      },
      render(o, t, p) {
        o.oficina.actualizar(t, p);
        o.reloj.poner({ x: 525, y: 350, s: 0.86 });
        o.reloj.fijarMinutos?.(180 + t * 90);
        // Permanencia de los 3 expedientes + caída del expediente rojo tuyo
        o.doc1.poner({ x: 350, y: 725, s: 0.85, r: -5 });
        o.doc2.poner({ x: 372, y: 675, s: 0.85, r: 4 });
        o.doc3.poner({ x: 356, y: 625, s: 0.85, r: -3 });
        const qCae = tramo(p, 0.12, 0.55, ease.rebote);
        o.docTuyo.poner({ x: 364, y: mezcla(320, 565, qCae), s: 0.92, r: mezcla(-14, 2, qCae), op: tramo(p, 0.05, 0.2) });
      },
    },
  ],
});
