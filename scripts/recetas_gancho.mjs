// Recetas del gancho: cómo arranca un video (beats 1 a 3). La elige el dueño o este programa: quien escribe solo dice
// cuáles encajan con el tema y por qué, y aquí se decide contando también resultados y novedad. Queda anotada en proyectos/<id>/receta_gancho.json para comparar resultados en RENDIMIENTO.md.
//
//   npm run receta                                                       las recetas y cómo le ha ido a cada una
//   npm run receta -- --proyecto=<id> --receta=<receta> --confirmado-en-chat   la que nombró el dueño
//   npm run receta -- --proyecto=<id> --encaja="<receta>: <motivo>; <receta>: <motivo>"   2 o 3, de la que mejor encaja a la que menos
//   npm run receta -- --proyecto=<id> --azar [--entre=a,b]               solo si el dueño pide azar; entre las menos usadas, sin repetir
//   npm run receta -- --proyecto=<id>                                    la que tiene y sus instrucciones
//   npm run receta -- --retirar=<receta> --motivo="..." --confirmado-en-chat   deja de ofrecerse, sin perder sus datos (--recuperar=<receta> la devuelve)
//
// RENDIMIENTO.md avisa cuál conviene retirar y qué video que pegó puede volverse receta; decide el dueño.
// Catálogo: reglas/recetas_gancho.json. lazo.mjs importa este archivo: aquí no se importa lazo.mjs arriba.
import fs from 'node:fs';
import path from 'node:path';
import { randomInt } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ID_VALIDO = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;
const leerJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };

const CATALOGO = path.join(RAIZ, 'reglas', 'recetas_gancho.json');
const DATOS = JSON.parse(fs.readFileSync(CATALOGO, 'utf8'));
export const RECETAS = DATOS.recetas;
export const activas = (recetas = RECETAS) => Object.keys(recetas).filter((r) => !recetas[r].retirada);
const ruta = (id, raiz) => path.join(raiz, 'proyectos', id, 'receta_gancho.json');
export const leerReceta = (id, raiz = RAIZ) => {
  const r = leerJson(ruta(id, raiz));
  return r && Object.hasOwn(RECETAS, r.receta) ? r : null;
};

function comprobar(nombre) {
  if (!Object.hasOwn(RECETAS, nombre)) throw new Error(`No existe la receta «${nombre}». Hay: ${Object.keys(RECETAS).join(', ')} (o azar).`);
  return nombre;
}

/** Para elegir: además de existir, no está retirada. */
export function comprobarActiva(nombre) {
  comprobar(nombre);
  if (RECETAS[nombre].retirada) throw new Error(`La receta «${nombre}» está retirada: ${RECETAS[nombre].retirada.motivo}`);
  return nombre;
}

/** Cuántos videos llevan ya cada receta. Los retirados del lote no cuentan. */
export function usos(raiz = RAIZ) {
  const cuenta = Object.fromEntries(Object.keys(RECETAS).map((r) => [r, 0]));
  const dir = path.join(raiz, 'proyectos');
  for (const id of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    const r = leerReceta(id, raiz);
    if (r && !leerJson(path.join(dir, id, 'prediccion.json'))?.retirado) cuenta[r.receta] += 1;
  }
  return cuenta;
}

/** Al azar, pero entre las menos usadas: así todas se prueban las mismas veces. */
export function sortear(raiz = RAIZ, entre = activas(), azar = randomInt) {
  const cuenta = usos(raiz);
  const menos = Math.min(...entre.map((r) => cuenta[comprobarActiva(r)]));
  const bolsa = entre.filter((r) => cuenta[r] === menos);
  return bolsa[azar(bolsa.length)];
}

