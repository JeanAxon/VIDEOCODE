import {
  tramo,
  ease,
  mezcla,
  componerEscenaCine,
  crearEscenarioCine,
  crearPersonajeCine,
  crearMultitudReaccion,
  crearPropEstudio,
  crearOndaChoque2D,
  crearGloboDialogo2D,
  crearTrazoAnimado,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

// BEAT 10 — Efecto dominó diario: pago rechazado en supermercado + PR de reacción de la fila
export const beat10 = componerEscenaCine({
  numero: 10,
  anclas: ANCLAS,
  subtitulos: true,
  transicion: false,
  atmosfera: { emocion: 'alerta_critica', dof: 'heroe', rayosLuz: true },
  planos: [
    // PLANO 1 (PM Tienda/Supermercado): Protagonista con bolsa de compras y billetera rechazada
    {
      id: 'pm_pago_rechazado_tienda',
      tipo: 'PM',
      desde: 0.0,
      hasta: 5.0,
      camara: {
        modo: 'camaraEnMano',
        intensidad: 4.5,
        zoom: [1.0, 1.14],
        orig: [360, 560],
        sacudidas: [{ t: 1.5, amp: 16, dur: 0.28 }],
      },
      construir({ capas, paleta, ctx }) {
        const fx = crearFXPantalla(null, { ctx });
        const tienda = crearEscenarioCine(capas, 'tienda_supermercado', { hora: 'dia', emocion: 'alerta_critica', paleta, semilla: 101 });
        const prota = crearPersonajeCine(capas.heroe, {
          id: 'b10_prota',
          x: 215,
          y: 840,
          escala: 1.24,
          mirar: 1,
          rol: 'casual',
          camisa: '#2D6CDF',
          pelo: '#231A16',
          expresionInicial: 'incomodo',
        });
        const bolsa = crearPropEstudio(capas.heroe, 'bolsa_compras', { color: '#D97706' });
        const billetera = crearPropEstudio(capas.heroe, 'billetera_monedas', { color: '#DC2626' });
        const globo = crearGloboDialogo2D(capas.frente, { x: 495, y: 385, texto: 'RECHAZADA', color: '#DC2626' });
        const tachon = crearTrazoAnimado(capas.frente, {
          tipo: 'tachon',
          x1: 425,
          y1: 505,
          x2: 575,
          y2: 635,
          color: '#EF4444',
          grosor: 12,
        });
        const onda = crearOndaChoque2D(capas.frente, { x: 495, y: 565, color: '#EF4444', radioMax: 230 });
        return { fx, tienda, prota, bolsa, billetera, globo, tachon, onda };
      },
      render(o, t, p) {
        o.fx.flash(p, { inicio: 0.28, duracion: 0.09, color: '#EF4444' });
        o.tienda.actualizar(t, p);
        o.prota.poner({ x: mezcla(210, 224, p), y: 840, escala: 1.24 });
        o.prota.reaccionar(t, { expresion: 'shock', tInicio: 1.4 });
        o.bolsa.poner({ x: 335, y: 745, s: 0.85, r: -4 });
        o.billetera.poner({ x: 500, y: 565 + Math.sin(t * 2.5) * 5, s: 1.15, r: -3 });
        o.globo.actualizar?.(tramo(t, 0.6, 1.2, ease.back));
        o.tachon.actualizar?.(tramo(t, 1.4, 2.1, ease.out));
        o.onda.actualizar?.(tramo(t, 1.45, 2.35));
      },
    },

    // PLANO 2 (PR Multitud reaccionando): gente detrás en la fila voltea incómoda/sorprendida
    {
      id: 'pr_fila_supermercado',
      tipo: 'PR',
      desde: 5.0,
      hasta: 8.75,
      camara: { modo: 'pushIn', zoom: [1.02, 1.16], y: [0, -14], orig: [360, 560] },
      construir({ capas, paleta }) {
        const tienda = crearEscenarioCine(capas, 'tienda_supermercado', { hora: 'dia', emocion: 'alerta_critica', paleta, semilla: 102 });
        const multitud = crearMultitudReaccion(capas.heroe, { cantidad: 3 });
        return { tienda, multitud };
      },
      render(o, t, p) {
        o.tienda.actualizar(t, p);
        o.multitud.animar(t);
      },
    },
  ],
});
