import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { resolverPythonTts } from './util_python.mjs';

/**
 * scripts/flujo_proyecto.mjs
 * Ejecuta los pasos del flujo de trabajo de VIDEOCODE de forma programática.
 * Diseñado para ser llamado desde la interfaz web (servidor.mjs) o desde CLI.
 *
 * Pasos soportados:
 *   pre:vuelo    - Valida sintaxis, imports, JSON y límites duros
 *   audio        - Genera voz con Qwen3-TTS y mezcla final
 *   anclas       - Alinea palabras con faster_whisper
 *   qa           - Auditoría completa de guion + audio + visuales
 *   mezcla:pro   - Mezcla profesional con LUFS, ducking, fades
 *   render       - Render MP4 completo (incremental)
 *   ver:beats    - Genera fotogramas clave y detecta congelamiento
 *   estado:plan  - Marca beats vistos en el plan maestro
 *   tokens:runs  - Importa gasto real de tokens
 *   aprendizajes - Regenera APRENDIZAJES.md
 *   snapshots    - Crea respaldo del proyecto
 *
 * Uso CLI: node scripts/flujo_proyecto.mjs <paso> --proyecto=<id> [--forzar]
 * Uso desde web: importa ejecutarPaso() y llámalo con { paso, proyecto, opciones }
 */

const RAIZ = process.cwd();

function log(msg) {
  console.error(msg); // stderr para logs humanos, stdout limpio para JSON
}

function ejecutarComando(comando, args, cwd = RAIZ) {
  return new Promise((resolve) => {
    const hijo = spawn(comando, args, { cwd, shell: process.platform === 'win32' });
    let salida = '';
    hijo.stdout.on('data', (d) => { salida += d.toString(); });
    hijo.stderr.on('data', (d) => { salida += d.toString(); });
    hijo.on('close', (code) => {
      resolve({ ok: code === 0, code, salida });
    });
    hijo.on('error', (err) => {
      resolve({ ok: false, code: 1, salida: salida + '\n' + err.message });
    });
  });
}

function resolverRutasProyecto(idProyecto) {
  const carpetaProyecto = path.join(RAIZ, 'proyectos', idProyecto);
  const carpetaSalida = path.join(RAIZ, 'salida', idProyecto);
  const archivoGuionJson = path.join(carpetaProyecto, 'guion.json');
  const archivoProyectoJson = path.join(carpetaProyecto, 'proyecto.json');
  const archivoAudioTiempos = path.join(carpetaSalida, 'audio_tiempos.json');
  const archivoMezcla = path.join(carpetaSalida, 'mezcla.wav');
  const archivoMp4 = path.join(carpetaSalida, `${idProyecto}.mp4`);
  return {
    id: idProyecto,
    carpetaProyecto,
    carpetaSalida,
    archivoGuionJson,
    archivoProyectoJson,
    archivoAudioTiempos,
    archivoMezcla,
    archivoMp4,
    existeProyecto: fs.existsSync(carpetaProyecto),
    existeGuion: fs.existsSync(archivoGuionJson),
    existeAudio: fs.existsSync(archivoAudioTiempos),
    existeMezcla: fs.existsSync(archivoMezcla),
    existeMp4: fs.existsSync(archivoMp4),
  };
}

/**
 * Ejecuta un paso del flujo de trabajo.
 * @param {string} paso - Nombre del paso (pre:vuelo, audio, anclas, qa, mezcla:pro, render, ver:beats, estado:plan, tokens:runs, aprendizajes, snapshots)
 * @param {object} opciones - { proyecto, forzar, beat, modeloIA, proveedorIA }
 * @returns {Promise<{ ok, paso, proyecto, salida, code, error? }>}
 */
