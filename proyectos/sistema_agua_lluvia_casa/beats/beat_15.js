// beat_15 — «FILTRO Y DESINFECCIÓN» · esqueleto Papel 2D generado por scripts/generar_esqueleto_beat.mjs
// GUION: "Entonces pasas esa agua por un filtro de carbón y luz ultravioleta o cloro medido. Recién ahí queda lista."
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

export const beat15 = componerBeatPapel2D({
  numero: 15,
  anclas: ANCLAS,
  fondo: C.rosa,
  velos: true,
  titular: { texto: 'FILTRO Y DESINFECCIÓN', palabraAcento: 'DESINFECCIÓN', colorAcento: C.verde },
  transicion: secuenciaTransiciones(14, { semilla: 255 }),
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
