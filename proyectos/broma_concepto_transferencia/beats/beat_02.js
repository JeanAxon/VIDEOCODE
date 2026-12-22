import {
  tramo,
  ease,
  mezcla,
  componerEscenaCine,
  crearEscenarioCine,
  crearPersonajeCine,
  crearGloboDialogo2D,
  crearDestelloEstrella,
} from '@libreria/papel2d/index.js';
import { crearAppBancoCelular } from '../utileria/appBancoSVG.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

// BEAT 02 — La escena de siempre: cena con un amigo, escribe un chiste y pulsa enviar sin pensarlo
export const beat02 = componerEscenaCine({
  numero: 2,
  anclas: ANCLAS,
  subtitulos: true,
  transicion: false,
  atmosfera: { emocion: 'cotidiano_calido', dof: 'heroe', rayosLuz: true },
  planos: [
    // PLANO 1 (PG Sala): Protagonista y amigo riendo tras la cena
    {
      id: 'pg_cena_amigos',
      tipo: 'PG',
      desde: 0.0,
      hasta: 3.6,
      camara: { modo: 'dolly', zoom: [1.0, 1.12], y: [0, -12], orig: [360, 560] },
      construir({ capas, paleta }) {
        const sala = crearEscenarioCine(capas, 'sala_casa', { hora: 'tarde', emocion: 'cotidiano_calido', paleta, semilla: 21 });
        const prota = crearPersonajeCine(capas.heroe, {
          id: 'b2_prota',
          x: 215,
          y: 825,
          escala: 1.18,
          mirar: 1,
          rol: 'casual',
          camisa: '#2D6CDF',
          pelo: '#231A16',
          expresionInicial: 'neutral',
        });
        const amigo = crearPersonajeCine(capas.heroe, {
          id: 'b2_amigo',
          x: 515,
          y: 825,
          escala: 1.16,
          mirar: -1,
          rol: 'joven',
          camisa: '#D97736',
          pelo: '#1C222D',
          expresionInicial: 'neutral',
        });
        const globo = crearGloboDialogo2D(capas.frente, { x: 355, y: 425, texto: 'JAJAJA', color: '#D97706' });
        return { sala, prota, amigo, globo };
      },
      render(o, t, p) {
        o.sala.actualizar(t, p);
        o.prota.poner({ x: mezcla(210, 228, p), y: 825, escala: 1.18 });
        o.prota.hablar(t, { intensidad: 0.85 });
        o.amigo.poner({ x: mezcla(520, 502, p), y: 825, escala: 1.16 });
        o.amigo.hablar(t + 0.5, { intensidad: 0.75 });
        o.globo.actualizar?.(tramo(t, 0.5, 1.1, ease.back));
      },
    },

    // PLANO 2 (PD Celular): Detalle nítido del celular pulsando ENVIAR
    {
      id: 'pd_enviar_chiste',
      tipo: 'PD',
      desde: 3.6,
      hasta: 6.95,
      camara: { modo: 'pushIn', zoom: [1.0, 1.14], y: [8, -12], orig: [360, 560] },
      construir({ capas, paleta }) {
        const sala = crearEscenarioCine(capas, 'sala_casa', { hora: 'tarde', emocion: 'cotidiano_calido', paleta, semilla: 22 });
        const cel = crearAppBancoCelular(capas.heroe, {
          estado: 'normal',
          encabezado: 'TRANSFERIR',
          monto: '$45.00',
          concepto: '"Para drogas jaja"',
          boton: 'ENVIAR AHORA',
        });
        const destello = crearDestelloEstrella(capas.frente, { x: 360, y: 695, color: '#38BDF8' });
        return { sala, cel, destello };
      },
      render(o, t, p) {
        o.sala.actualizar(t, p);
        const pulso = tramo(p, 0.35, 0.55, ease.out);
        const sCel = mezcla(1.18, 1.28, p) - Math.sin(pulso * Math.PI) * 0.06;
        o.cel.poner({ x: 360, y: mezcla(565, 535, p), s: sCel, r: mezcla(-3, 2, p) });
        o.destello.actualizar?.(t);
      },
    },
  ],
});
