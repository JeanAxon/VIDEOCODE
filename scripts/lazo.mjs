// scripts/lazo.mjs — Lazo de mejora tipo PID entre videos (0 tokens, sin red ni navegador).
//
//   P: causa principal del lote medido · I: causa repetida en varios videos · D: tendencia de retención.
// Junta las lecturas del CSV (salida/<id>/rendimiento.json, proyectos/<id>/rasgos.json) y las de las
// capturas (proyectos/<id>/rendimiento/datos.json) y escribe RENDIMIENTO.md: una sola orden para el
// siguiente lote y una línea por video. Ese archivo es lo único que la IA necesita leer.
//
//   npm run lazo                                  recalcula RENDIMIENTO.md y muestra la orden
//   npm run lazo -- --predecir --proyecto=<id> --tipo=formula|cambio|exploratorio --retencion=<pct>
//        --causa=tema|gancho|mitad|cierre|ninguna --cambio="<el único cambio que se prueba>"
//   npm run lazo -- --retirar --proyecto=<id>     saca del lote un video que no se va a publicar
//
// Metas, tamaño de lote y umbrales: reglas/lazo.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { estadoPrueba, listarPruebas } from './pruebas.mjs';
import { leerVersion } from './versiones.mjs';
import { textoLecciones } from './lecciones_guion.mjs';
import { apartado, leerRegistro } from './registro_canal.mjs';
import { avisosRecetas, leerReceta, mensajeFalta, resultados } from './recetas_gancho.mjs';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const CAUSAS = ['tema', 'gancho', 'mitad', 'cierre', 'ninguna'];
const ID_VALIDO = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;
const DIA_MS = 86_400_000;
const CORRECCION = {
  gancho: 'cambia solo el gancho: que la pérdida o la sorpresa se vea antes de los 3 s y que entre los segundos 4 y 11 llegue algo nuevo (una consecuencia, un giro o una pregunta que obligue a seguir)',
  mitad: 'cambia solo la mitad: adelanta el giro y abre una pregunta nueva antes de la caída',
  cierre: 'cambia solo el cierre: da una razón concreta para enviárselo a un familiar',
  tema: 'cambia solo el tema: uno que le pueda pasar a cualquiera, con la misma estructura',
};

export const leerJson = (ruta) => {
  try { return JSON.parse(fs.readFileSync(ruta, 'utf8')); } catch { return null; }
};

export function escribir(ruta, contenido) {
  fs.mkdirSync(path.dirname(ruta), { recursive: true });
  const temporal = `${ruta}.tmp_${process.pid}`;
  fs.writeFileSync(temporal, typeof contenido === 'string' ? contenido : `${JSON.stringify(contenido, null, 2)}\n`);
  fs.renameSync(temporal, ruta);
}

export const num = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
const red = (v, d = 1) => (v === null ? null : Number(v.toFixed(d)));
export const mediana = (xs) => {
  const o = xs.filter((x) => x !== null).sort((a, b) => a - b);
  if (!o.length) return null;
  const m = o.length >> 1;
  return red(o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2);
};

/** Acepta la fecha de Facebook (MM/DD/AAAA HH:mm) y la ISO; siempre en hora local. */
export function fechaMs(texto) {
  const s = String(texto || '');
  const fb = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/);
  if (fb) return new Date(+fb[3], fb[1] - 1, +fb[2], +(fb[4] || 0), +(fb[5] || 0)).getTime();
  const dia = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const ms = dia ? new Date(+dia[1], dia[2] - 1, +dia[3], 12).getTime() : Date.parse(s);
  return Number.isFinite(ms) ? ms : null;
}
export const diaTexto = (ms) => {
  if (ms === null) return null;
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const leerConfig = (raiz = RAIZ) => leerJson(path.join(raiz, 'reglas', 'lazo.json'));
export const leerPrediccion = (id, raiz = RAIZ) => leerJson(path.join(raiz, 'proyectos', id, 'prediccion.json'));
export function listarProyectos(raiz = RAIZ) {
  const dir = path.join(raiz, 'proyectos');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && ID_VALIDO.test(e.name)).map((e) => e.name).sort();
}

