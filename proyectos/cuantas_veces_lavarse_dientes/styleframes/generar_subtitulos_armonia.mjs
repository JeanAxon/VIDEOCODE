import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const FUENTES_DIR = '/home/jean/Escritorio/VIDEOCODE/libreria/fuentes';
const OUT_PROY = '/home/jean/Escritorio/VIDEOCODE/proyectos/cuantas_veces_lavarse_dientes/styleframes';
const OUT_ART = '/home/jean/.gemini/antigravity/brain/ceffb0fa-5932-4733-a2bc-90da6085f312';

function fontFace(familia, archivo, peso = 700, estilo = 'normal') {
  const b64 = fs.readFileSync(path.join(FUENTES_DIR, archivo)).toString('base64');
  return `@font-face { font-family: '${familia}'; src: url(data:font/woff2;base64,${b64}) format('woff2'); font-weight: ${peso}; font-style: ${estilo}; }`;
}

const FONT_CSS = [
  fontFace('Plus Jakarta Sans', 'plus-jakarta-sans-700.woff2', 700, 'normal'),
  fontFace('Plus Jakarta Sans', 'plus-jakarta-sans-800.woff2', 800, 'normal'),
  fontFace('Instrument Serif', 'instrument-serif-400-italic.woff2', 400, 'italic'),
].join('\n');

const baseA1 = fs.readFileSync(path.join(OUT_PROY, 'generar_variantes_A.mjs'), 'utf8');
const matchCss = baseA1.match(/const CSS_COMUN = `([\s\S]*?)`;/);
const matchA1 = baseA1.match(/const HTML_A1 = `([\s\S]*?)`;\n\n\/\/ ===/);
const plantilla = matchA1[1]
  .replace('${CSS_COMUN}', matchCss[1])
  .replace('<style>', `<style>\n${FONT_CSS}\n`)
  .replace("font-family: 'Montserrat', 'DejaVu Sans', system-ui, sans-serif;", "font-family: 'Plus Jakarta Sans', system-ui, sans-serif;")
  .replace(
    '<div class="titular">DESPUÉS DE LOS <span class="acento">40</span><br>TUS DIENTES CAMBIAN</div>',
    `<div class="titular" style="text-transform:none;font-family:'Plus Jakarta Sans';font-weight:800;font-size:48px;line-height:1.06;letter-spacing:-0.02em">Después de los <span class="acento" style="font-family:'Instrument Serif';font-style:italic;font-weight:400;font-size:66px;letter-spacing:0">40 años</span><br>tus dientes cambian</div>`
  );

const variantes = [
  {
    id: 'sub_S1_dorado_limpio',
    badge: 'S1 · Dorado Limpio (Sin caja chillona)',
    karaokeHtml: `<div class="karaoke" style="font-family:'Plus Jakarta Sans';font-weight:700;font-size:35px;letter-spacing:-0.015em;color:rgba(241,247,255,0.78);text-shadow:0 4px 18px rgba(3,10,34,0.75)">Cepillarte tras comer <span style="color:#ffd166;font-weight:800;border-bottom:3px solid rgba(255,209,102,0.85);padding-bottom:2px;text-shadow:0 0 18px rgba(255,209,102,0.4)">lija</span> tu esmalte</div>`,
  },
  {
    id: 'sub_S2_cristal_editorial',
    badge: 'S2 · Cápsula Cristal + Dorado',
    karaokeHtml: `<div class="karaoke" style="top:882px;display:flex;justify-content:center"><div style="display:inline-block;padding:14px 28px;border-radius:18px;background:rgba(7,18,46,0.68);border:1.5px solid rgba(114,239,221,0.28);box-shadow:0 12px 30px rgba(3,10,34,0.45);font-family:'Plus Jakarta Sans';font-weight:700;font-size:32px;line-height:1.25;letter-spacing:-0.01em;color:rgba(241,247,255,0.84)">Cepillarte tras comer <span style="color:#ffd166;font-weight:800">lija</span> tu esmalte</div></div>`,
  },
  {
    id: 'sub_S3_espejo_serif',
    badge: 'S3 · Espejo Editorial (Jakarta + Serif Itálica)',
    karaokeHtml: `<div class="karaoke" style="top:882px;font-family:'Plus Jakarta Sans';font-weight:700;font-size:34px;line-height:1.2;letter-spacing:-0.015em;color:rgba(241,247,255,0.82);text-shadow:0 4px 18px rgba(3,10,34,0.75)">Cepillarte tras comer <span style="font-family:'Instrument Serif';font-style:italic;font-weight:400;font-size:50px;color:#ffd166;letter-spacing:0;text-shadow:0 0 20px rgba(255,209,102,0.45)">lija</span> tu esmalte</div>`,
  },
];

const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--disable-gpu'],
});

try {
  const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
  for (const v of variantes) {
    const html = plantilla
      .replace('Opción A1 · Anatómica Vibrante + Óptica Cine', v.badge)
      .replace('<div class="karaoke">CEPILLARTE TRAS COMER <span class="activo">LIJA</span> TU ESMALTE</div>', v.karaokeHtml);
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const p1 = path.join(OUT_PROY, `${v.id}.png`);
    const p2 = path.join(OUT_ART, `${v.id}.png`);
    await page.screenshot({ path: p1 });
    fs.copyFileSync(p1, p2);
    console.log('OK:', p1);
  }
} finally {
  await browser.close();
}
