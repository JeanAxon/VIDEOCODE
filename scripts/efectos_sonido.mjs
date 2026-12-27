// Lectura, búsqueda, nivelado y medición de efectos de sonido (0 tokens).
// Lo comparten la mezcla base (`generar_audio.mjs`), la final (`mezcla_pro.mjs`) y la revisión (`auditar_audio.mjs`):
// un efecto se entiende igual en todas partes y ninguno se pierde en silencio.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { cargarCatalogoSfx, normalizarNombreSfx } from './limites_duros.mjs';
import { RAIZ_REPO, leerJsonOpcional } from './nucleo_proyectos.mjs';
import { esFirma } from './firma_sonora.mjs';

export const DIR_SFX = path.join(RAIZ_REPO, 'libreria', 'audio', 'sfx');

/** Variantes que significan LO MISMO. Al repetir un efecto solo se alterna aquí dentro. */
const EQUIVALENTES = [
  ['pop_titulo', 'banco_cc0/pop_01', 'banco_cc0/pop_entrada_01'],
  ['click_ui', 'banco_cc0/click_suave_01'],
  ['whoosh_entrada', 'banco_cc0/whoosh_aire_01', 'banco_cc0/whoosh_aire_02'],
  ['whoosh_corto', 'banco_cc0/whoosh_corto_01', 'banco_cc0/whoosh_rapido_01'],
  ['pagina_voltea', 'banco_cc0/pagina_pasar_01'],
  ['barrido_papel', 'banco_cc0/papel_01'],
];

const PROYECTOS_ANTERIORES = path.join(RAIZ_REPO, 'reglas', 'mezcla_anterior.json');
/** Los videos hechos antes de la mezcla nueva conservan su sonido: decisión del dueño (2026-12-24). */
export const usaMezclaAnterior = (id) => Boolean(leerJsonOpcional(PROYECTOS_ANTERIORES)?.proyectos?.includes(id));

