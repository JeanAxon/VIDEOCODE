import {
  tramo,
  ease,
  mezcla,
  componerEscenaCine,
  crearEscenarioCine,
  crearPersonajeCine,
  crearPropEstudio,
  crearGloboDialogo2D,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

// BEAT 09 — Días o semanas y facturas: raccord de la pila de expedientes + reloj acelerado + pruebas de origen
export const beat09 = componerEscenaCine({
  numero: 9,
  anclas: ANCLAS,
  subtitulos: true,
  transicion: false,
  atmosfera: { emocion: 'tension_urbana', dof: 'heroe', rayosLuz: true },
  planos: [
    // PLANO 1 (PM Continuidad desde Beat 08): el reloj acelera días/semanas mientras los expedientes siguen ahí
    {
      id: 'pm_semanas_reloj',
      tipo: 'PM',
      desde: 0.0,
      hasta: 4.3,
      camara: { modo: 'dollyZoom', zoom: [1.0, 1.18], orig: [360, 540] },
      construir({ capas, paleta }) {
        const oficina = crearEscenarioCine(capas, 'oficina_escritorio', { hora: 'tarde', emocion: 'tension_urbana', paleta, semilla: 91 });
        const reloj = crearPropEstudio(capas.heroe, 'reloj_pared', { color: '#DC2626' });
        const docBase = crearPropEstudio(capas.medio, 'contrato_legal', { color: '#FCA5A5' });
        const globo = crearGloboDialogo2D(capas.frente, { x: 360, y: 345, texto: 'SEMANAS', color: '#DC2626' });
        return { oficina, reloj, docBase, globo };
      },
      render(o, t, p) {
        o.oficina.actualizar(t, p);
        o.reloj.poner({ x: 360, y: 525, s: mezcla(1.18, 1.38, p) });
        o.reloj.fijarMinutos?.(t * 280);
        o.docBase.poner({ x: 364, y: 745, s: 0.78, r: 2 });
        o.globo.actualizar?.(tramo(p, 0.2, 0.5, ease.back));
      },
    },

    // PLANO 2 (PM Protagonista frustrado rodeado de facturas y recibos): regla de tercios
    {
      id: 'pm_facturas_origen',
      tipo: 'PM',
      desde: 4.3,
      hasta: 8.55,
      camara: { modo: 'dolly', zoom: [1.02, 1.14], y: [0, -14], orig: [360, 560] },
      construir({ capas, paleta }) {
        const sala = crearEscenarioCine(capas, 'sala_casa', { hora: 'tarde', emocion: 'tension_urbana', paleta, semilla: 92 });
        const prota = crearPersonajeCine(capas.heroe, {
          id: 'b9_prota',
          x: 215,
          y: 845,
          escala: 1.32,
          mirar: 1,
          rol: 'casual',
          camisa: '#2D6CDF',
          pelo: '#231A16',
          expresionInicial: 'molesto',
        });
        const fac1 = crearPropEstudio(capas.heroe, 'contrato_legal', { color: '#FEF9C3' });
        const fac2 = crearPropEstudio(capas.heroe, 'contrato_legal', { color: '#E0F2FE' });
        const fac3 = crearPropEstudio(capas.heroe, 'billetera_monedas', { color: '#94A3B8' });
        return { sala, prota, fac1, fac2, fac3 };
      },
      render(o, t, p) {
        o.sala.actualizar(t, p);
        o.prota.poner({ x: mezcla(210, 224, p), y: 845, escala: 1.32 });
        o.prota.frustrarse(t);
        const q1 = tramo(p, 0.08, 0.4, ease.out);
        const q2 = tramo(p, 0.28, 0.62, ease.out);
        o.fac1.poner({ x: 475, y: mezcla(420, 540, q1), s: 0.82, r: -8, op: q1 });
        o.fac2.poner({ x: 520, y: mezcla(460, 620, q2), s: 0.82, r: 7, op: q2 });
        o.fac3.poner({ x: 465, y: 735 + Math.sin(t * 2) * 4, s: 0.82, r: -4 });
      },
    },
  ],
});
