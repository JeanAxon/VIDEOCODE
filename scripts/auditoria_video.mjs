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
//   node scripts/auditoria_video.mjs --proyecto=<id> [--solo=flashes,similitud,contraste,hoja] [--reusar-contraste] [--json]
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolverRutasProyecto, leerJsonOpcional, rutaRelativaRepo as rutaRelativa } from './nucleo_proyectos.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function parsearArgs(argv) {
  const r = { proyecto: null, solo: null, json: false, reusarContraste: false, ayuda: false };
  for (const a of argv) {
    if (a === '--json') r.json = true;
    else if (a === '--reusar-contraste') r.reusarContraste = true;
    else if (a === '--ayuda' || a === '-h' || a === '--help') r.ayuda = true;
    else if (a.startsWith('--proyecto=')) r.proyecto = a.slice('--proyecto='.length).trim();
    else if (a.startsWith('--solo=')) r.solo = a.slice('--solo='.length).trim();
  }
  return r;
}

function ayuda() {
  console.log(`Auditoría post-render completa

Uso:
  node scripts/auditoria_video.mjs --proyecto=<id> [--solo=hoja,flashes,similitud,contraste] [--reusar-contraste] [--json]
`);
}

function ejecutarComponente(script, proyecto) {
  return new Promise((resolver) => {
    const hijo = spawn(process.execPath, [path.join(__dirname, script), `--proyecto=${proyecto}`], {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    let errorMsg = null;
    let agotado = false;
    const temporizador = setTimeout(() => {
      agotado = true;
      errorMsg = 'Tiempo agotado (300000 ms)';
      hijo.kill('SIGTERM');
    }, 300000);
    hijo.stdout.setEncoding('utf8').on('data', (d) => { stdout += d; });
    hijo.stderr.setEncoding('utf8').on('data', (d) => { stderr += d; });
    hijo.on('error', (err) => { errorMsg = err.message; });
    hijo.on('close', (codigo) => {
      clearTimeout(temporizador);
      resolver({
        script,
        status: agotado ? null : codigo,
        stdout: stdout.trim(),
        stderr: stderr.trim(),
        error: errorMsg,
      });
    });
  });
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
  const dir = rutas.carpetaSalida;
  const scriptsPorComponente = {
    hoja: 'hoja_contacto.mjs',
    flashes: 'auditoria_flashes.mjs',
    similitud: 'auditoria_similitud_visual.mjs',
    contraste: 'auditoria_contraste.mjs',
  };
  const resultadosParalelos = await Promise.all(
    solicitados.map(async (comp) => {
      if (comp === 'contraste' && args.reusarContraste) {
        const rutaContraste = path.join(dir, 'auditoria_contraste.json');
        const contrastePrevio = leerJsonOpcional(rutaContraste);
        if (contrastePrevio && typeof contrastePrevio.resumen?.aprobado === 'boolean') {
          return {
            comp,
            ejecucion: {
              componente: 'contraste',
              script: 'auditoria_contraste.mjs',
              status: contrastePrevio.resumen.aprobado ? 0 : 1,
              reutilizado: true,
              error: null,
              stderr: null,
              salida: [`Reutilizado desde ${rutaRelativa(rutaContraste)}`],
            },
          };
        }
      }
      const script = scriptsPorComponente[comp];
      const salida = script ? await ejecutarComponente(script, args.proyecto) : null;
      return {
        comp,
        ejecucion: salida
          ? {
              componente: comp,
              script: salida.script,
              status: salida.status,
              error: salida.error,
              stderr: salida.stderr ? salida.stderr.split('\n').slice(-3).join(' | ') : null,
              salida: salida.stdout.split('\n').filter(Boolean).slice(-6),
            }
          : null,
      };
    })
  );
  const ejecuciones = [];
  const componentes = [];
  for (const item of resultadosParalelos) {
    if (item.ejecucion) ejecuciones.push(item.ejecucion);
    componentes.push(item.comp);
  }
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
    (!solicitados.includes('hoja') || Boolean(resumen.hojaContacto?.ok)) &&
    (!solicitados.includes('flashes') || Boolean(resumen.flashes?.ok)) &&
    (!solicitados.includes('similitud') || Boolean(resumen.similitud?.ok)) &&
    (!solicitados.includes('contraste') || Boolean(resumen.contraste?.ok)) &&
    ejecuciones.every((e) => e.status === 0);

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

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await (await import('./en_colab.mjs')).pasarAColab(import.meta.url);
  main().catch((err) => {
    console.error('[auditoria_video] Error:', err.message);
    process.exit(1);
  });
}
