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
import { enColab, exigirPermisoLocal, pcProtegida } from './equipo_local.mjs';

const REMOTO = '/content/vc_remoto.py';
const PARTE = 12 * 1024 * 1024; // una subida grande se corta con facilidad; por partes solo se repite la que falla
const SUBIDAS_A_LA_VEZ = 4;
const NUCLEO = ['.agentmesh', 'interfaz', 'package.json', 'package-lock.json', 'vite.config.mjs', 'motor', 'scripts', 'reglas', 'libreria'];
const FUERA = new Set(['node_modules', '__pycache__', '.snapshots', '.git', 'cache_render']);
// De salida/<id> solo sube lo que leen los scripts: styleframes, secuencias y copias pueden pesar cientos de MB.
const SALIDA_DIRS = new Set(['cache_audio', '_ver_beats_tmp', 'piezas', 'muestras', 'audio', 'beats', 'cierre', 'sin_audio']);
const SALIDA_ARCHIVOS = /\.(json|jsonl|md|txt)$|^mezcla.*\.wav$|^preview.*\.png$|^ver_beats\.png$/;
const esAudio = (rel) => /\.(wav|mp3|mp4)$/.test(rel) && !rel.startsWith('Referencias/');
const pesaDeMas = (rel) => rel.startsWith('libreria/audio/modelos/') || rel.startsWith('libreria/audio/musica/');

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

/** Música y videos de referencia que nombra el proyecto: el resto pesa mucho y no hace falta. */
function citados(id, archivosProyecto) {
  const texto = [...archivosProyecto.filter((f) => /\.(json|md)$/.test(f)), `salida/${id}/audio_tiempos.json`]
    .filter((f) => fs.existsSync(path.join(RAIZ, f))).map((f) => fs.readFileSync(path.join(RAIZ, f), 'utf8')).join('\n');
  const musica = listar('libreria/audio/musica').filter((f) => /\.(json|md)$/.test(f) || texto.includes(path.basename(f)));
  const referencias = [...new Set([...texto.matchAll(/Referencias\/([\w.-]+)/g)].map((m) => `Referencias/${m[1]}/video.mp4`))].filter((f) => fs.existsSync(path.join(RAIZ, f)));
  return [...musica, ...referencias];
}

/** Lista de archivos que debe tener Colab para trabajar con esos proyectos. */
export function archivosNecesarios(ids, extras = []) {
  const ficha = fs.readdirSync(path.join(RAIZ, 'proyectos')).flatMap((p) => ['guion.json', 'proyecto.json'].map((n) => `proyectos/${p}/${n}`)).filter((f) => fs.existsSync(path.join(RAIZ, f)));
  const propios = ids.flatMap((id) => {
    const p = listar(`proyectos/${id}`);
    return [...p, ...archivosSalida(id), ...citados(id, p)];
  });
  return [...new Set([...NUCLEO.flatMap((n) => listar(n)).filter((f) => !pesaDeMas(f)), ...ficha, ...propios, ...extras.flatMap((x) => listar(x))])];
}

const huella = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(RAIZ, rel))).digest('hex').slice(0, 24);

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

