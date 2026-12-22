// Beat 14 — Dormir boca arriba plano tampoco ayuda con el reflujo.
import { componerBeatPapel2D, tramo, ease, respirarSutil, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { poblarFondoSalud, crearPersonaCama, PALETA_SALUD } from '../utileria/anatomiaEstomago.js';

export const beat14 = componerBeatPapel2D({
  numero: 14,
  anclas: ANCLAS,
  fondo: '#131D2E',
  velos: false,
  transicion: secuenciaTransiciones(13, { semilla: 14 }),
  camara: { zoom: [1.0, 1.16], pan: [16, -8], orig: [360, 620] },
  titular: {
    texto: 'BOCA ARRIBA TAMPOCO AYUDA',
    palabraAcento: 'TAMPOCO',
    colorAcento: '#FBBF24',
    relleno: '#FFFFFF',
    trazoColor: '#0F172A',
    fs: 46,
  },
  bomba: {
    texto: 'PREFIERE LADO IZQUIERDO',
    fondo: PALETA_SALUD.verdeOk,
    color: '#FFFFFF',
    fs: 40,
  },
  construir({ capas }) {
    const bg = poblarFondoSalud(capas, { modo: 'noche', semilla: 14 });
    const cama = crearPersonaCama(capas.heroe, { x: 360, y: 635, escala: 1.05 });
    return { bg, cama };
  },
  render(o, t, { duracion }) {
    o.bg.actualizar(t);
    const mejor = t >= duracion * 0.55;
    o.cama.actualizar({
      px: 360,
      py: 630 + 5 * respirarSutil(t, 3.0, 1),
      esc: 1.06,
      inclinacionDeg: mejor ? -8 * tramo(t, duracion * 0.55, duracion * 0.8, ease.out) : 0,
      mostrarCuna: mejor,
      dosAlmohadas: false,
      colorTorso: mejor ? PALETA_SALUD.verdeOk : '#64748B',
      opacidad: 1,
      tSeg: t,
    });
  },
});
