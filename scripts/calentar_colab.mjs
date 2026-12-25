// Pre-calienta la VM de Google Colab (GPU, Node, npm ci / caché de Drive, Chromium y Whisper)
// sin necesitar un proyecto activo todavía. Pensado para correr en segundo plano durante la Estación 1.
//
// Uso:
//   npm run colab:calentar [-- --sin-whisper] [--sin-nucleo] [--cache-dir=<ruta>] [--intentos-gpu=N] [--json]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { calentarSesionColab } from './en_colab.mjs';
import { enColab, pcProtegida } from './equipo_local.mjs';

const USO = [
  'Uso: npm run colab:calentar [-- --sin-whisper] [--sin-nucleo] [--cache-dir=<ruta>] [--intentos-gpu=N] [--json]',
  '',
  'Opciones:',
  '  --sin-whisper        No pre-instala los paquetes de Whisper en Python.',
  '  --sin-nucleo         Abre y prepara la sesión sin sincronizar los archivos del núcleo.',
  '  --cache-dir=<ruta>   Directorio explícito de caché persistente en Colab (p. ej. en Drive).',
  '  --intentos-gpu=N     Reintentos al solicitar GPU en Colab (entero >= 1, por defecto 1).',
  '  --json               Imprime el resultado estructurado en JSON.',
].join('\n');

/** Analiza los argumentos CLI de `colab:calentar` y valida cada opción. */
export function parsearArgs(argv = []) {
  const opciones = {
    conWhisper: true,
    sinNucleo: false,
    cacheDir: null,
    intentosGpu: 1,
    json: false,
    ayuda: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--sin-whisper') {
      opciones.conWhisper = false;
    } else if (arg === '--con-whisper') {
      opciones.conWhisper = true;
    } else if (arg === '--sin-nucleo') {
      opciones.sinNucleo = true;
    } else if (arg === '--json') {
      opciones.json = true;
    } else if (arg === '--ayuda' || arg === '--help' || arg === '-h') {
      opciones.ayuda = true;
    } else if (arg === '--cache-dir' || arg.startsWith('--cache-dir=')) {
      const valor = arg.includes('=') ? arg.slice('--cache-dir='.length).trim() : String(argv[++i] ?? '').trim();
      if (!valor || valor.startsWith('--')) {
        throw new Error('Falta una ruta válida en --cache-dir=<ruta>.');
      }
      opciones.cacheDir = valor;
    } else if (arg === '--intentos-gpu' || arg.startsWith('--intentos-gpu=')) {
      const bruto = arg.includes('=') ? arg.slice('--intentos-gpu='.length).trim() : String(argv[++i] ?? '').trim();
      const numero = Number(bruto);
      if (!bruto || !Number.isInteger(numero) || numero < 1) {
        throw new Error('--intentos-gpu debe ser un entero positivo (ej. --intentos-gpu=3).');
      }
      opciones.intentosGpu = numero;
    } else {
      throw new Error(`Opción desconocida: ${arg}`);
    }
  }

  return opciones;
}

/**
 * Ejecuta el pre-calentamiento de Colab si la PC está protegida y fuera de Colab.
 * Si ya corre dentro de Colab o en modo 100 % local, informa limpiamente sin encender VM remota.
 */
export async function calentarColab(opciones = {}, dependencias = {}) {
  const {
    conWhisper = true,
    sinNucleo = false,
    cacheDir = null,
    intentosGpu = 1,
  } = opciones;

  const verificarEnColab = dependencias.enColab || enColab;
  const verificarPcProtegida = dependencias.pcProtegida || pcProtegida;
  const calentarRemoto = dependencias.calentarSesionColab || calentarSesionColab;

  if (verificarEnColab()) {
    return {
      omitido: true,
      motivo: 'en_colab',
      mensaje: 'Ya estás ejecutando dentro de Google Colab; no hace falta pre-calentar otra VM.',
    };
  }

  if (!verificarPcProtegida()) {
    return {
      omitido: true,
      motivo: 'modo_local',
      mensaje: 'Modo local activo (sin VIDEOCODE_RENDER_COLAB=1 en .env.local); no se enciende ninguna VM remota.',
    };
  }

  const resultado = await calentarRemoto({ conWhisper, sinNucleo, cacheDir, intentosGpu });
  return {
    omitido: false,
    ...resultado,
  };
}

const ES_CLI = Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (ES_CLI) {
  (async () => {
    try {
      const opciones = parsearArgs(process.argv.slice(2));
      if (opciones.ayuda) {
        console.log(USO);
        return;
      }
      const res = await calentarColab(opciones);
      if (opciones.json) {
        console.log(JSON.stringify(res, null, 2));
        return;
      }
      if (res.omitido) {
        console.log(`[colab:calentar] ${res.mensaje}`);
        return;
      }
      const estado = res.nuevo ? 'entorno preparado' : 'ya estaba caliente';
      const extraCache = res.cacheDir ? `, caché=${res.cacheDir}` : '';
      console.log(
        `[colab:calentar] Sesión «${res.sesion}» lista (${estado}, ${res.duracionSeg} s, whisper=${res.conWhisper ? 'sí' : 'no'}${extraCache}).`
      );
    } catch (err) {
      console.error(`[colab:calentar] ${err.message}`);
      process.exitCode = 1;
    }
  })();
}
