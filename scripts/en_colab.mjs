// Ejecuta en Colab cualquier orden del repo que dibuje, renderice o codifique, y trae a la PC solo lo que cambió.
//
//   npm run colab:correr -- --proyecto=<id> -- node proyectos/<id>/utileria/mi_script.mjs --opcion   (scripts propios)
//
// Los scripts oficiales (ver:beats, ritmo, piezas, cerrar, render...) se envían solos con pasarAColab(). La PC únicamente
// calcula qué archivos cambiaron, los sube y muestra el avance. Se sincroniza por contenido: lo que ya está en Colab no
// se vuelve a subir. El trabajo queda suelto en Colab: un corte de red no lo detiene (colab_remoto.py).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { cargarEnvLocal } from './proveedores_voz/registro.mjs';
import { registrarActividadColab } from './colab_vigilante.mjs';
import { RAIZ_REPO as RAIZ, resolverRutasProyecto } from './nucleo_proyectos.mjs';
import { enColab, estadoGpuLocal, exigirPermisoLocal, pcProtegida } from './equipo_local.mjs';
import { NO_APLICA, tienePermiso } from './permiso_dueno.mjs';

const REMOTO = '/content/vc_remoto.py';
const PARTE = 4 * 1024 * 1024; // por partes solo se repite la que falla; con 12 MB, una conexión de 1 MB/s pasaba del tiempo límite de cada subida
const SUBIDAS_A_LA_VEZ = 4;
const CABE_EN_LLAMADA = 600 * 1024; // hasta aquí los cambios viajan dentro de la orden, sin subir archivos aparte
const NUCLEO = ['.agents/skills/vc-directo', 'package.json', 'package-lock.json', 'vite.config.mjs', 'motor', 'scripts', 'reglas', 'libreria'];
// Biblioteca común del modo directo: la importan pruebas de scripts/, y el pre-vuelo exige que todo import exista.
const BIBLIOTECA_DIRECTO = 'proyectos/piezas_directo'; // entera: la ropa de época importa ../motor/web/formas.js
export const PAQUETES_WHISPER = ['faster-whisper==1.2.1', 'av==18.1.0', 'ctranslate2==4.8.5'];
const FUERA = new Set(['node_modules', '__pycache__', '.snapshots', '.git', 'rendimiento']); // rendimiento/: capturas privadas del dueño
// De salida/<id> solo sube lo que leen los scripts: styleframes, secuencias y copias pueden pesar cientos de MB.
const SALIDA_DIRS = new Set(['cache_audio', 'cache_render', '_ver_beats_tmp', 'piezas', 'muestras', 'audio', 'beats', 'cierre', 'sin_audio', 'planos']);
const SALIDA_ARCHIVOS = /\.(json|jsonl|md|txt)$|^mezcla.*\.wav$|^preview.*\.png$|^ver_beats\.png$/;
const esAudio = (rel) => /\.(wav|mp3|mp4)$/.test(rel) && !rel.startsWith('referencias/');
const esCacheRender = (rel, ids) => ids.some((id) => rel.startsWith(`salida/${id}/cache_render/`));
const LIBRERIAS_RETIRADAS = ['libreria/papel2d/', 'libreria/editorial2d/'];
const pesaDeMas = (rel) =>
  rel.startsWith('libreria/audio/modelos/') ||
  rel.startsWith('libreria/audio/musica/') ||
  LIBRERIAS_RETIRADAS.some((p) => rel.startsWith(p));
const RUTA_CACHE_HUELLAS = path.join(os.tmpdir(), 'videocode_colab_huellas.json');

const esperar = (ms) => new Promise((s) => { setTimeout(s, ms); });
const avisar = (t) => console.error(`[colab] ${t}`); // por stderr: la salida normal es la del script remoto

/* ------------------------------------------------------------------ qué se sube */

function listar(rel, salida = []) {
  const abs = path.join(RAIZ, rel);
  const s = fs.statSync(abs, { throwIfNoEntry: false });
  if (s?.isFile()) salida.push(rel);
  if (!s?.isDirectory()) return salida;
  for (const e of fs.readdirSync(abs)) if (!FUERA.has(e) && !/\.(pyc|log|tmp|parcial)$/.test(e)) listar(`${rel}/${e}`, salida);
  return salida;
}

const subeDeSalida = (id, nombre) => SALIDA_DIRS.has(nombre) || SALIDA_ARCHIVOS.test(nombre) || nombre === `${path.basename(id)}.mp4`;

function archivosSalida(id) {
  const dir = path.join(RAIZ, 'salida', id);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((n) => subeDeSalida(id, n)).flatMap((n) => listar(`salida/${id}/${n}`));
}

/** Música, videos de referencia y librerías retiradas que nombra el proyecto: el resto pesa mucho y no hace falta. */
function citados(id, archivosProyecto) {
  const texto = [...archivosProyecto.filter((f) => /\.(json|md|m?js)$/.test(f)), `salida/${id}/audio_tiempos.json`]
    .filter((f) => fs.existsSync(path.join(RAIZ, f))).map((f) => fs.readFileSync(path.join(RAIZ, f), 'utf8')).join('\n');
  const musica = listar('libreria/audio/musica').filter((f) => /\.(json|md)$/.test(f) || texto.includes(path.basename(f)));
  const referencias = [...new Set([...texto.matchAll(/[Rr]eferencias\/([\w.-]+)/g)].map((m) => `referencias/${m[1]}/video.mp4`))].filter((f) => fs.existsSync(path.join(RAIZ, f)));
  const retiradas = LIBRERIAS_RETIRADAS
    .filter((pref) => texto.includes(pref.slice('libreria/'.length, -1)))
    .flatMap((pref) => listar(pref.slice(0, -1)));
  return [...musica, ...referencias, ...retiradas];
}

