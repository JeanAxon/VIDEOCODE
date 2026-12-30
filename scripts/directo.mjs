// Modo directo (skill vc-directo): un video 3D con código propio, hecho por un solo agente en un chat nuevo.
//
//   npm run directo -- --proyecto=<id> --paso=nuevo                    carpeta, base de personajes y archivos a escribir
//   npm run directo -- --proyecto=<id> --paso=plan                     guion, plan.json y fuentes: dice qué corregir y escribe direccion_flash.md e investigacion.md (lo repite --paso=voz)
//   npm run directo -- --proyecto=<id> --paso=motor                    en otra versión de un video: pone el motor de hoy y su storyboard
//   npm run directo -- --proyecto=<id> --paso=storyboard               storyboard.json: qué pasa en cada plano; lo revisa y escribe storyboard_flash.md (--revisado="<qué cambió el revisor>")
//   npm run directo -- --proyecto=<id> --paso=montar                   planos.json (órdenes cortas) → escenas.js e historia.json, en la PC y sin navegador
//   npm run directo -- --proyecto=<id> --paso=inventario               lo que ya existe para este guion, en una lista corta y una hoja numerada
//   npm run directo -- --proyecto=<id> --paso=inventario --usar=3,7,12 copia esas y deja sus import en motor/escenas.js
//   npm run directo -- --proyecto=<id> --paso=piezas --buscar=cama,cocina   buscar algo suelto, 3D o 2D, con foto y medidas
//   npm run directo -- --proyecto=<id> --paso=piezas --usar=<video>/<archivo>[,...]   las copia al video y da su import
//                                                       (--familia=mesa: todas sus variantes · --todas: también las defectuosas)
//   npm run directo -- --proyecto=<id> --paso=lecciones --sobre=tela    reglas cortas antes de dibujar algo nuevo (y --paso=leccion: directo_lecciones.mjs)
//   npm run directo -- --proyecto=<id> --paso=banco [--pieza=<archivo.js>#<crearAlgo>,...]   hoja de prueba de las piezas nuevas de ese video, de cualquier modo
//   npm run directo -- --proyecto=<id> --paso=guardar                  suma al catálogo las piezas nuevas o cambiadas de ese video (de cualquier modo); --solo=<archivo.js> guarda solo ese
//   npm run directo -- --proyecto=<id> --paso=aprobar --confirmado-en-chat   el dueño aprobó el video: sus piezas pasan a recomendadas; --solo=<archivo.js> solo las de ese
//   npm run directo -- --proyecto=piezas_directo --paso=aprobar --todo --confirmado-en-chat   el dueño aprobó toda la biblioteca: lo que esté sin revisar queda aprobado
//   npm run directo -- --proyecto=<id> --paso=marcar --pieza=<video>/<archivo>#<nombre> [--motivo="..."]   defectuosa; sin motivo, se le quita
//   npm run directo -- --proyecto=directo_banco --paso=catalogo        vuelve a retratar todas las piezas de todos los videos, sin quitar ninguna
//   npm run directo -- --proyecto=directo_banco --paso=catalogo2d      vuelve a retratar lo 2D de la librería (si se le añadió algo)
//   npm run directo -- --proyecto=<id> --paso=voz                      guion, voz, mezcla y tiempo de cada palabra
//   npm run directo -- --proyecto=<id> --paso=historia                 historia.json contra la voz, sin navegador
//   npm run directo -- --proyecto=<id> --paso=bocetos                  hasta 8 fotos de los planos clave, antes de animar
//   npm run directo -- --proyecto=<id> --paso=fotos [--fotos="..."]    monta la escena y saca las fotos
//   npm run directo -- --proyecto=<id> --paso=revisar                  lo prometido en historia.json, cabezas cortadas, cruces, congelados y encuadres repetidos
//   npm run directo -- --proyecto=<id> --paso=video                    dibuja los planos que cambiaron, une, mezcla y nota de estética
//                                                       (--todo: todos · --planos=3,7: esos aunque no cambien)
//                                                       (en --paso=nuevo, --prueba: video de prueba, fuera del plan; ver pruebas.mjs)
//                                                       no empieza sin una revisión al día y sin avisos graves (directo_graves.mjs)
//   npm run directo -- --proyecto=<id> --paso=medir                    tiempo y tokens de los chats que hicieron este video; queda en medicion.json
//   npm run directo -- --proyecto=piezas_directo --paso=pulir           lo hecho deprisa en todos los videos, por orden de uso, para rehacerlo bien en otra sesión
//
// --esperar-cola se pasa a las órdenes que van a Colab. No pide permisos ni cambia guardianes: eso lo decide el dueño.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { avisosPausas, leerPausas } from './pausas_voz.mjs';
import { RAIZ_REPO as RAIZ, leerJsonEstricto, leerJsonOpcional, vozDeProyecto } from './nucleo_proyectos.mjs';
import { inventario, reutilizar } from './modo_rapido.mjs';
import { musicaDirecto, sonidosDirecto } from './directo_musica.mjs';
import { PISTA_MISTERIO } from './musica_misterio.mjs';
import { CARPETA, aprobar, aprobarTodo, buscar, claveDe, deFamilia, escalas, escribirCatalogo, leerCatalogo, marcar, porGuardar, sinTildes, sumar, sumar2d } from './directo_catalogo.mjs';
import { ARCHIVO, anotar, deLaSkill, elegir, escribir, leer, texto } from './directo_lecciones.mjs';
import { decirPulir } from './directo_pulir.mjs';
import { corto, deLibreria, informe, leerSinonimos, ponerImport, proponer } from './directo_inventario.mjs';
import { leerConsumo, costo } from './informe_gasto.mjs';
import { leerVoz, vozEstimada, ordenesDe, pasoHistoria } from './directo_historia.mjs';
import { enColab, entornoVozLocal } from './equipo_local.mjs';
import { comprobarEscenas } from './directo_escenas.mjs';
import { ANIMALES, LISTOS, pasoMontar } from './directo_montar.mjs';
import { anotarRevision, anotarVideo, huellaVideo, motivoFreno, separarAvisos } from './directo_graves.mjs';
import { ARCHIVO_PRUEBA, esPrueba, marcarPrueba } from './pruebas.mjs';
import { decirAlDia } from './datos_al_dia.mjs';
import { CAUSAS, calcularLazo, cupoLazo, motivoPrediccion, predecir, tiposLibres } from './lazo.mjs';
import { textoLecciones } from './lecciones_guion.mjs';
import { EJEMPLO_PLAN, auditarGuion3d, comprobarEnlaces, elegirMomentos, hacerDireccion, hacerFuentes, reglasPlan, revisarFuentes, revisarPlan, ultimasIdeas } from './plan_flash.mjs';
import { leerVersion } from './versiones.mjs';
import { ARCHIVO as STORYBOARD, EJEMPLO as EJEMPLO_STORYBOARD, REVISION, leerStoryboard, reglasStoryboard, revisarStoryboard, tablaStoryboard } from './directo_storyboard.mjs';
import { filas } from '../.agents/skills/vc-directo/base/web/historia.js';
import { PEDIR_ENCAJE, decidirEncaje, decirReceta, elegirReceta, guiaEncaje, textoReceta } from './recetas_gancho.mjs';

