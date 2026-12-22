// scripts/panel_aprendizaje.mjs — Panel de automejora: rendimiento real + rasgos del guion.
//
// Lee salida/<id>/rendimiento.json (vía metricas_publicacion.mjs), cruza cada
// publicación con los rasgos medibles de su guion/audio y escribe un artefacto
// compacto para que vc-guion (Paso 0) y vc-aprender lo consulten sin arrastrar
// contexto ni re-leer decenas de informes.
//
// IMPORTANTE: no promueve reglas ni toca limites_duros.json. Con n pequeño,
// |r| < 0.33 no se distingue del azar: todo es hipótesis para revisión humana.
//
// Uso:
//   npm run aprender:panel
//   npm run aprender:panel -- --json
//
// Salidas: salida/_aprendizaje/panel.md y salida/_aprendizaje/panel.json

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { recolectarFilas, clasificar } from './metricas_publicacion.mjs';
import { ARQUETIPOS } from './generar_ideas.mjs';

const DIR_SCRIPT = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(DIR_SCRIPT, '..');
const IDS_ARQUETIPO = new Set(ARQUETIPOS.map((a) => a.id));
const DIR_PANEL = path.join(REPO, 'salida', '_aprendizaje');
const SALIDA_JSON = process.argv.slice(2).includes('--json');

const RASGOS = [
  ['duracionSeg', 'Duración (s)'],
  ['beats', 'Beats'],
  ['palabras', 'Palabras'],
  ['wpm', 'WPM'],
  ['sfx', 'SFX'],
  ['hookPalabras', 'Gancho: palabras'],
  ['hookNumeros', 'Gancho: cifras'],
  ['hookSegundaPersona', 'Gancho: 2.ª persona'],
  ['hookPregunta', 'Gancho: pregunta'],
];

const OBJETIVOS = [
  ['retencionPct', 'Retención %'],
  ['compartidosPor1k', 'Compartidos/1k'],
  ['comentariosPor1k', 'Comentarios/1k'],
  ['guardadosPor1k', 'Guardados/1k'],
];

const ADVERTENCIA =
  'Evidencia descriptiva, no reglas: n pequeño. |r| < 0.33 no se distingue del azar. ' +
  'Una regla solo se promueve en vc-aprender con patrón repetido (n ≥ 3 vídeos) y decisión registrada en APRENDIZAJES.md.';

function leerJson(ruta) {
  try {
    return JSON.parse(fs.readFileSync(ruta, 'utf8'));
  } catch {
    return null;
  }
}

function numero(valor) {
  if (valor === null || valor === undefined || valor === '') return null;
  const n = Number(valor);
  return Number.isFinite(n) ? n : null;
}

function mediana(valores) {
  const limpios = valores.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  if (!limpios.length) return null;
  const medio = Math.floor(limpios.length / 2);
  return limpios.length % 2 ? limpios[medio] : (limpios[medio - 1] + limpios[medio]) / 2;
}

function cuantil(valores, q) {
  const limpios = valores.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  if (!limpios.length) return null;
  const pos = (limpios.length - 1) * q;
  const bajo = Math.floor(pos);
  const alto = Math.ceil(pos);
  return bajo === alto ? limpios[bajo] : limpios[bajo] + (limpios[alto] - limpios[bajo]) * (pos - bajo);
}

/** Pearson sobre pares completos; exige n >= 10 para no reportar ruido como señal. */
function pearson(pares) {
  const n = pares.length;
  if (n < 10) return null;
  const mx = pares.reduce((a, [x]) => a + x, 0) / n;
  const my = pares.reduce((a, [, y]) => a + y, 0) / n;
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (const [x, y] of pares) {
    const a = x - mx;
    const b = y - my;
    num += a * b;
    dx += a * a;
    dy += b * b;
  }
  if (!dx || !dy) return null;
  return num / Math.sqrt(dx * dy);
}

function fuerza(r) {
  const abs = Math.abs(r);
  if (abs < 0.2) return 'descartable';
  if (abs < 0.33) return 'no concluyente';
  if (abs < 0.5) return 'débil';
  return 'moderada';
}