/** Solo archivos del núcleo del repo (sin `proyectos/*` ni audios/videos de proyectos), para calentar Colab sin proyecto. */
export function archivosNucleo(extras = []) {
  const base = NUCLEO.flatMap((n) => listar(n)).filter((f) => !pesaDeMas(f));
  const agregados = (Array.isArray(extras) ? extras : []).flatMap((x) => listar(x)).filter((f) => !pesaDeMas(f));
  return [...new Set([...base, ...agregados])];
}

/** Lista de archivos que debe tener Colab para trabajar con esos proyectos. */
export function archivosNecesarios(ids, extras = []) {
  const ficha = fs.readdirSync(path.join(RAIZ, 'proyectos')).flatMap((p) => ['guion.json', 'proyecto.json'].map((n) => `proyectos/${p}/${n}`)).filter((f) => fs.existsSync(path.join(RAIZ, f)));
  const propios = ids.flatMap((id) => {
    const p = listar(`proyectos/${id}`);
    return [...p, ...archivosSalida(id), ...citados(id, p)];
  });
  return [...new Set([...NUCLEO.flatMap((n) => listar(n)).filter((f) => !pesaDeMas(f)), ...listar(BIBLIOTECA_DIRECTO), ...ficha, ...propios, ...extras.flatMap((x) => listar(x))])];
}

function leerCacheHuellas(rutaCache) {
  try {
    const datos = JSON.parse(fs.readFileSync(rutaCache, 'utf8'));
    return datos && typeof datos === 'object' && !Array.isArray(datos) ? datos : {};
  } catch {
    return {};
  }
}

