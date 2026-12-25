// Capturas de rendimiento que el dueño añade a cada video. Van a proyectos/<id>/rendimiento/, donde las busca
// scripts/rendimiento.mjs. Git las ignora porque muestran ingresos.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { leerJsonOpcional } from '../scripts/nucleo_proyectos.mjs';
import { diaCaptura, diaDelNombre } from '../scripts/rendimiento.mjs';

const ES_CAPTURA = /\.(png|jpe?g|webp)$/i;
const error = (mensaje, codigoHttp = 400) => Object.assign(new Error(mensaje), { codigoHttp });
const huella = (datos) => crypto.createHash('sha1').update(datos).digest('hex').slice(0, 16);

/** Tipo real según los primeros bytes: el nombre y lo que diga el navegador no bastan. */
function extension(b) {
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return '.png';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return '.jpg';
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return '.webp';
  return null;
}

export function crearCapturas({ raiz }) {
  const carpeta = (id) => path.join(raiz, 'proyectos', id, 'rendimiento');
  const nombres = (id) => { try { return fs.readdirSync(carpeta(id)).filter((n) => ES_CAPTURA.test(n)); } catch { return []; } };
  const datosDe = (id) => leerJsonOpcional(path.join(carpeta(id), 'datos.json'));

  /** Capturas del video, de la más reciente a la más antigua, y la última lectura que hizo Claude. */
  function listar(id) {
    const datos = datosDe(id);
    const leidas = new Set((datos?.capturasLeidas || []).map((c) => c.archivo));
    const lista = nombres(id).map((nombre) => ({ nombre, dia: diaCaptura(path.join(carpeta(id), nombre)), leida: leidas.has(nombre), url: `/captura/${encodeURIComponent(id)}/${encodeURIComponent(nombre)}` }));
    lista.sort((a, b) => b.dia.localeCompare(a.dia) || a.nombre.localeCompare(b.nombre, 'es', { numeric: true }));
    const ultima = datos?.lecturas?.at(-1);
    return { lista, lectura: ultima ? { dia: ultima.fecha, vistas: ultima.vistas ?? null, retencion: ultima.retencionPct ?? null, caida: ultima.mayorCaidaSeg ?? null } : null };
  }

  /** Guarda una imagen. El día va en el nombre porque de él sale cuántos días llevaba publicado el video. */
  function agregar(id, imagen, { nombre = '', dia = '' }) {
    const ext = extension(imagen);
    if (!ext) throw error('Solo se pueden añadir imágenes PNG, JPG o WebP.', 415);
    const h = huella(imagen);
    const repetida = (datosDe(id)?.capturasLeidas || []).some((c) => c.huella === h) || nombres(id).some((n) => huella(fs.readFileSync(path.join(carpeta(id), n))) === h);
    if (repetida) return { nueva: false };
    const fecha = diaDelNombre(nombre) || (/^\d{4}-\d{2}-\d{2}$/.test(dia) ? dia : new Date().toLocaleDateString('sv'));
    fs.mkdirSync(carpeta(id), { recursive: true });
    const archivo = `captura_${fecha}_${h}${ext}`;
    fs.writeFileSync(path.join(carpeta(id), archivo), imagen, { flag: 'wx' });
    return { nueva: true, archivo };
  }

  /** Quita una captura sin borrarla: pasa a salida/_capturas_quitadas/. */
  function quitar(id, nombre) {
    if (!nombres(id).includes(nombre)) throw error('Esa captura ya no está.', 404);
    const destino = path.join(raiz, 'salida', '_capturas_quitadas', id);
    fs.mkdirSync(destino, { recursive: true });
    fs.renameSync(path.join(carpeta(id), nombre), path.join(destino, `${Date.now()}_${nombre}`));
  }

  /** Pasa una captura al video correcto; si allí ya está la misma, solo se quita de aquí. */
  function mover(id, nombre, destino) {
    if (!nombres(id).includes(nombre)) throw error('Esa captura ya no está.', 404);
    if (id === destino) return;
    if (nombres(destino).includes(nombre)) { quitar(id, nombre); return; }
    fs.mkdirSync(carpeta(destino), { recursive: true });
    fs.renameSync(path.join(carpeta(id), nombre), path.join(carpeta(destino), nombre));
  }

  const cuantas = (ids) => Object.fromEntries(ids.map((id) => [id, nombres(id).length]).filter(([, n]) => n));

  /** Cuántas capturas faltan por leer y de qué videos. */
  function pendientes(ids) {
    const videos = ids.map((id) => {
      const todas = nombres(id);
      if (!todas.length) return null;
      const leidas = new Set((datosDe(id)?.capturasLeidas || []).map((c) => c.archivo));
      return { id, n: todas.filter((n) => !leidas.has(n)).length };
    }).filter((v) => v?.n);
    return { total: videos.reduce((t, v) => t + v.n, 0), videos: videos.map((v) => v.id) };
  }

  return { listar, agregar, quitar, mover, cuantas, pendientes, carpeta };
}
