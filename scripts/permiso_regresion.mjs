// Permiso del dueño para aceptar los fotogramas de la regresión visual como nueva referencia.
//
// El dueño aprueba con un botón: el agente pregunta «Dibujos · librería: ...» (AskUserQuestion) y el
// guardián (guardian_reparto.mjs) anota aquí su respuesta. El permiso vale una sola vez y solo para la
// librería y los fotogramas que había al preguntar; si algo cambia, hay que volver a preguntar.
// Solo usa módulos de Node: lo carga el guardián en cada acción.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ARCHIVO_PERMISO = 'regresion_permiso.json';
export const OPCION_APROBAR = 'Aprobar';

const carpetaAgente = (raiz) => path.join(raiz, 'salida', '_agente');
const rutaPermiso = (raiz) => path.join(carpetaAgente(raiz), ARCHIVO_PERMISO);
const leer = (ruta) => { try { return JSON.parse(fs.readFileSync(ruta, 'utf8')); } catch { return null; } };

/** Huella de todo lo que dibuja: libreria/ y motor/ (código, estilos y fuentes). */
export function huellaLibreria(raiz = RAIZ) {
  const h = crypto.createHash('sha256');
  const recorrer = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const ruta = path.join(dir, e.name);
      if (e.isDirectory()) recorrer(ruta);
      else if (/\.(m?js|css|json|woff2?|ttf|otf|svg)$/i.test(e.name)) {
        h.update(path.relative(raiz, ruta));
        h.update(fs.readFileSync(ruta));
      }
    }
  };
  for (const d of ['libreria', 'motor']) {
    const abs = path.join(raiz, d);
    if (fs.existsSync(abs)) recorrer(abs);
  }
  return h.digest('hex').slice(0, 16);
}

/** Huella de los fotogramas capturados en la última revisión; null si no hay. */
export function huellaCapturas(raiz = RAIZ) {
  const dir = path.join(carpetaAgente(raiz), 'regresion_visual');
  const archivos = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.png')).sort() : [];
  if (!archivos.length) return null;
  const h = crypto.createHash('sha256');
  for (const f of archivos) { h.update(f); h.update(fs.readFileSync(path.join(dir, f))); }
  return h.digest('hex').slice(0, 16);
}

const estadoActual = (raiz) => ({ libreria: huellaLibreria(raiz), capturas: huellaCapturas(raiz) });
const mismo = (a, b) => Boolean(a?.libreria && a.capturas && a.libreria === b.libreria && a.capturas === b.capturas);

function guardar(raiz, datos) {
  fs.mkdirSync(carpetaAgente(raiz), { recursive: true });
  fs.writeFileSync(rutaPermiso(raiz), `${JSON.stringify(datos, null, 2)}\n`);
}

/** Antes de preguntar: null si se puede, o el motivo. Anota qué fotogramas se le enseñan al dueño. */
export function prepararPregunta(raiz = RAIZ) {
  fs.rmSync(rutaPermiso(raiz), { force: true }); // una pregunta nueva anula cualquier permiso anterior
  const informe = leer(path.join(carpetaAgente(raiz), 'regresion_visual.json'));
  const actual = estadoActual(raiz);
  if (!informe || !actual.capturas || informe.huellaLibreria !== actual.libreria || informe.huellaCapturas !== actual.capturas) {
    return 'corre antes npm run regresion:visual: no hay fotogramas de la librería tal como está ahora.';
  }
  if (informe.ok) return 'la revisión ya está en verde: no hay nada que aprobar.';
  if (!informe.hojaDiferencias || !fs.existsSync(path.join(raiz, informe.hojaDiferencias))) return 'falta la imagen que debe ver el dueño.';
  guardar(raiz, { estado: 'preguntado', ...actual, hoja: informe.hojaDiferencias, fecha: new Date().toISOString() });
  return null;
}

/** Con la respuesta del dueño. true si quedó un permiso válido. */
export function anotarRespuesta(dicho, raiz = RAIZ) {
  const p = leer(rutaPermiso(raiz));
  if (dicho !== OPCION_APROBAR || p?.estado !== 'preguntado' || !mismo(p, estadoActual(raiz))) {
    fs.rmSync(rutaPermiso(raiz), { force: true });
    return false;
  }
  guardar(raiz, { ...p, estado: 'aprobado', fecha: new Date().toISOString() });
  return true;
}

/** El permiso, si existe y sigue valiendo para la librería y los fotogramas de ahora. */
export function permisoVigente(raiz = RAIZ) {
  const p = leer(rutaPermiso(raiz));
  return p?.estado === 'aprobado' && mismo(p, estadoActual(raiz)) ? p : null;
}

/** Usa el permiso: después de esto hay que volver a preguntar. */
export function gastarPermiso(raiz = RAIZ) {
  const p = permisoVigente(raiz);
  if (p) fs.rmSync(rutaPermiso(raiz), { force: true });
  return p;
}
