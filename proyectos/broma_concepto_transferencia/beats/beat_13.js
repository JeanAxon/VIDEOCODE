import {
  tramo,
  ease,
  mezcla,
  componerEscenaCine,
  crearEscenarioCine,
  crearPersonajeCine,
  crearDestelloEstrella,
  crearGloboDialogo2D,
} from '@libreria/papel2d/index.js';
import { crearAppBancoCelular } from '../utileria/appBancoSVG.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

// BEAT 13 — Qué escribir siempre: giro a alivio_solucion, conceptos claros en verde
export const beat13 = componerEscenaCine({
  numero: 13,
  anclas: ANCLAS,
  subtitulos: true,
  transicion: false,
  atmosfera: { emocion: 'alivio_solucion', dof: 'heroe', rayosLuz: true },
  planos: [
    // PLANO 1 (PD Celular limpio en verde): Concepto claro "Cena con amigos"
    {
      id: 'pd_concepto_claro_1',
      tipo: 'PD',
      desde: 0.0,
      hasta: 4.0,
      camara: { modo: 'pushIn', zoom: [1.0, 1.14], y: [8, -10], orig: [360, 560] },
      construir({ capas, paleta }) {
        const sala = crearEscenarioCine(capas, 'sala_casa', { hora: 'dia', emocion: 'alivio_solucion', paleta, semilla: 131 });
        const cel = crearAppBancoCelular(capas.heroe, {
          estado: 'ok',
          encabezado: 'CONCEPTO CLARO',
          monto: '$45.00',
          concepto: '"Cena con amigos"',
          boton: 'TRANSFERENCIA OK',
        });
        const destello = crearDestelloEstrella(capas.frente, { x: 485, y: 420, color: '#22C55E' });
        return { sala, cel, destello };
      },
      render(o, t, p) {
        o.sala.actualizar(t, p);
        o.cel.poner({ x: 360, y: 545, s: mezcla(1.14, 1.24, p), r: mezcla(-2, 2, p) });
        o.destello.actualizar?.(t);
      },
    },

    // PLANO 2 (PM Protagonista confiado señalando ejemplos exactos): Renta / Reparación
    {
      id: 'pm_ejemplos_exactos',
      tipo: 'PM',
      desde: 4.0,
      hasta: 7.9,
      camara: { modo: 'dolly', zoom: [1.0, 1.14], y: [0, -14], orig: [360, 560] },
      construir({ capas, paleta }) {
        const sala = crearEscenarioCine(capas, 'sala_casa', { hora: 'dia', emocion: 'alivio_solucion', paleta, semilla: 132 });
        const prota = crearPersonajeCine(capas.heroe, {
          id: 'b13_prota',
          x: 215,
          y: 840,
          escala: 1.28,
          mirar: 1,
          rol: 'casual',
          camisa: '#2D6CDF',
          pelo: '#231A16',
          expresionInicial: 'neutral',
        });
        const cel = crearAppBancoCelular(capas.heroe, {
          estado: 'ok',
          encabezado: 'PRODUCTO EXACTO',
          monto: '$45.00',
          concepto: '"Reparación auto"',
          boton: 'APROBADO',
        });
        const globo = crearGloboDialogo2D(capas.frente, { x: 245, y: 405, texto: 'CLARO', color: '#15803D' });
        return { sala, prota, cel, globo };
      },
      render(o, t, p) {
        o.sala.actualizar(t, p);
        o.prota.poner({ x: mezcla(210, 224, p), y: 840, escala: 1.28 });
        o.prota.senalar(t, { expresion: 'neutral' });
        o.cel.poner({ x: 495, y: 545 + Math.sin(t * 2.5) * 5, s: 0.96, r: -2 });
        o.globo.actualizar?.(tramo(t, 0.25, 0.8, ease.back));
      },
    },
  ],
});