export async function ejecutarPaso(paso, opciones = {}) {
  const { proyecto, forzar = false, beat, modeloIA, proveedorIA = 'local' } = opciones;

  if (!proyecto) {
    return { ok: false, paso, proyecto: null, salida: 'Falta --proyecto=<id>', code: 1 };
  }

  const rutas = resolverRutasProyecto(proyecto);
  if (!rutas.existeProyecto) {
    return { ok: false, paso, proyecto, salida: `Proyecto no encontrado: proyectos/${proyecto}`, code: 1 };
  }

  log(`[flujo] Ejecutando paso: ${paso} para proyecto: ${proyecto}`);

  // Construir argumentos según el paso
  let comando, args;

  switch (paso) {
    case 'pre:vuelo':
      comando = 'node';
      args = ['scripts/pre_vuelo.mjs', `--proyecto=${proyecto}`];
      break;

    case 'audio':
      comando = 'node';
      args = ['scripts/generar_audio.mjs', `--proyecto=${proyecto}`];
      if (forzar) args.push('--forzar');
      // Si se especifica modelo IA, pasarlo como variable de entorno
      if (modeloIA) {
        // Se manejará via env en el spawn
      }
      break;

    case 'anclas':
      comando = 'node';
      args = ['scripts/generar_anclas_palabras.mjs', `--proyecto=${proyecto}`];
      break;

    case 'qa':
      comando = 'node';
      args = ['scripts/auditoria_qa.mjs', `--proyecto=${proyecto}`];
      break;

    case 'mezcla:pro':
      comando = 'node';
      args = ['scripts/mezcla_pro.mjs', `--proyecto=${proyecto}`, '--publicar'];
      if (forzar) args.push('--forzar');
      break;

    case 'render':
      comando = 'node';
      args = ['scripts/render_video.mjs', `--proyecto=${proyecto}`, '--incremental'];
      if (beat) args.push(`--beat=${beat}`);
      break;

    case 'ver:beats':
      comando = 'node';
      args = ['scripts/ver_beats.mjs', `--proyecto=${proyecto}`];
      if (beat) args.push(`--beats=${beat}`);
      else args.push('--todos');
      break;

    case 'estado:plan':
      comando = 'node';
      args = ['scripts/estado_plan.mjs', `--proyecto=${proyecto}`];
      if (beat) args.push(`--visto=${beat}`);
      else args.push('--visto=todo');
      break;

    case 'tokens:runs':
      comando = 'node';
      args = ['scripts/registrar_tokens.mjs', '--importar-runs'];
      break;

    case 'aprendizajes':
      comando = 'node';
      args = ['scripts/aprendizajes.mjs'];
      break;

    case 'snapshots':
      comando = 'node';
      args = ['scripts/snapshots.mjs', 'crear', `--proyecto=${proyecto}`, `--etiqueta=flujo_${Date.now()}`];
      break;

    default:
      return { ok: false, paso, proyecto, salida: `Paso desconocido: ${paso}`, code: 1 };
  }

  // Configurar variables de entorno para IA (Qwen3-TTS, AgentMesh, GPU)
  const env = { ...process.env };

  // Soporte para RX 580 / AMD GPU (ROCm/HIP)
  if (procesarOpcionGPU(opciones)) {
    env.HSA_OVERRIDE_GFX_VERSION = '10.3.0'; // RX 580 = gfx906 -> 10.3.0
    env.ROCML_PATH = env.ROCML_PATH || '';
    env.HIP_VISIBLE_DEVICES = env.HIP_VISIBLE_DEVICES || '0';
  }

  // Selección de modelo IA
  if (modeloIA) {
    env.VIDEOCODE_TTS_MODEL = modeloIA;
    env.VIDEOCODE_IA_PROVEEDOR = proveedorIA;
  }

  // Si se usa AgentMesh como proveedor, configurar endpoint
  if (proveedorIA === 'agentmesh') {
    env.VIDEOCODE_IA_PROVEEDOR = 'agentmesh';
    env.VIDEOCODE_IA_ENDPOINT = env.VIDEOCODE_IA_ENDPOINT || 'http://localhost:3847';
  }

  const resultado = await ejecutarComando(comando, args, RAIZ);
  resultado.paso = paso;
  resultado.proyecto = proyecto;
  return resultado;
}