function colab(args, { entrada, limiteSeg = 120 } = {}) {
  return new Promise((ok) => {
    const p = spawn(binario(), args, { stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    const reloj = setTimeout(() => { err += `\nETIMEDOUT: sin respuesta en ${limiteSeg} s`; p.kill('SIGKILL'); }, limiteSeg * 1000);
    p.stdout.setEncoding('utf8').on('data', (d) => { out += d; });
    p.stderr.setEncoding('utf8').on('data', (d) => { err += d; });
    p.stdin.on('error', () => {});
    p.on('error', (e) => { clearTimeout(reloj); ok({ codigo: 1, out, err: err + e.message }); });
    p.on('close', (codigo) => { clearTimeout(reloj); ok({ codigo: codigo ?? 1, out, err }); });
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

/** Llama a una acción de colab_remoto.py y devuelve su respuesta. */
function remoto(sesion, accion, datos = {}, { limiteSeg = 120, intentos } = {}) {
  const b64 = Buffer.from(JSON.stringify(datos)).toString('base64');
  const entrada = `import base64, subprocess, sys, uuid
_r = f"/tmp/vc_{uuid.uuid4().hex}.json"
open(_r, "wb").write(base64.b64decode("${b64}"))
_p = subprocess.run([sys.executable, "${REMOTO}", "${accion}", _r], capture_output=True, text=True)
print(_p.stdout if _p.returncode == 0 else "@@MAL@@" + _p.stderr[-1500:])
`;
  return insistir(accion, async () => {
    const r = await colab(['exec', '-s', sesion, '--timeout', String(limiteSeg)], { entrada, limiteSeg: limiteSeg + 30 });
    const m = /@@VC@@([\s\S]*?)@@FIN@@/.exec(r.out);
    if (m) return { valor: JSON.parse(Buffer.from(m[1].replace(/\s/g, ''), 'base64').toString('utf8')) };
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
  if (s.codigo !== 0 || noExiste(s)) {
    for (let n = 1; ; n += 1) {
      avisar(`Encendiendo una GPU ${gpu} (sesión «${sesion}»)...`);
      const r = await encender(sesion, gpu);
      if (r.codigo === 0) break;
      if (await saldo() === 0) throw new Error('[colab] La cuenta no tiene unidades. Reintentar no sirve: el dueño debe recargar o cambiar de cuenta.');
      if (n >= intentos) throw new Error(`[colab] No hay GPU disponible ahora: ${(r.err || r.out).trim().slice(-400)}`);
      avisar('Sin GPU libre; nuevo intento en 5 min.');
      await esperar(300_000);
    }
  }
  registrarActividadColab(sesion);
  const codigo = fs.readFileSync(path.join(RAIZ, 'scripts/colab_remoto.py')).toString('base64');
  await insistir('instalar el ayudante', async () => {
    const r = await colab(['exec', '-s', sesion], { entrada: `import base64\nopen("${REMOTO}", "wb").write(base64.b64decode("${codigo}"))\nprint("@@LISTO@@")\n` });
    return r.out.includes('@@LISTO@@') ? { valor: true } : r;
  });
}

async function sincronizar(sesion, ids, extras, sinAudio) {
  const local = Object.fromEntries(archivosNecesarios(ids, extras).filter((f) => !sinAudio || !esAudio(f)).map((f) => [f, huella(f)]));
  const fichas = Object.keys(local).filter((f) => /^proyectos\/[^/]+\/(guion|proyecto)\.json$/.test(f));
  const zonas = [...NUCLEO, ...fichas, ...ids.flatMap((id) => [`proyectos/${id}`, `salida/${id}`]), ...Object.keys(local).filter((f) => f.startsWith('Referencias/')), ...extras];
  const { archivos } = await remoto(sesion, 'inventario', { rutas: [...new Set(zonas)] });
  // Lo que la PC no sube de salida/ (secuencias, exportes) tampoco se borra allí.
  const conservar = (f) => (sinAudio && esAudio(f)) || ids.some((id) => f.startsWith(`salida/${id}/`) && !subeDeSalida(id, f.slice(`salida/${id}/`.length).split('/')[0]));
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
  return local;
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
async function traer(sesion, trabajo, subidos, devolver) {
  const { paquete, bytes, cambiados, borrados } = await remoto(sesion, 'recoger', { id: trabajo }, { limiteSeg: 300 });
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
      await transferir(sesion, 'download', paquete, path.join(tmp, 'vuelta.tar'));
      fs.mkdirSync(path.join(tmp, 'd'));
      await ejecutarLocal('tar', ['-xf', path.join(tmp, 'vuelta.tar'), '-C', path.join(tmp, 'd'), '--no-same-owner']);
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

/** Un trabajo por sesión de Colab a la vez: la máquina T4 tiene 2 vCPUs y dos Chromium simultáneos agotan los timeouts. */
async function tomarTurno(sesion, etiqueta = '') {
  const ruta = rutaTurnoSesion(sesion);
  for (let avisado = false; ;) {
    try { fs.writeFileSync(ruta, `${process.pid}\n${etiqueta}\n`, { flag: 'wx' }); return () => fs.rmSync(ruta, { force: true }); } catch (e) { if (e.code !== 'EEXIST') throw e; }
    let vivo = false;
    let dueno = '';
    try {
      const lineas = fs.readFileSync(ruta, 'utf8').split('\n');
      process.kill(Number(lineas[0]) || -1, 0);
      dueno = lineas[1] || '';
      vivo = true;
    } catch { /* quedó de un proceso muerto */ }
    if (!vivo) { fs.rmSync(ruta, { force: true }); continue; }
    if (!avisado) { avisar(`La sesión Colab «${sesion}» está ocupada${dueno ? ` con «${dueno}»` : ''}; espero mi turno para no saturar sus 2 vCPUs.`); avisado = true; }
    await esperar(3000);
  }
}

/**
 * Ejecuta `comando` en Colab, en la raíz del repo, y devuelve { codigo, texto }.
 * `ids`: proyectos que necesita. `extras`: otras rutas que subir. `devolver`: carpetas cuyo contenido vuelve a la PC.
 * `sinAudio`: para lo que solo mira la imagen; ahorra más de la mitad de la primera subida. `paquetes`: los de Python que necesite.
 */
export async function ejecutarEnColab({ ids, comando, extras = [], devolver = null, sinAudio = false, paquetes = null, silencioso = false, intentosGpu = 1 }) {
  cargarEnvLocal();
  const proyectos = ids.map((id) => {
    const r = resolverRutasProyecto(id, RAIZ);
    if (!fs.existsSync(r.carpetaProyecto)) throw new Error(`No existe proyectos/${r.id}`);
    return r.id;
  });
  const sesion = (process.env.VIDEOCODE_COLAB_SESSION || 'videocode').trim();
  const vuelve = devolver || proyectos.flatMap((id) => [`salida/${id}`, `proyectos/${id}`]);
  const soltar = await tomarTurno(sesion, proyectos.join('+'));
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
    await abrirSesion(sesion, intentosGpu);
    const subidos = await sincronizar(sesion, proyectos, extras, sinAudio);
    if ((await remoto(sesion, 'preparar', {}, { limiteSeg: 900 })).nuevo) avisar('Máquina preparada (Node, Chromium y controladores).');
    if (paquetes) await remoto(sesion, 'instalar', { paquetes }, { limiteSeg: 600, intentos: 2 });
    lanzado = true;
    await remoto(sesion, 'lanzar', { id: trabajo, comando, devolver: vuelve });
    let texto = '';
    let desde = 0;
    let codigo = null;
    while (codigo === null) {
      const r = await remoto(sesion, 'seguir', { id: trabajo, desde }, { intentos: 12 });
      if (r.perdido) throw new Error('[colab] La máquina se reinició y el trabajo se perdió. Repite la orden.');
      if (!silencioso && r.texto) process.stdout.write(r.texto);
      ({ desde, codigo } = r);
      texto += r.texto;
      registrarActividadColab(sesion);
    }
    lanzado = false;
    await traer(sesion, trabajo, subidos, vuelve);
    return { codigo, texto };
  } finally {
    process.off('SIGINT', interrumpir);
    process.off('SIGTERM', interrumpir);
    soltar();
  }
}

/**
 * Primera línea del CLI de todo script que dibuja o codifica. En la PC envía la misma orden a Colab y termina con su
 * código de salida; en Colab no hace nada. Con --local exige el permiso del dueño.
 */
export async function pasarAColab(urlScript, { ids = null, ...opciones } = {}) {
  if (enColab() || !pcProtegida()) return;
  const script = path.relative(RAIZ, fileURLToPath(urlScript)).split(path.sep).join('/');
  const args = process.argv.slice(2);
  try {
    if (args.includes('--local') || args.includes('--confirmar-local')) {
      exigirPermisoLocal(path.basename(script));
      process.argv = [...process.argv.slice(0, 2), ...args.filter((a) => a !== '--local' && a !== '--confirmar-local')];
      return;
    }
    const i = args.findIndex((a) => a === '--proyecto' || a.startsWith('--proyecto='));
    const id = i < 0 ? '' : args[i].includes('=') ? args[i].slice(11).trim() : args[i + 1];
    if (!ids && !id) return; // sin proyecto el script explica su uso o falla solo
    const { codigo } = await ejecutarEnColab({ ids: ids || [id], comando: ['node', script, ...args], ...opciones });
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
  try {
    if (!ids.length || !comando.length) throw new Error('Uso: npm run colab:correr -- --proyecto=<id> -- node <script> <opciones>');
    process.exitCode = (await ejecutarEnColab({ ids, comando })).codigo;
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}
