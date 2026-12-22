import {
  tramo,
  ease,
  mezcla,
  componerEscenaCine,
  crearEscenarioCine,
  crearPersonajeCine,
  crearManosPOV,
  crearGloboDialogo2D,
} from '@libreria/papel2d/index.js';
import { crearAppBancoCelular } from '../utileria/appBancoSVG.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

// BEAT 06 — Prueba de 5 s: POV real revisando historial viejo + reacción al ver conceptos absurdos
export const beat06 = componerEscenaCine({
  numero: 6,
  anclas: ANCLAS,
  subtitulos: true,
  transicion: false,
  atmosfera: { emocion: 'revelacion_editorial', dof: 'heroe', rayosLuz: true },
  planos: [
    // PLANO 1 (POV subjetivo con crearManosPOV): mirando tu propio celular en sala de casa
    {
      id: 'pov_revisar_historial',
      tipo: 'POV',
      desde: 0.0,
      hasta: 3.9,
      camara: { modo: 'povPaso', zoom: [1.0, 1.14], pasos: 2.0, amplitud: 6, orig: [360, 560] },
      construir({ capas, paleta }) {
        const sala = crearEscenarioCine(capas, 'sala_casa', { hora: 'dia', emocion: 'revelacion_editorial', paleta, semilla: 61 });
        const cel = crearAppBancoCelular(capas.heroe, {
          estado: 'normal',
          encabezado: 'HISTORIAL',
          monto: '$30.00',
          concepto: '"Soborno VIP jaja"',
          boton: 'VER MÁS PAGOS',
        });
        const manos = crearManosPOV(capas.frente, { manga: '#2D6CDF' });
        return { sala, cel, manos };
      },
      render(o, t, p) {
        o.sala.actualizar(t, p);
        o.cel.poner({ x: 360, y: mezcla(580, 530, p), s: mezcla(1.06, 1.18, p), r: Math.sin(t * 2.2) * 1.8 });
        o.manos.animar(t, { modo: 'caminar' });
      },
    },

    // PLANO 2 (PM Regla de tercios + aire de mirada): protagonista revisando con cara incómoda + globo de amigo
    {
      id: 'pm_amigo_absurdo',
      tipo: 'PM',
      desde: 3.9,
      hasta: 7.9,
      camara: { modo: 'dolly', zoom: [1.0, 1.14], y: [0, -14], orig: [360, 560] },
      construir({ capas, paleta }) {
        const sala = crearEscenarioCine(capas, 'sala_casa', { hora: 'dia', emocion: 'revelacion_editorial', paleta, semilla: 62 });
        const prota = crearPersonajeCine(capas.heroe, {
          id: 'b6_prota',
          x: 215,
          y: 835,
          escala: 1.24,
          mirar: 1,
          rol: 'casual',
          camisa: '#2D6CDF',
          pelo: '#231A16',
          expresionInicial: 'incomodo',
        });
        const cel = crearAppBancoCelular(capas.heroe, {
          estado: 'alerta',
          encabezado: 'HISTORIAL',
          monto: '$20.00',
          concepto: '"Rescate secreto"',
          boton: 'ENVIADO AYER',
        });
        const globo = crearGloboDialogo2D(capas.frente, { x: 255, y: 405, texto: '¿EN SERIO?', color: '#B45309' });
        return { sala, prota, cel, globo };
      },
      render(o, t, p) {
        o.sala.actualizar(t, p);
        o.prota.poner({ x: mezcla(210, 224, p), y: 835, escala: 1.24 });
        o.prota.pensar(t);
        o.cel.poner({ x: 495, y: 550 + Math.sin(t * 2.4) * 5, s: 0.94, r: -3 });
        o.globo.actualizar?.(tramo(t, 0.35, 0.95, ease.back));
      },
    },
  ],
});
