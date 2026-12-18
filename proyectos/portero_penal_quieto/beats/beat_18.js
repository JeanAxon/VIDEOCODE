// beat_18 — «ILUSIÓN DE CONTROL» · Botón elevador ×10 + whip-pan a fila del súper + puertas cerrando (Stupy Doo v5)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C_PENAL, svgEl, poblarFondoStupy, montarGrupo } from '../utileria/estadio.js';
import { asegurarDefsStudio, escribirTexto } from '../utileria/stupy_morph.js';

export const beat18 = componerBeatPapel2D({
  numero: 18,
  anclas: ANCLAS,
  fondo: C_PENAL.obsidiana,
  velos: { color: C_PENAL.obsidiana, opacidadSup: 0.9, opacidadInf: 0.86 },
  titular: {
    texto: 'ILUSIÓN DE CONTROL',
    palabraAcento: 'ILUSIÓN',
    relleno: '#FFFFFF',
    colorAcento: C_PENAL.bermellon,
    trazoColor: 'transparent',
    sobrio: true,
    fs: 46,
    y: 122,
  },
  bomba: false,
  camara: (_t, { duracion }) => ({
    zoom: [1.0, 1.05],
    rot: [0.4, -0.5],
    pan: [[0, 0], [0, -8]],
    orig: [360, 560],
    punch: [{ t: duracion * 0.44, amp: 0.05 }, { t: duracion * 0.78, amp: 0.045 }],
  }),
  transicion: false,
  construir({ ctx, capas }) {
    const atmosfera = poblarFondoStupy(capas, 'obsidiana', { semilla: 1818 });
    const g = montarGrupo(capas.heroe, 360, 0);
    asegurarDefsStudio(g.ownerSVGElement, 'st18');

    // ESCENA 1 (0..48%): Panel minimalista de elevador con botón presionado ×10
    const gElev = svgEl('g', { transform: 'translate(0, 550)' }, g);
    svgEl('rect', { x: -165, y: -235, width: 330, height: 470, rx: 18, fill: '#171922', stroke: '#323548', 'stroke-width': 2.5 }, gElev);
    // Display LED superior
    svgEl('rect', { x: -115, y: -195, width: 230, height: 74, rx: 8, fill: '#0A0B0F', stroke: '#2A2C3B', 'stroke-width': 1.5 }, gElev);
    const tPiso = svgEl('text', { x: 0, y: -144, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 40, fill: C_PENAL.bermellon }, gElev);
    tPiso.textContent = 'PISO 07';
    // Botón circular iluminado + ondas de clic repetido
    const ondaClic = svgEl('circle', { cx: 0, cy: 14, r: 72, fill: 'none', stroke: C_PENAL.lima, 'stroke-width': 3.5, opacity: 0 }, gElev);
    const btnAnillo = svgEl('circle', { cx: 0, cy: 14, r: 68, fill: '#1F2230', stroke: C_PENAL.lima, 'stroke-width': 4 }, gElev);
    const btnIcon = svgEl('path', { d: 'M 0 -10 L 22 22 L -22 22 Z', fill: C_PENAL.lima }, gElev);
    const tClicks = svgEl('text', { x: 0, y: 132, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 44, fill: '#FFFFFF' }, gElev);
    tClicks.textContent = '×1';
    const tNoMas = svgEl('text', { x: 0, y: 174, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 17, fill: '#9A9CAB' }, gElev);
    tNoMas.textContent = 'NO BAJA MÁS RÁPIDO';

    // ESCENA 2 (48..100%): Whip-pan a 2 filas cenitales del súper (cápsula cambia de fila A -> B y la fila A avanza!)
    const gSuper = svgEl('g', { transform: 'translate(760, 550)' }, g);
    svgEl('line', { x1: -260, y1: -185, x2: 260, y2: -185, stroke: '#FFFFFF', 'stroke-width': 2.5, opacity: 0.45 }, gSuper);
    const tCajaA = svgEl('text', { x: -128, y: -206, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 19, fill: C_PENAL.lima }, gSuper);
    tCajaA.textContent = 'CAJA A';
    const tCajaB = svgEl('text', { x: 128, y: -206, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 19, fill: '#7B8DFF' }, gSuper);
    tCajaB.textContent = 'CAJA B';

    // 4 clientes en Fila A (avanzan rápido apenas te cambias!) y 4 en Fila B (bloqueados)
    const filaA = [];
    const filaB = [];
    for (let i = 0; i < 4; i += 1) {
      filaA.push(svgEl('circle', { cx: -128, cy: -120 + i * 74, r: 22, fill: '#35384A', stroke: '#6A6E88', 'stroke-width': 2 }, gSuper));
      filaB.push(svgEl('circle', { cx: 128, cy: -120 + i * 74, r: 22, fill: '#35384A', stroke: '#6A6E88', 'stroke-width': 2 }, gSuper));
    }
    // TÚ (cápsula/punto bermellón) saltando de Fila A hacia el fondo de Fila B!
    const tuPunto = svgEl('circle', { cx: -128, cy: 176, r: 26, fill: 'url(#st18_roja)' }, gSuper);
    const tuTxt = svgEl('text', { x: -128, y: 183, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 15, fill: '#FFFFFF' }, gSuper);
    tuTxt.textContent = 'TÚ';
    const flechaCambio = svgEl('path', { d: 'M -96 176 Q 0 118 96 176', fill: 'none', stroke: C_PENAL.bermellon, 'stroke-width': 3.5, 'stroke-dasharray': '7 5', opacity: 0 }, gSuper);
    const tSubSuper = svgEl('text', { x: 0, y: 262, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 19, fill: C_PENAL.lima, opacity: 0 }, gSuper);

    // Puertas metálicas del elevador cerrando al final (puente orgánico que se ABRIRÁ en beat_19!)
    const puertaIzq = svgEl('rect', { x: -720, y: 220, width: 360, height: 760, fill: '#12131A', stroke: '#3D52FF', 'stroke-width': 2 }, g);
    const puertaDer = svgEl('rect', { x: 360, y: 220, width: 360, height: 760, fill: '#12131A', stroke: '#3D52FF', 'stroke-width': 2 }, g);

    const fx = crearFXPantalla(ctx);
    return {
      atmosfera, gElev, tPiso, ondaClic, btnAnillo, btnIcon, tClicks,
      gSuper, filaA, filaB, tuPunto, tuTxt, flechaCambio, tSubSuper, puertaIzq, puertaDer, fx,
    };
  },
  render(o, t, { duracion }) {
    o.atmosfera.actualizar(t);
    const pClics = tramo(t, 0.0, duracion * 0.44);
    const pPan = tramo(t, duracion * 0.42, duracion * 0.58, ease.inOut);
    const pCambio = tramo(t, duracion * 0.54, duracion * 0.80, ease.inOut);
    const pAvanzaA = tramo(t, duracion * 0.66, duracion * 0.90, ease.out);
    const pPuertas = tramo(t, duracion * 0.84, duracion * 0.99, ease.in);

    // 10 pulsaciones rítmicas sobre el botón del elevador
    const nClick = Math.min(10, Math.max(1, Math.floor(pClics * 10) + 1));
    const faseC = (pClics * 10) % 1;
    const scBtn = 1 - Math.sin(faseC * Math.PI) * 0.14;
    o.btnAnillo.setAttribute('transform', `translate(0, 14) scale(${scBtn.toFixed(3)}) translate(0, -14)`);
    o.btnIcon.setAttribute('transform', `translate(0, 14) scale(${scBtn.toFixed(3)}) translate(0, -14)`);
    o.ondaClic.setAttribute('r', (68 + faseC * 58).toFixed(1));
    o.ondaClic.setAttribute('opacity', (pPan < 0.3 ? (1 - faseC) * 0.85 : 0).toFixed(2));
    o.tClicks.textContent = `×${nClick}`;
    o.tPiso.textContent = nClick < 6 ? 'PISO 07' : 'PISO 06';

    // Whip-pan orgánico Elevador -> Fila del súper
    o.gElev.setAttribute('transform', `translate(${(-pPan * 760).toFixed(1)}, 550)`);
    o.gSuper.setAttribute('transform', `translate(${((1 - pPan) * 760).toFixed(1)}, 550)`);

    // Tú saltas de Fila A (-128) a Fila B (+128) y la Fila A despega hacia arriba!
    const xTu = -128 + pCambio * 256;
    const yTu = 176 - Math.sin(pCambio * Math.PI) * 58;
    o.tuPunto.setAttribute('cx', xTu.toFixed(1));
    o.tuPunto.setAttribute('cy', yTu.toFixed(1));
    o.tuTxt.setAttribute('x', xTu.toFixed(1));
    o.tuTxt.setAttribute('y', (yTu + 6).toFixed(1));
    o.flechaCambio.setAttribute('opacity', Math.min(1, pCambio * 2).toFixed(2));

    o.filaA.forEach((c, idx) => {
      const yy = -120 + idx * 74 - pAvanzaA * 126;
      c.setAttribute('cy', yy.toFixed(1));
      c.setAttribute('opacity', (yy < -165 ? 0 : 1).toFixed(2));
      c.setAttribute('fill', pAvanzaA > 0.2 ? '#2A4A36' : '#35384A');
    });
    o.tSubSuper.setAttribute('opacity', pAvanzaA.toFixed(2));
    o.tSubSuper.textContent = escribirTexto('moverte da la ilusión de controlar el resultado', pAvanzaA);

    // Puertas metálicas cerrando suavemente al final (beat_19 abrirá exactamente estas puertas!)
    o.puertaIzq.setAttribute('x', (-720 + pPuertas * 360).toFixed(1));
    o.puertaDer.setAttribute('x', (360 - pPuertas * 360).toFixed(1));
  },
});
