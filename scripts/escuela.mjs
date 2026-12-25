#!/usr/bin/env node
// Escuela de piezas 3D para Gemini: él construye, el guion captura y le obliga a mirar; quien dirige revisa y deja la lección.
//   npm run escuela -- --ejercicio=01_alcancia --encargar [--vueltas=3] [--esfuerzo=medium] [--modelo=…] [--desde=ejercicio aprobado]
//   npm run escuela -- --ejercicio=01_alcancia --devolver="corrección de quien dirige"
//   npm run escuela -- --ejercicio=01_alcancia --capturar      (solo dibuja la pieza; sirve también desde Antigravity)
// `--encargar` y `--devolver` usan la consola de Antigravity (`agy`) con la sesión del dueño; nunca se salta permisos.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { abrirNavegador, enColab, pcProtegida } from './equipo_local.mjs';

const dibujaAqui = () => enColab() || !pcProtegida();
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ESCUELA = path.join(RAIZ, 'proyectos/_pruebas/escuela_gemini');
const LECCIONES = path.join(RAIZ, '.agents/skills/vc-piezas3d');
const ESFUERZOS = ['low', 'medium'];

const carpeta = (id) => {
  const dir = path.join(ESCUELA, 'ejercicios', id || '');
  if (!/^\d\d_[a-z0-9_]+$/.test(id || '') || !fs.existsSync(path.join(dir, 'encargo.md'))) throw new Error(`No existe el ejercicio «${id}». Hay: ${fs.readdirSync(path.join(ESCUELA, 'ejercicios')).join(', ')}`);
  return dir;
};
const numeroCaptura = (dir) => Math.max(0, ...fs.readdirSync(dir).map((f) => Number(f.match(/^vista_(\d+)\.png$/)?.[1] || 0)));

/** Fallos del servidor de Vite (caché de dependencias), no de la pieza: se repite la captura en vez de culpar a Gemini. */
export const esFalloDelServidor = (t) => /Outdated Optimize Dep|\b504\b|Execution context was destroyed/i.test(t);

/** Dibuja la pieza: vista_N.png (grande, tres cuartos) y giro_N.png (frente, lado y espalda). */
export async function capturar(id) {
  if (!dibujaAqui()) {
    const { ejecutarEnColab } = await import('./en_colab.mjs');
    const { codigo, texto } = await ejecutarEnColab({ ids: ['_pruebas/escuela_gemini'], sinAudio: true, comando: ['node', 'scripts/escuela.mjs', `--ejercicio=${id}`, '--capturar'], silencioso: true });
    const foto = /^@@FOTO@@(.*)$/m.exec(texto);
    if (codigo !== 0 || !foto) throw new Error(texto.trim().split('\n').at(-1)?.replace(/^\[escuela\] /, '') || 'La captura falló en Colab.');
    return JSON.parse(foto[1]);
  }
  for (let i = 1; ; i += 1) { try { return await capturarUnaVez(id); } catch (e) { if (i >= 3 || !esFalloDelServidor(e.message)) throw e; } }
}

