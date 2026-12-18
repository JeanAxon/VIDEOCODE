// Beat 18 — Acto 5 · Aviso Serio: Dos paneles apilados (JUEGOS vs EDITAR·4K·20 PROGRAMAS) + escoba barriendo + rótulo +60%.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, F_MONO, AZUL_3700X, NARANJA_3300X } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgEscoba } from '../utileria/iconos.js';

const A = ANCLAS.beat_18;
const SFX = tiempoSfx(ANCLAS, 18);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const pJuegos = objeto(
    medio,
    `<div style="width:580px;padding:16px 22px;border-radius:20px;background:#FFFFFF;border:5px solid ${C.tinta}">
      <div style="font-family:${F_MONO};font-size:18px;font-weight:900;color:${C.tinta};margin-bottom:8px">JUEGOS (CASI PAREJOS)</div>
      <div style="height:22px;border-radius:7px;background:${AZUL_3700X};border:3px solid ${C.tinta};width:84%;margin-bottom:6px"></div>
      <div style="height:22px;border-radius:7px;background:${NARANJA_3300X};border:3px solid ${C.tinta};width:74%"></div>
    </div>`,
    580,
    114,
    { sombra: 8 }
  );

  const pMulti = document.createElement('div');
  Object.assign(pMulti.style, {
    position: 'absolute',
    left: '65px',
    top: '535px',
    width: '580px',
    padding: '18px 22px',
    borderRadius: '20px',
    background: '#FFFFFF',
    border: `6px solid ${C.tinta}`,
    boxShadow: `8px 8px 0 ${C.tinta}`,
    pointerEvents: 'none',
  });
  pMulti.innerHTML = `
    <div style="font-family:${F_MONO};font-size:18px;font-weight:900;color:${AZUL_3700X};margin-bottom:10px">EDITAR · 4K · 20 PROGRAMAS</div>
    <div style="height:30px;border-radius:8px;border:3px solid ${C.tinta};background:#EFF6FF;overflow:hidden;margin-bottom:8px">
      <div class="m3700" style="width:0%;height:100%;background:${AZUL_3700X}"></div>
    </div>
    <div style="height:26px;border-radius:8px;border:3px solid ${C.tinta};background:#FFF7ED;overflow:hidden;margin-bottom:10px">
      <div class="m3300" style="width:0%;height:100%;background:${NARANJA_3300X}"></div>
    </div>
    <div style="font-family:${F_MONO};font-size:14px;font-weight:800;color:#475569">PASSMARK MULTIHILO: 3700X ≈ +60% O MÁS</div>
  `;
  heroe.appendChild(pMulti);

  const escoba = objeto(frente, svgEscoba(), 130, 130, { sombra: 6 });

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'BARRE',
    colorAcento: AZUL_3700X,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: 'BARRE EL PISO', fondo: AZUL_3700X, color: '#FFFFFF', y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { pJuegos, m3700: pMulti.querySelector('.m3700'), m3300: pMulti.querySelector('.m3300'), escoba, titular, bomba, subtitulos };
}

export const beat18 = {
  id: 'beat_18',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(18, ACTOS.aviso, construir, progreso);
    const { pJuegos, m3700, m3300, escoba, titular, bomba, subtitulos } = esc.api;

    pJuegos.poner({ x: 355, y: 448, s: 1, op: 1 });

    const qBar = tramo(tLocal, 0.25, A.duracion * 0.65, ease.out);
    m3700.style.width = `${(qBar * 96).toFixed(1)}%`;
    m3300.style.width = `${(qBar * 44).toFixed(1)}%`;

    const tEsc = SFX(3, A.duracion * 0.68);
    const qEsc = tramo(tLocal, tEsc - 0.15, tEsc + 0.55, ease.inOut);
    escoba.poner({ x: mezcla(180, 565, qEsc), y: 660, s: 1, r: Math.sin(qEsc * Math.PI * 3) * 18, op: tramo(tLocal, tEsc - 0.2, tEsc, ease.out) });

    titular.poner(tLocal);
    bomba.poner(tLocal, tEsc, { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.04],
      closeup: { tIni: 0.4, tFin: A.duracion, orig: [355, 640], zoom: 1.09 },
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X4', color: ACTOS.aviso },
      sale: { tipo: 'X2', color: '#FFFFFF' },
    });
  },
};