function guardarCacheHuellas(rutaCache, cache) {
  try {
    const tmp = `${rutaCache}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(cache), 'utf8');
    fs.renameSync(tmp, rutaCache);
  } catch {
    // Si /tmp falla momentáneamente, no interrumpe el envío.
  }
}

/**
 * Calcula `{ [rel]: sha24 }` memoizando en disco `{ [rel]: [mtimeMs, size, sha24] }`
 * para no releer ni hashear miles de archivos intactos en cada comando.
 */
export function calcularHuellasLocales(rutas, { raiz = RAIZ, rutaCache = RUTA_CACHE_HUELLAS, estadisticas = null } = {}) {
  const cache = leerCacheHuellas(rutaCache);
  const resultado = {};
  let modificado = false;
  for (const rel of rutas) {
    const abs = path.join(raiz, rel);
    const st = fs.statSync(abs);
    const previa = cache[rel];
    if (
      Array.isArray(previa) &&
      previa.length === 3 &&
      previa[0] === st.mtimeMs &&
      previa[1] === st.size &&
      typeof previa[2] === 'string'
    ) {
      resultado[rel] = previa[2];
      if (estadisticas) estadisticas.reutilizados = (estadisticas.reutilizados || 0) + 1;
    } else {
      const sha24 = crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex').slice(0, 24);
      cache[rel] = [st.mtimeMs, st.size, sha24];
      resultado[rel] = sha24;
      modificado = true;
      if (estadisticas) estadisticas.calculados = (estadisticas.calculados || 0) + 1;
    }
  }
  if (modificado) guardarCacheHuellas(rutaCache, cache);
  return resultado;
}

const huella = (rel) => calcularHuellasLocales([rel])[rel];

/** Filtra los archivos locales a sincronizar; en revisiones `sinAudio` excluye audios/MP4 y `salida/<id>/cache_render/`. */
export function filtrarArchivosSincronizacion(archivos, ids, sinAudio = false) {
  if (!sinAudio) return archivos;
  return archivos.filter((f) => !esAudio(f) && !esCacheRender(f, ids));
}

/** Indica si un archivo remoto debe conservarse en Colab aunque no figure en el mapa `local`. */
export function debeConservarRemoto(rel, ids, sinAudio = false) {
  if (sinAudio && (esAudio(rel) || esCacheRender(rel, ids))) return true;
  return ids.some(
    (id) => rel.startsWith(`salida/${id}/`) && !subeDeSalida(id, rel.slice(`salida/${id}/`.length).split('/')[0])
  );
}

/** Compara lo que hay en la PC con lo que hay en Colab. */
export function diferencias(local, remoto, conservar = () => false) {
  return {
    subir: Object.keys(local).filter((f) => remoto[f] !== local[f]),
    borrar: Object.keys(remoto).filter((f) => !(f in local) && !pesaDeMas(f) && !conservar(f)),
  };
}

/* ------------------------------------------------------------------ hablar con Colab */

const binario = () => {
  const b = [process.env.VIDEOCODE_COLAB_BIN, path.join(os.homedir(), '.local', 'bin', 'colab')].find((x) => x && fs.existsSync(x));
  if (!b) throw new Error('No se encontró `colab`. Instálalo con: uv tool install google-colab-cli');
  return b;
};

export function colab(args, { entrada, limiteSeg = 120, vigilar = null } = {}) {
  return new Promise((ok) => {
    const p = spawn(binario(), args, { stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    const reloj = setTimeout(() => { err += `\nETIMEDOUT: sin respuesta en ${limiteSeg} s`; p.kill('SIGKILL'); }, limiteSeg * 1000);
    // A veces la conexión se pierde y la orden espera una respuesta que ya no llegará, con la máquina libre. Se corta y se repite.
    let libre = 0;
    const ronda = vigilar && setInterval(async () => {
      const e = await colab(['status', '-s', vigilar], { limiteSeg: 25 });
      libre = /Status:\s*IDLE/i.test(e.out) ? libre + 1 : 0;
      if (libre >= 2 && p.exitCode === null) { err += '\nConexión perdida: la máquina está libre y no respondió'; p.kill('SIGKILL'); }
    }, 30_000);
    p.stdout.setEncoding('utf8').on('data', (d) => { out += d; });
    p.stderr.setEncoding('utf8').on('data', (d) => { err += d; });
    p.stdin.on('error', () => {});
    p.on('error', (e) => { clearTimeout(reloj); clearInterval(ronda); ok({ codigo: 1, out, err: err + e.message }); });
    p.on('close', (codigo) => { clearTimeout(reloj); clearInterval(ronda); ok({ codigo: codigo ?? 1, out, err }); });
    p.stdin.end(entrada || '');
  });
}

const noExiste = (r) => /not found/i.test(r.out + r.err);

/** Repite una llamada que se puede repetir sin daño. Si la sesión ya no existe, no insiste. */
async function insistir(que, accion, intentos = 5) {
  let r;
  for (let n = 1; n <= intentos; n += 1) {
    r = await accion();
    if (r.valor !== undefined) return r.valor;
    if (noExiste(r)) break;
    if (n < intentos) await esperar(4000 * n);
  }
  throw new Error(`[colab] ${que}: ${(r.err || r.out).trim().slice(-900) || 'sin respuesta'}`);
}

const leerAyudanteLocal = () => {
  const bytes = fs.readFileSync(path.join(RAIZ, 'scripts/colab_remoto.py'));
  return {
    bytes,
    hash16: crypto.createHash('sha256').update(bytes).digest('hex').slice(0, 16),
  };
};

const rutaMarcaAyudante = (sesion) => path.join(os.tmpdir(), `videocode_colab_ayudante_${sesion.replace(/[^\w-]/g, '_')}.sha`);
const ayudanteMarcado = (sesion, hash16) => {
  try { return fs.readFileSync(rutaMarcaAyudante(sesion), 'utf8').trim() === hash16; } catch { return false; }
};
const marcarAyudante = (sesion, hash16) => {
  try { fs.writeFileSync(rutaMarcaAyudante(sesion), hash16, 'utf8'); } catch { /* opcional */ }
};

const preambuloAyudante = (sesion) => {
  const { bytes, hash16 } = leerAyudanteLocal();
  if (ayudanteMarcado(sesion, hash16)) {
    return `import hashlib, os\nif not (os.path.isfile("${REMOTO}") and hashlib.sha256(open("${REMOTO}", "rb").read()).hexdigest()[:16] == "${hash16}"):\n    raise SystemExit("@@FALTA_AYUDANTE@@")\n`;
  }
  return `open("${REMOTO}", "wb").write(__import__("base64").b64decode("${bytes.toString('base64')}"))\n`;
};

/** Llama a una acción de colab_remoto.py y devuelve su respuesta. */
function remoto(sesion, accion, datos = {}, { limiteSeg = 120, intentos, instalar = false } = {}) {
  const b64 = Buffer.from(JSON.stringify(datos)).toString('base64');
  const { hash16 } = instalar ? leerAyudanteLocal() : { hash16: '' };
  return insistir(accion, async () => {
    const entrada = `import base64, subprocess, sys, uuid
${instalar ? preambuloAyudante(sesion) : ''}_r = f"/tmp/vc_{uuid.uuid4().hex}.json"
open(_r, "wb").write(base64.b64decode("${b64}"))
_p = subprocess.run([sys.executable, "${REMOTO}", "${accion}", _r], capture_output=True, text=True)
print(_p.stdout if _p.returncode == 0 else "@@MAL@@" + _p.stderr[-1500:])
`;
    const r = await colab(['exec', '-s', sesion, '--timeout', String(limiteSeg)], { entrada, limiteSeg: limiteSeg + 30, vigilar: sesion });
    if ((r.out + r.err).includes('@@FALTA_AYUDANTE@@')) {
      try { fs.rmSync(rutaMarcaAyudante(sesion), { force: true }); } catch { /* opcional */ }
    }
    const m = /@@VC@@([\s\S]*?)@@FIN@@/.exec(r.out);
    if (m) {
      if (instalar && hash16) marcarAyudante(sesion, hash16);
      return { valor: JSON.parse(Buffer.from(m[1].replace(/\s/g, ''), 'base64').toString('utf8')) };
    }
    return r;
  }, intentos);
}

const transferir = (sesion, sentido, origen, destino) => insistir(sentido, async () => {
  const r = await colab([sentido, '-s', sesion, origen, destino], { limiteSeg: 900 });
  return r.codigo === 0 ? { valor: true } : r;
});

async function saldo() {
  const m = /balance:\s*([\d.,]+)/i.exec((await colab(['usage'])).out);
  return m ? Number(m[1].replace(/,/g, '')) : null;
}

/**
 * Pide la máquina ampliada (8 núcleos). La T4 dibuja un fotograma 3D en 30 ms, pero mover los cuerpos cuesta 200-350 ms de
 * CPU: con los 2 núcleos de la normal la tarjeta pasa casi todo el tiempo esperando. Cuesta 2,17 unidades/h en vez de
 * 1,32. VIDEOCODE_COLAB_AMPLIADA=0 pide la normal; también se usa si no hay ampliada libre o el plan no la incluye.
 */
async function encender(sesion, gpu) {
  if ((process.env.VIDEOCODE_COLAB_AMPLIADA || '1').trim() !== '0') {
    const r = await colab(['new', '-s', sesion, '--gpu', gpu, '--high-mem'], { limiteSeg: 300 });
    if (r.codigo === 0) return r;
    avisar('Sin máquina ampliada libre; pido la normal.');
  }
  return colab(['new', '-s', sesion, '--gpu', gpu], { limiteSeg: 300 });
}

async function abrirSesion(sesion, intentos) {
  const gpu = (process.env.VIDEOCODE_COLAB_GPU || 'T4').trim();
  const s = await colab(['status', '-s', sesion]);
  let sesionNueva = false;
  if (s.codigo !== 0 || noExiste(s)) {
    for (let n = 1; ; n += 1) {
      avisar(`Encendiendo una GPU ${gpu} (sesión «${sesion}»)...`);
      const r = await encender(sesion, gpu);
      if (r.codigo === 0) {
        sesionNueva = true;
        break;
      }
      if (await saldo() === 0) throw new Error('[colab] La cuenta no tiene unidades. Reintentar no sirve: el dueño debe recargar o cambiar de cuenta.');
      if (n >= intentos) throw new Error(`[colab] No hay GPU disponible ahora: ${(r.err || r.out).trim().slice(-400)}`);
      avisar('Sin GPU libre; nuevo intento en 5 min.');
      await esperar(300_000);
    }
  }
  registrarActividadColab(sesion);
  const { bytes, hash16 } = leerAyudanteLocal();
  let faltaSubir = sesionNueva;
  await insistir('instalar el ayudante', async () => {
    if (!faltaSubir) {
      const chequeo = await colab(['exec', '-s', sesion], {
        entrada: `import hashlib, os\nh = hashlib.sha256(open("${REMOTO}", "rb").read()).hexdigest()[:16] if os.path.isfile("${REMOTO}") else ""\nprint("@@LISTO@@" if h == "${hash16}" else "@@FALTA@@")\n`,
      });
      if (chequeo.out.includes('@@LISTO@@')) {
        marcarAyudante(sesion, hash16);
        return { valor: true };
      }
      if (!chequeo.out.includes('@@FALTA@@')) return chequeo;
      faltaSubir = true;
    }
    const r = await colab(['exec', '-s', sesion], {
      entrada: `import base64\nopen("${REMOTO}", "wb").write(base64.b64decode("${bytes.toString('base64')}"))\nprint("@@LISTO@@")\n`,
    });
    if (r.out.includes('@@LISTO@@')) {
      marcarAyudante(sesion, hash16);
      return { valor: true };
    }
    return r;
  });
}

/**
 * Deja Colab con los mismos archivos que la PC. Devuelve también los pasos que faltan (`pasos`): si los cambios son pocos,
 * viajan dentro de la siguiente llamada.
 */
async function sincronizar(sesion, ids, extras, sinAudio, intentosGpu, { soloNucleo = false } = {}) {
  const candidatos = soloNucleo ? archivosNucleo(extras) : archivosNecesarios(ids, extras);
  const rutasLocales = filtrarArchivosSincronizacion(candidatos, ids, sinAudio);
  const local = calcularHuellasLocales(rutasLocales);
  const fichas = soloNucleo ? [] : Object.keys(local).filter((f) => /^proyectos\/[^/]+\/(guion|proyecto)\.json$/.test(f));
  const zonas = [...NUCLEO, ...(soloNucleo ? [] : [BIBLIOTECA_DIRECTO]), ...fichas, ...ids.flatMap((id) => [`proyectos/${id}`, `salida/${id}`]), ...Object.keys(local).filter((f) => f.startsWith('referencias/')), ...extras];
  const rutas = [...new Set(zonas)];
  let archivos;
  try { // lo normal es que la máquina ya esté encendida: una sola llamada
    ({ archivos } = await remoto(sesion, 'inventario', { rutas }, { instalar: true, intentos: 1 }));
    registrarActividadColab(sesion);
  } catch {
    await abrirSesion(sesion, intentosGpu);
    ({ archivos } = await remoto(sesion, 'inventario', { rutas }));
  }
  const pasos = [];
  // Lo que la PC no sube de salida/ (secuencias, exportes o cache_render en revisiones sinAudio) tampoco se borra allí.
  const conservar = (f) => debeConservarRemoto(f, ids, sinAudio);
  const { subir, borrar } = diferencias(local, archivos, conservar);
  if (subir.length || borrar.length) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'videocode_subida_'));
    try {
      const partes = [];
      if (subir.length) {
        fs.writeFileSync(path.join(tmp, 'lista'), subir.join('\n'));
        const tar = path.join(tmp, 'subida.tgz');
        await ejecutarLocal('tar', ['-I', 'gzip -1', '-cf', tar, '-C', RAIZ, '--no-recursion', '-T', path.join(tmp, 'lista')]);
        const total = fs.statSync(tar).size;
        if (total <= CABE_EN_LLAMADA) {
          avisar(`Enviando ${subir.length} archivo(s) cambiados...`);
          pasos.push(['aplicar', { borrar, contenido: fs.readFileSync(tar).toString('base64') }]);
          return { local, pasos, nueva: false };
        }
        avisar(`Subiendo ${subir.length} archivo(s) cambiados, ${(total / 1048576).toFixed(1)} MB...`);
        const lote = crypto.randomUUID().slice(0, 8);
        const fd = fs.openSync(tar, 'r');
        for (let i = 0; i * PARTE < total; i += 1) partes.push(`/content/vc_${lote}_${i}`);
        const cola = [...partes.keys()];
        await Promise.all(Array.from({ length: SUBIDAS_A_LA_VEZ }, async () => {
          while (cola.length) {
            const i = cola.shift();
            const trozo = Buffer.alloc(Math.min(PARTE, total - i * PARTE));
            fs.readSync(fd, trozo, 0, trozo.length, i * PARTE);
            const ruta = path.join(tmp, `parte_${i}`);
            fs.writeFileSync(ruta, trozo);
            await transferir(sesion, 'upload', ruta, partes[i]);
            fs.rmSync(ruta, { force: true });
            registrarActividadColab(sesion);
          }
        }));
        fs.closeSync(fd);
      }
      await remoto(sesion, 'aplicar', { borrar, partes }, { limiteSeg: 300, intentos: 1 });
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  }
  return { local, pasos, nueva: !Object.keys(archivos).length };
}

function ejecutarLocal(cmd, args) {
  return new Promise((ok, mal) => {
    const p = spawn(cmd, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => { err += d; });
    p.on('error', mal);
    p.on('close', (c) => (c === 0 ? ok() : mal(new Error(`${cmd}: ${err.trim()}`))));
  });
}

/** Trae lo que cambió. Si un archivo se editó en la PC mientras tanto, gana el de la PC. */
async function traer(sesion, { paquete, bytes, cambiados, borrados }, subidos, devolver) {
  const permitido = (rel) => !path.isAbsolute(rel) && !rel.split('/').includes('..') && devolver.some((d) => rel === d || rel.startsWith(`${d}/`));
  const intacto = (rel) => {
    const existe = fs.existsSync(path.join(RAIZ, rel));
    return rel in subidos ? existe && huella(rel) === subidos[rel] : !existe || rel.startsWith('salida/');
  };
  const enConflicto = [];
  if (cambiados.length) {
    avisar(`Trayendo ${cambiados.length} archivo(s), ${(bytes / 1048576).toFixed(1)} MB...`);
    const base = path.join(RAIZ, 'salida');
    fs.mkdirSync(base, { recursive: true });
    const tmp = fs.mkdtempSync(path.join(base, '.vuelta_colab_')); // mismo disco: mover es instantáneo y nunca deja un archivo a medias
    try {
      const comprimido = /\.(tgz|tar\.gz)$/i.test(paquete);
      const archivoPaquete = path.join(tmp, comprimido ? 'vuelta.tgz' : 'vuelta.tar');
      await transferir(sesion, 'download', paquete, archivoPaquete);
      fs.mkdirSync(path.join(tmp, 'd'));
      await ejecutarLocal('tar', [comprimido ? '-xzf' : '-xf', archivoPaquete, '-C', path.join(tmp, 'd'), '--no-same-owner']);
      for (const rel of cambiados.filter(permitido)) {
        const de = path.join(tmp, 'd', rel);
        if (!fs.lstatSync(de, { throwIfNoEntry: false })?.isFile()) continue;
        if (!intacto(rel)) { enConflicto.push(rel); continue; }
        fs.mkdirSync(path.dirname(path.join(RAIZ, rel)), { recursive: true });
        fs.renameSync(de, path.join(RAIZ, rel));
      }
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  }
  // Solo se borra en salida/, y solo lo que se subió y sigue igual (p. ej. capturas viejas de piezas).
  for (const rel of borrados.filter((x) => permitido(x) && x.startsWith('salida/') && x in subidos && intacto(x))) fs.rmSync(path.join(RAIZ, rel), { force: true });
  if (enConflicto.length) avisar(`Se editaron en la PC mientras tanto y se dejaron como estaban: ${enConflicto.join(', ')}`);
}

/* ------------------------------------------------------------------ ejecución */

const rutaTurnoSesion = (sesion) => path.join(os.tmpdir(), `videocode_colab_sesion_${sesion.replace(/[^\w-]/g, '_')}.turno`);

/** Comprueba si otro proceso local tiene ahora mismo un trabajo o turno activo en esa sesión de Colab. */
export function sesionOcupadaLocal(sesion = (process.env.VIDEOCODE_COLAB_SESSION || 'videocode').trim()) {
  try {
    const pid = Number(fs.readFileSync(rutaTurnoSesion(sesion), 'utf8').split('\n')[0]) || -1;
    if (pid <= 0 || pid === process.pid) return false;
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

/** ¿Otro trabajo tiene la sesión? Devuelve { dueno } o null. Encenderla («calentar») no cuenta: es el propio video preparándola. */
export function colabOcupado() {
  cargarEnvLocal();
  const sesion = (process.env.VIDEOCODE_COLAB_SESSION || 'videocode').trim();
  if (!sesionOcupadaLocal(sesion)) return null;
  let dueno = '';
  try { dueno = fs.readFileSync(rutaTurnoSesion(sesion), 'utf8').split('\n')[1] || ''; } catch { return null; } // acaba de terminar
  return dueno === 'calentar' ? null : { dueno };
}

const entrecomillar = (a) => (/^[\w@%+=:,./-]+$/.test(a) ? a : `'${a.replace(/'/g, "'\\''")}'`);