function procesarOpcionGPU(opciones = {}) {
  // Detectar si el usuario pidió AMD/ROCm o si hay variables de entorno
  if (opciones.gpu === 'amd' || opciones.gpu === 'roc m' || opciones.gpu === 'rx580') return true;
  if (process.env.VIDEOCODE_GPU === 'amd' || process.env.VIDEOCODE_GPU === 'rx580') return true;
  return false;
}

/**
 * Lista modelos IA disponibles (locales y por AgentMesh).
 * @returns {Promise<Array<{id, nombre, tipo, proveedor, local, descripcion}>>}
 */
export async function listarModelosIA() {
  const modelos = [];

  // 1. Modelos locales de Qwen3-TTS
  const rutasVoz = [
    path.join(RAIZ, 'libreria', 'audio', 'voces'),
    path.join(RAIZ, 'Stupy_Doo_dataset', 'voice_top15'),
  ];

  for (const rutaVoz of rutasVoz) {
    if (fs.existsSync(rutaVoz)) {
      try {
        for (const archivo of fs.readdirSync(rutaVoz)) {
          if (archivo.endsWith('.wav') || archivo.endsWith('.json')) {
            modelos.push({
              id: `voz_${archivo.replace(/\.[^.]+$/, '')}`,
              nombre: archivo,
              tipo: 'voz_referencia',
              proveedor: 'local',
              local: true,
              descripcion: `Referencia de voz local en ${rutaVoz}`,
            });
          }
        }
      } catch {}
    }
  }

  // 2. Modelo Qwen3-TTS (verificar si está cacheado o disponible)
  const rutasModeloQwen = [
    path.join(RAIZ, 'node_modules', '.cache', 'huggingface', 'hub', 'models--Qwen--Qwen3-TTS-12Hz-0.6B-Base'),
    path.join(process.env.HOME || process.env.USERPROFILE || '', '.cache', 'huggingface', 'hub', 'models--Qwen--Qwen3-TTS-12Hz-0.6B-Base'),
  ];

  let qwenDisponible = false;
  for (const ruta of rutasModeloQwen) {
    if (fs.existsSync(ruta)) {
      qwenDisponible = true;
      break;
    }
  }

  modelos.push({
    id: 'qwen3-tts-12hz-0.6b',
    nombre: 'Qwen3-TTS 12Hz 0.6B',
    tipo: 'tts',
    proveedor: qwenDisponible ? 'local' : 'remoto',
    local: qwenDisponible,
    descripcion: qwenDisponible
      ? 'Modelo Qwen3-TTS cacheado localmente'
      : 'Modelo Qwen3-TTS (requiere descarga o conexión a internet)',
  });

  // 3. Intentar listar modelos de AgentMesh (si está disponible como comando)
  try {
    const resultado = await ejecutarComando('npx', ['-y', 'agentmesh', 'mesh_models', '--format=brief'], RAIZ);
    if (resultado.ok && resultado.salida) {
      // Parsear salida de AgentMesh (formato breve)
      const lineas = resultado.salida.split('\n').filter(l => l.trim() && !l.startsWith('#') && !l.startsWith('>'));
      for (const linea of lineas) {
        const partes = linea.split('|').map(p => p.trim()).filter(p => p);
        if (partes.length >= 2) {
          modelos.push({
            id: `am_${partes[0].toLowerCase().replace(/\s+/g, '_')}`,
            nombre: partes[0],
            tipo: 'ia_general',
            proveedor: 'agentmesh',
            local: false,
            descripcion: partes.slice(1).join(' ') || 'Modelo disponible via AgentMesh',
          });
        }
      }
    }
  } catch {
    // AgentMesh no disponible, ignorar silenciosamente
  }

  // 4. Modelos por defecto si no hay nada
  if (modelos.length === 0) {
    modelos.push({
      id: 'qwen3-tts-default',
      nombre: 'Qwen3-TTS (predeterminado)',
      tipo: 'tts',
      proveedor: 'local',
      local: false,
      descripcion: 'Modelo predeterminado (requiere descarga)',
    });
  }

  return modelos;
}

/**
 * Verifica el estado del entorno (dependencias críticas).
 * @returns {Promise<{ node, npm, ffmpeg, python, qwenTts, rx580, gpu }>}
 */
