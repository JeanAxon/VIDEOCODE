// Consolida proyectos duplicados (misma idea con otro nombre o sufijo `_v2`).
// No borra nada: mueve el duplicado a `archivo/` y hereda su gasto REAL medido.
//
// Uso CLI:
//   node scripts/consolidar_duplicados.mjs                  (solo diagnostica)
//   node scripts/consolidar_duplicados.mjs --aplicar        (archiva los duplicados)
//   node scripts/consolidar_duplicados.mjs --restaurar=<id> (devuelve un proyecto archivado)
//   node scripts/consolidar_duplicados.mjs --json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { heredarGasto } from './registrar_tokens.mjs';
import { actualizarMapaSilencioso } from './actualizar_mapa.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, '..');
const CARPETA_PROYECTOS = path.join(RAIZ, 'proyectos');
const CARPETA_SALIDA = path.join(RAIZ, 'salida');
const CARPETA_ARCHIVO = path.join(RAIZ, 'archivo');
const CARPETA_ARCHIVO_PROYECTOS = path.join(CARPETA_ARCHIVO, 'proyectos');
const CARPETA_ARCHIVO_SALIDA = path.join(CARPETA_ARCHIVO, 'salida');
const RUTA_CONSOLIDACION = path.join(CARPETA_ARCHIVO, 'CONSOLIDACION.md');
const RUTA_LEEME = path.join(CARPETA_ARCHIVO, 'LEEME.md');

/**
 * Decisiones revisadas a mano. Si un grupo no aparece aquí se elige por puntuación
 * (tiene MP4, tiene `index.html`, más beats, más utilería y fecha más reciente).
 */
const DECISIONES = {
  buffett_como_respirar: {
    conservar: 'buffett_como_respirar_v2',
    motivo:
      'La v2 es la reescritura más reciente (2026-12-03) con narrativa papel2d, 17 módulos de utilería y MP4 final; la v1 quedó como borrador de 9 beats.',
  },
  ruedas_tren: {
    conservar: 'ruedas_tren_v2',
    motivo: '`ruedas_tren` es un esqueleto vacío (0 beats, sin MP4); la v2 tiene 24 beats y el MP4 de 59 MB.',
  },
  ryzen_3300x_error_ingenieria: {
    conservar: 'ryzen_3300x_error_ingenieria',
    motivo:
      'La versión con guion bajo es más reciente (2026-12-02 13:24), tiene 24 beats frente a 16 y su utilería de logos resuelve los imports del proyecto activo.',
  },
};

function esInvocacionDirecta() {
  return (
    Boolean(process.argv[1]) &&
    path.resolve(process.argv[1]) === path.join(__dirname, 'consolidar_duplicados.mjs')
  );
}

function normalizarNombre(nombre) {
  return String(nombre)
    .toLowerCase()
    .replace(/-/g, '_')
    .replace(/_v\d+$/, '')
    .replace(/_+/g, '_');
}

function contarArchivos(carpeta, filtro) {
  if (!fs.existsSync(carpeta)) return 0;
  return fs.readdirSync(carpeta).filter(filtro).length;
}

function resumirProyecto(id) {
  const carpeta = path.join(CARPETA_PROYECTOS, id);
  const carpetaSalida = path.join(CARPETA_SALIDA, id);
  const rutaMp4 = path.join(carpetaSalida, `${path.basename(id)}.mp4`);
  return {
    id,
    clave: normalizarNombre(path.basename(id)),
    existe: fs.existsSync(carpeta),
    beats: contarArchivos(path.join(carpeta, 'beats'), (f) => f.endsWith('.js')),
    utileria: contarArchivos(path.join(carpeta, 'utileria'), (f) => f.endsWith('.js')),
    tieneIndex: fs.existsSync(path.join(carpeta, 'index.html')),
    tieneMp4: fs.existsSync(rutaMp4),
    modificado: fs.existsSync(carpeta) ? fs.statSync(carpeta).mtime.toISOString() : null,
  };
}

function puntuar(info) {
  let puntos = 0;
  if (info.tieneIndex) puntos += 3;
  if (info.tieneMp4) puntos += 4;
  puntos += Math.min(info.beats, 30) * 0.15;
  puntos += Math.min(info.utileria, 20) * 0.1;
  return puntos;
}

