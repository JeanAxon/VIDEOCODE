// Rendimiento publicado: lee los CSV de «Reportes de rendimiento/» y los cruza con los proyectos.
import fs from 'node:fs';
import path from 'node:path';
import { leerJsonOpcional } from '../scripts/nucleo_proyectos.mjs';
import { listarRendimiento } from '../scripts/aprendizajes.mjs';
import { leerRegistro } from '../scripts/registro_canal.mjs';

/** Lector CSV completo: admite comas, comillas dobles y saltos de línea dentro de un campo. */
export function leerCsv(texto) {
  const filas = [];
  let fila = [], campo = '', entreComillas = false;
  const t = texto.replace(/^\uFEFF/, '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (entreComillas) {
      if (c === '"' && t[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') entreComillas = false;
      else campo += c;
    } else if (c === '"') entreComillas = true;
    else if (c === ',') { fila.push(campo); campo = ''; }
    else if (c === '\n') { fila.push(campo); filas.push(fila); fila = []; campo = ''; }
    else if (c !== '\r') campo += c;
  }
  if (campo || fila.length) { fila.push(campo); filas.push(fila); }
  return filas;
}

const COLUMNAS = {
  titulo: /^t[ií]tulo/i, publicacionId: /identificador de la publicaci/i, enlace: /^enlace/i, hora: /hora de publicaci/i,
  duracionSeg: /^duraci[oó]n/i, visualizaciones: /^visualizaciones/i, espectadores: /^espectadores/i, segPromedio: /segundos en promedio/i,
  interacciones: /^interacciones/i, comentarios: /^comentarios$/i, compartidos: /se comparti/i, guardados: /se guard/i,
  seguidores: /seguimientos netos/i, ingresos: /^ingresos/i, monetizacion: /^monetizaci/i,
};
const TEXTO = new Set(['titulo', 'publicacionId', 'enlace', 'hora']);

/** «12/24/2026 06:46» → «2026-12-24» */
function fechaIso(t) {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(t || '');
  return m ? `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}` : '';
}

function leerReels(carpeta) {
  let archivos = [];
  try { archivos = fs.readdirSync(carpeta).filter((f) => /resumen.*\.csv$/i.test(f)); } catch { return { reels: [], archivos: [] }; }
  // Del más nuevo al más antiguo: si un reel sale en varios reportes, vale el último.
  archivos = archivos.map((f) => ({ f, m: fs.statSync(path.join(carpeta, f)).mtimeMs })).sort((a, b) => b.m - a.m).map((x) => x.f);
  const porClave = new Map();
  for (const f of archivos) {
    const [cabecera, ...filas] = leerCsv(fs.readFileSync(path.join(carpeta, f), 'utf8'));
    if (!cabecera) continue;
    const indice = Object.fromEntries(Object.entries(COLUMNAS).map(([k, re]) => [k, cabecera.findIndex((c) => re.test(c.trim()))]));
    for (const fila of filas) {
      const r = {};
      for (const [k, i] of Object.entries(indice)) r[k] = TEXTO.has(k) ? (fila[i] || '').trim() : Number.parseFloat(fila[i]) || 0;
      if (!r.titulo) continue;
      const clave = r.publicacionId || r.enlace || r.titulo;
      if (porClave.has(clave)) continue;
      r.clave = clave;
      r.nombre = r.titulo.split('#')[0].replace(/\s+/g, ' ').replace(/^"+|"+$/g, '').trim() || r.titulo;
      r.fecha = fechaIso(r.hora);
      r.dinero = r.ingresos || r.monetizacion;
      porClave.set(clave, r);
    }
  }
  return { reels: [...porClave.values()], archivos };
}

export function crearRendimiento({ raiz }) {
  const carpeta = path.join(raiz, 'Reportes de rendimiento');
  const rutaEnlaces = path.join(raiz, 'salida', '_rendimientos_enlaces.json');
  let cache = { firma: '', valor: null };
  let automatico = { firma: '', proyectoDe: null }; // lo lento: comparar cada reel con todos los guiones

  const firma = () => {
    const partes = [];
    try { for (const f of fs.readdirSync(carpeta)) partes.push(f, fs.statSync(path.join(carpeta, f)).mtimeMs); } catch { /* sin reportes */ }
    try { partes.push(fs.statSync(path.join(raiz, 'reglas', 'publicaciones_proyecto.json')).mtimeMs); } catch { /* sin correcciones */ }
    partes.push(JSON.stringify(leerRegistro(raiz).publicados)); // ayuda a distinguir dos versiones del mismo video
    return partes.join('|');
  };
  const enlazados = () => leerJsonOpcional(rutaEnlaces)?.publicaciones || {};

  /**
   * El video de cada reel lo decide scripts/aprendizajes.mjs, igual que en el resto del sistema: aquí no se adivina.
   * @param {{id:string,titulo:string}[]} proyectos
   */
  function calcular(proyectos) {
    const f = `${firma()}#${proyectos.map((p) => `${p.id}:${p.titulo}:${p.duracionSeg}:${p.videoMs}`).sort().join('|')}`;
    const enlazadosAMano = enlazados();
    const completa = `${f}#${JSON.stringify(enlazadosAMano)}`;
    if (cache.firma === completa) return cache.valor;
    const { reels, archivos } = leerReels(carpeta);
    const existentes = new Set(proyectos.map((p) => p.id));
    if (automatico.firma !== f) automatico = { firma: f, proyectoDe: new Map(listarRendimiento(raiz, { enlazados: false }).filas.map((x) => [x.idPublicacion, x.proyecto])) };
    const videoDe = (clave) => { const id = clave in enlazadosAMano ? enlazadosAMano[clave] : automatico.proyectoDe.get(clave); return existentes.has(id) ? id : null; };
    const lista = reels.map((r) => ({ ...r, proyecto: videoDe(r.clave), manual: r.clave in enlazadosAMano, eliminado: Boolean(enlazadosAMano[r.clave]) && !existentes.has(enlazadosAMano[r.clave]) }));
    // Si un video se publicó varias veces, lo representa su reel más visto.
    const porProyecto = new Map();
    for (const r of lista) if (r.proyecto && !(porProyecto.get(r.proyecto)?.visualizaciones >= r.visualizaciones)) porProyecto.set(r.proyecto, r);
    cache = { firma: completa, valor: { porProyecto, archivos, reels: lista, reporte: Math.max(0, ...archivos.map((a) => fs.statSync(path.join(carpeta, a)).mtimeMs)) } };
    return cache.valor;
  }

  function escribir(publicaciones) {
    const tmp = `${rutaEnlaces}.${process.pid}`;
    fs.mkdirSync(path.dirname(rutaEnlaces), { recursive: true });
    fs.writeFileSync(tmp, JSON.stringify({ ...leerJsonOpcional(rutaEnlaces), version: 'enlaces/2', actualizadoEn: new Date().toISOString(), publicaciones }, null, 2));
    fs.renameSync(tmp, rutaEnlaces);
  }

  /** Enlaza a mano un reel con un proyecto (o lo deja sin proyecto si `proyecto` es null). */
  function enlazar(clave, proyecto, proyectos) {
    if (!calcular(proyectos).reels.some((r) => r.clave === clave)) throw Object.assign(new Error('Ese reel ya no está en los reportes.'), { codigoHttp: 404 });
    if (proyecto && !proyectos.some((p) => p.id === proyecto)) throw Object.assign(new Error(`No existe el proyecto «${proyecto}».`), { codigoHttp: 404 });
    escribir({ ...enlazados(), [clave]: proyecto || null });
  }

  /** Quita lo que el dueño decidió sobre un reel: vuelve a estar por verificar. */
  function olvidar(clave) {
    const resto = { ...enlazados() };
    delete resto[clave];
    escribir(resto);
  }

  return { calcular, enlazar, olvidar };
}
