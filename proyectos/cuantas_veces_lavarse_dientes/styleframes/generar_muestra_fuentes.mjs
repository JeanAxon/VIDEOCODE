import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const FUENTES_DIR = '/home/jean/Escritorio/VIDEOCODE/libreria/fuentes';
const OUT_PROY = '/home/jean/Escritorio/VIDEOCODE/proyectos/cuantas_veces_lavarse_dientes/styleframes';
const OUT_ART = '/home/jean/.gemini/antigravity/brain/ceffb0fa-5932-4733-a2bc-90da6085f312';
fs.mkdirSync(OUT_PROY, { recursive: true });

function fontFace(familia, archivo, peso = 700, estilo = 'normal') {
  const b64 = fs.readFileSync(path.join(FUENTES_DIR, archivo)).toString('base64');
  return `@font-face { font-family: '${familia}'; src: url(data:font/woff2;base64,${b64}) format('woff2'); font-weight: ${peso}; font-style: ${estilo}; }`;
}

const FONT_CSS = [
  fontFace('Plus Jakarta Sans', 'plus-jakarta-sans-700.woff2', 700, 'normal'),
  fontFace('Plus Jakarta Sans', 'plus-jakarta-sans-800.woff2', 800, 'normal'),
  fontFace('Instrument Serif', 'instrument-serif-400.woff2', 400, 'normal'),
  fontFace('Instrument Serif', 'instrument-serif-400-italic.woff2', 400, 'italic'),
  fontFace('Bricolage Grotesque', 'bricolage-grotesque-800.woff2', 800, 'normal'),
  fontFace('Fraunces', 'fraunces-700.woff2', 700, 'normal'),
  fontFace('Fraunces', 'fraunces-700-italic.woff2', 700, 'italic'),
  fontFace('DM Serif Display', 'dm-serif-display-400.woff2', 400, 'normal'),
  fontFace('DM Serif Display', 'dm-serif-display-400-italic.woff2', 400, 'italic'),
  fontFace('Playfair Display', 'playfair-display-700.woff2', 700, 'normal'),
  fontFace('Playfair Display', 'playfair-display-700-italic.woff2', 700, 'italic'),
  fontFace('Syne', 'syne-800.woff2', 800, 'normal'),
  fontFace('Outfit', 'outfit-800.woff2', 800, 'normal'),
  fontFace('Sora', 'sora-800.woff2', 800, 'normal'),
  fontFace('Space Grotesk', 'space-grotesk-700.woff2', 700, 'normal'),
].join('\n');