/** ¿La fecha de las capturas es la de esta publicación? Con margen de un día por la zona horaria del CSV. */
const mismaFecha = (a, b) => a !== null && b !== null && Math.abs(a - b) < 2 * DIA_MS;

/** Publicación principal del proyecto según el CSV: la que el dueño capturó o, si no hay capturas, la de más vistas. */
export function publicacionPrincipal(id, raiz = RAIZ) {
  const r = leerJson(path.join(raiz, 'salida', id, 'rendimiento.json'));
  const pubs = [...(r?.publicaciones || [])].sort((a, b) => (b.vistas || 0) - (a.vistas || 0));
  const capturada = fechaMs(leerJson(path.join(raiz, 'proyectos', id, 'rendimiento', 'datos.json'))?.publicado);
  const pub = pubs.find((p) => mismaFecha(fechaMs(p.fecha), capturada)) || pubs[0];
  return pub ? { ...pub, datosHasta: pub.datosHasta || r.generadoEn } : null;
}

function normalizarLectura(l, publicadoMs, leidaMs, origen) {
  const vistas = num(l.vistas);
  const por1k = (n) => (vistas && num(n) !== null ? red((num(n) / vistas) * 1000, 2) : null);
  const dur = num(l.duracionSeg);
  const positivo = (x) => (num(x) > 0 ? num(x) : null); // Facebook exporta 0 cuando todavía no tiene el dato
  const seg = positivo(l.segundosMedios);
  return {
    origen, leidaMs,
    // Una captura trae el día, no la hora: se cuentan días de calendario.
    dias: publicadoMs !== null && leidaMs !== null ? red((leidaMs - (origen === 'captura' ? fechaMs(diaTexto(publicadoMs)) : publicadoMs)) / DIA_MS) : null,
    vistas, segundosMedios: seg,
    retencionPct: positivo(l.retencionPct) ?? (dur && seg !== null ? red((seg / dur) * 100) : null),
    comp1k: por1k(l.compartidos), com1k: por1k(l.comentarios), guard1k: por1k(l.guardados),
    ret3sPct: num(l.ret3sPct), ret20sPct: num(l.ret20sPct), mayorCaidaSeg: num(l.mayorCaidaSeg), nota: l.nota || null,
  };
}

/**
 * Una causa por video. Lo que separa gancho de mitad es cuánta gente llega a los 20 s: la mayor caída está entre los
 * segundos 4 y 11 hasta en los videos buenos, así que solo dice algo cuando ocurre tarde. Sin esos datos es hipótesis.
 */
export function diagnosticar(v, meta) {
  if (v.retencionPct === null) return { causa: null, segura: false };
  if (v.retencionPct < meta.retencionPct) {
    if (num(v.ret20sPct) !== null) return { causa: v.ret20sPct < meta.ret20sGanchoPct ? 'gancho' : 'mitad', segura: true };
    if (v.mayorCaidaSeg !== null && v.mayorCaidaSeg > meta.segundosGancho) return { causa: 'mitad', segura: true };
    return { causa: v.retencionPct < meta.retencionGanchoPct ? 'gancho' : 'mitad', segura: false };
  }
  if (v.comp1k !== null && v.comp1k < meta.compartidosPor1k) return { causa: 'cierre', segura: true };
  if (v.vistas !== null && v.vistas < meta.vistasTema) return { causa: 'tema', segura: false };
  return { causa: 'ninguna', segura: true };
}

