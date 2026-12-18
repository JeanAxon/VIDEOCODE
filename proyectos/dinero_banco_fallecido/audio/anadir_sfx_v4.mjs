// Añade de forma idempotente los SFX v4 (origen: "v4") a guion.json según §6.10 y §9.1.
// Regla 1: NO toca texto, pausas, duracionMinSeg, voz ni titularSugerido; NO mueve ni borra los 132 SFX originales.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const DIR_AUDIO = path.dirname(fileURLToPath(import.meta.url));
const DIR_PROY = path.resolve(DIR_AUDIO, '..');
const RUTA_GUION = path.join(DIR_PROY, 'guion.json');

const PICO_SFX = {
  bomba_riser_hit: 0.27,
  barrido_papel: 0.19,
  rasgado_ticket: 0.10,
  sello_goma: 0.02,
  pagina_voltea: 0.16,
  puerta_boveda: 0.12,
  tictac_reloj: 0.0,
  tecla_maquina: 0.0,
  odometro_rodar: 0.70,
  glitch_error: 0.0,
  hielo_crujir: 0.05,
  tachon_marcador: 0.0,
  solari_flip: 0.0,
  succion_boveda: 1.10,
  confeti_pop: 0.03,
  moneda_cae: 0.0,
  whoosh_corto: 0.09,
  latido_grave: 0.0,
};

const CLASE_POR_NOMBRE = {
  pop_titulo: 'titulo',
  bomba_riser_hit: 'bomba',
  impacto_suave: 'impacto',
  latido_grave: 'impacto',
  clank_metal: 'metal',
  puerta_boveda: 'metal',
  hielo_crujir: 'metal',
  sello_llenado: 'sello',
  sello_goma: 'sello',
  click_ui: 'ui',
  alerta_ping: 'ui',
  anillo_tintineo: 'ui',
  apriete_tuerca: 'ui',
  rebote_agua: 'ui',
  llave_abrir: 'ui',
  cierre_feliz: 'ui',
  tictac_reloj: 'ui',
  odometro_rodar: 'ui',
  solari_flip: 'ui',
  moneda_cae: 'ui',
  tecla_maquina: 'letra',
  tachon_marcador: 'letra',
  glitch_error: 'bomba',
  confeti_pop: 'bomba',
  whoosh_entrada: 'movimiento',
  whoosh_corto: 'movimiento',
  succion_boveda: 'movimiento',
  barrido_papel: 'trans',
  rasgado_ticket: 'trans',
  pagina_voltea: 'trans',
};

const TRANS_SALIDA = {
  beat_01: { tipo: 'X1', sfx: 'barrido_papel', pan: 0.6 },
  beat_02: { tipo: 'X6', sfx: 'whoosh_entrada', tonoSt: -3 },
  beat_03: { tipo: 'X4', sfx: 'pagina_voltea', pan: -0.4 },
  beat_04: { tipo: 'X1', sfx: 'barrido_papel', pan: -0.6 },
  beat_05: { tipo: 'X2', sfx: 'rasgado_ticket' },
  beat_06: { tipo: 'X6', sfx: 'whoosh_entrada', tonoSt: -3 },
  beat_07: { tipo: 'X3', sfx: 'sello_goma' },
  beat_08: { tipo: 'X2', sfx: 'rasgado_ticket' },
  beat_09: { tipo: 'X1', sfx: 'barrido_papel', pan: 0 },
  beat_10: { tipo: 'X4', sfx: 'pagina_voltea', pan: -0.4 },
  beat_11: { tipo: 'X5', sfx: 'puerta_boveda' },
  beat_12: { tipo: 'X6', sfx: 'whoosh_entrada', tonoSt: -3 },
  beat_13: { tipo: 'X1', sfx: 'barrido_papel', pan: 0 },
  beat_14: { tipo: 'X2', sfx: 'rasgado_ticket' },
  beat_15: { tipo: 'X1', sfx: 'barrido_papel', pan: -0.6 },
  beat_16: { tipo: 'X3', sfx: 'sello_goma' },
  beat_17: { tipo: 'X2', sfx: 'rasgado_ticket' },
  beat_18: { tipo: 'X1', sfx: 'barrido_papel', pan: 0.6 },
  beat_19: { tipo: 'X4', sfx: 'pagina_voltea', pan: -0.4 },
  beat_20: { tipo: 'X6', sfx: 'whoosh_entrada', tonoSt: -3 },
  beat_21: { tipo: 'X4', sfx: 'pagina_voltea', pan: -0.4 },
  beat_22: { tipo: 'X1', sfx: 'barrido_papel', pan: 0 },
  beat_23: { tipo: 'X2', sfx: 'rasgado_ticket' },
  beat_24: { tipo: 'X6', sfx: 'whoosh_entrada', tonoSt: -3 },
  beat_25: { tipo: 'X3', sfx: 'sello_goma' },
  beat_26: { tipo: 'X6', sfx: 'whoosh_entrada', tonoSt: -3 },
  beat_27: null,
};

const DUELO = new Set(['beat_03', 'beat_04', 'beat_06']);

function buscarPalabra(a, needle, occ = 0) {
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '');
  const n = norm(needle);
  let c = 0;
  for (const w of a.palabras || []) {
    if (norm(w.txt).includes(n)) {
      if (c === occ) return w.t0;
      c += 1;
    }
  }
  return a.tBomba;
}

const guion = JSON.parse(fs.readFileSync(RUTA_GUION, 'utf8'));
let totalOrig = 0;
let totalV4 = 0;

