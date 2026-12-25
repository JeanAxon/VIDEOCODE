// Prueba del choque entre subtítulos, bocas y letras, con una página mínima: npm run probar:cierre
import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { medirCuadro, resumirMediciones } from './auditoria_visual.mjs';
import { abrirNavegador, enColab } from './equipo_local.mjs';

const caja = (atributos, x, y, w, h, dentro = '') => `<div ${atributos} style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px">${dentro}</div>`;
const subtitulo = (y, texto = 'raro no duele y') => `<div class="subtitulo" style="position:absolute;left:40px;top:${y}px;width:640px;text-align:center;font:700 44px sans-serif">${texto}</div>`;

test('detecta el subtítulo sobre una boca o unas letras, y solo entonces', { skip: !enColab() && 'abre un navegador: npm run colab:correr -- --proyecto=<id> -- node --test scripts/probar_subtitulos.mjs' }, async () => {
  const navegador = await abrirNavegador(chromium);
  try {
    const pagina = await navegador.newPage({ viewport: { width: 720, height: 1280 } });
    const medir = async (html, veces = 2) => {
      await pagina.setContent(`<body style="margin:0"><div id="app" style="position:absolute;width:720px;height:1280px">${html}</div></body>`);
      const m = await pagina.evaluate(medirCuadro);
      const r = resumirMediciones(Array.from({ length: veces }, (_, i) => ({ beat: 'beat_01', t: i / 2, ...m })));
      const deSubtitulos = (lista) => lista.filter((x) => x.includes('el subtítulo pisa')); // las demás reglas no son de esta prueba
      return { fallos: deSubtitulos(r.fallos), avisos: deSubtitulos(r.avisos) };
    };
    const boca = (y) => caja('data-vc-personaje="nino"', 100, 300, 520, 700, caja('data-vc-boca="nino"', 180, y - 300, 160, 40));
    assert.match((await medir(boca(910) + subtitulo(905))).fallos.join(), /pisa la boca de «nino»/);
    assert.match((await medir(caja('data-vc-letras="tabla"', 260, 900, 200, 60) + subtitulo(905))).fallos.join(), /pisa las letras de «tabla»/);
    // Separados, a un lado del texto o sin texto: nada que decir.
    for (const html of [boca(700) + subtitulo(905), caja('data-vc-letras="tabla"', 0, 905, 90, 50) + subtitulo(905), boca(910) + subtitulo(905, '')]) {
      const r = await medir(html);
      assert.deepEqual([...r.fallos, ...r.avisos], []);
    }
    // Un instante, o una boca estimada desde el rostro: aviso, nunca bloqueo.
    const instante = await medir(boca(910) + subtitulo(905), 1);
    assert.deepEqual([instante.fallos.length, instante.avisos.length], [0, 1]);
    const estimada = await medir(caja('data-vc-personaje="nino"', 160, 600, 400, 400, caja('data-vc-rostro="nino"', 0, 0, 400, 400)) + subtitulo(870));
    assert.deepEqual([estimada.fallos.length, estimada.avisos.length], [0, 1]);
  } finally { await navegador.close(); }
});