// Lo corto (fotos y preparar) pasa delante de los videos enteros; tras esperar esto, lo largo ya no cede el sitio.
const PACIENCIA_MS = 15 * 60_000;
export const esCorta = (comando) => /(^|[ /])(fotos|preparar)\.mjs( |$)/.test((comando || []).join(' '));

/** Puede pasar sola a la PC una orden de Node que dibuja. No la voz (en la PC solo cabe un modelo peor), ni lo que devuelve
 * texto, ni `cerrar`, que repetiría en la PC sus revisiones y registros: a esas se les sigue dando la línea para lanzarlas. */
export const vaALaPc = ({ comando = null, silencioso = false, paquetes = null } = {}) => comando?.[0] === 'node' && !silencioso && !paquetes && !/generar_audio|generar_anclas|cerrar_video/.test(comando.join(' '));

/* La gráfica de la PC también tiene turno: parecer libre en un instante no basta, porque un video 3D la usa a ratos y dos
 * trabajos podían entrar a la vez. */
const RUTA_TURNO_GPU = path.join(os.tmpdir(), 'videocode_gpu_local.turno');

/** ¿Un trabajo vivo tiene ahora la gráfica de la PC? */
export function gpuConTurno(ruta = RUTA_TURNO_GPU) {
  try {
    const pid = Number(fs.readFileSync(ruta, 'utf8'));
    if (!(pid > 0)) return false;
    process.kill(pid, 0);
    return true;
  } catch (e) { return e.code === 'EPERM'; }
}

