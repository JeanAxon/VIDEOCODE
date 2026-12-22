// Beat 14 — Regla de 20 minutos: caminar con té humeante + sentarse a leer con paso físico de página.
import {
  componerEscenaCine,
  tramo,
  ease,
  mezcla,
  aplicarLookEstudio2D,
  crearPersonajeCine,
  crearDestelloEstrella,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearRinconLectura, crearLibroPapelCine, PROTA_CONFIG } from '../utileria/escenarioSuenoCine.js';

export const beat14 = componerEscenaCine({
  numero: 14,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X7', color: '#FFD57E', foco: [200, 480] },
    sale: { tipo: 'X7', color: '#FFE4A3', foco: [360, 420] },
  },
  planos: [
    {
      id: 'b14_pg_camina_sillon',
      tipo: 'PG',
      desde: 0,
      hasta: ({ duracion }) => duracion * 0.48,
      atmosfera: { emocion: 'cotidiano_calido', dof: 'heroe', rayosLuz: true },
      camara: { modo: 'tracking', x: [-28, 12], zoom: [1.0, 1.09], orig: [360, 610] },
      construir({ capas }) {
        const rin = crearRinconLectura(capas, { id: 'b14-r1' });
        const prota = crearPersonajeCine(capas.heroe, {
          id: 'b14-pr', x: 560, y: 805, escala: 1.0, mirar: -1, ...PROTA_CONFIG, expresionInicial: 'neutral',
        });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.56, id: 'b14-p1-lk' });
        return { rin, prota };
      },
      render(o, t, p) {
        o.rin.actualizar(t);
        const px = mezcla(610, 372, ease.inOut(p));
        o.prota.poner({ x: px, y: 805 });
        if (p < 0.85) o.prota.caminar(t, { velocidad: 6.4, amplitud: 22 });
        else o.prota.reaccionar(t, { expresion: 'neutral', tInicio: 2.0 });
      },
    },
    {
      id: 'b14_pm_lee_papel',
      tipo: 'PM',
      desde: ({ duracion }) => duracion * 0.48,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'cotidiano_calido', dof: 'heroe', rayosLuz: true },
      camara: { modo: 'pushIn', zoom: [1.02, 1.15], orig: [350, 640] },
      construir({ capas }) {
        const rin = crearRinconLectura(capas, { id: 'b14-r2' });
        const prota = crearPersonajeCine(capas.heroe, {
          id: 'b14-pr2', x: 365, y: 780, escala: 1.08, mirar: 1, ...PROTA_CONFIG, expresionInicial: 'neutral',
        });
        const libro = crearLibroPapelCine(capas.heroe, { id: 'b14-lib' });
        const est = crearDestelloEstrella(capas.heroe, { color: '#FFE4A3', tamano: 32, id: 'b14-es' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.62, id: 'b14-p2-lk' });
        return { rin, prota, libro, est };
      },
      render(o, t, p) {
        o.rin.actualizar(t);
        // Se acomoda suavemente en el sillón al inicio del plano
        const asienta = ease.out(tramo(p, 0, 0.28));
        o.prota.poner({ x: 365, y: mezcla(768, 795, asienta) });
        o.prota.pensar(t, { tInicio: 0.05, semilla: 4 });
        o.libro.poner({
          x: 382, y: mezcla(705, 666, asienta), s: mezcla(0.76, 0.88, asienta), r: -3,
          paginaP: tramo(p, 0.34, 0.72, ease.inOut),
        });
        o.est.actualizar(t, { x: 430, y: 610, tInicio: 2.0, duracion: 0.9, escala: 0.85 });
      },
    },
  ],
});
