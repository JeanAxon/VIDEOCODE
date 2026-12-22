import {
  tramo,
  ease,
  mezcla,
  componerEscenaCine,
  crearEscenarioCine,
  crearPersonajeCine,
  crearOndaChoque2D,
  crearGloboDialogo2D,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearAppBancoCelular } from '../utileria/appBancoSVG.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

// BEAT 11 — El segundo afectado: el amigo (B, camisa naranja, mirar: -1) recibe alerta en su propia cuenta
export const beat11 = componerEscenaCine({
  numero: 11,
  anclas: ANCLAS,
  subtitulos: true,
  transicion: false,
  atmosfera: { emocion: 'tension_urbana', dof: 'heroe', rayosLuz: true },
  planos: [
    // PLANO 1 (PM Casa del amigo): Amigo B mira su celular y salta alerta roja
    {
      id: 'pm_amigo_alerta',
      tipo: 'PM',
      desde: 0.0,
      hasta: 3.5,
      camara: {
        modo: 'camaraEnMano',
        intensidad: 4.0,
        zoom: [1.0, 1.14],
        orig: [360, 560],
        sacudidas: [{ t: 1.0, amp: 16, dur: 0.25 }],
      },
      construir({ capas, paleta, ctx }) {
        const fx = crearFXPantalla(null, { ctx });
        const sala = crearEscenarioCine(capas, 'sala_casa', { hora: 'tarde', emocion: 'tension_urbana', paleta, semilla: 111 });
        const amigo = crearPersonajeCine(capas.heroe, {
          id: 'b11_amigo',
          x: 505,
          y: 845,
          escala: 1.32,
          mirar: -1,
          rol: 'joven',
          camisa: '#D97736',
          pelo: '#1C222D',
          expresionInicial: 'sorpresa',
        });
        const cel = crearAppBancoCelular(capas.heroe, {
          estado: 'alerta',
          encabezado: 'CUENTA MARCADA',
          monto: '+$45.00',
          concepto: 'REVISIÓN ACTIVA',
          boton: 'VER ALERTA',
        });
        const onda = crearOndaChoque2D(capas.frente, { x: 225, y: 540, color: '#EF4444', radioMax: 240 });
        return { fx, sala, amigo, cel, onda };
      },
      render(o, t, p) {
        o.fx.flash(p, { inicio: 0.22, duracion: 0.09, color: '#EF4444' });
        o.sala.actualizar(t, p);
        o.amigo.poner({ x: mezcla(512, 496, p), y: 845, escala: 1.32 });
        o.amigo.reaccionar(t, { expresion: 'shock', tInicio: 0.95 });
        o.cel.poner({ x: 225, y: 545 + Math.sin(t * 2.6) * 5, s: 0.98, r: 3 });
        o.onda.actualizar?.(tramo(t, 0.95, 1.85));
      },
    },

    // PLANO 2 (PR Reacción del amigo): Primer plano del amigo incrédulo por la broma
    {
      id: 'pr_amigo_shock',
      tipo: 'PR',
      desde: 3.5,
      hasta: 6.9,
      camara: { modo: 'pushIn', zoom: [1.04, 1.18], y: [0, -16], orig: [360, 560] },
      construir({ capas, paleta }) {
        const sala = crearEscenarioCine(capas, 'sala_casa', { hora: 'tarde', emocion: 'tension_urbana', paleta, semilla: 112 });
        const amigo = crearPersonajeCine(capas.heroe, {
          id: 'b11_amigo_pr',
          x: 360,
          y: 865,
          escala: 1.5,
          mirar: -1,
          rol: 'joven',
          camisa: '#D97736',
          pelo: '#1C222D',
          expresionInicial: 'shock',
        });
        const globo = crearGloboDialogo2D(capas.frente, { x: 360, y: 375, texto: '¿Y YO QUÉ?', color: '#DC2626' });
        return { sala, amigo, globo };
      },
      render(o, t, p) {
        o.sala.actualizar(t, p);
        o.amigo.poner({ x: 360, y: 865, escala: mezcla(1.46, 1.56, p) });
        o.amigo.frustrarse(t);
        o.globo.actualizar?.(tramo(t, 0.25, 0.85, ease.back));
      },
    },
  ],
});