/** Toma el turno de la gráfica. Devuelve cómo soltarlo, o null si lo tiene otro. */
export function tomarGpu(ruta = RUTA_TURNO_GPU) {
  for (let n = 0; n < 2; n += 1) {
    try {
      fs.writeFileSync(ruta, String(process.pid), { flag: 'wx' });
      return () => fs.rmSync(ruta, { force: true });
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      if (gpuConTurno(ruta)) return null;
      fs.rmSync(ruta, { force: true }); // quedó de un proceso muerto
    }
  }
  return null;
}

/** Corre la orden en la gráfica de la PC con el permiso permanente del dueño, que permiso_dueno.mjs vuelve a comprobar.
 * Devuelve su código, o null si no llegó a correr (la gráfica la tomó otro o Colab ya quedó libre). */
async function correrEnPc(comando) {
  const soltar = tomarGpu();
  if (!soltar) return null;
  try {
    const codigo = await new Promise((ok, mal) => {
      const p = spawn(process.execPath, [path.join(RAIZ, 'scripts/permiso_dueno.mjs'), '--colab-ocupado', '--', ...comando], { cwd: RAIZ, stdio: 'inherit' });
      const senales = ['SIGINT', 'SIGTERM', 'SIGHUP'].map((n) => [n, () => p.kill(n)]);
      for (const [n, f] of senales) process.on(n, f);
      const limpiar = () => { for (const [n, f] of senales) process.off(n, f); };
      p.on('error', (e) => { limpiar(); mal(e); });
      p.on('close', (c) => { limpiar(); ok(c ?? 1); });
    });
    return codigo === NO_APLICA ? null : codigo;
  } finally { soltar(); }
}

