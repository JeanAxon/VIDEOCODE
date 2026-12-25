#!/usr/bin/env node
// Ejecuta en lote las auditorías post-render de un proyecto:
//   1) hoja_contacto.mjs       → frame_0.png, hoja_contacto.png/json
//   2) auditoria_flashes.mjs   → WCAG 2.3.1 (≤ 3 flashes/s)
//   3) auditoria_similitud_visual.mjs → SSIM + pHash entre beats
//   4) auditoria_contraste.mjs → contraste DOM WCAG 1.4.3 (≥ 4.5:1 / 3:1)
// Guarda el resumen en salida/<id>/auditoria_video.json y sale con código 1
// si alguna auditoría no aprueba.
//
// Uso:
//   node scripts/auditoria_video.mjs --proyecto=<id> [--solo=flashes,similitud,contraste,hoja] [--json]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { RAIZ_REPO, resolverRutasProyecto, leerJsonOpcional, rutaRelativaRepo as rutaRelativa } from './nucleo_proyectos.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parsearArgs(argv) {
  const r = { proyecto: null, solo: null, json: false, ayuda: false };
  for (const a of argv) {
    if (a === '--json') r.json = true;
    else if (a === '--ayuda' || a === '-h' || a === '--help') r.ayuda = true;
    else if (a.startsWith('--proyecto=')) r.proyecto = a.slice('--proyecto='.length).trim();
    else if (a.startsWith('--solo=')) r.solo = a.slice('--solo='.length).trim();
  }
  return r;
}

function ayuda() {
  console.log(`Auditoría post-render completa

Uso:
  node scripts/auditoria_video.mjs --proyecto=<id> [--solo=hoja,flashes,similitud,contraste] [--json]
`);
}

function ejecutarComponente(script, proyecto) {
  const r = spawnSync(process.execPath, [path.join(__dirname, script), `--proyecto=${proyecto}`], {
    encoding: 'utf8',
    timeout: 300000,
  });
  return {
    script,
    status: r.status,
    stdout: String(r.stdout || '').trim(),
    stderr: String(r.stderr || '').trim(),
    error: r.error ? r.error.message : null,
  };
}