const op = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.join('=') || true]; }));
const id = String(op.proyecto || '');
if (!/^[\w-]+$/.test(id) || !op.paso) { console.error('Uso: npm run directo -- --proyecto=<id> --paso=nuevo|motor|plan|storyboard|inventario|piezas|lecciones|banco|leccion|voz|historia|bocetos|revisar|fotos|video|guardar|aprobar|marcar|medir|pulir'); process.exit(1); }
const carpeta = path.join(RAIZ, 'proyectos', id);
const salida = path.join(RAIZ, 'salida', id);
const BASE = path.join(RAIZ, '.agents', 'skills', 'vc-directo', 'base');
// --donde-haya se conserva por las guías: cada orden de dibujo ya toma sola la primera gráfica libre (en_colab.mjs).
const cola = op['esperar-cola'] || op['donde-haya'] ? ['--esperar-cola'] : [];

function correr(script, ...args) {
  const r = spawnSync(process.execPath, [path.join('scripts', script), ...args], { cwd: RAIZ, stdio: 'inherit', env: op['en-pc'] ? entornoVozLocal() : process.env });
  if (r.status !== 0) { console.error(`[directo] Se detuvo en ${script}. El motivo está arriba.`); process.exit(r.status || 1); }
}

/** Script propio del video: en Colab, salvo que el dueño ya haya dado permiso para la PC. */
const propio = (archivo, ...args) => correr('en_colab.mjs', `--proyecto=${id}`, ...cola, '--', 'node', `proyectos/${id}/motor/${archivo}`, ...args);
// --en-pc solo cambia dónde se lanzan las órdenes: abrir el navegador allí sigue exigiendo el permiso del dueño.
const enLaPc = () => Boolean(op['en-pc']);
/** Antes de gastar Colab o la gráfica: lo que con seguridad haría fallar la página. */
function frenarErrores() {
  const mal = comprobarEscenas(carpeta);
  if (mal.length) { console.error(`[escenas] ${mal.length} error(es) en proyectos/${id}/motor/escenas.js; corrígelos antes de dibujar:\n  ${mal.join('\n  ')}`); process.exit(1); }
}

function escribirGuion() {
  const d = leerJsonEstricto(path.join(carpeta, 'directo.json'), 'directo.json');
  if (!Array.isArray(d.partes) || !d.partes.length) throw new Error('directo.json necesita "partes": [{ "texto", "pausa", "sfx" }]');
  d.partes = d.partes.map((p) => ({ ...p, ...leerPausas(p.texto) }));
  const previo = leerJsonOpcional(path.join(carpeta, 'guion.json'));
  const perfilVoz = d.voz || vozDeProyecto(previo);
  const voz = `libreria/audio/voces/${perfilVoz}`;
  const cortas = d.partes.flatMap((p, i) => String(p.texto).split(/[.!?…]+/).map((f) => f.trim()).filter((f) => f && f.split(/\s+/).length < 7).map((f) => `parte ${i + 1}: «${f}»`));
  if (cortas.length) console.log(`Aviso: frases de menos de 7 palabras; la voz las dice planas. Complétalas o únelas:\n  ${cortas.join('\n  ')}`);
  const guion = {
    perfil: 'stupy_doo', estilo: 'estudio3d',
    voz: { motor: 'qwen3tts', sintetizarPorFrase: false, recortarSilencio: true, semilla: 'auto', velocidadVoz: 1, modelo: 'Qwen/Qwen3-TTS-12Hz-0.6B-Base', referenciaWav: `${voz}.wav`, referenciaJson: `${voz}.json`, textoReferencia: null, idioma: 'es', perfil: perfilVoz, nivelarRitmoPorBeat: false },
    musica: musicaDirecto(d, previo),
    beats: d.partes.map((p, i) => ({
      id: `beat_${String(i + 1).padStart(2, '0')}`, titularSugerido: d.titulo || id, texto: p.texto, ...(p.pausas ? { pausas: p.pausas } : {}), pausaPreSeg: 0, pausaPostSeg: p.pausa ?? 0.15,
      sfx: (p.sfx || []).map(([nombre, enSeg, volumenDb = -14]) => ({ nombre, enSeg, volumenDb, clase: 'ui', sinRotar: true })),
    })),
  };
  for (const a of avisosPausas(guion.beats)) console.log(`Aviso · pausas: ${a}`);
  fs.writeFileSync(path.join(carpeta, 'guion.json'), `${JSON.stringify(guion, null, 2)}\n`);
  const rutaSonidos = path.join(carpeta, 'sonidos.json');
  fs.writeFileSync(rutaSonidos, `${JSON.stringify(sonidosDirecto(d, leerJsonOpcional(rutaSonidos)), null, 2)}\n`);
  return guion;
}

const rutaPlan = path.join(carpeta, 'plan.json');
/** Los videos empezados antes de existir la planeación, y las pruebas, siguen sin ella. */
const conPlan = () => fs.existsSync(rutaPlan) && !esPrueba(id);

/** La predicción se anota una vez, con el guion ya en orden y antes de saber resultados. Con el grupo lleno no se frena el video. */
function anotarPrediccion(plan) {
  if (!motivoPrediccion(id)) return null;
  if (!cupoLazo().libres) { console.log('[plan] Aviso para el dueño: el grupo de medición está lleno, así que este video no lleva predicción. Faltan capturas de los publicados.'); return null; }
  const p = plan.prediccion || {};
  try { predecir({ id, tipo: p.tipo, retencionPct: p.retencionPct, causa: p.causa, cambio: p.cambio }); } catch (e) {
    if (/ya tiene resultados/.test(e.message)) return null;
    return `"prediccion" en plan.json: {"tipo": "${tiposLibres().join('|')}", "retencionPct": 1 a 100, "causa": "${CAUSAS.join('|')}", "cambio": "lo único que prueba este video"}. ${e.message}`;
  }
  return null;
}

/** Corrección del guion sin preguntar a nadie: true si se puede grabar la voz. */
async function pasoPlan() {
  const d = leerJsonEstricto(path.join(carpeta, 'directo.json'), 'directo.json');
  const textos = (d.partes || []).map((p) => leerPausas(p.texto).texto);
  if (!textos.length) throw new Error('directo.json necesita "partes": [{ "texto" }]');
  const plan = leerJsonEstricto(rutaPlan, 'plan.json');
  const guion = auditarGuion3d(textos);
  const malas = revisarFuentes(d.fuentes);
  const enlaces = malas.length ? { rotos: {}, avisos: {} } : await comprobarEnlaces(d.fuentes);
  const errores = [...guion.errores, ...revisarPlan(plan, textos, { parte: 'parte', imagen: !leerStoryboard(carpeta) }), ...malas.map((mensaje) => ({ mensaje })),
    ...Object.entries(enlaces.rotos).map(([url, motivo]) => ({ mensaje: `Fuente ${url}: ${motivo}. Busca una real o quita ese dato del guion.` }))];
  const decir = (e) => `  - ${e.beat ? `parte ${Number(e.beat.slice(5))}: ` : ''}${e.mensaje}`;
  if (guion.avisos.length) console.log(`[plan] Consejos (no frenan):\n${guion.avisos.map(decir).join('\n')}`);
  for (const [url, motivo] of Object.entries(enlaces.avisos)) console.log(`[plan] ${url}: ${motivo}`);
  if (errores.length) { console.error(`[plan] ${errores.length} cosa(s) que corregir en directo.json o plan.json antes de grabar la voz:\n${errores.map(decir).join('\n')}`); return false; }
  const falta = anotarPrediccion(plan);
  if (falta) { console.error(`[plan] ${falta}`); return false; }
  fs.writeFileSync(path.join(carpeta, 'direccion_flash.md'), hacerDireccion(plan));
  fs.writeFileSync(path.join(carpeta, 'investigacion.md'), hacerFuentes(d.fuentes));
  console.log(`[plan] Guion, dirección y fuentes en orden: proyectos/${id}/direccion_flash.md e investigacion.md`);
  return true;
}

