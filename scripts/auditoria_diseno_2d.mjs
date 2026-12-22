#!/usr/bin/env node
/**
 * Auditoría estática de diseño para proyectos 2D editoriales (HyperFrames + GSAP).
 * No usa IA ni consume tokens: detecta los defectos documentados en
 * reglas/DIRECCION_2D_EDITORIAL.md leyendo los archivos del proyecto.
 *
 * Uso:
 *   node scripts/auditoria_diseno_2d.mjs --proyecto=<id> [--json] [--generar-plan [--forzar]] [--estricto]
 *
 *   --json            salida en JSON
 *   --generar-plan    crea proyectos/<id>/PLAN_MEJORAS.md (una tarea por beat con hallazgos)
 *   --forzar          sobrescribe un plan existente (respalda como PLAN_MEJORAS.bak.md)
 *   --estricto        termina con código 2 si la puntuación es menor a 90
 *
 * Limitación: detecta defectos estructurales (duraciones, tamaños, obsoletos, monotonía, etc.),
 * no juzga si algo "se ve bonito". Para eso hay que revisar capturas en proyectos/<id>/_vistas/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolverRutasProyecto, validarIdProyecto } from './nucleo_proyectos.mjs';

const PUNTOS = { alta: 3, media: 2, baja: 1 };
const CLASES_FIRMA = ['tarjeta-expediente', 'item-lista', 'insignia-numero', 'sello-impacto', 'franja-alerta', 'titular-tarjeta'];
const MINIMO_FUENTE_PX = 24;
const UMBRAL_APROBADO = 90;
const MAX_TEXTOS_PRINCIPALES = 3;
const MINIMO_ETIQUETA_PX = 28;

function analizarArgumentos(argv) {
  const r = { proyecto: '', json: false, generarPlan: false, forzar: false, estricto: false, ayuda: false };
  for (const a of argv) {
    if (a === '--json') r.json = true;
    else if (a === '--generar-plan') r.generarPlan = true;
    else if (a === '--forzar') r.forzar = true;
    else if (a === '--estricto') r.estricto = true;
    else if (a === '--ayuda' || a === '-h' || a === '--help') r.ayuda = true;
    else if (a.startsWith('--proyecto=')) r.proyecto = a.slice('--proyecto='.length).trim();
  }
  return r;
}

function leerSeguro(ruta) {
  try {
    return fs.readFileSync(ruta, 'utf8');
  } catch {
    return '';
  }
}

function leerJsonSeguro(ruta) {
  try {
    return JSON.parse(fs.readFileSync(ruta, 'utf8'));
  } catch {
    return null;
  }
}

function extraerHosts(index) {
  const mapa = new Map();
  const re = /<div\b[^>]*>/gi;
  let m;
  while ((m = re.exec(index)) !== null) {
    const tag = m[0];
    const id = tag.match(/\bdata-composition-id\s*=\s*["']([^"']+)["']/i);
    const dur = tag.match(/\bdata-duration\s*=\s*["']([^"']+)["']/i);
    const src = tag.match(/\bdata-composition-src\s*=\s*["']([^"']+)["']/i);
    if (!id || !dur || !src || id[1] === 'main') continue;
    const duracion = Number(dur[1]);
    if (!Number.isFinite(duracion)) continue;
    mapa.set(id[1], { duracion, archivo: src[1] });
  }
  return mapa;
}

function clipsDesajustados(html, duracionHost) {
  const malos = [];
  let total = 0;
  const re = /<([a-zA-Z0-9:-]+)\b([^>]*)>/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    const attrs = m[2];
    const cl = attrs.match(/\bclass\s*=\s*["']([^"']*)["']/i);
    if (!cl || !cl[1].split(/\s+/).includes('clip')) continue;
    total += 1;
    const d = attrs.match(/\bdata-duration\s*=\s*["']([^"']*)["']/i);
    if (!d || Math.abs(Number(d[1]) - duracionHost) > 0.01) malos.push(d ? d[1] : 'sin_valor');
  }
  return { total, malos };
}

function textoVisible(html) {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
}

function construirContexto(carpeta) {
  const css = leerSeguro(path.join(carpeta, 'utileria', 'estilos_base.css'));
  const comp = leerSeguro(path.join(carpeta, 'utileria', 'componentes.js'));
  const existe = (rel) => fs.existsSync(path.join(carpeta, 'utileria', rel));
  return {
    css,
    cssTieneV2: /zona-segura-v2/.test(css),
    cssTieneTemas: /\.tema-/.test(css),
    cssTieneFuentes: /@font-face/.test(css),
    tieneSubtitulos: /subtitulos/.test(comp),
    tieneTransiciones: /transicionSalida/.test(comp),
    tieneAnclas: existe('anclas.js'),
    tienePersonajes: existe('personajes.js'),
    tieneEscenas: existe('escenas.js'),
    tieneMovimientoReducido: /prefers-reduced-motion|movimientoReducido|reduced-motion/.test(css + '\n' + comp),
  };
}

function analizarBeat(idBeat, html, duracionHost, ctx) {
  const h = [];
  const agregar = (codigo, sev, msg) => h.push({ codigo, sev, msg });

  // D01 — duraciones internas vs host
  if (duracionHost !== null) {
    const { total, malos } = clipsDesajustados(html, duracionHost);
    if (malos.length > 0) {
      agregar('D01', 'alta', `${malos.length}/${total} .clip con data-duration distinta del host (${duracionHost}). Corre sincronizar_duraciones_beats.mjs`);
    }
  }

  // D02 — funciones obsoletas
  const obsoletas = [];
  if (/animarVidaActiva\s*\(/.test(html)) obsoletas.push('animarVidaActiva');
  if (/animarSalidaLimpia\s*\(/.test(html)) obsoletas.push('animarSalidaLimpia');
  if (obsoletas.length > 0) agregar('D02', 'media', `Usa funciones obsoletas: ${obsoletas.join(', ')}`);

  // D03 — tamaños de fuente pequeños
  const pequenas = [];
  const reFuente = /font-size:\s*(\d+(?:\.\d+)?)px/gi;
  let m;
  while ((m = reFuente.exec(html)) !== null) {
    const px = Number(m[1]);
    if (px < MINIMO_FUENTE_PX) pequenas.push(px);
  }
  if (pequenas.length > 0) {
    agregar('D03', 'media', `${pequenas.length} font-size < ${MINIMO_FUENTE_PX}px (mínimo ${Math.min(...pequenas)}px)`);
  }

  // D04 — no determinismo
  const nodet = html.match(/Math\.random|Date\.now|performance\.now/g);
  if (nodet) agregar('D04', 'alta', `Usa APIs no deterministas: ${[...new Set(nodet)].join(', ')}`);

  // D05 — zona segura v2
  if (ctx.cssTieneV2 && !/zona-segura-v2/.test(html)) {
    agregar('D05', 'media', 'No usa .zona-segura-v2 (el proyecto ya la define)');
  }

  // D06 — subtítulos
  if (ctx.tieneSubtitulos && !/subtitulos\s*\(/.test(html)) {
    agregar('D06', 'media', 'No activa subtítulos (UtilEditorial.subtitulos)');
  }

  // D07 — cifras sin rótulo ilustrativo
  const visible = textoVisible(html);
  if (/\b\d{1,3}\s?%/.test(visible) && !/ILUSTRATIV/i.test(html)) {
    agregar('D07', 'media', 'Muestra porcentajes sin rótulo «EJEMPLO ILUSTRATIVO» (¿cifra inventada?)');
  }

  // D08 — solo íconos/texto, sin personajes ni escenas
  if ((ctx.tienePersonajes || ctx.tieneEscenas) && !/PERSONAJES\.|ESCENAS\./.test(html)) {
    agregar('D08', 'baja', 'No usa PERSONAJES ni ESCENAS (solo texto/íconos)');
  }

  // D09 — registro del timeline
  const reg = new RegExp(`window\\.__timelines\\[\\s*['"]${idBeat}['"]\\s*\\]`);
  if (!reg.test(html)) agregar('D09', 'alta', `No registra window.__timelines['${idBeat}']`);

  // D10 — tema del bloque
  if (ctx.cssTieneTemas && !/tema-(crisis|trampa|cargos|cierre)/.test(html)) {
    agregar('D10', 'baja', 'Sin clase de tema (tema-crisis/trampa/cargos/cierre)');
  }

  // D12 — anclas de SFX
  if (ctx.tieneAnclas && !/ANCLAS/.test(html)) {
    agregar('D12', 'baja', 'No usa ANCLAS para sincronizar golpes con SFX');
  }

  // D13 — transiciones
  if (ctx.tieneTransiciones && !/transicionSalida\s*\(/.test(html)) {
    agregar('D13', 'baja', 'No usa transicionSalida (salida genérica o ausente)');
  }

  // D14 — máximo 3 textos principales simultáneos (titular + 1 etiqueta/dato + subtítulo)
  const esMarkupHtml = /<html|<div|<span|<section/i.test(html);
  let textosPrincipales = 0;
  if (esMarkupHtml) {
    const sinBloques = html
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ');
    const reTexto = /<(span|strong|b|em|small|h[1-6]|p|li|text)\b[^>]*>([^<]{2,})<\/\1>/gi;
    let mt;
    while ((mt = reTexto.exec(sinBloques)) !== null) {
      if (String(mt[2]).trim().replace(/[.,;:¡!¿?]/g, '').length > 1) textosPrincipales += 1;
    }
  } else {
    textosPrincipales = (html.match(/textoSeguro\s*\(/g) || []).length;
  }
  if (textosPrincipales > MAX_TEXTOS_PRINCIPALES) {
    agregar('D14', 'media', `${textosPrincipales} textos principales (máx ${MAX_TEXTOS_PRINCIPALES}: titular + 1 etiqueta/dato + subtítulo). Quita textos que repitan la voz.`);
  }

  // D15 — antipatrón tarjeta + insignia/etiqueta + viñetas (metáfora visual ausente)
  const tieneTarjeta = /tarjeta|card/i.test(html);
  const tieneInsignia = /badge|insignia|pill|chip/i.test(html);
  const vinetas = esMarkupHtml ? (html.match(/<li\b/gi) || []).length : (html.match(/viñeta|vineta|bullet/gi) || []).length;
  if (tieneTarjeta && tieneInsignia && vinetas >= 2) {
    agregar('D15', 'media', 'Estructura tarjeta + insignia + viñetas: usar una escena/metáfora visual con acción causal en su lugar.');
  }

  // D16 — etiquetas de datos menores de 28 px (WCAG/legibilidad en móvil)
  const reEtiqueta = /<([a-z0-9]+)\b([^>]*(?:class|style)=["'][^"']*(?:etiqueta|label|dato|badge|pill|insignia)[^"']*["'][^>]*)>/gi;
  let me;
  while ((me = reEtiqueta.exec(html)) !== null) {
    const attrs = me[2];
    const fsMatch = attrs.match(/font-size\s*:\s*(\d+(?:\.\d+)?)px/i) || attrs.match(/data-font-size=["'](\d+(?:\.\d+)?)["']/i);
    if (fsMatch && Number(fsMatch[1]) < MINIMO_ETIQUETA_PX) {
      agregar('D16', 'baja', `Etiqueta de datos de ${fsMatch[1]}px (< ${MINIMO_ETIQUETA_PX}px recomendado para móvil).`);
      break;
    }
  }

  // D17 — parpadeo potencial (>3 flashes/s, WCAG 2.3.1): tweens cortos en bucle infinito.
  const reRepeat = /repeat:s*-1/g;
  let mr;
  while ((mr = reRepeat.exec(html)) !== null) {
    const ventana = html.slice(Math.max(0, mr.index - 160), mr.index + 200);
    const durs = [...ventana.matchAll(/duration:s*(0?.d+|[01](?:.d+)?)/g)].map((x) => Number(x[1]));
    if (durs.some((d) => d > 0 && d < 0.34)) {
      agregar('D17', 'media', 'Animación en bucle con duración < 0.34 s (posible parpadeo > 3 flashes/s; WCAG 2.3.1).');
      break;
    }
  }

  const firma = CLASES_FIRMA.filter((c) => html.includes(c)).join('+');
  const usaRecursos = /PERSONAJES\.|ESCENAS\./.test(html);
  return { hallazgos: h, firma, usaRecursos };
}

function detectarMonotonia(resultados) {
  // 3 o más beats consecutivos con la misma firma de componentes y sin personajes/escenas.
  const ids = Object.keys(resultados);
  let i = 0;
  while (i < ids.length) {
    let j = i;
    while (
      j + 1 < ids.length &&
      resultados[ids[j + 1]].firma === resultados[ids[i]].firma &&
      !resultados[ids[j + 1]].usaRecursos &&
      !resultados[ids[i]].usaRecursos
    ) {
      j += 1;
    }
    if (j - i + 1 >= 3 && resultados[ids[i]].firma !== '') {
      for (let k = i; k <= j; k++) {
        resultados[ids[k]].hallazgos.push({
          codigo: 'D11',
          sev: 'media',
          msg: `Estructura repetida (${resultados[ids[i]].firma}) en ${j - i + 1} beats seguidos: ${ids[i]}–${ids[j]}`,
        });
      }
    }
    i = j + 1;
  }
}

function hallazgosProyecto(carpeta, ctx, indexHtml) {
  const h = [];
  if (/<script[^>]+src=["']https?:/i.test(indexHtml)) {
    h.push({ codigo: 'P01', sev: 'media', msg: 'index.html carga scripts desde CDN (render no determinista sin red). Usar utileria/vendor/' });
  }
  if (/--fuente-/.test(ctx.css) && !ctx.cssTieneFuentes) {
    h.push({ codigo: 'P02', sev: 'media', msg: 'Se declaran fuentes pero no hay @font-face local (utileria/fuentes/)' });
  }
  if (!ctx.tieneMovimientoReducido) {
    h.push({
      codigo: 'P03',
      sev: 'baja',
      msg: 'Sin variante de movimiento reducido (prefers-reduced-motion / movimientoReducido) en el sistema compartido; añade una versión accesible antes de publicar.',
    });
  }
  const faltan = [];
  if (!ctx.tieneAnclas) faltan.push('anclas.js');
  if (!ctx.tienePersonajes) faltan.push('personajes.js');
  if (!ctx.tieneEscenas) faltan.push('escenas.js');
  if (!ctx.tieneSubtitulos) faltan.push('subtitulos()');
  if (!ctx.tieneTransiciones) faltan.push('transiciones');
  if (!ctx.cssTieneTemas) faltan.push('temas CSS');
  if (!ctx.cssTieneV2) faltan.push('zona-segura-v2');
  if (faltan.length > 0) {
    h.push({
      codigo: 'P00',
      sev: 'alta',
      msg: `Falta sistema compartido: ${faltan.join(', ')}. Copiar utileria/ de proyectos/culpa_del_presidente_ec/ y adaptarla`,
    });
  }
  return h;
}

function calcularPuntuacion(resultados, proyecto) {
  const ids = Object.keys(resultados);
  let suma = 0;
  for (const id of ids) for (const x of resultados[id].hallazgos) suma += PUNTOS[x.sev];
  for (const x of proyecto) suma += PUNTOS[x.sev];
  // Cada beat "perfecto" suma 0; se tolera hasta 10 puntos por beat antes de llegar a 0.
  const maximo = Math.max(1, ids.length * 10);
  return Math.max(0, Math.round(100 * (1 - suma / maximo)));
}

function tituloBeat(proy, idBeat) {
  const beats = (proy && proy.beats) || [];
  const b = beats.find((x) => x.id === idBeat);
  return b && b.titulo ? b.titulo : idBeat;
}

function textoNarracion(guion, idBeat) {
  const beats = (guion && guion.beats) || [];
  const b = beats.find((x) => x.id === idBeat);
  return b && b.texto ? b.texto : '';
}

function generarPlan({ idProyecto, carpeta, resultados, proyecto, guion, proy, forzar }) {
  const rutaPlan = path.join(carpeta, 'PLAN_MEJORAS.md');
  if (fs.existsSync(rutaPlan)) {
    if (!forzar) {
      throw new Error('Ya existe PLAN_MEJORAS.md. Usa --forzar para regenerarlo (se respalda como PLAN_MEJORAS.bak.md).');
    }
    fs.copyFileSync(rutaPlan, path.join(carpeta, 'PLAN_MEJORAS.bak.md'));
  }

  const tareas = [];
  if (proyecto.length > 0) {
    tareas.push({
      id: 'P01',
      titulo: 'Sistema compartido y correcciones globales',
      dep: '',
      lineas: proyecto.map((x) => `  - [${x.codigo}/${x.sev}] ${x.msg}`),
    });
  }
  const hayP = tareas.length > 0;
  for (const idBeat of Object.keys(resultados)) {
    const relevantes = resultados[idBeat].hallazgos.filter((x) => x.sev !== 'baja' || resultados[idBeat].hallazgos.length >= 2);
    if (relevantes.length === 0) continue;
    const num = idBeat.replace(/^beat_/, '');
    const narr = textoNarracion(guion, idBeat);
    const lineas = [];
    if (narr) lineas.push(`  - Narración: «${narr}»`);
    lineas.push(...resultados[idBeat].hallazgos.map((x) => `  - [${x.codigo}/${x.sev}] ${x.msg}`));
    lineas.push(
      '  - Hacer: aplicar el prompt maestro de `reglas/DIRECCION_2D_EDITORIAL.md` §7 (elige metáfora visual con la tabla §2).',
      `  - Archivos: compositions/${idBeat}.html`,
      '  - Aceptación: `node scripts/auditoria_diseno_2d.mjs` sin hallazgos altos/medios en este beat, check de HyperFrames sin errores y capturas en `_vistas/`.'
    );
    tareas.push({ id: `B${num}`, titulo: tituloBeat(proy, idBeat), dep: hayP ? 'P01' : '', lineas });
  }
  tareas.push({
    id: 'Q1',
    titulo: 'Auditoría final, render y revisión de fotogramas',
    dep: tareas.map((t) => t.id).join(', '),
    lineas: [
      `  - Hacer: \`node scripts/auditoria_diseno_2d.mjs --proyecto=${idProyecto}\` (objetivo ≥ ${UMBRAL_APROBADO}/100), sincronizar duraciones, render completo y revisión humana de 5 fotogramas.`,
      '  - Aceptación: puntuación ≥ 90, 0 errores en el check, MP4 en `salida/<id>/`.',
    ],
  });

  const total = tareas.length;
  const cuerpoTareas = tareas
    .map((t) => [`- [ ] **${t.id}** — ${t.titulo} · [dep: ${t.dep}]`, ...t.lineas].join('\n'))
    .join('\n\n');

  const md = [
    `# PLAN DE MEJORAS — \`${idProyecto}\` (generado automáticamente)`,
    '',
    '> Generado por `scripts/auditoria_diseno_2d.mjs --generar-plan`. Documento vivo para agentes IA.',
    '> Guía de diseño: `reglas/DIRECCION_2D_EDITORIAL.md`. Elige UNA tarea, hazla, ciérrala con el script y detente.',
    '',
    '## 0. ESTADO ACTUAL (se regenera solo; no lo edites a mano)',
    '',
    '<!-- ESTADO:INICIO -->',
    `Progreso: [${'-'.repeat(20)}] 0/${total} tareas (0%)`,
    `Siguiente tarea disponible: **${tareas[0].id}** — ${tareas[0].titulo}`,
    `Pendientes: ${total} · En progreso: 0 · Hechas: 0 · Bloqueadas: 0`,
    '<!-- ESTADO:FIN -->',
    '',
    '## 1. PROTOCOLO',
    '',
    '1. Elige la «Siguiente tarea disponible» y márcala: `node scripts/plan_mejoras_estado.mjs --proyecto=' + idProyecto + ' --tarea=ID --estado=en_progreso`',
    '2. Respaldo: `node scripts/snapshots.mjs crear --proyecto=' + idProyecto + ' --etiqueta=antes_ID`',
    '3. Contexto mínimo: `node scripts/contexto_beat.mjs ' + idProyecto + ' beat_NN`',
    '4. Implementa solo lo de la tarea. Todo en español.',
    '5. Valida: `node scripts/auditoria_diseno_2d.mjs --proyecto=' + idProyecto + '` y el check de HyperFrames (0 errores).',
    '6. Tareas visuales: copia snapshots PNG a `proyectos/' + idProyecto + '/_vistas/ID_tSEG.png` (no los borres).',
    '7. Cierra: `node scripts/plan_mejoras_estado.mjs --proyecto=' + idProyecto + ' --tarea=ID --estado=hecha --nota="..."` (o `bloqueada` con el motivo).',
    '8. No edites el texto de las tareas ni los marcadores `<!-- -->`.',
    '',
    '## 2. TAREAS',
    '',
    cuerpoTareas,
    '',
    '## 3. BITÁCORA (la escribe el script; lo más reciente arriba)',
    '',
    '<!-- BITACORA:INICIO -->',
    `- ${new Date().toISOString().slice(0, 10)} · **PLAN** · creado · Generado automáticamente por la auditoría de diseño 2D.`,
    '<!-- BITACORA:FIN -->',
    '',
  ].join('\n');

  fs.writeFileSync(rutaPlan, md, 'utf8');
  return { rutaPlan, tareas: total };
}

export function auditarDiseno2D({ proyecto }) {
  const idProyecto = validarIdProyecto(proyecto);
  const rutas = resolverRutasProyecto(idProyecto);
  const carpeta = rutas.carpetaProyecto;

  const indexHtml = leerSeguro(path.join(carpeta, 'index.html'));
  if (!indexHtml) throw new Error(`No existe index.html en ${carpeta}`);

  const hosts = extraerHosts(indexHtml);
  if (hosts.size === 0) {
    throw new Error('No se detectaron beats (data-composition-src) en index.html: este proyecto no es 2D editorial.');
  }

  const ctx = construirContexto(carpeta);
  const resultados = {};
  for (const [idBeat, info] of hosts.entries()) {
    const html = leerSeguro(path.join(carpeta, info.archivo));
    if (!html) {
      resultados[idBeat] = {
        hallazgos: [{ codigo: 'D00', sev: 'alta', msg: `No se pudo leer ${info.archivo}` }],
        firma: '',
        usaRecursos: false,
      };
      continue;
    }
    resultados[idBeat] = analizarBeat(idBeat, html, info.duracion, ctx);
  }
  detectarMonotonia(resultados);
  const proyectoHallazgos = hallazgosProyecto(carpeta, ctx, indexHtml);
  const puntuacion = calcularPuntuacion(resultados, proyectoHallazgos);

  return { idProyecto, carpeta, ctx, resultados, proyectoHallazgos, puntuacion };
}

function resumenPorCodigo(resultados, proyectoHallazgos) {
  const cuenta = {};
  for (const id of Object.keys(resultados)) {
    for (const x of resultados[id].hallazgos) cuenta[x.codigo] = (cuenta[x.codigo] || 0) + 1;
  }
  for (const x of proyectoHallazgos) cuenta[x.codigo] = (cuenta[x.codigo] || 0) + 1;
  return cuenta;
}

function main() {
  const args = analizarArgumentos(process.argv.slice(2));
  if (args.ayuda || !args.proyecto) {
    console.log('Uso: node scripts/auditoria_diseno_2d.mjs --proyecto=<id> [--json] [--generar-plan [--forzar]] [--estricto]');
    process.exit(args.ayuda ? 0 : 1);
  }

  const r = auditarDiseno2D({ proyecto: args.proyecto });
  const resumen = resumenPorCodigo(r.resultados, r.proyectoHallazgos);

  if (args.json) {
    console.log(
      JSON.stringify(
        {
          proyecto: r.idProyecto,
          puntuacion: r.puntuacion,
          aprobado: r.puntuacion >= UMBRAL_APROBADO,
          resumenPorCodigo: resumen,
          proyectoHallazgos: r.proyectoHallazgos,
          beats: Object.fromEntries(Object.entries(r.resultados).map(([k, v]) => [k, v.hallazgos])),
        },
        null,
        2
      )
    );
  } else {
    console.log(`\nAUDITORÍA DE DISEÑO 2D — ${r.idProyecto}`);
    console.log('='.repeat(60));
    if (r.proyectoHallazgos.length > 0) {
      console.log('\nProyecto:');
      for (const x of r.proyectoHallazgos) console.log(`  [${x.codigo}/${x.sev}] ${x.msg}`);
    }
    console.log('\nBeats:');
    for (const id of Object.keys(r.resultados)) {
      const hs = r.resultados[id].hallazgos;
      if (hs.length === 0) {
        console.log(`  ${id}: OK`);
        continue;
      }
      console.log(`  ${id}:`);
      for (const x of hs) console.log(`    [${x.codigo}/${x.sev}] ${x.msg}`);
    }
    console.log('\nResumen por código:', JSON.stringify(resumen));
    console.log(`PUNTUACIÓN: ${r.puntuacion}/100 ${r.puntuacion >= UMBRAL_APROBADO ? '(APROBADO)' : `(objetivo ≥ ${UMBRAL_APROBADO})`}`);
    console.log('Nota: esta auditoría revisa estructura, no estética. Revisa capturas en proyectos/<id>/_vistas/.\n');
  }

  if (args.generarPlan) {
    const proy = leerJsonSeguro(path.join(r.carpeta, 'proyecto.json'));
    const guion = leerJsonSeguro(path.join(r.carpeta, 'guion.json'));
    const salida = generarPlan({
      idProyecto: r.idProyecto,
      carpeta: r.carpeta,
      resultados: r.resultados,
      proyecto: r.proyectoHallazgos,
      guion,
      proy,
      forzar: args.forzar,
    });
    console.log(`[auditoria_diseno_2d] Plan generado: ${salida.rutaPlan} (${salida.tareas} tareas)`);
  }

  if (args.estricto && r.puntuacion < UMBRAL_APROBADO) process.exit(2);
}

const esPrincipal =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (esPrincipal) {
  try {
    main();
  } catch (err) {
    console.error('[auditoria_diseno_2d] Error:', err.message);
    process.exit(1);
  }
}
