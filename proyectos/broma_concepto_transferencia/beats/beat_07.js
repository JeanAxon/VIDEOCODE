import {
  tramo,
  ease,
  mezcla,
  componerEscenaCine,
  crearEscenarioCine,
  crearPersonajeCine,
  crearSiluetaPrimerPlano,
  crearGloboDialogo2D,
  crearTrazoAnimado,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

// BEAT 07 — Decir que era broma no sirve: OTS real (hombro desenfocado en primer plano) + regla 180°
export const beat07 = componerEscenaCine({
  numero: 7,
  anclas: ANCLAS,
  subtitulos: true,
  transicion: false,
  atmosfera: { emocion: 'tension_urbana', dof: 'heroe', rayosLuz: true },
  planos: [
    // PLANO 1 (PM Protagonista nervioso explicando por teléfono, mirar: 1)
    {
      id: 'pm_llamada_prota',
      tipo: 'PM',
      desde: 0.0,
      hasta: 3.7,
      camara: { modo: 'camaraEnMano', intensidad: 3.5, zoom: [1.02, 1.14], orig: [360, 560] },
      construir({ capas, paleta }) {
        const sala = crearEscenarioCine(capas, 'sala_casa', { hora: 'tarde', emocion: 'tension_urbana', paleta, semilla: 71 });
        const prota = crearPersonajeCine(capas.heroe, {
          id: 'b7_prota',
          x: 245,
          y: 845,
          escala: 1.34,
          mirar: 1,
          rol: 'casual',
          camisa: '#2D6CDF',
          pelo: '#231A16',
          expresionInicial: 'incomodo',
        });
        const globo = crearGloboDialogo2D(capas.frente, { x: 470, y: 440, texto: 'ERA BROMA', color: '#1D4ED8' });
        return { sala, prota, globo };
      },
      render(o, t, p) {
        o.sala.actualizar(t, p);
        o.prota.poner({ x: mezcla(235, 255, p), y: 845, escala: 1.34 });
        o.prota.hablar(t, { intensidad: 1.1, expresion: 'incomodo' });
        o.globo.actualizar?.(tramo(t, 0.3, 0.9, ease.back));
      },
    },

    // PLANO 2 (OTS sobre el hombro desenfocado): Agente del banco (mirar: -1) sin permiso para desbloquear
    {
      id: 'ots_agente_sin_permiso',
      tipo: 'OTS',
      desde: 3.7,
      hasta: 7.6,
      camara: { modo: 'ots', zoom: [1.04, 1.16], orig: [360, 560] },
      construir({ capas, paleta, ctx }) {
        const fx = crearFXPantalla(null, { ctx });
        const oficina = crearEscenarioCine(capas, 'oficina_escritorio', { hora: 'dia', emocion: 'tension_urbana', paleta, semilla: 72 });
        const agente = crearPersonajeCine(capas.heroe, {
          id: 'b7_agente',
          x: 470,
          y: 840,
          escala: 1.3,
          mirar: -1,
          rol: 'ejecutivo',
          camisa: '#475569',
          corbata: '#1E293B',
          lentes: true,
          expresionInicial: 'molesto',
        });
        const silueta = crearSiluetaPrimerPlano(capas.frente, { tipo: 'hombro', lado: 'izq', color: '#1E293B', blurPx: 5 });
        const globo = crearGloboDialogo2D(capas.frente, { x: 255, y: 420, texto: 'SIN PERMISO', color: '#DC2626' });
        const tachon = crearTrazoAnimado(capas.frente, {
          tipo: 'tachon',
          x1: 185,
          y1: 385,
          x2: 325,
          y2: 455,
          color: '#EF4444',
          grosor: 8,
        });
        return { fx, oficina, agente, silueta, globo, tachon };
      },
      render(o, t, p) {
        o.fx.vigneta(0.28);
        o.oficina.actualizar(t, p);
        o.agente.poner({ x: mezcla(480, 462, p), y: 840, escala: 1.3 });
        o.agente.hablar(t, { intensidad: 0.75, expresion: 'molesto' });
        o.globo.actualizar?.(tramo(t, 0.25, 0.85, ease.back));
        o.tachon.actualizar?.(tramo(p, 0.3, 0.8, ease.out));
      },
    },
  ],
});