/** El storyboard, revisado antes de grabar o dibujar nada: true si está en orden. Los videos anteriores no lo llevan. */
function pasoStoryboard() {
  const sb = leerStoryboard(carpeta); if (!sb) return true;
  const grabada = leerVoz(id), voz = grabada || vozEstimada(id), errores = revisarStoryboard(sb, { voz, plan: conPlan() ? leerJsonOpcional(rutaPlan) : null });
  if (errores.length) { console.error(`[storyboard] ${errores.length} cosa(s) que corregir en ${STORYBOARD}:\n  ${errores.join('\n  ')}`); return false; }
  fs.writeFileSync(path.join(carpeta, 'storyboard_flash.md'), tablaStoryboard(sb, voz, { titulo: leerJsonOpcional(path.join(carpeta, 'directo.json'))?.titulo, estimada: !grabada }));
  console.log(`[storyboard] ${sb.planos.length} planos en orden: proyectos/${id}/storyboard_flash.md`); return true;
}
/** Un par de ojos nuevos lee el storyboard una vez, cuando corregir todavía no cuesta nada. */
const faltaRevisor = () => Boolean(leerStoryboard(carpeta)) && !esPrueba(id) && !fs.existsSync(path.join(carpeta, REVISION));

/** Una foto por plano clave, con la escena solo colocada: corregir ahora un encuadre no cuesta rehacer la animación. */
function pasoBocetos() {
  const voz = leerVoz(id);
  if (!voz) throw new Error('Los bocetos necesitan la voz: corre antes --paso=voz.');
  const F = filas(leerJsonEstricto(path.join(carpeta, 'historia.json'), 'historia.json'), voz);
  const mapa = leerJsonOpcional(rutaPlan)?.mapa || [];
  const giros = new Set(); // el primer plano de cada parte que lleva un giro o el cierre
  const importa = (p) => { const n = [].concat(p.en)[0]; const si = ['giro', 'cierre'].includes(mapa[n - 1]?.tipo) && !giros.has(n); if (si) giros.add(n); return si; };
  const momentos = elegirMomentos(F.map((p) => ({ foto: `s:${((p.ini + p.fin) / 2).toFixed(2)}:plano_${p.n}`, importa: importa(p) })));
  if (enLaPc() || enColab()) correr('../proyectos/' + id + '/motor/preparar.mjs'); else propio('preparar.mjs');
  correr('fotos.mjs', `--proyecto=${id}`, '--pagina=motor/web', `--fotos=${momentos.map((m) => m.foto).join(',')}`, '--carpeta=bocetos', ...cola);
  console.log(`[bocetos] Abre salida/${id}/fotos/bocetos/hoja.jpg y enséñasela al dueño sin esperar respuesta. Corrige lugar, encuadre y lo que no se reconozca; después, anima.`);
}

/** Los chats que hicieron este video, sumados: el primero es el que más órdenes lanzó con su nombre. */
function medir() {
  const dir = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'projects', RAIZ.replace(/[^a-zA-Z0-9]/g, '-'));
  const chats = (fs.existsSync(dir) ? fs.readdirSync(dir) : []).filter((f) => f.endsWith('.jsonl')).map((f) => {
    const sub = path.join(dir, f.slice(0, -6), 'subagents');
    const archivos = [path.join(dir, f), ...(fs.existsSync(sub) ? fs.readdirSync(sub).filter((x) => x.endsWith('.jsonl')).map((x) => path.join(sub, x)) : [])];
    return { sesion: f.slice(0, -6), ...ordenesDe(id, archivos.map((x) => fs.readFileSync(x, 'utf8'))), archivos };
  }).filter((c) => c.ordenes).sort((a, b) => b.ordenes - a.ordenes);
  if (!chats.length) { console.log(`[directo] Ningún chat guardado lanzó órdenes de ${id}: no hay nada que medir.`); return; }
  // Un chat que solo lo mencionó de paso (menos de 5 órdenes) no lo hizo: contarlo entero inflaría la cuenta.
  const suyos = chats.filter((c, i) => !i || c.ordenes >= 5), { sesion } = chats[0], ordenes = suyos.reduce((n, c) => n + c.ordenes, 0);
  const precios = JSON.parse(fs.readFileSync(path.join(RAIZ, 'reglas', 'precios_modelos.json'), 'utf8')).modelos;
  let tokens = 0; let usd = 0; let llamadas = 0;
  for (const f of suyos.flatMap((c) => c.archivos)) {
    const r = leerConsumo(fs.readFileSync(f, 'utf8'));
    llamadas += r.llamadas; usd += costo(r.porModelo, precios) || 0;
    for (const v of Object.values(r.porModelo)) tokens += Object.values(v).reduce((a, b) => a + b, 0);
  }
  const min = Math.round(suyos.reduce((n, c) => n + Date.parse(c.hasta) - Date.parse(c.desde), 0) / 60000);
  const medida = { medidoEl: new Date().toISOString(), sesion, ordenes, minutos: min, tokens, usd: Number(usd.toFixed(2)), llamadas, chats: suyos.length, otrosChats: chats.slice(suyos.length).map((c) => c.sesion) };
  fs.writeFileSync(path.join(carpeta, 'medicion.json'), `${JSON.stringify(medida, null, 2)}\n`);
  console.log(`[directo] ${id}: ${(tokens / 1e6).toFixed(1)} M de tokens · ~${usd.toFixed(1)} USD de API · ${llamadas} llamadas · ${min} min · proyectos/${id}/medicion.json${suyos.length > 1 ? ` · ${suyos.length} chats sumados` : ''}`);
}