for (const beat of guion.beats) {
  const a = ANCLAS[beat.id];
  if (!a) continue;
  const dur = a.duracion;
  const esDuelo = DUELO.has(beat.id);

  // Conservar intactos los SFX originales (quitar solo los origen: 'v4')
  const originales = (beat.sfx || []).filter((s) => s.origen !== 'v4').map((s) => {
    const copia = { ...s };
    copia.clase = CLASE_POR_NOMBRE[s.nombre] || 'ui';
    if (esDuelo && s.nombre === 'pop_titulo') copia.gananciaDb = -3;
    return copia;
  });
  totalOrig += originales.length;

  const nuevos = [];
  const addV4 = (nombre, enSeg, volumenDb, extra = {}) => {
    const t = Math.max(0.01, Math.min(dur - 0.04, Number(enSeg)));
    nuevos.push({
      nombre,
      enSeg: Number(t.toFixed(3)),
      volumenDb,
      clase: extra.clase || CLASE_POR_NOMBRE[nombre] || 'ui',
      ...(extra.pan !== undefined ? { pan: extra.pan } : {}),
      ...(extra.tonoSt !== undefined ? { tonoSt: extra.tonoSt } : {}),
      ...(extra.gananciaDb !== undefined ? { gananciaDb: extra.gananciaDb } : {}),
      origen: 'v4',
    });
  };

  // 1. Bomba (27 beats)
  let tb = a.tBomba;
  if (beat.id === 'beat_25') tb = buscarPalabra(a, 'banco', 1);
  const tv = Math.max(0.06, tb - 0.05);
  const tRiser = Math.max(0.01, tv - PICO_SFX.bomba_riser_hit);
  addV4('bomba_riser_hit', tRiser, -7, {
    clase: 'bomba',
    gananciaDb: esDuelo ? -3 : 0,
  });

  // Si un impacto_suave o clank_metal original cae a ±0.10 s de tv, bajarle gananciaDb -4
  for (const s of originales) {
    if (s.nombre === 'impacto_suave' || s.nombre === 'clank_metal') {
      const ts = typeof s.enSeg === 'number' ? s.enSeg : (s.enProgreso || 0) * dur;
      if (Math.abs(ts - tv) <= 0.1) s.gananciaDb = -4;
    }
  }

  // 2. Transición de salida (26 fronteras)
  const tr = TRANS_SALIDA[beat.id];
  if (tr) {
    const pico = PICO_SFX[tr.sfx] ?? 0.08;
    const tTrans = tr.tipo === 'X3' ? dur - 1 / 30 - pico : dur - 0.08 - pico;
    addV4(tr.sfx, tTrans, -8, {
      clase: tr.tipo === 'X3' ? 'sello' : tr.tipo === 'X5' ? 'metal' : 'trans',
      ...(tr.pan !== undefined ? { pan: tr.pan } : {}),
      ...(tr.tonoSt !== undefined ? { tonoSt: tr.tonoSt } : {}),
    });
  }

  // 3. SFX específicos de letra/objeto (§9.1 — máx 20)
  if (beat.id === 'beat_03') {
    addV4('odometro_rodar', 2.31, -9, { clase: 'ui' });
    addV4('moneda_cae', 3.20, -9, { clase: 'ui', pan: 0.25 });
  } else if (beat.id === 'beat_04') {
    const tErr = buscarPalabra(a, 'error', 0);
    addV4('glitch_error', tErr, -8, { clase: 'bomba' });
  } else if (beat.id === 'beat_05') {
    addV4('hielo_crujir', 1.00, -8, { clase: 'metal' });
  } else if (beat.id === 'beat_07') {
    const tPr = buscarPalabra(a, 'pruebe', 0);
    addV4('tachon_marcador', tPr, -9, { clase: 'letra' });
  } else if (beat.id === 'beat_13') {
    const tUt = buscarPalabra(a, 'utilidades', 0);
    addV4('tachon_marcador', tUt, -9, { clase: 'letra' });
  } else if (beat.id === 'beat_14') {
    addV4('tictac_reloj', 0.90, -10, { clase: 'ui' });
  } else if (beat.id === 'beat_15') {
    addV4('solari_flip', 0.12, -9, { clase: 'ui' });
  } else if (beat.id === 'beat_16') {
    addV4('latido_grave', 4.30, -7, { clase: 'impacto' });
    addV4('succion_boveda', 4.00, -7, { clase: 'movimiento', pan: 0.35 });
    addV4('puerta_boveda', 6.36, -6, { clase: 'metal' });
    for (const s of originales) {
      if (s.nombre === 'clank_metal') s.gananciaDb = -3;
    }
  } else if (['beat_17', 'beat_18', 'beat_19', 'beat_20', 'beat_21'].includes(beat.id)) {
    addV4('solari_flip', 0.14, -9, { clase: 'ui' });
  } else if (beat.id === 'beat_23') {
    const tJu = buscarPalabra(a, 'juicio', 0);
    addV4('tachon_marcador', tJu, -9, { clase: 'letra' });
  } else if (beat.id === 'beat_25') {
    const tFal = buscarPalabra(a, 'fallecimiento', 0);
    addV4('tecla_maquina', tFal, -9, { clase: 'letra' });
  } else if (beat.id === 'beat_27') {
    addV4('confeti_pop', 4.24, -7, { clase: 'bomba' });
  }

  beat.sfx = [...originales, ...nuevos];
  totalV4 += nuevos.length;
}

fs.writeFileSync(RUTA_GUION, JSON.stringify(guion, null, 2) + '\n', 'utf8');
console.log(`[anadir_sfx_v4] Actualizado guion.json: originales=${totalOrig}, v4=${totalV4}, total=${totalOrig + totalV4} (límite <= 212)`);
