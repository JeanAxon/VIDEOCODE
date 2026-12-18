// beat_11 — «PEOR EN LA APP» · Acto 2: smartphone TRANSFERIR -> chinchetas IP, GPS, TU NOMBRE -> marco rojo RASTRO.
import { ease, tramo, mezcla, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarAppRastro(padre) {
  const g = grupoPapel(padre, 360, 585);

  // Marco rojo final RASTRO DIGITAL
  const gMarco = svgEl('g', { opacity: 0 }, g);
  svgEl('rect', { x: -278, y: -215, width: 556, height: 430, rx: 24, fill: 'none', stroke: C_CAJERO.rojo, 'stroke-width': 7, 'stroke-dasharray': '22 10' }, gMarco);

  // Smartphone central
  const gTel = svgEl('g', { transform: 'translate(0, 0)' }, g);
  sombraPapel(gTel, -108, -195, 216, 390, 28, 8, 10);
  svgEl('rect', { x: -108, y: -195, width: 216, height: 390, rx: 28, fill: C_CAJERO.tinta, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gTel);
  svgEl('rect', { x: -92, y: -162, width: 184, height: 320, rx: 16, fill: C_CAJERO.blanco }, gTel);
  svgEl('rect', { x: -92, y: -162, width: 184, height: 52, rx: 12, fill: C_CAJERO.azul }, gTel);
  textoSvg(gTel, 'APP BANCO', { x: 0, y: -128, fs: 22, color: C_CAJERO.blanco });
  textoSvg(gTel, '$5,000', { x: 0, y: -42, fs: 42, color: C_CAJERO.tinta, mono: true });
  const gBtn = svgEl('g', { transform: 'translate(0, 58)' }, gTel);
  const btnRect = svgEl('rect', { x: -80, y: -28, width: 160, height: 56, rx: 14, fill: C_CAJERO.verde, stroke: C_CAJERO.tinta, 'stroke-width': 4.5 }, gBtn);
  const btnTxt = textoSvg(gBtn, 'TRANSFERIR', { x: 0, y: 7, fs: 18, color: C_CAJERO.blanco });

  // Tres etiquetas flotantes clavadas con chincheta roja fuera de la pantalla del teléfono
  const etiquetas = [
    { texto: 'IP: 190.12.8', sub: 'DIRECCIÓN RED', x: -206, y: -128, rot: -6 },
    { texto: 'GPS: -0.18', sub: 'UBICACIÓN', x: 206, y: -112, rot: 5 },
    { texto: 'TU NOMBRE', sub: 'CUENTA DESTINO', x: 198, y: 112, rot: -4 },
  ].map((et) => {
    const ge = svgEl('g', { transform: `translate(${et.x}, ${et.y}) rotate(${et.rot})`, opacity: 0 }, g);
    sombraPapel(ge, -98, -42, 196, 84, 14, 5, 6);
    svgEl('rect', { x: -98, y: -42, width: 196, height: 84, rx: 14, fill: C_CAJERO.oro, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, ge);
    svgEl('circle', { cx: 0, cy: -42, r: 12, fill: C_CAJERO.rojo, stroke: C_CAJERO.tinta, 'stroke-width': 3.5 }, ge);
    textoSvg(ge, et.sub, { x: 0, y: -10, fs: 14, color: C_CAJERO.cafe });
    textoSvg(ge, et.texto, { x: 0, y: 22, fs: 23, color: C_CAJERO.tinta, mono: true });
    return { ge, ...et };
  });

  return { el: g, gMarco, gTel, gBtn, btnRect, btnTxt, etiquetas };
}

export const beat11 = componerBeatPapel2D({
  numero: 11,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[11].fondo,
  titular: {
    texto: 'PEOR EN LA APP',
    palabraAcento: 'LA APP',
    colorAcento: C_CAJERO.rojo,
    y: 148,
  },
  bomba: {
    texto: 'RASTRO TOTAL',
    fondo: C_CAJERO.rojo,
    color: C_CAJERO.blanco,
    t: 4.42,
    y: 290,
  },
  transicion: transicionBeatNumero(11),
  construir({ capas, ctx }) {
    const amb = poblarFondoCajero(capas, 11, { semilla: 111 });
    const app = armarAppRastro(capas.heroe);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, app, fx };
  },
  render(o, t, { sfx, duracion }) {
    const tAbrir = sfx('banco_cc0/ui_abrir_01', 0.04);
    const tVibra = sfx('telefono_vibra', 1.53);
    const tClick = sfx('click_ui', 4.42);
    const tTick = sfx('banco_cc0/tick_01', 5.78);
    const tMarco = sfx('banco_cc0/boom_profundo_01', 7.82);

    o.amb.animar(t);

    const qEnt = tramo(t, tAbrir, tAbrir + 0.42, ease.back);
    const vibX = t >= tVibra && t < tClick ? Math.sin(t * 48) * 6 : 0;
    const qClick = t >= tClick - 0.05 ? tramo(t, tClick - 0.05, tClick + 0.35, ease.back) : 0;
    const qTick = t >= tTick - 0.05 ? tramo(t, tTick - 0.05, tTick + 0.35, ease.back) : 0;
    const qMarco = t >= tMarco - 0.05 ? tramo(t, tMarco - 0.05, tMarco + 0.35, ease.back) : 0;

    ponerGrupo(o.app.el, { x: 360, y: 585 + Math.sin(t * 2.1) * 4, s: qEnt });
    o.app.gTel.setAttribute('transform', `translate(${vibX.toFixed(1)}, 0) rotate(${(vibX * 0.4).toFixed(2)})`);

    const btnS = 1 - 0.14 * Math.sin(Math.min(1, qClick) * Math.PI);
    o.app.gBtn.setAttribute('transform', `translate(0, 58) scale(${btnS.toFixed(3)})`);
    o.app.btnRect.setAttribute('fill', t >= tClick ? C_CAJERO.rojo : C_CAJERO.verde);
    o.app.btnTxt.textContent = t >= tClick ? 'ENVIADO!' : 'TRANSFERIR';

    // Etiquetas brotan secuencialmente en F2
    const triggers = [tClick, tTick, tTick + 0.65];
    o.app.etiquetas.forEach((et, i) => {
      const ti = triggers[i];
      const qE = t >= ti - 0.04 ? tramo(t, ti - 0.04, ti + 0.35, ease.back) : 0;
      et.ge.style.opacity = String(t >= ti - 0.04 ? qE.toFixed(2) : '0');
      const yOsc = et.y + Math.sin(t * 3.1 + i * 1.4) * 5;
      et.ge.setAttribute('transform', `translate(${mezcla(0, et.x, qE).toFixed(1)}, ${yOsc.toFixed(1)}) rotate(${et.rot}) scale(${qE.toFixed(3)})`);
    });

    // Marco rojo en F3
    o.app.gMarco.style.opacity = String(t >= tMarco - 0.04 ? qMarco.toFixed(2) : '0');
    o.app.gMarco.setAttribute('transform', `scale(${mezcla(1.12, 1.0, qMarco).toFixed(3)})`);

    o.fx.vigneta(qMarco * 0.45, { color: 'rgba(217,56,41,0.5)' });
    o.fx.lineasImpacto(t / duracion, { inicio: tClick / duracion, duracion: 0.12, color: C_CAJERO.azul });
  },
});
