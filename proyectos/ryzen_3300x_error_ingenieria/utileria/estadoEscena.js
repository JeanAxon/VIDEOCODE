// Estado compartido y colores propios del proyecto ryzen_3300x_error_ingenieria (Papel 2D Cinético).
// Regla narrativa fija: naranja (C.naranja) = 3300X, azul saturado (#2F6BFF) = 3700X.
import { C } from '@libreria/papel2d/index.js';

export const F_SANS = "'Montserrat','Futura Md BT','Bahnschrift','Segoe UI',system-ui,sans-serif";
export const F_MONO = "'JetBrains Mono','Consolas',monospace";

export const AZUL_3700X = '#2F6BFF';
export const NARANJA_3300X = C.naranja; // #FF9F1C
export const DORADO = '#F5B82E';
export const GRIS_CHIP = '#7C8798';
export const GRIS_SUAVE = '#CBD5E1';

export const ACTOS = {
  gancho: C.lila,
  trampaA: C.crema,
  trampaB: C.rosa,
  dosSalas: C.cielo,
  unaSala: C.menta,
  pelea: C.rosa,
  aviso: C.crema,
  monstruo: C.lila,
  nostalgia: C.durazno,
  cta: C.lila,
};

export function crearEstadoEscena() {
  return {
    ultimoBeat: null,
    contadorSacudidas: 0,
  };
}

/** Devuelve una función (indice, respaldo) => tSeg ordenada a partir del mapa sfx de ANCLAS. */
export function tiempoSfx(anclas, n) {
  const id = typeof n === 'string' ? n : `beat_${String(n).padStart(2, '0')}`;
  const mapa = anclas && anclas[id] && anclas[id].sfx ? anclas[id].sfx : {};
  const todos = Object.values(mapa)
    .flatMap((v) => (Array.isArray(v) ? v : [v]))
    .filter((x) => Number.isFinite(x))
    .sort((a, b) => a - b);
  return (idx, respaldo = 1.0) => (idx >= 0 && idx < todos.length ? todos[idx] : respaldo);
}