/** Saca un número y dice si es el siguiente: sin esto entraba el que tuviera suerte y otro podía esperar sin fin. */
export function sacarNumero(dir, pid = process.pid, { corta = false, desde = Date.now(), ahora = Date.now } = {}) {
  fs.mkdirSync(dir, { recursive: true });
  const mio = `${corta ? 0 : 1}-${String(desde).padStart(15, '0')}_${pid}`;
  fs.writeFileSync(path.join(dir, mio), '');
  const orden = (n) => `${n[0] === '0' || ahora() - Number(n.slice(2).split('_')[0]) > PACIENCIA_MS ? 0 : 1}${n.slice(1)}`;
  return {
    toca: () => {
      const vivos = fs.readdirSync(dir).filter((n) => {
        if (n === mio) return true;
        try { process.kill(Number(n.split('_')[1]) || -1, 0); return true; } catch (e) { if (e.code === 'EPERM') return true; }
        fs.rmSync(path.join(dir, n), { force: true }); // quien esperaba ya murió
        return false;
      });
      return vivos.sort((a, b) => (orden(a) < orden(b) ? -1 : 1))[0] === mio;
    },
    soltar: () => fs.rmSync(path.join(dir, mio), { force: true }),
  };
}

/** Un trabajo por sesión de Colab a la vez: dos a la vez se quitan los núcleos y mezclarían versiones del código. Devuelve
 * cómo soltar el turno, o null si antes quedó libre la gráfica de la PC (solo con `opciones.pc`). */
async function tomarTurno(sesion, etiqueta = '', opciones = {}) {
  // `.fila2`: los números de antes se ordenan distinto y, mezclados, dos podrían esperarse sin fin.
  const numero = sacarNumero(`${rutaTurnoSesion(sesion)}.fila2`, process.pid, { corta: esCorta(opciones.comando), desde: opciones.desde });
  try { return await esperarTurno(sesion, etiqueta, opciones, numero); } finally { numero.soltar(); }
}

const ESPERA_MAX_MIN = Number(process.env.VIDEOCODE_COLA_MAX_MIN) || 90;

