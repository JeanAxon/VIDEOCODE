import {
  tramo,
  ease,
  mezcla,
  componerEscenaCine,
  crearEscenarioCine,
  crearPersonajeCine,
  crearPropEstudio,
  crearOndaChoque2D,
  crearGloboDialogo2D,
  crearClima2D,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

// BEAT 04 — Palabras que disparan alerta: drogas, armas, soborno, secuestro, lavado
export const beat04 = componerEscenaCine({
  numero: 4,
  anclas: ANCLAS,
  subtitulos: true,
  transicion: false,
  atmosfera: { emocion: 'alerta_critica', dof: 'heroe', rayosLuz: true },
  planos: [
    // PLANO 1 (PM Alertas saltando del sistema): 3 etiquetas rojas brotando con ondas de choque
    {
      id: 'pm_palabras_alerta',
      tipo: 'PM',
      desde: 0.0,
      hasta: 4.5,
      camara: {
        modo: 'camaraEnMano',
        intensidad: 5,
        zoom: [1.0, 1.14],
        orig: [360, 560],
        sacudidas: [
          { t: 0.6, amp: 14, dur: 0.22 },
          { t: 1.9, amp: 16, dur: 0.22 },
          { t: 3.1, amp: 18, dur: 0.25 },
        ],
      },
      construir({ capas, paleta, ctx }) {
        const fx = crearFXPantalla(null, { ctx });
        const oficina = crearEscenarioCine(capas, 'oficina_escritorio', { hora: 'tarde', emocion: 'revelacion_editorial', paleta, semilla: 41 });
        const laptop = crearPropEstudio(capas.heroe, 'laptop_pro', { color: '#991B1B' });
        laptop.fijarTexto?.('ALERTA ROJA');
        const g1 = crearGloboDialogo2D(capas.frente, { x: 190, y: 410, texto: 'DROGAS', color: '#DC2626' });
        const g2 = crearGloboDialogo2D(capas.frente, { x: 525, y: 420, texto: 'ARMAS', color: '#DC2626' });
        const g3 = crearGloboDialogo2D(capas.frente, { x: 360, y: 315, texto: 'LAVADO', color: '#B91C1C' });
        const onda = crearOndaChoque2D(capas.frente, { x: 360, y: 575, color: '#EF4444', radioMax: 280 });
        return { fx, oficina, laptop, g1, g2, g3, onda };
      },
      render(o, t, p) {
        o.fx.flash(p, { inicio: 0.12, duracion: 0.09, color: '#EF4444' });
        o.fx.vigneta(0.32);
        o.oficina.actualizar(t, p);
        o.laptop.poner({ x: 360, y: 630, s: mezcla(1.22, 1.36, p), r: Math.sin(t * 2.5) * 1.5 });
        o.g1.actualizar?.(tramo(t, 0.4, 1.0, ease.back));
        o.g2.actualizar?.(tramo(t, 1.6, 2.2, ease.back));
        o.g3.actualizar?.(tramo(t, 2.8, 3.4, ease.back));
        o.onda.actualizar?.(tramo(t, 0.5, 1.8));
      },
    },

    // PLANO 2 (PR Analista en alarma): Analista señala el monitor lleno de alertas y chispas
    {
      id: 'pr_analista_alarma',
      tipo: 'PR',
      desde: 4.5,
      hasta: 8.9,
      camara: { modo: 'pushIn', zoom: [1.02, 1.18], y: [0, -16], orig: [360, 560] },
      construir({ capas, paleta }) {
        const oficina = crearEscenarioCine(capas, 'oficina_escritorio', { hora: 'tarde', emocion: 'revelacion_editorial', paleta, semilla: 42 });
        const analista = crearPersonajeCine(capas.heroe, {
          id: 'b4_analista',
          x: 245,
          y: 845,
          escala: 1.38,
          mirar: 1,
          rol: 'ejecutivo',
          camisa: '#475569',
          corbata: '#1E293B',
          lentes: true,
          expresionInicial: 'sorpresa',
        });
        const laptop = crearPropEstudio(capas.heroe, 'laptop_pro', { color: '#DC2626' });
        laptop.fijarTexto?.('BLOQUEO AUTO');
        const chispas = crearClima2D(capas.frente, { tipo: 'chispas', cantidad: 16, color: '#F97316' });
        return { oficina, analista, laptop, chispas };
      },
      render(o, t, p) {
        o.oficina.actualizar(t, p);
        o.analista.poner({ x: mezcla(235, 255, p), y: 845, escala: 1.38 });
        o.analista.senalar(t);
        o.laptop.poner({ x: 500, y: 645, s: mezcla(1.05, 1.18, p), r: -4 });
        o.chispas.actualizar?.(t);
      },
    },
  ],
});
