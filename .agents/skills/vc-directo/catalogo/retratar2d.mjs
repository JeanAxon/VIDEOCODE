// Se ejecuta en Colab (--paso=catalogo2d): fotografía cada ficha 2D. node retratar2d.mjs <proyecto de paso>
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const RAIZ = process.cwd();
const datos = path.join(RAIZ, 'proyectos', process.argv[2]), salida = path.join(RAIZ, 'salida', process.argv[2], 'catalogo');
const { chromium } = await import('playwright-core');
const { abrirNavegador } = await import(pathToFileURL(path.join(RAIZ, 'scripts/equipo_local.mjs')));
fs.rmSync(salida, { recursive: true, force: true }); fs.mkdirSync(path.join(salida, 'fotos'), { recursive: true });
const { lista, defs, letra } = JSON.parse(fs.readFileSync(path.join(datos, 'fichas2d.json'), 'utf8'));
const navegador = await abrirNavegador(chromium, { gpu: true });
const p = await navegador.newPage({ viewport: { width: 300, height: 300 } });
await p.setContent(`<style>@font-face{font-family:'Bricolage Grotesque';src:url(data:font/woff2;base64,${letra});font-weight:800}body{margin:0;background:#b9c4cc}</style><svg id="s" xmlns="http://www.w3.org/2000/svg" width="300" height="300">${defs}<g id="g"></g></svg>`);
await p.evaluate(() => document.fonts.load("800 20px 'Bricolage Grotesque'"));
const fallos = [];
for (const { foto, svg, entero } of lista) {
  const bien = await p.evaluate(({ svg, entero }) => {
    const g = document.getElementById('g'); g.innerHTML = svg;
    let { x, y, width: w, height: h } = g.getBBox();
    if (entero) [x, y, w, h] = [0, 280, 720, 720]; // un lugar: el cuadrado central del cuadro vertical
    const m = Math.max(w, h) * (entero ? 0 : 0.05);
    document.getElementById('s').setAttribute('viewBox', `${x - m} ${y - m} ${w + 2 * m} ${h + 2 * m}`);
    return w > 1 && h > 1;
  }, { svg, entero });
  if (!bien) { fallos.push({ foto, motivo: 'no se ve nada' }); continue; }
  await p.screenshot({ path: path.join(salida, 'fotos', foto), type: 'jpeg', quality: 85 });
}
fs.writeFileSync(path.join(salida, 'fallos.json'), JSON.stringify(fallos));
console.log(`${lista.length - fallos.length} fichas 2D retratadas, ${fallos.length} fallos`);
await navegador.close();