async function esperarTurno(sesion, etiqueta, { esperarCola = false, comando = null, pc = false, desde = Date.now() }, numero) {
  const ruta = rutaTurnoSesion(sesion);
  for (let avisado = false; ;) {
    if (Date.now() - desde > ESPERA_MAX_MIN * 60_000) throw new Error(`[colab] ${ESPERA_MAX_MIN} minutos en cola sin que toque el turno: no se sigue esperando. Mira qué ocupa la sesión «${sesion}» y avisa al dueño.`);
    const toca = numero.toca();
    if (toca) {
      try { fs.writeFileSync(ruta, `${process.pid}\n${etiqueta}\n`, { flag: 'wx' }); return () => fs.rmSync(ruta, { force: true }); } catch (e) { if (e.code !== 'EEXIST') throw e; }
    }
    let vivo = false;
    let dueno = '';
    try {
      const lineas = fs.readFileSync(ruta, 'utf8').split('\n');
      process.kill(Number(lineas[0]) || -1, 0);
      dueno = lineas[1] || '';
      vivo = true;
    } catch { /* quedó de un proceso muerto */ }
    if (!vivo) {
      fs.rmSync(ruta, { force: true });
      if (!toca) await esperar(3000);
      continue;
    }
    // Se mira en cada vuelta, no solo al llegar: la primera gráfica que se libere se lleva el trabajo.
    const debeEsperar = esperarCola || process.env.VIDEOCODE_ESPERAR_COLA === '1';
    if (!debeEsperar && !comando?.length) throw new Error(`[colab] La sesión «${sesion}» ya está encendida y en uso${dueno ? ` con «${dueno}»` : ''}: no hace falta calentarla.`);
    const gpu = dueno === 'calentar' || (debeEsperar && !pc) ? null : estadoGpuLocal();
    const libre = Boolean(gpu?.libre) && !gpuConTurno();
    if (libre && pc) return null;
    if (libre && !debeEsperar) {
      throw new Error(
        `[colab] La sesión Colab «${sesion}» está ocupada${dueno ? ` con «${dueno}»` : ''} (habría que esperar en cola).\n` +
        `[gpu-local] Gráfica local LIBRE: ${gpu.resumen}.\n` +
        `[gpu-local] El dueño ya dio permiso para este caso, en todos los modos. No preguntes ni esperes; corre:\n` +
        `  npm run permiso:local -- --colab-ocupado -- ${comando.map(entrecomillar).join(' ')}`
      );
    }
    if (!avisado) {
      avisar(`La sesión Colab «${sesion}» está ocupada${dueno ? ` con «${dueno}»` : ''}${gpu?.disponible ? ` y la gráfica local también está ocupada (${gpu.resumen})` : ''}; espero mi turno en cola.`);
      avisado = true;
    }
    await esperar(3000);
  }
}

/**
 * Ejecuta `comando` en Colab, en la raíz del repo, y devuelve { codigo, texto }.
 * `ids`: proyectos que necesita. `extras`: otras rutas que subir. `devolver`: carpetas cuyo contenido vuelve a la PC.
 * `sinAudio`: para lo que solo mira la imagen; ahorra más de la mitad de la primera subida. `paquetes`: los de Python que necesite.
 */
export async function ejecutarEnColab({ ids, comando, extras = [], devolver = null, sinAudio = false, paquetes = null, silencioso = false, intentosGpu = 1, esperarCola = false }) {
  cargarEnvLocal();
  const proyectos = ids.map((id) => {
    const r = resolverRutasProyecto(id, RAIZ);
    if (!fs.existsSync(r.carpetaProyecto)) throw new Error(`No existe proyectos/${r.id}`);
    return r.id;
  });
  const sesion = (process.env.VIDEOCODE_COLAB_SESSION || 'videocode').trim();
  const vuelve = devolver || proyectos.flatMap((id) => [`salida/${id}`, `proyectos/${id}`]);
  const opciones = { esperarCola, comando, pc: vaALaPc({ comando, silencioso, paquetes }), desde: Date.now() }; // `desde` guarda el sitio en la cola
  let soltar;
  while (!(soltar = await tomarTurno(sesion, proyectos.join('+'), opciones))) {
    avisar('Colab está ocupado y la gráfica de la PC quedó libre: esta orden corre en la PC.');
    const codigo = await correrEnPc(comando);
    if (codigo !== null) return { codigo, texto: '' };
    await esperar(3000); // otro llegó antes
  }
  const trabajo = `t${Date.now()}_${process.pid}`;
  let lanzado = false;
  const interrumpir = async () => {
    if (lanzado) await remoto(sesion, 'matar', { id: trabajo }, { intentos: 1 }).catch(() => {});
    soltar();
    process.exit(130);
  };
  process.once('SIGINT', interrumpir);
  process.once('SIGTERM', interrumpir);
  try {
    const cacheDirEnv = (process.env.VIDEOCODE_COLAB_CACHE_DIR || '').trim() || null;
    const datosCache = cacheDirEnv ? { cache_dir: cacheDirEnv } : {};
    const { local: subidos, pasos, nueva } = await sincronizar(sesion, proyectos, extras, sinAudio, intentosGpu);
    if (nueva && (await remoto(sesion, 'preparar', datosCache, { limiteSeg: 900 })).nuevo) avisar('Máquina preparada (Node, Chromium y controladores).');
    if (paquetes) await remoto(sesion, 'instalar', { paquetes }, { limiteSeg: 600, intentos: 2 });
    lanzado = true;
    let texto = '';
    let desde = 0;
    let codigo = null;
    let vuelta = null;
    // Todo lo que falta va en una llamada. Repetirla no hace daño: los cambios se reescriben igual y el trabajo tiene nombre propio.
    let r = (await remoto(sesion, 'varias', { pasos: [...pasos, ['preparar', datosCache], ['lanzar', { id: trabajo, comando, devolver: vuelve, ...datosCache }], ['seguir', { id: trabajo, desde }]] }, { limiteSeg: 600 })).at(-1);
    for (;;) {
      if (r.perdido) throw new Error('[colab] La máquina se reinició y el trabajo se perdió. Repite la orden.');
      if (!silencioso && r.texto) process.stdout.write(r.texto);
      ({ desde, codigo, vuelta } = r);
      texto += r.texto;
      registrarActividadColab(sesion);
      if (codigo !== null) break;
      r = await remoto(sesion, 'seguir', { id: trabajo, desde }, { intentos: 12 });
    }
    lanzado = false;
    await traer(sesion, vuelta, subidos, vuelve);
    return { codigo, texto };
  } finally {
    process.off('SIGINT', interrumpir);
    process.off('SIGTERM', interrumpir);
    soltar();
  }
}