export async function verificarEntorno() {
  const resultado = {
    node: false,
    npm: false,
    ffmpeg: false,
    python: false,
    qwenTts: false,
    rx580: false,
    gpu: 'desconocida',
  };

  // Verificar Node.js y npm
  try {
    const rNode = await ejecutarComando('node', ['--version']);
    resultado.node = rNode.ok;
  } catch {}

  try {
    const rNpm = await ejecutarComando('npm', ['--version']);
    resultado.npm = rNpm.ok;
  } catch {}

  // Verificar FFmpeg
  try {
    const rFfmpeg = await ejecutarComando('ffmpeg', ['-version']);
    resultado.ffmpeg = rFfmpeg.ok;
  } catch {}

  // Verificar Python (prioriza el venv del repo .venv_qwen3 en Windows y Linux)
  const candidatosPython = [...new Set([resolverPythonTts(), 'python', 'python3'])];
  for (const py of candidatosPython) {
    try {
      const rPython = await ejecutarComando(py, ['--version']);
      if (rPython.ok) {
        resultado.python = true;
        // Verificar Qwen3-TTS (paquete Python) con el mismo interprete
        try {
          const rQwen = await ejecutarComando(py, ['-c', 'import qwen_tts; print("ok")']);
          resultado.qwenTts = rQwen.ok;
        } catch {}
        break;
      }
    } catch {}
  }

  // Verificar GPU (wmic en Windows; nvidia-smi/lspci en Linux/macOS)
  try {
    let textoGpu = '';
    if (process.platform === 'win32') {
      const rGpu = await ejecutarComando('wmic', ['path', 'win32_VideoController', 'get', 'name'], RAIZ);
      if (rGpu.ok) textoGpu = rGpu.salida || '';
    } else {
      const rNv = await ejecutarComando('nvidia-smi', ['--query-gpu=name', '--format=csv,noheader'], RAIZ);
      if (rNv.ok && rNv.salida) textoGpu = rNv.salida;
      if (!textoGpu) {
        const rLspci = await ejecutarComando('lspci', [], RAIZ);
        if (rLspci.ok) textoGpu = rLspci.salida || '';
      }
    }
    if (textoGpu) {
      const salidaLower = textoGpu.toLowerCase();
      if (salidaLower.includes('rx 580') || salidaLower.includes('radeon rx 580')) {
        resultado.rx580 = true;
        resultado.gpu = 'AMD Radeon RX 580';
      } else if (salidaLower.includes('amd') || salidaLower.includes('radeon')) {
        resultado.gpu = 'AMD (detectada)';
      } else if (/nvidia|geforce|rtx|gtx|quadro/.test(salidaLower)) {
        resultado.gpu = 'NVIDIA (detectada)';
      } else if (salidaLower.includes('intel')) {
        resultado.gpu = 'Intel (detectada)';
      }
    }
  } catch {}

  return resultado;
}

// Solo ejecutar si se invoca directamente desde CLI
const ejecutadoDirectamente =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (ejecutadoDirectamente) {
  const args = process.argv.slice(2);
  const paso = args[0];
  const opciones = {};
  for (const arg of args.slice(1)) {
    if (arg.startsWith('--proyecto=')) opciones.proyecto = arg.slice('--proyecto='.length);
    if (arg === '--forzar') opciones.forzar = true;
    if (arg.startsWith('--beat=')) opciones.beat = arg.slice('--beat='.length);
    if (arg.startsWith('--modelo=')) opciones.modeloIA = arg.slice('--modelo='.length);
    if (arg.startsWith('--proveedor=')) opciones.proveedorIA = arg.slice('--proveedor='.length);
    if (arg === '--gpu=amd' || arg === '--gpu=rx580') opciones.gpu = 'amd';
  }

  ejecutarPaso(paso, opciones).then((res) => {
    console.log(JSON.stringify(res));
    process.exit(res.ok ? 0 : 1);
  }).catch((err) => {
    console.error(JSON.stringify({ ok: false, paso, proyecto: opciones.proyecto, salida: err.message, code: 1 }));
    process.exit(1);
  });
}