export function resumirVideo(id, config, raiz = RAIZ) {
  const dir = path.join(raiz, 'proyectos', id);
  const pub = publicacionPrincipal(id, raiz);
  const capturas = leerJson(path.join(dir, 'rendimiento', 'datos.json'));
  if (!pub && !capturas?.lecturas?.length) return null;
  const rasgos = leerJson(path.join(dir, 'rasgos.json'));
  const publicadoMs = fechaMs(pub?.fecha ?? capturas?.publicado);
  const duracionSeg = num(pub?.duracionSeg ?? capturas?.duracionSeg);
  const lecturas = [];
  if (!rasgos || rasgos.publicacion?.idPublicacion === pub?.idPublicacion) {
    for (const l of rasgos?.lecturas || []) lecturas.push(normalizarLectura({ duracionSeg, ...l }, publicadoMs, fechaMs(l.datosGeneradosEn), 'csv'));
  }
  if (pub) lecturas.push(normalizarLectura(pub, publicadoMs, fechaMs(pub.datosHasta), 'csv'));
  // Un video publicado dos veces: las capturas de la otra publicación no se mezclan con la principal.
  const capturadoMs = fechaMs(capturas?.publicado);
  const mismaPublicacion = !pub || capturadoMs === null || mismaFecha(capturadoMs, publicadoMs);
  for (const l of mismaPublicacion ? capturas?.lecturas || [] : []) lecturas.push(normalizarLectura({ duracionSeg, ...l }, publicadoMs, fechaMs(l.fecha), 'captura'));
  lecturas.sort((a, b) => (a.leidaMs ?? 0) - (b.leidaMs ?? 0));

  // Las capturas del dueño son los datos finales, tengan los días que tengan: las sube cuando el video ya no crece (decisión
  // suya, 2026-12-27). Sin capturas, vale la primera lectura estable (Día 7), no la más reciente.
  const conRet = lecturas.filter((l) => l.retencionPct !== null && l.vistas > 0);
  const estable = conRet.find((l) => l.dias !== null && l.dias >= config.diaEstable);
  const captura = conRet.findLast((l) => l.origen === 'captura');
  const elegida = captura || estable || conRet.at(-1) || lecturas.at(-1);
  const ultima = (campo) => lecturas.findLast((l) => l[campo] !== null)?.[campo] ?? null;
  const prediccion = leerPrediccion(id, raiz);
  const v = {
    id, publicadoMs, duracionSeg, ...elegida,
    ret3sPct: ultima('ret3sPct'), ret20sPct: ultima('ret20sPct'), mayorCaidaSeg: ultima('mayorCaidaSeg'),
    medido: Boolean(estable || captura),
    ventana: estable ? 'dia7' : elegida.dias !== null && elegida.dias >= config.diaAlerta ? 'dia2' : 'pronto',
    lote: prediccion && !prediccion.retirado ? prediccion.lote : null, prediccion,
  };
  return { ...v, ...diagnosticar(v, config.meta) };
}

const contar = (videos) => {
  const c = {};
  for (const v of videos) if (v.causa && v.causa !== 'ninguna') c[v.causa] = (c[v.causa] || 0) + 1;
  return Object.entries(c).sort((a, b) => b[1] - a[1]);
};

/** Calcula P, I y D sobre los videos con lectura estable, del más antiguo al más nuevo. */
export function calcularPID(estables, config, loteBase = null) {
  const n = config.tamanoLote;
  const base = loteBase?.length ? loteBase : estables.slice(-n);
  const [causaP, vecesP] = contar(base)[0] || ['ninguna', 0];
  const ret = mediana(base.map((v) => v.retencionPct));
  const ventana = estables.slice(-config.ventanaAcumulada);
  const [causaI, vecesI] = contar(ventana)[0] || ['ninguna', 0];
  const segurasI = ventana.filter((v) => v.causa === causaI && v.segura).length;
  const ahora = mediana(estables.slice(-n).map((v) => v.retencionPct));
  const antes = estables.length >= 2 * n ? mediana(estables.slice(-2 * n, -n).map((v) => v.retencionPct)) : null;
  const cambio = antes === null || ahora === null ? null : red(ahora - antes);
  // La fórmula a copiar: primero los videos que cumplen toda la meta; entre ellos, el de más retención.
  const formula = estables.filter((v) => v.vistas >= config.meta.vistasTema)
    .sort((a, b) => (b.causa === 'ninguna') - (a.causa === 'ninguna') || b.retencionPct - a.retencionPct)[0] || null;

  let orden;
  if (!base.length) orden = 'Aún no hay videos medidos: mide antes de corregir.';
  else if (cambio !== null && cambio <= -config.cambioRelevantePct && formula) orden = `FRENA: la retención cayó ${Math.abs(cambio)} puntos. Vuelve a la estructura de \`${formula.id}\` y no pruebes cambios en los videos de fórmula.`;
  else if (causaP !== 'ninguna') orden = `CORRIGE ${causaP.toUpperCase()}: ${CORRECCION[causaP]}. Pruébalo en 1 video; los de fórmula copian la estructura de \`${formula?.id ?? 'tu mejor video'}\`.`;
  else orden = 'MANTÉN: el lote cumple la meta. Repite la fórmula y explora un tema nuevo.';
  return {
    orden, formula: formula?.id ?? null,
    P: { causa: causaP, veces: vecesP, de: base.length, retencionPct: ret, errorPct: ret === null ? null : red(config.meta.retencionPct - ret) },
    I: { causa: causaI, veces: vecesI, de: ventana.length, seguras: segurasI, candidataRegla: segurasI >= config.vecesParaRegla },
    D: { ahora, antes, cambio },
  };
}