/**
 * Pre-calienta la sesión de Colab (GPU, Node, npm ci o caché de Drive, Chromium y opcionalmente Whisper)
 * sin requerir ningún proyecto. Pensado para correr en segundo plano durante la Estación 1.
 */
export async function calentarSesionColab({ conWhisper = true, sinNucleo = false, cacheDir = null, intentosGpu = 1 } = {}) {
  cargarEnvLocal();
  const inicioMs = Date.now();
  const sesion = (process.env.VIDEOCODE_COLAB_SESSION || 'videocode').trim();
  const rutaCache = (cacheDir || process.env.VIDEOCODE_COLAB_CACHE_DIR || '').trim() || null;
  const soltar = await tomarTurno(sesion, 'calentar');
  const interrumpir = () => {
    soltar();
    process.exit(130);
  };
  process.once('SIGINT', interrumpir);
  process.once('SIGTERM', interrumpir);
  try {
    let pasos = [];
    if (sinNucleo) {
      await abrirSesion(sesion, intentosGpu);
    } else {
      ({ pasos } = await sincronizar(sesion, [], [], true, intentosGpu, { soloNucleo: true }));
    }
    const datosPreparar = {
      ...(conWhisper ? { paquetes: PAQUETES_WHISPER } : {}),
      ...(rutaCache ? { cache_dir: rutaCache } : {}),
    };
    const res = pasos.length
      ? (await remoto(sesion, 'varias', { pasos: [...pasos, ['preparar', datosPreparar]] }, { limiteSeg: 900 })).at(-1)
      : await remoto(sesion, 'preparar', datosPreparar, { limiteSeg: 900 });
    registrarActividadColab(sesion);
    const duracionSeg = Number(((Date.now() - inicioMs) / 1000).toFixed(1));
    if (res?.nuevo) avisar(`Sesión «${sesion}» pre-calentada en ${duracionSeg} s.`);
    return {
      sesion,
      nuevo: Boolean(res?.nuevo),
      cacheDir: res?.cacheDir || rutaCache || null,
      conWhisper: Boolean(conWhisper),
      duracionSeg,
    };
  } finally {
    process.off('SIGINT', interrumpir);
    process.off('SIGTERM', interrumpir);
    soltar();
  }
}

/**
 * Primera línea del CLI de todo script que dibuja o codifica. En la PC envía la misma orden a Colab y termina con su
 * código de salida; en Colab no hace nada. Bajo `npm run permiso:local`, con el dueño de acuerdo, sigue en la PC.
 */
export async function pasarAColab(urlScript, { ids = null, ...opciones } = {}) {
  if (enColab() || !pcProtegida()) return;
  const script = path.relative(RAIZ, fileURLToPath(urlScript)).split(path.sep).join('/');
  const args = process.argv.slice(2);
  try {
    if (tienePermiso() || args.includes('--local') || args.includes('--confirmar-local')) {
      exigirPermisoLocal(path.basename(script));
      process.argv = [...process.argv.slice(0, 2), ...args.filter((a) => a !== '--local' && a !== '--confirmar-local')];
      return;
    }
    const esperarCola = args.includes('--esperar-cola');
    const argsLimpios = args.filter((a) => a !== '--esperar-cola');
    const i = argsLimpios.findIndex((a) => a === '--proyecto' || a.startsWith('--proyecto='));
    const id = i < 0 ? '' : argsLimpios[i].includes('=') ? argsLimpios[i].slice(11).trim() : argsLimpios[i + 1];
    if (!ids && !id) return; // sin proyecto el script explica su uso o falla solo
    const { codigo } = await ejecutarEnColab({ ids: ids || [id], comando: ['node', script, ...argsLimpios], esperarCola, ...opciones });
    process.exit(codigo);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const corte = args.indexOf('--');
  const antes = corte < 0 ? args : args.slice(0, corte);
  const comando = corte < 0 ? [] : args.slice(corte + 1);
  const ids = antes.filter((a) => a.startsWith('--proyecto=')).map((a) => a.slice(11));
  const esperarCola = antes.includes('--esperar-cola');
  try {
    if (!ids.length || !comando.length) throw new Error('Uso: npm run colab:correr -- --proyecto=<id> [--esperar-cola] -- node <script> <opciones>');
    process.exitCode = (await ejecutarEnColab({ ids, comando, esperarCola })).codigo;
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}
