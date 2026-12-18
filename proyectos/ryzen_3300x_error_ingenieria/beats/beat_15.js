// Beat 15 — Acto 4 · La Pelea: ¿EL DOBLE? con marca fantasma punteada -> ¡NI DE BROMA! + Shake #2 (2/2) + tachón.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, F_SANS, F_MONO, AZUL_3700X, NARANJA_3300X } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';

const A = ANCLAS.beat_15;
const SFX = tiempoSfx(ANCLAS, 15);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const preg = objeto(
    medio,
    `<div style="width:440px;height:104px;border-radius:20px;background:#FFFFFF;border:6px solid ${C.tinta};display:flex;align-items:center;justify-content:center;font-family:${F_SANS};font-size:50px;font-weight:900;color:${AZUL_3700X}">¿EL DOBLE?</div>`,
    440,
    104,
    { sombra: 8 }
  );

  const tachon = document.createElement('div');
  Object.assign(tachon.style, {
    position: 'absolute',
    left: '120px',
    top: '442px',
    width: '470px',
    height: '16px',
    borderRadius: '8px',
    background: C.rojo,
    border: `3px solid ${C.tinta}`,
    transformOrigin: '0% 50%',
    transform: 'rotate(-6deg) scaleX(0)',
    pointerEvents: 'none',
  });
  frente.appendChild(tachon);

  const panel = document.createElement('div');
  Object.assign(panel.style, {
    position: 'absolute',
    left: '60px',
    top: '550px',
    width: '590px',
    padding: '22px 24px',
    borderRadius: '22px',
    background: '#FFFFFF',
    border: `6px solid ${C.tinta}`,
    boxShadow: `8px 8px 0 ${C.tinta}`,
    pointerEvents: 'none',
  });
  panel.innerHTML = `
    <div style="font-family:${F_MONO};font-size:18px;font-weight:900;color:${C.tinta};margin-bottom:14px">VENTAJA EN VIDEOJUEGOS</div>
    <div style="margin-bottom:16px">
      <div style="font-family:${F_MONO};font-size:17px;font-weight:900;color:${AZUL_3700X};margin-bottom:6px">RYZEN 7 3700X</div>
      <div style="width:100%;height:34px;border-radius:10px;border:3px dashed ${AZUL_3700X};background:#EFF6FF;overflow:hidden">
        <div class="b3700" style="width:0%;height:100%;background:${AZUL_3700X}"></div>
      </div>
    </div>
    <div>
      <div style="font-family:${F_MONO};font-size:17px;font-weight:900;color:${NARANJA_3300X};margin-bottom:6px">RYZEN 3 3300X</div>
      <div style="width:100%;height:34px;border-radius:10px;border:3px solid ${C.tinta};background:#FFF7ED;overflow:hidden">
        <div class="b3300" style="width:46%;height:100%;background:${NARANJA_3300X}"></div>
      </div>
    </div>
  `;
  heroe.appendChild(panel);

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'BROMA!',
    colorAcento: C.rojo,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: '¡NI DE BROMA!', fondo: C.rojo, color: '#FFFFFF', y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { preg, tachon, b3700: panel.querySelector('.b3700'), titular, bomba, subtitulos };
}

export const beat15 = {
  id: 'beat_15',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(15, ACTOS.pelea, construir, progreso);
    const { preg, tachon, b3700, titular, bomba, subtitulos } = esc.api;

    const tBroma = SFX(4, A.duracion * 0.72);
    preg.poner({ x: 355, y: 446, s: 1, r: -2, op: 1 });

    const qCrece = tramo(tLocal, 0.25, tBroma - 0.1, ease.out);
    const qEncoge = tramo(tLocal, tBroma, tBroma + 0.35, ease.back);
    b3700.style.width = `${mezcla(96 * qCrece, 58, qEncoge).toFixed(1)}%`;

    const qTach = tramo(tLocal, tBroma - 0.05, tBroma + 0.22, ease.out);
    tachon.style.transform = `rotate(-6deg) scaleX(${qTach.toFixed(4)})`;

    titular.poner(tLocal);
    bomba.poner(tLocal, tBroma, { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    // Sacudida #2 (y última del video) en "¡Ni de broma!"
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      punch: [{ t: tBroma, amp: 0.08 }],
      sacudidas: [[tBroma, 0.28, 11]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X3', color: C.rojo },
      sale: { tipo: 'X5', color: C.naranja },
    });
  },
};
