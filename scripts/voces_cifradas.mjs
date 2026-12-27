// Guarda las grabaciones de la voz del dueño en un solo archivo cifrado que sí puede subirse a GitHub (el repositorio es público).
//
// Uso:
//   npm run voces:cifrar       → crea o actualiza respaldos_cifrados/voces.cifrado
//   npm run voces:recuperar    → devuelve las grabaciones a su sitio (--reemplazar pisa las que sean distintas)
//   npm run voces:contrasena   → el dueño elige la contraseña que abre las voces en cualquier PC (se escribe en la terminal, oculta)
//   npm run voces:estado       → dice si el archivo cifrado está al día, sin escribir nada
//   node scripts/voces_cifradas.mjs --hook → lo llama el pre-commit: frena una grabación sin cifrar
//
// La clave (256 bits al azar) vive fuera del repositorio, en ~/.config/videocode/voces.clave.
// respaldos_cifrados/clave.cifrada guarda esa misma clave cerrada con la contraseña del dueño: en una PC nueva se
// escribe una vez y la clave queda puesta. Sin clave ni contraseña nadie recupera las voces, tampoco el dueño.
// Ningún agente pide, recibe ni escribe la contraseña: solo se lee de una terminal.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { RAIZ_REPO } from './nucleo_proyectos.mjs';

const MARCA = Buffer.from('VCVOCES1');
const BYTES_VECTOR = 12;
const BYTES_SELLO = 16;
const CARPETA_GRABACIONES = 'referencias/Nueva Voz';
const CARPETA_PRUEBAS = 'proyectos/_pruebas/voz_nueva';
const CARPETA_VOCES = 'libreria/audio/voces';
const ES_AUDIO = /\.(wav|m4a|mp3|ogg|opus|flac|aac)$/i;
const MARCA_CLAVE = Buffer.from('VCCLAVE1');
const BYTES_SAL = 16;
// Costo alto a propósito (~128 MB por intento): el archivo es público y cualquiera podría probar contraseñas.
const COSTO = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };
export const MINIMO_CONTRASENA = 16;
export const RUTA_CLAVE_CIFRADA = 'respaldos_cifrados/clave.cifrada';
export const RUTA_PAQUETE = 'respaldos_cifrados/voces.cifrado';

export function rutaClave() {
  return process.env.VIDEOCODE_CLAVE_VOCES || path.join(os.homedir(), '.config', 'videocode', 'voces.clave');
}

/** Audio con la voz del dueño: nunca se sube sin cifrar. */
export function esGrabacionPrivada(ruta) {
  const normal = path.posix.normalize(ruta);
  if (!ES_AUDIO.test(normal)) return false;
  return normal.startsWith(`${CARPETA_GRABACIONES}/`)
    || normal.startsWith(`${CARPETA_PRUEBAS}/`)
    || (path.posix.dirname(normal) === CARPETA_VOCES && path.posix.basename(normal).startsWith('voz_propia'));
}

/** Lo que se guarda: grabaciones originales y la voz que usan los videos. Las pruebas intermedias no. */
export function listarGrabaciones(raiz) {
  return [CARPETA_GRABACIONES, CARPETA_VOCES].flatMap((carpeta) => {
    const dir = path.join(raiz, carpeta);
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isFile())
      .map((e) => `${carpeta}/${e.name}`)
      .filter(esGrabacionPrivada);
  }).sort();
}

function escribirClave(clave) {
  const ruta = rutaClave();
  fs.mkdirSync(path.dirname(ruta), { recursive: true, mode: 0o700 });
  fs.writeFileSync(ruta, `${clave.toString('hex')}\n`, { mode: 0o600, flag: 'wx' });
}

export function leerClave({ crear = false } = {}) {
  const ruta = rutaClave();
  if (!fs.existsSync(ruta)) {
    if (!crear) throw new Error(`Falta la clave en ${ruta}. El dueño debe correr en su terminal: npm run voces:recuperar`);
    escribirClave(crypto.randomBytes(32));
  }
  const texto = fs.readFileSync(ruta, 'utf8').trim();
  if (!/^[0-9a-f]{64}$/i.test(texto)) throw new Error(`La clave de ${ruta} no es válida: deben ser 64 letras y números.`);
  return Buffer.from(texto, 'hex');
}