/** «receta: motivo; receta: motivo» → lista ordenada de la que mejor encaja a la que menos. */
export function leerEncaje(texto) {
  const lista = String(texto || '').split(';').map((x) => x.trim()).filter(Boolean).map((x) => {
    const i = x.indexOf(':');
    return { receta: comprobarActiva((i < 0 ? x : x.slice(0, i)).trim()), motivo: i < 0 ? '' : x.slice(i + 1).trim() };
  });
  if (lista.length < 2 || lista.length > 3 || new Set(lista.map((c) => c.receta)).size !== lista.length) throw new Error('--encaja lleva 2 o 3 recetas distintas, de la que mejor encaja a la que menos, separadas por «;».');
  if (lista.some((c) => c.motivo.length < 15)) throw new Error('Cada receta de --encaja lleva su motivo, atado a este tema: --encaja="amenaza: el ladrón espera a que se vaya; perdida_inmediata: el saldo ya bajó".');
  return lista;
}

const MINIMO_MEDIDOS = 3;
/**
 * Encaje (3, 2, 1 por orden) × resultado (retención de la receta frente a la del canal; solo con 3 medidos) × novedad (la que nunca se
 * ha usado gana un poco). Así manda el tema, pero una receta que rinde mal cede el sitio y una sin probar llega a probarse.
 */
export function puntuar(candidatas, { cuenta, medidas = {}, canal = null }) {
  return candidatas.map((c, i) => {
    const m = medidas[c.receta];
    const resultado = canal && m?.medidos >= MINIMO_MEDIDOS ? Math.min(1.6, Math.max(0.5, m.retencion / canal)) : 1;
    return { ...c, puntos: Number(((3 - i) * resultado * (cuenta[c.receta] ? 1 : 1.6)).toFixed(2)) };
  });
}
/** La de más puntos; en empate, la que mejor encaja. */
export const mejor = (puntuadas) => puntuadas.reduce((a, b) => (b.puntos > a.puntos ? b : a));

async function datosDelCanal(raiz) {
  const { calcularLazo, mediana } = await import('./lazo.mjs');
  try {
    const lazo = calcularLazo(raiz);
    return { medidas: Object.fromEntries(lazo.recetas.map((r) => [r.id, r])), canal: mediana(lazo.estables.map((v) => v.retencionPct)) };
  } catch { return {}; } // sin mediciones todavía
}

/** La más apropiada, sin anotarla todavía: se pasa a elegirReceta(). */
export async function decidirEncaje(texto, raiz = RAIZ) {
  const puntuadas = puntuar(leerEncaje(texto), { cuenta: usos(raiz), ...await datosDelCanal(raiz) });
  const gana = mejor(puntuadas);
  return { receta: gana.receta, elegidaPor: 'encaje', motivo: gana.motivo, candidatas: puntuadas };
}

/** Lo que se le enseña al dueño. */
export const decirReceta = (id, r) => `[receta] ${id}: «${RECETAS[r.receta].nombre}» (${{ azar: 'por sorteo', 'dueño': 'la eligió el dueño', encaje: `la más apropiada: ${r.motivo}` }[r.elegidaPor]}).${r.candidatas ? ` También encajaba: ${r.candidatas.filter((c) => c.receta !== r.receta).map((c) => `«${RECETAS[c.receta].nombre}»`).join(', ')}. Díselo al dueño: puede cambiarla.` : ''}`;

/** Las opciones con cuándo encaja cada una, para decidir --encaja. */
export const guiaEncaje = () => activas().map((id) => `  ${id} — ${RECETAS[id].nombre}. ${RECETAS[id].cuando}`).join('\n');
export const PEDIR_ENCAJE = 'Di qué recetas del gancho encajan con cada tema, de más a menos, y repite la orden con --encaja="<receta>: <motivo>; <receta>: <motivo>" (2 o 3). Si el dueño nombró una: --receta=<esa> --confirmado-en-chat. Si pidió azar: --receta=azar.';

