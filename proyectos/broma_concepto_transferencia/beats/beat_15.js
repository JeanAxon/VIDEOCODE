import {
  tramo,
  ease,
  mezcla,
  componerEscenaCine,
  crearEscenarioExteriorBanco,
  crearPersonajeCine,
  crearDestelloEstrella,
  crearGloboDialogo2D,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearAppBancoCelular } from '../utileria/appBancoSVG.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

// BEAT 15 — Cierre práctico y compartible: retorno al exterior del banco (arco cerrado con Beat 01) en verde
export const beat15 = componerEscenaCine({
  numero: 15,
  anclas: ANCLAS,
  subtitulos: true,
  transicion: false,
  atmosfera: { emocion: 'alivio_solucion', dof: 'heroe', rayosLuz: true },
  planos: [
    // PLANO 1 (PM Exterior banco en calma): Celular verde "ENVIADO OK" en 2 segundos
    {
      id: 'pm_dos_segundos_ok',
      tipo: 'PM',
      desde: 0.0,
      hasta: 3.9,
      camara: { modo: 'dolly', zoom: [1.0, 1.14], y: [0, -14], orig: [360, 560] },
      construir({ capas, ctx }) {
        const fx = crearFXPantalla(null, { ctx });
        const escenario = crearEscenarioExteriorBanco(capas, { rotulo: 'BANCO' });
        const prota = crearPersonajeCine(capas.heroe, {
          id: 'b15_prota',
          x: 215,
          y: 845,
          escala: 1.28,
          mirar: 1,
          rol: 'casual',
          camisa: '#2D6CDF',
          pelo: '#231A16',
          expresionInicial: 'neutral',
        });
        const cel = crearAppBancoCelular(capas.heroe, {
          estado: 'ok',
          encabezado: 'BANCO MÓVIL',
          monto: '$45.00',
          concepto: '"Cena con amigos"',
          boton: 'ENVIADO OK',
        });
        const destello = crearDestelloEstrella(capas.frente, { x: 495, y: 420, color: '#22C55E' });
        return { fx, escenario, prota, cel, destello };
      },
      render(o, t, p) {
        o.fx.flash(p, { inicio: 0.1, duracion: 0.08, color: '#22C55E' });
        o.escenario.animarAmbiente(t);
        o.prota.poner({ x: mezcla(210, 226, p), y: 845, escala: 1.28 });
        o.prota.senalar(t, { expresion: 'neutral' });
        o.cel.poner({ x: 495, y: 545 + Math.sin(t * 2.5) * 5, s: 0.96, r: -2 });
        o.destello.actualizar?.(t);
      },
    },

    // PLANO 2 (PG Cierre compartible): Protagonista y amigo celebrando tranquilos frente al banco
    {
      id: 'pg_cierre_compartir',
      tipo: 'PG',
      desde: 3.9,
      hasta: 8.05,
      camara: { modo: 'pushIn', zoom: [1.0, 1.14], y: [0, -14], orig: [360, 560] },
      construir({ capas }) {
        const escenario = crearEscenarioExteriorBanco(capas, { rotulo: 'BANCO' });
        const prota = crearPersonajeCine(capas.heroe, {
          id: 'b15_prota_fin',
          x: 235,
          y: 835,
          escala: 1.18,
          mirar: 1,
          rol: 'casual',
          camisa: '#2D6CDF',
          pelo: '#231A16',
          expresionInicial: 'neutral',
        });
        const amigo = crearPersonajeCine(capas.heroe, {
          id: 'b15_amigo_fin',
          x: 495,
          y: 835,
          escala: 1.16,
          mirar: -1,
          rol: 'joven',
          camisa: '#D97736',
          pelo: '#1C222D',
          expresionInicial: 'neutral',
        });
        const globo = crearGloboDialogo2D(capas.frente, { x: 360, y: 410, texto: 'AVÍSALE', color: '#15803D' });
        const destello = crearDestelloEstrella(capas.frente, { x: 360, y: 520, color: '#FACC15' });
        return { escenario, prota, amigo, globo, destello };
      },
      render(o, t, p) {
        o.escenario.animarAmbiente(t);
        o.prota.poner({ x: mezcla(228, 250, p), y: 835, escala: 1.18 });
        o.prota.celebrar(t);
        o.amigo.poner({ x: mezcla(502, 480, p), y: 835, escala: 1.16 });
        o.amigo.hablar(t, { intensidad: 0.75 });
        o.globo.actualizar?.(tramo(t, 0.25, 0.85, ease.back));
        o.destello.actualizar?.(t);
      },
    },
  ],
});
