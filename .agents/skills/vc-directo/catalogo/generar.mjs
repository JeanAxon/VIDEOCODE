// Se ejecuta en Colab (--paso=guardar o catalogo): retrata y mide cada pieza 3D copiada a un proyecto de paso.
//   node generar.mjs <proyecto de paso>
import fs from 'node:fs';
import path from 'node:path';
const RAIZ = process.cwd();
const ID = process.argv[2];
const proyecto = path.join(RAIZ, 'proyectos', ID), salida = path.join(RAIZ, 'salida', ID, 'catalogo');

const { createServer } = await import('vite');
const { chromium } = await import('playwright-core');
const { abrirNavegador } = await import(path.join(RAIZ, 'scripts/equipo_local.mjs'));
const { abrirProyecto, procesosDeRender } = await import(path.join(RAIZ, 'scripts/paginas_paralelas.mjs'));
const piezas = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(proyecto, 'piezas_banco.json'), 'utf8')).map((p) => [p.pieza, p]));
fs.rmSync(salida, { recursive: true, force: true }); fs.mkdirSync(path.join(salida, 'fotos'), { recursive: true });
const servidor = await createServer({ configFile: path.join(RAIZ, 'vite.config.mjs'), server: { host: '127.0.0.1', port: 0, hmr: false, watch: null }, logLevel: 'silent' });
await servidor.listen();
const url = `http://127.0.0.1:${servidor.httpServer.address().port}/proyectos/${ID}/motor/catalogo/index.html`;
const navegador = await abrirNavegador(chromium, { gpu: true });
const abrir = () => abrirProyecto(navegador, { url });
let p0 = await abrir();
const rutas = (await p0.evaluate(() => window.modulos)).map((r) => [r, r.match(/_reuso\/([^/]+)\/utileria\/(.+)$/)]).filter(([, m]) => m && piezas[`${m[1]}/${m[2]}`]).map(([r, m]) => [r, `${m[1]}/${m[2]}`]);
const catalogo = [], fallos = []; let i = 0;
await Promise.all(Array.from({ length: Math.min(5, procesosDeRender()) }, async (_, k) => {
  let p = k ? await abrir() : p0;
  while (i < rutas.length) {
    const [ruta, pieza] = rutas[i]; i += 1;
    try {
      const r = await Promise.race([p.evaluate((x) => window.probar(x), ruta), new Promise((_, no) => { setTimeout(() => no(new Error('más de 90 s')), 90000); })]);
      for (const { foto, ...e } of r.lista) {
        const f = `${pieza.replace(/\.js$/, '').replace(/\W+/g, '_')}__${e.nombre.replace(/\W+/g, '_')}.jpg`;
        fs.writeFileSync(path.join(salida, 'fotos', f), Buffer.from(foto.split(',')[1], 'base64'));
        catalogo.push({ pieza, ...e, descripcion: piezas[pieza].descripcion, foto: f });
      }
      fallos.push(...r.fallos.map((x) => ({ pieza, ...x })));
    } catch (e) { fallos.push({ pieza, motivo: e.message.slice(0, 200) }); await p.close().catch(() => {}); p = await abrir(); }
  }
}));
catalogo.sort((a, b) => (a.pieza + a.nombre).localeCompare(b.pieza + b.nombre));
fs.writeFileSync(path.join(salida, 'catalogo.json'), JSON.stringify(catalogo));
fs.writeFileSync(path.join(salida, 'fallos.json'), JSON.stringify(fallos));
console.log(`${catalogo.length} piezas retratadas, ${fallos.length} fallos`);
await navegador.close(); await servidor.close();