/** Las piezas del catálogo con ese nombre (o esa familia), con todas sus fotos en una sola hoja. */
function verPiezas() {
  const todo = leerCatalogo();
  const todas = Boolean(op.todas);
  const familia = typeof op.familia === 'string' ? op.familia : '';
  const claves = sinTildes(typeof op.buscar === 'string' ? op.buscar : '').split(',').map((x) => x.trim()).filter(Boolean);
  const dichas = Object.values(leerSinonimos()).filter((g) => g && typeof g === 'object' && !Array.isArray(g)).flatMap((g) => Object.entries(g)).filter(([, v]) => Array.isArray(v)); for (const [k, v] of dichas) if (v.some((x) => claves.includes(sinTildes(x)))) claves.push(sinTildes(k));
  for (const [n, l] of Object.entries(LISTOS)) if (claves.some((c) => c.length > 2 && sinTildes(`${n} ${l.que}`).split(/[^a-z0-9]+/).some((w) => w === c || w === `${c}s` || w === `${c}es`))) console.log(`Lugar listo: "lugar": "${n}" · ${l.que}`);
  for (const n of ANIMALES) if (claves.includes(n)) console.log(`Animal que actúa: "reparto": { "nombre": { "animal": "${n}" } }`);
  const cuanto = escalas(todo);
  const escala = (e) => (cuanto(e) ? ` · escala ${cuanto(e).toFixed(2)}` : '');
  const lista = familia ? deFamilia(todo, familia, { todas }) : buscar(todo, claves, { todas }).slice(0, 30);
  if (!lista.length) { console.log(`[piezas] Nada con ese nombre${todas ? '' : ' (sin contar las defectuosas: --todas)'}. Prueba otra palabra o constrúyela tú.`); return; }
  const estado = (e) => (e.preferida ? '★ ' : e.estado === 'defectuosa' ? `✗ (${e.motivo}) ` : '');
  lista.forEach((e, i) => console.log(e.dimension === '2d' ? `${i + 1}. ${estado(e)}2D ${e.nombre} → ${e.crea ? `${e.crea} ` : ''}dibujo(${e.llamada})` : `${i + 1}. ${estado(e)}${e.pieza} → ${e.llamada} · ${e.mide.join(' × ')} · base y=${e.base}${escala(e)}${e.partes ? ` · {${e.partes.join(', ')}}` : ''}${e.variantes ? ` · y ${e.variantes} variante${e.variantes > 1 ? 's' : ''} (--familia=${e.familia})` : ''}`));
  const hoja = path.join(salida, 'piezas_hoja.jpg');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'directo-'));
  fs.mkdirSync(salida, { recursive: true });
  lista.forEach((e, i) => fs.copyFileSync(path.join(CARPETA, 'fotos', e.foto), path.join(tmp, `${String(i).padStart(3, '0')}.jpg`)));
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-start_number', '0', '-i', path.join(tmp, '%03d.jpg'), '-vf', `scale=200:200,drawtext=text='%{eif\\:n+1\\:d}':x=6:y=6:fontsize=26:fontcolor=yellow:box=1:boxcolor=black,tile=6x${Math.ceil(lista.length / 6)}`, '-frames:v', '1', hoja], { stdio: 'inherit' });
  fs.rmSync(tmp, { recursive: true, force: true });
  if (r.status === 0) console.log(`[piezas] Míralas en salida/${id}/piezas_hoja.jpg (mismo número). ★ = de un video que el dueño aprobó. Medidas: ancho × alto × fondo.`);
}

/** Todas las fotos del inventario en una hoja: un título por grupo y, bajo cada foto, su número y su nombre. */
function hojaInventario(lista, archivo) {
  const TITULOS = { personas: 'PERSONAS 3D', lugares: 'LUGARES 3D', objetos: 'OBJETOS 3D', '2d': '2D' };
  const LADO = 200; const COLUMNAS = 6; const limpio = (t) => t.replace(/[^\p{L}\d .,_-]/gu, '');
  const textos = []; const fotos = []; let y = 0;
  for (const [s, titulo] of Object.entries(TITULOS)) {
    const suyas = lista.filter((e) => e.seccion === s);
    if (!suyas.length) continue;
    textos.push(`drawtext=text='${titulo}':x=10:y=${y + 10}:fontsize=26:fontcolor=white`); y += 44;
    suyas.forEach((e, i) => {
      const px = (i % COLUMNAS) * LADO; const py = y + Math.floor(i / COLUMNAS) * (LADO + 30);
      fotos.push([path.join(CARPETA, 'fotos', e.foto), px, py]);
      textos.push(`drawtext=text='${limpio(`${e.n}. ${corto(e)}`).slice(0, 20)}${e.escala ? ` x${e.escala}` : ''}':x=${px + 6}:y=${py + LADO + 5}:fontsize=17:fontcolor=yellow`);
    });
    y += Math.ceil(suyas.length / COLUMNAS) * (LADO + 30) + 6;
  }
  const grafo = [`color=0x202428:s=${LADO * COLUMNAS}x${y + (y % 2)}[f0]`, ...fotos.map(([, px, py], i) => `[${i}:v]scale=${LADO - 4}:${LADO - 4}[m${i}];[f${i}][m${i}]overlay=${px + 2}:${py}[f${i + 1}]`), `[f${fotos.length}]${textos.join(',')}[f]`].join(';');
  return spawnSync('ffmpeg', ['-v', 'error', '-y', ...fotos.flatMap(([f]) => ['-i', f]), '-filter_complex', grafo, '-map', '[f]', '-frames:v', '1', '-update', '1', archivo], { stdio: 'inherit' }).status === 0;
}

const rutaInventario = path.join(carpeta, 'inventario.json');
function hacerInventario() {
  const d = leerJsonEstricto(path.join(carpeta, 'directo.json'), 'directo.json');
  const r = proponer({ texto: (d.partes || []).map((p) => leerPausas(p.texto).texto).join(' \n '), necesita: d.necesita || [], catalogo: leerCatalogo() });
  const antes = fs.existsSync(rutaInventario) ? leerJsonEstricto(rutaInventario, 'inventario.json').elegidas : [];
  fs.writeFileSync(rutaInventario, `${JSON.stringify({ numeros: Object.fromEntries(r.lista.map((e) => [e.n, e.clave])), elegidas: antes }, null, 1)}\n`);
  fs.mkdirSync(salida, { recursive: true });
  if (r.lista.length && !hojaInventario(r.lista, path.join(salida, 'inventario.jpg'))) console.log('[inventario] La hoja de fotos no salió; la lista sí vale.');
  console.log(informe(r, id).join('\n'));
}
/** Copia lo elegido por número y rehace el bloque de import de escenas.js. Se suma a lo elegido antes; «-3» quita esa. */
function usarNumeros(texto) {
  if (!fs.existsSync(rutaInventario)) throw new Error('Primero --paso=inventario: los números salen de ahí.');
  const inv = leerJsonEstricto(rutaInventario, 'inventario.json');
  const pedidas = texto.split(',').map((x) => x.trim()).filter(Boolean);
  const claveNum = (x) => { const c = inv.numeros[x.replace('-', '')]; if (!c) throw new Error(`No hay un número ${x} en el último inventario.`); return c; };
  const quitar = pedidas.filter((x) => x.startsWith('-')).map(claveNum);
  const claves = [...new Set([...inv.elegidas, ...pedidas.filter((x) => !x.startsWith('-')).map(claveNum)])].filter((c) => !quitar.includes(c));
  const todo = leerCatalogo(); const cuanto = escalas(todo);
  const elegidas = claves.map((c) => { const e = todo.find((x) => claveDe(x) === c); if (!e) throw new Error(`«${c}» ya no está en el catálogo: repite --paso=inventario.`); return { ...e, clave: c, escala: cuanto(e) }; });
  const piezas = [...new Set(elegidas.filter((e) => !deLibreria(e)).map((e) => e.pieza))];
  if (piezas.length) reutilizar({ id, piezas });
  const talleres = [...new Set(piezas.map((p) => p.split('/')[0]))].flatMap((video) => archivosTaller(video).map((f) => ({ video, ruta: `../../utileria/_reuso/${video}/utileria/${f}` })));
  const web = path.join(carpeta, 'motor', 'web');
  const ocupados = fs.readdirSync(web).filter((f) => f.endsWith('.js') && f !== 'main.js').flatMap((f) => {
    const t = fs.readFileSync(path.join(web, f), 'utf8');
    return [...[...t.matchAll(/^(?:const|let|var|function|class|async function)\s+([\w$]+)/gm)].map((m) => m[1]), ...[...t.matchAll(/^import (?:\* as (\w+)|\{([^}]*)\})/gm)].flatMap((m) => m[1] || m[2].split(',').map((x) => x.trim().split(/\s+as\s+/).pop()))];
  });
  const f = path.join(carpeta, 'motor', 'escenas.js');
  const codigo = ponerImport(fs.readFileSync(f, 'utf8'), elegidas, { talleres, ocupados });
  fs.writeFileSync(f, codigo);
  fs.writeFileSync(rutaInventario, `${JSON.stringify({ ...inv, elegidas: claves }, null, 1)}\n`);
  console.log(`[inventario] ${piezas.length} archivos copiados y escenas.js al día:\n${codigo.slice(0, codigo.indexOf('// </inventario>') + 16 || 0)}`);
}
/** Archivos ya copiados de ese video que retratan a otras piezas y piden prestar(taller). */
function archivosTaller(video) {
  const dir = path.join(carpeta, 'utileria', '_reuso', video, 'utileria');
  return fs.readdirSync(dir).filter((x) => x.endsWith('.js') && /export const taller\b/.test(fs.readFileSync(path.join(dir, x), 'utf8')));
}