/** Un solo video no prueba nada: a favor se repite, en contra se descarta. */
export function juzgarCambio(v, basePct, config) {
  if (v.prediccion?.tipo !== 'cambio' || basePct === null || v.retencionPct === null) return null;
  const dif = red(v.retencionPct - basePct);
  if (dif >= config.cambioRelevantePct) return { dif, decision: 'repetir para confirmar' };
  if (dif <= -config.cambioRelevantePct) return { dif, decision: 'descartar' };
  return { dif, decision: 'no concluyente' };
}

const NOMBRE_MODO = { pesado: 'Pesado', auto: 'Flash 2D', rapido: 'Rápido (retirado)', chat: 'Chat' };
export const SIN_MODO = 'Sin dato del modo';

/**
 * Con qué modo se hizo un video. Flash 3D se reconoce por directo.json; los demás, por lo anotado en el registro del reparto,
 * modo.json o proyecto.json. En proyecto.json «modo» a veces guarda el estilo (papel2d, hibrido…): eso no dice el modo.
 */
export function modoDe(id, raiz = RAIZ) {
  const de = (n) => leerJson(path.join(raiz, 'proyectos', id, n));
  if (fs.existsSync(path.join(raiz, 'proyectos', id, 'directo.json'))) return 'Flash 3D';
  const dicho = [de('.reparto.json')?.modo?.modo, de('modo.json')?.modo, de('proyecto.json')?.modo].find((m) => Object.hasOwn(NOMBRE_MODO, m));
  return dicho ? NOMBRE_MODO[dicho] : SIN_MODO;
}

/** Una fila por modo. El gasto sale solo de medicion.json (medido); salida/<id>/gasto_tokens.json es una estimación y no entra. */
export function porModo(videos, ids, raiz = RAIZ) {
  const filas = new Map(), contadas = new Set();
  const fila = (modo) => filas.get(modo) || filas.set(modo, { modo, videos: [], gastos: [] }).get(modo);
  for (const v of videos) fila(modoDe(v.id, raiz)).videos.push(v);
  for (const id of ids) {
    const g = leerJson(path.join(raiz, 'proyectos', id, 'medicion.json'));
    if (/ensayo/.test(id) || num(g?.tokens) === null || num(g?.usd) === null) continue;
    const marca = `${g.sesion ?? id}:${g.tokens}`; // una versión hecha en el mismo chat repite la medida: se cuenta una vez
    if (contadas.has(marca)) continue;
    contadas.add(marca);
    fila(modoDe(id, raiz)).gastos.push(g);
  }
  return [...filas.values()].map((f) => {
    const medidos = f.videos.filter((v) => v.medido && v.retencionPct !== null);
    return {
      modo: f.modo, videos: f.videos.length, medidos: medidos.length,
      retencion: mediana(medidos.map((v) => v.retencionPct)), comp1k: mediana(medidos.map((v) => v.comp1k)),
      conGasto: f.gastos.length, tokensM: mediana(f.gastos.map((g) => g.tokens / 1e6)), usd: mediana(f.gastos.map((g) => num(g.usd))),
    };
  }).sort((a, b) => (a.modo === SIN_MODO) - (b.modo === SIN_MODO) || a.modo.localeCompare(b.modo));
}

