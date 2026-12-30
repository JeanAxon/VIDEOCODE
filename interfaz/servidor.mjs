// Interfaz web local de VIDEOCODE. Uso: npm run interfaz [-- --puerto=3456]
// Servidor pequeño, sin Vite ni dependencias: páginas estáticas, datos en JSON, archivos de salida/ y un solo canal de avisos.
// Solo escucha en esta PC y solo ejecuta los trabajos de la lista cerrada de trabajos.mjs.
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ponerEnCola, quitarDeCola } from '../scripts/cola.mjs';
import { sesionOcupadaLocal } from '../scripts/en_colab.mjs';
import { crearSnapshot } from '../scripts/snapshots.mjs';
import { crearAdministracion } from './administracion.mjs';
import { crearCapturas } from './capturas.mjs';
import { crearDatos } from './datos.mjs';
import { crearMiniaturas } from './miniaturas.mjs';
import { crearPapelera } from './papelera.mjs';
import { mover as moverDeSeccion } from './secciones.mjs';
import { crearRendimiento } from './rendimiento.mjs';
import { actualizarPizarron } from '../scripts/pizarron.mjs';
import { crearVersion } from '../scripts/versiones.mjs';
import { crearTrabajos } from './trabajos.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR_PUBLICO = path.join(RAIZ, 'interfaz', 'publico');
const DIR_FUENTES = path.join(RAIZ, 'libreria', 'fuentes');
const MAX_CUERPO = 1024 * 1024;
const MAX_CAPTURA = 20 * 1024 * 1024;
const LATIDO_MS = 25000;

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.wav': 'audio/wav', '.mp3': 'audio/mpeg',
};
/** De salida/ solo se entregan imágenes, audio y video. */
const MEDIOS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.mp4', '.webm', '.wav', '.mp3']);

const error = (mensaje, codigoHttp) => Object.assign(new Error(mensaje), { codigoHttp });