function usarPiezas(texto) {
  const piezas = texto.split(',').map((x) => x.trim());
  reutilizar({ id, piezas });
  const datos = leerCatalogo();
  for (const p of piezas) {
    const [video, ...resto] = p.split('/');
    const e = datos.filter((x) => x.pieza === p);
    const nombres = [...new Set(e.length ? e.map((x) => x.llamada.split('(')[0]) : inventario({ estilo: '3d', todos: true }).find((x) => x.pieza === p)?.exporta || [])];
    console.log(`import { ${nombres.join(', ')} } from '../../utileria/_reuso/${video}/utileria/${resto.join('/')}';`);
  }
  for (const video of new Set(piezas.map((p) => p.split('/')[0]))) for (const f of archivosTaller(video)) console.log(`import { taller } from '../../utileria/_reuso/${video}/utileria/${f}'; // y prestar(taller) al empezar escenario()`);
  console.log('[piezas] Pega esas líneas arriba de escenas.js.');
}

/** Copia esas piezas a un proyecto de paso, como las copiaría otro video, y las retrata en Colab con esa página. */
function retratarPiezas(banco, piezas, pagina, solo = []) {
  const lugares = [path.join(RAIZ, 'proyectos', banco), path.join(RAIZ, 'salida', banco)];
  const limpiar = () => { for (const d of lugares) fs.rmSync(d, { recursive: true, force: true }); };
  limpiar(); process.on('exit', limpiar);
  const web = path.join(lugares[0], 'motor', 'catalogo');
  fs.mkdirSync(web, { recursive: true });
  const fallos = [];
  const copiadas = piezas.filter((p) => { try { reutilizar({ id: banco, piezas: [p.pieza] }); return true; } catch (e) { fallos.push({ pieza: p.pieza, motivo: e.message }); return false; } });
  let nuevas = [];
  const fotos = path.join(lugares[1], 'catalogo');
  if (copiadas.length) {
    fs.writeFileSync(path.join(lugares[0], 'utileria', 'anclasPalabras.js'), "const nada = { duracion: 9, palabras: [{ txt: 'x', t0: 0, t1: 1 }] };\nexport const ANCLAS = new Proxy({}, { get: () => nada });\n");
    fs.writeFileSync(path.join(lugares[0], 'piezas_banco.json'), JSON.stringify(copiadas));
    for (const f of [pagina, 'generar.mjs']) fs.copyFileSync(path.join(CARPETA, f), path.join(web, f));
    fs.writeFileSync(path.join(web, 'solo.js'), `export const SOLO = ${JSON.stringify(solo)};\n`);
    fs.writeFileSync(path.join(web, 'index.html'), `<!doctype html><meta charset="utf-8"><script type="module" src="./${pagina}"></script>`);
    correr('en_colab.mjs', `--proyecto=${banco}`, ...cola, '--', 'node', `proyectos/${banco}/motor/catalogo/generar.mjs`, banco);
    nuevas = JSON.parse(fs.readFileSync(path.join(fotos, 'catalogo.json'), 'utf8'));
    fallos.push(...JSON.parse(fs.readFileSync(path.join(fotos, 'fallos.json'), 'utf8')));
  }
  return { copiadas, nuevas, fallos, fotos };
}

/** Banco de prueba: una hoja por pieza nueva o cambiada (o la de --pieza), antes de usarla en el video. */
function probarPiezas() {
  const pedidas = typeof op.pieza === 'string' ? op.pieza.split(',').map((x) => x.trim().replace(`${id}/`, '').split('#')) : [];
  const solo = pedidas.every((x) => x[1]) ? pedidas.map((x) => x[1]) : [];
  const piezas = pedidas.length ? inventario({ estilo: '3d', todos: true }).filter((p) => pedidas.some(([a]) => p.pieza === `${id}/${a}`)) : porGuardar({ video: id, catalogo: leerCatalogo() }).piezas;
  if (!piezas.length) throw new Error(pedidas.length ? `No existe en proyectos/${id}/utileria, o no es una pieza 3D: ${op.pieza}` : 'No hay piezas nuevas ni cambiadas. Una en concreto: --pieza=<archivo.js>#<crearAlgo>');
  const { nuevas, fallos, fotos } = retratarPiezas(`directo_prueba_${id}`, piezas, 'banco.js', solo);
  const destino = path.join(salida, 'banco'); fs.mkdirSync(destino, { recursive: true });
  for (const e of nuevas) {
    fs.copyFileSync(path.join(fotos, 'fotos', e.foto), path.join(destino, e.foto));
    console.log(`${e.nombre} · ${e.mide.join(' × ')} m${e.mueve ? ' · se mueve' : ''} · salida/${id}/banco/${e.foto}`);
    for (const a of e.avisos) console.log(`  ⚠ ${a}`);
  }
  for (const f of fallos) console.log(`  ✗ ${f.nombre || f.pieza}: ${f.motivo}`);
  console.log('[banco] Abre cada hoja y di qué parece sin leer su nombre. Corrige la falla mayor y repite: tres vueltas como mucho.');
}

