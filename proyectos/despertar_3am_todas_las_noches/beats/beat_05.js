// Beat 05 — La señal de alarma: tubos con burbujas subiendo + rayos neuronales → shock físico del protagonista.
import {
  componerEscenaCine,
  tramo,
  ease,
  mezcla,
  evaluarAccionConPeso,
  aplicarLookEstudio2D,
  crearOndaChoque2D,
  crearLineasVelocidad2D,
  crearPersonajeCine,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { PROTA_CONFIG } from '../utileria/escenarioSuenoCine.js';
import { crearFondoLaboratorioSueno, crearPanelHormonasCine } from '../utileria/infografiaSueno.js';

export const beat05 = componerEscenaCine({
  numero: 5,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X8', color: '#8F1D2C', colorSecundario: '#F29F3D', dir: 'der' },
    sale: { tipo: 'X8', color: '#1A2639', colorSecundario: '#F2A93B', dir: 'izq' },
  },
  planos: [
    {
      id: 'b5_pg_hormonas',
      tipo: 'PG',
      desde: 0,
      hasta: ({ duracion }) => duracion * 0.56,
      atmosfera: { emocion: 'alerta_critica', dof: 'heroe', particulasLuz: 7 },
      camara: { modo: 'holandes', angulo: [2.6, -1.8], zoom: [1.0, 1.11], orig: [360, 510] },
      construir({ capas, paleta }) {
        const lab = crearFondoLaboratorioSueno(capas, { id: 'b5-lab1', emocion: 'alerta_critica', acento: '#F06464', paleta });
        const panel = crearPanelHormonasCine(capas.heroe, { id: 'b5-pan', paleta });
        const onda = crearOndaChoque2D(capas.heroe, { color: '#F06464', radioMax: 320, grosorBase: 12, id: 'b5-on' });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.65, id: 'b5-p1-lk' });
        return { lab, panel, onda };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        const pw = evaluarAccionConPeso(tramo(p, 0, 0.34));
        o.panel.actualizar({
          px: 360, py: mezcla(560, 505, pw.q), esc: mezcla(0.84, 1.04, pw.q),
          nivelCort: mezcla(0.12, 0.94, ease.back(tramo(p, 0.08, 0.68))),
          nivelAdre: mezcla(0.08, 0.88, ease.back(tramo(p, 0.24, 0.84))),
          t,
        });
        o.onda.actualizar(t, 1.35, { x: 360, y: 505, duracion: 0.7 });
      },
    },
    {
      id: 'b5_pr_despierta',
      tipo: 'PR',
      desde: ({ duracion }) => duracion * 0.56,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'alerta_critica', dof: 'heroe', rayosLuz: true },
      camara: { modo: 'pushIn', zoom: [1.0, 1.24], orig: [360, 540], sacudidas: [{ t: 0.08, amp: 16, dur: 0.3 }] },
      construir({ capas, ctx, paleta }) {
        const lab = crearFondoLaboratorioSueno(capas, { id: 'b5-lab2', emocion: 'alerta_critica', acento: '#FF9F43', paleta });
        const prota = crearPersonajeCine(capas.heroe, {
          id: 'b5-prota', x: 360, y: 805, escala: 1.46, mirar: 1, ...PROTA_CONFIG, expresionInicial: 'shock',
        });
        const vel = crearLineasVelocidad2D(capas.frente, { color: '#FFD27D', cantidad: 14, id: 'b5-vel' });
        const onda = crearOndaChoque2D(capas.heroe, { color: '#FFD27D', radioMax: 290, grosorBase: 11, id: 'b5-on2' });
        const fx = crearFXPantalla(null, { ctx });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.72, id: 'b5-p2-lk' });
        return { lab, prota, vel, onda, fx };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        const salto = ease.out(tramo(p, 0, 0.25)) * (1 - ease.in(tramo(p, 0.25, 0.5)));
        o.prota.poner({ x: 360, y: 805 - salto * 38, escala: mezcla(1.36, 1.54, ease.out(tramo(p, 0, 0.3))) });
        o.prota.reaccionar(t, { expresion: 'shock', tInicio: 0.04 });
        o.vel.actualizar(t, { intensidad: tramo(p, 0.0, 0.35) * (1 - tramo(p, 0.65, 1.0)) });
        o.onda.actualizar(t, 0.12, { x: 360, y: 530, duracion: 0.75 });
        o.fx.flash(tramo(p, 0.0, 0.14, ease.out), { inicio: 0.05, duracion: 0.85, opacidadMax: 0.16 });
      },
    },
  ],
});