function fmt(valor, decimales = 1) {
  return Number.isFinite(valor) ? valor.toFixed(decimales) : 's/d';
}

/** Carga rasgos medibles del guion y del audio para una fila de rendimiento. */
function rasgosDeProyecto(fila) {
  const id = fila.proyecto;
  const guion = leerJson(path.join(REPO, 'proyectos', id, 'guion.json'));
  const tiempos = leerJson(path.join(REPO, 'salida', id, 'audio_tiempos.json'));
  const proyecto = leerJson(path.join(REPO, 'proyectos', id, 'proyecto.json'));
  const arquetipo =
    typeof proyecto?.arquetipo === 'string' && proyecto.arquetipo.trim()
      ? proyecto.arquetipo.trim()
      : null;
  if (!guion) return { ...fila, etiquetas: clasificar(fila), arquetipo, sinGuion: true };

  const beats = Array.isArray(guion.beats) ? guion.beats : [];
  const palabras = beats.reduce(
    (acc, b) => acc + String(b?.texto || '').split(/\s+/).filter(Boolean).length,
    0
  );
  const sfx = beats.reduce((acc, b) => acc + (Array.isArray(b?.sfx) ? b.sfx.length : 0), 0);
  const duracionSeg =
    numero(tiempos?.duracionTotalSeg ?? tiempos?.duracion_total_seg) ?? numero(fila.duracionSeg);
  const hook = String(beats[0]?.texto || '');

  return {
    ...fila,
    etiquetas: clasificar(fila),
    arquetipo,
    sinGuion: false,
    duracionSeg,
    beats: beats.length || null,
    palabras: palabras || null,
    wpm: duracionSeg && duracionSeg > 0 ? Number(((palabras / duracionSeg) * 60).toFixed(1)) : null,
    sfx: sfx || null,
    hookPalabras: hook ? hook.split(/\s+/).filter(Boolean).length : null,
    hookNumeros: (hook.match(/\d/g) || []).length,
    hookSegundaPersona: /\b(tu|tus|te|ti)\b/i.test(hook) ? 1 : 0,
    hookPregunta: hook.includes('?') ? 1 : 0,
  };
}

const filas = recolectarFilas().map(rasgosDeProyecto);
const conGuion = filas.filter((f) => !f.sinGuion);
const sinGuion = filas.filter((f) => f.sinGuion).map((f) => f.proyecto);

const medianas = Object.fromEntries(
  OBJETIVOS.map(([clave]) => [
    clave,
    {
      mediana: mediana(filas.map((f) => numero(f[clave]))),
      p25: cuantil(filas.map((f) => numero(f[clave])), 0.25),
      p75: cuantil(filas.map((f) => numero(f[clave])), 0.75),
    },
  ])
);

const bandas = [
  ['< 21 % (sospecha gancho)', (r) => r < 21],
  ['21–30 %', (r) => r >= 21 && r < 30],
  ['≥ 30 %', (r) => r >= 30],
].map(([nombre, cond]) => {
  const grupo = filas.filter((f) => Number.isFinite(Number(f.retencionPct)) && cond(Number(f.retencionPct)));
  return {
    banda: nombre,
    n: grupo.length,
    compartidosPor1k: mediana(grupo.map((f) => numero(f.compartidosPor1k))),
    comentariosPor1k: mediana(grupo.map((f) => numero(f.comentariosPor1k))),
    guardadosPor1k: mediana(grupo.map((f) => numero(f.guardadosPor1k))),
  };
});

const gruposArquetipo = [...new Set(filas.map((f) => f.arquetipo || 'sin_arquetipo'))]
  .map((clave) => {
    const grupo = filas.filter((f) => (f.arquetipo || 'sin_arquetipo') === clave);
    return {
      arquetipo: clave,
      n: grupo.length,
      retencionPct: mediana(grupo.map((f) => numero(f.retencionPct))),
      compartidosPor1k: mediana(grupo.map((f) => numero(f.compartidosPor1k))),
      comentariosPor1k: mediana(grupo.map((f) => numero(f.comentariosPor1k))),
      guardadosPor1k: mediana(grupo.map((f) => numero(f.guardadosPor1k))),
      muestraSuficiente: grupo.length >= 3,
    };
  })
  .sort((a, b) => b.n - a.n || a.arquetipo.localeCompare(b.arquetipo));