async function capturarUnaVez(id) {
  const dir = carpeta(id);
  if (!fs.existsSync(path.join(dir, 'pieza.js'))) throw new Error(`Falta ejercicios/${id}/pieza.js`);
  const { createServer } = await import('vite');
  const { chromium } = await import('playwright-core');
  const servidor = await createServer({ configFile: false, root: RAIZ, cacheDir: 'node_modules/.vite_escuela', optimizeDeps: { entries: ['proyectos/_pruebas/escuela_gemini/visor.html'], include: ['three'] }, server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
  let navegador;
  try {
    await servidor.listen();
    navegador = await abrirNavegador(chromium, { gpu: true });
    const pagina = await navegador.newPage({ viewport: { width: 1620, height: 1080 } });
    const errores = [];
    pagina.on('pageerror', (e) => errores.push(e.message));
    pagina.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
    await pagina.goto(`http://127.0.0.1:${servidor.httpServer.address().port}/proyectos/_pruebas/escuela_gemini/visor.html?ejercicio=${id}`);
    const rota = new Promise((_, mal) => { pagina.once('pageerror', mal); });
    try { await Promise.race([pagina.waitForFunction(() => window.listo === true, null, { timeout: 90000 }), rota]); } catch { throw new Error(`La pieza no se dibuja: ${errores.join(' | ') || 'tardó más de 90 s'}`); }
    const { cerca, giro, foco, lugar, poses, vuelve, medidas } = await pagina.evaluate(async () => {
      if (window.esLugar) {
        const vista = window.verToma(0, 810, 1440, false); const l = document.createElement('canvas'); l.width = 1620; l.height = 960; const h = l.getContext('2d');
        for (const i of [0, 1, 2]) { const im = new Image(); im.src = window.verToma(i, 540, 960, true); await im.decode(); h.drawImage(im, i * 540, 0); }
        return { cerca: vista, giro: l.toDataURL('image/png'), foco: null, lugar: true, medidas: window.medidas };
      }
      if (window.verPoses) {
        const hoja = async (deCerca) => {
          const { salida, vuelve } = window.verPoses(700, deCerca); const l = document.createElement('canvas'); l.width = 2100; l.height = 700 * Math.ceil(salida.length / 3); const h = l.getContext('2d'); h.font = '28px sans-serif';
          for (const [i, s] of salida.entries()) { const im = new Image(); im.src = s.url; await im.decode(); const x = (i % 3) * 700; const y = Math.floor(i / 3) * 700; h.drawImage(im, x, y); h.fillStyle = '#ffffffcc'; h.fillRect(x + 8, y + 8, h.measureText(s.nombre).width + 24, 42); h.fillStyle = '#222'; h.fillText(s.nombre, x + 20, y + 38); }
          return { url: l.toDataURL('image/png'), vuelve };
        };
        const cuerpos = await hoja(false); const caras = window.conFoco ? await hoja(true) : null;
        return { cerca: window.verFinal(), giro: cuerpos.url, foco: caras?.url, poses: true, vuelve: cuerpos.vuelve, medidas: window.medidas };
      }
      const cercaUrl = window.ver('cerca', 1080);
      const c = document.createElement('canvas'); c.width = 1620; c.height = 540; const g = c.getContext('2d');
      for (const [i, v] of ['frente', 'lado', 'atras'].entries()) { const im = new Image(); im.src = window.ver(v, 540); await im.decode(); g.drawImage(im, i * 540, 0); }
      const giro = c.toDataURL('image/png'); let foco = null;
      if (window.conFoco) { c.height = 810; c.width = 1620; for (const [i, v] of ['frente', 'cerca'].entries()) { const im = new Image(); im.src = window.ver(v, 810, true); await im.decode(); g.drawImage(im, i * 810, 0); } foco = c.toDataURL('image/png'); }
      return { cerca: cercaUrl, giro, foco, medidas: window.medidas };
    });
    const n = numeroCaptura(dir) + 1;
    const guardar = (nombre, url) => fs.writeFileSync(path.join(dir, nombre), Buffer.from(url.split(',')[1], 'base64'));
    guardar(`vista_${n}.png`, cerca); guardar(`giro_${n}.png`, giro); if (foco) guardar(`foco_${n}.png`, foco);
    fs.copyFileSync(path.join(dir, 'pieza.js'), path.join(dir, `pieza_${n}.txt`));
    const avisos = [...errores];
    if (poses && !vuelve) avisos.push('Después de pasar por las poses, el reposo no queda idéntico al del principio: algo se acumula en poner().');
    if (!lugar && Math.abs(medidas.base) > 0.02 * medidas.alto) avisos.push(`La base está en y = ${medidas.base.toFixed(3)}; debe apoyar en y = 0.`);
    return { n, avisos, medidas, foco: Boolean(foco), lugar: Boolean(lugar), poses: Boolean(poses) };
  } finally { await navegador?.close(); await servidor.close(); }
}

/** Busca un dato por nombre en cualquier nivel de la respuesta. */
export const buscar = (o, patron) => { if (!o || typeof o !== 'object') return undefined; for (const [k, v] of Object.entries(o)) { if (patron.test(k) && typeof v !== 'object') return v; const x = buscar(v, patron); if (x !== undefined) return x; } return undefined; };

function preguntar(dir, texto, { conversacion, modelo, esfuerzo }) {
  const args = ['--mode', 'accept-edits', '--sandbox', '--effort', esfuerzo, '--output-format', 'json', '--print-timeout', '10m', '--add-dir', LECCIONES];
  if (modelo) args.push('--model', modelo);
  if (conversacion) args.push('--conversation', conversacion);
  args.push('--print', texto);
  return new Promise((ok, mal) => {
    const p = spawn('agy', args, { cwd: ESCUELA, stdio: ['ignore', 'pipe', 'pipe'] }); let sal = ''; let err = '';
    p.stdout.on('data', (d) => { sal += d; }); p.stderr.on('data', (d) => { err += d; });
    p.on('error', mal);
    p.on('close', (codigo) => {
      const reg = path.join(dir, 'registro'); fs.mkdirSync(reg, { recursive: true });
      fs.writeFileSync(path.join(reg, `${String(fs.readdirSync(reg).length + 1).padStart(2, '0')}.json`), sal || JSON.stringify({ error: err }));
      if (codigo !== 0) { mal(new Error(`agy terminó con código ${codigo}: ${(err || sal).trim().slice(0, 600)}`)); return; }
      let r; try { r = JSON.parse(sal); } catch { mal(new Error(`agy no devolvió JSON; mira ${path.relative(RAIZ, reg)}`)); return; }
      const id = conversacion || buscar(r, /^(conversation|session)_?id$/i);
      if (!id) { mal(new Error(`agy no dijo el número de conversación; mira ${path.relative(RAIZ, reg)}`)); return; }
      ok({ conversacion: id });
    });
  });
}

export const pedirInicio = (id, desde = null) => `Vas a construir UNA pieza 3D. Lee solo estos archivos y nada más:
1. ${LECCIONES}/SKILL.md (abre también sus imágenes de lecciones/).
2. ejercicios/${id}/encargo.md (abre también su referencia.png).
3. material/malla.js (las formas y materiales que ya existen; úsalos) y, si el encargo nombra otro archivo de material/, también ese.
${desde ? `ejercicios/${id}/pieza.js ya contiene la pieza aprobada de ${desde}: léela y edítala por partes; no la reescribas entera.` : `Escribe ejercicios/${id}/pieza.js.`} No toques ningún otro archivo ni ejecutes comandos: yo la dibujo y te devuelvo la imagen.`;
export const pedirMirada = (id, n, avisos, correccion = null, { foco = false, lugar = false, poses = false } = {}) => `${correccion ? `Quien dirige revisó tu pieza y dice:\n${correccion}\n\n` : ''}Tu pieza ya está dibujada. Abre todas estas imágenes a tamaño completo, también la referencia:
- ejercicios/${id}/vista_${n}.png
- ejercicios/${id}/giro_${n}.png ${poses ? '(todas las poses de cuerpo, con su nombre)' : lugar ? '(tus 3 tomas con un maniquí gris de 1.65 m, solo para juzgar tamaños)' : '(frente, lado y espalda)'}${foco ? `\n- ejercicios/${id}/foco_${n}.png (${poses ? 'las mismas poses, la cara de cerca' : 'primer plano: de frente y de tres cuartos'})` : ''}
- ejercicios/${id}/referencia.png
${avisos.length ? `\nEl visor avisa: ${avisos.join(' | ')}\n` : ''}
Primero añade a ejercicios/${id}/mirada.md un apartado «## Vuelta ${n}» con cuatro líneas: «Parece:» (qué diría alguien que no sabe qué es), «Partes:» (recorre la imagen y nombra cada parte con «bien» o «mal» y por qué, también las que no has tocado), «Falla mayor:» (una sola, la que más se nota de las que marcaste mal, dónde está y qué se ve) y «Cambio:» (qué forma cambias). Describe lo que VES en la imagen, no lo que dice tu código.
Después corrige en pieza.js solo esa falla. ${correccion ? 'Si la corrección de quien dirige contradice lo tuyo, manda la suya. ' : ''}Si de verdad no queda ninguna, escribe «Falla mayor: ninguna» y no cambies el código.`;

async function ronda(id, { vueltas, conversacion, correccion, ...op }) {
  const dir = carpeta(id); const estado = path.join(dir, 'conversacion.json'); let c = conversacion; const t0 = Date.now();
  if (!c) { ({ conversacion: c } = await preguntar(dir, pedirInicio(id, op.desde), op)); fs.writeFileSync(estado, JSON.stringify({ conversacion: c }, null, 2)); }
  const leer = () => fs.readFileSync(path.join(dir, 'pieza.js'), 'utf8'); let previo = null; let nota = correccion;
  let arreglos = 0;
  for (let v = 1; v <= vueltas; v += 1) {
    // Una pieza rota no gasta vuelta: se arregla (2 veces como máximo) y la corrección pendiente se entrega después.
    let foto; try { foto = await capturar(id); } catch (e) { if (!/no se dibuja/.test(e.message) || esFalloDelServidor(e.message) || arreglos >= 2) throw e; arreglos += 1; v -= 1; console.log(`[escuela] ${e.message}`); await preguntar(dir, `${e.message}\nCorrige pieza.js para que se dibuje.`, { ...op, conversacion: c }); previo = null; continue; }
    console.log(`[escuela] vuelta ${v}: ejercicios/${id}/vista_${foto.n}.png${foto.avisos.length ? ` · ${foto.avisos.join(' | ')}` : ''}`);
    previo = leer(); await preguntar(dir, pedirMirada(id, foto.n, foto.avisos, nota, foto), { ...op, conversacion: c }); nota = null;
    if (leer() === previo) break;
  }
  if (previo === null || leer() !== previo) { const f = await capturar(id); console.log(`[escuela] final: ejercicios/${id}/vista_${f.n}.png`); }
  console.log(`[escuela] ${Math.round((Date.now() - t0) / 1000)} s. Falta la revisión de quien dirige.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const val = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3); const hay = (k) => process.argv.includes(`--${k}`);
  try {
    const id = val('ejercicio'); const dir = carpeta(id); const esfuerzo = val('esfuerzo') || 'medium'; const vueltas = Number(val('vueltas') || 3);
    if (!ESFUERZOS.includes(esfuerzo)) throw new Error(`Esfuerzo permitido: ${ESFUERZOS.join(' o ')}. La calidad se busca mirando, no pensando más.`);
    if (!(vueltas >= 1 && vueltas <= 3)) throw new Error('Entre 1 y 3 vueltas.');
    const op = { esfuerzo, modelo: val('modelo'), vueltas };
    if (hay('capturar')) { const f = await capturar(id); if (enColab()) console.log(`@@FOTO@@${JSON.stringify(f)}`); console.log(`[escuela] ejercicios/${id}/vista_${f.n}.png y giro_${f.n}.png`); for (const a of f.avisos) console.log(`- ${a}`); }
    else if (hay('encargar')) { if (fs.existsSync(path.join(dir, 'pieza.js'))) throw new Error('Ya hay una pieza. Usa --devolver="…" para corregirla.'); const desde = val('desde'); if (desde) fs.copyFileSync(path.join(carpeta(desde), 'pieza.js'), path.join(dir, 'pieza.js')); await ronda(id, { ...op, desde }); }
    else if (val('devolver')) { const e = path.join(dir, 'conversacion.json'); if (!fs.existsSync(e)) throw new Error('Este ejercicio todavía no tiene conversación.'); fs.appendFileSync(path.join(dir, 'revision.md'), `- ${val('devolver')}\n`); await ronda(id, { ...op, vueltas: Number(val('vueltas') || 1), conversacion: JSON.parse(fs.readFileSync(e, 'utf8')).conversacion, correccion: val('devolver') }); }
    else throw new Error('Elige --encargar, --devolver="…" o --capturar.');
  } catch (e) { console.error(`[escuela] ${e.message}`); process.exit(1); }
}
