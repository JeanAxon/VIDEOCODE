// Beat 11 — El truco de la cabecera: cuña/elevación de 15° vs dos almohadas que doblan el cuello.
import { componerBeatPapel2D, tramo, ease, respirarSutil, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { poblarFondoSalud, crearPersonaCama, PALETA_SALUD } from '../utileria/anatomiaEstomago.js';

export const beat11 = componerBeatPapel2D({
  numero: 11,
  anclas: ANCLAS,
  fondo: PALETA_SALUD.crema,
  velos: false,
  transicion: secuenciaTransiciones(10, { semilla: 11 }),
  camara: { zoom: [1.18, 1.0], pan: [-32, 10], orig: [250, 615] },
  titular: {
    texto: 'ELEVA TODA LA CABECERA',
    palabraAcento: 'CABECERA',
    colorAcento: PALETA_SALUD.azulSuave,
    relleno: PALETA_SALUD.tinta,
    trazoColor: '#FFFFFF',
    fs: 48,
  },
  bomba: {
    texto: 'ELEVA LA CABECERA 15°',
    fondo: PALETA_SALUD.verdeOk,
    color: '#FFFFFF',
    fs: 38,
  },
  construir({ capas }) {
    const bg = poblarFondoSalud(capas, { modo: 'crema', semilla: 11 });
    const cama = crearPersonaCama(capas.heroe, { x: 360, y: 635, escala: 1.05 });
    return { bg, cama };
  },
  render(o, t, { duracion }) {
    o.bg.actualizar(t);
    const pasarACuna = t >= duracion * 0.48;
    const incl = pasarACuna ? -11 * tramo(t, duracion * 0.48, duracion * 0.72, ease.out) : 0;
    o.cama.actualizar({
      px: 360,
      py: 630 + 6 * respirarSutil(t, 3.2, 1),
      esc: 1.06,
      inclinacionDeg: incl,
      mostrarCuna: pasarACuna,
      dosAlmohadas: !pasarACuna,
      colorTorso: pasarACuna ? PALETA_SALUD.verdeOk : '#EF4444',
      opacidad: 1,
      tSeg: t,
    });
  },
});
