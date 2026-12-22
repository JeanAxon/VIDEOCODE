import {
  tramo,
  ease,
  mezcla,
  componerEscenaCine,
  crearEscenarioSalaBanco,
  crearPersonajeCine,
  crearPropEstudio,
  crearClima2D,
  crearOndaChoque2D,
  crearTrazoAnimado,
  crearGloboDialogo2D,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

// BEAT 05 — Revelación (pausa larga 0.90 s): congela el envío Y el resto de tu dinero
export const beat05 = componerEscenaCine({
  numero: 5,
  anclas: ANCLAS,
  subtitulos: true,
  transicion: false,
  atmosfera: { emocion: 'tension_urbana', dof: 'heroe', rayosLuz: true },
  planos: [
    // PLANO 1 (PM Sala del banco congelándose): Billetera/cuenta congelada bajo escarcha
    {
      id: 'pm_congelamiento_envio',
      tipo: 'PM',
      desde: 0.0,
      hasta: 4.9,
      camara: {
        modo: 'dolly',
        zoom: [1.0, 1.14],
        y: [0, -12],
        orig: [360, 560],
        sacudidas: [{ t: 1.4, amp: 18, dur: 0.3 }],
      },
      construir({ capas }) {
        const sala = crearEscenarioSalaBanco(capas, { conCajeros: true, conPostesFila: true });
        const billetera = crearPropEstudio(capas.heroe, 'billetera_monedas', { color: '#0284C7' });
        const globo = crearGloboDialogo2D(capas.frente, { x: 360, y: 370, texto: 'CONGELADO', color: '#0284C7' });
        const nieve = crearClima2D(capas.frente, { tipo: 'nieve', cantidad: 26, color: '#BAE6FD' });
        const onda = crearOndaChoque2D(capas.frente, { x: 360, y: 565, color: '#38BDF8', radioMax: 290 });
        return { sala, billetera, globo, nieve, onda };
      },
      render(o, t, p) {
        const qGolpe = tramo(t, 0.15, 1.3, ease.out);
        o.billetera.poner({ x: 360, y: mezcla(495, 580, qGolpe), s: mezcla(1.24, 1.38, p), r: mezcla(-5, 0, qGolpe) });
        o.globo.actualizar?.(tramo(t, 0.4, 1.0, ease.back));
        o.nieve.actualizar?.(t);
        o.onda.actualizar?.(tramo(t, 1.35, 2.3));
      },
    },

    // PLANO 2 (PR Protagonista frustrado): Todo su saldo en la billetera queda tachado/retenido
    {
      id: 'pr_saldo_bloqueado',
      tipo: 'PR',
      desde: 4.9,
      hasta: 9.8,
      camara: { modo: 'pushIn', zoom: [1.02, 1.16], y: [0, -16], orig: [360, 560] },
      construir({ capas }) {
        const sala = crearEscenarioSalaBanco(capas, { conCajeros: false, conPostesFila: false });
        const prota = crearPersonajeCine(capas.heroe, {
          id: 'b5_prota',
          x: 225,
          y: 855,
          escala: 1.4,
          mirar: 1,
          rol: 'casual',
          camisa: '#2D6CDF',
          pelo: '#231A16',
          expresionInicial: 'shock',
        });
        const billetera = crearPropEstudio(capas.heroe, 'billetera_monedas', { color: '#DC2626' });
        const tachon = crearTrazoAnimado(capas.frente, {
          tipo: 'tachon',
          x1: 405,
          y1: 475,
          x2: 580,
          y2: 635,
          color: '#EF4444',
          grosor: 12,
        });
        const nieve = crearClima2D(capas.frente, { tipo: 'nieve', cantidad: 18, color: '#E0F2FE' });
        return { sala, prota, billetera, tachon, nieve };
      },
      render(o, t, p) {
        o.prota.poner({ x: mezcla(218, 232, p), y: 855, escala: 1.4 });
        o.prota.frustrarse(t);
        o.billetera.poner({ x: 492, y: 555 + Math.sin(t * 2.2) * 5, s: 1.18, r: mezcla(-4, 4, p) });
        o.tachon.actualizar?.(tramo(p, 0.18, 0.72, ease.out));
        o.nieve.actualizar?.(t);
      },
    },
  ],
});