/** `receta`: un nombre del catálogo (lo dijo el dueño), 'azar' o lo que devuelve decidirEncaje(). */
export function elegirReceta(id, receta, { raiz = RAIZ, entre, azar } = {}) {
  if (!ID_VALIDO.test(id || '')) throw new Error('--proyecto no es válido');
  const previa = leerReceta(id, raiz);
  const encaje = typeof receta === 'object';
  if ((encaje || receta === 'azar') && previa) return previa; // repetir hasta que guste sería elegir
  if (!encaje && receta !== 'azar') comprobarActiva(receta);
  if (previa && previa.receta !== receta && fs.existsSync(path.join(raiz, 'salida', id, 'rendimiento.json'))) throw new Error(`${id} ya se publicó con «${previa.receta}»: no se cambia después de medir.`);
  const que = encaje ? receta : receta === 'azar' ? { receta: sortear(raiz, entre, azar), elegidaPor: 'azar' } : { receta, elegidaPor: 'dueño' };
  const datos = { version: 'receta_gancho/1', ...que, fecha: new Date().toISOString() };
  fs.mkdirSync(path.dirname(ruta(id, raiz)), { recursive: true });
  fs.writeFileSync(ruta(id, raiz), `${JSON.stringify(datos, null, 2)}\n`);
  return datos;
}

/** Lo que lee quien escribe el guion. */
export function textoReceta(nombre) {
  const r = RECETAS[comprobar(nombre)];
  return [`Receta del arranque: «${r.nombre}». Ya está elegida: no la cambies ni la mezcles con otra.`,
    ...r.beats.map((b, i) => `  - Beat ${i + 1}: ${b}`),
    ...(r.desarrollo ? ["  Para el video entero, todo a la vez:", ...r.desarrollo.map((m) => `  - ${m}`)] : []),
    `  - Tono de ejemplo (no lo copies): «${r.ejemplo}»`,
    ...(r.requisito ? [`  - ${r.requisito}`] : [])].join('\n');
}

export const mensajeFalta = (id) => `Falta la receta del gancho. Mira cuándo encaja cada una con «npm run receta» y corre: npm run receta -- --proyecto=${id} --encaja="<receta>: <motivo>; <receta>: <motivo>" (2 o 3, de más a menos). Si el dueño nombró una: --receta=<esa> --confirmado-en-chat; si pidió azar: --azar.`;

/** Resultados por receta. `videos` y `estables` vienen de calcularLazo(). */
export function resultados({ videos, estables }, raiz = RAIZ) {
  const cuenta = usos(raiz);
  const ret = (ids) => {
    const xs = estables.filter((v) => ids.includes(v.id)).map((v) => v.retencionPct).sort((a, b) => a - b);
    const m = xs.length >> 1;
    return { medidos: xs.length, retencion: xs.length ? Number((xs.length % 2 ? xs[m] : (xs[m - 1] + xs[m]) / 2).toFixed(1)) : null };
  };
  return Object.entries(RECETAS).map(([id, r]) => ({
    id, nombre: r.nombre, resumen: r.resumen, usos: cuenta[id],
    ...ret(videos.filter((v) => leerReceta(v.id, raiz)?.receta === id).map((v) => v.id)),
    antes: videos.filter((v) => r.evidencia.includes(v.id) && v.retencionPct !== null).map((v) => `${v.id} ${v.retencionPct} %`),
  }));
}

/**
 * Lo que el dueño tendría que decidir. Retirar: 3 medidos y claramente por debajo del canal. Nueva: un video que cumplió la meta con
 * muchas más vistas de lo normal y cuyo arranque no está ya recogido en una receta, o que superó de lejos a la suya.
 */
export function avisosRecetas({ estables, recetas, config }, raiz = RAIZ, { catalogo = RECETAS, revisados = DATOS.videosRevisados } = {}) {
  const med = (xs) => { const o = [...xs].sort((a, b) => a - b); const m = o.length >> 1; return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2; };
  if (!estables.length) return [];
  const canal = med(estables.map((v) => v.retencionPct));
  const vistas = med(estables.map((v) => v.vistas || 0));
  const retirar = recetas.filter((r) => !catalogo[r.id].retirada && r.medidos >= MINIMO_MEDIDOS && r.retencion <= canal - config.cambioRelevantePct)
    .map((r) => ({ tipo: 'retirar', id: r.id, texto: `**Conviene retirar «${r.nombre}»:** ${r.retencion} % en ${r.medidos} videos, frente al ${canal} % del canal.` }));
  const recogidos = new Set([...Object.values(catalogo).flatMap((r) => r.evidencia), ...revisados]);
  const nuevas = estables.filter((v) => {
    if (recogidos.has(v.id) || v.retencionPct < config.meta.retencionPct || v.vistas < 3 * vistas) return false;
    const suya = recetas.find((r) => r.id === leerReceta(v.id, raiz)?.receta);
    return !suya || (suya.medidos >= MINIMO_MEDIDOS && v.retencionPct >= suya.retencion + 2 * config.cambioRelevantePct);
  }).map((v) => ({ tipo: 'nueva', id: v.id, texto: `**Pegó y puede dar una receta nueva: \`${v.id}\`** (${v.retencionPct} %, ${v.vistas} vistas). Mira qué hace su arranque que no hagan las que hay.` }));
  return [...retirar, ...nuevas];
}

