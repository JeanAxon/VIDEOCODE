// Render remoto de video en GPU de Google Colab usando `google-colab-cli` oficial.
// Cero navegador, cero ngrok, cero URLs manuales y cero uso de GPU local.
// Uso: npm run render:colab -- --proyecto=<id> [--beat=<beat>] [--modo=max|normal]
//      [--incremental] [--motion-blur] [--mudo] [--workers=4] [--encoder=auto|nvenc|x264]
//      [--gpu=auto|nvidia|intel] [--formato=jpeg|png] [--incluir-modelos-3d] [--apagar-colab]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { cargarEnvLocal } from './proveedores_voz/registro.mjs';
import { motivosRitmo } from './auditoria_ritmo.mjs';
import { motivosVisual } from './auditoria_visual.mjs';
import { motivosPiezas } from './piezas.mjs';
import { motivosJuezDireccion } from './juez_direccion.mjs';
import { registrarActividadColab } from './colab_vigilante.mjs';
import { RAIZ_REPO as RAIZ, resolverRutasProyecto, rutaRelativaRepo as rutaRelativa } from './nucleo_proyectos.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SESION_DEFECTO = 'videocode';
const GPU_DEFECTO = 'T4';

function parsearArgs(argv) {
  const valores = {};
  for (const arg of argv) {
    if (
      arg === '--incremental' ||
      arg === '--motion-blur' ||
      arg === '--mudo' ||
      arg === '--incluir-modelos-3d' ||
      arg === '--apagar-colab'
    ) {
      valores[arg] = '1';
      continue;
    }
    const pos = arg.indexOf('=');
    if (!arg.startsWith('--') || pos === -1) continue;
    valores[arg.slice(0, pos)] = arg.slice(pos + 1).trim();
  }
  return {
    proyecto: valores['--proyecto'] || '',
    beat: valores['--beat'] || '',
    modo: (valores['--modo'] || 'max').toLowerCase(),
    incremental: valores['--incremental'] === '1',
    motionBlur: valores['--motion-blur'] === '1',
    mudo: valores['--mudo'] === '1',
    workers: valores['--workers'] || '2',
    encoder: (valores['--encoder'] || 'auto').toLowerCase(),
    gpu: (valores['--gpu'] || 'auto').toLowerCase(),
    formato: (valores['--formato'] || 'jpeg').toLowerCase(),
    incluirModelos3d: valores['--incluir-modelos-3d'] === '1',
    apagarColab: valores['--apagar-colab'] === '1',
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
  throw new Error('No se encontró `colab`. Instálalo con: uv tool install google-colab-cli');
}

function ejecutarColabSync(colabBin, args, { permitirFallo = false, input = undefined, limiteSeg = 0 } = {}) {
  const res = spawnSync(colabBin, args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, input, timeout: limiteSeg * 1000 });
  if (!permitirFallo && (res.error || res.status !== 0)) {
    throw new Error(`Error en \`colab ${args.join(' ')}\`: ${(res.error?.code === 'ETIMEDOUT' ? `ETIMEDOUT: sin respuesta en ${limiteSeg} s` : res.stderr || res.stdout || res.error?.message || '').trim()}`);
  }
  return res;
}

function ejecutarColabStreaming(colabBin, args) {
  return new Promise((resolver, rechazar) => {
    const proc = spawn(colabBin, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let salida = '';
    proc.stdout.setEncoding('utf8');
    proc.stderr.setEncoding('utf8');
    proc.stdout.on('data', (d) => {
      salida += d;
      for (const linea of d.split(/\r?\n/)) {
        if (linea.trim()) console.log(`  [colab] ${linea}`);
      }
    });
    proc.stderr.on('data', (d) => {
      for (const linea of d.split(/\r?\n/)) {
        if (linea.trim()) console.error(`  [colab] ${linea}`);
      }
    });
    proc.on('error', rechazar);
    proc.on('close', (code) => {
      if (code !== 0) rechazar(new Error(`colab exec terminó con código ${code}`));
      else resolver(salida);
    });
  });
}

function asegurarSesionColab(colabBin, sesion, gpu) {
  const est = ejecutarColabSync(colabBin, ['status', '-s', sesion], { permitirFallo: true });
  if (est.status === 0 && !/not found/i.test(`${est.stdout}${est.stderr}`)) {
    console.log(`[render:colab] Reutilizando sesión Colab existente: ${sesion}`);
    return;
  }
  console.log(`[render:colab] Creando sesión Colab "${sesion}" con GPU ${gpu}...`);
  ejecutarColabSync(colabBin, ['new', '-s', sesion, '--gpu', gpu]);
  console.log(`[render:colab] Sesión "${sesion}" lista con GPU ${gpu}.`);
}

function crearTarGz(destinoTar, rutasRelativas, exclusiones = []) {
  const args = ['-czf', destinoTar, '-C', RAIZ];
  for (const exc of exclusiones) args.push(`--exclude=${exc}`);
  for (const r of rutasRelativas) {
    if (fs.existsSync(path.join(RAIZ, r))) args.push(r);
  }
  const res = spawnSync('tar', args, { encoding: 'utf8' });
  if (res.error || res.status !== 0) {
    throw new Error(`No se pudo empaquetar ${destinoTar}: ${res.stderr || res.error?.message}`);
  }
}

function sha256Archivo(ruta) {
  const h = crypto.createHash('sha256');
  h.update(fs.readFileSync(ruta));
  return h.digest('hex').slice(0, 24);
}

function proyectoUsaModelos3d(carpetaProyecto) {
  const pila = [carpetaProyecto];
  while (pila.length > 0) {
    const dir = pila.pop();
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name.startsWith('.') || ent.name === 'cache_render') continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) pila.push(full);
      else if (/\.(js|mjs|json|html)$/i.test(ent.name)) {
        if (fs.readFileSync(full, 'utf8').includes('modelos_3d')) return true;
      }
    }
  }
  return false;
}

