// Beat 02 — La llamada al banco (la intriga sigue abierta):
// «Llamé al banco temblando.» -> protagonista con celular al oído, temblando.
// «Me dijeron que había una orden de un juez.» -> entra documento ORDEN JUDICIAL con sello.
// «Y el nombre en la demanda no era el mío.» -> línea DEMANDADO tachada en negro con ??? pulsando + shock.

import {
  ease, tramo, componerBeatPapel2D, montarVelosProtectores,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearCamaraBeat, transicionActo,
} from '../utileria/escenaComicPro.js';
import { crearPersonajeComicArticulado } from '../utileria/personajeComicArticulado.js';

export const beat02 = componerBeatPapel2D({
  numero: 2,
  anclas: ANCLAS,
  fondo: PALETAS.noche.fondo1,
  velos: false,
  titular: { texto: 'ORDEN DE UN JUEZ', palabraAcento: 'JUEZ', color: '#FFFFFF', colorAcento: '#FF1E42' },
  bomba: { texto: 'NO ERA MI NOMBRE', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(2),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'noche', 2);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const cam = crearCamaraBeat(svgH);

    const prota = crearPersonajeComicArticulado(cam.g, {
      camisa: '#1D4E89', camisaSombra: '#12263A',
      piel: '#F2B892', pielSombra: '#C4845C',
      pelo: '#141824', rimColor: '#FF2A4B',
      barba: true, exprInicial: 'preocupado',
    });
    // Celular en la mano derecha
    const gCel = svgEl('g', {}, prota.socketManoDer);
    svgEl('rect', { x: -18, y: -10, width: 36, height: 64, rx: 8, fill: '#0F172A', stroke: '#38E8FF', 'stroke-width': 4 }, gCel);
    svgEl('rect', { x: -12, y: -2, width: 24, height: 40, rx: 4, fill: '#1E3A5F' }, gCel);

    // Ondas de llamada saliendo del celular
    const ondas = [0, 1, 2].map(() => svgEl('path', {
      d: 'M0,-22 A22,22 0 0,1 0,22', fill: 'none', stroke: '#38E8FF', 'stroke-width': 5, 'stroke-linecap': 'round',
    }, cam.g));

    // Documento ORDEN JUDICIAL
    const gOrden = svgEl('g', {}, cam.g);
    svgEl('rect', { x: -170, y: -210, width: 340, height: 420, rx: 18, fill: '#05070C', opacity: '0.45', transform: 'translate(12,16)' }, gOrden);
    svgEl('rect', { x: -170, y: -210, width: 340, height: 420, rx: 18, fill: '#FFFDF7', stroke: '#080B10', 'stroke-width': 7 }, gOrden);
    svgEl('rect', { x: -170, y: -210, width: 340, height: 64, rx: 14, fill: '#7F1D1D' }, gOrden);
    textoSeguro(gOrden, 'ORDEN JUDICIAL', { x: 0, y: -168, fs: 28, anchoMax: 300, color: '#FFFFFF' });
    textoSeguro(gOrden, 'EMBARGO DE CUENTA', { x: 0, y: -110, fs: 20, anchoMax: 300, color: '#0F172A' });
    for (let i = 0; i < 3; i += 1) {
      svgEl('line', { x1: -140, y1: -70 + i * 30, x2: 140 - i * 40, y2: -70 + i * 30, stroke: '#CBD5E1', 'stroke-width': 7, 'stroke-linecap': 'round' }, gOrden);
    }
    textoSeguro(gOrden, 'DEMANDADO:', { x: -140, y: 60, fs: 20, anchoMax: 160, color: '#475569', ancla: 'start' });
    const barraNegra = svgEl('rect', { x: -140, y: 76, width: 280, height: 46, rx: 6, fill: '#080B10' }, gOrden);
    const txtInterroga = textoSeguro(gOrden, '? ? ?', { x: 0, y: 110, fs: 32, anchoMax: 240, color: '#FF2A4B' });
    // Sello circular del juzgado
    const gSelloJuez = svgEl('g', { transform: 'translate(90, 165)' }, gOrden);
    svgEl('circle', { cx: 0, cy: 0, r: 40, fill: 'none', stroke: '#DC2626', 'stroke-width': 6 }, gSelloJuez);
    textoSeguro(gSelloJuez, 'JUEZ', { x: 0, y: 8, fs: 20, anchoMax: 60, color: '#DC2626' });

    return { fondo, fx, cam, prota, gCel, ondas, gOrden, barraNegra, txtInterroga, gSelloJuez };
  },
  render(o, t, { duracion }) {
    o.fondo.actualizar(t);
    const tOrden = duracion * 0.3;
    const tNombre = duracion * 0.62;

    const pOrden = ease.back(tramo(t, tOrden, tOrden + 0.45));
    const pNombre = ease.out(tramo(t, tNombre, tNombre + 0.35));
    const shock = t >= tNombre;

    o.cam.aplicar({
      x: 360 + pNombre * 70,
      y: 555 - pNombre * 10,
      zoom: 0.98 + pOrden * 0.04 + pNombre * 0.12,
    });

    o.prota.actualizar(t, {
      x: 175, y: 520, s: 0.95,
      expr: shock ? 'shock' : 'preocupado',
      inclinacionTorso: shock ? -8 * pNombre : 0,
      miradaX: t >= tOrden ? 5 : 2, miradaY: 0,
      hablando: t < duracion - 0.2, sudor: true,
      temblor: shock && t < tNombre + 0.6 ? 7 : 2.2,
    });
    // Celular pegado al oído: brazo derecho flexionado hacia la sien
    o.prota.brazoDer.ponerAngulos(-128, -112, 0);
    o.prota.brazoDer.ponerPoseMano('puno');
    if (shock) {
      o.prota.brazoIzq.ponerAngulos(14 + pNombre * 102, 16 + pNombre * 92, 0);
    } else {
      o.prota.brazoIzq.ponerAngulos(16, 22, 0);
    }
    o.prota.brazoIzq.ponerPoseMano('abierta');

    // Ondas de llamada pulsando junto a la cabeza
    o.ondas.forEach((onda, i) => {
      const k = ((t * 1.6) + i / 3) % 1;
      ponerTransform(onda, { x: 290 + k * 46, y: 400, s: 0.7 + k * 0.9, op: (1 - k) * (shock ? 0.3 : 0.9) });
    });

    ponerTransform(o.gOrden, {
      x: 520 + (1 - pOrden) * 260,
      y: 560,
      s: 0.92,
      r: 4 - pOrden * 6,
      op: t < tOrden ? 0 : 1,
    });
    const pSello = ease.back(tramo(t, tOrden + 0.5, tOrden + 0.8));
    o.gSelloJuez.setAttribute('transform', `translate(90, 165) scale(${pSello.toFixed(3)}) rotate(-14)`);

    // La barra negra tiembla y los ??? pulsan: el nombre sigue oculto
    const pulso = shock ? 0.5 + Math.sin(t * 10) * 0.5 : 0;
    o.barraNegra.setAttribute('fill', shock ? (pulso > 0.5 ? '#2A0A0A' : '#080B10') : '#080B10');
    o.txtInterroga.setAttribute('opacity', shock ? (0.55 + pulso * 0.45).toFixed(2) : '0');

    o.fx.flash(tramo(t, tNombre - 0.04, tNombre + 0.16), { color: '#FF1E42', opacidadMax: 0.38 });
    o.fx.lineasImpacto(tramo(t, tNombre, tNombre + 0.5), { color: '#FF1E42' });
  },
});