/** Tomas del mismo sonido en el banco ampliado: `paso_madera`, `paso_madera_01`, `paso_madera_02`... */
function tomasDe(nombre) {
  const corto = nombre.replace(/^banco_ampliado\//, '');
  const base = corto.replace(/_\d\d$/, '');
  const tomas = [...cargarCatalogoSfx().aliasDisco].filter(([a, r]) => r === `banco_ampliado/${a}` && a.replace(/_\d\d$/, '') === base && a !== base).map(([a]) => a).sort();
  // Quien pide un sonido libre no recibe por sorpresa una toma que obliga a dar créditos.
  const { indiceCatalogo } = cargarCatalogoSfx(), pideCreditos = (t) => /BY/.test(indiceCatalogo.get(`banco_ampliado/${t}`)?.licencia || '');
  const libres = tomas.filter((t) => !pideCreditos(t));
  if (libres.length && !(tomas.includes(corto) && pideCreditos(corto))) tomas.splice(0, tomas.length, ...libres);
  const i = Math.max(0, tomas.indexOf(corto));
  return [...tomas.slice(i), ...tomas.slice(0, i)];
}

export function variantesDe(nombre) {
  const tomas = tomasDe(nombre);
  if (tomas.length) return tomas;
  const familia = EQUIVALENTES.find((f) => f.includes(nombre));
  return familia ? [nombre, ...familia.filter((x) => x !== nombre)] : [nombre];
}

const primero = (...valores) => valores.find((v) => v !== undefined && v !== null && v !== '');
const num = (v) => (primero(v) !== undefined && Number.isFinite(Number(v)) ? Number(v) : null);

/**
 * Traduce cualquier forma usada en los guiones a una sola.
 * `enSeg` queda relativo al inicio del beat; `sinTiempo` avisa de que nadie dijo cuándo suena.
 */
export function normalizarEfecto(crudo, { duracionSeg = 0 } = {}) {
  const s = typeof crudo === 'string' ? { nombre: crudo } : crudo || {};
  const nombre = normalizarNombreSfx(primero(s.nombre, s.archivo, s.tipo, s.sfx));
  let enSeg = num(primero(s.enSeg, s.tiempoSeg, s.tSeg, s.offsetSeg, s.tRel));
  if (enSeg === null && num(s.enProgreso) !== null) enSeg = num(s.enProgreso) * duracionSeg;
  let volumenDb = num(primero(s.volumenDb, s.volDb));
  if (volumenDb === null && num(s.vol) > 0) volumenDb = 20 * Math.log10(num(s.vol)); // `vol` es lineal, 0..1
  return { ...(typeof crudo === 'string' ? {} : s), nombre, enSeg: enSeg ?? 0, volumenDb, sinTiempo: enSeg === null };
}

/** Ruta del WAV: primero el del proyecto, luego la biblioteca (nombre completo o alias del banco). */
export function resolverEfecto(nombre, dirProyecto = null) {
  const limpio = normalizarNombreSfx(nombre);
  if (!limpio) return null;
  const alias = cargarCatalogoSfx().aliasDisco.get(limpio);
  const candidatas = [
    dirProyecto && path.join(dirProyecto, 'audio', 'sfx', `${limpio}.wav`),
    path.join(DIR_SFX, `${limpio}.wav`),
    alias && path.join(DIR_SFX, `${alias}.wav`),
  ];
  return candidatas.find((r) => r && fs.existsSync(r)) || null;
}

/**
 * Ambientes continuos de `proyectos/<id>/sonidos.json`:
 * "ambientes": [{ "nombre": "ambiente_calle", "desde": "beat_01", "hasta": "beat_04", "volumenDb": 0 }]
 */
export function reunirAmbientes({ tiempos, dirProyecto }) {
  const ambientes = [], faltantes = [];
  const beats = tiempos?.beats || [];
  for (const a of (dirProyecto && leerJsonOpcional(path.join(dirProyecto, 'sonidos.json'))?.ambientes) || []) {
    const nombre = normalizarNombreSfx(a.nombre), ruta = resolverEfecto(nombre, dirProyecto);
    const ini = a.desde ? beats.find((b) => b.id === a.desde) : beats[0];
    const fin = a.hasta ? beats.find((b) => b.id === a.hasta) : beats.at(-1);
    if (!ruta || !ini || !fin || fin.inicioSeg < ini.inicioSeg) faltantes.push(`ambiente ${nombre || '?'}: ${ruta ? 'tramo de beats no válido' : 'sin archivo'}`);
    else ambientes.push({ nombre, ruta, iniSeg: ini.inicioSeg, finSeg: fin.inicioSeg + fin.duracionSeg, volumenDb: num(a.volumenDb) ?? 0 });
  }
  return { ambientes, faltantes };
}

/** Autores que hay que nombrar en la descripción del video (licencias CC BY). */
export function creditosDe(nombres) {
  const { indiceCatalogo } = cargarCatalogoSfx();
  const lineas = nombres.map((n) => indiceCatalogo.get(normalizarNombreSfx(n))).filter((m) => /^CC BY/.test(m?.licencia || '')).map((m) => `«${m.titulo}», de ${m.autor} (${m.licencia}): ${m.pagina}`);
  return [...new Set(lineas)].sort();
}

/** Todos los efectos del guion, con su tiempo absoluto. `faltantes` nunca se ignora: quien llama decide detenerse. */
export function reunirEfectos({ guion, tiempos, dirProyecto }) {
  const efectos = [], faltantes = [];
  const anotar = (crudo, beatId, inicioSeg, duracionSeg) => {
    const e = normalizarEfecto(crudo, { duracionSeg });
    const ruta = resolverEfecto(e.nombre, dirProyecto);
    if (!ruta) faltantes.push(`${beatId}: ${e.nombre || JSON.stringify(crudo)}`);
    else efectos.push({ ...e, beatId, ruta, tAbs: inicioSeg + e.enSeg });
  };
  for (const s of guion?.sfx || []) anotar(s, 'global', 0, Number(tiempos?.duracionTotalSeg) || 0);
  const porId = new Map((guion?.beats || []).map((b) => [b.id, b]));
  for (const t of tiempos?.beats || []) {
    for (const s of porId.get(t.id)?.sfx || []) anotar(s, t.id, t.inicioSeg, t.duracionSeg);
  }
  const amb = reunirAmbientes({ tiempos, dirProyecto });
  const historia = ['misterio', 'historia'].includes(guion?.musica?.pista) && dirProyecto ? leerJsonOpcional(path.join(dirProyecto, 'musica.json')) : null;
  // Solo con la firma sonora: así las mezclas de los demás videos conservan su huella.
  const musica = esFirma(guion?.musica?.pista) ? [guion.musica.pista, (dirProyecto && leerJsonOpcional(path.join(dirProyecto, 'sonidos.json'))?.musica) || null, ...(historia ? [historia] : [])] : null;
  return { efectos, ambientes: amb.ambientes, musica, faltantes: [...faltantes, ...amb.faltantes] };
}

/** Cambia si se añade, quita, mueve o cambia de volumen un efecto: detecta mezclas anticuadas. */
export function huellaEfectos({ efectos, ambientes = [], musica = null }) {
  const datos = efectos.map((e) => [e.nombre, e.tAbs.toFixed(3), e.volumenDb, e.gananciaDb ?? 0, e.pan ?? null, e.tonoSt ?? null, e.clase ?? null]);
  for (const a of ambientes) datos.push([a.nombre, a.iniSeg, a.finSeg, a.volumenDb]);
  if (musica) datos.push(musica);
  return crypto.createHash('sha256').update(JSON.stringify(datos)).digest('hex').slice(0, 16);
}

/* ------------------------------------------------------------------ medición */

const PASO_SEG = 0.0125;
const VENTANA = 4; // 4 pasos = 50 ms
const SUELO_DB = -50; // por debajo, el fondo cuenta como silencio
const REF_VOZ_DB = -20; // en las pausas, el exceso se compara con la voz, no con el silencio
const aDb = (e) => 10 * Math.log10(e + 1e-12);

/**
 * Nivel cada 12,5 ms (ventana de 50 ms) en tres bandas y en total. Se mide por bandas porque
 * un papel agudo se oye bajo una voz grave aunque su nivel total sea menor.
 * Los graves de menos de 200 Hz no cuentan como audibles: el altavoz de un teléfono no los reproduce.
 */
export function medirBandas(L, R, sr = 48000) {
  const paso = Math.round(sr * PASO_SEG), nPasos = Math.max(1, Math.ceil(L.length / paso));
  const cortes = [200, 1000, 4000].map((f) => 1 - Math.exp((-2 * Math.PI * f) / sr));
  const crudo = [0, 1, 2, 3].map(() => new Float64Array(nPasos)); // graves-medios, medios, agudos, total
  for (const canal of [L, R]) {
    const a = [0, 0, 0], b = [0, 0, 0];
    for (let i = 0; i < canal.length; i += 1) {
      const x = canal[i], k = Math.floor(i / paso);
      for (let j = 0; j < 3; j += 1) { a[j] += cortes[j] * (x - a[j]); b[j] += cortes[j] * (a[j] - b[j]); }
      const g = b[1] - b[0], m = b[2] - b[1], h = x - b[2];
      crudo[0][k] += g * g; crudo[1][k] += m * m; crudo[2][k] += h * h; crudo[3][k] += x * x;
    }
  }
  return crudo.map((c) => {
    const s = new Float32Array(nPasos);
    for (let k = 0; k < nPasos; k += 1) {
      let e = 0;
      for (let v = 0; v < VENTANA && k + v < nPasos; v += 1) e += c[k + v];
      s[k] = aDb(e / (2 * paso * VENTANA));
    }
    return s;
  });
}

const maximo = (serie, ini, fin) => { let m = -120; for (let k = ini; k < fin; k += 1) if (serie[k] > m) m = serie[k]; return m; };

/**
 * Compara un efecto con lo que suena a la vez (voz + música).
 * `audible`: dB sobre el fondo en su mejor banda. `exceso`: dB totales sobre el fondo o sobre la voz.
 */
export function compararConFondo(efecto, fondo, tSeg, duracionSeg, desplazado = false) {
  const k0 = Math.max(0, Math.round(tSeg / PASO_SEG));
  const pasos = Math.max(1, Math.ceil(Math.min(duracionSeg, 1.2) / PASO_SEG));
  const base = desplazado ? 0 : k0; // `efecto` aislado empieza en 0; dentro de la mezcla, en k0
  const fin = Math.min(base + pasos, efecto[3].length, fondo[3].length - k0 + base);
  let audible = -120, exceso = -120;
  for (let banda = 0; banda < 3; banda += 1) {
    const pico = maximo(efecto[banda], base, fin);
    for (let k = base; k < fin; k += 1) {
      if (efecto[banda][k] < pico - 10) continue; // la cola del efecto no lo hace audible
      audible = Math.max(audible, efecto[banda][k] - Math.max(SUELO_DB, fondo[banda][k - base + k0]));
    }
  }
  for (let k = base; k < fin; k += 1) exceso = Math.max(exceso, efecto[3][k] - Math.max(REF_VOZ_DB, fondo[3][k - base + k0]));
  return { audible, exceso };
}

/** Ganancia que iguala el volumen de origen: una grabación floja y un efecto sintético parten del mismo nivel. */
export function gananciaNivelado(L, R, sr = 48000, objetivoDb = -14) {
  const m = medirBandas(L, R, sr)[3];
  return Math.max(-12, Math.min(24, objetivoDb - maximo(m, 0, m.length)));
}

/* ------------------------------------------------------------------ revisión */

export const nombreInforme = (reducido = false) => `efectos_mezcla${reducido ? '_movimiento_reducido' : ''}.json`;
export const sha256Archivo = (ruta) => crypto.createHash('sha256').update(fs.readFileSync(ruta)).digest('hex');

export const SE_OYE = [ // lo que se nombra en la voz y el público espera oír: [qué es, palabras, efectos que lo cumplen, el que pone solo el programa]
  ['un caballo', /\bcaballos?\b/, /caballo/, 'caballo_relincho_01'], ['un perro', /\bperr[oa]s?\b/, /perro/, 'perro_ladrido_01'], ['un gato', /\bgat[oa]s?\b(?! hidr)/, /gato/, 'gato_maullido_01'], ['una gallina o un gallo', /\bgall(inas?|os?)\b/, /gall/, 'gallina_cacareo_01'],
  ['una vaca', /\bvacas?\b/, /vaca/, 'vaca_mugido_01'], ['una oveja', /\bovejas?\b/, /oveja/, 'oveja_balido_01'], ['un burro', /\bburros?\b/, /burro/, 'burro_rebuzno_01'], ['un pájaro', /\bp[áa]jaros?\b/, /pajaro|cuervo/, 'pajaro_trino_01'],
  ['un golpe o una caída', /\b(te cae|se cae|te caes|tropiezas?|te golpeas?|se golpea|te pega|te lastimas)\b/, /quejido|grito|golpe|caida/], ['vapor', /\bvapor\b/, /vapor/, 'vapor_escape_01'],
  ['agua', /\b(lluvia|r[íi]o|arroyo|salpica|chorro|hierve)\b/, /agua|lluvia|mar|arroyo|gota|burbuja/], ['pasos', /\b(caminas?|corres?|corre|pasos)\b/, /paso|correr/],
];
/** Lo que se dice y no suena en todo el video. Es un aviso: puede que no se vea en pantalla. */
export function sonidosQueFaltan({ guion, efectos, ambientes = [] }) {
  const suena = [...efectos, ...ambientes].map((e) => e.nombre).join(' ');
  return SE_OYE.flatMap(([que, palabras, vale]) => {
    const b = (guion?.beats || []).find((x) => palabras.test(String(x.texto || x.narracion || '').toLowerCase()));
    return b && !vale.test(suena) ? [`${b.id} nombra ${que} y no se oye: si se ve, ponle su sonido.`] : [];
  });
}

/** Juzga el informe que deja la mezcla. No confía en él si la mezcla o los efectos cambiaron después. */
export function revisarEfectos({ proyecto = null, guion, tiempos, dirProyecto, dirSalida, limites = {}, reducido = false }) {
  if (proyecto && usaMezclaAnterior(proyecto)) {
    return { ok: true, total: 0, tapados: [], excesivos: [], errores: [], avisos: ['Video anterior: conserva su mezcla y no se le revisan los efectos.'] };
  }
  const audibleMin = limites.efectoAudibleMinDb ?? 0;
  const excesoMax = limites.efectoExcesoMaxDb ?? 6;
  const tapadosMaxPct = limites.efectosTapadosMaxPct ?? 10;
  const reunidos = reunirEfectos({ guion, tiempos, dirProyecto });
  const res = { total: reunidos.efectos.length + reunidos.faltantes.length, tapados: [], excesivos: [], avisos: [], errores: [] };
  if (reunidos.faltantes.length) res.errores.push(`${reunidos.faltantes.length} efecto(s) sin archivo: ${reunidos.faltantes.slice(0, 6).join(', ')}`);
  const sinTiempo = reunidos.efectos.filter((e) => e.sinTiempo);
  res.avisos.push(...sonidosQueFaltan({ guion, ...reunidos }));
  if (sinTiempo.length) res.avisos.push(`${sinTiempo.length} efecto(s) sin momento indicado: suenan al inicio de su beat.`);
  if (proyecto && !proyecto.startsWith('_pruebas') && !leerJsonOpcional(path.join(dirProyecto, 'sonidos.json'))) {
    res.errores.push('Falta sonidos.json: haz el diseño de sonido con la skill vc-sonidos y corre npm run efectos:cubrir');
    return { ...res, ok: false };
  }
  if (!res.total && !reunidos.ambientes.length) return { ...res, ok: true };

  const rutaMezcla = path.join(dirSalida, `mezcla_pro${reducido ? '_movimiento_reducido' : ''}.wav`);
  const informe = leerJsonOpcional(path.join(dirSalida, nombreInforme(reducido)));
  if (!fs.existsSync(rutaMezcla) || !informe || informe.mezclaSha256 !== sha256Archivo(rutaMezcla) || informe.huella !== huellaEfectos(reunidos)) {
    res.errores.push('La mezcla final falta o no corresponde a los efectos actuales. Ejecuta: npm run mezcla:pro');
    return { ...res, ok: false };
  }
  if (informe.vozPalabrasDb < 15) res.avisos.push(`La música distrae de la voz: en la zona de las palabras solo sobresale ${informe.vozPalabrasDb} dB (mínimo 15). Quita cambios, instrumentos o fuerza en musica.json.`);
  for (const c of informe.musica?.choques || []) res.avisos.push(`Choque con la música: ${c}`);
  if (!reducido) { // la variante accesible baja los efectos a propósito
    const decir = (e) => `${e.beatId} ${e.nombre} a los ${e.tAbs.toFixed(1)} s`;
    res.tapados = informe.efectos.filter((e) => e.audible < audibleMin).map(decir);
    res.excesivos = informe.efectos.filter((e) => e.exceso > excesoMax).map(decir);
    const pct = (100 * res.tapados.length) / Math.max(1, res.total);
    const texto = `${res.tapados.length} de ${res.total} efectos tapados por la voz o la música: ${res.tapados.slice(0, 6).join(', ')}`;
    if (pct > tapadosMaxPct) res.errores.push(texto);
    else if (res.tapados.length) res.avisos.push(texto);
    if (res.excesivos.length) res.errores.push(`${res.excesivos.length} efecto(s) más fuertes que la voz: ${res.excesivos.slice(0, 6).join(', ')}`);
  }
  return { ...res, ok: !res.errores.length };
}
