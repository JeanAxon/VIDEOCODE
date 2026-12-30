// Freno de Flash 3D: `--paso=video` no dibuja si la revisión de ESTA versión no existe o dejó avisos graves. Los leves solo se enseñan.
// La revisión (window.revisar, en base/web/camara.js) escribe los avisos; aquí se separan y se guarda para qué versión valen.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ_REPO as RAIZ, leerJsonOpcional } from './nucleo_proyectos.mjs';

export const CM_GRAVE = 4; // de 2 a 4 cm casi no se nota en un teléfono
// Molestan, pero el video se entiende y nada parece roto. Todo aviso que no esté aquí es grave, también los que se inventen después.
// «salto brusco de la animación» solo lo dicen los videos hechos con el motor anterior; el actual nombra a quién («salto brusco de la mano de ana») y frena.
const LEVES = [
  /^encuadre igual al del plano anterior$/, /^«.+» sale ya \d+ veces en el video/, /^cuello forzado/, /^salto brusco de la animación$/, /está encendido pero fuera de cuadro$/, /doblada de más$/,
  /\(?(?:se ve diminuto|casi no asoma)\)?$/,
];
const CON_MEDIDA = /(?:sin tocar .+: hueco de|hundida en .+|no llega al punto pedido: faltan|atraviesa .+|mano .+ se mete en .+|se cruzan) (\d+) cm$/;

const esLeve = (aviso) => {
  const que = aviso.replace(/^\d+\.\d–\d+\.\d s · /, '');
  const cm = CON_MEDIDA.exec(que);
  return cm ? Number(cm[1]) < CM_GRAVE : LEVES.some((x) => x.test(que));
};

/** El texto de la revisión, en { graves, leves }. */
export function separarAvisos(texto) {
  if (typeof texto !== 'string' || !texto.includes('HISTORIA ·') || !texto.includes('DIBUJO')) throw new Error('[graves] La revisión no terminó bien: no hay lista de avisos.');
  const lineas = texto.split('\n').map((l) => l.trim())
    .filter((l) => l && !l.startsWith('♪') && !/^(?:HISTORIA · (?:\d+ avisos|todo lo prometido se ve)|DIBUJO|sin avisos|\(.* revisados en .*\))$/.test(l));
  return { graves: lineas.filter((l) => !esLeve(l)), leves: lineas.filter(esLeve) };
}

function archivos(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? archivos(path.join(dir, e.name)) : /\.(?:m?js|json)$/.test(e.name) ? [path.join(dir, e.name)] : []));
}
const FABRICADOS = /\/motor\/web\/(?:main\.js|voz\.json|m\/.*)$/; // los rehace preparar.mjs

/** Cambia si cambia algo que se vea: escenas, piezas, historia o tiempos de la voz. */
export function huellaVideo(id, raiz = RAIZ) {
  const p = path.join(raiz, 'proyectos', id);
  const h = crypto.createHash('sha256');
  for (const f of [...archivos(path.join(p, 'motor')), ...archivos(path.join(p, 'utileria')), path.join(p, 'historia.json'), path.join(raiz, 'salida', id, 'audio_tiempos.json')].sort()) {
    if (!FABRICADOS.test(f) && fs.existsSync(f)) h.update(`${path.relative(raiz, f)}\0`).update(fs.readFileSync(f)).update('\0');
  }
  return h.digest('hex');
}

const ruta = (id, raiz) => path.join(raiz, 'salida', id, 'revision_graves.json');

export function anotarRevision(id, texto, huella, raiz = RAIZ) {
  const video = leerJsonOpcional(ruta(id, raiz))?.video;
  const r = { huella, ...separarAvisos(texto), ...(video && { video }) };
  fs.mkdirSync(path.dirname(ruta(id, raiz)), { recursive: true });
  fs.writeFileSync(ruta(id, raiz), `${JSON.stringify(r, null, 2)}\n`);
  return r;
}

/** Anota de qué versión es el MP4 terminado. */
export function anotarVideo(id, huella, raiz = RAIZ) {
  fs.writeFileSync(ruta(id, raiz), `${JSON.stringify({ ...leerJsonOpcional(ruta(id, raiz)), video: huella }, null, 2)}\n`);
}
export const videoAlDia = (id, raiz = RAIZ) => leerJsonOpcional(ruta(id, raiz))?.video === huellaVideo(id, raiz);

/** Por qué no se puede hacer el video; null si se puede. `aceptados`: el dueño vio esos avisos y los aceptó en el chat. */
export function motivoFreno(id, { aceptados = false, raiz = RAIZ } = {}) {
  const r = leerJsonOpcional(ruta(id, raiz));
  if (!r?.huella) return 'Falta la revisión: corre antes --paso=revisar.';
  if (r.huella !== huellaVideo(id, raiz)) return 'El video cambió después de la última revisión: repite --paso=revisar.';
  if (!r.graves.length || aceptados) return null;
  return `${r.graves.length} aviso(s) grave(s) sin corregir:\n  ${r.graves.join('\n  ')}\nCorrígelos y repite --paso=revisar. Si uno es falso, enseña ese momento al dueño en el chat; solo si él lo acepta: --con-graves --confirmado-en-chat.`;
}