function descubrirGrupos() {
  if (!fs.existsSync(CARPETA_PROYECTOS)) return [];
  const ids = fs
    .readdirSync(CARPETA_PROYECTOS, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .filter((n) => !n.startsWith('.') && n !== '_pruebas' && n !== '_archivo');

  const grupos = new Map();
  for (const id of ids) {
    const clave = normalizarNombre(id);
    if (!grupos.has(clave)) grupos.set(clave, []);
    grupos.get(clave).push(id);
  }
  return [...grupos.entries()]
    .filter(([, lista]) => lista.length > 1)
    .map(([clave, lista]) => ({ clave, lista: lista.map(resumirProyecto) }));
}

/** Elige qué proyecto se conserva y por qué. */
function decidir(grupo) {
  const decision = DECISIONES[grupo.clave];
  if (decision && grupo.lista.some((p) => p.id === decision.conservar)) {
    return { conservar: decision.conservar, motivo: decision.motivo, origenDecision: 'revisada' };
  }
  const ordenados = [...grupo.lista].sort((a, b) => {
    const diferencia = puntuar(b) - puntuar(a);
    if (Math.abs(diferencia) > 0.001) return diferencia;
    return String(b.modificado || '').localeCompare(String(a.modificado || ''));
  });
  const elegido = ordenados[0];
  return {
    conservar: elegido.id,
    motivo: `Elegido por puntuación (MP4: ${elegido.tieneMp4 ? 'sí' : 'no'}, beats: ${elegido.beats}, utilería: ${elegido.utileria}, modificado: ${elegido.modificado}). Revisa con --simular antes de aplicar.`,
    origenDecision: 'automatica',
  };
}

function planificar() {
  return descubrirGrupos().map((grupo) => {
    const decision = decidir(grupo);
    const archivar = grupo.lista.filter((p) => p.id !== decision.conservar).map((p) => p.id);
    return { ...grupo, ...decision, archivar };
  });
}

/** Mueve una carpeta/archivo conservando el contenido; si el destino existe, no toca nada. */
function mover(origen, destino) {
  if (!fs.existsSync(origen)) return { movido: false, motivo: 'no existe' };
  if (fs.existsSync(destino)) return { movido: false, motivo: 'el destino ya existe' };
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  try {
    fs.renameSync(origen, destino);
  } catch {
    fs.cpSync(origen, destino, { recursive: true, force: false, errorOnExist: true });
    fs.rmSync(origen, { recursive: true, force: true });
  }
  return { movido: true };
}

function escribirLeemeSiFalta() {
  if (fs.existsSync(RUTA_LEEME)) return;
  fs.mkdirSync(CARPETA_ARCHIVO, { recursive: true });
  fs.writeFileSync(
    RUTA_LEEME,
    [
      '# `archivo/` — proyectos consolidados',
      '',
      'Aquí viven los proyectos duplicados que se retiraron del flujo activo **sin borrar nada**.',
      'Cada entrada conserva su código, sus beats y sus artefactos de `salida/`.',
      '',
      '- Registro de cada consolidación: [`CONSOLIDACION.md`](CONSOLIDACION.md).',
      '- Restaurar un proyecto archivado:',
      '',
      '```bash',
      'node scripts/consolidar_duplicados.mjs --restaurar=<id>',
      '```',
      '',
      'El gasto **real** medido (corridas de agente y registros exactos) se hereda al proyecto',
      'que lo reemplaza; el gasto estimado no se copia porque se recalcula desde el código.',
      '',
    ].join('\n'),
    'utf8'
  );
}

function registrarConsolidacion(filas) {
  const encabezado = [
    '# Consolidación de proyectos duplicados',
    '',
    '> Generado por `scripts/consolidar_duplicados.mjs`. No editar a mano.',
    '',
    '| Archivado | Reemplazado por | Fecha | Sesiones · tokens reales heredados | Motivo | Restaurar |',
    '|---|---|---|---:|---|---|',
  ];
  const previo = fs.existsSync(RUTA_CONSOLIDACION)
    ? fs
        .readFileSync(RUTA_CONSOLIDACION, 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('|') && !l.startsWith('|---') && !l.startsWith('| Archivado'))
    : [];
  const nuevo = filas.map(
    (f) =>
      `| \`${f.id}\` | \`${f.conservar}\` | ${f.fecha} | ${f.heredadas} · ${Number(f.tokensHeredados || 0).toLocaleString('es-EC')} | ${String(f.motivo).replace(/\|/g, '/')} | \`node scripts/consolidar_duplicados.mjs --restaurar=${f.id}\` |`
  );
  fs.mkdirSync(CARPETA_ARCHIVO, { recursive: true });
  fs.writeFileSync(RUTA_CONSOLIDACION, [...encabezado, ...previo, ...nuevo].join('\n') + '\n', 'utf8');
}

function quitarDeConsolidacion(id) {
  if (!fs.existsSync(RUTA_CONSOLIDACION)) return false;
  const lineas = fs.readFileSync(RUTA_CONSOLIDACION, 'utf8').split('\n');
  const filtradas = lineas.filter((l) => !l.startsWith(`| \`${id}\` |`));
  if (filtradas.length === lineas.length) return false;
  fs.writeFileSync(RUTA_CONSOLIDACION, filtradas.join('\n'), 'utf8');
  return true;
}

function aplicarPlan(plan) {
  const archivar = [];
  const heredadasPorProyecto = {};

  for (const item of plan) {
    for (const id of item.archivar) {
      const herencia = heredarGasto({
        desde: id,
        hacia: item.conservar,
        motivo: `consolidado en ${item.conservar}`,
      });
      heredadasPorProyecto[id] = herencia.heredadas;
      const movProyecto = mover(
        path.join(CARPETA_PROYECTOS, id),
        path.join(CARPETA_ARCHIVO_PROYECTOS, id)
      );
      const movSalida = mover(path.join(CARPETA_SALIDA, id), path.join(CARPETA_ARCHIVO_SALIDA, id));
      archivar.push({
        id,
        conservar: item.conservar,
        motivo: item.motivo,
        heredadas: herencia.heredadas,
        tokensHeredados: herencia.tokensHeredados,
        fecha: new Date().toISOString().slice(0, 10),
        proyectoMovido: movProyecto.movido,
        salidaMovida: movSalida.movido,
        aviso: [movProyecto.motivo, movSalida.motivo].filter(Boolean).join(' · '),
      });
    }
  }

  if (archivar.length > 0) {
    escribirLeemeSiFalta();
    registrarConsolidacion(archivar);
  }
  return archivar;
}

function restaurar(id) {
  const movProyecto = mover(
    path.join(CARPETA_ARCHIVO_PROYECTOS, id),
    path.join(CARPETA_PROYECTOS, id)
  );
  const movSalida = mover(path.join(CARPETA_ARCHIVO_SALIDA, id), path.join(CARPETA_SALIDA, id));
  return { id, proyecto: movProyecto, salida: movSalida };
}

function imprimirPlan(plan) {
  if (plan.length === 0) {
    console.log('[consolidar] Sin duplicados activos: no hay nada que consolidar.');
    return;
  }
  console.log(`[consolidar] ${plan.length} grupo(s) duplicado(s):`);
  for (const grupo of plan) {
    console.log(`\n  Idea: ${grupo.clave}`);
    console.log(`  Conservar: ${grupo.conservar} (${grupo.origenDecision})`);
    console.log(`  Archivar:  ${grupo.archivar.join(', ')}`);
    for (const p of grupo.lista) {
      console.log(
        `    · ${p.id.padEnd(34)} beats=${String(p.beats).padStart(2)} util=${String(p.utileria).padStart(2)} ` +
          `mp4=${p.tieneMp4 ? 'sí' : 'no '} index=${p.tieneIndex ? 'sí' : 'no '} ${p.modificado || ''}`
      );
    }
    console.log(`  Motivo: ${grupo.motivo}`);
  }
}

function ejecutarCLI() {
  const argv = process.argv.slice(2);
  const aplicar = argv.includes('--aplicar');
  const json = argv.includes('--json');
  const restaurarId = argv.find((a) => a.startsWith('--restaurar='))?.slice('--restaurar='.length).trim();

  try {
    if (restaurarId) {
      const res = restaurar(restaurarId);
      if (json) {
        console.log(JSON.stringify(res, null, 2));
      } else {
        console.log(
          `[consolidar] ${res.id}: proyecto ${res.proyecto.movido ? 'restaurado' : `no movido (${res.proyecto.motivo || 'sin cambios'})`}` +
            ` · salida ${res.salida.movido ? 'restaurada' : `no movida (${res.salida.motivo || 'sin cambios'})`}`
        );
      }
      if (res.proyecto.movido) {
        quitarDeConsolidacion(restaurarId);
        actualizarMapaSilencioso();
      }
      if (!res.proyecto.movido && !res.salida.movido) process.exitCode = 1;
      return;
    }

    const plan = planificar();
    if (json) {
      console.log(JSON.stringify({ aplicado: aplicar, plan }, null, 2));
    } else {
      imprimirPlan(plan);
    }
    if (!aplicar) {
      if (!json && plan.length > 0) {
        console.log('\n[consolidar] Diagnóstico solamente. Ejecuta `--aplicar` para archivar (no borra nada).');
      }
      return;
    }

    const archivados = aplicarPlan(plan);
    if (!json) {
      for (const a of archivados) {
        console.log(
          `[consolidar] ✓ ${a.id} -> archivo/ (reemplazado por ${a.conservar}; ${a.heredadas} sesión(es) reales heredadas, ${Number(a.tokensHeredados || 0).toLocaleString('es-EC')} tokens)` +
            (a.aviso ? ` · aviso: ${a.aviso}` : '')
        );
      }
      if (archivados.length === 0) console.log('[consolidar] Nada que archivar.');
    }
    if (archivados.length > 0) actualizarMapaSilencioso();
  } catch (error) {
    console.error('[consolidar] Error fatal:', error.message);
    process.exitCode = 1;
  }
}

if (esInvocacionDirecta()) {
  ejecutarCLI();
}