function responderJson(req, res, datos, codigo = 200) {
  const cuerpo = JSON.stringify(datos);
  const etiqueta = `"${crypto.createHash('sha1').update(cuerpo).digest('base64url')}"`;
  if (codigo === 200 && req.method === 'GET' && req.headers['if-none-match'] === etiqueta) { res.writeHead(304, { ETag: etiqueta }).end(); return; }
  res.writeHead(codigo, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache', ETag: etiqueta, 'Content-Length': Buffer.byteLength(cuerpo) });
  res.end(cuerpo);
}

/** Entrega un archivo con ETag y descarga por tramos (necesaria para avanzar en videos y audios). */
async function enviarArchivo(req, res, ruta, { fijo = false } = {}) {
  let info;
  try { info = await fs.promises.stat(ruta); } catch { throw error('Archivo no encontrado.', 404); }
  if (!info.isFile()) throw error('Archivo no encontrado.', 404);
  const cabeceras = {
    'Content-Type': TIPOS[path.extname(ruta).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': fijo ? 'public, max-age=31536000, immutable' : 'no-cache',
    'Accept-Ranges': 'bytes',
    'X-Content-Type-Options': 'nosniff',
    ETag: `"${info.size.toString(36)}-${Math.round(info.mtimeMs).toString(36)}"`,
  };
  if (req.headers['if-none-match'] === cabeceras.ETag) { res.writeHead(304, cabeceras).end(); return; }
  let inicio = 0, fin = info.size - 1, codigo = 200;
  const tramo = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (tramo && (tramo[1] || tramo[2])) {
    if (tramo[1]) { inicio = Number(tramo[1]); if (tramo[2]) fin = Math.min(Number(tramo[2]), fin); } else inicio = Math.max(0, info.size - Number(tramo[2]));
    if (inicio > fin) { res.writeHead(416, { 'Content-Range': `bytes */${info.size}` }).end(); return; }
    codigo = 206;
    cabeceras['Content-Range'] = `bytes ${inicio}-${fin}/${info.size}`;
  }
  res.writeHead(codigo, { ...cabeceras, 'Content-Length': info.size ? fin - inicio + 1 : 0 });
  if (req.method === 'HEAD' || !info.size) { res.end(); return; }
  const flujo = fs.createReadStream(ruta, { start: inicio, end: fin });
  flujo.on('error', () => res.destroy());
  res.on('close', () => flujo.destroy()); // el navegador corta a menudo al saltar en un video
  flujo.pipe(res);
}

/** Une una ruta pedida a su carpeta sin dejarla salir de ella, ni con «..» ni con enlaces simbólicos. */
function dentroDe(base, partes) {
  const ruta = path.resolve(base, ...partes);
  if (partes.some((p) => p.includes('\0') || p.includes('/') || p.includes('\\')) || !ruta.startsWith(base + path.sep)) throw error('Acceso denegado.', 403);
  try { if (!fs.realpathSync(ruta).startsWith(fs.realpathSync(base) + path.sep)) throw error('Acceso denegado.', 403); } catch (e) { throw e.codigoHttp ? e : error('Archivo no encontrado.', 404); }
  return ruta;
}

/** Cuerpo de la petición. Exigir su tipo obliga al navegador a pedir permiso si viene de otra página. */
async function leerBytes(req, tipo, maximo, aviso) {
  if (!tipo.test(req.headers['content-type'] || '')) throw error('Tipo de datos no permitido.', 415);
  const trozos = [];
  let total = 0;
  for await (const t of req) { total += t.length; if (total <= maximo) trozos.push(t); else if (total > maximo * 3) break; } // se lee un poco más para poder responder
  if (total > maximo) throw error(aviso, 413);
  return Buffer.concat(trozos);
}

async function leerCuerpo(req) {
  const bytes = await leerBytes(req, /^application\/json\b/, MAX_CUERPO, 'Demasiados datos.');
  try { return JSON.parse(bytes.toString('utf8') || '{}') || {}; } catch { throw error('JSON inválido.', 400); }
}

export async function crearServidorInterfaz({ puerto = 3456, host = '127.0.0.1', raiz = RAIZ, respaldar = (id) => crearSnapshot({ proyecto: id, etiqueta: 'interfaz', descripcion: 'Antes de guardar el guion desde la interfaz.' }) } = {}) {
  const rendimiento = crearRendimiento({ raiz });
  const administracion = crearAdministracion({ raiz });
  const capturas = crearCapturas({ raiz });
  const papelera = crearPapelera({ raiz });
  const datos = crearDatos({ raiz, rendimiento, administracion });
  const miniatura = crearMiniaturas({ raiz });
  const trabajos = crearTrabajos({ raiz, alTerminar: () => datos.olvidar() });
  const dirSalida = path.join(raiz, 'salida');
  const oyentes = new Set();
  const visible = ({ rutaPortada, hechos, ...p }) => p; // lo interno no sale a la pantalla

  const enviarMiniatura = async (req, res, origen, ancho) => {
    const lista = await miniatura(origen, ancho);
    if (!lista) throw error('No se pudo crear la miniatura.', 404);
    await enviarArchivo(req, res, lista, { fijo: true });
  };

  function avisos(req, res) {
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    const enviar = (evento, valor) => res.write(`event: ${evento}\ndata: ${JSON.stringify(valor)}\n\n`);
    enviar('inicio', trabajos.actual());
    const soltar = trabajos.escuchar(enviar);
    const latido = setInterval(() => res.write(': sigo aquí\n\n'), LATIDO_MS);
    oyentes.add(res);
    res.on('close', () => { soltar(); clearInterval(latido); oyentes.delete(res); });
  }

  async function api(req, res, [recurso, id, accion], consulta) {
    const lee = req.method === 'GET';
    if (!lee && req.method !== 'POST') throw error('Método no permitido.', 405);
    if (lee && recurso === 'avisos') return avisos(req, res);
    if (lee && recurso === 'biblioteca') return responderJson(req, res, { proyectos: (await datos.biblioteca()).map(visible) });
    if (lee && recurso === 'colab') return responderJson(req, res, { ocupado: sesionOcupadaLocal() });
    if (lee && recurso === 'rendimiento') {
      const proyectos = (await datos.biblioteca()).filter((p) => !p.esIdea);
      const { reels, archivos, reporte } = rendimiento.calcular(proyectos);
      return responderJson(req, res, { reels, archivos, reporte, capturas: { ...capturas.pendientes(proyectos.map((p) => p.id)), cuantas: capturas.cuantas(proyectos.map((p) => p.id)) } });
    }
    if (lee && recurso === 'papelera') return responderJson(req, res, { papelera: papelera.lista(), espacio: await papelera.espacio((await datos.biblioteca()).map((p) => p.id)) });
    if (lee && recurso === 'proyecto' && id && !accion) {
      const d = await datos.detalle(id); const ficha = visible(d.ficha); return responderJson(req, res, { ...d, ficha, capturas: capturas.listar(ficha.id) });
    }
    if (!lee && recurso === 'proyecto' && accion === 'capturas') {
      const video = datos.rutas(id).id;
      const imagen = await leerBytes(req, /^image\/(png|jpeg|webp)$/, MAX_CAPTURA, 'Esa imagen pesa más de 20 MB.');
      const hecho = capturas.agregar(video, imagen, { nombre: consulta.get('nombre') || '', dia: consulta.get('dia') || '' });
      return responderJson(req, res, { ...hecho, capturas: capturas.listar(video) });
    }
    if (!lee) {
      const cuerpo = await leerCuerpo(req);
      if (recurso === 'proyecto' && accion === 'guion') {
        if (trabajos.enMarcha() && trabajos.actual().proyecto === id) throw error('Hay un trabajo en marcha con este video. Guarda cuando termine.', 409);
        return responderJson(req, res, { guion: datos.guardarGuion(id, cuerpo, respaldar) });
      }
      if (recurso === 'proyecto' && accion === 'fecha') {
        administracion.ponerFecha(datos.rutas(id).id, cuerpo.fecha ?? null);
        datos.olvidar();
        return responderJson(req, res, { ok: true });
      }
      if (recurso === 'proyecto' && accion === 'version') {
        const video = datos.rutas(id).id;
        if (trabajos.enMarcha() && trabajos.actual().proyecto === video) throw error('Se está terminando ahora. Espera o detenlo.', 409);
        let nuevo;
        try { nuevo = crearVersion(video, { nota: String(cuerpo.nota || '').slice(0, 4000), raiz }); } catch (e) { throw error(e.message, 400); } finally { datos.olvidar(); }
        try { actualizarPizarron(nuevo, { raiz, silencioso: true }); } catch (e) { console.error(`[interfaz] ${nuevo}: ${e.message}`); }
        return responderJson(req, res, { id: nuevo });
      }
      // Única puerta para cambiar videos de sección: { ids, destino, dia }. Los que no pueden se quedan y se dice por qué.
      if (recurso === 'secciones' && id === 'mover') {
        datos.olvidar();
        const pedidos = new Set(Array.isArray(cuerpo.ids) ? cuerpo.ids : []);
        const videos = (await datos.biblioteca()).filter((p) => pedidos.has(p.id));
        if (!videos.length || videos.length !== pedidos.size) throw error('Alguno de esos videos ya no existe. Recarga la página.', 400);
        const movidos = [];
        const rechazados = [];
        try {
          for (const v of videos) {
            try {
              if (trabajos.enMarcha() && trabajos.actual().proyecto === v.id) throw error('Se está terminando ahora. Espera o detenlo.', 409);
              if (await moverDeSeccion({ ...v.hechos, id: v.id, fase: v.fase, destinos: v.destinos }, cuerpo.destino, { dia: cuerpo.dia, raiz })) movidos.push(v.id);
            } catch (e) { rechazados.push({ id: v.id, titulo: v.titulo, motivo: e.codigoHttp ? e.message : 'No se pudo mover.' }); if (!e.codigoHttp) console.error(`[interfaz] ${v.id}:`, e); }
          }
        } finally { datos.olvidar(); }
        return responderJson(req, res, { movidos, rechazados });
      }
      // La cola: { ids, puesto } la ordena o añade; { ids } la quita. Es la misma que usan los agentes.
      if (recurso === 'cola' && ['poner', 'quitar'].includes(id)) {
        const ids = (Array.isArray(cuerpo.ids) ? cuerpo.ids : []).map((x) => datos.rutas(x).id);
        if (!ids.length) throw error('No hay ningún video elegido.', 400);
        try { if (id === 'poner') ponerEnCola(ids, { puesto: cuerpo.puesto ?? null, raiz }); else quitarDeCola(ids, raiz); } catch (e) { throw error(e.message, 400); }
        datos.olvidar();
        return responderJson(req, res, { ok: true });
      }
      if (recurso === 'papelera' && id === 'tirar') {
        const todos = await datos.biblioteca();
        const pedidos = Array.isArray(cuerpo.ids) ? cuerpo.ids : [];
        const videos = todos.filter((p) => pedidos.includes(p.id));
        if (!videos.length || videos.length !== new Set(pedidos).size) throw error('Alguno de esos videos ya no existe. Recarga la página.', 400);
        if (trabajos.enMarcha() && pedidos.includes(trabajos.actual().proyecto)) throw error('Uno de esos videos se está terminando ahora. Espera o detenlo.', 409);
        try { return responderJson(req, res, await papelera.tirar(videos, (p) => todos.find((x) => x.id === p)?.titulo)); } finally { datos.olvidar(); }
      }
      if (recurso === 'papelera' && id === 'recuperar') { papelera.recuperar(String(cuerpo.clave || '')); datos.olvidar(); return responderJson(req, res, { ok: true }); }
      if (recurso === 'papelera' && id === 'borrar') { await papelera.borrar(cuerpo.claves); return responderJson(req, res, { ok: true }); }
      if (recurso === 'proyecto' && accion === 'mover-captura') {
        capturas.mover(datos.rutas(id).id, String(cuerpo.nombre || ''), datos.rutas(cuerpo.destino).id);
        return responderJson(req, res, { ok: true });
      }
      if (recurso === 'proyecto' && accion === 'quitar-captura') {
        const video = datos.rutas(id).id;
        capturas.quitar(video, String(cuerpo.nombre || ''));
        return responderJson(req, res, { capturas: capturas.listar(video) });
      }
      if (recurso === 'trabajos' && id === 'lanzar') return responderJson(req, res, trabajos.lanzar(cuerpo.clave, cuerpo.proyecto ? datos.rutas(cuerpo.proyecto).id : null));
      if (recurso === 'trabajos' && id === 'detener') { trabajos.detener(); return responderJson(req, res, { ok: true }); }
      if (recurso === 'rendimiento' && id === 'enlazar') {
        if (cuerpo.olvidar === true) rendimiento.olvidar(String(cuerpo.clave || ''));
        else rendimiento.enlazar(String(cuerpo.clave || ''), cuerpo.proyecto || null, await datos.biblioteca());
        datos.olvidar();
        return responderJson(req, res, { ok: true });
      }
    }
    throw error('No existe esa dirección.', 404);
  }

  async function atender(req, res) {
    const direccion = new URL(req.url, 'http://local');
    const partes = direccion.pathname.split('/').filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch { throw error('Dirección inválida.', 400); } });
    const [zona, ...resto] = partes;
    if (zona === 'api') return api(req, res, resto, direccion.searchParams);
    if (req.method !== 'GET' && req.method !== 'HEAD') throw error('Método no permitido.', 405);
    if (!zona) return enviarArchivo(req, res, path.join(DIR_PUBLICO, 'index.html'));
    if (zona === 'panel' || zona === 'estudio') { res.writeHead(302, { Location: '/' }).end(); return undefined; } // direcciones de las interfaces retiradas
    if (zona === 'publico') return enviarArchivo(req, res, dentroDe(DIR_PUBLICO, resto));
    if (zona === 'fuentes') return enviarArchivo(req, res, dentroDe(DIR_FUENTES, resto), { fijo: true });
    if (zona === 'captura') {
      const [video, ...nombre] = resto;
      const ruta = dentroDe(capturas.carpeta(datos.rutas(video).id), nombre);
      if (!/^image\//.test(TIPOS[path.extname(ruta).toLowerCase()] || '') || /\.svg$/i.test(ruta)) throw error('Tipo de archivo no permitido.', 403);
      return enviarArchivo(req, res, ruta);
    }
    if (zona === 'portada') {
      const origen = await datos.rutaPortada(resto.join('/'));
      if (!origen) throw error('Este video aún no tiene imagen.', 404);
      return enviarMiniatura(req, res, origen, 360);
    }
    if (zona === 'salida' || zona === 'mini') {
      const ruta = dentroDe(dirSalida, resto);
      if (!MEDIOS.has(path.extname(ruta).toLowerCase())) throw error('Tipo de archivo no permitido.', 403);
      return zona === 'mini' ? enviarMiniatura(req, res, ruta, 360) : enviarArchivo(req, res, ruta);
    }
    throw error('No existe esa dirección.', 404);
  }

  const servidorHttp = http.createServer(async (req, res) => {
    try {
      // Una página de internet no debe poder usar esta interfaz a través del navegador del dueño.
      const propios = [`127.0.0.1:${puertoReal}`, `localhost:${puertoReal}`];
      if (!propios.includes(req.headers.host)) throw error('Dirección no permitida.', 403);
      if (req.headers.origin && !propios.some((p) => req.headers.origin === `http://${p}`)) throw error('Origen no permitido.', 403);
      await atender(req, res);
    } catch (e) {
      if (!e.codigoHttp) console.error(`[interfaz] ${req.method} ${req.url}: ${e.stack}`);
      if (res.headersSent) res.destroy(); else responderJson(req, res, { error: e.message }, e.codigoHttp || 500);
    }
  });

  let puertoReal = puerto;
  await new Promise((bien, mal) => { servidorHttp.once('error', mal); servidorHttp.listen(puerto, host, bien); });
  puertoReal = servidorHttp.address().port;

  return {
    url: `http://${host}:${puertoReal}`,
    trabajos,
    async cerrar() {
      trabajos.detener();
      for (const o of oyentes) o.end();
      servidorHttp.closeAllConnections();
      await new Promise((r) => { servidorHttp.close(r); });
    },
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const pedido = process.argv.find((a) => a.startsWith('--puerto='))?.slice(9) || process.env.PORT || '3456';
  try {
    const instancia = await crearServidorInterfaz({ puerto: Number(pedido) });
    console.log(`\n  VIDEOCODE está en ${instancia.url}\n  Para cerrarla: Ctrl + C\n`);
    let cerrando = false;
    const salir = async () => {
      if (cerrando) return;
      cerrando = true;
      if (instancia.trabajos.enMarcha()) console.log('  Deteniendo el trabajo en marcha…');
      await instancia.cerrar();
      while (instancia.trabajos.enMarcha()) await new Promise((r) => { setTimeout(r, 200); });
      process.exit(0);
    };
    process.on('SIGINT', salir);
    process.on('SIGTERM', salir);
  } catch (e) {
    console.error(e.code === 'EADDRINUSE' ? `El puerto ${pedido} ya está en uso: quizá la interfaz ya está abierta en http://127.0.0.1:${pedido}` : `No se pudo abrir la interfaz: ${e.message}`);
    process.exit(1);
  }
}
