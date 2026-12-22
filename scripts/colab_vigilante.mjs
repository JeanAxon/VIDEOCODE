// Vigilante ligero de inactividad para Google Colab CLI.
// Mantiene la VM T4 caliente mientras trabajas y la apaga automáticamente tras N minutos sin uso
// (por defecto VIDEOCODE_COLAB_IDLE_MIN=15). Nunca apaga la sesión si Colab está BUSY.
// Uso:
//   node scripts/colab_vigilante.mjs tocar [--sesion=videocode] [--minutos=15]
//   node scripts/colab_vigilante.mjs vigilar [--sesion=videocode] [--minutos=15]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { cargarEnvLocal } from './proveedores_voz/registro.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT_SELF = fileURLToPath(import.meta.url);

function rutasEstado(sesion) {
  const limpio = String(sesion || 'videocode').replace(/[^a-zA-Z0-9_-]/g, '_');
  const tmp = os.tmpdir();
  return {
    archivoTs: path.join(tmp, `videocode_colab_actividad_${limpio}.ts`),
    archivoPid: path.join(tmp, `videocode_colab_vigilante_${limpio}.pid`),
    archivoLog: path.join(tmp, `videocode_colab_vigilante_${limpio}.log`),
  };
}

function resolverColabBin() {
  const candidatos = [
    process.env.VIDEOCODE_COLAB_BIN,
    path.join(os.homedir(), '.local', 'bin', 'colab'),
  ].filter(Boolean);
  for (const c of candidatos) {
    if (fs.existsSync(c)) return c;
  }
  const which = spawnSync('which', ['colab'], { encoding: 'utf8' });
  if (which.status === 0 && which.stdout.trim()) return which.stdout.trim();
  return null;
}

function procesoVivo(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function leerMinutosIdle(overrideMin = null) {
  cargarEnvLocal();
  const bruto = overrideMin ?? process.env.VIDEOCODE_COLAB_IDLE_MIN ?? '15';
  const n = Number(bruto);
  return Number.isFinite(n) && n >= 0 ? n : 15;
}

/** Registra actividad reciente en Colab y asegura un único vigilante en segundo plano. */
export function registrarActividadColab(sesion = null, minutosOverride = null) {
  cargarEnvLocal();
  const ses = (sesion || process.env.VIDEOCODE_COLAB_SESSION || 'videocode').trim();
  const minutos = leerMinutosIdle(minutosOverride);
  if (minutos <= 0) return { activo: false, minutos: 0 };

  const { archivoTs, archivoPid } = rutasEstado(ses);
  fs.writeFileSync(archivoTs, String(Date.now()), 'utf8');

  if (fs.existsSync(archivoPid)) {
    const pidPrevio = Number.parseInt(fs.readFileSync(archivoPid, 'utf8').trim(), 10);
    if (procesoVivo(pidPrevio)) {
      return { activo: true, minutos, pid: pidPrevio, reutilizado: true };
    }
  }

  const hijo = spawn(
    process.execPath,
    [SCRIPT_SELF, 'vigilar', `--sesion=${ses}`, `--minutos=${minutos}`],
    {
      detached: true,
      stdio: 'ignore',
      env: { ...process.env },
    }
  );
  hijo.unref();
  fs.writeFileSync(archivoPid, String(hijo.pid), 'utf8');
  return { activo: true, minutos, pid: hijo.pid, reutilizado: false };
}

function registrarLog(archivoLog, mensaje) {
  try {
    fs.appendFileSync(archivoLog, `[${new Date().toISOString()}] ${mensaje}\n`, 'utf8');
  } catch {
    // ignorar error de log
  }
}

async function ejecutarVigilante(sesion, minutos) {
  const { archivoTs, archivoPid, archivoLog } = rutasEstado(sesion);
  const umbralMs = Math.max(60_000, Math.round(minutos * 60_000));
  const colabBin = resolverColabBin();
  if (!colabBin) return;

  registrarLog(archivoLog, `Vigilante iniciado para sesión "${sesion}" (inactividad=${minutos} min).`);
  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

  try {
    while (true) {
      await esperar(30_000);
      let ultimaMs = Date.now();
      try {
        ultimaMs = Number(fs.readFileSync(archivoTs, 'utf8').trim()) || 0;
      } catch {
        ultimaMs = 0;
      }
      const inactivoMs = Date.now() - ultimaMs;
      if (inactivoMs < umbralMs) continue;

      // Comprobar estado real en Colab antes de apagar: si está BUSY o ya no existe, actuar en consecuencia.
      const est = spawnSync(colabBin, ['status', '-s', sesion], { encoding: 'utf8', timeout: 30_000 });
      const salida = `${est.stdout || ''}\n${est.stderr || ''}`;
      if (est.status !== 0 || /not found/i.test(salida)) {
        registrarLog(archivoLog, `Sesión "${sesion}" ya estaba apagada. Finalizando vigilante.`);
        break;
      }
      if (/Status:\s*BUSY/i.test(salida)) {
        // Sigue ejecutando un render o TTS: reiniciar contador para nunca cortar un trabajo activo.
        fs.writeFileSync(archivoTs, String(Date.now()), 'utf8');
        registrarLog(archivoLog, `Sesión "${sesion}" sigue BUSY; reiniciando contador de ${minutos} min.`);
        continue;
      }

      registrarLog(archivoLog, `Inactividad >= ${minutos} min detectada. Apagando sesión "${sesion}"...`);
      spawnSync(colabBin, ['stop', '-s', sesion], { encoding: 'utf8', timeout: 60_000 });
      registrarLog(archivoLog, `Sesión "${sesion}" apagada automáticamente.`);
      break;
    }
  } finally {
    try {
      if (fs.existsSync(archivoPid)) {
        const pidGuardado = Number.parseInt(fs.readFileSync(archivoPid, 'utf8').trim(), 10);
        if (pidGuardado === process.pid) fs.unlinkSync(archivoPid);
      }
    } catch {
      // ignorar
    }
  }
}

function parsearCli(argv) {
  const accion = argv[0] || 'tocar';
  let sesion = null;
  let minutos = null;
  for (const a of argv.slice(1)) {
    if (a.startsWith('--sesion=')) sesion = a.slice('--sesion='.length).trim();
    else if (a.startsWith('--minutos=')) minutos = Number(a.slice('--minutos='.length).trim());
  }
  return { accion, sesion, minutos };
}

const esDirecto =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === path.resolve(SCRIPT_SELF);

if (esDirecto) {
  const { accion, sesion, minutos } = parsearCli(process.argv.slice(2));
  const ses = (sesion || process.env.VIDEOCODE_COLAB_SESSION || 'videocode').trim();
  const min = leerMinutosIdle(minutos);
  if (accion === 'vigilar') {
    ejecutarVigilante(ses, min);
  } else {
    const info = registrarActividadColab(ses, min);
    console.log(JSON.stringify(info));
  }
}