/** Retirar o recuperar. Quedan al menos 3 para poder elegir. */
export function cambiarEstado(datos, nombre, motivo = '') {
  if (!Object.hasOwn(datos.recetas, nombre)) throw new Error(`No existe la receta «${nombre}».`);
  const r = datos.recetas[nombre];
  if (!motivo) { delete r.retirada; return datos; }
  if (!r.retirada && activas(datos.recetas).length <= 3) throw new Error('Quedarían menos de 3 recetas: añade otra antes de retirar esta.');
  r.retirada = { fecha: new Date().toISOString().slice(0, 10), motivo };
  return datos;
}

async function principal() {
  try {
    const op = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.length ? v.join('=') : true]; }));
    if (op.retirar || op.recuperar) {
      if (!op['confirmado-en-chat']) throw new Error('Retirar o recuperar una receta lo decide el dueño: con su sí en el chat, añade --confirmado-en-chat.');
      if (op.retirar && typeof op.motivo !== 'string') throw new Error('Falta --motivo="..." (con sus números).');
      cambiarEstado(DATOS, op.retirar || op.recuperar, op.retirar ? op.motivo : '');
      fs.writeFileSync(CATALOGO, `${JSON.stringify(DATOS, null, 2)}\n`);
      console.log(`[receta] «${op.retirar || op.recuperar}» ${op.retirar ? 'retirada: ya no se ofrece' : 'vuelve a ofrecerse'}.`);
    } else if (!op.proyecto) {
      const { calcularLazo } = await import('./lazo.mjs');
      const lazo = calcularLazo();
      for (const a of avisosRecetas(lazo)) console.log(`AVISO: ${a.texto.replaceAll('**', '')}`);
      for (const r of lazo.recetas) {
        console.log(`${r.id} — ${r.nombre}${RECETAS[r.id].retirada ? ` (RETIRADA: ${RECETAS[r.id].retirada.motivo})` : ''}: ${r.resumen}\n   Cuándo: ${RECETAS[r.id].cuando}\n   Elegida en ${r.usos} video(s), ${r.medidos} medido(s)${r.retencion === null ? '' : `, retención mediana ${r.retencion} %`}.${r.antes.length ? ` Parecidos de antes: ${r.antes.join(', ')}.` : ''}${RECETAS[r.id].referencia ? ` ${RECETAS[r.id].referencia}.` : ''}`);
      }
    } else {
      if (op.receta && op.receta !== 'azar' && !op['confirmado-en-chat']) throw new Error('Una receta concreta solo la elige el dueño: si la nombró él en el chat, añade --confirmado-en-chat. Si no, usa --encaja.');
      if (op.encaja || op.azar || op.receta) {
        (await import('./datos_al_dia.mjs')).decirAlDia(); // antes de decidir: puede haber un reporte nuevo
        const r = elegirReceta(op.proyecto, op.encaja ? await decidirEncaje(op.encaja) : op.azar ? 'azar' : op.receta, { entre: typeof op.entre === 'string' ? op.entre.split(',') : undefined });
        console.log(decirReceta(op.proyecto, r));
      }
      const r = leerReceta(op.proyecto);
      if (!r) throw new Error(mensajeFalta(op.proyecto));
      console.log(textoReceta(r.receta));
    }
  } catch (e) { console.error(`[receta] ${e.message}`); process.exitCode = 1; }
}

// Sin await: lazo.mjs importa este archivo y esperarlo aquí arriba bloquearía a los dos.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) principal();
