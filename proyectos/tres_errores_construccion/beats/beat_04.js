import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import { CASA, PALETA_HEX } from '../utileria/paletaObra.js';
import { aplicarCamaraObra } from '../utileria/rutaCamara.js';
import { prepararFrameObra, ventanaOp, mostrarTitularObra } from '../utileria/escenaObra.js';

// BEAT 04 — Tubo PVC delgado entra en la columna -> se vuelve transparente -> agua entra arriba, baja por el tubo y sale por el codo inferior -> cota roja Ø INTERNO 4".
export const beat04 = {
  id: 'beat_04',
  duracion: 5.63,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameObra(ctx, 'beat_04', tLocal, progreso);
    const { tReal, tGlobal } = o;

    const pTapa = progresoTramo(progreso, 0.04, 0.24, easing.easeInOutCubic);
    const pPVC = progresoTramo(progreso, 0.18, 0.50, easing.easeInOutCubic);
    const pTransp = progresoTramo(progreso, 0.48, 0.64, easing.easeInOutCubic);
    const pFlujoPVC = progresoTramo(progreso, 0.54, 0.92, easing.easeOutCubic);

    o.maqueta.aplicarEstado({
      tGlobal,
      losaRetiradaProgreso: 1,
      inclinacionMuros: 0,
      mostrarEsquinasLadrillo: false,
      armadurasInstaladas: 1,
      vigasInstaladas: 1,
      concretoSecundario: 1,
      mostrarColumnaProt: true,
      aperturaTapa: pTapa,
      posPVC: pPVC <= 0.01 ? 'acopio' : pPVC >= 0.99 ? 'en_columna' : 'viajando_a_col',
      progresoPVC: pPVC,
      transparenciaPVC: pTransp,
      flujoAguaPVC: pFlujoPVC,
    });

    aplicarCamaraObra(ctx, 4, progreso, tGlobal);

    mostrarTitularObra(ctx, 'TUBO EN LA COLUMNA', 'rojo', tReal, 0.16);

    const opBadge = ventanaOp(progreso, 0.08, 0.94, 0.08);
    o.capas2D.mostrarBadge('ERROR #1 · DESAGÜE DENTRO DE COLUMNA', {
      opacidad: opBadge,
      fondo: PALETA_HEX.alerta,
      color: '#FFFFFF',
    });

    // Proyección 3D exacta del diámetro interior del PVC transparente con agua circulando (sin desfase visual)
    const opCota = ventanaOp(progreso, 0.62, 0.96, 0.08);
    if (opCota > 0.02 && ctx.camara) {
      const pIzq = new THREE.Vector3(CASA.colProtX - 0.048, CASA.altoMuro * 0.54, CASA.colProtZ + 0.02).project(ctx.camara);
      const pDer = new THREE.Vector3(CASA.colProtX + 0.048, CASA.altoMuro * 0.54, CASA.colProtZ + 0.02).project(ctx.camara);
      const x1 = Math.round((pIzq.x * 0.5 + 0.5) * 720);
      const x2 = Math.round((pDer.x * 0.5 + 0.5) * 720);
      const cy = Math.round(((-pIzq.y * 0.5) + 0.5) * 1280);
      const paso = Math.round(progresoTramo(progreso, 0.62, 0.84, easing.easeOutCubic) * 16);
      const cxMid = Math.round((x1 + x2) * 0.5);
      const rx1 = cxMid - Math.round((cxMid - x1) * (paso / 16));
      const rx2 = cxMid + Math.round((x2 - cxMid) * (paso / 16));

      o.capas2D.mostrarGuiasSvg(`b04_diam_${rx1}_${rx2}_${cy}`, opCota, (svg, crear) => {
        svg.appendChild(crear('line', { x1, y1: cy - 52, x2: x1, y2: cy + 52, stroke: PALETA_HEX.alerta, 'stroke-width': 3.5, 'stroke-dasharray': '6 4' }));
        svg.appendChild(crear('line', { x1: x2, y1: cy - 52, x2, y2: cy + 52, stroke: PALETA_HEX.alerta, 'stroke-width': 3.5, 'stroke-dasharray': '6 4' }));
        svg.appendChild(crear('line', { x1: rx1, y1: cy, x2: rx2, y2: cy, stroke: PALETA_HEX.alerta, 'stroke-width': 5 }));
        svg.appendChild(crear('polygon', { points: `${x1},${cy} ${x1 + 9},${cy - 6} ${x1 + 9},${cy + 6}`, fill: PALETA_HEX.alerta }));
        svg.appendChild(crear('polygon', { points: `${x2},${cy} ${x2 - 9},${cy - 6} ${x2 - 9},${cy + 6}`, fill: PALETA_HEX.alerta }));
        // Etiqueta roja limpia a la derecha enlazada al diámetro interior
        svg.appendChild(crear('line', { x1: x2, y1: cy, x2: x2 + 34, y2: cy, stroke: PALETA_HEX.alerta, 'stroke-width': 3 }));
        svg.appendChild(crear('rect', { x: x2 + 34, y: cy - 18, width: 158, height: 36, rx: 10, fill: PALETA_HEX.alerta, stroke: '#1C1F24', 'stroke-width': 3 }));
        const txt = crear('text', { x: x2 + 113, y: cy + 6, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 15, 'font-weight': 900 });
        txt.textContent = 'Ø INTERNO 4"';
        svg.appendChild(txt);
      });
    }
  },
};