export async function ejecutarRenderColab(opciones) {
  cargarEnvLocal();
  if (!opciones.proyecto) {
    throw new Error('Falta --proyecto=<id>. Ejemplo: npm run render:colab -- --proyecto=mi_video');
  }

  const rutas = resolverRutasProyecto(opciones.proyecto, RAIZ);
  const bloqueoRitmo = opciones.beat ? [] : [...motivosRitmo(rutas.id), ...motivosVisual(rutas.id), ...motivosPiezas(rutas.id), ...(rutas.id.startsWith('_pruebas') ? [] : motivosJuezDireccion(rutas.id))];
  if (bloqueoRitmo.length) throw new Error(`[compuertas] render:colab bloqueado:\n- ${bloqueoRitmo.join("\n- ")}`);
  if (!fs.existsSync(rutas.carpetaProyecto)) {
    throw new Error(`No existe el proyecto: proyectos/${rutas.id}`);
  }

  const colabBin = resolverColabBin();
  const sesion = (process.env.VIDEOCODE_COLAB_SESSION || SESION_DEFECTO).trim();
  const gpuColab = (process.env.VIDEOCODE_COLAB_GPU || GPU_DEFECTO).trim();
  asegurarSesionColab(colabBin, sesion, gpuColab);
  registrarActividadColab(sesion);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'videocode_colab_render_'));
  try {
    // 1. Empaquetar núcleo ligero y consultar si la VM ya tiene este hash
    const incluir3d = opciones.incluirModelos3d || proyectoUsaModelos3d(rutas.carpetaProyecto);
    const exclusionesNucleo = ['libreria/audio', '__pycache__', '*.pyc', '*.log', '.DS_Store'];
    if (!incluir3d) exclusionesNucleo.push('libreria/modelos_3d');

    const tarNucleo = path.join(tmpDir, 'nucleo.tar.gz');
    crearTarGz(
      tarNucleo,
      ['package.json', 'package-lock.json', 'vite.config.mjs', 'motor', 'scripts', 'reglas', 'libreria'],
      exclusionesNucleo
    );
    const nucleoHash = sha256Archivo(tarNucleo);

    const checkNucleo = ejecutarColabSync(
      colabBin,
      ['exec', '-s', sesion],
      {
        input: "import os\np='/content/videocode_render/.nucleo_hash'\nprint(open(p).read().strip() if os.path.isfile(p) else '')\n",
        limiteSeg: 120, // una sesión recién creada puede no responder nunca: así `cerrar` reintenta en 2 min y no en 15
      }
    );
    const hashRemoto = (checkNucleo.stdout || '').trim();

    if (hashRemoto !== nucleoHash) {
      const tamMb = (fs.statSync(tarNucleo).size / (1024 * 1024)).toFixed(2);
      console.log(`[render:colab] Sincronizando núcleo VIDEOCODE (${tamMb} MB, hash=${nucleoHash})...`);
      ejecutarColabSync(colabBin, ['upload', '-s', sesion, tarNucleo, '/content/vc_nucleo.tar.gz']);
      const scriptPrep = path.join(tmpDir, 'prep_nucleo.py');
      fs.writeFileSync(
        scriptPrep,
        `import json, os, shutil, subprocess, tarfile
raiz = "/content/videocode_render"
os.makedirs(raiz, exist_ok=True)
# Registrar drivers EGL y Vulkan de NVIDIA desde /usr/lib64-nvidia para WebGL real en Tesla T4
if os.path.isfile("/usr/lib64-nvidia/libEGL_nvidia.so.0"):
    os.makedirs("/usr/share/glvnd/egl_vendor.d", exist_ok=True)
    with open("/usr/share/glvnd/egl_vendor.d/10_nvidia.json", "w") as f:
        json.dump({"file_format_version": "1.0.0", "ICD": {"library_path": "/usr/lib64-nvidia/libEGL_nvidia.so.0"}}, f, indent=2)
if os.path.isfile("/usr/lib64-nvidia/libGLX_nvidia.so.0"):
    os.makedirs("/usr/share/vulkan/icd.d", exist_ok=True)
    with open("/usr/share/vulkan/icd.d/nvidia_icd.json", "w") as f:
        json.dump({"file_format_version": "1.0.0", "ICD": {"library_path": "/usr/lib64-nvidia/libGLX_nvidia.so.0", "api_version": "1.3.0"}}, f, indent=2)
with tarfile.open("/content/vc_nucleo.tar.gz", "r:gz") as t:
    t.extractall(raiz)
node_ok = False
if shutil.which("node"):
    ver = subprocess.check_output(["node", "-v"], text=True).strip()
    node_ok = int(ver.lstrip("v").split(".")[0]) >= 20
if not node_ok:
    print("Instalando Node.js 20 en Colab...", flush=True)
    subprocess.check_call("curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y -qq nodejs", shell=True)
if not shutil.which("ffmpeg"):
    subprocess.check_call("apt-get update -qq && apt-get install -y -qq ffmpeg", shell=True)
if not os.path.isdir(os.path.join(raiz, "node_modules")):
    print("Instalando dependencias Node (npm ci)...", flush=True)
    subprocess.check_call(["npm", "ci", "--no-audit", "--no-fund"], cwd=raiz)
if not os.path.isfile(os.path.join(raiz, ".chromium_ok")):
    print("Instalando Chromium de Playwright en Colab (una sola vez por sesión)...", flush=True)
    subprocess.check_call(["npx", "playwright-core", "install", "chromium", "--with-deps"], cwd=raiz)
    open(os.path.join(raiz, ".chromium_ok"), "w").write("1")
open(os.path.join(raiz, ".nucleo_hash"), "w").write(${JSON.stringify(nucleoHash)})
print("Núcleo VIDEOCODE listo en Colab.", flush=True)
`,
        'utf8'
      );
      await ejecutarColabStreaming(colabBin, ['exec', '-s', sesion, '--timeout', '0', '-f', scriptPrep]);
    } else {
      console.log(`[render:colab] Núcleo ya en caché de Colab (hash=${nucleoHash}).`);
    }

    // 2. Empaquetar y subir proyecto + audios
    const rutasProyectoTar = [`proyectos/${rutas.id}`];
    // Los informes de compuertas viajan con el proyecto: render_video.mjs los vuelve a validar (hash) en Colab.
    for (const nombreAudio of ['audio_tiempos.json', 'mezcla_pro.wav', 'mezcla.wav', 'ritmo_visual.json', 'auditoria_visual.json', 'juez_direccion.json', 'piezas/capturas.json', 'piezas/juicio.json']) {
      const rel = `salida/${rutas.id}/${nombreAudio}`;
      if (fs.existsSync(path.join(RAIZ, rel))) rutasProyectoTar.push(rel);
    }
    const tarProyecto = path.join(tmpDir, 'proyecto.tar.gz');
    crearTarGz(tarProyecto, rutasProyectoTar, [
      '.snapshots',
      'cache_render',
      'cache_audio',
      '_ver_beats_tmp',
      '*.tmp',
    ]);
    const tamProyMb = (fs.statSync(tarProyecto).size / (1024 * 1024)).toFixed(2);
    console.log(`[render:colab] Subiendo proyecto "${rutas.id}" (${tamProyMb} MB) a Colab...`);
    ejecutarColabSync(colabBin, ['upload', '-s', sesion, tarProyecto, '/content/vc_proyecto.tar.gz']);

    // 3. Ejecutar render_video.mjs en la GPU de Colab
    const cmdRender = [
      'node',
      'scripts/render_video.mjs',
      `--proyecto=${rutas.id}`,
      `--modo=${opciones.modo || 'max'}`,
      `--workers=${opciones.workers || '2'}`,
      `--encoder=${opciones.encoder || 'auto'}`,
      `--gpu=${opciones.gpu || 'auto'}`,
      `--formato=${opciones.formato || 'jpeg'}`,
    ];
    if (opciones.beat) cmdRender.push(`--beat=${opciones.beat}`);
    if (opciones.incremental) cmdRender.push('--incremental');
    if (opciones.motionBlur) cmdRender.push('--motion-blur');
    if (opciones.mudo) cmdRender.push('--mudo');

    const scriptRender = path.join(tmpDir, 'ejecutar_render.py');
    fs.writeFileSync(
      scriptRender,
      `import json, os, shutil, subprocess, tarfile, time
raiz = "/content/videocode_render"
proyecto = ${JSON.stringify(rutas.id)}
beat = ${JSON.stringify(opciones.beat || '')}
carpeta_proy = os.path.join(raiz, "proyectos", proyecto)
if os.path.isdir(carpeta_proy):
    shutil.rmtree(carpeta_proy)
with tarfile.open("/content/vc_proyecto.tar.gz", "r:gz") as t:
    t.extractall(raiz)
env = {**os.environ, "VIDEOCODE_EN_COLAB": "1", "LD_LIBRARY_PATH": "/usr/lib64-nvidia:" + os.environ.get("LD_LIBRARY_PATH", "")}
t0 = time.perf_counter()
proc = subprocess.Popen(
    ${JSON.stringify(cmdRender)},
    cwd=raiz,
    env=env,
    stdout=subprocess.PIPE,
    stderr=subprocess.STDOUT,
    text=True,
    bufsize=1,
)
for linea in proc.stdout:
    print(linea, end="", flush=True)
codigo = proc.wait()
if codigo != 0:
    raise RuntimeError(f"render_video.mjs terminó con código {codigo}")
carpeta_sal = os.path.join(raiz, "salida", proyecto)
candidatos = []
if beat:
    candidatos.append(os.path.join(carpeta_sal, f"{proyecto}_{beat}.mp4"))
candidatos.append(os.path.join(carpeta_sal, f"{proyecto}.mp4"))
if os.path.isdir(carpeta_sal):
    mp4s = [os.path.join(carpeta_sal, f) for f in os.listdir(carpeta_sal) if f.endswith(".mp4") and not f.endswith("_movimiento_reducido.mp4")]
    mp4s.sort(key=lambda p: os.path.getmtime(p), reverse=True)
    candidatos.extend(mp4s)
mp4_final = next((c for c in candidatos if os.path.isfile(c)), None)
if not mp4_final:
    raise RuntimeError("No se encontró ningún MP4 en salida/")
with open("/content/vc_render_meta.json", "w", encoding="utf-8") as f:
    json.dump({"rutaMp4": mp4_final, "archivo": os.path.basename(mp4_final), "duracionSeg": round(time.perf_counter() - t0, 1)}, f)
`,
      'utf8'
    );

    console.log(`[render:colab] Renderizando "${rutas.id}" en GPU de Colab...`);
    await ejecutarColabStreaming(colabBin, ['exec', '-s', sesion, '--timeout', '0', '-f', scriptRender]);

    // 4. Descargar metadatos y MP4 final de forma atómica
    const rutaMeta = path.join(tmpDir, 'meta.json');
    ejecutarColabSync(colabBin, ['download', '-s', sesion, '/content/vc_render_meta.json', rutaMeta]);
    const meta = JSON.parse(fs.readFileSync(rutaMeta, 'utf8'));

    fs.mkdirSync(rutas.carpetaSalida, { recursive: true });
    const destinoMp4 = path.join(rutas.carpetaSalida, meta.archivo);
    const destinoParcial = `${destinoMp4}.parcial`;
    console.log(`[render:colab] Descargando ${meta.archivo}...`);
    ejecutarColabSync(colabBin, ['download', '-s', sesion, meta.rutaMp4, destinoParcial]);
    fs.renameSync(destinoParcial, destinoMp4);

    console.log(`[render:colab] Listo en ${meta.duracionSeg} s -> ${rutaRelativa(destinoMp4)} (0% GPU local).`);

    if (opciones.apagarColab || process.env.VIDEOCODE_COLAB_AUTO_STOP === '1') {
      console.log(`[render:colab] Apagando sesión "${sesion}"...`);
      ejecutarColabSync(colabBin, ['stop', '-s', sesion], { permitirFallo: true });
    } else {
      const vig = registrarActividadColab(sesion);
      if (vig.activo) {
        console.log(`[render:colab] Auto-apagado activo: "${sesion}" se apagará sola tras ${vig.minutos} min sin uso.`);
      }
    }
    return { ok: true, archivo: destinoMp4, duracionRenderSeg: meta.duracionSeg };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

const esDirecto =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === path.join(__dirname, 'render_colab.mjs');

if (esDirecto) {
  ejecutarRenderColab(parsearArgs(process.argv.slice(2))).catch((err) => {
    console.error(`[render:colab] ERROR: ${err.message}`);
    process.exit(1);
  });
}
