// Beat 14 — Acto 4 · La Pelea: Dos precios con crearOdometro ($329 azul grande vs $120 naranja pequeño) + barras 8vs4 y 16vs8.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto, crearOdometro, crearPegatina,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, F_MONO, AZUL_3700X, NARANJA_3300X } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';

const A = ANCLAS.beat_14;
const SFX = tiempoSfx(ANCLAS, 14);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const odo3700 = crearOdometro(heroe, { valorFinal: 329, prefijo: '$', fs: 86, color: AZUL_3700X });
  const odo3300 = crearOdometro(heroe, { valorFinal: 120, prefijo: '$', fs: 58, color: NARANJA_3300X });

  const caja3700 = objeto(medio, `<div style="width:270px;height:145px;border-radius:20px;background:#FFFFFF;border:6px solid ${C.tinta}"></div>`, 270, 145, { sombra: 8 });
  const caja3300 = objeto(medio, `<div style="width:210px;height:116px;border-radius:18px;background:#FFFFFF;border:5px solid ${C.tinta}"></div>`, 210, 116, { sombra: 8 });
  const rotulo = crearPegatina(frente, { fs: 19, relleno: '6px 14px', radio: 10, borde: 4 });

  // Barras de núcleos e hilos
  const barras = objeto(
    medio,
    `<div style="width:580px;padding:18px 22px;border-radius:20px;background:#FFFFFF;border:5px solid ${C.tinta}">
      <div style="font-family:${F_MONO};font-size:18px;font-weight:900;color:${C.tinta};margin-bottom:8px">NÚCLEOS / HILOS</div>
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">
        <span style="width:94px;font-family:${F_MONO};font-size:16px;font-weight:900;color:${AZUL_3700X}">3700X</span>
        <div style="flex:1;height:28px;border-radius:8px;background:${AZUL_3700X};border:3px solid ${C.tinta};display:flex;align-items:center;padding-left:10px;color:#FFFFFF;font-family:${F_MONO};font-size:15px;font-weight:900">8 NÚCLEOS · 16 HILOS</div>
      </div>
      <div style="display:flex;align-items:center;gap:12px">
        <span style="width:94px;font-family:${F_MONO};font-size:16px;font-weight:900;color:${NARANJA_3300X}">3300X</span>
        <div style="width:48%;height:28px;border-radius:8px;background:${NARANJA_3300X};border:3px solid ${C.tinta};display:flex;align-items:center;padding-left:10px;color:${C.tinta};font-family:${F_MONO};font-size:15px;font-weight:900">4N · 8H</div>
      </div>
    </div>`,
    580,
    144,
    { sombra: 8 }
  );

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'TRIPLE',
    colorAcento: C.rojo,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: 'x2.7', fondo: C.amarillo, color: C.tinta, y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { odo3700, odo3300, caja3700, caja3300, rotulo, barras, titular, bomba, subtitulos };
}

export const beat14 = {
  id: 'beat_14',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(14, ACTOS.pelea, construir, progreso);
    const { odo3700, odo3300, caja3700, caja3300, rotulo, barras, titular, bomba, subtitulos } = esc.api;

    const tPre = SFX(1, A.duracion * 0.25);
    const qC = tramo(tLocal, 0.08, 0.45, ease.back);
    caja3700.poner({ x: 222, y: 470, s: qC, r: -2, op: qC });
    caja3300.poner({ x: 520, y: 478, s: qC, r: 3, op: qC });

    odo3700.poner(tLocal, { tIni: tPre, tFin: tPre + 1.0, x: 222, y: 470, s: 1, op: qC });
    odo3300.poner(tLocal, { tIni: tPre + 0.15, tFin: tPre + 1.05, x: 520, y: 478, s: 1, op: qC });
    rotulo.poner({ texto: 'PRECIO DE LANZAMIENTO', fondo: '#FFFFFF', color: C.tinta, x: 355, y: 582, s: 1, r: 0, op: qC });

    const qB = tramo(tLocal, SFX(3, A.duracion * 0.65) - 0.15, SFX(3, A.duracion * 0.65) + 0.25, ease.back);
    barras.poner({ x: 355, y: 735, s: mezcla(0.85, 1, qB), op: qB });

    titular.poner(tLocal);
    bomba.poner(tLocal, SFX(3, A.duracion * 0.68), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, { zoom: [1.0, 1.05] });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X4', color: ACTOS.pelea },
      sale: { tipo: 'X3', color: C.rojo },
    });
  },
};