const correlaciones = [];
for (const [claveRasgo, nombreRasgo] of RASGOS) {
  for (const [claveObjetivo, nombreObjetivo] of OBJETIVOS) {
    const pares = filas
      .map((f) => [numero(f[claveRasgo]), numero(f[claveObjetivo])])
      .filter(([x, y]) => x !== null && y !== null);
    const r = pearson(pares);
    if (r !== null) {
      correlaciones.push({
        rasgo: claveRasgo,
        nombreRasgo,
        objetivo: claveObjetivo,
        nombreObjetivo,
        r: Number(r.toFixed(3)),
        n: pares.length,
        fuerza: fuerza(r),
      });
    }
  }
}
correlaciones.sort((a, b) => Math.abs(b.r) - Math.abs(a.r));

const ordenRetencion = filas
  .filter((f) => Number.isFinite(Number(f.retencionPct)))
  .sort((a, b) => Number(b.retencionPct) - Number(a.retencionPct));

const panel = {
  version: 'panel_aprendizaje/1',
  advertencia: ADVERTENCIA,
  n: filas.length,
  nConGuion: conGuion.length,
  sinGuion,
  medianas,
  bandasRetencion: bandas,
  arquetipos: gruposArquetipo,
  correlaciones,
  mejoresRetencion: ordenRetencion.slice(0, 5).map((f) => ({
    proyecto: f.proyecto,
    retencionPct: f.retencionPct,
    vistas: f.vistas,
    compartidosPor1k: f.compartidosPor1k,
    guardadosPor1k: f.guardadosPor1k,
  })),
  peoresRetencion: ordenRetencion.slice(-5).reverse().map((f) => ({
    proyecto: f.proyecto,
    retencionPct: f.retencionPct,
    vistas: f.vistas,
    compartidosPor1k: f.compartidosPor1k,
    guardadosPor1k: f.guardadosPor1k,
  })),
};