async function main() {
  const args = parsearArgs(process.argv.slice(2));
  if (args.ayuda) {
    ayuda();
    return;
  }
  if (!args.proyecto) throw new Error('Indica --proyecto=<id>.');
  const rutas = resolverRutasProyecto(args.proyecto);
  const rutaVideo = rutas.archivoVideo;
  if (!fs.existsSync(rutaVideo)) {
    throw new Error(`No existe ${rutaRelativa(rutaVideo)}. Renderiza primero: npm run render -- --proyecto=${args.proyecto}`);
  }
  const todos = ['hoja', 'flashes', 'similitud', 'contraste'];
  const solicitados = args.solo
    ? args.solo
        .split(',')
        .map((x) => x.trim().toLowerCase())
        .filter((x) => todos.includes(x))
    : todos;
  const ejecuciones = [];
  const componentes = [];
  for (const comp of solicitados) {
    let salida = null;
    if (comp === 'hoja') salida = ejecutarComponente('hoja_contacto.mjs', args.proyecto);
    else if (comp === 'flashes') salida = ejecutarComponente('auditoria_flashes.mjs', args.proyecto);
    else if (comp === 'similitud') salida = ejecutarComponente('auditoria_similitud_visual.mjs', args.proyecto);
    else if (comp === 'contraste') salida = ejecutarComponente('auditoria_contraste.mjs', args.proyecto);
    if (salida) {
      ejecuciones.push({
        componente: comp,
        script: salida.script,
        status: salida.status,
        error: salida.error,
        stderr: salida.stderr ? salida.stderr.split('\n').slice(-3).join(' | ') : null,
        salida: salida.stdout.split('\n').filter(Boolean).slice(-6),
      });
    }
    componentes.push(comp);
  }
  const dir = rutas.carpetaSalida;
  const hoja = solicitados.includes('hoja') ? leerJsonOpcional(path.join(dir, 'hoja_contacto.json')) : null;
  const flashes = solicitados.includes('flashes') ? leerJsonOpcional(path.join(dir, 'auditoria_flashes.json')) : null;
  const similitud = solicitados.includes('similitud') ? leerJsonOpcional(path.join(dir, 'auditoria_similitud_visual.json')) : null;
  const contraste = solicitados.includes('contraste') ? leerJsonOpcional(path.join(dir, 'auditoria_contraste.json')) : null;

  const resumen = {
    hojaContacto: hoja
      ? { ok: Boolean(hoja.hoja?.archivo && hoja.frame0?.archivo), frame0: hoja.frame0, hoja: hoja.hoja?.archivo }
      : null,
    flashes: flashes
      ? {
          ok: Boolean(flashes.resumen?.aprobado),
          aprobado: flashes.resumen?.aprobado,
          flashesPorSegundoMax: flashes.resumen?.flashesPorSegundoMax,
          motivos: flashes.motivos || [],
        }
      : null,
    similitud: similitud
      ? {
          ok: Boolean(similitud.resumen?.aprobado),
          aprobado: similitud.resumen?.aprobado,
          paresSimilaresConsecutivos: similitud.resumen?.paresSimilaresConsecutivos,
          paresSimilaresNoConsecutivos: similitud.resumen?.paresSimilaresNoConsecutivos,
          motivos: similitud.motivos || [],
        }
      : null,
    contraste: contraste
      ? {
          ok: Boolean(contraste.resumen?.aprobado),
          aprobado: contraste.resumen?.aprobado,
          violacionesUnicas: contraste.resumen?.violacionesUnicas,
          contrasteMinimo: contraste.resumen?.contrasteMinimo,
          motivos: contraste.motivos || [],
        }
      : null,
  };
  const okGlobal =
    (!resumen.hojaContacto || resumen.hojaContacto.ok) &&
    (!resumen.flashes || resumen.flashes.ok) &&
    (!resumen.similitud || resumen.similitud.ok) &&
    (!resumen.contraste || resumen.contraste.ok);

  const informe = {
    version: 'auditoria_video/1',
    proyecto: args.proyecto,
    generadoEn: new Date().toISOString(),
    video: rutaRelativa(rutaVideo),
    componentes,
    ejecuciones,
    ok: okGlobal,
    resumen,
  };
  const rutaInforme = path.join(dir, 'auditoria_video.json');
  fs.writeFileSync(rutaInforme, `${JSON.stringify(informe, null, 2)}\n`, 'utf8');
  informe.archivoInforme = rutaRelativa(rutaInforme);

  if (args.json) {
    console.log(JSON.stringify(informe, null, 2));
  } else {
    console.log(`[auditoria_video] ${args.proyecto}: ${okGlobal ? 'OK' : 'FALLO'}`);
    if (resumen.hojaContacto) {
      console.log(
        `  ${resumen.hojaContacto.ok ? '✓' : '✗'} hoja de contacto y frame 0: ${resumen.hojaContacto.hoja || 'sin archivo'}`
      );
    }
    if (resumen.flashes) {
      console.log(
        `  ${resumen.flashes.ok ? '✓' : '✗'} flashes: máx ${resumen.flashes.flashesPorSegundoMax ?? '?'}/s`
      );
    }
    if (resumen.similitud) {
      console.log(
        `  ${resumen.similitud.ok ? '✓' : '✗'} similitud: ${resumen.similitud.paresSimilaresConsecutivos ?? '?'} par(es) consecutivo(s) similar(es)`
      );
    }
    if (resumen.contraste) {
      console.log(
        `  ${resumen.contraste.ok ? '✓' : '✗'} contraste: ${resumen.contraste.violacionesUnicas ?? '?'} violación(es) · mínimo ${resumen.contraste.contrasteMinimo ?? 'n/d'}:1`
      );
    }
    console.log(`[auditoria_video] Informe: ${informe.archivoInforme}`);
  }
  if (!okGlobal) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.join(__dirname, 'auditoria_video.mjs')) {
  await (await import('./en_colab.mjs')).pasarAColab(import.meta.url);
  main().catch((err) => {
    console.error('[auditoria_video] Error:', err.message);
    process.exit(1);
  });
}