export function cifrar(archivos, clave) {
  const claro = zlib.gzipSync(JSON.stringify(
    [...archivos].map(([ruta, datos]) => ({ ruta, datos: datos.toString('base64') })),
  ));
  const vector = crypto.randomBytes(BYTES_VECTOR);
  const cifrador = crypto.createCipheriv('aes-256-gcm', clave, vector);
  cifrador.setAAD(MARCA);
  const cuerpo = Buffer.concat([cifrador.update(claro), cifrador.final()]);
  return Buffer.concat([MARCA, vector, cifrador.getAuthTag(), cuerpo]);
}

export function descifrar(paquete, clave) {
  const inicio = MARCA.length + BYTES_VECTOR + BYTES_SELLO;
  if (paquete.length <= inicio || !paquete.subarray(0, MARCA.length).equals(MARCA)) {
    throw new Error('El archivo cifrado no tiene el formato esperado.');
  }
  const vector = paquete.subarray(MARCA.length, MARCA.length + BYTES_VECTOR);
  const descifrador = crypto.createDecipheriv('aes-256-gcm', clave, vector, { authTagLength: BYTES_SELLO });
  descifrador.setAAD(MARCA);
  descifrador.setAuthTag(paquete.subarray(MARCA.length + BYTES_VECTOR, inicio));
  let claro;
  try {
    claro = Buffer.concat([descifrador.update(paquete.subarray(inicio)), descifrador.final()]);
  } catch {
    throw new Error('No se pudo abrir: la clave no es la correcta o el archivo está dañado.');
  }
  return new Map(JSON.parse(zlib.gunzipSync(claro)).map(({ ruta, datos }) => {
    if (path.posix.normalize(ruta) !== ruta || !esGrabacionPrivada(ruta)) throw new Error(`Ruta no permitida en el archivo cifrado: ${ruta}`);
    return [ruta, Buffer.from(datos, 'base64')];
  }));
}

const derivar = (contrasena, sal) => crypto.scryptSync(contrasena.normalize('NFC'), sal, 32, COSTO);

/** Cierra la clave de las voces con la contraseña del dueño. */
export function cerrarClave(clave, contrasena) {
  if (contrasena.length < MINIMO_CONTRASENA) throw new Error(`La contraseña necesita al menos ${MINIMO_CONTRASENA} caracteres.`);
  const sal = crypto.randomBytes(BYTES_SAL);
  const vector = crypto.randomBytes(BYTES_VECTOR);
  const cifrador = crypto.createCipheriv('aes-256-gcm', derivar(contrasena, sal), vector);
  cifrador.setAAD(MARCA_CLAVE);
  const cuerpo = Buffer.concat([cifrador.update(clave), cifrador.final()]);
  return Buffer.concat([MARCA_CLAVE, sal, vector, cifrador.getAuthTag(), cuerpo]);
}

export function abrirClave(cerrada, contrasena) {
  const largos = [MARCA_CLAVE.length, BYTES_SAL, BYTES_VECTOR, BYTES_SELLO, 32];
  if (cerrada.length !== largos.reduce((a, b) => a + b)) throw new Error('El archivo de la clave no tiene el formato esperado.');
  let desde = 0;
  const [marca, sal, vector, sello, cuerpo] = largos.map((n) => cerrada.subarray(desde, desde += n));
  if (!marca.equals(MARCA_CLAVE)) throw new Error('El archivo de la clave no tiene el formato esperado.');
  const descifrador = crypto.createDecipheriv('aes-256-gcm', derivar(contrasena, sal), vector, { authTagLength: BYTES_SELLO });
  descifrador.setAAD(MARCA_CLAVE);
  descifrador.setAuthTag(sello);
  try {
    return Buffer.concat([descifrador.update(cuerpo), descifrador.final()]);
  } catch {
    throw new Error('Contraseña incorrecta.');
  }
}