const lineas = [];
lineas.push('# Panel de aprendizaje (datos reales del canal)');
lineas.push('');
lineas.push('> Autogenerado por `npm run aprender:panel`. No es una regla ni una puerta.');
lineas.push(`> ${ADVERTENCIA}`);
lineas.push('');
lineas.push(`**n = ${panel.n} publicaciones con rendimiento · ${panel.nConGuion} con guion legible**`);
lineas.push('');
lineas.push('## Distribución');
lineas.push('');
lineas.push('| Métrica | Mediana | p25 | p75 |');
lineas.push('|---|---|---|---|');
for (const [clave, nombre] of OBJETIVOS) {
  const m = medianas[clave];
  lineas.push(`| ${nombre} | ${fmt(m.mediana, 2)} | ${fmt(m.p25, 2)} | ${fmt(m.p75, 2)} |`);
}
lineas.push('');
lineas.push('## Bandas de retención');
lineas.push('');
lineas.push('| Banda | n | Compartidos/1k | Comentarios/1k | Guardados/1k |');
lineas.push('|---|---|---|---|---|');
for (const b of bandas) {
  lineas.push(`| ${b.banda} | ${b.n} | ${fmt(b.compartidosPor1k, 2)} | ${fmt(b.comentariosPor1k, 2)} | ${fmt(b.guardadosPor1k, 2)} |`);
}
lineas.push('');
lineas.push('## Arquetipos');
lineas.push('');
lineas.push('| Arquetipo | n | Retención % | Compartidos/1k | Comentarios/1k | Guardados/1k | Muestra |');
lineas.push('|---|---|---|---|---|---|---|');
for (const g of gruposArquetipo) {
  lineas.push(`| ${g.arquetipo} | ${g.n} | ${fmt(g.retencionPct)} | ${fmt(g.compartidosPor1k, 2)} | ${fmt(g.comentariosPor1k, 2)} | ${fmt(g.guardadosPor1k, 2)} | ${g.muestraSuficiente ? 'suficiente' : 'insuficiente (n<3)'} |`);
}
lineas.push('');
lineas.push('## Mejores y peores por retención');
lineas.push('');
lineas.push('| | Proyecto | Retención % | Vistas | Compartidos/1k |');
lineas.push('|---|---|---|---|---|');
for (const f of panel.mejoresRetencion) {
  lineas.push(`| ▲ | \`${f.proyecto}\` | ${fmt(Number(f.retencionPct))} | ${f.vistas} | ${fmt(Number(f.compartidosPor1k), 2)} |`);
}
for (const f of panel.peoresRetencion) {
  lineas.push(`| ▼ | \`${f.proyecto}\` | ${fmt(Number(f.retencionPct))} | ${f.vistas} | ${fmt(Number(f.compartidosPor1k), 2)} |`);
}
lineas.push('');
lineas.push('## Correlaciones (hipótesis, no reglas)');
lineas.push('');
lineas.push('| Rasgo | Retención | Compartidos | Comentarios | Guardados |');
lineas.push('|---|---|---|---|---|');
for (const [claveRasgo, nombreRasgo] of RASGOS) {
  const celdas = OBJETIVOS.map(([claveObjetivo]) => {
    const c = correlaciones.find((x) => x.rasgo === claveRasgo && x.objetivo === claveObjetivo);
    return c ? `${c.r.toFixed(2)} (${c.n})` : '—';
  });
  lineas.push(`| ${nombreRasgo} | ${celdas.join(' | ')} |`);
}
lineas.push('');
lineas.push('## Candidatos a revisar en vc-aprender');
lineas.push('');
const candidatos = correlaciones.filter((c) => c.fuerza !== 'descartable').slice(0, 3);
if (candidatos.length) {
  for (const c of candidatos) {
    lineas.push(`- \`${c.nombreRasgo}\` vs ${c.nombreObjetivo}: r=${c.r.toFixed(2)} (n=${c.n}, ${c.fuerza}). Contrastar con casos concretos antes de escribir cualquier regla.`);
  }
} else {
  lineas.push('- Sin correlaciones que superen el ruido. No se promueve nada; hace falta más muestra.');
}
lineas.push('');
lineas.push('## Calidad de datos');
lineas.push('');
lineas.push(`- Sin \`guion.json\` legible: ${sinGuion.length ? sinGuion.join(', ') : 'ninguno'}.`);
const sinDuracion = conGuion.filter((f) => f.duracionSeg === null).map((f) => f.proyecto);
lineas.push(`- Sin duración de audio (WPM no calculable): ${sinDuracion.length ? sinDuracion.join(', ') : 'ninguno'}.`);
const sinArquetipo = filas.filter((f) => !f.arquetipo).length;
const arquetiposInvalidos = filas
  .filter((f) => f.arquetipo && !IDS_ARQUETIPO.has(f.arquetipo))
  .map((f) => f.proyecto);
lineas.push(`- Sin arquetipo asignado: ${sinArquetipo} de ${filas.length} (asigna con \`npm run arquetipo -- --proyecto=<id> --arquetipo=<id>\`; pendientes: \`npm run arquetipo -- --pendientes\`).`);
lineas.push(`- Arquetipos desconocidos: ${arquetiposInvalidos.length ? arquetiposInvalidos.join(', ') : 'ninguno'}.`);

fs.mkdirSync(DIR_PANEL, { recursive: true });
fs.writeFileSync(path.join(DIR_PANEL, 'panel.json'), `${JSON.stringify(panel, null, 2)}\n`, 'utf8');
fs.writeFileSync(path.join(DIR_PANEL, 'panel.md'), `${lineas.join('\n')}\n`, 'utf8');

if (SALIDA_JSON) {
  console.log(JSON.stringify(panel, null, 2));
} else {
  console.log(`[panel_aprendizaje] n=${panel.n} (${panel.nConGuion} con guion) -> salida/_aprendizaje/panel.md + panel.json`);
  for (const c of candidatos) {
    console.log(`  · ${c.nombreRasgo} vs ${c.nombreObjetivo}: r=${c.r.toFixed(2)} (n=${c.n}, ${c.fuerza})`);
  }
}
