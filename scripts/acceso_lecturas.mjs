// Cada agente de estación abre solo lo que su tarea necesita. Lo llama guardian_lecturas.mjs antes de cada lectura.
//
// Pasa: lo que nombra su encargo, la línea «Lee SOLO» del pizarrón, su skill y lo que ella manda leer, los archivos de su video
// que toca su estación, lo que él mismo creó y todo lo de fuera del repositorio (sus temporales).
// Se frena: scripts internos, librería y motor enteros, otros videos, respaldos y archivos de otras estaciones.
// ¿Le falta algo de verdad? Lo pide al coordinador: cuando este se lo nombra en un mensaje, pasa.
//
// No se aplica al coordinador (que habla con el dueño), ni a quien trabaja en el sistema: su encargo dice «Tarea de sistema» o
// «Tarea de librería». Tampoco a un agente cuyo encargo no nombra ni un video ni una estación.
// Se comprobó con los 43 agentes de ocho sesiones reales antes de activarlo.
import fs from 'node:fs';
import path from 'node:path';
import { archivosLeidos } from './archivos_leidos.mjs';

const TRAMO = 120; // líneas: un tramo de librería se puede mirar; el archivo entero, no
const CABECERA = 60; // líneas: el principio de un script explica cómo se usa
const SISTEMA = /tarea de (?:sistema|librer[ií]a|motor)|no es una estaci[oó]n/i;
const JUEZ = /encargo_juez\.md/;
const SKILLS = {
  guion: ['vc-guion', 'vc-investigar', 'voz-canal'],
  estilo: ['vc-estilo', 'vc-estudio3d', 'vc-laboratorio2d', 'vc-personajes', 'vc-escenarios', 'vc-piezas3d', 'video-3d-procedural-remotion'],
  direccion: ['vc-direccion', 'voz-canal'],
  audio: ['vc-audio', 'vc-musica', 'vc-sonidos', 'voz-canal'],
  escenas: ['vc-estudio3d', 'vc-laboratorio2d', 'vc-personajes', 'vc-escenarios', 'vc-piezas3d', 'video-3d-procedural-remotion', 'vc-direccion', 'vc-render-qa', 'vc-musica', 'vc-sonidos'],
  publicacion: ['distribucion-multired', 'ffmpeg-postrender'],
  aprender: ['vc-aprender'],
};
const DELATA = { 'vc-guion': 'guion', 'vc-investigar': 'guion', 'vc-estilo': 'estilo', 'vc-direccion': 'direccion', 'vc-audio': 'audio', 'vc-estudio3d': 'escenas', 'vc-laboratorio2d': 'escenas', 'vc-piezas3d': 'escenas', 'vc-render-qa': 'escenas', 'distribucion-multired': 'publicacion', 'vc-aprender': 'aprender' };
const NOMBRES = [['guion', /gui[oó]n|investigaci[oó]n/], ['estilo', /estilo/], ['direccion', /direcci[oó]n/], ['audio', /audio|voz/], ['escenas', /escenas/], ['publicacion', /publicaci[oó]n/]];
// Dentro de su propio video. Los documentos (.md y .json de la carpeta principal) los puede ver cualquiera.
const DIBUJA = ['estilo', 'escenas'];
const PROPIO = [
  [/^(?:\.snapshots|piezas_previas|respaldo\w*)\//, [], 'es un respaldo de una versión anterior'],
  [/^muestras\//, ['estilo', 'direccion', 'escenas'], 'son las muestras de estilo'],
  [/^(?:beats|escenas|utileria|banco)\/|^(?:proyecto|banco\w*)\.js$/, DIBUJA, 'es código de las escenas'],
  [/^audio\//, ['audio', 'escenas'], 'es material de audio'],
];
const REGLAS_LIBRES = /^(?:AGENTS\.md|CLAUDE\.md|APRENDIZAJES\.md|mapa\/INDICE\.md|reglas\/(?:limites_duros\.json|API_LIBRERIA\.md|CATALOGO_ESTILOS\.md|estilos\.json|GUIA_BORRADOR_GUION\.md|ESTUDIO_3D\.md|DIRECCION_CINEMATOGRAFICA\.md))$/;

const IMAGEN = /\.(?:png|jpe?g|webp)$/i;

const leer = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
const textoDe = (c) => (typeof c === 'string' ? c : (c || []).filter((x) => x?.type === 'text').map((x) => x.text).join('\n'));

/** Lo que el coordinador (o el dueño) le ha dicho a este agente: su encargo y los mensajes posteriores. No cuenta nada más. */
export function encargoDe(transcripcion) {
  const partes = [];
  for (const l of leer(transcripcion).split('\n')) {
    if (!l.includes('"user"')) continue;
    let j; try { j = JSON.parse(l); } catch { continue; }
    if (j.type !== 'user') continue;
    const t = textoDe(j.message?.content).replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '').trim();
    if (!t || /^This session is being continued/.test(t)) continue;
    if (!partes.length || j.origin?.kind === 'coordinator' || (!j.isMeta && !j.origin)) partes.push(t);
  }
  return partes;
}

/** Lee el encargo una vez: estaciones, videos y rutas nombradas. null si a este agente no se le aplica la regla. */
export function perfilDe(partes, raiz) {
  const primero = partes[0] || '';
  if (!primero || SISTEMA.test(primero)) return null;
  const juez = JUEZ.test(primero) && primero.length < 600;
  let texto = partes.join('\n');
  // Un encargo puede estar en un archivo («lee primero su encargo completo: /tmp/…»): lo que nombra también cuenta.
  const citados = [...texto.matchAll(/[\w./~-]+\.(?:md|txt)\b/g)].map((m) => m[0]).filter((f) => (f.startsWith('/') && !f.startsWith(`${raiz}/`)) || JUEZ.test(f));
  for (const f of new Set(citados)) texto += `\n${leer(path.resolve(raiz, f)).slice(0, 60_000)}`;
  const id = /[Pp]royecto:?\s*[`«"]([\w-]+)[`»"]/.exec(primero)?.[1] || /(?:proyectos|salida)\/(?!_)([\w-]+)/.exec(texto)?.[1];
  const skills = [...new Set([...texto.matchAll(/\b(?:vc-\w+|voz-canal|distribucion-multired|ffmpeg-postrender|threejs-\w+|video-3d-procedural-remotion)\b/g)].map((m) => m[0]))];
  const dicha = [...primero.matchAll(/estaci[oó]n(?:es)?\s+(?:de\s+)?[`«"“*]*([\wáéíóú/ ]{4,30})/gi)].map((m) => m[1].toLowerCase()).join(' ');
  const estaciones = juez ? ['juez'] : NOMBRES.filter(([, re]) => re.test(dicha)).map(([e]) => e);
  if (!estaciones.length) for (const s of skills) if (DELATA[s] && !estaciones.includes(DELATA[s])) estaciones.push(DELATA[s]);
  if (!id || (!estaciones.length && !/proyectos\//.test(texto))) return null;
  const solo = /\*\*Lee SOLO:\*\*(.*)/.exec(leer(path.join(raiz, 'proyectos', id, 'PIZARRON.md')))?.[1] || '';
  return { id, estaciones: estaciones.length ? estaciones : ['escenas'], juez, skills, texto: `${texto}\n${juez ? '' : solo}` };
}

/** ¿El texto nombra este archivo, su carpeta o un patrón que lo incluye? El nombre suelto vale dentro de su video. */
function nombrado(texto, rel, propio) {
  if (texto.includes(rel)) return true;
  const partes = rel.split('/');
  for (let i = partes.length - 1; i >= 3; i -= 1) if (new RegExp(`${partes.slice(0, i).join('/').replace(/[.+]/g, '\\$&')}/(?:[\\s\`"'»,;)*]|$)`, 'm').test(texto)) return true;
  // De otro video hace falta que el encargo nombre también la carpeta: un nombre como «storyboard.md» lo tienen todos.
  if (!propio && (partes.length < 3 || !texto.includes(partes.slice(0, -1).join('/')))) return false;
  return new RegExp(`(?<![\\w-])${partes.at(-1).replace(/[.+]/g, '\\$&')}(?![\\w-])`).test(texto);
}

/** Lo que las skills de su estación mandan leer de la librería, las reglas y las bases. Los scripts que citan son para ejecutarlos. */
function mandadoPorSkills(skills, raiz) {
  return skills.map((s) => leer(path.join(raiz, '.agents', 'skills', s, 'SKILL.md'))).join('\n');
}

/** Motivo para no abrir `x` ({ archivo, modo, lineas, carpeta }), o null si puede. */
export function motivoAcceso(x, perfil, raiz, { creados = new Set() } = {}) {
  const archivo = x.archivo.replace(/\\/g, '/');
  if (!archivo.startsWith(`${raiz}/`) || creados.has(archivo)) return null;
  const rel = archivo.slice(raiz.length + 1);
  const { id, estaciones, texto } = perfil;
  const [zona, video, ...resto] = rel.split('/');
  const propio = ['proyectos', 'salida'].includes(zona) && video === id;
  if (nombrado(texto, rel, propio)) return null;
  const corto = (n) => {
    if (x.modo === 'busca' || (x.lineas !== null && x.lineas <= n)) return true;
    try { if (fs.statSync(archivo).size > n * 120) return false; } catch { return true; }
    return leer(archivo).split('\n').length <= n + 1; // un archivo pequeño entero es lo mismo que un tramo
  };
  if (perfil.juez) {
    if (propio && zona === 'salida' && resto[0] === 'piezas' && !/juicio/.test(rel)) return null;
    if (/^\.agents\/skills\/vc-piezas3d\/lecciones\//.test(rel)) return null;
    return `quien juzga las piezas mira solo su encargo y las imágenes de salida/${id}/piezas/: con más datos dejaría de juzgar a ciegas`;
  }
  const susSkills = [...new Set([...perfil.skills, ...estaciones.flatMap((e) => SKILLS[e] || [])])];
  if (REGLAS_LIBRES.test(rel)) return null;
  if (rel === '.env.local' || rel === 'package.json') return x.modo === 'busca' ? null : `búscale solo el dato que necesitas: grep -n "<palabra>" ${rel}`;
  if (zona === '.agents' && video === 'skills') return susSkills.includes(resto[0]) ? null : `la skill ${resto[0] || ''} es de otra estación`;
  if (zona === 'referencias') return null;
  // Buscar una regla concreta en UN script cuesta unas líneas y evita trabajar a ciegas cuando una compuerta falla; leerlo, no.
  if (zona === 'scripts') return !x.carpeta && corto(CABECERA) ? null : `es un script interno: se ejecuta, no se lee. Para ver cómo se usa: head -40 <script>; para entender por qué falla una compuerta, busca su mensaje en ese script: grep -n -A6 "<mensaje>" <script>`;
  if (zona === 'libreria' || zona === 'motor') {
    if (/\/GUIA\.md$|\/catalogo\w*\.json$/.test(rel) || (!x.carpeta && corto(TRAMO))) return null;
    if (mandadoPorSkills(susSkills, raiz).includes(rel)) return null;
    return `la librería no se lee entera. Usa su GUIA.md o reglas/API_LIBRERIA.md, o busca la función y abre solo ese tramo (máximo ${TRAMO} líneas): grep -n "<función>" ${rel}`;
  }
  if (zona === 'proyectos' || zona === 'salida') {
    if (!propio) {
      if (/\/GUIA\.md$/.test(rel) || (video === '_pruebas' && IMAGEN.test(rel)) || mandadoPorSkills(susSkills, raiz).includes(rel)) return null;
      if (estaciones.includes('direccion') && /\/(?:storyboard|postmortem)\.md$/.test(rel)) return null; // vc-direccion compara con los últimos videos
      if (estaciones.includes('direccion') && /\/(?:muestras\/comparacion|hoja_contacto)\.png$/.test(rel)) return null; // para no repetir el aspecto
      if (IMAGEN.test(rel)) return `es una imagen de otro video (${video || 'todos'}); no copies estilos propios mirando fotos: usa @libreria/piezas3d/index.js (libreria/piezas3d/GUIA.md) o npm run piezas:reutilizar`;
      return `es de otro video (${video || 'todos'})`;
    }
    if (zona === 'salida') return /^(?:\.snapshots|piezas_previas)\//.test(resto.join('/')) ? 'es un respaldo de una versión anterior' : null;
    const dentro = resto.join('/');
    if (/anclasPalabras\.js$/.test(dentro) && estaciones.includes('audio')) return null;
    const regla = PROPIO.find(([re]) => re.test(dentro));
    if (!regla || regla[1].some((e) => estaciones.includes(e))) return null;
    if (/^beats\//.test(dentro) && estaciones.includes('audio') && corto(TRAMO)) return null; // para saber en qué momento suena cada cosa
    return `${regla[2]}, y tu estación es «${estaciones.join(', ')}»`;
  }
  if (zona === 'reglas' || zona === 'mapa') return mandadoPorSkills(susSkills, raiz).includes(rel) || corto(TRAMO) ? null : 'no es una regla de tu estación';
  return null;
}

const HERRAMIENTAS = /^mcp__(?:filesystem|desktop-commander)__read_/;

/** Aviso para el agente si algo de lo que va a abrir no le toca; null si puede seguir. */
export function revisarAcceso(ev, raiz, { creados } = {}) {
  if (!ev.agent_id || !ev.transcript_path) return null;
  const e = ev.tool_input || {};
  const cwd = ev.cwd || raiz;
  let lecturas = [];
  if (ev.tool_name === 'Bash') lecturas = archivosLeidos(String(e.command || ''), cwd);
  else if (ev.tool_name === 'Read' || HERRAMIENTAS.test(ev.tool_name || '')) lecturas = [e.file_path, e.path, ...(e.paths || [])].filter((f) => typeof f === 'string').map((f) => ({ archivo: path.resolve(cwd, f), modo: 'lee', lineas: e.limit ?? e.length ?? e.head ?? null, carpeta: false }));
  if (!lecturas.some((x) => x.archivo.startsWith(`${raiz}/`))) return null;
  const transcripcion = /\/agent-[^/]+\.jsonl$/.test(ev.transcript_path) ? ev.transcript_path : path.join(ev.transcript_path.replace(/\.jsonl$/, ''), 'subagents', `agent-${ev.agent_id}.jsonl`);
  const perfil = perfilDe(encargoDe(transcripcion), raiz);
  if (!perfil) return null;
  const frenos = new Map();
  for (const x of lecturas) { const m = motivoAcceso(x, perfil, raiz, { creados }); if (m) frenos.set(path.relative(raiz, x.archivo) || '.', m); }
  if (!frenos.size) return null;
  const lista = [...frenos].slice(0, 4).map(([f, m]) => `- ${f}: ${m}.`).join('\n');
  return `[acceso] Esto no es de tu tarea («${perfil.estaciones.join(', ')}» de ${perfil.id}):\n${lista}${frenos.size > 4 ? `\n- y ${frenos.size - 4} archivo(s) más.` : ''}\nSigue sin ello, o repite la orden solo con lo demás. Si de verdad no puedes terminar bien sin ese archivo, no lo rodees ni lo inventes: pídeselo al coordinador diciendo para qué; cuando te lo nombre en un mensaje, podrás abrirlo.`;
}