// 1) Hoja comparativa 6 combos tipográficos elegantes (1080x1320)
const HTML_CATALOGO = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><style>
  ${FONT_CSS}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1080px; height: 1320px; background: #07122b; color: #fff;
    font-family: 'Plus Jakarta Sans', sans-serif; padding: 36px;
  }
  h1 {
    text-align: center; font-size: 28px; font-weight: 800; letter-spacing: 0.06em;
    text-transform: uppercase; color: #72efdd; margin-bottom: 24px;
  }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
  .card {
    background: radial-gradient(circle at 50% 45%, #006da8 0%, #023b82 55%, #0b1638 100%);
    border: 2px solid rgba(114, 239, 221, 0.28); border-radius: 24px;
    padding: 26px 24px; height: 392px; display: flex; flex-direction: column;
    justify-content: space-between; position: relative; overflow: hidden;
  }
  .tag {
    align-self: flex-start; font-size: 13px; font-weight: 800; letter-spacing: 0.06em;
    text-transform: uppercase; padding: 6px 12px; border-radius: 999px;
    background: rgba(0, 245, 212, 0.16); border: 1.5px solid #00f5d4; color: #ccfbf1;
  }
  .titulo {
    text-align: center; line-height: 1.06; color: #ffffff;
    text-shadow: 0 6px 20px rgba(3, 10, 34, 0.5);
  }
  .acento { color: #ffd166; }
  .karaoke {
    text-align: center; font-size: 23px; line-height: 1.25; color: #f8fafc;
    text-shadow: 0 4px 12px rgba(3, 10, 34, 0.65);
  }
  .karaoke .hl {
    display: inline-block; padding: 2px 10px; border-radius: 8px;
    background: linear-gradient(135deg, #ff595e, #ff924c); color: #fff;
  }
  .nota { font-size: 13px; color: #bae6fd; text-align: center; opacity: 0.9; }
</style></head><body>
  <h1>6 Combos Tipográficos Elegantes — Sobre Estilo A1</h1>
  <div class="grid">
    <!-- Combo 1 -->
    <div class="card">
      <div class="tag">Combo 1 · Favorito · Jakarta + Instrument Serif</div>
      <div class="titulo" style="font-family:'Plus Jakarta Sans';font-weight:800;font-size:36px;letter-spacing:-0.02em">
        Después de los <span class="acento" style="font-family:'Instrument Serif';font-style:italic;font-weight:400;font-size:52px">40 años</span><br>tus dientes cambian
      </div>
      <div class="karaoke" style="font-family:'Plus Jakarta Sans';font-weight:800">
        Cepillarte tras comer <span class="hl">lija</span> tu esmalte
      </div>
      <div class="nota">Editorial de lujo · Tendencia #1 en Reels 2025–2026</div>
    </div>

    <!-- Combo 2 -->
    <div class="card">
      <div class="tag">Combo 2 · DM Serif Display + Outfit</div>
      <div class="titulo" style="font-family:'DM Serif Display';font-weight:400;font-size:40px;letter-spacing:-0.01em">
        Después de los <span class="acento" style="font-style:italic">40</span>,<br>tus dientes cambian
      </div>
      <div class="karaoke" style="font-family:'Outfit';font-weight:800">
        Cepillarte tras comer <span class="hl">lija</span> tu esmalte
      </div>
      <div class="nota">Revista médica / documental serio · Más cuerpo en móvil</div>
    </div>

    <!-- Combo 3 -->
    <div class="card">
      <div class="tag">Combo 3 · Fraunces Soft + Plus Jakarta</div>
      <div class="titulo" style="font-family:'Fraunces';font-weight:700;font-size:37px;letter-spacing:-0.02em">
        Después de los <span class="acento" style="font-style:italic">40</span><br>tus dientes cambian
      </div>
      <div class="karaoke" style="font-family:'Plus Jakarta Sans';font-weight:800">
        Cepillarte tras comer <span class="hl">lija</span> tu esmalte
      </div>
      <div class="nota">Cálida, orgánica y premium · Estilo The Atlantic</div>
    </div>

    <!-- Combo 4 -->
    <div class="card">
      <div class="tag">Combo 4 · Bricolage Grotesque + Sora</div>
      <div class="titulo" style="font-family:'Bricolage Grotesque';font-weight:800;font-size:37px;letter-spacing:-0.02em">
        DESPUÉS DE LOS <span class="acento">40</span><br>TUS DIENTES CAMBIAN
      </div>
      <div class="karaoke" style="font-family:'Sora';font-weight:800">
        Cepillarte tras comer <span class="hl">lija</span> tu esmalte
      </div>
      <div class="nota">Explicador moderno tipo Vox / Wired · Súper nítida</div>
    </div>

    <!-- Combo 5 -->
    <div class="card">
      <div class="tag">Combo 5 · Playfair Display + Plus Jakarta</div>
      <div class="titulo" style="font-family:'Playfair Display';font-weight:700;font-size:37px">
        Después de los <span class="acento" style="font-style:italic">40</span><br>tus dientes cambian
      </div>
      <div class="karaoke" style="font-family:'Plus Jakarta Sans';font-weight:700">
        Cepillarte tras comer <span class="hl">lija</span> tu esmalte
      </div>
      <div class="nota">Elegancia clásica editorial · Alta credibilidad adulta</div>
    </div>

    <!-- Combo 6 -->
    <div class="card">
      <div class="tag">Combo 6 · Syne ExtraBold + Space Grotesk</div>
      <div class="titulo" style="font-family:'Syne';font-weight:800;font-size:31px;letter-spacing:-0.02em">
        DESPUÉS DE LOS <span class="acento">40</span><br>TUS DIENTES CAMBIAN
      </div>
      <div class="karaoke" style="font-family:'Space Grotesk';font-weight:700">
        Cepillarte tras comer <span class="hl">lija</span> tu esmalte
      </div>
      <div class="nota">Vanguardia científica / diseño arquitectónico</div>
    </div>
  </div>
</body></html>`;

// 2) Frame 0 completo 720x1280 de Opción A1 con Combo 1 aplicado (Plus Jakarta Sans + Instrument Serif Italic)
const baseA1 = fs.readFileSync(path.join(OUT_PROY, 'generar_variantes_A.mjs'), 'utf8');
const matchCss = baseA1.match(/const CSS_COMUN = `([\s\S]*?)`;/);
const matchA1 = baseA1.match(/const HTML_A1 = `([\s\S]*?)`;\n\n\/\/ ===/);
let htmlA1Combo1 = matchA1[1].replace('${CSS_COMUN}', matchCss[1]);
htmlA1Combo1 = htmlA1Combo1.replace(
  '<style>',
  `<style>\n${FONT_CSS}\n`
).replace(
  "font-family: 'Montserrat', 'DejaVu Sans', system-ui, sans-serif;",
  "font-family: 'Plus Jakarta Sans', system-ui, sans-serif;"
).replace(
  'Opción A1 · Anatómica Vibrante + Óptica Cine',
  'A1 + Combo 1 · Plus Jakarta + Instrument Serif'
).replace(
  '<div class="titular">DESPUÉS DE LOS <span class="acento">40</span><br>TUS DIENTES CAMBIAN</div>',
  `<div class="titular" style="text-transform:none;font-family:'Plus Jakarta Sans';font-weight:800;font-size:48px;line-height:1.06;letter-spacing:-0.02em">Después de los <span class="acento" style="font-family:'Instrument Serif';font-style:italic;font-weight:400;font-size:66px;letter-spacing:0">40 años</span><br>tus dientes cambian</div>`
).replace(
  '<div class="karaoke">CEPILLARTE TRAS COMER <span class="activo">LIJA</span> TU ESMALTE</div>',
  `<div class="karaoke" style="font-family:'Plus Jakarta Sans';font-weight:800;font-size:36px;letter-spacing:-0.015em">Cepillarte tras comer <span class="activo">lija</span> tu esmalte</div>`
);

const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--disable-gpu'],
});

try {
  const pCat = await browser.newPage({ viewport: { width: 1080, height: 1320 } });
  await pCat.setContent(HTML_CATALOGO, { waitUntil: 'load' });
  await pCat.evaluate(() => document.fonts.ready);
  const fCat1 = path.join(OUT_PROY, 'catalogo_6_combos_fuentes.png');
  const fCat2 = path.join(OUT_ART, 'catalogo_6_combos_fuentes.png');
  await pCat.screenshot({ path: fCat1 });
  fs.copyFileSync(fCat1, fCat2);

  const pA1 = await browser.newPage({ viewport: { width: 720, height: 1280 } });
  await pA1.setContent(htmlA1Combo1, { waitUntil: 'load' });
  await pA1.evaluate(() => document.fonts.ready);
  const fA1_1 = path.join(OUT_PROY, 'opcion_A1_combo1_fuentes.png');
  const fA1_2 = path.join(OUT_ART, 'opcion_A1_combo1_fuentes.png');
  await pA1.screenshot({ path: fA1_1 });
  fs.copyFileSync(fA1_1, fA1_2);

  console.log('OK:', fCat1, fA1_1);
} finally {
  await browser.close();
}
