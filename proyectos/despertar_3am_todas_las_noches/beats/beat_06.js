// Beat 06 — El debate de las tres: balanza con oscilación amortiguada + engranaje/luna → protagonista entra y señala.
import {
  componerEscenaCine,
  tramo,
  ease,
  mezcla,
  evaluarAccionConPeso,
  aplicarLookEstudio2D,
  crearEscenarioCine,
  crearPersonajeCine,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearBalanzaDebateCine } from '../utileria/infografiaSueno.js';
import { PROTA_CONFIG } from '../utileria/escenarioSuenoCine.js';

export const beat06 = componerEscenaCine({
  numero: 6,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X8', color: '#1A2639', colorSecundario: '#F2A93B', dir: 'izq' },
    sale: { tipo: 'X7', color: '#3F5C8A', foco: [360, 480] },
  },
  planos: [
    {
      id: 'b6_pm_balanza',
      tipo: 'PM',
      desde: 0,
      hasta: ({ duracion }) => duracion * 0.56,
      atmosfera: { emocion: 'pasado_memoria', dof: 'heroe', particulasLuz: 6 },
      camara: { modo: 'dolly', zoom: [1.0, 1.1], orig: [360, 500] },
      construir({ capas, paleta }) {
        const sala = crearEscenarioCine(capas, 'sala_casa', { hora: 'noche', emocion: 'pasado_memoria', semilla: 6 });
        const bal = crearBalanzaDebateCine(capas.heroe, { id: 'b6-bal', paleta });
        aplicarLookEstudio2D(capas, 'editorial_revista', { intensidad: 0.48, id: 'b6-p1-lk' });
        return { sala, bal };
      },
      render(o, t, p) {
        if (o.sala?.actualizar) o.sala.actualizar(t, p);
        const pw = evaluarAccionConPeso(tramo(p, 0, 0.35));
        const tilt = Math.exp(-t * 1.1) * Math.sin(t * 5.2) * 14 + mezcla(-9, 8, ease.inOut(tramo(p, 0.35, 0.85)));
        o.bal.actualizar({ px: 360, py: mezcla(430, 505, pw.q), esc: mezcla(0.84, 1.04, pw.q), inclinacion: tilt, t });
      },
    },
    {
      id: 'b6_ots_reflexion',
      tipo: 'PM',
      desde: ({ duracion }) => duracion * 0.56,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'nocturno_cine', dof: 'heroe', rayosLuz: true },
      camara: { modo: 'tracking', x: [-18, 22], zoom: [1.0, 1.09], orig: [360, 590] },
      construir({ capas, paleta }) {
        const sala = crearEscenarioCine(capas, 'sala_casa', { hora: 'noche', emocion: 'nocturno_cine', semilla: 16 });
        const prota = crearPersonajeCine(capas.heroe, { id: 'b6-pr', x: 145, y: 805, escala: 1.08, mirar: 1, ...PROTA_CONFIG, expresionInicial: 'incomodo' });
        const bal = crearBalanzaDebateCine(capas.heroe, { id: 'b6-bal2', paleta });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.56, id: 'b6-p2-lk' });
        return { sala, prota, bal };
      },
      render(o, t, p) {
        if (o.sala?.actualizar) o.sala.actualizar(t, p);
        const cam = tramo(p, 0, 0.42, ease.out);
        o.prota.poner({ x: mezcla(115, 250, cam), y: 805 });
        if (p < 0.42) o.prota.caminar(t, { velocidad: 7.5, amplitud: 22 });
        else o.prota.senalar(t, { tInicio: 1.1, expresion: 'sorpresa' });
        o.bal.actualizar({ px: 495, py: 398, esc: mezcla(0.48, 0.62, ease.back(tramo(p, 0, 0.36))), inclinacion: mezcla(8, -7, ease.inOut(p)), t });
      },
    },
  ],
});