/** La comparación que pidió el dueño; con menos de 3 medidos en un lado no se concluye nada. */
export function compararModos(modos) {
  const lados = ['Flash 3D', 'Pesado'].map((n) => modos.find((m) => m.modo === n) || { modo: n, medidos: 0 });
  const cortos = lados.filter((m) => m.medidos < 3);
  if (cortos.length) return `**Flash 3D frente a Pesado:** todavía sin conclusión (${cortos.map((m) => `${m.modo}: ${m.medidos} medidos`).join(', ')}; hacen falta 3 en cada uno).`;
  const [f, p] = lados, dif = red(f.retencion - p.retencion);
  return `**Flash 3D frente a Pesado:** Flash 3D ${dif === 0 ? 'retiene lo mismo que Pesado' : `retiene ${Math.abs(dif)} puntos ${dif > 0 ? 'más' : 'menos'} que Pesado`} y logra ${dato(f.comp1k)} compartidos por mil frente a ${dato(p.comp1k)} (medianas; los temas cambian, así que no prueba que sea por el modo).`;
}

export function calcularLazo(raiz = RAIZ) {
  const config = leerConfig(raiz);
  if (!config) throw new Error('Falta reglas/lazo.json');
  const ids = listarProyectos(raiz);
  const videos = ids.map((id) => resumirVideo(id, config, raiz)).filter(Boolean)
    .sort((a, b) => (a.publicadoMs ?? 0) - (b.publicadoMs ?? 0));
  const estables = videos.filter((v) => v.medido && v.retencionPct !== null);
  const lotes = new Map();
  const registro = leerRegistro(raiz);
  for (const id of ids) {
    const p = leerPrediccion(id, raiz);
    if (!p || p.retirado || !Number.isInteger(p.lote) || estadoPrueba(id, raiz) === 'prueba') continue;
    const video = videos.find((v) => v.id === id) || null;
    if (!video && apartado(registro, id)) continue; // el dueño lo archivó sin publicarlo: deja libre su sitio
    if (!lotes.has(p.lote)) lotes.set(p.lote, { numero: p.lote, miembros: [] });
    lotes.get(p.lote).miembros.push({ id, prediccion: p, video, medido: Boolean(video?.medido) });
  }
  const lista = [...lotes.values()].sort((a, b) => a.numero - b.numero);
  for (const l of lista) {
    l.lleno = l.miembros.length >= config.tamanoLote;
    l.cerrado = l.lleno && l.miembros.every((m) => m.medido);
    const previos = estables.filter((v) => v.lote === null || v.lote < l.numero).slice(-config.ventanaBase);
    l.basePct = mediana(previos.map((v) => v.retencionPct));
    for (const m of l.miembros) m.juicio = m.medido ? juzgarCambio(m.video, l.basePct, config) : null;
  }
  const ultimoCerrado = lista.filter((l) => l.cerrado).at(-1);
  return { config, videos, estables, lotes: lista, recetas: resultados({ videos, estables }, raiz), modos: porModo(videos, ids, raiz), pid: calcularPID(estables, config, ultimoCerrado?.miembros.map((m) => m.video)) };
}

// Lo escribe quien lee las capturas cuando Facebook muestra «--»: no falta nada por subir.
const SIN_20S = /Facebook no da/i;
const dato = (v, sufijo = '') => (v === null || v === undefined ? '—' : `${v}${sufijo}`);