/** Lee la contraseña de la terminal sin mostrarla. Sin terminal se detiene: así no pasa por el chat de ningún agente. */
function pedirContrasena(mensaje) {
  const { stdin, stdout } = process;
  if (!stdin.isTTY || !stdout.isTTY) {
    throw new Error('La contraseña solo se escribe en una terminal. Agente: no la pidas en el chat; dile al dueño que corra él mismo esta orden en su terminal.');
  }
  return new Promise((resolver, rechazar) => {
    let texto = '';
    stdout.write(mensaje);
    stdin.setRawMode(true);
    stdin.setEncoding('utf8');
    const terminar = (accion) => {
      stdin.off('data', recibir);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write('\n');
      accion();
    };
    const recibir = (trozo) => {
      for (const letra of trozo.replace(/\x1b\[20[01]~/g, '')) {
        if (letra === '\r' || letra === '\n') return terminar(() => resolver(texto));
        if (letra === '\x03' || letra === '\x04') return terminar(() => rechazar(new Error('Cancelado.')));
        if (letra === '\x7f' || letra === '\b') texto = [...texto].slice(0, -1).join('');
        else if (letra >= ' ') texto += letra;
      }
    };
    stdin.on('data', recibir);
    stdin.resume();
  });
}

async function ponerContrasena(raiz) {
  const clave = leerClave();
  const paquete = path.join(raiz, RUTA_PAQUETE);
  if (fs.existsSync(paquete)) descifrar(fs.readFileSync(paquete), clave);
  console.log(`[voces] Elige una contraseña de ${MINIMO_CONTRASENA} caracteres o más, que no uses en otro sitio. Lo mejor: 5 o 6 palabras al azar.`);
  const contrasena = await pedirContrasena('Contraseña (no se ve al escribir): ');
  if (contrasena.length < MINIMO_CONTRASENA) throw new Error(`Muy corta: necesita al menos ${MINIMO_CONTRASENA} caracteres. No se guardó nada.`);
  if (await pedirContrasena('Repítela: ') !== contrasena) throw new Error('No coinciden. No se guardó nada.');
  const destino = path.join(raiz, RUTA_CLAVE_CIFRADA);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, cerrarClave(clave, contrasena));
  console.log(`[voces] ✓ Contraseña puesta en ${RUTA_CLAVE_CIFRADA}. Falta subir ese archivo a GitHub.`);
}

/** En una PC nueva: pide la contraseña una vez y deja puesta la clave. */
async function desbloquear(raiz) {
  if (fs.existsSync(rutaClave())) return;
  const cerrada = path.join(raiz, RUTA_CLAVE_CIFRADA);
  if (!fs.existsSync(cerrada)) return;
  const clave = abrirClave(fs.readFileSync(cerrada), await pedirContrasena('Contraseña de las voces (no se ve al escribir): '));
  descifrar(fs.readFileSync(path.join(raiz, RUTA_PAQUETE)), clave);
  escribirClave(clave);
}

/** Une lo que ya estaba guardado con lo que hay en la PC: borrar una grabación local no la quita del respaldo. */
function reunir(raiz, clave) {
  const rutaPaquete = path.join(raiz, RUTA_PAQUETE);
  const guardadas = clave && fs.existsSync(rutaPaquete) ? descifrar(fs.readFileSync(rutaPaquete), clave) : new Map();
  const locales = new Map(listarGrabaciones(raiz).map((ruta) => [ruta, fs.readFileSync(path.join(raiz, ruta))]));
  const cambiadas = [...locales].filter(([ruta, datos]) => !guardadas.get(ruta)?.equals(datos)).map(([ruta]) => ruta);
  return { guardadas, locales, cambiadas };
}

export function guardar(raiz) {
  const rutaPaquete = path.join(raiz, RUTA_PAQUETE);
  // Con un paquete ya hecho, una clave nueva lo dejaría irrecuperable: solo se crea la primera vez.
  const clave = leerClave({ crear: !fs.existsSync(rutaPaquete) });
  const { guardadas, locales, cambiadas } = reunir(raiz, clave);
  const todas = new Map([...guardadas, ...locales]);
  if (!todas.size) throw new Error('No hay grabaciones que guardar.');
  if (cambiadas.length) {
    const paquete = cifrar(todas, clave);
    fs.mkdirSync(path.dirname(rutaPaquete), { recursive: true });
    fs.writeFileSync(`${rutaPaquete}.tmp`, paquete);
    fs.renameSync(`${rutaPaquete}.tmp`, rutaPaquete);
  }
  return { total: todas.size, cambiadas };
}