/** Imagen de una lección, reducida: de una foto o de un segundo de un video. */
function fotoLeccion(origen, destino) {
  const [, f, seg] = String(origen).match(/^(.*?)(?:@([\d.]+))?$/); const abs = path.resolve(RAIZ, f);
  if (!fs.existsSync(abs)) throw new Error(`No existe ${f}`);
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...(seg ? ['-ss', seg] : []), '-i', abs, '-frames:v', '1', '-vf', "scale='min(480,iw)':-2", '-update', '1', path.join(path.dirname(ARCHIVO), destino)], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error('No se pudo guardar la foto de la lección.');
  return destino;
}
function guardarLeccion() {
  let lista = leer(); const n = Number(op.numero), hay = lista.find((l) => l.numero === n);
  if (op.numero && !hay) throw new Error(`No hay una lección ${op.numero}.`);
  if (hay && op.quitar) { lista = lista.filter((l) => l !== hay); for (const f of [hay.mal, hay.bien]) if (f) fs.rmSync(path.join(path.dirname(ARCHIVO), f), { force: true }); escribir(lista); console.log(`[leccion] Quitada la ${n}. Quedan ${lista.length}.`); return; }
  let l = hay;
  if (!l) ({ lista, leccion: l } = anotar(lista, { dice: op.dice, regla: op.regla, temas: op.temas, video: id, fecha: new Date().toLocaleDateString('sv') }));
  const con = { ...l };
  if (typeof op.foto === 'string') con.mal = fotoLeccion(op.foto, `dueno_${l.numero}_mal.jpg`);
  if (typeof op.bien === 'string') con.bien = fotoLeccion(op.bien, `dueno_${l.numero}_bien.jpg`);
  escribir(lista.map((x) => (x === l ? con : x)));
  console.log(`[leccion] ${con.numero}. ${con.regla}${con.veces > 1 ? ` (ya van ${con.veces} veces)` : ''}`);
}

/**
 * Suma al catálogo las piezas nuevas o cambiadas de un video (o vuelve a retratar las de todos). Se construyen en un proyecto
 * de paso, copiadas como las copiaría otro video: si ahí salen, son reutilizables. No quita ninguna entrada.
 */
