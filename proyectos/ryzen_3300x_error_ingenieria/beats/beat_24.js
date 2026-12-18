// Beat 24 — Acto 6 · CTA: Pared de museo con marco dorado vacío + avatar señalando + burbuja "¿Y TÚ CUÁL ELEGIRÍAS?" + cierre loop (X6).
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, F_SANS, F_MONO, NARANJA_3300X } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgMarcoMuseo } from '../utileria/iconos.js';
import { svgAvatarChip } from '../utileria/avatarChip.js';

const A = ANCLAS.beat_24;
const SFX = tiempoSfx(ANCLAS, 24);
const PREGUNTA = '¿Y TÚ CUÁL ELEGIRÍAS?';

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const marco = objeto(medio, svgMarcoMuseo(), 340, 360, { sombra: 10 });
  const avatar = objeto(heroe, svgAvatarChip({ estado: 'guiño', color: NARANJA_3300X, tam: 150 }), 150, 150, { sombra: 8 });

  const burbuja = document.createElement('div');
  Object.assign(burbuja.style, {
    position: 'absolute',
    left: '192px',
    top: '718px',
    width: '454px',
    padding: '14px 20px',
    borderRadius: '20px 20px 20px 6px',
    background: '#FFFFFF',
    border: `5px solid ${C.tinta}`,
    boxShadow: `6px 6px 0 ${C.tinta}`,
    fontFamily: F_SANS,
    fontWeight: '900',
    fontSize: '26px',
    color: C.tinta,
    display: 'none',
    pointerEvents: 'none',
  });
  burbuja.innerHTML = `<div style="font-family:${F_MONO};font-size:13px;color:${C.violeta};margin-bottom:4px">COMENTARIOS</div><div class="b-txt"></div>`;
  frente.appendChild(burbuja);

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'LEGENDARIO?',
    colorAcento: C.violeta,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: 'COMENTA', fondo: C.amarillo, color: C.tinta, y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { marco, avatar, burbuja, bTxt: burbuja.querySelector('.b-txt'), titular, bomba, subtitulos };
}

export const beat24 = {
  id: 'beat_24',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(24, ACTOS.cta, construir, progreso);
    const { marco, avatar, burbuja, bTxt, titular, bomba, subtitulos } = esc.api;

    const qM = tramo(tLocal, 0.05, 0.5, ease.back);
    marco.poner({ x: 355, y: 520, s: mezcla(0.82, 0.94, qM), op: qM });

    const qAv = tramo(tLocal, 0.25, 0.65, ease.back);
    avatar.poner({ x: 102, y: 765 + Math.sin(tLocal * 3) * 4, s: qAv, r: 4, op: qAv });

    const tB = SFX(1, A.duracion * 0.48);
    if (tLocal >= tB - 0.1) {
      const qB = tramo(tLocal, tB - 0.1, tB + 0.25, ease.back);
      burbuja.style.display = 'block';
      burbuja.style.opacity = qB.toFixed(3);
      burbuja.style.transform = `scale(${mezcla(0.85, 1, qB).toFixed(3)})`;
      const qEsc = tramo(tLocal, tB, tB + 1.3, ease.lineal);
      const n = Math.max(1, Math.round(PREGUNTA.length * qEsc));
      bTxt.textContent = PREGUNTA.slice(0, n);
    } else {
      burbuja.style.display = 'none';
    }

    titular.poner(tLocal);
    bomba.poner(tLocal, SFX(1, A.duracion * 0.55), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      closeup: { tIni: 0.5, tFin: A.duracion, orig: [355, 520], zoom: 1.08 },
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X1', color: ACTOS.cta, dir: 'izq' },
      sale: { tipo: 'X6', color: C.tinta, foco: [355, 540] },
    });
  },
};