export function redactar({ config, videos, lotes, pid, recetas = [], modos = [], avisos = [], pruebas = [], lecciones = '' }, ahora = Date.now()) {
  const { P, I, D } = pid;
  const signo = D.cambio > 0 ? '+' : '';
  const l = [
    '# RENDIMIENTO — lazo de mejora del canal', '',
    '> Autogenerado por `npm run rendimiento` y `npm run lazo`. No se edita a mano. Basta leer este archivo: no abras capturas, CSV ni postmortems.', '',
    `**Orden para el siguiente lote:** ${pid.orden}`, '',
    `- **Meta:** retención ≥ ${config.meta.retencionPct} % y ≥ ${config.meta.compartidosPor1k} compartidos por mil vistas.`,
    `- **P (ahora):** ${P.causa} en ${P.veces} de ${P.de}; retención mediana ${dato(P.retencionPct, ' %')}, faltan ${dato(P.errorPct === null ? null : Math.max(0, P.errorPct))} puntos.`,
    `- **I (acumulado):** ${I.causa} en ${I.veces} de los últimos ${I.de}, ${I.seguras} con causa confirmada${I.candidataRegla ? ' → **candidata a regla**' : ' → todavía no es regla'}.`,
    `- **D (tendencia):** ${D.cambio === null ? 'faltan videos para medirla' : `${D.antes} % → ${D.ahora} % (${signo}${D.cambio}); se considera ruido por debajo de ${config.cambioRelevantePct}`}.`, '',
    '## Lote', '',
  ];
  const lote = lotes.at(-1);
  if (!lote) l.push('Sin lote abierto. El próximo video abre el lote 1 con `npm run lazo -- --predecir …`.');
  else {
    l.push(`Lote ${lote.numero}: ${lote.miembros.length}/${config.tamanoLote} videos, ${lote.miembros.filter((m) => m.medido).length} medidos${lote.cerrado ? ' · **cerrado**' : ''}. Base: ${dato(lote.basePct, ' %')}.`, '',
      '| Video | Tipo | Cambio probado | Predicho | Real | Decisión |', '|---|---|---|---:|---:|---|');
    for (const m of lote.miembros) l.push(`| \`${m.id}\` | ${m.prediccion.tipo} | ${m.prediccion.cambio.replaceAll('|', '/')} | ${m.prediccion.retencionPct} % | ${dato(m.medido ? m.video.retencionPct : null, ' %')} | ${m.juicio ? `${m.juicio.decision} (${m.juicio.dif})` : '—'} |`);
  }
  if (avisos.length) l.push('', '## Decisiones del dueño sobre recetas', '', ...avisos.map((a) => `- ${a.texto}`));
  if (recetas.some((r) => r.usos)) {
    l.push('', '## Recetas del gancho', '', 'Se eligen con `npm run receta`: el dueño, la más apropiada para el tema o el sorteo. Con menos de 3 medidos no se saca conclusión.', '',
      '| Receta | Videos | Medidos | Ret % mediana |', '|---|---:|---:|---:|');
    for (const r of recetas) l.push(`| ${r.nombre} | ${r.usos} | ${r.medidos} | ${dato(r.retencion)} |`);
  }
  if (modos.length) {
    l.push('', '## Por modo de producción', '', compararModos(modos), '',
      'Videos = publicados. Gasto = mediana por video de lo medido en `medicion.json` (también sin publicar; las estimaciones no entran).', '',
      '| Modo | Videos | Medidos | Ret % mediana | Comp/1k mediana | Gasto medido |', '|---|---:|---:|---:|---:|---|');
    for (const m of modos) l.push(`| ${m.modo} | ${m.videos} | ${m.medidos} | ${dato(m.retencion)} | ${dato(m.comp1k)} | ${m.conGasto ? `${m.tokensM} M tokens · ${m.usd} USD (${m.conGasto} video${m.conGasto > 1 ? 's' : ''})` : 'sin medir'} |`);
  }
  l.push('', '## Videos (del más nuevo al más antiguo)', '',
    `Lectura: las capturas del dueño, que son finales; sin ellas, la primera desde el Día ${config.diaEstable}; «*» = todavía sin medir. Causa con «?» = hipótesis, falta el % que llega a los 20 s (menos de ${config.meta.ret20sGanchoPct} % = gancho; más = mitad).`, '',
    '| Video | Publicado | Día | Vistas | Ret % | 3 s % | 20 s % | Caída s | Comp/1k | Com/1k | Guard/1k | Causa |', '|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|');
  for (const v of [...videos].reverse()) {
    l.push(`| \`${v.id}\` | ${dato(diaTexto(v.publicadoMs))} | ${dato(v.dias === null ? null : Math.round(v.dias))}${v.medido ? '' : '*'} | ${dato(v.vistas)} | ${dato(v.retencionPct)} | ${dato(v.ret3sPct)} | ${v.ret20sPct === null && SIN_20S.test(v.nota || '') ? 'FB no lo da' : dato(v.ret20sPct)} | ${dato(v.mayorCaidaSeg)} | ${dato(v.comp1k)} | ${dato(v.com1k)} | ${dato(v.guard1k)} | ${v.causa ? `${v.causa}${v.segura ? '' : '?'}` : '—'} |`);
  }
  const sinCapturas = videos.filter((v) => !v.medido).map((v) => `\`${v.id}\``);
  if (sinCapturas.length) l.push('', `**Datos incompletos** (publicados, «*»): ${sinCapturas.join(', ')}. No cuentan en las conclusiones hasta tener sus capturas.`);
  if (pruebas.length) l.push('', `**En pruebas** (sin publicar, fuera del plan hasta pasarlos a oficial): ${pruebas.map((p) => `\`${p.id}\`${p.conVideo ? '' : ' (sin video)'}`).join(', ')}.`);
  if (lecciones) l.push('', '## Antes de escribir un guion', '', lecciones);
  l.push('', `_Actualizado: ${diaTexto(ahora)}_`, '');
  return l.join('\n');
}

export function actualizarLazo(raiz = RAIZ) {
  const lazo = calcularLazo(raiz);
  escribir(path.join(raiz, 'RENDIMIENTO.md'), redactar({ ...lazo, avisos: avisosRecetas(lazo, raiz), pruebas: listarPruebas(raiz), lecciones: textoLecciones(raiz, lazo.pid.formula) }));
  return lazo;
}

/** Compuerta: un video nuevo no compila guion sin predicción registrada. Devuelve el motivo o null. */
export function motivoPrediccion(id, raiz = RAIZ) {
  const config = leerConfig(raiz);
  if (!config || !ID_VALIDO.test(id) || config.exentos.includes(id) || estadoPrueba(id, raiz) || leerVersion(id, raiz)) return null; // una versión corrige un video ya hecho: no ocupa sitio en el plan
  const p = leerPrediccion(id, raiz);
  if (p && !p.retirado && Number.isInteger(p.lote) && num(p.retencionPct) !== null && p.cambio) return null;
  return `Falta la predicción del video. Lee RENDIMIENTO.md y registra: npm run lazo -- --predecir --proyecto=${id} --tipo=formula|cambio|exploratorio --retencion=<pct> --causa=<causa> --cambio="<único cambio>"`;
}

/** Cuántos videos nuevos caben antes de que falten mediciones: { libres, faltan }. */
export function cupoLazo(raiz = RAIZ) {
  const { config, lotes } = calcularLazo(raiz);
  if (config.lotesEnMedicion === null) return { libres: Infinity, faltan: [] }; // sin límite (dueño, 2026-12-30)
  const midiendo = lotes.filter((l) => !l.cerrado);
  const abierto = lotes.at(-1) && !lotes.at(-1).lleno ? config.tamanoLote - lotes.at(-1).miembros.length : 0;
  // Un lote abierto ya cuenta como «en medición»: es la misma cuenta que hace predecir() al llenarse.
  const nuevos = Math.max(0, config.lotesEnMedicion + 1 - midiendo.length) * config.tamanoLote;
  const faltan = midiendo.filter((l) => l.lleno).flatMap((l) => l.miembros.filter((m) => !m.medido).map((m) => m.id));
  return { libres: abierto + nuevos, faltan };
}

/** Los tipos que aún admite el lote actual. */
export function tiposLibres(raiz = RAIZ) {
  const { config, lotes } = calcularLazo(raiz);
  if (config.lotesEnMedicion === null) return Object.keys(config.reparto);
  const abierto = lotes.at(-1) && !lotes.at(-1).lleno ? lotes.at(-1) : null;
  return Object.entries(config.reparto).filter(([tipo, max]) => (abierto?.miembros || []).filter((m) => m.prediccion.tipo === tipo).length < max).map(([t]) => t);
}

export function predecir({ id, tipo, retencionPct, causa, cambio }, raiz = RAIZ) {
  const { config, lotes, videos } = calcularLazo(raiz);
  if (!ID_VALIDO.test(id || '')) throw new Error('--proyecto no es válido');
  if (config.exentos.includes(id)) throw new Error(`${id} es anterior al lazo: no lleva predicción`);
  if (!Object.hasOwn(config.reparto, tipo)) throw new Error(`--tipo debe ser: ${Object.keys(config.reparto).join(', ')}`);
  if (!CAUSAS.includes(causa)) throw new Error(`--causa debe ser: ${CAUSAS.join(', ')}`);
  if (num(retencionPct) === null || retencionPct <= 0 || retencionPct > 100) throw new Error('--retencion debe ser un porcentaje entre 0 y 100');
  if (!String(cambio || '').trim()) throw new Error('--cambio no puede ir vacío (en un video de fórmula, escribe qué fórmula repite)');
  if (videos.some((v) => v.id === id)) throw new Error(`${id} ya tiene resultados: la predicción no se escribe después de medir`);

  const previa = leerPrediccion(id, raiz);
  const ultimo = lotes.at(-1);
  let numero;
  if (previa && !previa.retirado) numero = previa.lote;
  else if (config.lotesEnMedicion === null) { // sin límite: el primer grupo con sitio para ese tipo, o uno nuevo
    const conSitio = lotes.find((l) => !l.lleno && l.miembros.filter((m) => m.prediccion.tipo === tipo).length < config.reparto[tipo]);
    numero = conSitio?.numero ?? (ultimo?.numero ?? 0) + 1;
  } else if (ultimo && !ultimo.lleno) numero = ultimo.numero;
  else {
    const midiendo = lotes.filter((l) => !l.cerrado);
    if (midiendo.length > config.lotesEnMedicion) {
      const faltan = midiendo.flatMap((l) => l.miembros.filter((m) => !m.medido).map((m) => m.id));
      throw new Error(`No se abre un lote nuevo: falta medir ${faltan.join(', ')}. Deja sus capturas en proyectos/<id>/rendimiento/ cuando dejen de crecer y corre npm run rendimiento.`);
    }
    numero = (ultimo?.numero ?? 0) + 1;
  }
  const ocupados = (lotes.find((l) => l.numero === numero)?.miembros || []).filter((m) => m.id !== id && m.prediccion.tipo === tipo).length;
  if (ocupados >= config.reparto[tipo]) throw new Error(`El lote ${numero} ya tiene ${ocupados} video(s) de tipo «${tipo}» (reparto: ${JSON.stringify(config.reparto)})`);
  const datos = { version: 'prediccion/1', proyecto: id, lote: numero, tipo, retencionPct: Number(retencionPct), causa, cambio: String(cambio).trim(), registradaEn: new Date().toISOString() };
  escribir(path.join(raiz, 'proyectos', id, 'prediccion.json'), datos);
  fs.mkdirSync(path.join(raiz, 'proyectos', id, 'rendimiento'), { recursive: true });
  return datos;
}

export function retirar(id, raiz = RAIZ) {
  const p = ID_VALIDO.test(id || '') ? leerPrediccion(id, raiz) : null;
  if (!p) throw new Error('Ese proyecto no tiene predicción');
  if (resumirVideo(id, leerConfig(raiz), raiz)) throw new Error(`${id} ya se publicó: un mal resultado también cuenta y no se retira`);
  escribir(path.join(raiz, 'proyectos', id, 'prediccion.json'), { ...p, retirado: true });
}

export const argumentos = (argv) => Object.fromEntries(argv.map((a) => {
  const i = a.indexOf('=');
  return i < 0 ? [a.replace(/^--/, ''), true] : [a.slice(0, i).replace(/^--/, ''), a.slice(i + 1)];
}));

export const esDirecto = (url) => Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(url);

if (esDirecto(import.meta.url)) {
  try {
    const a = argumentos(process.argv.slice(2));
    if (a.predecir) {
      // Los que ya tenían predicción antes de las recetas siguen como estaban.
      if (!leerReceta(a.proyecto || '') && !leerPrediccion(a.proyecto || '')) throw new Error(mensajeFalta(a.proyecto));
      const p = predecir({ id: a.proyecto, tipo: a.tipo, retencionPct: a.retencion, causa: a.causa, cambio: a.cambio });
      console.log(`[lazo] ${p.proyecto}: lote ${p.lote}, tipo ${p.tipo}, predice ${p.retencionPct} %.`);
    } else if (a.retirar) {
      retirar(a.proyecto);
      console.log(`[lazo] ${a.proyecto} sale de su lote.`);
    }
    const { pid, videos, estables } = actualizarLazo();
    console.log(`[lazo] ${videos.length} videos, ${estables.length} medidos → RENDIMIENTO.md`);
    console.log(`[lazo] ${pid.orden}`);
  } catch (e) {
    console.error(`[lazo] ${e.message}`);
    process.exitCode = 1;
  }
}
