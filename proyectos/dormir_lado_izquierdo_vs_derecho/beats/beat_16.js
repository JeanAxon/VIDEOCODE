// Beat 16 — Cierre compartible: descanso tranquilo del lado izquierdo.
import { componerBeatPapel2D, respirarSutil, crearParticulas, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { poblarFondoSalud, crearPersonaCama, PALETA_SALUD } from '../utileria/anatomiaEstomago.js';

export const beat16 = componerBeatPapel2D({
  numero: 16,
  anclas: ANCLAS,
  fondo: '#131D2E',
  velos: false,
  transicion: { entra: secuenciaTransiciones(15, { semilla: 16 }).entra, sale: null },
  camara: { zoom: [1.16, 0.96], pullBack: true, orig: [360, 620] },
  titular: {
    texto: 'MÁNDALO ANTES DE LA CENA',
    palabraAcento: 'ANTES DE LA CENA',
    colorAcento: '#34D399',
    relleno: '#FFFFFF',
    trazoColor: '#0F172A',
    fs: 46,
  },
  bomba: {
    texto: 'DUERME DEL LADO IZQUIERDO',
    fondo: PALETA_SALUD.verdeOk,
    color: '#FFFFFF',
    fs: 38,
  },
  construir({ capas }) {
    const bg = poblarFondoSalud(capas, { modo: 'noche', semilla: 16 });
    const cama = crearPersonaCama(capas.heroe, { x: 360, y: 635, escala: 1.08 });
    const confeti = crearParticulas(capas.frente, 8, 'punto', { colores: [PALETA_SALUD.verdeOk, PALETA_SALUD.dorado, '#10B981'] });
    return { bg, cama, confeti };
  },
  render(o, t) {
    o.bg.actualizar(t);
    o.cama.actualizar({
      px: 360 + Math.sin(t * 1.4) * 6,
      py: 630 + 13 * respirarSutil(t, 2.2, 1),
      esc: 1.07 + 0.03 * Math.sin(t * 1.8),
      inclinacionDeg: -6 - 1.5 * Math.sin(t * 1.6),
      mostrarCuna: true,
      dosAlmohadas: false,
      colorTorso: PALETA_SALUD.verdeOk,
      opacidad: 1,
      tSeg: t,
    });
    o.confeti.poner(t, Math.floor(t / 2.2) * 2.2 + 0.2, { origen: { x: 360, y: 480 }, vida: 2.0, vel: [140, 280], g: 240, semilla: 166 });
  },
});