function guardarPiezas(video) {
  const todo = porGuardar({ video, catalogo: leerCatalogo(), todas: !video }); const { omitidas } = todo;
  // --solo=<archivo.js>: guarda ese archivo y no toca los demás (otro chat puede tener piezas a medias en la misma carpeta, o estar guardando a la vez: por eso el banco lleva su nombre).
  const piezas = op.solo ? todo.piezas.filter((p) => p.pieza === `${video}/${op.solo}`) : todo.piezas; const perdidas = op.solo ? [] : todo.perdidas;
  if (op.solo && !piezas.length) throw new Error(`Nada que guardar en ${video}/${op.solo}: no existe o ya está al día.`);
  const { copiadas, nuevas, fallos, fotos } = retratarPiezas(`directo_banco_${video || 'todos'}${op.solo ? `_${path.basename(op.solo, '.js')}` : ''}`, piezas, 'pagina.js');
  const hoy = new Date(); const fecha = [hoy.getFullYear(), hoy.getMonth() + 1, hoy.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  // Se vuelve a leer: otro chat pudo sumar las suyas mientras Colab trabajaba.
  const r = sumar({ catalogo: leerCatalogo(), piezas: copiadas, nuevas, fallos, perdidas, fecha });
  for (const e of nuevas) fs.copyFileSync(path.join(fotos, 'fotos', e.foto), path.join(CARPETA, 'fotos', e.foto));
  escribirCatalogo(r.catalogo);
  const { cambios } = r;
  console.log(`[guardar] ${cambios.nuevas.length} nuevas · ${cambios.cambiadas.length} cambiadas · ${r.catalogo.length} en el catálogo`);
  for (const [titulo, l] of [['+', cambios.nuevas], ['cambió', cambios.cambiadas], ['✗ ya no sirve', cambios.perdidas]]) for (const x of l) console.log(`  ${titulo} ${x}`);
  const graves = fallos.filter((f) => !f.nombre || /^(crear|persona )/.test(f.nombre));
  for (const f of graves) console.log(`  NO SE GUARDÓ ${f.pieza}${f.nombre ? `#${f.nombre}` : ''}: ${f.motivo}`);
  if (fallos.length > graves.length) console.log(`  (${fallos.length - graves.length} funciones que no empiezan por «crear» no son piezas y se dejaron fuera)`);
  for (const o of omitidas) console.log(`  SE SALTÓ ${o.pieza}: ${o.motivo}`);
}

/** Fotografía en Colab lo 2D de la librería y lo pone al día en el catálogo. Lo 3D no se toca. */
async function catalogo2d() {
  const { lista2d, dibujar2d, letra, DEFS } = await import('../.agents/skills/vc-directo/catalogo/lista2d.mjs');
  const banco = 'directo_banco_2d';
  const lugares = [path.join(RAIZ, 'proyectos', banco), path.join(RAIZ, 'salida', banco)];
  const limpiar = () => { for (const d of lugares) fs.rmSync(d, { recursive: true, force: true }); };
  limpiar(); process.on('exit', limpiar);
  fs.mkdirSync(path.join(lugares[0], 'motor'), { recursive: true });
  const fichas = lista2d().map((e) => ({ ...e, foto: `2d_${e.grupo}__${e.nombre}.jpg` }));
  const lista = fichas.map((e) => { const linea = dibujar2d(e); return { foto: e.foto, svg: e.retrato || linea, entero: e.grupo === 'lugar' }; });
  fs.writeFileSync(path.join(lugares[0], 'fichas2d.json'), JSON.stringify({ lista, defs: DEFS, letra: letra() }));
  fs.copyFileSync(path.join(CARPETA, 'retratar2d.mjs'), path.join(lugares[0], 'motor', 'retratar2d.mjs'));
  correr('en_colab.mjs', `--proyecto=${banco}`, ...cola, '--', 'node', `proyectos/${banco}/motor/retratar2d.mjs`, banco);
  const fotos = path.join(lugares[1], 'catalogo');
  const fallos = JSON.parse(fs.readFileSync(path.join(fotos, 'fallos.json'), 'utf8'));
  const buenas = fichas.filter((e) => !fallos.some((x) => x.foto === e.foto));
  for (const e of buenas) fs.copyFileSync(path.join(fotos, 'fotos', e.foto), path.join(CARPETA, 'fotos', e.foto));
  const hoy = new Date();
  const catalogo = sumar2d(leerCatalogo(), buenas.map(({ retrato, ...e }) => e), [hoy.getFullYear(), hoy.getMonth() + 1, hoy.getDate()].map((n) => String(n).padStart(2, '0')).join('-'));
  escribirCatalogo(catalogo);
  console.log(`[catalogo2d] ${buenas.length} fichas 2D · ${catalogo.length} en el catálogo`);
  for (const f of fallos) console.log(`  NO SE GUARDÓ ${f.foto}: ${f.motivo}`);
}

// Con planos.json, escenas.js e historia.json se rehacen solos antes de cada dibujo: nunca van atrasados.
const montarSiHay = () => { if (fs.existsSync(path.join(carpeta, 'planos.json')) && pasoMontar(carpeta, leerVoz(id), vozEstimada(id))) process.exit(1); };
if (['bocetos', 'video'].includes(op.paso) && !enColab() && faltaRevisor()) { console.error(`[storyboard] Falta su revisor: lanza un agente con «Sigue proyectos/${id}/motor/revisor_storyboard_flash.md», corrige y anótalo con --paso=storyboard --revisado="<qué cambiaste>".`); process.exit(1); }
if (['bocetos', 'fotos', 'revisar', 'video'].includes(op.paso)) { if (!enColab()) montarSiHay(); frenarErrores(); }
if (op.paso === 'nuevo') {
  if (fs.existsSync(path.join(carpeta, 'motor'))) throw new Error(`proyectos/${id}/motor ya existe: usa otro nombre`);
  if (op.prueba) marcarPrueba(id, { idea: typeof op.idea === 'string' ? op.idea : '' });
  const prueba = esPrueba(id);
  const pedida = typeof op.receta === 'string' ? op.receta : '';
  if (!prueba && !pedida && typeof op.encaja !== 'string') { console.error(`[receta] ${PEDIR_ENCAJE}\n${guiaEncaje()}`); process.exit(1); }
  if (pedida && pedida !== 'azar' && !op['confirmado-en-chat']) throw new Error('Una receta concreta solo la elige el dueño: si la nombró él, añade --confirmado-en-chat. Si no, usa --encaja.');
  const orden = decirAlDia();
  const elegida = prueba && !pedida ? null : elegirReceta(id, pedida || await decidirEncaje(op.encaja));
  fs.cpSync(BASE, path.join(carpeta, 'motor'), { recursive: true });
  console.log(`[directo] Escribe proyectos/${id}/directo.json y reescribe proyectos/${id}/motor/escenas.js`);
  if (!prueba) {
    fs.writeFileSync(path.join(carpeta, STORYBOARD), `${JSON.stringify(EJEMPLO_STORYBOARD, null, 1)}\n`);
    const ideas = ultimasIdeas(RAIZ, [id]), sinImagen = { ...EJEMPLO_PLAN, mapa: EJEMPLO_PLAN.mapa.map(({ imagen: _, ...m }) => m) }; // qué se ve lo dice el storyboard
    const prediccion = cupoLazo().libres ? { prediccion: { tipo: tiposLibres().join('|'), retencionPct: 0, causa: CAUSAS.join('|'), cambio: 'lo único que prueba este video' } } : {};
    fs.writeFileSync(rutaPlan, `${JSON.stringify({ ...sinImagen, ...prediccion }, null, 2)}\n`);
    console.log(`[plan] Rellena proyectos/${id}/plan.json (ahora es un ejemplo). ${reglasPlan('parte')}${ideas.length ? `\n- Ideas visuales de los últimos videos, para no repetirlas: ${ideas.join(' · ')}` : ''}`);
    console.log(`[storyboard] Después, proyectos/${id}/${STORYBOARD} (ahora es un ejemplo). ${reglasStoryboard()}`);
  }
  if (!elegida) console.log(`[prueba] proyectos/${id}/${ARCHIVO_PRUEBA}: sin receta ni predicción, y fuera de la cola. Prueba lo que el dueño pidió.`);
  else console.log(`${decirReceta(id, elegida)}\nCada «beat» es aquí una parte.\n${textoReceta(elegida.receta)}${orden ? `\nLo que más necesita mejorar el canal ahora: ${orden}` : ''}\n\n${textoLecciones(RAIZ, calcularLazo().pid.formula)}`);
} else if (op.paso === 'piezas') {
  if (typeof op.usar === 'string') usarPiezas(op.usar); else verPiezas();
} else if (op.paso === 'inventario') {
  if (typeof op.usar === 'string') usarNumeros(op.usar); else hacerInventario();
} else if (op.paso === 'catalogo') guardarPiezas('');
else if (op.paso === 'catalogo2d') await catalogo2d();
else if (op.paso === 'banco') probarPiezas();
else if (op.paso === 'lecciones') console.log(texto(elegir(leer(), deLaSkill(), typeof op.sobre === 'string' ? op.sobre : '')));
else if (op.paso === 'leccion') guardarLeccion();
else if (op.paso === 'guardar') {
  if (!fs.existsSync(carpeta)) throw new Error(`No existe proyectos/${id}`);
  guardarPiezas(id);
} else if (op.paso === 'aprobar' && op.todo) {
  if (!op['confirmado-en-chat']) { console.error('[aprobar] Solo cuando el dueño apruebe toda la biblioteca en el chat: añade --confirmado-en-chat.'); process.exit(1); }
  const { catalogo, aprobadas } = aprobarTodo(leerCatalogo()); escribirCatalogo(catalogo);
  const malas = catalogo.filter((e) => e.estado === 'defectuosa');
  console.log(`[aprobar] ${aprobadas.length} piezas aprobadas. Siguen fuera ${malas.length} defectuosas:\n  ${malas.map((e) => `${e.pieza}#${e.nombre}: ${e.motivo}`).join('\n  ')}`);
} else if (op.paso === 'aprobar') {
  if (!op['confirmado-en-chat']) { console.error('[aprobar] Solo cuando el dueño apruebe el video en el chat: añade --confirmado-en-chat.'); process.exit(1); }
  const faltan = porGuardar({ video: id, catalogo: leerCatalogo() }).piezas.filter((p) => !op.solo || p.pieza === `${id}/${op.solo}`);
  const { catalogo, aprobadas } = aprobar(leerCatalogo(), id, op.solo || '');
  escribirCatalogo(catalogo);
  console.log(`[aprobar] ${aprobadas.length} piezas de ${id} quedan recomendadas.${faltan.length ? ` Sin guardar todavía: ${faltan.map((p) => p.pieza).join(', ')} (--paso=guardar y repite).` : ''}`);
} else if (op.paso === 'marcar') {
  escribirCatalogo(marcar(leerCatalogo(), String(op.pieza || ''), typeof op.motivo === 'string' ? op.motivo : ''));
  console.log(`[marcar] ${op.pieza}: ${typeof op.motivo === 'string' ? `defectuosa (${op.motivo})` : 'sin_revisar'}`);
} else if (op.paso === 'montar') { if (!fs.existsSync(path.join(carpeta, 'planos.json'))) throw new Error('Falta planos.json: formato en .agents/skills/vc-directo/ORDENES.md'); montarSiHay(); frenarErrores(); if (pasoHistoria(id)) process.exitCode = 2;
} else if (op.paso === 'plan') { if (!(await pasoPlan())) process.exitCode = 2;
} else if (op.paso === 'motor') { // una versión hereda el motor del video original: aquí toma el de hoy. El original no se toca
  if (!leerVersion(id)) throw new Error('--paso=motor es solo para otra versión de un video (npm run version:nueva): el original se queda con el suyo.');
  fs.cpSync(BASE, path.join(carpeta, 'motor'), { recursive: true, filter: (f) => path.relative(BASE, f) !== 'escenas.js' });
  if (!esPrueba(id) && !fs.existsSync(path.join(carpeta, STORYBOARD))) fs.writeFileSync(path.join(carpeta, STORYBOARD), `${JSON.stringify(EJEMPLO_STORYBOARD, null, 1)}\n`);
  console.log(`[directo] ${id} usa ya el motor de hoy, con storyboard. ${reglasStoryboard()}`);
} else if (op.paso === 'storyboard') {
  if (!leerStoryboard(carpeta)) throw new Error(`Falta proyectos/${id}/${STORYBOARD}. ${reglasStoryboard()}\nForma: ${JSON.stringify(EJEMPLO_STORYBOARD)}`);
  if (!pasoStoryboard()) process.exit(2);
  if (typeof op.revisado === 'string') { fs.writeFileSync(path.join(carpeta, REVISION), `${JSON.stringify({ revisadoEl: new Date().toISOString(), cambios: op.revisado }, null, 2)}\n`); console.log('[storyboard] Revisión anotada: ya se puede dibujar.'); }
} else if (op.paso === 'bocetos') pasoBocetos();
else if (op.paso === 'voz') {
  if (conPlan() && !(await pasoPlan())) process.exit(2);
  if (!pasoStoryboard()) process.exit(2);
  const guion = escribirGuion();
  const p = `--proyecto=${id}`;
  correr('generar_audio.mjs', p, ...cola, ...(op.forzar ? ['--forzar'] : []));
  correr('generar_anclas_palabras.mjs', p, ...cola);
  // «Misterio» necesita saber cuándo se dice cada palabra: se compone ahora y sustituye a la mezcla provisional.
  if (guion.musica.pista === PISTA_MISTERIO && !guion.beats.some((b) => b.pausas)) correr('mezcla_pro.mjs', p, `--salida=salida/${id}/mezcla.wav`, ...cola);
} else if (op.paso === 'historia') { if (pasoHistoria(id)) process.exitCode = 2;
} else if (op.paso === 'fotos') {
  if (enLaPc() || enColab()) correr('../proyectos/' + id + '/motor/preparar.mjs'); else propio('preparar.mjs');
  const fotos = typeof op.fotos === 'string' ? op.fotos : (() => {
    const fin = leerJsonEstricto(path.join(salida, 'audio_tiempos.json'), 'audio_tiempos.json').beats.at(-1).finSeg;
    return `s:1..${(fin - 1).toFixed(1)}x32`;
  })();
  correr('fotos.mjs', `--proyecto=${id}`, '--pagina=motor/web', `--fotos=${fotos}`, ...cola);
} else if (op.paso === 'revisar' && typeof op.planos === 'string') { // solo unos planos, para comprobar una corrección: no vale como revisión del video
  const n = op.planos.split(',').map(Number), codigo = path.join(salida, 'revisar_planos.js'); if (!n.every(Number.isInteger)) throw new Error('--planos va con números: --planos=3,7');
  fs.mkdirSync(salida, { recursive: true }); fs.writeFileSync(codigo, `return window.revisar(${JSON.stringify(n)});\n`);
  if (enLaPc() || enColab()) correr('../proyectos/' + id + '/motor/preparar.mjs'); else propio('preparar.mjs');
  const datos = path.join(salida, 'fotos', 'parte', 'datos.json'); fs.rmSync(datos, { force: true });
  correr('fotos.mjs', `--proyecto=${id}`, '--pagina=motor/web', '--fotos=s:1', `--codigo=${path.relative(RAIZ, codigo)}`, '--carpeta=parte', ...cola);
  const { graves, leves } = separarAvisos(Object.values(leerJsonEstricto(datos, 'fotos/parte/datos.json'))[0]);
  console.log(`\n[planos ${op.planos}] ${graves.length} graves, ${leves.length} leves${[...graves, ...leves].map((x) => `\n  ${x}`).join('')}\nAntes del video hace falta la revisión entera: --paso=video --revisar.`);
} else if (op.paso === 'revisar') {
  if (conPlan() && !enColab() && !fs.existsSync(path.join(salida, 'fotos', 'bocetos'))) { console.error('[bocetos] Faltan: corre antes --paso=bocetos, con la escena colocada y sin animar.'); process.exit(1); }
  const huella = huellaVideo(id); // antes de mirar: si alguien edita mientras tanto, esta revisión no vale
  const datos = path.join(salida, 'fotos', 'control', 'datos.json');
  fs.rmSync(datos, { force: true });
  if (fs.existsSync(path.join(carpeta, 'historia.json'))) pasoHistoria(id); else { console.error(`[historia] Falta proyectos/${id}/historia.json: sin ella no se puede comprobar lo prometido.`); process.exit(1); }
  if (enLaPc() || enColab()) correr('../proyectos/' + id + '/motor/preparar.mjs'); else propio('preparar.mjs');
  correr('fotos.mjs', `--proyecto=${id}`, '--pagina=motor/web', '--fotos=s:1', `--codigo=proyectos/${id}/motor/revisar_pagina.js`, '--carpeta=control', ...cola);
  const { graves, leves } = anotarRevision(id, Object.values(leerJsonEstricto(datos, 'fotos/control/datos.json'))[0], huella);
  console.log(`\n[graves] ${graves.length ? `${graves.length} por corregir; hasta entonces no hay video:\n  ${graves.join('\n  ')}` : 'ninguno: se puede hacer el video'}\n[leves] ${leves.length}${leves.length ? ` (no frenan):\n  ${leves.join('\n  ')}` : ''}`);
} else if (op.paso === 'video') {
  if (op.revisar && !enColab()) { // revisar y dibujar en una sola orden: una espera en vez de dos
    correr('directo.mjs', `--proyecto=${id}`, '--paso=revisar', ...(enLaPc() ? ['--en-pc'] : []), ...cola);
    if (motivoFreno(id)) { console.error('[graves] No hago el video: corrige lo de arriba y repite la orden.'); process.exit(2); }
  }
  if (op['con-graves'] && !op['confirmado-en-chat']) { console.error('[graves] Solo el dueño acepta un aviso grave: enséñaselo en el chat y, si acepta, añade --confirmado-en-chat.'); process.exit(1); }
  const freno = motivoFreno(id, { aceptados: Boolean(op['con-graves']) });
  if (freno && esPrueba(id)) console.log(`[prueba] Sigo por ser una prueba; antes de pasarla a oficial habrá que resolverlo. ${freno}`);
  else if (freno) { console.error(`[graves] No se hace el video. ${freno}`); process.exit(1); }
  const version = huellaVideo(id);
  const cuales = [...(op.todo ? ['--todo'] : []), ...(typeof op.planos === 'string' ? [`--planos=${op.planos}`] : [])];
  if (enLaPc() || enColab()) { correr('../proyectos/' + id + '/motor/preparar.mjs'); correr('../proyectos/' + id + '/motor/dibujar.mjs', ...cuales); }
  else { propio('preparar.mjs'); propio('dibujar.mjs', ...cuales); }
  anotarVideo(id, version);
  const r = spawnSync(process.execPath, [path.join('scripts', 'medidor_estetico.mjs'), `--proyecto=${id}`, ...cola], { cwd: RAIZ, stdio: 'inherit' });
  if (r.status !== 0) console.log('[directo] La nota de estética es informativa: el video está en ' + `salida/${id}/${id}.mp4`);
  if (!esPrueba(id) && !enColab()) { // las copias de subir salen con cada video: así nunca son de una versión anterior
    const copias = spawnSync(process.execPath, [path.join('scripts', 'exportar_redes.mjs'), `--proyecto=${id}`, ...cola], { cwd: RAIZ, stdio: 'inherit' });
    if (copias.status !== 0) console.log(`[directo] El video está hecho, pero faltan las copias para subir: npm run exportar:redes -- --proyecto=${id}`);
  }
  const faltan = porGuardar({ video: id, catalogo: leerCatalogo() });
  if (faltan.piezas.length || faltan.omitidas.length) console.log(`[directo] Piezas sin guardar: ${[...faltan.piezas, ...faltan.omitidas].map((p) => p.pieza).join(', ')}. Al terminar el video: --paso=guardar`);
} else if (op.paso === 'medir') medir();
else if (op.paso === 'pulir') decirPulir();
else { console.error(`[directo] Paso desconocido: ${op.paso}`); process.exit(1); }
