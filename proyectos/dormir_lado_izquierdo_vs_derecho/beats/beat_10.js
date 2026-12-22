// Beat 10 — El reloj de la cena: espera 2 a 3 horas entre cenar y acostarte.
import { componerBeatPapel2D, tramo, ease, respirarSutil, crearCronometro, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { poblarFondoSalud, PALETA_SALUD } from '../utileria/anatomiaEstomago.js';

export const beat10 = componerBeatPapel2D({
  numero: 10,
  anclas: ANCLAS,
  fondo: PALETA_SALUD.crema,
  velos: false,
  transicion: secuenciaTransiciones(9, { semilla: 10 }),
  titular: {
    texto: 'ESPERA TRES HORAS ANTES',
    palabraAcento: 'TRES HORAS',
    colorAcento: PALETA_SALUD.dorado,
    relleno: PALETA_SALUD.tinta,
    trazoColor: '#FFFFFF',
    fs: 48,
  },
  bomba: {
    texto: 'DE LA CENA A LA CAMA',
    fondo: PALETA_SALUD.dorado,
    color: PALETA_SALUD.tinta,
    fs: 40,
  },
  construir({ capas }) {
    const bg = poblarFondoSalud(capas, { modo: 'crema', semilla: 10 });
    const reloj = crearCronometro(capas.heroe, { textoInicial: '00:00' });
    return { bg, reloj };
  },
  render(o, t, { duracion }) {
    o.bg.actualizar(t);
    const u = tramo(t, 0.1, duracion * 0.85, ease.out);
    const mins = Math.round(u * 180);
    const hh = String(Math.floor(mins / 60)).padStart(2, '0');
    const mm = String(mins % 60).padStart(2, '0');
    if (o.reloj.actualizarEstado) {
      o.reloj.actualizarEstado(u * 3, `${hh}:${mm}`, u > 0.7 ? PALETA_SALUD.verdeOk : null);
    }
    if (o.reloj.poner) o.reloj.poner({ x: 360, y: 585 + Math.sin(t * 2.0) * 6, s: 1.32 + 0.04 * respirarSutil(t, 2.4, 1), op: 1 });
  },
});
