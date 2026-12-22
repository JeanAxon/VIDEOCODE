// beat_12 — «EL PUNTO MÁS LIMPIO» · esqueleto Papel 2D generado por scripts/generar_esqueleto_beat.mjs
// GUION: "Esa es la entrada calmada. Pero ¿de qué parte del tanque sacas el agua más limpia para tu casa?"
// TAREA IA: rellena SOLO construir() y render(). Titular, velos (ui.velos zIndex 15), subtítulos, cámara y transición ya están resueltos.
import {
  C,
  ease,
  tramo,
  mezcla,
  anticiparSalida,
  llegadaConPeso,
  respirarSutil,
  componerBeatPapel2D,
  secuenciaTransiciones,
} from '@libreria/papel2d/index.js';
import { aplicarEntrada2D } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

export const beat12 = componerBeatPapel2D({
  numero: 12,
  anclas: ANCLAS,
  fondo: C.lila,
  velos: true,
  titular: { texto: 'EL PUNTO MÁS LIMPIO', palabraAcento: 'LIMPIO', colorAcento: C.verde },
  transicion: secuenciaTransiciones(11, { semilla: 204 }),
  construir({ capas }) {
    const { fondo: capaFondo, medio, heroe, frente } = capas;
    void capaFondo; void medio; void heroe; void frente;
    // TODO ilustración (Fase 2): máximo 2–3 elementos activos, foco único al 100%, 0 tarjetitas HUD de relleno.
    // Los velos protectores (y:0..248 y y:855..1030) se montan en ui.velos (zIndex 15), nunca en capas.medio.
    // Para helpers en utileria/, usa prefijos montar*/armar*/dibujar* (sin prefijo crear* para evitar falsos positivos en lint:beats).
    return {};
  },
  render(o, t, { sfx, duracion }) {
    void o; void t; void sfx; void duracion; void ease; void tramo; void mezcla;
    void anticiparSalida; void llegadaConPeso; void respirarSutil; void aplicarEntrada2D;
    // TODO animación (Fase 2): acción física muda (anticipación -> movimiento principal -> hold de lectura con respirarSutil) como función pura de t.
  },
});