export function recuperar(raiz, { reemplazar = false } = {}) {
  const rutaPaquete = path.join(raiz, RUTA_PAQUETE);
  if (!fs.existsSync(rutaPaquete)) throw new Error(`No existe ${RUTA_PAQUETE}.`);
  const resultado = { escritas: [], iguales: [], distintas: [] };
  for (const [ruta, datos] of descifrar(fs.readFileSync(rutaPaquete), leerClave())) {
    const destino = path.join(raiz, ruta);
    if (fs.existsSync(destino)) {
      if (fs.readFileSync(destino).equals(datos)) { resultado.iguales.push(ruta); continue; }
      if (!reemplazar) { resultado.distintas.push(ruta); continue; }
    }
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, datos);
    resultado.escritas.push(ruta);
  }
  return resultado;
}

function revisarCommit(raiz) {
  const git = spawnSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z'], { cwd: raiz, encoding: 'utf8' });
  if (git.status !== 0) throw new Error(`git no respondió: ${git.stderr}`);
  const sinCifrar = git.stdout.split('\0').filter(Boolean).filter(esGrabacionPrivada);
  if (!sinCifrar.length) return 0;
  console.error(`[voces] ✗ Commit detenido: el repositorio es público y estas grabaciones van sin cifrar:\n  ${sinCifrar.join('\n  ')}`);
  console.error('[voces] Quítalas con `git restore --staged <archivo>` y usa `npm run voces:cifrar`.');
  return 1;
}

async function principal(args) {
  if (args.includes('--hook')) return revisarCommit(RAIZ_REPO);
  if (args.includes('--cifrar')) {
    const { total, cambiadas } = guardar(RAIZ_REPO);
    console.log(cambiadas.length
      ? `[voces] ✓ ${total} grabaciones cifradas en ${RUTA_PAQUETE} (${cambiadas.length} nuevas o cambiadas).`
      : `[voces] ✓ Ya estaba al día: ${total} grabaciones.`);
    console.log(`[voces] Clave: ${rutaClave()} · guarda una copia fuera de esta PC; sin ella no se recuperan.`);
    return 0;
  }
  if (args.includes('--contrasena')) {
    await ponerContrasena(RAIZ_REPO);
    return 0;
  }
  if (args.includes('--recuperar')) {
    await desbloquear(RAIZ_REPO);
    const { escritas, iguales, distintas } = recuperar(RAIZ_REPO, { reemplazar: args.includes('--reemplazar') });
    console.log(`[voces] ✓ ${escritas.length} recuperadas, ${iguales.length} ya estaban.`);
    if (distintas.length) console.log(`[voces] No toqué estas, que son distintas en la PC (usa --reemplazar):\n  ${distintas.join('\n  ')}`);
    return 0;
  }
  if (args.includes('--estado')) {
    if (!fs.existsSync(path.join(RAIZ_REPO, RUTA_PAQUETE))) {
      console.log('[voces] Todavía no hay archivo cifrado: npm run voces:cifrar');
      return 1;
    }
    const { guardadas, cambiadas } = reunir(RAIZ_REPO, leerClave());
    console.log(cambiadas.length
      ? `[voces] ✗ Falta cifrar: ${cambiadas.join(', ')}`
      : `[voces] ✓ Al día: ${guardadas.size} grabaciones cifradas.`);
    return cambiadas.length ? 1 : 0;
  }
  console.error('Uso: npm run voces:cifrar | voces:recuperar | voces:contrasena | voces:estado');
  return 2;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = await principal(process.argv.slice(2));
  } catch (e) {
    console.error(`[voces] ✗ ${e.message}`);
    process.exitCode = 1;
  }
}
