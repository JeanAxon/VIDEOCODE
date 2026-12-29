// Música del modo directo: lo que directo.json dice de ella, convertido a lo que entiende la mezcla.
// Un video nuevo usa «Misterio», que se compone a su medida; uno ya empezado conserva la que tenía.
import { DUCKING_MISTERIO, PISTA_MISTERIO } from './musica_misterio.mjs';

/** Bloque `musica` de guion.json. `previo` es el guion anterior del mismo video, si existe. */
export function musicaDirecto(directo, previo = null) {
  const pista = directo.musica || previo?.musica?.pista || PISTA_MISTERIO, misterio = pista === PISTA_MISTERIO;
  // La música de otro canal solo entra si el dueño la pidió para este video (directo.json la marca); va al nivel de siempre.
  const pedida = /^stupy_doo/.test(pista) && Boolean(directo.autorizadaPorDueno || previo?.musica?.autorizadaPorDueno);
  return {
    pista, archivo: `libreria/audio/musica/${pista}.wav`, loop: true, volumenDb: misterio || pedida ? -10 : -16,
    ducking: { threshold: 0.035, ratio: 4.5, attack: 15, release: 220 }, fadeInSeg: 0.25, fadeOutSeg: 0.45, ...(misterio ? DUCKING_MISTERIO : {}),
    ...(pedida ? { autorizadaPorDueno: true, duckingVozDb: -5.5, duckingPausaDb: -1.5 } : {}),
  };
}

/** sonidos.json con los golpes y energías escritos en cada parte: { "texto", "musica": [{ "energia", "palabra"?, "golpe"?, "calla"? }] }. */
export function sonidosDirecto(directo, previo = null) {
  const musica = directo.partes.flatMap((p, i) => [p.musica || []].flat().map((m) => ({ ...m, beat: `beat_${String(i + 1).padStart(2, '0')}` })));
  const { musica: _anterior, ...resto } = previo || { necesidades: [], ambientes: [] };
  return musica.length ? { ...resto, musica } : resto;
}
